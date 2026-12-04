/*
 * space-vanta-catalog (Cloudflare Worker, ES module) | CATALOG-WORKER-001
 * Single Product Data Center (Shopline Admin OpenAPI -> Cloudflare D1 -> Storefront & Downstream Workers).
 *
 * Responsibilities (Single Source of Truth):
 *   1. Syncs Shopline active products, variants, options, metafields (sv_core, sv_ship, sv_pool, sv_pick, sv_link),
 *      and custom/smart collection memberships into D1.
 *   2. Derives canonical classification labels automatically:
 *        - mode: 'mto' | 'regular'
 *        - airOnly: true | false
 *        - bundlePool: true | false
 *        - mtoCustomizable: true | false
 *        - laneCode / laneLabel: '01 Regular' | '02 Air freight only · Regular/Made to order' | '03 Made to order'
 *      Precedence: Manual D1 rule (exclude/include) > Metafield (sv_core / sv_ship / sv_pool) > Collection role > template_suffix.
 *   3. Serves fast, edge-cacheable read-only JSON to the storefront (MTO 2.0, Bundle 2.0, PDP, Collection, Cart)
 *      and downstream specialized workers (Shipping, Bundle, MTO Status).
 *
 * Public Routes (CORS allow-list):
 *   GET  /                                      health check
 *   GET  /catalog/product?id=ID | ?handle=H     normalized single product + canonical labels + variants/options
 *   GET  /catalog/products?ids=ID1,ID2          batch product lookup (max 50)
 *   GET  /catalog/mto?category=&exclude=&count= MTO customizable product pool (for MTO 2.0 Mother/Sub models)
 *   GET  /catalog/bundle-pool?collection=&count=Normalized bundle pool products (for Bundle 2.0)
 *   GET  /catalog/classes                       { air:[], mto:[], bundle:[], mtoCustomizable:[] } (drop-in for Shipping/Cart/mark.js)
 *
 * Webhook Route:
 *   POST /shopline/webhook                      products/create, products/update, products/delete, collections/update
 *
 * Admin Routes (secret ADMIN_KEY via header x-sv-admin or ?k=KEY):
 *   GET  /admin/status                          counts, collection roles, override rules, recent sync runs
 *   GET  /admin/probe?id=ID | ?handle=H         live Shopline product + metafield endpoint diagnostic + derived labels
 *   GET|POST /admin/sync                        run full sync now (&metafields=0 to skip per-product metafields)
 *   GET  /admin/sync-product?id=ID              sync one product + metafields immediately
 *   GET  /admin/collections                     list all synced collections with assigned roles
 *   GET|POST /admin/collection-role             set role: ?id=CID&role=mto|air|bundle|scene|pick|category|clear
 *   GET  /admin/rules                           list manual include/exclude overrides
 *   GET|POST /admin/rule-set                    ?flag=mto|air|bundle|mto_customizable&id=PID&action=include|exclude|clear&note=...
 *
 * Required Secrets / Env:
 *   DB (D1 binding), ADMIN_KEY, SHOPLINE_ACCESS_TOKEN, SHOPLINE_APP_SECRET (for webhook HMAC)
 * Optional Vars:
 *   SHOPLINE_HANDLE (default: space-206e), SHOPLINE_API_VERSION (default: v20260901), ALLOWED_ORIGINS
 */

