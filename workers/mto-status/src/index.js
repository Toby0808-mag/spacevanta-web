/**
 * SpaceVanta MTO Status Worker (`space-vanta-mto-status`)
 * Authority: L5_mto_ecosystem_v02_手册.md (L5@v02) + mto-worker-v01 split release (mto-status ONLY; mto-model DEFERRED)
 *
 * Hard Constraints:
 * - Zero price/currency disclosure before non-expired `approved` state.
 * - Max 1 Revision (`409 REVISION_LIMIT_REACHED` on 2nd attempt); revision/withdraw immediately invalidates prior Magic Link.
 * - 72h Quote TTL (`410 QUOTE_EXPIRED` when expired, clearing price access).
 * - Delivery market local currency ONLY (settlement currency HKD auto-converted);
 *   Stripe-unsupported local currencies are strictly blocked (`422 MARKET_CURRENCY_UNSUPPORTED`) with zero substitution.
 * - Zero PII in responses & telemetry events; zero KV writes for price/inventory/shipping/idempotency/order truth;
 *   zero touch on protected-data.json or checkout*.
 */

export const SETTLEMENT_CURRENCY = "HKD";
export const DEFAULT_MARKET = "en-us";
export const DEFAULT_MAX_REVISIONS = 1;
export const DEFAULT_QUOTE_TTL_MS = 72 * 60 * 60 * 1000;

/**
 * Stripe-supported delivery-market local currencies (10_全局协议_v2.0 §2).
 * Markets whose local currency is not confirmed supported by Stripe MUST NOT launch or substitute another currency.
 */
export const MARKET_CURRENCY_REGISTRY = Object.freeze({
  "en-us": Object.freeze({ currency: "USD", symbol: "$", stripeSupported: true, hkdRate: 0.1282, decimals: 2 }),
  "en-gb": Object.freeze({ currency: "GBP", symbol: "£", stripeSupported: true, hkdRate: 0.1012, decimals: 2 }),
  "en-au": Object.freeze({ currency: "AUD", symbol: "A$", stripeSupported: true, hkdRate: 0.1965, decimals: 2 }),
  "en-ca": Object.freeze({ currency: "CAD", symbol: "CA$", stripeSupported: true, hkdRate: 0.1790, decimals: 2 }),
  "en-sg": Object.freeze({ currency: "SGD", symbol: "S$", stripeSupported: true, hkdRate: 0.1720, decimals: 2 }),
  "en-hk": Object.freeze({ currency: "HKD", symbol: "HK$", stripeSupported: true, hkdRate: 1.0, decimals: 2 })
});

const CORS_HEADERS = Object.freeze({
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-MTO-Magic-Token, Idempotency-Key",
  "Cache-Control": "no-store"
});

function jsonResponse(status, payload) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS
    }
  });
}

function normalizeMarket(raw) {
  const m = String(raw || DEFAULT_MARKET).trim().toLowerCase();
  return m || DEFAULT_MARKET;
}

export async function sha256Hex(input) {
  const bytes = new TextEncoder().encode(String(input || ""));
  const buf = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function formatRemainingTtl(remainingMs) {
  const hours = Math.max(1, Math.ceil(remainingMs / (60 * 60 * 1000)));
  return `${hours}h window`;
}

function formatLocalePrice(hkdMinor, marketSpec) {
  const hkdMajor = Number(hkdMinor || 0) / 100;
  const localMajor = hkdMajor * marketSpec.hkdRate;
  return `${marketSpec.currency} ${localMajor.toFixed(marketSpec.decimals)}`;
}

async function resolveLocaleQuote(row, marketSpec, env) {
  // Optional read-only pricing.quote delegation when configured in env (3s timeout, silent fallback to HKD conversion)
  if (env && typeof env.PRICING_QUOTE_URL === "string" && env.PRICING_QUOTE_URL.startsWith("https://")) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    try {
      const resp = await fetch(env.PRICING_QUOTE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          market: normalizeMarket(row.market),
          currency: marketSpec.currency,
          settlementCurrency: SETTLEMENT_CURRENCY,
          hkdMinor: Number(row.quote_hkd_minor || 0)
        })
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data && data.currency === marketSpec.currency && typeof data.localePrice === "string" && data.localePrice) {
          return {
            localePrice: data.localePrice,
            currency: marketSpec.currency,
            settlementCurrency: SETTLEMENT_CURRENCY
          };
        }
      }
    } catch (_err) {
      // Fall through to deterministic HKD -> local currency conversion
    } finally {
      clearTimeout(timer);
    }
  }
  return {
    localePrice: formatLocalePrice(row.quote_hkd_minor, marketSpec),
    currency: marketSpec.currency,
    settlementCurrency: SETTLEMENT_CURRENCY
  };
}

