const SHOPLINE_HANDLE = "space-206e";
const WORKER_BUILD = "2026-10-30.5";   // shown in the console and in /ping: confirms which version is deployed
const SHOPLINE_API_VERSION = "v20260901";
const REQUEST_TIMEOUT_MS = 10000;

const RESPONSE_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

const REQUIRED_ADMIN_SECRETS = [
  "SHOPLINE_ACCESS_TOKEN",
  "SHOPLINE_APP_KEY",
  "SHOPLINE_APP_SECRET",
  "PROMOTION_TEST_KEY",
];

const PROTECTED_ROUTES = new Set([
  "/api/promotion/test/products",
  "/api/promotion/test/store",
  "/api/promotion/test/customers",
  "/api/promotion/test/storefront",
  "/api/promotion/test/connection-report",
  "/api/promotion/test/database",
  "/api/promotion/test/schema",
  "/api/promotion/test/collection-products",
  "/api/promotion/admin/sync-collection",
  "/api/promotion/admin/campaign",
  "/api/promotion/admin/collections",
  "/api/promotion/admin/prizes",
  "/api/promotion/admin/grant-chance",
  "/api/promotion/admin/overview",
  "/api/promotion/admin/reward-selftest",
]);

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: RESPONSE_HEADERS,
  });
}

function maskEmail(value) {
  if (typeof value !== "string" || !value.includes("@")) return null;
  const [local, domain] = value.split("@");
  if (!local || !domain) return null;
  return `${local.length > 1 ? local.slice(0, 1) : "*"}***@${domain}`;
}

function getMissingSecrets(env) {
  return REQUIRED_ADMIN_SECRETS.filter(
    (key) => typeof env[key] !== "string" || env[key].length === 0
  );
}

function isAuthorized(request, env) {
  const expected = env.PROMOTION_TEST_KEY;
  const provided = request.headers.get("X-Promotion-Test-Key");
  if (
    typeof expected !== "string" || !expected ||
    typeof provided !== "string"
  ) return false;
  return provided === expected;
}

function getAdminUrl(path) {
  return `https://${SHOPLINE_HANDLE}.myshopline.com/admin/openapi/${SHOPLINE_API_VERSION}${path}`;
}

function getStorefrontUrl() {
  return `https://${SHOPLINE_HANDLE}.myshopline.com/storefront/graph/${SHOPLINE_API_VERSION}/graphql.json`;
}

function classifyHttpError(status) {
  if (status === 401) return "AUTHENTICATION_REJECTED";
  if (status === 403) return "ACCESS_FORBIDDEN";
  if (status === 404) return "ENDPOINT_NOT_FOUND";
  if (status === 429) return "RATE_LIMITED";
  if (status >= 500) return "UPSTREAM_SERVER_ERROR";
  if (status >= 400) return "UPSTREAM_HTTP_ERROR";
  return "UNKNOWN_ERROR";
}

function classifyResponse(response, body, isJson) {
  if (!isJson) {
    return response.status === 436
      ? "UPSTREAM_ACCESS_DENIED"
      : "NON_JSON_RESPONSE";
  }
  if (!response.ok) return classifyHttpError(response.status);
  if (Array.isArray(body?.errors) && body.errors.length > 0) {
    return "GRAPHQL_ERRORS";
  }
  if (typeof body?.errors === "string" && body.errors.length > 0) {
    return body.errors.includes("ACCESS_TOKEN is invalid!")
      ? "INVALID_ACCESS_TOKEN"
      : "UPSTREAM_API_ERROR";
  }
  return "SUCCESS";
}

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

/* Privilege App Proxy: identity must come from the signed SHOPLINE query. */
function newPrivilegeId(prefix) {
  return `${prefix}_${crypto.randomUUID()}`;
}

function privilegeJson(data, status = 200) {
  return jsonResponse(data, status);
}

async function getPrivilegeMember(db, customerId) {
  return db.prepare(`SELECT * FROM privilege_members WHERE shopline_customer_id = ? LIMIT 1`)
    .bind(customerId).first();
}

async function getChanceBalance(db, memberId) {
  const row = await db.prepare(`SELECT COALESCE(SUM(change_amount), 0) AS balance FROM privilege_chance_ledger WHERE member_id = ?`)
    .bind(memberId).first();
  return Number(row?.balance || 0);
}

async function getAvailableChanceCount(db, memberId) {
  const row = await db.prepare(`SELECT COUNT(*) AS total FROM privilege_chances WHERE member_id = ? AND status = 'available'`)
    .bind(memberId).first();
  return Number(row?.total || 0);
}

async function initializePrivilegeMember(db, customerId) {
  // UUID is generated only when creating a new record. Existing IDs are preserved.
  await db.prepare(`
    INSERT OR IGNORE INTO privilege_members
      (id, shopline_customer_id, status, created_at, updated_at)
    VALUES (?, ?, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  `).bind(newPrivilegeId('svmember'), customerId).run();

  const member = await getPrivilegeMember(db, customerId);
  if (!member) throw new Error('MEMBER_INITIALIZATION_FAILED');
  if (member.status !== 'active') {
    return { member, chances: 0, blocked: member.status };
  }

  const idempotencyKey = `initial_chance:${customerId}`;
  const ledger = await db.prepare(`SELECT id, change_amount FROM privilege_chance_ledger WHERE idempotency_key = ? LIMIT 1`)
    .bind(idempotencyKey).first();
  const chance = await db.prepare(`SELECT id, status FROM privilege_chances WHERE idempotency_key = ? LIMIT 1`)
    .bind(idempotencyKey).first();

  if (!ledger && !chance) {
    const now = new Date().toISOString();
    const ledgerId = newPrivilegeId('svledger');
    const chanceId = newPrivilegeId('svchance');
    // One-time grant. The unique idempotency keys protect retries and concurrent first visits.
    await db.batch([
      db.prepare(`INSERT OR IGNORE INTO privilege_chance_ledger
        (id, member_id, change_amount, entry_type, source_type, source_id, idempotency_key, note, created_at)
        VALUES (?, ?, 1, 'grant', 'initial_membership', ?, ?, 'Initial Privilege Chance', ?)`)
        .bind(ledgerId, member.id, customerId, idempotencyKey, now),
      db.prepare(`INSERT OR IGNORE INTO privilege_chances
        (id, member_id, source_type, source_id, status, idempotency_key, created_at)
        SELECT ?, ?, 'initial_membership', ?, 'available', ?, ?
        WHERE EXISTS (SELECT 1 FROM privilege_chance_ledger WHERE idempotency_key = ?)`)
        .bind(chanceId, member.id, customerId, idempotencyKey, now, idempotencyKey),
    ]);
  }

  // Never silently regrant if legacy data is inconsistent.
  const finalLedger = await db.prepare(`SELECT id, member_id, change_amount FROM privilege_chance_ledger WHERE idempotency_key = ? LIMIT 1`)
    .bind(idempotencyKey).first();
  const finalChance = await db.prepare(`SELECT id, member_id, status FROM privilege_chances WHERE idempotency_key = ? LIMIT 1`)
    .bind(idempotencyKey).first();
  if (!finalLedger || !finalChance || finalLedger.member_id !== member.id || finalChance.member_id !== member.id || Number(finalLedger.change_amount) !== 1) {
    throw new Error('INITIAL_CHANCE_INTEGRITY_ERROR');
  }

  const [ledgerBalance, availableChances] = await Promise.all([
    getChanceBalance(db, member.id),
    getAvailableChanceCount(db, member.id),
  ]);
  if (ledgerBalance !== availableChances) throw new Error('CHANCE_BALANCE_INTEGRITY_ERROR');
  return { member, chances: availableChances, blocked: null };
}

/* ---------- Privilege helpers (v1.1) ---------- */
// Rarity is derived from each prize's share of the total live weight. Exact odds are never sent to the browser.
const RARITY_TIERS = [{ min: 0.15, label: 'COMMON' }, { min: 0.04, label: 'RARE' }, { min: 0, label: 'EPIC' }];

function prizePublic(prize, totalWeight) {
  const cfg = safeJsonParse(prize?.config_json, {});
  const share = totalWeight > 0 ? Math.max(0, Number(prize?.probability_weight) || 0) / totalWeight : 0;
  const tier = RARITY_TIERS.find((t) => share >= t.min) || RARITY_TIERS[RARITY_TIERS.length - 1];
  return { prizeId: prize?.id ?? null, productId: cfg.shoplineProductId ? String(cfg.shoplineProductId) : null, handle: cfg.handle ?? null, name: prize?.name ?? null, rarity: tier.label };
}

async function getPrizePublic(db, prizeId, campaignId) {
  if (!prizeId) return {};
  const row = await db.prepare(`SELECT id, name, probability_weight, config_json FROM privilege_prizes WHERE id = ? LIMIT 1`).bind(prizeId).first();
  if (!row) return {};
  const total = await db.prepare(`SELECT COALESCE(SUM(probability_weight), 0) AS w FROM privilege_prizes WHERE campaign_id = ? AND status = 'active' AND probability_weight > 0`).bind(campaignId || '').first();
  return prizePublic(row, Number(total?.w || 0));
}

// One query instead of ~8 on the hot path. Falls back to the full integrity-checked initializer when anything is off.
async function ensureMember(db, customerId) {
  const snap = await db.prepare(`SELECT m.id, m.status, m.display_name,
      (SELECT COUNT(*) FROM privilege_chances c WHERE c.member_id = m.id AND c.status = 'available') AS available,
      (SELECT COALESCE(SUM(l.change_amount), 0) FROM privilege_chance_ledger l WHERE l.member_id = m.id) AS balance,
      (SELECT COUNT(*) FROM privilege_chance_ledger l2 WHERE l2.idempotency_key = ?) AS has_initial
    FROM privilege_members m WHERE m.shopline_customer_id = ? LIMIT 1`).bind(`initial_chance:${customerId}`, customerId).first();
  if (snap && snap.status === 'active' && Number(snap.has_initial) === 1 && Number(snap.available) === Number(snap.balance)) {
    return { member: { id: snap.id, status: snap.status, display_name: snap.display_name }, chances: Number(snap.available), blocked: null };
  }
  return initializePrivilegeMember(db, customerId);
}

function campaignIdFromCollection(collectionId) { return `sv_collection_${collectionId}`; }

// The page may not name a campaign: use the single campaign that is active and inside its window.
async function resolveActiveCampaignId(db) {
  const now = new Date().toISOString();
  const row = await db.prepare(`SELECT id FROM privilege_campaigns WHERE status = 'active' AND (starts_at IS NULL OR starts_at <= ?) AND (ends_at IS NULL OR ends_at > ?) ORDER BY updated_at DESC LIMIT 1`).bind(now, now).first();
  return row ? row.id : null;
}

// Link check for the Shopline → worker hop. No database access, nothing is written.
async function handlePrivilegePing(request, env) {
  const testMode = isAuthorized(request, env);
  const v = testMode ? testModeVerification(request) : await verifyShoplineAppProxy(request, env);
  const base = { ok: v.ok, service: 'space-vanta-promotion', build: WORKER_BUILD, check: 'app_proxy_link', d1Bound: !!env.PRIVILEGE_DB, proxySecretConfigured: typeof env.SHOPLINE_PROXY_APP_SECRET === 'string' && !!env.SHOPLINE_PROXY_APP_SECRET, receivedParams: v.received || [] };
  if (!v.ok) return privilegeJson({ ...base, error: v.code, missing: v.missing || [] }, v.status || 401);
  return privilegeJson({ ...base, testMode, signFormat: v.signFormat ?? null, pathPrefix: v.pathPrefix || null, pathPrefixMatches: !v.pathPrefix || v.pathPrefix === '/apps/privilege', merchantIdPresent: !!v.merchantId, storeMatches: testMode || !v.merchantId || v.merchantId === SHOPLINE_HANDLE, loggedIn: !!v.customerId, customerIdTail: v.customerId ? `...${String(v.customerId).slice(-3)}` : null });
}