const VERSION = "CATALOG-WORKER-001";
const SCHEMA_VER = "001";
const DEFAULT_ORIGINS = [
  "https://spacevanta.com",
  "https://www.spacevanta.com",
  "https://space-206e.myshopline.com"
];
const VALID_ROLES = ["", "mto", "air", "bundle", "scene", "pick", "category"];
const VALID_FLAGS = ["mto", "air", "bundle", "mto_customizable"];

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runFullSync(env, "cron", { metafields: true }).catch(() => {}));
  },

  async fetch(req, env, ctx) {
    const origin = req.headers.get("Origin") || "";
    const allowed = env.ALLOWED_ORIGINS
      ? String(env.ALLOWED_ORIGINS).split(",").map((s) => s.trim()).filter(Boolean)
      : DEFAULT_ORIGINS;
    const okOrigin = !origin || allowed.indexOf(origin) >= 0;
    const cors = {
      "Access-Control-Allow-Origin": okOrigin && origin ? origin : allowed[0],
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, x-sv-admin",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin"
    };
    const send = (body, status = 200, extra) =>
      new Response(JSON.stringify(body), {
        status,
        headers: Object.assign({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }, cors, extra || {})
      });

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    const url = new URL(req.url);
    const path = url.pathname;

    /* Webhook does not come from a browser origin */
    if (path === "/shopline/webhook" && req.method === "POST") {
      if (!env.DB) return send({ ok: false, error: "no-db" }, 503);
      await ensureSchema(env);
      return send(await handleWebhook(req, env, ctx));
    }

    if (!okOrigin && path.indexOf("/admin/") !== 0) {
      return send({ ok: false, error: "origin-not-allowed" }, 403);
    }

    try {
      if (path === "/" && req.method === "GET") {
        let count = 0;
        if (env.DB) {
          try {
            await ensureSchema(env);
            const r = (await all(env.DB.prepare("SELECT COUNT(*) AS n FROM catalog_products WHERE status = 'active'")))[0];
            count = Number((r && r.n) || 0);
          } catch (e) {}
        }
        return send({ ok: true, service: "space-vanta-catalog", version: VERSION, db: !!env.DB, activeProducts: count });
      }

      /* ---------- Admin routes ---------- */
      if (path.indexOf("/admin/") === 0) {
        const given = req.headers.get("x-sv-admin") || req.headers.get("x-admin-key") || url.searchParams.get("k") || "";
        if (!env.ADMIN_KEY || given !== env.ADMIN_KEY) {
          return send({ ok: false, error: "forbidden", hint: "Provide ADMIN_KEY via header x-sv-admin or ?k=KEY" }, 403);
        }
        if (!env.DB) return send({ ok: false, error: "no-db", hint: "Bind D1 database as DB" }, 503);
        await ensureSchema(env);
        const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};

        if (path === "/admin/status" && req.method === "GET") return send(await adminStatus(env));
        if (path === "/admin/probe" && req.method === "GET") return send(await adminProbe(env, url));
        if (path === "/admin/sync" && (req.method === "GET" || req.method === "POST")) {
          const mf = url.searchParams.get("metafields") !== "0" && body.metafields !== false;
          return send(await runFullSync(env, "manual", { metafields: mf }));
        }
        if (path === "/admin/sync-product" && req.method === "GET") {
          const pid = cleanId(url.searchParams.get("id"));
          if (!pid) return send({ ok: false, error: "need ?id=PRODUCT_ID" }, 400);
          return send(await syncSingleProductById(env, pid));
        }
        if (path === "/admin/collections" && req.method === "GET") {
          return send({ ok: true, collections: await all(env.DB.prepare("SELECT * FROM catalog_collections ORDER BY role DESC, title")) });
        }
        if (path === "/admin/collection-role") {
          const cid = cleanId(body.id || url.searchParams.get("id"));
          const rawRole = String(body.role != null ? body.role : (url.searchParams.get("role") || "")).trim().toLowerCase();
          const role = rawRole === "clear" ? "" : rawRole;
          if (!cid || VALID_ROLES.indexOf(role) < 0) return send({ ok: false, error: "need id and role in " + VALID_ROLES.join("|") + "|clear" }, 400);
          await env.DB.prepare("UPDATE catalog_collections SET role = ? WHERE collection_id = ?").bind(role, cid).run();
          await recomputeAllDerived(env);
          return send({ ok: true, collectionId: cid, role });
        }
        if (path === "/admin/rules" && req.method === "GET") {
          return send({ ok: true, rules: await all(env.DB.prepare("SELECT * FROM catalog_rules ORDER BY flag, product_id")) });
        }
        if (path === "/admin/rule-set") {
          const flag = String(body.flag || url.searchParams.get("flag") || "").trim().toLowerCase();
          const pid = cleanId(body.id || body.productId || url.searchParams.get("id"));
          const act = String(body.action || url.searchParams.get("action") || "").trim().toLowerCase();
          const note = String(body.note || url.searchParams.get("note") || "").slice(0, 160);
          if (VALID_FLAGS.indexOf(flag) < 0 || !pid || ["include", "exclude", "clear"].indexOf(act) < 0) {
            return send({ ok: false, error: "need flag (mto|air|bundle|mto_customizable), id, action (include|exclude|clear)" }, 400);
          }
          if (act === "clear") {
            await env.DB.prepare("DELETE FROM catalog_rules WHERE flag = ? AND product_id = ?").bind(flag, pid).run();
          } else {
            await env.DB.prepare(
              "INSERT INTO catalog_rules(flag, product_id, action, note, updated_at) VALUES(?,?,?,?,?) " +
              "ON CONFLICT(flag, product_id) DO UPDATE SET action = excluded.action, note = excluded.note, updated_at = excluded.updated_at"
            ).bind(flag, pid, act, note, new Date().toISOString()).run();
          }
          await recomputeSingleProduct(env, pid);
          return send({ ok: true, flag, productId: pid, action: act });
        }
        return send({ ok: false, error: "not-found" }, 404);
      }

      /* ---------- Public read-only Catalog routes ---------- */
      if (!env.DB) return send({ ok: false, error: "no-db" }, 503);
      await ensureSchema(env);

      const cacheHdr = { "Cache-Control": "public, max-age=60, stale-while-revalidate=180" };
      if (path === "/catalog/product" && req.method === "GET") {
        const res = await publicProduct(env, url);
        return send(res, res.ok ? 200 : 404, res.ok ? cacheHdr : undefined);
      }
      if (path === "/catalog/products" && req.method === "GET") {
        const res = await publicProductsBatch(env, url);
        return send(res, 200, res.ok ? cacheHdr : undefined);
      }
      if (path === "/catalog/mto" && req.method === "GET") {
        const res = await publicMtoPool(env, url);
        return send(res, 200, res.ok ? cacheHdr : undefined);
      }
      if (path === "/catalog/bundle-pool" && req.method === "GET") {
        const res = await publicBundlePool(env, url);
        return send(res, 200, res.ok ? cacheHdr : undefined);
      }
      if (path === "/catalog/classes" && req.method === "GET") {
        const res = await publicClasses(env);
        return send(res, 200, res.ok ? cacheHdr : undefined);
      }
      return send({ ok: false, error: "not-found" }, 404);
    } catch (e) {
      return send({ ok: false, error: "internal", detail: String((e && e.message) || e).slice(0, 300) }, 500);
    }
  }
};

/* ---------- helpers ---------- */
const all = async (st) => ((await st.all()).results) || [];
const cleanId = (v) => { const s = String(v || "").trim(); return /^\d{4,40}$/.test(s) ? s : ""; };
const cleanHandle = (v) => String(v || "").trim().toLowerCase().replace(/[^a-z0-9\-_]/g, "");
const clampInt = (v, lo, hi) => { const n = parseInt(v, 10); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : lo; };
const safeJson = (s, fb) => { try { return JSON.parse(s); } catch (e) { return fb; } };
const httpsUrl = (u) => {
  const t = typeof u === "string" ? u.trim() : "";
  if (/^https:\/\//i.test(t)) return t;
  if (/^\/\/[a-z0-9]/i.test(t)) return "https:" + t;
  return "";
};
const slugify = (t) => String(t || "").toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const isTruthy = (v) => v === true || v === 1 || /^(true|1|yes|on)$/i.test(String(v || "").trim());
const isFalsy = (v) => v === false || v === 0 || /^(false|0|no|off)$/i.test(String(v || "").trim());

function hash32(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(16);
}

/* ---------- D1 Schema Guard ---------- */
let schemaReady = false, schemaP = null;
async function ensureSchema(env) {
  if (schemaReady) return;
  if (!schemaP) schemaP = ensureSchemaRun(env).then(() => { schemaReady = true; }, (e) => { schemaP = null; throw e; });
  return schemaP;
}
async function ensureSchemaRun(env) {
  try {
    const r = (await all(env.DB.prepare("SELECT value FROM settings WHERE key = 'schema_ver'")))[0];
    if (r && r.value === SCHEMA_VER) return;
  } catch (e) {}
  await env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS catalog_products (product_id TEXT PRIMARY KEY, handle TEXT NOT NULL DEFAULT '', title TEXT NOT NULL DEFAULT '', product_type TEXT NOT NULL DEFAULT '', template_suffix TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'active', published INTEGER NOT NULL DEFAULT 1, vendor TEXT NOT NULL DEFAULT '', tags_json TEXT NOT NULL DEFAULT '[]', image TEXT NOT NULL DEFAULT '', url TEXT NOT NULL DEFAULT '', grams INTEGER NOT NULL DEFAULT 0, price_minor INTEGER NOT NULL DEFAULT 0, currency TEXT NOT NULL DEFAULT '', available INTEGER NOT NULL DEFAULT 1, variants_count INTEGER NOT NULL DEFAULT 0, default_variant_id TEXT NOT NULL DEFAULT '', variants_json TEXT NOT NULL DEFAULT '[]', options_json TEXT NOT NULL DEFAULT '[]', metafields_json TEXT NOT NULL DEFAULT '{}', collections_json TEXT NOT NULL DEFAULT '[]', mode TEXT NOT NULL DEFAULT 'regular', air_only INTEGER NOT NULL DEFAULT 0, bundle_pool INTEGER NOT NULL DEFAULT 0, mto_customizable INTEGER NOT NULL DEFAULT 0, lane_code TEXT NOT NULL DEFAULT '01', lane_label TEXT NOT NULL DEFAULT 'Regular', category_key TEXT NOT NULL DEFAULT '', scene_slugs_json TEXT NOT NULL DEFAULT '[]', links_json TEXT NOT NULL DEFAULT '{}', sig TEXT NOT NULL DEFAULT '', updated_at TEXT, synced_at TEXT)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS catalog_collections (collection_id TEXT PRIMARY KEY, handle TEXT NOT NULL DEFAULT '', title TEXT NOT NULL DEFAULT '', kind TEXT NOT NULL DEFAULT 'custom', role TEXT NOT NULL DEFAULT '', products_count INTEGER NOT NULL DEFAULT 0, synced_at TEXT)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS catalog_collection_members (collection_id TEXT NOT NULL, product_id TEXT NOT NULL, pos INTEGER NOT NULL DEFAULT 0, synced_at TEXT, PRIMARY KEY (collection_id, product_id))"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS catalog_rules (flag TEXT NOT NULL, product_id TEXT NOT NULL, action TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', updated_at TEXT, PRIMARY KEY (flag, product_id))"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS sync_runs (id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT NOT NULL, trigger TEXT, ok INTEGER, summary TEXT)"),
    env.DB.prepare("INSERT INTO settings(key, value) VALUES('schema_ver', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(SCHEMA_VER)
  ]);
}