async function recordZeroPiiEvent(db, reqId, eventName, meta, nowMs) {
  await db
    .prepare("INSERT INTO mto_status_events (req_id, event_name, meta_json, created_at) VALUES (?, ?, ?, ?)")
    .bind(reqId, eventName, JSON.stringify(meta || {}), nowMs)
    .run();
}

function sanitizeRevisionNote(raw) {
  // Strip any accidental email-like tokens to preserve zero-PII posture
  return String(raw || "")
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted]")
    .trim()
    .slice(0, 240);
}

function buildPublicStatusPayload(row, nowMs, unlockedQuote) {
  const maxRev = Number(row.max_revisions ?? DEFAULT_MAX_REVISIONS);
  const revCount = Number(row.revision_count ?? 0);
  const expiresAt = row.quote_expires_at ? Number(row.quote_expires_at) : null;
  const isExpired = expiresAt !== null && nowMs > expiresAt;
  const effectiveStatus = (row.status === "approved" || row.status === "quote_ready") && isExpired
    ? "quote_expired"
    : row.status;

  // Base payload strictly NEVER contains price or currency fields
  const base = {
    reqId: row.req_id,
    track: row.track,
    market: normalizeMarket(row.market),
    sku: row.sku || "",
    status: effectiveStatus,
    revisionCount: revCount,
    maxRevisions: maxRev,
    revisionsRemaining: Math.max(0, maxRev - revCount),
    magicLinkActive: Boolean(row.magic_token_hash) && !isExpired && effectiveStatus !== "revision_requested" && effectiveStatus !== "withdrawn",
    updatedAt: Number(row.updated_at || nowMs)
  };

  // ONLY non-expired `approved` state with verified Stripe-supported local currency may expose price
  if (effectiveStatus === "approved" && unlockedQuote && expiresAt !== null && nowMs <= expiresAt) {
    return {
      ...base,
      localePrice: unlockedQuote.localePrice,
      currency: unlockedQuote.currency,
      settlementCurrency: SETTLEMENT_CURRENCY,
      quoteTtl: formatRemainingTtl(expiresAt - nowMs),
      quoteExpiresAt: expiresAt
    };
  }

  return base;
}

async function handleGetStatus(reqId, env, nowMs) {
  const row = await env.MTO_DB.prepare("SELECT * FROM mto_requests WHERE req_id = ?").bind(reqId).first();
  if (!row) {
    return jsonResponse(404, { error: "REQUEST_NOT_FOUND", reqId });
  }

  const expiresAt = row.quote_expires_at ? Number(row.quote_expires_at) : null;
  if ((row.status === "approved" || row.status === "quote_ready") && expiresAt !== null && nowMs > expiresAt) {
    await env.MTO_DB.prepare("UPDATE mto_requests SET status = 'quote_expired', updated_at = ? WHERE req_id = ?")
      .bind(nowMs, reqId)
      .run();
    await recordZeroPiiEvent(env.MTO_DB, reqId, "mto.expired", { reason: "ttl_elapsed" }, nowMs);
    row.status = "quote_expired";
    row.updated_at = nowMs;
    return jsonResponse(200, buildPublicStatusPayload(row, nowMs, null));
  }

  let unlockedQuote = null;
  if (row.status === "approved" && expiresAt !== null && nowMs <= expiresAt) {
    const market = normalizeMarket(row.market);
    const marketSpec = MARKET_CURRENCY_REGISTRY[market];
    if (marketSpec && marketSpec.stripeSupported && row.quote_hkd_minor != null) {
      unlockedQuote = await resolveLocaleQuote(row, marketSpec, env);
    }
  }

  return jsonResponse(200, buildPublicStatusPayload(row, nowMs, unlockedQuote));
}