async function handlePrivilegeCampaign(env, collectionId) {
  if (collectionId !== 'current' && !isValidCollectionId(collectionId)) return privilegeJson({ ok: false, error: 'INVALID_COLLECTION_ID', message: COLLECTION_ID_HINT }, 400);
  if (!env.PRIVILEGE_DB) return privilegeJson({ ok: false, error: 'MISSING_D1_BINDING' }, 500);
  const db = env.PRIVILEGE_DB, now = new Date().toISOString();
  try {
    let id = collectionId === 'current' ? await resolveActiveCampaignId(db) : campaignIdFromCollection(collectionId), usedFallback = false;
    if (!id) return privilegeJson({ ok: true, build: WORKER_BUILD, open: false, reason: 'NO_ACTIVE_CAMPAIGN', prizes: [] });
    let c = await db.prepare(`SELECT id, status, starts_at, ends_at FROM privilege_campaigns WHERE id = ? LIMIT 1`).bind(id).first();
    if (!c && collectionId !== 'current') {
      // The theme's collection was never synced. If exactly one campaign is running, that is the one to show.
      const active = await resolveActiveCampaignId(db);
      if (active) { id = active; usedFallback = true; c = await db.prepare(`SELECT id, status, starts_at, ends_at FROM privilege_campaigns WHERE id = ? LIMIT 1`).bind(id).first(); }
    }
    if (!c) return privilegeJson({ ok: true, build: WORKER_BUILD, open: false, reason: 'NOT_FOUND', campaignId: id, prizes: [] });
    const open = c.status === 'active' && !(c.starts_at && c.starts_at > now) && !(c.ends_at && c.ends_at <= now);
    if (!open) return privilegeJson({ ok: true, build: WORKER_BUILD, open: false, reason: c.status === 'active' ? 'OUT_OF_WINDOW' : String(c.status).toUpperCase(), campaignId: id, startsAt: c.starts_at || null, endsAt: c.ends_at || null, prizes: [] });
    const rows = (await db.prepare(`SELECT id, name, probability_weight, config_json FROM privilege_prizes WHERE campaign_id = ? AND status = 'active' AND probability_weight > 0 AND (stock_total IS NULL OR stock_awarded < stock_total) ORDER BY id`).bind(id).all()).results || [];
    const total = rows.reduce((sum, r) => sum + (Number(r.probability_weight) || 0), 0);
    if (!rows.length) return privilegeJson({ ok: true, build: WORKER_BUILD, open: false, reason: 'NO_ACTIVE_PRIZES', campaignId: id, prizes: [] });
    return privilegeJson({ ok: true, build: WORKER_BUILD, open: true, campaignId: id, usedFallback, startsAt: c.starts_at || null, endsAt: c.ends_at || null, prizes: rows.map((r) => prizePublic(r, total)) });
  } catch {
    return privilegeJson({ ok: false, error: 'CAMPAIGN_LOOKUP_FAILED' }, 500);
  }
}

/* ---------- Ways to earn Chances (rules live here; the page only displays them) ---------- */
// Free routes only for now. Order-based earning is intentionally NOT enabled (legal review first).
const EARN_RULES = {
  maxBalance: 10,                          // unused Chances a member can hold at once
  welcome: { amount: 1 },                  // granted automatically on first sign-in (see initializePrivilegeMember)
  checkin: { amount: 1, cooldownDays: 7 }, // free, member-initiated, once per rolling 7 days
};

async function getLastCheckinAt(db, memberId) {
  const row = await db.prepare(`SELECT created_at FROM privilege_chance_ledger WHERE member_id = ? AND source_type = 'checkin' AND change_amount > 0 ORDER BY created_at DESC LIMIT 1`).bind(memberId).first();
  return row?.created_at || null;
}

function checkinWindow(lastIso, now = Date.now()) {
  const cooldown = EARN_RULES.checkin.cooldownDays * 86400000;
  const last = lastIso ? Date.parse(lastIso) : NaN;
  const nextMs = Number.isFinite(last) ? last + cooldown : 0;
  return { available: now >= nextMs, nextAt: nextMs > now ? new Date(nextMs).toISOString() : null };
}

async function handlePrivilegeEarn(verification, env) {
  const rules = [
    { id: 'welcome', amount: EARN_RULES.welcome.amount, type: 'once' },
    { id: 'checkin', amount: EARN_RULES.checkin.amount, type: 'cooldown', cooldownDays: EARN_RULES.checkin.cooldownDays },
  ];
  if (!verification.customerId) return privilegeJson({ ok: true, loggedIn: false, maxBalance: EARN_RULES.maxBalance, rules });
  if (!env.PRIVILEGE_DB) return privilegeJson({ ok: false, error: 'MISSING_D1_BINDING' }, 500);
  try {
    const init = await ensureMember(env.PRIVILEGE_DB, verification.customerId);
    if (init.blocked) return privilegeJson({ ok: false, error: 'MEMBER_NOT_ACTIVE', chances: 0 }, 403);
    const win = checkinWindow(await getLastCheckinAt(env.PRIVILEGE_DB, init.member.id));
    const capped = init.chances >= EARN_RULES.maxBalance;
    rules[1] = { ...rules[1], available: win.available && !capped, nextAt: win.nextAt, capped };
    return privilegeJson({ ok: true, loggedIn: true, chances: init.chances, maxBalance: EARN_RULES.maxBalance, rules });
  } catch {
    return privilegeJson({ ok: false, error: 'EARN_LOOKUP_FAILED' }, 500);
  }
}

async function handlePrivilegeCheckin(verification, env) {
  if (!verification.customerId) return privilegeJson({ ok: false, error: 'LOGIN_REQUIRED', chances: 0 }, 401);
  if (!env.PRIVILEGE_DB) return privilegeJson({ ok: false, error: 'MISSING_D1_BINDING' }, 500);
  const db = env.PRIVILEGE_DB, rule = EARN_RULES.checkin;
  try {
    const init = await ensureMember(db, verification.customerId);
    if (init.blocked) return privilegeJson({ ok: false, error: 'MEMBER_NOT_ACTIVE', chances: 0 }, 403);
    if (init.chances >= EARN_RULES.maxBalance) return privilegeJson({ ok: false, error: 'CHANCE_CAP_REACHED', chances: init.chances, maxBalance: EARN_RULES.maxBalance }, 409);
    const win = checkinWindow(await getLastCheckinAt(db, init.member.id));
    if (!win.available) return privilegeJson({ ok: false, error: 'CHECKIN_NOT_READY', chances: init.chances, nextAt: win.nextAt }, 409);

    const now = Date.now(), nowIso = new Date(now).toISOString();
    const slot = Math.floor(now / (rule.cooldownDays * 86400000));   // same slot => same key => a double click cannot grant twice
    const ledgerKey = `checkin:${init.member.id}:${slot}`;
    const statements = [db.prepare(`INSERT INTO privilege_chance_ledger (id, member_id, change_amount, entry_type, source_type, source_id, idempotency_key, note, created_at) VALUES (?, ?, ?, 'grant', 'checkin', ?, ?, 'Weekly check-in', ?)`).bind(newPrivilegeId('svledger'), init.member.id, rule.amount, String(slot), ledgerKey, nowIso)];
    for (let i = 0; i < rule.amount; i++) {
      statements.push(db.prepare(`INSERT INTO privilege_chances (id, member_id, source_type, source_id, status, idempotency_key, created_at) VALUES (?, ?, 'checkin', ?, 'available', ?, ?)`).bind(newPrivilegeId('svchance'), init.member.id, String(slot), `${ledgerKey}:${i}`, nowIso));
    }
    try {
      await db.batch(statements);
    } catch {
      const dup = await db.prepare(`SELECT id FROM privilege_chance_ledger WHERE idempotency_key = ? LIMIT 1`).bind(ledgerKey).first();
      if (!dup) throw new Error('CHECKIN_FAILED');
      return privilegeJson({ ok: true, replayed: true, granted: 0, chances: await getAvailableChanceCount(db, init.member.id) });
    }
    const [available, balance] = await Promise.all([getAvailableChanceCount(db, init.member.id), getChanceBalance(db, init.member.id)]);
    if (available !== balance) return privilegeJson({ ok: false, error: 'CHANCE_BALANCE_INTEGRITY_ERROR' }, 500);
    return privilegeJson({ ok: true, replayed: false, granted: rule.amount, chances: available, nextAt: new Date(now + rule.cooldownDays * 86400000).toISOString() });
  } catch {
    return privilegeJson({ ok: false, error: 'CHECKIN_FAILED' }, 500);
  }
}

async function handlePrivilegeMember(verification, env) {
  if (!verification.customerId) {
    return privilegeJson({ ok: true, loggedIn: false, name: null, tier: null, chances: 0, member: { available: true, status: 'guest' } });
  }
  if (!env.PRIVILEGE_DB) return privilegeJson({ ok: false, error: 'MISSING_D1_BINDING' }, 500);

  try {
    const initialized = await ensureMember(env.PRIVILEGE_DB, verification.customerId);
    const { member, chances, blocked } = initialized;
    if (blocked) {
      return privilegeJson({ ok: true, loggedIn: true, name: member.display_name || null, tier: null, chances: 0, member: { available: true, status: blocked } });
    }
    const name = await resolveMemberName(env.PRIVILEGE_DB, env, member, verification.customerId);
    return privilegeJson({ ok: true, loggedIn: true, name: name || member.display_name || null, tier: null, chances, member: { available: true, status: 'active', id: member.id } });
  } catch (error) {
    const code = String(error?.message || 'MEMBER_LOOKUP_FAILED');
    const known = ['INITIAL_CHANCE_INTEGRITY_ERROR', 'CHANCE_BALANCE_INTEGRITY_ERROR', 'MEMBER_INITIALIZATION_FAILED'].includes(code) ? code : 'MEMBER_LOOKUP_FAILED';
    return privilegeJson({ ok: false, error: known, message: 'Privilege membership could not be safely synchronized. No additional Chance was granted.' }, 500);
  }
}

// TEMPORARY test mode: a valid X-Promotion-Test-Key stands in for the Shopline signature so the worker can be
// exercised from the Cloudflare dashboard. The customer comes from header X-Promotion-Test-Customer (or ?customer_id=).
// Removing the PROMOTION_TEST_KEY secret switches this off. Real draws additionally need X-Promotion-Test-Draw: yes.
function testModeVerification(request) {
  const asked = request.headers.get('X-Promotion-Test-Customer') || new URL(request.url).searchParams.get('customer_id') || '';
  return { ok: true, testMode: true, merchantId: 'test', pathPrefix: '/apps/privilege', received: proxyParamNames(new URL(request.url).searchParams), customerId: /^[A-Za-z0-9_-]{1,64}$/.test(asked) ? asked : '' };
}

async function verifyPrivilegeRequest(request, env, opts = {}) {
  if (isAuthorized(request, env)) {
    if (opts.write && request.headers.get('X-Promotion-Test-Draw') !== 'yes') {
      return { response: privilegeJson({ ok: false, error: 'TEST_MODE_DRAW_NOT_CONFIRMED', message: 'Add header X-Promotion-Test-Draw: yes to run a real draw in test mode.' }, 400) };
    }
    return { verification: testModeVerification(request) };
  }
  const verification = await verifyShoplineAppProxy(request, env);
  if (!verification.ok) {
    console.log(JSON.stringify({ evt: 'proxy_rejected', code: verification.code, received: verification.received, missing: verification.missing || [] }));
    return { response: privilegeJson({ ok: false, error: verification.code, received: verification.received, missing: verification.missing || [] }, verification.status) };
  }
  if (verification.merchantId && verification.merchantId !== SHOPLINE_HANDLE) {
    return { response: privilegeJson({ ok: false, error: 'UNEXPECTED_STORE' }, 403) };
  }
  if (verification.pathPrefix && verification.pathPrefix !== '/apps/privilege') {
    return { response: privilegeJson({ ok: false, error: 'UNEXPECTED_PROXY_PATH', pathPrefix: verification.pathPrefix }, 403) };
  }
  return { verification };
}

async function handlePromotionProxy(request, env, operation = 'member', arg = '') {
  const checked = await verifyPrivilegeRequest(request, env, { write: ['draw', 'checkin', 'rewardClaim', 'rewardCarted'].includes(operation) });
  if (checked.response) return checked.response;
  if (operation === 'draw') return handlePrivilegeDraw(request, checked.verification, env);
  if (operation === 'campaign') return handlePrivilegeCampaign(env, arg);
  if (operation === 'earn') return handlePrivilegeEarn(checked.verification, env);
  if (operation === 'checkin') return handlePrivilegeCheckin(checked.verification, env);
  if (operation === 'rewardClaim') return handlePrivilegeRewardClaim(request, checked.verification, env);
  if (operation === 'rewardCarted') return handlePrivilegeRewardCarted(request, checked.verification, env);
  if (operation === 'rewards') return handlePrivilegeRewards(checked.verification, env);
  return handlePrivilegeMember(checked.verification, env);
}

function randomInteger(maxExclusive) {
  if (!Number.isSafeInteger(maxExclusive) || maxExclusive <= 0) throw new Error('INVALID_RANDOM_RANGE');
  const range = 0x100000000;
  const limit = Math.floor(range / maxExclusive) * maxExclusive;
  const buffer = new Uint32Array(1);
  let value;
  do { crypto.getRandomValues(buffer); value = buffer[0]; } while (value >= limit);
  return value % maxExclusive;
}