async function getSetting(env, k) {
  const r = (await all(env.DB.prepare("SELECT value FROM settings WHERE key = ?").bind(k)))[0];
  return r ? r.value : "";
}
async function setSetting(env, k, v) {
  await env.DB.prepare("INSERT INTO settings(key, value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(k, String(v)).run();
}

/* ---------- Shopline OpenAPI Client (matches worker-bundle-010K.js) ---------- */
function slBase(env) {
  return "https://" + (env.SHOPLINE_HANDLE || "space-206e") + ".myshopline.com/admin/openapi/" + (env.SHOPLINE_API_VERSION || "v20260901");
}
async function sl(env, method, path, body) {
  const ctl = new AbortController();
  const to = setTimeout(() => ctl.abort(), Number(env.SHOPLINE_TIMEOUT_MS) || 9000);
  try {
    const res = await fetch(slBase(env) + path, {
      method,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        Authorization: "Bearer " + env.SHOPLINE_ACCESS_TOKEN
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctl.signal
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch (e) {}
    return { status: res.status, ok: res.ok, json, text: json ? undefined : text.slice(0, 300), link: res.headers.get("link") || "" };
  } catch (e) {
    return { status: 0, ok: false, json: null, text: String((e && e.message) || e).slice(0, 120), link: "" };
  } finally {
    clearTimeout(to);
  }
}

function nextPageInfo(linkHeader) {
  const m = /<([^>]*page_info=[^>]*)>;\s*rel="next"/i.exec(linkHeader || "");
  const pi = m && /[?&]page_info=([^&]+)/.exec(m[1]);
  return pi ? pi[1] : "";
}

/* ---------- Defensive Shopline Product Parsers ---------- */
function imageOf(p) {
  const pick = (o) => (o && typeof o === "object" ? httpsUrl(o.src || o.url || o.image_url || o.original_src || o.preview_image) : httpsUrl(o));
  const list = [p.image, p.featured_image, p.featured_media, p.cover_image];
  for (const a of [p.images, p.media, p.medias]) if (Array.isArray(a)) list.push(...a.slice(0, 3));
  for (const v of (p.variants || []).slice(0, 3)) list.push(v && (v.image || v.featured_image));
  for (const c of list) { const u = pick(c); if (u) return u; }
  return "";
}

function handleOfProduct(p) {
  return String(p.handle || p.product_handle || p.url_handle || "").replace(/[^a-zA-Z0-9\-_%.]/g, "") || slugify(p.title);
}

function variantSellable(v) {
  if (!v || typeof v !== "object") return true;
  if (v.available === false || v.is_available === false) return false;
  if (v.available === true || v.is_available === true) return true;
  const tracked = v.inventory_tracker === true || v.inventory_tracker === "true" || v.inventory_tracker === 1;
  const qty = Number(v.inventory_quantity), pol = String(v.inventory_policy || "").toLowerCase();
  if (tracked && Number.isFinite(qty) && qty <= 0 && pol === "deny") return false;
  return true;
}

function toMinorPrice(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.round(n * 100);
}

function gramsOfVariant(v) {
  if (!v) return 0;
  if (Number(v.grams) > 0) return Math.round(Number(v.grams));
  const w = Number(v.weight);
  if (!Number.isFinite(w) || w <= 0) return 0;
  const unit = String(v.weight_unit || "g").toLowerCase();
  if (unit === "kg") return Math.round(w * 1000);
  if (unit === "lb" || unit === "lbs") return Math.round(w * 453.592);
  if (unit === "oz") return Math.round(w * 28.3495);
  return Math.round(w);
}

function parseTags(raw) {
  if (Array.isArray(raw)) return raw.map((x) => String(x || "").trim()).filter(Boolean);
  return String(raw || "").split(",").map((x) => x.trim()).filter(Boolean);
}

/* ---------- Resilient Shopline Metafield Reader ---------- */
let cachedMfPattern = "";
const MF_PATTERNS = [
  "/products/{id}/metafields.json?limit=50",
  "/products/products/{id}/metafields.json?limit=50",
  "/metafields.json?owner_resource=product&owner_id={id}&limit=50"
];

async function fetchProductMetafields(env, productId) {
  if (!cachedMfPattern) cachedMfPattern = await getSetting(env, "metafield_pattern");
  const patterns = cachedMfPattern ? [cachedMfPattern].concat(MF_PATTERNS.filter((x) => x !== cachedMfPattern)) : MF_PATTERNS;
  const trial = [];
  for (const pat of patterns) {
    const path = pat.replace("{id}", encodeURIComponent(productId));
    const r = await sl(env, "GET", path);
    trial.push({ pat, status: r.status });
    if (r.ok && r.json) {
      const list = Array.isArray(r.json.metafields) ? r.json.metafields : (Array.isArray(r.json.data) ? r.json.data : null);
      if (list) {
        if (cachedMfPattern !== pat) { cachedMfPattern = pat; await setSetting(env, "metafield_pattern", pat); }
        const map = {};
        for (const m of list) {
          if (!m || !m.namespace || !m.key) continue;
          map[String(m.namespace) + "." + String(m.key)] = m.value;
        }
        return { ok: true, map, pattern: pat, trial };
      }
    }
  }
  return { ok: false, map: {}, pattern: "", trial };
}

/* ---------- Canonical Label Derivation (Single Source of Truth) ---------- */
function deriveCategoryKey(productType, mf, cols) {
  const s = [
    String(productType || ""),
    String(mf["sv_core.category"] || ""),
    String(mf["sv_pick.parent"] || ""),
    cols.map((c) => c.handle + " " + c.title).join(" ")
  ].join(" ").toLowerCase();
  if (/breakfast|drink|coffee|tea|cocoa|oil/.test(s)) return "breakfast";
  if (/snack|treat|chocolat|matcha|sweet/.test(s)) return "snacks";
  if (/home|hygiene|living|kitchen|care|essential/.test(s)) return "home";
  return "";
}

function deriveLabels(rec, mf, cols, rulesByFlag) {
  const pid = String(rec.product_id);
  const colRoles = new Set(cols.map((c) => c.role).filter(Boolean));
  const tags = safeJson(rec.tags_json, []).map((t) => String(t).toLowerCase());

  const applyRule = (flag, val) => {
    const act = rulesByFlag[flag] && rulesByFlag[flag].get(pid);
    if (act === "include") return true;
    if (act === "exclude") return false;
    return val;
  };

  /* 1. Made to Order */
  let isMto = rec.template_suffix === "on-demand" || colRoles.has("mto") || tags.indexOf("sv:mto") >= 0;
  if (mf["sv_core.mode"] != null) isMto = /^(mto|on-demand|ondemand)$/i.test(String(mf["sv_core.mode"]));
  if (mf["sv_core.mto"] != null) isMto = isTruthy(mf["sv_core.mto"]);
  isMto = applyRule("mto", isMto);

  /* 2. Air freight only */
  let isAir = colRoles.has("air") || tags.indexOf("sv:air-only") >= 0;
  if (mf["sv_ship.air_only"] != null) isAir = isTruthy(mf["sv_ship.air_only"]);
  if (mf["sv_core.air_only"] != null) isAir = isTruthy(mf["sv_core.air_only"]);
  isAir = applyRule("air", isAir);

  /* 3. Bundle pool */
  let isBundle = colRoles.has("bundle") || tags.indexOf("sv:bundle-pool") >= 0;
  if (mf["sv_pool.bundle"] != null) isBundle = isTruthy(mf["sv_pool.bundle"]);
  if (mf["sv_core.bundle_pool"] != null) isBundle = isTruthy(mf["sv_core.bundle_pool"]);
  isBundle = applyRule("bundle", isBundle);

  /* 4. MTO Customizable (defaults to isMto unless explicitly enabled/disabled via sv_core.mto_customizable or rule) */
  let isMtoCust = isMto;
  if (mf["sv_core.mto_customizable"] != null) {
    if (isTruthy(mf["sv_core.mto_customizable"])) isMtoCust = true;
    else if (isFalsy(mf["sv_core.mto_customizable"])) isMtoCust = false;
  }
  isMtoCust = applyRule("mto_customizable", isMtoCust);

  /* 5. Lane code & label (exact match with PDP mark.js rules) */
  const laneCode = isAir ? "02" : (isMto ? "03" : "01");
  const laneLabel = isAir
    ? (isMto ? "Air freight only · Made to order" : "Air freight only · Regular")
    : (isMto ? "Made to order" : "Regular");

  /* 6. Scene slugs & structured links */
  const scenes = [];
  for (const c of cols) if (c.role === "scene" && c.handle) scenes.push(c.handle);
  for (const t of tags) if (t.indexOf("scene:") === 0) { const slg = t.slice(6).trim(); if (slg && scenes.indexOf(slg) < 0) scenes.push(slg); }
  const links = {
    narrow: mf["sv_link.narrow_url"] ? { url: String(mf["sv_link.narrow_url"]), title: String(mf["sv_link.narrow_title"] || ""), note: String(mf["sv_link.narrow_note"] || "") } : null,
    scene: mf["sv_link.scene_url"] ? { url: String(mf["sv_link.scene_url"]), title: String(mf["sv_link.scene_title"] || ""), note: String(mf["sv_link.scene_note"] || "") } : null,
    match: mf["sv_link.match_url"] ? { url: String(mf["sv_link.match_url"]), title: String(mf["sv_link.match_title"] || ""), note: String(mf["sv_link.match_note"] || "") } : null,
    bundleUrl: mf["sv_pool.bundle_url"] ? String(mf["sv_pool.bundle_url"]) : ""
  };

  return {
    mode: isMto ? "mto" : "regular",
    air_only: isAir ? 1 : 0,
    bundle_pool: isBundle ? 1 : 0,
    mto_customizable: isMtoCust ? 1 : 0,
    lane_code: laneCode,
    lane_label: laneLabel,
    category_key: deriveCategoryKey(rec.product_type, mf, cols),
    scene_slugs_json: JSON.stringify(scenes),
    links_json: JSON.stringify(links)
  };
}

async function loadRuleMaps(env) {
  const out = { mto: new Map(), air: new Map(), bundle: new Map(), mto_customizable: new Map() };
  for (const r of await all(env.DB.prepare("SELECT flag, product_id, action FROM catalog_rules"))) {
    if (out[r.flag]) out[r.flag].set(String(r.product_id), String(r.action));
  }
  return out;
}

function normalizeShoplineProduct(p, currency) {
  const vs = Array.isArray(p.variants) ? p.variants : [];
  const normVariants = vs.map((v) => ({
    id: String(v.id || ""),
    title: String(v.title || ""),
    sku: String(v.sku || ""),
    priceMinor: toMinorPrice(v.price),
    grams: gramsOfVariant(v),
    available: variantSellable(v),
    options: [v.option1, v.option2, v.option3].filter((x) => x != null && String(x) !== "")
  })).filter((v) => v.id);
  const firstAvail = normVariants.find((v) => v.available) || normVariants[0] || null;
  const maxGrams = normVariants.reduce((m, v) => Math.max(m, v.grams), 0);
  const normOptions = (Array.isArray(p.options) ? p.options : []).map((o) => ({
    name: String((o && o.name) || ""),
    values: Array.isArray(o && o.values) ? o.values.map(String) : []
  })).filter((o) => o.name && !(o.values.length === 1 && /default title/i.test(o.values[0])));
  const handle = handleOfProduct(p);
  return {
    product_id: String(p.id),
    handle,
    title: String(p.title || "").slice(0, 220),
    product_type: String(p.product_type || ""),
    template_suffix: String(p.template_suffix || ""),
    status: String(p.status || "active").toLowerCase(),
    published: p.published_at === null ? 0 : 1,
    vendor: String(p.vendor || ""),
    tags_json: JSON.stringify(parseTags(p.tags)),
    image: imageOf(p),
    url: handle ? "/products/" + handle : "",
    grams: maxGrams,
    price_minor: firstAvail ? firstAvail.priceMinor : 0,
    currency: currency || "",
    available: normVariants.length ? (normVariants.some((v) => v.available) ? 1 : 0) : 1,
    variants_count: normVariants.length,
    default_variant_id: firstAvail ? firstAvail.id : "",
    variants_json: JSON.stringify(normVariants),
    options_json: JSON.stringify(normOptions),
    updated_at: String(p.updated_at || new Date().toISOString())
  };
}

/* ---------- Full Sync & Collection Sync ---------- */
async function syncCollections(env, stamp) {
  const existingRoles = new Map(
    (await all(env.DB.prepare("SELECT collection_id, role FROM catalog_collections"))).map((r) => [String(r.collection_id), String(r.role || "")])
  );
  const cols = [];
  for (const [kind, endpoint] of [["custom", "/products/custom_collections.json?limit=250"], ["smart", "/products/smart_collections.json?limit=250"]]) {
    let path = endpoint, pages = 0;
    while (path && pages < 10) {
      const r = await sl(env, "GET", path);
      if (!r.ok || !r.json) break;
      const list = r.json.custom_collections || r.json.smart_collections || r.json.collections || [];
      for (const c of list) {
        if (!c || !c.id) continue;
        const cid = String(c.id);
        let role = existingRoles.get(cid) || "";
        if (!role) {
          const h = String(c.handle || "").toLowerCase();
          if (/^pick-/.test(h)) role = "pick";
          else if (/^(breakfast-drinks|snacks-treats|home-essentials|home-hygiene)$/.test(h)) role = "category";
        }
        cols.push({ collection_id: cid, handle: String(c.handle || slugify(c.title)), title: String(c.title || ""), kind, role });
      }
      pages++;
      const pi = nextPageInfo(r.link);
      path = pi ? endpoint + "&page_info=" + pi : "";
    }
  }
  const stmts = cols.map((c) =>
    env.DB.prepare(
      "INSERT INTO catalog_collections(collection_id, handle, title, kind, role, synced_at) VALUES(?,?,?,?,?,?) " +
      "ON CONFLICT(collection_id) DO UPDATE SET handle = excluded.handle, title = excluded.title, kind = excluded.kind, synced_at = excluded.synced_at"
    ).bind(c.collection_id, c.handle, c.title, c.kind, c.role, stamp)
  );
  for (let i = 0; i < stmts.length; i += 40) await env.DB.batch(stmts.slice(i, i + 40));

  /* Read member lists for collections that have a role (or up to 25 collections) to stay well under Worker subrequest budget */
  const memMap = new Map();
  const toScan = cols.filter((c) => c.role).concat(cols.filter((c) => !c.role)).slice(0, 25);
  for (const c of toScan) {
    let path = "/products/collections/" + encodeURIComponent(c.collection_id) + "/products.json?limit=250&fields=id,status";
    let pos = 0, pages = 0;
    const mStmts = [];
    while (path && pages < 5) {
      const r = await sl(env, "GET", path);
      if (!r.ok || !r.json) break;
      for (const p of (r.json.products || [])) {
        if (!p || !p.id) continue;
        const pid = String(p.id);
        mStmts.push(env.DB.prepare("INSERT INTO catalog_collection_members(collection_id, product_id, pos, synced_at) VALUES(?,?,?,?) ON CONFLICT(collection_id, product_id) DO UPDATE SET pos = excluded.pos, synced_at = excluded.synced_at").bind(c.collection_id, pid, pos++, stamp));
        if (!memMap.has(pid)) memMap.set(pid, []);
        memMap.get(pid).push({ id: c.collection_id, handle: c.handle, title: c.title, role: c.role });
      }
      pages++;
      const pi = nextPageInfo(r.link);
      path = pi ? "/products/collections/" + encodeURIComponent(c.collection_id) + "/products.json?limit=250&fields=id,status&page_info=" + pi : "";
    }
    for (let i = 0; i < mStmts.length; i += 40) await env.DB.batch(mStmts.slice(i, i + 40));
    if (pos > 0) {
      await env.DB.prepare("DELETE FROM catalog_collection_members WHERE collection_id = ? AND synced_at <> ?").bind(c.collection_id, stamp).run();
      await env.DB.prepare("UPDATE catalog_collections SET products_count = ? WHERE collection_id = ?").bind(pos, c.collection_id).run();
    }
  }
  return { count: cols.length, scanned: toScan.length, memMap };
}

async function runFullSync(env, trigger, opts) {
  const t0 = Date.now(), stamp = new Date().toISOString();
  await ensureSchema(env);
  const summary = { trigger, products: 0, active: 0, metafieldsRead: 0, collections: 0, notes: [] };
  let ok = true;
  try {
    /* 1. Shop currency */
    let currency = await getSetting(env, "shop_currency");
    if (!currency) {
      const sh = await sl(env, "GET", "/merchants/shop.json");
      const cur = sh.ok && sh.json && sh.json.shop && sh.json.shop.currency;
      if (cur) { currency = String(cur).toUpperCase(); await setSetting(env, "shop_currency", currency); }
    }

    /* 2. Collections + memberships */
    const colRes = await syncCollections(env, stamp);
    summary.collections = colRes.count;

    /* 3. Existing metafields cache in D1 + manual rules */
    const existingMf = new Map(
      (await all(env.DB.prepare("SELECT product_id, metafields_json FROM catalog_products"))).map((r) => [String(r.product_id), safeJson(r.metafields_json, {})])
    );
    const rulesByFlag = await loadRuleMaps(env);

    /* 4. Paginate all Shopline products */
    let path = "/products/products.json?limit=250", pages = 0;
    const rawProducts = [];
    while (path && pages < 20) {
      const r = await sl(env, "GET", path);
      if (!r.ok || !r.json) { ok = false; summary.notes.push("products fetch failed: HTTP " + r.status); break; }
      for (const p of (r.json.products || [])) if (p && p.id) rawProducts.push(p);
      pages++;
      const pi = nextPageInfo(r.link);
      path = pi ? "/products/products.json?limit=250&page_info=" + pi : "";
    }

    if (!rawProducts.length && existingMf.size > 0) {
      ok = false;
      summary.notes.push("Shopline returned 0 products; existing D1 catalog preserved");
    } else {
      const stmts = [];
      let mfBudget = opts && opts.metafields === false ? 0 : 35; /* safe subrequest budget per Worker invocation */
      for (const p of rawProducts) {
        const rec = normalizeShoplineProduct(p, currency);
        let mf = existingMf.get(rec.product_id) || {};
        if (mfBudget > 0 && rec.status === "active") {
          const mRes = await fetchProductMetafields(env, rec.product_id);
          if (mRes.ok) { mf = mRes.map; summary.metafieldsRead++; }
          mfBudget--;
        }
        const cols = colRes.memMap.get(rec.product_id) || [];
        const derived = deriveLabels(rec, mf, cols, rulesByFlag);
        const sig = hash32([rec.title, rec.handle, rec.price_minor, rec.available, rec.grams, derived.mode, derived.air_only, derived.bundle_pool, derived.mto_customizable].join("|"));
        summary.products++;
        if (rec.status === "active") summary.active++;
        stmts.push(env.DB.prepare(
          "INSERT INTO catalog_products(product_id, handle, title, product_type, template_suffix, status, published, vendor, tags_json, image, url, grams, price_minor, currency, available, variants_count, default_variant_id, variants_json, options_json, metafields_json, collections_json, mode, air_only, bundle_pool, mto_customizable, lane_code, lane_label, category_key, scene_slugs_json, links_json, sig, updated_at, synced_at) " +
          "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) " +
          "ON CONFLICT(product_id) DO UPDATE SET handle=excluded.handle, title=excluded.title, product_type=excluded.product_type, template_suffix=excluded.template_suffix, status=excluded.status, published=excluded.published, vendor=excluded.vendor, tags_json=excluded.tags_json, image=CASE WHEN excluded.image<>'' THEN excluded.image ELSE image END, url=excluded.url, grams=excluded.grams, price_minor=excluded.price_minor, currency=excluded.currency, available=excluded.available, variants_count=excluded.variants_count, default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, options_json=excluded.options_json, metafields_json=excluded.metafields_json, collections_json=excluded.collections_json, mode=excluded.mode, air_only=excluded.air_only, bundle_pool=excluded.bundle_pool, mto_customizable=excluded.mto_customizable, lane_code=excluded.lane_code, lane_label=excluded.lane_label, category_key=excluded.category_key, scene_slugs_json=excluded.scene_slugs_json, links_json=excluded.links_json, sig=excluded.sig, updated_at=excluded.updated_at, synced_at=excluded.synced_at"
        ).bind(
          rec.product_id, rec.handle, rec.title, rec.product_type, rec.template_suffix, rec.status, rec.published, rec.vendor,
          rec.tags_json, rec.image, rec.url, rec.grams, rec.price_minor, rec.currency, rec.available, rec.variants_count,
          rec.default_variant_id, rec.variants_json, rec.options_json, JSON.stringify(mf), JSON.stringify(cols),
          derived.mode, derived.air_only, derived.bundle_pool, derived.mto_customizable, derived.lane_code, derived.lane_label,
          derived.category_key, derived.scene_slugs_json, derived.links_json, sig, rec.updated_at, stamp
        ));
      }
      for (let i = 0; i < stmts.length; i += 30) await env.DB.batch(stmts.slice(i, i + 30));
      if (ok && rawProducts.length > 0) {
        await env.DB.prepare("UPDATE catalog_products SET status = 'archived' WHERE synced_at <> ?").bind(stamp).run();
        await setSetting(env, "last_full_sync", stamp);
      }
    }
  } catch (e) {
    ok = false;
    summary.notes.push("exception: " + String((e && e.message) || e).slice(0, 220));
  }
  summary.ms = Date.now() - t0;
  await env.DB.prepare("INSERT INTO sync_runs(ts, trigger, ok, summary) VALUES(?,?,?,?)").bind(stamp, trigger, ok ? 1 : 0, JSON.stringify(summary).slice(0, 3500)).run();
  return { ok, summary };
}

async function syncSingleProductById(env, pid) {
  const stamp = new Date().toISOString();
  const r = await sl(env, "GET", "/products/products/" + encodeURIComponent(pid) + ".json");
  if (!r.ok || !r.json || !r.json.product) {
    if (r.status === 404) {
      await env.DB.prepare("UPDATE catalog_products SET status = 'deleted', synced_at = ? WHERE product_id = ?").bind(stamp, pid).run();
      return { ok: true, deleted: true, productId: pid };
    }
    return { ok: false, status: r.status, detail: r.json || r.text };
  }
  const currency = await getSetting(env, "shop_currency");
  const rec = normalizeShoplineProduct(r.json.product, currency);
  const mRes = await fetchProductMetafields(env, pid);
  const mf = mRes.ok ? mRes.map : safeJson(((await all(env.DB.prepare("SELECT metafields_json FROM catalog_products WHERE product_id = ?").bind(pid)))[0] || {}).metafields_json, {});
  const cols = await all(env.DB.prepare("SELECT c.collection_id AS id, c.handle, c.title, c.role FROM catalog_collection_members m JOIN catalog_collections c ON c.collection_id = m.collection_id WHERE m.product_id = ?").bind(pid));
  const rulesByFlag = await loadRuleMaps(env);
  const derived = deriveLabels(rec, mf, cols, rulesByFlag);
  const sig = hash32([rec.title, rec.handle, rec.price_minor, rec.available, rec.grams, derived.mode, derived.air_only, derived.bundle_pool, derived.mto_customizable].join("|"));
  await env.DB.prepare(
    "INSERT INTO catalog_products(product_id, handle, title, product_type, template_suffix, status, published, vendor, tags_json, image, url, grams, price_minor, currency, available, variants_count, default_variant_id, variants_json, options_json, metafields_json, collections_json, mode, air_only, bundle_pool, mto_customizable, lane_code, lane_label, category_key, scene_slugs_json, links_json, sig, updated_at, synced_at) " +
    "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) " +
    "ON CONFLICT(product_id) DO UPDATE SET handle=excluded.handle, title=excluded.title, product_type=excluded.product_type, template_suffix=excluded.template_suffix, status=excluded.status, published=excluded.published, vendor=excluded.vendor, tags_json=excluded.tags_json, image=CASE WHEN excluded.image<>'' THEN excluded.image ELSE image END, url=excluded.url, grams=excluded.grams, price_minor=excluded.price_minor, currency=excluded.currency, available=excluded.available, variants_count=excluded.variants_count, default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, options_json=excluded.options_json, metafields_json=excluded.metafields_json, collections_json=excluded.collections_json, mode=excluded.mode, air_only=excluded.air_only, bundle_pool=excluded.bundle_pool, mto_customizable=excluded.mto_customizable, lane_code=excluded.lane_code, lane_label=excluded.lane_label, category_key=excluded.category_key, scene_slugs_json=excluded.scene_slugs_json, links_json=excluded.links_json, sig=excluded.sig, updated_at=excluded.updated_at, synced_at=excluded.synced_at"
  ).bind(
    rec.product_id, rec.handle, rec.title, rec.product_type, rec.template_suffix, rec.status, rec.published, rec.vendor,
    rec.tags_json, rec.image, rec.url, rec.grams, rec.price_minor, rec.currency, rec.available, rec.variants_count,
    rec.default_variant_id, rec.variants_json, rec.options_json, JSON.stringify(mf), JSON.stringify(cols),
    derived.mode, derived.air_only, derived.bundle_pool, derived.mto_customizable, derived.lane_code, derived.lane_label,
    derived.category_key, derived.scene_slugs_json, derived.links_json, sig, rec.updated_at, stamp
  ).run();
  return { ok: true, productId: pid, metafieldsOk: mRes.ok, derived };
}

async function recomputeSingleProduct(env, pid) {
  const row = (await all(env.DB.prepare("SELECT * FROM catalog_products WHERE product_id = ?").bind(pid)))[0];
  if (!row) return;
  const cols = await all(env.DB.prepare("SELECT c.collection_id AS id, c.handle, c.title, c.role FROM catalog_collection_members m JOIN catalog_collections c ON c.collection_id = m.collection_id WHERE m.product_id = ?").bind(pid));
  const mf = safeJson(row.metafields_json, {});
  const rulesByFlag = await loadRuleMaps(env);
  const d = deriveLabels(row, mf, cols, rulesByFlag);
  await env.DB.prepare(
    "UPDATE catalog_products SET collections_json=?, mode=?, air_only=?, bundle_pool=?, mto_customizable=?, lane_code=?, lane_label=?, category_key=?, scene_slugs_json=?, links_json=? WHERE product_id=?"
  ).bind(JSON.stringify(cols), d.mode, d.air_only, d.bundle_pool, d.mto_customizable, d.lane_code, d.lane_label, d.category_key, d.scene_slugs_json, d.links_json, pid).run();
}

async function recomputeAllDerived(env) {
  const rows = await all(env.DB.prepare("SELECT product_id, product_type, template_suffix, tags_json, metafields_json FROM catalog_products"));
  const members = await all(env.DB.prepare("SELECT m.product_id, c.collection_id AS id, c.handle, c.title, c.role FROM catalog_collection_members m JOIN catalog_collections c ON c.collection_id = m.collection_id"));
  const byProd = new Map();
  for (const m of members) {
    const pid = String(m.product_id);
    if (!byProd.has(pid)) byProd.set(pid, []);
    byProd.get(pid).push({ id: String(m.id), handle: m.handle, title: m.title, role: m.role });
  }
  const rulesByFlag = await loadRuleMaps(env);
  const stmts = rows.map((row) => {
    const cols = byProd.get(String(row.product_id)) || [];
    const d = deriveLabels(row, safeJson(row.metafields_json, {}), cols, rulesByFlag);
    return env.DB.prepare(
      "UPDATE catalog_products SET collections_json=?, mode=?, air_only=?, bundle_pool=?, mto_customizable=?, lane_code=?, lane_label=?, category_key=?, scene_slugs_json=?, links_json=? WHERE product_id=?"
    ).bind(JSON.stringify(cols), d.mode, d.air_only, d.bundle_pool, d.mto_customizable, d.lane_code, d.lane_label, d.category_key, d.scene_slugs_json, d.links_json, String(row.product_id));
  });
  for (let i = 0; i < stmts.length; i += 40) await env.DB.batch(stmts.slice(i, i + 40));
}

/* ---------- Webhook Receiver (HMAC-SHA256 verified when secret present) ---------- */
async function verifyWebhookHmac(rawText, headerSig, secret) {
  if (!secret || !headerSig) return !secret;
  try {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const buf = await crypto.subtle.sign("HMAC", key, enc.encode(rawText));
    const bytes = new Uint8Array(buf);
    const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
    let bin = ""; bytes.forEach((b) => { bin += String.fromCharCode(b); });
    const b64 = btoa(bin);
    return headerSig === hex || headerSig === b64;
  } catch (e) { return false; }
}

async function handleWebhook(req, env, ctx) {
  const raw = await req.text();
  const sig = req.headers.get("X-Shopline-Hmac-Sha256") || req.headers.get("x-shopline-hmac-sha256") || "";
  if (env.SHOPLINE_APP_SECRET && sig) {
    const okSig = await verifyWebhookHmac(raw, sig, env.SHOPLINE_APP_SECRET);
    if (!okSig) return { ok: false, error: "bad-hmac" };
  }
  const topic = String(req.headers.get("X-Shopline-Topic") || req.headers.get("x-shopline-topic") || "").toLowerCase();
  const payload = safeJson(raw, {});
  const pid = cleanId(payload.id || (payload.product && payload.product.id));
  await setSetting(env, "last_webhook_at", new Date().toISOString());

  if (topic.indexOf("delete") >= 0 && pid) {
    await env.DB.prepare("UPDATE catalog_products SET status = 'deleted', synced_at = ? WHERE product_id = ?").bind(new Date().toISOString(), pid).run();
    return { ok: true, topic, deleted: pid };
  }
  if (pid) {
    if (ctx && ctx.waitUntil) ctx.waitUntil(syncSingleProductById(env, pid).catch(() => {}));
    else await syncSingleProductById(env, pid);
    return { ok: true, topic, queued: pid };
  }
  return { ok: true, topic, ignored: true };
}

/* ---------- Public Response Formatters ---------- */
function formatProduct(row) {
  return {
    id: String(row.product_id),
    handle: row.handle,
    title: row.title,
    url: row.url,
    image: row.image,
    productType: row.product_type,
    grams: Number(row.grams) || 0,
    priceMinor: Number(row.price_minor) || 0,
    currency: row.currency || "",
    available: row.available !== 0,
    variantId: row.default_variant_id || "",
    variantsCount: Number(row.variants_count) || 0,
    variants: safeJson(row.variants_json, []),
    options: safeJson(row.options_json, []),
    mode: row.mode === "mto" ? "ondemand" : "regular",
    mto: row.mode === "mto",
    airOnly: row.air_only === 1,
    bundlePool: row.bundle_pool === 1,
    mtoCustomizable: row.mto_customizable === 1,
    laneCode: row.lane_code,
    laneLabel: row.lane_label,
    category: row.category_key,
    scenes: safeJson(row.scene_slugs_json, []),
    links: safeJson(row.links_json, {}),
    collections: safeJson(row.collections_json, []),
    syncedAt: row.synced_at
  };
}

async function publicProduct(env, url) {
  const id = cleanId(url.searchParams.get("id"));
  const handle = cleanHandle(url.searchParams.get("handle"));
  if (!id && !handle) return { ok: false, error: "need id or handle" };
  const row = id
    ? (await all(env.DB.prepare("SELECT * FROM catalog_products WHERE product_id = ?").bind(id)))[0]
    : (await all(env.DB.prepare("SELECT * FROM catalog_products WHERE handle = ?").bind(handle)))[0];
  if (!row) return { ok: false, error: "not-found" };
  return { ok: true, v: VERSION, product: formatProduct(row) };
}

async function publicProductsBatch(env, url) {
  const ids = String(url.searchParams.get("ids") || "").split(",").map(cleanId).filter(Boolean).slice(0, 50);
  if (!ids.length) return { ok: true, v: VERSION, products: [] };
  const rows = await all(env.DB.prepare("SELECT * FROM catalog_products WHERE product_id IN (" + ids.map(() => "?").join(",") + ")").bind(...ids));
  return { ok: true, v: VERSION, products: rows.map(formatProduct) };
}

async function publicMtoPool(env, url) {
  const count = clampInt(url.searchParams.get("count"), 1, 24) || 12;
  const cat = cleanHandle(url.searchParams.get("category"));
  const excl = cleanHandle(url.searchParams.get("exclude"));
  let q = "SELECT * FROM catalog_products WHERE status = 'active' AND published = 1 AND mto_customizable = 1";
  const binds = [];
  if (cat) { q += " AND category_key = ?"; binds.push(cat); }
  if (excl) { q += " AND handle <> ? AND product_id <> ?"; binds.push(excl, excl); }
  q += " ORDER BY updated_at DESC LIMIT ?";
  binds.push(count);
  const rows = await all(env.DB.prepare(q).bind(...binds));
  return {
    ok: true, v: VERSION, at: await getSetting(env, "last_full_sync") || null,
    items: rows.map((r) => {
      const f = formatProduct(r);
      return { id: f.id, handle: f.handle, title: f.title, image: f.image, url: f.url, category: f.category, laneLabel: f.laneLabel, variantId: f.variantId, available: f.available, options: f.options, mode: f.mode, airOnly: f.airOnly };
    })
  };
}

async function publicBundlePool(env, url) {
  const count = clampInt(url.searchParams.get("count"), 1, 48) || 24;
  const rows = await all(env.DB.prepare("SELECT * FROM catalog_products WHERE status = 'active' AND published = 1 AND bundle_pool = 1 ORDER BY updated_at DESC LIMIT ?").bind(count));
  return { ok: true, v: VERSION, at: await getSetting(env, "last_full_sync") || null, items: rows.map(formatProduct) };
}

async function publicClasses(env) {
  const rows = await all(env.DB.prepare("SELECT product_id, mode, air_only, bundle_pool, mto_customizable FROM catalog_products WHERE status = 'active'"));
  const air = [], mto = [], bundle = [], mtoCustomizable = [];
  for (const r of rows) {
    const id = String(r.product_id);
    if (r.air_only === 1) air.push(id);
    if (r.mode === "mto") mto.push(id);
    if (r.bundle_pool === 1) bundle.push(id);
    if (r.mto_customizable === 1) mtoCustomizable.push(id);
  }
  return { ok: true, v: VERSION, at: await getSetting(env, "last_full_sync") || null, source: "catalog-d1", air, mto, bundle, mtoCustomizable };
}

/* ---------- Admin Diagnostics ---------- */
async function adminStatus(env) {
  const counts = (await all(env.DB.prepare(
    "SELECT COUNT(*) AS total, SUM(CASE WHEN status='active' THEN 1 ELSE 0 END) AS active, " +
    "SUM(CASE WHEN status='active' AND mode='mto' THEN 1 ELSE 0 END) AS mto, " +
    "SUM(CASE WHEN status='active' AND air_only=1 THEN 1 ELSE 0 END) AS airOnly, " +
    "SUM(CASE WHEN status='active' AND bundle_pool=1 THEN 1 ELSE 0 END) AS bundlePool, " +
    "SUM(CASE WHEN status='active' AND mto_customizable=1 THEN 1 ELSE 0 END) AS mtoCustomizable FROM catalog_products"
  )))[0] || {};
  return {
    ok: true, version: VERSION,
    apiBase: slBase(env),
    counts,
    lastFullSync: await getSetting(env, "last_full_sync") || null,
    lastWebhookAt: await getSetting(env, "last_webhook_at") || null,
    metafieldPattern: await getSetting(env, "metafield_pattern") || "(auto-detect on first sync)",
    collections: await all(env.DB.prepare("SELECT collection_id, handle, title, role, products_count FROM catalog_collections ORDER BY role DESC, title")),
    rules: await all(env.DB.prepare("SELECT * FROM catalog_rules ORDER BY flag, product_id")),
    recentRuns: await all(env.DB.prepare("SELECT ts, trigger, ok, summary FROM sync_runs ORDER BY id DESC LIMIT 8"))
  };
}

async function adminProbe(env, url) {
  let pid = cleanId(url.searchParams.get("id"));
  if (!pid) {
    const first = (await all(env.DB.prepare("SELECT product_id FROM catalog_products WHERE status = 'active' LIMIT 1")))[0];
    if (first) pid = String(first.product_id);
  }
  if (!pid) {
    const lr = await sl(env, "GET", "/products/products.json?limit=1");
    if (!lr.ok || !lr.json || !lr.json.products || !lr.json.products.length) return { ok: false, step: "list-products", status: lr.status, detail: lr.json || lr.text };
    pid = String(lr.json.products[0].id);
  }
  const pr = await sl(env, "GET", "/products/products/" + encodeURIComponent(pid) + ".json");
  const mf = await fetchProductMetafields(env, pid);
  const p = pr.ok && pr.json && pr.json.product;
  const rec = p ? normalizeShoplineProduct(p, "") : null;
  const rulesByFlag = await loadRuleMaps(env);
  const derived = rec ? deriveLabels(rec, mf.map, [], rulesByFlag) : null;
  return {
    ok: pr.ok, productId: pid, shoplineStatus: pr.status,
    metafieldProbe: mf,
    productKeys: p ? Object.keys(p) : null,
    normalized: rec,
    derived
  };
}
