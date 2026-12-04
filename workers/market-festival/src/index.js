// worker-market-001.js — 节日 Market worker（Cloudflare Workers + D1）
// 绑定：Festival_DB（本 worker 的 D1；也接受 DB）、SHIP（服务绑定 -> space-vanta-shipping-intelligence，调用其 GET /deadline）
// 密钥/变量：ADMIN_KEY（必填，管理接口）、SITE_ORIGIN（默认 https://spacevanta.com，用于校验 cta_url）
// 公共接口：GET /market/active?market=us | ?path=/en-us/...   [&country=US]
// 管理接口（?k=ADMIN_KEY）：/admin/ui、/admin/market/list|fm|festival|enable|preview|log|health
// 规则：截止日只读 SHIP 的 /deadline（R38）；SHIP 没有 publishable 字段，所以"是否对外展示"由本 worker 的数据决定：
//   只有 enabled=1 且 lanes 里列出的 lane 才会输出截止日（你逐市场逐行开启 = 确认）；
//   只采用 open=true 且日期有效的 lane；任何失败都降级为"不显示"，不输出旧日期。
// 可选安全垫：sv_market_config 里 k='cutoff_buffer_days'（0–30，缺省 0）会把展示的截止日整体提前 N 天。
// M2（2026-11-18）：管理区可手动填"下单截止"(order_by，优先于 shipping)、节日货运规则（methods / 空运加价 / 免运门槛与免运重量）、
//   节日商品池（粘贴商品 ID）；公共只读接口 GET /market/pool?country=US 供 shipping 读取（服务绑定）。

