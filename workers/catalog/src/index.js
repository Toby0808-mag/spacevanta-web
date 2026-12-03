/**
 * space-vanta-catalog (Cloudflare Worker, ES module)
 * SSOT for Dynamic Product Pools, Scene Collections, Compliance Sanitizer & Shopline Sync.
 * Aligned with design/workers/catalog/L5/v01/L5_worker_catalog_v01.md & Protocol 14.
 */
import {
  queryBundlePool,
  queryScenes,
  queryMtoSlots,
  queryLabReports,
  internalResolveSkus,
  internalDiscountEntitledPool
} from './queries.js';
import {
  verifyShoplineHmac,
  runSyncBatch,
  handleShoplineWebhookEvent,
  ensureMetafieldDefinitions
} from './shoplineSync.js';

const DEFAULT_ORIGINS = [
  'https://spacevanta.com',
  'https://www.spacevanta.com',
  'https://space-206e.myshopline.com'
];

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
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Shopline-Hmac-Sha256, X-Shopline-Topic',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin'
    }
  };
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

function isInternalServiceBindingRequest(req, url) {
  // Cloudflare Service Bindings call synthetic *.internal hostnames unreachable from public internet.
  // Public internet requests to workers.dev / custom domains / localhost are rejected with 403.
  return url.hostname === 'catalog.internal' || url.hostname.endsWith('.internal');
}

