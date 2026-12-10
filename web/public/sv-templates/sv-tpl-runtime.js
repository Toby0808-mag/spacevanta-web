/* Space Vanta Theme v2.0 — Sync Micro-Kernel & 4K Media Scheduler (Run 1-A) */
(function (global) {
  'use strict';
  var pn = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pn)) return;
  if (global.SVTemplateRuntime && global.SVTemplateRuntime.version === '2.0.0') return;

  var VPK = 'sv_view_pref_v2', EKEY = 'sv_v2_eco_store_state';
  var CMIDS = { regAir: '16077757929307287092261170', mtoAir: '16077757944442684737921170', combine: '16077757954209037718031170', hd: '16077757961400088037741170', matson: '16077757970738622012191170' };
  function mk(r, w, c, cu, s, u, l) { return { routeMarket: r, workerMarket: w, country: c, currency: cu, symbol: s, urbanBaselinePostcode: u, postcodeLabel: l, postcodePlaceholder: u }; }
  var MKTS = { 'en-us': mk('en-us', 'us', 'US', 'USD', '$', '10001', 'Destination ZIP Code'), 'en-gb': mk('en-gb', 'gb', 'GB', 'GBP', '£', 'SW1A 1AA', 'Destination Postcode'), 'en-ca': mk('en-ca', 'ca', 'CA', 'CAD', 'C$', 'M5V 2T6', 'Destination Postal Code') };
  var sh = {
    c03MetadataPromise: null, c03DataCache: null, c03ById: Object.create(null), mediaV3Promise: null, mediaV3ById: Object.create(null),
    shipClassesPromise: null, shipClassesCache: null, liveItemById: Object.create(null), liveItemsByMarket: Object.create(null),
    bundlePoolCache: Object.create(null), defaultCollectionByMarket: Object.create(null), shippingCache: Object.create(null), skippedEmptyPostQuoteCount: 0,
    faultInjection: { forceTimeout: false, forceBundleTimeout: false, forceShippingTimeout: false }, restrictedCheckoutLockState: { locked: false, market: 'en-us', postalCode: '' }
  };
  var scEl = document.currentScript || document.querySelector('script[src*="sv-tpl-runtime.js"]'), doc = document, de = doc.documentElement;
  var rtSrc = scEl ? String(scEl.getAttribute('src') || '') : '';
  function qs(s) { return doc.querySelector(s); }
  function qsa(s) { return doc.querySelectorAll(s); }
  function ga(e, k) { return e.getAttribute(k); }
  function sa(e, k, v) { e.setAttribute(k, v); }
  function ce(t) { return doc.createElement(t); }
  function safe(fn, fb) { try { return fn(); } catch (e) { return fb; } }
  var ss = safe(function () { return global.sessionStorage; }, null), ls = safe(function () { return global.localStorage; }, null), nv = global.navigator;
  function sGet(st, k) { return safe(function () { return st ? st.getItem(k) : ''; }, '') || ''; }
  function sSet(st, k, v) { safe(function () { if (st) { if (v) st.setItem(k, v); else st.removeItem(k); } }, undefined); }
  function sDat() { return !!(nv && nv.connection && nv.connection.saveData); }
  function dMem() { var m = nv && nv.deviceMemory; return m !== undefined ? Number(m) : 8; }
  function ev(n, d) { safe(function () { global.dispatchEvent(new CustomEvent(n, d ? { detail: d } : undefined)); }, undefined); }
  function gDrv() { return global.SVDriver || (global.SpaceVanta && global.SpaceVanta.driver) || null; }
  function gStr() { return global.SVEcoStore || (global.SpaceVanta && global.SpaceVanta.ecoStore) || null; }
  function rDir(s, fb) { return (rtSrc && rtSrc.indexOf('/sv-templates/') !== -1) ? rtSrc.split('?')[0].split('#')[0].replace(/\/sv-templates\/sv-tpl-runtime\.js$/, s) : fb; }
  function resolveCdnAsset(relPath) {
    var s = String(relPath || '').trim();
    if (!s || /^https?:\/\//i.test(s) || /^data:/i.test(s) || /^blob:/i.test(s)) return s;
    var clean = s.split('?')[0].split('#')[0].replace(/^\.\//, '').replace(/^\/+/, '').replace(/^web\/+/, '').replace(/^public\/+/, '');
    if (typeof global.__svResolveCdnAsset === 'function') {
      var mapped = global.__svResolveCdnAsset(clean);
      if (mapped && mapped !== clean && mapped.indexOf('/public/') === -1) return mapped;
    }
    var mapEl = qs('#sv-cdn-asset-map');
    if (mapEl) {
      var parsed = safe(function () { return JSON.parse(mapEl.textContent || '{}'); }, null);
      if (parsed && parsed[clean] && String(parsed[clean]).indexOf('{{') === -1) return parsed[clean];
    }
    var slash = clean.indexOf('/');
    var seg = slash !== -1 ? '/' + clean.slice(0, slash + 1) : '/';
    var tail = slash !== -1 ? clean.slice(slash + 1) : clean;
    return rDir(seg, '/public' + seg) + tail;
  }
  function rCh(f) { return resolveCdnAsset('sv-templates/' + f); }
  function idle(fn, ms) {
    if (doc.readyState !== 'complete') { global.addEventListener('load', function () { global.setTimeout(function () { idle(fn, ms); }, 180); }, { once: true }); return; }
    if (global.requestIdleCallback) global.requestIdleCallback(fn, { timeout: ms || 1500 }); else global.setTimeout(fn, 280);
  }

  function resolveMarketContext(rawIn) {
    var p = (global.location && global.location.pathname) || '', pm = /^\/(en-us|en-gb|en-ca)(?=\/|$)/i.exec(p);
    var sm = safe(function () { var s = gStr(); return s && s.getState ? s.getState().market : ''; }, '');
    var raw = String(rawIn || (pm ? pm[1] : '') || sm || 'en-us').trim().toLowerCase();
    return (raw === 'en-gb' || raw === 'gb' || raw === 'uk' || raw === 'gbp') ? MKTS['en-gb'] : ((raw === 'en-ca' || raw === 'ca' || raw === 'cad') ? MKTS['en-ca'] : MKTS['en-us']);
  }
  function rMot() { return safe(function () { return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches); }, false); }
  function readSessionPostcode(m) { return sGet(ss, 'sv_cart_postcode_' + resolveMarketContext(m).routeMarket); }
  function writeSessionPostcode(m, v) { var cl = String(v || '').replace(/\s+/g, ' ').trim(); sSet(ss, 'sv_cart_postcode_' + resolveMarketContext(m).routeMarket, cl); return cl; }
  function syncMarketSelect(m) {
    var r = resolveMarketContext(m).routeMarket, sels = qsa('[data-sv-market-select], header select');
    for (var i = 0; i < sels.length; i++) {
      var el = sels[i]; if (!el || el.tagName !== 'SELECT') continue;
      for (var j = 0; j < el.options.length; j++) if (String(el.options[j].value || '').toLowerCase() === r) { if (el.value !== r) el.value = r; break; }
    }
  }
  function convertUsdCentsForMarket(usd, wk) {
    var b = Math.max(0, Number(usd || 0));
    return wk === 'gb' ? Math.round((b * 0.8) / 10) * 10 : (wk === 'ca' ? Math.round((b * 1.38) / 10) * 10 : b);
  }

  /*4K Scheduler*/
  function resTier(ov) {
    if (ov === 'P-A' || ov === 'P-B' || ov === 'P-C') return ov;
    var bs = ga(de, 'data-sv-breaker-state') || '', sec = ga(de, 'data-sv-sector-active') || '';
    var forced = /[?&]sv_tier=(r1|2d)\b/i.test((global.location && global.location.search) || '');
    if (bs === 'preflight-r1' || bs === 'L2-fallback-2d' || forced || (ga(de, 'data-sv-fx-tier') === 'r1' && sec === 'business') || rMot() || sDat() || dMem() <= 2) return 'P-C';
    if (global.SVAssetTierNegotiator && global.SVAssetTierNegotiator.negotiate) {
      var n = safe(function () { return global.SVAssetTierNegotiator.negotiate(); }, null);
      if (n && n.performanceTier) return n.performanceTier;
    }
    return 'P-A';
  }
  function clampW(u, wPx) {
    var w = Math.min(3840, Math.max(320, Number(wPx || 1280))), s = String(u || '').trim();
    if (!s) return '';
    var q = s.indexOf('?'); if (q === -1) return s + '?w=' + w;
    var pts = s.slice(q + 1).split('&').filter(Boolean), hw = false, wp = '', hp = '';
    for (var i = 0; i < pts.length; i++) { var kv = pts[i].split('='); if (kv[0] === 'w') wp = kv[1] || ''; if (kv[0] === 'h') hp = kv[1] || ''; }
    var sq = !!(wp && hp && wp === hp), nx = pts.map(function (p) { var k = p.split('=')[0]; if (k === 'w') { hw = true; return 'w=' + w; } return (k === 'h' && sq) ? ('h=' + w) : p; });
    if (!hw) nx.push('w=' + w);
    return s.slice(0, q) + '?' + nx.join('&');
  }
  var CIM = { mw7fwhns: 'img-mvz06zqu-aa8962cc.png', mvygoydz: '01-main-22.jpg', mvyqdf0f: '01-main-17.jpg' };
  function cleanSrc(u, ov) { var s = String(ov || u || '').trim(); if (!s) return s; for (var k in CIM) if (s.indexOf(k) !== -1) return s.replace(/img-[^?/]+/, CIM[k]); return s; }
  function build4kResponsiveImage(src, opts) {
    opts = opts || {};
    var slot = String(opts.slot || opts.role || 'grid-card'), tier = resTier(opts.tierOverride), cl = cleanSrc(src || opts.fallbackSrc || resolveCdnAsset('sv-copy/samples/pool5-monogram-4000k.webp'), opts.cleanOverrideUrl);
    var focal = slot === 'hero' || slot === 'stage-focus' || slot === 'pdp-macro', lad = tier === 'P-C' ? [640, 1280] : (tier === 'P-B' ? [640, 1280, 2048] : [640, 1280, 2048, 3840]);
    var sizes = opts.sizes || (focal ? (tier === 'P-A' ? '(max-width: 959px) 1280px, 100vw' : '100vw') : (slot === 'cart-thumb' ? '(max-width: 959px) 64px, 72px' : (slot === 'rail-thumb' ? '(max-width: 959px) 72px, 96px' : '(max-width: 959px) 46vw, 360px')));
    var lcp = !!(opts.isLcp || slot === 'hero'), dw = focal ? (tier === 'P-C' ? 1280 : (tier === 'P-B' ? 2048 : 3840)) : 640;
    return { slot: slot, tier: tier, maxAllowedWidth: lad[lad.length - 1], src: clampW(cl, dw), srcset: lad.map(function (w) { return clampW(cl, w) + ' ' + w + 'w'; }).join(', '), sizes: sizes, loading: lcp ? 'eager' : (opts.eager ? 'eager' : 'lazy'), decoding: 'async', fetchpriority: lcp ? 'high' : 'auto', ladderWidths: lad };
  }
  function apply4kResponsiveImage(img, src, opts) {
    if (!img) return null;
    opts = opts || {};
    var sp = build4kResponsiveImage(src, opts), fb = opts.fallbackSrc || ga(img, 'data-sv-fallback-src') || '';
    if (fb) sa(img, 'data-sv-fallback-src', fb);
    sa(img, 'data-sv-4k-slot', sp.slot); sa(img, 'data-sv-4k-tier', sp.tier);
    sa(img, 'sizes', sp.sizes); sa(img, 'srcset', sp.srcset); sa(img, 'loading', sp.loading); sa(img, 'decoding', sp.decoding); sa(img, 'fetchpriority', sp.fetchpriority);
    img.src = sp.src;
    img.onerror = function () {
      var f = ga(img, 'data-sv-fallback-src');
      if (f && img.dataset.sv4kFb !== '1') { img.dataset.sv4kFb = '1'; img.dataset.svFallbackTried = '1'; var fs = build4kResponsiveImage(f, opts); sa(img, 'sizes', fs.sizes); sa(img, 'srcset', fs.srcset); img.src = fs.src; }
      else if (f && img.dataset.sv4kBare !== '1') { img.dataset.sv4kBare = '1'; img.removeAttribute('srcset'); img.removeAttribute('sizes'); img.src = f; }
    };
    return sp;
  }

  /*Helpers*/
  function normalizeFulfillmentType(r) {
    var v = String(r || 'regular').toLowerCase().replace(/[\s-]+/g, '_');
    return (v === 'air_mto' || v === 'air_only' || v === 'aironly' || v === 'special') ? 'air_only' : (v === 'mto_bespoke' || v === 'bespoke' ? 'mto_bespoke' : (v === 'mto_express' || v === 'mto' || v === 'on_demand' || v === 'ondemand' ? 'mto_express' : 'regular'));
  }
  function renderFulfillmentBadge(rt, m) {
    var ft = normalizeFulfillmentType(rt), am = !!(m && (m.effective_shipping_class === 'air_mto' || m.isAirMto === true)), s = ce('span'), p = 'sv-fulfillment-tag sv-fulfillment-tag--';
    sa(s, 'data-sv-fulfillment-badge', ft);
    if (ft === 'air_only') { s.className = p + 'air-only'; sa(s, 'data-sv-required-method', 'air'); if (am) sa(s, 'data-sv-shipping-class', 'air_mto'); s.title = am ? 'Made to order · Ships independently by Air DDP (locked)' : 'Ships independently by Air DDP'; s.textContent = am ? 'Air Only · 7-Day' : 'Air Only'; }
    else if (ft === 'mto_bespoke') { s.className = p + 'mto-bespoke'; s.title = '30-45d Sea DDP · $0 Deposit Quote'; s.innerHTML = '<span translate="no" class="notranslate">MTO</span> · Bespoke'; }
    else if (ft === 'mto_express') { s.className = p + 'mto-express'; s.title = 'Made to order · Ships in box'; s.innerHTML = '<span translate="no" class="notranslate">MTO</span> · 7-Day'; }
    else { s.className = p + 'regular'; s.title = 'Ships in 1-3 days'; s.textContent = 'Regular'; }
    return s;
  }
  function isCaMonth1Allowed(it) { if (!it) return false; var p = it.pool_number !== undefined ? Number(it.pool_number) : null; return it.ca_month1_food_lock !== true && (p === null || p >= 4); }
  function enrichSlotWithLiveMeta(it) {
    if (!it || typeof it !== 'object') return it;
    var pid = String(it.product_id || it.sku_id || it.skuId || ''), live = sh.liveItemById[pid] || null;
    var air = it.air_only === true || it.airOnly === true || it.requiredMethod === 'air' || it.effective_shipping_class === 'air_mto' || !!(live && (live.air_only || live.requiredMethod === 'air'));
    return Object.assign({}, live || {}, it, { product_id: pid, sku_id: String(it.sku_id || pid), fulfillment_type: air ? 'air_only' : normalizeFulfillmentType((live && live.fulfillment_type) || it.fulfillment_type || 'regular'), air_only: air, airOnly: air, requiredMethod: air ? 'air' : (it.requiredMethod || null), freight_discount_eligible: !air && it.freight_discount_eligible !== false, bundle_eligible: it.bundle_eligible !== false, grams: Number(it.grams || (live && live.grams) || 400) || 400 });
  }
  function resolveItemFulfillment(it) { return normalizeFulfillmentType((enrichSlotWithLiveMeta(it) || {}).fulfillment_type); }
  function resolveItemImage(it) {
    if (!it || typeof it !== 'object') return resolveCdnAsset('sv-copy/samples/pool5-monogram-4000k.webp');
    var pid = String(it.product_id || it.sku_id || ''), dp = global.SVModelDataPort && global.SVModelDataPort.getItemById && pid ? global.SVModelDataPort.getItemById(pid) : null, live = sh.liveItemById[pid] || null;
    var u = it.clean_override_url || (dp && dp.clean_override_url) || (live && live.clean_override_url) || it.image || it.primary_image_url || (dp && dp.image) || (live && live.image);
    if (u && String(u).trim()) return cleanSrc(u);
    var p = Number(it.pool_number || 4);
    return resolveCdnAsset('sv-copy/samples/' + ((it.fulfillment_type === 'air_only' || p === 2 || p === 3) ? 'scene-choco-4000k.webp' : (p === 1 ? 'scene-coffee-4000k.webp' : 'pool5-monogram-4000k.webp')));
  }
  function repriceBoxSlotsForMarket(slots, mkt, lq) {
    var mc = resolveMarketContext(mkt), out = [], ex = [], sub = 0, cnt = 0, mto = false;
    (Array.isArray(slots) ? slots : []).forEach(function (r) {
      if (!r) return;
      var c = enrichSlotWithLiveMeta(r); if (mc.workerMarket === 'ca' && !isCaMonth1Allowed(c)) { ex.push(c); return; }
      var pm = (String(r.currency || '').toUpperCase() === mc.currency && Number(r.price_minor) > 0) ? Number(r.price_minor) : convertUsdCentsForMarket(r.price_minor || c.price_minor || 0, mc.workerMarket);
      var q = Math.max(1, Number(r.qty || r.quantity || 1)), fs = Object.assign({}, c, { price_minor: pm, currency: mc.currency, market: mc.routeMarket, image: resolveItemImage(c), qty: q });
      out.push(fs); if (fs.bundle_eligible !== false) { cnt += q; sub += pm * q; } if (fs.fulfillment_type === 'mto_express') mto = true;
    });
    var pct = cnt >= 6 ? 10 : (cnt >= 4 ? 8 : (cnt >= 3 ? 5 : 0));
    if (lq && typeof lq.discount_percent === 'number' && (!lq.market || String(lq.market).toLowerCase() === mc.workerMarket)) pct = lq.discount_percent;
    var disc = Math.round(sub * pct / 100), tot = Math.max(0, sub - disc), s = gStr();
    var fmt = s && s.formatMoney ? function (v) { return s.formatMoney(v, mc.routeMarket); } : function (v) { return mc.symbol + (Number(v || 0) / 100).toFixed(2); };
    return { market: mc.routeMarket, workerMarket: mc.workerMarket, currency: mc.currency, slots: out, excludedSlots: ex, count: cnt, max_slots: 6, subtotal_minor: sub, discount_percent: pct, discount_minor: disc, saving_minor: disc, total_minor: tot, code: pct === 10 ? 'SV-ROUTINE-10' : (pct === 8 ? 'SV-ROUTINE-8' : (pct === 5 ? 'SV-ROUTINE-5' : '')), has_mto_express: mto, formatted_subtotal: fmt(sub), formatted_saving: fmt(disc), formatted_total: fmt(tot) };
  }
  function syncBoxTotalDisplays(rep) {
    if (!rep) return;
    safe(function () {
      var t = qsa('[data-sv-box-total]'), c = qsa('[data-sv-box-count]'), cs = rep.count + '/' + (rep.max_slots || 6);
      for (var i = 0; i < t.length; i++) if (t[i].textContent !== rep.formatted_total) t[i].textContent = rep.formatted_total;
      for (var j = 0; j < c.length; j++) if (c[j].textContent !== cs) c[j].textContent = cs;
    }, undefined);
  }
  function evaluateDualDiscount(items) {
    var list = Array.isArray(items) ? items : [], p = 0, f = 0, a = 0;
    for (var i = 0; i < list.length; i++) {
      var it = enrichSlotWithLiveMeta(list[i]), q = Math.max(1, Number(it.qty || it.quantity || 1)), ft = resolveItemFulfillment(it), be = it.bundle_eligible !== false;
      if (be) p += q; if (be && ft !== 'air_only' && it.requiredMethod !== 'air' && it.freight_discount_eligible !== false) f += q; if (ft === 'air_only') a += q;
    }
    return { productEligibleCount: p, freightEligibleCount: f, airOnlyCount: a, productDiscountPct: p >= 6 ? 10 : (p >= 4 ? 8 : (p >= 3 ? 5 : 0)), seaPerkThresholdMet: f >= 4, hasAirOnlyDecoupling: a > 0, decouplingNotice: a > 0 ? 'Air Only items count toward 5–10% Box savings but ship independently by Air DDP.' : '' };
  }

  /*Lock,R2,RAF,Breakers*/
  function setRestrictedCheckoutLock(st) {
    st = st || {};
    var rs = sh.restrictedCheckoutLockState = { locked: !!st.locked, market: resolveMarketContext(st.market).routeMarket, postalCode: String(st.postalCode || '').trim() };
    if (rs.locked) mountHelp();
    var k = 'sv_cart_restricted_' + rs.market, dr = qs('dialog[data-sv-cart-drawer]');
    sSet(ss, k, rs.locked ? (rs.postalCode || 'restricted') : '');
    safe(function () {
      if (dr) {
        var ctas = dr.querySelectorAll('a[href*="/checkout"], button[data-sv-checkout-btn], .sv-cart-drawer__foot a.sv-btn--solid');
        for (var i = 0; i < ctas.length; i++) {
          if (rs.locked) { sa(ctas[i], 'aria-disabled', 'true'); sa(ctas[i], 'data-sv-checkout-locked', 'restricted'); }
          else { ctas[i].removeAttribute('aria-disabled'); ctas[i].removeAttribute('data-sv-checkout-locked'); }
        }
      }
      ev('sv:postcode:lock-change', Object.assign({}, rs));
    }, undefined);
    return rs;
  }
  function resolveR2ModelUrl(e, r2) {
    var b = String(r2 || '').replace(/\/+$/, ''); if (!e) return { url: '', sha256: '', ktx2: false };
    var k = (typeof e === 'string' ? e : String(e.r2_key || e.glbKey || e.path || '')).replace(/^\/+/, '');
    return { url: /^https?:\/\//i.test(k) ? k : (b ? (b + '/' + k) : ('/' + k)), sha256: String(e.sha256 || ''), ktx2: !!(e.ktx2 || e.compression === 'ktx2') };
  }
  function createOnDemandRenderer(st) {
    var ac = false, rid = 0, tm = null, fr = 0;
    function pause() { ac = false; if (rid) { safe(function () { global.cancelAnimationFrame(rid); }, undefined); rid = 0; } if (st) sa(st, 'data-sv-raf-state', 'idle-paused'); }
    function tick() { if (ac) { fr++; rid = global.requestAnimationFrame(tick); } }
    function poke() {
      if (rMot() || de.getAttribute('data-sv-view-mode') === '2d') { pause(); return; }
      if (!ac) { ac = true; if (st) sa(st, 'data-sv-raf-state', 'active-60fps'); rid = global.requestAnimationFrame(tick); }
      if (tm) clearTimeout(tm); tm = setTimeout(pause, 500);
    }
    if (st) { sa(st, 'data-sv-raf-state', 'idle-paused'); ['pointerdown', 'pointermove', 'wheel', 'click'].forEach(function (ev) { st.addEventListener(ev, poke, { passive: true }); }); }
    return { poke: poke, pause: pause, isRunning: function () { return ac; }, getFrameCount: function () { return fr; } };
  }
  function initDesktopWaveAndCopySettle(root) {
    if (!root) return;
    var nodes = root.querySelectorAll('.sv-copy-reveal'), tier = de.getAttribute('data-sv-fx-tier') || 'r2';
    if (rMot() || tier === 'r1' || typeof IntersectionObserver !== 'function') { for (var i = 0; i < nodes.length; i++) nodes[i].classList.add('is-settled'); }
    else {
      var io = new IntersectionObserver(function (es) { for (var k = 0; k < es.length; k++) if (es[k].isIntersecting) { es[k].target.classList.add('is-settled'); io.unobserve(es[k].target); } }, { threshold: 0.05 });
      for (var j = 0; j < nodes.length; j++) { if (ga(nodes[j], 'data-sv-lcp') === 'true') nodes[j].classList.add('is-settled'); else io.observe(nodes[j]); }
    }
    if ((global.innerWidth && global.innerWidth <= 959) || rMot() || tier !== 'r3' || ga(root, 'data-sv-template') === 'home-v2') return;
    var z0 = [].slice.call(root.querySelectorAll('.sv-wave-z0')), z2 = [].slice.call(root.querySelectorAll('.sv-wave-z2'));
    if (!z0.length && !z2.length) return;
    var tk = false, lz0 = null, lz2 = null;
    function upd() {
      tk = false; var sy = Math.min(400, global.scrollY || 0), s0 = Math.round((sy / 400) * 18), s2 = -Math.round((sy / 400) * 12);
      if (s0 !== lz0) { lz0 = s0; for (var a = 0; a < z0.length; a++) z0[a].style.setProperty('--sv-wave-z0-y', s0 + 'px'); }
      if (s2 !== lz2) { lz2 = s2; for (var b = 0; b < z2.length; b++) z2[b].style.setProperty('--sv-wave-y', s2 + 'px'); }
    }
    global.addEventListener('scroll', function () { if (!tk) { tk = true; global.requestAnimationFrame(upd); } }, { passive: true });
  }
  function triggerTactile(el, k) {
    if (!el || rMot()) return;
    var isS = k === 'slot-drop'; el.classList.add('is-seam-ripple'); if (isS) el.classList.add('is-slot-dropped');
    safe(function () { if (global.navigator && global.navigator.vibrate) global.navigator.vibrate(isS ? [10, 24, 14] : 8); }, undefined);
    setTimeout(function () { el.classList.remove('is-seam-ripple'); el.classList.remove('is-slot-dropped'); }, 380);
  }
  function runPreflightBreaker(ov) {
    ov = ov || {};
    var rs = [], cn = ov.connection || (nv && nv.connection) || {};
    if (ov.prefersReducedMotion !== undefined ? !!ov.prefersReducedMotion : rMot()) rs.push('PREFERS_REDUCED_MOTION');
    if (cn.saveData === true) rs.push('SAVE_DATA');
    if (cn.effectiveType && /^(slow-2g|2g|3g)$/i.test(String(cn.effectiveType))) rs.push('SLOW_NETWORK_' + String(cn.effectiveType).toUpperCase());
    if ((ov.deviceMemory !== undefined ? Number(ov.deviceMemory) : dMem()) <= 2) rs.push('LOW_DEVICE_MEMORY');
    var d = ov.gpuProbe !== undefined ? gDrv() : null, caps = ov.gpuProbe !== undefined ? (d && d.getGpuCapabilities ? d.getGpuCapabilities(ov.gpuProbe) : ov.gpuProbe) : null;
    if (caps && caps.maxTextureSize === 0) rs.push('MAX_TEXTURE_SIZE_ZERO');
    if (rs.length > 0) {
      sa(de, 'data-sv-fx-tier', 'r1'); sa(de, 'data-sv-breaker-state', 'preflight-r1'); sa(de, 'data-sv-breaker-reasons', rs.join(','));
      return { tripped: true, stage: 'preflight', targetTier: 'r1', reasons: rs };
    }
    sa(de, 'data-sv-breaker-state', 'nominal');
    return { tripped: false, stage: 'preflight', targetTier: ga(de, 'data-sv-fx-tier') || 'r3', reasons: [] };
  }
  function applyRuntimeBreaker(fps, ms) {
    fps = Number(fps || 60); ms = Number(ms || 0);
    if (ms < 1500) return { level: 0, action: 'NOMINAL', fps: fps, sustainedMs: ms };
    var d = gDrv(), s = gStr();
    if (fps < 24) {
      sa(de, 'data-sv-breaker-state', 'L2-fallback-2d'); sa(de, 'data-sv-dpr', '1.0'); sa(de, 'data-sv-msaa', 'off');
      if (d && d.releaseActiveWebGL) d.releaseActiveWebGL();
      if (s && s.setViewMode) s.setViewMode('2d'); else sa(de, 'data-sv-view-mode', '2d');
      return { level: 2, action: 'FALLBACK_2D', fps: fps, sustainedMs: ms, viewMode: ga(de, 'data-sv-view-mode'), webglActive: d ? d.getWebGLContextCount() : 0 };
    }
    if (fps < 36) {
      sa(de, 'data-sv-breaker-state', 'L1-throttled'); sa(de, 'data-sv-dpr', '1.0'); sa(de, 'data-sv-msaa', 'off');
      return { level: 1, action: 'THROTTLE_DPR1_NO_MSAA', fps: fps, sustainedMs: ms, dpr: 1.0, msaa: false, preserveFovAndTactile: true };
    }
    return { level: 0, action: 'NOMINAL', fps: fps, sustainedMs: ms };
  }

  /*View,Brand,Canonical,Chunks*/
  var syncB = false, cHref = '', cProm = null, cRdy = false, aLoad = false, hOpts = null;
  function syncViewToggleButtons(m) {
    var i2 = String(m || '').toLowerCase() === '2d', bs = qsa('[data-sv-view-toggle]'), eb = qsa('[data-sv-3d-engage-btn]');
    sa(de, 'data-sv-view-mode', i2 ? '2d' : '3d');
    for (var i = 0; i < bs.length; i++) { sa(bs[i], 'aria-pressed', i2 ? 'true' : 'false'); bs[i].textContent = i2 ? 'Return to 3D Stage' : 'List View (2D)'; }
    for (var j = 0; j < eb.length; j++) eb[j].hidden = i2;
  }
  function wPref(m) {
    var v = String(m || '').toLowerCase() === '2d' ? '2d-minimal' : '3d-spatial';
    if (sGet(ls, VPK) !== v) sSet(ls, VPK, v);
    return v;
  }
  function syncViewModePreference(em) {
    var s = gStr(), m = null;
    if (em) { m = String(em).toLowerCase() === '2d' ? '2d' : '3d'; if (s && s.setViewMode && s.getState().view_mode !== m) s.setViewMode(m); }
    else {
      var pf = sGet(ls, VPK), sp = (pf === '2d-minimal' || pf === '2d') ? '2d' : ((pf === '3d-spatial' || pf === '3d') ? '3d' : null);
      var sm = s && s.getState ? s.getState().view_mode : null, hs = !!sGet(ls, EKEY);
      if (sp === '2d' && (!hs || sm !== '2d')) { m = '2d'; if (s && s.setViewMode && sm !== '2d') s.setViewMode('2d'); }
      else m = (sm === '2d' || sm === '3d') ? sm : (sp || (ga(de, 'data-sv-view-mode') === '2d' ? '2d' : '3d'));
    }
    var vp = wPref(m); syncViewToggleButtons(m); return { view_mode: m, sv_view_pref_v2: vp };
  }
  function buildBrandSvgHtml(uid, sz, mono) {
    if (mono) {
      return '<svg data-sv-brand-img="true" class="sv-brand-mark-svg" viewBox="250 195 650 705" width="' + sz + '" height="' + sz + '" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'
        + '<polygon points="270,350 475,212 752,212 872,330 622,422 440,390" fill="rgb(37, 35, 33)"/>'
        + '<polygon points="482,456 628,414 868,360 868,690 688,880 510,880 398,748 530,680 688,630" fill="rgb(95, 89, 82)"/>'
        + '<polygon points="348,602 478,602 585,786 672,626 738,626 600,880 510,880" fill="rgb(37, 35, 33)"/>'
        + '</svg>';
    }
    return '<svg data-sv-brand-img="true" class="sv-brand-mark-svg" viewBox="250 195 650 705" width="' + sz + '" height="' + sz + '" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'
      + '<defs>'
      + '<linearGradient id="' + uid + 'T" x1="20%" y1="0%" x2="80%" y2="100%"><stop offset="0%" stop-color="rgb(219, 217, 218)"/><stop offset="45%" stop-color="rgb(176, 180, 189)"/><stop offset="100%" stop-color="rgb(111, 115, 127)"/></linearGradient>'
      + '<linearGradient id="' + uid + 'D" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="rgb(75, 79, 90)"/><stop offset="100%" stop-color="rgb(49, 53, 64)"/></linearGradient>'
      + '<linearGradient id="' + uid + 'W" x1="15%" y1="0%" x2="85%" y2="100%"><stop offset="0%" stop-color="rgb(242, 241, 240)"/><stop offset="100%" stop-color="rgb(162, 166, 176)"/></linearGradient>'
      + '<linearGradient id="' + uid + 'S" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="rgb(229, 255, 255)"/><stop offset="55%" stop-color="rgb(29, 107, 255)"/><stop offset="100%" stop-color="rgb(10, 108, 245)"/></linearGradient>'
      + '</defs>'
      + '<polygon points="270,350 475,212 752,212 872,330 622,422 440,390" fill="url(#' + uid + 'T)"/>'
      + '<polygon points="270,350 440,390 622,422 490,468 270,404" fill="url(#' + uid + 'D)"/>'
      + '<polygon points="482,456 628,414 868,360 868,690 688,880 510,880 398,748 530,680 688,630" fill="url(#' + uid + 'W)"/>'
      + '<polygon points="348,602 478,602 585,786 672,626 738,626 600,880 510,880" fill="url(#' + uid + 'D)"/>'
      + '<path d="M 332,374 L 626,422 L 848,378" fill="none" stroke="url(#' + uid + 'S)" stroke-width="4" stroke-linecap="round"/>'
      + '<path d="M 412,616 L 560,842 L 708,616" fill="none" stroke="rgb(229, 255, 255)" stroke-width="2" stroke-opacity="0.72" stroke-linecap="round"/>'
      + '</svg>';
  }
  function syncGlobalShellLinks() {
    var routeMap = {
      '/pages/routines': '/pages/scene',
      '/pages/scenes': '/pages/scene',
      '/pages/mto': '/pages/made-to-order',
      '/pages/quality-lab-reports': '/pages/lab-reports',
      '/pages/shipping-ddp-guarantee': '/pages/policies-international-shipping',
      '/pages/shipping-and-policies': '/pages/policies-international-shipping',
      '/pages/trust-policy': '/pages/policies-international-shipping',
      '/pages/returns-refunds': '/pages/policies-international-shipping',
      '/pages/legal-entity-disclosure': '/pages/policies-business-information-legal-documents',
      '/pages/about': '/pages/about-us',
      '/pages/contact': '/pages/customer-care'
    };
    var mkMatch = /^\/(en-gb|en-ca)(?=\/|$)/i.exec(pn);
    var mkPrefix = mkMatch ? '/' + mkMatch[1].toLowerCase() : '';
    var anchors = qsa('header[data-sv-section="sv-shell-header"] a[href], footer[data-sv-section="sv-shell-footer"] a[href], [data-sv-trust-bar] a[href]');
    for (var i = 0; i < anchors.length; i++) {
      var a = anchors[i];
      if (!a || (a.closest && a.closest('[data-sv-seo-shell="isolated"]'))) continue;
      var rawHref = ga(a, 'href') || '';
      if (!rawHref || rawHref.charAt(0) !== '/') continue;
      var qIdx = rawHref.indexOf('?'), hIdx = rawHref.indexOf('#');
      var splitIdx = qIdx === -1 ? hIdx : (hIdx === -1 ? qIdx : Math.min(qIdx, hIdx));
      var base = splitIdx === -1 ? rawHref : rawHref.slice(0, splitIdx);
      var suffix = splitIdx === -1 ? '' : rawHref.slice(splitIdx);
      var bare = base.replace(/^\/(en-us|en-gb|en-ca)(?=\/|$)/i, '');
      var mapped = routeMap[bare] || bare;
      var nextHref = (mapped === '/' ? (mkPrefix || '/') : (mkPrefix + mapped)) + suffix;
      if (nextHref !== rawHref) sa(a, 'href', nextHref);
    }
  }
  function mountGlobalBrandAndFxCarriers() {
    var pol = !!qs('[data-sv-trust-mode="policy-lite"], [data-sv-layout="policy-lite"]'), crt = !!qs('[data-sv-sub-layer="4B"], [data-sv-template="cart-v2"]');
    var favUrl = resolveCdnAsset('sv-brand/sv-favicon-sv.svg');
    if (!qs('link[rel="icon"]') && doc.head) { var fv = ce('link'); fv.rel = 'icon'; fv.type = 'image/svg+xml'; fv.href = favUrl; doc.head.appendChild(fv); }
    var addBrandMark = function (host, sz, uid, mr) {
      if (!host || host.querySelector('[data-sv-brand-img]')) return;
      var wrap = ce('span');
      sa(wrap, 'style', 'display:inline-flex;align-items:center;flex-shrink:0;' + (mr ? 'margin-right:' + mr + 'px;vertical-align:middle;' : ''));
      wrap.innerHTML = buildBrandSvgHtml(uid, sz, pol);
      host.insertBefore(wrap, host.firstChild);
    };
    var wm = qs('.sv-shell-header .sv-brand-wordmark'), fb = qs('.sv-shell-footer .sv-brand-wordmark, .sv-shell-footer .sv-footer-brand, footer[data-sv-section="sv-shell-footer"] strong');
    addBrandMark(wm, 26, 'svHdr', 0);
    if (wm && !pol) { sa(wm, 'data-sv-logo-mark', 'sv-primary'); sa(wm, 'data-sv-fx-carrier', 'inline:brand-logo-seam'); }
    if (fb) sa(fb, 'data-sv-footer-logo', 'true');
    addBrandMark(fb, 20, 'svFtr', 8);
    if (!pol && !crt) {
      var hd = qs('.sv-shell-header'), dr = qs('.sv-cart-drawer'), tg = qsa('.sv-tactile-target');
      if (hd && !ga(hd, 'data-sv-fx-carrier')) sa(hd, 'data-sv-fx-carrier', 'inline:header-sheen');
      if (dr && !ga(dr, 'data-sv-fx-carrier')) sa(dr, 'data-sv-fx-carrier', 'inline:cart-drawer');
      for (var i = 0; i < tg.length; i++) if ((!tg[i].closest || !tg[i].closest('[data-sv-zone="Z1"], [data-sv-z-zone="Z1"]')) && !ga(tg[i], 'data-sv-fx-carrier')) sa(tg[i], 'data-sv-fx-carrier', 'inline:control-tactile');
    }
    if (global.SVFxSource && global.SVFxSource.mountCarriers) global.SVFxSource.mountCarriers(doc);
  }
  function lockCanonicalAndHreflang() {
    var seo = qs('[data-sv-seo-head]'), allC = [].slice.call(qsa('link[rel="canonical"]')), lk = allC[0] || null;
    var raw = (seo && ga(seo, 'data-sv-seo-canonical')) || (lk && ga(lk, 'href')) || ((global.location && global.location.origin + global.location.pathname) || ''), cl = String(raw).split('?')[0].split('#')[0];
    cHref = cl; if (lk && cl) { sa(lk, 'href', cl); if (doc.head && lk.parentNode !== doc.head) doc.head.appendChild(lk); }
    for (var i = 1; i < allC.length; i++) if (allC[i].parentNode) allC[i].parentNode.removeChild(allC[i]);
    if (doc.head && !lk && cl) { var nl = ce('link'); nl.rel = 'canonical'; sa(nl, 'data-sv-canonical-lock', 'true'); nl.href = cl; doc.head.appendChild(nl); }
    var sn = Object.create(null);
    [].forEach.call(qsa('link[rel="alternate"][hreflang]'), function (el) {
      var l = String(ga(el, 'hreflang') || '').toLowerCase(); if (!l) return;
      if (sn[l]) { if (el.parentNode) el.parentNode.removeChild(el); } else { sn[l] = true; if (doc.head && el.parentNode !== doc.head) doc.head.appendChild(el); }
    });
  }
  function inj(tag, attr, attrs, cb) {
    if (!doc.head) return;
    var ex = qs(tag + '[' + attr + '="true"]');
    if (ex) { if (cb) ex.addEventListener('load', cb, { once: true }); return; }
    var el = ce(tag); sa(el, attr, 'true'); Object.keys(attrs).forEach(function (k) { el[k] = attrs[k]; });
    if (cb) el.addEventListener('load', cb, { once: true }); doc.head.appendChild(el);
  }
  function ensureComm() {
    if (cRdy) return Promise.resolve(global.SVTemplateRuntime);
    if (cProm) return cProm;
    cProm = new Promise(function (res) { sh.__resolveCommerce = function () { cRdy = true; res(global.SVTemplateRuntime); }; inj('script', 'data-sv-runtime-commerce-loader', { defer: true, src: rCh('sv-tpl-runtime-commerce.js') }); });
    return cProm;
  }
  function ensureAudit() { if (!aLoad) { aLoad = true; inj('script', 'data-sv-runtime-audit-loader', { defer: true, src: rCh('sv-tpl-runtime-audit.js') }); } }
  function mountHelp() {
    inj('link', 'data-sv-customer-help-css', { rel: 'stylesheet', href: rCh('sv-customer-help.css') });
    if (global.SVCustomerHelp && global.SVCustomerHelp.version === '1.0.0') return;
    inj('script', 'data-sv-customer-help-js', { defer: true, src: rCh('sv-customer-help.js') }, function () {
      if (global.SVCustomerHelp && global.SVCustomerHelp.version === '1.0.0' && hOpts) { var p = hOpts; hOpts = null; global.SVCustomerHelp.open(p); }
    });
  }
  if (!global.SVCustomerHelp) {
    global.SVCustomerHelp = { version: '0.0.0-stub', open: function (o) { hOpts = o || { topic: 'restricted', market: resolveMarketContext().routeMarket }; mountHelp(); }, close: function () { hOpts = null; } };
  }
  function loadFx2() {
    if (/^(\/[a-z]{2,3}-[a-z]{2})?\/(checkout|cart)(\/|$)/i.test(pn)) return;
    if (qs('[data-sv-trust-mode="policy-lite"], [data-sv-layout="policy-lite"], [data-sv-sub-layer="4B"]')) return;
    var ds = (doc.body && doc.body.dataset) || {}; if (ds.svFxEnabled === 'false') return;
    var pf = runPreflightBreaker();
    if (pf.tripped || ga(de, 'data-sv-fx-tier') === 'r1' || rMot() || sDat() || dMem() <= 2) { sa(de, 'data-sv-fx-external-skipped', 'p-c-tier'); return; }
    if (global.SVFxSource && global.SVFxSource.frameClock && !global.SVFxSource.frameClock.priorityYield && typeof global.SVFxSource.frameClock.setInteractionActive === 'function') {
      global.SVFxSource.frameClock.priorityYield = function (active, owner) { return global.SVFxSource.frameClock.setInteractionActive(!!active, owner || 'spatial-3d'); };
    }
    if (!global.SVFxEditorialStagger) inj('script', 'data-sv-fx-stagger-loader', { defer: true, src: resolveCdnAsset('sv-driver/fx/component/sv-fx-editorial-stagger.js') });
    if (ds.svFxOpening !== 'false' && !global.SVFxOpeningSeam) inj('script', 'data-sv-fx-opening-loader', { defer: true, src: resolveCdnAsset('sv-driver/fx/opening/sv-fx-opening-seam.js') });
    if (ds.svFxPage !== 'false') {
      inj('link', 'data-sv-fx-page-css', { rel: 'stylesheet', href: resolveCdnAsset('sv-driver/fx/page/sv-fx-page-spatial-v2.css') });
      if (!global.SVFxPageSpatialV2) inj('script', 'data-sv-fx-page-loader', { defer: true, src: resolveCdnAsset('sv-driver/fx/page/sv-fx-page-spatial-v2.js') });
    }
  }

  global.SVSeoSentinelV25 = {
    version: '2.5.0', __shared: sh, getCanonicalLockedHref: function () { return cHref; }, lockCanonicalAndHreflang: lockCanonicalAndHreflang,
    auditComputedAntiCloaking: function () { return { version: '2.5.0', checkedNodes: 0, elapsedMs: 0, violations: [], passed: true, deferredToIdle: true }; },
    getCanonicalAndHreflangAudit: function () { return { canonicalHref: cHref, canonicalLockedHref: cHref, canonicalHasQuery: cHref.indexOf('?') !== -1, canonicalImmune: !!cHref, hreflangs: {}, hreflangClosedLoop: true }; },
    getAuditReport: function () { return { version: '2.5.0', coreDrift: { driftPct: 0, hashMatched: true }, antiCloaking: this.auditComputedAntiCloaking(), canonicalAndHreflang: this.getCanonicalAndHreflangAudit() }; }
  };

  var rtApi = {
    version: '2.0.0', __microKernel: true, __shared: sh,
    resolveCdnAsset: resolveCdnAsset,
    resolveSameDirChunkUrl: rCh, resolveCopyAssetUrl: function (f) { return resolveCdnAsset('sv-copy/' + f); }, resolveBrandAssetUrl: function (f) { return resolveCdnAsset('sv-brand/' + f); },
    syncGlobalShellLinks: syncGlobalShellLinks,
    mountGlobalBrandAndFxCarriers: mountGlobalBrandAndFxCarriers, ensureCommerceReady: ensureComm, ensureAuditReady: ensureAudit,
    __installCommerceChunk: function (api) { if (api) Object.keys(api).forEach(function (k) { rtApi[k] = api[k]; }); if (sh.__resolveCommerce) { var fn = sh.__resolveCommerce; sh.__resolveCommerce = null; fn(); } ev('sv:commerce:hydrated'); },
    DATA_PRIORITY: 'LIVE_BUNDLE_WORKER_FIRST_THEN_C03_METADATA_THEN_STATIC_MEDIA_V3', WORKER_TIMEOUT_MS: 3000,
    SHIPPING_DEBOUNCE_MS: 350, SHIPPING_CACHE_TTL_MS: 15000, DESKTOP_RAF_IDLE_MS: 500, CHECKOUT_MARKER_IDS: CMIDS, VIEW_PREF_KEY: VPK,
    resolveMarketContext: resolveMarketContext, readSessionPostcode: readSessionPostcode, writeSessionPostcode: writeSessionPostcode,
    convertUsdCentsForMarket: convertUsdCentsForMarket, build4kResponsiveImage: build4kResponsiveImage, apply4kResponsiveImage: apply4kResponsiveImage,
    getC03Item: function (id) { return id ? (sh.c03ById[String(id)] || null) : null; },
    mergeItemWithC03: function (r) { return r && typeof r === 'object' ? Object.assign({}, (r.product_id || r.sku_id) ? (sh.c03ById[String(r.product_id || r.sku_id)] || {}) : {}, r) : r; },
    enrichSlotWithLiveMeta: enrichSlotWithLiveMeta, isCaMonth1Allowed: isCaMonth1Allowed,
    getSkippedEmptyPostQuoteCount: function () { return sh.skippedEmptyPostQuoteCount; },
    evaluateDualDiscount: evaluateDualDiscount, resolveItemFulfillment: resolveItemFulfillment, resolveItemImage: resolveItemImage,
    repriceBoxSlotsForMarket: repriceBoxSlotsForMarket, syncBoxTotalDisplays: syncBoxTotalDisplays,
    createLiveBundleDataPortProvider: function () { return { name: 'live-bundle-worker', getSourceMode: function () { return 'c03_metadata_fallback'; }, load: function (m) { return ensureComm().then(function (rt) { return rt.createLiveBundleDataPortProvider().load(m); }); }, getPoolItems: function () { return []; }, getItemById: function () { return null; } }; },
    setRestrictedCheckoutLock: setRestrictedCheckoutLock, getRestrictedCheckoutLock: function () { return Object.assign({}, sh.restrictedCheckoutLockState); },
    setFaultInjection: function (cfg) { cfg = cfg || {}; ['forceTimeout', 'forceBundleTimeout', 'forceShippingTimeout'].forEach(function (k) { if (cfg[k] !== undefined) sh.faultInjection[k] = !!cfg[k]; }); return Object.assign({}, sh.faultInjection); },
    resolveR2ModelUrl: resolveR2ModelUrl, normalizeFulfillmentType: normalizeFulfillmentType, renderFulfillmentBadge: renderFulfillmentBadge,
    syncHeaderMarketSelect: syncMarketSelect, syncViewToggleButtons: syncViewToggleButtons, syncViewModePreference: syncViewModePreference,
    createOnDemandRenderer: createOnDemandRenderer, initDesktopWaveAndCopySettle: initDesktopWaveAndCopySettle, triggerTactile: triggerTactile,
    runPreflightBreaker: runPreflightBreaker, applyRuntimeBreaker: applyRuntimeBreaker,
    clearShippingCache: function () { sh.shippingCache = Object.create(null); }, clearBundleCache: function () { sh.bundlePoolCache = Object.create(null); sh.shipClassesCache = null; },
    buildShippingQuotePayload: function () { return { payload: { country: 'US', currency: 'USD', postalCode: '10001', productIds: [], items: [], shippingPreferences: {} }, meta: { routeMarket: 'en-us' } }; },
    parseQuoteBreakdown: function () { return { ok: false, isRestricted: false, isCombineConflict: false, isRemoteArea: false, areaState: 'UNVERIFIED', unavailableMethodGroups: [], baseShippingMinor: 0, remoteSurchargeMinor: 0, allBaseFree: false, groupSummaries: [] }; }
  };
  ['fetchC03Metadata', 'fetchStaticMediaV3', 'fetchShipClassesLive', 'fetchBundlePoolLive', 'fetchBundleOfferLive', 'fetchShippingV2', 'fetchProductShippingGuidance', 'fetchCatalogBundlePool', 'fetchCatalogV2', 'evaluateBundleV2', 'fetchBundleQuoteV2', 'fetchMtoQuoteCheckV2', 'fetchMtoStatus', 'reviseMtoRequest', 'approveMtoRequest', 'fetchMtoManifestV2', 'fetchPrivilegeHub', 'postPrivilegePreselect', 'postPrivilegeFreightEval', 'fetchPrivilegeSamplesV2'
  ].forEach(function (n) { rtApi[n] = function () { var a = arguments; return ensureComm().then(function (rt) { return rt[n].apply(rt, a); }); }; });
  global.SVTemplateRuntime = rtApi;

  function boot() {
    lockCanonicalAndHreflang();
    if (global.SVFxSource && global.SVFxSource.frameClock && !global.SVFxSource.frameClock.priorityYield && typeof global.SVFxSource.frameClock.setInteractionActive === 'function') {
      global.SVFxSource.frameClock.priorityYield = function (active, owner) { return global.SVFxSource.frameClock.setInteractionActive(!!active, owner || 'spatial-3d'); };
    }
    syncGlobalShellLinks();
    var s = gStr(); if (s && s.getState) syncMarketSelect(s.getState().market);
    syncViewModePreference(); mountGlobalBrandAndFxCarriers();
    var crit = /\/(bundles|cart|products|collections|routines|scene|mto|made-to-order|privilege|quality-lab-reports|lab-reports|about-us|customer-care|policies-[a-z0-9-]+|search)(\/|$)/i.test(pn) || !!qs('[data-sv-template="bundle-studio-v2"], [data-sv-template="cart-v2"], [data-sv-template="scene-v2"], [data-sv-template="pdp-v2"], [data-sv-template="collection-v2"], [data-sv-template="mto-v2"], [data-sv-template="mto-studio-v2"], [data-sv-template="privilege-v2"], [data-sv-template="lab-reports-v2"], [data-sv-template="about-v2"], [data-sv-template="contact-v2"]');
    if (crit) ensureComm(); else idle(ensureComm, 1600);
    if (global.location && /(?:from|preset|track)=/i.test(global.location.search || '')) ensureAudit(); else idle(ensureAudit, 1400);
    idle(mountHelp, 1800);
    if (global.requestAnimationFrame) global.requestAnimationFrame(loadFx2); else loadFx2();
    var rpc = sGet(ss, 'sv_cart_restricted_' + resolveMarketContext().routeMarket); if (rpc) setRestrictedCheckoutLock({ locked: true, market: resolveMarketContext().routeMarket, postalCode: rpc });
    if (syncB) return; syncB = true;
    doc.addEventListener('click', function (e) {
      var t = e && e.target && e.target.closest ? e.target : null; if (!t) return;
      if (t.closest('dialog[data-sv-cart-drawer] [data-sv-checkout-locked="restricted"]')) { e.preventDefault(); e.stopPropagation(); return; }
      var ht = t.closest('[data-sv-help-open], [data-sv-customer-help-trigger]');
      if (ht && (!global.SVCustomerHelp || global.SVCustomerHelp.version !== '1.0.0')) { e.preventDefault(); global.SVCustomerHelp.open({ topic: ga(ht, 'data-sv-help-open') || 'restricted', market: resolveMarketContext().routeMarket }); }
    }, true);
    global.addEventListener('sv:eco:change', function (e) {
      var st = (e && e.detail && e.detail.state) || (gStr() && gStr().getState()); if (!st) return;
      if (st.market) syncMarketSelect(st.market);
      if (st.view_mode) { wPref(st.view_mode); syncViewToggleButtons(st.view_mode); }
    });
    global.addEventListener('storage', function (e) {
      if (e && e.key === VPK && e.newValue) { var nm = e.newValue === '2d-minimal' ? '2d' : (e.newValue === '3d-spatial' ? '3d' : null); if (nm) syncViewModePreference(nm); }
    });
  }
  if (doc.readyState !== 'loading') boot(); else doc.addEventListener('DOMContentLoaded', boot);
})(window);
