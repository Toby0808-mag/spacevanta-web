/**
 * space-vanta-bundle v02 (Cloudflare Worker, ES module)
 * Unified Scene Standalone / Scene×Bundle Hybrid / Bundle Standalone Pure Rules Engine.
 * Aligned with design/workers/bundle/L5/v02/L5_worker_bundle_v02.md & Protocol 14.
 *
 * - Zero hardcoded product pools (delegates to env.CATALOG Service Binding)
 * - Zero hardcoded shipping thresholds (read-only env.SHIPPING Service Binding)
 * - Zero KV trading keys (D1 sv_bundle_db only)
 * - Preserves backward-compatible /bundle/pool, /bundle/featured, /bundle/offer, /bundle/set, /bundle/signal, /health
 */
import { evaluateScenesList, evaluateBundleRequest, matchCartPurchaseEvent, normalizeMarket } from './engine/evaluator.js';
import { syncBundleDiscountsWithShopline, getDiscountsAdminStatus } from './engine/discountSync.js';
import { fetchBundlePoolFromCatalog } from './ports/catalogPort.js';
import { deductCreditOnOrderPaid, verifyHmacSignature } from './ports/promotionPort.ts';

const DEFAULT_ORIGINS = [
  'https://spacevanta.com',
  'https://www.spacevanta.com',
  'https://space-206e.myshopline.com'
];

const SIGNAL_KINDS = new Set([
  'hint_shown', 'hint_click', 'unlock_shown', 'thanks_shown',
  'apply_ok', 'apply_fail', 'copy_click', 'explore_click', 'mix_click', 'keep_click'
]);

function getCorsHeaders(req, env) {
  const origin = req.headers.get('Origin') || '';
  const allowed = env.ALLOWED_ORIGINS
    ? String(env.ALLOWED_ORIGINS).split(',').map((s) => s.trim()).filter(Boolean)
    : DEFAULT_ORIGINS;
  const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
  const okOrigin = !origin || allowed.includes(origin) || isLocal;
  return {
    okOrigin,
    headers: {
      'Access-Control-Allow-Origin': okOrigin && origin ? origin : allowed[0],
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-sv-admin, X-Shopline-Hmac-Sha256, X-Shopline-Topic, X-SV-Customer-Id, X-SV-Customer-Email, X-SV-Customer-Ts, X-SV-Customer-Sig',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin'
    }
  };
}

function extractCustomerAssertion(req) {
  const customerId = req.headers.get('X-SV-Customer-Id') || req.headers.get('x-sv-customer-id') || null;
  const customerEmail = req.headers.get('X-SV-Customer-Email') || req.headers.get('x-sv-customer-email') || null;
  const customerTs = req.headers.get('X-SV-Customer-Ts') || req.headers.get('x-sv-customer-ts') || null;
  const customerSig = req.headers.get('X-SV-Customer-Sig') || req.headers.get('x-sv-customer-sig') || null;
  if (!customerId && !customerSig) return null;
  return { customerId, customerEmail, customerTs, customerSig };
}

function verifyAdminHeader(req, env) {
  const expected = env.ADMIN_KEY || env.ADMIN_SYNC_TOKEN || '';
  if (!expected) return false;
  const auth = req.headers.get('Authorization') || '';
  const xAdmin = req.headers.get('x-sv-admin') || '';
  return auth === `Bearer ${expected}` || xAdmin === expected;
}

function jsonResponse(body, status = 200, corsHeaders = {}, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...corsHeaders,
      ...extraHeaders
    }
  });
}

async function handleLegacyOffer(env, urlParams) {
  const count = Math.max(0, Math.min(50, parseInt(urlParams.get('count') || '0', 10) || 0));
  const rows = env.DB
    ? ((await env.DB.prepare('SELECT * FROM bundle_tier_rules WHERE active = 1 AND requires_privilege = 0 ORDER BY min_paid_count ASC').all()).results || [])
    : [];
  const tiers = rows.map((r) => ({
    tierCode: r.tier_code,
    min: Number(r.min_paid_count),
    max: Number(r.max_paid_count),
    percent: Number(r.discount_pct),
    code: r.auto_discount_tag
  }));
  const matched = tiers.find((t) => count >= t.min && count <= t.max) || null;
  return {
    ok: true,
    version: env.WORKER_VERSION || 'bundle-r003',
    count,
    tiers,
    activeTier: matched,
    code: matched ? matched.code : null,
    percent: matched ? matched.percent : 0
  };
}

