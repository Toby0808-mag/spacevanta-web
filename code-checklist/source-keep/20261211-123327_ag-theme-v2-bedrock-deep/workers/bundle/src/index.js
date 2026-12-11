import { checkCompanionClaim } from "./privilege-claim.js";

// workers/bundle/src/ports/catalogPort.js
function requireCatalogBinding(env) {
  if (!env.CATALOG || typeof env.CATALOG.fetch !== "function") {
    throw new Error("CATALOG_SERVICE_BINDING_MISSING");
  }
  return env.CATALOG;
}
async function resolveSkusFromCatalog(env, { market, skus, season, sv_season, testMonth }) {
  const binding = requireCatalogBinding(env);
  const resp = await binding.fetch("https://catalog.internal/internal/resolve-skus", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ market, skus, season, sv_season, testMonth })
  });
  if (!resp.ok) {
    throw new Error(`CATALOG_RESOLVE_HTTP_${resp.status}`);
  }
  return resp.json();
}
async function fetchScenesFromCatalog(env, urlParams, singleSlug = null) {
  const binding = requireCatalogBinding(env);
  const qs = urlParams.toString();
  const path = singleSlug ? `/internal/resolve-scene/${encodeURIComponent(singleSlug)}` : "/internal/scenes";
  const resp = await binding.fetch(`https://catalog.internal${path}${qs ? "?" + qs : ""}`, {
    method: "GET"
  });
  if (!resp.ok && resp.status !== 404) {
    throw new Error(`CATALOG_SCENES_HTTP_${resp.status}`);
  }
  return resp.json();
}
async function fetchBundlePoolFromCatalog(env, urlParams) {
  const binding = requireCatalogBinding(env);
  const qs = urlParams.toString();
  const resp = await binding.fetch(`https://catalog.internal/catalog/bundle-pool${qs ? "?" + qs : ""}`, {
    method: "GET"
  });
  if (!resp.ok) {
    throw new Error(`CATALOG_POOL_HTTP_${resp.status}`);
  }
  return resp.json();
}
async function fetchCatalogProjection(env, path) {
  const response = await requireCatalogBinding(env).fetch("https://catalog.internal" + path);
  if (!response.ok) throw new Error(`CATALOG_PROJECTION_HTTP_${response.status}`);
  const data = await response.json();
  if (data?.ok !== true) throw new Error("CATALOG_PROJECTION_INVALID");
  return data;
}
async function addProductShippingClasses(env, products) {
  const productId = (item) => String(item.productId || item.shoplineProductId || "");
  const ids = [...new Set(products.map(productId).filter(Boolean))];
  const classes = new Map();
  for (let start = 0; start < ids.length; start += 80) {
    const query = new URLSearchParams({ ids: ids.slice(start, start + 80).join(",") });
    const result = await fetchCatalogProjection(env, "/internal/product-classes?" + query);
    for (const entry of result.classifications) classes.set(entry.productId, entry);
  }
  for (const item of products) {
    const classification = classes.get(productId(item));
    item.mode = classification?.found ? classification.mode : item.mode || "regular";
    item.airOnly = classification?.found ? classification.airOnly : item.airOnly === true;
    item.requiredMethod = item.airOnly ? "air" : null;
  }
}
async function fetchBundleEnrollment(env, collection) {
  const query = collection ? "?" + new URLSearchParams({ collection }) : "";
  const enrollment = await fetchCatalogProjection(env, "/internal/bundle-enrollment" + query);
  return enrollment.sets;
}
async function fetchDiscountEntitledPoolFromCatalog(env) {
  const binding = requireCatalogBinding(env);
  const resp = await binding.fetch("https://catalog.internal/internal/discount-entitled-pool", {
    method: "GET"
  });
  if (!resp.ok) {
    throw new Error(`CATALOG_DISCOUNT_POOL_HTTP_${resp.status}`);
  }
  return resp.json();
}

// workers/bundle/src/ports/shippingPort.js
var MARKET_TO_COUNTRY = {
  hk: { country: "HK", currency: "HKD", symbol: "HKD " },
  us: { country: "US", currency: "USD", symbol: "$" },
  gb: { country: "GB", currency: "GBP", symbol: "\xA3" },
  ca: { country: "CA", currency: "CAD", symbol: "CA$" },
  au: { country: "AU", currency: "AUD", symbol: "A$" },
  sg: { country: "SG", currency: "SGD", symbol: "S$" }
};
function formatMoney(cents, market) {
  const info = MARKET_TO_COUNTRY[market] || MARKET_TO_COUNTRY.hk;
  const amount = (Number(cents || 0) / 100).toFixed(2);
  return `${info.symbol}${amount}`;
}
async function evaluateShippingContext(env, {
  market,
  preDiscountSubtotalCents,
  finalBundleTotalCents,
  paidCount,
  estimatedGrams,
  ukZeroVatRatio
}) {
  const info = MARKET_TO_COUNTRY[market] || MARKET_TO_COUNTRY.hk;
  const ukCustomsOver135Warning = market === "gb" && Number(finalBundleTotalCents) > 13500 ? "Gentle customs note: your discounted routine box exceeds \xA3135. Splitting into two smaller boxes keeps 0% UK import customs duty." : null;
  const fallback = {
    source: "degraded_fallback",
    currency: info.currency,
    evaluatedPreDiscountCents: preDiscountSubtotalCents,
    seaFreeQualified: false,
    airFreeQualified: false,
    usAirFreeGapFormatted: null,
    usAirUpgradeHint: null,
    oneParcelNote: "Consolidated DDP Parcel \xB7 duties & taxes verified at checkout.",
    ukCustomsOver135Warning,
    ukZeroVatRatio: market === "gb" ? ukZeroVatRatio : null
  };
  if (!env.SHIPPING || typeof env.SHIPPING.fetch !== "function" || paidCount <= 0) {
    return fallback;
  }
  try {
    const resp = await env.SHIPPING.fetch("https://shipping.internal/quote", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        Origin: "https://spacevanta.com"
      },
      body: JSON.stringify({
        country: info.country,
        currency: info.currency,
        groups: {
          regular: {
            amountMinor: Number(preDiscountSubtotalCents),
            grams: Math.max(250, Number(estimatedGrams || paidCount * 300)),
            count: Number(paidCount)
          }
        }
      })
    });
    if (!resp.ok) return fallback;
    const data = await resp.json();
    const reg = data && data.groups && data.groups.regular;
    const tracks = Array.isArray(reg && reg.tracks) ? reg.tracks : [];
    let seaFreeQualified = false;
    let airFreeQualified = false;
    let usAirFreeGapFormatted = null;
    let usAirUpgradeHint = null;
    if (market === "hk") {
      const door = tracks.find((t) => t.capability === "door");
      const pickup = tracks.find((t) => t.capability === "pickup");
      seaFreeQualified = Boolean(door && door.unlocked || pickup && pickup.unlocked);
      airFreeQualified = Boolean(door && door.unlocked);
    } else {
      const seaTrack = tracks.find((t) => t.capability === "sea");
      const airTrack = tracks.find((t) => t.capability === "air");
      seaFreeQualified = Boolean(seaTrack && seaTrack.unlocked);
      airFreeQualified = Boolean(airTrack && airTrack.unlocked);
      if (market === "us" && airTrack) {
        if (!airTrack.unlocked && Number(airTrack.remainingLocalMinor) > 0) {
          usAirFreeGapFormatted = formatMoney(airTrack.remainingLocalMinor, "us");
          usAirUpgradeHint = `Add ${usAirFreeGapFormatted} (pre-discount) to unlock complimentary US Air (first ${airTrack.includedWeightKg || 2.5} kg included).`;
        } else if (airTrack.unlocked) {
          usAirFreeGapFormatted = "$0.00";
          usAirUpgradeHint = "US Air complimentary threshold unlocked.";
        }
      }
    }
    const oneParcelNote = data.dutiesTaxesIncluded ? `Consolidated DDP Parcel (${info.country}) \xB7 pre-discount subtotal ${formatMoney(preDiscountSubtotalCents, market)} evaluated for shipping thresholds.` : `Consolidated DDP Parcel dispatch to ${info.country}.`;
    return {
      source: "shipping_intelligence_live",
      shippingVersion: data.version || null,
      currency: data.currency || info.currency,
      evaluatedPreDiscountCents: Number(preDiscountSubtotalCents),
      seaFreeQualified,
      airFreeQualified,
      usAirFreeGapFormatted: market === "us" ? usAirFreeGapFormatted : null,
      usAirUpgradeHint: market === "us" ? usAirUpgradeHint : null,
      oneParcelNote,
      ukCustomsOver135Warning,
      ukZeroVatRatio: market === "gb" ? ukZeroVatRatio : null
    };
  } catch {
    return fallback;
  }
}

