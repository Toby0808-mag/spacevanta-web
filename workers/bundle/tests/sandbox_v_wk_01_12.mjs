/**
 * T07 Mandatory Dual-Worker Local Sandbox Verification Suite (V-WK-01 .. V-WK-12)
 * Runs against LIVE local `wrangler dev --local` instances with isolated local D1:
 *   - CATALOG_URL (workers/catalog)
 *   - BUNDLE_URL  (workers/bundle, bound via Service Binding to CATALOG & read-only SHIPPING)
 * Zero production D1 access; zero production Shopline writes.
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execSync } from 'node:child_process';

const CATALOG_URL = process.env.CATALOG_URL || 'http://127.0.0.1:8788';
const BUNDLE_URL = process.env.BUNDLE_URL || 'http://127.0.0.1:8787';
const ADMIN_SYNC_TOKEN = process.env.ADMIN_SYNC_TOKEN || 't07-sandbox-admin-token';
const SHOPLINE_WEBHOOK_SECRET = process.env.SHOPLINE_WEBHOOK_SECRET || 't07-sandbox-webhook-secret';
const PRIV_TOKEN_SIGNING_SECRET = process.env.PRIV_TOKEN_SIGNING_SECRET || 't07-sandbox-priv-secret';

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
// V-WK-01: D1 Schema Migration & Seed Integrity + Health/Version + Internal 403
// ============================================================================
await runTest('V-WK-01', 'D1 建表与种子灌装及健康自检', async () => {
  const catHealth = await reqJson(`${CATALOG_URL}/health`);
  assert.equal(catHealth.status, 200);
  assert.equal(catHealth.json.ok, true);
  assert.equal(catHealth.json.d1Ready, true);

  const bunHealth = await reqJson(`${BUNDLE_URL}/health`);
  assert.equal(bunHealth.status, 200);
  assert.equal(bunHealth.json.ok, true);
  assert.equal(bunHealth.json.d1Ready, true);
  assert.equal(bunHealth.json.catalogReady, true);
  assert.equal(bunHealth.json.shippingBound, true);

  // Public access to /internal/* MUST return 403 Forbidden
  const internalPublic = await reqJson(`${CATALOG_URL}/internal/resolve-skus`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ market: 'us', skus: ['P1-01'] })
  });
  assert.equal(internalPublic.status, 403);

  const poolRes = await reqJson(`${CATALOG_URL}/catalog/bundle-pool?market=us&season=cool`);
  assert.equal(poolRes.status, 200);
  assert.equal(poolRes.json.items.length, 45, `Expected 45 bundle SKUs, got ${poolRes.json.items.length}`);
  assert.equal(poolRes.json.pools.length, 5);

  const scenesRes = await reqJson(`${CATALOG_URL}/catalog/scenes?market=us&season=cool`);
  assert.equal(scenesRes.status, 200);
  assert.equal(scenesRes.json.scenes.length, 4, `Expected 4 core scenes, got ${scenesRes.json.scenes.length}`);

  const mtoRes = await reqJson(`${CATALOG_URL}/catalog/mto-slots?market=hk&slot1=P5-05&slot2=P5-08&slot3=P5-04&slot4=MTO-CON-01`);
  assert.equal(mtoRes.status, 200);
  assert.equal(mtoRes.json.slots.filter((s) => s.found).length, 4);

  const mtoUsCab = await reqJson(`${CATALOG_URL}/catalog/mto-slots?market=us&slot1=MTO-CAB-01`);
  assert.equal(mtoUsCab.json.slots[0].skuId, 'MTO-PANT-01');
  assert.equal(mtoUsCab.json.slots[0].reroutedFromSku, 'MTO-CAB-01');

  return `catalog=45 SKUs, 4 scenes, MTO US reroute MTO-CAB-01->MTO-PANT-01, /internal/* public 403, /health OK`;
});

// ============================================================================
// V-WK-02: Shopline Metafield Auto-Capture & checkout_ready 0->1 Flip + Auto M-Proto
// ============================================================================
await runTest('V-WK-02', 'Shopline 元字段 Auto 识别与 checkout_ready 翻转', async () => {
  // Confirm P1-05R starts with checkoutReady === false on seed_v1
  const before = await reqJson(`${CATALOG_URL}/catalog/bundle-pool?market=us&season=cool`);
  const p105rBefore = before.json.items.find((i) => i.skuId === 'P1-05R');
  assert.ok(p105rBefore, 'P1-05R must exist in seed');
  assert.equal(p105rBefore.checkoutReady, false, 'P1-05R seed must start checkoutReady=false');

  // Unauthorized sync-now must be rejected
  const unauth = await reqJson(`${CATALOG_URL}/catalog/admin/sync-now`, { method: 'POST', body: '{}' });
  assert.equal(unauth.status, 401);

  // Sync P1-05R (with real handle + variant_id) AND a brand-new product without GLB
  const syncRes = await reqJson(`${CATALOG_URL}/catalog/admin/sync-now`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${ADMIN_SYNC_TOKEN}`
    },
    body: JSON.stringify({
      products: [
        {
          id: 'shopline-prod-p105r',
          title: 'Pure Grain Black Sesame & Hojicha Caffeine-Free Latte Sticks',
          handle: 'live-black-sesame-hojicha-latte',
          status: 'active',
          vendor: 'Hangzhou Botanical Mill',
          variants: [{ id: 'shopline-var-p105r-live', sku: 'P1-05R', price: '12.00', inventory_quantity: 88 }],
          metafields: [
            { namespace: 'sv_catalog', key: 'pool_id', value: 'pool_1' },
            { namespace: 'sv_catalog', key: 'sku_code', value: 'P1-05R' },
            { namespace: 'sv_catalog', key: 'diet_tags', value: '["nut-free","caffeine-free","zero-added-sugar","plant-based"]' }
          ]
        },
        {
          id: 'shopline-prod-new-oolong',
          title: 'Phoenix Dancong Cold-Steep Amber Tea Tin (Auto-Capture Test)',
          handle: 'phoenix-dancong-cold-steep-tin',
          status: 'active',
          vendor: 'Chaozhou Leaf Studio',
          image: { src: 'https://assets.spacevanta.com/product/p1-new/thumb.webp' },
          variants: [{ id: 'shopline-var-p1new-01', sku: 'P1-NEW-01', price: '13.50', inventory_quantity: 40 }],
          metafields: [
            { namespace: 'sv_catalog', key: 'pool_id', value: 'pool_1' },
            { namespace: 'sv_catalog', key: 'form_factor', value: 'tin_jar' },
            { namespace: 'sv_catalog', key: 'diet_tags', value: '["nut-free","zero-added-sugar","plant-based"]' }
          ]
        }
      ]
    })
  });
  assert.equal(syncRes.status, 200);
  assert.equal(syncRes.json.ok, true);

  const after = await reqJson(`${CATALOG_URL}/catalog/bundle-pool?market=us&season=cool`);
  const p105rAfter = after.json.items.find((i) => i.skuId === 'P1-05R');
  assert.equal(p105rAfter.checkoutReady, true, 'P1-05R checkoutReady must flip 0->1');
  assert.equal(p105rAfter.shoplineHandle, 'live-black-sesame-hojicha-latte');
  assert.equal(p105rAfter.variantId, 'shopline-var-p105r-live');

  const newItem = after.json.items.find((i) => i.skuId === 'P1-NEW-01');
  assert.ok(newItem, 'P1-NEW-01 must be auto-captured into pool_1');
  assert.equal(newItem.renderTier, 'auto_mproto');
  assert.equal(newItem.formFactor, 'tin_jar');
  assert.equal(newItem.checkoutReady, true);

  return `P1-05R flipped checkoutReady false->true; P1-NEW-01 auto-captured renderTier=auto_mproto formFactor=tin_jar`;
});

// ============================================================================
// V-WK-03: sv_scene.* Collection Auto-Capture -> 5th Scene Priced via /bundle/scenes
// ============================================================================
await runTest('V-WK-03', 'sv_scene.* 集合自动抓获与即时算价', async () => {
  const payloadStr = JSON.stringify({
    id: 'shopline-col-evening-calm',
    handle: 'evening-caffeine-free-calm-tray',
    title: 'Evening Caffeine-Free Calm Tray',
    body_html: 'Zero-caffeine botanicals and warm desk vessels for late-evening wind-down.',
    metafields: [
      { namespace: 'sv_scene', key: 'enabled', value: 'true' },
      { namespace: 'sv_scene', key: 'anchor_pool', value: 'pool_1' },
      { namespace: 'sv_scene', key: 'default_bay_skus', value: '["P1-05R","P1-08","P1-09","P4-08","P5-03R"]' },
      { namespace: 'sv_scene', key: 'ca_nonfood_bays', value: '["P4-08","P4-09","P5-03R","P5-04","P5-07"]' },
      { namespace: 'sv_scene', key: 'sort_order', value: '50' }
    ]
  });

  // Invalid HMAC must be rejected 401
  const badSig = await reqJson(`${CATALOG_URL}/catalog/webhook/shopline`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopline-Topic': 'collections/create',
      'X-Shopline-Hmac-Sha256': 'deadbeef'
    },
    body: payloadStr
  });
  assert.equal(badSig.status, 401);

  const okHook = await reqJson(`${CATALOG_URL}/catalog/webhook/shopline`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopline-Topic': 'collections/create',
      'X-Shopline-Hmac-Sha256': signHmacHex(payloadStr, SHOPLINE_WEBHOOK_SECRET)
    },
    body: payloadStr
  });
  assert.equal(okHook.status, 200);
  assert.equal(okHook.json.result.action, 'upserted');

  const bunScenes = await reqJson(`${BUNDLE_URL}/bundle/scenes?market=us&season=cool`);
  assert.equal(bunScenes.status, 200);
  assert.equal(bunScenes.json.scenes.length, 5, `Expected 5 scenes, got ${bunScenes.json.scenes.length}`);
  const sc5 = bunScenes.json.scenes.find((s) => s.sceneSlug === 'evening-caffeine-free-calm-tray');
  assert.ok(sc5, '5th auto-captured scene must appear in GET /bundle/scenes');
  assert.equal(sc5.tier.discountPct, 8, '5-item scene must price at 8% off');
  assert.equal(sc5.individualPieces.length, 5);
  assert.ok(sc5.pricing.finalBundleTotalCents < sc5.pricing.preDiscountSubtotalCents);

  return `Webhook HMAC verified; 5th scene '${sc5.sceneSlug}' live priced pre=${sc5.pricing.formattedPreDiscount} -> final=${sc5.pricing.formattedFinalTotal} (${sc5.tier.discountPct}%)`;
});

// ============================================================================
// V-WK-04: Compliance Sanitizer Hard Gate (6 Prohibited Categories)
// ============================================================================
await runTest('V-WK-04', 'Compliance Sanitizer 禁限品拦截', async () => {
  const forbiddenProducts = [
    { id: 'bad-1', title: 'Guangdong Raw Lychee Honey Jar', handle: 'bad-lychee-honey', status: 'active', variants: [{ id: 'v-b1', sku: 'BAD-HONEY-01', price: '18.00' }], metafields: [{ namespace: 'sv_catalog', key: 'pool_id', value: 'pool_2' }] },
    { id: 'bad-2', title: "Organic Lion's Mane Focus Mushroom Blend", handle: 'bad-lions-mane', status: 'active', variants: [{ id: 'v-b2', sku: 'BAD-LION-01', price: '22.00' }], metafields: [{ namespace: 'sv_catalog', key: 'pool_id', value: 'pool_1' }] },
    { id: 'bad-3', title: 'Cream-Filled Dairy Fresh Nama Chocolate (生巧)', handle: 'bad-nama-choco', status: 'active', variants: [{ id: 'v-b3', sku: 'BAD-NAMA-01', price: '19.00' }], metafields: [{ namespace: 'sv_catalog', key: 'pool_id', value: 'pool_3' }, { namespace: 'sv_catalog', key: 'compliance_ext', value: '{"shelf_life_days":30}' }] },
    { id: 'bad-4', title: 'Portable Espresso Grinder with Built-in Lithium Battery', handle: 'bad-lithium', status: 'active', variants: [{ id: 'v-b4', sku: 'BAD-LITH-01', price: '45.00' }], metafields: [{ namespace: 'sv_catalog', key: 'pool_id', value: 'pool_4' }] },
    { id: 'bad-5', title: 'Mini Countertop Dishwasher 220V', handle: 'bad-dishwasher', status: 'active', variants: [{ id: 'v-b5', sku: 'BAD-DISH-01', price: '199.00' }], metafields: [{ namespace: 'sv_catalog', key: 'pool_id', value: 'pool_4' }] },
    { id: 'bad-6', title: 'Solid Oak Wooden Bedroom Cabinet 45cm', handle: 'bad-us-bedroom-cab', status: 'active', variants: [{ id: 'v-b6', sku: 'BAD-USCAB-01', price: '260.00' }], metafields: [{ namespace: 'sv_catalog', key: 'pool_id', value: 'mto_bespoke' }, { namespace: 'sv_catalog', key: 'compliance_ext', value: '{"us_reroute_sku":"MTO-PANT-01"}' }] }
  ];

  const syncBad = await reqJson(`${CATALOG_URL}/catalog/admin/sync-now`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ADMIN_SYNC_TOKEN}` },
    body: JSON.stringify({ products: forbiddenProducts })
  });
  assert.equal(syncBad.status, 200);
  assert.equal(syncBad.json.quarantinedCount, 5, 'First 5 forbidden products must be quarantined');
  const cabRes = syncBad.json.products.find((p) => p.skuId === 'BAD-USCAB-01');
  assert.equal(cabRes.marketBlocks.us.antiDumpingBlocked, 1);
  assert.equal(cabRes.marketBlocks.us.customsRerouteSku, 'MTO-PANT-01');

  // Verify ZERO forbidden SKUs leak into US public bundle pool
  const usPool = await reqJson(`${CATALOG_URL}/catalog/bundle-pool?market=us&season=cool`);
  const leaked = usPool.json.items.filter((i) => i.skuId.startsWith('BAD-'));
  assert.equal(leaked.length, 0, `Leaked prohibited SKUs: ${leaked.map((x) => x.skuId).join(',')}`);

  // Verify US MTO slot reroutes BAD-USCAB-01 -> MTO-PANT-01
  const mtoUs = await reqJson(`${CATALOG_URL}/catalog/mto-slots?market=us&slot1=BAD-USCAB-01`);
  assert.equal(mtoUs.json.slots[0].skuId, 'MTO-PANT-01');
  assert.equal(mtoUs.json.slots[0].reroutedFromSku, 'BAD-USCAB-01');

  return `5/5 hard-banned items quarantined (0 leaked to public pool); US bedroom wood cabinet auto-rerouted BAD-USCAB-01->MTO-PANT-01`;
});

// ============================================================================
// V-WK-05: /en-ca/ Phase 1 Non-Food Isolation Gate (Incl. P5-02R & P5-06)
// ============================================================================
await runTest('V-WK-05', '/en-ca/ 首月食饮隔离门控', async () => {
  const caPool = await reqJson(`${CATALOG_URL}/catalog/bundle-pool?market=ca&season=cool`);
  assert.equal(caPool.status, 200);
  assert.equal(caPool.json.caNonFoodOnly, true);
  assert.equal(caPool.json.items.every((i) => i.edible === false), true, 'Every CA item must have edible=false');
  const forbiddenInCa = caPool.json.items.filter((i) => ['pool_1', 'pool_2', 'pool_3'].includes(i.pool) || ['P5-02R', 'P5-06'].includes(i.skuId));
  assert.equal(forbiddenInCa.length, 0, `CA leaked edible items: ${forbiddenInCa.map((x) => x.skuId).join(',')}`);
  // Expected: 9 (pool_4) + 7 (non-edible pool_5) = 16 items
  assert.equal(caPool.json.items.length, 16, `Expected 16 non-food CA items, got ${caPool.json.items.length}`);

  const caScenes = await reqJson(`${BUNDLE_URL}/bundle/scenes?market=ca&season=cool`);
  assert.equal(caScenes.status, 200);
  const slugs = caScenes.json.scenes.map((s) => s.sceneSlug);
  assert.ok(!slugs.includes('14-day-zero-decision-morning-box'), 'Pure food morning box must be hidden in CA');
  assert.ok(!slugs.includes('savory-high-fiber-pantry-set'), 'Pure food savory pantry must be hidden in CA');
  assert.ok(slugs.includes('30cm-compact-coffee-corner'), 'Non-food coffee corner must stay visible in CA');
  for (const sc of caScenes.json.scenes) {
    assert.equal(sc.items.every((i) => i.edible === false), true, `Scene ${sc.sceneSlug} in CA had edible item`);
  }

  return `CA pool=16 non-food items (P1..P3 + P5-02R + P5-06 100% blocked); pure-food scenes auto-hidden (${slugs.length} non-food scenes kept)`;
});

// ============================================================================
// V-WK-06: May-Sep Warm Season Thermal Swap (P3-03 -> P3-06) & ?sv_season=off
// ============================================================================
await runTest('V-WK-06', '5–9 月高温季热敏自动换品与 ?sv_season=off', async () => {
  const julyPool = await reqJson(`${CATALOG_URL}/catalog/bundle-pool?market=us&testMonth=7`);
  assert.equal(julyPool.status, 200);
  assert.equal(julyPool.json.seasonActive, 'warm');
  const p303InJuly = julyPool.json.items.find((i) => i.skuId === 'P3-03');
  const swappedInJuly = julyPool.json.items.find((i) => i.skuId === 'P3-06' && i.swappedFromSku === 'P3-03');
  assert.equal(p303InJuly, undefined, 'P3-03 must be swapped out in July');
  assert.ok(swappedInJuly, 'P3-06 must carry swappedFromSku="P3-03" in July');

  const killedPool = await reqJson(`${CATALOG_URL}/catalog/bundle-pool?market=us&testMonth=7&sv_season=off`);
  assert.equal(killedPool.json.seasonActive, 'cool');
  const p303Restored = killedPool.json.items.find((i) => i.skuId === 'P3-03');
  assert.ok(p303Restored, 'P3-03 must be restored when ?sv_season=off is set');

  return `July auto-swapped P3-03->P3-06 (swappedFromSku="P3-03"); ?sv_season=off restored P3-03 cleanly`;
});

// ============================================================================
// V-WK-07: Three-Mode Permission Locks (scene_standalone / scene_hybrid / bundle_standalone)
// ============================================================================
await runTest('V-WK-07', '三态权限锁（scene_standalone / scene_hybrid / bundle_standalone）', async () => {
  // 1) scene_standalone: whole-set discounted price + individualPieces T0 (0%)
  const scSingle = await reqJson(`${BUNDLE_URL}/bundle/scenes/30cm-compact-coffee-corner?market=us&season=cool`);
  assert.equal(scSingle.status, 200);
  assert.equal(scSingle.json.scene.mode, 'scene_standalone');
  assert.equal(scSingle.json.scene.tier.discountPct, 8);
  assert.equal(scSingle.json.scene.individualPieces.length, 5);
  assert.equal(scSingle.json.scene.individualPieces.every((p) => p.discountPct === 0 && p.tierCode === 'T0_SINGLE'), true);
  assert.equal(scSingle.json.scene.privilegeBadge, '+ Free Tasting Seat on Registration');

  // 2) scene_hybrid: cross-pool swap outside anchorPool -> handoffRequired: true
  const hybridSwap = await reqJson(`${BUNDLE_URL}/bundle/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      mode: 'scene_hybrid',
      sceneSlug: '30cm-compact-coffee-corner',
      bays: [
        { bayIndex: 1, skuId: 'P4-06' },
        { bayIndex: 2, skuId: 'P4-04' },
        { bayIndex: 3, skuId: 'P3-08' }, // Foreign pool_3 swap outside anchorPool pool_4
        { bayIndex: 4, skuId: 'P1-02' },
        { bayIndex: 5, skuId: 'P5-05', engravingText: 'A. CHEN' }
      ]
    })
  });
  assert.equal(hybridSwap.status, 200);
  assert.equal(hybridSwap.json.handoffRequired, true);
  assert.equal(hybridSwap.json.handoffDraft.targetPath, '/pages/bundles');

  // 3) bundle_standalone: crossPoolLimit <= 2 + dietary conflict same-pool swap
  const standalone = await reqJson(`${BUNDLE_URL}/bundle/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      mode: 'bundle_standalone',
      anchorPool: 'pool_1',
      dietFilters: ['caffeine-free'],
      bays: [
        { bayIndex: 1, skuId: 'P1-01' }, // pool_1, has caffeine -> conflict! should suggest same-pool P1-05R / P1-08 / P1-09
        { bayIndex: 2, skuId: 'P2-01' }, // cross 1
        { bayIndex: 3, skuId: 'P3-02' }, // cross 2
        { bayIndex: 4, skuId: 'P4-01' }  // cross 3 -> exceeds crossPoolLimit=2!
      ]
    })
  });
  assert.equal(standalone.status, 200);
  assert.equal(standalone.json.rules.crossPoolLimit, 2);
  assert.equal(standalone.json.rules.crossPoolUsed, 3);
  assert.equal(standalone.json.rules.crossPoolExceeded, true);
  assert.equal(standalone.json.rules.dietConflicts.length, 1);
  assert.equal(standalone.json.rules.dietConflicts[0].skuId, 'P1-01');
  assert.ok(['P1-05R', 'P1-08', 'P1-09'].includes(standalone.json.rules.dietConflicts[0].suggestedSwapSku), 'Suggested swap must be caffeine-free in pool_1');

  return `scene_standalone T0 pieces=5; scene_hybrid cross-pool handoffRequired=true; bundle_standalone crossPoolUsed=3>2 & diet swap P1-01->${standalone.json.rules.dietConflicts[0].suggestedSwapSku}`;
});

// ============================================================================
// V-WK-08: Bay 6 Unregistered Guest Mode (PREVIEW_GUEST)
// ============================================================================
await runTest('V-WK-08', '第 6 格未注册访客态（PREVIEW_GUEST）', async () => {
  const guestRes = await reqJson(`${BUNDLE_URL}/bundle/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      mode: 'bundle_standalone',
      anchorPool: 'pool_1',
      claimPrivilegeTasting: true, // malicious/eager guest tries to claim without token
      bays: [
        { bayIndex: 1, skuId: 'P1-01' },
        { bayIndex: 2, skuId: 'P1-02' },
        { bayIndex: 3, skuId: 'P1-05R' },
        { bayIndex: 4, skuId: 'P2-01' },
        { bayIndex: 5, skuId: 'P3-02' }
      ]
    })
  });
  assert.equal(guestRes.status, 200);
  assert.equal(guestRes.json.bay6Privilege.status, 'PREVIEW_GUEST');
  assert.equal(guestRes.json.bay6Privilege.onlyPreview, true);
  assert.equal(guestRes.json.bay6Privilege.claimable, false);
  assert.equal(guestRes.json.tier.discountPct, 8);
  assert.equal(guestRes.json.tier.autoDiscountTag, 'SV-ROUTINE-8');
  assert.equal(guestRes.json.bay6Privilege.registerAction.preserveDraftKey, 'sv_routine_draft_v1');
  assert.equal(guestRes.json.bay6Privilege.registerAction.totalGrant, 3);

  return `Guest claimPrivilegeTasting=true ignored -> PREVIEW_GUEST, onlyPreview=true, discount=8%, registerAction(draftKey=sv_routine_draft_v1)`;
});

// ============================================================================
// V-WK-09: Registered Member Bay 6 ($0 Tasting + 10% Full-Box Discount at 5 Paid Items)
// ============================================================================
const memberId = 'cust-t07-member-001';
const memberToken = makeCustomerToken(memberId);
let claimedGroupId = null;

await runTest('V-WK-09', '第 6 格已注册会员满 5 件享 $0 试吃 + 10% 满箱折扣', async () => {
  // (1) Only 4 paid items -> forbidden to claim (unlockGap=1, discountPct=8%)
  const res4 = await reqJson(`${BUNDLE_URL}/bundle/evaluate`, {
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
        { bayIndex: 2, skuId: 'P1-02' },
        { bayIndex: 3, skuId: 'P1-05R' },
        { bayIndex: 4, skuId: 'P2-01' }
      ]
    })
  });
  assert.equal(res4.status, 200);
  assert.equal(res4.json.bay6Privilege.claimable, false);
  assert.equal(res4.json.bay6Privilege.unlockGap, 1);
  assert.equal(res4.json.bay6Privilege.tastingItem, null);
  assert.equal(res4.json.tier.discountPct, 8);

  // (2) 5 paid items + claimPrivilegeTasting: true -> Bay 6 $0 tasting + 10% SV-ROUTINE-10-PRIV!
  const res5 = await reqJson(`${BUNDLE_URL}/bundle/evaluate`, {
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
        { bayIndex: 2, skuId: 'P1-02' },
        { bayIndex: 3, skuId: 'P1-05R' },
        { bayIndex: 4, skuId: 'P2-01' },
        { bayIndex: 5, skuId: 'P3-02' }
      ]
    })
  });
  assert.equal(res5.status, 200);
  assert.equal(res5.json.bay6Privilege.status, 'CLAIMED_ACTIVE');
  assert.equal(res5.json.bay6Privilege.remainingCredits, 3);
  assert.equal(res5.json.bay6Privilege.maxPerBundle, 1);
  assert.equal(res5.json.bay6Privilege.tastingItem.unitPriceCents, 0);
  assert.equal(res5.json.bay6Privilege.tastingItem.addedShippingCents, 0);
  assert.equal(res5.json.tier.currentCode, 'T4_PRIV_10PCT');
  assert.equal(res5.json.tier.discountPct, 10);
  assert.equal(res5.json.tier.autoDiscountTag, 'SV-ROUTINE-10-PRIV');
  assert.equal(
    res5.json.pricing.finalBundleTotalCents,
    Math.round(res5.json.pricing.preDiscountSubtotalCents * 0.90)
  );
  const privLine = res5.json.cartPlan.lines.find((l) => l.isPrivilegeTasting);
  assert.ok(privLine && privLine.properties._sv_priv_token, 'Cart plan must include signed _sv_priv_token');
  assert.equal(privLine.properties._sv_min_paid_for_priv, '5');
  claimedGroupId = res5.json.cartPlan.bundleGroupId;

  return `4 items -> blocked (unlockGap=1, 8%); 5 items -> CLAIMED_ACTIVE ($0 tasting, 10% SV-ROUTINE-10-PRIV, pre=${res5.json.pricing.formattedPreDiscount} -> final=${res5.json.pricing.formattedFinalTotal})`;
});

// ============================================================================
// V-WK-10: Anti-Arbitrage Downgrade & Idempotent orders/paid Credit Deduction
// ============================================================================
await runTest('V-WK-10', '防套利删品降档与 orders/paid 扣次隔离', async () => {
  // 1) Add-to-cart did NOT deduct credit (still 3)
  const checkBefore = await reqJson(`${BUNDLE_URL}/bundle/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      mode: 'bundle_standalone',
      customerToken: memberToken,
      bays: [
        { bayIndex: 1, skuId: 'P1-01' },
        { bayIndex: 2, skuId: 'P1-02' },
        { bayIndex: 3, skuId: 'P1-05R' },
        { bayIndex: 4, skuId: 'P2-01' },
        { bayIndex: 5, skuId: 'P3-02' }
      ]
    })
  });
  assert.equal(checkBefore.json.bay6Privilege.remainingCredits, 3, 'Evaluate/add-to-cart must not deduct credits');

  // 2) Simulate orders/paid webhook -> deducts 3 -> 2 once
  const sendOrderPaid = async (orderId) => {
    const bodyStr = JSON.stringify({
      id: orderId,
      customer: { id: memberId },
      line_items: [
        { sku: 'PRIV-TASTE-01', properties: { _sv_priv_seat_claim: '1', _sv_bundle_group_id: claimedGroupId } }
      ]
    });
    return reqJson(`${BUNDLE_URL}/bundle/webhook/orders-paid`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopline-Hmac-Sha256': signHmacHex(bodyStr, SHOPLINE_WEBHOOK_SECRET)
      },
      body: bodyStr
    });
  };

  const ord1 = await sendOrderPaid('ORD-T07-1001');
  assert.equal(ord1.status, 200);
  assert.equal(ord1.json.deducted, true);
  assert.equal(ord1.json.remainingCredits, 2);

  // Duplicate webhook for SAME orderId MUST be idempotent (no second deduction!)
  const ord1Dup = await sendOrderPaid('ORD-T07-1001');
  assert.equal(ord1Dup.status, 200);
  assert.equal(ord1Dup.json.alreadyProcessed, true);
  assert.equal(ord1Dup.json.remainingCredits, 2);

  // 3) Anti-arbitrage: drop paid items to 4 while keeping PRIV-TASTE-01 in cart -> tasting stripped, drops to 8%
  const dropped = await reqJson(`${BUNDLE_URL}/bundle/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      mode: 'bundle_standalone',
      customerToken: memberToken,
      claimPrivilegeTasting: true,
      bays: [
        { bayIndex: 1, skuId: 'P1-01' },
        { bayIndex: 2, skuId: 'P1-02' },
        { bayIndex: 3, skuId: 'P1-05R' },
        { bayIndex: 4, skuId: 'P2-01' },
        { bayIndex: 6, skuId: 'PRIV-TASTE-01' }
      ]
    })
  });
  assert.equal(dropped.json.paidCount, 4);
  assert.equal(dropped.json.bay6Privilege.tastingStripped, true);
  assert.equal(dropped.json.tier.discountPct, 8);
  assert.equal(dropped.json.tier.autoDiscountTag, 'SV-ROUTINE-8');
  assert.equal(dropped.json.cartPlan.lines.some((l) => l.isPrivilegeTasting), false);

  // 4) Exhaust remaining 2 credits -> falls back to T3-B
  const ord2 = await sendOrderPaid('ORD-T07-1002');
  assert.equal(ord2.json.remainingCredits, 1);
  const ord3 = await sendOrderPaid('ORD-T07-1003');
  assert.equal(ord3.json.remainingCredits, 0);

  const exhausted = await reqJson(`${BUNDLE_URL}/bundle/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      mode: 'bundle_standalone',
      customerToken: memberToken,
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
  assert.equal(exhausted.json.bay6Privilege.status, 'EXHAUSTED_OR_PAID_6TH');
  assert.equal(exhausted.json.bay6Privilege.remainingCredits, 0);
  assert.ok(exhausted.json.bay6Privilege.upgradePreviewT3B, 'Exhausted seat must surface T3-B upgrade guidance');
  assert.equal(exhausted.json.tier.discountPct, 8);

  return `Add-to-cart=3 credits; orders/paid idempotent 3->2 (dup stays 2); drop to 4 items stripped tasting->8%; exhausted 0/3->T3-B`;
});

// ============================================================================
// V-WK-11: Pre-Discount Free Shipping ($56 -> $51.52 still qualifies), US Air Isolation & UK > £135
// ============================================================================
await runTest('V-WK-11', '折前免邮核算、美区 Air Co-Pay 隔离与英区 >£135 预警', async () => {
  // US cart: P1-01 ($11) + P1-02 ($11) + P2-01 ($11) + P2-02 ($11) + P3-02 ($12) = $56.00 pre-discount (5600 cents)
  // After 8% discount = $51.52 (5152 cents) < $55, yet seaFreeQualified MUST be true via real shipping-intelligence!
  const us56 = await reqJson(`${BUNDLE_URL}/bundle/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'us',
      mode: 'bundle_standalone',
      anchorPool: 'pool_1',
      bays: [
        { bayIndex: 1, skuId: 'P1-01' },
        { bayIndex: 2, skuId: 'P1-02' },
        { bayIndex: 3, skuId: 'P2-01' },
        { bayIndex: 4, skuId: 'P2-02' },
        { bayIndex: 5, skuId: 'P3-02' }
      ]
    })
  });
  assert.equal(us56.status, 200);
  assert.equal(us56.json.pricing.preDiscountSubtotalCents, 5600);
  assert.equal(us56.json.pricing.finalBundleTotalCents, 5152);
  assert.equal(us56.json.shippingContext.source, 'shipping_intelligence_live');
  assert.equal(us56.json.shippingContext.seaFreeQualified, true, 'Pre-discount $56 must qualify US $55 free sea shipping');
  assert.equal(us56.json.shippingContext.usAirFreeGapFormatted, '$74.00', 'US air gap should be $130 - $56 = $74.00');

  // GB cart > £135 post-discount (6 high-value Pool 4/5 vessels)
  const gbHigh = await reqJson(`${BUNDLE_URL}/bundle/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'gb',
      mode: 'bundle_standalone',
      anchorPool: 'pool_5',
      bays: [
        { bayIndex: 1, skuId: 'P5-08' }, // £33.60
        { bayIndex: 2, skuId: 'P5-01' }, // £30.40
        { bayIndex: 3, skuId: 'P5-03R' }, // £28.80
        { bayIndex: 4, skuId: 'P5-05' }, // £27.20
        { bayIndex: 5, skuId: 'P4-02' }, // £25.60
        { bayIndex: 6, skuId: 'P4-06' }  // £23.20 -> pre £168.80, 10% off -> £151.92 > £135!
      ]
    })
  });
  assert.equal(gbHigh.status, 200);
  assert.ok(gbHigh.json.pricing.finalBundleTotalCents > 13500, `Expected GB final > 13500p, got ${gbHigh.json.pricing.finalBundleTotalCents}`);
  assert.equal(gbHigh.json.shippingContext.usAirFreeGapFormatted, null, 'GB must NEVER return US air co-pay gap');
  assert.equal(gbHigh.json.shippingContext.usAirUpgradeHint, null, 'GB must NEVER return US air upgrade hint');
  assert.ok(gbHigh.json.shippingContext.ukCustomsOver135Warning, 'GB > £135 must return gentle customs warning');

  // CA cart must also have null US air gap
  const caCart = await reqJson(`${BUNDLE_URL}/bundle/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      market: 'ca',
      mode: 'bundle_standalone',
      anchorPool: 'pool_4',
      bays: [
        { bayIndex: 1, skuId: 'P4-01' },
        { bayIndex: 2, skuId: 'P4-02' },
        { bayIndex: 3, skuId: 'P4-06' }
      ]
    })
  });
  assert.equal(caCart.json.shippingContext.usAirFreeGapFormatted, null);
  assert.equal(caCart.json.shippingContext.usAirUpgradeHint, null);
  assert.ok(/Consolidated DDP Parcel/i.test(caCart.json.shippingContext.oneParcelNote || ''), 'oneParcelNote must use Consolidated DDP Parcel wording');
  assert.equal(/Space Express|squeeze honey|Sold by/i.test(JSON.stringify(caCart.json)), false, 'Zero banned terms allowed in bundle evaluate response');

  // Backward-compat alias GET /scene/items (for sv-driver-hub.js:651)
  const compatAll = await reqJson(`${BUNDLE_URL}/scene/items?market=us`);
  assert.equal(compatAll.status, 200);
  assert.equal(compatAll.json.ok, true);
  assert.ok(Array.isArray(compatAll.json.items) && compatAll.json.items.length >= 20, 'GET /scene/items must return flat items');
  const compatOne = await reqJson(`${BUNDLE_URL}/scene/items?collection=30cm-compact-coffee-corner&market=us`);
  assert.equal(compatOne.status, 200);
  assert.equal(compatOne.json.scene?.sceneSlug, '30cm-compact-coffee-corner');

  return `US $56->$51.52 seaFreeQualified=true & usAirGap=$74.00 (live shipping-intelligence); GB ${gbHigh.json.pricing.formattedFinalTotal} triggered >£135 warning & null US air; CA null US air; GET /scene/items compat OK`;
});

// ============================================================================
// V-WK-12: Zero-Code CatalogFeedAdapter Cutover + Protected/Checkout/KV Scan
// ============================================================================
await runTest('V-WK-12', '前端 CatalogFeedAdapter 一键切流与禁区扫描', async () => {
  const adapterCode = fs.readFileSync(
    path.resolve('web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js'),
    'utf8'
  );
  // Execute UNMODIFIED CatalogFeedAdapter.js in a clean VM sandbox pointing to local workers/catalog
  const sandbox = {
    location: { pathname: '/en-us/pages/bundles', search: '' },
    fetch,
    AbortController,
    URLSearchParams,
    setTimeout,
    clearTimeout,
    console
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(adapterCode, sandbox);

  const catalogApi = sandbox.SpaceVanta && sandbox.SpaceVanta.catalog;
  assert.ok(catalogApi, 'SpaceVanta.catalog must initialize');
  // Verify 1-line HTTPS cutover switches sourceMode to worker_catalog_live
  catalogApi.setEndpoint('https://space-vanta-catalog.huzetao.workers.dev/catalog/bundle-pool');
  assert.equal(catalogApi.sourceMode(), 'worker_catalog_live');
  // Hydrate directly from live local T07 wrangler dev workers/catalog via unmodified loadSeed()
  const loaded = await catalogApi.loadSeed(`${CATALOG_URL}/catalog/bundle-pool?market=us&season=cool`);
  assert.ok(Array.isArray(loaded) && loaded.length >= 45, `Expected >=45 hydrated items from live workers/catalog, got ${loaded?.length}`);
  const usItems = catalogApi.query({ market: 'us', season: 'cool' });
  assert.ok(usItems.some((i) => i.skuId === 'P1-05R' && i.checkoutReady === true));
  assert.ok(usItems.some((i) => i.skuId === 'P1-NEW-01' && i.renderTier === 'auto_mproto'));

  // L4 Wave 1A alignment: verify privilege tasting SKUs expose formFactor === 'tasting_sachet' end-to-end (catalog -> bundle)
  const sceneUs = await reqJson(`${BUNDLE_URL}/bundle/scenes/30cm-compact-coffee-corner?market=us`);
  assert.equal(sceneUs.status, 200);
  assert.equal(sceneUs.json.scene?.hybridBootstrap?.bay6Privilege?.tastingItem?.skuId, 'PRIV-TASTE-01');
  assert.equal(sceneUs.json.scene?.hybridBootstrap?.bay6Privilege?.tastingItem?.formFactor, 'tasting_sachet', 'PRIV-TASTE-01 must expose formFactor=tasting_sachet');
  const sceneCa = await reqJson(`${BUNDLE_URL}/bundle/scenes/30cm-compact-coffee-corner?market=ca`);
  assert.equal(sceneCa.status, 200);
  assert.equal(sceneCa.json.scene?.hybridBootstrap?.bay6Privilege?.tastingItem?.skuId, 'PRIV-TASTE-CA-01');
  assert.equal(sceneCa.json.scene?.hybridBootstrap?.bay6Privilege?.tastingItem?.formFactor, 'tasting_sachet', 'PRIV-TASTE-CA-01 must expose formFactor=tasting_sachet');

  // Repo static boundary scan: zero protected-data.json / shipping-intelligence / checkout modifications; zero KV bindings
  const diffFiles = execSync('git diff --name-only origin/main', { encoding: 'utf8' }).split('\n').filter(Boolean);
  assert.equal(diffFiles.includes('protected-data.json'), false, 'protected-data.json must have 0 edits');
  assert.equal(diffFiles.some((f) => f.startsWith('workers/shipping-intelligence/')), false, 'shipping-intelligence must have 0 edits');
  assert.equal(diffFiles.some((f) => /checkout/i.test(f)), false, 'Checkout files must have 0 edits');

  const catalogToml = fs.readFileSync('workers/catalog/wrangler.toml', 'utf8');
  const bundleToml = fs.readFileSync('workers/bundle/wrangler.toml', 'utf8');
  assert.equal(/kv_namespaces/i.test(catalogToml + bundleToml), false, 'Zero KV bindings allowed (KV Five-Ban)');

  return `Unmodified CatalogFeedAdapter.js hydrated ${loaded.length} live SKUs via setEndpoint(); tasting_sachet verified; protected-data/shipping/checkout diffs=0; KV bindings=0`;
});

const failed = results.filter((r) => r.status !== 'PASS');
console.log(`\nSUMMARY: ${results.length - failed.length}/${results.length} PASS`);
if (process.env.REPORT_JSON) {
  fs.writeFileSync(process.env.REPORT_JSON, JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2));
}
if (failed.length > 0) {
  process.exit(1);
}