async function handleRevise(reqId, request, env, nowMs) {
  const row = await env.MTO_DB.prepare("SELECT * FROM mto_requests WHERE req_id = ?").bind(reqId).first();
  if (!row) {
    return jsonResponse(404, { error: "REQUEST_NOT_FOUND", reqId });
  }

  const maxRev = Number(row.max_revisions ?? DEFAULT_MAX_REVISIONS);
  const revCount = Number(row.revision_count ?? 0);
  if (revCount >= maxRev) {
    return jsonResponse(409, {
      error: "REVISION_LIMIT_REACHED",
      reqId,
      revisionCount: revCount,
      maxRevisions: maxRev,
      message: "Complimentary revision allowance reached (1/1) — second revision blocked."
    });
  }

  let body = {};
  try {
    body = await request.json();
  } catch (_err) {
    body = {};
  }

  const note = sanitizeRevisionNote(body.note || "");
  let existingSpec = {};
  try {
    existingSpec = JSON.parse(row.spec_json || "{}");
  } catch (_err) {
    existingSpec = {};
  }

  const mergedSpec = {
    ...existingSpec,
    ...(body.form ? { form: String(body.form).slice(0, 64) } : {}),
    ...(body.finish ? { finish: String(body.finish).slice(0, 64) } : {}),
    ...(body.spec ? { spec: String(body.spec).slice(0, 64) } : {}),
    ...(note ? { revisionNote: note } : {})
  };

  const nextRevCount = revCount + 1;
  // CHG-W04 & CHG-W05: Triggering revision immediately invalidates any prior Magic Link & quote chain.
  await env.MTO_DB.prepare(
    `UPDATE mto_requests
     SET status = 'revision_requested',
         revision_count = ?,
         spec_json = ?,
         magic_token_hash = NULL,
         quote_hkd_minor = NULL,
         quote_issued_at = NULL,
         quote_expires_at = NULL,
         approved_at = NULL,
         updated_at = ?
     WHERE req_id = ?`
  )
    .bind(nextRevCount, JSON.stringify(mergedSpec), nowMs, reqId)
    .run();

  await recordZeroPiiEvent(
    env.MTO_DB,
    reqId,
    "mto.revised",
    { revisionCount: nextRevCount, priorMagicLinkInvalidated: Boolean(row.magic_token_hash) },
    nowMs
  );

  const updated = {
    ...row,
    status: "revision_requested",
    revision_count: nextRevCount,
    spec_json: JSON.stringify(mergedSpec),
    magic_token_hash: null,
    quote_hkd_minor: null,
    quote_issued_at: null,
    quote_expires_at: null,
    approved_at: null,
    updated_at: nowMs
  };

  return jsonResponse(200, {
    ...buildPublicStatusPayload(updated, nowMs, null),
    priorMagicLinkInvalidated: true
  });
}