const VERSION = '001-M8-PRODUCT-MARKS';
const SITE_ORIGIN_DEFAULT = 'https://spacevanta.com';
const LANES = ['air', 'stock', 'mto']; // 与 shipping /deadline 的 lane 一致（stock = 常规海运；MTO 先不承诺）
const COUNTRIES = ['HK', 'CA', 'GB', 'US', 'AU', 'SG'];
const ROLES = ['primary', 'local', 'off'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SHIP_TIMEOUT_MS = 2500;
const METHODS = ['sea', 'air'];
const MAX_POOL_IDS = 500;

// M2 新表：幂等建表（管理区第一次打开或第一次请求时自动执行；也可手动跑 festival-market-migration-002.console.sql）
const SCHEMA_V2 = [
  "CREATE TABLE IF NOT EXISTS sv_festival_ship (festival_id TEXT NOT NULL REFERENCES sv_festivals(festival_id), market_key TEXT NOT NULL REFERENCES sv_markets(market_key), order_by TEXT, methods TEXT NOT NULL DEFAULT 'air', air_uplift_pct REAL NOT NULL DEFAULT 10, free_air_usd REAL, free_air_kg REAL, free_sea_usd REAL, updated_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (festival_id, market_key))",
  "CREATE TABLE IF NOT EXISTS sv_festival_pool (festival_id TEXT NOT NULL REFERENCES sv_festivals(festival_id), market_key TEXT NOT NULL REFERENCES sv_markets(market_key), product_id TEXT NOT NULL, title TEXT, kind TEXT NOT NULL DEFAULT 'general' CHECK (kind IN ('general','only')), source TEXT NOT NULL DEFAULT 'manual', kind_manual INTEGER NOT NULL DEFAULT 0, added_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (festival_id, market_key, product_id))",
  "CREATE INDEX IF NOT EXISTS idx_pool_fm ON sv_festival_pool (festival_id, market_key)"
];
// M4：节日库 + Season 模式字段（旧表补列；已存在则忽略）
const SEASON_COLS = ['layout_level TEXT', 'skin TEXT', 'tone TEXT', 'accent TEXT', 'seam TEXT', 'icon TEXT', 'hero_headline TEXT', 'hero_sub TEXT', 'hero_image_url TEXT'];
const LEVELS = ['L0', 'L1', 'L2', 'L3'];

// 全局节日库（2026-11 ~ 2027）：mainstream（多市场通用）+ local（单个或特定市场）。日期为官方公布或规则推算，启用前请逐项核对。
// rows: [市场, 角色, 节日当天, 窗口开始, 窗口结束, 优先级]；一律以 enabled=0 载入，由管理页逐行开启。
const LIB = [
  { id: 'christmas', name: 'Christmas', kind: 'mainstream', level: 'L1', skin: 'christmas', accent: '#7a1f2b', icon: 'star', tone: 'Winter night, quiet light', rows: [
    ['hk','primary','2026-12-25','2026-11-20','2026-12-25',10],['ca','primary','2026-12-25','2026-11-20','2026-12-25',10],['gb','primary','2026-12-25','2026-11-20','2026-12-25',10],
    ['us','primary','2026-12-25','2026-11-20','2026-12-25',10],['au','primary','2026-12-25','2026-11-20','2026-12-25',10],['sg','primary','2026-12-25','2026-11-20','2026-12-25',10]] },
  { id: 'lny', name: 'Lunar New Year 2027', kind: 'local', level: 'L3', skin: 'lny', accent: '#c0392b', seam: '#d9822b,#fff1d6,#c0392b', icon: 'cloud', tone: 'Red envelope, restrained celebration (Year of the Goat)', rows: [
    ['hk','primary','2027-02-06','2026-12-26','2027-02-06',20],['sg','primary','2027-02-06','2026-12-26','2027-02-06',20],
    ['us','local','2027-02-06','2027-01-09','2027-02-06',5],['ca','local','2027-02-06','2027-01-09','2027-02-06',5],['gb','local','2027-02-06','2027-01-09','2027-02-06',5],['au','local','2027-02-06','2027-01-09','2027-02-06',5]] },
  { id: 'valentines', name: "Valentine's Day", kind: 'mainstream', level: 'L1', skin: 'valentines', accent: '#b8737f', icon: 'heart', tone: 'Light and private', rows: [
    ['hk','primary','2027-02-14','2027-01-24','2027-02-14',8],['sg','primary','2027-02-14','2027-01-24','2027-02-14',8],['ca','primary','2027-02-14','2027-01-24','2027-02-14',8],
    ['gb','primary','2027-02-14','2027-01-24','2027-02-14',8],['us','primary','2027-02-14','2027-01-24','2027-02-14',8],['au','primary','2027-02-14','2027-01-24','2027-02-14',8]] },
  { id: 'mothers-day', name: "Mother's Day", kind: 'mainstream', level: 'L1', skin: 'mothers-day', accent: '#c98f86', icon: 'flower', tone: 'Warm linen, being cared for', rows: [
    ['gb','primary','2027-03-07','2027-02-14','2027-03-07',8],['hk','primary','2027-05-09','2027-04-18','2027-05-09',8],['sg','primary','2027-05-09','2027-04-18','2027-05-09',8],
    ['ca','primary','2027-05-09','2027-04-18','2027-05-09',8],['us','primary','2027-05-09','2027-04-18','2027-05-09',8],['au','primary','2027-05-09','2027-04-18','2027-05-09',8]] },
  { id: 'easter', name: 'Easter', kind: 'mainstream', level: 'L0', rows: [
    ['gb','primary','2027-03-28','2027-03-14','2027-03-28',3],['ca','primary','2027-03-28','2027-03-14','2027-03-28',3],['us','primary','2027-03-28','2027-03-14','2027-03-28',3],['au','primary','2027-03-28','2027-03-14','2027-03-28',3]] },
  { id: 'fathers-day', name: "Father's Day", kind: 'mainstream', level: 'L1', skin: 'fathers-day', accent: '#485d7c', seam: '#485d7c,#627b99,#485d7c', icon: 'tool', tone: 'Steady, metallic', rows: [
    ['hk','primary','2027-06-20','2027-05-30','2027-06-20',8],['sg','primary','2027-06-20','2027-05-30','2027-06-20',8],['ca','primary','2027-06-20','2027-05-30','2027-06-20',8],
    ['gb','primary','2027-06-20','2027-05-30','2027-06-20',8],['us','primary','2027-06-20','2027-05-30','2027-06-20',8],['au','primary','2027-09-05','2027-08-15','2027-09-05',8]] },
  { id: 'back-to-school', name: 'Back to School', kind: 'mainstream', level: 'L1', skin: 'back-to-school', icon: 'page', tone: 'Clean, organised (notebooks, card holders)', rows: [
    ['hk','primary','2027-09-01','2027-08-11','2027-09-01',6],['ca','primary','2027-09-01','2027-08-11','2027-09-01',6],['gb','primary','2027-09-01','2027-08-11','2027-09-01',6],['us','primary','2027-09-01','2027-08-11','2027-09-01',6]] },
  { id: 'mid-autumn', name: 'Mid-Autumn Festival', kind: 'local', level: 'L2', skin: 'mid-autumn', accent: '#c8943a', seam: '#e5ffff,#ffffff,#c8943a', icon: 'moon', tone: 'Moon silver, still', rows: [
    ['hk','primary','2027-09-15','2027-08-25','2027-09-15',20],['sg','local','2027-09-15','2027-08-25','2027-09-15',5]] },
  { id: 'halloween', name: 'Halloween', kind: 'mainstream', level: 'L0', rows: [
    ['ca','primary','2027-10-31','2027-10-10','2027-10-31',5],['gb','primary','2027-10-31','2027-10-10','2027-10-31',5],['us','primary','2027-10-31','2027-10-10','2027-10-31',5],['au','primary','2027-10-31','2027-10-10','2027-10-31',5]] },
  { id: 'thanksgiving', name: 'Thanksgiving', kind: 'local', level: 'L0', rows: [
    ['ca','local','2027-10-11','2027-09-27','2027-10-11',3],['us','local','2027-11-25','2027-11-11','2027-11-25',3]] },
  { id: 'deepavali', name: 'Deepavali', kind: 'local', level: 'L0', rows: [['sg','local','2027-10-28','2027-10-14','2027-10-28',5]] },
  { id: 'hari-raya-puasa', name: 'Hari Raya Puasa', kind: 'local', level: 'L0', rows: [['sg','local','2027-03-10','2027-02-24','2027-03-10',5]] },
  { id: 'hari-raya-haji', name: 'Hari Raya Haji', kind: 'local', level: 'L0', rows: [['sg','local','2027-05-17','2027-05-03','2027-05-17',5]] },
  { id: 'dragon-boat', name: 'Dragon Boat Festival', kind: 'local', level: 'L0', rows: [['hk','local','2027-06-09','2027-05-26','2027-06-09',3]] },
  { id: 'bonfire-night', name: 'Bonfire Night', kind: 'local', level: 'L0', rows: [['gb','local','2027-11-05','2027-10-22','2027-11-05',3]] },
  { id: 'black-friday', name: 'Black Friday / Cyber Monday', kind: 'mainstream', level: 'L0', notes: 'Needs the discount system (step 2) before enabling', rows: [
    ['ca','primary','2026-11-27','2026-11-20','2026-11-30',12],['gb','primary','2026-11-27','2026-11-20','2026-11-30',12],['us','primary','2026-11-27','2026-11-20','2026-11-30',12],['au','primary','2026-11-27','2026-11-20','2026-11-30',12]] },
  { id: 'boxing-day', name: 'Boxing Day', kind: 'local', level: 'L0', notes: 'Needs the discount system (step 2) before enabling', rows: [
    ['ca','local','2026-12-26','2026-12-26','2026-12-31',3],['gb','local','2026-12-26','2026-12-26','2026-12-31',3],['au','local','2026-12-26','2026-12-26','2026-12-31',3]] },
  { id: 'australia-day', name: 'Australia Day', kind: 'local', level: 'L0', notes: 'Contested date; not recommended to enable', rows: [['au','local','2027-01-26','2027-01-12','2027-01-26',1]] }
];

function libJson() {
  const fest = [], rows = [];
  LIB.forEach(function (f) {
    fest.push({ id: f.id, name: f.name, kind: f.kind, tag: 'festival-' + f.id, level: f.level || 'L0', skin: f.skin || null, tone: f.tone || null, accent: f.accent || null, seam: f.seam || null, icon: f.icon || null, notes: f.notes || null });
    f.rows.forEach(function (r) { rows.push({ id: f.id, m: r[0], role: r[1], ev: r[2], ws: r[3], we: r[4], pr: r[5] }); });
  });
  return { fest: JSON.stringify(fest), rows: JSON.stringify(rows) };
}

async function seedLibrary(db) {
  const j = libJson();
  const count = async function (t) { return Number(((await db.prepare('SELECT COUNT(*) AS n FROM ' + t).first()) || {}).n || 0); };
  const f0 = await count('sv_festivals'), r0 = await count('sv_festival_market'), s0 = await count('sv_festival_ship');
  await db.prepare("INSERT OR IGNORE INTO sv_festivals (festival_id, name, kind, tag_key, only_tag, notes) SELECT json_extract(value,'$.id'), json_extract(value,'$.name'), json_extract(value,'$.kind'), json_extract(value,'$.tag'), 'festival-only', json_extract(value,'$.notes') FROM json_each(?)").bind(j.fest).run();
  const cols = ['layout_level:level', 'skin:skin', 'tone:tone', 'accent:accent', 'seam:seam', 'icon:icon'];
  await db.prepare('UPDATE sv_festivals SET ' + cols.map(function (c) { const k = c.split(':'); return k[0] + " = COALESCE(" + k[0] + ", (SELECT json_extract(value,'$." + k[1] + "') FROM json_each(?) WHERE json_extract(value,'$.id') = sv_festivals.festival_id))"; }).join(', ') + " WHERE festival_id IN (SELECT json_extract(value,'$.id') FROM json_each(?))")
    .bind(j.fest, j.fest, j.fest, j.fest, j.fest, j.fest, j.fest).run();
  await db.prepare("INSERT OR IGNORE INTO sv_festival_market (festival_id, market_key, role, event_date, window_start, window_end, priority, lanes, enabled, reviewed) SELECT json_extract(value,'$.id'), json_extract(value,'$.m'), json_extract(value,'$.role'), json_extract(value,'$.ev'), json_extract(value,'$.ws'), json_extract(value,'$.we'), json_extract(value,'$.pr'), 'air', 0, 1 FROM json_each(?)").bind(j.rows).run();
  await db.prepare("INSERT OR IGNORE INTO sv_festival_ship (festival_id, market_key, methods, air_uplift_pct, free_air_usd, free_air_kg, free_sea_usd) SELECT festival_id, market_key, 'air', 10, CASE market_key WHEN 'us' THEN 110 WHEN 'hk' THEN NULL ELSE 100 END, CASE market_key WHEN 'us' THEN 4.0 WHEN 'hk' THEN NULL ELSE 7.0 END, CASE market_key WHEN 'hk' THEN NULL ELSE 45 END FROM sv_festival_market").run();
  const f1 = await count('sv_festivals'), r1 = await count('sv_festival_market'), s1 = await count('sv_festival_ship');
  return { festivals_added: f1 - f0, rows_added: r1 - r0, ship_added: s1 - s0, festivals_total: f1, rows_total: r1 };
}

function seasonOf(row) {
  if (!row.layout_level || row.layout_level === 'L0' || !row.skin) return null;
  const seam = String(row.seam || '').split(',').map(function (x) { return x.trim(); }).filter(function (x) { return /^#[0-9a-fA-F]{6}$/.test(x); });
  const hero = (row.hero_headline || row.hero_sub || row.hero_image_url) ? { headline: row.hero_headline || null, sub: row.hero_sub || null, image: row.hero_image_url || null } : null;
  return { skin: row.skin, level: row.layout_level, accent: /^#[0-9a-fA-F]{6}$/.test(row.accent || '') ? row.accent : null, seam: seam, icon: row.icon || null, hero: hero };
}

function validateSeason(b) {
  const errs = [], v = {};
  v.layout_level = String(b.layout_level || 'L0'); if (LEVELS.indexOf(v.layout_level) < 0) errs.push('layout_level');
  v.skin = String(b.skin || '').trim(); if (!/^[a-z0-9-]{0,40}$/.test(v.skin)) errs.push('skin');
  v.accent = String(b.accent || '').trim(); if (v.accent && !/^#[0-9a-fA-F]{6}$/.test(v.accent)) errs.push('accent');
  v.seam = String(b.seam || '').replace(/\s+/g, ''); if (v.seam && !(v.seam.split(',').length <= 3 && v.seam.split(',').every(function (x) { return /^#[0-9a-fA-F]{6}$/.test(x); }))) errs.push('seam');
  v.icon = String(b.icon || '').trim(); if (!/^[a-z0-9-]{0,30}$/.test(v.icon)) errs.push('icon');
  v.tone = String(b.tone || '').trim(); if (v.tone.length > 200) errs.push('tone');
  v.hero_headline = String(b.hero_headline || '').trim(); if (v.hero_headline.length > 90) errs.push('hero_headline');
  v.hero_sub = String(b.hero_sub || '').trim(); if (v.hero_sub.length > 180) errs.push('hero_sub');
  v.hero_image_url = String(b.hero_image_url || '').trim(); if (v.hero_image_url && !/^(https:\/\/|\/)[^\s<>"']{1,300}$/.test(v.hero_image_url)) errs.push('hero_image_url');
  return { errs: errs, v: v };
}

const ensured = new WeakSet();
async function ensureSchema(db) {
  if (!db || ensured.has(db)) return;
  try {
    for (const q of SCHEMA_V2) await db.prepare(q).run();
    // M3：旧表补列（已存在则报 duplicate column，忽略）
    try { await db.prepare('ALTER TABLE sv_festival_pool ADD COLUMN kind_manual INTEGER NOT NULL DEFAULT 0').run(); } catch (e) { /* already there */ }
    try { await db.prepare('ALTER TABLE sv_festival_pool ADD COLUMN handle TEXT').run(); } catch (e) { /* already there */ }
    // 本土符号审核：新增列时，已启用的行视为已审核，之后新行必须手动审核后才能启用
    try { await db.prepare('ALTER TABLE sv_festival_market ADD COLUMN reviewed INTEGER NOT NULL DEFAULT 1').run(); } catch (e) { /* already there */ }
    // 已存在的库里该列是旧默认 0：一次性全部置 1（默认挂上已审核；需要把关的行在管理区取消勾选）
    try { const done = await db.prepare("SELECT 1 AS x FROM sv_market_config WHERE k = 'reviewed_default_on'").first(); if (!done) { await db.prepare('UPDATE sv_festival_market SET reviewed = 1').run(); await db.prepare("INSERT OR IGNORE INTO sv_market_config (k, v) VALUES ('reviewed_default_on', '1')").run(); } } catch (e) { /* 下次再试 */ }
    for (const c of SEASON_COLS) { try { await db.prepare('ALTER TABLE sv_festivals ADD COLUMN ' + c).run(); } catch (e) { /* already there */ } }
    ensured.add(db);
  } catch (e) { /* 读路径自行降级；下次请求再试 */ }
}


// ---------- M3：从 Shopline 集合自动收录 ----------
const CONFIG_KEYS = ['general_collections', 'cutoff_buffer_days'];
function slBase(env) { return 'https://' + (env.SHOPLINE_HANDLE || 'space-206e') + '.myshopline.com/admin/openapi/' + (env.SHOPLINE_API_VERSION || 'v20260901'); }
async function slGet(env, path) {
  const ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, Number(env.SHOPLINE_TIMEOUT_MS) || 8000);
  try {
    const res = await fetch(slBase(env) + path, { method: 'GET', headers: { 'Content-Type': 'application/json; charset=utf-8', Authorization: 'Bearer ' + env.SHOPLINE_ACCESS_TOKEN }, signal: ctl.signal });
    const text = await res.text(); let j = null; try { j = JSON.parse(text); } catch (e) { /* keep */ }
    return { ok: res.ok, status: res.status, json: j, link: res.headers.get('link') || '' };
  } catch (e) { return { ok: false, status: 0, json: null, link: '' }; }
  finally { clearTimeout(to); }
}
// 读一个集合里 active 商品（id → title）；任何一页失败整体失败（绝不返回半份）
async function readCollection(env, id) {
  const out = new Map(), handles = new Map(); let path = '/products/collections/' + encodeURIComponent(id) + '/products.json?limit=250', pages = 0;
  while (path && pages < 20) {
    const r = await slGet(env, path);
    if (!r.ok) return { ok: false, status: r.status };
    const list = (r.json && r.json.products) || [];
    for (const pr of list) { if (pr.status && pr.status !== 'active') continue; out.set(String(pr.id), String(pr.title || '').slice(0, 120)); if (pr.handle && /^[A-Za-z0-9._~%-]{1,255}$/.test(String(pr.handle))) handles.set(String(pr.id), String(pr.handle)); }
    pages++;
    const m = /<([^>]*page_info=[^>]*)>;\s*rel="next"/i.exec(r.link || '');
    const pi = m && /[?&]page_info=([^&]+)/.exec(m[1]);
    path = pi ? '/products/collections/' + encodeURIComponent(id) + '/products.json?limit=250&page_info=' + pi[1] : '';
  }
  return { ok: true, items: out, handles: handles };
}
async function syncPoolFromCollection(db, env, fid, mk, force) {
  const fm = await db.prepare('SELECT collection_id FROM sv_festival_market WHERE festival_id = ? AND market_key = ?').bind(fid, mk).first();
  if (!fm) return { status: 404, body: { ok: false, errors: ['festival_market'] } };
  if (!fm.collection_id) return { status: 400, body: { ok: false, errors: ['no_collection_id'], hint: 'set the collection id in the Festival x market table and save first' } };
  if (!env.SHOPLINE_ACCESS_TOKEN) return { status: 503, body: { ok: false, errors: ['no_shopline_token'] } };
  const cfg = await db.prepare("SELECT v FROM sv_market_config WHERE k = 'general_collections'").first();
  const gids = parseIds(cfg && cfg.v).ids;
  if (!gids.length) return { status: 400, body: { ok: false, errors: ['general_collections_not_set'], hint: 'set the general collections (the 3 main categories + the MTO collection) first; without them every product would be labelled festival-only' } };
  const fest = await readCollection(env, fm.collection_id);
  if (!fest.ok) return { status: 502, body: { ok: false, errors: ['festival_collection_read_failed'], shopline_status: fest.status } };
  const general = new Set();
  for (const g of gids) {
    const r = await readCollection(env, g);
    if (!r.ok) return { status: 502, body: { ok: false, errors: ['general_collection_read_failed'], collection: g, shopline_status: r.status, hint: 'nothing was changed' } };
    r.items.forEach(function (_t, id) { general.add(id); });
  }
  const before = ((await db.prepare("SELECT COUNT(*) AS n FROM sv_festival_pool WHERE festival_id = ? AND market_key = ? AND source = 'collection'").bind(fid, mk).first()) || {}).n || 0;
  if (!fest.items.size && before && !force) return { status: 409, body: { ok: false, errors: ['collection_returned_0'], hint: 'the collection read returned 0 products; the previous ' + before + ' are kept (send force=1 to really empty it)' } };
  const rows = []; let nOnly = 0, nGen = 0;
  fest.items.forEach(function (title, id) { const k = general.has(id) ? 'general' : 'only'; if (k === 'only') nOnly++; else nGen++; rows.push({ i: id, t: title, k: k, h: fest.handles.get(id) || null }); });
  const total = ((await db.prepare('SELECT COUNT(*) AS n FROM sv_festival_pool WHERE festival_id = ? AND market_key = ?').bind(fid, mk).first()) || {}).n || 0;
  let added = 0;
  for (let i = 0; i < rows.length; i += 200) {
    const chunk = rows.slice(i, i + 200);
    const res = await db.prepare(
      "INSERT INTO sv_festival_pool (festival_id, market_key, product_id, title, kind, source, kind_manual, handle) SELECT ?, ?, json_extract(value,'$.i'), json_extract(value,'$.t'), json_extract(value,'$.k'), 'collection', 0, json_extract(value,'$.h') FROM json_each(?) WHERE true " +
      "ON CONFLICT(festival_id, market_key, product_id) DO UPDATE SET title = excluded.title, handle = COALESCE(excluded.handle, sv_festival_pool.handle), kind = CASE WHEN sv_festival_pool.kind_manual = 1 THEN sv_festival_pool.kind ELSE excluded.kind END"
    ).bind(fid, mk, JSON.stringify(chunk)).run();
    added += 0; void res;
  }
  const after1 = ((await db.prepare('SELECT COUNT(*) AS n FROM sv_festival_pool WHERE festival_id = ? AND market_key = ?').bind(fid, mk).first()) || {}).n || 0;
  added = after1 - total;
  const del = await db.prepare("DELETE FROM sv_festival_pool WHERE festival_id = ? AND market_key = ? AND source = 'collection' AND product_id NOT IN (SELECT value FROM json_each(?))").bind(fid, mk, JSON.stringify(Array.from(fest.items.keys()))).run();
  const removed = del && del.meta && Number.isFinite(del.meta.changes) ? del.meta.changes : null;
  await logAction(db, 'pool_sync', fid + ':' + mk, 'collection=' + fm.collection_id + ' found=' + rows.length + ' only=' + nOnly + ' general=' + nGen + ' added=' + added + ' removed=' + removed);
  return { status: 200, body: { ok: true, collection: fm.collection_id, found: rows.length, only: nOnly, general: nGen, added: added, removed: removed, general_collections: gids.length } };
}

// ---------- 通用 ----------
function validDate(s) {
  if (typeof s !== 'string' || !DATE_RE.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}
function hkToday(nowMs) { return new Date(nowMs + 8 * 3600 * 1000).toISOString().slice(0, 10); }
function fmtDate(s) { const p = s.split('-').map(Number); return MONTHS[p[1] - 1] + ' ' + p[2]; }
function shiftDate(s, days) { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); }
// shipping 的截止时刻：{timeZone:'Asia/Shanghai', time:'17:00'} -> "5:00 PM China time"；读不出就返回 null
function cutoffLabel(c) {
  if (!c || !/^\d{2}:\d{2}$/.test(String(c.time || ''))) return null;
  const h = Number(c.time.slice(0, 2)), m = c.time.slice(3);
  if (h > 23 || Number(m) > 59) return null;
  const tz = c.timeZone === 'Asia/Shanghai' ? 'China time' : String(c.timeZone || '').slice(0, 40);
  if (!tz) return null;
  return (h % 12 === 0 ? 12 : h % 12) + ':' + m + ' ' + (h < 12 ? 'AM' : 'PM') + ' ' + tz;
}
async function cutoffBuffer(env, state) {
  if (state.buffer !== undefined) return state.buffer;
  let n = 0;
  try {
    const r = await env.DB.prepare("SELECT v FROM sv_market_config WHERE k = 'cutoff_buffer_days'").first();
    const v = r ? Number(r.v) : 0;
    n = Number.isInteger(v) && v >= 0 && v <= 30 ? v : 0;
  } catch (e) { n = 0; }
  state.buffer = n;
  return n;
}
function csv(s) { return String(s || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }

function corsHeaders() {
  return { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, OPTIONS', 'access-control-allow-headers': 'content-type' };
}
function json(obj, status, extra) {
  const h = Object.assign({ 'content-type': 'application/json; charset=utf-8' }, extra || {});
  return new Response(JSON.stringify(obj), { status: status || 200, headers: h });
}
function safeEqual(a, b) {
  a = String(a || ''); b = String(b || '');
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
function authOk(req, env, url) {
  if (!env.ADMIN_KEY) return false;
  const k = url.searchParams.get('k') || req.headers.get('x-admin-key') || '';
  return safeEqual(k, env.ADMIN_KEY);
}

// ---------- 市场解析 ----------
async function resolveMarket(db, market, path) {
  const rows = ((await db.prepare('SELECT * FROM sv_markets WHERE enabled=1').all()).results) || [];
  if (market) return rows.find(function (r) { return r.market_key === market; }) || null;
  if (!path) return null;
  let p = String(path).split('?')[0].split('#')[0];
  if (p.charAt(0) !== '/') p = '/' + p;
  let best = null;
  rows.forEach(function (r) {
    if (r.path === '/') return;
    const base = r.path.charAt(r.path.length - 1) === '/' ? r.path : r.path + '/';
    if (p === base.slice(0, -1) || p.indexOf(base) === 0) {
      if (!best || base.length > best.path.length) best = r;
    }
  });
  return best || rows.find(function (r) { return r.path === '/'; }) || null;
}

// ---------- 截止日（只读 SHIP） ----------
async function fetchCutoffs(env, country, event, lanes, state) {
  if (!env.SHIP || !lanes.length) return null;
  const today = state.previewToday || '';
  const key = country + '|' + event + '|' + lanes.join(',') + '|' + today;
  if (state.memo[key] !== undefined) return state.memo[key];
  let out = null;
  const ctrl = new AbortController();
  const timer = setTimeout(function () { ctrl.abort(); }, SHIP_TIMEOUT_MS);
  try {
    const r = await env.SHIP.fetch('https://ship.internal/deadline?country=' + encodeURIComponent(country) +
      '&event=' + encodeURIComponent(event) + '&lanes=' + encodeURIComponent(lanes.join(',')) +
      (today ? '&today=' + encodeURIComponent(today) : ''), { signal: ctrl.signal });
    if (r.ok) {
      const j = await r.json();
      if (j && j.ok === true && j.lanes && typeof j.lanes === 'object') out = { lanes: j.lanes, cutoff: j.cutoff || null };
    }
    if (!out) state.degraded = true;
  } catch (e) {
    state.degraded = true;
  } finally { clearTimeout(timer); }
  state.memo[key] = out;
  return out;
}

// shipping /deadline 的 lane：{ open, orderBy:'YYYY-MM-DD'(中国日历日), ... }；只采用 open=true 且日期有效、未过、不晚于节日的 lane
function usableCutoffs(res, lanes, today, event, buffer) {
  const out = {};
  if (!res || !res.lanes) return out;
  lanes.forEach(function (ln) {
    const l = res.lanes[ln];
    if (!l || l.open !== true || !validDate(l.orderBy)) return;
    const d = shiftDate(l.orderBy, -(buffer || 0));
    if (d >= today && d <= event) out[ln] = d;
  });
  return out;
}

async function buildItem(env, row, country, today, state) {
  const copy = String(row.copy_en || '').trim();
  if (!copy) return null;
  const lanes = csv(row.lanes).filter(function (l) { return LANES.indexOf(l) >= 0; });
  const manual = validDate(row.manual_order_by) && validDate(row.event_date) && row.manual_order_by <= row.event_date ? row.manual_order_by : null;
  const wantsLabel = copy.indexOf('{cutoff_time}') >= 0;
  let cutoffs = {}, label = null, source = null;
  const hint = {};
  if (lanes.length && validDate(row.event_date)) {
    if (manual) {
      // 手动下单截止：以管理区填写为准，不依赖 shipping；只有文案要 {cutoff_time}（或预览对比）时才读 shipping
      source = 'manual';
      if (manual >= today) cutoffs[lanes[0]] = manual;
      if (wantsLabel || state.compare) {
        const res = await fetchCutoffs(env, country, row.event_date, lanes, state);
        label = cutoffLabel(res && res.cutoff);
        if (state.compare && res && res.lanes) {
          const l = res.lanes[lanes[0]];
          if (l && validDate(l.orderBy)) {
            hint.shipping_order_by = l.orderBy;
            if (manual > l.orderBy) hint.warning = 'manual_later_than_shipping';
          }
        }
      }
    } else {
      source = 'shipping';
      const res = await fetchCutoffs(env, country, row.event_date, lanes, state);
      cutoffs = usableCutoffs(res, lanes, today, row.event_date, await cutoffBuffer(env, state));
      label = cutoffLabel(res && res.cutoff);
    }
  }
  let headline = copy;
  if (copy.indexOf('{order_by}') >= 0) {
    const first = lanes.find(function (l) { return cutoffs[l]; });
    if (!first) return null; // 文案依赖日期而日期不可用 -> 整条不显示
    headline = headline.split('{order_by}').join(fmtDate(cutoffs[first]));
  }
  if (headline.indexOf('{cutoff_time}') >= 0) {
    if (!label) return null; // 文案要写截止时刻而 shipping 没给 -> 整条不显示
    headline = headline.split('{cutoff_time}').join(label);
  }
  return Object.assign({
    festival_id: row.festival_id, name: row.name, role: row.role, headline: headline,
    event_date: row.event_date, ends_at: row.window_end, cutoffs: cutoffs, cutoff_time: label, order_by_source: source,
    collection_id: row.collection_id || null, cta_url: row.cta_url || null,
    season: row.role === 'primary' ? seasonOf(row) : null
  }, hint);
}

function activeSql(withShip, withSeason) {
  return 'SELECT fm.*, f.name AS name, f.kind AS kind, ' + (withSeason ? 'f.layout_level, f.skin, f.accent, f.seam, f.icon, f.hero_headline, f.hero_sub, f.hero_image_url, ' : '')  + (withShip ? 'fs.order_by' : 'NULL') + ' AS manual_order_by FROM sv_festival_market fm ' +
    'JOIN sv_festivals f ON f.festival_id = fm.festival_id ' +
    (withShip ? 'LEFT JOIN sv_festival_ship fs ON fs.festival_id = fm.festival_id AND fs.market_key = fm.market_key ' : '') +
    "WHERE fm.market_key = ? AND fm.enabled = 1 AND fm.role IN ('primary','local') " +
    'AND fm.window_start <= ? AND fm.window_end >= ? ' +
    'ORDER BY fm.priority DESC, fm.event_date ASC, fm.festival_id ASC';
}

async function selectActive(env, market, country, today, preview) {
  let rows;
  try {
    rows = ((await env.DB.prepare(activeSql(true, true)).bind(market.market_key, today, today).all()).results) || [];
  } catch (e) {
    // M2 新表还不在（建表失败等）：退回不带手动 order_by 的查询，节日条照常工作
    rows = ((await env.DB.prepare(activeSql(false, false)).bind(market.market_key, today, today).all()).results) || [];
  }
  const state = { memo: {}, degraded: false, previewToday: preview ? today : '', compare: !!preview };
  const fits = rows.filter(function (r) { const c = csv(r.countries); return !c.length || c.indexOf(country) >= 0; });
  let primary = null, local = null;
  for (const r of fits) {
    if (r.role !== 'primary') continue;
    primary = await buildItem(env, r, country, today, state);
    if (primary) { primary.page_url = joinPath(market.path, '/pages/season-' + primary.festival_id); break; }
  }
  for (const r of fits) {
    if (r.role !== 'local') continue;
    if (primary && r.festival_id === primary.festival_id) continue; // 同一节日已是主层，不再重复进小窗口
    local = await buildItem(env, r, country, today, state);
    if (local) { local.page_url = joinPath(market.path, '/pages/season-' + local.festival_id); break; }
  }
  return { primary: primary, local: local, degraded: state.degraded, fit_count: fits.filter(function (r) { return String(r.copy_en || '').trim(); }).length };
}

// ---------- M6：Season 总览（首页入口 hub + /market/calendar） ----------
const UPCOMING_DAYS = 45;
function joinPath(base, tail) {
  const b = String(base || '/').replace(/\/+$/, '');
  return (b + tail).replace(/\/{2,}/g, '/');
}
async function configFlag(db, key) {
  try { const r = await db.prepare('SELECT v FROM sv_market_config WHERE k = ?').bind(key).first(); return !!r && String(r.v) === '1'; }
  catch (e) { return false; }
}
function overviewReady(db) { return configFlag(db, 'season_overview'); }
// 首页入口用：进行中的节日数 + 总览页地址（只有在 sv_market_config.season_overview = '1' 时才给地址，避免指向还没建的页面）
async function hubOf(env, market, count) {
  const ready = await overviewReady(env.DB);
  return { count: count, overview_url: ready ? joinPath(market.path, '/pages/seasons') : null };
}
async function activeRows(env, market, today) {
  try { return ((await env.DB.prepare(activeSql(true, true)).bind(market.market_key, today, today).all()).results) || []; }
  catch (e) { return ((await env.DB.prepare(activeSql(false, false)).bind(market.market_key, today, today).all()).results) || []; }
}

// Explore（探索其他文化）：其他市场正在进行或 45 天内开始的节日；当前市场自己有该节日的行（启用）时不出现。
// 不返回文案（文案里的 {order_by} 属于本土市场的截止日），只返回名称/日期/皮肤/本土市场/本市场里的节日页地址（/pages/season-<id>）。
async function exploreOf(env, market, today) {
  let rows = [];
  try {
    rows = ((await env.DB.prepare("SELECT fm.festival_id, fm.market_key, fm.role, fm.priority, fm.event_date, fm.window_start, fm.window_end, fm.copy_en, f.name AS name, f.layout_level, f.skin, f.accent, f.seam, f.icon, f.hero_headline, f.hero_sub, f.hero_image_url FROM sv_festival_market fm JOIN sv_festivals f ON f.festival_id = fm.festival_id WHERE fm.enabled = 1 AND fm.role IN ('primary','local') ORDER BY fm.priority DESC, fm.window_start ASC").all()).results) || [];
  } catch (e) { return []; }
  const own = {}; rows.forEach(function (r) { if (r.market_key === market.market_key) own[r.festival_id] = 1; });
  const last = shiftDate(today, UPCOMING_DAYS), by = {}, order = [];
  rows.forEach(function (r) {
    if (r.market_key === market.market_key || own[r.festival_id] || !String(r.copy_en || '').trim()) return;
    if (!by[r.festival_id]) { by[r.festival_id] = []; order.push(r.festival_id); }
    by[r.festival_id].push(r);
  });
  const out = [];
  order.forEach(function (fid) {
    const rs = by[fid], prim = rs.filter(function (r) { return r.role === 'primary'; }), home = prim.length ? prim : rs;
    const live = home.some(function (r) { return r.window_start <= today && r.window_end >= today; });
    const soon = home.filter(function (r) { return r.window_start > today && r.window_start <= last; });
    if (!live && !soon.length) return;
    const h0 = home[0];
    out.push({
      festival_id: fid, name: h0.name, status: live ? 'active' : 'upcoming',
      home: home.map(function (r) { return r.market_key; }),
      event_date: h0.event_date,
      starts_at: home.reduce(function (m, r) { return !m || r.window_start < m ? r.window_start : m; }, ''),
      url: joinPath(market.path, '/pages/season-' + fid),
      season: seasonOf(h0), prio: Math.max.apply(null, home.map(function (r) { return r.priority || 0; })),
    });
  });
  out.sort(function (a, b) { return (a.status === b.status ? 0 : a.status === 'active' ? -1 : 1) || (b.prio - a.prio) || (a.starts_at < b.starts_at ? -1 : 1); });
  return out.slice(0, 12).map(function (x) { delete x.prio; return x; });
}
async function calendar(req, env, ctx, url, nowMs) {
  const today = hkToday(nowMs);
  const market = await resolveMarket(env.DB, url.searchParams.get('market'), url.searchParams.get('path'));
  const base = { market: market ? market.market_key : null, country: null, as_of: new Date(nowMs).toISOString(), overview_url: null, active: [], upcoming: [], explore: [] };
  const hdr = Object.assign({ 'cache-control': 'public, max-age=300' }, corsHeaders());
  if (!market) return json(base, 200, hdr);
  let country = String(url.searchParams.get('country') || '').toUpperCase();
  if (COUNTRIES.indexOf(country) < 0) country = market.default_country;
  base.country = country;
  const cacheable = typeof caches !== 'undefined' && caches.default;
  const cacheKey = new Request('https://cache.internal/market/calendar?m=' + market.market_key + '&c=' + country);
  if (cacheable) {
    try { const hit = await caches.default.match(cacheKey); if (hit) return withCors(hit); } catch (e) { /* ignore */ }
  }
  const fit = function (r) { const c = csv(r.countries); return !c.length || c.indexOf(country) >= 0; };
  const rows = (await activeRows(env, market, today)).filter(fit);
  const state = { memo: {}, degraded: false, previewToday: '', compare: false };
  for (const r of rows) {
    const it = await buildItem(env, r, country, today, state);
    if (!it) continue;
    it.page_url = joinPath(market.path, '/pages/season-' + it.festival_id);
    it.season = seasonOf(r);   // 总览页里每个节日都可带 season（不只主层）
    it.group = r.role === 'local' ? 'local' : 'mainstream';   // 分组：primary=mainstream，local=local
    base.active.push(it);
  }
  const last = shiftDate(today, UPCOMING_DAYS);
  let up = [];
  try {
    up = ((await env.DB.prepare("SELECT fm.festival_id, f.name AS name, fm.role, fm.event_date, fm.window_start, fm.countries FROM sv_festival_market fm JOIN sv_festivals f ON f.festival_id = fm.festival_id WHERE fm.market_key = ? AND fm.enabled = 1 AND fm.role IN ('primary','local') AND fm.copy_en <> '' AND fm.window_start > ? AND fm.window_start <= ? ORDER BY fm.window_start ASC, fm.priority DESC").bind(market.market_key, today, last).all()).results) || [];
  } catch (e) { up = []; }
  base.upcoming = up.filter(fit).map(function (r) { return { festival_id: r.festival_id, name: r.name, role: r.role, event_date: r.event_date, starts_at: r.window_start }; });
  try { base.explore = await exploreOf(env, market, today); } catch (e) { base.explore = []; }
  const ready = await overviewReady(env.DB);
  base.overview_url = ready ? joinPath(market.path, '/pages/seasons') : null;
  if (state.degraded) base.degraded = true;
  const res = json(base, 200, Object.assign({}, hdr, state.degraded ? { 'cache-control': 'public, max-age=60' } : {}));
  if (cacheable) {
    try { const pr = caches.default.put(cacheKey, res.clone()); if (ctx && ctx.waitUntil) ctx.waitUntil(pr); else await pr; } catch (e) { /* ignore */ }
  }
  return res;
}

async function active(req, env, ctx, url, nowMs) {
  const isAdmin = authOk(req, env, url);
  let today = hkToday(nowMs), preview = false;
  const d = url.searchParams.get('date');
  if (d && isAdmin && validDate(d)) { today = d; preview = true; }
  const market = await resolveMarket(env.DB, url.searchParams.get('market'), url.searchParams.get('path'));
  const base = { market: market ? market.market_key : null, country: null, as_of: new Date(nowMs).toISOString(), primary: null, local: null };
  if (!market) return json(base, 200, Object.assign({ 'cache-control': 'public, max-age=300' }, corsHeaders()));
  let country = String(url.searchParams.get('country') || '').toUpperCase();
  if (COUNTRIES.indexOf(country) < 0) country = market.default_country;
  base.country = country;
  if (preview) base.preview = true;

  const cacheable = !preview && typeof caches !== 'undefined' && caches.default;
  const cacheKey = new Request('https://cache.internal/market/active?m=' + market.market_key + '&c=' + country);
  if (cacheable) {
    try { const hit = await caches.default.match(cacheKey); if (hit) return withCors(hit); } catch (e) { /* ignore */ }
  }
  const sel = await selectActive(env, market, country, today, preview);
  base.primary = sel.primary; base.local = sel.local;
  base.hub = await hubOf(env, market, sel.fit_count);
  const cc = preview ? 'no-store' : (sel.degraded ? 'public, max-age=60' : 'public, max-age=300');
  const res = json(base, 200, Object.assign({ 'cache-control': cc }, corsHeaders()));
  if (cacheable && !preview) {
    try { const p = caches.default.put(cacheKey, res.clone()); if (ctx && ctx.waitUntil) ctx.waitUntil(p); else await p; } catch (e) { /* ignore */ }
  }
  return res;
}
function withCors(res) {
  const r = new Response(res.body, res);
  Object.keys(corsHeaders()).forEach(function (k) { r.headers.set(k, corsHeaders()[k]); });
  return r;
}

// ---------- 管理：校验 ----------
function validateFm(b, env) {
  const origin = (env.SITE_ORIGIN || SITE_ORIGIN_DEFAULT).replace(/\/+$/, '');
  const e = [];
  const r = {
    festival_id: String(b.festival_id || ''), market_key: String(b.market_key || ''),
    role: String(b.role || ''), event_date: String(b.event_date || ''),
    window_start: String(b.window_start || ''), window_end: String(b.window_end || ''),
    priority: Number(b.priority === undefined || b.priority === '' ? 0 : b.priority),
    lanes: csv(b.lanes === undefined ? 'air' : b.lanes).join(','),
    collection_id: String(b.collection_id || '').trim(), copy_en: String(b.copy_en || '').trim(),
    cta_url: String(b.cta_url || '').trim(), countries: csv(b.countries).map(function (x) { return x.toUpperCase(); }).join(','),
    enabled: b.enabled ? 1 : 0,
    reviewed: b.reviewed === undefined ? null : (b.reviewed ? 1 : 0)
  };
  if (ROLES.indexOf(r.role) < 0) e.push('role');
  ['event_date', 'window_start', 'window_end'].forEach(function (k) { if (!validDate(r[k])) e.push(k); });
  if (validDate(r.window_start) && validDate(r.window_end) && r.window_start > r.window_end) e.push('window_order');
  if (!Number.isInteger(r.priority) || r.priority < -100 || r.priority > 1000) e.push('priority');
  const ln = csv(r.lanes);
  if (!ln.length || ln.some(function (l) { return LANES.indexOf(l) < 0; })) e.push('lanes');
  if (r.collection_id && !/^[0-9]{1,40}$/.test(r.collection_id)) e.push('collection_id');
  if (r.copy_en.length > 140 || /[<>]/.test(r.copy_en)) e.push('copy_en');
  (r.copy_en.match(/\{[^}]*\}/g) || []).forEach(function (t) { if (t !== '{order_by}' && t !== '{cutoff_time}') e.push('copy_en_placeholder'); });
  if (r.cta_url && !((r.cta_url.charAt(0) === '/' && r.cta_url.charAt(1) !== '/') || r.cta_url.indexOf(origin + '/') === 0)) e.push('cta_url');
  if (r.countries && r.countries.split(',').some(function (c) { return COUNTRIES.indexOf(c) < 0; })) e.push('countries');
  if (r.enabled && !r.copy_en) e.push('enable_needs_copy');
  return { errors: e, row: r };
}

async function logAction(db, action, target, detail) {
  await db.prepare('INSERT INTO sv_festival_log (actor, action, target, detail) VALUES (?, ?, ?, ?)')
    .bind('admin', action, target, String(detail || '').slice(0, 500)).run();
}
async function readJson(req) {
  const t = await req.text();
  if (t.length > 20000) throw new Error('too_large');
  try { return JSON.parse(t || '{}'); } catch (e) { throw new Error('bad_json'); }
}

// ---------- M2：管理校验（货运规则 / 商品池） ----------
function numOrNull(v, lo, hi) {
  if (v === undefined || v === null || String(v).trim() === '') return { ok: true, v: null };
  const n = Number(v);
  if (!Number.isFinite(n) || n <= lo || n > hi) return { ok: false };
  return { ok: true, v: n };
}
function parseMethods(v) {
  const m = csv(v === undefined || v === null || String(v).trim() === '' ? 'air' : v).map(function (x) { return x.toLowerCase(); });
  if (!m.length || m.some(function (x) { return METHODS.indexOf(x) < 0; })) return null;
  return METHODS.filter(function (x) { return m.indexOf(x) >= 0; }).join(',');
}
function validateShip(b, fm) {
  const e = [];
  const r = { festival_id: String(b.festival_id || ''), market_key: String(b.market_key || '') };
  r.order_by = String(b.order_by === undefined || b.order_by === null ? '' : b.order_by).trim();
  if (r.order_by) {
    if (!validDate(r.order_by)) e.push('order_by');
    else if (fm && validDate(fm.event_date) && r.order_by > fm.event_date) e.push('order_by_after_event');
  }
  r.methods = parseMethods(b.methods);
  if (!r.methods) e.push('methods');
  if (b.air_uplift_pct === undefined || b.air_uplift_pct === null || String(b.air_uplift_pct).trim() === '') r.air_uplift_pct = 10;
  else {
    const u = Number(b.air_uplift_pct);
    if (!Number.isFinite(u) || u < 0 || u > 100) e.push('air_uplift_pct'); else r.air_uplift_pct = u;
  }
  [['free_air_usd', 100000], ['free_air_kg', 1000], ['free_sea_usd', 100000]].forEach(function (f) {
    const x = numOrNull(b[f[0]], 0, f[1]);
    if (!x.ok) e.push(f[0]); else r[f[0]] = x.v;
  });
  return { errors: e, row: r };
}
function parseIds(input) {
  const text = Array.isArray(input) ? input.join(' ') : String(input === undefined || input === null ? '' : input);
  const toks = text.split(/[\s,;]+/).filter(Boolean);
  const ids = [], rejected = [];
  toks.forEach(function (t) {
    if (/^\d{8,40}$/.test(t)) { if (ids.indexOf(t) < 0) ids.push(t); }
    else rejected.push(t.slice(0, 40));
  });
  return { ids: ids, rejected: rejected.slice(0, 10), rejected_count: rejected.length };
}

// ---------- M2：供 shipping 读取的节日池（只读、公共；不含任何个人信息） ----------
async function poolEndpoint(req, env, url, nowMs) {
  const NS = { 'cache-control': 'no-store' };
  const country = String(url.searchParams.get('country') || '').toUpperCase();
  if (COUNTRIES.indexOf(country) < 0) return json({ ok: false, error: 'bad_country', supported: COUNTRIES }, 400, NS);
  let today = hkToday(nowMs), preview = false;
  const d = url.searchParams.get('date');
  if (d && authOk(req, env, url) && validDate(d)) { today = d; preview = true; }
  const base = { ok: true, version: VERSION, as_of: new Date(nowMs).toISOString(), today: today, country: country, market: null, festivals: [] };
  if (preview) base.preview = true;
  // 前台"混合车"提示默认关闭：sv_market_config.mixed_cart = '1' 才对前台生效（shipping 不看这个字段）；读取对前台公开，允许跨域
  base.mixed_cart = await configFlag(env.DB, 'mixed_cart');
  const headers = preview ? NS : Object.assign({ 'cache-control': 'public, max-age=30' }, corsHeaders());
  const market = await env.DB.prepare('SELECT * FROM sv_markets WHERE country = ? AND enabled = 1 ORDER BY market_key LIMIT 1').bind(country).first();
  if (!market) return json(base, 200, headers);
  base.market = market.market_key;
  // 必须有显式的货运规则行（sv_festival_ship）才会进入节日池：只"开启节日"不会悄悄改变任何商品的运费
  const rows = ((await env.DB.prepare(
    'SELECT fm.festival_id, fm.role, fm.priority, fm.event_date, fm.window_end, fm.countries, f.name AS name, ' +
    'fs.methods, fs.air_uplift_pct, fs.free_air_usd, fs.free_air_kg, fs.free_sea_usd ' +
    'FROM sv_festival_market fm JOIN sv_festivals f ON f.festival_id = fm.festival_id ' +
    'JOIN sv_festival_ship fs ON fs.festival_id = fm.festival_id AND fs.market_key = fm.market_key ' +
    "WHERE fm.market_key = ? AND fm.enabled = 1 AND fm.role IN ('primary','local') AND fm.window_start <= ? AND fm.window_end >= ? " +
    'ORDER BY fm.priority DESC, fm.event_date ASC, fm.festival_id ASC'
  ).bind(market.market_key, today, today).all()).results) || [];
  const claimed = {};
  for (const r of rows) {
    const c = csv(r.countries);
    if (c.length && c.indexOf(country) < 0) continue;
    const items = ((await env.DB.prepare('SELECT product_id FROM sv_festival_pool WHERE festival_id = ? AND market_key = ? ORDER BY product_id').bind(r.festival_id, market.market_key).all()).results) || [];
    // 同一商品同时在两个生效的节日池里：只归优先级高的那一个（数组互不相交，shipping 不用再判断）
    const ids = items.map(function (x) { return String(x.product_id); }).filter(function (id) { if (claimed[id]) return false; claimed[id] = true; return true; });
    if (!ids.length) continue;
    base.festivals.push({
      festival_id: r.festival_id, name: r.name, role: r.role, priority: r.priority,
      event_date: r.event_date, window_end: r.window_end,
      // HK 走自己的流程（Pickup Point / Door to Door，没有海空之分，节日与通用一致）：shipping 忽略节日运费规则
      rules: market.market_key === 'hk'
        ? { own_flow: true, methods: ['pickup', 'door'], air_uplift_pct: null, free_air_usd: null, free_air_kg: null, free_sea_usd: null }
        : { methods: csv(r.methods), air_uplift_pct: r.air_uplift_pct, free_air_usd: r.free_air_usd, free_air_kg: r.free_air_kg, free_sea_usd: r.free_sea_usd },
      product_ids: ids
    });
  }
  return json(base, 200, headers);
}


// ---------- M8：商品级标识（Season / Explore）----------
// GET /market/products?path=|market=[&country=]：返回当前市场里"带节日标识"的商品（供前台给卡片打小标签/隐藏已过截止的 only 商品）。
//  - season：当前市场自己的节日池（本土）。explore：其他市场正在进行的节日，当前市场没有该节日的行时才出现（按普通商品购买，没有节日福利）。
//  - only（仅节日销售）商品：下单截止日过了就 hide=true。截止日 = 手动 order_by（没填则用节日当天）。
//    本土市场按自己的截止；explore 按本土市场（role=primary 的行，没有则全部行）中最晚的一个截止。
//  - 同一商品只归一个标识：自己的节日优先于 explore，优先级高的节日优先。
async function productsEndpoint(req, env, url, nowMs) {
  const hdr = Object.assign({ 'cache-control': 'public, max-age=60' }, corsHeaders());
  const today = hkToday(nowMs);
  const base = { ok: true, version: VERSION, as_of: new Date(nowMs).toISOString(), market: null, items: [], fests: [] };
  const market = await resolveMarket(env.DB, url.searchParams.get('market'), url.searchParams.get('path'));
  if (!market) return json(base, 200, hdr);
  base.market = market.market_key;
  let country = String(url.searchParams.get('country') || '').toUpperCase();
  if (COUNTRIES.indexOf(country) < 0) country = market.default_country;
  const fit = function (r) { const c = csv(r.countries); return !c.length || c.indexOf(country) >= 0; };
  const rows = ((await env.DB.prepare(
    "SELECT fm.festival_id, fm.market_key, fm.role, fm.priority, fm.event_date, fm.window_start, fm.window_end, fm.lanes, fs.order_by AS manual_order_by, fm.countries, fm.enabled, fm.copy_en FROM sv_festival_market fm LEFT JOIN sv_festival_ship fs ON fs.festival_id = fm.festival_id AND fs.market_key = fm.market_key WHERE fm.enabled = 1 AND fm.role IN ('primary','local') ORDER BY fm.priority DESC, fm.festival_id ASC"
  ).all()).results) || [];
  const live = function (r) { return String(r.copy_en || '').trim() && r.window_start <= today && r.window_end >= today; };
  // 截止日规则与横幅一致：管理区手动日期优先；没填则取 shipping /deadline（含承运商 cut-off）；shipping 不可用时返回 null = 不隐藏（宁可多显示，不误下架）。
  const mkCountry = {};
  try { (((await env.DB.prepare('SELECT market_key, default_country FROM sv_markets').all()).results) || []).forEach(function (m) { mkCountry[m.market_key] = m.default_country; }); } catch (e) { /* ignore */ }
  const sstate = { memo: {}, degraded: false, previewToday: '' };
  let buf = 0; try { buf = await cutoffBuffer(env, sstate); } catch (e) { buf = 0; }
  const cutoffOf = async function (r) {
    if (validDate(r.manual_order_by) && validDate(r.event_date) && r.manual_order_by <= r.event_date) return r.manual_order_by;
    const lanes = csv(r.lanes).filter(function (l) { return LANES.indexOf(l) >= 0; });
    if (!lanes.length || !validDate(r.event_date)) return validDate(r.event_date) ? r.event_date : null;
    const res = await fetchCutoffs(env, r.market_key === market.market_key ? country : (mkCountry[r.market_key] || country), r.event_date, lanes, sstate);
    if (!res || !res.lanes) return null;
    let best = null;
    lanes.forEach(function (ln) { const l = res.lanes[ln]; if (l && validDate(l.orderBy)) { const d = shiftDate(l.orderBy, -buf); if (!best || d > best) best = d; } });
    return best;
  };
  const own = rows.filter(function (r) { return r.market_key === market.market_key; });
  const ownIds = {}; own.forEach(function (r) { ownIds[r.festival_id] = 1; });
  const plan = []; // { row(s), type, hideAfter }
  for (const r of own.filter(function (r) { return live(r) && fit(r); })) plan.push({ f: r.festival_id, mk: [r.market_key], type: 'season', cut: await cutoffOf(r) });
  const byF = {};
  rows.forEach(function (r) { if (r.market_key !== market.market_key && !ownIds[r.festival_id]) (byF[r.festival_id] = byF[r.festival_id] || []).push(r); });
  for (const fid of Object.keys(byF)) {
    const rs = byF[fid];
    if (!rs.some(live)) continue;
    const prim = rs.filter(function (r) { return r.role === 'primary'; });
    const home = prim.length ? prim : rs;
    let cut = null, unknown = false;
    for (const r of home) { const c = await cutoffOf(r); if (!c) unknown = true; else if (!cut || c > cut) cut = c; }
    if (unknown) cut = null;   // 任一本土市场的截止未知 → 不隐藏
    plan.push({ f: fid, mk: home.map(function (r) { return r.market_key; }), type: 'explore', cut: cut, prio: Math.max.apply(null, rs.map(function (r) { return r.priority || 0; })) });
  }
  // 节日信息（集合页/商品页的节日条用）：名称、本市场里的节日页地址、下单截止日（可能为 null）
  const fnames = {};
  try { (((await env.DB.prepare('SELECT festival_id, name FROM sv_festivals').all()).results) || []).forEach(function (f) { fnames[f.festival_id] = f.name; }); } catch (e) { /* ignore */ }
  plan.forEach(function (pl) { base.fests.push({ f: pl.f, name: fnames[pl.f] || pl.f, t: pl.type, url: joinPath(market.path, '/pages/season-' + pl.f), cut: pl.cut || null }); });
  const claimed = {};
  for (const pl of plan) {
    for (const mk of pl.mk) {
      const items = ((await env.DB.prepare('SELECT product_id, handle, kind FROM sv_festival_pool WHERE festival_id = ? AND market_key = ? ORDER BY product_id LIMIT 1000').bind(pl.f, mk).all()).results) || [];
      for (const it of items) {
        const id = String(it.product_id);
        if (claimed[id]) continue;
        claimed[id] = true;
        const only = it.kind === 'only';
        base.items.push({ id: id, h: it.handle || null, t: pl.type, f: pl.f, only: only, hide: !!(only && pl.cut && today > pl.cut) });
      }
    }
    if (base.items.length > 1500) break;
  }
  return json(base, 200, hdr);
}

// ---------- 管理：路由 ----------
async function admin(req, env, ctx, url, p, nowMs) {
  if (!env.ADMIN_KEY) return json({ error: 'admin_disabled' }, 503);
  if (!authOk(req, env, url)) return json({ error: 'unauthorized' }, 401, { 'cache-control': 'no-store' });
  const NS = { 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' };
  const db = env.DB;

  if (p === '/admin/ui' && req.method === 'GET') {
    return new Response(ADMIN_HTML, { status: 200, headers: Object.assign({ 'content-type': 'text/html; charset=utf-8' }, NS) });
  }
  if (p === '/admin/market/list' && req.method === 'GET') {
    const out = {
      markets: ((await db.prepare('SELECT * FROM sv_markets ORDER BY market_key').all()).results) || [],
      festivals: ((await db.prepare('SELECT * FROM sv_festivals ORDER BY festival_id').all()).results) || [],
      festival_market: ((await db.prepare('SELECT * FROM sv_festival_market ORDER BY festival_id, market_key').all()).results) || [],
      config: ((await db.prepare('SELECT k, v FROM sv_market_config').all()).results) || [],
      ship: ((await db.prepare('SELECT * FROM sv_festival_ship ORDER BY festival_id, market_key').all()).results) || [],
      pool_counts: ((await db.prepare("SELECT festival_id, market_key, COUNT(*) AS n, SUM(CASE WHEN kind = 'only' THEN 1 ELSE 0 END) AS only_n FROM sv_festival_pool GROUP BY festival_id, market_key").all()).results) || [],
      today_hk: hkToday(nowMs)
    };
    return json(out, 200, NS);
  }
  if (p === '/admin/market/health' && req.method === 'GET') {
    const names = ['sv_markets', 'sv_festivals', 'sv_festival_market', 'sv_festival_products', 'sv_festival_log', 'sv_market_config', 'sv_festival_ship', 'sv_festival_pool'];
    const out = { bindings: { db: true, ship: !!env.SHIP }, tables: {}, missing: [] };
    for (const t of names) {
      try { const r = await db.prepare('SELECT COUNT(*) AS c FROM ' + t).first(); out.tables[t] = r ? r.c : 0; }
      catch (e) { out.tables[t] = null; out.missing.push(t); }
    }
    out.ok = out.missing.length === 0;
    if (url.searchParams.get('ship') === '1') {
      // 探测 shipping：用 US + air + 45 天后的日期请求一次，只报告状态与前 1500 字符
      const ev = new Date(nowMs + 8 * 3600 * 1000 + 45 * 86400000).toISOString().slice(0, 10);
      out.ship_probe = { requested: 'country=US lanes=air event=' + ev };
      if (!env.SHIP) out.ship_probe.error = 'SHIP binding missing';
      else {
        const ctrl = new AbortController();
        const t = setTimeout(function () { ctrl.abort(); }, SHIP_TIMEOUT_MS);
        try {
          const r = await env.SHIP.fetch('https://ship.internal/deadline?country=US&lanes=air&event=' + ev, { signal: ctrl.signal });
          out.ship_probe.status = r.status;
          out.ship_probe.sample = (await r.text()).slice(0, 1500);
        } catch (e) { out.ship_probe.error = String(e && e.message || e).slice(0, 120); }
        finally { clearTimeout(t); }
      }
    }
    return json(out, 200, NS);
  }
  if (p === '/admin/market/ship' && req.method === 'POST') {
    const b = await readJson(req);
    const fm = await db.prepare('SELECT event_date FROM sv_festival_market WHERE festival_id = ? AND market_key = ?').bind(String(b.festival_id || ''), String(b.market_key || '')).first();
    if (!fm) return json({ ok: false, errors: ['festival_market'] }, 404, NS);
    const v = validateShip(b, fm);
    if (v.errors.length) return json({ ok: false, errors: v.errors }, 400, NS);
    const r = v.row;
    if (r.market_key === 'hk') { r.methods = 'air'; r.air_uplift_pct = 10; r.free_air_usd = null; r.free_air_kg = null; r.free_sea_usd = null; }   // HK：没有海空之分，只保存 order by
    await db.prepare(
      'INSERT INTO sv_festival_ship (festival_id, market_key, order_by, methods, air_uplift_pct, free_air_usd, free_air_kg, free_sea_usd, updated_at) ' +
      "VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now')) " +
      'ON CONFLICT(festival_id, market_key) DO UPDATE SET order_by=excluded.order_by, methods=excluded.methods, air_uplift_pct=excluded.air_uplift_pct, ' +
      "free_air_usd=excluded.free_air_usd, free_air_kg=excluded.free_air_kg, free_sea_usd=excluded.free_sea_usd, updated_at=datetime('now')"
    ).bind(r.festival_id, r.market_key, r.order_by || null, r.methods, r.air_uplift_pct, r.free_air_usd, r.free_air_kg, r.free_sea_usd).run();
    await logAction(db, 'upsert_ship', r.festival_id + ':' + r.market_key, JSON.stringify(r));
    return json({ ok: true }, 200, NS);
  }
  if (p === '/admin/market/shipref' && req.method === 'GET') {
    // 只读：把 shipping 的 /deadline 数据与管理页手动 order by 并排给出（不写任何数据）
    const fid = String(url.searchParams.get('festival_id') || '');
    const rows = ((await db.prepare(
      'SELECT fm.market_key, fm.event_date, m.country, s.order_by, s.methods FROM sv_festival_market fm JOIN sv_markets m ON m.market_key = fm.market_key ' +
      'LEFT JOIN sv_festival_ship s ON s.festival_id = fm.festival_id AND s.market_key = fm.market_key WHERE fm.festival_id = ? ORDER BY fm.market_key'
    ).bind(fid).all()).results) || [];
    if (!rows.length) return json({ ok: false, errors: ['festival_id'] }, 404, NS);
    const state = { memo: {}, degraded: false, previewToday: '' };
    const out = [];
    for (const r of rows) {
      const lanes = r.market_key === 'hk' ? ['air'] : (String(r.methods || 'air').indexOf('sea') >= 0 ? ['air', 'stock'] : ['air']);
      const res = validDate(r.event_date) ? await fetchCutoffs(env, r.country, r.event_date, lanes, state) : null;
      const item = { market_key: r.market_key, country: r.country, event_date: r.event_date, manual_order_by: r.order_by || null, shipping: null, gap_days: null, note: '' };
      if (res && res.lanes) {
        item.shipping = {};
        lanes.forEach(function (ln) { const l = res.lanes[ln]; if (l) item.shipping[ln] = { order_by: l.orderBy || null, open: l.open === true, transit: l.transit || null, processing: l.processing || null }; });
        const a = item.shipping.air && item.shipping.air.order_by;
        if (validDate(a) && validDate(item.manual_order_by)) {
          item.gap_days = Math.round((Date.parse(item.manual_order_by) - Date.parse(a)) / 86400000);
          item.note = item.gap_days > 0 ? 'manual date is ' + item.gap_days + ' day(s) LATER than shipping latest order-by (maximum transit): check before going live' : item.gap_days < 0 ? 'manual date is earlier than shipping (safe side)' : 'same as shipping';
        } else if (!validDate(item.manual_order_by)) item.note = 'no manual order by: the storefront uses the shipping date';
      } else item.note = 'shipping did not answer';
      out.push(item);
    }
    return json({ ok: true, festival_id: fid, degraded: state.degraded, markets: out }, 200, NS);
  }
  if (p === '/admin/market/pool' && req.method === 'GET') {
    const fid = String(url.searchParams.get('festival_id') || ''), mk = String(url.searchParams.get('market_key') || '');
    const fm = await db.prepare('SELECT event_date FROM sv_festival_market WHERE festival_id = ? AND market_key = ?').bind(fid, mk).first();
    if (!fm) return json({ ok: false, errors: ['festival_market'] }, 404, NS);
    const rows = ((await db.prepare('SELECT product_id, title, kind, kind_manual, source, added_at FROM sv_festival_pool WHERE festival_id = ? AND market_key = ? ORDER BY added_at, product_id LIMIT 1000').bind(fid, mk).all()).results) || [];
    const today = hkToday(nowMs);
    const past = validDate(fm.event_date) && today > fm.event_date;
    const items = rows.map(function (r) { return Object.assign({}, r, { due_hide: r.kind === 'only' && past }); });
    const summary = { total: items.length, only: items.filter(function (i) { return i.kind === 'only'; }).length, general: 0, due_hide: items.filter(function (i) { return i.due_hide; }).length };
    summary.general = summary.total - summary.only;
    return json({ ok: true, items: items, summary: summary, event_date: fm.event_date }, 200, NS);
  }
  if (p === '/admin/market/config' && req.method === 'POST') {
    const b = await readJson(req);
    const k = String(b.k_name || b.key || '');
    if (CONFIG_KEYS.indexOf(k) < 0) return json({ ok: false, errors: ['key'] }, 400, NS);
    let v = String(b.v == null ? '' : b.v).trim();
    if (k === 'general_collections') { const pr = parseIds(v); if (v && !pr.ids.length) return json({ ok: false, errors: ['v'] }, 400, NS); if (pr.rejected_count) return json({ ok: false, errors: ['v'], rejected: pr.rejected }, 400, NS); v = pr.ids.join(','); }
    if (k === 'cutoff_buffer_days' && !/^([0-9]|[12][0-9]|30)$/.test(v)) return json({ ok: false, errors: ['v'] }, 400, NS);
    if (!v) await db.prepare('DELETE FROM sv_market_config WHERE k = ?').bind(k).run();
    else await db.prepare('INSERT INTO sv_market_config (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(k, v).run();
    await logAction(db, 'config', k, v);
    return json({ ok: true, k: k, v: v }, 200, NS);
  }
  if (p === '/admin/market/pool/sync' && req.method === 'POST') {
    const b = await readJson(req);
    const r = await syncPoolFromCollection(db, env, String(b.festival_id || ''), String(b.market_key || ''), b.force === 1 || b.force === true);
    return json(r.body, r.status, NS);
  }
  if (p === '/admin/market/pool/add' && req.method === 'POST') {
    const b = await readJson(req);
    const fid = String(b.festival_id || ''), mk = String(b.market_key || '');
    const kind = b.kind === 'only' ? 'only' : 'general';
    const fm = await db.prepare('SELECT 1 AS x FROM sv_festival_market WHERE festival_id = ? AND market_key = ?').bind(fid, mk).first();
    if (!fm) return json({ ok: false, errors: ['festival_market'] }, 404, NS);
    const parsed = parseIds(b.ids);
    if (!parsed.ids.length) return json({ ok: false, errors: ['no_valid_ids'], rejected: parsed.rejected, rejected_count: parsed.rejected_count }, 400, NS);
    if (parsed.ids.length > MAX_POOL_IDS) return json({ ok: false, errors: ['too_many_ids'], max: MAX_POOL_IDS }, 400, NS);
    const res = await db.prepare("INSERT OR IGNORE INTO sv_festival_pool (festival_id, market_key, product_id, kind, source) SELECT ?, ?, value, ?, 'manual' FROM json_each(?)")
      .bind(fid, mk, kind, JSON.stringify(parsed.ids)).run();
    const added = res && res.meta && Number.isFinite(res.meta.changes) ? res.meta.changes : null;
    await logAction(db, 'pool_add', fid + ':' + mk, 'n=' + parsed.ids.length + ' kind=' + kind + ' added=' + added);
    return json({ ok: true, added: added, existing: added === null ? null : parsed.ids.length - added, rejected: parsed.rejected, rejected_count: parsed.rejected_count }, 200, NS);
  }
  if ((p === '/admin/market/pool/kind' || p === '/admin/market/pool/remove') && req.method === 'POST') {
    const b = await readJson(req);
    const fid = String(b.festival_id || ''), mk = String(b.market_key || '');
    const parsed = parseIds(b.product_ids);
    if (!parsed.ids.length) return json({ ok: false, errors: ['no_valid_ids'] }, 400, NS);
    if (parsed.ids.length > MAX_POOL_IDS) return json({ ok: false, errors: ['too_many_ids'], max: MAX_POOL_IDS }, 400, NS);
    let res;
    if (p === '/admin/market/pool/kind') {
      if (b.kind !== 'only' && b.kind !== 'general') return json({ ok: false, errors: ['kind'] }, 400, NS);
      res = await db.prepare('UPDATE sv_festival_pool SET kind = ?, kind_manual = 1 WHERE festival_id = ? AND market_key = ? AND product_id IN (SELECT value FROM json_each(?))').bind(b.kind, fid, mk, JSON.stringify(parsed.ids)).run();
      await logAction(db, 'pool_kind', fid + ':' + mk, 'n=' + parsed.ids.length + ' kind=' + b.kind);
    } else {
      res = await db.prepare('DELETE FROM sv_festival_pool WHERE festival_id = ? AND market_key = ? AND product_id IN (SELECT value FROM json_each(?))').bind(fid, mk, JSON.stringify(parsed.ids)).run();
      await logAction(db, 'pool_remove', fid + ':' + mk, 'n=' + parsed.ids.length);
    }
    return json({ ok: true, changed: res && res.meta && Number.isFinite(res.meta.changes) ? res.meta.changes : null }, 200, NS);
  }
  if (p === '/admin/market/log' && req.method === 'GET') {
    const rows = ((await db.prepare('SELECT * FROM sv_festival_log ORDER BY id DESC LIMIT 50').all()).results) || [];
    return json({ log: rows }, 200, NS);
  }
  if (p === '/admin/market/preview' && req.method === 'GET') {
    return active(req, env, ctx, url, nowMs);
  }
  if (p === '/admin/market/bulk' && req.method === 'POST') {
    // 批量替换：每行 { festival_id, market_key, order_by?, collection_id? }；空值=不改；"-"=清空。dry_run=true 只检查不写入。逐行校验，失败的行不影响其他行。
    const b = await readJson(req);
    const rowsIn = Array.isArray(b.rows) ? b.rows.slice(0, 300) : [];
    const dry = b.dry_run !== false;
    const results = [];
    for (const x of rowsIn) {
      const fid = String(x.festival_id || '').trim(), mk = String(x.market_key || '').trim(), res = { festival_id: fid, market_key: mk, ok: false, errors: [], changes: [] };
      results.push(res);
      const fm = await db.prepare('SELECT event_date, collection_id FROM sv_festival_market WHERE festival_id = ? AND market_key = ?').bind(fid, mk).first();
      if (!fm) { res.errors.push('no_such_row'); continue; }
      const ob = x.order_by === undefined || x.order_by === null ? '' : String(x.order_by).trim();
      const cid = x.collection_id === undefined || x.collection_id === null ? '' : String(x.collection_id).trim();
      if (ob && ob !== '-' && !validDate(ob)) res.errors.push('order_by');
      else if (ob && ob !== '-' && validDate(fm.event_date) && ob > fm.event_date) res.errors.push('order_by_after_event');
      if (cid && cid !== '-' && !/^[0-9]{1,40}$/.test(cid)) res.errors.push('collection_id');
      if (res.errors.length) continue;
      if (ob) res.changes.push('order_by=' + (ob === '-' ? '(empty)' : ob));
      if (cid) res.changes.push('collection_id=' + (cid === '-' ? '(empty)' : cid) + (fm.collection_id && fm.collection_id !== cid ? ' (was ' + fm.collection_id + ')' : ''));
      if (!res.changes.length) { res.errors.push('nothing_to_change'); continue; }
      res.ok = true;
      if (dry) continue;
      if (ob) {
        const cur = await db.prepare('SELECT * FROM sv_festival_ship WHERE festival_id = ? AND market_key = ?').bind(fid, mk).first();
        const val = ob === '-' ? null : ob;
        if (cur) await db.prepare("UPDATE sv_festival_ship SET order_by = ?, updated_at = datetime('now') WHERE festival_id = ? AND market_key = ?").bind(val, fid, mk).run();
        else await db.prepare("INSERT INTO sv_festival_ship (festival_id, market_key, order_by, methods, air_uplift_pct, updated_at) VALUES (?, ?, ?, 'air', 10, datetime('now'))").bind(fid, mk, val).run();
      }
      if (cid) await db.prepare("UPDATE sv_festival_market SET collection_id = ?, updated_at = datetime('now') WHERE festival_id = ? AND market_key = ?").bind(cid === '-' ? null : cid, fid, mk).run();
      await logAction(db, 'bulk_replace', fid + ':' + mk, res.changes.join('; '));
    }
    return json({ ok: true, dry_run: dry, applied: dry ? 0 : results.filter(function (r) { return r.ok; }).length, results: results }, 200, NS);
  }
  if (p === '/admin/market/fm' && req.method === 'POST') {
    const b = await readJson(req);
    const v = validateFm(b, env);
    if (v.errors.length) return json({ ok: false, errors: v.errors }, 400, NS);
    const r = v.row;
    const f = await db.prepare('SELECT 1 AS x FROM sv_festivals WHERE festival_id = ?').bind(r.festival_id).first();
    const m = await db.prepare('SELECT 1 AS x FROM sv_markets WHERE market_key = ?').bind(r.market_key).first();
    if (!f || !m) return json({ ok: false, errors: [!f ? 'festival_id' : 'market_key'] }, 400, NS);
    if (r.reviewed === null) {
      const cur = await db.prepare('SELECT reviewed FROM sv_festival_market WHERE festival_id = ? AND market_key = ?').bind(r.festival_id, r.market_key).first();
      r.reviewed = cur ? (cur.reviewed ? 1 : 0) : 1;
    }
    if (r.enabled && !r.reviewed) return json({ ok: false, errors: ['enable_needs_review'] }, 400, NS);
    await db.prepare(
      'INSERT INTO sv_festival_market (festival_id, market_key, role, event_date, window_start, window_end, priority, lanes, collection_id, copy_en, cta_url, countries, enabled, reviewed, updated_at) ' +
      "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now')) " +
      'ON CONFLICT(festival_id, market_key) DO UPDATE SET role=excluded.role, event_date=excluded.event_date, window_start=excluded.window_start, ' +
      'window_end=excluded.window_end, priority=excluded.priority, lanes=excluded.lanes, collection_id=excluded.collection_id, copy_en=excluded.copy_en, ' +
      "cta_url=excluded.cta_url, countries=excluded.countries, enabled=excluded.enabled, reviewed=excluded.reviewed, updated_at=datetime('now')"
    ).bind(r.festival_id, r.market_key, r.role, r.event_date, r.window_start, r.window_end, r.priority, r.lanes,
      r.collection_id || null, r.copy_en || null, r.cta_url || null, r.countries || null, r.enabled, r.reviewed).run();
    await logAction(db, 'upsert_fm', r.festival_id + ':' + r.market_key, JSON.stringify(r));
    return json({ ok: true }, 200, NS);
  }
  if (p === '/admin/market/enable' && req.method === 'POST') {
    const b = await readJson(req);
    const fid = String(b.festival_id || ''), mk = String(b.market_key || '');
    const row = await db.prepare('SELECT * FROM sv_festival_market WHERE festival_id = ? AND market_key = ?').bind(fid, mk).first();
    if (!row) return json({ ok: false, errors: ['not_found'] }, 404, NS);
    const on = b.enabled ? 1 : 0;
    if (on && !String(row.copy_en || '').trim()) return json({ ok: false, errors: ['enable_needs_copy'] }, 400, NS);
    if (on && !row.reviewed) return json({ ok: false, errors: ['enable_needs_review'] }, 400, NS);
    await db.prepare("UPDATE sv_festival_market SET enabled = ?, updated_at = datetime('now') WHERE festival_id = ? AND market_key = ?").bind(on, fid, mk).run();
    await logAction(db, on ? 'enable' : 'disable', fid + ':' + mk, '');
    return json({ ok: true }, 200, NS);
  }
  if (p === '/admin/market/library/seed' && req.method === 'POST') {
    try {
      const r = await seedLibrary(db);
      await logAction(db, 'seed_library', 'library', JSON.stringify(r));
      return json(Object.assign({ ok: true }, r), 200, NS);
    } catch (e) { return json({ ok: false, error: 'seed_failed', detail: String(e && e.message || e).slice(0, 200) }, 500, NS); }
  }
  if (p === '/admin/market/festival' && req.method === 'POST') {
    const b = await readJson(req);
    const id = String(b.festival_id || ''), name = String(b.name || '').trim(), kind = String(b.kind || '');
    const tag = String(b.tag_key || '').trim(), only = String(b.only_tag || '').trim();
    const errs = [];
    if (!/^[a-z0-9-]{2,40}$/.test(id)) errs.push('festival_id');
    if (!name || name.length > 80) errs.push('name');
    if (kind !== 'mainstream' && kind !== 'local') errs.push('kind');
    if (!/^[a-z0-9-]*$/.test(tag)) errs.push('tag_key');
    if (!/^[a-z0-9-]*$/.test(only)) errs.push('only_tag');
    if (errs.length) return json({ ok: false, errors: errs }, 400, NS);
    let sv = null;
    if (b.layout_level !== undefined) { sv = validateSeason(b); if (sv.errs.length) return json({ ok: false, errors: sv.errs }, 400, NS); }
    await db.prepare(
      "INSERT INTO sv_festivals (festival_id, name, kind, tag_key, only_tag, updated_at) VALUES (?, ?, ?, ?, ?, datetime('now')) " +
      "ON CONFLICT(festival_id) DO UPDATE SET name=excluded.name, kind=excluded.kind, tag_key=excluded.tag_key, only_tag=excluded.only_tag, updated_at=datetime('now')"
    ).bind(id, name, kind, tag || null, only || null).run();
    if (sv) {
      await db.prepare("UPDATE sv_festivals SET layout_level = ?, skin = ?, tone = ?, accent = ?, seam = ?, icon = ?, hero_headline = ?, hero_sub = ?, hero_image_url = ?, updated_at = datetime('now') WHERE festival_id = ?")
        .bind(sv.v.layout_level, sv.v.skin || null, sv.v.tone || null, sv.v.accent || null, sv.v.seam || null, sv.v.icon || null, sv.v.hero_headline || null, sv.v.hero_sub || null, sv.v.hero_image_url || null, id).run();
    }
    await logAction(db, 'upsert_festival', id, name);
    return json({ ok: true }, 200, NS);
  }
  return json({ error: 'not_found' }, 404, NS);
}

// ---------- 入口 ----------
// D1 绑定名兼容：线上实际为 Festival_DB；也接受 DB（本地测试与 MTO 习惯）。
function withDb(env) {
  const db = env.Festival_DB || env.DB;
  if (db && env.DB === db) return env;
  const e = Object.create(env);
  e.DB = db;
  return e;
}

export async function handleRequest(req, env0, ctx, nowMs) {
  const env = withDb(env0);
  const url = new URL(req.url);
  const p = url.pathname.replace(/\/+$/, '') || '/';
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders() });
  // 根路径：健康返回（不查库、不含任何数据），方便确认部署的是哪一版
  if (p === '/' && req.method === 'GET') return json({ ok: true, service: 'Space Vanta Festival Market', version: VERSION, db: !!env.DB, ship: !!env.SHIP }, 200, { 'cache-control': 'no-store' });
  if (!env.DB) return json({ error: 'no_db_binding', hint: 'bind D1 as Festival_DB' }, 503, { 'cache-control': 'no-store' });
  await ensureSchema(env.DB);
  if (p === '/market/pool' && req.method === 'GET') {
    try { return await poolEndpoint(req, env, url, nowMs); }
    catch (e) { return json({ ok: false, error: 'unavailable' }, 503, { 'cache-control': 'no-store' }); }
  }
  if (p === '/market/products' && req.method === 'GET') {
    try { return await productsEndpoint(req, env, url, nowMs); }
    catch (e) { return json({ ok: false, error: 'unavailable' }, 503, Object.assign({ 'cache-control': 'no-store' }, corsHeaders())); }
  }
  if (p === '/market/calendar' && req.method === 'GET') {
    try { return await calendar(req, env, ctx, url, nowMs); }
    catch (e) { return json({ error: 'unavailable' }, 503, Object.assign({ 'cache-control': 'no-store' }, corsHeaders())); }
  }
  if (p === '/market/active' && req.method === 'GET') {
    try { return await active(req, env, ctx, url, nowMs); }
    catch (e) { return json({ error: 'unavailable' }, 503, Object.assign({ 'cache-control': 'no-store' }, corsHeaders())); }
  }
  if (p.indexOf('/admin/') === 0) {
    try { return await admin(req, env, ctx, url, p, nowMs); }
    catch (e) {
      const msg = String(e && e.message || e);
      const client = msg === 'bad_json' || msg === 'too_large';
      // 管理接口已通过 ADMIN_KEY 校验，可以带上简短原因（如 no such table），便于排错
      const body = client ? { ok: false, error: msg } : { ok: false, error: 'server_error', detail: msg.slice(0, 200) };
      return json(body, client ? 400 : 500, { 'cache-control': 'no-store' });
    }
  }
  return json({ error: 'not_found' }, 404);
}
// 每天自动同步：对每个"有集合 ID、窗口未结束"的节日×市场行，从 Shopline 集合重读并更新池（失败不改任何数据）。在 Cloudflare 里加 Cron：0 19 * * *（UTC，即北京 03:00）
async function runScheduled(env0, nowMs) {
  const env = withDb(env0);
  if (!env.DB || !env.SHOPLINE_ACCESS_TOKEN) return { skipped: true };
  await ensureSchema(env.DB);
  const today = hkToday(nowMs), out = [];
  const rows = ((await env.DB.prepare("SELECT festival_id, market_key FROM sv_festival_market WHERE collection_id IS NOT NULL AND collection_id <> '' AND role <> 'off' AND window_end >= ?").bind(today).all()).results) || [];
  for (const r of rows.slice(0, 20)) {
    try { const x = await syncPoolFromCollection(env.DB, env, r.festival_id, r.market_key, false); out.push({ f: r.festival_id, m: r.market_key, status: x.status, errors: x.body.errors }); }
    catch (e) { out.push({ f: r.festival_id, m: r.market_key, status: 500 }); }
  }
  return { ran: out.length, out: out };
}
export default {
  fetch: function (req, env, ctx) { return handleRequest(req, env, ctx, Date.now()); },
  scheduled: function (ev, env, ctx) { ctx.waitUntil(runScheduled(env, Date.now())); }
};
export { runScheduled };

// ---------- 管理页（纯字符串拼接，无反引号 / 模板插值 / 反斜杠；改动后须跑 test-market 中的解析检查） ----------
const ADMIN_JS = [
  'var K = new URLSearchParams(location.search).get("k") || "";',
  'var ST = document.getElementById("st");',
  'function say(t, bad) { ST.textContent = t; ST.className = bad ? "bad" : "ok"; }',
  'function api(path, method, body) {',
  '  var o = { method: method || "GET", headers: {} };',
  '  if (body) { o.body = JSON.stringify(body); o.headers["content-type"] = "application/json"; }',
  '  return fetch(path + (path.indexOf("?") < 0 ? "?" : "&") + "k=" + encodeURIComponent(K), o).then(function (r) { return r.json(); });',
  '}',
  'function el(tag, attrs, kids) {',
  '  var n = document.createElement(tag);',
  '  Object.keys(attrs || {}).forEach(function (k) { if (k === "text") n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); });',
  '  (kids || []).forEach(function (c) { n.appendChild(c); });',
  '  return n;',
  '}',
  'var FIELDS = ["role","event_date","window_start","window_end","priority","lanes","countries","collection_id","cta_url","copy_en"];',
  'function inputFor(row, key) {',
  '  var i;',
  '  if (key === "role") {',
  '    i = el("select");',
  '    ["primary","local","off"].forEach(function (r) { var o = el("option", { value: r, text: r }); if (row[key] === r) o.selected = true; i.appendChild(o); });',
  '  } else {',
  '    i = el("input", { type: "text" });',
  '    i.value = row[key] == null ? "" : row[key];',
  '    i.style.width = key === "copy_en" ? "260px" : (key === "cta_url" ? "150px" : "92px");',
  '  }',
  '  i.setAttribute("data-k", key);',
  '  return i;',
  '}',
  'function rowFrom(tr) {',
  '  var o = {};',
  '  tr.querySelectorAll("[data-k]").forEach(function (i) { o[i.getAttribute("data-k")] = i.value; });',
  '  o.festival_id = tr.getAttribute("data-f"); o.market_key = tr.getAttribute("data-m");',
  '  o.enabled = tr.querySelector("input[data-en]").checked ? 1 : 0;',
  '  o.reviewed = tr.querySelector("input[data-rv]").checked ? 1 : 0;',
  '  return o;',
  '}',
  'function renderRow(row) {',
  '  var tr = el("tr", { "data-f": row.festival_id, "data-m": row.market_key });',
  '  tr.appendChild(el("td", { text: row.festival_id }));',
  '  tr.appendChild(el("td", { text: row.market_key }));',
  '  FIELDS.forEach(function (k) { tr.appendChild(el("td", {}, [inputFor(row, k)])); });',
  '  var rv = el("input", { type: "checkbox" }); rv.checked = !!row.reviewed; rv.setAttribute("data-rv", "1");',
  '  tr.appendChild(el("td", {}, [rv]));',
  '  var cb = el("input", { type: "checkbox" }); cb.checked = !!row.enabled; cb.setAttribute("data-en", "1");',
  '  tr.appendChild(el("td", {}, [cb]));',
  '  var b = el("button", { text: "Save" });',
  '  b.onclick = function () {',
  '    api("/admin/market/fm", "POST", rowFrom(tr)).then(function (r) { say(r.ok ? "Saved " + row.festival_id + ":" + row.market_key : "Rejected: " + (r.errors || r.error || "?"), !r.ok); });',
  '  };',
  '  tr.appendChild(el("td", {}, [b]));',
  '  return tr;',
  '}',
  'function renderShip(fm, s, c) {',
  '  var tr = el("tr", { "data-f": fm.festival_id, "data-m": fm.market_key });',
  '  tr.appendChild(el("td", { text: fm.festival_id }));',
  '  tr.appendChild(el("td", { text: fm.market_key }));',
  '  var vals = { order_by: s.order_by, methods: s.methods || "air", air_uplift_pct: s.air_uplift_pct == null ? 10 : s.air_uplift_pct, free_air_usd: s.free_air_usd, free_air_kg: s.free_air_kg, free_sea_usd: s.free_sea_usd };',
  '  var isHk = fm.market_key === "hk";',
  '  ["order_by","methods","air_uplift_pct","free_air_usd","free_air_kg","free_sea_usd"].forEach(function (k) {',
  '    if (isHk && k !== "order_by") { if (k === "methods") { var tdn = el("td", { text: "HK: Pickup Point / Door to Door - no sea/air, festival and regular are the same, rules not used" }); tdn.setAttribute("colspan", "5"); tr.appendChild(tdn); } return; }',
  '    var i;',
  '    if (k === "methods") { i = el("select"); ["air","sea","sea,air"].forEach(function (m) { var o = el("option", { value: m, text: m }); if (vals.methods === m) o.selected = true; i.appendChild(o); }); }',
  '    else { i = el("input", { type: "text" }); i.value = vals[k] == null ? "" : vals[k]; i.style.width = k === "order_by" ? "92px" : "70px"; }',
  '    i.setAttribute("data-k", k); tr.appendChild(el("td", {}, [i]));',
  '  });',
  '  tr.appendChild(el("td", { text: (c.n || 0) + (c.only_n ? " (" + c.only_n + " only)" : "") }));',
  '  var b = el("button", { text: "Save" });',
  '  b.onclick = function () {',
  '    var o = { festival_id: fm.festival_id, market_key: fm.market_key };',
  '    tr.querySelectorAll("[data-k]").forEach(function (i) { o[i.getAttribute("data-k")] = i.value; });',
  '    api("/admin/market/ship", "POST", o).then(function (r) { say(r.ok ? "Saved rules " + fm.festival_id + ":" + fm.market_key : "Rejected: " + (r.errors || r.error || "?"), !r.ok); });',
  '  };',
  '  tr.appendChild(el("td", {}, [b]));',
  '  return tr;',
  '}',
  'function poolBody(extra) {',
  '  var o = { festival_id: document.getElementById("qf").value, market_key: document.getElementById("qm").value };',
  '  Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; });',
  '  return o;',
  '}',
  'function checkedIds() {',
  '  var ids = [];',
  '  document.querySelectorAll("#prows input[type=checkbox]").forEach(function (c) { if (c.checked) ids.push(c.value); });',
  '  return ids;',
  '}',
  'function loadPool() {',
  '  var q = "festival_id=" + encodeURIComponent(document.getElementById("qf").value) + "&market_key=" + encodeURIComponent(document.getElementById("qm").value);',
  '  api("/admin/market/pool?" + q).then(function (d) {',
  '    var tb = document.getElementById("prows"); tb.textContent = "";',
  '    var st = document.getElementById("pst");',
  '    if (!d.items) { st.textContent = ""; say("Pool: " + (d.errors ? d.errors.join() + " (add this festival x market row first)" : (d.error || "?")), true); return; }',
  '    var s = d.summary;',
  '    st.textContent = s.total + " items - " + s.general + " general - " + s.only + " only" + (s.due_hide ? " - " + s.due_hide + " due to hide (event date passed)" : "");',
  '    d.items.forEach(function (it) {',
  '      var cb = el("input", { type: "checkbox" }); cb.value = it.product_id;',
  '      var tr = el("tr");',
  '      tr.appendChild(el("td", {}, [cb])); tr.appendChild(el("td", { text: it.product_id }));',
  '      tr.appendChild(el("td", { text: it.kind + (it.kind_manual ? " (manual)" : "") + (it.due_hide ? " (hide due)" : "") }));',
  '      tr.appendChild(el("td", { text: it.source })); tr.appendChild(el("td", { text: it.added_at }));',
  '      tb.appendChild(tr);',
  '    });',
  '  });',
  '}',
  'document.getElementById("ql").onclick = loadPool;',
  'document.getElementById("gcs").onclick = function () {',
  '  api("/admin/market/config", "POST", { k_name: "general_collections", v: document.getElementById("gc").value }).then(function (r) { say(r.ok ? "General collections saved: " + (r.v || "(empty)") : "Rejected: " + (r.errors || r.error || "?"), !r.ok); });',
  '};',
  'document.getElementById("qy").onclick = function () {',
  '  say("Syncing from Shopline...", false);',
  '  api("/admin/market/pool/sync", "POST", poolBody({})).then(function (r) {',
  '    if (!r.ok) { say("Sync not done: " + (r.errors || r.error || "?") + (r.hint ? " - " + r.hint : ""), true); return; }',
  '    say("Synced collection " + r.collection + ": " + r.found + " products (" + r.general + " general, " + r.only + " only), added " + r.added + ", removed " + r.removed, false); loadPool();',
  '  });',
  '};',
  'document.getElementById("qa").onclick = function () {',
  '  api("/admin/market/pool/add", "POST", poolBody({ ids: document.getElementById("qids").value, kind: document.getElementById("qk").value })).then(function (r) {',
  '    if (!r.ok) { say("Rejected: " + (r.errors || r.error || "?") + (r.rejected && r.rejected.length ? " (" + r.rejected.join(" ") + ")" : ""), true); return; }',
  '    say("Added " + r.added + ", already there " + r.existing + (r.rejected_count ? ", ignored " + r.rejected_count + " invalid (" + r.rejected.join(" ") + ")" : ""), false);',
  '    document.getElementById("qids").value = ""; loadPool();',
  '  });',
  '};',
  'document.getElementById("qs").onclick = function () {',
  '  var ids = checkedIds(); if (!ids.length) { say("Tick some items first.", true); return; }',
  '  api("/admin/market/pool/kind", "POST", poolBody({ product_ids: ids, kind: document.getElementById("qk").value })).then(function (r) { say(r.ok ? "Updated " + r.changed : "Rejected: " + (r.errors || r.error || "?"), !r.ok); loadPool(); });',
  '};',
  'document.getElementById("qd").onclick = function () {',
  '  var ids = checkedIds(); if (!ids.length) { say("Tick some items first.", true); return; }',
  '  api("/admin/market/pool/remove", "POST", poolBody({ product_ids: ids })).then(function (r) { say(r.ok ? "Removed " + r.changed : "Rejected: " + (r.errors || r.error || "?"), !r.ok); loadPool(); });',
  '};',
  'function renderFest(f) {',
  '  var tr = el("tr", { "data-id": f.festival_id });',
  '  tr.appendChild(el("td", { text: f.festival_id }));',
  '  var nm = el("input", { type: "text" }); nm.value = f.name || ""; nm.style.width = "150px"; nm.setAttribute("data-k", "name"); tr.appendChild(el("td", {}, [nm]));',
  '  var kd = el("select"); ["mainstream","local"].forEach(function (k) { var o = el("option", { value: k, text: k }); if (f.kind === k) o.selected = true; kd.appendChild(o); }); kd.setAttribute("data-k", "kind"); tr.appendChild(el("td", {}, [kd]));',
  '  var lv = el("select"); ["L0","L1","L2","L3"].forEach(function (k) { var o = el("option", { value: k, text: k }); if ((f.layout_level || "L0") === k) o.selected = true; lv.appendChild(o); }); lv.setAttribute("data-k", "layout_level"); tr.appendChild(el("td", {}, [lv]));',
  '  var w = { skin: 90, accent: 70, seam: 150, icon: 60, hero_headline: 170, hero_sub: 170, hero_image_url: 150 };',
  '  Object.keys(w).forEach(function (k) { var i = el("input", { type: "text" }); i.value = f[k] || ""; i.style.width = w[k] + "px"; i.setAttribute("data-k", k); tr.appendChild(el("td", {}, [i])); });',
  '  var b = el("button", { text: "Save" });',
  '  b.onclick = function () {',
  '    var o = { festival_id: f.festival_id, tag_key: f.tag_key || "", only_tag: f.only_tag || "", tone: f.tone || "" };',
  '    tr.querySelectorAll("[data-k]").forEach(function (i) { o[i.getAttribute("data-k")] = i.value; });',
  '    api("/admin/market/festival", "POST", o).then(function (r) { say(r.ok ? "Saved festival " + f.festival_id : "Rejected: " + (r.errors || r.error || "?"), !r.ok); });',
  '  };',
  '  tr.appendChild(el("td", {}, [b]));',
  '  return tr;',
  '}',
  'document.getElementById("lib").onclick = function () {',
  '  api("/admin/market/library/seed", "POST", {}).then(function (r) {',
  '    var m = r.ok ? "Library loaded: " + r.festivals_added + " new festivals, " + r.rows_added + " new festival x market rows (all disabled)." : "Failed: " + (r.detail || r.error || "?");',
  '    say(m, !r.ok);',
  '    load(r.ok ? m : null);',
  '  });',
  '};',
  'function load(msg) {',
  '  api("/admin/market/list").then(function (d) {',
  '    if (!d.festival_market) { say("Load failed: " + (d.error || "?") + (d.detail ? " - " + d.detail : "") + ". Click Health for details.", true); return; }',
  '    document.getElementById("today").textContent = "Today (HK): " + d.today_hk;',
  '    var tb = document.getElementById("rows"); tb.textContent = "";',
  '    d.festival_market.forEach(function (r) { tb.appendChild(renderRow(r)); });',
  '    (d.config || []).forEach(function (c) { if (c.k === "general_collections") document.getElementById("gc").value = c.v; });',
  '    var fb = document.getElementById("frows"); fb.textContent = "";',
  '    d.festivals.forEach(function (f) { fb.appendChild(renderFest(f)); });',
  '    var sm = {}, pc = {};',
  '    (d.ship || []).forEach(function (x) { sm[x.festival_id + ":" + x.market_key] = x; });',
  '    (d.pool_counts || []).forEach(function (x) { pc[x.festival_id + ":" + x.market_key] = x; });',
  '    var sb = document.getElementById("srows"); sb.textContent = "";',
  '    d.festival_market.forEach(function (r) { var k = r.festival_id + ":" + r.market_key; sb.appendChild(renderShip(r, sm[k] || {}, pc[k] || {})); });',
  '    var fs = document.getElementById("nf"), ms = document.getElementById("nm"); fs.textContent = ""; ms.textContent = "";',
  '    d.festivals.forEach(function (f) { fs.appendChild(el("option", { value: f.festival_id, text: f.festival_id })); });',
  '    d.markets.forEach(function (m) { ms.appendChild(el("option", { value: m.market_key, text: m.market_key })); });',
  '    var qf = document.getElementById("qf"), qm = document.getElementById("qm"); qf.textContent = ""; qm.textContent = "";',
  '    d.festivals.forEach(function (f) { qf.appendChild(el("option", { value: f.festival_id, text: f.festival_id })); });',
  '    var sf = document.getElementById("sf"); sf.textContent = "";',
  '    d.festivals.forEach(function (f) { sf.appendChild(el("option", { value: f.festival_id, text: f.festival_id })); });',
  '    d.markets.forEach(function (m) { qm.appendChild(el("option", { value: m.market_key, text: m.market_key })); });',
  '    var pm = document.getElementById("pm"); pm.textContent = "";',
  '    d.markets.forEach(function (m) { pm.appendChild(el("option", { value: m.market_key, text: m.market_key })); });',
  '    say(msg || "Loaded.", false);',
  '  });',
  '}',
  'document.getElementById("add").onclick = function () {',
  '  var g = function (id) { return document.getElementById(id).value; };',
  '  api("/admin/market/fm", "POST", { festival_id: g("nf"), market_key: g("nm"), role: "local", event_date: g("nd"), window_start: g("ns"), window_end: g("ne"), priority: 0, lanes: "air", enabled: 0 })',
  '    .then(function (r) { say(r.ok ? "Row added (disabled)." : "Rejected: " + (r.errors || r.error || "?"), !r.ok); if (r.ok) load(); });',
  '};',
  'document.getElementById("pv").onclick = function () {',
  '  var q = "?market=" + document.getElementById("pm").value + "&country=" + encodeURIComponent(document.getElementById("pc").value) + "&date=" + encodeURIComponent(document.getElementById("pd").value);',
  '  api("/admin/market/preview" + q).then(function (r) { document.getElementById("out").textContent = JSON.stringify(r, null, 2); });',
  '};',
  'document.getElementById("sr").onclick = function () {',
  '  var f = document.getElementById("sf").value, box = document.getElementById("srout");',
  '  box.textContent = "Asking shipping...";',
  '  api("/admin/market/shipref?festival_id=" + encodeURIComponent(f)).then(function (r) {',
  '    if (!r.ok) { box.textContent = "Rejected: " + (r.errors || r.error || "?"); return; }',
  '    var nl = String.fromCharCode(10);',
  '    box.textContent = r.markets.map(function (m) {',
  '      var air = m.shipping && m.shipping.air, sea = m.shipping && m.shipping.stock;',
  '      return m.market_key + "  event " + m.event_date + "  manual " + (m.manual_order_by || "-") + "  shipping air " + (air ? air.order_by : "-") + (sea ? "  sea " + sea.order_by : "") + (m.gap_days == null ? "" : "  gap " + m.gap_days + "d") + (m.note ? "  [" + m.note + "]" : "");',
  '    }).join(nl);',
  '  });',
  '};',
  'document.getElementById("bk").onclick = function () { bulk(true); };',
  'document.getElementById("ba").onclick = function () { bulk(false); };',
  'function bulk(dry) {',
  '  var out = document.getElementById("bout"), nl = String.fromCharCode(10), rows = [];',
  '  document.getElementById("btxt").value.split(nl).forEach(function (ln) {',
  '    ln = ln.trim(); if (!ln || ln.charAt(0) === "#") return;',
  '    var c = ln.split(/[,\\t]/).map(function (t) { return t.trim(); });',
  '    if (c[0].toLowerCase() === "festival") return;',
  '    rows.push({ festival_id: c[0], market_key: c[1], order_by: c[2] || "", collection_id: c[3] || "" });',
  '  });',
  '  if (!rows.length) { out.textContent = "Nothing to do."; return; }',
  '  out.textContent = dry ? "Checking..." : "Applying...";',
  '  api("/admin/market/bulk", "POST", { rows: rows, dry_run: dry }).then(function (r) {',
  '    if (!r.ok) { out.textContent = "Rejected: " + (r.errors || r.error || "?"); return; }',
  '    var bad = r.results.filter(function (x) { return !x.ok; }).length;',
  '    out.textContent = (dry ? "CHECK ONLY (nothing saved). " : "APPLIED " + r.applied + " row(s). ") + bad + " problem row(s)." + nl + r.results.map(function (x) { return (x.ok ? "ok   " : "FAIL ") + x.festival_id + ":" + x.market_key + "  " + (x.ok ? x.changes.join("; ") : x.errors.join(",")); }).join(nl);',
  '    if (!dry) load();',
  '  });',
  '}',
  'document.getElementById("hl").onclick = function () {',
  '  api("/admin/market/health?ship=1").then(function (r) { document.getElementById("out").textContent = JSON.stringify(r, null, 2); });',
  '};',
  'document.getElementById("lg").onclick = function () {',
  '  api("/admin/market/log").then(function (r) { document.getElementById("out").textContent = (r.log || []).map(function (x) { return x.ts + "  " + x.action + "  " + (x.target || ""); }).join(String.fromCharCode(10)); });',
  '};',
  'load();'
].join('\n');

const ADMIN_HTML = [
  '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
  '<meta name="robots" content="noindex"><title>Festival Market admin</title>',
  '<style>body{font:13px system-ui,sans-serif;margin:16px;color:#252321;background:#FBF7F0}table{border-collapse:collapse}td,th{padding:3px 4px;border-bottom:1px solid #ddd;text-align:left;white-space:nowrap}',
  'input,select,button{font:inherit}button{cursor:pointer}.ok{color:#176a2b}.bad{color:#b00020}pre{background:#fff;padding:8px;max-width:900px;overflow:auto}h2{margin:18px 0 6px}p.note{max-width:900px;color:#666}</style></head><body>',
  '<h1>Festival Market</h1><div id="st"></div><div id="today"></div>',
  '<h2>Festival x market</h2><div style="overflow:auto"><table><thead><tr><th>festival</th><th>market</th><th>role</th><th>event</th><th>from</th><th>to</th><th>prio</th><th>lanes</th><th>countries</th><th>collection</th><th>cta</th><th>copy ({order_by} {cutoff_time})</th><th>reviewed</th><th>on</th><th></th></tr></thead><tbody id="rows"></tbody></table></div>',
  '<h2>Festival library and Season skin</h2><p class="note">The global festival library (mainstream = many markets, local = specific markets). Load library adds the 2026-2027 festivals and their market rows, all switched off; nothing existing is overwritten. level: L0 bar only, L1 skin, L2 home block + cart layout, L3 festival page. The skin fields are read by the storefront as season data; leave empty for none. Dates are official or rule-based: check each before switching a row on.</p>',
  '<button id="lib">Load festival library</button>',
  '<div style="overflow:auto"><table><thead><tr><th>festival</th><th>name</th><th>kind</th><th>level</th><th>skin</th><th>accent</th><th>seam (up to 3 hex)</th><th>icon</th><th>hero headline</th><th>hero sub</th><th>hero image url</th><th></th></tr></thead><tbody id="frows"></tbody></table></div>',
  '<h2>Shipping rules and order by</h2><p class="note">order by = a date you set yourself (empty = ask shipping). methods = what checkout offers for festival pool items. air uplift % = extra on the air price (10 = +10%). Free air / sea thresholds are in USD and free air kg is the weight included free; empty = shipping default. HK uses its own flow, so its rules are ignored. Rules only take effect once the festival row above is switched on and the pool has items.</p>',
  '<div style="overflow:auto"><table><thead><tr><th>festival</th><th>market</th><th>order by</th><th>methods</th><th>air uplift %</th><th>free air USD</th><th>free air kg</th><th>free sea USD</th><th>pool</th><th></th></tr></thead><tbody id="srows"></tbody></table></div>',
  '<h2>Festival pool</h2><p class="note">Easiest way: put the festival collection ID in the Festival x market table (collection column), save, then press Sync. A product that is also in one of the general collections below is labelled general; a product only in the festival collection is labelled only (hidden after the event day). A kind you change by hand is kept on later syncs.</p>',
  '<div style="margin:6px 0">General collections (the 3 main categories + the Made to order collection, IDs separated by commas): <input id="gc" size="60"> <button id="gcs">Save</button></div>',
  '<select id="qf"></select> <select id="qm"></select> <button id="ql">Load pool</button> <button id="qy">Sync from collection</button> <span id="pst"></span>',
  '<div style="margin:6px 0"><textarea id="qids" rows="4" cols="64" placeholder="Paste Shopline product IDs: one per line, or separated by commas or spaces"></textarea></div>',
  'kind <select id="qk"><option value="general">general</option><option value="only">only</option></select> <button id="qa">Add to pool</button> <button id="qs">Set ticked to this kind</button> <button id="qd">Remove ticked</button>',
  '<table><tbody id="prows"></tbody></table>',
  '<h2>Bulk replace (order by + collection id)</h2><p class="note">One row per line: festival, market, order_by, collection_id. Leave a field empty to keep it; type - to clear it. Lines starting with # are ignored. Check first, then Apply. After changing a collection id, press Sync for that row.</p><textarea id="btxt" rows="6" cols="64" placeholder="christmas,us,2026-12-09,122779710429..."></textarea><div style="margin:6px 0"><button id="bk">Check</button> <button id="ba">Apply</button></div><pre id="bout"></pre>',
  '<h2>Add row (created disabled)</h2><select id="nf"></select> <select id="nm"></select> event <input id="nd" placeholder="YYYY-MM-DD" size="10"> from <input id="ns" placeholder="YYYY-MM-DD" size="10"> to <input id="ne" placeholder="YYYY-MM-DD" size="10"> <button id="add">Add</button>',
    '<h2>Shipping reference</h2><p class="note">Reads the shipping worker (latest order-by day from the event date, using maximum transit) and puts it next to the order by you set. Nothing is saved here. The sea/air ETA data lives in the shipping worker; this page only shows it.</p><select id="sf"></select> <button id="sr">Compare with shipping</button><pre id="srout"></pre>',
  '<h2>Preview</h2><select id="pm"></select> country <input id="pc" size="3" placeholder="auto"> date <input id="pd" placeholder="YYYY-MM-DD" size="10"> <button id="pv">Preview</button> <button id="lg">Show log</button> <button id="hl">Health</button>',
  '<p style="max-width:760px;color:#666">Preview shifts the window check to the chosen date and sends that date to shipping as today, so cutoffs shift with it.</p><pre id="out"></pre>',
  '<script>' + ADMIN_JS + '</script></body></html>'
].join('\n');