async function handlePrivilegeDraw(request, verification, env) {
  if (request.method !== 'POST') return privilegeJson({ ok: false, error: 'METHOD_NOT_ALLOWED' }, 405);
  if (!verification.customerId) return privilegeJson({ ok: false, error: 'LOGIN_REQUIRED', chances: 0 }, 401);
  if (!env.PRIVILEGE_DB) return privilegeJson({ ok: false, error: 'MISSING_D1_BINDING' }, 500);

  let payload;
  try { payload = await request.json(); } catch { return privilegeJson({ ok: false, error: 'INVALID_JSON' }, 400); }
  // The theme sends the collection chosen in the Shopline editor; the worker maps it to its own campaign row.
  const collectionId = typeof payload?.collectionId === 'string' ? payload.collectionId.trim() : '';
  let campaignId = typeof payload?.campaignId === 'string' && payload.campaignId ? payload.campaignId : (typeof payload?.campaign === 'string' ? payload.campaign : '');   // '' = use the one active campaign
  if (collectionId) {
    if (!isValidCollectionId(collectionId)) return privilegeJson({ ok: false, error: 'INVALID_COLLECTION_ID', message: COLLECTION_ID_HINT }, 400);
    campaignId = campaignIdFromCollection(collectionId);
  }
  if (campaignId && (campaignId.length > 100 || !/^[a-zA-Z0-9_.:-]+$/.test(campaignId))) return privilegeJson({ ok: false, error: 'INVALID_CAMPAIGN_ID' }, 400);
  const rawKey = payload?.requestKey ?? payload?.requestId;   // requestId accepted as a legacy alias
  const requestKey = typeof rawKey === 'string' ? rawKey.trim() : '';
  if (!requestKey || requestKey.length > 128 || !/^[a-zA-Z0-9._:-]+$/.test(requestKey)) {
    return privilegeJson({ ok: false, error: 'INVALID_REQUEST_KEY' }, 400);
  }
  const db = env.PRIVILEGE_DB;
  try {
    if (!campaignId) campaignId = (await resolveActiveCampaignId(db)) || 'campaign-1';
    else if (collectionId) {
      const known = await db.prepare(`SELECT id FROM privilege_campaigns WHERE id = ? LIMIT 1`).bind(campaignId).first();
      if (!known) campaignId = (await resolveActiveCampaignId(db)) || campaignId;   // same fallback as the campaign view
    }
    const existing = await db.prepare(`SELECT d.*, l.change_amount FROM privilege_draws d LEFT JOIN privilege_chance_ledger l ON l.id = d.chance_ledger_id WHERE d.request_key = ? LIMIT 1`).bind(requestKey).first();
    if (existing) {
      if (existing.member_id !== (await getPrivilegeMember(db, verification.customerId))?.id) return privilegeJson({ ok: false, error: 'REQUEST_KEY_CONFLICT' }, 409);
      const balance = await getAvailableChanceCount(db, existing.member_id);
      const result = safeJsonParse(existing.result_json, {});
      return privilegeJson({ ok: true, replayed: true, drawId: existing.id, ...(await getPrizePublic(db, existing.prize_id, existing.campaign_id)), prizeId: existing.prize_id || null, prizeIndex: Number.isInteger(result.prizeIndex) ? result.prizeIndex : null, chances: balance, outcomeType: existing.outcome_type });
    }

    const initialized = await ensureMember(db, verification.customerId);
    if (initialized.blocked) return privilegeJson({ ok: false, error: 'MEMBER_NOT_ACTIVE', chances: 0 }, 403);
    if (initialized.chances < 1) return privilegeJson({ ok: false, error: 'NO_CHANCES_LEFT', chances: 0 }, 409);

    const now = new Date().toISOString();
    const campaign = await db.prepare(`SELECT * FROM privilege_campaigns WHERE id = ? LIMIT 1`).bind(campaignId).first();
    if (!campaign || campaign.status !== 'active' || (campaign.starts_at && campaign.starts_at > now) || (campaign.ends_at && campaign.ends_at <= now)) {
      return privilegeJson({ ok: false, error: 'CAMPAIGN_NOT_AVAILABLE', chances: initialized.chances }, 409);
    }
    const prizesResult = await db.prepare(`SELECT * FROM privilege_prizes WHERE campaign_id = ? AND status = 'active' AND probability_weight > 0 AND (stock_total IS NULL OR stock_awarded < stock_total) ORDER BY id`).bind(campaignId).all();
    const prizes = prizesResult.results || [];
    const totalWeight = prizes.reduce((sum, prize) => sum + Math.max(0, Number(prize.probability_weight) || 0), 0);
    if (!prizes.length || !Number.isSafeInteger(totalWeight) || totalWeight <= 0) return privilegeJson({ ok: false, error: 'NO_ELIGIBLE_PRIZES', chances: initialized.chances }, 409);
    let ticket = randomInteger(totalWeight);
    let chosen = prizes[prizes.length - 1];
    for (const prize of prizes) { ticket -= Number(prize.probability_weight); if (ticket < 0) { chosen = prize; break; } }

    // Consume exactly one available Chance with a conditional UPDATE. Concurrent attempts cannot consume it twice.
    const chance = await db.prepare(`SELECT id FROM privilege_chances WHERE member_id = ? AND status = 'available' ORDER BY created_at, id LIMIT 1`).bind(initialized.member.id).first();
    if (!chance) return privilegeJson({ ok: false, error: 'NO_CHANCES_LEFT', chances: 0 }, 409);
    const drawId = newPrivilegeId('svdraw');
    const ledgerId = newPrivilegeId('svledger');
    const consumed = await db.prepare(`UPDATE privilege_chances SET status = 'consumed', consumed_draw_id = ?, consumed_at = ? WHERE id = ? AND member_id = ? AND status = 'available'`)
      .bind(drawId, now, chance.id, initialized.member.id).run();
    if (!consumed.meta || consumed.meta.changes !== 1) return privilegeJson({ ok: false, error: 'CHANCE_ALREADY_CONSUMED', chances: await getAvailableChanceCount(db, initialized.member.id) }, 409);

    const stockUpdate = await db.prepare(`UPDATE privilege_prizes SET stock_awarded = stock_awarded + 1, updated_at = ? WHERE id = ? AND campaign_id = ? AND status = 'active' AND probability_weight > 0 AND (stock_total IS NULL OR stock_awarded < stock_total)`)
      .bind(now, chosen.id, campaignId).run();
    if (!stockUpdate.meta || stockUpdate.meta.changes !== 1) {
      await db.prepare(`UPDATE privilege_chances SET status = 'available', consumed_draw_id = NULL, consumed_at = NULL WHERE id = ? AND consumed_draw_id = ?`).bind(chance.id, drawId).run();
      return privilegeJson({ ok: false, error: 'PRIZE_STOCK_CHANGED', chances: await getAvailableChanceCount(db, initialized.member.id) }, 409);
    }

    const resultJson = JSON.stringify({ prizeId: chosen.id, prizeName: chosen.name, prizeType: chosen.prize_type, prizeIndex: null });
    try {
      await db.batch([
        db.prepare(`INSERT INTO privilege_chance_ledger (id, member_id, change_amount, entry_type, source_type, source_id, idempotency_key, note, created_at) VALUES (?, ?, -1, 'draw', 'privilege_draw', ?, ?, 'Chance consumed by draw', ?)`)
          .bind(ledgerId, initialized.member.id, drawId, `draw:${requestKey}`, now),
        db.prepare(`INSERT INTO privilege_draws (id, member_id, campaign_id, chance_ledger_id, request_key, outcome_type, prize_id, result_json, created_at) VALUES (?, ?, ?, ?, ?, 'win', ?, ?, ?)`)
          .bind(drawId, initialized.member.id, campaignId, ledgerId, requestKey, chosen.id, resultJson, now),
      ]);
    } catch (error) {
      // Roll back the reservation if the ledger/draw write fails. Never return a successful draw without a persisted draw row.
      await db.prepare(`UPDATE privilege_chances SET status = 'available', consumed_draw_id = NULL, consumed_at = NULL WHERE id = ? AND consumed_draw_id = ?`).bind(chance.id, drawId).run();
      await db.prepare(`UPDATE privilege_prizes SET stock_awarded = CASE WHEN stock_awarded > 0 THEN stock_awarded - 1 ELSE 0 END, updated_at = ? WHERE id = ?`).bind(new Date().toISOString(), chosen.id).run();
      if (String(error?.message || '').includes('UNIQUE')) {
        const duplicate = await db.prepare(`SELECT * FROM privilege_draws WHERE request_key = ? LIMIT 1`).bind(requestKey).first();
        if (duplicate && duplicate.member_id === initialized.member.id) {
          return privilegeJson({ ok: true, replayed: true, drawId: duplicate.id, ...(await getPrizePublic(db, duplicate.prize_id, campaignId)), prizeId: duplicate.prize_id || null, prizeIndex: null, chances: await getAvailableChanceCount(db, initialized.member.id) });
        }
        return privilegeJson({ ok: false, error: 'REQUEST_KEY_CONFLICT' }, 409);
      }
      return privilegeJson({ ok: false, error: 'DRAW_PERSISTENCE_FAILED', chances: await getAvailableChanceCount(db, initialized.member.id) }, 500);
    }

    const remaining = await getAvailableChanceCount(db, initialized.member.id);
    const balance = await getChanceBalance(db, initialized.member.id);
    if (remaining !== balance) return privilegeJson({ ok: false, error: 'CHANCE_BALANCE_INTEGRITY_ERROR' }, 500);
    return privilegeJson({ ok: true, replayed: false, drawId, ...prizePublic(chosen, totalWeight), prizeId: chosen.id, prizeIndex: null, prizeName: chosen.name, prizeType: chosen.prize_type, chances: remaining, outcomeType: 'prize' });
  } catch (error) {
    const message = String(error?.message || 'DRAW_FAILED');
    const safeError = ['INITIAL_CHANCE_INTEGRITY_ERROR', 'CHANCE_BALANCE_INTEGRITY_ERROR', 'MEMBER_INITIALIZATION_FAILED'].includes(message) ? message : 'DRAW_FAILED';
    return privilegeJson({ ok: false, error: safeError, message: 'The draw could not be completed safely.' }, 500);
  }
}

async function requestJson(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const startedAt = Date.now();

  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    let rawBody = "";
    try {
      rawBody = await response.text();
    } catch {
      return {
        ok: false, response, body: null, isJson: false,
        durationMs: Date.now() - startedAt, error: "RESPONSE_READ_FAILED",
      };
    }

    let body = null;
    let isJson = false;
    try {
      body = rawBody ? JSON.parse(rawBody) : {};
      isJson = true;
    } catch {
      isJson = false;
    }
    return {
      ok: response.ok, response, body, isJson,
      durationMs: Date.now() - startedAt, error: null,
    };
  } catch (error) {
    return {
      ok: false, response: null, body: null, isJson: false,
      durationMs: Date.now() - startedAt,
      error: error?.name === "AbortError" ? "REQUEST_TIMEOUT" : "NETWORK_ERROR",
    };
  } finally {
    clearTimeout(timer);
  }
}

function buildRequestDiagnostics(result) {
  if (!result.response) {
    return {
      ok: false, status: null, contentType: null,
      durationMs: result.durationMs, responseFormat: "NONE",
      errorCategory: result.error,
    };
  }

  const contentType = result.response.headers.get("content-type");
  const hasGraphqlErrors =
    Array.isArray(result.body?.errors) && result.body.errors.length > 0;
  const hasStringError =
    typeof result.body?.errors === "string" && result.body.errors.length > 0;
  const success =
    result.response.ok && result.isJson &&
    !hasGraphqlErrors && !hasStringError;

  return {
    ok: success,
    status: result.response.status,
    contentType,
    durationMs: result.durationMs,
    responseFormat: result.isJson ? "JSON" : "NON_JSON",
    errorCategory: classifyResponse(result.response, result.body, result.isJson),
  };
}

function buildAdminHeaders(env) {
  return {
    Authorization: `Bearer ${env.SHOPLINE_ACCESS_TOKEN}`,
    "Content-Type": "application/json; charset=utf-8",
    Accept: "application/json",
  };
}

function buildStorefrontHeaders(env) {
  return {
    Authorization: `Bearer ${env.SHOPLINE_STOREFRONT_ACCESS_TOKEN}`,
    "Content-Type": "application/json; charset=utf-8",
    Accept: "application/json",
  };
}

async function shoplineGet(path, env) {
  return requestJson(getAdminUrl(path), {
    method: "GET",
    headers: buildAdminHeaders(env),
  });
}

async function shoplineStorefrontQuery(query, env) {
  return requestJson(getStorefrontUrl(), {
    method: "POST",
    headers: buildStorefrontHeaders(env),
    body: JSON.stringify({ query }),
  });
}

function shoplineErrorResponse(result) {
  return jsonResponse({
    ok: false,
    error: "SHOPLINE_API_REQUEST_FAILED",
    diagnostics: buildRequestDiagnostics(result),
  }, 502);
}

