/**
 * T07 Local Isolated Sandbox Suite · space-vanta-promotion (`promotion-r003` · V-PR-01 .. V-PR-14)
 * Executes the REAL `workers/promotion/src/index.js` ES module directly against:
 *   - Real SQLite D1 adapter (`node:sqlite` DatabaseSync) initialized with
 *     `migrations/0001_init_promotion_v2.sql` + `migrations/0002_seed_promotion_v2.sql`
 *   - Isolated Catalog Service Binding (`tasting_sachet` Wave 1A 6th base + CA `edible=0` + empty-handle Spike 2)
 *   - Read-only Shipping-Intelligence Service Binding (US Sea/Air dual-track, GB Air + £135, CA Air, HK direct)
 * Zero production D1/Cloudflare/Shopline writes.
 *
 * Optional: pass `--serve <port>` to keep a live local HTTP server running for Playwright E2E (V-PR-15).
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import worker from '../src/index.js';

const REPO_ROOT = path.resolve(import.meta.dirname, '../../..');
const MIGRATIONS_DIR = path.resolve(import.meta.dirname, '../migrations');

const SECRETS = {
  SHOPLINE_CUSTOMER_HMAC_SECRET: 't07-r03-cust-hmac-secret',
  SHOPLINE_WEBHOOK_SECRET: 't07-r03-webhook-secret',
  PRIV_TOKEN_SIGNING_SECRET: 't07-r03-priv-token-secret',
  PROMOTION_TEST_KEY: 't07-r03-admin-key'
};

/**
 * Minimal Cloudflare D1-compatible adapter over Node 22 built-in `node:sqlite`.
 */
function createLocalD1(sqlFiles) {
  const db = new DatabaseSync(':memory:');
  for (const fp of sqlFiles) {
    db.exec(fs.readFileSync(fp, 'utf8'));
  }

  function makeStmt(sql, bound = []) {
    return {
      bind(...args) {
        return makeStmt(sql, args);
      },
      async first(col) {
        const stmt = db.prepare(sql);
        const row = stmt.get(...bound);
        if (!row) return null;
        return col ? row[col] : { ...row };
      },
      async all() {
        const stmt = db.prepare(sql);
        const rows = stmt.all(...bound).map((r) => ({ ...r }));
        return { success: true, results: rows };
      },
      async run() {
        const stmt = db.prepare(sql);
        const info = stmt.run(...bound);
        return { success: true, meta: { changes: info.changes, last_row_id: info.lastInsertRowid } };
      },
      _execSync() {
        const stmt = db.prepare(sql);
        const info = stmt.run(...bound);
        return { success: true, meta: { changes: info.changes, last_row_id: info.lastInsertRowid } };
      }
    };
  }

  return {
    prepare(sql) {
      return makeStmt(sql, []);
    },
    async batch(stmts) {
      db.exec('BEGIN');
      try {
        const out = stmts.map((s) => s._execSync());
        db.exec('COMMIT');
        return out;
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }
    }
  };
}

/**
 * Isolated Catalog Service Binding aligned with catalog-r002 + Wave 1A `tasting_sachet`.
 */
