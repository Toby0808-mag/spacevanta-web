/**
 * PromotionEntitlementPort — Pluggable Cross-Branch Decoupling Port (Aligned with Promotion v02)
 * Aligned with:
 *   - design/workers/bundle/L5/v02/L5_worker_bundle_v02.md §5
 *   - design/workers/promotion/L5/v02/L5_worker_promotion_v02.md §5-2
 *
 * - When env.PROMOTION_V2_LIVE !== "true": reads/initializes member tasting credits (default 3)
 *   in local D1 table `bundle_privilege_sandbox_ledger`, with atomic idempotent `orders/paid`
 *   deduction tracked in `bundle_privilege_order_events` (zero KV writes).
 * - When env.PROMOTION_V2_LIVE === "true" and env.PROMOTION is bound: delegates seamlessly to:
 *     1. `GET  https://promotion.internal/internal/privilege/seat?customer_id=<id>&market=<mkt>`
 *     2. `POST https://promotion.internal/internal/privilege/validate-bundle`
 */

export interface PrivilegeSeatStatus {
  status: 'PREVIEW_GUEST' | 'MEMBER_ACTIVE' | 'MEMBER_EXHAUSTED';
  registered: boolean;
  customerId: string | null;
  totalGranted: number;      // Fixed initial grant = 3 (or dynamic from privilege_programs)
  remainingCredits: number;  // 0..N
  maxPerBundle: 1;           // Strictly 1 tasting seat per bundle order
  minPaidCount?: number;
  boostDiscountPct?: number;
  preselectedSku?: string | null;
  expressPassesRemaining?: number;
  source?: 'promotion_v2_live' | 'bundle_sandbox_ledger' | 'guest_preview';
}

export interface BundleEnv {
  DB: any;
  PROMOTION?: { fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> };
  PROMOTION_V2_LIVE?: string;
  PRIV_TOKEN_SIGNING_SECRET?: string;
  SHOPLINE_CUSTOMER_HMAC_SECRET?: string;
  SHOPLINE_WEBHOOK_SECRET?: string;
}

export interface CustomerAssertionHeaders {
  customerId?: string | null;
  customerEmail?: string | null;
  customerTs?: string | null;
  customerSig?: string | null;
}

const DEFAULT_GRANT = 3;

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function hmacSha256Hex(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return toHex(sig);
}

export async function verifyHmacSignature(rawBody: string, sigHeader: string, secret: string): Promise<boolean> {
  if (!secret || !sigHeader) return false;
  const sig = sigHeader.trim();
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const macBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawBody));
  const bytes = new Uint8Array(macBuf);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  const b64 = btoa(bin);
  return constantTimeEqual(sig.toLowerCase(), hex) || constantTimeEqual(sig, b64);
}