export default {
  async scheduled(event, env, ctx) {
    if (String(env.AUTO_DISCOUNT_SYNC_ENABLED || 'false').toLowerCase() !== 'true') {
      return;
    }
    ctx.waitUntil(
      syncBundleDiscountsWithShopline(env, {
        triggerSource: `cron:${event?.cron || '15 4 * * *'}`,
        dryRun: false,
        apply: true
      }).catch(() => {})
    );
  },

  async fetch(req, env) {
    const url = new URL(req.url);
    const path = url.pathname;
    const { okOrigin, headers: cors } = getCorsHeaders(req, env);

    if (req.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    // Health & Version (Protocol 14 §3-3: read-only, zero secrets/data leakage)
    if (req.method === 'GET' && (path === '/health' || path === '/')) {
      let d1Ready = false;
      let catalogReady = false;
      let shippingBound = Boolean(env.SHIPPING && typeof env.SHIPPING.fetch === 'function');
      let promotionBound = Boolean(env.PROMOTION && typeof env.PROMOTION.fetch === 'function');
      try {
        if (env.DB) {
          const r = await env.DB.prepare('SELECT count(*) AS cnt FROM bundle_tier_rules').first();
          d1Ready = r != null;
        }
      } catch {
        d1Ready = false;
      }
      try {
        if (env.CATALOG && typeof env.CATALOG.fetch === 'function') {
          const cr = await env.CATALOG.fetch('https://catalog.internal/health');
          catalogReady = cr.ok;
        }
      } catch {
        catalogReady = false;
      }
      const ok = d1Ready && catalogReady;
      return jsonResponse({
        ok,
        service: 'space-vanta-bundle',
        version: env.WORKER_VERSION || 'bundle-r004',
        schemaVersion: env.SCHEMA_VERSION || '0003',
        d1Ready,
        catalogReady,
        shippingBound,
        promotionBound,
        promotionV2Live: String(env.PROMOTION_V2_LIVE || 'false').toLowerCase() === 'true',
        autoDiscountSyncEnabled: String(env.AUTO_DISCOUNT_SYNC_ENABLED || 'false').toLowerCase() === 'true'
      }, ok ? 200 : 503, cors);
    }

    if (req.method === 'GET' && path === '/version') {
      return jsonResponse({
        ok: true,
        service: 'space-vanta-bundle',
        version: env.WORKER_VERSION || 'bundle-r004',
        schemaVersion: env.SCHEMA_VERSION || '0003',
        contractVersion: '2.2.0'
      }, 200, cors);
    }

    // Admin Discount Auto-Provisioning & Status Routes (Bearer / x-sv-admin header only per Protocol 14 §3-4)
    if (path === '/bundle/admin/discounts-status' && req.method === 'GET') {
      if (!env.DB) return jsonResponse({ ok: false, error: 'db_unavailable' }, 503, cors);
      if (!verifyAdminHeader(req, env)) {
        return jsonResponse({ ok: false, error: 'unauthorized' }, 401, cors);
      }
      const status = await getDiscountsAdminStatus(env);
      return jsonResponse(status, 200, cors);
    }

    if (path === '/bundle/admin/sync-discounts' && req.method === 'POST') {
      if (!env.DB) return jsonResponse({ ok: false, error: 'db_unavailable' }, 503, cors);
      if (!verifyAdminHeader(req, env)) {
        return jsonResponse({ ok: false, error: 'unauthorized' }, 401, cors);
      }
      const body = await req.json().catch(() => ({}));
      const res = await syncBundleDiscountsWithShopline(env, {
        triggerSource: 'admin_api',
        dryRun: typeof body.dryRun === 'boolean' ? body.dryRun : null,
        apply: Boolean(body.apply),
        forceRebuild: Boolean(body.forceRebuild),
        retireAll: Boolean(body.retireAll),
        allowStorewideFallback: Boolean(body.allowStorewideFallback)
      });
      return jsonResponse(res, res.ok ? 200 : 502, cors);
    }

    // Verified Shopline orders/paid webhook -> atomic idempotent privilege seat credit deduction
    if (path === '/bundle/webhook/orders-paid' && req.method === 'POST') {
      if (!env.DB) return jsonResponse({ ok: false, error: 'db_unavailable' }, 503, cors);
      const rawBody = await req.text();
      const sig = req.headers.get('X-Shopline-Hmac-Sha256') || req.headers.get('x-shopline-hmac-sha256') || '';
      const valid = await verifyHmacSignature(rawBody, sig, env.SHOPLINE_WEBHOOK_SECRET || env.SHOPLINE_APP_SECRET || '');
      if (!valid) {
        return jsonResponse({ ok: false, error: 'invalid_hmac_signature' }, 401, cors);
      }
      let payload;
      try {
        payload = JSON.parse(rawBody || '{}');
      } catch {
        return jsonResponse({ ok: false, error: 'invalid_json' }, 400, cors);
      }
      const orderId = String(payload.id || payload.order_id || payload.order_number || '').trim();
      const customerId = String(payload.customer?.id || payload.customer_id || '').trim();
      const lineItems = Array.isArray(payload.line_items) ? payload.line_items : [];
      const privLine = lineItems.find((li) => {
        const props = li.properties || {};
        if (Array.isArray(props)) {
          return props.some((p) => p.name === '_sv_priv_seat_claim' && String(p.value) === '1');
        }
        return String(props._sv_priv_seat_claim || '') === '1';
      });
      if (!privLine) {
        return jsonResponse({ ok: true, orderId, deducted: false, reason: 'no_privilege_tasting_line' }, 200, cors);
      }
      let bundleGroupId = null;
      const props = privLine.properties || {};
      if (Array.isArray(props)) {
        const g = props.find((p) => p.name === '_sv_bundle_group_id');
        bundleGroupId = g ? g.value : null;
      } else {
        bundleGroupId = props._sv_bundle_group_id || null;
      }
      const result = await deductCreditOnOrderPaid(env, {
        orderId,
        customerId,
        bundleGroupId,
        tastingSku: privLine.sku || 'PRIV-TASTE-01'
      });
      return jsonResponse({ ...result, orderId, customerId }, result.ok ? 200 : 400, cors);
    }

    // Public API CORS check
    if (!okOrigin) {
      return jsonResponse({ ok: false, error: 'origin_not_allowed' }, 403, cors);
    }
    if (!env.DB) {
      return jsonResponse({ ok: false, error: 'db_unavailable' }, 503, cors);
    }

    const cacheHeader = url.searchParams.get('sv_kv') === 'off'
      ? { 'Cache-Control': 'no-store' }
      : { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=120' };

    const assertionHeaders = extractCustomerAssertion(req);

    try {
      // Formal v02 Three-Mode + r003 Smart Cart Event Endpoints
      if (path === '/bundle/scenes' && req.method === 'GET') {
        const data = await evaluateScenesList(env, url.searchParams, null, assertionHeaders);
        return jsonResponse(data, 200, cors, cacheHeader);
      }
      if (path.startsWith('/bundle/scenes/') && req.method === 'GET') {
        const slug = decodeURIComponent(path.slice('/bundle/scenes/'.length)).replace(/\/+$/, '');
        const data = await evaluateScenesList(env, url.searchParams, slug, assertionHeaders);
        return jsonResponse(data, data.ok ? 200 : 404, cors, { 'Cache-Control': 'no-store' });
      }
      if (path === '/bundle/evaluate' && req.method === 'POST') {
        const body = await req.json().catch(() => ({}));
        const data = await evaluateBundleRequest(env, body, assertionHeaders);
        return jsonResponse(data, 200, cors, { 'Cache-Control': 'no-store' });
      }
      if (path === '/bundle/match-cart' && req.method === 'POST') {
        const body = await req.json().catch(() => ({}));
        const data = await matchCartPurchaseEvent(env, body, assertionHeaders);
        return jsonResponse(data, 200, cors, { 'Cache-Control': 'no-store' });
      }

      // Backward-Compatible Read-Only Endpoints (proxy env.CATALOG + rules engine; zero break for L3r2-B/Home)
      if (path === '/bundle/offer' && req.method === 'GET') {
        const data = await handleLegacyOffer(env, url.searchParams);
        return jsonResponse(data, 200, cors, cacheHeader);
      }
      if (path === '/bundle/pool' && req.method === 'GET') {
        const pool = await fetchBundlePoolFromCatalog(env, url.searchParams);
        return jsonResponse({ ok: true, ...pool }, 200, cors, cacheHeader);
      }
      if (path === '/bundle/featured' && req.method === 'GET') {
        const list = await evaluateScenesList(env, url.searchParams, null);
        const first = (list.scenes || [])[0] || null;
        return jsonResponse({
          ok: Boolean(first),
          bundle: first ? { id: first.sceneSlug, title: first.title, handle: first.sceneSlug, link: `/pages/routines/${first.sceneSlug}` } : null,
          items: first ? first.items : []
        }, 200, cors, cacheHeader);
      }
      if (path === '/bundle/set' && req.method === 'GET') {
        const slug = url.searchParams.get('handle') || url.searchParams.get('slug') || '30cm-compact-coffee-corner';
        const res = await evaluateScenesList(env, url.searchParams, slug);
        return jsonResponse({
          ok: res.ok,
          bundle: res.scene ? { id: res.scene.sceneSlug, title: res.scene.title, handle: res.scene.sceneSlug } : null,
          items: res.scene ? res.scene.items : []
        }, res.ok ? 200 : 404, cors, cacheHeader);
      }
      if (path === '/scene/items' && req.method === 'GET') {
        const col = url.searchParams.get('collection') || url.searchParams.get('slug') || url.searchParams.get('handle') || '';
        const res = await evaluateScenesList(env, url.searchParams, col || null, assertionHeaders);
        if (col) {
          const sc = res.scene || null;
          return jsonResponse({
            ok: Boolean(sc),
            collection: col,
            market: res.market,
            scene: sc,
            items: sc ? sc.items : []
          }, sc ? 200 : 404, cors, cacheHeader);
        }
        const scenes = Array.isArray(res.scenes) ? res.scenes : [];
        const flatItems = scenes.flatMap((s) => Array.isArray(s.items) ? s.items : []);
        return jsonResponse({
          ok: true,
          market: res.market,
          scenes,
          items: flatItems
        }, 200, cors, cacheHeader);
      }
      if (path === '/bundle/signal' && req.method === 'POST') {
        const body = await req.json().catch(() => ({}));
        const kind = String(body.kind || '').trim();
        if (!SIGNAL_KINDS.has(kind)) {
          return jsonResponse({ ok: false, error: 'invalid_signal_kind' }, 400, cors);
        }
        const market = normalizeMarket(req.cf?.country || body.market, env.DEFAULT_MARKET || 'hk');
        await env.DB.prepare(
          'INSERT INTO bundle_signals (kind, market, units, distinct_count, created_at) VALUES (?, ?, ?, ?, ?)'
        ).bind(kind, market, Number(body.units || 0), Number(body.distinct || 0), new Date().toISOString()).run();
        return jsonResponse({ ok: true }, 200, cors);
      }

      return jsonResponse({ ok: false, error: 'not_found' }, 404, cors);
    } catch (err) {
      return jsonResponse({ ok: false, error: 'bundle_engine_error', detail: String(err?.message || err).slice(0, 240) }, 502, cors);
    }
  }
};