function createCatalogBinding() {
  const CANDIDATES = [
    {
      skuId: 'PRIV-TASTE-01',
      title: 'Roasted Grain Caffeine-Free Latte Sample (2 Sticks)',
      edible: true,
      currency: 'USD',
      formFactor: 'tasting_sachet',
      labReportRef: 'CNAS-2026-1042',
      shoplineHandle: 'pure-grain-black-sesame-hojicha-latte',
      checkoutReady: true,
      variantId: 'var-taste-01'
    },
    {
      skuId: 'PRIV-TASTE-02',
      title: 'Savory Shiitake & Oat Broth Cup Sample',
      edible: true,
      currency: 'USD',
      formFactor: 'tasting_sachet',
      labReportRef: 'PONY-GI28-8821',
      shoplineHandle: 'vegan-mushroom-kombu-savory-oat-bowl',
      checkoutReady: true,
      variantId: 'var-taste-02'
    },
    {
      skuId: 'PRIV-TASTE-SYNCING',
      title: 'Chia Sea-Salt Vegan Crisp Mini Pack (Syncing Handle)',
      edible: true,
      currency: 'USD',
      formFactor: 'tasting_sachet',
      labReportRef: 'ISO17025-5519',
      shoplineHandle: null,
      checkoutReady: false,
      variantId: null
    },
    {
      skuId: 'PRIV-TASTE-CA-01',
      title: 'Zero-Asbestos Diatomite Coaster Mini (80mm)',
      edible: false,
      currency: 'CAD',
      formFactor: 'tasting_sachet',
      labReportRef: 'NAD-ZERO-3310',
      shoplineHandle: '48h-laser-diatomite-coaster-set',
      checkoutReady: true,
      variantId: 'var-taste-ca-01'
    }
  ];

  return {
    async fetch(url, init) {
      const u = new URL(typeof url === 'string' ? url : url.url);
      if (u.pathname === '/internal/resolve-skus') {
        const body = init && init.body ? JSON.parse(String(init.body)) : {};
        const market = String(body.market || 'hk').toLowerCase();
        const isCA = market === 'ca';
        const items = isCA ? CANDIDATES.filter((c) => !c.edible) : CANDIDATES;
        return new Response(
          JSON.stringify({ ok: true, market, caNonFoodOnly: isCA, privilegeCandidates: items }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(JSON.stringify({ ok: false }), { status: 404 });
    }
  };
}

/**
 * Isolated read-only Shipping-Intelligence Service Binding mirroring production baselines.
 */
function createShippingBinding() {
  const TRACKS = {
    US: {
      currency: 'USD',
      tracks: [
        { capability: 'sea', thresholdLocalMinor: 5500 },
        { capability: 'air', thresholdLocalMinor: 13000 }
      ],
      services: [{ capability: 'air', finalRateMinor: 690 }]
    },
    GB: {
      currency: 'GBP',
      tracks: [{ capability: 'air', thresholdLocalMinor: 6500 }],
      services: [{ capability: 'air', finalRateMinor: 550 }]
    },
    CA: {
      currency: 'CAD',
      tracks: [
        { capability: 'sea', thresholdLocalMinor: 7200 },
        { capability: 'air', thresholdLocalMinor: 8900 }
      ],
      services: [{ capability: 'air', finalRateMinor: 790 }]
    },
    HK: {
      currency: 'HKD',
      tracks: [{ capability: 'door', thresholdLocalMinor: 32000 }],
      services: []
    }
  };

  return {
    async fetch(url, init) {
      const u = new URL(typeof url === 'string' ? url : url.url);
      if (u.pathname === '/quote') {
        const body = init && init.body ? JSON.parse(String(init.body)) : {};
        const country = String(body.country || 'HK').toUpperCase();
        const cfg = TRACKS[country] || TRACKS.HK;
        const amt = Number(body.groups?.regular?.amountMinor || 0);
        return new Response(
          JSON.stringify({
            ok: true,
            version: '001G-R39-FESTIVAL-POOL',
            currency: cfg.currency,
            groups: {
              regular: {
                tracks: cfg.tracks.map((t) => ({ ...t, unlocked: amt >= t.thresholdLocalMinor })),
                services: cfg.services
              }
            }
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(JSON.stringify({ ok: false }), { status: 404 });
    }
  };
}

function createEnv() {
  return {
    WORKER_VERSION: 'promotion-r003',
    SCHEMA_VERSION: '0002',
    DEFAULT_MARKET: 'hk',
    DOWNSTREAM_TIMEOUT_MS: '2800',
    ALLOWED_ORIGINS: 'https://spacevanta.com,https://www.spacevanta.com,https://space-206e.myshopline.com',
    ...SECRETS,
    DB: createLocalD1([
      path.join(MIGRATIONS_DIR, '0001_init_promotion_v2.sql'),
      path.join(MIGRATIONS_DIR, '0002_seed_promotion_v2.sql')
    ]),
    CATALOG: createCatalogBinding(),
    SHIPPING: createShippingBinding()
  };
}

function signHmacHex(raw, secret) {
  return crypto.createHmac('sha256', secret).update(raw, 'utf8').digest('hex');
}

function makeAssertionHeaders(customerId, email = '') {
  const ts = Math.floor(Date.now() / 1000);
  const emailNorm = String(email || '').trim().toLowerCase();
  const sig = signHmacHex(`${customerId}|${emailNorm}|${ts}`, SECRETS.SHOPLINE_CUSTOMER_HMAC_SECRET);
  return {
    'X-SV-Customer-Id': customerId,
    'X-SV-Customer-Email': emailNorm,
    'X-SV-Customer-Ts': String(ts),
    'X-SV-Customer-Sig': sig
  };
}

async function callWorker(env, fullUrl, opts = {}) {
  const req = new Request(fullUrl, opts);
  const resp = await worker.fetch(req, env);
  const text = await resp.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { _raw: text };
  }
  return { status: resp.status, headers: Object.fromEntries(resp.headers.entries()), json };
}

async function postWebhook(env, p, payload) {
  const raw = JSON.stringify(payload);
  const sig = signHmacHex(raw, SECRETS.SHOPLINE_WEBHOOK_SECRET);
  return callWorker(env, `https://space-vanta-promotion.huzetao.workers.dev${p}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopline-Hmac-Sha256': sig },
    body: raw
  });
}

async function runSuite() {
  const env = createEnv();
  const pubBase = 'https://space-vanta-promotion.huzetao.workers.dev';
  const results = [];

  async function test(id, name, fn) {
    const t0 = Date.now();
    try {
      const detail = await fn();
      const ms = Date.now() - t0;
      results.push({ id, name, status: 'PASS', ms, detail });
      console.log(`TEST|${id}-${name}|PASS (${ms}ms) — ${detail}`);
    } catch (err) {
      const ms = Date.now() - t0;
      const msg = err && err.message ? err.message : String(err);
      results.push({ id, name, status: 'FAIL', ms, detail: msg });
      console.error(`TEST|${id}-${name}|FAIL (${ms}ms) — ${msg}`);
    }
  }

  await test('V-PR-01', 'd1-migration-and-hot-reload', async () => {
    const h = await callWorker(env, `${pubBase}/health`);
    assert.equal(h.status, 200);
    assert.equal(h.json.version, 'promotion-r003');
    assert.equal(h.json.activePrograms, 3);
    const pubInt = await callWorker(env, `${pubBase}/internal/privilege/seat?customer_id=c1&market=us`);
    assert.equal(pubInt.status, 403);
    const tune = await callWorker(env, `${pubBase}/privilege/admin/program`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Promotion-Test-Key': SECRETS.PROMOTION_TEST_KEY },
      body: JSON.stringify({ program_id: 'pm01_5plus1_tasting', min_paid_count: 4 })
    });
    assert.equal(tune.status, 200);
    const hub4 = await callWorker(env, `${pubBase}/privilege/hub?market=us`);
    assert.equal(hub4.json.mechanisms.find((m) => m.programId === 'pm01_5plus1_tasting').minPaidCount, 4);
    await callWorker(env, `${pubBase}/privilege/admin/program`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Promotion-Test-Key': SECRETS.PROMOTION_TEST_KEY },
      body: JSON.stringify({ program_id: 'pm01_5plus1_tasting', min_paid_count: 5 })
    });
    return 'r003 health=200, /internal/* public=403, D1 min_paid_count 5->4->5 hot-reload verified';
  });

  await test('V-PR-02', 'guest-only-preview-isolation', async () => {
    const guestHub = await callWorker(env, `${pubBase}/privilege/hub?market=us`);
    assert.equal(guestHub.json.authMode, 'PREVIEW_GUEST');
    assert.equal(guestHub.json.passbook.tastingSeatsRemaining, 0);
    const fakeHub = await callWorker(env, `${pubBase}/privilege/hub?market=us`, {
      headers: { 'X-SV-Customer-Id': 'cust_fake', 'X-SV-Customer-Ts': String(Math.floor(Date.now() / 1000)), 'X-SV-Customer-Sig': 'deadbeef' }
    });
    assert.equal(fakeHub.json.authMode, 'PREVIEW_GUEST');
    const pre = await callWorker(env, `${pubBase}/privilege/preselect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ market: 'us', tastingSku: 'PRIV-TASTE-01' })
    });
    assert.equal(pre.status, 403);
    assert.equal(pre.json.onlyPreview, true);
    return 'Guest & spoofed HMAC locked to PREVIEW_GUEST; /privilege/preselect returns 403';
  });

  await test('V-PR-03', 'home-lead-checkin-and-email-merge', async () => {
    const opt = await callWorker(env, `${pubBase}/api/promotion/proxy/earn/checkin`, {
      method: 'OPTIONS',
      headers: { Origin: 'https://spacevanta.com' }
    });
    assert.equal(opt.status, 204);
    assert.equal(opt.headers['access-control-allow-origin'], 'https://spacevanta.com');

    const lead = await callWorker(env, `${pubBase}/api/promotion/proxy/earn/checkin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://spacevanta.com' },
      body: JSON.stringify({ email: 'Member.R03@SpaceVanta.Test', source: 'home-privilege-faq', market: 'us' })
    });
    assert.equal(lead.status, 200);

    const hdrs = makeAssertionHeaders('cust_r03_merge', 'member.r03@spacevanta.test');
    const hub = await callWorker(env, `${pubBase}/privilege/hub?market=us`, { headers: hdrs });
    assert.equal(hub.json.authMode, 'MEMBER_ACTIVE');
    assert.equal(hub.json.leadMerged, true);
    assert.equal(hub.json.passbook.tastingSeatsRemaining, 3);

    const pre = await callWorker(env, `${pubBase}/privilege/preselect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...hdrs },
      body: JSON.stringify({ market: 'us', tastingSku: 'PRIV-TASTE-01', activateExpress: true })
    });
    assert.equal(pre.status, 200);
    assert.ok(pre.json.privToken && pre.json._sv_priv_token === pre.json.privToken);
    return 'OPTIONS 204 CORS ok, case-insensitive lead merged, _sv_priv_token & privToken issued';
  });

  await test('V-PR-04', 'pm01-internal-bundle-validation', async () => {
    const seat = await callWorker(env, 'https://promotion.internal/internal/privilege/seat?customer_id=cust_r03_merge&market=us');
    assert.equal(seat.status, 200);
    assert.equal(seat.json.remainingCredits, 3);
    assert.equal(seat.json.boostDiscountPct, 10);

    const v4 = await callWorker(env, 'https://promotion.internal/internal/privilege/validate-bundle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerId: 'cust_r03_merge', market: 'us', paidCount: 4, preDiscountSubtotalCents: 4800, claimPrivilegeTasting: true })
    });
    assert.equal(v4.json.pm01.eligible, false);
    assert.equal(v4.json.pm01.claimedActive, false);

    const v5 = await callWorker(env, 'https://promotion.internal/internal/privilege/validate-bundle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerId: 'cust_r03_merge', market: 'us', paidCount: 5, preDiscountSubtotalCents: 6500, claimPrivilegeTasting: true })
    });
    assert.equal(v5.json.pm01.eligible, true);
    assert.equal(v5.json.pm01.claimedActive, true);
    assert.equal(v5.json.pm02.level2.expressQueue.status, 'AUTO_ENROLLED');
    return 'Internal validate-bundle: 4 paid blocked, 5 paid + tasting eligible=true & L2 AUTO_ENROLLED';
  });

  await test('V-PR-05', 'ca-phase1-nonfood-and-tasting-sachet', async () => {
    const caHub = await callWorker(env, `${pubBase}/privilege/hub?market=ca`);
    const pm01 = caHub.json.mechanisms.find((m) => m.programId === 'pm01_5plus1_tasting');
    assert.equal(pm01.caNonFoodOnly, true);
    assert.ok(pm01.tastingPool.length >= 1);
    assert.equal(pm01.tastingPool.every((i) => i.edible === false), true);
    assert.equal(pm01.tastingPool.every((i) => i.formFactor === 'tasting_sachet'), true);
    assert.equal(pm01.tastingPool.every((i) => Boolean(i.labReportId)), true);

    // US pool verifies checkoutReady=false on empty handle item (Spike 2 contract)
    const usHub = await callWorker(env, `${pubBase}/privilege/hub?market=us`);
    const usPool = usHub.json.mechanisms.find((m) => m.programId === 'pm01_5plus1_tasting').tastingPool;
    const syncing = usPool.find((i) => i.skuId === 'PRIV-TASTE-SYNCING');
    assert.equal(syncing.checkoutReady, false);

    // Reject edible tasting preselect in CA
    const hdrs = makeAssertionHeaders('cust_r03_merge', 'member.r03@spacevanta.test');
    const badCa = await callWorker(env, `${pubBase}/privilege/preselect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...hdrs },
      body: JSON.stringify({ market: 'ca', tastingSku: 'PRIV-TASTE-01' })
    });
    assert.equal(badCa.status, 400);
    return 'CA edible=0 strict filter, formFactor=tasting_sachet, labReportId & checkoutReady=false Spike 2 verified';
  });

  await test('V-PR-06', 'pm02-l1-sea-air-threshold-relief', async () => {
    const hdrs = makeAssertionHeaders('cust_r03_merge', 'member.r03@spacevanta.test');
    const usEval = await callWorker(env, `${pubBase}/privilege/freight-eval`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...hdrs },
      body: JSON.stringify({ market: 'us', preDiscountSubtotalCents: 4600, paidItemCount: 3 })
    });
    assert.equal(usEval.json.level1.sea.memberSeaThresholdCents, 4500);
    assert.equal(usEval.json.level1.sea.qualified, true);
    assert.equal(usEval.json.level1.sea.autoTag, 'SV-PRIV-L1-SEA');
    assert.equal(usEval.json.level1.air.memberAirThresholdCents, 10500);

    const gbEval = await callWorker(env, `${pubBase}/privilege/freight-eval`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...hdrs },
      body: JSON.stringify({ market: 'gb', preDiscountSubtotalCents: 5900, paidItemCount: 3 })
    });
    assert.equal(gbEval.json.level1.sea, null);
    assert.equal(gbEval.json.level1.air.memberAirThresholdCents, 5800);
    assert.equal(gbEval.json.level1.previewCopy.includes('Sea'), false);
    return 'US Sea $55->$45 (qualified at $46), Air $130->$105; GB sea=null zero orphan copy';
  });

  await test('V-PR-07', 'pm02-l2-auto-express-sv-covered', async () => {
    const hdrs = makeAssertionHeaders('cust_r03_merge', 'member.r03@spacevanta.test');
    const usL2 = await callWorker(env, `${pubBase}/privilege/freight-eval`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...hdrs },
      body: JSON.stringify({ market: 'us', preDiscountSubtotalCents: 7500, paidItemCount: 5 })
    });
    assert.equal(usL2.json.level2.expressQueue.status, 'AUTO_ENROLLED');
    assert.equal(usL2.json.level2.expressQueue.extraCostCoveredBySv, true);
    assert.equal(usL2.json.level2.expressQueue.customerCoPayCents, 0);
    assert.equal(usL2.json.level2.expressQueue.fulfillmentTag, 'SV_PRIV_L2_EXPRESS_COVERED');

    const hkL2 = await callWorker(env, `${pubBase}/privilege/freight-eval`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...hdrs },
      body: JSON.stringify({ market: 'hk', preDiscountSubtotalCents: 35000, paidItemCount: 5 })
    });
    assert.equal(hkL2.json.level2.expressQueue.status, 'ROUTE_STANDARD_OPTIMAL');
    return 'US L2 AUTO_ENROLLED ($0 Co-Pay, SV_PRIV_L2_EXPRESS_COVERED); HK ROUTE_STANDARD_OPTIMAL';
  });

  const cycleCust = 'cust_r03_cycle';
  await test('V-PR-08', 'orders-paid-3x-idempotent-and-l2-tag', async () => {
    const bad = await callWorker(env, `${pubBase}/privilege/webhook/orders-paid`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopline-Hmac-Sha256': 'wrong' },
      body: '{"id":"ORD-BAD"}'
    });
    assert.equal(bad.status, 401);

    const payload = {
      id: 'ORD-R03-9001',
      currency: 'USD',
      customer: { id: cycleCust, email: 'cycle@spacevanta.test' },
      sv_priv_l2_express: true,
      sv_express_subsidy_cents: 690,
      line_items: [
        { sku: 'P1-01', quantity: 5, price: '14.00' },
        { sku: 'PRIV-TASTE-01', quantity: 1, price: '0.00', properties: { _sv_priv_seat_claim: '1', _sv_priv_l2_express: '1' } }
      ]
    };
    const r1 = await postWebhook(env, '/privilege/webhook/orders-paid', payload);
    const r2 = await postWebhook(env, '/privilege/webhook/orders-paid', payload);
    const r3 = await postWebhook(env, '/privilege/webhook/orders-paid', payload);
    assert.equal(r1.status, 200);
    assert.equal(r1.json.passbook.tastingSeatsRemaining, 2);
    assert.equal(r1.json.passbook.expressPassesRemaining, 0);
    assert.equal(r1.json.passbook.stampsVerified, 1);
    assert.equal(r2.json.passbook.tastingSeatsRemaining, 2);
    assert.equal(r3.json.passbook.stampsVerified, 1);
    return 'Invalid HMAC=401; 3x duplicate orders/paid deducted exactly once';
  });

  await test('V-PR-09', 'orders-cancelled-idempotent-refund', async () => {
    const c1 = await postWebhook(env, '/privilege/webhook/orders-cancelled', { id: 'ORD-R03-9001', fulfillment_status: null, customer: { id: cycleCust } });
    const c2 = await postWebhook(env, '/privilege/webhook/orders-cancelled', { id: 'ORD-R03-9001', fulfillment_status: null, customer: { id: cycleCust } });
    assert.equal(c1.json.passbook.tastingSeatsRemaining, 3);
    assert.equal(c1.json.passbook.expressPassesRemaining, 1);
    assert.equal(c1.json.passbook.stampsVerified, 0);
    assert.equal(c2.json.passbook.tastingSeatsRemaining, 3);
    return 'Unfulfilled cancel restored 3 seats, 1 express pass, 0 stamps; duplicate cancel idempotent';
  });

  await test('V-PR-10', 'pm03-3stamp-cycle-renewal', async () => {
    for (let i = 1; i <= 3; i++) {
      const r = await postWebhook(env, '/privilege/webhook/orders-paid', {
        id: `ORD-R03-C${i}`,
        currency: 'USD',
        customer: { id: cycleCust, email: 'cycle@spacevanta.test' },
        sv_priv_l2_express: i === 1,
        line_items: [
          { sku: 'P1-01', quantity: 5, price: '13.00' },
          { sku: 'PRIV-TASTE-01', quantity: 1, price: '0.00', properties: { _sv_priv_seat_claim: '1' } }
        ]
      });
      if (i === 3) {
        assert.equal(r.json.renewedCycle, 2);
        assert.equal(r.json.passbook.cycle, 2);
        assert.equal(r.json.passbook.tastingSeatsRemaining, 3);
        assert.equal(r.json.passbook.expressPassesRemaining, 1);
        assert.equal(r.json.passbook.stampsVerified, 0);
      }
    }
    return '3 qualifying paid orders renewed Cycle 1 -> 2 (seats=3, express=1, stamps=0)';
  });

  await test('V-PR-11', 'timeout-and-sv-kv-off-degradation', async () => {
    const deg = await callWorker(env, `${pubBase}/privilege/hub?market=us&sv_kv=off&sv_test_timeout=1`);
    assert.equal(deg.status, 200);
    assert.equal(deg.json.degraded, true);
    assert.equal(deg.headers['cache-control'], 'no-store');
    assert.equal(deg.json.mechanisms.length, 3);
    return 'Timeout + ?sv_kv=off returned HTTP 200 degraded=true, Cache-Control=no-store, 3 shells intact';
  });

  await test('V-PR-12', 'protected-boundaries-and-compliance-scan', async () => {
    const diffFiles = execSync('git diff --name-only origin/main', { cwd: REPO_ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
    assert.equal(diffFiles.includes('protected-data.json'), false);
    assert.equal(diffFiles.some((f) => f.startsWith('workers/shipping-intelligence/')), false);
    assert.equal(diffFiles.some((f) => /checkout/i.test(f)), false);
    const toml = fs.readFileSync(path.join(REPO_ROOT, 'workers/promotion/wrangler.toml'), 'utf8');
    assert.equal(/kv_namespaces/i.test(toml), false);
    const src = ['index.js', 'engine.js', 'ports.js', 'auth.js']
      .map((f) => fs.readFileSync(path.join(REPO_ROOT, 'workers/promotion/src', f), 'utf8'))
      .join('\n');
    assert.equal(/Space Express|Sold by|squeeze honey|own factory|自有工厂|排产承诺/i.test(src), false);
    const hub = await callWorker(env, `${pubBase}/privilege/hub?market=us`);
    assert.ok(hub.json.operatorDisclosure.includes('Guangdong Kongjian Cross-border E-commerce Logistics Co., Ltd.'));
    assert.ok(hub.json.operatorDisclosure.includes('CHINA SHIPPING GROUPS LIMITED'));
    return 'Zero protected diffs, zero KV bindings, zero banned terms, exact sole-operator + HK Stripe disclosure';
  });

  await test('V-PR-13', 'pm03-anti-farming-stamp-guard', async () => {
    const farmCust = 'cust_r03_antifarm';
    // 1-item $9.90 split order -> MUST NOT earn a stamp
    const cheap = await postWebhook(env, '/privilege/webhook/orders-paid', {
      id: 'ORD-FARM-01',
      currency: 'USD',
      market: 'us',
      subtotal_price: '9.90',
      customer: { id: farmCust, email: 'farm@spacevanta.test' },
      line_items: [{ sku: 'P3-01', quantity: 1, price: '9.90' }]
    });
    assert.equal(cheap.status, 200);
    assert.equal(cheap.json.stampQualified, false);
    assert.ok(cheap.json.actions.includes('PM03_STAMP_SKIPPED_BELOW_THRESHOLD'));
    assert.equal(cheap.json.passbook.stampsVerified, 0);

    // 3-item qualifying routine -> earns 1st stamp
    const q3 = await postWebhook(env, '/privilege/webhook/orders-paid', {
      id: 'ORD-QUAL-01',
      currency: 'USD',
      market: 'us',
      subtotal_price: '36.00',
      customer: { id: farmCust, email: 'farm@spacevanta.test' },
      line_items: [{ sku: 'P1-01', quantity: 3, price: '12.00' }]
    });
    assert.equal(q3.json.stampQualified, true);
    assert.equal(q3.json.passbook.stampsVerified, 1);

    // 1 high-value item >= US sea threshold ($55) -> earns 2nd stamp
    const qSea = await postWebhook(env, '/privilege/webhook/orders-paid', {
      id: 'ORD-QUAL-02',
      currency: 'USD',
      market: 'us',
      subtotal_price: '60.00',
      customer: { id: farmCust, email: 'farm@spacevanta.test' },
      line_items: [{ sku: 'P5-08', quantity: 1, price: '60.00' }]
    });
    assert.equal(qSea.json.stampQualified, true);
    assert.equal(qSea.json.passbook.stampsVerified, 2);
    return '1-item $9.90 blocked (stamps=0); 3-item order -> stamp 1; $60 (>= $55 sea threshold) -> stamp 2';
  });

  await test('V-PR-14', 'zero-code-d1-fission-hotplug-upsert', async () => {
    const ins = await callWorker(env, `${pubBase}/privilege/admin/program`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Promotion-Test-Key': SECRETS.PROMOTION_TEST_KEY },
      body: JSON.stringify({
        upsert: true,
        program_id: 'pm03b_microbatch',
        primitive_type: 'PM_03_STAMP_RESERVE',
        level_code: 'L1',
        title_en: 'E2 Seasonal Micro-Batch Non-Food Craft Reserve (24 Units)',
        subtitle_en: 'Injected dynamically from D1 privilege_programs with zero code edits.',
        sort_order: 40,
        active: 1
      })
    });
    assert.equal(ins.status, 201);
    assert.equal(ins.json.created, true);

    const hub4 = await callWorker(env, `${pubBase}/privilege/hub?market=us`);
    assert.equal(hub4.json.mechanisms.length, 4);
    const m4 = hub4.json.mechanisms.find((m) => m.programId === 'pm03b_microbatch');
    assert.equal(m4.fissionInstance, true);
    assert.equal(m4.codeLabel, 'PM03B_MICROBATCH');

    // Cleanly deactivate hot-plug row -> returns to 3
    const off = await callWorker(env, `${pubBase}/privilege/admin/program`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Promotion-Test-Key': SECRETS.PROMOTION_TEST_KEY },
      body: JSON.stringify({ program_id: 'pm03b_microbatch', active: 0 })
    });
    assert.equal(off.status, 200);
    const hub3 = await callWorker(env, `${pubBase}/privilege/hub?market=us`);
    assert.equal(hub3.json.mechanisms.length, 3);
    return 'D1 upsert hot-plugged 4th mechanism (fissionInstance=true) and cleanly toggled off back to 3';
  });

  const failed = results.filter((r) => r.status !== 'PASS');
  console.log(`\nPROMOTION R003 SANDBOX SUMMARY: ${results.length - failed.length}/${results.length} PASS`);
  if (failed.length > 0) process.exit(1);
  return env;
}

const serveIdx = process.argv.indexOf('--serve');
const env = await runSuite();

if (serveIdx >= 0) {
  const port = Number(process.argv[serveIdx + 1] || 8799);
  const srv = http.createServer(async (req, res) => {
    try {
      const chunks = [];
      for await (const ch of req) chunks.push(ch);
      const body = chunks.length ? Buffer.concat(chunks) : undefined;
      const fullUrl = `http://127.0.0.1:${port}${req.url}`;
      const webReq = new Request(fullUrl, {
        method: req.method,
        headers: req.headers,
        body: req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS' ? undefined : body
      });
      const webResp = await worker.fetch(webReq, env);
      res.writeHead(webResp.status, Object.fromEntries(webResp.headers.entries()));
      const buf = Buffer.from(await webResp.arrayBuffer());
      res.end(buf);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: String(err?.message || err) }));
    }
  });
  srv.listen(port, '127.0.0.1', () => {
    console.log(`PROMOTION_R003_LIVE_SERVER=http://127.0.0.1:${port}`);
  });
}
