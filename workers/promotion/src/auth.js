/**
 * Authentication & Cryptographic Verification for workers/promotion (Privilege v02)
 * Aligned with L5_worker_promotion_v02.md §3.
 *
 * - Verifies Shopline Customer Assertion HMAC headers (`X-SV-Customer-Id|Email|Ts|Sig`).
 * - Verifies signed `customerToken` (`<b64url(json)>.<hmac_hex>`).
 * - Missing or tampered signatures ALWAYS degrade to read-only `PREVIEW_GUEST`.
 * - Verifies mandatory Shopline Webhook `X-Shopline-Hmac-Sha256` signatures (hex or base64).
 */

const ASSERTION_WINDOW_SECONDS = 900;

function toHex(buf) {
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length || a.length === 0) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function hmacSha256Hex(message, secret) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return toHex(mac);
}

export async function verifyWebhookHmac(rawBody, sigHeader, secret) {
  if (!secret || !sigHeader) return false;
  const sig = String(sigHeader).trim();
  if (!sig) return false;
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

function b64UrlEncode(str) {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function b64UrlDecode(str) {
  try {
    const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
    return atob(padded);
  } catch {
    return null;
  }
}

/**
 * Resolve verified customer identity from either:
 *   1) Shopline Customer Assertion headers (`X-SV-Customer-Id|Email|Ts|Sig`)
 *   2) Signed `customerToken` in body or query
 * Never trusts unsigned IDs; any invalid/missing signature returns `PREVIEW_GUEST`.
 */
export async function resolveCustomerAuth(req, body, env) {
  const guest = { authMode: 'PREVIEW_GUEST', registered: false, customerId: null, customerEmail: null };

  // 1) Shopline Customer Assertion headers
  const cid = req.headers.get('X-SV-Customer-Id') || req.headers.get('x-sv-customer-id') || '';
  const cemail = (req.headers.get('X-SV-Customer-Email') || req.headers.get('x-sv-customer-email') || '').trim().toLowerCase();
  const cts = req.headers.get('X-SV-Customer-Ts') || req.headers.get('x-sv-customer-ts') || '';
  const csig = req.headers.get('X-SV-Customer-Sig') || req.headers.get('x-sv-customer-sig') || '';
  const assertionSecret = env.SHOPLINE_CUSTOMER_HMAC_SECRET || env.PRIV_TOKEN_SIGNING_SECRET || '';

  if (cid && cts && csig && assertionSecret) {
    const tsNum = Number(cts);
    const nowSec = Math.floor(Date.now() / 1000);
    if (Number.isFinite(tsNum) && Math.abs(nowSec - tsNum) <= ASSERTION_WINDOW_SECONDS) {
      const canonical = `${cid.trim()}|${cemail}|${tsNum}`;
      const expected = await hmacSha256Hex(canonical, assertionSecret);
      if (constantTimeEqual(csig.trim().toLowerCase(), expected)) {
        return {
          authMode: 'MEMBER_ACTIVE',
          registered: true,
          customerId: cid.trim(),
          customerEmail: cemail || null
        };
      }
    }
    return guest;
  }

  // 2) Signed customerToken (shared with workers/bundle)
  const url = new URL(req.url);
  const token = (body && body.customerToken) || url.searchParams.get('customerToken') || '';
  const tokenSecret = env.PRIV_TOKEN_SIGNING_SECRET || '';
  if (token && tokenSecret) {
    const parts = String(token).trim().split('.');
    if (parts.length === 2 && parts[0] && parts[1]) {
      const expected = await hmacSha256Hex(parts[0], tokenSecret);
      if (constantTimeEqual(parts[1].toLowerCase(), expected)) {
        const decoded = b64UrlDecode(parts[0]);
        if (decoded) {
          try {
            const parsed = JSON.parse(decoded);
            const resolvedId = parsed && (parsed.customerId || parsed.cid);
            const exp = parsed && parsed.exp ? Number(parsed.exp) : null;
            if (resolvedId && (!exp || exp >= Math.floor(Date.now() / 1000))) {
              return {
                authMode: 'MEMBER_ACTIVE',
                registered: true,
                customerId: String(resolvedId).trim(),
                customerEmail: parsed.email ? String(parsed.email).trim().toLowerCase() : null
              };
            }
          } catch {
            return guest;
          }
        }
      }
    }
  }

  return guest;
}

/**
 * Issue short-lived HMAC-signed `_sv_priv_token` for preselected tasting SKU or express pass.
 */
export async function issuePrivilegeSoftToken(env, payload) {
  const secret = env.PRIV_TOKEN_SIGNING_SECRET || 'sandbox-dev-only-secret';
  const body = b64UrlEncode(
    JSON.stringify({
      ...payload,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 86400
    })
  );
  const sig = await hmacSha256Hex(body, secret);
  return `${body}.${sig}`;
}
