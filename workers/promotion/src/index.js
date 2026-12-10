import { handleV2 } from "./privilege-mechanisms.js";

const SHOPLINE_HANDLE = "space-206e";

/* SHOPLINE App Proxy signature helpers */
const PROXY_TIMESTAMP_TOLERANCE_SECONDS = 600;

async function createProxySignature(source, secret) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(source)
  );
  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

// Parameter names Shopline / proxy gateways may use. The first match wins; repeated names are rejected.
const PROXY_PARAM_ALIASES = {
  sign: ["sign", "signature"],
  timestamp: ["timestamp"],
  merchant: ["merchant_id", "merchantId", "handle", "shop", "appkey"],
  customer: ["customer_id", "customerId", "logged_in_customer_id"],
  pathPrefix: ["path_prefix", "pathPrefix"],
};

function pickProxyParam(params, names) {
  for (const name of names) {
    const all = params.getAll(name);
    if (all.length > 1) return { key: name, value: "", duplicate: true };
    if (all.length === 1) return { key: name, value: all[0] };
  }
  return { key: null, value: "" };
}

// Names only, never values: safe to log and to return in diagnostics.
function proxyParamNames(params) {
  return [...new Set([...params.keys()])];
}

// Canonical strings the signature may be computed over. All are keyed with the app secret, so trying
// several formats does not weaken verification.
function proxySignatureSources(params, signKey) {
  const entries = [];
  for (const [key, value] of params.entries()) if (key !== signKey) entries.push([key, value]);
  entries.sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : x[1] < y[1] ? -1 : x[1] > y[1] ? 1 : 0));
  const encoded = new URLSearchParams();
  for (const [key, value] of entries) encoded.append(key, value);
  return [
    encoded.toString(),                                 // k=v&k=v, URL-encoded
    entries.map(([k, v]) => `${k}=${v}`).join("&"),     // k=v&k=v, raw
    entries.map(([k, v]) => `${k}=${v}`).join(""),      // kv concatenated (Shopify style)
  ];
}

function safeEqualHex(a, b) {
  if (
    typeof a !== "string" || typeof b !== "string" ||
    a.length !== b.length || a.length === 0
  ) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

async function verifyShoplineAppProxy(request, env) {
  const params = new URL(request.url).searchParams;
  const received = proxyParamNames(params);
  const secret = env.SHOPLINE_PROXY_APP_SECRET;

  if (typeof secret !== "string" || !secret) {
    return { ok: false, status: 503, code: "PROXY_SECRET_NOT_CONFIGURED", received };
  }

  const sign = pickProxyParam(params, PROXY_PARAM_ALIASES.sign);
  const stamp = pickProxyParam(params, PROXY_PARAM_ALIASES.timestamp);
  const merchant = pickProxyParam(params, PROXY_PARAM_ALIASES.merchant);
  const customer = pickProxyParam(params, PROXY_PARAM_ALIASES.customer);
  const prefix = pickProxyParam(params, PROXY_PARAM_ALIASES.pathPrefix);

  const missing = [];
  if (!sign.key) missing.push("sign");
  if (!stamp.key) missing.push("timestamp");
  if (missing.length || sign.duplicate || stamp.duplicate || merchant.duplicate || customer.duplicate || prefix.duplicate) {
    return { ok: false, status: 400, code: "INVALID_PROXY_PARAMETERS", received, missing };
  }

  if (!/^[a-fA-F0-9]{64}$/.test(sign.value)) {
    return { ok: false, status: 401, code: "INVALID_PROXY_SIGNATURE_FORMAT", received };
  }
  if (!/^\d{10}(\d{3})?$/.test(stamp.value)) {   // seconds or milliseconds
    return { ok: false, status: 401, code: "INVALID_PROXY_TIMESTAMP", received };
  }
  if (prefix.value && !prefix.value.startsWith("/apps/")) {
    return { ok: false, status: 401, code: "INVALID_PROXY_CONTEXT", received };
  }

  const requestTime = stamp.value.length === 13 ? Math.floor(Number(stamp.value) / 1000) : Number(stamp.value);
  const currentTime = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(requestTime) || Math.abs(currentTime - requestTime) > PROXY_TIMESTAMP_TOLERANCE_SECONDS) {
    return { ok: false, status: 401, code: "PROXY_TIMESTAMP_EXPIRED", received };
  }

  const wanted = sign.value.toLowerCase();
  let matched = -1;
  const sources = proxySignatureSources(params, sign.key);
  for (let i = 0; i < sources.length; i++) {
    if (safeEqualHex(await createProxySignature(sources[i], secret), wanted)) { matched = i; break; }
  }
  if (matched < 0) {
    return { ok: false, status: 401, code: "PROXY_SIGNATURE_INVALID", received };
  }

  return { ok: true, merchantId: merchant.value, customerId: customer.value, pathPrefix: prefix.value, received, signFormat: matched };
}


async function verifyProxy(request, env) {
  const verification = await verifyShoplineAppProxy(request, env);
  const deny = (code, status) => ({ response: Response.json({ ok: false, code }, {
    status, headers: { "Cache-Control": "no-store" }
  }) });
  if (!verification.ok) return deny(verification.code, verification.status);
  if (verification.merchantId && verification.merchantId !== SHOPLINE_HANDLE) return deny("UNEXPECTED_STORE", 403);
  if (verification.pathPrefix && verification.pathPrefix !== "/apps/privilege") return deny("UNEXPECTED_PROXY_PATH", 403);
  if (verification.customerId && !/^[A-Za-z0-9_-]{1,64}$/.test(verification.customerId)) {
    return deny("INVALID_CUSTOMER", 403);
  }
  return { verification };
}

export default {
  async fetch(request, env) {
    return await handleV2(request, env, verifyProxy) ?? Response.json({ ok: false, code: "NOT_FOUND" }, {
      status: 404, headers: { "Cache-Control": "no-store" }
    });
  }
};