export default {
  async scheduled(event, env, ctx) {
    const cron = event && event.cron ? String(event.cron) : '*/15 * * * *';
    const isDailyFull = cron === '0 4 * * *';
    ctx.waitUntil(
      runSyncBatch(env, {
        runType: isDailyFull ? 'cron_daily_full' : 'cron_15m_incremental',
        reconcileFull: isDailyFull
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

    // Internal Service Binding endpoints: strictly 403 on any public hostname
    if (path.startsWith('/internal/')) {
      if (!isInternalServiceBindingRequest(req, url)) {
        return jsonResponse({ ok: false, error: 'forbidden_internal_only' }, 403, cors);
      }
      if (!env.DB) {
        return jsonResponse({ ok: false, error: 'db_unavailable' }, 503, cors);
      }
      try {
        if (path === '/internal/resolve-skus' && req.method === 'POST') {
          const body = await req.json().catch(() => ({}));
          const data = await internalResolveSkus(env, body);
          return jsonResponse(data, 200, cors);
        }
        if (path === '/internal/discount-entitled-pool' && req.method === 'GET') {
          const data = await internalDiscountEntitledPool(env);
          return jsonResponse(data, 200, cors);
        }
        if (path.startsWith('/internal/resolve-scene/') && req.method === 'GET') {
          const slug = decodeURIComponent(path.slice('/internal/resolve-scene/'.length)).replace(/\/+$/, '');
          const data = await queryScenes(env, url.searchParams, slug);
          return jsonResponse(data, data.ok ? 200 : 404, cors);
        }
        if (path === '/internal/scenes' && req.method === 'GET') {
          const data = await queryScenes(env, url.searchParams, null);
          return jsonResponse(data, 200, cors);
        }
        return jsonResponse({ ok: false, error: 'not_found' }, 404, cors);
      } catch (err) {
        return jsonResponse({ ok: false, error: 'internal_error', detail: String(err?.message || err).slice(0, 240) }, 500, cors);
      }
    }

    // Health & Version (Protocol 14 §3-3: read-only, zero secrets/data leakage)
    if (req.method === 'GET' && (path === '/health' || path === '/')) {
      let d1Ready = false;
      let seedFallbackActive = String(env.ALLOW_SEED_FALLBACK || 'true').toLowerCase() !== 'false';
      try {
        if (env.DB) {
          const r = await env.DB.prepare('SELECT count(*) AS cnt FROM catalog_items').first();
          d1Ready = r != null && Number.isFinite(Number(r.cnt));
        }
      } catch {
        d1Ready = false;
      }
      return jsonResponse({
        ok: d1Ready,
        service: 'catalog',
        version: env.WORKER_VERSION || 'catalog-r002',
        schemaVersion: env.SCHEMA_VERSION || '0003',
        d1Ready,
        seedFallbackActive
      }, d1Ready ? 200 : 503, cors);
    }

    if (req.method === 'GET' && path === '/version') {
      return jsonResponse({
        ok: true,
        service: 'catalog',
        version: env.WORKER_VERSION || 'catalog-r002',
        schemaVersion: env.SCHEMA_VERSION || '0003',
        contractVersion: '1.1.0'
      }, 200, cors);
    }

    // Webhook: POST /catalog/webhook/shopline (mandatory HMAC-SHA256)
    if (path === '/catalog/webhook/shopline' && req.method === 'POST') {
      if (!env.DB) return jsonResponse({ ok: false, error: 'db_unavailable' }, 503, cors);
      const rawBody = await req.text();
      const sig = req.headers.get('X-Shopline-Hmac-Sha256') || req.headers.get('x-shopline-hmac-sha256') || '';
      const valid = await verifyShoplineHmac(rawBody, sig, env.SHOPLINE_WEBHOOK_SECRET || env.SHOPLINE_APP_SECRET || '');
      if (!valid) {
        return jsonResponse({ ok: false, error: 'invalid_hmac_signature' }, 401, cors);
      }
      let payload;
      try {
        payload = JSON.parse(rawBody || '{}');
      } catch {
        return jsonResponse({ ok: false, error: 'invalid_json' }, 400, cors);
      }
      const topic = req.headers.get('X-Shopline-Topic') || req.headers.get('x-shopline-topic') || payload.topic || 'products/update';
      const res = await handleShoplineWebhookEvent(env, topic, payload);
      return jsonResponse(res, 200, cors);
    }

    // Admin manual sync: POST /catalog/admin/sync-now (Bearer token header only per Protocol 14 §3-4)
    if (path === '/catalog/admin/sync-now' && req.method === 'POST') {
      if (!env.DB) return jsonResponse({ ok: false, error: 'db_unavailable' }, 503, cors);
      const auth = req.headers.get('Authorization') || '';
      const expected = env.ADMIN_SYNC_TOKEN || env.ADMIN_KEY || '';
      if (!expected || auth !== `Bearer ${expected}`) {
        return jsonResponse({ ok: false, error: 'unauthorized' }, 401, cors);
      }
      const body = await req.json().catch(() => ({}));
      const res = await runSyncBatch(env, {
        runType: body.mode === 'full' ? 'admin_full' : 'admin_sync_now',
        products: Array.isArray(body.products) ? body.products : null,
        collections: Array.isArray(body.collections) ? body.collections : null,
        productIds: Array.isArray(body.productIds) ? body.productIds : null,
        productHandles: Array.isArray(body.productHandles) ? body.productHandles : null,
        collectionIds: Array.isArray(body.collectionIds) ? body.collectionIds : null,
        collectionHandles: Array.isArray(body.collectionHandles) ? body.collectionHandles : null,
        includeDiag: Boolean(body.includeDiag),
        reconcileFull: body.mode === 'full'
      });
      return jsonResponse(res, 200, cors);
    }

    // Admin helper: POST /catalog/admin/ensure-metafield-definitions (dryRun preview or OpenAPI access.admin=NONE unlock)
    if (path === '/catalog/admin/ensure-metafield-definitions' && req.method === 'POST') {
      const auth = req.headers.get('Authorization') || '';
      const expected = env.ADMIN_SYNC_TOKEN || env.ADMIN_KEY || '';
      if (!expected || auth !== `Bearer ${expected}`) {
        return jsonResponse({ ok: false, error: 'unauthorized' }, 401, cors);
      }
      const body = await req.json().catch(() => ({}));
      const res = await ensureMetafieldDefinitions(env, {
        dryRun: body.dryRun !== false
      });
      return jsonResponse(res, res.ok ? 200 : 400, cors);
    }

    // Public read-only API CORS check
    if (!okOrigin) {
      return jsonResponse({ ok: false, error: 'origin_not_allowed' }, 403, cors);
    }
    if (!env.DB) {
      return jsonResponse({ ok: false, error: 'db_unavailable' }, 503, cors);
    }

    const swrCache = url.searchParams.get('sv_kv') === 'off'
      ? { 'Cache-Control': 'no-store' }
      : { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=120' };

    try {
      if (path === '/catalog/bundle-pool' && req.method === 'GET') {
        const data = await queryBundlePool(env, url.searchParams);
        return jsonResponse(data, 200, cors, swrCache);
      }
      if (path === '/catalog/scenes' && req.method === 'GET') {
        const data = await queryScenes(env, url.searchParams, null);
        return jsonResponse(data, 200, cors, swrCache);
      }
      if (path.startsWith('/catalog/scenes/') && req.method === 'GET') {
        const slug = decodeURIComponent(path.slice('/catalog/scenes/'.length)).replace(/\/+$/, '');
        const data = await queryScenes(env, url.searchParams, slug);
        return jsonResponse(data, data.ok ? 200 : 404, cors, swrCache);
      }
      if (path === '/catalog/mto-slots' && req.method === 'GET') {
        const data = await queryMtoSlots(env, url.searchParams);
        return jsonResponse(data, 200, cors, swrCache);
      }
      if (path === '/catalog/lab-reports' && req.method === 'GET') {
        const data = await queryLabReports(env, url.searchParams);
        return jsonResponse(data, 200, cors, swrCache);
      }
      return jsonResponse({ ok: false, error: 'not_found' }, 404, cors);
    } catch (err) {
      return jsonResponse({ ok: false, error: 'query_failed', detail: String(err?.message || err).slice(0, 240) }, 500, cors);
    }
  }
};