// workers/bundle/src/ports/promotionPort.ts
var DEFAULT_GRANT = 3;
function toHex(buf) {
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}
function constantTimeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function hmacSha256Hex(message, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return toHex(sig);
}
async function verifyHmacSignature(rawBody, sigHeader, secret) {
  if (!secret || !sigHeader) return false;
  const sig = sigHeader.trim();
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const macBuf = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(rawBody));
  const bytes = new Uint8Array(macBuf);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  const b64 = btoa(bin);
  return constantTimeEqual(sig.toLowerCase(), hex) || constantTimeEqual(sig, b64);
}
function b64UrlEncode(str) {
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function b64UrlDecode(str) {
  try {
    const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
    return atob(padded);
  } catch {
    return null;
  }
}
async function verifyCustomerIdentity(env, customerToken, assertion) {
  if (customerToken && typeof customerToken === "string" && env.PRIV_TOKEN_SIGNING_SECRET) {
    const parts = customerToken.trim().split(".");
    if (parts.length === 2 && parts[0] && parts[1]) {
      const expected = await hmacSha256Hex(parts[0], env.PRIV_TOKEN_SIGNING_SECRET);
      if (constantTimeEqual(parts[1].toLowerCase(), expected)) {
        const decoded = b64UrlDecode(parts[0]);
        if (decoded) {
          try {
            const data = JSON.parse(decoded);
            const cid = data && (data.customerId || data.cid);
            const exp = data && data.exp ? Number(data.exp) : null;
            if (cid && (!exp || exp >= Math.floor(Date.now() / 1e3))) {
              return { customerId: String(cid).trim(), customerEmail: data.email ? String(data.email).trim().toLowerCase() : null };
            }
          } catch {
          }
        }
      }
    }
  }
  const secret = env.SHOPLINE_CUSTOMER_HMAC_SECRET || env.PRIV_TOKEN_SIGNING_SECRET || "";
  if (assertion && assertion.customerId && assertion.customerTs && assertion.customerSig && secret) {
    const tsNum = Number(assertion.customerTs);
    const nowSec = Math.floor(Date.now() / 1e3);
    if (Number.isFinite(tsNum) && Math.abs(nowSec - tsNum) <= 900) {
      const email = String(assertion.customerEmail || "").trim().toLowerCase();
      const canonical = `${String(assertion.customerId).trim()}|${email}|${tsNum}`;
      const expected = await hmacSha256Hex(canonical, secret);
      if (constantTimeEqual(String(assertion.customerSig).trim().toLowerCase(), expected)) {
        return { customerId: String(assertion.customerId).trim(), customerEmail: email || null };
      }
    }
  }
  return null;
}
async function issuePrivilegeSoftToken(env, params) {
  const secret = env.PRIV_TOKEN_SIGNING_SECRET || "sandbox-dev-only-secret";
  const payload = b64UrlEncode(
    JSON.stringify({
      cid: params.customerId,
      gid: params.bundleGroupId,
      sku: params.tastingSku,
      minPaid: 5,
      iat: Math.floor(Date.now() / 1e3),
      exp: Math.floor(Date.now() / 1e3) + 86400
    })
  );
  const sig = await hmacSha256Hex(payload, secret);
  return `${payload}.${sig}`;
}
function isPromotionV2Live(env) {
  return String(env.PROMOTION_V2_LIVE || "false").toLowerCase() === "true" && Boolean(env.PROMOTION && typeof env.PROMOTION.fetch === "function");
}
async function getPrivilegeSeatStatus(env, customerToken, market = "hk", assertion) {
  const identity = await verifyCustomerIdentity(env, customerToken, assertion);
  if (!identity) {
    return {
      status: "PREVIEW_GUEST",
      registered: false,
      customerId: null,
      totalGranted: DEFAULT_GRANT,
      remainingCredits: 0,
      maxPerBundle: 1,
      minPaidCount: 5,
      boostDiscountPct: 10,
      source: "guest_preview"
    };
  }
  const { customerId } = identity;
  if (isPromotionV2Live(env)) {
    return { status: "MEMBER_EXHAUSTED", registered: true, customerId,
      totalGranted: 0, remainingCredits: 0, maxPerBundle: 1, minPaidCount: 5,
      boostDiscountPct: 0, source: "promotion_v2_live" };
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  let row = await env.DB.prepare(
    "SELECT customer_id, total_granted, remaining_credits FROM bundle_privilege_sandbox_ledger WHERE customer_id = ?"
  ).bind(customerId).first();
  if (!row) {
    await env.DB.prepare(
      `INSERT OR IGNORE INTO bundle_privilege_sandbox_ledger
       (customer_id, total_granted, remaining_credits, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?)`
    ).bind(customerId, DEFAULT_GRANT, DEFAULT_GRANT, now, now).run();
    row = { customer_id: customerId, total_granted: DEFAULT_GRANT, remaining_credits: DEFAULT_GRANT };
  }
  const remaining = Math.max(0, Number(row.remaining_credits ?? 0));
  const totalGranted = Number(row.total_granted ?? DEFAULT_GRANT);
  return {
    status: remaining > 0 ? "MEMBER_ACTIVE" : "MEMBER_EXHAUSTED",
    registered: true,
    customerId,
    totalGranted,
    remainingCredits: remaining,
    maxPerBundle: 1,
    minPaidCount: 5,
    boostDiscountPct: 10,
    source: "bundle_sandbox_ledger"
  };
}
async function deductCreditOnOrderPaid(env, params) {
  const orderId = String(params.orderId || "").trim();
  const customerId = String(params.customerId || "").trim();
  if (!orderId || !customerId) {
    return { ok: false, deducted: false, alreadyProcessed: false, remainingCredits: 0 };
  }
  if (isPromotionV2Live(env)) {
    return { ok: true, deducted: false, alreadyProcessed: false, remainingCredits: 0, retired: true };
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const existingEvent = await env.DB.prepare(
    "SELECT order_id FROM bundle_privilege_order_events WHERE order_id = ?"
  ).bind(orderId).first();
  if (existingEvent) {
    const cur = await env.DB.prepare(
      "SELECT remaining_credits FROM bundle_privilege_sandbox_ledger WHERE customer_id = ?"
    ).bind(customerId).first();
    return {
      ok: true,
      deducted: false,
      alreadyProcessed: true,
      remainingCredits: cur ? Number(cur.remaining_credits) : 0
    };
  }
  await env.DB.prepare(
    `INSERT OR IGNORE INTO bundle_privilege_sandbox_ledger
     (customer_id, total_granted, remaining_credits, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?)`
  ).bind(customerId, DEFAULT_GRANT, DEFAULT_GRANT, now, now).run();
  const before = await env.DB.prepare(
    "SELECT remaining_credits FROM bundle_privilege_sandbox_ledger WHERE customer_id = ?"
  ).bind(customerId).first();
  const beforeCredits = before ? Number(before.remaining_credits) : 0;
  if (beforeCredits <= 0) {
    return { ok: true, deducted: false, alreadyProcessed: false, remainingCredits: 0 };
  }
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO bundle_privilege_order_events
       (order_id, customer_id, bundle_group_id, deducted_credits, created_at)
       VALUES (?, ?, ?, 1, ?)`
    ).bind(orderId, customerId, params.bundleGroupId || null, now),
    env.DB.prepare(
      `UPDATE bundle_privilege_sandbox_ledger
       SET remaining_credits = MAX(0, remaining_credits - 1), updated_at = ?
       WHERE customer_id = ? AND remaining_credits > 0`
    ).bind(now, customerId)
  ]);
  const after = await env.DB.prepare(
    "SELECT remaining_credits FROM bundle_privilege_sandbox_ledger WHERE customer_id = ?"
  ).bind(customerId).first();
  return {
    ok: true,
    deducted: true,
    alreadyProcessed: false,
    remainingCredits: after ? Number(after.remaining_credits) : 0
  };
}

// workers/bundle/src/engine/discountSync.js
var FALLBACK_TIERS = [
  { tier_code: "T1_5PCT", min_paid_count: 3, max_paid_count: 3, requires_privilege: 0, discount_pct: 5, auto_discount_tag: "SV-ROUTINE-5" },
  { tier_code: "T2_8PCT", min_paid_count: 4, max_paid_count: 5, requires_privilege: 0, discount_pct: 8, auto_discount_tag: "SV-ROUTINE-8" },
  { tier_code: "T3_10PCT", min_paid_count: 6, max_paid_count: 6, requires_privilege: 0, discount_pct: 10, auto_discount_tag: "SV-ROUTINE-10" },
  { tier_code: "T4_PRIV_10PCT", min_paid_count: 5, max_paid_count: 5, requires_privilege: 1, discount_pct: 10, auto_discount_tag: "SV-ROUTINE-10-PRIV" }
];
async function ensureDiscountTables(env) {
  if (!env.DB) return;
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS bundle_shopline_discounts (
       tier_code TEXT PRIMARY KEY,
       discount_code TEXT NOT NULL UNIQUE,
       discount_pct INTEGER NOT NULL,
       min_paid_count INTEGER NOT NULL,
       max_paid_count INTEGER NOT NULL,
       requires_privilege INTEGER NOT NULL DEFAULT 0,
       shopline_price_rule_id TEXT,
       shopline_discount_code_id TEXT,
       value_style TEXT NOT NULL DEFAULT 'positive',
       target_selection TEXT NOT NULL DEFAULT 'entitled',
       entitled_product_ids_json TEXT NOT NULL DEFAULT '[]',
       entitled_hash TEXT NOT NULL DEFAULT '',
       status TEXT NOT NULL DEFAULT 'pending',
       last_error TEXT,
       last_synced_at TEXT,
       updated_at TEXT NOT NULL
     )`
  ).run();
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS bundle_discount_sync_logs (
       log_id INTEGER PRIMARY KEY AUTOINCREMENT,
       trigger_source TEXT NOT NULL,
       dry_run INTEGER NOT NULL DEFAULT 0,
       ok INTEGER NOT NULL DEFAULT 1,
       entitled_count INTEGER NOT NULL DEFAULT 0,
       entitled_hash TEXT NOT NULL DEFAULT '',
       created_count INTEGER NOT NULL DEFAULT 0,
       healed_count INTEGER NOT NULL DEFAULT 0,
       unchanged_count INTEGER NOT NULL DEFAULT 0,
       retired_count INTEGER NOT NULL DEFAULT 0,
       summary_json TEXT,
       created_at TEXT NOT NULL
     )`
  ).run();
}
function getShoplineBundleCreds(env) {
  const token = env.SHOPLINE_ACCESS_TOKEN || env.SHOPLINE_ADMIN_ACCESS_TOKEN || "";
  const domain = env.SHOPLINE_STORE_DOMAIN || (env.SHOPLINE_HANDLE ? `${env.SHOPLINE_HANDLE}.myshopline.com` : "") || (token ? "space-206e.myshopline.com" : "");
  const version = env.SHOPLINE_API_VERSION || "v20260901";
  return { domain, token, version };
}
async function callShoplineSalesApi(env, method, path, bodyObj = null) {
  const { domain, token, version } = getShoplineBundleCreds(env);
  if (!domain || !token) {
    return { ok: false, status: 0, error: "missing_shopline_access_token" };
  }
  const base = /^https?:\/\//i.test(domain) ? domain.replace(/\/+$/, "") : `https://${domain}`;
  const cleanPath = String(path).replace(/^\/+/, "");
  const url = `${base}/admin/openapi/${version}/${cleanPath}`;
  const init = {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json; charset=utf-8",
      Accept: "application/json"
    }
  };
  if (bodyObj !== null && method !== "GET" && method !== "DELETE") {
    init.body = JSON.stringify(bodyObj);
  }
  try {
    const resp = await fetch(url, init);
    const text = await resp.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : {};
    } catch {
      json = null;
    }
    return {
      ok: resp.ok,
      status: resp.status,
      json,
      text: text ? text.slice(0, 240) : ""
    };
  } catch (err) {
    return {
      ok: false,
      status: 599,
      error: String(err?.message || err).slice(0, 200)
    };
  }
}
function buildShoplinePriceRulePayload(tier, shoplineProductIds, startsAtIso) {
  const code = String(tier.auto_discount_tag).trim();
  const pct = Number(tier.discount_pct);
  const minQty = Math.max(1, Number(tier.min_paid_count || 1));
  const hasProducts = Array.isArray(shoplineProductIds) && shoplineProductIds.length > 0;
  const rule = {
    title: code,
    target_type: "line_item",
    target_selection: hasProducts ? "entitled" : "all",
    allocation_method: "each",
    customer_selection: "all",
    value_type: "percentage",
    value: String(pct),
    starts_at: startsAtIso,
    prerequisite_quantity_range: {
      greater_than_or_equal_to: minQty
    }
  };
  if (hasProducts) {
    rule.entitled_product_ids = shoplineProductIds;
  }
  return rule;
}
async function createPriceRuleAndDiscountCode(env, tier, shoplineProductIds) {
  const startsAtIso = new Date(Date.now() - 86400 * 1e3).toISOString();
  const code = String(tier.auto_discount_tag).trim();
  const pct = Number(tier.discount_pct);
  const rule = buildShoplinePriceRulePayload(tier, shoplineProductIds, startsAtIso);
  let made = await callShoplineSalesApi(env, "POST", "sales/price_rules.json", { price_rule: rule });
  let valueStyle = "positive";
  if (!made.ok) {
    const negRule = { ...rule, value: String(-pct) };
    const retry = await callShoplineSalesApi(env, "POST", "sales/price_rules.json", { price_rule: negRule });
    if (retry.ok) {
      made = retry;
      valueStyle = "negative";
    } else {
      return {
        ok: false,
        step: "price_rule",
        error: `price_rule_http_${made.status}_${retry.status}`,
        firstAttempt: { status: made.status, detail: made.text },
        secondAttempt: { status: retry.status, detail: retry.text }
      };
    }
  }
  const ruleObj = made.json?.price_rule || made.json?.data?.price_rule || made.json || {};
  const ruleId = ruleObj.id != null ? String(ruleObj.id) : null;
  if (!ruleId) {
    return {
      ok: false,
      step: "price_rule",
      error: "missing_price_rule_id_in_response"
    };
  }
  const coded = await callShoplineSalesApi(
    env,
    "POST",
    `sales/price_rules/${encodeURIComponent(ruleId)}/discount_codes.json`,
    { discount_code: { code, price_rule_id: ruleId } }
  );
  if (!coded.ok) {
    const del = await callShoplineSalesApi(env, "DELETE", `sales/price_rules/${encodeURIComponent(ruleId)}.json`);
    const repeatConflict = /repeat|exist|taken|duplicate/i.test(coded.text || "");
    return {
      ok: false,
      step: "discount_code",
      error: repeatConflict ? "discount_code_already_exists_in_shopline" : `discount_code_http_${coded.status}`,
      priceRuleId: ruleId,
      rolledBack: Boolean(del.ok),
      detail: coded.text
    };
  }
  const dcObj = coded.json?.discount_code || coded.json?.data?.discount_code || coded.json || {};
  return {
    ok: true,
    priceRuleId: ruleId,
    discountCodeId: dcObj.id != null ? String(dcObj.id) : code,
    valueStyle
  };
}
async function verifyRemotePriceRuleMatches(env, existingRow, tier, shoplineProductIds, expectedHash) {
  if (!existingRow || existingRow.status !== "live" || !existingRow.shopline_price_rule_id) {
    return { matches: false, reason: "not_yet_provisioned" };
  }
  if (existingRow.entitled_hash !== expectedHash) {
    return { matches: false, reason: `entitled_pool_changed (${existingRow.entitled_hash || "empty"} -> ${expectedHash})` };
  }
  if (Number(existingRow.discount_pct) !== Number(tier.discount_pct) || Number(existingRow.min_paid_count) !== Number(tier.min_paid_count)) {
    return { matches: false, reason: "d1_tier_rule_changed" };
  }
  const remote = await callShoplineSalesApi(
    env,
    "GET",
    `sales/price_rules/${encodeURIComponent(existingRow.shopline_price_rule_id)}.json`
  );
  if (remote.status === 404) {
    return { matches: false, reason: "remote_price_rule_deleted_404" };
  }
  if (!remote.ok) {
    return { matches: false, reason: `remote_check_http_${remote.status}` };
  }
  const pr = remote.json?.price_rule || remote.json?.data?.price_rule || remote.json || {};
  if (pr.value != null && Math.abs(Number(pr.value)) !== Number(tier.discount_pct)) {
    return { matches: false, reason: `remote_pct_drift (${pr.value} vs ${tier.discount_pct})` };
  }
  const remoteMin = pr.prerequisite_quantity_range?.greater_than_or_equal_to;
  if (remoteMin != null && Number(remoteMin) !== Number(tier.min_paid_count)) {
    return { matches: false, reason: `remote_min_qty_drift (${remoteMin} vs ${tier.min_paid_count})` };
  }
  if (Array.isArray(pr.entitled_product_ids) && shoplineProductIds.length > 0) {
    const remoteSorted = pr.entitled_product_ids.map(String).sort();
    const wantSorted = shoplineProductIds.map(String).sort();
    if (JSON.stringify(remoteSorted) !== JSON.stringify(wantSorted)) {
      return { matches: false, reason: "remote_entitled_products_drift" };
    }
  }
  return { matches: true, reason: "in_sync" };
}
async function loadShoplineDiscountMap(env) {
  const map = /* @__PURE__ */ new Map();
  if (!env.DB) return map;
  try {
    const rows = (await env.DB.prepare("SELECT * FROM bundle_shopline_discounts").all()).results || [];
    for (const r of rows) {
      map.set(r.tier_code, r);
    }
  } catch {
  }
  return map;
}
function buildDiscountResolution(tier, discountMap, {
  checkoutReady = false,
  paidCount = 0,
  mode = "bundle_standalone",
  sceneDiscountMode = "tier_routine",
  guardrailBlocked = false
} = {}) {
  if (!tier || !tier.autoDiscountTag || tier.discountPct <= 0 || paidCount < 3 || guardrailBlocked || sceneDiscountMode === "none" || mode === "scene_standalone" && sceneDiscountMode === "scene_standalone_only") {
    return {
      matched: false,
      state: "locked",
      tierCode: tier?.currentCode || "T0_NONE",
      discountPct: 0,
      discountCode: null,
      shoplineRuleLive: false,
      shoplinePriceRuleId: null,
      autoApplyReady: false,
      autoApplyDiscountCode: null,
      clearDiscountCode: true,
      checkoutRedirectPath: "/checkout",
      cartApplyPath: "/cart"
    };
  }
  const code = String(tier.autoDiscountTag).trim();
  const ledgerRow = discountMap ? discountMap.get(tier.currentCode) : null;
  const shoplineRuleLive = Boolean(ledgerRow && ledgerRow.status === "live" && ledgerRow.shopline_price_rule_id);
  const autoApplyReady = Boolean(shoplineRuleLive && checkoutReady);
  const encodedCode = encodeURIComponent(code);
  return {
    matched: true,
    state: "unlocked",
    tierCode: tier.currentCode,
    discountPct: Number(tier.discountPct),
    discountCode: code,
    shoplineRuleLive,
    shoplinePriceRuleId: ledgerRow?.shopline_price_rule_id || null,
    entitledHash: ledgerRow?.entitled_hash || null,
    autoApplyReady,
    autoApplyDiscountCode: shoplineRuleLive ? code : null,
    fallbackStaticCode: code,
    clearDiscountCode: false,
    checkoutRedirectPath: shoplineRuleLive ? `/discount/${encodedCode}?redirect=%2Fcheckout` : "/checkout",
    cartApplyPath: shoplineRuleLive ? `/discount/${encodedCode}?redirect=%2Fcart` : "/cart"
  };
}
async function syncBundleDiscountsWithShopline(env, {
  triggerSource = "admin_manual",
  dryRun = null,
  apply = false,
  forceRebuild = false,
  retireAll = false,
  allowStorewideFallback = false
} = {}) {
  await ensureDiscountTables(env);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const autoEnabled = String(env.AUTO_DISCOUNT_SYNC_ENABLED || "false").toLowerCase() === "true";
  const effectiveDryRun = dryRun !== null ? Boolean(dryRun) : !autoEnabled && !apply && !retireAll;
  const tierRows = env.DB ? (await env.DB.prepare("SELECT * FROM bundle_tier_rules WHERE active = 1 ORDER BY min_paid_count ASC, requires_privilege ASC").all()).results || [] : FALLBACK_TIERS;
  const activeTiers = tierRows.length > 0 ? tierRows : FALLBACK_TIERS;
  const activeTierCodes = new Set(activeTiers.map((t) => t.tier_code));
  const entitledPool = await fetchDiscountEntitledPoolFromCatalog(env);
  const shoplineProductIds = Array.isArray(entitledPool.shoplineProductIds) ? entitledPool.shoplineProductIds : [];
  const entitledHash = String(entitledPool.entitledHash || "");
  const existingMap = await loadShoplineDiscountMap(env);
  const actions = [];
  let createdCount = 0;
  let healedCount = 0;
  let unchangedCount = 0;
  let retiredCount = 0;
  let allOk = true;
  if (retireAll) {
    for (const [tierCode, row] of existingMap.entries()) {
      if (effectiveDryRun) {
        actions.push({ tierCode, discountCode: row.discount_code, action: "would_retire", priceRuleId: row.shopline_price_rule_id });
        retiredCount += 1;
        continue;
      }
      if (row.shopline_price_rule_id) {
        await callShoplineSalesApi(env, "DELETE", `sales/price_rules/${encodeURIComponent(row.shopline_price_rule_id)}.json`);
      }
      await env.DB.prepare(
        `UPDATE bundle_shopline_discounts
         SET status = 'retired', shopline_price_rule_id = NULL, shopline_discount_code_id = NULL, updated_at = ?
         WHERE tier_code = ?`
      ).bind(now, tierCode).run();
      retiredCount += 1;
      actions.push({ tierCode, discountCode: row.discount_code, action: "retired" });
    }
    await env.DB.prepare(
      `INSERT INTO bundle_discount_sync_logs
       (trigger_source, dry_run, ok, entitled_count, entitled_hash, created_count, healed_count, unchanged_count, retired_count, summary_json, created_at)
       VALUES (?, ?, 1, ?, ?, 0, 0, 0, ?, ?, ?)`
    ).bind(triggerSource, effectiveDryRun ? 1 : 0, shoplineProductIds.length, entitledHash, retiredCount, JSON.stringify({ actions }), now).run();
    return {
      ok: true,
      dryRun: effectiveDryRun,
      retireAll: true,
      retiredCount,
      actions,
      syncedAt: now
    };
  }
  if (shoplineProductIds.length === 0 && !allowStorewideFallback) {
    for (const tier of activeTiers) {
      const plannedRule = buildShoplinePriceRulePayload(tier, ["<PENDING_REAL_SHOPLINE_PRODUCT_IDS>"], now);
      if (!effectiveDryRun) {
        await env.DB.prepare(
          `INSERT INTO bundle_shopline_discounts
           (tier_code, discount_code, discount_pct, min_paid_count, max_paid_count, requires_privilege,
            target_selection, entitled_product_ids_json, entitled_hash, status, last_error, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, 'entitled', '[]', ?, 'awaiting_entitled_products', ?, ?)
           ON CONFLICT(tier_code) DO UPDATE SET
             status = CASE WHEN bundle_shopline_discounts.status = 'live' THEN 'live' ELSE 'awaiting_entitled_products' END,
             last_error = excluded.last_error,
             updated_at = excluded.updated_at`
        ).bind(
          tier.tier_code,
          tier.auto_discount_tag,
          tier.discount_pct,
          tier.min_paid_count,
          tier.max_paid_count,
          tier.requires_privilege || 0,
          entitledHash,
          "No active checkoutReady Shopline products in pool_1..5 yet; skipped storewide creation to protect MTO items.",
          now
        ).run();
      }
      actions.push({
        tierCode: tier.tier_code,
        discountCode: tier.auto_discount_tag,
        discountPct: Number(tier.discount_pct),
        minPaidCount: Number(tier.min_paid_count),
        action: effectiveDryRun ? "dry_run_awaiting_entitled_products" : "skipped_awaiting_entitled_products",
        plannedPriceRule: plannedRule
      });
    }
    await env.DB.prepare(
      `INSERT INTO bundle_discount_sync_logs
       (trigger_source, dry_run, ok, entitled_count, entitled_hash, created_count, healed_count, unchanged_count, retired_count, summary_json, created_at)
       VALUES (?, ?, 1, 0, ?, 0, 0, 0, 0, ?, ?)`
    ).bind(triggerSource, effectiveDryRun ? 1 : 0, entitledHash, JSON.stringify({ actions }), now).run();
    return {
      ok: true,
      dryRun: effectiveDryRun,
      status: "awaiting_entitled_products",
      entitledProductCount: 0,
      entitledHash,
      note: "Zero checkoutReady Shopline products synced into pool_1..5 yet; skipped storewide rule creation to protect non-bundle MTO items.",
      actions,
      syncedAt: now
    };
  }
  for (const tier of activeTiers) {
    const existing = existingMap.get(tier.tier_code) || null;
    const plannedRule = buildShoplinePriceRulePayload(tier, shoplineProductIds, now);
    if (effectiveDryRun) {
      const needsSync = !existing || existing.status !== "live" || existing.entitled_hash !== entitledHash || forceRebuild;
      actions.push({
        tierCode: tier.tier_code,
        discountCode: tier.auto_discount_tag,
        discountPct: Number(tier.discount_pct),
        minPaidCount: Number(tier.min_paid_count),
        action: !existing || existing.status !== "live" ? "would_create" : needsSync ? "would_heal_rebuild" : "unchanged",
        entitledProductCount: shoplineProductIds.length,
        plannedPriceRule: plannedRule
      });
      if (!existing || existing.status !== "live") createdCount += 1;
      else if (needsSync) healedCount += 1;
      else unchangedCount += 1;
      continue;
    }
    let check = { matches: false, reason: "force_rebuild" };
    if (!forceRebuild) {
      check = await verifyRemotePriceRuleMatches(env, existing, tier, shoplineProductIds, entitledHash);
    }
    if (check.matches) {
      unchangedCount += 1;
      await env.DB.prepare(
        "UPDATE bundle_shopline_discounts SET last_synced_at = ?, updated_at = ?, last_error = NULL WHERE tier_code = ?"
      ).bind(now, now, tier.tier_code).run();
      actions.push({
        tierCode: tier.tier_code,
        discountCode: tier.auto_discount_tag,
        action: "unchanged",
        priceRuleId: existing.shopline_price_rule_id
      });
      continue;
    }
    const wasExistingLive = Boolean(existing && existing.shopline_price_rule_id);
    if (wasExistingLive) {
      await callShoplineSalesApi(env, "DELETE", `sales/price_rules/${encodeURIComponent(existing.shopline_price_rule_id)}.json`);
    }
    const created = await createPriceRuleAndDiscountCode(env, tier, shoplineProductIds);
    if (!created.ok) {
      allOk = false;
      await env.DB.prepare(
        `INSERT INTO bundle_shopline_discounts
         (tier_code, discount_code, discount_pct, min_paid_count, max_paid_count, requires_privilege,
          shopline_price_rule_id, shopline_discount_code_id, target_selection, entitled_product_ids_json,
          entitled_hash, status, last_error, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, 'entitled', ?, ?, 'failed', ?, ?)
         ON CONFLICT(tier_code) DO UPDATE SET
           status = 'failed',
           shopline_price_rule_id = NULL,
           shopline_discount_code_id = NULL,
           last_error = excluded.last_error,
           updated_at = excluded.updated_at`
      ).bind(
        tier.tier_code,
        tier.auto_discount_tag,
        tier.discount_pct,
        tier.min_paid_count,
        tier.max_paid_count,
        tier.requires_privilege || 0,
        JSON.stringify(shoplineProductIds),
        entitledHash,
        created.error || "provision_failed",
        now
      ).run();
      actions.push({
        tierCode: tier.tier_code,
        discountCode: tier.auto_discount_tag,
        action: "failed",
        reason: check.reason,
        error: created.error,
        rolledBack: created.rolledBack ?? null
      });
      continue;
    }
    if (wasExistingLive) healedCount += 1;
    else createdCount += 1;
    await env.DB.prepare(
      `INSERT INTO bundle_shopline_discounts
       (tier_code, discount_code, discount_pct, min_paid_count, max_paid_count, requires_privilege,
        shopline_price_rule_id, shopline_discount_code_id, value_style, target_selection,
        entitled_product_ids_json, entitled_hash, status, last_error, last_synced_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'live', NULL, ?, ?)
       ON CONFLICT(tier_code) DO UPDATE SET
         discount_code = excluded.discount_code,
         discount_pct = excluded.discount_pct,
         min_paid_count = excluded.min_paid_count,
         max_paid_count = excluded.max_paid_count,
         requires_privilege = excluded.requires_privilege,
         shopline_price_rule_id = excluded.shopline_price_rule_id,
         shopline_discount_code_id = excluded.shopline_discount_code_id,
         value_style = excluded.value_style,
         target_selection = excluded.target_selection,
         entitled_product_ids_json = excluded.entitled_product_ids_json,
         entitled_hash = excluded.entitled_hash,
         status = 'live',
         last_error = NULL,
         last_synced_at = excluded.last_synced_at,
         updated_at = excluded.updated_at`
    ).bind(
      tier.tier_code,
      tier.auto_discount_tag,
      tier.discount_pct,
      tier.min_paid_count,
      tier.max_paid_count,
      tier.requires_privilege || 0,
      created.priceRuleId,
      created.discountCodeId,
      created.valueStyle,
      shoplineProductIds.length > 0 ? "entitled" : "all",
      JSON.stringify(shoplineProductIds),
      entitledHash,
      now,
      now
    ).run();
    actions.push({
      tierCode: tier.tier_code,
      discountCode: tier.auto_discount_tag,
      action: wasExistingLive ? "healed" : "created",
      reason: check.reason,
      priceRuleId: created.priceRuleId,
      discountCodeId: created.discountCodeId,
      valueStyle: created.valueStyle,
      entitledProductCount: shoplineProductIds.length
    });
  }
  for (const [tierCode, row] of existingMap.entries()) {
    if (!activeTierCodes.has(tierCode) && row.status === "live") {
      if (effectiveDryRun) {
        retiredCount += 1;
        actions.push({ tierCode, discountCode: row.discount_code, action: "would_retire_deactivated_tier" });
      } else {
        if (row.shopline_price_rule_id) {
          await callShoplineSalesApi(env, "DELETE", `sales/price_rules/${encodeURIComponent(row.shopline_price_rule_id)}.json`);
        }
        await env.DB.prepare(
          "UPDATE bundle_shopline_discounts SET status = 'retired', shopline_price_rule_id = NULL, updated_at = ? WHERE tier_code = ?"
        ).bind(now, tierCode).run();
        retiredCount += 1;
        actions.push({ tierCode, discountCode: row.discount_code, action: "retired_deactivated_tier" });
      }
    }
  }
  await env.DB.prepare(
    `INSERT INTO bundle_discount_sync_logs
     (trigger_source, dry_run, ok, entitled_count, entitled_hash, created_count, healed_count, unchanged_count, retired_count, summary_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    triggerSource,
    effectiveDryRun ? 1 : 0,
    allOk ? 1 : 0,
    shoplineProductIds.length,
    entitledHash,
    createdCount,
    healedCount,
    unchangedCount,
    retiredCount,
    JSON.stringify({ actions }),
    now
  ).run();
  return {
    ok: allOk,
    dryRun: effectiveDryRun,
    autoSyncEnabled: autoEnabled,
    entitledProductCount: shoplineProductIds.length,
    entitledHash,
    summary: {
      created: createdCount,
      healed: healedCount,
      unchanged: unchangedCount,
      retired: retiredCount
    },
    actions,
    syncedAt: now
  };
}
async function getDiscountsAdminStatus(env) {
  await ensureDiscountTables(env);
  const autoSyncEnabled = String(env.AUTO_DISCOUNT_SYNC_ENABLED || "false").toLowerCase() === "true";
  const { domain, token, version } = getShoplineBundleCreds(env);
  const tierRules = env.DB ? (await env.DB.prepare("SELECT * FROM bundle_tier_rules ORDER BY min_paid_count ASC, requires_privilege ASC").all()).results || [] : [];
  const discounts = env.DB ? (await env.DB.prepare("SELECT * FROM bundle_shopline_discounts ORDER BY min_paid_count ASC, requires_privilege ASC").all()).results || [] : [];
  const latestLog = env.DB ? await env.DB.prepare("SELECT * FROM bundle_discount_sync_logs ORDER BY log_id DESC LIMIT 1").first() : null;
  let entitledPool = null;
  try {
    entitledPool = await fetchDiscountEntitledPoolFromCatalog(env);
  } catch (err) {
    entitledPool = { ok: false, error: String(err?.message || err).slice(0, 120) };
  }
  return {
    ok: true,
    version: env.WORKER_VERSION || "bundle-r003",
    autoSyncEnabled,
    shoplineConfig: {
      storeDomain: domain || null,
      apiVersion: version,
      tokenBound: Boolean(token)
    },
    entitledPool: entitledPool ? {
      ok: entitledPool.ok,
      totalEntitledProducts: entitledPool.totalEntitledProducts || 0,
      entitledHash: entitledPool.entitledHash || ""
    } : null,
    tierRules,
    discounts: discounts.map((d) => ({
      tierCode: d.tier_code,
      discountCode: d.discount_code,
      discountPct: d.discount_pct,
      minPaidCount: d.min_paid_count,
      maxPaidCount: d.max_paid_count,
      requiresPrivilege: Boolean(d.requires_privilege),
      status: d.status,
      shoplinePriceRuleId: d.shopline_price_rule_id,
      shoplineDiscountCodeId: d.shopline_discount_code_id,
      valueStyle: d.value_style,
      entitledHash: d.entitled_hash,
      inSyncWithCatalog: Boolean(entitledPool?.entitledHash && d.entitled_hash === entitledPool.entitledHash && d.status === "live"),
      lastError: d.last_error,
      lastSyncedAt: d.last_synced_at
    })),
    latestSyncLog: latestLog ? {
      logId: latestLog.log_id,
      triggerSource: latestLog.trigger_source,
      dryRun: Boolean(latestLog.dry_run),
      ok: Boolean(latestLog.ok),
      entitledCount: latestLog.entitled_count,
      entitledHash: latestLog.entitled_hash,
      createdCount: latestLog.created_count,
      healedCount: latestLog.healed_count,
      unchangedCount: latestLog.unchanged_count,
      retiredCount: latestLog.retired_count,
      createdAt: latestLog.created_at
    } : null
  };
}

// workers/bundle/src/engine/evaluator.js
var VALID_MODES = /* @__PURE__ */ new Set(["scene_standalone", "scene_hybrid", "bundle_standalone"]);
var VALID_MARKETS = /* @__PURE__ */ new Set(["hk", "us", "gb", "ca", "au", "sg"]);
var FALLBACK_TIERS2 = [
  { tier_code: "T1_5PCT", min_paid_count: 3, max_paid_count: 3, requires_privilege: 0, discount_pct: 5, auto_discount_tag: "SV-ROUTINE-5" },
  { tier_code: "T2_8PCT", min_paid_count: 4, max_paid_count: 5, requires_privilege: 0, discount_pct: 8, auto_discount_tag: "SV-ROUTINE-8" },
  { tier_code: "T3_10PCT", min_paid_count: 6, max_paid_count: 6, requires_privilege: 0, discount_pct: 10, auto_discount_tag: "SV-ROUTINE-10" },
  { tier_code: "T4_PRIV_10PCT", min_paid_count: 5, max_paid_count: 5, requires_privilege: 1, discount_pct: 10, auto_discount_tag: "SV-ROUTINE-10-PRIV" }
];
function normalizeMarket(raw, defaultMarket = "hk") {
  const s = String(raw || "").trim().toLowerCase();
  const code = s.includes("-") ? s.split("-").pop() : s;
  if (code === "uk") return "gb";
  return VALID_MARKETS.has(code) ? code : VALID_MARKETS.has(defaultMarket) ? defaultMarket : "hk";
}
async function loadTierRules(env) {
  try {
    const rows = (await env.DB.prepare("SELECT * FROM bundle_tier_rules WHERE active = 1").all()).results || [];
    return rows.length > 0 ? rows : FALLBACK_TIERS2;
  } catch {
    return FALLBACK_TIERS2;
  }
}
function selectTier(rules, paidCount, privilegeClaimedActive) {
  if (privilegeClaimedActive && paidCount === 5) {
    const priv = rules.find((r) => Number(r.requires_privilege) === 1 && paidCount >= r.min_paid_count && paidCount <= r.max_paid_count);
    if (priv) {
      return {
        currentCode: priv.tier_code,
        discountPct: Number(priv.discount_pct),
        autoDiscountTag: priv.auto_discount_tag,
        progressHint: "Full-box 10% Routine Saving unlocked with your $0 Member Tasting Seat."
      };
    }
  }
  const regular = rules.find((r) => Number(r.requires_privilege) === 0 && paidCount >= r.min_paid_count && paidCount <= r.max_paid_count);
  if (regular) {
    let progressHint = "Maximum 10% Routine Saving active.";
    if (paidCount === 3) progressHint = "Add 1 more item to unlock 8% Routine Saving.";
    else if (paidCount === 4) progressHint = "Add 1 more item to reach 5 items (unlocks Bay 6 Member Tasting Seat + 10%) or 2 items for regular 10%.";
    else if (paidCount === 5) progressHint = "Add a 6th full-size item \u2014 or claim a free Member Tasting Seat \u2014 for 10% Routine Saving.";
    return {
      currentCode: regular.tier_code,
      discountPct: Number(regular.discount_pct),
      autoDiscountTag: regular.auto_discount_tag,
      progressHint
    };
  }
  return {
    currentCode: "T0_NONE",
    discountPct: 0,
    autoDiscountTag: null,
    progressHint: paidCount < 3 ? `Add ${3 - paidCount} more item(s) to unlock 5% Routine Saving.` : "Routine Box max 6 full-size items."
  };
}
async function sha256Short(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("").slice(0, 20);
}
function buildPricing(preDiscountSubtotalCents, discountPct, market) {
  const pre = Math.max(0, Math.round(Number(preDiscountSubtotalCents || 0)));
  const finalTotal = Math.round(pre * (100 - discountPct) / 100);
  const discountAmount = Math.max(0, pre - finalTotal);
  return {
    preDiscountSubtotalCents: pre,
    discountAmountCents: discountAmount,
    finalBundleTotalCents: finalTotal,
    formattedPreDiscount: formatMoney(pre, market),
    formattedFinalTotal: formatMoney(finalTotal, market),
    formattedSaving: formatMoney(discountAmount, market)
  };
}
function buildIndividualPieces(resolvedItems, market) {
  return resolvedItems.map((it) => ({
    skuId: it.skuId,
    title: it.title,
    pool: it.pool,
    currency: it.currency,
    unitPriceCents: it.unitPriceCents,
    formattedUnitPrice: formatMoney(it.unitPriceCents, market),
    discountPct: 0,
    tierCode: "T0_SINGLE",
    inStock: it.inStock,
    shoplineHandle: it.shoplineHandle,
    variantId: it.variantId,
    checkoutReady: it.checkoutReady,
    swappedFromSku: it.swappedFromSku || null
  }));
}
function selfHealSceneItems(sceneItems, poolCatalog) {
  const used = new Set(sceneItems.map((i) => i.skuId));
  const healed = [];
  const oosSwaps = [];
  for (const item of sceneItems) {
    if (item.inStock) {
      healed.push(item);
      continue;
    }
    const replacement = poolCatalog.find((c) => c.pool === item.pool && c.inStock && !used.has(c.skuId));
    if (replacement) {
      used.add(replacement.skuId);
      oosSwaps.push({ fromSku: item.skuId, toSku: replacement.skuId, reason: "out_of_stock_same_pool_heal" });
      healed.push({ ...replacement, swappedFromSku: item.skuId });
    } else {
      healed.push(item);
    }
  }
  return { items: healed, oosSwaps };
}
async function evaluateScenesList(env, urlParams, singleSlug = null, assertionHeaders = null) {
  const market = normalizeMarket(urlParams.get("market"), env.DEFAULT_MARKET || "hk");
  const customerToken = urlParams.get("customerToken") || null;
  const catalogRes = await fetchScenesFromCatalog(env, urlParams, singleSlug);
  if (singleSlug && (!catalogRes || !catalogRes.ok || !catalogRes.scene)) {
    return { ok: false, error: "scene_not_found", market };
  }
  const tierRules = await loadTierRules(env);
  const rawScenes = singleSlug ? [catalogRes.scene] : catalogRes.scenes || [];
  const aux = await resolveSkusFromCatalog(env, {
    market,
    skus: [],
    season: urlParams.get("season"),
    sv_season: urlParams.get("sv_season"),
    testMonth: urlParams.get("testMonth")
  });
  const entitlement = singleSlug ? await getPrivilegeSeatStatus(env, customerToken, market, assertionHeaders) : null;
  const evaluatedScenes = [];
  for (const sc of rawScenes) {
    const { items, oosSwaps } = selfHealSceneItems(sc.items || [], aux.poolCatalog || []);
    const paidCount = items.length;
    const preSubtotal = items.reduce((acc, it) => acc + Number(it.unitPriceCents || 0), 0);
    const tier = selectTier(tierRules, paidCount, false);
    const pricing = buildPricing(preSubtotal, tier.discountPct, market);
    const individualPieces = buildIndividualPieces(items, market);
    const ukZeroCount = items.filter((i) => i.ukZeroVat).length;
    const shippingContext = await evaluateShippingContext(env, {
      market,
      preDiscountSubtotalCents: preSubtotal,
      finalBundleTotalCents: pricing.finalBundleTotalCents,
      paidCount,
      ukZeroVatRatio: paidCount > 0 ? Number((ukZeroCount / paidCount).toFixed(2)) : 0
    });
    const entry = {
      mode: "scene_standalone",
      sceneSlug: sc.sceneSlug,
      title: sc.title,
      subtitle: sc.subtitle,
      painPointTag: sc.painPointTag,
      anchorPool: sc.anchorPool,
      market,
      currency: sc.currency,
      heroPosterKey: sc.heroPosterKey,
      warmPosterKey: sc.warmPosterKey,
      cornerMtoMount: sc.cornerMto || null,
      swapsApplied: [...sc.swapsApplied || [], ...oosSwaps],
      baySkus: items.map((i) => i.skuId),
      items,
      tier,
      pricing,
      individualPieces,
      privilegeBadge: paidCount === 5 ? "+ Free Tasting Seat on Registration" : null,
      shippingContext
    };
    if (singleSlug && entitlement) {
      const privCandidate = (aux.privilegeCandidates || [])[0] || null;
      entry.hybridBootstrap = {
        mode: "scene_hybrid",
        anchorPool: sc.anchorPool,
        lockedSlotCount: paidCount,
        samePoolSwapCandidates: (aux.poolCatalog || []).filter((p) => p.pool === sc.anchorPool).map((p) => ({ skuId: p.skuId, title: p.title, unitPriceCents: p.unitPriceCents, inStock: p.inStock })),
        bay6Privilege: {
          status: entitlement.registered ? entitlement.remainingCredits > 0 ? "CLAIMABLE_MEMBER" : "EXHAUSTED_OR_PAID_6TH" : "PREVIEW_GUEST",
          onlyPreview: !entitlement.registered,
          claimable: entitlement.registered && entitlement.remainingCredits > 0 && paidCount === 5 && Boolean(privCandidate),
          remainingCredits: entitlement.remainingCredits,
          totalGranted: entitlement.totalGranted,
          maxPerBundle: 1,
          tastingItem: privCandidate ? { skuId: privCandidate.skuId, title: privCandidate.title, formFactor: privCandidate.formFactor || "tasting_sachet", unitPriceCents: 0, addedShippingCents: 0, currency: privCandidate.currency } : null,
          registerAction: !entitlement.registered ? { label: "Register for 3 Free Tasting Seats", totalGrant: 3, preserveDraftKey: "sv_routine_draft_v1", returnParam: "claim_tasting=1" } : null
        }
      };
    }
    evaluatedScenes.push(entry);
  }
  if (singleSlug) {
    return {
      ok: true,
      market,
      currency: catalogRes.currency,
      seasonActive: catalogRes.seasonActive,
      caNonFoodOnly: catalogRes.caNonFoodOnly,
      scene: evaluatedScenes[0]
    };
  }
  return {
    ok: true,
    market,
    currency: catalogRes.currency,
    seasonActive: catalogRes.seasonActive,
    caNonFoodOnly: catalogRes.caNonFoodOnly,
    scenes: evaluatedScenes
  };
}
async function evaluateBundleRequest(env, rawBody, assertionHeaders = null) {
  const body = rawBody && typeof rawBody === "object" ? rawBody : {};
  const market = normalizeMarket(body.market, env.DEFAULT_MARKET || "hk");
  const mode = VALID_MODES.has(body.mode) ? body.mode : "bundle_standalone";
  const sceneSlug = body.sceneSlug ? String(body.sceneSlug).trim() : null;
  const dietFilters = Array.isArray(body.dietFilters) ? body.dietFilters.map((d) => String(d).trim().toLowerCase()).filter(Boolean) : [];
  const companionRequested = body.selection_token != null || body.sample_id != null;
  const wantPrivilegeTasting = !companionRequested && body.claimPrivilegeTasting === true;
  let inputBays = [];
  if (Array.isArray(body.bays)) {
    inputBays = body.bays.filter((b) => b && (b.skuId || b.sku || b.id)).map((b, idx) => ({
      bayIndex: Number(b.bayIndex || idx + 1),
      skuId: String(b.skuId || b.sku || b.id).trim().toUpperCase(),
      engravingText: b.engravingText ? String(b.engravingText).trim().slice(0, 24) : null
    }));
  } else if (Array.isArray(body.items)) {
    let idx = 1;
    for (const it of body.items) {
      const qty = Math.max(1, Math.min(6, Number(it.qty || 1)));
      const sku = String(it.skuId || it.variantId || it.id || "").trim().toUpperCase();
      for (let q = 0; q < qty && idx <= 6; q++) {
        inputBays.push({ bayIndex: idx++, skuId: sku, engravingText: null });
      }
    }
  }
  let sceneSpec = null;
  if (sceneSlug && (mode === "scene_standalone" || mode === "scene_hybrid")) {
    const sp = new URLSearchParams({ market });
    if (body.season) sp.set("season", String(body.season));
    if (body.sv_season) sp.set("sv_season", String(body.sv_season));
    if (body.testMonth != null) sp.set("testMonth", String(body.testMonth));
    const scRes = await fetchScenesFromCatalog(env, sp, sceneSlug);
    if (scRes && scRes.ok && scRes.scene) {
      sceneSpec = scRes.scene;
      if (inputBays.length === 0) {
        inputBays = (sceneSpec.baySkus || []).map((sku, idx) => ({
          bayIndex: idx + 1,
          skuId: sku,
          engravingText: null
        }));
      }
    }
  }
  const catalogData = await resolveSkusFromCatalog(env, {
    market,
    skus: inputBays.map((b) => b.skuId),
    season: body.season,
    sv_season: body.sv_season,
    testMonth: body.testMonth
  });
  const resolvedMap = catalogData.resolved || {};
  const poolCatalog = catalogData.poolCatalog || [];
  const privilegeCandidates = catalogData.privilegeCandidates || [];
  let paidBays = [];
  let hadAttachedTastingLine = false;
  const unresolvedSkus = [];
  for (const bay of inputBays) {
    const item = resolvedMap[bay.skuId];
    if (!item) {
      unresolvedSkus.push(bay.skuId);
      continue;
    }
    if (item.pool === "privilege_tasting") {
      hadAttachedTastingLine = true;
      continue;
    }
    if (companionRequested && !(Number(item.unitPriceCents) > 0)) continue;
    paidBays.push({
      bayIndex: bay.bayIndex,
      requestedSku: bay.skuId,
      engravingText: item.engraveEligible ? bay.engravingText : null,
      item
    });
  }
  // Resolve the selected product before deriving paid quantities and subtotal.
  let companion = companionRequested ? await checkCompanionClaim(env, {
    ...body, market,
    box_items: paidBays.map(({ item }) => ({
      product_id: item.shoplineProductId, variant_id: item.variantId, quantity: 1,
      price: item.unitPriceCents, bundle_eligible: item.discountEligible !== false
    }))
  }) : null;
  if (companion?.companion_item) {
    paidBays = paidBays.filter(({ item }) => item.shoplineProductId !== companion.companion_item.product_id);
  }
  const paidCount = paidBays.length;
  const skuCounts = /* @__PURE__ */ new Map();
  for (const b of paidBays) {
    skuCounts.set(b.item.skuId, (skuCounts.get(b.item.skuId) || 0) + 1);
  }
  const maxPerSkuViolations = [...skuCounts.entries()].filter(([, cnt]) => cnt > 2).map(([skuId, count]) => ({ skuId, count, maxAllowed: 2 }));
  const anchorPool = String(
    body.anchorPool || sceneSpec && sceneSpec.anchorPool || paidBays[0] && paidBays[0].item.pool || "pool_4"
  ).toLowerCase();
  let crossPoolUsed = 0;
  for (const b of paidBays) {
    if (b.item.pool !== anchorPool) crossPoolUsed += 1;
  }
  const crossPoolLimit = 2;
  const crossPoolRemaining = Math.max(0, crossPoolLimit - crossPoolUsed);
  const crossPoolExceeded = mode === "bundle_standalone" && crossPoolUsed > crossPoolLimit;
  let handoffRequired = false;
  let handoffReason = null;
  let handoffDraft = null;
  if (mode === "scene_hybrid" && sceneSpec) {
    const lockedCount = (sceneSpec.baySkus || []).length;
    const origSkus = new Set(sceneSpec.baySkus || []);
    const foreignSwap = paidBays.find((b) => !origSkus.has(b.item.skuId) && b.item.pool !== sceneSpec.anchorPool);
    if (paidCount !== lockedCount) {
      handoffRequired = true;
      handoffReason = `slot_count_changed (${lockedCount} -> ${paidCount})`;
    } else if (foreignSwap) {
      handoffRequired = true;
      handoffReason = `cross_pool_swap_outside_anchor (${foreignSwap.item.skuId} in ${foreignSwap.item.pool}, anchor=${sceneSpec.anchorPool})`;
    }
    if (handoffRequired) {
      handoffDraft = {
        targetPath: "/pages/bundles",
        mode: "bundle_standalone",
        preserveDraftKey: "sv_routine_draft_v1",
        sourceScene: sceneSpec.sceneSlug,
        anchorPool: sceneSpec.anchorPool,
        bays: paidBays.map((b) => ({ bayIndex: b.bayIndex, skuId: b.item.skuId, engravingText: b.engravingText }))
      };
    }
  }
  const dietConflicts = [];
  if (dietFilters.length > 0) {
    const usedSkus = new Set(paidBays.map((b) => b.item.skuId));
    for (const b of paidBays) {
      const itemTags = Array.isArray(b.item.dietTags) ? b.item.dietTags : [];
      const missingTags = dietFilters.filter((t) => !itemTags.includes(t));
      if (missingTags.length > 0) {
        const swap = poolCatalog.find(
          (cand) => cand.pool === b.item.pool && cand.skuId !== b.item.skuId && !usedSkus.has(cand.skuId) && dietFilters.every((t) => (cand.dietTags || []).includes(t))
        ) || poolCatalog.find(
          (cand) => cand.pool === b.item.pool && cand.skuId !== b.item.skuId && dietFilters.every((t) => (cand.dietTags || []).includes(t))
        );
        dietConflicts.push({
          bayIndex: b.bayIndex,
          skuId: b.item.skuId,
          pool: b.item.pool,
          reason: `Does not match dietary filter(s): ${missingTags.join(", ")}`,
          missingTags,
          suggestedSwapSku: swap ? swap.skuId : null,
          suggestedSwapTitle: swap ? swap.title : null
        });
      }
    }
  }
  const entitlement = await getPrivilegeSeatStatus(env, body.customerToken || null, market, assertionHeaders);
  const minPaidRequired = Number(entitlement.minPaidCount || 5);
  const preferredTastingSku = (body.tastingSku || entitlement.preselectedSku || "").toString().trim().toUpperCase();
  const compliantTasting = (preferredTastingSku ? privilegeCandidates.find((c) => c.skuId === preferredTastingSku) : null) || privilegeCandidates[0] || null;
  let privilegeClaimedActive = false;
  let tastingStripped = false;
  let bay6Privilege;
  if (mode === "scene_standalone") {
    bay6Privilege = {
      status: entitlement.registered ? "CLAIMABLE_MEMBER" : "PREVIEW_GUEST",
      onlyPreview: true,
      claimable: false,
      remainingCredits: entitlement.remainingCredits,
      totalGranted: entitlement.totalGranted,
      maxPerBundle: 1,
      staticBadge: paidCount === 5 ? "+ Free Tasting Seat on Registration" : null,
      tastingItem: null,
      registerAction: !entitlement.registered ? { label: "Register for 3 Free Tasting Seats", totalGrant: 3, preserveDraftKey: "sv_routine_draft_v1", returnParam: "claim_tasting=1" } : null,
      upgradePreviewT3B: null
    };
  } else if (!entitlement.registered) {
    tastingStripped = hadAttachedTastingLine;
    bay6Privilege = {
      status: "PREVIEW_GUEST",
      onlyPreview: true,
      claimable: false,
      remainingCredits: 0,
      totalGranted: entitlement.totalGranted,
      maxPerBundle: 1,
      unlockGap: Math.max(0, 5 - paidCount),
      tastingStripped,
      tastingItem: null,
      registerAction: {
        label: "Register for 3 Free Tasting Seats",
        totalGrant: 3,
        preserveDraftKey: "sv_routine_draft_v1",
        returnParam: "claim_tasting=1"
      },
      upgradePreviewT3B: null
    };
  } else if (paidCount >= 6 || entitlement.remainingCredits <= 0) {
    tastingStripped = hadAttachedTastingLine;
    bay6Privilege = {
      status: "EXHAUSTED_OR_PAID_6TH",
      onlyPreview: false,
      claimable: false,
      remainingCredits: entitlement.remainingCredits,
      totalGranted: entitlement.totalGranted,
      maxPerBundle: 1,
      tastingStripped,
      tastingItem: null,
      registerAction: null,
      upgradePreviewT3B: paidCount === 5 && entitlement.remainingCredits <= 0 ? {
        label: "0/3 Tasting Seats Remaining \u2014 Add a 6th full-size item for 10% Routine Saving",
        targetDiscountPct: 10,
        targetTag: "SV-ROUTINE-10"
      } : null
    };
  } else if (paidCount < minPaidRequired) {
    tastingStripped = hadAttachedTastingLine || wantPrivilegeTasting;
    bay6Privilege = {
      status: "CLAIMABLE_MEMBER",
      onlyPreview: false,
      claimable: false,
      remainingCredits: entitlement.remainingCredits,
      totalGranted: entitlement.totalGranted,
      maxPerBundle: 1,
      unlockGap: minPaidRequired - paidCount,
      tastingStripped,
      tastingItem: null,
      registerAction: null,
      upgradePreviewT3B: null
    };
  } else {
    if (!compliantTasting) {
      bay6Privilege = {
        status: "EXHAUSTED_OR_PAID_6TH",
        onlyPreview: false,
        claimable: false,
        remainingCredits: entitlement.remainingCredits,
        totalGranted: entitlement.totalGranted,
        maxPerBundle: 1,
        tastingItem: null,
        registerAction: null,
        upgradePreviewT3B: {
          label: "No market-compliant tasting sample available \u2014 Add a 6th full-size item for 10% Routine Saving",
          targetDiscountPct: 10,
          targetTag: "SV-ROUTINE-10"
        }
      };
    } else if (wantPrivilegeTasting) {
      privilegeClaimedActive = true;
      bay6Privilege = {
        status: "CLAIMED_ACTIVE",
        onlyPreview: false,
        claimable: true,
        remainingCredits: entitlement.remainingCredits,
        // Add-to-cart NEVER deducts!
        totalGranted: entitlement.totalGranted,
        maxPerBundle: 1,
        unlockGap: 0,
        tastingItem: {
          skuId: compliantTasting.skuId,
          title: compliantTasting.title,
          formFactor: compliantTasting.formFactor || "tasting_sachet",
          unitPriceCents: 0,
          addedShippingCents: 0,
          currency: compliantTasting.currency,
          shoplineHandle: compliantTasting.shoplineHandle,
          variantId: compliantTasting.variantId
        },
        registerAction: null,
        upgradePreviewT3B: null
      };
    } else {
      bay6Privilege = {
        status: "CLAIMABLE_MEMBER",
        onlyPreview: false,
        claimable: true,
        remainingCredits: entitlement.remainingCredits,
        totalGranted: entitlement.totalGranted,
        maxPerBundle: 1,
        unlockGap: 0,
        tastingItem: {
          skuId: compliantTasting.skuId,
          title: compliantTasting.title,
          formFactor: compliantTasting.formFactor || "tasting_sachet",
          unitPriceCents: 0,
          addedShippingCents: 0,
          currency: compliantTasting.currency,
          shoplineHandle: compliantTasting.shoplineHandle,
          variantId: compliantTasting.variantId
        },
        registerAction: null,
        upgradePreviewT3B: null
      };
    }
  }
  if (companion?.permitted &&
      (handoffRequired || crossPoolExceeded || maxPerSkuViolations.length || unresolvedSkus.length ||
       paidBays.length > 6 || paidBays.some(({ item }) => !item.checkoutReady))) {
    companion = { ok: false, permitted: false, code: "BUNDLE_GUARDRAIL" };
  }
  const tierRules = await loadTierRules(env);
  const eligiblePaidBays = paidBays.filter((b) => b.item.discountEligible !== false);
  const eligiblePaidCount = eligiblePaidBays.length;
  const sceneDiscountMode = sceneSpec?.discountMode || "tier_routine";
  const rawTier = selectTier(tierRules, eligiblePaidCount, privilegeClaimedActive && eligiblePaidCount === 5);
  const tier = sceneDiscountMode === "none" || mode === "scene_standalone" && sceneDiscountMode === "scene_standalone_only" ? {
    currentCode: "T0_NONE",
    discountPct: 0,
    autoDiscountTag: null,
    progressHint: "Standalone scene pricing active (no routine tier coupon stacked)."
  } : rawTier;
  const eligiblePreSubtotalCents = eligiblePaidBays.reduce((sum, b) => sum + Number(b.item.unitPriceCents || 0), 0);
  const nonEligibleSubtotalCents = paidBays.filter((b) => b.item.discountEligible === false).reduce((sum, b) => sum + Number(b.item.unitPriceCents || 0), 0);
  const preDiscountSubtotalCents = eligiblePreSubtotalCents + nonEligibleSubtotalCents;
  const eligiblePricing = buildPricing(eligiblePreSubtotalCents, tier.discountPct, market);
  const finalTotalCents = eligiblePricing.finalBundleTotalCents + nonEligibleSubtotalCents;
  const pricing = {
    preDiscountSubtotalCents,
    discountAmountCents: eligiblePricing.discountAmountCents,
    finalBundleTotalCents: finalTotalCents,
    formattedPreDiscount: formatMoney(preDiscountSubtotalCents, market),
    formattedFinalTotal: formatMoney(finalTotalCents, market),
    formattedSaving: formatMoney(eligiblePricing.discountAmountCents, market)
  };
  const ukZeroCount = paidBays.filter((b) => b.item.ukZeroVat).length;
  const ukZeroVatRatio = paidCount > 0 ? Number((ukZeroCount / paidCount).toFixed(2)) : 0;
  const shippingContext = await evaluateShippingContext(env, {
    market,
    preDiscountSubtotalCents,
    finalBundleTotalCents: pricing.finalBundleTotalCents,
    paidCount,
    ukZeroVatRatio
  });
  bay6Privilege.entitlementSource = entitlement.source || "bundle_sandbox_ledger";
  const expressSkus = paidBays.filter((b) => b.item.engraveEligible || b.item.pool === "pool_5").map((b) => b.item.skuId);
  const mixedActive = expressSkus.length > 0;
  const bypassDirect = market === "hk" || String(env.MIXED_MTO_GATE_ENABLED || "true").toLowerCase() === "false" || poolCatalog.length === 0;
  const mixedMto = {
    active: mixedActive,
    expressSkus,
    defaultPreference: "ship_together",
    defaultShipMode: "ship_together",
    bypassDirect
  };
  const signatureSource = JSON.stringify({
    market,
    mode,
    sceneSlug,
    bays: paidBays.map((b) => [b.bayIndex, b.item.skuId, b.engravingText || ""]),
    priv: companion?.permitted ? companion.sample_id : privilegeClaimedActive ? bay6Privilege.tastingItem?.skuId : null,
    cid: entitlement.customerId || "guest"
  });
  const payloadHash = await sha256Short(signatureSource);
  const idempotencyKey = body.idempotencyKey ? String(body.idempotencyKey).trim().slice(0, 64) : `svb_${market}_${payloadHash}`;
  const bundleGroupId = `svg_${payloadHash.slice(0, 12)}`;
  let privSoftToken = null;
  if (privilegeClaimedActive && entitlement.customerId && bay6Privilege.tastingItem) {
    privSoftToken = await issuePrivilegeSoftToken(env, {
      customerId: entitlement.customerId,
      bundleGroupId,
      tastingSku: bay6Privilege.tastingItem.skuId
    });
  }
  const lines = paidBays.map((b) => {
    const props = {
      _sv_bundle_group_id: bundleGroupId,
      _sv_bundle_mode: mode,
      _sv_tier_tag: tier.autoDiscountTag || "T0_NONE"
    };
    if (privilegeClaimedActive) {
      props._sv_min_paid_for_priv = "5";
    }
    if (b.engravingText) {
      props._sv_engraving_text = b.engravingText;
    }
    if (mixedActive) {
      props._sv_ship_pref = "ship_together";
    }
    return {
      bayIndex: b.bayIndex,
      skuId: b.item.skuId,
      title: b.item.title,
      quantity: 1,
      unitPriceCents: b.item.unitPriceCents,
      currency: b.item.currency,
      shoplineHandle: b.item.shoplineHandle,
      variantId: b.item.variantId,
      checkoutReady: b.item.checkoutReady,
      isPrivilegeTasting: false,
      properties: props
    };
  });
  if (privilegeClaimedActive && bay6Privilege.tastingItem) {
    lines.push({
      bayIndex: 6,
      skuId: bay6Privilege.tastingItem.skuId,
      title: bay6Privilege.tastingItem.title,
      quantity: 1,
      unitPriceCents: 0,
      currency: bay6Privilege.tastingItem.currency,
      shoplineHandle: bay6Privilege.tastingItem.shoplineHandle,
      variantId: bay6Privilege.tastingItem.variantId,
      checkoutReady: true,
      isPrivilegeTasting: true,
      properties: {
        _sv_bundle_group_id: bundleGroupId,
        _sv_min_paid_for_priv: "5",
        _sv_priv_token: privSoftToken,
        _sv_priv_seat_claim: "1"
      }
    });
  }
  const unmappedSkus = [
    ...unresolvedSkus,
    ...paidBays.filter((b) => !b.item.checkoutReady).map((b) => b.item.skuId)
  ];
  const checkoutReadyPlan = unmappedSkus.length === 0 && paidCount > 0 && !handoffRequired && !crossPoolExceeded && maxPerSkuViolations.length === 0;
  const discountMap = await loadShoplineDiscountMap(env);
  const discountResolution = buildDiscountResolution(tier, discountMap, {
    checkoutReady: checkoutReadyPlan,
    paidCount: eligiblePaidCount,
    mode,
    sceneDiscountMode,
    guardrailBlocked: handoffRequired || crossPoolExceeded || maxPerSkuViolations.length > 0
  });
  const cartPlan = {
    checkoutReady: checkoutReadyPlan,
    unmappedSkus,
    idempotencyKey,
    bundleGroupId,
    autoApplyDiscountCode: discountResolution.autoApplyDiscountCode,
    clearDiscountCode: discountResolution.clearDiscountCode,
    checkoutRedirectPath: discountResolution.checkoutRedirectPath,
    discountResolution,
    lines
  };
  if (env.DB) {
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const expIso = new Date(Date.now() + 3600 * 1e3).toISOString();
    try {
      await env.DB.prepare(
        `INSERT OR REPLACE INTO bundle_cart_idempotency
         (idempotency_key, bundle_group_id, market, mode, payload_hash, cart_plan_json, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(idempotencyKey, bundleGroupId, market, mode, payloadHash, JSON.stringify(cartPlan), expIso, nowIso).run();
    } catch {
    }
  }
  const response = {
    ok: true,
    mode,
    market,
    currency: catalogData.currency || "HKD",
    seasonActive: catalogData.seasonActive || "cool",
    caNonFoodOnly: Boolean(catalogData.caNonFoodOnly),
    sceneSlug,
    anchorPool,
    paidCount,
    eligiblePaidCount,
    totalItemCount: paidCount + (privilegeClaimedActive ? 1 : 0),
    handoffRequired,
    handoffReason,
    handoffDraft,
    tier,
    discountResolution,
    pricing,
    bay6Privilege,
    rules: {
      minSkus: 3,
      maxQty: 6,
      maxPerSku: 2,
      maxPerSkuViolations,
      crossPoolLimit,
      crossPoolUsed,
      crossPoolRemaining,
      crossPoolExceeded,
      dietConflicts
    },
    shippingContext,
    mixedMto,
    cartPlan,
    ...(companion ? { companion } : {})
  };
  if (mode === "scene_standalone") {
    response.individualPieces = buildIndividualPieces(paidBays.map((b) => b.item), market);
  }
  return response;
}
function readLineProp(props, key) {
  if (!props) return null;
  if (Array.isArray(props)) {
    const hit = props.find((p) => p && p.name === key);
    return hit ? String(hit.value ?? "") : null;
  }
  if (typeof props === "object" && key in props) {
    return props[key] != null ? String(props[key]) : null;
  }
  return null;
}
async function matchCartPurchaseEvent(env, rawBody, assertionHeaders = null) {
  const body = rawBody && typeof rawBody === "object" ? rawBody : {};
  const market = normalizeMarket(body.market, env.DEFAULT_MARKET || "hk");
  const mode = VALID_MODES.has(body.mode) ? body.mode : "bundle_standalone";
  const sceneSlug = body.sceneSlug ? String(body.sceneSlug).trim() : null;
  const rawItems = Array.isArray(body.items) ? body.items : [];
  const identifiers = [];
  for (const li of rawItems) {
    if (!li) continue;
    if (li.sku || li.skuId) identifiers.push(String(li.sku || li.skuId).trim());
    if (li.variant_id || li.variantId || li.id) identifiers.push(String(li.variant_id || li.variantId || li.id).trim());
    if (li.product_id || li.productId) identifiers.push(String(li.product_id || li.productId).trim());
  }
  let sceneDiscountMode = "tier_routine";
  let sceneAnchorPool = null;
  if (sceneSlug) {
    const sp = new URLSearchParams({ market });
    const scRes = await fetchScenesFromCatalog(env, sp, sceneSlug);
    if (scRes?.ok && scRes.scene) {
      sceneDiscountMode = scRes.scene.discountMode || "tier_routine";
      sceneAnchorPool = scRes.scene.anchorPool || null;
    }
  }
  const catalogData = await resolveSkusFromCatalog(env, {
    market,
    skus: identifiers,
    season: body.season,
    sv_season: body.sv_season,
    testMonth: body.testMonth
  });
  const resolved = catalogData.resolved || {};
  const privilegeCandidates = catalogData.privilegeCandidates || [];
  const eligibleRoutineLines = [];
  const excludedPaidLines = [];
  const tastingLines = [];
  for (const li of rawItems) {
    if (!li) continue;
    const qty = Math.max(0, parseInt(li.quantity ?? li.qty ?? 1, 10) || 0);
    if (qty <= 0) continue;
    const skuCand = String(li.sku || li.skuId || "").trim();
    const varCand = String(li.variant_id || li.variantId || li.id || "").trim();
    const prodCand = String(li.product_id || li.productId || "").trim();
    const lineKey = String(li.key || varCand || skuCand || "");
    const isPrivProp = readLineProp(li.properties, "_sv_priv_seat_claim") === "1";
    const item = skuCand && resolved[skuCand.toUpperCase()] || varCand && resolved[varCand] || prodCand && resolved[prodCand] || null;
    if (isPrivProp || item && item.pool === "privilege_tasting") {
      tastingLines.push({
        lineKey,
        variantId: varCand || item?.variantId || null,
        skuId: item?.skuId || skuCand || "PRIV-TASTING",
        quantity: qty,
        item
      });
      continue;
    }
    const chargedPrice = li.price ?? li.price_minor ?? li.unitPriceCents;
    if ((chargedPrice != null && chargedPrice !== "" && Number(chargedPrice) === 0) ||
        (item && item.unitPriceCents != null && Number(item.unitPriceCents) === 0)) continue;
    if (!item || item.pool === "mto_bespoke" || item.discountEligible === false) {
      const unitCents = item ? Number(item.unitPriceCents || 0) : Math.max(0, Math.round(Number(li.price || 0)));
      excludedPaidLines.push({
        lineKey,
        skuId: item?.skuId || skuCand || varCand,
        pool: item?.pool || "external",
        discountEligible: false,
        quantity: qty,
        unitPriceCents: unitCents,
        lineSubtotalCents: unitCents * qty
      });
      continue;
    }
    eligibleRoutineLines.push({
      lineKey,
      skuId: item.skuId,
      title: item.title,
      pool: item.pool,
      variantId: item.variantId || varCand || null,
      shoplineProductId: item.shoplineProductId || prodCand || null,
      checkoutReady: item.checkoutReady,
      ukZeroVat: item.ukZeroVat,
      quantity: qty,
      unitPriceCents: Number(item.unitPriceCents || 0),
      lineSubtotalCents: Number(item.unitPriceCents || 0) * qty
    });
  }
  const eligiblePaidUnits = eligibleRoutineLines.reduce((sum, l) => sum + l.quantity, 0);
  const excludedPaidUnits = excludedPaidLines.reduce((sum, l) => sum + l.quantity, 0);
  const tastingUnitsInCart = tastingLines.reduce((sum, l) => sum + l.quantity, 0);
  const skuCounts = /* @__PURE__ */ new Map();
  for (const l of eligibleRoutineLines) {
    skuCounts.set(l.skuId, (skuCounts.get(l.skuId) || 0) + l.quantity);
  }
  const maxPerSkuViolations = [...skuCounts.entries()].filter(([, cnt]) => cnt > 2).map(([skuId, count]) => ({ skuId, count, maxAllowed: 2 }));
  const anchorPool = String(
    body.anchorPool || sceneAnchorPool || eligibleRoutineLines[0] && eligibleRoutineLines[0].pool || "pool_4"
  ).toLowerCase();
  let crossPoolUsed = 0;
  for (const l of eligibleRoutineLines) {
    if (l.pool !== anchorPool) crossPoolUsed += l.quantity;
  }
  const enforceCrossPool = body.enforceCrossPool === true;
  const crossPoolExceeded = enforceCrossPool && crossPoolUsed > 2;
  const enforceMaxPerSku = body.enforceMaxPerSku !== false;
  const guardrailBlocked = crossPoolExceeded || enforceMaxPerSku && maxPerSkuViolations.length > 0;
  const entitlement = await getPrivilegeSeatStatus(env, body.customerToken || null, market, assertionHeaders);
  const minPaidForPriv = Number(entitlement.minPaidCount || 5);
  const memberCanHoldTasting = entitlement.registered && entitlement.remainingCredits > 0 && eligiblePaidUnits === minPaidForPriv;
  let privilegeClaimedActive = false;
  const cartMutations = {
    stripTastingRequired: false,
    clampTastingQtyToOne: false,
    stripLineKeys: [],
    stripVariantIds: [],
    reason: null
  };
  if (tastingUnitsInCart > 0) {
    if (!memberCanHoldTasting) {
      cartMutations.stripTastingRequired = true;
      cartMutations.stripLineKeys = tastingLines.map((t) => t.lineKey).filter(Boolean);
      cartMutations.stripVariantIds = tastingLines.map((t) => t.variantId).filter(Boolean);
      cartMutations.reason = !entitlement.registered ? "guest_cannot_claim_tasting_seat" : entitlement.remainingCredits <= 0 ? "member_tasting_seats_exhausted" : `paid_units_below_threshold (${eligiblePaidUnits} < ${minPaidForPriv})`;
    } else {
      privilegeClaimedActive = true;
      if (tastingUnitsInCart > 1) {
        cartMutations.clampTastingQtyToOne = true;
        cartMutations.reason = "max_one_tasting_seat_per_bundle";
      }
    }
  } else if (body.claimPrivilegeTasting === true && memberCanHoldTasting && privilegeCandidates.length > 0) {
    privilegeClaimedActive = true;
  }
  const preferredTastingSku = (body.tastingSku || entitlement.preselectedSku || "").toString().trim().toUpperCase();
  const compliantTasting = (preferredTastingSku ? privilegeCandidates.find((c) => c.skuId === preferredTastingSku) : null) || privilegeCandidates[0] || null;
  const claimableTastingOffer = !privilegeClaimedActive && memberCanHoldTasting && compliantTasting ? {
    skuId: compliantTasting.skuId,
    title: compliantTasting.title,
    formFactor: compliantTasting.formFactor || "tasting_sachet",
    variantId: compliantTasting.variantId,
    shoplineHandle: compliantTasting.shoplineHandle,
    unitPriceCents: 0,
    unlocksTierCode: "SV-ROUTINE-10-PRIV",
    unlocksDiscountPct: 10
  } : null;
  const tierRules = await loadTierRules(env);
  const effectiveTierCount = eligiblePaidUnits > 6 ? 6 : eligiblePaidUnits;
  const rawTier = selectTier(tierRules, effectiveTierCount, privilegeClaimedActive);
  const tier = guardrailBlocked || sceneDiscountMode === "none" || mode === "scene_standalone" && sceneDiscountMode === "scene_standalone_only" ? {
    currentCode: "T0_NONE",
    discountPct: 0,
    autoDiscountTag: null,
    progressHint: guardrailBlocked ? "Adjust duplicate SKU quantity (max 2 per SKU) to unlock Routine Saving." : rawTier.progressHint
  } : rawTier;
  const eligiblePreSubtotalCents = eligibleRoutineLines.reduce((sum, l) => sum + l.lineSubtotalCents, 0);
  const excludedSubtotalCents = excludedPaidLines.reduce((sum, l) => sum + l.lineSubtotalCents, 0);
  const preDiscountSubtotalCents = eligiblePreSubtotalCents + excludedSubtotalCents;
  const eligiblePricing = buildPricing(eligiblePreSubtotalCents, tier.discountPct, market);
  const finalCartTotalCents = eligiblePricing.finalBundleTotalCents + excludedSubtotalCents;
  const pricing = {
    eligiblePreSubtotalCents,
    excludedSubtotalCents,
    preDiscountSubtotalCents,
    discountAmountCents: eligiblePricing.discountAmountCents,
    finalBundleTotalCents: finalCartTotalCents,
    formattedPreDiscount: formatMoney(preDiscountSubtotalCents, market),
    formattedFinalTotal: formatMoney(finalCartTotalCents, market),
    formattedSaving: formatMoney(eligiblePricing.discountAmountCents, market)
  };
  const ukZeroUnits = eligibleRoutineLines.reduce((sum, l) => sum + (l.ukZeroVat ? l.quantity : 0), 0);
  const totalPaidUnits = eligiblePaidUnits + excludedPaidUnits;
  const shippingContext = await evaluateShippingContext(env, {
    market,
    preDiscountSubtotalCents,
    finalBundleTotalCents: finalCartTotalCents,
    paidCount: totalPaidUnits,
    ukZeroVatRatio: eligiblePaidUnits > 0 ? Number((ukZeroUnits / eligiblePaidUnits).toFixed(2)) : 0
  });
  const bay6Privilege = {
    status: !entitlement.registered ? "PREVIEW_GUEST" : privilegeClaimedActive ? "CLAIMED_ACTIVE" : entitlement.remainingCredits > 0 ? "CLAIMABLE_MEMBER" : "EXHAUSTED_OR_PAID_6TH",
    registered: entitlement.registered,
    remainingCredits: entitlement.remainingCredits,
    totalGranted: entitlement.totalGranted,
    minPaidRequired: minPaidForPriv,
    preselectedSku: entitlement.preselectedSku || null,
    entitlementSource: entitlement.source || "bundle_sandbox_ledger",
    tastingStripped: cartMutations.stripTastingRequired
  };
  const allRoutineCheckoutReady = eligibleRoutineLines.length > 0 && eligibleRoutineLines.every((l) => l.checkoutReady);
  const discountMap = await loadShoplineDiscountMap(env);
  const discountResolution = buildDiscountResolution(tier, discountMap, {
    checkoutReady: allRoutineCheckoutReady || eligiblePaidUnits >= 3,
    paidCount: eligiblePaidUnits,
    mode,
    sceneDiscountMode,
    guardrailBlocked
  });
  return {
    ok: true,
    eventType: "cart_tier_match",
    market,
    currency: catalogData.currency || "HKD",
    mode,
    sceneSlug,
    sceneDiscountMode,
    counts: {
      eligiblePaidUnits,
      excludedPaidUnits,
      totalPaidUnits,
      tastingUnitsInCart,
      effectiveTastingUnits: privilegeClaimedActive ? 1 : 0
    },
    tier,
    discountResolution,
    pricing,
    shippingContext,
    bay6Privilege,
    cartMutations,
    claimableTastingOffer,
    rules: {
      maxPerSku: 2,
      maxPerSkuViolations,
      crossPoolUsed,
      crossPoolExceeded,
      guardrailBlocked
    },
    lines: {
      eligibleRoutine: eligibleRoutineLines,
      excludedPaid: excludedPaidLines,
      privilegeTasting: tastingLines
    }
  };
}