async function handleHealth(env) {
  const missing = getMissingSecrets(env);
  const storefrontTokenConfigured =
    typeof env.SHOPLINE_STOREFRONT_ACCESS_TOKEN === "string" &&
    env.SHOPLINE_STOREFRONT_ACCESS_TOKEN.length > 0;

  return jsonResponse({
    ok: missing.length === 0 && storefrontTokenConfigured,
    service: "space-vanta-promotion",
    credentialsConfigured: {
      accessToken: Boolean(env.SHOPLINE_ACCESS_TOKEN),
      appKey: Boolean(env.SHOPLINE_APP_KEY),
      appSecret: Boolean(env.SHOPLINE_APP_SECRET),
      testKey: Boolean(env.PROMOTION_TEST_KEY),
      storefrontAccessToken: storefrontTokenConfigured,
    },
    missingCredentials: [
      ...missing,
      ...(!storefrontTokenConfigured ? ["SHOPLINE_STOREFRONT_ACCESS_TOKEN"] : []),
    ],
    apiVersion: SHOPLINE_API_VERSION,
    note: "Configuration status only. Token validity is not verified.",
  });
}

async function handleProducts(env) {
  const missing = getMissingSecrets(env);
  if (missing.length > 0) {
    return jsonResponse({ ok: false, error: "MISSING_ENVIRONMENT_BINDINGS", missing }, 500);
  }

  const result = await shoplineGet("/products/products.json?limit=5", env);
  if (!result.response || !result.response.ok || !result.isJson) {
    return shoplineErrorResponse(result);
  }

  const body = result.body;
  const products = Array.isArray(body?.products)
    ? body.products
    : Array.isArray(body?.data?.products) ? body.data.products : [];
  const safeProducts = products.slice(0, 5).map((product) => ({
    id: product.id ?? null,
    title: product.title ?? null,
    handle: product.handle ?? null,
    status: product.status ?? null,
  }));

  return jsonResponse({
    ok: true,
    service: "space-vanta-promotion",
    api: "products",
    apiVersion: SHOPLINE_API_VERSION,
    productCountReturned: safeProducts.length,
    products: safeProducts,
    diagnostics: buildRequestDiagnostics(result),
  });
}

async function handleCollectionProducts(request, env) {
  const missing = getMissingSecrets(env);
  if (missing.length > 0) {
    return jsonResponse({ ok: false, error: "MISSING_ENVIRONMENT_BINDINGS", missing }, 500);
  }
  const url = new URL(request.url);
  const collectionId = url.searchParams.get("collection_id");
  if (!isValidCollectionId(collectionId)) {
    return jsonResponse({ ok: false, error: "INVALID_COLLECTION_ID", message: COLLECTION_ID_HINT }, 400);
  }
  const query = new URLSearchParams({ collection_id: collectionId, limit: "5" });
  const result = await shoplineGet(`/products/products.json?${query.toString()}`, env);
  if (!result.response || !result.response.ok || !result.isJson) return shoplineErrorResponse(result);
  const products = extractProducts(result.body);
  return jsonResponse({
    ok: true,
    service: "space-vanta-promotion",
    api: "collection_products",
    apiVersion: SHOPLINE_API_VERSION,
    collectionId,
    productCountReturned: products.length,
    products: products.slice(0, 5).map(safeProductSummary),
    diagnostics: buildRequestDiagnostics(result),
    note: "Read-only diagnostic. No D1 records or store data were modified.",
  });
}

const COLLECTION_ID_HINT = 'A collection ID is a long number (about 26 digits) from Shopline, not a theme ID. In the console press "List collections" and pick yours.';
function isValidCollectionId(value) {
  return typeof value === "string" && /^\d{6,40}$/.test(value);
}

function isValidShoplineId(value) {
  return typeof value === "string" && value.length > 0 && value.length <= 64 && /^[a-zA-Z0-9_-]+$/.test(value);
}

function extractProducts(body) {
  if (Array.isArray(body?.products)) return body.products;
  if (Array.isArray(body?.data?.products)) return body.data.products;
  return [];
}

function safeProductSummary(product) {
  return {
    id: product.id ?? null,
    title: product.title ?? null,
    handle: product.handle ?? null,
    status: product.status ?? null,
    vendor: product.vendor ?? null,
    productType: product.product_type ?? null,
    variants: Array.isArray(product.variants) ? product.variants.slice(0, 10).map((variant) => ({
      id: variant.id ?? null,
      title: variant.title ?? null,
      price: variant.price ?? null,
      available: variant.available ?? null,
      inventoryQuantity: variant.inventory_quantity ?? null,
    })) : [],
    imagePresent: Boolean(product.image?.src),
  };
}

function safeJsonParse(value, fallback = {}) {
  if (typeof value !== "string") return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

function getVariantInventory(product) {
  if (!Array.isArray(product?.variants) || product.variants.length === 0) return null;
  const quantities = product.variants.map((v) => v.inventory_quantity);
  if (quantities.some((n) => n === null || n === undefined || !Number.isFinite(Number(n)))) return null;
  return quantities.reduce((sum, n) => sum + Number(n), 0);
}

function getLowestVariantPrice(product) {
  if (!Array.isArray(product?.variants)) return null;
  const prices = product.variants.map((v) => Number(v.price)).filter((n) => Number.isFinite(n) && n > 0);
  return prices.length ? Math.min(...prices) : null;
}

function suggestWeight(price, minimumPrice) {
  if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(minimumPrice) || minimumPrice <= 0) return 0;
  // Proposal only: cheaper products receive a higher suggested weight.
  // This value is stored as a suggestion and is never activated automatically.
  return Math.max(1, Math.min(1000000, Math.round((minimumPrice / price) * 1000)));
}

async function readRequestJson(request, maxBytes = 8192) {
  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return { ok: false, status: 415, error: "JSON_CONTENT_TYPE_REQUIRED" };
  }
  const raw = await request.text();
  if (raw.length > maxBytes) return { ok: false, status: 413, error: "REQUEST_BODY_TOO_LARGE" };
  try {
    const value = JSON.parse(raw || "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("invalid object");
    return { ok: true, value };
  } catch {
    return { ok: false, status: 400, error: "INVALID_JSON_BODY" };
  }
}

async function fetchCollectionProducts(collectionId, env) {
  // The confirmed SHOPLINE endpoint supports collection_id and limit.
  // Request a larger page than the diagnostic endpoint; if SHOPLINE returns
  // pagination metadata, fail closed rather than silently claiming full sync.
  const query = new URLSearchParams({ collection_id: collectionId, limit: "250" });
  const result = await shoplineGet(`/products/products.json?${query.toString()}`, env);
  if (!result.response || !result.response.ok || !result.isJson) {
    return { ok: false, result };
  }
  const products = extractProducts(result.body);
  const body = result.body;
  const pagination = body?.pagination ?? body?.data?.pagination ?? body?.page_info ?? body?.data?.page_info ?? null;
  const reportedTotal = Number(body?.total_count ?? body?.data?.total_count ?? pagination?.total_count ?? NaN);
  if (Number.isFinite(reportedTotal) && reportedTotal > products.length) {
    return { ok: false, error: "COLLECTION_PAGINATION_REQUIRED", returned: products.length, reportedTotal, result };
  }
  if (products.length >= 250) {
    return { ok: false, error: "COLLECTION_PAGE_LIMIT_REACHED", returned: products.length, result };
  }
  return { ok: true, products, result };
}

async function handleSyncCollection(request, env) {
  const missing = getMissingSecrets(env);
  if (missing.length > 0) return jsonResponse({ ok: false, error: "MISSING_ENVIRONMENT_BINDINGS", missing }, 500);
  if (!env.PRIVILEGE_DB) return jsonResponse({ ok: false, error: "MISSING_D1_BINDING" }, 500);

  const parsed = await readRequestJson(request);
  if (!parsed.ok) return jsonResponse({ ok: false, error: parsed.error }, parsed.status);
  const collectionId = String(parsed.value.collection_id ?? "");
  if (!isValidCollectionId(collectionId)) return jsonResponse({ ok: false, error: "INVALID_COLLECTION_ID", message: COLLECTION_ID_HINT }, 400);
  const requestedName = typeof parsed.value.campaign_name === "string" ? parsed.value.campaign_name.trim().slice(0, 120) : "";
  const campaignId = `sv_collection_${collectionId}`;

  const fetched = await fetchCollectionProducts(collectionId, env);
  if (!fetched.ok) {
    if (fetched.result) return shoplineErrorResponse(fetched.result);
    return jsonResponse({
      ok: false,
      error: fetched.error || "COLLECTION_READ_FAILED",
      returned: fetched.returned ?? null,
      reportedTotal: fetched.reportedTotal ?? null,
      message: "No D1 records were changed. Confirm the SHOPLINE pagination contract before retrying.",
    }, 409);
  }

  const products = fetched.products;
  if (!products.length) return jsonResponse({ ok: false, error: "COLLECTION_EMPTY", collectionId }, 409);
  const validProducts = products.filter((p) => isValidShoplineId(String(p?.id ?? "")));
  if (!validProducts.length) return jsonResponse({ ok: false, error: "NO_VALID_PRODUCTS_IN_COLLECTION" }, 502);

  const prices = validProducts.map(getLowestVariantPrice).filter((n) => Number.isFinite(n) && n > 0);
  const minimumPrice = prices.length ? Math.min(...prices) : null;
  const now = new Date().toISOString();
  const campaignName = requestedName || `Privilege Collection ${collectionId}`;
  const rules = {
    source: "shopline_collection",
    collectionId,
    syncVersion: 1,
    requiresManualPrizeApproval: true,
    requiresManualWeightConfirmation: true,
  };

  try {
    // Create a draft campaign if missing. Existing campaign state and confirmed
    // probability configuration are intentionally not overwritten.
    await env.PRIVILEGE_DB.prepare(`
      INSERT INTO privilege_campaigns (id, name, status, rules_json, probability_json, created_at, updated_at)
      VALUES (?, ?, 'draft', ?, '{}', ?, ?)
      ON CONFLICT(id) DO NOTHING
    `).bind(campaignId, campaignName, JSON.stringify(rules), now, now).run();

    const campaign = await env.PRIVILEGE_DB.prepare(`
      SELECT id, name, status, rules_json, probability_json FROM privilege_campaigns WHERE id = ? LIMIT 1
    `).bind(campaignId).first();
    if (!campaign) throw new Error("CAMPAIGN_READBACK_FAILED");
    if (campaign.status !== "draft" && campaign.status !== "paused") {
      return jsonResponse({
        ok: false,
        error: "CAMPAIGN_NOT_EDITABLE",
        campaignId,
        campaignStatus: campaign.status,
        message: "An active, scheduled, or ended campaign was not modified. Use a separate draft campaign for collection changes.",
      }, 409);
    }

    // Update only the source pointer in rules_json, preserving other settings.
    const existingRules = safeJsonParse(campaign.rules_json, {});
    const mergedRules = {
      ...existingRules,
      source: "shopline_collection",
      collectionId,
      syncVersion: 1,
      requiresManualPrizeApproval: true,
      requiresManualWeightConfirmation: true,
    };
    await env.PRIVILEGE_DB.prepare(`
      UPDATE privilege_campaigns SET rules_json = ?, updated_at = ? WHERE id = ?
    `).bind(JSON.stringify(mergedRules), now, campaignId).run();

    let inserted = 0;
    let existing = 0;
    const synced = [];
    for (const product of validProducts) {
      const productId = String(product.id);
      const prizeId = `svprize_${collectionId}_${productId}`;
      const price = getLowestVariantPrice(product);
      const suggested = suggestWeight(price, minimumPrice);
      const inventory = getVariantInventory(product);
      const existingPrize = await env.PRIVILEGE_DB.prepare(`
        SELECT id, status, probability_weight, config_json FROM privilege_prizes WHERE id = ? LIMIT 1
      `).bind(prizeId).first();
      const oldConfig = safeJsonParse(existingPrize?.config_json, {});
      const nextConfig = {
        ...oldConfig,
        source: "shopline_collection",
        sourceCollectionId: collectionId,
        shoplineProductId: productId,
        handle: product.handle ?? null,
        productStatus: product.status ?? null,
        productType: product.product_type ?? null,
        price: price,
        priceCurrency: "SHOPLINE_STORE_CURRENCY",
        variantIds: Array.isArray(product.variants) ? product.variants.map((v) => String(v.id ?? "")).filter(Boolean) : [],
        inventoryQuantityObserved: inventory,
        suggestedProbabilityWeight: suggested,
        participationConfirmed: oldConfig.participationConfirmed === true,
        weightConfirmed: oldConfig.weightConfirmed === true,
        syncedAt: now,
      };
      if (existingPrize) {
        // Preserve operator-controlled status and weight; refresh product metadata only.
        await env.PRIVILEGE_DB.prepare(`
          UPDATE privilege_prizes SET name = ?, config_json = ?, updated_at = ? WHERE id = ?
        `).bind(String(product.title || `Product ${productId}`).slice(0, 200), JSON.stringify(nextConfig), now, prizeId).run();
        existing++;
      } else {
        // New prizes are deliberately paused with zero live weight until reviewed.
        await env.PRIVILEGE_DB.prepare(`
          INSERT INTO privilege_prizes (
            id, campaign_id, name, prize_type, status, probability_weight,
            stock_total, stock_awarded, config_json, created_at, updated_at
          ) VALUES (?, ?, ?, 'physical', 'paused', 0, ?, 0, ?, ?, ?)
        `).bind(
          prizeId,
          campaignId,
          String(product.title || `Product ${productId}`).slice(0, 200),
          inventory,
          JSON.stringify(nextConfig),
          now,
          now
        ).run();
        inserted++;
      }
      synced.push({ productId, prizeId, name: String(product.title || "").slice(0, 120), price, suggestedWeight: suggested, inventoryObserved: inventory, reviewRequired: true });
    }

    return jsonResponse({
      ok: true,
      service: "space-vanta-promotion",
      operation: "sync_collection",
      campaign: { id: campaignId, name: campaign.name, status: campaign.status },
      collection: { id: collectionId, productsReturned: products.length, productsValidated: validProducts.length },
      prizes: { inserted, existingUpdated: existing, totalProcessed: synced.length, allNewPrizesPaused: true },
      products: synced,
      safeguards: {
        noChanceGranted: true,
        noDrawExecuted: true,
        noPrizeAutomaticallyActivated: true,
        existingPrizeStatusAndWeightPreserved: true,
        suggestedWeightsRequireManualConfirmation: true,
      },
      diagnostics: buildRequestDiagnostics(fetched.result),
    });
  } catch (error) {
    console.error("[Privilege] Collection sync failed:", error?.message || "UNKNOWN_DATABASE_ERROR");
    return jsonResponse({
      ok: false,
      error: "COLLECTION_SYNC_FAILED",
      message: "Collection was read, but the D1 sync failed. Check the campaign/prize schema and retry after reviewing existing rows.",
    }, 500);
  }
}

