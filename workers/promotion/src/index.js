/**
 * space-vanta-promotion v02 (Brand Name: Privilege)
 * Three Source Primitives (PM-01 / PM-02 L1&L2 / PM-03) + Zero KV Trading Keys.
 * Aligned with design/workers/promotion/L5/v02/L5_worker_promotion_v02.md & Protocol 14.
 */
import { resolveCustomerAuth, verifyWebhookHmac } from './auth.js';
import {
  normalizeMarket,
  loadActivePrograms,
  ensureMemberWallets,
  evaluateFreightPerks,
  buildPrivilegeHub,
  handlePreselect,
  handleInternalSeat,
  handleInternalValidateBundle,
  handleOrdersPaidWebhook,
  handleOrdersCancelledWebhook,
  handleCustomersCreateWebhook,
  handleLegacyEmailCheckin
} from './engine.js';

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
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Promotion-Test-Key, X-Shopline-Hmac-Sha256, X-Shopline-Topic, X-SV-Customer-Id, X-SV-Customer-Email, X-SV-Customer-Ts, X-SV-Customer-Sig',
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

function resolveDb(env) {
  return (env && (env.DB || env.PRIVILEGE_DB)) || null;
}

function isInternalServiceBindingRequest(url) {
  return url.hostname === 'promotion.internal' || url.hostname.endsWith('.internal');
}

function isAdminAuthorized(req, env) {
  const candidates = [env.PROMOTION_TEST_KEY, env.ADMIN_KEY]
    .map((s) => String(s || '').trim())
    .filter(Boolean);
  if (candidates.length === 0) return false;
  const hdrKey = (req.headers.get('X-Promotion-Test-Key') || req.headers.get('x-sv-admin') || '').trim();
  const bearer = (req.headers.get('Authorization') || '').trim();
  return candidates.some((expected) => hdrKey === expected || bearer === `Bearer ${expected}`);
}