// workers/bundle/src/index.js
var DEFAULT_ORIGINS = [
  "https://spacevanta.com",
  "https://www.spacevanta.com",
  "https://space-206e.myshopline.com"
];
var SIGNAL_KINDS = /* @__PURE__ */ new Set([
  "hint_shown",
  "hint_click",
  "unlock_shown",
  "thanks_shown",
  "apply_ok",
  "apply_fail",
  "copy_click",
  "explore_click",
  "mix_click",
  "keep_click"
]);
function getCorsHeaders(req, env) {
  const origin = req.headers.get("Origin") || "";
  const allowed = env.ALLOWED_ORIGINS ? String(env.ALLOWED_ORIGINS).split(",").map((s) => s.trim()).filter(Boolean) : DEFAULT_ORIGINS;
  const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
  const okOrigin = !origin || allowed.includes(origin) || isLocal;
  return {
    okOrigin,
    headers: {
      "Access-Control-Allow-Origin": okOrigin && origin ? origin : allowed[0],
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, x-sv-admin, X-Shopline-Hmac-Sha256, X-Shopline-Topic, X-SV-Customer-Id, X-SV-Customer-Email, X-SV-Customer-Ts, X-SV-Customer-Sig",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin"
    }
  };
}
function extractCustomerAssertion(req) {
  const customerId = req.headers.get("X-SV-Customer-Id") || req.headers.get("x-sv-customer-id") || null;
  const customerEmail = req.headers.get("X-SV-Customer-Email") || req.headers.get("x-sv-customer-email") || null;
  const customerTs = req.headers.get("X-SV-Customer-Ts") || req.headers.get("x-sv-customer-ts") || null;
  const customerSig = req.headers.get("X-SV-Customer-Sig") || req.headers.get("x-sv-customer-sig") || null;
  if (!customerId && !customerSig) return null;
  return { customerId, customerEmail, customerTs, customerSig };
}
function verifyAdminHeader(req, env) {
  const expected = env.ADMIN_KEY || env.ADMIN_SYNC_TOKEN || "";
  if (!expected) return false;
  const auth = req.headers.get("Authorization") || "";
  const xAdmin = req.headers.get("x-sv-admin") || "";
  return auth === `Bearer ${expected}` || xAdmin === expected;
}
function jsonResponse(body, status = 200, corsHeaders = {}, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...corsHeaders,
      ...extraHeaders
    }
  });
}
async function handleLegacyOffer(env, urlParams) {
  const count = Math.max(0, Math.min(50, parseInt(urlParams.get("count") || "0", 10) || 0));
  const rows = env.DB ? (await env.DB.prepare("SELECT * FROM bundle_tier_rules WHERE active = 1 AND requires_privilege = 0 ORDER BY min_paid_count ASC").all()).results || [] : [];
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
    version: env.WORKER_VERSION || "bundle-r003",
    count,
    tiers,
    activeTier: matched,
    code: matched ? matched.code : null,
    percent: matched ? matched.percent : 0
  };
}
var index_default = {
  async scheduled(event, env, ctx) {
    if (String(env.AUTO_DISCOUNT_SYNC_ENABLED || "false").toLowerCase() !== "true") {
      return;
    }
    ctx.waitUntil(
      syncBundleDiscountsWithShopline(env, {
        triggerSource: `cron:${event?.cron || "15 4 * * *"}`,
        dryRun: false,
        apply: true
      }).catch(() => {
      })
    );
  },
  async fetch(req, env) {
    const url = new URL(req.url);
    const path = url.pathname;
    const { okOrigin, headers: cors } = getCorsHeaders(req, env);
    if (req.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }
    if (req.method === "GET" && (path === "/health" || path === "/")) {
      let d1Ready = false;
      let catalogReady = false;
      let shippingBound = Boolean(env.SHIPPING && typeof env.SHIPPING.fetch === "function");
      let promotionBound = Boolean(env.PROMOTION && typeof env.PROMOTION.fetch === "function");
      try {
        if (env.DB) {
          const r = await env.DB.prepare("SELECT count(*) AS cnt FROM bundle_tier_rules").first();
          d1Ready = r != null;
        }
      } catch {
        d1Ready = false;
      }
      try {
        if (env.CATALOG && typeof env.CATALOG.fetch === "function") {
          const cr = await env.CATALOG.fetch("https://catalog.internal/health");
          catalogReady = cr.ok;
        }
      } catch {
        catalogReady = false;
      }
      const ok = d1Ready && catalogReady;
      return jsonResponse({
        ok,
        service: "space-vanta-bundle",
        version: env.WORKER_VERSION || "bundle-r004",
        schemaVersion: env.SCHEMA_VERSION || "0003",
        d1Ready,
        catalogReady,
        shippingBound,
        promotionBound,
        promotionV2Live: String(env.PROMOTION_V2_LIVE || "false").toLowerCase() === "true",
        autoDiscountSyncEnabled: String(env.AUTO_DISCOUNT_SYNC_ENABLED || "false").toLowerCase() === "true"
      }, ok ? 200 : 503, cors);
    }
    if (req.method === "GET" && path === "/version") {
      return jsonResponse({
        ok: true,
        service: "space-vanta-bundle",
        version: env.WORKER_VERSION || "bundle-r004",
        schemaVersion: env.SCHEMA_VERSION || "0003",
        contractVersion: "2.2.0"
      }, 200, cors);
    }
    if (path === "/bundle/admin/discounts-status" && req.method === "GET") {
      if (!env.DB) return jsonResponse({ ok: false, error: "db_unavailable" }, 503, cors);
      if (!verifyAdminHeader(req, env)) {
        return jsonResponse({ ok: false, error: "unauthorized" }, 401, cors);
      }
      const status = await getDiscountsAdminStatus(env);
      return jsonResponse(status, 200, cors);
    }
    if (path === "/bundle/admin/sync-discounts" && req.method === "POST") {
      if (!env.DB) return jsonResponse({ ok: false, error: "db_unavailable" }, 503, cors);
      if (!verifyAdminHeader(req, env)) {
        return jsonResponse({ ok: false, error: "unauthorized" }, 401, cors);
      }
      const body = await req.json().catch(() => ({}));
      const res = await syncBundleDiscountsWithShopline(env, {
        triggerSource: "admin_api",
        dryRun: typeof body.dryRun === "boolean" ? body.dryRun : null,
        apply: Boolean(body.apply),
        forceRebuild: Boolean(body.forceRebuild),
        retireAll: Boolean(body.retireAll),
        allowStorewideFallback: Boolean(body.allowStorewideFallback)
      });
      return jsonResponse(res, res.ok ? 200 : 502, cors);
    }
    if (path === "/bundle/webhook/orders-paid" && req.method === "POST") {
      if (!env.DB) return jsonResponse({ ok: false, error: "db_unavailable" }, 503, cors);
      const rawBody = await req.text();
      const sig = req.headers.get("X-Shopline-Hmac-Sha256") || req.headers.get("x-shopline-hmac-sha256") || "";
      const valid = await verifyHmacSignature(rawBody, sig, env.SHOPLINE_WEBHOOK_SECRET || env.SHOPLINE_APP_SECRET || "");
      if (!valid) {
        return jsonResponse({ ok: false, error: "invalid_hmac_signature" }, 401, cors);
      }
      let payload;
      try {
        payload = JSON.parse(rawBody || "{}");
      } catch {
        return jsonResponse({ ok: false, error: "invalid_json" }, 400, cors);
      }
      const orderId = String(payload.id || payload.order_id || payload.order_number || "").trim();
      const customerId = String(payload.customer?.id || payload.customer_id || "").trim();
      const lineItems = Array.isArray(payload.line_items) ? payload.line_items : [];
      const privLine = lineItems.find((li) => {
        const props2 = li.properties || {};
        if (Array.isArray(props2)) {
          return props2.some((p) => p.name === "_sv_priv_seat_claim" && String(p.value) === "1");
        }
        return String(props2._sv_priv_seat_claim || "") === "1";
      });
      if (!privLine) {
        return jsonResponse({ ok: true, orderId, deducted: false, reason: "no_privilege_tasting_line" }, 200, cors);
      }
      let bundleGroupId = null;
      const props = privLine.properties || {};
      if (Array.isArray(props)) {
        const g = props.find((p) => p.name === "_sv_bundle_group_id");
        bundleGroupId = g ? g.value : null;
      } else {
        bundleGroupId = props._sv_bundle_group_id || null;
      }
      const result = await deductCreditOnOrderPaid(env, {
        orderId,
        customerId,
        bundleGroupId,
        tastingSku: privLine.sku || "PRIV-TASTE-01"
      });
      return jsonResponse({ ...result, orderId, customerId }, result.ok ? 200 : 400, cors);
    }
    if (!okOrigin) {
      return jsonResponse({ ok: false, error: "origin_not_allowed" }, 403, cors);
    }
    if (!env.DB) {
      return jsonResponse({ ok: false, error: "db_unavailable" }, 503, cors);
    }
    const cacheHeader = url.searchParams.get("sv_kv") === "off" ? { "Cache-Control": "no-store" } : { "Cache-Control": "public, max-age=60, stale-while-revalidate=120" };
    const assertionHeaders = extractCustomerAssertion(req);
    try {
      if (path === "/bundle/scenes" && req.method === "GET") {
        const data = await evaluateScenesList(env, url.searchParams, null, assertionHeaders);
        return jsonResponse(data, 200, cors, cacheHeader);
      }
      if (path.startsWith("/bundle/scenes/") && req.method === "GET") {
        const slug = decodeURIComponent(path.slice("/bundle/scenes/".length)).replace(/\/+$/, "");
        const data = await evaluateScenesList(env, url.searchParams, slug, assertionHeaders);
        return jsonResponse(data, data.ok ? 200 : 404, cors, { "Cache-Control": "no-store" });
      }
      if (path === "/bundle/evaluate" && req.method === "POST") {
        const body = await req.json().catch(() => ({}));
        const data = await evaluateBundleRequest(env, body, assertionHeaders);
        return jsonResponse(data, 200, cors, { "Cache-Control": "no-store" });
      }
      if (path === "/bundle/match-cart" && req.method === "POST") {
        const body = await req.json().catch(() => ({}));
        const data = await matchCartPurchaseEvent(env, body, assertionHeaders);
        return jsonResponse(data, 200, cors, { "Cache-Control": "no-store" });
      }
      if (path === "/bundle/offer" && req.method === "GET") {
        const data = await handleLegacyOffer(env, url.searchParams);
        const collection = url.searchParams.get("collection");
        const sets = await fetchBundleEnrollment(env, collection);
        const products = sets.flatMap((set) => set.products);
        await addProductShippingClasses(env, products);
        return jsonResponse({ ...data, collection, sets, products, source: "catalog-d1" }, 200, cors, cacheHeader);
      }
      if (path === "/bundle/pool" && req.method === "GET") {
        const [pool, sets] = await Promise.all([
          fetchBundlePoolFromCatalog(env, url.searchParams),
          fetchBundleEnrollment(env, url.searchParams.get("collection"))
        ]);
        await addProductShippingClasses(env, [...(pool.items || []), ...sets.flatMap((set) => set.products)]);
        return jsonResponse({ ok: true, ...pool, sets, source: "catalog-d1" }, 200, cors, cacheHeader);
      }
      if (path === "/ship/classes" && req.method === "GET") {
        const data = await fetchCatalogProjection(env, "/internal/shipping-classes");
        return jsonResponse({ ...data, airOnly: data.air }, 200, cors);
      }
      if (path === "/bundle/featured" && req.method === "GET") {
        const list = await evaluateScenesList(env, url.searchParams, null);
        const first = (list.scenes || [])[0] || null;
        return jsonResponse({
          ok: Boolean(first),
          bundle: first ? { id: first.sceneSlug, title: first.title, handle: first.sceneSlug, link: `/pages/routines/${first.sceneSlug}` } : null,
          items: first ? first.items : []
        }, 200, cors, cacheHeader);
      }
      if (path === "/bundle/set" && req.method === "GET") {
        const slug = url.searchParams.get("handle") || url.searchParams.get("slug") || "30cm-compact-coffee-corner";
        const res = await evaluateScenesList(env, url.searchParams, slug);
        return jsonResponse({
          ok: res.ok,
          bundle: res.scene ? { id: res.scene.sceneSlug, title: res.scene.title, handle: res.scene.sceneSlug } : null,
          items: res.scene ? res.scene.items : []
        }, res.ok ? 200 : 404, cors, cacheHeader);
      }
      if (path === "/scene/items" && req.method === "GET") {
        const col = url.searchParams.get("collection") || url.searchParams.get("slug") || url.searchParams.get("handle") || "";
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
      if (path === "/bundle/signal" && req.method === "POST") {
        const body = await req.json().catch(() => ({}));
        const kind = String(body.kind || "").trim();
        if (!SIGNAL_KINDS.has(kind)) {
          return jsonResponse({ ok: false, error: "invalid_signal_kind" }, 400, cors);
        }
        const market = normalizeMarket(req.cf?.country || body.market, env.DEFAULT_MARKET || "hk");
        await env.DB.prepare(
          "INSERT INTO bundle_signals (kind, market, units, distinct_count, created_at) VALUES (?, ?, ?, ?, ?)"
        ).bind(kind, market, Number(body.units || 0), Number(body.distinct || 0), (/* @__PURE__ */ new Date()).toISOString()).run();
        return jsonResponse({ ok: true }, 200, cors);
      }
      return jsonResponse({ ok: false, error: "not_found" }, 404, cors);
    } catch (err) {
      return jsonResponse({ ok: false, error: "bundle_engine_error", detail: String(err?.message || err).slice(0, 240) }, 502, cors);
    }
  }
};
export {
  index_default as default
};