function b64UrlEncode(str: string): string {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function b64UrlDecode(str: string): string | null {
  try {
    const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
    return atob(padded);
  } catch {
    return null;
  }
}

/**
 * Verify either a signed `customerToken` (`<b64url(json)>.<hmac_hex>`)
 * OR Shopline Customer Assertion headers (`X-SV-Customer-Id|Email|Ts|Sig`).
 */
export async function verifyCustomerIdentity(
  env: BundleEnv,
  customerToken?: string | null,
  assertion?: CustomerAssertionHeaders | null
): Promise<{ customerId: string; customerEmail: string | null } | null> {
  // 1) Try signed customerToken
  if (customerToken && typeof customerToken === 'string' && env.PRIV_TOKEN_SIGNING_SECRET) {
    const parts = customerToken.trim().split('.');
    if (parts.length === 2 && parts[0] && parts[1]) {
      const expected = await hmacSha256Hex(parts[0], env.PRIV_TOKEN_SIGNING_SECRET);
      if (constantTimeEqual(parts[1].toLowerCase(), expected)) {
        const decoded = b64UrlDecode(parts[0]);
        if (decoded) {
          try {
            const data = JSON.parse(decoded);
            const cid = data && (data.customerId || data.cid);
            const exp = data && data.exp ? Number(data.exp) : null;
            if (cid && (!exp || exp >= Math.floor(Date.now() / 1000))) {
              return { customerId: String(cid).trim(), customerEmail: data.email ? String(data.email).trim().toLowerCase() : null };
            }
          } catch {
            // fall through
          }
        }
      }
    }
  }

  // 2) Try Shopline Customer Assertion headers
  const secret = env.SHOPLINE_CUSTOMER_HMAC_SECRET || env.PRIV_TOKEN_SIGNING_SECRET || '';
  if (assertion && assertion.customerId && assertion.customerTs && assertion.customerSig && secret) {
    const tsNum = Number(assertion.customerTs);
    const nowSec = Math.floor(Date.now() / 1000);
    if (Number.isFinite(tsNum) && Math.abs(nowSec - tsNum) <= 900) {
      const email = String(assertion.customerEmail || '').trim().toLowerCase();
      const canonical = `${String(assertion.customerId).trim()}|${email}|${tsNum}`;
      const expected = await hmacSha256Hex(canonical, secret);
      if (constantTimeEqual(String(assertion.customerSig).trim().toLowerCase(), expected)) {
        return { customerId: String(assertion.customerId).trim(), customerEmail: email || null };
      }
    }
  }

  return null;
}

export async function verifyCustomerToken(env: BundleEnv, customerToken?: string | null): Promise<string | null> {
  const id = await verifyCustomerIdentity(env, customerToken, null);
  return id ? id.customerId : null;
}

/**
 * Issue a tamper-resistant soft token bound to `_sv_bundle_group_id` and `customerId`.
 * Add-to-cart NEVER deducts remainingCredits; deduction happens only on `orders/paid`.
 */
export async function issuePrivilegeSoftToken(
  env: BundleEnv,
  params: { customerId: string; bundleGroupId: string; tastingSku: string }
): Promise<string> {
  const secret = env.PRIV_TOKEN_SIGNING_SECRET || 'sandbox-dev-only-secret';
  const payload = b64UrlEncode(
    JSON.stringify({
      cid: params.customerId,
      gid: params.bundleGroupId,
      sku: params.tastingSku,
      minPaid: 5,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 86400
    })
  );
  const sig = await hmacSha256Hex(payload, secret);
  return `${payload}.${sig}`;
}

export function isPromotionV2Live(env: BundleEnv): boolean {
  return String(env.PROMOTION_V2_LIVE || 'false').toLowerCase() === 'true' && Boolean(env.PROMOTION && typeof env.PROMOTION.fetch === 'function');
}

/**
 * Query member tasting seat entitlement via PromotionEntitlementPort.
 * Aligned with L5_worker_promotion_v02 §5-2: GET /internal/privilege/seat?customer_id=<id>&market=<mkt>
 */
export async function getPrivilegeSeatStatus(
  env: BundleEnv,
  customerToken?: string | null,
  market: string = 'hk',
  assertion?: CustomerAssertionHeaders | null
): Promise<PrivilegeSeatStatus> {
  const identity = await verifyCustomerIdentity(env, customerToken, assertion);
  if (!identity) {
    return {
      status: 'PREVIEW_GUEST',
      registered: false,
      customerId: null,
      totalGranted: DEFAULT_GRANT,
      remainingCredits: 0,
      maxPerBundle: 1,
      minPaidCount: 5,
      boostDiscountPct: 10,
      source: 'guest_preview'
    };
  }
  const { customerId, customerEmail } = identity;

  // Live Promotion v2 Service Binding switchover (zero bundle business-logic edits required)
  if (isPromotionV2Live(env)) {
    try {
      const qs = new URLSearchParams({ customer_id: customerId, market: market || 'hk' });
      if (customerEmail) qs.set('customer_email', customerEmail);
      const resp = await env.PROMOTION!.fetch(
        `https://promotion.internal/internal/privilege/seat?${qs.toString()}`,
        { method: 'GET' }
      );
      if (resp.ok) {
        const data: any = await resp.json();
        const rem = Math.max(0, Number(data.remainingCredits ?? 0));
        return {
          status: rem > 0 ? 'MEMBER_ACTIVE' : 'MEMBER_EXHAUSTED',
          registered: true,
          customerId,
          totalGranted: Number(data.totalGranted ?? DEFAULT_GRANT),
          remainingCredits: rem,
          maxPerBundle: 1,
          minPaidCount: Number(data.minPaidCount ?? 5),
          boostDiscountPct: Number(data.boostDiscountPct ?? 10),
          preselectedSku: data.preselectedSku ? String(data.preselectedSku).toUpperCase() : null,
          expressPassesRemaining: Number(data.expressPassesRemaining ?? 0),
          source: 'promotion_v2_live'
        };
      }
    } catch {
      // Safe fallback on upstream Promotion outage (never blocks checkout)
      return {
        status: 'MEMBER_EXHAUSTED',
        registered: true,
        customerId,
        totalGranted: DEFAULT_GRANT,
        remainingCredits: 0,
        maxPerBundle: 1,
        minPaidCount: 5,
        boostDiscountPct: 10,
        source: 'promotion_v2_live'
      };
    }
  }

  // Transitional local D1 sandbox ledger (when PROMOTION_V2_LIVE !== "true")
  const now = new Date().toISOString();
  let row = await env.DB.prepare(
    'SELECT customer_id, total_granted, remaining_credits FROM bundle_privilege_sandbox_ledger WHERE customer_id = ?'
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
    status: remaining > 0 ? 'MEMBER_ACTIVE' : 'MEMBER_EXHAUSTED',
    registered: true,
    customerId,
    totalGranted,
    remainingCredits: remaining,
    maxPerBundle: 1,
    minPaidCount: 5,
    boostDiscountPct: 10,
    source: 'bundle_sandbox_ledger'
  };
}

/**
 * Call POST /internal/privilege/validate-bundle when PROMOTION_V2_LIVE="true".
 * Returns unified PM-01 + PM-02 freight perk assessment (null when offline/degraded).
 */
export async function validateBundleWithPromotion(
  env: BundleEnv,
  params: {
    customerId: string | null;
    market: string;
    paidCount: number;
    preDiscountSubtotalCents: number;
    claimPrivilegeTasting: boolean;
  }
): Promise<any | null> {
  if (!isPromotionV2Live(env)) return null;
  try {
    const resp = await env.PROMOTION!.fetch('https://promotion.internal/internal/privilege/validate-bundle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(params)
    });
    if (!resp.ok) return null;
    return await resp.json();
  } catch {
    return null;
  }
}