export default {
  async fetch(req, rawEnv) {
    const db = resolveDb(rawEnv);
    const env = db && !rawEnv.DB ? { ...rawEnv, DB: db } : rawEnv;
    const url = new URL(req.url);
    const rawPath = url.pathname;
    // Support both direct /privilege/* and Shopline App Proxy /apps/privilege/*
    const path = rawPath.startsWith('/apps/privilege') ? (rawPath.slice('/apps'.length) || '/') : rawPath;
    const { okOrigin, headers: cors } = getCorsHeaders(req, env);

    if (req.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    // Internal Service Binding endpoints (strictly 403 on public internet hosts)
    if (path.startsWith('/internal/')) {
      if (!isInternalServiceBindingRequest(url)) {
        return jsonResponse({ ok: false, error: 'forbidden_internal_only' }, 403, cors);
      }
      if (!env.DB) return jsonResponse({ ok: false, error: 'db_unavailable' }, 503, cors);
      try {
        if (path === '/internal/privilege/seat' && req.method === 'GET') {
          const data = await handleInternalSeat(env, url.searchParams);
          return jsonResponse(data, 200, cors);
        }
        if (path === '/internal/privilege/validate-bundle' && req.method === 'POST') {
          const body = await req.json().catch(() => ({}));
          const data = await handleInternalValidateBundle(env, body);
          return jsonResponse(data, 200, cors);
        }
        if (path === '/internal/privilege/deduct' && req.method === 'POST') {
          const body = await req.json().catch(() => ({}));
          const res = await handleOrdersPaidWebhook(env, {
            id: body.orderId,
            customer: { id: body.customerId },
            line_items: [{ sku: body.tastingSku || 'PRIV-TASTE-01', properties: { _sv_priv_seat_claim: '1', _sv_bundle_group_id: body.bundleGroupId || '' } }]
          });
          return jsonResponse({
            ok: res.ok,
            deducted: (res.actions || []).includes('PM01_DEDUCTED'),
            alreadyProcessed: (res.actions || []).includes('PM01_IDEMPOTENT_SKIP'),
            remainingCredits: res.passbook ? res.passbook.tastingSeatsRemaining : 0
          }, res.ok ? 200 : 400, cors);
        }
        return jsonResponse({ ok: false, error: 'not_found' }, 404, cors);
      } catch (err) {
        return jsonResponse({ ok: false, error: 'internal_error', detail: String(err?.message || err).slice(0, 240) }, 500, cors);
      }
    }

    // Health & Version (Protocol 14 §3-3: read-only, zero secrets/data leakage)
    if (req.method === 'GET' && (path === '/health' || path === '/api/promotion/health' || path === '/')) {
      let d1Ready = false;
      let programCount = 0;
      try {
        if (env.DB) {
          const r = await env.DB.prepare('SELECT count(*) AS cnt FROM privilege_programs WHERE active = 1').first();
          d1Ready = r != null;
          programCount = Number(r?.cnt || 0);
        }
      } catch {
        d1Ready = false;
      }
      return jsonResponse({
        ok: d1Ready,
        service: 'space-vanta-promotion',
        brand: 'Privilege',
        version: env.WORKER_VERSION || 'promotion-r003',
        schemaVersion: env.SCHEMA_VERSION || '0002',
        d1Ready,
        d1Binding: rawEnv.DB ? 'DB' : (rawEnv.PRIVILEGE_DB ? 'PRIVILEGE_DB' : 'none'),
        activePrograms: programCount,
        catalogBound: Boolean(env.CATALOG && typeof env.CATALOG.fetch === 'function'),
        shippingBound: Boolean(env.SHIPPING && typeof env.SHIPPING.fetch === 'function')
      }, d1Ready ? 200 : 503, cors);
    }

    if (req.method === 'GET' && path === '/version') {
      return jsonResponse({
        ok: true,
        service: 'space-vanta-promotion',
        brand: 'Privilege',
        version: env.WORKER_VERSION || 'promotion-r003',
        schemaVersion: env.SCHEMA_VERSION || '0002',
        contractVersion: '2.1.0'
      }, 200, cors);
    }

    // Shopline Fulfillment & Customer Webhooks (mandatory HMAC-SHA256 verification)
    if (path.startsWith('/privilege/webhook/') && req.method === 'POST') {
      if (!env.DB) return jsonResponse({ ok: false, error: 'db_unavailable' }, 503, cors);
      const rawBody = await req.text();
      const sig = req.headers.get('X-Shopline-Hmac-Sha256') || req.headers.get('x-shopline-hmac-sha256') || '';
      const webhookSecrets = [env.SHOPLINE_WEBHOOK_SECRET, env.SHOPLINE_APP_SECRET].filter(Boolean);
      let valid = false;
      for (const sec of webhookSecrets) {
        if (await verifyWebhookHmac(rawBody, sig, sec)) {
          valid = true;
          break;
        }
      }
      if (!valid) {
        return jsonResponse({ ok: false, error: 'invalid_hmac_signature' }, 401, cors);
      }
      let payload;
      try {
        payload = JSON.parse(rawBody || '{}');
      } catch {
        return jsonResponse({ ok: false, error: 'invalid_json' }, 400, cors);
      }
      if (path === '/privilege/webhook/orders-paid') {
        const res = await handleOrdersPaidWebhook(env, payload);
        return jsonResponse(res, res.ok ? 200 : 400, cors);
      }
      if (path === '/privilege/webhook/orders-cancelled') {
        const res = await handleOrdersCancelledWebhook(env, payload);
        return jsonResponse(res, res.ok ? 200 : 400, cors);
      }
      if (path === '/privilege/webhook/customers-create') {
        const res = await handleCustomersCreateWebhook(env, payload);
        return jsonResponse(res, res.ok ? 200 : 400, cors);
      }
      return jsonResponse({ ok: false, error: 'not_found' }, 404, cors);
    }

    // Admin parameterized hot-tuning & zero-code D1 fission hot-plug endpoint (header secret ONLY per Protocol 14 §3-4)
    if (path === '/privilege/admin/program' && req.method === 'POST') {
      if (!isAdminAuthorized(req, env)) {
        return jsonResponse({ ok: false, error: 'unauthorized' }, 401, cors);
      }
      if (!env.DB) return jsonResponse({ ok: false, error: 'db_unavailable' }, 503, cors);
      const body = await req.json().catch(() => ({}));
      const pid = String(body.program_id || '').trim();
      if (!pid) return jsonResponse({ ok: false, error: 'missing_program_id' }, 400, cors);
      const now = new Date().toISOString();
      const existing = await env.DB.prepare('SELECT * FROM privilege_programs WHERE program_id = ?').bind(pid).first();
      if (!existing) {
        if (body.upsert !== true) {
          return jsonResponse({ ok: false, error: 'program_not_found' }, 404, cors);
        }
        const ptype = String(body.primitive_type || '').trim();
        if (!['PM_01_SLOT_BOOST', 'PM_02_FREIGHT_TIER', 'PM_03_STAMP_RESERVE'].includes(ptype)) {
          return jsonResponse({ ok: false, error: 'invalid_primitive_type' }, 400, cors);
        }
        const titleEn = String(body.title_en || '').trim();
        const subtitleEn = String(body.subtitle_en || '').trim();
        if (!titleEn || !subtitleEn) {
          return jsonResponse({ ok: false, error: 'missing_title_or_subtitle' }, 400, cors);
        }
        const marketsJson = body.markets_json != null
          ? (typeof body.markets_json === 'string' ? body.markets_json : JSON.stringify(body.markets_json))
          : '["us","gb","ca","hk","au","sg"]';
        const freightJson = body.freight_config_json != null
          ? (typeof body.freight_config_json === 'string' ? body.freight_config_json : JSON.stringify(body.freight_config_json))
          : null;
        const renewalJson = body.renewal_rule_json != null
          ? (typeof body.renewal_rule_json === 'string' ? body.renewal_rule_json : JSON.stringify(body.renewal_rule_json))
          : null;
        await env.DB.prepare(
          `INSERT INTO privilege_programs
           (program_id, primitive_type, level_code, title_en, subtitle_en, guest_preview_badge,
            markets_json, min_paid_count, initial_grant_credits, max_per_order, boost_discount_pct,
            reward_pool_id, freight_config_json, renewal_rule_json, sort_order, active, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          pid,
          ptype,
          String(body.level_code || 'L1'),
          titleEn,
          subtitleEn,
          String(body.guest_preview_badge || 'Only Preview · Register Free to Unlock'),
          marketsJson,
          Number(body.min_paid_count ?? 0),
          Number(body.initial_grant_credits ?? -1),
          Number(body.max_per_order ?? 1),
          body.boost_discount_pct != null ? Number(body.boost_discount_pct) : null,
          body.reward_pool_id ? String(body.reward_pool_id) : null,
          freightJson,
          renewalJson,
          Number(body.sort_order ?? 40),
          body.active != null ? (body.active ? 1 : 0) : 1,
          now
        ).run();
        return jsonResponse({ ok: true, programId: pid, created: true, updatedAt: now }, 201, cors);
      }

      await env.DB.prepare(
        `UPDATE privilege_programs
         SET active = ?, min_paid_count = ?, initial_grant_credits = ?, boost_discount_pct = ?,
             freight_config_json = ?, renewal_rule_json = ?, updated_at = ?
         WHERE program_id = ?`
      ).bind(
        body.active != null ? (body.active ? 1 : 0) : existing.active,
        body.min_paid_count != null ? Number(body.min_paid_count) : existing.min_paid_count,
        body.initial_grant_credits != null ? Number(body.initial_grant_credits) : existing.initial_grant_credits,
        body.boost_discount_pct != null ? Number(body.boost_discount_pct) : existing.boost_discount_pct,
        body.freight_config_json != null
          ? (typeof body.freight_config_json === 'string' ? body.freight_config_json : JSON.stringify(body.freight_config_json))
          : existing.freight_config_json,
        body.renewal_rule_json != null
          ? (typeof body.renewal_rule_json === 'string' ? body.renewal_rule_json : JSON.stringify(body.renewal_rule_json))
          : existing.renewal_rule_json,
        now,
        pid
      ).run();
      return jsonResponse({ ok: true, programId: pid, updatedAt: now }, 200, cors);
    }

    // Public Storefront API CORS check
    if (!okOrigin) {
      return jsonResponse({ ok: false, error: 'origin_not_allowed' }, 403, cors);
    }
    if (!env.DB) {
      return jsonResponse({ ok: false, error: 'db_unavailable' }, 503, cors);
    }

    const svKvOff = url.searchParams.get('sv_kv') === 'off';
    const simulateTimeout = url.searchParams.get('sv_test_timeout') === '1';
    const simulateNoExpress = url.searchParams.get('sv_test_no_express') === '1';

    try {
      // 1) GET /privilege/hub?market={market}&season={auto|off}
      if (path === '/privilege/hub' && req.method === 'GET') {
        const market = normalizeMarket(url.searchParams.get('market'), env.DEFAULT_MARKET || 'hk');
        const auth = await resolveCustomerAuth(req, null, env);
        const data = await buildPrivilegeHub(env, {
          market,
          season: url.searchParams.get('season'),
          sv_season: url.searchParams.get('sv_season'),
          auth,
          simulateTimeout,
          simulateNoExpress
        });
        const cacheHdr = {
          'Cache-Control': 'no-store',
          Vary: 'Origin, X-SV-Customer-Id, X-SV-Customer-Sig'
        };
        return jsonResponse(data, 200, cors, cacheHdr);
      }

      // 2) POST /privilege/preselect
      if (path === '/privilege/preselect' && req.method === 'POST') {
        const body = await req.json().catch(() => ({}));
        const auth = await resolveCustomerAuth(req, body, env);
        const res = await handlePreselect(env, body, auth);
        return jsonResponse(res.body, res.status, cors);
      }

      // 3) POST /privilege/freight-eval
      if (path === '/privilege/freight-eval' && req.method === 'POST') {
        const body = await req.json().catch(() => ({}));
        const market = normalizeMarket(body.market || url.searchParams.get('market'), env.DEFAULT_MARKET || 'hk');
        const auth = await resolveCustomerAuth(req, body, env);
        const programs = await loadActivePrograms(env, market);
        const pm02 = programs.find((p) => p.primitive_type === 'PM_02_FREIGHT_TIER') || null;
        let expressRemaining = 0;
        if (auth.registered && auth.customerId && pm02) {
          const { walletByProgram } = await ensureMemberWallets(env, auth.customerId, auth.customerEmail);
          const w = walletByProgram.get(pm02.program_id);
          if (w) {
            expressRemaining = Number(w.granted_credits) < 0 ? -1 : Math.max(0, Number(w.granted_credits) - Number(w.used_credits));
          }
        }
        const evalRes = await evaluateFreightPerks(env, {
          market,
          preDiscountSubtotalCents: Number(body.preDiscountSubtotalCents || 0),
          paidItemCount: Number(body.paidItemCount || 0),
          authMode: auth.authMode,
          expressPassesRemaining: expressRemaining,
          freightProgram: pm02,
          simulateNoExpress: Boolean(body.simulateNoExpress || simulateNoExpress),
          simulateTimeout: Boolean(body.simulateTimeout || simulateTimeout)
        });
        return jsonResponse({ ok: true, authMode: auth.authMode, ...evalRes }, 200, cors);
      }

      // 4) Legacy Home Bridge: POST /api/promotion/proxy/earn/checkin (CORS enabled + idempotent D1 lead capture)
      if (path === '/api/promotion/proxy/earn/checkin' && req.method === 'POST') {
        const body = await req.json().catch(() => ({}));
        const res = await handleLegacyEmailCheckin(env, body);
        return jsonResponse(res.body, res.status, cors);
      }

      // 5) Legacy ping compatibility
      if (path === '/api/promotion/proxy/ping' && req.method === 'GET') {
        return jsonResponse({ ok: true, service: 'space-vanta-promotion', brand: 'Privilege', version: env.WORKER_VERSION || 'promotion-r002' }, 200, cors);
      }

      return jsonResponse({ ok: false, error: 'not_found' }, 404, cors);
    } catch (err) {
      return jsonResponse({ ok: false, error: 'promotion_engine_error', detail: String(err?.message || err).slice(0, 240) }, 502, cors);
    }
  }
};
