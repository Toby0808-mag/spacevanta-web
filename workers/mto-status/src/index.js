/* Space Vanta | MTO worker | MTO-WORKER-014
   Its own Worker and its own D1 (binding DB).
   010: shipping quote for the admin form. It ASKS the Shipping worker (POST /quote) and never re-implements its rates:
        weight + ship-to country -> sea / air (HK: pickup / door) price, free-shipping judgement, ETA.
        Env: SHIP (service binding to the Shipping worker, preferred) or SHIP_QUOTE_URL (default the workers.dev address), FX_JSON (optional override of the preview FX table).
   010: MTO catalog (title, weight, images, functions, materials) in table mto_catalog. Lives in the Bundle D1 when it is bound as BUNDLE_DB, otherwise in this worker's own D1.
        Admin: GET/POST /admin/mto/catalog, POST /admin/mto/catalog-delete, POST /admin/mto/quote.
   Public:  POST /mto/request  GET /mto/status  GET /mto/mine  POST /mto/confirm  POST /mto/decline  POST /mto/reopen
   Admin (header x-sv-admin or ?k= = ADMIN_KEY):  GET /admin/ui  GET /admin/mto  GET /admin/mto.csv
            POST /admin/mto/status  /admin/mto/list  /admin/mto/pay  /admin/mto/tracking
   Webhook: POST /shopline/webhook (HMAC checked with SHOPLINE_APP_SECRET)   Admin: POST /admin/webhooks/subscribe {topics:[...]} (registers them with SHOPLINE)
   Cron (every hour): clock the confirm window: list_sent -> archived -> cancelled, and one reminder at half time.
   Env: DB (D1), ADMIN_KEY (secret), POSTMARK_TOKEN (secret, optional: no token = no email, requests are still saved),
        ALLOWED_ORIGINS (comma list, default https://spacevanta.com), MAIL_FROM (default "Space Vanta Made to Order <made_to_order@spacevanta.com>"),
        MAIL_REPLY_TO (default customer_service_center@spacevanta.com), MAIL_NOTIFY_TO (default the same), MAIL_NOTIFY_CC (default huzetao@spacevanta.com),
        SITE_ORIGIN (default https://spacevanta.com), STATUS_PATH (default /pages/mto-status). */
const VERSION = 'MTO-WORKER-014';
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';          /* 31 characters, no 0/O/1/I/L */
const HOLD_HOURS = { US: 48, CA: 48, GB: 48, UK: 48, AU: 32, HK: 24, SG: 24 };   /* confirm window by market; default 48 */
const ARCHIVE_DAYS = 3;
const KINDS = ['customize', 'new'];
const STATUSES = ['new', 'researching', 'list_sent', 'confirmed', 'declined', 'declined_by_user', 'archived', 'cancelled', 'paid', 'processing', 'dispatched', 'closed'];
let schemaReady = false;
 
/* ---------- helpers ---------- */
const enc = new TextEncoder();
const now = () => new Date().toISOString();
const json = (o, status, extra) => new Response(JSON.stringify(o), { status: status || 200, headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, extra || {}) });
function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const list = String(env.ALLOWED_ORIGINS || 'https://spacevanta.com').split(',').map((s) => s.trim()).filter(Boolean);
  const ok = list.indexOf(origin) >= 0 || /^https:\/\/[a-z0-9-]+\.myshopline\.com$/i.test(origin);   /* the theme editor preview */
  return ok ? { 'access-control-allow-origin': origin, 'vary': 'Origin', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type,x-sv-admin', 'access-control-max-age': '600' } : { 'vary': 'Origin' };
}
function newCode() {
  const out = []; const buf = new Uint8Array(32); crypto.getRandomValues(buf);
  for (let i = 0; i < buf.length && out.length < 8; i++) { if (buf[i] < 248) out.push(ALPHABET[buf[i] % 31]); }   /* 248 = 31*8, so no modulo bias */
  while (out.length < 8) out.push(ALPHABET[Math.floor(Math.random() * 31)]);
  return 'SV-' + out.slice(0, 4).join('') + '-' + out.slice(4).join('');
}
function cleanCode(c) {
  const s = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^SV/, '');
  return s.length === 8 ? 'SV-' + s.slice(0, 4) + '-' + s.slice(4) : '';
}
async function sha(s) { const h = await crypto.subtle.digest('SHA-256', enc.encode(String(s))); return [].map.call(new Uint8Array(h), (b) => b.toString(16).padStart(2, '0')).join('').slice(0, 24); }
const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);
const emailOk = (e) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(e) && e.length <= 254;
const mask = (e) => { const p = String(e || '').split('@'); return p.length === 2 ? (p[0].slice(0, 1) + '***@' + p[1]) : ''; };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const adminOk = (request, env, url) => { const k = request.headers.get('x-sv-admin') || url.searchParams.get('k') || ''; return !!env.ADMIN_KEY && k.length > 0 && k === env.ADMIN_KEY; };
const holdHoursFor = (market) => HOLD_HOURS[String(market || '').toUpperCase()] || 48;
const statusUrl = (env, code) => (env.SITE_ORIGIN || 'https://spacevanta.com') + (env.STATUS_PATH || '/pages/mto-status') + '?code=' + encodeURIComponent(code);
 