/* ---------- Member display name (preferred name, else the part of the email before "@") ---------- */
const nameLookupBlockedUntil = new Map();   // per-isolate: do not hammer Shopline when a lookup fails

async function resolveMemberName(db, env, member, customerId) {
  if (member?.display_name) return member.display_name;
  if (!env.SHOPLINE_ACCESS_TOKEN || !member?.id) return null;
  if ((nameLookupBlockedUntil.get(customerId) || 0) > Date.now()) return null;
  nameLookupBlockedUntil.set(customerId, Date.now() + 10 * 60 * 1000);
  try {
    const result = await shoplineGet(`/customers/v2/${encodeURIComponent(customerId)}.json`, env);
    if (!result.ok || !result.isJson) return null;
    const c = result.body?.customer ?? result.body?.data ?? result.body ?? {};
    const full = [c.first_name, c.last_name].map((s) => String(s || '').trim()).filter(Boolean).join(' ');
    const email = String(c.email || '').trim().toLowerCase();
    const display = (full || (email ? email.split('@')[0] : '')).slice(0, 60);
    if (!display) return null;
    const now = new Date().toISOString();
    try {
      await db.prepare(`UPDATE privilege_members SET display_name = ?, email_normalized = COALESCE(email_normalized, ?), updated_at = ? WHERE id = ?`).bind(display, email || null, now, member.id).run();
    } catch {
      await db.prepare(`UPDATE privilege_members SET display_name = ?, updated_at = ? WHERE id = ?`).bind(display, now, member.id).run();   // email already used by another member
    }
    nameLookupBlockedUntil.delete(customerId);
    return display;
  } catch {
    return null;
  }
}

/* ---------- Rewards: a won product goes to the cart at 0 through a one-time 100% discount code ---------- */
// Real product (real weight, shipping by weight). The code is single-use, bound to the won SKU, and expires.
const REWARD_RULES = { validDays: 14, title: 'Privilege Reward', bindCustomer: false };
const REWARD_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // 32 symbols: no modulo bias, no look-alikes

function randomRewardCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(14));
  let out = 'SVP-';
  for (const b of bytes) out += REWARD_ALPHABET[b % REWARD_ALPHABET.length];
  return out;
}

function shoplineSend(method, path, body, env) {
  return requestJson(getAdminUrl(path), { method, headers: buildAdminHeaders(env), body: JSON.stringify(body) });
}

function shoplineProblem(result, step) {
  const status = result.response ? result.response.status : 0;
  const raw = result.isJson ? (result.body?.message ?? result.body?.error ?? result.body?.errors ?? '') : '';
  return { ok: false, step, status, error: result.error || (status === 401 || status === 403 ? 'SHOPLINE_SCOPE_OR_TOKEN' : 'SHOPLINE_REQUEST_FAILED'), message: (typeof raw === 'string' ? raw : JSON.stringify(raw)).slice(0, 200) };
}

async function createRewardRule(env, { productId, variantId, note, endsAt, customerId, title }) {
  const rule = {
    title: title || REWARD_RULES.title, value_type: 'percentage', value: '100',
    target_type: 'line_item', target_selection: 'entitled',
    entitled_variant_ids: [{ product_id: String(productId), variant_id: String(variantId) }],
    allocation_method: 'each', starts_at: new Date(Date.now() - 60000).toISOString(), ends_at: endsAt,
    usage_limit: 1, usage_per_customer: 1,
    joint_discount: true, overlay_discount_code: true,          // must not cancel an automatic free-shipping discount or the shopper's own code
    note,
  };
  if (REWARD_RULES.bindCustomer && customerId) rule.prerequisite_customer_ids = [String(customerId)];
  const res = await shoplineSend('POST', '/sales/price_rules.json', { price_rule: rule }, env);
  const id = res.isJson ? res.body?.price_rule?.id : null;
  return res.ok && id ? { ok: true, ruleId: String(id) } : shoplineProblem(res, 'price_rule');
}

async function createRewardDiscountCode(env, ruleId) {
  const code = randomRewardCode();
  const res = await shoplineSend('POST', `/sales/price_rules/${encodeURIComponent(ruleId)}/discount_codes.json`, { discount_code: { code } }, env);
  const id = res.isJson ? res.body?.discount_code?.id : null;
  return res.ok && id ? { ok: true, code } : shoplineProblem(res, 'discount_code');
}

function rewardPublic(r) {
  return { status: r.status, code: r.code || null, variantId: r.variantId || null, productId: r.productId || null, handle: r.handle || null, name: r.name || '', expiresAt: r.expiresAt || null };
}

async function claimReward(db, env, customerId, drawId) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const draw = await db.prepare(`SELECT d.id, d.prize_id, d.outcome_type, d.result_json FROM privilege_draws d JOIN privilege_members m ON m.id = d.member_id WHERE d.id = ? AND m.shopline_customer_id = ? LIMIT 1`).bind(drawId, customerId).first();
    if (!draw || draw.outcome_type !== 'win') return privilegeJson({ ok: false, error: 'DRAW_NOT_FOUND' }, 404);
    const result = safeJsonParse(draw.result_json, {}), reward = result.reward || {}, nowMs = Date.now();
    if ((reward.status === 'ready' || reward.status === 'carted') && reward.code) {
      if (reward.expiresAt && Date.parse(reward.expiresAt) <= nowMs) return privilegeJson({ ok: false, error: 'REWARD_EXPIRED' }, 410);
      return privilegeJson({ ok: true, reward: rewardPublic(reward) });
    }
    if (reward.status === 'creating' && nowMs - Date.parse(reward.startedAt || 0) < 45000) return privilegeJson({ ok: false, error: 'REWARD_IN_PROGRESS' }, 409);

    // Compare-and-swap lock: two simultaneous requests cannot both create a code.
    const lockJson = JSON.stringify({ ...result, reward: { ...reward, status: 'creating', startedAt: new Date(nowMs).toISOString() } });
    const lock = await db.prepare(`UPDATE privilege_draws SET result_json = ? WHERE id = ? AND result_json = ?`).bind(lockJson, drawId, draw.result_json).run();
    if (!lock.meta || lock.meta.changes !== 1) continue;

    const save = (rw) => db.prepare(`UPDATE privilege_draws SET result_json = ? WHERE id = ?`).bind(JSON.stringify({ ...result, reward: rw }), drawId).run();
    const rw = { ...reward };
    const fail = async (error, extra = {}) => { rw.status = 'failed'; rw.error = error; rw.failedAt = new Date().toISOString(); await save(rw); return privilegeJson({ ok: false, error, ...extra }, 502); };

    const prize = await db.prepare(`SELECT id, name, config_json FROM privilege_prizes WHERE id = ? LIMIT 1`).bind(draw.prize_id).first();
    const cfg = safeJsonParse(prize?.config_json, {});
    const productId = cfg.shoplineProductId ? String(cfg.shoplineProductId) : '';
    const variantId = String(cfg.rewardVariantId || (Array.isArray(cfg.variantIds) ? cfg.variantIds[0] : '') || '');
    if (!productId || !variantId) return fail('REWARD_PRODUCT_UNMAPPED');

    const expiresAt = new Date(nowMs + REWARD_RULES.validDays * 86400000).toISOString();
    if (!rw.priceRuleId) {
      const rule = await createRewardRule(env, { productId, variantId, endsAt: expiresAt, customerId, note: `Privilege draw ${drawId}` });
      if (!rule.ok) return fail('REWARD_RULE_FAILED', { step: rule.step, shoplineStatus: rule.status, message: rule.message, shoplineError: rule.error });
      rw.priceRuleId = rule.ruleId;
      await save({ ...rw, status: 'creating', startedAt: new Date().toISOString() });   // keep the rule id so a retry does not create a second rule
    }
    const code = await createRewardDiscountCode(env, rw.priceRuleId);
    if (!code.ok) return fail('REWARD_CODE_FAILED', { step: code.step, shoplineStatus: code.status, message: code.message, shoplineError: code.error });
    Object.assign(rw, { status: 'ready', code: code.code, productId, variantId, handle: cfg.handle || null, name: prize?.name || '', expiresAt, createdAt: new Date().toISOString() });
    await save(rw);
    return privilegeJson({ ok: true, reward: rewardPublic(rw) });
  }
  return privilegeJson({ ok: false, error: 'REWARD_IN_PROGRESS' }, 409);
}

async function handlePrivilegeRewardClaim(request, verification, env) {
  if (!verification.customerId) return privilegeJson({ ok: false, error: 'LOGIN_REQUIRED' }, 401);
  if (!env.PRIVILEGE_DB) return privilegeJson({ ok: false, error: 'MISSING_D1_BINDING' }, 500);
  const parsed = await readRequestJson(request);
  if (!parsed.ok) return privilegeJson({ ok: false, error: parsed.error }, parsed.status);
  const drawId = String(parsed.value.drawId ?? '');
  if (!/^[A-Za-z0-9_.:-]{1,100}$/.test(drawId)) return privilegeJson({ ok: false, error: 'INVALID_DRAW_ID' }, 400);
  try { return await claimReward(env.PRIVILEGE_DB, env, verification.customerId, drawId); }
  catch { return privilegeJson({ ok: false, error: 'REWARD_FAILED' }, 500); }
}

async function handlePrivilegeRewardCarted(request, verification, env) {
  if (!verification.customerId) return privilegeJson({ ok: false, error: 'LOGIN_REQUIRED' }, 401);
  if (!env.PRIVILEGE_DB) return privilegeJson({ ok: false, error: 'MISSING_D1_BINDING' }, 500);
  const parsed = await readRequestJson(request);
  if (!parsed.ok) return privilegeJson({ ok: false, error: parsed.error }, parsed.status);
  const drawId = String(parsed.value.drawId ?? '');
  if (!/^[A-Za-z0-9_.:-]{1,100}$/.test(drawId)) return privilegeJson({ ok: false, error: 'INVALID_DRAW_ID' }, 400);
  const db = env.PRIVILEGE_DB;
  const draw = await db.prepare(`SELECT d.id, d.result_json FROM privilege_draws d JOIN privilege_members m ON m.id = d.member_id WHERE d.id = ? AND m.shopline_customer_id = ? LIMIT 1`).bind(drawId, verification.customerId).first();
  if (!draw) return privilegeJson({ ok: false, error: 'DRAW_NOT_FOUND' }, 404);
  const result = safeJsonParse(draw.result_json, {});
  if (result.reward?.status === 'ready') {
    await db.prepare(`UPDATE privilege_draws SET result_json = ? WHERE id = ?`).bind(JSON.stringify({ ...result, reward: { ...result.reward, status: 'carted', cartedAt: new Date().toISOString() } }), drawId).run();
  }
  return privilegeJson({ ok: true });
}

// Wins whose reward still needs an action (never claimed, failed, or created but not yet in a cart).
async function handlePrivilegeRewards(verification, env) {
  if (!verification.customerId) return privilegeJson({ ok: true, loggedIn: false, rewards: [] });
  if (!env.PRIVILEGE_DB) return privilegeJson({ ok: false, error: 'MISSING_D1_BINDING' }, 500);
  const since = new Date(Date.now() - REWARD_RULES.validDays * 86400000).toISOString();
  const rows = (await env.PRIVILEGE_DB.prepare(`SELECT d.id, d.prize_id, d.result_json, d.created_at, p.name FROM privilege_draws d JOIN privilege_members m ON m.id = d.member_id LEFT JOIN privilege_prizes p ON p.id = d.prize_id WHERE m.shopline_customer_id = ? AND d.outcome_type = 'win' AND d.created_at > ? ORDER BY d.created_at DESC LIMIT 10`).bind(verification.customerId, since).all()).results || [];
  const rewards = [];
  for (const r of rows) {
    const rw = safeJsonParse(r.result_json, {}).reward || {};
    const status = rw.status || 'pending';
    if (status === 'carted') continue;
    if (rw.expiresAt && Date.parse(rw.expiresAt) <= Date.now()) continue;
    rewards.push({ drawId: r.id, name: r.name || '', status: status === 'creating' ? 'pending' : status, createdAt: r.created_at });
  }
  return privilegeJson({ ok: true, loggedIn: true, rewards });
}