async function handleApprove(reqId, request, env, nowMs) {
  const row = await env.MTO_DB.prepare("SELECT * FROM mto_requests WHERE req_id = ?").bind(reqId).first();
  if (!row) {
    return jsonResponse(404, { error: "REQUEST_NOT_FOUND", reqId });
  }

  let body = {};
  try {
    body = await request.json();
  } catch (_err) {
    body = {};
  }

  const providedToken = String(
    request.headers.get("X-MTO-Magic-Token") || body.magicToken || ""
  ).trim();

  if (!row.magic_token_hash || row.status === "revision_requested" || row.status === "withdrawn") {
    return jsonResponse(409, {
      error: "MAGIC_LINK_INVALIDATED",
      reqId,
      status: row.status,
      message: "Prior quote link is no longer valid after revision or withdrawal."
    });
  }

  if (!providedToken) {
    return jsonResponse(401, {
      error: "MAGIC_TOKEN_REQUIRED",
      reqId,
      message: "Valid approval link token is required."
    });
  }

  const providedHash = await sha256Hex(providedToken);
  if (providedHash !== row.magic_token_hash) {
    return jsonResponse(403, {
      error: "MAGIC_TOKEN_MISMATCH",
      reqId,
      message: "Approval link token does not match the active quote."
    });
  }

  const expiresAt = row.quote_expires_at ? Number(row.quote_expires_at) : 0;
  if (!expiresAt || nowMs > expiresAt) {
    await env.MTO_DB.prepare("UPDATE mto_requests SET status = 'quote_expired', updated_at = ? WHERE req_id = ?")
      .bind(nowMs, reqId)
      .run();
    await recordZeroPiiEvent(env.MTO_DB, reqId, "mto.expired", { reason: "approve_after_72h_ttl" }, nowMs);
    return jsonResponse(410, {
      error: "QUOTE_EXPIRED",
      reqId,
      status: "quote_expired",
      message: "Quote validity (72h window) has expired. Resubmit with preserved specs for a refreshed review."
    });
  }

  // 10_全局协议_v2.0 §2: Delivery market local currency ONLY; Stripe unsupported currencies MUST be blocked (zero substitution).
  const market = normalizeMarket(row.market);
  const marketSpec = MARKET_CURRENCY_REGISTRY[market];
  if (!marketSpec || !marketSpec.stripeSupported) {
    return jsonResponse(422, {
      error: "MARKET_CURRENCY_UNSUPPORTED",
      reqId,
      market,
      message: "Delivery market local currency is not yet confirmed supported by Stripe; payment is blocked with zero currency substitution."
    });
  }

  if (row.quote_hkd_minor == null || Number(row.quote_hkd_minor) <= 0) {
    return jsonResponse(409, {
      error: "QUOTE_NOT_READY",
      reqId,
      status: row.status
    });
  }

  const unlockedQuote = await resolveLocaleQuote(row, marketSpec, env);

  await env.MTO_DB.prepare(
    "UPDATE mto_requests SET status = 'approved', approved_at = ?, updated_at = ? WHERE req_id = ?"
  )
    .bind(nowMs, nowMs, reqId)
    .run();

  await recordZeroPiiEvent(
    env.MTO_DB,
    reqId,
    "mto.approved",
    { market, currency: unlockedQuote.currency, settlementCurrency: SETTLEMENT_CURRENCY },
    nowMs
  );

  const updated = {
    ...row,
    status: "approved",
    approved_at: nowMs,
    updated_at: nowMs
  };

  return jsonResponse(200, buildPublicStatusPayload(updated, nowMs, unlockedQuote));
}

export async function handleRequest(request, env, nowMs = Date.now()) {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";

  if (request.method === "GET" && path === "/health") {
    return jsonResponse(200, {
      ok: true,
      worker: "space-vanta-mto-status",
      l5: "L5@v02",
      settlementCurrency: SETTLEMENT_CURRENCY,
      defaultMarket: DEFAULT_MARKET
    });
  }

  const match = /^\/api\/mto\/([A-Za-z0-9_-]{3,64})(?:\/(revise|approve))?$/.exec(path);
  if (!match) {
    return jsonResponse(404, { error: "ROUTE_NOT_FOUND" });
  }

  if (!env || !env.MTO_DB) {
    return jsonResponse(503, { error: "MTO_DB_UNAVAILABLE" });
  }

  const reqId = match[1];
  const action = match[2] || "";

  if (request.method === "GET" && !action) {
    return handleGetStatus(reqId, env, nowMs);
  }
  if (request.method === "POST" && action === "revise") {
    return handleRevise(reqId, request, env, nowMs);
  }
  if (request.method === "POST" && action === "approve") {
    return handleApprove(reqId, request, env, nowMs);
  }

  return jsonResponse(405, { error: "METHOD_NOT_ALLOWED" });
}

export default {
  async fetch(request, env) {
    return handleRequest(request, env, Date.now());
  }
};
