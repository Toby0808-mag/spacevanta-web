/**
 * PromotionEntitlementPort — Pluggable Cross-Branch Decoupling Port
 * Aligned with design/workers/bundle/L5/v02/L5_worker_bundle_v02.md §5.
 *
 * - When env.PROMOTION_V2_LIVE !== "true": reads/initializes member tasting credits (default 3)
 *   in local D1 table `bundle_privilege_sandbox_ledger`, with atomic idempotent `orders/paid`
 *   deduction tracked in `bundle_privilege_order_events` (zero KV writes).
 * - When env.PROMOTION_V2_LIVE === "true" and env.PROMOTION is bound: delegates seamlessly
 *   to `env.PROMOTION.fetch("https://promotion.internal/internal/privilege/seat?...")` with zero
 *   business-logic change in workers/bundle.
 */

export interface PrivilegeSeatStatus {
  status: 'PREVIEW_GUEST' | 'MEMBER_ACTIVE' | 'MEMBER_EXHAUSTED';
  registered: boolean;
  customerId: string | null;
  totalGranted: number;      // Fixed initial grant = 3
  remainingCredits: number;  // 0..3
  maxPerBundle: 1;           // Strictly 1 tasting seat per bundle order
}

export interface BundleEnv {
  DB: any;
  PROMOTION?: { fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> };
  PROMOTION_V2_LIVE?: string;
  PRIV_TOKEN_SIGNING_SECRET?: string;
  SHOPLINE_WEBHOOK_SECRET?: string;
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
 * Verify a signed customerToken (`<b64url(json)>.<hmac_hex>`).
 * Returns verified customerId or null if absent/invalid/expired.
 */
export async function verifyCustomerToken(env: BundleEnv, customerToken?: string | null): Promise<string | null> {
  if (!customerToken || typeof customerToken !== 'string') return null;
  const secret = env.PRIV_TOKEN_SIGNING_SECRET || '';
  if (!secret) return null;

  const parts = customerToken.trim().split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigHex] = parts;
  if (!payloadB64 || !sigHex) return null;

  const expected = await hmacSha256Hex(payloadB64, secret);
  if (!constantTimeEqual(sigHex.toLowerCase(), expected)) return null;

  const decoded = b64UrlDecode(payloadB64);
  if (!decoded) return null;
  try {
    const data = JSON.parse(decoded);
    if (!data || !data.customerId) return null;
    if (data.exp && Number(data.exp) < Math.floor(Date.now() / 1000)) return null;
    return String(data.customerId).trim() || null;
  } catch {
    return null;
  }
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

/**
 * Query member tasting seat entitlement via PromotionEntitlementPort.
 */
export async function getPrivilegeSeatStatus(
  env: BundleEnv,
  customerToken?: string | null
): Promise<PrivilegeSeatStatus> {
  const customerId = await verifyCustomerToken(env, customerToken);
  if (!customerId) {
    return {
      status: 'PREVIEW_GUEST',
      registered: false,
      customerId: null,
      totalGranted: DEFAULT_GRANT,
      remainingCredits: 0,
      maxPerBundle: 1
    };
  }

  // Live Promotion v2 Service Binding switchover (zero bundle code edits required)
  if (String(env.PROMOTION_V2_LIVE || 'false').toLowerCase() === 'true' && env.PROMOTION) {
    try {
      const resp = await env.PROMOTION.fetch(
        `https://promotion.internal/internal/privilege/seat?customerId=${encodeURIComponent(customerId)}`,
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
          maxPerBundle: 1
        };
      }
    } catch {
      // Safe fallback to exhausted/no-claim on upstream Promotion outage (never blocks checkout)
      return {
        status: 'MEMBER_EXHAUSTED',
        registered: true,
        customerId,
        totalGranted: DEFAULT_GRANT,
        remainingCredits: 0,
        maxPerBundle: 1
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
    maxPerBundle: 1
  };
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

  // If live Promotion v2 is active, forward deduction there
  if (String(env.PROMOTION_V2_LIVE || 'false').toLowerCase() === 'true' && env.PROMOTION) {
    const resp = await env.PROMOTION.fetch('https://promotion.internal/internal/privilege/deduct', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });
    if (resp.ok) return (await resp.json()) as any;
    return { ok: false, deducted: false, alreadyProcessed: false, remainingCredits: 0 };
  }

  const now = new Date().toISOString();

  // Check idempotency table first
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

  // Ensure ledger row exists for customer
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

  // Atomic batch: insert idempotency event + decrement remaining_credits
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