async function ensureSchema(env) {
  if (schemaReady) return;
  const DB = env.DB;
  await DB.batch([
    DB.prepare(`CREATE TABLE IF NOT EXISTS mto_requests (code TEXT PRIMARY KEY, kind TEXT, handle TEXT, category TEXT, qty INTEGER, text TEXT, ref_url TEXT, email TEXT, market TEXT, status TEXT, hold_hours INTEGER, currency TEXT, reason TEXT, pay_url TEXT, carrier TEXT, tracking_no TEXT, tracking_url TEXT, list_sent_at TEXT, hold_until TEXT, archived_at TEXT, reminder_sent INTEGER DEFAULT 0, note TEXT, idem TEXT, ip_hash TEXT, created_at TEXT, updated_at TEXT)`),
    DB.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS mto_idem ON mto_requests(idem)`),
    DB.prepare(`CREATE TABLE IF NOT EXISTS mto_items (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT, title TEXT, price_minor INTEGER, qty INTEGER, url TEXT, image TEXT, accepted INTEGER DEFAULT 0, alt INTEGER DEFAULT 0)`),
    DB.prepare(`CREATE INDEX IF NOT EXISTS mto_items_code ON mto_items(code)`),
    DB.prepare(`CREATE TABLE IF NOT EXISTS mto_events (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT, at TEXT, status TEXT, public_note TEXT, internal TEXT)`),
    DB.prepare(`CREATE INDEX IF NOT EXISTS mto_events_code ON mto_events(code)`),
    DB.prepare(`CREATE TABLE IF NOT EXISTS mto_rate (k TEXT PRIMARY KEY, n INTEGER, t INTEGER)`)
  ]);
  await DB.prepare('CREATE TABLE IF NOT EXISTS mto_hooks (id TEXT PRIMARY KEY, topic TEXT, at TEXT, result TEXT)').run();
  for (const col of ['draft_id TEXT', 'draft_error TEXT', 'draft_tries INTEGER DEFAULT 0', 'order_id TEXT', 'order_name TEXT', 'more_count INTEGER DEFAULT 0', 'ship_options TEXT', 'ship_choice TEXT', 'hp_ids TEXT']) { try { await DB.prepare('ALTER TABLE mto_requests ADD COLUMN ' + col).run(); } catch (e) { /* already there */ } }
  for (const col of ['funcs TEXT', 'materials TEXT', 'weight_g INTEGER']) { try { await DB.prepare('ALTER TABLE mto_items ADD COLUMN ' + col).run(); } catch (e) { /* already there */ } }
  schemaReady = true;
}
/* fixed-window counter in D1: allowed(k, max, windowSeconds) */
async function hit(env, k, max, win) {
  const t = Math.floor(Date.now() / 1000), bucket = Math.floor(t / win), key = k + ':' + bucket;
  await env.DB.prepare('INSERT INTO mto_rate (k,n,t) VALUES (?,1,?) ON CONFLICT(k) DO UPDATE SET n = n + 1').bind(key, t).run();
  const r = await env.DB.prepare('SELECT n FROM mto_rate WHERE k=?').bind(key).first();
  if (Math.random() < 0.02) await env.DB.prepare('DELETE FROM mto_rate WHERE t < ?').bind(t - 86400).run();
  return !r || r.n <= max;
}
async function ipHash(request) { return sha((request.headers.get('CF-Connecting-IP') || 'x') + '|sv-mto'); }
async function addEvent(env, code, status, publicNote, internal) {
  await env.DB.prepare('INSERT INTO mto_events (code,at,status,public_note,internal) VALUES (?,?,?,?,?)').bind(code, now(), status, publicNote || '', internal || '').run();
}
async function setStatus(env, code, status, publicNote, internal, extra) {
  const sets = ['status=?', 'updated_at=?'], vals = [status, now()];
  Object.keys(extra || {}).forEach((k) => { sets.push(k + '=?'); vals.push(extra[k]); });
  vals.push(code);
  await env.DB.prepare('UPDATE mto_requests SET ' + sets.join(',') + ' WHERE code=?').bind(...vals).run();
  await addEvent(env, code, status, publicNote, internal);
}
 
/* ---------- email (Postmark; no token = skip, the request is still saved) ---------- */
async function sendMail(env, msg) {
  if (!env.POSTMARK_TOKEN) return false;
  try {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 5000);
    const r = await fetch('https://api.postmarkapp.com/email', {
      method: 'POST', signal: ctl.signal,
      headers: { 'content-type': 'application/json', accept: 'application/json', 'X-Postmark-Server-Token': env.POSTMARK_TOKEN },
      body: JSON.stringify({ From: msg.from || env.MAIL_FROM || 'Space Vanta Made to Order <made_to_order@spacevanta.com>', To: msg.to, Cc: msg.cc || undefined, Bcc: msg.bcc || undefined, ReplyTo: msg.replyTo || env.MAIL_REPLY_TO || 'customer_service_center@spacevanta.com', Subject: msg.subject, TextBody: msg.text, HtmlBody: msg.html, MessageStream: 'outbound', TrackLinks: 'None', TrackOpens: false })
    });
    clearTimeout(tm); return r.ok;
  } catch (e) { return false; }
}
function wrapHtml(title, bodyHtml, env, code) {
  return '<div style="font-family:Inter,Arial,sans-serif;color:#252321;max-width:560px;margin:0 auto;padding:24px"><div style="font-weight:700;letter-spacing:.24em;font-size:14px">SPACE VANTA</div><div style="height:2px;background:#1D6BFF;margin:12px 0 20px"></div><h1 style="font-size:22px;margin:0 0 12px">' + esc(title) + '</h1>' + bodyHtml +
    (code ? '<p style="margin:22px 0 0"><a href="' + esc(statusUrl(env, code)) + '" style="display:inline-block;background:#1F55D6;color:#fff;padding:12px 20px;text-decoration:none;font-weight:600">View your request</a></p><p style="font-size:13px;color:#5F574D">Your request code: <b>' + esc(code) + '</b>. Keep it: it opens this request on our site.</p>' : '') +
    '<p style="font-size:12px;color:#5F574D;margin-top:24px">Questions? Just reply to this email. We handle your details as described in our <a href="https://spacevanta.com/pages/privacy-policy">privacy policy</a>.</p></div>';
}
async function mailCustomer(env, row, subject, intro, extraHtml, from) {
  const html = wrapHtml(subject, '<p style="font-size:15px;line-height:1.6">' + esc(intro) + '</p>' + (extraHtml || ''), env, row.code);
  const text = subject + '\n\n' + intro + '\n\nView your request: ' + statusUrl(env, row.code) + '\nYour request code: ' + row.code + '\n\nQuestions? Just reply to this email.';
  return sendMail(env, { to: row.email, bcc: env.MAIL_NOTIFY_CC || 'huzetao@spacevanta.com', subject, text, html, from });
}
async function mailOwner(env, row, subject, line) {
  const to = env.MAIL_NOTIFY_TO || 'customer_service_center@spacevanta.com';
  const body = '<p style="font-size:14px;line-height:1.6">' + esc(line) + '</p><p style="font-size:14px;line-height:1.6"><b>' + esc(row.code) + '</b> · ' + esc(row.kind) + ' · ' + esc(row.market) + ' · ' + esc(row.email) + '</p><p style="font-size:14px;white-space:pre-wrap">' + esc(row.text) + '</p>' + (row.ref_url ? '<p><a href="' + esc(row.ref_url) + '">' + esc(row.ref_url) + '</a></p>' : '') + '<p style="margin-top:18px"><a href="' + esc((env.ADMIN_BASE || 'https://space-vanta-mto-status.huzetao.workers.dev') + '/admin/ui?code=' + encodeURIComponent(row.code)) + '" style="display:inline-block;background:#252321;color:#fff;padding:12px 20px;text-decoration:none;font-weight:600">Send the list (admin)</a></p><p style="font-size:12px;color:#5F574D">Replying to this email writes to the customer directly, but it is not recorded on the status page. Use the button to send an official list.</p>';
  return sendMail(env, { to, replyTo: row.email, cc: env.MAIL_NOTIFY_CC || 'huzetao@spacevanta.com', subject, text: line + '\n' + row.code + ' · ' + row.kind + ' · ' + row.market + ' · ' + row.email + '\n\n' + row.text + (row.ref_url ? '\n' + row.ref_url : ''), html: wrapHtml(subject, body, env, null) });
}
 
 
/* ---------- Shopline draft order (automatic payment link) ----------
   Needs secrets: SHOPLINE_ACCESS_TOKEN. Optional vars: SHOPLINE_HANDLE (default space-206e), SHOPLINE_API_VERSION (default v20260901),
   DRAFT_PAY_CHANNEL_ID, DRAFT_EXTRA_JSON (merged into the draft_order body), DRAFT_MARKET ("1" = send market_region_country_code = the request's market), DRAFT_AUTO ("1" = every list creates a draft).
   Scopes: write_draft_orders (have), read_customers + write_customers (needed: a draft order must belong to a customer id). */
const shoplineBase = (env) => 'https://' + (env.SHOPLINE_HANDLE || 'space-206e') + '.myshopline.com/admin/openapi/' + (env.SHOPLINE_API_VERSION || 'v20260901');
async function shoplineCall(env, method, path, body) {
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(shoplineBase(env) + path, { method, signal: ctl.signal, headers: { 'content-type': 'application/json; charset=utf-8', accept: 'application/json', Authorization: 'Bearer ' + env.SHOPLINE_ACCESS_TOKEN }, body: body ? JSON.stringify(body) : undefined });
    const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { j = { raw: t.slice(0, 400) }; }
    return { ok: r.ok, status: r.status, json: j };
  } catch (e) { return { ok: false, status: 0, json: { error: String(e && e.message || e) } }; } finally { clearTimeout(tm); }
}
async function shoplineCustomerId(env, email) {
  const s = await shoplineCall(env, 'GET', '/customers/v2/search.json?fields=id,email&query_param=' + encodeURIComponent(email.slice(0, 50)));
  const hit = s.ok && s.json && Array.isArray(s.json.customers) ? s.json.customers.filter((c) => String(c.email || '').toLowerCase() === email.toLowerCase())[0] : null;
  if (hit) return { id: String(hit.id) };
  const c = await shoplineCall(env, 'POST', '/customers.json', { customer: { email } });
  if (c.ok && c.json && c.json.customer && c.json.customer.id) return { id: String(c.json.customer.id) };
  return { error: 'customer', detail: c.json, status: c.status };
}
const dec = (minor) => (Math.max(0, parseInt(minor, 10) || 0) / 100).toFixed(2);
async function createDraft(env, row, items, b) {
  if (!env.SHOPLINE_ACCESS_TOKEN) return { ok: false, error: 'no_token' };
  const cust = await shoplineCustomerId(env, row.email);
  if (cust.error) return { ok: false, error: cust.error, detail: cust.detail, status: cust.status };
  const base = items.filter((i) => !i.alt).map((i) => ({ product_source: 'customize', title: String(i.title).slice(0, 200), price: dec(i.price_minor), quantity: Math.max(1, i.qty || 1), requires_shipping: true }));
  /* verified from the SHOPLINE error text (v20260901): shipping_lines is ONE object (not an array) with shipping_type; tags is an ARRAY; every line item must carry product_id and variant_id.
     Custom items have no catalog ids, so we try empty ids first, then "0". If both are refused, set DRAFT_LINE_IDS_JSON={"product_id":"..","variant_id":".."} to a hidden placeholder product. */
  const ship = b && b.shipping ? { shipping_type: 'custom', title: str(b.shipping.title, 80) || 'Shipping', price: dec(b.shipping.price_minor) } : null;
  let idTries = [{ product_id: '', variant_id: '' }, { product_id: '0', variant_id: '0' }];
  try { if (env.DRAFT_LINE_IDS_JSON) idTries = [JSON.parse(env.DRAFT_LINE_IDS_JSON)]; } catch (e) { /* ignore */ }
  let last = null;
  for (const ids of idTries) {
    const draft = Object.assign({
      line_items: base.map((l) => Object.assign({}, l, { product_id: String(ids.product_id), variant_id: String(ids.variant_id) })), customer: { id: cust.id, email: row.email }, note: ('Made to Order ' + row.code).slice(0, 1024), tags: ['MTO', row.code],
      stock_reserved: false, calc_sku_stock_mode: 'not_limit', language_info: { customer_language: 'en', merchant_language: 'en' }
    }, ship ? { shipping_lines: ship } : {}, env.DRAFT_PAY_CHANNEL_ID ? { payment_terms: { pay_channel_id: String(env.DRAFT_PAY_CHANNEL_ID), pay_status: 'unpaid' } } : {});
    if (env.DRAFT_MARKET === '1') { const mk = String(row.market || '').toUpperCase().replace(/^UK$/, 'GB'); if (/^[A-Z]{2}$/.test(mk)) draft.market_region_country_code = mk; }   /* try to put the draft into the customer's market (currency + countries) */
    try { Object.assign(draft, JSON.parse(env.DRAFT_EXTRA_JSON || '{}')); } catch (e) { /* ignore bad extra */ }
    const r = await shoplineCall(env, 'POST', '/orders/draft_orders.json', { draft_order: draft });
    const d = r.json && r.json.draft_order;
    if (r.ok && d && d.invoice_url && /^https:\/\//i.test(d.invoice_url)) {
      /* the draft must hold OUR prices. With a real product id Shopline may price the line from the catalog instead (seen: list US$2.00, checkout $1.00).
         Best effort on the fields Shopline returns; skipped when none is present. DRAFT_AMOUNT_CHECK=0 switches it off. */
      if (env.DRAFT_AMOUNT_CHECK !== '0') {
        const wantSub = base.reduce((a, l) => a + Math.round(parseFloat(l.price) * 100) * l.quantity, 0), lines = Array.isArray(d.line_items) ? d.line_items : [];
        let gotSub = null; const sp = parseFloat(d.subtotal_price != null ? d.subtotal_price : d.total_line_items_price);
        if (isFinite(sp)) gotSub = Math.round(sp * 100);
        else if (lines.length && lines.every((li) => isFinite(parseFloat(li.price)))) gotSub = lines.reduce((a, li) => a + Math.round(parseFloat(li.price) * 100) * (parseInt(li.quantity, 10) || 1), 0);
        if (gotSub !== null && wantSub > 0 && Math.abs(gotSub - wantSub) > 1 && Math.abs(gotSub - wantSub * 100) > 100) return { ok: false, error: 'amount_mismatch', detail: 'The list adds up to ' + (wantSub / 100).toFixed(2) + ' but Shopline priced the draft items at ' + (gotSub / 100).toFixed(2) + ' (a real product id in DRAFT_LINE_IDS_JSON can make Shopline use the catalog price). Draft ' + (d.id || '') + ' was NOT shown to the customer; delete it in Shopline.' };
      }
      /* never let a customer pay in a currency other than the one the list shows (Shopline decides the draft currency from the market) */
      const want = String((b && b.currency) || row.currency || '').toUpperCase(), got = String(d.presentment_currency_code || d.currency || '').toUpperCase();
      if (want && got && want !== got) return { ok: false, error: 'currency_mismatch', detail: 'The list is in ' + want + ' but Shopline made the draft in ' + got + '. Send the list in ' + got + ', or set DRAFT_EXTRA_JSON to a market that uses ' + want + '. Draft ' + (d.id || '') + ' was NOT shown to the customer; delete it in Shopline.' };
      return { ok: true, id: String(d.id || ''), invoice_url: d.invoice_url, currency: got };
    }
    last = { ok: false, error: 'draft', status: r.status, detail: r.json, ids_tried: JSON.stringify(ids) };
    if (!(r.status === 400 || r.status === 422) || !/product_id|variant_id|product|variant/i.test(JSON.stringify(r.json))) break;   /* only keep trying when the complaint is about the ids */
  }
  return last;
}
 
/* ---------- CHECKOUT_MODE=product: a hidden real Shopline product per list item, then the NORMAL cart checkout ----------
   Why: a draft-order checkout only offers Hong Kong / China and re-prices market drafts. The normal cart checkout has every market, currency and the Shipping worker.
   Per list item: POST /products/products.json (active, weight, our price in the store base currency, no stock tracking), mark it "mto" in the Shipping worker's D1 (table ship_classes),
   and build a cart link  https://SITE/cart/VARIANT:QTY,...  The products are deleted after payment / archive / cancel (KEEP_PRODUCTS=1 keeps them for inspection). */
const productMode = (env) => env.CHECKOUT_MODE === 'product';
function hpList(row) { try { const a = JSON.parse(row.hp_ids || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
async function shipClassMark(env, pids, on) {
  const db = env.BUNDLE_DB; if (!db) return false;
  try {
    for (const p of pids) {
      if (on) await db.prepare("INSERT INTO ship_classes(klass, product_id, synced_at) VALUES('mto', ?, 'mto-hold') ON CONFLICT(klass, product_id) DO UPDATE SET synced_at = excluded.synced_at").bind(String(p)).run();
      else await db.prepare("DELETE FROM ship_classes WHERE klass='mto' AND product_id=? AND synced_at='mto-hold'").bind(String(p)).run();
    }
    return true;
  } catch (e) { return false; }
}
async function cleanupProducts(env, row) {
  const list = hpList(row); if (!list.length) return 0;
  let gone = 0;
  if (env.KEEP_PRODUCTS === '1') { await addEvent(env, row.code, row.status, '', 'hidden products kept (KEEP_PRODUCTS=1): ' + list.map((x) => x.p).join(',')); return 0; }
  for (const x of list) {
    const r = await shoplineCall(env, 'DELETE', x.host ? '/products/' + encodeURIComponent(x.p) + '/variants/' + encodeURIComponent(x.v) + '.json' : '/products/' + encodeURIComponent(x.p) + '.json');
    if (r.ok || r.status === 404) gone++; else await addEvent(env, row.code, row.status, '', 'could not delete hidden ' + (x.host ? 'variant ' + x.v + ' of product ' : 'product ') + x.p + ' (' + r.status + '): delete it in Shopline');
  }
  await shipClassMark(env, list.filter((x) => !x.host).map((x) => x.p), false);
  await env.DB.prepare("UPDATE mto_requests SET hp_ids=NULL WHERE code=?").bind(row.code).run();
  return gone;
}
async function refreshShipClasses(env) {
  if (!productMode(env) || !env.BUNDLE_DB) return;
  const rows = (await env.DB.prepare("SELECT hp_ids FROM mto_requests WHERE hp_ids IS NOT NULL AND hp_ids<>'' AND status IN ('list_sent','confirmed')").all()).results || [];
  for (const r of rows) await shipClassMark(env, hpList(r).filter((x) => !x.host).map((x) => x.p), true);   /* the Bundle worker's daily collection read removes rows it did not see; put ours back */
}
async function createHiddenProducts(env, row, b) {
  if (!env.SHOPLINE_ACCESS_TOKEN) return { ok: false, error: 'no_token' };
  if (!env.BUNDLE_DB && !env.MTO_HOST_PRODUCT_ID) return { ok: false, error: 'no_bundle_db', detail: 'Bind the Bundle D1 as BUNDLE_DB: the Shipping worker reads the Made to Order class from it.' };
  const cur = String((b && b.currency) || row.currency || 'USD').toUpperCase(), baseCur = String(env.PRODUCT_BASE_CURRENCY || 'HKD').toUpperCase();
  const items = ((await env.DB.prepare('SELECT title,price_minor,qty,alt,weight_g FROM mto_items WHERE code=? ORDER BY id').bind(row.code).all()).results || []).filter((i) => !i.alt);
  if (!items.length) return { ok: false, error: 'no_items' };
  await cleanupProducts(env, row);
  const made = [];
  for (let n = 0; n < items.length; n++) {
    const it = items[n], g = parseInt(it.weight_g, 10) || 0;
    if (g <= 0) { await rollbackProducts(env, row, made); return { ok: false, error: 'weight_required', detail: 'Item "' + it.title + '" has no weight; enter kg per piece in the admin list.' }; }
    const baseMinor = convMinor(env, it.price_minor, cur, baseCur);
    if (baseMinor === null) { await rollbackProducts(env, row, made); return { ok: false, error: 'fx_missing', detail: 'No rate for ' + cur + ' -> ' + baseCur + ' (set FX_JSON).' }; }
    const sku = row.code + '-' + (n + 1);
    if (env.MTO_HOST_PRODUCT_ID) {   /* one permanent hidden product (already in the Made to Order collection + delivery zones): each list item is a variant of it */
      const hp = String(env.MTO_HOST_PRODUCT_ID), vr = { option1: (String(it.title).slice(0, 120) + ' · ' + sku), price: dec(baseMinor), sku, weight: String(g), weight_unit: 'g', required_shipping: true, taxable: false, inventory_tracker: false, inventory_policy: 'continue' };
      const rv = await shoplineCall(env, 'POST', '/products/' + encodeURIComponent(hp) + '/variants.json', { variant: vr });
      const v = rv.json && (rv.json.variant || null);
      if (!rv.ok || !v || !v.id) { await rollbackProducts(env, row, made); return { ok: false, error: 'variant', status: rv.status, detail: rv.json }; }
      made.push({ p: hp, v: String(v.id), q: Math.max(1, parseInt(it.qty, 10) || 1), host: true });
      const bk = parseFloat(v.price);
      if (isFinite(bk) && Math.abs(Math.round(bk * 100) - baseMinor) > 1) { await rollbackProducts(env, row, made); return { ok: false, error: 'amount_mismatch', detail: 'Shopline stored price ' + bk + ' but we sent ' + dec(baseMinor) + ' ' + baseCur + '. Variants were removed.' }; }
      continue;
    }
    const product = { title: String(it.title).slice(0, 200), body_html: '<p>Made to Order · ' + row.code + '</p>', vendor: 'Space Vanta', status: 'active', published_scope: 'web', tags: ['MTO', 'MTO-HIDDEN', row.code],
      variants: [{ price: dec(baseMinor), sku, weight: g, weight_unit: 'g', required_shipping: true, taxable: false, inventory_tracker: false, inventory_policy: 'continue' }] };
    const r = await shoplineCall(env, 'POST', '/products/products.json', { product });
    const p = r.json && r.json.product, v = p && Array.isArray(p.variants) && p.variants[0];
    if (!r.ok || !p || !p.id || !v || !v.id) { await rollbackProducts(env, row, made); return { ok: false, error: 'product', status: r.status, detail: r.json }; }
    made.push({ p: String(p.id), v: String(v.id), q: Math.max(1, parseInt(it.qty, 10) || 1) });
    const back = parseFloat(v.price);
    if (isFinite(back) && Math.abs(Math.round(back * 100) - baseMinor) > 1 && Math.abs(Math.round(back * 100) - baseMinor * 100) > 100) { await rollbackProducts(env, row, made); return { ok: false, error: 'amount_mismatch', detail: 'Shopline stored price ' + back + ' for "' + it.title + '" but we sent ' + dec(baseMinor) + ' ' + baseCur + '. Hidden products were removed.' }; }
  }
  await env.DB.prepare('UPDATE mto_requests SET hp_ids=? WHERE code=?').bind(JSON.stringify(made), row.code).run();
  if (!env.MTO_HOST_PRODUCT_ID && !(await shipClassMark(env, made.map((x) => x.p), true))) { await rollbackProducts(env, row, made); return { ok: false, error: 'ship_class', detail: 'Could not write ship_classes in BUNDLE_DB (check the binding and that the table exists: open any Bundle /admin route once).' }; }
  const q = '?checkout[email]=' + encodeURIComponent(row.email) + (env.CART_PREFILL_COUNTRY === '1' && /^[A-Za-z]{2}$/.test(String(row.market || '')) ? '&checkout[shipping_address][country]=' + String(row.market).toUpperCase().replace(/^UK$/, 'GB') : '');
  return { ok: true, id: made.map((x) => x.p).join(','), invoice_url: (env.SITE_ORIGIN || 'https://spacevanta.com') + '/cart/' + made.map((x) => x.v + ':' + x.q).join(',') + q, currency: cur, hp: made };
}
async function rollbackProducts(env, row, made) {
  if (env.KEEP_PRODUCTS === '1') return;
  for (const x of made) await shoplineCall(env, 'DELETE', x.host ? '/products/' + encodeURIComponent(x.p) + '/variants/' + encodeURIComponent(x.v) + '.json' : '/products/' + encodeURIComponent(x.p) + '.json');
  await shipClassMark(env, made.filter((x) => !x.host).map((x) => x.p), false);
  await env.DB.prepare('UPDATE mto_requests SET hp_ids=NULL WHERE code=?').bind(row.code).run();
}
/* one entry point: product mode (hidden products + cart link) or the draft order */
function makePayLink(env, row, items, b) { return productMode(env) ? createHiddenProducts(env, row, b) : createDraft(env, row, items, b); }
const money = (minor, cur) => { try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: cur || 'USD' }).format((minor || 0) / 100); } catch (e) { return ((minor || 0) / 100).toFixed(2) + ' ' + (cur || ''); } };
function btn(href, label, primary) {
  return '<a href="' + esc(href) + '" style="display:inline-block;margin:6px 8px 6px 0;padding:13px 22px;font:600 14px Inter,Arial,sans-serif;text-decoration:none;' + (primary ? 'background:#252321;color:#fff;' : 'background:#fff;color:#252321;border:1px solid #DDD6C9;') + '">' + esc(label) + '</a>';
}
/* item details the customer sees: up to 3 https images, key facts / functions (one per line, "Label: value" for data), materials or ingredients */
function parseArr(v) { try { const a = JSON.parse(v || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function imgList(v) { const a = Array.isArray(v) ? v : String(v || '').split(/[\s,]+/); return a.map((x) => String(x).trim()).filter((x) => /^https:\/\/[^\s"'<>]{4,480}$/i.test(x)).slice(0, 3); }
function factLines(v) { const a = Array.isArray(v) ? v : String(v || '').split(/\r?\n/); return a.map((x) => String(x).trim().slice(0, 140)).filter(Boolean).slice(0, 10); }
function factHtml(l) { const m = l.match(/^([^:]{1,40}):\s*(.+)$/); return m ? '<span style="color:#5F574D">' + esc(m[1]) + '</span> <b>' + esc(m[2]) + '</b>' : '&bull; ' + esc(l); }
function itemDetailHtml(i) {
  const f = factLines(i.funcs), mat = String(i.materials || '').trim().slice(0, 400);
  return (f.length ? '<div style="font-size:13px;line-height:1.6;margin-top:6px">' + f.map((l) => '<div>' + factHtml(l) + '</div>').join('') + '</div>' : '') + (mat ? '<div style="font-size:13px;line-height:1.6;margin-top:6px"><span style="color:#5F574D">Materials / ingredients</span><br>' + esc(mat) + '</div>' : '');
}
function listEmailHtml(env, row, items, cur, hours, payUrl, opts) {
  opts = opts || {};
  const main = items.filter((i) => !i.alt), total = main.reduce((n, i) => n + (i.price_minor || 0) * (i.qty || 1), 0);
  const rows = main.map((i) => { const im = imgList(i.images)[0]; return '<tr>' + (im ? '<td width="96" valign="top" style="padding:12px 12px 12px 0;border-bottom:1px solid #DDD6C9"><img src="' + esc(im) + '" width="84" height="84" alt="" style="display:block;width:84px;height:84px;object-fit:cover;border:1px solid #DDD6C9"></td>' : '') + '<td valign="top" style="padding:12px 0;border-bottom:1px solid #DDD6C9;font-size:14px"><b>' + esc(i.title) + '</b>' + (i.qty > 1 ? ' × ' + i.qty : '') + itemDetailHtml(i) + '</td><td valign="top" style="padding:12px 0 12px 8px;border-bottom:1px solid #DDD6C9;font-size:14px;text-align:right;white-space:nowrap"><b>' + money((i.price_minor || 0) * (i.qty || 1), cur) + '</b></td></tr>'; }).join('');
  const s = statusUrl(env, row.code) + (statusUrl(env, row.code).indexOf('?') < 0 ? '?' : '&');
  const choose = opts.shipCount > 1;
  const confirm = (payUrl && !choose) ? btn(payUrl, 'Confirm & pay securely', true) : btn(s + 'do=ship', choose ? 'Choose shipping & pay' : 'Review & confirm', true);
  const more = (row.more_count || 0) < 1 ? btn(s + 'do=more', 'Re-customize with details', false) : '';
  return '<table role="presentation" width="100%" style="border-collapse:collapse;margin:14px 0">' + rows + '<tr><td' + (main.some((i) => imgList(i.images).length) ? ' colspan="2"' : '') + ' style="padding:12px 0;font-size:14px;color:#5F574D">Total' + (choose ? ' (before shipping)' : '') + '</td><td style="padding:12px 0;text-align:right;font-size:16px"><b>' + money(total, cur) + '</b></td></tr></table>' +
    '<p style="font-size:13px;color:#5F574D;margin:0 0 10px">Duties and taxes are included where shown at checkout. ' + (choose ? 'You choose the shipping method before paying. ' : '') + 'Held for you for ' + hours + ' hours. Paying confirms the whole list.</p>' +
    '<div style="margin:14px 0">' + confirm + more + btn(s + 'do=cancel', 'Cancel request', false) + '</div>' +
    ((row.more_count || 0) < 1 ? '<p style="font-size:12px;color:#5F574D">Re-customize can be used once. We keep your original reply time.</p>' : '');
}
 
/* ---------- public ---------- */
async function publicView(env, row) {
  const items = (await env.DB.prepare('SELECT id,title,price_minor,qty,url,image,accepted,alt,funcs,materials FROM mto_items WHERE code=? ORDER BY id').bind(row.code).all()).results || [];
  const events = (await env.DB.prepare("SELECT at,status,public_note FROM mto_events WHERE code=? AND public_note<>'' ORDER BY id").bind(row.code).all()).results || [];
  let shipOpts = []; try { shipOpts = JSON.parse(row.ship_options || '[]'); } catch (e) { shipOpts = []; }
  const needShip = shipOpts.length > 1 && !row.ship_choice;
  const showPay = (row.status === 'list_sent' || row.status === 'confirmed' || row.status === 'paid') && !needShip ? row.pay_url || '' : '';
  return {
    ok: true, code: row.code, kind: row.kind, status: row.status, market: row.market, currency: row.currency || 'USD', email: mask(row.email),
    summary: String(row.text || '').slice(0, 160), created_at: row.created_at, updated_at: row.updated_at,
    hold_hours: row.hold_hours, hold_until: row.status === 'list_sent' ? row.hold_until : null, archived_at: row.archived_at || null, reopen_until: row.status === 'archived' && row.archived_at ? new Date(Date.parse(row.archived_at) + ARCHIVE_DAYS * 86400000).toISOString() : null,
    reason: row.status === 'declined' ? row.reason || '' : '',
    items: (row.status === 'list_sent' || row.status === 'confirmed' || row.status === 'paid' || row.status === 'processing' || row.status === 'dispatched' || row.status === 'declined' || row.status === 'archived') ? items.map((i) => ({ id: i.id, title: i.title, price_minor: i.price_minor, qty: i.qty, url: i.url, images: parseArr(i.image), image: parseArr(i.image)[0] || '', funcs: parseArr(i.funcs), materials: i.materials || '', accepted: !!i.accepted, alt: !!i.alt })) : [],
    pay_url: showPay, ship_options: shipOpts.length > 1 ? shipOpts.map((o) => ({ id: o.id, label: o.label, price_minor: o.price_minor, eta: o.eta || '' })) : [], ship_choice: row.ship_choice || '', more_left: (row.more_count || 0) < 1, reply_by: new Date(Date.parse(row.created_at) + 3 * 86400000).toISOString(), order_name: row.order_name || '', tracking: row.status === 'dispatched' || row.status === 'closed' ? { carrier: row.carrier || '', number: row.tracking_no || '', url: row.tracking_url || '' } : null,
    events
  };
}
async function getRowByCode(env, code) { return code ? env.DB.prepare('SELECT * FROM mto_requests WHERE code=?').bind(code).first() : null; }
 
async function handleRequest(request, env, ctx) {
  let b; try { b = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json' }, 400); }
  if (str(b.hp, 50)) return json({ ok: true, code: 'SV-XXXX-XXXX', fake: true }, 201);              /* honeypot: pretend, save nothing */
  const ih = await ipHash(request);
  if (!(await hit(env, 'req:' + ih, 6, 600))) return json({ ok: false, error: 'rate_limited' }, 429);
  const kind = KINDS.indexOf(b.kind) >= 0 ? b.kind : 'new', text = str(b.text, 3000), email = str(b.email, 254).toLowerCase();
  if (text.length < 4) return json({ ok: false, error: 'text_required' }, 400);
  if (!emailOk(email)) return json({ ok: false, error: 'email_invalid' }, 400);
  const idem = str(b.idem, 64) || null;
  if (idem) { const ex = await env.DB.prepare('SELECT * FROM mto_requests WHERE idem=?').bind(idem).first(); if (ex) return json({ ok: true, code: ex.code, duplicate: true, emailed: false }, 200); }
  const market = str(b.market, 2).toUpperCase() || 'US', qty = Math.max(1, Math.min(999, parseInt(b.qty, 10) || 1));
  const refUrl = /^https?:\/\//i.test(str(b.ref_url, 500)) ? str(b.ref_url, 500) : '';
  let code = newCode();
  for (let i = 0; i < 4; i++) { const ex = await getRowByCode(env, code); if (!ex) break; code = newCode(); }
  const t = now();
  try {
    await env.DB.prepare('INSERT INTO mto_requests (code,kind,handle,category,qty,text,ref_url,email,market,status,hold_hours,currency,idem,ip_hash,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(code, kind, str(b.handle, 120), str(b.category, 80), qty, text, refUrl, email, market, 'new', holdHoursFor(market), str(b.currency, 3).toUpperCase() || 'USD', idem, ih, t, t).run();
    await addEvent(env, code, 'new', 'Request received', '');
  } catch (e) { return json({ ok: false, error: 'save_failed' }, 500); }                           /* never claim success if the save failed */
  const row = await getRowByCode(env, code);
  ctx.waitUntil(mailOwner(env, row, 'New ' + (kind === 'customize' ? 'Customize' : 'Request') + ' · ' + code, 'A new made-to-order request is in.'));
  const emailed = await mailCustomer(env, row, 'We\'ve got your request', 'Your request is saved. We\'ll look into it and come back with products that fit you. You can follow it any time with the link below.');
  return json({ ok: true, code, emailed, hold_hours: row.hold_hours }, 201);
}
 
async function handleStatus(request, env, url) {
  const ih = await ipHash(request);
  if (!(await hit(env, 'st:' + ih, 40, 600))) return json({ ok: false, error: 'rate_limited' }, 429);
  const code = cleanCode(url.searchParams.get('code'));
  const row = code ? await getRowByCode(env, code) : null;
  if (!row) { await hit(env, 'miss:' + ih, 100, 900); const lock = !(await hit(env, 'missw:' + ih, 8, 900)); return json({ ok: false, error: lock ? 'rate_limited' : 'not_found' }, lock ? 429 : 404); }
  return json(await publicView(env, row));
}
async function handleMine(request, env, url) {
  const ih = await ipHash(request);
  if (!(await hit(env, 'mine:' + ih, 30, 600))) return json({ ok: false, error: 'rate_limited' }, 429);
  const codes = String(url.searchParams.get('codes') || '').split(',').map(cleanCode).filter(Boolean).slice(0, 12);
  const out = [];
  for (const c of codes) { const r = await getRowByCode(env, c); if (r) out.push({ code: r.code, kind: r.kind, status: r.status, label: String(r.text || '').slice(0, 40), created_at: r.created_at }); }
  return json({ ok: true, requests: out });
}
async function actOnRequest(request, env, ctx, action) {
  let b; try { b = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json' }, 400); }
  const ih = await ipHash(request);
  if (!(await hit(env, 'act:' + ih, 20, 600))) return json({ ok: false, error: 'rate_limited' }, 429);
  const row = await getRowByCode(env, cleanCode(b.code));
  if (!row) return json({ ok: false, error: 'not_found' }, 404);
  const expired = row.status === 'list_sent' && row.hold_until && Date.parse(row.hold_until) < Date.now();
  if (action === 'confirm') {
    if (row.status !== 'list_sent' || expired) return json({ ok: false, error: expired ? 'expired' : 'not_open' }, 409);
    const ids = (Array.isArray(b.accepted) ? b.accepted : []).map((n) => parseInt(n, 10)).filter(Boolean);
    const items = (await env.DB.prepare('SELECT id FROM mto_items WHERE code=? AND alt=0').bind(row.code).all()).results || [];
    const valid = items.map((i) => i.id).filter((id) => ids.indexOf(id) >= 0);
    if (!valid.length) return json({ ok: false, error: 'nothing_selected' }, 400);
    await env.DB.prepare('UPDATE mto_items SET accepted=0 WHERE code=?').bind(row.code).run();
    for (const id of valid) await env.DB.prepare('UPDATE mto_items SET accepted=1 WHERE id=? AND code=?').bind(id, row.code).run();
    await setStatus(env, row.code, 'confirmed', 'You confirmed your list', 'accepted ' + valid.length);
    ctx.waitUntil(mailOwner(env, row, 'Confirmed · ' + row.code, 'The customer confirmed ' + valid.length + ' item(s). Add the payment link in the admin page.'));
    const fresh = await getRowByCode(env, row.code);
    return json({ ok: true, status: 'confirmed', pay_url: fresh.pay_url || '' });
  }
  if (action === 'decline') {
    if (['list_sent', 'archived', 'declined', 'researching', 'new'].indexOf(row.status) < 0) return json({ ok: false, error: 'not_open' }, 409);
    await setStatus(env, row.code, 'declined_by_user', 'You decided not to go ahead', '');
    await cleanupProducts(env, row);
    ctx.waitUntil(mailOwner(env, row, 'Declined by customer · ' + row.code, 'The customer chose not to go ahead.'));
    return json({ ok: true, status: 'declined_by_user' });
  }
  if (action === 'more') {
    if (['list_sent', 'archived', 'declined'].indexOf(row.status) < 0) return json({ ok: false, error: 'not_open' }, 409);
    if ((row.more_count || 0) >= 1) return json({ ok: false, error: 'already_used' }, 409);
    const note = str(b.note, 800);
    await cleanupProducts(env, row);
    await env.DB.prepare("UPDATE mto_requests SET pay_url='', draft_id=NULL, ship_choice=NULL, more_count=COALESCE(more_count,0)+1 WHERE code=?").bind(row.code).run();
    await setStatus(env, row.code, 'researching', 'You sent more details. We\'re looking again, on the same reply time as your first request.', 'recustomize' + (note ? ': ' + note : ''));
    ctx.waitUntil(mailOwner(env, row, 'Re-customize · ' + row.code, 'The customer sent more details (used once). Keep the ORIGINAL reply time: ' + new Date(Date.parse(row.created_at) + 3 * 86400000).toISOString().slice(0, 16) + 'Z.' + (note ? ' Details: ' + note : '')));
    return json({ ok: true, status: 'researching' });
  }
  if (action === 'ship') {
    if (row.status !== 'list_sent' || expired) return json({ ok: false, error: expired ? 'expired' : 'not_open' }, 409);
    let opts = []; try { opts = JSON.parse(row.ship_options || '[]'); } catch (e) { opts = []; }
    const pick = opts.find((o) => o.id === str(b.option, 20));
    if (!pick) return json({ ok: false, error: 'bad_option' }, 400);
    if (row.ship_choice === pick.id && row.pay_url) return json({ ok: true, pay_url: row.pay_url, same: true });
    const items = (await env.DB.prepare('SELECT title,price_minor,qty,alt FROM mto_items WHERE code=? ORDER BY id').bind(row.code).all()).results || [];
    const dr = await makePayLink(env, row, items, { shipping: { title: pick.label, price_minor: pick.price_minor }, currency: row.currency });
    if (!dr.ok) { await env.DB.prepare('UPDATE mto_requests SET draft_error=? WHERE code=?').bind(JSON.stringify(dr).slice(0, 900), row.code).run(); if (await hit(env, 'dfail:' + row.code, 1, 1800)) ctx.waitUntil(mailOwner(env, row, 'Draft order failed · ' + row.code, 'Customer chose shipping "' + pick.label + '" but the draft failed: ' + JSON.stringify(dr).slice(0, 500))); return json({ ok: false, error: 'draft_failed' }, 502); }
    await env.DB.prepare('UPDATE mto_requests SET pay_url=?, draft_id=?, ship_choice=?, draft_error=NULL WHERE code=?').bind(dr.invoice_url, dr.id, pick.id, row.code).run();
    await addEvent(env, row.code, 'list_sent', 'Shipping chosen: ' + pick.label + '. Your payment link is ready.', 'draft ' + dr.id + ' ship ' + pick.id);
    return json({ ok: true, pay_url: dr.invoice_url });
  }
  if (action === 'reopen') {
    if (row.status !== 'archived') return json({ ok: false, error: 'not_open' }, 409);
    if (row.archived_at && Date.parse(row.archived_at) + ARCHIVE_DAYS * 86400000 < Date.now()) return json({ ok: false, error: 'too_late' }, 409);
    await setStatus(env, row.code, 'researching', 'You asked us to reopen your list. We\'re re-checking price and stock.', 'reopen requested');
    ctx.waitUntil(mailOwner(env, row, 'Reopen requested · ' + row.code, 'The customer asked to reopen an archived list. Re-check price and stock, then send a fresh list.'));
    return json({ ok: true, status: 'researching' });
  }
  return json({ ok: false, error: 'unknown' }, 400);
}
 
/* ---------- Shopline webhooks (payment + shipping) ----------
   Verified from SHOPLINE docs: POST, JSON, headers X-Shopline-Topic / X-Shopline-Hmac-Sha256 / X-Shopline-Shop-Domain / X-Shopline-Webhook-Id (same id on retries),
   signature = HMAC-SHA256 of the RAW body keyed with the APP SECRET, must answer 200 within 5s, duplicates happen.
   Docs disagree on the signature encoding (guide says hex, the header example looks base64), so BOTH are accepted.
   Topics used: orders/updated (paid, cancelled), fulfillments/create (tracking). Others are acknowledged and ignored.
   A draft order's order does not carry the draft id, so the order is matched to a request by the request code (written into the draft note and tags),
   then by the buyer's email on an open list. */
const b64 = (buf) => { let s = ''; new Uint8Array(buf).forEach((c) => { s += String.fromCharCode(c); }); return btoa(s); };
const hex = (buf) => [].map.call(new Uint8Array(buf), (x) => x.toString(16).padStart(2, '0')).join('');
function safeEq(a, b) { a = String(a); b = String(b); if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
async function verifyHook(env, raw, sig) {
  if (!env.SHOPLINE_APP_SECRET || !sig) return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(env.SHOPLINE_APP_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode(raw));
  const s = String(sig).trim();
  return safeEq(hex(mac), s.toLowerCase()) || safeEq(b64(mac), s);
}
const CODE_RE = /SV-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}/;
async function findRowForOrder(env, o) {
  const lis = Array.isArray(o.line_items) ? o.line_items : [];
  const hay = [o.note, o.tags, JSON.stringify(o.note_attributes || ''), o.order_note, lis.map((li) => [li.sku, li.title, li.name].filter(Boolean).join(' ')).join(' ')].filter(Boolean).join(' ').toUpperCase();
  const m = hay.match(CODE_RE);
  if (m) { const r = await getRowByCode(env, m[0]); if (r) return r; }
  if (o.id) { const r = await env.DB.prepare('SELECT * FROM mto_requests WHERE order_id=?').bind(String(o.id)).first(); if (r) return r; }
  for (const li of lis) { if (!li.variant_id && !li.sku_id) continue; const r = await env.DB.prepare('SELECT * FROM mto_requests WHERE hp_ids LIKE ?').bind('%"v":"' + String(li.variant_id || li.sku_id) + '"%').first(); if (r) return r; }
  const email = String(o.email || (o.customer && o.customer.email) || '').toLowerCase();
  if (email) {
    const rs = (await env.DB.prepare("SELECT * FROM mto_requests WHERE email=? AND draft_id IS NOT NULL AND status IN ('list_sent','confirmed','archived') ORDER BY updated_at DESC").bind(email).all()).results || [];
    if (rs.length === 1) return rs[0];
  }
  return null;
}
async function onOrderUpdated(env, o) {
  const row = await findRowForOrder(env, o); if (!row) return 'no_match';
  const name = o.name ? '#' + String(o.name).replace(/^#/, '') : '';
  if (o.id && String(row.order_id || '') !== String(o.id)) await env.DB.prepare('UPDATE mto_requests SET order_id=?, order_name=? WHERE code=?').bind(String(o.id), name, row.code).run();
  if (o.status === 'cancelled' || o.cancelled_at) {
    if (['cancelled', 'closed', 'declined_by_user'].indexOf(row.status) < 0 && row.status !== 'dispatched') {
      await setStatus(env, row.code, 'cancelled', 'Your order was cancelled.', 'order cancelled in Shopline ' + name);
      await mailOwner(env, row, 'Order cancelled · ' + row.code, 'The Shopline order ' + name + ' was cancelled.');
      await cleanupProducts(env, row);
    }
    return 'cancelled';
  }
  if (o.financial_status === 'paid' && ['list_sent', 'confirmed', 'archived', 'researching'].indexOf(row.status) >= 0) {
    await env.DB.prepare('UPDATE mto_items SET accepted=1 WHERE code=? AND alt=0').bind(row.code).run();
    await setStatus(env, row.code, 'paid', 'Payment received. We\'re starting your order.', 'paid ' + name, { order_id: String(o.id || ''), order_name: name });
    const fresh = await getRowByCode(env, row.code);
    await mailCustomer(env, fresh, 'Payment received', 'Thank you. We have your payment' + (name ? ' (order ' + name + ')' : '') + ' and we\'re starting your Made to Order piece. We ship within 7 days of payment, and we\'ll email you the tracking as soon as it leaves us.');
    await mailOwner(env, fresh, 'Paid · ' + row.code, 'Payment received for ' + name + '. Start production / sourcing.');
    await cleanupProducts(env, fresh);
    return 'paid';
  }
  return 'ignored';
}
async function onFulfillment(env, f) {
  const row = f.order_id ? await env.DB.prepare('SELECT * FROM mto_requests WHERE order_id=?').bind(String(f.order_id)).first() : null;
  if (!row) return 'no_match';
  const t = (Array.isArray(f.tracking_info_list) && f.tracking_info_list[0]) || { tracking_number: f.tracking_number, tracking_company: f.tracking_company, tracking_url: f.tracking_url };
  const num = str(t.tracking_number, 80), car = str(t.tracking_company, 80), tu = str(t.tracking_url, 500);
  await env.DB.prepare('UPDATE mto_requests SET carrier=?, tracking_no=?, tracking_url=?, updated_at=? WHERE code=?').bind(car, num, /^https:\/\//i.test(tu) && tu.length > 12 && /\/.+/.test(tu.replace(/^https:\/\/[^/]+/, '')) ? tu : '', now(), row.code).run();
  if (['paid', 'processing', 'confirmed', 'list_sent'].indexOf(row.status) >= 0) {
    await setStatus(env, row.code, 'dispatched', 'Handed to the carrier. Tracking is on your request page.', 'fulfillment ' + (f.id || ''));
    await mailCustomer(env, row, 'Your order is on its way', 'Your order has been handed to the carrier' + (num ? ' (tracking ' + num + ')' : '') + '. Tracking is on your request page.');
  }
  return 'dispatched';
}
async function handleWebhook(request, env, ctx) {
  const raw = await request.text();
  if (!(await verifyHook(env, raw, request.headers.get('x-shopline-hmac-sha256')))) return json({ ok: false, error: 'bad_signature' }, 401);
  const topic = request.headers.get('x-shopline-topic') || '', hid = request.headers.get('x-shopline-webhook-id') || '';
  let body; try { body = JSON.parse(raw); } catch (e) { return json({ ok: true, ignored: 'bad_json' }); }
  if (hid) {
    const seen = await env.DB.prepare('SELECT id FROM mto_hooks WHERE id=?').bind(hid).first();
    if (seen) return json({ ok: true, duplicate: true });
    await env.DB.prepare('INSERT OR IGNORE INTO mto_hooks (id,topic,at,result) VALUES (?,?,?,?)').bind(hid, topic, now(), 'received').run();
  }
  const work = (async () => {
    let res = 'ignored';
    try {
      if (/^orders\/(updated|update|edited|create|paid)$/.test(topic)) res = await onOrderUpdated(env, body.order || body);
      else if (topic === 'fulfillments/create' || topic === 'fulfillments/update') res = await onFulfillment(env, body.fulfillment || body);
    } catch (e) { res = 'error:' + String(e && e.message || e).slice(0, 80); }
    if (hid) await env.DB.prepare('UPDATE mto_hooks SET result=? WHERE id=?').bind(res, hid).run();
    return res;
  })();
  /* answer inside 5s: do the work after replying (tests and Cloudflare both honour waitUntil) */
  ctx.waitUntil(work);
  return json({ ok: true });
}
async function subscribeHooks(env, request, topics) {
  const address = new URL(request.url).origin + '/shopline/webhook', out = [];
  for (const topic of topics) {
    const r = await shoplineCall(env, 'POST', '/webhooks.json', { webhook: { address, api_version: env.SHOPLINE_API_VERSION || 'v20260901', topic } });
    out.push({ topic, ok: r.ok, status: r.status, result: r.ok ? (r.json && r.json.webhook) : r.json });
  }
  return out;
}
 
/* ---------- 010: shipping quote (asks the Shipping worker) ---------- */
const DEFAULT_QUOTE_URL = 'https://space-vanta-shipping-intelligence.huzetao.workers.dev/quote';
const QUOTE_COUNTRIES = ['US', 'CA', 'GB', 'AU', 'SG', 'HK'];
const FX_USD = { USD: 1, HKD: 0.12821, GBP: 1.32383, CAD: 0.704801, AUD: 0.70171, SGD: 0.781956 };   /* the Shipping worker's preview table (2026-09-29); only used to show its answer in the list currency */
const CAP_LABEL = { sea: 'Sea freight', air: 'Air freight', pickup: 'Pickup point', door: 'Door to door' };
function fxTable(env) { let t = FX_USD; try { if (env.FX_JSON) t = Object.assign({}, FX_USD, JSON.parse(env.FX_JSON)); } catch (e) { /* keep default */ } return t; }
function convMinor(env, minor, from, to) { if (from === to) return minor; const t = fxTable(env); if (!t[from] || !t[to]) return null; return Math.round(minor * t[from] / t[to]); }
async function quoteShipping(env, b) {
  const country = str(b.country, 2).toUpperCase() === 'UK' ? 'GB' : str(b.country, 2).toUpperCase(), cur = str(b.currency, 3).toUpperCase();
  const amount = Math.max(0, parseInt(b.amount_minor, 10) || 0), grams = Math.max(0, Math.round(Number(b.grams) || 0)), count = Math.max(1, parseInt(b.count, 10) || 1);
  if (QUOTE_COUNTRIES.indexOf(country) < 0) return { ok: false, error: 'country_not_quoted' };
  if (!fxTable(env)[cur]) return { ok: false, error: 'currency_not_quoted' };
  if (!(grams > 0)) return { ok: false, error: 'weight_required' };
  const init = { method: 'POST', headers: { 'content-type': 'application/json', origin: env.SITE_ORIGIN || 'https://spacevanta.com' }, body: JSON.stringify({ country, currency: cur, groups: { onDemand: { amountMinor: amount, grams, count, airOnly: b.air_only === true } } }) };
  let res, q = null;
  try { res = (env.SHIP && typeof env.SHIP.fetch === 'function') ? await env.SHIP.fetch(new Request('https://shipping.internal/quote', init)) : await fetch(env.SHIP_QUOTE_URL || DEFAULT_QUOTE_URL, init); } catch (e) { return { ok: false, error: 'shipping_unreachable', detail: str(e && e.message, 120), via: (env.SHIP && typeof env.SHIP.fetch === 'function') ? 'service-binding' : 'url' }; }
  try { q = await res.json(); } catch (e) { q = null; }
  if (!res.ok || !q || q.ok === false) return { ok: false, error: 'shipping_error', status: res.status, detail: str(q && q.error, 80) };
  if (q.available === false) return { ok: false, error: 'not_available', reason: str(q.reason, 60) };
  const g = q.groups && q.groups.onDemand;
  if (!g || g.available === false) return { ok: false, error: 'not_available', reason: str(g && g.reason, 60) || 'no_group' };
  const mc = String(q.currency || cur).toUpperCase(), seen = {}, options = [], tracks = [];
  for (const s of g.services || []) {
    if (seen[s.capability]) continue; seen[s.capability] = 1;        /* one row per method (US sea also lists HD / Matson upgrades: those are the shopper's choice at the cart) */
    const p = convMinor(env, Number(s.finalRateMinor) || 0, mc, cur), n = convMinor(env, Number(s.normalRateMinor) || 0, mc, cur);
    if (p === null) return { ok: false, error: 'fx_missing' };
    options.push({ capability: s.capability, label: CAP_LABEL[s.capability] || str(s.serviceName, 40), price_minor: p, normal_minor: n, free: s.free === true || p === 0, billable_kg: s.billableWeightKg, eta: str(s.eta && s.eta.label, 80) });
  }
  for (const t of g.tracks || []) {
    const rem = t.remainingLocalMinor == null ? null : convMinor(env, Number(t.remainingLocalMinor) || 0, mc, cur);
    tracks.push({ capability: t.capability, unlocked: t.unlocked === true, remaining_minor: rem });
  }
  if (!options.length) return { ok: false, error: 'no_rates' };
  return { ok: true, country, list_currency: cur, market_currency: mc, converted: mc !== cur, approx: q.fxApproximate === true || mc !== cur, area: q.area && q.area.state || '', options, tracks, notice: str(q.notices && q.notices.rateChange, 120) };
}
 
/* ---------- 010: MTO catalog ---------- */
let catReady = false;
const catDB = (env) => env.BUNDLE_DB || env.DB;
async function ensureCatalog(env) {
  if (catReady) return;
  await catDB(env).prepare('CREATE TABLE IF NOT EXISTS mto_catalog (id TEXT PRIMARY KEY, product_id TEXT, title TEXT, weight_g INTEGER, images TEXT, funcs TEXT, materials TEXT, air_only INTEGER DEFAULT 0, active INTEGER DEFAULT 1, updated_at TEXT)').run();
  catReady = true;
}
async function catalogList(env) {
  await ensureCatalog(env);
  const rows = (await catDB(env).prepare('SELECT id, product_id, title, weight_g, images, funcs, materials, air_only FROM mto_catalog WHERE active = 1 ORDER BY title').all()).results || [];
  return { ok: true, store: env.BUNDLE_DB ? 'bundle' : 'own', items: rows };
}
async function catalogSave(env, b) {
  const title = str(b.title, 200); if (!title) return { ok: false, error: 'title_required' };
  await ensureCatalog(env);
  const id = str(b.id, 40) || ('c-' + (await sha('cat|' + title.toLowerCase())).slice(0, 10));
  const kg = Number(b.weight_kg), g = isFinite(kg) && kg > 0 ? Math.min(2000000, Math.round(kg * 1000)) : 0;
  await catDB(env).prepare('INSERT INTO mto_catalog (id, product_id, title, weight_g, images, funcs, materials, air_only, active, updated_at) VALUES (?,?,?,?,?,?,?,?,1,?) ON CONFLICT(id) DO UPDATE SET product_id=excluded.product_id, title=excluded.title, weight_g=excluded.weight_g, images=excluded.images, funcs=excluded.funcs, materials=excluded.materials, air_only=excluded.air_only, active=1, updated_at=excluded.updated_at')
    .bind(id, str(b.product_id, 40).replace(/[^0-9]/g, ''), title, g, imgList(b.images).join('\n'), factLines(b.funcs).join('\n'), str(b.materials, 400), b.air_only ? 1 : 0, now()).run();
  return { ok: true, id };
}
 
/* ---------- admin ---------- */
async function adminList(env, url) {
  const st = url.searchParams.get('status');
  const rows = (st ? await env.DB.prepare('SELECT * FROM mto_requests WHERE status=? ORDER BY created_at DESC LIMIT 300').bind(st).all() : await env.DB.prepare('SELECT * FROM mto_requests ORDER BY created_at DESC LIMIT 300').all()).results || [];
  return rows;
}
const csvCell = (v) => { let s = String(v == null ? '' : v); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
async function adminAction(request, env, ctx, path) {
  let b; try { b = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json' }, 400); }
  const row = await getRowByCode(env, cleanCode(b.code));
  if (!row) return json({ ok: false, error: 'not_found' }, 404);
  if (path === '/admin/mto/status') {
    const st = str(b.status, 30); if (STATUSES.indexOf(st) < 0) return json({ ok: false, error: 'bad_status' }, 400);
    const extra = {}; if (st === 'declined') extra.reason = str(b.reason, 600);
    await setStatus(env, row.code, st, str(b.public_note, 300), str(b.internal, 300), extra);
    if (b.notify) ctx.waitUntil(mailCustomer(env, row, str(b.subject, 120) || 'An update on your request', str(b.public_note, 300) || 'There is an update on your request.'));
    return json({ ok: true });
  }
  if (path === '/admin/mto/list') {
    const items = Array.isArray(b.items) ? b.items.slice(0, 30) : [];
    if (!items.length) return json({ ok: false, error: 'items_required' }, 400);
    if (productMode(env) && !b.cannot_match && (b.draft === true || (b.draft !== false && env.DRAFT_AUTO === '1')) && items.some((i) => !i.alt && !((parseFloat(String(i.weight_kg || '').replace(/,/g, '')) || 0) > 0))) return json({ ok: false, error: 'weight_required_kg_each' }, 400);
    await env.DB.prepare('DELETE FROM mto_items WHERE code=?').bind(row.code).run();
    for (const i of items) await env.DB.prepare('INSERT INTO mto_items (code,title,price_minor,qty,url,image,alt,funcs,materials,weight_g) VALUES (?,?,?,?,?,?,?,?,?,?)').bind(row.code, str(i.title, 200), Math.max(0, parseInt(i.price_minor, 10) || 0), Math.max(1, parseInt(i.qty, 10) || 1), str(i.url, 500), JSON.stringify(imgList(i.images || i.image)), i.alt ? 1 : 0, JSON.stringify(factLines(i.funcs)), str(i.materials, 400), Math.max(0, Math.min(2000000, Math.round((parseFloat(String(i.weight_kg || '').replace(/,/g, '')) || 0) * 1000)))).run();
    const hours = holdHoursFor(row.market), until = new Date(Date.now() + hours * 3600000).toISOString();
    if (b.cannot_match) {
      await setStatus(env, row.code, 'declined', 'We can\'t match this one. Here is why, and what we do carry that is close.', 'list: cannot match', { reason: str(b.reason, 600), currency: str(b.currency, 3).toUpperCase() || row.currency });
      if (b.notify !== false) ctx.waitUntil(mailCustomer(env, row, 'About your request', 'We couldn\'t match this one: ' + str(b.reason, 600) + ' Open your request to see close alternatives.'));
    } else {
      const cur = str(b.currency, 3).toUpperCase() || row.currency || 'USD';
      await setStatus(env, row.code, 'list_sent', 'Your list is ready. Please review and confirm.', 'list sent, hold ' + hours + 'h', { list_sent_at: now(), hold_until: until, hold_hours: hours, reminder_sent: 0, currency: cur });
      let payUrl = '', draftNote = '';
      const so = (productMode(env) ? [] : (Array.isArray(b.ship_options) ? b.ship_options : [])).slice(0, 6).map((o, n) => ({ id: 's' + (n + 1), label: str(o.label, 80), price_minor: Math.max(0, parseInt(o.price_minor, 10) || 0), eta: str(o.eta, 80) })).filter((o) => o.label);
      await env.DB.prepare('UPDATE mto_requests SET ship_options=?, ship_choice=?, pay_url=\'\', draft_id=NULL WHERE code=?').bind(JSON.stringify(so), so.length === 1 ? 's1' : null, row.code).run();
      if (so.length === 1 && !b.shipping) b.shipping = { title: so[0].label, price_minor: so[0].price_minor };
      if (so.length > 1) b.draft = false;       /* the draft is created when the customer picks a shipping method */
      if (b.draft === true || (b.draft !== false && env.DRAFT_AUTO === '1')) {
        const dr = await makePayLink(env, row, items.map((i) => ({ title: i.title, price_minor: i.price_minor, qty: Math.max(1, parseInt(i.qty, 10) || 1), alt: !!i.alt })), b);
        if (dr.ok) { payUrl = dr.invoice_url; await env.DB.prepare('UPDATE mto_requests SET pay_url=?, draft_id=?, draft_error=NULL WHERE code=?').bind(payUrl, dr.id, row.code).run(); await addEvent(env, row.code, 'list_sent', 'Your payment link is ready.', 'draft ' + dr.id); }
        else { draftNote = JSON.stringify(dr).slice(0, 900); await env.DB.prepare('UPDATE mto_requests SET draft_error=? WHERE code=?').bind(draftNote, row.code).run(); ctx.waitUntil(mailOwner(env, row, 'Draft order failed · ' + row.code, 'The list was sent without a pay button. Draft error: ' + draftNote)); }
      }
      if (b.notify !== false) ctx.waitUntil(mailCustomer(env, row, 'Your list is ready', 'We found a match. Please review it below and confirm within ' + hours + ' hours. After that we archive it, and you can reopen it for ' + ARCHIVE_DAYS + ' more days.', listEmailHtml(env, row, items.map((i) => ({ title: i.title, price_minor: Math.max(0, parseInt(i.price_minor, 10) || 0), qty: Math.max(1, parseInt(i.qty, 10) || 1), alt: !!i.alt, images: imgList(i.images || i.image), funcs: i.funcs, materials: i.materials })), cur, hours, payUrl, { shipCount: so.length }), 'Space Vanta <customer_service_center@spacevanta.com>'));
      return json({ ok: true, hold_hours: hours, draft: payUrl ? 'created' : (draftNote ? 'failed' : 'skipped'), draft_error: draftNote || undefined });
    }
    return json({ ok: true, hold_hours: hours });
  }
  if (path === '/admin/mto/draft-test') {
    const items = (await env.DB.prepare('SELECT title,price_minor,qty,alt FROM mto_items WHERE code=? ORDER BY id').bind(row.code).all()).results || [];
    return json({ ok: true, result: await makePayLink(env, row, items, b) });
  }
  if (path === '/admin/mto/pay') {
    const u = str(b.pay_url, 800); if (!/^https:\/\//i.test(u)) return json({ ok: false, error: 'https_required' }, 400);
    await env.DB.prepare('UPDATE mto_requests SET pay_url=?, updated_at=? WHERE code=?').bind(u, now(), row.code).run();
    await addEvent(env, row.code, row.status, 'Your payment link is ready.', '');
    if (b.notify !== false) ctx.waitUntil(mailCustomer(env, row, 'Your payment link is ready', 'Your order is ready to pay for. Open your request and choose Pay securely.'));
    return json({ ok: true });
  }
  if (path === '/admin/mto/tracking') {
    const tu = str(b.url, 500);
    await env.DB.prepare('UPDATE mto_requests SET carrier=?, tracking_no=?, tracking_url=?, updated_at=? WHERE code=?').bind(str(b.carrier, 80), str(b.number, 80), /^https:\/\//i.test(tu) ? tu : '', now(), row.code).run();
    await setStatus(env, row.code, 'dispatched', 'Handed to the carrier. Tracking is on your request page.', 'tracking set');
    if (b.notify !== false) ctx.waitUntil(mailCustomer(env, row, 'Your order is on its way', 'Your order has been handed to the carrier.'));
    return json({ ok: true });
  }
  return json({ ok: false, error: 'unknown' }, 404);
}
const ADMIN_UI = `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><meta name=robots content=noindex><title>MTO requests</title>
<style>body{font:14px Inter,system-ui,sans-serif;margin:20px;color:#252321;background:#FBF7F0}h1{font-size:20px;margin:0 0 6px}table{border-collapse:collapse;width:100%;background:#fff}td,th{border-bottom:1px solid #ddd6c9;padding:8px;text-align:left;vertical-align:top}button,select,input,textarea{font:inherit}button{margin:2px;min-height:34px;padding:0 12px;border:1px solid #252321;background:#fff;cursor:pointer}button.p{background:#252321;color:#fff}.m{color:#5f574d;font-size:12px}pre{white-space:pre-wrap;margin:0;font:inherit}dialog{width:min(720px,94vw);border:1px solid #252321;padding:20px}dialog input,dialog textarea,dialog select{border:1px solid #ddd6c9;padding:6px;min-height:34px;box-sizing:border-box}.it{border:1px solid #ddd6c9;padding:8px;margin:8px 0;background:#fff}.it textarea,.it .ma{display:block;width:100%;margin:4px 0}.r{display:flex;gap:6px;margin:6px 0;flex-wrap:wrap;align-items:center}.r .t{flex:1 1 220px}.r .n{width:96px}.r .q{width:60px}.r .wk{width:84px}.r .cs{max-width:220px}#qr{margin:6px 0;white-space:pre-line}h3{margin:16px 0 4px;font-size:14px}label{font-size:13px}</style>
<h1>MTO requests</h1><p class=m>Status: <select id=f><option value="">all</option></select> &middot; <a id=csv>export CSV</a> &middot; <a id=hk>webhook log</a></p><table id=t></table>
<dialog id=dlg><form method=dialog id=fm><h2 id=dh style="margin:0 0 4px;font-size:18px"></h2><pre id=dq class=m></pre>
<h3>Items (price per piece, in <select id=cur><option>USD</option><option>CAD</option><option>GBP</option><option>AUD</option><option>HKD</option><option>SGD</option></select>)</h3><div id=items></div><button type=button id=addi>+ item</button>
<h3>Shipping quote (weight in kg per piece, then ask the Shipping worker)</h3><div class=r>Ship to <select id=qc><option>US</option><option>CA</option><option>GB</option><option>AU</option><option>SG</option><option>HK</option></select><label><input type=checkbox id=ao> Air freight only (perishable)</label><button type=button id=qb>Get quote</button></div><div id=qr class=m></div>
<h3>Shipping choices the customer picks from (draft mode only; with CHECKOUT_MODE=product shipping is worked out at checkout and this block is ignored)</h3><div id=ships></div><button type=button id=adds>+ shipping choice</button><p class=m>Price 0 = free shipping. One choice = applied automatically; two or more = the customer picks on the status page, then the pay link is created.</p>
<h3>Options</h3><label><input type=checkbox id=dr checked> Create the Shopline draft order + secure pay link</label><br><label><input type=checkbox id=nt checked> Email the customer the list</label><br><label><input type=checkbox id=cm> Cannot match (no list). Reason: </label><input id=rs style="width:60%">
<div style="margin-top:16px"><button class=p type=button id=go>Send list</button><button type=button id=cx>Close</button></div><p id=er style="color:#b3261e"></p></form></dialog>
<script>
var K=new URLSearchParams(location.search).get('k')||'';try{if(K)localStorage.setItem('svk',K);else K=localStorage.getItem('svk')||''}catch(e){}
if(!K){K=prompt('Admin key')||'';try{localStorage.setItem('svk',K)}catch(e){}}
var DC='',S=['new','researching','list_sent','confirmed','declined','declined_by_user','archived','cancelled','paid','processing','dispatched','closed'],CUR={US:'USD',CA:'CAD',GB:'GBP',AU:'AUD',HK:'HKD',SG:'SGD'},rows={},cc='';
var f=document.getElementById('f');S.forEach(function(s){var o=document.createElement('option');o.value=s;o.textContent=s;f.appendChild(o)});f.onchange=load;
document.getElementById('csv').href='/admin/mto.csv?k='+encodeURIComponent(K);document.getElementById('hk').href='/admin/mto/hooks?k='+encodeURIComponent(K);
function api(p,b){return fetch(p+'?k='+encodeURIComponent(K),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()})}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function $(i){return document.getElementById(i)}
function addItem(v){v=v||{};var d=document.createElement('div');d.className='it';d.innerHTML='<div class=r><select class=cs><option value="">From catalog...</option></select><button type=button class=sv>Save to catalog</button></div><div class=r><input class=t placeholder="Item title (what the customer sees)" value="'+esc(v.title)+'"><input class=n placeholder="Price" inputmode=decimal value="'+esc(v.price)+'"><input class=q type=number min=1 value="'+(v.qty||1)+'"><input class=wk placeholder="kg each" inputmode=decimal value="'+esc(v.weight)+'"><label><input type=checkbox class=a> alternative</label><button type=button class=x>x</button></div><textarea class=im rows=2 placeholder="Image links, up to 3, one per line (https://...). Upload in Shopline > Content > Files, then paste the link."></textarea><textarea class=fu rows=3 placeholder="Functions / key facts, one per line. Use Label: value for data, e.g.&#10;Power: 1200 W&#10;Capacity: 1.7 L&#10;Auto shut-off"></textarea><input class=ma placeholder="Materials / ingredients (e.g. 304 stainless steel, BPA-free PP)">';d.querySelector('.x').onclick=function(){d.remove()};fillCat(d);d.querySelector('.cs').onchange=function(){var c=CAT.filter(function(z){return z.id===d.querySelector('.cs').value})[0];if(!c)return;d.querySelector('.t').value=c.title||'';d.querySelector('.wk').value=c.weight_g?String(c.weight_g/1000):'';d.querySelector('.im').value=c.images||'';d.querySelector('.fu').value=c.funcs||'';d.querySelector('.ma').value=c.materials||'';if(c.air_only)$('ao').checked=true};d.querySelector('.sv').onclick=function(){var t=d.querySelector('.t').value.trim();if(!t){alert('Give the item a title first');return}var w=parseFloat(String(d.querySelector('.wk').value).replace(/,/g,''));api('/admin/mto/catalog',{title:t,weight_kg:isFinite(w)?w:0,images:d.querySelector('.im').value,funcs:d.querySelector('.fu').value,materials:d.querySelector('.ma').value,air_only:$('ao').checked}).then(function(x){alert(x.ok?'Saved to catalog':'Failed: '+x.error);loadCat()})};$('items').appendChild(d)}
var CAT=[];
function fillCat(d){var s=d.querySelector('.cs');CAT.forEach(function(c){var o=document.createElement('option');o.value=c.id;o.textContent=c.title+(c.weight_g?' · '+(c.weight_g/1000)+' kg':'');s.appendChild(o)})}
function loadCat(){fetch('/admin/mto/catalog?k='+encodeURIComponent(K)).then(function(r){return r.json()}).then(function(d){CAT=d.ok?d.items:[];[].forEach.call($('items').children,function(b){var s=b.querySelector('.cs'),cur=s.value;s.innerHTML='<option value="">From catalog...</option>';fillCat(b);s.value=cur})}).catch(function(){})}
function fm(n){return (n/100).toFixed(2)}
function totals(){var amt=0,g=0,n=0,miss=0;[].forEach.call($('items').children,function(d){var p=minor(d.querySelector('.n').value),q=parseInt(d.querySelector('.q').value,10)||1,w=parseFloat(String(d.querySelector('.wk').value).replace(/,/g,''));if(d.querySelector('.a').checked||isNaN(p))return;amt+=p*q;n+=q;if(isFinite(w)&&w>0)g+=Math.round(w*1000)*q;else miss++});return{amt:amt,g:g,n:n,miss:miss}}
$('qb').onclick=function(){var t=totals();if(!t.n){$('qr').textContent='Add at least one item with a price first.';return}if(t.miss){$('qr').textContent='Enter the weight (kg per piece) for every item.';return}$('qr').textContent='Asking the Shipping worker...';var c=$('cur').value;
 api('/admin/mto/quote',{country:$('qc').value,currency:c,amount_minor:t.amt,grams:t.g,count:t.n,air_only:$('ao').checked}).then(function(x){if(!x.ok){$('qr').textContent='No quote: '+x.error+(x.reason?' ('+x.reason+')':'')+(x.detail?' '+x.detail:'');return}
  var L=['Order '+fm(t.amt)+' '+c+' · '+(t.g/1000)+' kg · to '+x.country+(x.area==='REMOTE'?' (remote area: tell the customer extra charges may apply)':'')];
  x.options.forEach(function(o){var tr=x.tracks.filter(function(z){return z.capability===o.capability})[0];L.push(o.label+': '+(o.free?'FREE':fm(o.price_minor)+' '+c)+(o.free&&o.normal_minor?' (normal '+fm(o.normal_minor)+')':'')+' · '+o.billable_kg+' kg billed'+(o.eta?' · '+o.eta:'')+(tr&&!tr.unlocked&&tr.remaining_minor!=null?' · free after +'+fm(tr.remaining_minor)+' '+c:''))});
  if(x.approx)L.push('Approximate: the Shipping worker quotes in '+x.market_currency+'; shown in '+c+' at its preview rate. You can edit any price below.');
  $('qr').textContent=L.join(' | ');
  var have=[].some.call($('ships').children,function(d){return d.querySelector('.t').value.trim()});if(have&&!confirm('Replace the shipping choices below with this quote?'))return;
  $('ships').innerHTML='';x.options.forEach(function(o){addShip({label:o.label,price:fm(o.price_minor),eta:o.eta})})},function(){$('qr').textContent='Network error'})};
function addShip(v){v=v||{};var d=document.createElement('div');d.className='r';d.innerHTML='<input class=t placeholder="e.g. Sea freight (25-40 business days)" value="'+esc(v.label)+'"><input class=n placeholder="Price" inputmode=decimal value="'+esc(v.price)+'"><input class=e placeholder="ETA note (optional)" value="'+esc(v.eta)+'"><button type=button>x</button>';d.querySelector('button').onclick=function(){d.remove()};$('ships').appendChild(d)}
$('addi').onclick=function(){addItem()};$('adds').onclick=function(){addShip()};$('cx').onclick=function(){$('dlg').close()};
function openList(code){var r=rows[code];if(!r)return;cc=code;$('dh').textContent=code+' · '+r.market+' · '+r.email;$('dq').textContent=r.text;$('items').innerHTML='';$('ships').innerHTML='';$('er').textContent='';$('qr').textContent='';$('ao').checked=false;var mk=String(r.market||'').toUpperCase();if(mk==='UK')mk='GB';$('qc').value=['US','CA','GB','AU','SG','HK'].indexOf(mk)>=0?mk:'US';addItem();loadCat();$('cur').value=DC||CUR[r.market]||r.currency||'USD';$('dlg').showModal()}
function minor(v){var n=parseFloat(String(v).replace(/,/g,''));return isFinite(n)?Math.round(n*100):NaN}
$('go').onclick=function(){var items=[],ok=true,cm=$('cm').checked;[].forEach.call($('items').children,function(d){var t=d.querySelector('.t').value.trim(),p=minor(d.querySelector('.n').value);if(!t&&isNaN(p))return;if(!t||isNaN(p)){ok=false;return}items.push({title:t,price_minor:p,qty:parseInt(d.querySelector('.q').value,10)||1,alt:d.querySelector('.a').checked,images:d.querySelector('.im').value.trim(),funcs:d.querySelector('.fu').value,weight_kg:d.querySelector('.wk').value,materials:d.querySelector('.ma').value.trim()})});
 var ships=[];[].forEach.call($('ships').children,function(d){var t=d.querySelector('.t').value.trim(),p=minor(d.querySelector('.n').value);if(!t&&isNaN(p))return;if(!t||isNaN(p)){ok=false;return}ships.push({label:t,price_minor:p,eta:d.querySelector('.e').value.trim()})});
 if(!ok){$('er').textContent='Each item / shipping row needs a title and a price.';return}
 if(!cm&&!items.filter(function(i){return !i.alt}).length){$('er').textContent='Add at least one item (not marked alternative).';return}
 if(cm&&!$('rs').value.trim()){$('er').textContent='Write the reason for the customer.';return}
 $('go').disabled=true;api('/admin/mto/list',{code:cc,items:items.length?items:[{title:'-',price_minor:0,qty:1}],currency:$('cur').value,ship_options:ships,draft:$('dr').checked,notify:$('nt').checked,cannot_match:cm,reason:$('rs').value.trim()}).then(function(x){$('go').disabled=false;if(!x.ok){$('er').textContent='Failed: '+x.error;return}$('dlg').close();alert('Sent. Draft order: '+(x.draft||'n/a')+(x.draft_error?' / '+x.draft_error:''));load()},function(){$('go').disabled=false;$('er').textContent='Network error'})};
function act(code,what){var r;
 if(what==='list'){openList(code);return}
 if(what==='status'){var s=prompt('New status ('+S.join(', ')+')');if(!s)return;var n=prompt('Note the customer will see (optional)')||'';r=api('/admin/mto/status',{code:code,status:s,public_note:n,notify:confirm('Email the customer?')})}
 if(what==='pay'){var u=prompt('Payment link (https://...)');if(!u)return;r=api('/admin/mto/pay',{code:code,pay_url:u})}
 if(what==='track'){var c=prompt('Carrier');var nn=prompt('Tracking number');var tu=prompt('Tracking link (https://..., optional)')||'';if(!nn)return;r=api('/admin/mto/tracking',{code:code,carrier:c,number:nn,url:tu})}
 r.then(function(x){alert(x.ok?'Done':'Failed: '+x.error);load()})}
function load(){fetch('/admin/mto?k='+encodeURIComponent(K)+(f.value?'&status='+f.value:'')).then(function(r){return r.json()}).then(function(d){
 if(!d.ok){document.getElementById('t').innerHTML='<tr><td>Wrong or missing admin key. Open this page as /admin/ui?k=YOUR_KEY once.</td></tr>';try{localStorage.removeItem('svk')}catch(e){}return}
 DC=d.default_currency||'';var h='<tr><th>Code</th><th>Request</th><th>Status</th><th></th></tr>';(d.requests||[]).forEach(function(r){rows[r.code]=r;h+='<tr><td><b>'+esc(r.code)+'</b><div class=m>'+esc(r.created_at.slice(0,16))+'</div></td><td><div class=m>'+esc(r.kind)+' · '+esc(r.market)+' · '+esc(r.email)+'</div><pre>'+esc(String(r.text||'').slice(0,400))+'</pre></td><td>'+esc(r.status)+'</td><td><button class=p data-c="'+esc(r.code)+'" data-w=list>Send list</button><button data-c="'+esc(r.code)+'" data-w=status>Status</button><button data-c="'+esc(r.code)+'" data-w=pay>Pay link</button><button data-c="'+esc(r.code)+'" data-w=track>Tracking</button></td></tr>'});
 document.getElementById('t').innerHTML=h;var q=new URLSearchParams(location.search).get('code');if(q&&rows[q]&&!window._o){window._o=1;openList(q)}})}
document.getElementById('t').onclick=function(e){var b=e.target.closest('button');if(b)act(b.getAttribute('data-c'),b.getAttribute('data-w'))};
load();
</script>
`;
 
 
/* safety net: variants of the host product whose list is no longer open (a delete that failed, a cancelled order, a replaced list) are removed.
   Only variants whose SKU is "<request code>-<n>" are touched, never the placeholder, and only when older than 15 minutes. KEEP_PRODUCTS=1 or SWEEP_VARIANTS=0 switches it off. */
async function sweepHostVariants(env) {
  const host = String(env.MTO_HOST_PRODUCT_ID || '');
  if (!host || !env.SHOPLINE_ACCESS_TOKEN) return { ok: true, skipped: 'no_host_product' };
  if (env.KEEP_PRODUCTS === '1' || env.SWEEP_VARIANTS === '0') return { ok: true, skipped: 'switched_off' };
  const r = await shoplineCall(env, 'GET', '/products/' + encodeURIComponent(host) + '.json');
  const vs = r.json && r.json.product && r.json.product.variants;
  if (!r.ok || !Array.isArray(vs)) return { ok: false, status: r.status };
  let removed = 0, kept = 0, failed = 0;
  for (const v of vs) {
    const m = /^(SV-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4})-\d+$/.exec(String(v.sku || '')); if (!m) continue;
    const born = Date.parse(v.created_at || ''); if (isFinite(born) && Date.now() - born < 15 * 60000) { kept++; continue; }
    const row = await getRowByCode(env, m[1]);
    if (row && (row.status === 'list_sent' || row.status === 'confirmed') && hpList(row).some((x) => String(x.v) === String(v.id))) { kept++; continue; }
    const d = await shoplineCall(env, 'DELETE', '/products/' + encodeURIComponent(host) + '/variants/' + encodeURIComponent(v.id) + '.json');
    if (d.ok || d.status === 404) { removed++; await addEvent(env, m[1], row ? row.status : 'closed', '', 'swept leftover variant ' + v.id); } else failed++;
  }
  return { ok: true, removed, kept, failed };
}
 
/* ---------- cron: the confirm window ---------- */
/* draft orders that failed (Shopline hiccup, missing scope fixed later) are retried every hour, up to 3 times; then the owner is told once */
async function retryDrafts(env, ctx, force) {
  const rows = (await env.DB.prepare("SELECT * FROM mto_requests WHERE status='list_sent' AND (pay_url IS NULL OR pay_url='') AND draft_error IS NOT NULL AND (draft_tries < 3 OR ?)").bind(force ? 1 : 0).all()).results || [];
  let n = 0;
  for (const r of rows) {
    const items = (await env.DB.prepare('SELECT title,price_minor,qty,alt FROM mto_items WHERE code=? ORDER BY id').bind(r.code).all()).results || [];
    const dr = await makePayLink(env, r, items, {});
    n++;
    if (dr.ok) {
      await env.DB.prepare('UPDATE mto_requests SET pay_url=?, draft_id=?, draft_error=NULL, draft_tries=draft_tries+1 WHERE code=?').bind(dr.invoice_url, dr.id, r.code).run();
      await addEvent(env, r.code, 'list_sent', 'Your payment link is ready.', 'draft ' + dr.id + ' (retry)');
      await mailCustomer(env, r, 'Your payment link is ready', 'Your order is ready to pay for. Open your request and choose Pay securely.');
    } else {
      const tries = (r.draft_tries || 0) + 1;
      await env.DB.prepare('UPDATE mto_requests SET draft_tries=?, draft_error=? WHERE code=?').bind(tries, JSON.stringify(dr).slice(0, 900), r.code).run();
      if (tries === 3) await mailOwner(env, r, 'Draft order still failing · ' + r.code, 'Three automatic retries failed. Create the draft by hand and paste the link in the admin page. Last error: ' + JSON.stringify(dr).slice(0, 500));
    }
  }
  return n;
}
async function runClock(env) {
  await ensureSchema(env);
  await refreshShipClasses(env);
  try { await sweepHostVariants(env); } catch (e) { /* never block the clock */ }
  const t = Date.now(), iso = now();
  const open = (await env.DB.prepare("SELECT * FROM mto_requests WHERE status='list_sent'").all()).results || [];
  for (const r of open) {
    const until = Date.parse(r.hold_until || ''), start = Date.parse(r.list_sent_at || '');
    if (until && until < t) {
      await setStatus(env, r.code, 'archived', 'Your list wasn\'t confirmed in time, so we archived it. You can reopen it for ' + ARCHIVE_DAYS + ' more days.', 'auto archive', { archived_at: iso });
      await cleanupProducts(env, r);
      await mailCustomer(env, r, 'Your list is on hold', 'It wasn\'t confirmed in time, so we archived it. You can reopen it from your request page for ' + ARCHIVE_DAYS + ' more days, and we\'ll re-check price and stock.');
    } else if (until && start && !r.reminder_sent && t > start + (until - start) / 2) {
      await env.DB.prepare('UPDATE mto_requests SET reminder_sent=1 WHERE code=?').bind(r.code).run();
      await mailCustomer(env, r, 'Your list is waiting for you', 'A quick reminder: your list is held for you until ' + new Date(until).toUTCString() + '. Open your request to review and confirm.');
    }
  }
  const arch = (await env.DB.prepare("SELECT * FROM mto_requests WHERE status='archived'").all()).results || [];
  for (const r of arch) {
    if (r.archived_at && Date.parse(r.archived_at) + ARCHIVE_DAYS * 86400000 < t) {
      await setStatus(env, r.code, 'cancelled', 'This request was cancelled after staying archived. You can start a new request any time.', 'auto cancel');
      await mailCustomer(env, r, 'Your request was cancelled', 'It stayed archived for ' + ARCHIVE_DAYS + ' days, so we cancelled it. You can start a new request any time.');
    }
  }
  await retryDrafts(env);
}
 
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url), path = url.pathname.replace(/\/+$/, '') || '/', cors = corsHeaders(request, env);
    const wrap = (res) => { Object.keys(cors).forEach((k) => res.headers.set(k, cors[k])); return res; };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    try {
      if (!env.DB) return wrap(json({ ok: false, error: 'no_db' }, 500));
      await ensureSchema(env);
      if (path === '/' || path === '/health') return wrap(json({ ok: true, version: VERSION }));
      if (path === '/shopline/webhook' && request.method === 'POST') return handleWebhook(request, env, ctx);
      if (path === '/mto/request' && request.method === 'POST') return wrap(await handleRequest(request, env, ctx));
      if (path === '/mto/status' && request.method === 'GET') return wrap(await handleStatus(request, env, url));
      if (path === '/mto/mine' && request.method === 'GET') return wrap(await handleMine(request, env, url));
      if (path === '/mto/confirm' && request.method === 'POST') return wrap(await actOnRequest(request, env, ctx, 'confirm'));
      if (path === '/mto/cancel' && request.method === 'POST') return wrap(await actOnRequest(request, env, ctx, 'decline'));
      if (path === '/mto/more' && request.method === 'POST') return wrap(await actOnRequest(request, env, ctx, 'more'));
      if (path === '/mto/ship' && request.method === 'POST') return wrap(await actOnRequest(request, env, ctx, 'ship'));
      if (path === '/mto/decline' && request.method === 'POST') return wrap(await actOnRequest(request, env, ctx, 'decline'));
      if (path === '/mto/reopen' && request.method === 'POST') return wrap(await actOnRequest(request, env, ctx, 'reopen'));
      if (path === '/admin/ui') return new Response(ADMIN_UI, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
      if (path.indexOf('/admin/') === 0) {
        if (!adminOk(request, env, url)) return wrap(json({ ok: false, error: 'forbidden' }, 403));
        if (path === '/admin/ui') return new Response(ADMIN_UI, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
        if (path === '/admin/mto/hooks' && request.method === 'GET') { const rs = (await env.DB.prepare('SELECT id,topic,at,result FROM mto_hooks ORDER BY at DESC LIMIT 40').all()).results || []; return wrap(json({ ok: true, hooks: rs })); }
        if (path === '/admin/mto' && request.method === 'GET') return wrap(json({ ok: true, default_currency: String(env.LIST_CURRENCY || '').toUpperCase().slice(0, 3), requests: await adminList(env, url) }));
        if (path === '/admin/mto.csv') {
          const rows = await adminList(env, url), cols = ['code', 'created_at', 'kind', 'market', 'category', 'qty', 'handle', 'status', 'text', 'ref_url', 'email'];
          const csv = [cols.join(',')].concat(rows.map((r) => cols.map((c) => csvCell(r[c])).join(','))).join('\n');
          return new Response(csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="mto-requests.csv"', 'cache-control': 'no-store' } });
        }
        if (path === '/admin/webhooks/subscribe' && request.method === 'POST') {
          let b = {}; try { b = await request.json(); } catch (e) { /* default topics */ }
          const topics = Array.isArray(b.topics) && b.topics.length ? b.topics.map((t) => str(t, 60)) : ['orders/updated', 'fulfillments/create'];
          return wrap(json({ ok: true, address: new URL(request.url).origin + '/shopline/webhook', results: await subscribeHooks(env, request, topics) }));
        }
        if (path === '/admin/mto/quote' && request.method === 'POST') { let b = {}; try { b = await request.json(); } catch (e) { /* empty */ } return wrap(json(await quoteShipping(env, b))); }
        if (path === '/admin/mto/catalog' && request.method === 'GET') return wrap(json(await catalogList(env)));
        if (path === '/admin/mto/catalog' && request.method === 'POST') { let b = {}; try { b = await request.json(); } catch (e) { /* empty */ } return wrap(json(await catalogSave(env, b))); }
        if (path === '/admin/mto/catalog-delete' && request.method === 'POST') { let b = {}; try { b = await request.json(); } catch (e) { /* empty */ } await ensureCatalog(env); await catDB(env).prepare('UPDATE mto_catalog SET active=0, updated_at=? WHERE id=?').bind(now(), str(b.id, 40)).run(); return wrap(json({ ok: true })); }
        if (path === '/admin/mto/sweep' && request.method === 'POST') return wrap(json(await sweepHostVariants(env)));
        if (path === '/admin/mto/draft-retry' && request.method === 'POST') { const n = await retryDrafts(env, ctx, true); return wrap(json({ ok: true, retried: n })); }
        if (request.method === 'POST') return wrap(await adminAction(request, env, ctx, path));
      }
      return wrap(json({ ok: false, error: 'not_found' }, 404));
    } catch (e) { return wrap(json({ ok: false, error: 'server_error' }, 500)); }
  },
  async scheduled(event, env, ctx) { ctx.waitUntil(runClock(env)); }
};
 