/* ---------- Admin: overview + discount permission self-test ---------- */
// Lists the store's collections (id, title) so nobody has to hunt for an ID, and shows which are already set up.
async function handleAdminCollections(request, env) {
  if (!env.PRIVILEGE_DB) return jsonResponse({ ok: false, error: 'MISSING_D1_BINDING' }, 500);
  const sources = [
    { key: 'custom_collections', path: '/products/custom_collections.json', type: 'custom' },
    { key: 'smart_collections', path: '/products/smart_collections.json', type: 'smart' },
    { key: 'collection_listings', path: '/collection_listings.json', type: '' },
  ];
  const found = new Map(), notes = [];
  for (const src of sources) {
    try {
      const res = await shoplineGet(src.path, env);
      if (!res.response.ok) { notes.push({ source: src.key, status: res.response.status }); continue; }
      const list = Array.isArray(res.body?.[src.key]) ? res.body[src.key] : [];
      for (const c of list) {
        const id = String(c?.id ?? '');
        if (!isValidCollectionId(id) || found.has(id)) continue;
        found.set(id, { id, title: String(c.title || ''), handle: String(c.handle || ''), type: String(c.collection_type || src.type || '') });
      }
      notes.push({ source: src.key, status: res.response.status, count: list.length });
    } catch {
      notes.push({ source: src.key, error: 'REQUEST_FAILED' });
    }
  }
  const rows = (await env.PRIVILEGE_DB.prepare(`SELECT id, status FROM privilege_campaigns WHERE id LIKE 'sv_collection_%'`).all()).results || [];
  const status = new Map(rows.map((r) => [String(r.id).slice('sv_collection_'.length), r.status]));
  return jsonResponse({ ok: true, collections: [...found.values()].map((c) => ({ ...c, campaignStatus: status.get(c.id) || null })), sources: notes });
}

async function handleAdminOverview(request, env) {
  if (!env.PRIVILEGE_DB) return jsonResponse({ ok: false, error: 'MISSING_D1_BINDING' }, 500);
  const parsed = await readRequestJson(request);
  if (!parsed.ok) return jsonResponse({ ok: false, error: parsed.error }, parsed.status);
  const collectionId = String(parsed.value.collection_id ?? '');
  if (!isValidCollectionId(collectionId)) return jsonResponse({ ok: false, error: 'INVALID_COLLECTION_ID', message: COLLECTION_ID_HINT }, 400);
  const db = env.PRIVILEGE_DB, id = campaignIdFromCollection(collectionId);
  const campaign = await db.prepare(`SELECT id, name, status, starts_at, ends_at FROM privilege_campaigns WHERE id = ? LIMIT 1`).bind(id).first();
  const prizes = (await db.prepare(`SELECT id, name, status, probability_weight, stock_total, stock_awarded FROM privilege_prizes WHERE campaign_id = ? ORDER BY name`).bind(id).all()).results || [];
  const total = prizes.filter((p) => p.status === 'active').reduce((s, p) => s + Number(p.probability_weight || 0), 0);
  const counts = await db.prepare(`SELECT (SELECT COUNT(*) FROM privilege_members) AS members, (SELECT COUNT(*) FROM privilege_chances WHERE status = 'available') AS available_chances, (SELECT COUNT(*) FROM privilege_draws) AS draws`).first();
  return jsonResponse({ ok: true, campaignId: id, synced: !!campaign, campaign: campaign || null, totalActiveWeight: total, prizes: prizes.map((p) => ({ name: p.name, productId: String(p.id).split('_').pop(), status: p.status, weight: p.probability_weight, sharePercent: p.status === 'active' && total ? Math.round((p.probability_weight / total) * 10000) / 100 : 0, stockTotal: p.stock_total, stockAwarded: p.stock_awarded })), counts });
}

// Creates one throw-away rule (no code, expires in 1 hour) to prove the token may write discounts.
async function handleAdminRewardSelfTest(request, env) {
  if (!env.PRIVILEGE_DB) return jsonResponse({ ok: false, error: 'MISSING_D1_BINDING' }, 500);
  const parsed = await readRequestJson(request);
  if (!parsed.ok) return jsonResponse({ ok: false, error: parsed.error }, parsed.status);
  const collectionId = String(parsed.value.collection_id ?? '');
  if (!isValidCollectionId(collectionId)) return jsonResponse({ ok: false, error: 'INVALID_COLLECTION_ID', message: COLLECTION_ID_HINT }, 400);
  const rows = (await env.PRIVILEGE_DB.prepare(`SELECT id, config_json FROM privilege_prizes WHERE campaign_id = ? ORDER BY id`).bind(campaignIdFromCollection(collectionId)).all()).results || [];
  const row = rows.find((r) => { const c = safeJsonParse(r.config_json, {}); return c.shoplineProductId && Array.isArray(c.variantIds) && c.variantIds.length; });
  if (!row) return jsonResponse({ ok: false, error: 'NO_SYNCED_PRODUCT', message: 'Run sync-collection first.' }, 404);
  const cfg = safeJsonParse(row.config_json, {});
  const rule = await createRewardRule(env, { productId: cfg.shoplineProductId, variantId: cfg.variantIds[0], endsAt: new Date(Date.now() + 3600000).toISOString(), note: 'Privilege self-test, safe to delete', title: 'Privilege self-test (safe to delete)' });
  if (!rule.ok) return jsonResponse({ ok: false, error: 'DISCOUNT_WRITE_FAILED', step: rule.step, shoplineStatus: rule.status, shoplineError: rule.error, message: rule.message }, 502);
  return jsonResponse({ ok: true, message: 'Discount write permission works. A throw-away rule was created; it has no code and expires in 1 hour. You may delete it in Shopline admin.', priceRuleId: rule.ruleId, productId: cfg.shoplineProductId, variantId: cfg.variantIds[0] });
}

