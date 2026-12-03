/**
 * T07 Mandatory Promotion v02 + Three-Worker Live Interop Sandbox Suite (V-PR-01 .. V-PR-12)
 * Runs against LIVE local `wrangler dev --local` instances with isolated local D1:
 *   - PROMOTION_URL (workers/promotion v02 -> sv_promotion_db + CATALOG + read-only SHIPPING)
 *   - BUNDLE_URL    (workers/bundle v02    -> sv_bundle_db + CATALOG + PROMOTION [PROMOTION_V2_LIVE=true] + read-only SHIPPING)
 *   - CATALOG_URL   (workers/catalog v01   -> sv_catalog_db)
 * Zero production D1 writes; zero production Shopline writes.
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const PROMOTION_URL = process.env.PROMOTION_URL || 'http://127.0.0.1:8789';
const BUNDLE_URL = process.env.BUNDLE_URL || 'http://127.0.0.1:8787';
const CATALOG_URL = process.env.CATALOG_URL || 'http://127.0.0.1:8788';

const SHOPLINE_CUSTOMER_HMAC_SECRET = process.env.SHOPLINE_CUSTOMER_HMAC_SECRET || 't07-sandbox-cust-hmac';
const SHOPLINE_WEBHOOK_SECRET = process.env.SHOPLINE_WEBHOOK_SECRET || 't07-sandbox-webhook-secret';
const PRIV_TOKEN_SIGNING_SECRET = process.env.PRIV_TOKEN_SIGNING_SECRET || 't07-sandbox-priv-secret';
const PROMOTION_TEST_KEY = process.env.PROMOTION_TEST_KEY || 't07-sandbox-promo-admin';

const results = [];

function signHmacHex(raw, secret) {
  return crypto.createHmac('sha256', secret).update(raw, 'utf8').digest('hex');
}

function makeAssertionHeaders(customerId, email = '') {
  const ts = Math.floor(Date.now() / 1000);
  const emailNorm = String(email || '').trim().toLowerCase();
  const sig = signHmacHex(`${customerId}|${emailNorm}|${ts}`, SHOPLINE_CUSTOMER_HMAC_SECRET);
  return {
    'X-SV-Customer-Id': customerId,
    'X-SV-Customer-Email': emailNorm,
    'X-SV-Customer-Ts': String(ts),
    'X-SV-Customer-Sig': sig
  };
}

function makeCustomerToken(customerId, email = '') {
  const payload = Buffer.from(
    JSON.stringify({ customerId, email, exp: Math.floor(Date.now() / 1000) + 3600 }),
    'utf8'
  )
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
  const sig = signHmacHex(payload, PRIV_TOKEN_SIGNING_SECRET);
  return `${payload}.${sig}`;
}

async function reqJson(url, opts = {}) {
  const resp = await fetch(url, opts);
  const text = await resp.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { _raw: text };
  }
  return { status: resp.status, headers: Object.fromEntries(resp.headers.entries()), json };
}

async function runTest(id, name, fn) {
  const t0 = Date.now();
  try {
    const detail = await fn();
    const ms = Date.now() - t0;
    results.push({ id, name, status: 'PASS', ms, detail });
    console.log(`TEST|${id} ${name}|PASS (${ms}ms) — ${detail}`);
  } catch (err) {
    const ms = Date.now() - t0;
    const msg = err && err.message ? err.message : String(err);
    results.push({ id, name, status: 'FAIL', ms, detail: msg });
    console.error(`TEST|${id} ${name}|FAIL (${ms}ms) — ${msg}`);
  }
}

// ============================================================================
// V-PR-01: D1 Migration + Parameterized Program Hot Reload (Zero Code Change)
// ============================================================================
await runTest('V-PR-01', 'D1 迁移与三源机制参数化热加载', async () => {
  const health = await reqJson(`${PROMOTION_URL}/health`);
  assert.equal(health.status, 200);
  assert.equal(health.json.ok, true);
  assert.equal(health.json.d1Ready, true);
  assert.equal(health.json.activePrograms, 3);
  assert.equal(health.json.catalogBound, true);
  assert.equal(health.json.shippingBound, true);

  // Public access to /internal/* MUST return 403
  const pubInternal = await reqJson(`${PROMOTION_URL}/internal/privilege/seat?customer_id=test&market=us`);
  assert.equal(pubInternal.status, 403);

  // Tune PM-01 min_paid_count 5 -> 4 via D1 admin route -> verify instant hot reload -> restore 5
  const tune1 = await reqJson(`${PROMOTION_URL}/privilege/admin/program`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Promotion-Test-Key': PROMOTION_TEST_KEY },
    body: JSON.stringify({ program_id: 'pm01_5plus1_tasting', min_paid_count: 4 })
  });
  assert.equal(tune1.status, 200);

  const hubAfterTune = await reqJson(`${PROMOTION_URL}/privilege/hub?market=us`);
  const pm01Tuned = hubAfterTune.json.mechanisms.find((m) => m.programId === 'pm01_5plus1_tasting');
  assert.equal(pm01Tuned.minPaidCount, 4, 'D1 parameter update must hot-reload immediately');

  // Restore min_paid_count = 5
  const tuneBack = await reqJson(`${PROMOTION_URL}/privilege/admin/program`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Promotion-Test-Key': PROMOTION_TEST_KEY },
    body: JSON.stringify({ program_id: 'pm01_5plus1_tasting', min_paid_count: 5 })
  });
  assert.equal(tuneBack.status, 200);

  const hubRestored = await reqJson(`${PROMOTION_URL}/privilege/hub?market=us`);
  const pm01Restored = hubRestored.json.mechanisms.find((m) => m.programId === 'pm01_5plus1_tasting');
  assert.equal(pm01Restored.minPaidCount, 5);

  return `sv_promotion_db 3 active programs; /internal/* public 403; PM-01 hot-reloaded min_paid_count 5->4->5 with zero code edits`;
});

// ============================================================================
// V-PR-02: Unregistered Guest Only Preview Hard Isolation
// ============================================================================
await runTest('V-PR-02', '未注册访客 Only Preview 硬隔离', async () => {
  // 1) No signature
  const guestHub = await reqJson(`${PROMOTION_URL}/privilege/hub?market=us`);
  assert.equal(guestHub.status, 200);
  assert.equal(guestHub.json.authMode, 'PREVIEW_GUEST');
  assert.equal(guestHub.json.passbook.tastingSeatsRemaining, 0);
  assert.equal(guestHub.json.mechanisms.every((m) => m.onlyPreview === true), true);

  // 2) Forged HMAC signature -> strictly degraded to PREVIEW_GUEST
  const forgedHub = await reqJson(`${PROMOTION_URL}/privilege/hub?market=us`, {
    headers: {
      'X-SV-Customer-Id': 'fake-attacker-01',
      'X-SV-Customer-Email': 'attacker@example.com',
      'X-SV-Customer-Ts': String(Math.floor(Date.now() / 1000)),
      'X-SV-Customer-Sig': 'deadbeef00000000'
    }
  });
  assert.equal(forgedHub.status, 200);
  assert.equal(forgedHub.json.authMode, 'PREVIEW_GUEST');

  // 3) Guest preselect forbidden (403, no token issued)
  const guestPre = await reqJson(`${PROMOTION_URL}/privilege/preselect`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ market: 'us', tastingSku: 'PRIV-TASTE-01' })
  });
  assert.equal(guestPre.status, 403);
  assert.equal(guestPre.json.authMode, 'PREVIEW_GUEST');
  assert.equal(guestPre.json.onlyPreview, true);
  assert.equal(guestPre.json.privToken, undefined);

  return `Unsigned & forged HMAC both locked to PREVIEW_GUEST; /privilege/preselect returned 403 (zero token issued)`;
});

// ============================================================================
// V-PR-03: Home Lead Capture -> Same-Email Registration Auto-Merge
// ============================================================================
const mergeMemberId = 'cust-pr-merge-001';
const mergeEmail = 'Founding.Member@SpaceVanta.Test';

await runTest('V-PR-03', 'Shopline 首页留资 -> 注册同邮箱自动归并', async () => {
  // 1) Home page guest submits email via legacy /api/promotion/proxy/earn/checkin (with browser Origin CORS!)
  const preflight = await fetch(`${PROMOTION_URL}/api/promotion/proxy/earn/checkin`, {
    method: 'OPTIONS',
    headers: { Origin: 'https://spacevanta.com' }
  });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), 'https://spacevanta.com');

  const checkin = await reqJson(`${PROMOTION_URL}/api/promotion/proxy/earn/checkin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://spacevanta.com' },
    body: JSON.stringify({ email: mergeEmail, source: 'home-privilege-faq', market: 'us' })
  });
  assert.equal(checkin.status, 200);
  assert.equal(checkin.json.recorded, true);

  // 2) Same email registers & hits /privilege/hub with valid HMAC assertion -> auto-merged!
  const memberHub = await reqJson(`${PROMOTION_URL}/privilege/hub?market=us`, {
    headers: makeAssertionHeaders(mergeMemberId, mergeEmail.toLowerCase())
  });
  assert.equal(memberHub.status, 200);
  assert.equal(memberHub.json.authMode, 'MEMBER_ACTIVE');
  assert.equal(memberHub.json.leadMerged, true, 'Matching email lead must auto-merge on first member login');
  assert.equal(memberHub.json.passbook.tastingSeatsRemaining, 3);
  assert.equal(memberHub.json.passbook.expressPassesRemaining, 1);

  // 3) Member preselect works & issues HMAC _sv_priv_token
  const pre = await reqJson(`${PROMOTION_URL}/privilege/preselect`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...makeAssertionHeaders(mergeMemberId, mergeEmail) },
    body: JSON.stringify({ market: 'us', tastingSku: 'PRIV-TASTE-01', activateExpress: true })
  });
  assert.equal(pre.status, 200);
  assert.equal(pre.json.ok, true);
  assert.ok(pre.json.privToken && pre.json.privToken.includes('.'));

  return `CORS OPTIONS=204; checkin lead merged (leadMerged=true) -> 3 tasting seats + 1 express pass initialized + preselect token issued`;
});

// ============================================================================
// V-PR-04: PM-01 5+1 $0 Tasting + 10% Boost LIVE Interop with workers/bundle (PROMOTION_V2_LIVE=true)
// ============================================================================
const bundleMemberId = 'cust-pr-bundle-interop-001';
const bundleMemberToken = makeCustomerToken(bundleMemberId, 'interop@spacevanta.test');

await runTest('V-PR-04', 'PM-01 满 5 件选 $0 试吃升享 10% 联调 workers/bundle（三 Worker 互通）', async () => {
  const bunHealth = await reqJson(`${BUNDLE_URL}/health`);
  assert.equal(bunHealth.status, 200);
  assert.equal(bunHealth.json.promotionV2Live, true, 'Bundle must run with PROMOTION_V2_LIVE=true');
  assert.equal(bunHealth.json.promotionBound, true, 'Bundle must have live PROMOTION Service Binding');

  // 4 paid items -> blocked (unlockGap=1, 8%)
  const res4 = await reqJson(`${BUNDLE_URL}/bundle/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      mode: 'bundle_standalone',
      anchorPool: 'pool_1',
      customerToken: bundleMemberToken,
      claimPrivilegeTasting: true,
      bays: [
        { bayIndex: 1, skuId: 'P1-01' },
        { bayIndex: 2, skuId: 'P1-02' },
        { bayIndex: 3, skuId: 'P1-05R' },
        { bayIndex: 4, skuId: 'P2-01' }
      ]
    })
  });
  assert.equal(res4.status, 200);
  assert.equal(res4.json.bay6Privilege.entitlementSource, 'promotion_v2_live');
  assert.equal(res4.json.bay6Privilege.claimable, false);
  assert.equal(res4.json.bay6Privilege.unlockGap, 1);
  assert.equal(res4.json.tier.discountPct, 8);

  // 5 paid items + tasting -> CLAIMED_ACTIVE, $0 tasting, 10% SV-ROUTINE-10-PRIV, maxPerBundle=1, + PM-02 freight perks attached!
  const res5 = await reqJson(`${BUNDLE_URL}/bundle/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      mode: 'bundle_standalone',
      anchorPool: 'pool_1',
      customerToken: bundleMemberToken,
      claimPrivilegeTasting: true,
      bays: [
        { bayIndex: 1, skuId: 'P1-01' },
        { bayIndex: 2, skuId: 'P1-02' },
        { bayIndex: 3, skuId: 'P1-05R' },
        { bayIndex: 4, skuId: 'P2-01' },
        { bayIndex: 5, skuId: 'P3-02' }
      ]
    })
  });
  assert.equal(res5.status, 200);
  assert.equal(res5.json.bay6Privilege.entitlementSource, 'promotion_v2_live');
  assert.equal(res5.json.bay6Privilege.status, 'CLAIMED_ACTIVE');
  assert.equal(res5.json.bay6Privilege.maxPerBundle, 1);
  assert.equal(res5.json.bay6Privilege.tastingItem.unitPriceCents, 0);
  assert.equal(res5.json.tier.discountPct, 10);
  assert.equal(res5.json.tier.autoDiscountTag, 'SV-ROUTINE-10-PRIV');
  assert.ok(res5.json.shippingContext.privilegeFreight, 'PM-02 privilegeFreight must attach via validate-bundle');
  assert.equal(res5.json.shippingContext.privilegeFreight.level2.expressQueue.status, 'AUTO_ENROLLED');

  return `Live bundle->promotion->catalog->shipping 4-worker chain PASS: 4 items blocked; 5 items -> SV-ROUTINE-10-PRIV (10%) + PM-02 AUTO_ENROLLED`;
});

// ============================================================================
// V-PR-05: /en-ca/ Canada Phase 1 Non-Food Tasting Isolation
// ============================================================================
await runTest('V-PR-05', '/en-ca/ 加拿大首月试吃食饮隔离', async () => {
  const caHub = await reqJson(`${PROMOTION_URL}/privilege/hub?market=ca`);
  assert.equal(caHub.status, 200);
  const pm01 = caHub.json.mechanisms.find((m) => m.programId === 'pm01_5plus1_tasting');
  assert.equal(pm01.caNonFoodOnly, true);
  assert.ok(pm01.tastingPool.length >= 1, 'CA must surface compliant non-food specimen');
  assert.equal(pm01.tastingPool.every((t) => t.edible === false), true, 'Zero edible tasting items allowed in CA');

  // Attempting to preselect edible PRIV-TASTE-01 in CA must be rejected 400
  const badPre = await reqJson(`${PROMOTION_URL}/privilege/preselect`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...makeAssertionHeaders(mergeMemberId, mergeEmail) },
    body: JSON.stringify({ market: 'ca', tastingSku: 'PRIV-TASTE-01' })
  });
  assert.equal(badPre.status, 400);

  return `CA tastingPool=${pm01.tastingPool.map((t) => t.skuId).join(',')} (100% edible=false); edible PRIV-TASTE-01 preselect blocked (400)`;
});

// ============================================================================
// V-PR-06: PM-02 Level 1 Split Sea & Air Reduced Pre-Discount Thresholds
// ============================================================================
await runTest('V-PR-06', 'PM-02 Level 1 分 Sea & Air 免运门槛降低计算', async () => {
  // US: both Sea ($55 -> $45) and Air ($130 -> $105) lowered; preDiscount $46 qualifies member Sea (SV-PRIV-L1-SEA)!
  const usEval = await reqJson(`${PROMOTION_URL}/privilege/freight-eval`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...makeAssertionHeaders(mergeMemberId, mergeEmail) },
    body: JSON.stringify({ market: 'us', preDiscountSubtotalCents: 4600, paidItemCount: 4 })
  });
  assert.equal(usEval.status, 200);
  assert.equal(usEval.json.level1.sea.baseSeaThresholdCents, 5500);
  assert.equal(usEval.json.level1.sea.memberSeaThresholdCents, 4500);
  assert.equal(usEval.json.level1.sea.qualified, true);
  assert.equal(usEval.json.level1.sea.autoTag, 'SV-PRIV-L1-SEA');
  assert.equal(usEval.json.level1.air.baseAirThresholdCents, 13000);
  assert.equal(usEval.json.level1.air.memberAirThresholdCents, 10500);

  // GB: Sea omitted (sea === null), Air lowered cleanly with ZERO broken Sea wording or orphan separators
  const gbEval = await reqJson(`${PROMOTION_URL}/privilege/freight-eval`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...makeAssertionHeaders(mergeMemberId, mergeEmail) },
    body: JSON.stringify({ market: 'gb', preDiscountSubtotalCents: 4000, paidItemCount: 4 })
  });
  assert.equal(gbEval.status, 200);
  assert.equal(gbEval.json.level1.sea, null, 'GB sea lane must be omitted (null)');
  assert.ok(gbEval.json.level1.air && gbEval.json.level1.air.memberAirThresholdCents < gbEval.json.level1.air.baseAirThresholdCents);
  assert.equal(/\bSea\b/i.test(gbEval.json.level1.previewCopy), false, 'GB previewCopy must not contain dangling Sea text');
  assert.equal(/·\s*·/.test(gbEval.json.level1.previewCopy), false, 'GB previewCopy must not contain orphan dots');

  return `US Sea $55->$45 (qualified @$46, SV-PRIV-L1-SEA) & Air $130->$105; GB Sea=null, Air-only copy clean (${gbEval.json.level1.air.formattedBaseThreshold}->${gbEval.json.level1.air.formattedMemberThreshold})`;
});

// ============================================================================
// V-PR-07: PM-02 Level 2 Auto Express Queue + Extra Cost Covered by SV ($0 Co-Pay)
// ============================================================================
await runTest('V-PR-07', 'PM-02 Level 2 快线自动排序 + 额外费用 SV 承担（$0 Co-Pay）', async () => {
  // US $55-$105 range with 5 paid items -> AUTO_ENROLLED, customerCoPayCents: 0, extraCostCoveredBySv: true
  const usL2 = await reqJson(`${PROMOTION_URL}/privilege/freight-eval`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...makeAssertionHeaders(mergeMemberId, mergeEmail) },
    body: JSON.stringify({ market: 'us', preDiscountSubtotalCents: 7500, paidItemCount: 5 })
  });
  assert.equal(usL2.status, 200);
  assert.equal(usL2.json.freightLevel, 'L2_AUTO_EXPRESS');
  assert.equal(usL2.json.level2.expressQueue.status, 'AUTO_ENROLLED');
  assert.equal(usL2.json.level2.expressQueue.extraCostCoveredBySv, true);
  assert.equal(usL2.json.level2.expressQueue.customerCoPayCents, 0);
  assert.ok(usL2.json.level2.expressQueue.waivedCoPayCents > 0);
  assert.equal(usL2.json.level2.expressQueue.fulfillmentTag, 'SV_PRIV_L2_EXPRESS_COVERED');

  // Route without separate express lane (HK or simulateNoExpress=true) -> honest ROUTE_STANDARD_OPTIMAL
  const hkOptimal = await reqJson(`${PROMOTION_URL}/privilege/freight-eval`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...makeAssertionHeaders(mergeMemberId, mergeEmail) },
    body: JSON.stringify({ market: 'hk', preDiscountSubtotalCents: 45000, paidItemCount: 5 })
  });
  assert.equal(hkOptimal.status, 200);
  assert.equal(hkOptimal.json.level2.expressQueue.status, 'ROUTE_STANDARD_OPTIMAL');
  assert.equal(hkOptimal.json.level2.expressQueue.extraCostCoveredBySv, false);

  return `US @$75 (5 items) -> AUTO_ENROLLED, $0 Co-Pay (waived ${usL2.json.level2.expressQueue.formattedWaivedCoPay}, SV covered); HK -> ROUTE_STANDARD_OPTIMAL`;
});

// ============================================================================
// V-PR-08: orders/paid Atomic Deduction, Express Tagging & 3x Duplicate Idempotency
// ============================================================================
const cycleMemberId = 'cust-pr-cycle-001';
const cycleEmail = 'cycle@spacevanta.test';

async function postSignedWebhook(path, payload) {
  const raw = JSON.stringify(payload);
  return reqJson(`${PROMOTION_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopline-Hmac-Sha256': signHmacHex(raw, SHOPLINE_WEBHOOK_SECRET)
    },
    body: raw
  });
}

await runTest('V-PR-08', 'orders/paid 原子扣次、快线履约打标与 3 次防重幂等', async () => {
  // Invalid HMAC must return 401
  const badHook = await reqJson(`${PROMOTION_URL}/privilege/webhook/orders-paid`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopline-Hmac-Sha256': 'bad' },
    body: '{"id":"ORD-BAD"}'
  });
  assert.equal(badHook.status, 401);

  const orderPayload = {
    id: 'ORD-PR-9001',
    currency: 'USD',
    customer: { id: cycleMemberId, email: cycleEmail },
    sv_priv_l2_express: true,
    sv_express_subsidy_cents: 690,
    line_items: [{ sku: 'PRIV-TASTE-01', properties: { _sv_priv_seat_claim: '1', _sv_priv_l2_express: '1' } }]
  };

  // Deliver SAME order 3 times -> must deduct only ONCE!
  const r1 = await postSignedWebhook('/privilege/webhook/orders-paid', orderPayload);
  const r2 = await postSignedWebhook('/privilege/webhook/orders-paid', orderPayload);
  const r3 = await postSignedWebhook('/privilege/webhook/orders-paid', orderPayload);

  assert.equal(r1.status, 200);
  assert.equal(r1.json.svCoveredExpress, 1);
  assert.equal(r1.json.orderFulfillmentTag, 'SV_PRIV_L2_EXPRESS_COVERED');
  assert.equal(r1.json.passbook.tastingSeatsRemaining, 2);
  assert.equal(r1.json.passbook.expressPassesRemaining, 0);
  assert.equal(r1.json.passbook.stampsVerified, 1);

  assert.equal(r2.json.passbook.tastingSeatsRemaining, 2);
  assert.equal(r2.json.passbook.expressPassesRemaining, 0);
  assert.equal(r2.json.passbook.stampsVerified, 1);

  assert.equal(r3.json.passbook.tastingSeatsRemaining, 2);
  assert.equal(r3.json.passbook.expressPassesRemaining, 0);
  assert.equal(r3.json.passbook.stampsVerified, 1);

  return `3x duplicate ORD-PR-9001 deducted exactly once (tasting 3->2, express 1->0, stamps 0->1, tag=SV_PRIV_L2_EXPRESS_COVERED)`;
});

// ============================================================================
// V-PR-09: orders/cancelled Unfulfilled Refund Rollback
// ============================================================================
await runTest('V-PR-09', 'orders/cancelled 未发货全额退单幂等回滚', async () => {
  const cancelPayload = {
    id: 'ORD-PR-9001',
    fulfillment_status: null,
    customer: { id: cycleMemberId }
  };
  const c1 = await postSignedWebhook('/privilege/webhook/orders-cancelled', cancelPayload);
  assert.equal(c1.status, 200);
  assert.equal(c1.json.passbook.tastingSeatsRemaining, 3);
  assert.equal(c1.json.passbook.expressPassesRemaining, 1);
  assert.equal(c1.json.passbook.stampsVerified, 0);

  // Duplicate cancel webhook must be idempotent (never over-refund to 4!)
  const c2 = await postSignedWebhook('/privilege/webhook/orders-cancelled', cancelPayload);
  assert.equal(c2.json.passbook.tastingSeatsRemaining, 3);
  assert.equal(c2.json.passbook.expressPassesRemaining, 1);
  assert.equal(c2.json.passbook.stampsVerified, 0);

  return `ORD-PR-9001 cancelled -> seats restored 2->3, express 0->1, stamps 1->0; duplicate cancel idempotent`;
});

// ============================================================================
// V-PR-10: PM-03 3-Stamp Automatic Passbook Cycle Renewal (Cycle 1 -> 2)
// ============================================================================
await runTest('V-PR-10', 'PM-03 集满 3 章自动续发新一轮 Passbook（Cycle 1 -> 2）', async () => {
  const o1 = await postSignedWebhook('/privilege/webhook/orders-paid', {
    id: 'ORD-PR-C1',
    currency: 'USD',
    customer: { id: cycleMemberId, email: cycleEmail },
    sv_priv_l2_express: true,
    line_items: [{ sku: 'PRIV-TASTE-01', properties: { _sv_priv_seat_claim: '1' } }]
  });
  assert.equal(o1.json.passbook.stampsVerified, 1);
  assert.equal(o1.json.passbook.tastingSeatsRemaining, 2);

  const o2 = await postSignedWebhook('/privilege/webhook/orders-paid', {
    id: 'ORD-PR-C2',
    currency: 'USD',
    customer: { id: cycleMemberId, email: cycleEmail },
    line_items: [{ sku: 'PRIV-TASTE-01', properties: { _sv_priv_seat_claim: '1' } }]
  });
  assert.equal(o2.json.passbook.stampsVerified, 2);
  assert.equal(o2.json.passbook.tastingSeatsRemaining, 1);

  const o3 = await postSignedWebhook('/privilege/webhook/orders-paid', {
    id: 'ORD-PR-C3',
    currency: 'USD',
    customer: { id: cycleMemberId, email: cycleEmail },
    line_items: [{ sku: 'PRIV-TASTE-01', properties: { _sv_priv_seat_claim: '1' } }]
  });
  assert.equal(o3.status, 200);
  assert.equal(o3.json.renewedCycle, 2, '3rd paid stamp must auto-renew cycle 1->2');
  assert.equal(o3.json.passbook.cycle, 2);
  assert.equal(o3.json.passbook.stampsVerified, 0);
  assert.equal(o3.json.passbook.tastingSeatsRemaining, 3, 'PM-01 must renew back to 3 tasting seats');
  assert.equal(o3.json.passbook.expressPassesRemaining, 1, 'PM-02 L2 must renew back to 1 express pass');

  return `3 verified paid orders -> Cycle 1->2 auto-renewed: tastingSeats=3, expressPasses=1, stamps=0`;
});

// ============================================================================
// V-PR-11: <=3000ms Timeout & ?sv_kv=off Silent Degradation
// ============================================================================
await runTest('V-PR-11', '3000ms 超时与 ?sv_kv=off 静默降级', async () => {
  const degHub = await reqJson(`${PROMOTION_URL}/privilege/hub?market=us&sv_kv=off&sv_test_timeout=1`);
  assert.equal(degHub.status, 200, 'Downstream timeout must never crash /privilege/hub');
  assert.equal(degHub.json.ok, true);
  assert.equal(degHub.json.degraded, true);
  assert.equal(degHub.headers['cache-control'], 'no-store', '?sv_kv=off must bypass cache');
  assert.equal(degHub.json.mechanisms.length, 3, 'Static D1 mechanism shells stay intact during upstream timeout');

  const degFreight = await reqJson(`${PROMOTION_URL}/privilege/freight-eval?sv_kv=off`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ market: 'us', preDiscountSubtotalCents: 6000, paidItemCount: 5, simulateTimeout: true })
  });
  assert.equal(degFreight.status, 200);
  assert.equal(degFreight.json.degraded, true);
  assert.equal(degFreight.json.level2.expressQueue.status, 'DEGRADED_FALLBACK');

  return `Timeout + ?sv_kv=off returned HTTP 200 degraded=true, Cache-Control=no-store, 3 mechanism shells intact (zero crash)`;
});

// ============================================================================
// V-PR-12: Protected Boundaries, Zero Manufacturing Claims, Zero Sold-by & Zero KV Scan
// ============================================================================
await runTest('V-PR-12', '禁区与合规词全仓扫描', async () => {
  const diffFiles = execSync('git diff --name-only origin/main', { encoding: 'utf8' }).split('\n').filter(Boolean);
  assert.equal(diffFiles.includes('protected-data.json'), false, 'protected-data.json must have 0 edits');
  assert.equal(diffFiles.some((f) => f.startsWith('workers/shipping-intelligence/')), false, 'shipping-intelligence must have 0 edits');
  assert.equal(diffFiles.some((f) => /checkout/i.test(f)), false, 'Checkout must have 0 edits');

  const promoToml = fs.readFileSync('workers/promotion/wrangler.toml', 'utf8');
  assert.equal(/kv_namespaces/i.test(promoToml), false, 'Zero KV bindings allowed (KV Five-Ban)');

  const promoSrc = ['index.js', 'engine.js', 'ports.js', 'auth.js']
    .map((f) => fs.readFileSync(`workers/promotion/src/${f}`, 'utf8'))
    .join('\n');
  assert.equal(/Space Express/i.test(promoSrc), false, 'Forbidden carrier name "Space Express" found in promotion src');
  assert.equal(/Sold by/i.test(promoSrc), false, 'Forbidden "Sold by" found in promotion src');
  assert.equal(/own factory|自有工厂|排产承诺|生产制造服务/i.test(promoSrc), false, 'Forbidden manufacturing promise found in promotion src');

  // Verify operator disclosure appears in /privilege/hub
  const hubCheck = await reqJson(`${PROMOTION_URL}/privilege/hub?market=us`);
  assert.ok(hubCheck.json.operatorDisclosure.includes('广东空间跨境电商物流有限公司'));

  return `protected-data/shipping/checkout diffs=0; KV bindings=0; zero banned carrier/Sold-by/manufacturing copy; operator disclosure verified`;
});

const failed = results.filter((r) => r.status !== 'PASS');
console.log(`\nPROMOTION SUMMARY: ${results.length - failed.length}/${results.length} PASS`);
if (process.env.REPORT_JSON) {
  fs.writeFileSync(process.env.REPORT_JSON, JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2));
}
if (failed.length > 0) {
  process.exit(1);
}
