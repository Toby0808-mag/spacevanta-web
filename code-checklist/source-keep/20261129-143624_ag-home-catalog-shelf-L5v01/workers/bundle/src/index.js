/*
 * space-vanta-bundle  (Cloudflare Worker, ES module)   BUNDLE-WORKER-010  (D1 + scheduled checks + one bundle = one pool = its own codes)
 *
 * D1 (binding DB) is the source of truth. The worker decides; the storefront only displays.
 *
 * Public (CORS allow-list):
 *   GET  /                          health
 *   GET  /bundle/offer?count=N      tiers of the active cycle + code for N items (what the Bundle page reads)
 *   GET  /bundle/set?collection=ID&handle=H&count=N   the products of one bundle collection (title, image, url) for the home box and cards (010E)
 *   GET  /scene/items?collection=ID   the products of one scene collection (variant, availability) for the Shoppable Scene pages (010F; own tables)
 *   GET/POST /admin/scene              list / read-now the scene collections (010F)
 *   GET  /bundle/featured           today's set: { ok, bundle:{id,title,handle,link}, items:[{id,title,image,url}] } (010E; the Product Collection page and the home section already call it)
 *   GET  /bundle/pool?count=N       010J/K: every active set with its items in ONE answer (cacheable 60 s): items carry variantId, variants, available, mode and, when a product has several variants, options:[{id,title,available}]; each set carries unlock:{n,percent}. The Bundle box picks a set locally, no request per open
 *   GET  /admin/refresh?collection=ID   010J: run the incremental check of one bundle collection now (writes only what changed)
 *   POST /bundle/evaluate           { items:[{variantId, qty}] } -> state / percent / code / marked items / next step
 *   POST /bundle/signal             { kind, units, distinct }  anonymous counter (market comes from Cloudflare, not the browser)
 * Admin (secret ADMIN_KEY, header x-sv-admin):
 *   GET  /admin/status
 *   GET  /admin/product-probe?collection=ID|handle   what Shopline returns for one product (field names) and what /bundle/set would serve (010E)
 *   POST /admin/pool                { collections:[{id,title?,link?}] }  register + sync bundle collections from Shopline
 *   DELETE /admin/pool?id=          retire a collection and its items
 *   POST /admin/cycle               { id, name?, startsAt, endsAt?, status, tiers?:[{min,percent}] }
 *   POST /admin/sync-codes          { cycleId? }  create the missing Shopline codes (tiers + thanks) for a cycle
 *   POST /admin/theme               { themeId, templateKey?, pageUrl? }  where the worker reads the Bundle page's collections from
 *   GET  /admin/theme-scan          what the worker sees in the theme editor settings right now (no changes made)
 *   POST /admin/auto-sync           run the same job as the daily cron, now
 *   POST /admin/rule | DELETE /admin/rule?id=   low-level test routes
 *
 * Scheduled checks (Cron Triggers, all times Asia/Shanghai):
 *   every day 03:00      pool check   : products of every registered collection re-read from Shopline into D1, codes follow
 *   every Sunday 03:00   category check: also re-reads which collections the Bundle page uses (theme editor) and corrects D1
 *   the 1st of a month 03:00  full check; if bundle collections + pool are UNCHANGED vs the last confirmed month,
 *                        two extra checks run the same day (11:00 and 17:00); if still unchanged the info is confirmed and kept
 *   extra slots at 11:00 / 17:00 do nothing on other days.
 * Cron triggers to add:  0 19 * * *   0 3 * * *   0 9 * * *     (UTC)
 *
 * Daily auto-sync (Cron Trigger -> scheduled()): reads the routine collections you picked in the theme editor,
 * pulls their products into D1, retires collections that were removed, and rebuilds the Shopline codes when the pool changed.
 *
 * Rule model (009): every registered bundle collection is its OWN bundle: own product pool, own tier codes
 *   (SV-<cycle>-<key>-<units>, key B1, B2 ... kept in pool_collections.code_key), own unlock test.
 *   Items of different bundles never add up. Shopline allows ONE code per cart, so when several bundles are
 *   unlocked the worker names the best one (largest saving) as `code` and lists the rest in `others`.
 *   pool       = products of the registered bundle collections (NOT the whole store)
 *   unlocked   = at least `min_distinct` DIFFERENT products from the pool; tier = total pool units (3/4/6 -> 3/5/7%)
 *   thanks     = pool units >= thanks_min_units but fewer different products -> small thank-you code
 *   Shopline stays the executor: the codes are real Shopline price rules limited to the pool collections.
 */

const VERSION = "BUNDLE-WORKER-010K";
const SCHEMA_VER = "010K";
/* 010H: which products are Made to order / Air freight only. Built-in lists (what the Shipping worker and the theme used to hard-code) are only the starting
   point: once two Shopline collections are set (/admin/ship-groups) D1 keeps them from those collections every day, and both workers and the theme read D1. */
const LEGACY_SHIP = {
  air: ["16075695105851478577721170", "16075694914656815091701170", "16077723613104452448331170", "16077605699654477436681170", "16077605699676623362151170"],
  mto: ["16075695105851478577721170", "16077723681600121122001170", "16077723613104452448331170", "16077342851613744237041170", "16077723695180270878451170", "16077344662252838026941170", "16077344781769027162441170", "16077723668725788879401170"]
};
const DEFAULT_ORIGINS = ["https://spacevanta.com", "https://www.spacevanta.com", "https://space-206e.myshopline.com"];
const SIGNAL_KINDS = ["hint_shown", "hint_click", "unlock_shown", "thanks_shown", "apply_ok", "apply_fail", "copy_click", "explore_click", "mix_click", "keep_click"];

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(scheduledJob(env, event && event.scheduledTime ? event.scheduledTime : Date.now()).catch(() => {}));
  },
  async fetch(req, env, ctx) {
    const origin = req.headers.get("Origin") || "";
    const allowed = env.ALLOWED_ORIGINS ? String(env.ALLOWED_ORIGINS).split(",").map((s) => s.trim()) : DEFAULT_ORIGINS;
    const okOrigin = !origin || allowed.indexOf(origin) >= 0;
    const cors = {
      "Access-Control-Allow-Origin": okOrigin && origin ? origin : allowed[0],
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, x-sv-admin",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin"
    };
    const send = (body, status = 200, extra) =>
      new Response(JSON.stringify(body), { status, headers: Object.assign({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }, cors, extra || {}) });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const url = new URL(req.url);
    const path = url.pathname;
    /* browser origin check applies to the public routes; /admin/* is protected by the secret key instead (so the Cloudflare dashboard HTTP tester works) */
    if (!okOrigin && path.indexOf("/admin/") !== 0) return send({ ok: false, error: "origin-not-allowed" }, 403);

    try {
      if (path === "/" && req.method === "GET") return send({ ok: true, service: "space-vanta-bundle", version: VERSION, db: !!env.DB });

      if (path.indexOf("/admin/") === 0) {
        /* header x-sv-admin, or ?k=KEY on GET requests so the address bar works */
        const given = req.headers.get("x-sv-admin") || req.headers.get("admin_key") || req.headers.get("x-admin-key") || url.searchParams.get("k") || "";
        if (!env.ADMIN_KEY || given !== env.ADMIN_KEY) return send({ ok: false, error: "forbidden", hint: "send your real ADMIN_KEY: header name x-sv-admin, or add ?k=KEY to the address" }, 403);
        const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
        dropConfigCache();   /* an admin action may change cycles, codes or settings: read fresh next time */
        if (path === "/admin/rule" && req.method === "POST") return send(await adminCreateRule(env, body));
        if (path === "/admin/rule" && req.method === "DELETE") return send(await adminDeleteRule(env, url.searchParams.get("id")));
        if (!env.DB) return send({ ok: false, error: "no-db", hint: "bind the D1 database as DB" }, 503);
        await ensureSchema(env);
        if (path === "/admin/status" && req.method === "GET") return send(await adminStatus(env));
        if (path === "/admin/pool" && req.method === "POST") return send(await adminPool(env, body));
        if (path === "/admin/pool" && req.method === "DELETE") return send(await adminPoolRetire(env, url.searchParams.get("id")));
        if (path === "/admin/cycle" && req.method === "POST") return send(await adminCycle(env, body));
        if (path === "/admin/thanks") return send(await adminThanks(env, req.method === "GET" ? { list: true } : body));
        if (path === "/admin/combo-test") return send(await adminComboTest(env));
        if (path === "/admin/sync-codes" && req.method === "POST") return send(await adminSyncCodes(env, body));
        if (path === "/admin/theme" && req.method === "POST") return send(await adminTheme(env, body));
        /* same thing from the address bar: /admin/theme-set?k=KEY&themeId=...&pageUrl=... */
        if (path === "/admin/theme-set" && req.method === "GET") return send(await adminTheme(env, { themeId: url.searchParams.get("themeId"), templateKey: url.searchParams.get("templateKey"), pageUrl: url.searchParams.get("pageUrl") }));
        if (path === "/admin/integrity" && req.method === "GET") return send(await integrity(env));
        /* 010I: why does the cart show what it shows?  /admin/explain?k=KEY&items=VARIANT:QTY:UNITPRICEMINOR,...  (judgement + the Shopline rule behind each code) */
        if (path === "/admin/explain" && req.method === "GET") return send(await adminExplain(env, url, ctx));
        /* 010H: the three shipping classes (Regular = everything else, Made to order, Air freight only) */
        if (path === "/admin/ship-groups" && req.method === "GET") return send(await adminShipGroups(env, url));
        if (path === "/admin/ship-sync" && req.method === "GET") return send(await shipSync(env, { force: url.searchParams.get("force") === "1" }));
        /* 010H: why is this product not recognised as part of a bundle?  /admin/why?k=KEY&products=ID,ID */
        if (path === "/admin/why" && req.method === "GET") return send(await adminWhy(env, url));
        if (path === "/admin/refresh" && req.method === "GET") return send(await adminRefresh(env, url));
        if (path === "/admin/product-probe" && req.method === "GET") return send(await productProbe(env, url));
        if (path === "/admin/scene") return send(await adminScene(env, body, req.method));
        if (path === "/admin/theme-scan" && req.method === "GET") return send(await themeScan(env));
        if (path === "/admin/auto-sync" && req.method === "POST") return send(await autoSync(env, "manual"));
        if (path === "/admin/run" && (req.method === "GET" || req.method === "POST")) return send(await autoSync(env, "manual", { scope: url.searchParams.get("scope") === "pool" ? "pool" : "full" }));
        /* rehearse the schedule: /admin/schedule-test?k=KEY&at=2026-12-01T03:00:00+08:00  (writes nothing unless run=1) */
        if (path === "/admin/schedule-test" && req.method === "GET") {
          const at = Date.parse(url.searchParams.get("at") || "") || Date.now();
          if (url.searchParams.get("run") === "1") return send(await scheduledJob(env, at));
          return send({ ok: true, plan: planFor(at) });
        }
        return send({ ok: false, error: "not-found" }, 404);
      }

      if (!env.DB) return send({ ok: false, error: "no-db" }, 503);
      await ensureSchema(env);

      if (path === "/bundle/offer" && req.method === "GET") return send(await offer(env, clampInt(url.searchParams.get("count"), 0, 50), (url.searchParams.get("collection") || "").replace(/[^0-9]/g, ""), ctx));
      if (path === "/bundle/set" && req.method === "GET") { const b = await bundleSet(env, url, ctx); return send(b, 200, b.ok ? { "Cache-Control": "public, max-age=30, stale-while-revalidate=60" } : undefined); }
      if (path === "/bundle/featured" && req.method === "GET") { const b = await bundleFeatured(env, url, ctx); return send(b, 200, b.ok ? { "Cache-Control": "public, max-age=30, stale-while-revalidate=60" } : undefined); }
      if (path === "/bundle/pool" && req.method === "GET") { const b = await bundlePool(env, url, ctx); return send(b, 200, b.ok ? { "Cache-Control": "public, max-age=60, stale-while-revalidate=120" } : undefined); }
      if (path === "/ship/classes" && req.method === "GET") return send(await shipClassesPublic(env), 200, { "Cache-Control": "public, max-age=60" });
      if (path === "/scene/items" && req.method === "GET") return send(await sceneItems(env, url, ctx));
      if (path === "/bundle/evaluate" && req.method === "POST") {
        /* keep the pool fresh without a cron: a normal request starts a re-sync when the last one is older than POOL_SYNC_HOURS (default 6) */
        if (ctx && ctx.waitUntil) ctx.waitUntil(lazySync(env).catch(() => {}));
        return send(await evaluate(env, await req.json().catch(() => ({})), ctx));
      }
      if (path === "/bundle/signal" && req.method === "POST") return send(await signal(env, req, await req.json().catch(() => ({}))));
      return send({ ok: false, error: "not-found" }, 404);
    } catch (e) {
      return send({ ok: false, error: "upstream", detail: String((e && e.message) || e).slice(0, 300) }, 502);
    }
  }
};

function clampInt(v, lo, hi) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : lo;
}
const all = async (st) => ((await st.all()).results) || [];

/* ---------- config from D1 ---------- */
let schemaReady = false, schemaP = null;
/* 010G: the structure check used to run ~15 statements on every cold start. Now: one read of settings.schema_ver; the full check only when the version changed.
   Concurrent first requests share one run, and a failed check is retried by the next request instead of blocking every answer. */
