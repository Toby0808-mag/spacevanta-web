/**
 * T07 3-Worker Privilege Alignment End-to-End Verification Suite (V-3W-01 .. V-3W-05)
 *
 * Runs against LIVE local 4-Worker stack (`shipping-intelligence` + `catalog-r002` + `promotion-r003` + `bundle-r004`)
 * with `PROMOTION_V2_LIVE="true"` and isolated local D1 databases (zero production writes; zero KV).
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const CATALOG_URL = process.env.CATALOG_URL || 'http://127.0.0.1:8788';
const BUNDLE_URL = process.env.BUNDLE_URL || 'http://127.0.0.1:8787';
const PROMOTION_URL = process.env.PROMOTION_URL || 'http://127.0.0.1:8786';
const ADMIN_KEY = process.env.ADMIN_KEY || 't07-sandbox-admin-token';
const SHOPLINE_WEBHOOK_SECRET = process.env.SHOPLINE_WEBHOOK_SECRET || 't07-sandbox-webhook-secret';
const PRIV_SECRET = process.env.PRIV_TOKEN_SIGNING_SECRET || 't07-sandbox-priv-secret';

const results = [];

function signHmacHex(raw, secret) {
  return crypto.createHmac('sha256', secret).update(raw, 'utf8').digest('hex');
}

function makeCustomerToken(customerId, email = null) {
  const payload = Buffer.from(
    JSON.stringify({ customerId, email, exp: Math.floor(Date.now() / 1000) + 3600 }),
    'utf8'
  )
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
  return `${payload}.${signHmacHex(payload, PRIV_SECRET)}`;
}

function makeAssertionHeaders(customerId, email) {
  const ts = String(Math.floor(Date.now() / 1000));
  const emailNorm = String(email || '').trim().toLowerCase();
  const sig = signHmacHex(`${customerId}|${emailNorm}|${ts}`, PRIV_SECRET);
  return {
    'X-SV-Customer-Id': customerId,
    'X-SV-Customer-Email': emailNorm,
    'X-SV-Customer-Ts': ts,
    'X-SV-Customer-Sig': sig
  };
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
  return { status: resp.status, json };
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
// V-3W-01: App Proxy `/apps/privilege/*` + `sv-privilege-pass` Schema & `tasting_sachet`
// ============================================================================
await runTest('V-3W-01', 'App Proxy /apps/privilege/* 路由与 privilege-pass 页面契约对齐', async () => {
  const health = await reqJson(`${PROMOTION_URL}/apps/privilege/hub?market=us`);
  assert.equal(health.status, 200);
  assert.equal(health.json.ok, true);
  assert.equal(health.json.authMode, 'PREVIEW_GUEST');
  const pm01 = health.json.mechanisms.find((m) => m.primitive === 'PM_01_SLOT_BOOST');
  assert.ok(pm01 && Array.isArray(pm01.tastingPool) && pm01.tastingPool.length >= 1);
  const sample = pm01.tastingPool[0];
  assert.equal(sample.formFactor, 'tasting_sachet', 'Wave 1A tasting_sachet must propagate through promotion');
  assert.ok(sample.labReportId && sample.labReportRef, 'Both labReportId & labReportRef must be present for sv-privilege-pass');
  assert.equal(typeof sample.checkoutReady, 'boolean');

  // Verify CA /apps/privilege/hub strictly filters to non-food tasting items
  const caHub = await reqJson(`${PROMOTION_URL}/apps/privilege/hub?market=ca`);
  assert.equal(caHub.status, 200);
  const caPm01 = caHub.json.mechanisms.find((m) => m.primitive === 'PM_01_SLOT_BOOST');
  assert.ok(caPm01.tastingPool.length >= 1);
  assert.ok(caPm01.tastingPool.every((it) => it.edible === false && it.formFactor === 'tasting_sachet'));

  return `App Proxy /apps/privilege/hub 200 OK; US/CA formFactor=tasting_sachet + labReportId + checkoutReady aligned`;
});

// ============================================================================
// V-3W-02: Privilege Preselect -> Bundle `/bundle/evaluate` & `/bundle/match-cart` 3-Worker Handoff
// ============================================================================
const alignedMemberId = 'cust-3w-align-01';
const alignedEmail = 'align3w@spacevanta.test';

await runTest('V-3W-02', 'Privilege 预选试吃跨页回填 Bundle 评估与购物车事件（PROMOTION_V2_LIVE=true）', async () => {
  // 1. Member preselects PRIV-TASTE-01 via App Proxy /apps/privilege/preselect
  const pre = await reqJson(`${PROMOTION_URL}/apps/privilege/preselect`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...makeAssertionHeaders(alignedMemberId, alignedEmail) },
    body: JSON.stringify({ market: 'us', tastingSku: 'PRIV-TASTE-01', activateExpress: true })
  });
  assert.equal(pre.status, 200);
  assert.equal(pre.json.preselectedSku, 'PRIV-TASTE-01');
  assert.ok(pre.json.privToken && pre.json._sv_priv_token, 'Must return both privToken and _sv_priv_token');
  assert.equal(pre.json.privToken, pre.json._sv_priv_token);

  // 2. Bundle /bundle/evaluate with PROMOTION_V2_LIVE=true reflects live Promotion wallet, preselectedSku & PM-02 L2
  const memberToken = makeCustomerToken(alignedMemberId, alignedEmail);
  const ev = await reqJson(`${BUNDLE_URL}/bundle/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      mode: 'bundle_standalone',
      anchorPool: 'pool_1',
      customerToken: memberToken,
      claimPrivilegeTasting: true,
      bays: [
        { bayIndex: 1, skuId: 'P1-01' },
        { bayIndex: 2, skuId: 'P2-01' },
        { bayIndex: 3, skuId: 'P3-01' },
        { bayIndex: 4, skuId: 'P4-01' },
        { bayIndex: 5, skuId: 'P5-05' }
      ]
    })
  });
  assert.equal(ev.status, 200);
  assert.equal(ev.json.bay6Privilege.status, 'CLAIMED_ACTIVE');
  assert.equal(ev.json.bay6Privilege.entitlementSource, 'promotion_v2_live');
  assert.equal(ev.json.bay6Privilege.tastingItem.skuId, 'PRIV-TASTE-01');
  assert.equal(ev.json.bay6Privilege.tastingItem.formFactor, 'tasting_sachet');
  assert.equal(ev.json.tier.discountPct, 10);
  assert.equal(ev.json.tier.autoDiscountTag, 'SV-ROUTINE-10-PRIV');
  assert.ok(ev.json.shippingContext.privilegeFreight, 'PM-02 privilegeFreight must be injected into /bundle/evaluate');
  assert.equal(ev.json.shippingContext.privilegeFreight.level2.expressQueue.status, 'AUTO_ENROLLED');

  // 3. Bundle /bundle/match-cart ALSO receives live PM-01 + PM-02 freight perks + preselectedSku!
  const mc = await reqJson(`${BUNDLE_URL}/bundle/match-cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      customerToken: memberToken,
      items: [
        { variant_id: '99001', quantity: 1 },
        { variant_id: '99002', quantity: 1 },
        { variant_id: '99003', quantity: 1 },
        { variant_id: '99004', quantity: 1 },
        { variant_id: '99005', quantity: 1 },
        { key: 'line_tasting_3w', sku: 'PRIV-TASTE-01', quantity: 1, properties: { _sv_priv_seat_claim: '1' } }
      ]
    })
  });
  assert.equal(mc.status, 200);
  assert.equal(mc.json.bay6Privilege.entitlementSource, 'promotion_v2_live');
  assert.equal(mc.json.bay6Privilege.preselectedSku, 'PRIV-TASTE-01');
  assert.equal(mc.json.bay6Privilege.remainingCredits, 3);
  assert.equal(mc.json.tier.autoDiscountTag, 'SV-ROUTINE-10-PRIV');
  assert.ok(mc.json.shippingContext.privilegeFreight, 'PM-02 privilegeFreight must be injected into /bundle/match-cart');
  assert.equal(mc.json.shippingContext.privilegeFreight.level2.expressQueue.extraCostCoveredBySv, true);

  return `Preselect -> /bundle/evaluate & /bundle/match-cart both live-sourced from promotion_v2_live (PM-01 10% + PM-02 AUTO_ENROLLED $0 Co-Pay)`;
});

// ============================================================================
// V-3W-03: PM-03 Anti-Micro-Order Stamp Guard (L4_REVIEW §4 #3)
// ============================================================================
const guardMemberId = 'cust-3w-guard-01';
const guardEmail = 'guard3w@spacevanta.test';

async function postPromoWebhook(path, payload) {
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

await runTest('V-3W-03', 'PM-03 集章防 $5 微单套利守卫与合格套组正常集章', async () => {
  // 1. $5.00 single-item non-bundle order -> MUST be blocked (stamps remain 0)
  const micro = await postPromoWebhook('/privilege/webhook/orders-paid', {
    id: 'ORD-MICRO-001',
    currency: 'USD',
    total_price: '5.00',
    customer: { id: guardMemberId, email: guardEmail },
    line_items: [{ sku: 'SINGLE-CHEAP-ITEM', quantity: 1 }]
  });
  assert.equal(micro.status, 200);
  assert.ok(micro.json.actions.includes('PM03_MICRO_ORDER_BLOCKED'), 'Micro order must be blocked from earning PM-03 stamp');
  assert.equal(micro.json.passbook.stampsVerified, 0);

  // 2. Qualifying Routine Bundle order (SV-ROUTINE-5, 3 items, $38.00) -> earns 1 stamp!
  const qual = await postPromoWebhook('/privilege/webhook/orders-paid', {
    id: 'ORD-ROUTINE-002',
    currency: 'USD',
    total_price: '38.00',
    discount_codes: [{ code: 'SV-ROUTINE-5' }],
    customer: { id: guardMemberId, email: guardEmail },
    line_items: [
      { sku: 'P1-01', quantity: 1 },
      { sku: 'P2-01', quantity: 1 },
      { sku: 'P3-01', quantity: 1 }
    ]
  });
  assert.equal(qual.status, 200);
  assert.ok(qual.json.actions.includes('PM03_STAMP_EARNED'));
  assert.equal(qual.json.passbook.stampsVerified, 1);

  return `$5 1-item micro-order blocked (stamps=0); qualifying SV-ROUTINE-5 order earned stamp (stamps=1)`;
});

// ============================================================================
// V-3W-04: Unified Webhook Single-SSOT Deduction & Refund Reflected Instantly in Bundle
// ============================================================================
await runTest('V-3W-04', 'orders/paid 扣次与 orders/cancelled 退回在 Bundle 实时同步可见', async () => {
  const memberToken = makeCustomerToken(alignedMemberId, alignedEmail);

  // 1. Pay order with tasting seat + express pass via promotion webhook
  const paid = await postPromoWebhook('/privilege/webhook/orders-paid', {
    id: 'ORD-3W-SYNC-101',
    currency: 'USD',
    total_price: '71.00',
    sv_priv_l2_express: true,
    customer: { id: alignedMemberId, email: alignedEmail },
    line_items: [{ sku: 'PRIV-TASTE-01', properties: { _sv_priv_seat_claim: '1', _sv_priv_l2_express: '1' } }]
  });
  assert.equal(paid.status, 200);
  assert.equal(paid.json.passbook.tastingSeatsRemaining, 2);

  // 2. Bundle /bundle/match-cart IMMEDIATELY observes remainingCredits === 2 from Promotion D1!
  const mcAfterPaid = await reqJson(`${BUNDLE_URL}/bundle/match-cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      customerToken: memberToken,
      items: [
        { variant_id: '99001', quantity: 1 },
        { variant_id: '99002', quantity: 1 },
        { variant_id: '99003', quantity: 1 },
        { variant_id: '99004', quantity: 1 },
        { variant_id: '99005', quantity: 1 }
      ]
    })
  });
  assert.equal(mcAfterPaid.json.bay6Privilege.remainingCredits, 2);
  assert.equal(mcAfterPaid.json.bay6Privilege.entitlementSource, 'promotion_v2_live');

  // 3. Cancel unfulfilled order -> promotion refunds 2->3 -> Bundle immediately sees 3 again!
  const canc = await postPromoWebhook('/privilege/webhook/orders-cancelled', {
    id: 'ORD-3W-SYNC-101',
    fulfillment_status: null,
    customer: { id: alignedMemberId }
  });
  assert.equal(canc.status, 200);
  assert.equal(canc.json.passbook.tastingSeatsRemaining, 3);

  const mcAfterCancel = await reqJson(`${BUNDLE_URL}/bundle/match-cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      customerToken: memberToken,
      items: [
        { variant_id: '99001', quantity: 1 },
        { variant_id: '99002', quantity: 1 },
        { variant_id: '99003', quantity: 1 },
        { variant_id: '99004', quantity: 1 },
        { variant_id: '99005', quantity: 1 }
      ]
    })
  });
  assert.equal(mcAfterCancel.json.bay6Privilege.remainingCredits, 3);

  return `orders/paid 3->2 & orders/cancelled 2->3 reflected instantaneously in Bundle /bundle/match-cart via promotion_v2_live`;
});

// ============================================================================
// V-3W-05: 3-Worker Health Parity + Protected Boundary & Zero KV Audit
// ============================================================================
await runTest('V-3W-05', '三 Worker 健康联动、版本一致与禁区/零 KV 静态扫描', async () => {
  const [hc, hb, hp] = await Promise.all([
    reqJson(`${CATALOG_URL}/health`),
    reqJson(`${BUNDLE_URL}/health`),
    reqJson(`${PROMOTION_URL}/health`)
  ]);
  assert.equal(hc.status, 200);
  assert.equal(hc.json.version, 'catalog-r002');
  assert.equal(hb.status, 200);
  assert.equal(hb.json.version, 'bundle-r004');
  assert.equal(hb.json.promotionBound, true);
  assert.equal(hb.json.promotionV2Live, true);
  assert.equal(hp.status, 200);
  assert.equal(hp.json.version, 'promotion-r003');
  assert.equal(hp.json.catalogBound, true);
  assert.equal(hp.json.shippingBound, true);

  const diffFiles = execSync('git diff --name-only origin/main', { encoding: 'utf8' }).split('\n').filter(Boolean);
  assert.equal(diffFiles.includes('protected-data.json'), false);
  assert.equal(diffFiles.some((f) => f.startsWith('workers/shipping-intelligence/')), false);
  assert.equal(diffFiles.some((f) => /checkout/i.test(f)), false);

  const allTomls = ['catalog', 'bundle', 'promotion']
    .map((w) => fs.readFileSync(`workers/${w}/wrangler.toml`, 'utf8'))
    .join('\n');
  assert.equal(/kv_namespaces/i.test(allTomls), false, 'Zero KV namespaces across all 3 workers');

  return `catalog-r002 + bundle-r004 (promotionV2Live=true) + promotion-r003 all 200 OK; 0 protected/checkout diffs; 0 KV bindings`;
});

const passCount = results.filter((r) => r.status === 'PASS').length;
const failCount = results.filter((r) => r.status === 'FAIL').length;
console.log(`\n3WORKER_ALIGN_SUMMARY: PASS=${passCount}/${results.length} FAIL=${failCount}`);
if (failCount > 0) {
  process.exit(1);
}