/* ---------- Operator console (served by the worker; nothing secret is in the page) ---------- */
function consolePage() {
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Privilege console</title>
<style nonce="${nonce}">body{font:14px/1.5 -apple-system,system-ui,sans-serif;margin:0;background:#f6f0e7;color:#26221e}main{max-width:860px;margin:0 auto;padding:24px}h1{font-size:22px;margin:0 0 4px}p.s{color:#857c72;margin:0 0 18px}
fieldset{border:1px solid #d9cfc0;background:#fff;margin:0 0 14px;padding:14px 16px}legend{font-weight:600;padding:0 6px}label{display:inline-block;margin:4px 12px 4px 0;font-size:12px;color:#6b6258}input{display:block;margin-top:2px;padding:7px 9px;border:1px solid #cfc4b5;font:inherit;min-width:150px}
button{padding:8px 14px;margin:6px 8px 0 0;border:0;background:#2a2f35;color:#fff;font:inherit;cursor:pointer}button.g{background:#e9dfd1;color:#26221e}pre{background:#111;color:#9fe;padding:14px;overflow:auto;min-height:140px;white-space:pre-wrap;margin:0}small{color:#857c72;display:block;margin-top:6px}</style></head><body><main>
<h1>Privilege console</h1><p class="s">Build ${WORKER_BUILD}. Runs the setup requests for you. The key is only kept in this page (never saved).</p>
<fieldset><legend>Access</legend><label>Test key<input id="key" type="password" autocomplete="off"></label><label>Collection ID<input id="col" placeholder="12277113324490119017931170"></label><label>Customer ID (for tests)<input id="cust" placeholder="2431115695"></label><label>Pick from your store<select id="colsel"><option value="">press List collections first</option></select></label></fieldset>
<fieldset><legend>1 · Check</legend><button id="b-cols">List collections</button><button id="b-ping" class="g">Check link</button><button id="b-db" class="g">Check database</button><button id="b-ov" class="g">Show campaign overview</button><button id="b-disc" class="g">Test discount permission</button><small>Link check acts as the customer above. Discount test creates a harmless 1-hour rule (no code).</small></fieldset>
<fieldset><legend>2 · Open the campaign</legend><label>Weight<input id="w" value="100" size="6"></label><label>Stock per prize<input id="st" value="5" size="6"></label><br><button id="b-launch">Launch: A + B + C in one go</button><button id="b-sync" class="g">A. Sync collection</button><button id="b-act">B. Activate all prizes</button><button id="b-open">C. Open campaign</button><button id="b-pause" class="g">Pause campaign</button><small>Run A, B, C in order. Weight 100 for every prize = equal odds. Adjust single prizes later with the same request.</small></fieldset>
<fieldset><legend>3 · Chances</legend><label>Amount<input id="amt" value="3" size="4"></label><button id="b-grant">Give chances to the customer</button><small>Adds Chances to the customer ID above (max 20 per request).</small></fieldset>
<pre id="out">Ready.</pre></main>
<script nonce="${nonce}">
const $=id=>document.getElementById(id),out=$('out');
async function api(method,path,body){const h={'X-Promotion-Test-Key':$('key').value.trim()};if($('cust').value.trim())h['X-Promotion-Test-Customer']=$('cust').value.trim();if(body)h['Content-Type']='application/json';
 try{const r=await fetch(path,{method,headers:h,body:body?JSON.stringify(body):undefined});let j;try{j=await r.json()}catch{j={error:'NON_JSON_RESPONSE'}}return{status:r.status,j}}catch(e){return{status:0,j:{error:String(e)}}}}
function show(t,res){let s=t+'  ->  HTTP '+res.status+'\\n'+JSON.stringify(res.j,null,2);if(res.j&&res.j.prizes&&res.j.campaign!==undefined){s=t+'  ->  HTTP '+res.status+'\\nCampaign: '+(res.j.campaign?res.j.campaign.status:'NOT SYNCED')+'   members: '+res.j.counts.members+'   open chances: '+res.j.counts.available_chances+'   draws: '+res.j.counts.draws+'\\n\\n'+res.j.prizes.map(p=>(p.status.padEnd(8)+String(p.weight).padStart(5)+'  '+String(p.sharePercent).padStart(6)+'%  stock '+(p.stockTotal==null?'-':p.stockAwarded+'/'+p.stockTotal)+'  '+p.name)).join('\\n')}out.textContent=s}
const NUM=/^\\d{6,40}$/,col=()=>$('col').value.trim();
async function run(t,m,p,b,need){if(need&&!NUM.test(col())){out.textContent='Collection ID must be a long number (about 26 digits). Press List collections and pick yours. A theme ID will not work.';return}out.textContent='Working...';show(t,await api(m,p,b))}
$('b-ping').onclick=()=>run('Link','GET','/api/promotion/proxy/ping');
$('b-db').onclick=()=>run('Database','GET','/api/promotion/test/database');
$('b-ov').onclick=()=>run('Overview','POST','/api/promotion/admin/overview',{collection_id:col()});
$('b-disc').onclick=()=>run('Discount permission','POST','/api/promotion/admin/reward-selftest',{collection_id:col()});
$('b-sync').onclick=()=>run('Sync','POST','/api/promotion/admin/sync-collection',{collection_id:col()});
$('b-act').onclick=()=>run('Activate prizes','POST','/api/promotion/admin/prizes',{collection_id:col(),default:{status:'active',weight:+$('w').value,stock_total:$('st').value===''?null:+$('st').value}});
$('b-open').onclick=()=>run('Open campaign','POST','/api/promotion/admin/campaign',{collection_id:col(),status:'active'});
$('b-launch').onclick=async()=>{if(!NUM.test(col())){out.textContent='Collection ID must be a long number (about 26 digits). Press List collections and pick yours. A theme ID will not work.';return}
const steps=[['A. Sync','/api/promotion/admin/sync-collection',{collection_id:col()}],['B. Activate prizes','/api/promotion/admin/prizes',{collection_id:col(),default:{status:'active',weight:+$('w').value,stock_total:$('st').value===''?null:+$('st').value}}],['C. Open campaign','/api/promotion/admin/campaign',{collection_id:col(),status:'active'}]];
let log='';for(const [t,p,b] of steps){out.textContent=log+t+' ...';const r=await api('POST',p,b);const ok=r.j&&r.j.ok;log+=t+'  ->  HTTP '+r.status+(ok?'  OK':'  FAILED '+JSON.stringify(r.j))+'\\n';out.textContent=log;if(!ok)return}
out.textContent=log+'\\nDone. Reload the Privilege page: the button should read Use 1 Chance.'};
$('b-pause').onclick=()=>run('Pause campaign','POST','/api/promotion/admin/campaign',{collection_id:col(),status:'paused'});
$('b-cols').onclick=async()=>{out.textContent='Working...';const r=await api('POST','/api/promotion/admin/collections',{});show('Collections',r);const s=$('colsel');s.innerHTML='<option value="">choose</option>';((r.j&&r.j.collections)||[]).forEach(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=c.title+'  |  '+c.id+'  |  '+(c.campaignStatus||'not set up');s.appendChild(o)})};
$('colsel').onchange=()=>{if($('colsel').value)$('col').value=$('colsel').value};
$('b-grant').onclick=()=>{const c=$('cust').value.trim();if(!/^\\d{6,20}$/.test(c)){out.textContent='Enter a real customer ID first (the same number the page link check shows).';return}if(!confirm('Give '+$('amt').value+' chances to customer '+c+'?'))return;run('Give chances','POST','/api/promotion/admin/grant-chance',{customer_id:$('cust').value.trim(),amount:+$('amt').value,idempotency_key:'console-'+Date.now()})};
</script></body></html>`;
  return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': `default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; form-action 'none'` } });
}

/* ---------- Admin: campaign / prizes / chance grants (protected by X-Promotion-Test-Key) ---------- */
function isoOrNull(value) {
  if (value === null || value === undefined || value === '') return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

async function handleAdminCampaign(request, env) {
  if (!env.PRIVILEGE_DB) return jsonResponse({ ok: false, error: 'MISSING_D1_BINDING' }, 500);
  const parsed = await readRequestJson(request);
  if (!parsed.ok) return jsonResponse({ ok: false, error: parsed.error }, parsed.status);
  const v = parsed.value, collectionId = String(v.collection_id ?? '');
  if (!isValidCollectionId(collectionId)) return jsonResponse({ ok: false, error: 'INVALID_COLLECTION_ID', message: COLLECTION_ID_HINT }, 400);
  const status = String(v.status || '');
  if (!['draft', 'scheduled', 'active', 'paused', 'ended'].includes(status)) return jsonResponse({ ok: false, error: 'INVALID_STATUS' }, 400);
  const startsAt = isoOrNull(v.starts_at), endsAt = isoOrNull(v.ends_at);
  if (startsAt === undefined || endsAt === undefined) return jsonResponse({ ok: false, error: 'INVALID_DATE' }, 400);
  if (startsAt && endsAt && startsAt >= endsAt) return jsonResponse({ ok: false, error: 'INVALID_WINDOW' }, 400);
  const id = campaignIdFromCollection(collectionId), db = env.PRIVILEGE_DB;
  if (status === 'active') {
    const row = await db.prepare(`SELECT COUNT(*) AS n FROM privilege_prizes WHERE campaign_id = ? AND status = 'active' AND probability_weight > 0`).bind(id).first();
    if (!Number(row?.n)) return jsonResponse({ ok: false, error: 'NO_ACTIVE_PRIZES', message: 'Activate at least one prize with a weight before opening the campaign.' }, 409);
  }
  const res = await db.prepare(`UPDATE privilege_campaigns SET status = ?, starts_at = ?, ends_at = ?, updated_at = ? WHERE id = ?`).bind(status, startsAt, endsAt, new Date().toISOString(), id).run();
  if (!res.meta || res.meta.changes !== 1) return jsonResponse({ ok: false, error: 'CAMPAIGN_NOT_FOUND', message: 'Run sync-collection first.' }, 404);
  return jsonResponse({ ok: true, campaignId: id, status, startsAt, endsAt });
}

async function handleAdminPrizes(request, env) {
  if (!env.PRIVILEGE_DB) return jsonResponse({ ok: false, error: 'MISSING_D1_BINDING' }, 500);
  const parsed = await readRequestJson(request, 65536);
  if (!parsed.ok) return jsonResponse({ ok: false, error: parsed.error }, parsed.status);
  const v = parsed.value, collectionId = String(v.collection_id ?? '');
  if (!isValidCollectionId(collectionId)) return jsonResponse({ ok: false, error: 'INVALID_COLLECTION_ID', message: COLLECTION_ID_HINT }, 400);
  if (v.prizes !== undefined && !Array.isArray(v.prizes)) return jsonResponse({ ok: false, error: 'INVALID_PRIZES' }, 400);
  if (v.prizes === undefined && !v.default) return jsonResponse({ ok: false, error: 'INVALID_PRIZES', message: 'Send "default" (applies to every prize) and/or "prizes" (per-product overrides).' }, 400);
  const db = env.PRIVILEGE_DB, campaignId = campaignIdFromCollection(collectionId);
  const campaign = await db.prepare(`SELECT status FROM privilege_campaigns WHERE id = ? LIMIT 1`).bind(campaignId).first();
  if (!campaign) return jsonResponse({ ok: false, error: 'CAMPAIGN_NOT_FOUND', message: 'Run sync-collection first.' }, 404);
  if (campaign.status !== 'draft' && campaign.status !== 'paused') return jsonResponse({ ok: false, error: 'CAMPAIGN_NOT_EDITABLE', campaignStatus: campaign.status, message: 'Pause the campaign before changing prizes or weights.' }, 409);
  // "default" applies to every prize synced for this collection; "prizes" then overrides single products.
  const items = [];
  if (v.default) {
    const rows = (await db.prepare(`SELECT id FROM privilege_prizes WHERE campaign_id = ?`).bind(campaignId).all()).results || [];
    const prefix = `svprize_${collectionId}_`;
    for (const r of rows) if (String(r.id).startsWith(prefix)) items.push({ ...v.default, product_id: String(r.id).slice(prefix.length) });
  }
  for (const o of v.prizes || []) {
    const i = items.findIndex((x) => x.product_id === String(o?.product_id ?? ''));
    if (i >= 0) items[i] = o; else items.push(o);
  }
  if (items.length < 1 || items.length > 100) return jsonResponse({ ok: false, error: 'INVALID_PRIZES', message: 'No prizes found for this collection. Run sync-collection first.' }, 400);
  const now = new Date().toISOString(), statements = [], summary = [];
  for (const item of items) {
    const productId = String(item?.product_id ?? '');
    const weight = Number(item?.weight), status = item?.status;
    const stock = item?.stock_total === null || item?.stock_total === undefined ? null : Number(item.stock_total);
    if (!isValidShoplineId(productId) || !['active', 'paused'].includes(status) || !Number.isSafeInteger(weight) || weight < 0 || weight > 1000000 || (status === 'active' && weight < 1) || (stock !== null && (!Number.isSafeInteger(stock) || stock < 0))) {
      return jsonResponse({ ok: false, error: 'INVALID_PRIZE_ITEM', productId }, 400);
    }
    const prizeId = `svprize_${collectionId}_${productId}`;
    const row = await db.prepare(`SELECT id, stock_awarded, config_json FROM privilege_prizes WHERE id = ? AND campaign_id = ? LIMIT 1`).bind(prizeId, campaignId).first();
    if (!row) return jsonResponse({ ok: false, error: 'PRIZE_NOT_FOUND', productId }, 404);
    if (stock !== null && stock < Number(row.stock_awarded || 0)) return jsonResponse({ ok: false, error: 'STOCK_BELOW_AWARDED', productId }, 409);
    const cfg = { ...safeJsonParse(row.config_json, {}), participationConfirmed: status === 'active', weightConfirmed: weight > 0, confirmedAt: now };
    statements.push(db.prepare(`UPDATE privilege_prizes SET status = ?, probability_weight = ?, stock_total = ?, config_json = ?, updated_at = ? WHERE id = ? AND campaign_id = ?`).bind(status, weight, stock, JSON.stringify(cfg), now, prizeId, campaignId));
    summary.push({ productId, status, weight });
  }
  await db.batch(statements);
  const total = summary.filter((p) => p.status === 'active').reduce((sum, p) => sum + p.weight, 0);
  return jsonResponse({ ok: true, campaignId, updated: summary.length, totalActiveWeight: total, prizes: summary.map((p) => ({ ...p, sharePercent: p.status === 'active' && total ? Math.round((p.weight / total) * 10000) / 100 : 0 })) });
}

async function handleAdminGrantChance(request, env) {
  if (!env.PRIVILEGE_DB) return jsonResponse({ ok: false, error: 'MISSING_D1_BINDING' }, 500);
  const parsed = await readRequestJson(request);
  if (!parsed.ok) return jsonResponse({ ok: false, error: parsed.error }, parsed.status);
  const v = parsed.value, customerId = String(v.customer_id ?? ''), amount = Number(v.amount), key = String(v.idempotency_key ?? '');
  if (!isValidShoplineId(customerId)) return jsonResponse({ ok: false, error: 'INVALID_CUSTOMER_ID' }, 400);
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > 20) return jsonResponse({ ok: false, error: 'INVALID_AMOUNT' }, 400);
  if (!/^[a-zA-Z0-9._:-]{6,100}$/.test(key)) return jsonResponse({ ok: false, error: 'INVALID_IDEMPOTENCY_KEY' }, 400);
  const db = env.PRIVILEGE_DB, ledgerKey = `grant:${key}`;
  try {
    const init = await ensureMember(db, customerId);
    if (init.blocked) return jsonResponse({ ok: false, error: 'MEMBER_NOT_ACTIVE' }, 409);
    const existing = await db.prepare(`SELECT id FROM privilege_chance_ledger WHERE idempotency_key = ? LIMIT 1`).bind(ledgerKey).first();
    if (existing) return jsonResponse({ ok: true, replayed: true, chances: await getAvailableChanceCount(db, init.member.id) });
    const now = new Date().toISOString(), note = typeof v.note === 'string' ? v.note.slice(0, 200) : 'Admin grant';
    const statements = [db.prepare(`INSERT INTO privilege_chance_ledger (id, member_id, change_amount, entry_type, source_type, source_id, idempotency_key, note, created_at) VALUES (?, ?, ?, 'grant', 'admin_grant', ?, ?, ?, ?)`).bind(newPrivilegeId('svledger'), init.member.id, amount, customerId, ledgerKey, note, now)];
    for (let i = 0; i < amount; i++) {
      statements.push(db.prepare(`INSERT INTO privilege_chances (id, member_id, source_type, source_id, status, idempotency_key, created_at) VALUES (?, ?, 'admin_grant', ?, 'available', ?, ?)`).bind(newPrivilegeId('svchance'), init.member.id, customerId, `${ledgerKey}:${i}`, now));
    }
    await db.batch(statements);
    const [available, balance] = await Promise.all([getAvailableChanceCount(db, init.member.id), getChanceBalance(db, init.member.id)]);
    if (available !== balance) return jsonResponse({ ok: false, error: 'CHANCE_BALANCE_INTEGRITY_ERROR' }, 500);
    return jsonResponse({ ok: true, replayed: false, granted: amount, chances: available });
  } catch {
    return jsonResponse({ ok: false, error: 'GRANT_FAILED' }, 500);
  }
}

async function handleStore(env) {
  const missing = getMissingSecrets(env);
  if (missing.length > 0) {
    return jsonResponse({ ok: false, error: "MISSING_ENVIRONMENT_BINDINGS", missing }, 500);
  }

  const result = await shoplineGet("/merchants/shop.json", env);
  if (!result.response || !result.response.ok || !result.isJson) {
    return shoplineErrorResponse(result);
  }

  const store = result.body?.data;
  if (!store || typeof store !== "object") {
    return jsonResponse({
      ok: false,
      error: "UNEXPECTED_SHOPLINE_RESPONSE",
      message: "The response did not contain a data object.",
    }, 502);
  }

  return jsonResponse({
    ok: true,
    service: "space-vanta-promotion",
    api: "store_information",
    apiVersion: SHOPLINE_API_VERSION,
    store: {
      id: store.id ?? null,
      name: store.name ?? null,
      domain: store.domain ?? null,
      currency: store.currency ?? null,
      language: store.language ?? null,
      timezone: store.iana_timezone ?? null,
      locationCountryCode: store.location_country_code ?? null,
      businessStatus: store.biz_store_status ?? null,
      createdAt: store.created_at ?? null,
      updatedAt: store.updated_at ?? null,
    },
    emailFields: {
      shoplineContactEmail: {
        exists: Boolean(store.email),
        masked: maskEmail(store.email),
      },
      customerCommunicationEmail: {
        exists: Boolean(store.customer_email),
        masked: maskEmail(store.customer_email),
      },
    },
    salesChannels: Array.isArray(store.sales_channels)
      ? store.sales_channels.map((channel) => ({
          handle: channel.channel_handle ?? null,
        }))
      : [],
    diagnostics: buildRequestDiagnostics(result),
  });
}

async function handleCustomers(env) {
  const missing = getMissingSecrets(env);
  if (missing.length > 0) {
    return jsonResponse({ ok: false, error: "MISSING_ENVIRONMENT_BINDINGS", missing }, 500);
  }

  const result = await shoplineGet("/v2/customers.json?limit=5", env);
  if (!result.response || !result.response.ok || !result.isJson) {
    return shoplineErrorResponse(result);
  }

  const body = result.body;
  const customers = Array.isArray(body?.customers)
    ? body.customers
    : Array.isArray(body?.data?.customers) ? body.data.customers : [];
  const safeCustomers = customers.slice(0, 5).map((customer) => ({
    id: customer.id ?? null,
    createdAt: customer.created_at ?? null,
    updatedAt: customer.updated_at ?? null,
    state: customer.state ?? null,
    emailPresent: Boolean(customer.email),
    emailVerified: typeof customer.verified_email === "boolean"
      ? customer.verified_email : null,
    acceptsMarketing: typeof customer.accepts_marketing === "boolean"
      ? customer.accepts_marketing : null,
  }));

  return jsonResponse({
    ok: true,
    service: "space-vanta-promotion",
    api: "customers",
    apiVersion: SHOPLINE_API_VERSION,
    customerCountReturned: safeCustomers.length,
    customers: safeCustomers,
    diagnostics: buildRequestDiagnostics(result),
  });
}

async function handleStorefront(env) {
  const token = env.SHOPLINE_STOREFRONT_ACCESS_TOKEN;
  if (typeof token !== "string" || !token) {
    return jsonResponse({ ok: false, error: "MISSING_STOREFRONT_ACCESS_TOKEN" }, 500);
  }

  const result = await shoplineStorefrontQuery(`
    query PromotionStorefrontConnectionTest {
      shop { id name }
    }
  `, env);
  const diagnostics = buildRequestDiagnostics(result);

  if (!result.response) {
    return jsonResponse({
      ok: false,
      error: result.error || "STOREFRONT_REQUEST_FAILED",
      diagnostics,
    }, 502);
  }
  if (!result.isJson) {
    return jsonResponse({
      ok: false,
      error: "STOREFRONT_NON_JSON_RESPONSE",
      diagnostics,
      message: "SHOPLINE returned a non-JSON response. No response body is exposed.",
    }, 502);
  }
  if (!result.response.ok) {
    return jsonResponse({
      ok: false,
      error: "STOREFRONT_API_REQUEST_FAILED",
      diagnostics,
      message: "SHOPLINE rejected the Storefront API request.",
    }, 502);
  }

  const body = result.body;
  if (
    (Array.isArray(body?.errors) && body.errors.length > 0) ||
    typeof body?.errors === "string"
  ) {
    return jsonResponse({
      ok: false,
      error: "STOREFRONT_GRAPHQL_ERROR",
      diagnostics,
      graphqlErrors: Array.isArray(body.errors)
        ? body.errors.slice(0, 3).map((item) => ({
            message: typeof item?.message === "string"
              ? item.message.slice(0, 200) : "Unknown GraphQL error.",
          }))
        : body.errors.slice(0, 200),
    }, 502);
  }

  const shop = body?.data?.shop;
  if (!shop || typeof shop !== "object") {
    return jsonResponse({ ok: false, error: "STOREFRONT_UNEXPECTED_RESPONSE", diagnostics }, 502);
  }

  return jsonResponse({
    ok: true,
    service: "space-vanta-promotion",
    api: "storefront",
    apiVersion: SHOPLINE_API_VERSION,
    connection: "connected",
    store: { id: shop.id ?? null, name: shop.name ?? null },
    diagnostics,
  });
}

async function handleConnectionReport(env) {
  const missing = getMissingSecrets(env);
  const storefrontTokenConfigured =
    typeof env.SHOPLINE_STOREFRONT_ACCESS_TOKEN === "string" &&
    env.SHOPLINE_STOREFRONT_ACCESS_TOKEN.length > 0;

  if (missing.length > 0 || !storefrontTokenConfigured) {
    return jsonResponse({
      ok: false,
      error: "MISSING_ENVIRONMENT_BINDINGS",
      missing: [
        ...missing,
        ...(!storefrontTokenConfigured ? ["SHOPLINE_STOREFRONT_ACCESS_TOKEN"] : []),
      ],
    }, 500);
  }

  const startedAt = Date.now();
  const [adminResult, storefrontResult] = await Promise.all([
    shoplineGet("/merchants/shop.json", env),
    shoplineStorefrontQuery(`
      query PromotionConnectionReport {
        shop { id name }
      }
    `, env),
  ]);

  const adminDiagnostics = buildRequestDiagnostics(adminResult);
  const storefrontDiagnostics = buildRequestDiagnostics(storefrontResult);
  const adminStore = adminResult.isJson ? adminResult.body?.data : null;
  const storefrontShop = storefrontResult.isJson
    ? storefrontResult.body?.data?.shop : null;
  const adminOk = adminDiagnostics.ok &&
    Boolean(adminStore && typeof adminStore === "object");
  const storefrontOk = storefrontDiagnostics.ok &&
    Boolean(storefrontShop && typeof storefrontShop === "object");

  return jsonResponse({
    ok: adminOk && storefrontOk,
    service: "space-vanta-promotion",
    apiVersion: SHOPLINE_API_VERSION,
    totalDurationMs: Date.now() - startedAt,
    results: {
      adminApi: {
        ...adminDiagnostics,
        store: adminOk ? {
          id: adminStore.id ?? null,
          name: adminStore.name ?? null,
          domain: adminStore.domain ?? null,
        } : null,
      },
      storefrontApi: {
        ...storefrontDiagnostics,
        store: storefrontOk ? {
          id: storefrontShop.id ?? null,
          name: storefrontShop.name ?? null,
        } : null,
      },
    },
    interpretation: {
      adminApiConnected: adminOk,
      storefrontApiConnected: storefrontOk,
      bothConnected: adminOk && storefrontOk,
      note: "This report tests server-side connectivity. It does not verify the current customer's login identity.",
    },
  });
}

async function handleDatabaseTest(env) {
  if (!env.PRIVILEGE_DB) {
    return jsonResponse({
      ok: false,
      error: "MISSING_D1_BINDING",
      message: "The PRIVILEGE_DB binding is not available.",
    }, 500);
  }

  const expectedTables = [
    "privilege_members",
    "privilege_chance_ledger",
    "privilege_chances",
    "privilege_campaigns",
    "privilege_prizes",
    "privilege_draws",
    "privilege_idempotency",
  ];

  try {
    const result = await env.PRIVILEGE_DB.prepare(`
      SELECT name
      FROM sqlite_master
      WHERE type = 'table'
        AND name LIKE 'privilege_%'
      ORDER BY name
    `).all();

    const actualTables = (result.results || [])
      .map((row) => row.name)
      .filter((name) => typeof name === "string");
    const missingTables = expectedTables.filter(
      (name) => !actualTables.includes(name)
    );

    return jsonResponse({
      ok: missingTables.length === 0,
      service: "space-vanta-promotion",
      api: "d1_database",
      databaseBinding: "PRIVILEGE_DB",
      connection: "connected",
      expectedTableCount: expectedTables.length,
      actualPrivilegeTableCount: actualTables.length,
      tables: actualTables,
      missingTables,
      schemaReady: missingTables.length === 0,
      note: "Connectivity and schema check only. No member, Chance, or draw records were created or modified.",
    });
  } catch {
    return jsonResponse({
      ok: false,
      error: "D1_QUERY_FAILED",
      databaseBinding: "PRIVILEGE_DB",
      message: "The database binding exists, but the schema query failed.",
    }, 500);
  }
}

async function handleSchemaTest(env) {
  if (!env.PRIVILEGE_DB) return jsonResponse({ ok: false, error: "MISSING_D1_BINDING" }, 500);
  try {
    const result = await env.PRIVILEGE_DB.prepare(`SELECT type, name, tbl_name, sql FROM sqlite_master WHERE (type = 'table' OR type = 'index') AND (name LIKE 'privilege_%' OR tbl_name LIKE 'privilege_%') ORDER BY type, tbl_name, name`).all();
    return jsonResponse({ ok: true, service: "space-vanta-promotion", api: "d1_schema", objects: (result.results || []).map(row => ({ type: row.type, name: row.name, table: row.tbl_name, sql: row.sql })) });
  } catch {
    return jsonResponse({ ok: false, error: "D1_SCHEMA_QUERY_FAILED" }, 500);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // Shopline App Proxy: https://spacevanta.com/apps/privilege/<suffix>  →  /api/promotion/proxy/<suffix>
    if (pathname === "/api/promotion/proxy" || pathname.startsWith("/api/promotion/proxy/")) {
      if (env.PRIVILEGE_DEBUG_LOG === "1") console.log(JSON.stringify({ evt: "proxy_hit", method: request.method, path: pathname, params: proxyParamNames(url.searchParams), testKey: request.headers.has("X-Promotion-Test-Key") }));
      const rest = pathname.slice("/api/promotion/proxy".length).replace(/\/+$/, "");
      if (rest === "/member" || (rest === "" && request.method === "GET")) {
        if (request.method !== "GET") return jsonResponse({ ok: false, error: "METHOD_NOT_ALLOWED" }, 405);
        return handlePromotionProxy(request, env, "member");
      }
      // Some proxy setups drop the suffix: a bare POST is treated as a draw.
      if (rest === "/draw" || (rest === "" && request.method === "POST")) {
        if (request.method !== "POST") return jsonResponse({ ok: false, error: "METHOD_NOT_ALLOWED" }, 405);
        return handlePromotionProxy(request, env, "draw");
      }
      if (rest === "/ping" && request.method === "GET") return handlePrivilegePing(request, env);
      if (rest === "/earn" && request.method === "GET") return handlePromotionProxy(request, env, "earn");
      if (rest === "/rewards" && request.method === "GET") return handlePromotionProxy(request, env, "rewards");
      if (rest === "/reward/claim" && request.method === "POST") return handlePromotionProxy(request, env, "rewardClaim");
      if (rest === "/reward/carted" && request.method === "POST") return handlePromotionProxy(request, env, "rewardCarted");
      if (rest === "/earn/checkin" && request.method === "POST") return handlePromotionProxy(request, env, "checkin");
      if (rest.startsWith("/campaign/")) {
        if (request.method !== "GET") return jsonResponse({ ok: false, error: "METHOD_NOT_ALLOWED" }, 405);
        return handlePromotionProxy(request, env, "campaign", decodeURIComponent(rest.slice("/campaign/".length)));
      }
      return jsonResponse({ ok: false, error: "NOT_FOUND" }, 404);
    }

    if (pathname === "/api/promotion/console" && request.method === "GET") return consolePage();
    if (pathname === "/api/promotion/health") {
      if (request.method !== "GET") return jsonResponse({ ok: false, error: "METHOD_NOT_ALLOWED" }, 405);
      return handleHealth(env);
    }

    if (PROTECTED_ROUTES.has(pathname)) {
      const allowedMethod = pathname.startsWith("/api/promotion/admin/") ? "POST" : "GET";
      if (request.method !== allowedMethod) return jsonResponse({ ok: false, error: "METHOD_NOT_ALLOWED" }, 405);
      if (!isAuthorized(request, env)) return jsonResponse({ ok: false, error: "UNAUTHORIZED" }, 401);
    }

    if (pathname === "/api/promotion/test/products" && request.method === "GET") return handleProducts(env);
    if (pathname === "/api/promotion/test/collection-products" && request.method === "GET") return handleCollectionProducts(request, env);
    if (pathname === "/api/promotion/admin/sync-collection" && request.method === "POST") return handleSyncCollection(request, env);
    if (pathname === "/api/promotion/admin/campaign" && request.method === "POST") return handleAdminCampaign(request, env);
    if (pathname === "/api/promotion/admin/collections" && request.method === "POST") return handleAdminCollections(request, env);
    if (pathname === "/api/promotion/admin/overview" && request.method === "POST") return handleAdminOverview(request, env);
    if (pathname === "/api/promotion/admin/reward-selftest" && request.method === "POST") return handleAdminRewardSelfTest(request, env);
    if (pathname === "/api/promotion/admin/prizes" && request.method === "POST") return handleAdminPrizes(request, env);
    if (pathname === "/api/promotion/admin/grant-chance" && request.method === "POST") return handleAdminGrantChance(request, env);
    if (pathname === "/api/promotion/test/store" && request.method === "GET") return handleStore(env);
    if (pathname === "/api/promotion/test/customers" && request.method === "GET") return handleCustomers(env);
    if (pathname === "/api/promotion/test/storefront" && request.method === "GET") return handleStorefront(env);
    if (pathname === "/api/promotion/test/connection-report" && request.method === "GET") return handleConnectionReport(env);
    if (pathname === "/api/promotion/test/database" && request.method === "GET") return handleDatabaseTest(env);
    if (pathname === "/api/promotion/test/schema" && request.method === "GET") return handleSchemaTest(env);

    if (request.method !== "GET" && request.method !== "POST") return jsonResponse({ ok: false, error: "METHOD_NOT_ALLOWED" }, 405);
    return jsonResponse({ ok: false, error: "NOT_FOUND" }, 404);
  },
};
