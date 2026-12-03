/**
 * T07 Local Isolated Sandbox Verification Suite for Catalog r002 + Bundle r003 (V-AD-01 .. V-AD-08)
 *
 * Tests against LIVE local `wrangler dev --local` Workers + isolated local D1 + local Mock Shopline OpenAPI v20260901:
 *   - D1-driven Shopline PriceRule + DiscountCode auto-provisioning, negative-value retry, orphan rollback & drift self-heal
 *   - Incremental metafields (`sv_catalog.discount_eligible`, `sv_scene.discount_mode`), rolling cursor & smart_collections
 *   - Real-time Purchase Event Smart Tier-Matching (`POST /bundle/match-cart` & `POST /bundle/evaluate`)
 *   - Zero production D1 / Shopline writes; zero KV; zero Checkout edits.
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

const CATALOG_URL = process.env.CATALOG_URL || 'http://127.0.0.1:8788';
const BUNDLE_URL = process.env.BUNDLE_URL || 'http://127.0.0.1:8787';
const MOCK_SHOPLINE_URL = process.env.MOCK_SHOPLINE_URL || 'http://127.0.0.1:18991';
const ADMIN_KEY = process.env.ADMIN_KEY || 't07-sandbox-admin-token';
const PRIV_SECRET = process.env.PRIV_TOKEN_SIGNING_SECRET || 't07-sandbox-priv-secret';

const results = [];

function signHmacHex(rawBody, secret) {
  return crypto.createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');
}

function makeCustomerToken(customerId) {
  const payload = Buffer.from(
    JSON.stringify({ customerId, exp: Math.floor(Date.now() / 1000) + 3600 }),
    'utf8'
  )
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
  const sig = signHmacHex(payload, PRIV_SECRET);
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
// V-AD-01: Catalog r002 Incremental Metafields + Rolling Cursor + Smart Collections + Diag
// ============================================================================
await runTest('V-AD-01', '增量元字段字典、滚动游标分批拉取与智能分类并集诊断', async () => {
  // 1. Verify ensure-metafield-definitions dryRun returns all 21 definitions with access.admin = NONE
  const defRes = await reqJson(`${CATALOG_URL}/catalog/admin/ensure-metafield-definitions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ADMIN_KEY}` },
    body: JSON.stringify({ dryRun: true })
  });
  assert.equal(defRes.status, 200);
  assert.equal(defRes.json.ok, true);
  assert.equal(defRes.json.definitions.length, 21);
  assert.ok(defRes.json.definitions.every((d) => d.access?.admin === 'NONE'));
  assert.ok(defRes.json.definitions.some((d) => d.namespace === 'sv_catalog' && d.key === 'discount_eligible'));
  assert.ok(defRes.json.definitions.some((d) => d.namespace === 'sv_scene' && d.key === 'discount_mode'));

  // 2. Run 2 rolling sync batches against Mock Shopline (40 products + 38 manual/smart collections)
  const sync1 = await reqJson(`${CATALOG_URL}/catalog/admin/sync-now`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ADMIN_KEY}` },
    body: JSON.stringify({ mode: 'full', includeDiag: true })
  });
  assert.equal(sync1.status, 200);
  assert.equal(sync1.json.ok, true);
  const diag1 = sync1.json.metafieldDiag;
  assert.ok(diag1, 'metafieldDiag must be returned when includeDiag=true');
  assert.equal(diag1.productsFetched, 40);
  assert.equal(diag1.collectionsFetched, 38);
  assert.ok(
    diag1.productMetafieldCalls + diag1.collectionMetafieldCalls <= 32,
    `Metafield subrequests must stay <= 32, got ${diag1.productMetafieldCalls + diag1.collectionMetafieldCalls}`
  );

  // Run batch 2 & 3 so rolling cursor wraps through remaining products & collections (including smart collection #38)
  await reqJson(`${CATALOG_URL}/catalog/admin/sync-now`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ADMIN_KEY}` },
    body: JSON.stringify({ mode: 'full', includeDiag: true })
  });
  await reqJson(`${CATALOG_URL}/catalog/admin/sync-now`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ADMIN_KEY}` },
    body: JSON.stringify({ products: [], includeDiag: true })
  });

  // Verify smart collection #38 `scene-smart-tea-bar` is enabled with discountMode = 'scene_standalone_only'
  const smartScene = await reqJson(`${CATALOG_URL}/catalog/scenes/scene-smart-tea-bar?market=us`);
  assert.equal(smartScene.status, 200);
  assert.equal(smartScene.json.scene.discountMode, 'scene_standalone_only');

  // Verify P4-LTD-01 has discountEligible === false while P1-01..P5-05 synced items have checkoutReady=true & discountEligible=true
  const poolUs = await reqJson(`${CATALOG_URL}/catalog/bundle-pool?market=us&sv_kv=off`);
  const ltdItem = poolUs.json.items.find((i) => i.skuId === 'P4-LTD-01');
  const p101 = poolUs.json.items.find((i) => i.skuId === 'P1-01');
  assert.ok(ltdItem, 'P4-LTD-01 must be synced into catalog');
  assert.equal(ltdItem.discountEligible, false);
  assert.equal(ltdItem.checkoutReady, true);
  assert.equal(p101.discountEligible, true);
  assert.equal(p101.checkoutReady, true);

  return `21 metafield defs (access=NONE), rolling cursor <=32 subreqs hydrated 40 prods + 38 manual/smart cols, P4-LTD-01 discountEligible=false`;
});

// ============================================================================
// V-AD-02: DryRun Preview & Zero-Write Safety + P4-LTD-01 Exclusion
// ============================================================================
await runTest('V-AD-02', 'DryRun 只读预演与非参折单品自动剔除白名单校验', async () => {
  const mockBefore = await reqJson(`${MOCK_SHOPLINE_URL}/__mock/state`);
  assert.equal(mockBefore.json.priceRules.length, 0);

  const dry = await reqJson(`${BUNDLE_URL}/bundle/admin/sync-discounts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ADMIN_KEY}` },
    body: JSON.stringify({ dryRun: true })
  });
  assert.equal(dry.status, 200);
  assert.equal(dry.json.ok, true);
  assert.equal(dry.json.dryRun, true);
  assert.equal(dry.json.entitledProductCount, 5, 'Must include 5 discountEligible=true products and exclude P4-LTD-01');
  assert.equal(dry.json.actions.length, 4);

  for (const act of dry.json.actions) {
    assert.equal(act.action, 'would_create');
    assert.ok(!act.plannedPriceRule.entitled_product_ids.includes('9006'), 'P4-LTD-01 (9006) must be excluded from PriceRule');
  }

  const mockAfter = await reqJson(`${MOCK_SHOPLINE_URL}/__mock/state`);
  assert.equal(mockAfter.json.priceRules.length, 0, 'dryRun must make 0 writes to Shopline');

  return `dryRun=true made 0 Shopline writes; 5 entitled products selected (9006 excluded); 4 tiers planned`;
});

// ============================================================================
// V-AD-03: Negative Percentage Retry + Partial Code Failure Rollback + Full Provisioning
// ============================================================================
await runTest('V-AD-03', 'Shopline 后台自动建码、负号重试与半程失败自动回滚', async () => {
  // Inject a 1-time 422 failure on SV-ROUTINE-8 discount_code creation to verify orphan PriceRule rollback
  await reqJson(`${MOCK_SHOPLINE_URL}/__mock/inject`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ failDiscountCodeOnceFor: 'SV-ROUTINE-8', requireNegativeValue: true })
  });

  const partialRun = await reqJson(`${BUNDLE_URL}/bundle/admin/sync-discounts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ADMIN_KEY}` },
    body: JSON.stringify({ dryRun: false, apply: true })
  });
  assert.equal(partialRun.status, 502, 'Partial failure must report non-200 so alerting catches it');
  const failedT2 = partialRun.json.actions.find((a) => a.discountCode === 'SV-ROUTINE-8');
  assert.ok(failedT2 && failedT2.action === 'failed' && failedT2.rolledBack === true, 'Orphan PriceRule must be rolled back');

  // Verify Mock Shopline has exact 3 rules (zero orphan price rule for SV-ROUTINE-8!)
  const midState = await reqJson(`${MOCK_SHOPLINE_URL}/__mock/state`);
  assert.equal(midState.json.priceRules.length, 3, 'Orphan PriceRule must have been deleted on rollback');

  // Re-run sync-discounts -> heals the remaining SV-ROUTINE-8 rule cleanly, leaving 3 unchanged + 1 created!
  const fullRun = await reqJson(`${BUNDLE_URL}/bundle/admin/sync-discounts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ADMIN_KEY}` },
    body: JSON.stringify({ dryRun: false, apply: true })
  });
  assert.equal(fullRun.status, 200);
  assert.equal(fullRun.json.ok, true);
  assert.equal(fullRun.json.summary.unchanged, 3);
  assert.equal(fullRun.json.summary.created, 1);

  const statusRes = await reqJson(`${BUNDLE_URL}/bundle/admin/discounts-status`, {
    headers: { Authorization: `Bearer ${ADMIN_KEY}` }
  });
  assert.equal(statusRes.status, 200);
  assert.equal(statusRes.json.discounts.filter((d) => d.status === 'live').length, 4);
  assert.ok(statusRes.json.discounts.every((d) => d.valueStyle === 'negative'));

  return `Negative value "-5/-8/-10" auto-adapted, 422 code failure rolled back orphan rule, retry converged 4/4 live rules`;
});

// ============================================================================
// V-AD-04: Remote Drift Detection & Pool Expansion Auto-Self-Heal
// ============================================================================
await runTest('V-AD-04', '后台误删规则与新商品入池哈希漂移自动自愈', async () => {
  // 1. Simulate merchant accidentally deleting SV-ROUTINE-10 in Shopline Admin
  await reqJson(`${MOCK_SHOPLINE_URL}/__mock/delete-by-title`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'SV-ROUTINE-10' })
  });

  // 2. Sync a new 6th eligible product (P3-02, id=9007) into Catalog
  await reqJson(`${CATALOG_URL}/catalog/admin/sync-now`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ADMIN_KEY}` },
    body: JSON.stringify({
      products: [
        {
          id: '9007',
          title: 'Roasted Almond Sea Salt Crisp',
          handle: 'roasted-almond-crisp-live',
          status: 'active',
          variants: [{ id: '99007', sku: 'P3-02', price: '11.00', inventory_quantity: 60 }],
          metafields: [
            { namespace: 'sv_catalog', key: 'pool_id', value: 'pool_3' },
            { namespace: 'sv_catalog', key: 'sku_code', value: 'P3-02' },
            { namespace: 'sv_catalog', key: 'discount_eligible', value: 'true' }
          ]
        }
      ]
    })
  });

  // 3. Reconcile discounts -> entitledHash changed (5 -> 6 products), all 4 rules rebuilt with 6 entitled product IDs!
  const healRun = await reqJson(`${BUNDLE_URL}/bundle/admin/sync-discounts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ADMIN_KEY}` },
    body: JSON.stringify({ dryRun: false, apply: true })
  });
  assert.equal(healRun.status, 200);
  assert.equal(healRun.json.entitledProductCount, 6);
  assert.equal(healRun.json.summary.healed, 4);

  // 4. Immediate second run must be 100% idempotent (unchanged = 4)
  const idempRun = await reqJson(`${BUNDLE_URL}/bundle/admin/sync-discounts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ADMIN_KEY}` },
    body: JSON.stringify({ dryRun: false, apply: true })
  });
  assert.equal(idempRun.json.summary.unchanged, 4);

  return `Deleted SV-ROUTINE-10 + new SKU P3-02 (5->6 entitled) auto-healed all 4 rules; immediate re-run unchanged=4`;
});

// ============================================================================
// V-AD-05: Real-Time Purchase Event Smart Tier Matching (<3 / 3 / 4 / 6 + Non-Eligible Isolation)
// ============================================================================
await runTest('V-AD-05', '用户购物车事件实时判档（2/3/4/6 件阶梯与非参折商品隔离）', async () => {
  // 2 items -> locked, clearDiscountCode=true
  const c2 = await reqJson(`${BUNDLE_URL}/bundle/match-cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      items: [
        { variant_id: '99001', quantity: 1 }, // P1-01 ($14)
        { variant_id: '99002', quantity: 1 }  // P2-01 ($12)
      ]
    })
  });
  assert.equal(c2.json.discountResolution.matched, false);
  assert.equal(c2.json.discountResolution.clearDiscountCode, true);
  assert.equal(c2.json.discountResolution.autoApplyDiscountCode, null);
  assert.equal(c2.json.discountResolution.checkoutRedirectPath, '/checkout');

  // 2 eligible items + 1 P4-LTD-01 (discountEligible=false) -> STILL locked (2 eligible < 3), P4-LTD-01 charged full price
  const c2PlusLtd = await reqJson(`${BUNDLE_URL}/bundle/match-cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      items: [
        { variant_id: '99001', quantity: 1 },
        { variant_id: '99002', quantity: 1 },
        { variant_id: '99006', quantity: 1 } // P4-LTD-01 ($25, discountEligible=false)
      ]
    })
  });
  assert.equal(c2PlusLtd.json.counts.eligiblePaidUnits, 2);
  assert.equal(c2PlusLtd.json.counts.excludedPaidUnits, 1);
  assert.equal(c2PlusLtd.json.discountResolution.matched, false);
  assert.equal(c2PlusLtd.json.pricing.discountAmountCents, 0);

  // 3 eligible items -> SV-ROUTINE-5 (5% off)
  const c3 = await reqJson(`${BUNDLE_URL}/bundle/match-cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      items: [
        { variant_id: '99001', quantity: 1 },
        { variant_id: '99002', quantity: 1 },
        { variant_id: '99003', quantity: 1 }
      ]
    })
  });
  assert.equal(c3.json.discountResolution.autoApplyDiscountCode, 'SV-ROUTINE-5');
  assert.equal(c3.json.discountResolution.discountPct, 5);
  assert.equal(c3.json.discountResolution.shoplineRuleLive, true);
  assert.equal(c3.json.discountResolution.checkoutRedirectPath, '/discount/SV-ROUTINE-5?redirect=%2Fcheckout');

  // 4 eligible items -> SV-ROUTINE-8 (8% off)
  const c4 = await reqJson(`${BUNDLE_URL}/bundle/match-cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      items: [
        { variant_id: '99001', quantity: 1 },
        { variant_id: '99002', quantity: 1 },
        { variant_id: '99003', quantity: 1 },
        { variant_id: '99004', quantity: 1 }
      ]
    })
  });
  assert.equal(c4.json.discountResolution.autoApplyDiscountCode, 'SV-ROUTINE-8');
  assert.equal(c4.json.discountResolution.discountPct, 8);

  // 6 eligible items -> SV-ROUTINE-10 (10% off) + pre-discount free shipping ($14+$12+$11+$16+$18+$11 = $82 >= $69 US free ship!)
  const c6 = await reqJson(`${BUNDLE_URL}/bundle/match-cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      items: [
        { variant_id: '99001', quantity: 1 },
        { variant_id: '99002', quantity: 1 },
        { variant_id: '99003', quantity: 1 },
        { variant_id: '99004', quantity: 1 },
        { variant_id: '99005', quantity: 1 },
        { variant_id: '99007', quantity: 1 }
      ]
    })
  });
  assert.equal(c6.json.discountResolution.autoApplyDiscountCode, 'SV-ROUTINE-10');
  assert.equal(c6.json.discountResolution.discountPct, 10);
  assert.equal(c6.json.shippingContext.seaFreeQualified, true);

  return `2->clear, 2+excl->clear, 3->SV-ROUTINE-5(5%), 4->SV-ROUTINE-8(8%), 6->SV-ROUTINE-10(10% + US free ship)`;
});

// ============================================================================
// V-AD-06: Member Bay 6 $0 Tasting Seat Unlock & Cart Item Deletion Anti-Arbitrage Downgrade
// ============================================================================
await runTest('V-AD-06', '会员 5+1 试吃直享 10% 与删减件数自动剥离试吃降档防套利', async () => {
  const memberToken = makeCustomerToken('cust_autosync_vip_01');

  // 1. Registered member with 5 paid items + 1 privilege tasting line -> SV-ROUTINE-10-PRIV (10%)
  const m5Plus1 = await reqJson(`${BUNDLE_URL}/bundle/match-cart`, {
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
        { key: 'line_priv_6', sku: 'PRIV-TASTE-01', quantity: 1, properties: { _sv_priv_seat_claim: '1' } }
      ]
    })
  });
  assert.equal(m5Plus1.json.discountResolution.autoApplyDiscountCode, 'SV-ROUTINE-10-PRIV');
  assert.equal(m5Plus1.json.discountResolution.discountPct, 10);
  assert.equal(m5Plus1.json.cartMutations.stripTastingRequired, false);

  // 2. Shopper removes 1 paid item in Cart Drawer (4 paid + 1 tasting left) -> MUST strip tasting & downgrade to SV-ROUTINE-8 (8%)!
  const m4Plus1 = await reqJson(`${BUNDLE_URL}/bundle/match-cart`, {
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
        { key: 'line_priv_6', sku: 'PRIV-TASTE-01', quantity: 1, properties: { _sv_priv_seat_claim: '1' } }
      ]
    })
  });
  assert.equal(m4Plus1.json.cartMutations.stripTastingRequired, true);
  assert.deepEqual(m4Plus1.json.cartMutations.stripLineKeys, ['line_priv_6']);
  assert.equal(m4Plus1.json.discountResolution.autoApplyDiscountCode, 'SV-ROUTINE-8');
  assert.equal(m4Plus1.json.discountResolution.discountPct, 8);

  // 3. Guest (unregistered) tries 5 paid + 1 tasting -> MUST strip tasting & stay at SV-ROUTINE-8 (8%)!
  const guest5Plus1 = await reqJson(`${BUNDLE_URL}/bundle/match-cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      items: [
        { variant_id: '99001', quantity: 1 },
        { variant_id: '99002', quantity: 1 },
        { variant_id: '99003', quantity: 1 },
        { variant_id: '99004', quantity: 1 },
        { variant_id: '99005', quantity: 1 },
        { key: 'line_priv_guest', sku: 'PRIV-TASTE-01', quantity: 1, properties: { _sv_priv_seat_claim: '1' } }
      ]
    })
  });
  assert.equal(guest5Plus1.json.cartMutations.stripTastingRequired, true);
  assert.equal(guest5Plus1.json.discountResolution.autoApplyDiscountCode, 'SV-ROUTINE-8');

  return `Member 5+1 -> SV-ROUTINE-10-PRIV(10%); 4+1 -> strip line_priv_6 & downgrade SV-ROUTINE-8(8%); Guest 5+1 -> strip & 8%`;
});

// ============================================================================
// V-AD-07: Guardrails (maxPerSku <= 2 & scene_standalone_only) + /bundle/evaluate Integration
// ============================================================================
await runTest('V-AD-07', '同款限购 maxPerSku<=2 拦截、场景独立拆买模式与 /bundle/evaluate 闭环', async () => {
  // 1. 3 units of identical SKU P1-01 -> guardrailBlocked=true, clearDiscountCode=true
  const dupSku = await reqJson(`${BUNDLE_URL}/bundle/match-cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      items: [{ variant_id: '99001', quantity: 3 }]
    })
  });
  assert.equal(dupSku.json.rules.guardrailBlocked, true);
  assert.equal(dupSku.json.discountResolution.matched, false);
  assert.equal(dupSku.json.discountResolution.clearDiscountCode, true);

  // 2. Scene with discount_mode = 'scene_standalone_only' in scene_standalone mode -> 0% off
  const standaloneNoStack = await reqJson(`${BUNDLE_URL}/bundle/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      mode: 'scene_standalone',
      sceneSlug: 'scene-smart-tea-bar'
    })
  });
  assert.equal(standaloneNoStack.json.discountResolution.matched, false);
  assert.equal(standaloneNoStack.json.cartPlan.autoApplyDiscountCode, null);

  // 3. /bundle/evaluate in bundle_standalone with 3 checkoutReady SKUs -> cartPlan.autoApplyDiscountCode === 'SV-ROUTINE-5'
  const eval3 = await reqJson(`${BUNDLE_URL}/bundle/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      mode: 'bundle_standalone',
      anchorPool: 'pool_1',
      bays: [
        { bayIndex: 1, skuId: 'P1-01' },
        { bayIndex: 2, skuId: 'P2-01' },
        { bayIndex: 3, skuId: 'P3-01' }
      ]
    })
  });
  assert.equal(eval3.json.cartPlan.checkoutReady, true);
  assert.equal(eval3.json.cartPlan.autoApplyDiscountCode, 'SV-ROUTINE-5');
  assert.equal(eval3.json.cartPlan.checkoutRedirectPath, '/discount/SV-ROUTINE-5?redirect=%2Fcheckout');

  return `3x same SKU blocked; scene_standalone_only respected; /bundle/evaluate cartPlan outputs live autoApplyDiscountCode`;
});

// ============================================================================
// V-AD-08: One-Click Clean Rollback (`retireAll: true`)
// ============================================================================
await runTest('V-AD-08', '一键撤回回滚 retireAll 清理 Shopline 规则与前台安全退化', async () => {
  const retireRes = await reqJson(`${BUNDLE_URL}/bundle/admin/sync-discounts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ADMIN_KEY}` },
    body: JSON.stringify({ retireAll: true, dryRun: false })
  });
  assert.equal(retireRes.status, 200);
  assert.equal(retireRes.json.retiredCount, 4);

  const mockEnd = await reqJson(`${MOCK_SHOPLINE_URL}/__mock/state`);
  assert.equal(mockEnd.json.priceRules.length, 0, 'All 4 auto-created PriceRules must be deleted from Shopline');

  // After retireAll, match-cart still calculates tier preview cleanly without crashing, with shoplineRuleLive=false
  const afterRetire = await reqJson(`${BUNDLE_URL}/bundle/match-cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      items: [
        { variant_id: '99001', quantity: 1 },
        { variant_id: '99002', quantity: 1 },
        { variant_id: '99003', quantity: 1 }
      ]
    })
  });
  assert.equal(afterRetire.json.ok, true);
  assert.equal(afterRetire.json.discountResolution.shoplineRuleLive, false);
  assert.equal(afterRetire.json.discountResolution.autoApplyDiscountCode, null);
  assert.equal(afterRetire.json.discountResolution.checkoutRedirectPath, '/checkout');

  return `retireAll deleted 4/4 Shopline rules -> mock rules=0, storefront degrades safely to /checkout`;
});

// Summary
const passCount = results.filter((r) => r.status === 'PASS').length;
const failCount = results.filter((r) => r.status === 'FAIL').length;
console.log(`\nSANDBOX_SUMMARY: PASS=${passCount}/${results.length} FAIL=${failCount}`);
if (failCount > 0) {
  process.exit(1);
}