/**
 * Atomic idempotent 1-credit deduction triggered ONLY by verified `orders/paid` webhook.
 * Duplicate delivery for the same `orderId` is a guaranteed no-op.
 */
export async function deductCreditOnOrderPaid(
  env: BundleEnv,
  params: { orderId: string; customerId: string; bundleGroupId?: string | null }
): Promise<{ ok: boolean; deducted: boolean; alreadyProcessed: boolean; remainingCredits: number }> {
  const orderId = String(params.orderId || '').trim();
  const customerId = String(params.customerId || '').trim();
  if (!orderId || !customerId) {
    return { ok: false, deducted: false, alreadyProcessed: false, remainingCredits: 0 };
  }

  if (isPromotionV2Live(env)) {
    const resp = await env.PROMOTION!.fetch('https://promotion.internal/internal/privilege/deduct', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(params)
    });
    if (resp.ok) return (await resp.json()) as any;
    return { ok: false, deducted: false, alreadyProcessed: false, remainingCredits: 0 };
  }

  const now = new Date().toISOString();
  const existingEvent = await env.DB.prepare(
    'SELECT order_id FROM bundle_privilege_order_events WHERE order_id = ?'
  ).bind(orderId).first();

  if (existingEvent) {
    const cur = await env.DB.prepare(
      'SELECT remaining_credits FROM bundle_privilege_sandbox_ledger WHERE customer_id = ?'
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
    'SELECT remaining_credits FROM bundle_privilege_sandbox_ledger WHERE customer_id = ?'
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
    'SELECT remaining_credits FROM bundle_privilege_sandbox_ledger WHERE customer_id = ?'
  ).bind(customerId).first();

  return {
    ok: true,
    deducted: true,
    alreadyProcessed: false,
    remainingCredits: after ? Number(after.remaining_credits) : 0
  };
}
