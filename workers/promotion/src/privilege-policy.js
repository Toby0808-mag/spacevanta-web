export const VERSION = "promotion-r200-privilege-v2";
const CURRENCIES = { us: "USD", gb: "GBP", ca: "CAD" };
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const tiers = ["FREE_GUEST", "FREE_MEMBER", "PAID_PASS", "PAID_ANNUAL"];

export function marketContext(raw, country, env) {
  const asked = String(raw ?? country ?? env.DEFAULT_MARKET ?? "us").toLowerCase();
  const market = Object.hasOwn(CURRENCIES, asked) ? asked : "us";
  return { market, currency: CURRENCIES[market], caNonFoodOnly: market === "ca" };
}

export const privilegeDb = (env) => env.DB ?? env.PRIVILEGE_DB;
export const epoch = () => Math.floor(Date.now() / 1000);

export async function hmac(secret, purpose, value) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(purpose + "\n" + value));
  return Array.from(new Uint8Array(sig), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function equalDigest(actual, expected) {
  if (typeof actual !== "string" || actual.length !== 64 || expected.length !== 64) return false;
  let difference = 0;
  for (let i = 0; i < 64; i++) difference |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  return difference === 0;
}

export async function token(env, purpose, payload, ttl) {
  const secret = env.PRIV_TOKEN_SIGNING_SECRET;
  if (!secret) return null;
  const encoded = btoa(String.fromCharCode(...encoder.encode(JSON.stringify({ ...payload, exp: epoch() + ttl }))))
    .replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
  return encoded + "." + await hmac(secret, purpose, encoded);
}

export async function verifyToken(env, purpose, value) {
  if (!env.PRIV_TOKEN_SIGNING_SECRET || typeof value !== "string" || value.length > 2048) return null;
  const match = /^([\w-]+)\.([a-f0-9]{64})$/.exec(value);
  if (!match) return null;
  const [, encoded, signature] = match;
  if (!equalDigest(signature, await hmac(env.PRIV_TOKEN_SIGNING_SECRET, purpose, encoded))) return null;
  try {
    const payload = JSON.parse(decoder.decode(Uint8Array.from(atob(encoded.replace(/-/g, "+").replace(/_/g, "/")), (char) => char.charCodeAt(0))));
    return Number.isSafeInteger(payload.exp) && payload.exp > epoch() ? payload : null;
  } catch {
    return null;
  }
}

export async function evaluateEntitlement(ctx, env) {
  const paid = String(env.PAID_PRIVILEGE_ENABLED).toLowerCase() === "true";
  const secret = env.PRIV_TOKEN_SIGNING_SECRET;
  const member = ctx.customerId && secret ? await hmac(secret, "privilege:member", ctx.customerId) : ctx.verifiedMemberHmac ?? null;
  let code = ctx.customerId || member ? "FREE_MEMBER" : "FREE_GUEST";
  let rule;
  if (paid && member) {
    rule = await privilegeDb(env).prepare(`
      SELECT t.tier_code, t.extra_companion_slots, t.priority_window_hours, t.freight_subsidy_cap_minor
      FROM privilege_member_entitlements e JOIN privilege_tiers t ON t.tier_code = e.tier_code
      WHERE e.member_hmac_id = ? AND e.status = 'active' AND e.valid_from <= ? AND e.valid_until > ?
        AND t.active = 1 AND t.tier_code IN ('PAID_PASS','PAID_ANNUAL')
      ORDER BY (t.tier_code = 'PAID_ANNUAL') DESC, e.valid_until DESC LIMIT 1
    `).bind(member, epoch(), epoch()).first();
    if (rule) code = rule.tier_code;
  }
  return { member, public: { tier_code: code, paid_privilege_enabled: paid,
    extra_companion_slots: rule?.extra_companion_slots ?? 0,
    priority_window_hours: rule?.priority_window_hours ?? 0,
    freight_subsidy_cap_minor: rule?.freight_subsidy_cap_minor ?? 0 } };
}

export function permits(entitlement, row) {
  const level = tiers.indexOf(row.tier_required);
  const { tier_code, priority_window_hours } = entitlement.public;
  return level >= 0 && tiers.indexOf(tier_code) >= level &&
    (row.available_from == null || row.available_from <= epoch() + priority_window_hours * 3600);
}