async function ensureSchema(env) {
  if (schemaReady) return;
  if (!schemaP) schemaP = ensureSchemaRun(env).then(() => { schemaReady = true; }, (e) => { schemaP = null; throw e; });
  return schemaP;
}
async function ensureSchemaRun(env) {
  try {
    const row = (await all(env.DB.prepare("SELECT value FROM settings WHERE key = 'schema_ver'")))[0];
    if (row && row.value === SCHEMA_VER) return;
  } catch (e) { /* settings table missing on a brand-new database: run the full check */ }
  const have = async (table, col) => (await all(env.DB.prepare("PRAGMA table_info(" + table + ")"))).some((r) => r.name === col);
  const add = async (table, col, ddl) => { if (!(await have(table, col))) await env.DB.prepare("ALTER TABLE " + table + " ADD COLUMN " + col + " " + ddl).run(); };
  await add("pool_collections", "source", "TEXT NOT NULL DEFAULT 'manual'");
  await add("pool_collections", "role", "TEXT NOT NULL DEFAULT 'set'");
  await add("pool_collections", "missed", "INTEGER NOT NULL DEFAULT 0");
  await add("pool_collections", "last_seen", "TEXT");
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS thanks_rules (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, product_ids TEXT, min_units INTEGER, percent REAL, active INTEGER DEFAULT 1, note TEXT)").run();
  await add("codes", "scope", "TEXT");
  await add("codes", "collection_id", "TEXT");
  await add("pool_collections", "code_key", "TEXT");
  await add("pool_collections", "handle", "TEXT");
  await add("pool_collections", "min_distinct", "INTEGER");   /* older databases were created without it */
  /* one variant may belong to several bundles: key = (variant, collection) */
  const pk = (await all(env.DB.prepare("PRAGMA table_info(pool_items)"))).filter((r) => r.pk > 0).length;
  if (pk === 1) {
    await env.DB.batch([
      env.DB.prepare("CREATE TABLE pool_items_v9 (variant_id TEXT NOT NULL, product_id TEXT NOT NULL, collection_id TEXT NOT NULL, title TEXT, active INTEGER NOT NULL DEFAULT 1, synced_at TEXT, PRIMARY KEY (variant_id, collection_id))"),
      env.DB.prepare("INSERT OR IGNORE INTO pool_items_v9(variant_id, product_id, collection_id, title, active, synced_at) SELECT variant_id, product_id, collection_id, title, active, synced_at FROM pool_items"),
      env.DB.prepare("DROP TABLE pool_items"),
      env.DB.prepare("ALTER TABLE pool_items_v9 RENAME TO pool_items"),
      env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_pool_items_product ON pool_items(product_id)")
    ]);
  }
  /* 010E: what the storefront cards need (D1 held only ids and titles). Additive: nothing existing is touched. */
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS pool_products (product_id TEXT NOT NULL, collection_id TEXT NOT NULL, title TEXT, handle TEXT, image TEXT, pos INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1, synced_at TEXT, PRIMARY KEY (product_id, collection_id))").run();
  /* 010J: per product what the Bundle box needs (variant to add, how many variants, on sale) + a signature, so a check writes only what changed; and when each collection was last checked */
  await add("pool_products", "variant_id", "TEXT");
  await add("pool_products", "variants", "INTEGER NOT NULL DEFAULT 0");
  await add("pool_products", "available", "INTEGER NOT NULL DEFAULT 1");
  await add("pool_products", "sig", "TEXT");
  await add("pool_collections", "checked_at", "TEXT");
  await add("pool_items", "vtitle", "TEXT");   /* 010K: the variant's own title and whether it is on sale, for the Bundle box's variant choice */
  await add("pool_items", "available", "INTEGER NOT NULL DEFAULT 1");
  /* 010F: scene pool for the Shoppable Scene pages. Separate tables: the Bundle pool is never touched. */
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS scene_collections (collection_id TEXT PRIMARY KEY, synced_at TEXT)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS scene_items (collection_id TEXT NOT NULL, product_id TEXT NOT NULL, variant_id TEXT, title TEXT, handle TEXT, image TEXT, available INTEGER NOT NULL DEFAULT 1, lane TEXT, pos INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1, synced_at TEXT, PRIMARY KEY (collection_id, product_id))").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS sync_runs (id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT NOT NULL, trigger TEXT, ok INTEGER, summary TEXT)").run();
  /* 010H: shipping classes. Additive; seeded once from the built-in lists so nothing changes until the collections are set. */
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS ship_classes (klass TEXT NOT NULL, product_id TEXT NOT NULL, synced_at TEXT, PRIMARY KEY (klass, product_id))").run();
  {
    const seed = [];
    for (const k of Object.keys(LEGACY_SHIP)) for (const id of LEGACY_SHIP[k]) seed.push(env.DB.prepare("INSERT OR IGNORE INTO ship_classes(klass, product_id, synced_at) VALUES(?,?,'built-in')").bind(k, id));
    const have = (await all(env.DB.prepare("SELECT COUNT(*) AS n FROM ship_classes")))[0];
    if (!have || !Number(have.n)) await env.DB.batch(seed);
  }
  try { await env.DB.prepare("INSERT INTO settings(key, value) VALUES('schema_ver', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(SCHEMA_VER).run(); } catch (e) { /* checked again next cold start */ }
}

/* every active collection gets a short key (B1, B2 ...) that is part of its codes; editable in D1 */
async function ensureKeys(env) {
  const cols = await all(env.DB.prepare("SELECT collection_id, code_key FROM pool_collections WHERE active = 1 ORDER BY rowid"));
  const used = new Set((await all(env.DB.prepare("SELECT code_key FROM pool_collections WHERE code_key IS NOT NULL AND code_key <> ''"))).map((r) => r.code_key));
  let n = 1;
  for (const c of cols) {
    if (c.code_key) continue;
    while (used.has("B" + n)) n++;
    await env.DB.prepare("UPDATE pool_collections SET code_key = ? WHERE collection_id = ?").bind("B" + n, String(c.collection_id)).run();
    used.add("B" + n);
  }
}

/* 010G: the whole config in ONE D1 round trip (batch), kept 15 s in the isolate. Anything that changes codes/cycles/settings drops it. */
let cfgCache = { at: 0, v: null };
function dropConfigCache() { cfgCache = { at: 0, v: null }; }
async function loadConfig(env) {
  const t0 = Date.now();
  if (cfgCache.v && t0 - cfgCache.at < 15000) return Object.assign({}, cfgCache.v);
  const P = (q) => env.DB.prepare(q);
  const [st, cy, cd, rl, rt, cb] = (await env.DB.batch([
    P("SELECT key, value FROM settings"),
    P("SELECT * FROM cycles WHERE status = 'active' ORDER BY starts_at DESC"),
    P("SELECT code, kind, min_units, percent, collection_id, cycle_id FROM codes WHERE status = 'live'"),
    P("SELECT id, product_ids FROM thanks_rules WHERE active = 1"),
    P("SELECT code FROM codes WHERE status = 'retired' ORDER BY rowid DESC LIMIT 40"),
    P("SELECT code FROM codes WHERE kind = 'combo' LIMIT 200")
  ])).map((r) => (r && r.results) || []);
  const settings = {};
  for (const r of st) settings[r.key] = r.value;
  const now = Date.now();
  let cycle = null;
  for (const c of cy) {
    const s = Date.parse(c.starts_at), e = c.ends_at ? Date.parse(c.ends_at) : Infinity;
    if (s <= now && now < e) { cycle = c; break; }
  }
  let tiers = [], thanks = null; const rules = [];
  const byCol = new Map(), retired = [];
  if (cycle) {
    const codes = cd.filter((x) => String(x.cycle_id) === String(cycle.id));
    for (const c of codes.filter((x) => x.kind === "tier" && x.collection_id)) {
      const k = String(c.collection_id);
      if (!byCol.has(k)) byCol.set(k, []);
      byCol.get(k).push({ code: c.code, min: c.min_units, percent: c.percent });
    }
    for (const arr of byCol.values()) arr.sort((a, b) => a.min - b.min);
    const first = Array.from(byCol.values())[0];
    tiers = first ? first.slice() : [];
    const t = codes.find((c) => c.kind === "thanks");
    if (t) thanks = { code: t.code, min: t.min_units, percent: t.percent };
    /* per-product thank-you rules (only those whose code is live) */
    const ruleRows = new Map(rl.map((r) => [Number(r.id), r]));
    for (const c of codes.filter((x) => x.kind === "thanks_rule")) {
      const m = /-T(\d+)$/.exec(c.code); if (!m) continue;
      const rr = ruleRows.get(Number(m[1]));
      if (rr) rules.push({ id: Number(m[1]), code: c.code, min: c.min_units, percent: c.percent, products: new Set(String(rr.product_ids || "").split(",").filter(Boolean)) });
    }
  }
  for (const r of rt) retired.push(r.code);
  const out = {
    cycle, tiers, thanks, byCol, retired, rules, comboCodes: cb.map((r) => r.code),
    minDistinct: Math.max(1, parseInt(settings.min_distinct, 10) || 3),
    thanksMin: Math.max(1, parseInt(settings.thanks_min_units, 10) || 3),
    thanksPercent: Number(settings.thanks_percent) || 1,
    comboOn: settings.combo !== "0",   /* v12e: combined codes use whole percentages, on by default; D1 settings.combo = 0 turns them off */
    defaultLink: /^\/[^\/\\]/.test(settings.bundle_url || "") ? settings.bundle_url : "/pages/bundles"
  };
  cfgCache = { at: Date.now(), v: out };
  return Object.assign({}, out);
}
const tierFor = (tiers, units) => { let hit = null; for (const t of tiers) if (t.min <= units) hit = t; return hit; };
const nextTier = (tiers, units) => { for (const t of tiers) if (t.min > units) return { code: t.code, min: t.min, percent: t.percent, more: t.min - units }; return null; };

/* the active cycle has bundles but no per-bundle codes yet (fresh deploy, new bundle): build them in the background, at most once a minute */
/* cycles whose codes must exist now: the one running today + any active cycle that starts within 3 days (so the 1st of the month is ready) */
async function liveCycleIds(env) {
  const now = Date.now(), out = [];
  for (const c of await all(env.DB.prepare("SELECT id, starts_at, ends_at FROM cycles WHERE status = 'active' ORDER BY starts_at"))) {
    const st = Date.parse(c.starts_at), en = c.ends_at ? Date.parse(c.ends_at) : Infinity;
    if (now < en && st <= now + 3 * 864e5) out.push(c.id);
  }
  return out;
}
let lastHeal = 0;
function healCodes(env, ctx) {
  if (Date.now() - lastHeal < 60000) return;
  lastHeal = Date.now();
  const job = (async () => {
    await ensureKeys(env);
    for (const id of await liveCycleIds(env)) await adminSyncCodes(env, { cycleId: id });
    dropConfigCache();
  })().catch(() => { dropConfigCache(); });
  if (ctx && ctx.waitUntil) ctx.waitUntil(job);
}

/* ---------- GET /bundle/offer (compatible with the Bundle page) ---------- */
/* 010H passive check-in: the Bundle page asks /bundle/offer once per routine, with that routine's collection id.
   That ask is the signal. A collection D1 has never seen is registered and read at once (codes follow); a known one is re-read at most every 15 min,
   so a collection you removed from the page and put back, or re-uploaded, is calibrated the next time the page is opened (the editor preview counts).
   Only the Bundle page sends it. The active checks (daily / weekly / 1st) stay as they are. Nothing here ever retires a collection. */
const ppAt = new Map();
function passiveCheck(env, ctx, id, known) {
  if (!/^\d{5,40}$/.test(id) || !ctx || !ctx.waitUntil) return;
  const cool = known ? 15 * 60000 : 90000, now = Date.now();
  if (now - (ppAt.get(id) || 0) < cool) return;
  ppAt.set(id, now);
  ctx.waitUntil((async () => {
    const key = "pp_" + id;
    const last = (await all(env.DB.prepare("SELECT value FROM settings WHERE key = ?").bind(key)))[0];
    if (last && now - Date.parse(last.value) < cool) return;
    await env.DB.prepare("INSERT INTO settings(key, value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(key, new Date(now).toISOString()).run();
    const had = (await all(env.DB.prepare("SELECT active FROM pool_collections WHERE collection_id = ?").bind(id)))[0];
    const fresh = !had || !had.active;
    if (fresh) {
      await env.DB.prepare(
        "INSERT INTO pool_collections(collection_id, title, active, source, role, missed, last_seen) VALUES(?,NULL,1,'theme','set',0,?) ON CONFLICT(collection_id) DO UPDATE SET active = 1, missed = 0, last_seen = excluded.last_seen, source = CASE WHEN source = 'manual' THEN 'manual' ELSE 'theme' END"
      ).bind(id, new Date(now).toISOString()).run();
    }
    const r = await syncCollection(env, id);
    if (!r.ok) return;
    if (fresh) {
      await ensureKeys(env);
      for (const cid of await liveCycleIds(env)) await adminSyncCodes(env, { cycleId: cid });
    }
    dropConfigCache();
  })().catch(() => { /* best effort: the daily check is still there */ }));
}

async function offer(env, count, collectionId, ctx) {
  const cfg = await loadConfig(env);
  if (collectionId) passiveCheck(env, ctx, collectionId, cfg.byCol.has(String(collectionId)));
  if (cfg.cycle && !cfg.byCol.size) healCodes(env, ctx);
  if (collectionId && cfg.byCol.has(String(collectionId))) cfg.tiers = cfg.byCol.get(String(collectionId));
  else if (collectionId) cfg.tiers = [];
  const endsAt = cfg.cycle && cfg.cycle.ends_at ? cfg.cycle.ends_at : null;
  const tiers = cfg.tiers.map((t) => ({ code: t.code, min: t.min, percent: t.percent, endsAt }));
  const pick = tierFor(cfg.tiers, count);
  return {
    ok: true, active: tiers.length > 0, cycle: cfg.cycle ? cfg.cycle.id : null, count, tiers,
    pick: pick ? { code: pick.code, min: pick.min, percent: pick.percent } : null,
    next: nextTier(cfg.tiers, count), endsAt,
    minDistinct: cfg.minDistinct, thanks: cfg.thanks ? { code: cfg.thanks.code, percent: cfg.thanks.percent, minUnits: cfg.thanks.min } : null
  };
}

/* ---------- POST /bundle/evaluate ---------- */
async function evaluateCore(env, body, ctx) {
  const qty = new Map(), prodOf = new Map(), priceOf = new Map();
  for (const it of (Array.isArray(body.items) ? body.items : []).slice(0, 80)) {
    const v = String(it.variantId != null ? it.variantId : it.variant_id != null ? it.variant_id : it.id != null ? it.id : "");
    const q = Math.max(0, Math.min(99, parseInt(it.qty != null ? it.qty : it.quantity, 10) || 0));
    if (/^\d{5,40}$/.test(v) && q) {
      qty.set(v, (qty.get(v) || 0) + q);
      const pid = String(it.productId != null ? it.productId : it.product_id != null ? it.product_id : "");
      if (/^\d{5,40}$/.test(pid)) prodOf.set(v, pid);
      const pr = Number(it.price);
      if (pr > 0 && pr < 1e9) priceOf.set(v, pr);
    }
  }
  const ids = Array.from(qty.keys()).slice(0, 90);
  const cfgP = loadConfig(env);
  let rows = [];
  if (ids.length) {
    const ph = ids.map(() => "?").join(",");
    rows = await all(env.DB.prepare(
      "SELECT p.variant_id, p.product_id, p.collection_id, p.title, c.title AS ctitle, c.link, c.code_key, c.min_distinct FROM pool_items p JOIN pool_collections c ON c.collection_id = p.collection_id WHERE p.active = 1 AND c.active = 1 AND p.variant_id IN (" + ph + ")"
    ).bind(...ids));
  }
  const cfg = await cfgP;
  for (const r of rows) if (!prodOf.has(String(r.variant_id))) prodOf.set(String(r.variant_id), String(r.product_id));
  /* a cart line belongs to exactly ONE bundle: unique members first, shared ones go where they help most */
  const member = new Map();
  for (const r of rows) { const k = String(r.variant_id); if (!member.has(k)) member.set(k, []); member.get(k).push(r); }
  const groups = new Map();
  const grp = (r) => {
    const k = String(r.collection_id);
    if (!groups.has(k)) groups.set(k, { collectionId: k, key: r.code_key || "", title: r.ctitle, link: safeLink(r.link, cfg.defaultLink), minDistinct: Number(r.min_distinct) > 0 ? Number(r.min_distinct) : cfg.minDistinct, units: 0, products: new Map(), marked: [], value: 0 });
    return groups.get(k);
  };
  const place = (r) => {
    const g = grp(r), q = qty.get(String(r.variant_id)) || 0, pid = String(r.product_id);
    g.units += q; g.products.set(pid, (g.products.get(pid) || 0) + q);
    g.value += q * (priceOf.get(String(r.variant_id)) || 1);
    if (!priceOf.get(String(r.variant_id))) g.unpriced = true;
    g.marked.push({ variantId: String(r.variant_id), productId: pid, qty: q, title: r.title, bundleId: g.collectionId });
  };
  const shared = [];
  for (const [v, rs] of member) { if (rs.length === 1) place(rs[0]); else shared.push([v, rs]); }
  shared.sort((a, b) => (a[0] < b[0] ? -1 : 1));
  for (const [, rs] of shared) {
    /* a shared product goes to the bundle that still NEEDS another different item, then to the one closest to unlocking */
    const need = (r) => { const g = groups.get(String(r.collection_id)); const md = Number(r.min_distinct) > 0 ? Number(r.min_distinct) : cfg.minDistinct; return g ? (g.products.size >= md ? 1 : 0) : 0; };
    const have = (r) => { const g = groups.get(String(r.collection_id)); return g ? g.products.size : 0; };
    rs.sort((a, b) => need(a) - need(b) || have(b) - have(a) || String(a.code_key).localeCompare(String(b.code_key)));
    place(rs[0]);
  }
  const poolProducts = new Set(rows.map((r) => String(r.product_id)));
  const allMarked = [];
  for (const g of groups.values()) for (const m of g.marked) allMarked.push(m);
  const codesAll = [];
  for (const arr of cfg.byCol.values()) for (const t of arr) codesAll.push(t.code);
  if (cfg.thanks) codesAll.push(cfg.thanks.code);
  for (const r of cfg.rules) codesAll.push(r.code);
  for (const c of cfg.retired) if (codesAll.indexOf(c) < 0) codesAll.push(c);
  for (const c of (cfg.comboCodes || [])) if (codesAll.indexOf(c) < 0) codesAll.push(c);
  const base = {
    ok: true, cycle: cfg.cycle ? cfg.cycle.id : null, endsAt: cfg.cycle ? cfg.cycle.ends_at : null,
    units: 0, distinct: 0, minDistinct: cfg.minDistinct, marked: [], allMarked,
    bundles: [], others: [], link: cfg.defaultLink, tiers: cfg.tiers,
    maxPercent: 0, codes: codesAll, thanksMin: cfg.thanksMin, __qty: qty, __prod: prodOf
  };
  if (!cfg.cycle) return Object.assign(base, { state: "none", reason: "no-active-cycle" });
  if (!cfg.byCol.size) { healCodes(env, ctx); return Object.assign(base, { state: "none", reason: "codes-pending" }); }

  /* judge every bundle on its own */
  const list = [];
  for (const g of groups.values()) {
    const tiers = cfg.byCol.get(g.collectionId) || [];
    const distinct = g.products.size;
    const r = { collectionId: g.collectionId, key: g.key, title: g.title, link: g.link, units: g.units, distinct, minDistinct: g.minDistinct, marked: g.marked, state: "none", maxPercent: tiers.length ? tiers[tiers.length - 1].percent : 0, codes: tiers.map((t) => t.code) };
    if (!tiers.length) { list.push(r); continue; }
    const tier = tierFor(tiers, g.units);
    r.unlockPercent = tiers[0].percent;
    if (distinct >= g.minDistinct && tier) {
      Object.assign(r, { state: "unlocked", code: tier.code, percent: tier.percent, next: nextTier(tiers, g.units), saving: g.value * tier.percent / 100, tierMin: tier.min, value: g.value, priced: !g.unpriced });
    } else if (g.units >= cfg.thanksMin && distinct < g.minDistinct && cfg.thanks) {
      Object.assign(r, { state: "thanks", kind: "pool", code: cfg.thanks.code, percent: cfg.thanks.percent, needDistinct: g.minDistinct - distinct });
    } else {
      Object.assign(r, { state: "hint", needDistinct: Math.max(0, g.minDistinct - distinct) });
    }
    list.push(r);
  }
  const rank = { unlocked: 3, thanks: 2, hint: 1, none: 0 };
  list.sort((a, b) => rank[b.state] - rank[a.state] || (b.saving || 0) - (a.saving || 0) || b.distinct - a.distinct || b.units - a.units || String(a.key).localeCompare(String(b.key)));
  base.bundles = list;
  base.maxPercent = Math.max(0, ...list.map((b) => b.maxPercent || 0), ...Array.from(cfg.byCol.values()).map((a) => a[a.length - 1].percent));

  /* the same product OUTSIDE every pool bought several times still earns the thank-you */
  const outsideRepeat = () => {
    const outside = new Map();
    for (const [v, q] of qty) { const pid = prodOf.get(v); if (pid && !poolProducts.has(pid)) outside.set(pid, (outside.get(pid) || 0) + q); }
    let top = null;
    for (const [pid, q] of outside) if (!top || q > top.qty) top = { productId: pid, qty: q };
    const lowest = Array.from(cfg.byCol.values())[0][0];
    return top && top.qty >= cfg.thanksMin && cfg.thanks ? Object.assign(base, { state: "thanks", kind: "outside", code: cfg.thanks.code, percent: cfg.thanks.percent, repeat: top, unlockPercent: lowest.percent }) : null;
  };
  const top = list[0];
  /* a per-product thank-you rule (set in D1) beats the store-wide one; a bundle that is unlocked beats both */
  const ruleThanks = () => {
    if (!cfg.rules.length) return null;
    const pq = new Map();
    for (const [v, q] of qty) { const pid = prodOf.get(v); if (pid) pq.set(pid, (pq.get(pid) || 0) + q); }
    let hit = null;
    for (const r of cfg.rules) for (const [pid, q] of pq) if (r.products.has(pid) && q >= r.min && (!hit || r.percent > hit.percent || (r.percent === hit.percent && q > hit.qty))) hit = { code: r.code, percent: r.percent, productId: pid, qty: q, ruleId: r.id };
    if (!hit) return null;
    const first = (Array.from(cfg.byCol.values())[0] || [{ percent: 0 }])[0];
    return { inPool: poolProducts.has(hit.productId), extra: { state: "thanks", kind: poolProducts.has(hit.productId) ? "pool" : "outside", code: hit.code, percent: hit.percent, repeat: { productId: hit.productId, qty: hit.qty }, ruleId: hit.ruleId, unlockPercent: first.percent } };
  };
  if (!top) { const rt = ruleThanks(); if (rt) return Object.assign(base, rt.extra); }
  if (!top) return outsideRepeat() || Object.assign(base, { state: "none" });
  const lead = (extra) => Object.assign(base, {
    units: top.units, distinct: top.distinct, minDistinct: top.minDistinct, marked: top.marked, link: top.link,
    bundleId: top.collectionId, bundleKey: top.key, bundleTitle: top.title, maxPercent: top.maxPercent || base.maxPercent, tiers: cfg.byCol.get(top.collectionId) || cfg.tiers
  }, extra);
  if (top.state !== "unlocked") { const rt = ruleThanks(); if (rt) return rt.inPool ? lead(Object.assign(rt.extra, { needDistinct: top.needDistinct })) : Object.assign(base, rt.extra); }
  if (top.state === "unlocked") {
    /* one code per Shopline cart: the best bundle is applied, the others are told to check out on their own */
    const others = list.filter((b) => b !== top && b.state === "unlocked").map((b) => ({ collectionId: b.collectionId, key: b.key, title: b.title, code: b.code, percent: b.percent }));
    const unl = list.filter((b) => b.state === "unlocked");
    if (cfg.comboOn && unl.length >= 2 && unl.every((b) => b.priced)) {
      /* two or more bundles qualify: ONE combined code that gives each bundle its own saving (Shopline takes one code per order) */
      const combo = await ensureCombo(env, cfg, ctx, unl);
      if (combo && combo.live) {
        return lead({ state: "unlocked", code: combo.code, percent: combo.percent, next: top.next, others: [], combined: true,
          combo: { code: combo.code, percent: combo.percent, saving: combo.saving, bundles: combo.bundles, keys: combo.keys, live: true } });
      }
      if (combo) return lead({ state: "unlocked", code: top.code, percent: top.percent, next: top.next, others, combo: { pending: true, code: combo.code, percent: combo.percent, bundles: combo.bundles } });
    }
    return lead({ state: "unlocked", code: top.code, percent: top.percent, next: top.next, others });
  }
  if (top.state === "thanks") return lead({ state: "thanks", kind: "pool", code: top.code, percent: top.percent, needDistinct: top.needDistinct, unlockPercent: top.unlockPercent });
  { const o = outsideRepeat(); if (o) return o; }
  if (top.state === "hint") return lead({ state: "hint", needDistinct: top.needDistinct, unlockPercent: top.unlockPercent });
  return outsideRepeat() || Object.assign(base, { state: "none" });
}

/* v12d: tell the storefront which cart lines each code really covers, so every code can be shown next to its own products.
   A bundle code covers its marked lines. A thank-you code covers the lines of the repeated product; the store-wide one is created for
   any product, so the whole basket is sent as well (thanksAll) and the storefront picks the set that matches the discount it sees. */
function addCovers(r) {
  const qty = r.__qty || new Map(), prod = r.__prod || new Map();
  delete r.__qty; delete r.__prod;
  const covers = {};
  for (const b of r.bundles || []) if (b.state === "unlocked" && b.code) covers[b.code] = (b.marked || []).map((m) => String(m.variantId));
  if (r.state === "thanks" && r.code) {
    const byProd = new Map();
    for (const [v, q] of qty) { const pid = prod.get(v) || v; byProd.set(pid, (byProd.get(pid) || 0) + q); }
    let ids = [];
    if (r.repeat && r.repeat.productId) ids = [String(r.repeat.productId)];
    else for (const [pid, q] of byProd) if (q >= (r.thanksMin || 3)) ids.push(pid);
    covers[r.code] = Array.from(qty.keys()).filter((v) => ids.indexOf(prod.get(v) || v) >= 0);
    r.thanksAll = Array.from(qty.keys());
    r.thanksScope = /-THANKS$/.test(r.code) ? "all" : "products";
  }
  r.covers = covers;
  return r;
}
async function evaluate(env, body, ctx) {
  const t0 = Date.now();
  const r = await evaluateCore(env, body, ctx);
  if (r && r.ok) { addCovers(r); r.v = VERSION; r.ms = Date.now() - t0; }   /* v / ms: so a slow answer can be seen in the browser (__svBundle) */
  return r;
}
/* ---------- combined code for two or more unlocked bundles ----------
   one percentage rule over the union of the bundles' collections; the percentage is the value-weighted blend of the bundles' own
   tier percentages, rounded to the nearest WHOLE percent (Shopline accepts nothing else). The rule's quantity floor is the sum of the bundles' tier minimums, so it cannot hold when a bundle falls apart. */
async function ensureCombo(env, cfg, ctx, unl) {
  try {
    const cyc = cfg.cycle.id;
    let tv = 0, ts = 0, minQ = 0; const keys = [], cols = [];
    for (const b of unl) { tv += b.value; ts += b.value * b.percent; minQ += b.tierMin; keys.push(String(b.key || b.collectionId)); cols.push(String(b.collectionId)); }
    const pct = Math.round(ts / tv);   /* Shopline only keeps whole percentages ("value must be an integer"): the blend is rounded to the nearest whole percent */
    if (!(pct > 0) || !(minQ > 0)) return null;
    keys.sort(); cols.sort();
    const code = "SV-" + cyc + "-X-" + keys.join("-") + "-P" + pct + "-M" + minQ;
    const out = { code, percent: pct, saving: tv * pct / 100, bundles: unl.map((b) => b.collectionId), keys, live: false };
    const row = (await all(env.DB.prepare("SELECT status, synced_at, created_at FROM codes WHERE code = ?").bind(code)))[0];
    const now = new Date().toISOString();
    if (row && row.status === "live") {
      if (!row.synced_at || Date.now() - Date.parse(row.synced_at) > 36e5) await env.DB.prepare("UPDATE codes SET synced_at = ? WHERE code = ?").bind(now, code).run();
      out.live = true; return out;
    }
    if (row && Date.now() - Date.parse(row.synced_at || row.created_at || 0) < 30000) return out; /* being built (or failed a moment ago) */
    await env.DB.prepare(
      "INSERT INTO codes(code, kind, cycle_id, min_units, percent, status, created_at, synced_at, scope) VALUES(?, 'combo', ?, ?, ?, 'pending', ?, ?, ?) ON CONFLICT(code) DO UPDATE SET status = 'pending', synced_at = excluded.synced_at"
    ).bind(code, cyc, minQ, pct, now, now, cols.join(",")).run();
    const job = (async () => {
      const made = await adminCreateRule(env, { code, percent: pct, minQty: minQ, collectionIds: cols, startsAt: new Date(Date.now() - 864e5).toISOString(), endsAt: cfg.cycle.ends_at || undefined });
      const t = new Date().toISOString();
      if (made.ok) await env.DB.prepare("UPDATE codes SET status = 'live', price_rule_id = ?, last_error = NULL, synced_at = ? WHERE code = ?").bind(made.priceRuleId, t, code).run();
      else await env.DB.prepare("UPDATE codes SET status = 'failed', last_error = ?, synced_at = ? WHERE code = ?").bind(JSON.stringify(made).slice(0, 500), t, code).run();
      dropConfigCache();
      return made.ok;
    })().catch(() => { dropConfigCache(); return false; });
    if (ctx && ctx.waitUntil) ctx.waitUntil(job);
    /* 010I: wait up to 9 s (was 3.5 s) so the FIRST answer already carries the live combined code; the cart then applies it at once instead of retrying for half a minute */
    const done = await Promise.race([job, new Promise((r) => setTimeout(() => r("slow"), 9000))]);
    if (done === true) out.live = true;
    return out;
  } catch (e) { return null; }
}
/* combined codes nobody used for 14 days (or whose cycle is over) are removed from Shopline */
async function pruneCombos(env) {
  const cut = new Date(Date.now() - 14 * 864e5).toISOString(), now = new Date().toISOString();
  const old = await all(env.DB.prepare("SELECT code, price_rule_id FROM codes WHERE kind = 'combo' AND status <> 'retired' AND (synced_at < ? OR cycle_id IN (SELECT id FROM cycles WHERE ends_at IS NOT NULL AND ends_at < ?))").bind(cut, now));
  for (const o of old) {
    if (o.price_rule_id) await adminDeleteRule(env, o.price_rule_id);
    await env.DB.prepare("UPDATE codes SET status = 'retired', price_rule_id = NULL WHERE code = ?").bind(o.code).run();
  }
  return old.length;
}
/* per-product thank-you rules: GET /admin/thanks lists; POST {id?,name?,productIds:[..],minUnits,percent,active?} adds/changes; POST {id,delete:true} removes */
async function adminThanks(env, b) {
  if (b.list) return { ok: true, rules: await all(env.DB.prepare("SELECT id, name, product_ids, min_units, percent, active FROM thanks_rules ORDER BY id")), global: await getSettings(env, ["thanks_min_units", "thanks_percent"]) };
  if (b.delete && b.id) {
    const row = (await all(env.DB.prepare("SELECT 1 FROM thanks_rules WHERE id = ?").bind(Number(b.id))))[0];
    await env.DB.prepare("DELETE FROM thanks_rules WHERE id = ?").bind(Number(b.id)).run();
    return { ok: true, deleted: !!row, note: "run /admin/run to retire its code in Shopline" };
  }
  const ids = (Array.isArray(b.productIds) ? b.productIds : String(b.productIds || "").split(",")).map((x) => String(x).trim()).filter((x) => /^\d{1,40}$/.test(x));
  const min = parseInt(b.minUnits, 10), pct = Number(b.percent);
  if (!ids.length || !(min >= 2 && min <= 30) || !(pct > 0 && pct <= 15)) return { ok: false, error: "need productIds:[..], minUnits 2-30, percent >0 and <=15" };
  const csv = Array.from(new Set(ids)).sort().join(",");
  if (b.id) await env.DB.prepare("UPDATE thanks_rules SET name = COALESCE(?, name), product_ids = ?, min_units = ?, percent = ?, active = ? WHERE id = ?").bind(b.name || null, csv, min, pct, b.active === false || b.active === 0 ? 0 : 1, Number(b.id)).run();
  else await env.DB.prepare("INSERT INTO thanks_rules(name, product_ids, min_units, percent, active) VALUES(?,?,?,?,1)").bind(b.name || null, csv, min, pct).run();
  const rules = await all(env.DB.prepare("SELECT id, name, product_ids, min_units, percent, active FROM thanks_rules ORDER BY id"));
  return { ok: true, rules, note: "run /admin/run (or wait for the next scheduled check) to create its code in Shopline" };
}

/* ---------- 010I: GET /admin/explain ----------
   Runs the SAME judgement as /bundle/evaluate for a basket you type in, then asks Shopline what each code really covers, so a cart that
   shows "not applied yet" can be traced to one side: the judgement (D1) or the Shopline rule.
   items = VARIANT_ID:QTY[:UNIT_PRICE_IN_MINOR_UNITS],...   (no price = every unit weighs the same)
   NOTE: like a real cart, this builds the combined code when it does not exist yet. */
async function adminExplain(env, url, ctx) {
  const items = String(url.searchParams.get("items") || "").split(",").map((x) => x.trim()).filter(Boolean).map((x) => {
    const p = x.split(":");
    return { variantId: p[0], qty: parseInt(p[1], 10) || 1, price: Number(p[2]) > 0 ? Number(p[2]) : 100 };
  });
  if (!items.length) return { ok: false, error: "items required", example: "/admin/explain?k=KEY&items=VARIANT_ID:1:2300,VARIANT_ID:1:1500,VARIANT_ID:1:900" };
  const r = await evaluate(env, { items }, ctx);
  if (!r || !r.ok) return { ok: false, answer: r };
  const pool = await all(env.DB.prepare("SELECT variant_id, collection_id FROM pool_items WHERE active = 1 AND variant_id IN (" + items.map(() => "?").join(",") + ")").bind(...items.map((i) => i.variantId)));
  const colsOf = new Map();
  for (const p of pool) { const k = String(p.variant_id); if (!colsOf.has(k)) colsOf.set(k, []); colsOf.get(k).push(String(p.collection_id)); }
  const wanted = [];
  if (r.code) wanted.push(r.code);
  for (const b of r.bundles || []) if (b.state === "unlocked" && b.code && wanted.indexOf(b.code) < 0) wanted.push(b.code);
  const rules = [];
  for (const code of wanted) {
    const row = (await all(env.DB.prepare("SELECT code, kind, collection_id, scope, min_units, percent, status, price_rule_id, last_error, synced_at FROM codes WHERE code = ?").bind(code)))[0] || null;
    const out = { code, d1: row, shopline: null, reaches: [] };
    if (row && row.price_rule_id) {
      const got = await sl(env, "GET", "/sales/price_rules/" + encodeURIComponent(row.price_rule_id) + ".json");
      const pr = got.ok && got.json && got.json.price_rule;
      out.shopline = pr ? {
        found: true, value: pr.value, value_type: pr.value_type, target_selection: pr.target_selection, allocation_method: pr.allocation_method,
        entitled_collection_ids: pr.entitled_collection_ids, entitled_product_ids: pr.entitled_product_ids, prerequisite_quantity_range: pr.prerequisite_quantity_range,
        starts_at: pr.starts_at, ends_at: pr.ends_at
      } : { found: false, status: got.status, text: String(got.text || "").slice(0, 200) };
      const ent = ((pr && pr.entitled_collection_ids) || []).map(String);
      out.reaches = items.map((i) => ({ variantId: i.variantId, collections: colsOf.get(i.variantId) || [], covered: ent.length ? (colsOf.get(i.variantId) || []).some((c) => ent.indexOf(c) >= 0) : null }));
    }
    rules.push(out);
  }
  const bad = rules.filter((x) => !x.d1 || x.d1.status !== "live" || (x.shopline && !x.shopline.found) || x.reaches.some((y) => y.collections.length && y.covered === false));
  return {
    ok: true,
    answer: { state: r.state, code: r.code, percent: r.percent, combined: !!r.combined, combo: r.combo || null, others: r.others || [], ms: r.ms,
      bundles: (r.bundles || []).map((b) => ({ key: b.key, title: b.title, collectionId: b.collectionId, state: b.state, code: b.code, percent: b.percent, units: b.units, distinct: b.distinct, marked: (b.marked || []).map((m) => m.variantId) })) },
    rules,
    verdict: !rules.length ? "no code is applied for this basket" : bad.length ? "CHECK: " + bad.map((x) => x.code).join(", ") + " is not live in D1, is missing in Shopline, or does not reach every marked line (see rules[].reaches)" : "every code is live in D1 and its Shopline rule reaches every marked line: if the cart still shows 'not applied yet', it is only waiting for Shopline to calculate"
  };
}
/* GET /admin/combo-test: creates a throw-away combined rule, reads it back, deletes it */
async function adminComboTest(env) {
  const cols = (await all(env.DB.prepare("SELECT collection_id FROM pool_collections WHERE active = 1 ORDER BY code_key LIMIT 2"))).map((r) => String(r.collection_id));
  if (cols.length < 2) return { ok: false, error: "needs two active bundle collections" };
  const code = "SV-TEST-X-" + Date.now().toString(36).toUpperCase();
  const made = await adminCreateRule(env, { code, percent: 4, minQty: 7, collectionIds: cols, startsAt: new Date(Date.now() - 864e5).toISOString() });
  if (!made.ok) return { ok: false, step: "create", made };
  const back = await sl(env, "GET", "/sales/price_rules/" + encodeURIComponent(made.priceRuleId) + ".json");
  const pr = back.json && (back.json.price_rule || back.json);
  const del = await adminDeleteRule(env, made.priceRuleId);
  const val = pr ? Math.abs(Number(pr.value)) : null;
  return { ok: !!pr && Math.abs(val - 4) < 0.001 && (pr.entitled_collection_ids || []).length === 2, valueStored: val, collections: pr && pr.entitled_collection_ids, minQty: pr && pr.prerequisite_quantity_range, deleted: del.ok, note: "ok=true means Shopline keeps decimal percentages and two collections on one rule" };
}
function safeLink(l, fallback) { return typeof l === "string" && /^\/[^\/\\]/.test(l) ? l : fallback; }

/* ---------- POST /bundle/signal (anonymous counters, no identifiers) ---------- */
async function signal(env, req, b) {
  const kind = String(b.kind || "");
  if (SIGNAL_KINDS.indexOf(kind) < 0) return { ok: false, error: "bad-kind" };
  const market = String((req.cf && req.cf.country) || req.headers.get("CF-IPCountry") || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2);
  const day = new Date().toISOString().slice(0, 10);
  await env.DB.prepare(
    "INSERT INTO signals(day, kind, market, units, distinct_n, n) VALUES(?,?,?,?,?,1) ON CONFLICT(day, kind, market, units, distinct_n) DO UPDATE SET n = n + 1"
  ).bind(day, kind, market, clampInt(b.units, 0, 20), clampInt(b.distinct, 0, 20)).run();
  return { ok: true };
}

/* ---------- Shopline Admin API ---------- */
function slBase(env) {
  return "https://" + (env.SHOPLINE_HANDLE || "space-206e") + ".myshopline.com/admin/openapi/" + (env.SHOPLINE_API_VERSION || "v20260901");
}
async function sl(env, method, path, body) {
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), Number(env.SHOPLINE_TIMEOUT_MS) || 8000);
  try {
    const res = await fetch(slBase(env) + path, {
      method,
      headers: { "Content-Type": "application/json; charset=utf-8", Authorization: "Bearer " + env.SHOPLINE_ACCESS_TOKEN },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctl.signal
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch (e) { /* keep text */ }
    return { status: res.status, ok: res.ok, json, text: json ? undefined : text.slice(0, 300), link: res.headers.get("link") || "", traceId: res.headers.get("traceId") };
  } catch (e) {
    return { status: 0, ok: false, json: null, text: "upstream " + (ctl.signal.aborted ? "timeout" : "error") + ": " + String((e && e.message) || e).slice(0, 120), link: "" };   /* 010J: callers already treat !ok as a failed read */
  } finally { clearTimeout(to); }
}

/* register collections and pull their products into D1 */
async function adminPool(env, body) {
  const cols = (Array.isArray(body.collections) ? body.collections : []).slice(0, 40);
  if (!cols.length) return { ok: false, error: "need collections:[{id,title?,link?}]" };
  const out = [];
  for (const c of cols) {
    const id = String(c.id || "").trim();
    if (!/^\d{5,40}$/.test(id)) { out.push({ id, ok: false, error: "bad id" }); continue; }
    await env.DB.prepare(
      "INSERT INTO pool_collections(collection_id, title, link, active, source) VALUES(?,?,?,1,'manual') ON CONFLICT(collection_id) DO UPDATE SET title = COALESCE(excluded.title, title), link = COALESCE(excluded.link, link), active = 1"
    ).bind(id, c.title || null, c.link || null).run();
    out.push(Object.assign({ id }, await syncCollection(env, id)));
  }
  await ensureKeys(env);
  return { ok: out.every((o) => o.ok), collections: out };
}
async function syncCollection(env, id) {
  const stamp = new Date().toISOString();
  let path = "/products/collections/" + encodeURIComponent(id) + "/products.json?limit=250";
  let pages = 0, products = 0, variants = 0;
  const skipped = { onDemand: [], inactive: [] };
  let pos = 0;
  while (path && pages < 20) {
    const r = await sl(env, "GET", path);
    if (!r.ok) return { ok: false, step: "shopline-products", status: r.status, detail: r.json || r.text, pages };
    const list = (r.json && r.json.products) || [];
    const stmts = [];
    for (const p of list) {
      if (p.status && p.status !== "active") { skipped.inactive.push(String(p.title || p.id).slice(0, 40)); continue; }
      stmts.push(productStmt(env, id, p, pos++, stamp));
      /* v12c: Made to order and air-only products can join a bundle; shipping is still worked out per lane */
      products++;
      for (const v of p.variants || []) {
        const title = String(p.title || "") + (v.title && !/^default/i.test(v.title) ? " · " + v.title : "");
        stmts.push(env.DB.prepare(
          "INSERT INTO pool_items(variant_id, product_id, collection_id, title, active, synced_at, vtitle, available) VALUES(?,?,?,?,1,?,?,?) ON CONFLICT(variant_id, collection_id) DO UPDATE SET product_id = excluded.product_id, title = excluded.title, active = 1, synced_at = excluded.synced_at, vtitle = excluded.vtitle, available = excluded.available"
        ).bind(String(v.id), String(p.id), id, title, stamp, String(v.title || ""), variantSellable(v) ? 1 : 0));
        variants++;
      }
    }
    for (let i = 0; i < stmts.length; i += 40) await env.DB.batch(stmts.slice(i, i + 40));
    pages++;
    const m = /<([^>]*page_info=[^>]*)>;\s*rel="next"/i.exec(r.link || "");
    const pi = m && /[?&]page_info=([^&]+)/.exec(m[1]);
    path = pi ? "/products/collections/" + encodeURIComponent(id) + "/products.json?limit=250&page_info=" + pi[1] : "";
  }
  await env.DB.prepare("UPDATE pool_items SET active = 0 WHERE collection_id = ? AND (synced_at IS NULL OR synced_at <> ?)").bind(id, stamp).run();
  await env.DB.prepare("UPDATE pool_products SET active = 0 WHERE collection_id = ? AND (synced_at IS NULL OR synced_at <> ?)").bind(id, stamp).run();
  await env.DB.prepare("UPDATE pool_collections SET checked_at = ? WHERE collection_id = ?").bind(new Date().toISOString(), id).run();
  return { ok: true, products, variants, pages, skipped };
}
/* ---------- 010E: product cards for the storefront (home box, Scene deck) ---------- */
/* Shopline's product JSON is read defensively: field names differ between API versions. /admin/product-probe shows what it really returns. */
const httpsUrl = (u) => {
  const t = typeof u === "string" ? u.trim() : "";
  if (/^https:\/\//i.test(t)) return t;
  if (/^\/\/[a-z0-9]/i.test(t)) return "https:" + t;
  return "";
};
function imageOf(p) {
  const pick = (o) => (o && typeof o === "object" ? httpsUrl(o.src || o.url || o.image_url || o.original_src || o.preview_image) : httpsUrl(o));
  const list = [p.image, p.featured_image, p.featured_media, p.cover_image];
  for (const a of [p.images, p.media, p.medias]) if (Array.isArray(a)) list.push(...a.slice(0, 3));
  for (const v of (p.variants || []).slice(0, 3)) list.push(v && (v.image || v.featured_image));
  for (const c of list) { const u = pick(c); if (u) return u; }
  return "";
}
function handleOfProduct(p) { return String(p.handle || p.product_handle || p.url_handle || "").replace(/[^a-zA-Z0-9\-_%.]/g, "") || slugify(p.title); }
/* 010J: is this variant on sale?  Shopline's field names are read defensively (/admin/product-probe shows the real ones: firstVariantSample). Unknown = on sale; the cart stays the final check. */
function variantSellable(v) {
  if (!v || typeof v !== "object") return true;
  if (v.available === false || v.is_available === false) return false;
  if (v.available === true || v.is_available === true) return true;
  const tracked = v.inventory_tracker === true || v.inventory_tracker === "true" || v.inventory_tracker === 1;
  const qty = Number(v.inventory_quantity), pol = String(v.inventory_policy || "").toLowerCase();
  if (tracked && Number.isFinite(qty) && qty <= 0 && pol === "deny") return false;   /* "deny" is the value Shopline returns (confirmed with /admin/product-probe) */
  return true;
}
function variantInfo(p) {
  const vs = Array.isArray(p.variants) ? p.variants : [];
  const pick = vs.find(variantSellable) || vs[0] || null;
  return { vid: pick && pick.id != null ? String(pick.id) : "", n: vs.length, ok: vs.length ? vs.some(variantSellable) : true };
}
function hash32(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16); }
function sigOf(p, pos, vi) {
  const vs = (Array.isArray(p.variants) ? p.variants : []).map((v) => String(v.id) + ":" + String(v.title || "") + ":" + (variantSellable(v) ? 1 : 0)).join(",");
  return hash32([String(p.title || ""), handleOfProduct(p), imageOf(p), pos, vi.vid, vs, "k"].join("|"));
}
function productStmt(env, collectionId, p, pos, stamp) {
  const vi = variantInfo(p);
  return env.DB.prepare(
    "INSERT INTO pool_products(product_id, collection_id, title, handle, image, pos, active, synced_at, variant_id, variants, available, sig) VALUES(?,?,?,?,?,?,1,?,?,?,?,?) ON CONFLICT(product_id, collection_id) DO UPDATE SET title = excluded.title, handle = excluded.handle, image = CASE WHEN excluded.image <> '' THEN excluded.image ELSE image END, pos = excluded.pos, active = 1, synced_at = excluded.synced_at, variant_id = excluded.variant_id, variants = excluded.variants, available = excluded.available, sig = excluded.sig"
  ).bind(String(p.id), String(collectionId), String(p.title || "").slice(0, 200), handleOfProduct(p), imageOf(p), pos, stamp, vi.vid, vi.n, vi.ok ? 1 : 0, sigOf(p, pos, vi));
}

/* find the bundle collection by id or by handle (the theme editor stores a handle, the storefront knows the id) */
async function findBundleCollection(env, id, handle) {
  const known = await all(env.DB.prepare("SELECT collection_id, title, handle, link, code_key, active FROM pool_collections"));
  if (id) { const k = known.find((c) => String(c.collection_id) === id); return k ? { id, title: k.title, handle: k.handle || slugify(k.title), link: k.link, registered: true } : { id, title: null, handle: handle || null, link: null, registered: false }; }
  if (handle) {
    for (const k of known) if ((k.handle && k.handle === handle) || slugify(k.title) === handle) return { id: String(k.collection_id), title: k.title, handle, link: k.link, registered: true };
    const r = await resolveCollection(env, handle, known, []).catch(() => null);
    if (r && r.id) return { id: r.id, title: r.title || null, handle, link: null, registered: false };
  }
  return null;
}

const lastProductRefresh = new Map();
async function refreshProducts(env, id) {
  const stamp = new Date().toISOString();
  let path = "/products/collections/" + encodeURIComponent(id) + "/products.json?limit=60", pages = 0, pos = 0, n = 0;
  while (path && pages < 4) {
    const r = await sl(env, "GET", path);
    if (!r.ok) return { ok: false, status: r.status, detail: r.json || r.text };
    const list = (r.json && r.json.products) || [];
    const stmts = [];
    for (const p of list) { if (p.status && p.status !== "active") continue; stmts.push(productStmt(env, id, p, pos++, stamp)); n++; }
    for (let i = 0; i < stmts.length; i += 40) await env.DB.batch(stmts.slice(i, i + 40));
    pages++;
    const m = /<([^>]*page_info=[^>]*)>;\s*rel="next"/i.exec(r.link || "");
    const pi = m && /[?&]page_info=([^&]+)/.exec(m[1]);
    path = pi ? "/products/collections/" + encodeURIComponent(id) + "/products.json?limit=60&page_info=" + pi[1] : "";
  }
  await env.DB.prepare("UPDATE pool_products SET active = 0 WHERE collection_id = ? AND (synced_at IS NULL OR synced_at <> ?)").bind(String(id), stamp).run();
  return { ok: true, products: n };
}

/* ---------- 010J: fresh without waiting ----------
   Every answer comes from D1 (fast, never waits on Shopline). A request that finds a collection not checked for POOL_FRESH_MIN minutes (default 10) starts ONE background check:
   Shopline is read, compared with D1 product by product (signature), and only what changed is written. If Shopline fails or answers empty, the last good data stays.
   Three failures in a row pause checks for 5 minutes. The daily / weekly / monthly checks stay as they are and also count as a check. */
const freshMs = (env) => Math.max(60000, (Number(env.POOL_FRESH_MIN) || 10) * 60000);
const refreshing = new Set();
let slFail = 0, slPauseUntil = 0;

async function refreshPoolDiff(env, id) {
  const t0 = Date.now(), stamp = new Date().toISOString();
  const fresh = [];
  let path = "/products/collections/" + encodeURIComponent(id) + "/products.json?limit=250", pages = 0;
  while (path && pages < 20) {
    const r = await sl(env, "GET", path);
    if (!r.ok) return { ok: false, step: "shopline-products", status: r.status, pages };   /* nothing written */
    for (const p of (r.json && r.json.products) || []) { if (p.status && p.status !== "active") continue; fresh.push(p); }
    pages++;
    const m = /<([^>]*page_info=[^>]*)>;\s*rel="next"/i.exec(r.link || "");
    const pi = m && /[?&]page_info=([^&]+)/.exec(m[1]);
    path = pi ? "/products/collections/" + encodeURIComponent(id) + "/products.json?limit=250&page_info=" + pi[1] : "";
  }
  const old = await all(env.DB.prepare("SELECT product_id, sig FROM pool_products WHERE collection_id = ? AND active = 1").bind(id));
  if (!fresh.length && old.length) return { ok: false, error: "empty-answer-kept-previous", pages };   /* a sudden empty list is far more likely a failure than a decision */
  const oldSig = new Map(old.map((r) => [String(r.product_id), r.sig || ""]));
  const stmts = [], seen = new Set(), changed = [], removed = [];
  fresh.forEach((p, i) => {
    const pid = String(p.id), vi = variantInfo(p);
    seen.add(pid);
    if (oldSig.get(pid) === sigOf(p, i, vi)) return;
    changed.push(pid);
    stmts.push(productStmt(env, id, p, i, stamp));
    const vids = [];
    for (const v of p.variants || []) {
      vids.push(String(v.id));
      const title = String(p.title || "") + (v.title && !/^default/i.test(v.title) ? " · " + v.title : "");
      stmts.push(env.DB.prepare(
        "INSERT INTO pool_items(variant_id, product_id, collection_id, title, active, synced_at, vtitle, available) VALUES(?,?,?,?,1,?,?,?) ON CONFLICT(variant_id, collection_id) DO UPDATE SET product_id = excluded.product_id, title = excluded.title, active = 1, synced_at = excluded.synced_at, vtitle = excluded.vtitle, available = excluded.available"
      ).bind(String(v.id), pid, id, title, stamp, String(v.title || ""), variantSellable(v) ? 1 : 0));
    }
    if (vids.length && vids.length <= 90) stmts.push(env.DB.prepare("UPDATE pool_items SET active = 0 WHERE collection_id = ? AND product_id = ? AND variant_id NOT IN (" + vids.map(() => "?").join(",") + ")").bind(id, pid, ...vids));
  });
  for (const pid of oldSig.keys()) {
    if (seen.has(pid)) continue;
    removed.push(pid);
    stmts.push(env.DB.prepare("UPDATE pool_products SET active = 0 WHERE collection_id = ? AND product_id = ?").bind(id, pid));
    stmts.push(env.DB.prepare("UPDATE pool_items SET active = 0 WHERE collection_id = ? AND product_id = ?").bind(id, pid));
  }
  for (let i = 0; i < stmts.length; i += 40) await env.DB.batch(stmts.slice(i, i + 40));
  await env.DB.prepare("UPDATE pool_collections SET checked_at = ? WHERE collection_id = ?").bind(new Date().toISOString(), id).run();
  return { ok: true, products: fresh.length, changed: changed.length, removed: removed.length, changedIds: changed.slice(0, 10), removedIds: removed.slice(0, 10), pages, ms: Date.now() - t0 };
}

/* start the background check for collections that are stale; at most one per collection at a time (also across isolates: the claim is one atomic D1 update) */
function ensureFresh(env, ctx, ids) {
  if (!ctx || !ctx.waitUntil || Date.now() < slPauseUntil) return;
  const fm = freshMs(env);
  for (const id of ids) {
    if (refreshing.has(id)) continue;
    refreshing.add(id);
    ctx.waitUntil((async () => {
      try {
        const now = Date.now();
        const claim = await env.DB.prepare("UPDATE pool_collections SET checked_at = ? WHERE collection_id = ? AND active = 1 AND (checked_at IS NULL OR checked_at < ?)").bind(new Date(now).toISOString(), id, new Date(now - fm).toISOString()).run();
        if (!claim.meta || !claim.meta.changes) return;
        const r = await refreshPoolDiff(env, id);
        if (r.ok) slFail = 0;
        else {
          slFail++; if (slFail >= 3) { slPauseUntil = Date.now() + 5 * 60000; slFail = 0; }
          await env.DB.prepare("UPDATE pool_collections SET checked_at = ? WHERE collection_id = ?").bind(new Date(Date.now() - fm + 120000).toISOString(), id).run();   /* try again in 2 minutes */
        }
      } catch (e) { /* the next request tries again */ } finally { refreshing.delete(id); }
    })());
  }
}

/* cards of several collections in 2-3 D1 reads: { id, title, image, url, variantId, variants, available, mode } */
async function cardsMany(env, cols, count) {
  const out = new Map(), ids = cols.map((c) => String(c.id));
  if (!ids.length) return out;
  const ph = ids.map(() => "?").join(",");
  const rows = await all(env.DB.prepare("SELECT collection_id, product_id, title, handle, image, variant_id, variants, available FROM pool_products WHERE active = 1 AND collection_id IN (" + ph + ") ORDER BY collection_id, pos, rowid").bind(...ids));
  const mto = new Set((await all(env.DB.prepare("SELECT product_id FROM ship_classes WHERE klass = 'mto'"))).map((r) => String(r.product_id)));
  let fb = null;
  if (rows.some((r) => !r.variant_id)) {   /* rows written before 010J: take the first variant from pool_items until the first check fills the new columns */
    fb = new Map();
    for (const r of await all(env.DB.prepare("SELECT p.collection_id, p.product_id, p.variant_id, g.n FROM pool_items p JOIN (SELECT collection_id, product_id, MIN(rowid) AS r, COUNT(*) AS n FROM pool_items WHERE active = 1 AND collection_id IN (" + ph + ") GROUP BY collection_id, product_id) g ON p.rowid = g.r").bind(...ids))) fb.set(String(r.collection_id) + ":" + String(r.product_id), r);
  }
  const opt = new Map();   /* 010K: every variant of the products that have more than one */
  for (const r of await all(env.DB.prepare("SELECT collection_id, product_id, variant_id, vtitle, available FROM pool_items WHERE active = 1 AND collection_id IN (" + ph + ") ORDER BY rowid").bind(...ids))) {
    const k = String(r.collection_id) + ":" + String(r.product_id);
    if (!opt.has(k)) opt.set(k, []);
    opt.get(k).push({ id: String(r.variant_id), title: r.vtitle && !/^default/i.test(r.vtitle) ? String(r.vtitle) : "", available: r.available !== 0 });
  }
  const by = new Map(ids.map((id) => [id, []]));
  for (const r of rows) { const g = by.get(String(r.collection_id)); if (g) g.push(r); }
  for (const id of ids) {
    const list = by.get(id);
    const items = list.slice(0, count).map((r) => {
      const f = fb && fb.get(id + ":" + r.product_id), o = opt.get(id + ":" + r.product_id);
      return { id: String(r.product_id), title: r.title || "", image: r.image || "", url: r.handle ? "/products/" + r.handle : "",
        variantId: r.variant_id ? String(r.variant_id) : (f && f.variant_id ? String(f.variant_id) : ""), variants: Number(r.variants) || (f ? Number(f.n) : (o ? o.length : 0)),
        available: r.available !== 0, mode: mto.has(String(r.product_id)) ? "ondemand" : "regular", options: o && o.length > 1 ? o.slice(0, 8) : undefined };
    });
    out.set(id, { items, total: list.length, missingImage: items.filter((i) => !i.image).length });
  }
  return out;
}

async function cardsOf(env, col, count, ctx) {
  const id = String(col.id);
  let c = (await cardsMany(env, [col], count)).get(id) || { items: [], total: 0, missingImage: 0 }, refreshed = null;
  if (!c.total && Date.now() - (lastProductRefresh.get(id) || 0) > 60000) {
    /* a collection D1 has never read: the first answer waits for one read (at most once a minute per collection, 8 s at most) */
    lastProductRefresh.set(id, Date.now());
    refreshed = await refreshPoolDiff(env, id).catch((e) => ({ ok: false, detail: String((e && e.message) || e).slice(0, 120) }));
    if (refreshed.ok) c = (await cardsMany(env, [col], count)).get(id) || c;
  } else ensureFresh(env, ctx, [id]);
  return { items: c.items, total: c.total, missingImage: c.missingImage, refreshed: refreshed ? { ok: refreshed.ok, status: refreshed.status } : undefined };
}

/* GET /bundle/pool?count=N : every active set with its items, one answer, D1 only (the Bundle box picks a set locally; an open costs no request) */
async function bundlePool(env, url, ctx) {
  const count = clampInt(url.searchParams.get("count"), 0, 12) || 12;
  const cols = await all(env.DB.prepare("SELECT collection_id, title, handle, link, checked_at, min_distinct FROM pool_collections WHERE active = 1 AND COALESCE(role,'set') <> 'options' ORDER BY code_key, rowid"));
  if (!cols.length) return { ok: false, error: "no-bundles" };
  const dflt = safeLink((await getSettings(env, ["bundle_url"])).bundle_url, "/pages/bundles");
  const list = cols.slice(0, 16).map((c) => ({ id: String(c.collection_id), title: c.title, handle: c.handle || slugify(c.title), link: safeLink(c.link, dflt), checkedAt: c.checked_at || null, md: Number(c.min_distinct) || 0 }));
  const m = await cardsMany(env, list, count);
  const cfg = await loadConfig(env).catch(() => null);   /* the same discount tiers the cart uses: how many different pieces unlock what */
  const cutoff = new Date(Date.now() - freshMs(env)).toISOString();
  ensureFresh(env, ctx, list.filter((l) => !l.checkedAt || l.checkedAt < cutoff).sort((a, b) => String(a.checkedAt || "").localeCompare(String(b.checkedAt || ""))).slice(0, 2).map((l) => l.id));   /* at most two background checks per request */
  const sets = list.map((l) => { const tiers = cfg && cfg.byCol && cfg.byCol.get(l.id); return { id: l.id, title: l.title, handle: l.handle, link: l.link, unlock: tiers && tiers.length ? { n: l.md || cfg.minDistinct, percent: tiers[0].percent } : null, items: (m.get(l.id) || { items: [] }).items }; }).filter((x) => x.items.length >= 3);
  if (!sets.length) return { ok: false, error: "no-bundles" };
  return { ok: true, v: VERSION, at: new Date().toISOString(), sets };
}
async function adminRefresh(env, url) {
  const raw = (url.searchParams.get("collection") || "").trim();
  if (!raw) return { ok: false, error: "need ?collection=ID or ?collection=handle" };
  const num = raw.replace(/[^0-9]/g, "") === raw ? raw : "";
  const col = await findBundleCollection(env, num, num ? "" : handleOf(raw).toLowerCase());
  if (!col) return { ok: false, error: "unknown-collection", value: raw };
  return Object.assign({ collection: { id: col.id, title: col.title } }, await refreshPoolDiff(env, String(col.id)));
}
async function bundleLink(env, col) {
  const s = await getSettings(env, ["bundle_url"]);
  return safeLink(col.link, safeLink(s.bundle_url, "/pages/bundles"));
}

/* GET /bundle/set?collection=ID&handle=H&count=N */
async function bundleSet(env, url, ctx) {
  const id = (url.searchParams.get("collection") || "").replace(/[^0-9]/g, "");
  const handle = (url.searchParams.get("handle") || "").toLowerCase().replace(/[^a-z0-9\-]/g, "");
  const count = clampInt(url.searchParams.get("count"), 0, 12) || 6;
  if (!id && !handle) return { ok: false, error: "need collection or handle" };
  const col = await findBundleCollection(env, id, handle);
  if (!col) return { ok: false, error: "unknown-collection", collection: id || null, handle: handle || null };
  const c = await cardsOf(env, col, count, ctx);
  return { ok: true, bundle: { id: col.id, title: col.title, handle: col.handle, link: await bundleLink(env, col), registered: col.registered }, items: c.items, total: c.total, missingImage: c.missingImage, refreshed: c.refreshed };
}

/* GET /bundle/featured : today's set. Rotates over the active set collections by calendar day (Asia/Shanghai); D1 setting featured_collection pins one. */
async function bundleFeatured(env, url, ctx) {
  const cols = await all(env.DB.prepare("SELECT collection_id, title, handle, link FROM pool_collections WHERE active = 1 AND COALESCE(role,'set') <> 'options' ORDER BY code_key, rowid"));
  if (!cols.length) return { ok: false, error: "no-bundles" };
  const pinned = (await getSettings(env, ["featured_collection"])).featured_collection;
  const pick = pinned ? cols.find((c) => String(c.collection_id) === String(pinned)) : null;
  const start = pick ? cols.indexOf(pick) : Math.floor((Date.now() + 8 * 36e5) / 864e5) % cols.length;
  const want = clampInt(url.searchParams.get("count"), 0, 12) || 4;
  /* today's set first; if it has no products yet, the next one that does */
  for (let k = 0; k < cols.length; k++) {
    const pk = cols[(start + k) % cols.length];
    const col = { id: String(pk.collection_id), title: pk.title, handle: pk.handle || slugify(pk.title), link: pk.link, registered: true };
    const c = await cardsOf(env, col, want, ctx);
    if (c.items.length >= 3 || k === cols.length - 1) return { ok: true, bundle: { id: col.id, title: col.title, handle: col.handle, link: await bundleLink(env, col), registered: true }, items: c.items, total: c.total, missingImage: c.missingImage };
  }
  return { ok: false, error: "no-bundles" };
}

/* GET /admin/product-probe?collection=ID|handle : calibration. Shows the raw field names Shopline returns for one product, and what /bundle/set serves */
async function productProbe(env, url) {
  const raw = (url.searchParams.get("collection") || url.searchParams.get("handle") || "").trim();
  if (!raw) return { ok: false, error: "need ?collection=ID or ?collection=handle" };
  const num = raw.replace(/[^0-9]/g, "") === raw ? raw : "";
  const col = await findBundleCollection(env, num, num ? "" : handleOf(raw).toLowerCase());
  if (!col) return { ok: false, error: "unknown-collection", value: raw };
  const r = await sl(env, "GET", "/products/collections/" + encodeURIComponent(col.id) + "/products.json?limit=2");
  const p = r.ok && r.json && r.json.products && r.json.products[0];
  const cards = await cardsOf(env, col, 6, null);
  return {
    ok: r.ok, collection: { id: col.id, title: col.title, handle: col.handle, registered: col.registered }, shoplineStatus: r.status,
    firstProductKeys: p ? Object.keys(p) : null,
    firstVariantKeys: p && p.variants && p.variants[0] ? Object.keys(p.variants[0]) : null,
    firstVariantSample: p && p.variants && p.variants[0] ? ["id", "title", "price", "available", "is_available", "inventory_quantity", "inventory_policy", "inventory_tracker", "inventory_management", "sku"].reduce((o, k) => { if (k in p.variants[0]) o[k] = p.variants[0][k]; return o; }, {}) : null,
    sellableNow: p ? variantInfo(p) : null,
    imageFound: p ? imageOf(p) : null, handleFound: p ? handleOfProduct(p) : null,
    imageFieldSamples: p ? { image: p.image, images0: Array.isArray(p.images) ? p.images[0] : undefined, featured_image: p.featured_image, media0: Array.isArray(p.media) ? p.media[0] : undefined } : null,
    served: cards, hint: !p ? "Shopline returned no product: check SHOPLINE_ACCESS_TOKEN scope read_products and the collection id" : (!imageOf(p) ? "no image field recognised: send me firstProductKeys / imageFieldSamples" : undefined)
  };
}

async function adminPoolRetire(env, id) {
  if (!id) return { ok: false, error: "id required" };
  await env.DB.batch([
    env.DB.prepare("UPDATE pool_collections SET active = 0 WHERE collection_id = ?").bind(String(id)),
    env.DB.prepare("UPDATE pool_items SET active = 0 WHERE collection_id = ?").bind(String(id))
  ]);
  return { ok: true };
}

async function adminCycle(env, b) {
  const id = String(b.id || "").trim();
  if (!/^[A-Za-z0-9]{1,6}$/.test(id) || !b.startsAt) return { ok: false, error: "need id (e.g. 01) and startsAt (ISO with offset)" };
  const status = ["draft", "active", "ended"].indexOf(b.status) >= 0 ? b.status : "draft";
  await env.DB.prepare(
    "INSERT INTO cycles(id, name, starts_at, ends_at, status) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name = excluded.name, starts_at = excluded.starts_at, ends_at = excluded.ends_at, status = excluded.status"
  ).bind(id, b.name || "Cycle " + id, b.startsAt, b.endsAt || null, status).run();
  if (Array.isArray(b.tiers) && b.tiers.length) {
    const st = [env.DB.prepare("DELETE FROM tiers WHERE cycle_id = ?").bind(id)];
    for (const t of b.tiers) if (t.min >= 1 && t.percent > 0 && t.percent <= 100) st.push(env.DB.prepare("INSERT INTO tiers(cycle_id, min_units, percent) VALUES(?,?,?)").bind(id, t.min, t.percent));
    await env.DB.batch(st);
  }
  else if (!(await all(env.DB.prepare("SELECT 1 FROM tiers WHERE cycle_id = ?").bind(id))).length) {
    /* a new cycle inherits the tiers of the latest earlier one */
    const prev = (await all(env.DB.prepare("SELECT id FROM cycles WHERE id <> ? AND EXISTS (SELECT 1 FROM tiers t WHERE t.cycle_id = cycles.id) ORDER BY starts_at DESC LIMIT 1").bind(id)))[0];
    if (prev) await env.DB.prepare("INSERT INTO tiers(cycle_id, min_units, percent) SELECT ?, min_units, percent FROM tiers WHERE cycle_id = ?").bind(id, prev.id).run();
  }
  return { ok: true, cycle: id, status };
}

/* create the Shopline price rules + codes that the cycle needs (idempotent: live codes are skipped) */
async function adminSyncCodes(env, b) {
  let cycle;
  if (b.cycleId) cycle = (await all(env.DB.prepare("SELECT * FROM cycles WHERE id = ?").bind(String(b.cycleId))))[0];
  else cycle = (await all(env.DB.prepare("SELECT * FROM cycles WHERE status IN ('active','draft') ORDER BY starts_at DESC LIMIT 1")))[0];
  if (!cycle) return { ok: false, error: "no cycle (POST /admin/cycle first)" };
  await ensureKeys(env);
  const cols = (await all(env.DB.prepare("SELECT collection_id, code_key, title FROM pool_collections WHERE active = 1 ORDER BY code_key"))).map((r) => ({ id: String(r.collection_id), key: String(r.code_key), title: r.title }));
  if (!cols.length) return { ok: false, error: "no bundle collections registered (POST /admin/pool first)" };
  const tiers = await all(env.DB.prepare("SELECT min_units, percent FROM tiers WHERE cycle_id = ? ORDER BY min_units").bind(cycle.id));
  if (!tiers.length) return { ok: false, error: "cycle has no tiers" };
  const settings = {};
  for (const r of await all(env.DB.prepare("SELECT key, value FROM settings"))) settings[r.key] = r.value;
  /* one set of tier codes PER bundle, plus one store-wide thank-you */
  const want = [];
  for (const c of cols) for (const t of tiers) want.push({ code: "SV-" + cycle.id + "-" + c.key + "-" + t.min_units, kind: "tier", min: t.min_units, percent: t.percent, collection: c.id });
  const tp = Number(settings.thanks_percent) || 0, tm = parseInt(settings.thanks_min_units, 10) || 0;
  if (tp > 0 && tm > 0) want.push({ code: "SV-" + cycle.id + "-THANKS", kind: "thanks", min: tm, percent: tp, collection: null });
  for (const r of await all(env.DB.prepare("SELECT id, product_ids, min_units, percent FROM thanks_rules WHERE active = 1 ORDER BY id"))) {
    const ids = String(r.product_ids || "").split(",").filter(Boolean).sort();
    if (ids.length && r.min_units > 0 && r.percent > 0) want.push({ code: "SV-" + cycle.id + "-T" + r.id, kind: "thanks_rule", min: r.min_units, percent: r.percent, collection: null, products: ids });
  }

  const startMs = Date.parse(cycle.starts_at);
  const startsAt = startMs > Date.now() ? new Date(startMs).toISOString() : new Date(Date.now() - 864e5).toISOString();
  const results = [];
  /* codes nobody wants any more (old global codes, retired bundles): delete the Shopline rule, keep the row as 'retired' */
  const wantedNames = new Set(want.map((w) => w.code));
  for (const o of await all(env.DB.prepare("SELECT code, price_rule_id FROM codes WHERE status IN ('live','pending','failed') AND COALESCE(kind,'') <> 'combo' AND (cycle_id = ? OR cycle_id IS NULL OR cycle_id = '')").bind(cycle.id))) {
    if (wantedNames.has(o.code)) continue;
    if (o.price_rule_id) await adminDeleteRule(env, o.price_rule_id);
    await env.DB.prepare("UPDATE codes SET status = 'retired', price_rule_id = NULL WHERE code = ?").bind(o.code).run();
    results.push({ code: o.code, retired: true });
  }
  for (const w of want) {
    const wScope = w.kind === "thanks" ? "all" : w.kind === "thanks_rule" ? "p:" + w.products.join(",") : w.collection; /* the 1% thank-you works on any product; a tier code only on ITS bundle */
    const row = (await all(env.DB.prepare("SELECT status, scope, price_rule_id FROM codes WHERE code = ?").bind(w.code)))[0];
    if (row && row.status === "live" && !b.force) {
      if (!row.scope) { await env.DB.prepare("UPDATE codes SET scope = ? WHERE code = ?").bind(wScope, w.code).run(); results.push({ code: w.code, skipped: "already live (scope recorded)" }); continue; }
      if (row.scope === wScope) {
        /* D1 is the source of truth: if someone edited or deleted the rule in the Shopline admin, rebuild it */
        const chk = row.price_rule_id ? await sl(env, "GET", "/sales/price_rules/" + encodeURIComponent(row.price_rule_id) + ".json") : { status: 404 };
        const pr = chk.json && (chk.json.price_rule || chk.json);
        const gone = chk.status === 404;
        const wantEnd = cycle.ends_at ? Date.parse(cycle.ends_at) : null, haveEnd = pr && pr.ends_at ? Date.parse(pr.ends_at) : null;
        const endDrift = !!(chk.ok && pr && (wantEnd == null ? haveEnd != null : (haveEnd == null || Math.abs(haveEnd - wantEnd) > 60000)));
        const drift = endDrift || !!(chk.ok && pr && ((pr.value != null && Math.abs(Number(pr.value)) !== Number(w.percent)) || (pr.prerequisite_quantity_range && Number(pr.prerequisite_quantity_range.greater_than_or_equal_to) !== Number(w.min))));
        if (!gone && !drift) { results.push({ code: w.code, skipped: "already live" }); continue; }
        results.push({ code: w.code, repaired: gone ? "rule missing in Shopline" : "rule edited in Shopline" });
      }
    }
    if (row && row.status === "live" && row.price_rule_id) { /* scope changed: rebuild the rule */
      await env.DB.prepare("UPDATE codes SET status = 'pending' WHERE code = ?").bind(w.code).run();
      await adminDeleteRule(env, row.price_rule_id);
    }
    const made = await adminCreateRule(env, { code: w.code, percent: w.percent, minQty: w.min, collectionIds: w.kind === "thanks" || w.kind === "thanks_rule" ? [] : [w.collection], productIds: w.products, startsAt, endsAt: cycle.ends_at || undefined });
    const now = new Date().toISOString();
    if (made.ok) {
      await env.DB.prepare(
        "INSERT INTO codes(code, kind, cycle_id, min_units, percent, price_rule_id, status, last_error, created_at, synced_at, scope, collection_id) VALUES(?,?,?,?,?,?, 'live', NULL, ?, ?, ?, ?) ON CONFLICT(code) DO UPDATE SET kind = excluded.kind, cycle_id = excluded.cycle_id, min_units = excluded.min_units, percent = excluded.percent, price_rule_id = excluded.price_rule_id, status = 'live', last_error = NULL, synced_at = excluded.synced_at, scope = excluded.scope, collection_id = excluded.collection_id"
      ).bind(w.code, w.kind, cycle.id, w.min, w.percent, made.priceRuleId, now, now, wScope, w.collection).run();
      results.push({ code: w.code, ok: true, priceRuleId: made.priceRuleId });
    } else {
      const err = JSON.stringify(made).slice(0, 500);
      await env.DB.prepare(
        "INSERT INTO codes(code, kind, cycle_id, min_units, percent, status, last_error, created_at, collection_id) VALUES(?,?,?,?,?, 'failed', ?, ?, ?) ON CONFLICT(code) DO UPDATE SET status = 'failed', last_error = excluded.last_error"
      ).bind(w.code, w.kind, cycle.id, w.min, w.percent, err, now, w.collection).run();
      results.push({ code: w.code, ok: false, error: made });
    }
  }
  return { ok: results.every((r) => r.ok || r.skipped || r.retired || r.repaired), cycle: cycle.id, startsAt, collections: cols.length, bundles: cols.map((c) => ({ id: c.id, key: c.key, title: c.title })), results };
}

async function adminStatus(env) {
  const one = async (sql) => (await all(env.DB.prepare(sql)))[0] || {};
  return {
    ok: true, version: VERSION,
    cycles: await all(env.DB.prepare("SELECT id, name, starts_at, ends_at, status FROM cycles ORDER BY starts_at DESC")),
    tiers: await all(env.DB.prepare("SELECT cycle_id, min_units, percent FROM tiers ORDER BY cycle_id, min_units")),
    collections: await all(env.DB.prepare("SELECT c.collection_id, c.code_key, c.title, c.link, c.active, c.source, c.role, c.missed, c.last_seen, (SELECT COUNT(*) FROM pool_items p WHERE p.collection_id = c.collection_id AND p.active = 1) AS items FROM pool_collections c")),
    codes: await all(env.DB.prepare("SELECT code, kind, collection_id, min_units, percent, status, price_rule_id, last_error FROM codes ORDER BY code")),
    poolItems: (await one("SELECT COUNT(*) AS n FROM pool_items WHERE active = 1")).n,
    theme: await getSettings(env, ["theme_id", "template_key", "page_url"]),
    runs: await all(env.DB.prepare("SELECT ts, trigger, ok, summary FROM sync_runs ORDER BY id DESC LIMIT 12")),
    schedule: Object.assign(await getSettings(env, ["fp_baseline", "recheck_left", "recheck_month", "last_auto_sync"])),
    signals14d: await all(env.DB.prepare("SELECT kind, market, SUM(n) AS n FROM signals WHERE day >= date('now','-14 day') GROUP BY kind, market ORDER BY n DESC LIMIT 60"))
  };
}

/* ---------- GET /admin/integrity : is D1 complete and does Shopline agree with it? ---------- */
async function integrity(env) {
  const checks = [];
  const add = (name, status, detail) => checks.push({ name, status, detail: detail === undefined ? "" : detail });
  const one = async (sql, ...a) => (await all(env.DB.prepare(sql).bind(...a)))[0] || {};
  try {
    for (const t of ["settings", "cycles", "tiers", "pool_collections", "pool_items", "codes", "signals", "sync_runs"]) {
      const ok = (await all(env.DB.prepare("PRAGMA table_info(" + t + ")"))).length > 0;
      if (!ok) add("table " + t, "fail", "missing: run the schema SQL");
    }
    const pk = (await all(env.DB.prepare("PRAGMA table_info(pool_items)"))).filter((r) => r.pk > 0).length;
    add("pool_items key (variant + collection)", pk === 2 ? "pass" : "fail", pk === 2 ? "" : "old single-column key: open any /admin route once to migrate");
    await ensureKeys(env);
    try {
      const sc = await all(env.DB.prepare("SELECT klass, COUNT(*) AS n FROM ship_classes GROUP BY klass"));
      const n = (k) => Number((sc.find((r) => r.klass === k) || {}).n || 0);
      const ss = await getSettings(env, ["ship_air_collection", "ship_mto_collection", "ship_classes_at"]);
      add("shipping classes", n("air") + n("mto") > 0 ? "pass" : "fail", "air only: " + n("air") + ", made to order: " + n("mto") + (ss.ship_air_collection || ss.ship_mto_collection ? " (from collections, last read " + (ss.ship_classes_at || "never") + ")" : " (built-in list: set the two collections with /admin/ship-groups)"));
    } catch (e) { add("shipping classes", "fail", "table ship_classes missing: open any /admin route once to create it"); }
    const cfg = await loadConfig(env);
    add("active cycle", cfg.cycle ? "pass" : "fail", cfg.cycle ? cfg.cycle.id + " " + cfg.cycle.starts_at + " -> " + (cfg.cycle.ends_at || "no end date") : "no active cycle inside its dates");
    if (cfg.cycle && !cfg.cycle.ends_at) add("cycle end date", "warn", "no ends_at: codes never expire (set one when the cycle should stop)");
    const tiers = await all(env.DB.prepare("SELECT min_units, percent FROM tiers WHERE cycle_id = ?").bind(cfg.cycle ? cfg.cycle.id : ""));
    add("tiers", tiers.length ? "pass" : "fail", tiers.map((t) => t.min_units + "->" + t.percent + "%").join(", "));
    const settings = await getSettings(env);
    add("settings min_distinct / thanks", settings.min_distinct && settings.thanks_percent && settings.thanks_min_units ? "pass" : "warn", JSON.stringify({ min_distinct: settings.min_distinct, thanks_percent: settings.thanks_percent, thanks_min_units: settings.thanks_min_units }));
    add("theme registered (daily page scan)", settings.theme_id ? "pass" : "warn", settings.theme_id ? settings.theme_id : "theme_id not set: POST /admin/theme or GET /admin/theme-set?k=KEY&themeId=...");

    const cols = await all(env.DB.prepare("SELECT collection_id, title, code_key, source FROM pool_collections WHERE active = 1"));
    add("bundle collections", cols.length ? "pass" : "fail", cols.length + " active");
    const keys = cols.map((c) => c.code_key).filter(Boolean);
    add("each bundle has its own key", keys.length === cols.length && new Set(keys).size === keys.length ? "pass" : "fail", cols.map((c) => c.code_key + "=" + c.title).join(" | "));
    for (const c of cols) {
      const n = (await one("SELECT COUNT(*) AS n FROM pool_items WHERE collection_id = ? AND active = 1", String(c.collection_id))).n;
      add("pool of " + (c.code_key || c.collection_id), n > 0 ? "pass" : "fail", n + " variants");
    }
    const overlap = await all(env.DB.prepare("SELECT product_id, COUNT(DISTINCT collection_id) AS k FROM pool_items WHERE active = 1 GROUP BY product_id HAVING k > 1"));
    add("products shared by two bundles", overlap.length ? "warn" : "pass", overlap.length ? overlap.length + " product(s) sit in more than one bundle (each cart line is counted in only one): " + overlap.slice(0, 8).map((o) => o.product_id).join(",") : "none");

    const codes = await all(env.DB.prepare("SELECT code, kind, collection_id, min_units, percent, status, price_rule_id, scope FROM codes WHERE status <> 'retired' AND COALESCE(kind,'') <> 'combo'"));
    const wanted = [];
    for (const c of cols) for (const t of tiers) wanted.push("SV-" + (cfg.cycle ? cfg.cycle.id : "?") + "-" + c.code_key + "-" + t.min_units);
    if (settings.thanks_percent && settings.thanks_min_units) wanted.push("SV-" + (cfg.cycle ? cfg.cycle.id : "?") + "-THANKS");
    for (const r of await all(env.DB.prepare("SELECT id FROM thanks_rules WHERE active = 1 AND product_ids <> '' AND min_units > 0 AND percent > 0"))) wanted.push("SV-" + (cfg.cycle ? cfg.cycle.id : "?") + "-T" + r.id);
    const missing = wanted.filter((w) => !codes.some((c) => c.code === w && c.status === "live"));
    add("codes live for every bundle + tier", missing.length ? "fail" : "pass", missing.length ? "missing: " + missing.join(", ") + " (run /admin/run)" : wanted.length + " codes");
    const extra = codes.filter((c) => wanted.indexOf(c.code) < 0);
    add("no stray live codes", extra.length ? "warn" : "pass", extra.map((c) => c.code).join(", "));
    /* what Shopline really holds */
    let bad = [];
    for (const c of codes.filter((x) => x.status === "live" && wanted.indexOf(x.code) >= 0)) {
      if (!c.price_rule_id) { bad.push(c.code + ": no rule id"); continue; }
      const r = await sl(env, "GET", "/sales/price_rules/" + encodeURIComponent(c.price_rule_id) + ".json");
      if (r.status === 404) { bad.push(c.code + ": rule missing in Shopline"); continue; }
      if (!r.ok) { bad.push(c.code + ": Shopline answered " + r.status); continue; }
      const pr = r.json && (r.json.price_rule || r.json);
      if (pr && pr.value != null && Math.abs(Number(pr.value)) !== Number(c.percent)) bad.push(c.code + ": percent in Shopline " + pr.value + " <> D1 " + c.percent);
      if (pr && pr.prerequisite_quantity_range && Number(pr.prerequisite_quantity_range.greater_than_or_equal_to) !== Number(c.min_units)) bad.push(c.code + ": min qty differs");
      if (pr && c.kind === "tier" && Array.isArray(pr.entitled_collection_ids) && (pr.entitled_collection_ids.length !== 1 || String(pr.entitled_collection_ids[0]) !== String(c.collection_id))) bad.push(c.code + ": Shopline collections " + JSON.stringify(pr.entitled_collection_ids) + " <> its own bundle " + c.collection_id);
    }
    add("Shopline rules match D1", bad.length ? "fail" : "pass", bad.join(" | "));
    /* the worker answers the way the storefront will see it */
    const sample = {};
    for (const c of cols) {
      const rows = await all(env.DB.prepare("SELECT product_id, MIN(variant_id) AS v FROM pool_items p WHERE collection_id = ? AND active = 1 AND NOT EXISTS (SELECT 1 FROM pool_items q WHERE q.product_id = p.product_id AND q.active = 1 AND q.collection_id <> p.collection_id) GROUP BY product_id ORDER BY product_id LIMIT 6").bind(String(c.collection_id)));
      let usedShared = false;
      if (rows.length < 6) { /* top up with products shared with another bundle (those can legitimately land in the other one) */
        for (const x of await all(env.DB.prepare("SELECT product_id, MIN(variant_id) AS v FROM pool_items WHERE collection_id = ? AND active = 1 GROUP BY product_id ORDER BY product_id").bind(String(c.collection_id)))) {
          if (rows.length >= 6) break;
          if (!rows.some((y) => y.product_id === x.product_id)) { rows.push(x); usedShared = true; }
        }
      }
      sample[c.collection_id] = rows;
      const md = Number((await one("SELECT min_distinct FROM pool_collections WHERE collection_id = ?", String(c.collection_id))).min_distinct) || cfg.minDistinct;
      if (rows.length < md) { add("self-test " + c.code_key, "warn", "pool has only " + rows.length + " different products, needs " + md); continue; }
      const ev = await evaluate(env, { items: rows.slice(0, md).map((r) => ({ variantId: r.v, productId: r.product_id, qty: 1 })) });
      add("self-test " + c.code_key + ": " + md + " different products unlock", ev.state === "unlocked" && (String(ev.code).indexOf("-" + c.code_key + "-") > 0 || usedShared) ? "pass" : "fail", ev.state + " " + (ev.code || ev.reason || ""));
    }
    if (cols.length > 1) {
      const a = cols[0], b = cols[1];
      const ra = (sample[a.collection_id] || []).slice(0, 2), rb = (sample[b.collection_id] || []).filter((r) => !ra.some((x) => x.product_id === r.product_id)).slice(0, 1);
      if (ra.length === 2 && rb.length === 1) {
        const ev = await evaluate(env, { items: ra.concat(rb).map((r) => ({ variantId: r.v, productId: r.product_id, qty: 1 })) });
        add("self-test: 2 from " + a.code_key + " + 1 from " + b.code_key + " must NOT unlock", ev.state !== "unlocked" ? "pass" : "fail", ev.state + " " + (ev.code || ""));
      }
    }
    const scan = await themeScan(env).catch((e) => ({ ok: false, error: String(e && e.message || e) }));
    const onPage = (scan.sets || []).concat(scan.options || []).map((x) => String(x.id));
    add("Bundle page collections readable (theme scan)", onPage.length ? "pass" : "warn", onPage.length ? onPage.length + " found via " + scan.source : "none found: " + JSON.stringify(scan.unresolved || scan.error || scan.primary || "").slice(0, 250));
    const notOnPage = cols.filter((c) => onPage.length && onPage.indexOf(String(c.collection_id)) < 0).map((c) => c.code_key + "=" + c.title);
    add("every registered bundle is on the Bundle page", notOnPage.length ? "warn" : "pass", notOnPage.join(" | "));
    const last = await one("SELECT ts, ok, trigger FROM sync_runs WHERE trigger NOT LIKE '%-note' ORDER BY id DESC LIMIT 1");
    const ageH = last.ts ? (Date.now() - Date.parse(last.ts)) / 36e5 : null;
    add("scheduled sync is running", ageH !== null && ageH < 26 ? "pass" : "warn", last.ts ? last.trigger + " " + last.ts + " (" + Math.round(ageH) + "h ago, ok=" + last.ok + ")" : "no run recorded: add the Cron Triggers");
    const fails = await all(env.DB.prepare("SELECT ts, trigger, summary FROM sync_runs WHERE ok = 0 ORDER BY id DESC LIMIT 1"));
    add("last failed run", fails.length ? "warn" : "pass", fails.length ? fails[0].ts + " " + fails[0].trigger : "none");
  } catch (e) {
    add("integrity check itself", "fail", String((e && e.message) || e).slice(0, 300));
  }
  const n = (st) => checks.filter((c) => c.status === st).length;
  return { ok: n("fail") === 0, summary: { pass: n("pass"), warn: n("warn"), fail: n("fail") }, checks };
}

/* ---------- low-level: create / delete one price rule + one code ---------- */
async function adminCreateRule(env, p) {
  const code = String(p.code || "").trim();
  const pct = Number(p.percent);
  const min = Math.max(1, parseInt(p.minQty, 10) || 1);
  if (!code || !(pct > 0 && pct <= 100)) return { ok: false, error: "need code and percent (1-100)" };
  const cols = Array.isArray(p.collectionIds) ? p.collectionIds.map(String).filter(Boolean) : [];
  const rule = {
    title: code, target_type: "line_item", target_selection: cols.length ? "entitled" : "all", allocation_method: "each",
    value_type: "percentage", value: String(pct),
    starts_at: p.startsAt || new Date(Date.now() - 864e5).toISOString(),
    prerequisite_quantity_range: { greater_than_or_equal_to: min }
  };
  if (cols.length) rule.entitled_collection_ids = cols;
  const prods = Array.isArray(p.productIds) ? p.productIds.map(String).filter(Boolean) : [];
  if (prods.length) { rule.target_selection = "entitled"; rule.entitled_product_ids = prods; }
  if (p.endsAt) rule.ends_at = p.endsAt;
  let made = await sl(env, "POST", "/sales/price_rules.json", { price_rule: rule });
  let valueStyle = "positive";
  if (!made.ok) {
    rule.value = String(-pct);
    const retry = await sl(env, "POST", "/sales/price_rules.json", { price_rule: rule });
    if (retry.ok) { made = retry; valueStyle = "negative"; } else return { ok: false, step: "price_rule", first: made, second: retry };
  }
  const ruleId = made.json && made.json.price_rule && made.json.price_rule.id;
  if (!ruleId) return { ok: false, step: "price_rule", note: "no id in response", made };
  const coded = await sl(env, "POST", "/sales/price_rules/" + ruleId + "/discount_codes.json", { discount_code: { code, price_rule_id: String(ruleId) } });
  if (!coded.ok) {
    const undone = await sl(env, "DELETE", "/sales/price_rules/" + encodeURIComponent(ruleId) + ".json");
    return { ok: false, step: "discount_code", hint: /repeat/i.test(JSON.stringify(coded.json || coded.text || "")) ? "code name already exists in Shopline" : undefined, valueStyle, priceRuleId: String(ruleId), code: coded, rolledBack: undone.ok };
  }
  return { ok: true, valueStyle, priceRuleId: String(ruleId), code: coded, createdAt: new Date().toISOString() };
}
async function adminDeleteRule(env, id) {
  if (!id) return { ok: false, error: "id required" };
  const r = await sl(env, "DELETE", "/sales/price_rules/" + encodeURIComponent(id) + ".json");
  return { ok: r.ok, result: r };
}

/* ================= theme -> pool auto-sync ================= */
async function getSettings(env, keys) {
  const out = {};
  const has = keys && keys.length;
  const st = has ? env.DB.prepare("SELECT key, value FROM settings WHERE key IN (" + keys.map(() => "?").join(",") + ")").bind(...keys) : env.DB.prepare("SELECT key, value FROM settings");
  for (const r of await all(st)) out[r.key] = r.value;
  return out;
}
async function adminTheme(env, b) {
  const set = async (k, v) => env.DB.prepare("INSERT INTO settings(key, value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(k, String(v)).run();
  if (b.themeId) { if (!/^[A-Za-z0-9]{8,64}$/.test(String(b.themeId))) return { ok: false, error: "bad themeId" }; await set("theme_id", b.themeId); }
  if (b.templateKey) await set("template_key", b.templateKey);
  if (b.pageUrl) { if (!/^https:\/\/[a-z0-9.\-]+\/[^\s]*$/i.test(b.pageUrl)) return { ok: false, error: "bad pageUrl" }; await set("page_url", b.pageUrl); }
  return { ok: true, settings: await getSettings(env, ["theme_id", "template_key", "page_url"]) };
}

/* walk any JSON and collect routine-like blocks: an object with settings.collection / settings.options_collection */
function collectRoutines(node, out, depth) {
  if (!node || typeof node !== "object" || depth > 12) return out;
  if (node.settings && typeof node.settings === "object" && !Array.isArray(node.settings) && ("collection" in node.settings || "options_collection" in node.settings)) {
    out.push({ title: node.settings.title || node.settings.short || "", collection: node.settings.collection, options: node.settings.options_collection });
  }
  for (const k of Object.keys(node)) collectRoutines(node[k], out, depth + 1);
  return out;
}
const refToId = (v) => {
  if (v == null || v === "") return { id: null, raw: null };
  if (typeof v === "object") return refToId(v.id != null ? v.id : v.collection_id != null ? v.collection_id : v.handle);
  const t = String(v).trim();
  return /^\d{5,40}$/.test(t) ? { id: t, raw: t } : { id: null, raw: t };
};

/* the theme editor stores a collection as a handle ("shopline://resource/collections/morning-ritual-coffee-lounge"), the worker works with ids */
const slugify = (t) => String(t || "").toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const handleOf = (raw) => String(raw || "").split("?")[0].replace(/\/+$/, "").split("/").pop();
async function resolveCollection(env, raw, known, trail) {
  const h = handleOf(raw);
  if (!h) return null;
  if (/^\d{5,40}$/.test(h)) return { id: h, via: "id" };
  /* 1. collections already in D1: stored handle, or the handle Shopline would have made from the title */
  for (const k of known) if ((k.handle && k.handle === h) || slugify(k.title) === h) return { id: String(k.collection_id), via: "d1", title: k.title };
  /* 2. ask Shopline */
  /* 010H fix: Shopline lists collections under /products/custom_collections.json (manual) and /products/smart_collections.json (automatic); both take ?handle= (verified in the Shopline docs; the earlier paths without /products return 404) */
  const hq = encodeURIComponent(h);
  const tries = ["/products/custom_collections.json?handle=" + hq, "/products/smart_collections.json?handle=" + hq, "/products/custom_collections.json?limit=250", "/products/smart_collections.json?limit=250", "/products/collections.json?handle=" + hq];
  for (const path of tries) {
    let r;
    try { r = await sl(env, "GET", path); } catch (e) { trail.push({ path, error: String(e && e.message || e).slice(0, 80) }); continue; }
    trail.push({ path, status: r.status });
    if (!r.ok || !r.json) continue;
    const lists = [];
    for (const k of Object.keys(r.json)) if (Array.isArray(r.json[k])) lists.push(r.json[k]);
    for (const list of lists) {
      const hit = list.find((c) => c && c.handle === h);
      if (hit && /^\d{5,40}$/.test(String(hit.id))) return { id: String(hit.id), via: path.split("?")[0], title: hit.title };
    }
  }
  return null;
}

async function scanThemeSettings(env, cfg) {
  const tid = cfg.theme_id, key = cfg.template_key || "templates/page.bundles.json";
  if (!tid) return { ok: false, source: "theme", error: "theme_id not set (POST /admin/theme)" };
  const r = await sl(env, "GET", "/themes/" + encodeURIComponent(tid) + "/assets/detail.json?asset_key=" + encodeURIComponent(key));
  if (!r.ok) return { ok: false, source: "theme", status: r.status, detail: r.json || r.text, hint: r.status === 403 || r.status === 401 ? "the app needs the read_themes scope" : undefined };
  let doc = null;
  try { doc = JSON.parse(r.json && r.json.asset && r.json.asset.value); } catch (e) { return { ok: false, source: "theme", error: "template is not JSON" }; }
  const routines = collectRoutines(doc, [], 0);
  const sets = [], opts = [], unresolved = [], resolved = [], trail = [];
  const known = await all(env.DB.prepare("SELECT collection_id, title, handle FROM pool_collections"));
  const find = async (raw) => { const c = refToId(raw); if (c.id) return { id: c.id, raw: c.raw }; if (!c.raw) return null; const r = await resolveCollection(env, c.raw, known, trail); return r ? { id: r.id, raw: c.raw, via: r.via, title: r.title } : { id: null, raw: c.raw }; };
  for (const rt of routines) {
    const c = await find(rt.collection), o = await find(rt.options);
    if (c && c.id) { sets.push({ id: c.id, title: rt.title, handle: c.via ? handleOf(c.raw) : undefined }); if (c.via) resolved.push({ routine: rt.title, handle: handleOf(c.raw), id: c.id, via: c.via }); } else if (c && c.raw) unresolved.push({ routine: rt.title, value: c.raw });
    if (o && o.id) { opts.push({ id: o.id, title: rt.title + " (options)", handle: o.via ? handleOf(o.raw) : undefined }); if (o.via) resolved.push({ routine: rt.title, field: "options_collection", handle: handleOf(o.raw), id: o.id, via: o.via }); } else if (o && o.raw) unresolved.push({ routine: rt.title, value: o.raw, field: "options_collection" });
  }
  return { ok: true, source: "theme", routines: routines.length, sets, options: opts, resolved, unresolved, lookups: unresolved.length ? trail.slice(0, 8) : undefined };
}
async function scanStorefront(env, cfg) {
  const url = cfg.page_url || "https://spacevanta.com/pages/bundles";
  const res = await fetch(url, { headers: { "User-Agent": "SpaceVantaBundleSync/1.0" } });
  if (!res.ok) return { ok: false, source: "storefront", status: res.status };
  const html = await res.text();
  const sets = [], opts = [];
  const re = /<article[^>]*data-routine=[^>]*>/gi; let m;
  while ((m = re.exec(html))) {
    const tag = m[0];
    const name = (/data-name="([^"]*)"/.exec(tag) || [])[1] || "";
    const c = (/data-collection-id="(\d{5,40})"/.exec(tag) || [])[1];
    const o = (/data-options-collection-id="(\d{5,40})"/.exec(tag) || [])[1];
    if (c) sets.push({ id: c, title: name }); if (o) opts.push({ id: o, title: name + " (options)" });
  }
  return { ok: true, source: "storefront", routines: sets.length, sets, options: opts, unresolved: [] };
}
async function themeScan(env) {
  await ensureSchema(env);
  const cfg = await getSettings(env, ["theme_id", "template_key", "page_url"]);
  let r = await scanThemeSettings(env, cfg);
  if (!r.ok || (!r.sets.length && !r.options.length)) {
    const fb = await scanStorefront(env, cfg).catch((e) => ({ ok: false, source: "storefront", error: String(e && e.message || e) }));
    r = { ok: fb.ok, primary: r, fallback: fb, sets: fb.ok ? fb.sets : [], options: fb.ok ? fb.options : [], unresolved: fb.ok ? fb.unresolved : (r.unresolved || []), source: fb.ok ? "storefront" : "none" };
  }
  return r;
}

/* stale-data re-sync, triggered by normal traffic */
let lazyAt = 0;
async function lazySync(env) {
  if (Date.now() - lazyAt < 10 * 60000) return;   /* 010G: look at the D1 clock at most every 10 minutes per isolate */
  lazyAt = Date.now();
  await ensureSchema(env);
  const hours = Number(env.POOL_SYNC_HOURS) > 0 ? Number(env.POOL_SYNC_HOURS) : 6;
  const row = (await all(env.DB.prepare("SELECT value FROM settings WHERE key = 'last_auto_sync'")))[0];
  const last = row ? Date.parse(row.value) : 0;
  if (Date.now() - (last || 0) < hours * 36e5) return;
  await autoSync(env, "lazy", { scope: "pool" });
}


/* ---------- 010H: shipping classes ----------
   Shopline has no way to READ the shipping groups (only to overwrite them), so the three classes are kept the same way as everything else here:
   by Shopline collections the worker can read.  Regular is simply everything that is not in one of the two:
     Made to order collection   -> the product is Made to order
     Air freight only collection -> the product only ships by air
     in BOTH                    -> Air freight only (Made to order)
     in neither                 -> Regular
   Add / remove / move a product = change its collection membership in Shopline. No worker or theme edit. D1 re-reads every day. */
async function readCollectionProductIds(env, id) {
  const ids = new Set();
  let path = "/products/collections/" + encodeURIComponent(id) + "/products.json?limit=250", pages = 0;
  while (path && pages < 20) {
    const r = await sl(env, "GET", path);
    if (!r.ok) return { ok: false, status: r.status, detail: r.json || r.text };
    for (const p of (r.json && r.json.products) || []) { if (p.status && p.status !== "active") continue; ids.add(String(p.id)); }
    pages++;
    const m = /<([^>]*page_info=[^>]*)>;\s*rel="next"/i.exec(r.link || "");
    const pi = m && /[?&]page_info=([^&]+)/.exec(m[1]);
    path = pi ? "/products/collections/" + encodeURIComponent(id) + "/products.json?limit=250&page_info=" + pi[1] : "";
  }
  return { ok: true, ids, pages };
}
/* handle / id / title of the store's collections, so a wrong handle can be corrected from the answer itself */
async function listCollectionsBrief(env) {
  const out = [];
  for (const path of ["/products/custom_collections.json?limit=250&fields=id,title,handle", "/products/smart_collections.json?limit=250&fields=id,title,handle"]) {
    try {
      const r = await sl(env, "GET", path);
      if (!r.ok || !r.json) continue;
      for (const k of Object.keys(r.json)) if (Array.isArray(r.json[k])) for (const c of r.json[k]) if (c && c.id) out.push({ id: String(c.id), handle: c.handle, title: c.title });
    } catch (e) { /* the list is only a help */ }
  }
  return out.slice(0, 80);
}
async function shipSync(env, opts) {
  await ensureSchema(env);
  const set = await getSettings(env, ["ship_air_collection", "ship_mto_collection"]);
  const stamp = new Date().toISOString();
  const out = {};
  for (const [klass, key] of [["air", "ship_air_collection"], ["mto", "ship_mto_collection"]]) {
    const raw = String(set[key] || "").trim();
    if (!raw) { out[klass] = { ok: true, source: "built-in", note: "no collection set: the built-in list stays" }; continue; }
    const known = await all(env.DB.prepare("SELECT collection_id, title, handle FROM pool_collections"));
    const trail = [];
    const res = await resolveCollection(env, raw, known, trail);
    if (!res) { out[klass] = { ok: false, error: "collection not found: " + raw + " (use the handle or the numeric id of one of 'available')", tried: trail.slice(0, 5), available: await listCollectionsBrief(env) }; continue; }
    const r = await readCollectionProductIds(env, res.id);
    if (!r.ok) { out[klass] = { ok: false, status: r.status, detail: r.detail, collection: res.id }; continue; }
    const before = new Set((await all(env.DB.prepare("SELECT product_id FROM ship_classes WHERE klass = ?").bind(klass))).map((x) => String(x.product_id)));
    /* a read that suddenly returns nothing is far more likely a failure than a decision: keep the list unless ?force=1 */
    if (!r.ids.size && before.size && !(opts && opts.force)) { out[klass] = { ok: false, error: "the collection returned 0 products; the previous " + before.size + " are kept (add &force=1 to /admin/ship-sync to really empty it)", collection: res.id }; continue; }
    const list = Array.from(r.ids);
    for (let i = 0; i < list.length; i += 40) await env.DB.batch(list.slice(i, i + 40).map((pid) => env.DB.prepare("INSERT INTO ship_classes(klass, product_id, synced_at) VALUES(?,?,?) ON CONFLICT(klass, product_id) DO UPDATE SET synced_at = excluded.synced_at").bind(klass, pid, stamp)));
    await env.DB.prepare("DELETE FROM ship_classes WHERE klass = ? AND (synced_at IS NULL OR synced_at <> ?)").bind(klass, stamp).run();
    out[klass] = { ok: true, collection: res.id, products: list.length, added: list.filter((x) => !before.has(x)), removed: Array.from(before).filter((x) => !r.ids.has(x)) };
  }
  await setSetting(env, "ship_classes_at", stamp);
  return out;
}
/* what the storefront and the Shipping worker use: product ids per class */
async function shipClassesPublic(env) {
  const rows = await all(env.DB.prepare("SELECT klass, product_id FROM ship_classes ORDER BY klass, product_id"));
  const st = await getSettings(env, ["ship_air_collection", "ship_mto_collection", "ship_classes_at"]);
  const pick = (k) => rows.filter((r) => r.klass === k).map((r) => String(r.product_id));
  return { ok: true, v: VERSION, at: st.ship_classes_at || null, source: st.ship_air_collection || st.ship_mto_collection ? "collections" : "built-in", air: pick("air"), mto: pick("mto") };
}
/* /admin/ship-groups?k=KEY                      show the two sources and the counts
   /admin/ship-groups?k=KEY&air=HANDLE_OR_ID&mto=HANDLE_OR_ID   set them (then read straight away)
   /admin/ship-groups?k=KEY&clear=air            go back to the built-in list for that class */
async function adminShipGroups(env, url) {
  const q = (n) => (url.searchParams.get(n) || "").trim();
  let changed = false;
  if (q("air")) { await setSetting(env, "ship_air_collection", q("air")); changed = true; }
  if (q("mto")) { await setSetting(env, "ship_mto_collection", q("mto")); changed = true; }
  if (q("clear") === "air" || q("clear") === "mto") {
    await env.DB.prepare("DELETE FROM settings WHERE key = ?").bind("ship_" + q("clear") + "_collection").run();
    await env.DB.prepare("DELETE FROM ship_classes WHERE klass = ?").bind(q("clear")).run();
    for (const id of LEGACY_SHIP[q("clear")]) await env.DB.prepare("INSERT OR IGNORE INTO ship_classes(klass, product_id, synced_at) VALUES(?,?,'built-in')").bind(q("clear"), id).run();
    changed = true;
  }
  const sync = changed ? await shipSync(env, { force: false }) : undefined;
  const pub = await shipClassesPublic(env);
  const both = pub.air.filter((x) => pub.mto.indexOf(x) >= 0);
  const st = await getSettings(env, ["ship_air_collection", "ship_mto_collection"]);
  return {
    ok: true, sources: { air: st.ship_air_collection || null, mto: st.ship_mto_collection || null }, source: pub.source, lastRead: pub.at,
    counts: { airOnly: pub.air.length, madeToOrder: pub.mto.length, airOnlyAndMadeToOrder: both.length },
    how: "Regular = every product that is in neither collection. In BOTH = Air freight only (Made to order).",
    sync, airOnly: pub.air, madeToOrder: pub.mto
  };
}

/* ---------- 010H: why is this product (not) part of a bundle? ---------- */
async function adminWhy(env, url) {
  const wanted = (url.searchParams.get("products") || "").split(",").map((s) => s.trim()).filter((s) => /^\d{5,40}$/.test(s)).slice(0, 20);
  const cols = await all(env.DB.prepare(
    "SELECT c.collection_id, c.title, c.handle, c.code_key, c.active, c.source, c.min_distinct, c.last_seen, " +
    "(SELECT COUNT(*) FROM pool_items p WHERE p.collection_id = c.collection_id AND p.active = 1) AS variants, " +
    "(SELECT COUNT(DISTINCT p.product_id) FROM pool_items p WHERE p.collection_id = c.collection_id AND p.active = 1) AS products " +
    "FROM pool_collections c ORDER BY c.rowid"));
  const cfg = await loadConfig(env);
  const findings = [];
  let scan = null;
  try { scan = await themeScan(env); } catch (e) { findings.push("could not read the Bundle page: " + String((e && e.message) || e).slice(0, 100)); }
  const onPage = scan && scan.ok ? (scan.sets || []).map((c) => String(c.id)) : [];
  if (scan && !scan.ok) findings.push("Bundle page scan failed (" + (scan.error || scan.status || scan.source) + "): the worker cannot see which bundles the page shows");
  for (const id of onPage) {
    const c = cols.find((x) => String(x.collection_id) === id);
    if (!c) findings.push("bundle collection " + id + " is on the Bundle page but NOT registered in D1 yet: it is picked up by the next daily check, or now with /admin/run");
    else if (!c.active) findings.push("bundle collection " + id + " (" + (c.title || "") + ") is registered but switched off");
  }
  for (const c of cols) {
    if (!c.active) continue;
    const tiers = cfg.byCol.get(String(c.collection_id)) || [];
    if (!Number(c.variants)) findings.push("bundle " + (c.code_key || "?") + " (" + (c.title || c.collection_id) + ") has 0 products in D1: run /admin/run, then check the collection in Shopline (products must be Active)");
    if (!tiers.length) findings.push("bundle " + (c.code_key || "?") + " (" + (c.title || c.collection_id) + ") has no live discount codes yet: run /admin/sync-codes (POST) or /admin/run");
  }
  const ship = await all(env.DB.prepare("SELECT klass, product_id FROM ship_classes"));
  const products = [];
  for (const pid of wanted) {
    const rows = await all(env.DB.prepare("SELECT p.variant_id, p.collection_id, p.active, c.title, c.code_key, c.active AS col_active FROM pool_items p LEFT JOIN pool_collections c ON c.collection_id = p.collection_id WHERE p.product_id = ?").bind(pid));
    const klass = { air: ship.some((r) => r.klass === "air" && String(r.product_id) === pid), mto: ship.some((r) => r.klass === "mto" && String(r.product_id) === pid) };
    const live = rows.filter((r) => r.active && r.col_active);
    const verdict = !rows.length ? "not in any bundle collection in D1 (if it is in the collection in Shopline: run /admin/run)" : !live.length ? "in D1 but its bundle collection or the product is switched off" : "in " + live.length + " live bundle entr" + (live.length === 1 ? "y" : "ies");
    products.push({ productId: pid, shipping: klass.air ? (klass.mto ? "Air freight only (Made to order)" : "Air freight only") : klass.mto ? "Made to order" : "Regular", bundles: live.map((r) => ({ key: r.code_key, title: r.title, variantId: String(r.variant_id) })), verdict });
    if (!live.length) findings.push("product " + pid + ": " + verdict);
  }
  if (!findings.length) findings.push("nothing is blocking recognition on the worker side. If the cart still shows no Bundle block, send me the answer of /bundle/evaluate for that cart (Chrome console: __svBundle)");
  return { ok: true, version: VERSION, cycle: cfg.cycle ? cfg.cycle.id : null, onBundlePage: onPage, bundles: cols.map((c) => ({ key: c.code_key, id: String(c.collection_id), title: c.title, active: !!c.active, source: c.source, products: c.products, variants: c.variants, minDistinct: c.min_distinct || cfg.minDistinct, liveCodes: (cfg.byCol.get(String(c.collection_id)) || []).map((t) => t.code) })), products, findings };
}

/* ---------- schedule ---------- */
/* Asia/Shanghai wall clock of a timestamp (no DST there) */
function cst(ms) {
  const d = new Date(ms + 8 * 36e5);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, day: d.getUTCDate(), wd: d.getUTCDay(), hour: d.getUTCHours() };
}
function planFor(ms) {
  const t = cst(ms);
  const month = t.y + "-" + String(t.m).padStart(2, "0");
  if (t.hour === 3) {
    if (t.day === 1) return { slot: "main", kind: "monthly", scope: "full", month };
    if (t.wd === 0) return { slot: "main", kind: "weekly", scope: "full", month };
    return { slot: "main", kind: "daily", scope: "pool", month };
  }
  return { slot: "extra", kind: "recheck", scope: "full", month };
}
async function setSetting(env, k, v) {
  await env.DB.prepare("INSERT INTO settings(key, value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(k, String(v)).run();
}
/* a short fingerprint of "which collections + which products" the pool consists of */
async function poolFingerprint(env) {
  const cols = (await all(env.DB.prepare("SELECT collection_id FROM pool_collections WHERE active = 1 ORDER BY collection_id"))).map((r) => String(r.collection_id));
  const prods = (await all(env.DB.prepare("SELECT DISTINCT product_id FROM pool_items WHERE active = 1 ORDER BY product_id"))).map((r) => String(r.product_id));
  const str = cols.join(",") + "|" + prods.join(",");
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return cols.length + "c" + prods.length + "p-" + h.toString(16);
}
async function scheduledJob(env, ms) {
  if (!env.DB) return { ok: false, error: "no-db" };
  await ensureSchema(env);
  dropConfigCache();
  const plan = planFor(ms);
  const st = await getSettings(env, ["fp_baseline", "recheck_left", "recheck_month"]);
  if (plan.slot === "extra") {
    const left = Number(st.recheck_left) || 0;
    if (!left || st.recheck_month !== plan.month) return { ok: true, skipped: "no recheck pending", plan };
    const r = await autoSync(env, "recheck", { scope: "full" });
    const fp = await poolFingerprint(env);
    if (r.ok && fp !== st.fp_baseline) {
      await setSetting(env, "fp_baseline", fp); await setSetting(env, "recheck_left", 0);
      await noteRun(env, "recheck", true, { note: "changed during recheck: new info adopted", fp });
    } else if (r.ok) {
      await setSetting(env, "recheck_left", left - 1);
      await noteRun(env, "recheck", true, { note: left - 1 > 0 ? "unchanged, one more check today" : "unchanged after 3 checks: confirmed and kept", fp });
    } else {
      await noteRun(env, "recheck", false, { note: "check failed; left unchanged", left });
    }
    return Object.assign({ plan }, r);
  }
  const r = await autoSync(env, plan.kind, { scope: plan.scope });
  if (plan.kind === "monthly") {
    const fp = await poolFingerprint(env);
    if (!r.ok || !st.fp_baseline || fp === st.fp_baseline) {
      /* nothing new (or the check failed): look again twice today before settling */
      if (!st.fp_baseline && r.ok) { await setSetting(env, "fp_baseline", fp); await setSetting(env, "recheck_left", 0); }
      else { await setSetting(env, "recheck_left", 2); await setSetting(env, "recheck_month", plan.month); }
      await noteRun(env, "monthly", r.ok, { note: !st.fp_baseline && r.ok ? "first baseline recorded" : "no change on the 1st (or check failed): two extra checks at 11:00 and 17:00", fp });
    } else {
      await setSetting(env, "fp_baseline", fp); await setSetting(env, "recheck_left", 0);
      await noteRun(env, "monthly", true, { note: "changed on the 1st: new info adopted", fp });
    }
  } else if (plan.kind === "weekly" || plan.kind === "daily") {
    const fp = await poolFingerprint(env);
    if (!st.fp_baseline && r.ok) await setSetting(env, "fp_baseline", fp);
  }
  return Object.assign({ plan }, r);
}
async function noteRun(env, trigger, ok, summary) {
  await env.DB.prepare("INSERT INTO sync_runs(ts, trigger, ok, summary) VALUES(?,?,?,?)").bind(new Date().toISOString(), trigger + "-note", ok ? 1 : 0, JSON.stringify(summary).slice(0, 3500)).run();
}

/* the daily job */
async function autoSync(env, trigger, opts) {
  try { return await autoSyncRun(env, trigger, opts); } finally { dropConfigCache(); }
}
async function autoSyncRun(env, trigger, opts) {
  const scope = (opts && opts.scope) || "full";
  if (!env.DB) return { ok: false, error: "no-db" };
  await ensureSchema(env);
  await env.DB.prepare("INSERT INTO settings(key, value) VALUES('last_auto_sync', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(new Date().toISOString()).run();
  const summary = { trigger, scope, added: [], retired: [], kept: 0, collections: [], codes: null, notes: [] };
  let ok = true;
  try {
    /* 010H: the daily (pool) check now also LOOKS at the Bundle page: a new bundle added in the theme editor is registered the next day instead of waiting for Sunday.
       It only ever adds; nothing is retired here (that stays with the weekly / monthly full check). A failed look never stops the pool re-read. */
    let scan;
    if (scope === "pool") {
      try { scan = await themeScan(env); } catch (e) { scan = { ok: false, sets: [], options: [], error: String((e && e.message) || e).slice(0, 120) }; }
    } else scan = await themeScan(env);
    const found = [];
    for (const c of scan.sets || []) found.push({ id: c.id, title: c.title, role: "set", handle: c.handle });
    for (const c of scan.options || []) if (!found.some((f) => f.id === c.id)) found.push({ id: c.id, title: c.title, role: "options", handle: c.handle });
    if (scan.unresolved && scan.unresolved.length) summary.notes.push("collections not readable as ids: " + JSON.stringify(scan.unresolved).slice(0, 300));
    const now = new Date().toISOString();
    if (scope === "pool") {
      const knownP = await all(env.DB.prepare("SELECT collection_id, active FROM pool_collections"));
      const fresh = [];
      for (const f of found) {
        const had = knownP.find((k) => String(k.collection_id) === f.id);
        if (had && had.active) continue;
        await env.DB.prepare(
          "INSERT INTO pool_collections(collection_id, title, active, source, role, missed, last_seen) VALUES(?,?,1,'theme',?,0,?) ON CONFLICT(collection_id) DO UPDATE SET title = COALESCE(NULLIF(excluded.title,''), title), active = 1, role = excluded.role, missed = 0, last_seen = excluded.last_seen, source = CASE WHEN source = 'manual' THEN 'manual' ELSE 'theme' END"
        ).bind(f.id, f.title || null, f.role, now).run();
        if (f.handle) await env.DB.prepare("UPDATE pool_collections SET handle = ? WHERE collection_id = ?").bind(f.handle, f.id).run();
        fresh.push(f.id); summary.added.push(f.id);
      }
      summary.notes.push("daily check: registered collections re-read" + (fresh.length ? "; new bundle(s) found on the Bundle page and registered: " + fresh.join(", ") : "; no new bundle on the Bundle page"));
      if (!scan.ok) summary.notes.push("Bundle page look failed (" + (scan.error || scan.status || scan.source || "unknown") + "): products were still re-read");
    } else if (!found.length) {
      /* a failed or empty scan must never wipe the pool */
      summary.notes.push("scan found no collections; pool left untouched (" + (scan.source || "none") + ")");
      ok = !!scan.ok;
    } else {
      const known = await all(env.DB.prepare("SELECT collection_id, source, active FROM pool_collections"));
      /* collections you registered by hand that the Bundle page does not show: kept (your backend upload wins), just reported */
      summary.manualNotOnPage = known.filter((k) => k.source === "manual" && k.active && !found.some((f) => f.id === String(k.collection_id))).map((k) => String(k.collection_id));
      for (const f of found) {
        const had = known.find((k) => String(k.collection_id) === f.id);
        if (!had || !had.active) summary.added.push(f.id);
        await env.DB.prepare(
          "INSERT INTO pool_collections(collection_id, title, active, source, role, missed, last_seen) VALUES(?,?,1,'theme',?,0,?) ON CONFLICT(collection_id) DO UPDATE SET title = COALESCE(NULLIF(excluded.title,''), title), active = 1, role = excluded.role, missed = 0, last_seen = excluded.last_seen, source = CASE WHEN source = 'manual' THEN 'manual' ELSE 'theme' END"
        ).bind(f.id, f.title || null, f.role, now).run();
        if (f.handle) await env.DB.prepare("UPDATE pool_collections SET handle = ? WHERE collection_id = ?").bind(f.handle, f.id).run();
      }
      /* theme-sourced collections that vanished from the page: retire after 2 consecutive misses */
      for (const k of known.filter((x) => x.source === "theme" && x.active && !found.some((f) => f.id === String(x.collection_id)))) {
        const row = (await all(env.DB.prepare("SELECT missed FROM pool_collections WHERE collection_id = ?").bind(String(k.collection_id))))[0];
        const missed = ((row && row.missed) || 0) + 1;
        if (missed >= 2) { await adminPoolRetire(env, String(k.collection_id)); summary.retired.push(String(k.collection_id)); }
        else await env.DB.prepare("UPDATE pool_collections SET missed = ? WHERE collection_id = ?").bind(missed, String(k.collection_id)).run();
      }
    }
    /* products of every active collection, straight from Shopline */
    for (const c of await all(env.DB.prepare("SELECT collection_id FROM pool_collections WHERE active = 1"))) {
      const r = await syncCollection(env, String(c.collection_id));
      summary.collections.push({ id: String(c.collection_id), ok: r.ok, products: r.products, variants: r.variants, status: r.status, leftOut: r.skipped && (r.skipped.onDemand.length || r.skipped.inactive.length) ? r.skipped : undefined });
      if (!r.ok) ok = false;
    }
    /* 010H: shipping classes (Made to order / Air freight only) follow their two Shopline collections, every run */
    try {
      summary.ship = await shipSync(env, {});
      for (const k of Object.keys(summary.ship)) if (summary.ship[k] && summary.ship[k].ok === false) summary.notes.push("ship class " + k + ": " + (summary.ship[k].error || ("shopline " + summary.ship[k].status)));
    } catch (e) { summary.notes.push("ship classes not updated: " + String((e && e.message) || e).slice(0, 120)); }
    /* codes follow the pool (only rebuilds when the set of collections changed) */
    try { const n = await pruneCombos(env); if (n) summary.notes.push("combined codes removed: " + n); } catch (e) { /* best effort */ }
    const ids = await liveCycleIds(env);
    if (ids.length) {
      const all2 = [];
      for (const id of ids) { const r = await adminSyncCodes(env, { cycleId: id }); all2.push(r); if (!r.ok) ok = false; }
      summary.codes = all2.length === 1 ? all2[0] : { ok: all2.every((r) => r.ok), cycles: all2 };
    } else summary.notes.push("no active cycle: codes not touched");
  } catch (e) {
    ok = false; summary.notes.push("error: " + String((e && e.message) || e).slice(0, 300));
  }
  await env.DB.prepare("INSERT INTO sync_runs(ts, trigger, ok, summary) VALUES(?,?,?,?)").bind(new Date().toISOString(), trigger, ok ? 1 : 0, JSON.stringify(summary).slice(0, 3500)).run();
  return { ok, summary };
}

/* ---------- 010F: scene pool (Shoppable Scene pages) ----------
   Own tables (scene_collections, scene_items). Nothing of the Bundle pool (pool_collections, pool_items, tiers, codes, cycles) is read, written or counted here,
   so a scene can never unlock a bundle code and a bundle sync can never touch a scene.
   A Shoppable Scene page asks GET /scene/items?collection=ID. The first time a collection is asked for, it is read from Shopline and kept in D1 (so no registration step);
   after that it is refreshed in the background when older than 30 minutes. At most SCENE_MAX scene collections are kept. */
const SCENE_MAX = 12;
const lastSceneRefresh = new Map();
/* only an explicit "available: false" counts as sold out; guessing from stock numbers could grey out something that can be bought */
function variantAvailable(v) { return !(v && typeof v === "object" && (v.available === false || v.is_available === false)); }

async function syncSceneCollection(env, id) {
  const stamp = new Date().toISOString();
  let path = "/products/collections/" + encodeURIComponent(id) + "/products.json?limit=60", pages = 0, pos = 0, n = 0;
  while (path && pages < 3) {
    const r = await sl(env, "GET", path);
    if (!r.ok) return { ok: false, status: r.status };
    const list = (r.json && r.json.products) || [];
    const stmts = [];
    for (const p of list) {
      if (p.status && p.status !== "active") continue;
      const vs = Array.isArray(p.variants) ? p.variants : [];
      const pick = vs.find(variantAvailable) || vs[0] || {};
      const avail = vs.length && !vs.some(variantAvailable) ? 0 : 1;
      stmts.push(env.DB.prepare(
        "INSERT INTO scene_items(collection_id, product_id, variant_id, title, handle, image, available, pos, active, synced_at) VALUES(?,?,?,?,?,?,?,?,1,?) " +
        "ON CONFLICT(collection_id, product_id) DO UPDATE SET variant_id = excluded.variant_id, title = excluded.title, handle = excluded.handle, " +
        "image = CASE WHEN excluded.image <> '' THEN excluded.image ELSE image END, available = excluded.available, pos = excluded.pos, active = 1, synced_at = excluded.synced_at"
      ).bind(String(id), String(p.id), String(pick.id || ""), String(p.title || "").slice(0, 200), handleOfProduct(p), imageOf(p), avail, pos++, stamp));
      n++;
    }
    for (let i = 0; i < stmts.length; i += 40) await env.DB.batch(stmts.slice(i, i + 40));
    pages++;
    const m = /<([^>]*page_info=[^>]*)>;\s*rel="next"/i.exec(r.link || "");
    const pi = m && /[?&]page_info=([^&]+)/.exec(m[1]);
    path = pi ? "/products/collections/" + encodeURIComponent(id) + "/products.json?limit=60&page_info=" + pi[1] : "";
  }
  await env.DB.prepare("UPDATE scene_items SET active = 0 WHERE collection_id = ? AND (synced_at IS NULL OR synced_at <> ?)").bind(String(id), stamp).run();
  await env.DB.prepare("INSERT INTO scene_collections(collection_id, synced_at) VALUES(?,?) ON CONFLICT(collection_id) DO UPDATE SET synced_at = excluded.synced_at").bind(String(id), stamp).run();
  return { ok: true, products: n };
}

/* GET /scene/items?collection=ID&count=N */
async function sceneItems(env, url, ctx) {
  const id = (url.searchParams.get("collection") || "").replace(/[^0-9]/g, "");
  if (!id) return { ok: false, error: "need collection" };
  const count = clampInt(url.searchParams.get("count"), 0, 12) || 8;
  const known = await all(env.DB.prepare("SELECT collection_id, synced_at FROM scene_collections"));
  const row = known.find((k) => String(k.collection_id) === id);
  if (!row && known.length >= SCENE_MAX) return { ok: false, error: "too-many-scenes" };
  const now = Date.now();
  const age = row ? now - (Date.parse(row.synced_at) || 0) : Infinity;
  if (age > 30 * 60e3 && now - (lastSceneRefresh.get(id) || 0) > 60e3) {
    lastSceneRefresh.set(id, now);
    const run = syncSceneCollection(env, id).catch((e) => ({ ok: false, detail: String((e && e.message) || e).slice(0, 120) }));
    if (!row) { const r = await run; if (!r.ok) return { ok: false, error: "sync-failed", status: r.status }; }
    else if (ctx && ctx.waitUntil) ctx.waitUntil(run);
  }
  const rows = await all(env.DB.prepare("SELECT product_id, variant_id, title, handle, image, available, lane FROM scene_items WHERE collection_id = ? AND active = 1 ORDER BY pos, rowid LIMIT ?").bind(id, count));
  return {
    ok: true, collection: id,
    items: rows.map((r) => ({ productId: String(r.product_id), variantId: String(r.variant_id || ""), title: r.title || "", image: r.image || "", url: r.handle ? "/products/" + r.handle : "", available: r.available !== 0, lane: r.lane || null }))
  };
}

/* admin: GET /admin/scene lists the scene collections; POST /admin/scene {collections:["ID", ...]} reads them now */
async function adminScene(env, body, method) {
  if (method === "POST") {
    const ids = (Array.isArray(body.collections) ? body.collections : []).map((c) => String((c && c.id) || c || "").replace(/[^0-9]/g, "")).filter(Boolean).slice(0, SCENE_MAX);
    if (!ids.length) return { ok: false, error: "need collections:[ID, ...]" };
    const out = [];
    for (const id of ids) out.push(Object.assign({ id }, await syncSceneCollection(env, id)));
    return { ok: out.every((o) => o.ok), synced: out };
  }
  const cols = await all(env.DB.prepare("SELECT c.collection_id, c.synced_at, (SELECT COUNT(*) FROM scene_items i WHERE i.collection_id = c.collection_id AND i.active = 1) AS items, (SELECT COUNT(*) FROM scene_items i WHERE i.collection_id = c.collection_id AND i.active = 1 AND i.image <> '') AS with_image FROM scene_collections c ORDER BY c.synced_at DESC"));
  return { ok: true, max: SCENE_MAX, collections: cols };
}
