/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 2 Slice 1.5: Template Runtime Helper
 * Path: web/public/sv-templates/sv-tpl-runtime.js
 * Zero edits to 18 frozen Stage 1 bedrock files. Provides:
 *   1. Shipping v2 GET /v2/shipping/quote w/ 300ms debounce + 15s session cache
 *   2. Catalog v2 GET /v2/catalog/items?market=&pool=
 *   3. Bundle v2 explicit POST /v2/bundle/quote
 *   4. Desktop 1440px+ r3 4-plane Z-wave & on-demand RAF (500ms idle auto-pause)
 *   5. Mobile 375px tactile physics, Android/iOS haptics & dual-stage circuit
 *      breaker (Preflight + Runtime L1 <36fps/1500ms + Runtime L2 <24fps/1500ms)
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;
  if (global.SVTemplateRuntime && global.SVTemplateRuntime.version === '1.7.0') return;

  var SHIPPING_DEBOUNCE_MS = 300;
  var SHIPPING_CACHE_TTL_MS = 15000;
  var DESKTOP_RAF_IDLE_MS = 500;

  var CHECKOUT_MARKER_IDS = {
    regAir: '16077757929307287092261170',
    mtoAir: '16077757944442684737921170',
    combine: '16077757954209037718031170',
    hd: '16077757961400088037741170',
    matson: '16077757970738622012191170'
  };

  var MARKET_TO_COUNTRY = { 'en-us': 'US', 'en-gb': 'GB', 'en-ca': 'CA' };
  var MARKET_TO_CURRENCY = { 'en-us': 'USD', 'en-gb': 'GBP', 'en-ca': 'CAD' };

  var shippingCache = Object.create(null);
  var shippingTimer = null;
  var shippingWaiters = [];
  var shippingInFlightKey = '';
  var shippingInFlightPromise = null;

  function safe(fn, fallback) {
    try { return fn(); } catch (e) { return fallback; }
  }

  function prefersReducedMotion() {
    return safe(function () {
      return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }, false);
  }

  function isMobileViewport() {
    return !!(global.innerWidth && global.innerWidth <= 959);
  }

  function getDriver() {
    return global.SVDriver || (global.SpaceVanta && global.SpaceVanta.driver) || null;
  }

  function getStore() {
    return global.SVEcoStore || (global.SpaceVanta && global.SpaceVanta.ecoStore) || null;
  }

  /* --------------------------------------------------------------------------
   * 0. Global Header Market Select Sync (without touching frozen header HTML)
   * -------------------------------------------------------------------------- */
  function syncHeaderMarketSelect(market) {
    var m = String(market || 'en-us').toLowerCase();
    var selects = document.querySelectorAll('[data-sv-market-select], header select');
    Array.prototype.forEach.call(selects, function (sel) {
      if (!sel || sel.tagName !== 'SELECT') return;
      var matched = Array.prototype.some.call(sel.options || [], function (opt) {
        return String(opt.value || '').toLowerCase() === m;
      });
      if (matched && sel.value !== m) {
        sel.value = m;
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 0b. 4th Fulfillment Tag Helper (Air Only + Regular / MTO · 7-Day / Bespoke)
   * -------------------------------------------------------------------------- */
  function normalizeFulfillmentType(raw) {
    var v = String(raw || 'regular').toLowerCase().replace(/[\s-]+/g, '_');
    if (v === 'air_only' || v === 'aironly' || v === 'special') return 'air_only';
    if (v === 'mto_bespoke' || v === 'bespoke') return 'mto_bespoke';
    if (v === 'mto_express' || v === 'mto' || v === 'on_demand' || v === 'ondemand') return 'mto_express';
    return 'regular';
  }

  function renderFulfillmentBadge(rawType) {
    var ft = normalizeFulfillmentType(rawType);
    var span = document.createElement('span');
    span.setAttribute('data-sv-fulfillment-badge', ft);
    if (ft === 'air_only') {
      span.className = 'sv-fulfillment-tag sv-fulfillment-tag--air-only';
      span.title = 'Ships independently by Air DDP';
      span.textContent = 'Air Only';
    } else if (ft === 'mto_bespoke') {
      span.className = 'sv-fulfillment-tag sv-fulfillment-tag--mto-bespoke';
      span.title = '30-45d Sea DDP · $0 Deposit Quote';
      span.innerHTML = '<span translate="no" class="notranslate">MTO</span> · Bespoke';
    } else if (ft === 'mto_express') {
      span.className = 'sv-fulfillment-tag sv-fulfillment-tag--mto-express';
      span.title = 'Made to order · Ships in box';
      span.innerHTML = '<span translate="no" class="notranslate">MTO</span> · 7-Day';
    } else {
      span.className = 'sv-fulfillment-tag sv-fulfillment-tag--regular';
      span.title = 'Ships in 1-3 days';
      span.textContent = 'Regular';
    }
    return span;
  }

  /* --------------------------------------------------------------------------
   * 1. Shipping R46 Adapter: POST /quote (nested groups) + GET /v2/shipping/quote
   *    fallback + GET /product-shipping-guidance (300ms debounce + 15s cache)
   * -------------------------------------------------------------------------- */
  function hideDynamicShipping() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-sv-shipping-dynamic]'), function (el) {
      el.hidden = true;
    });
  }

  function renderDynamicShipping(data) {
    var nodes = document.querySelectorAll('[data-sv-shipping-dynamic]');
    if (!data || typeof data !== 'object' || (data.ddp_included !== true && data.dutiesTaxesIncluded !== true)) {
      hideDynamicShipping();
      return;
    }
    var s = getStore();
    var market = s ? s.getState().market : 'en-us';
    var fmt = function (minor) { return s ? s.formatMoney(minor, market) : ''; };
    var eta = data.eta_regular_days || data.etaText || '';
    var seaPromo = data.bundle_sea_promo || data.bundleSeaPromo || null;

    Array.prototype.forEach.call(nodes, function (el) {
      var slotType = el.getAttribute('data-sv-shipping-dynamic');
      if (slotType === 'ddp-eta' && eta) {
        var isTopbar = !!(el.closest && el.closest('.sv-ddp-topbar'));
        el.textContent = isTopbar ? (' · Est. ' + eta + ' days') : ('DDP Tax-Included · Est. ' + eta + ' days');
        el.hidden = false;
      } else if (slotType === 'fsp-track' && typeof data.free_sea_threshold_minor === 'number') {
        var summary = s ? s.getBoxSummary() : { subtotal_minor: 0 };
        var ratio = Math.min(1, Math.max(0, summary.subtotal_minor / Math.max(1, data.free_sea_threshold_minor)));
        var fill = el.querySelector('.sv-fsp-fill');
        var label = el.querySelector('[data-sv-fsp-label]');
        if (fill) fill.style.transform = 'scaleX(' + ratio.toFixed(3) + ')';
        if (label) {
          var rem = Math.max(0, data.free_sea_threshold_minor - summary.subtotal_minor);
          label.textContent = rem === 0 ? 'Free Sea DDP unlocked' : ('Add ' + fmt(rem) + ' more for Free Sea DDP');
        }
        el.hidden = false;
      } else if (slotType === 'air-copay' && typeof data.air_copay_minor === 'number') {
        el.textContent = 'Optional Air Upgrade: +' + fmt(data.air_copay_minor);
        el.hidden = false;
      } else if (slotType === 'bundle-sea-promo') {
        /* Strictly dynamic: render ONLY when Worker returns active promo fields; never hardcode thresholds */
        if (seaPromo && seaPromo.active === true && (seaPromo.label || typeof seaPromo.credit_minor === 'number' || seaPromo.free_base_sea === true)) {
          var promoText = seaPromo.label || (seaPromo.free_base_sea ? 'Bundle Sea Freight Credit: Free Base Sea DDP applied' : ('Bundle Sea Freight Credit: -' + fmt(seaPromo.credit_minor)));
          el.textContent = promoText;
          el.hidden = false;
        } else {
          el.hidden = true;
        }
      } else {
        el.hidden = true;
      }
    });
  }

  function buildR46QuotePayload(opts) {
    opts = opts || {};
    var s = getStore();
    var st = s ? s.getState() : { market: 'en-us', slots: [] };
    var market = String(opts.market || st.market || 'en-us').toLowerCase();
    var slots = Array.isArray(opts.items) ? opts.items : (Array.isArray(st.slots) ? st.slots : []);
    var groups = { regular: [], special: [], onDemand: [] };

    slots.forEach(function (it) {
      var ft = normalizeFulfillmentType(it.fulfillment_type || it.fulfillmentType);
      var entry = {
        skuId: it.sku_id || it.skuId || 'SV-ITEM',
        qty: Number(it.qty || 1),
        unitPriceMinor: Number(it.price_minor || it.unitPriceCents || 0),
        bundleEligible: it.bundle_eligible !== false
      };
      if (ft === 'air_only') groups.special.push(entry);
      else if (ft === 'mto_express' || ft === 'mto_bespoke') groups.onDemand.push(entry);
      else groups.regular.push(entry);
    });

    return {
      country: opts.country || MARKET_TO_COUNTRY[market] || 'US',
      currency: opts.currency || MARKET_TO_CURRENCY[market] || 'USD',
      groups: groups,
      markers: Array.isArray(opts.markers) ? opts.markers : []
    };
  }

  function executeShippingFetch(key, query, opts) {
    var d = getDriver();
    var s = getStore();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', cached: false });

    var hit = shippingCache[key];
    if (hit && (Date.now() - hit.ts) < SHIPPING_CACHE_TTL_MS && !(opts && opts.bypassCache)) {
      if (s) s.setShippingQuote(hit.data);
      renderDynamicShipping(hit.data);
      return Promise.resolve({ ok: true, data: hit.data, cached: true });
    }
    if (shippingInFlightPromise && shippingInFlightKey === key) {
      return shippingInFlightPromise;
    }

    var protocol = (opts && opts.protocol) || 'auto';
    var r46Payload = buildR46QuotePayload(opts);

    function callLegacyGet() {
      return d.fetchWorker('shipping', '/v2/shipping/quote', {
        method: 'GET',
        query: query
      });
    }

    function callR46Post() {
      return d.fetchWorker('shipping', '/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: r46Payload
      });
    }

    shippingInFlightKey = key;
    var reqPromise = protocol === 'r46'
      ? callR46Post()
      : (protocol === 'legacy'
        ? callLegacyGet()
        : callR46Post().then(function (r) {
          if (r && r.ok && r.data && (r.data.ddp_included === true || r.data.dutiesTaxesIncluded === true)) return r;
          return callLegacyGet();
        }));

    shippingInFlightPromise = reqPromise.then(function (res) {
      shippingInFlightPromise = null;
      shippingInFlightKey = '';
      if (!res || !res.ok || !res.data || (res.data.ddp_included !== true && res.data.dutiesTaxesIncluded !== true)) {
        if (s) s.setShippingQuote(null);
        hideDynamicShipping();
        return { ok: false, reason: (res && res.reason) || 'EMPTY_PAYLOAD', cached: false };
      }
      shippingCache[key] = { ts: Date.now(), data: res.data };
      if (s) s.setShippingQuote(res.data);
      renderDynamicShipping(res.data);
      return { ok: true, data: res.data, cached: false };
    }).catch(function () {
      shippingInFlightPromise = null;
      shippingInFlightKey = '';
      if (s) s.setShippingQuote(null);
      hideDynamicShipping();
      return { ok: false, reason: 'TIMEOUT_3000MS', cached: false };
    });
    return shippingInFlightPromise;
  }

  function fetchShippingV2(opts) {
    opts = opts || {};
    var s = getStore();
    var st = s ? s.getState() : { market: 'en-us' };
    var summary = s ? s.getBoxSummary() : { subtotal_minor: 0, has_mto_express: false };
    var query = {
      market: opts.market || st.market,
      pre_discount_minor: opts.pre_discount_minor !== undefined ? opts.pre_discount_minor : summary.subtotal_minor,
      has_mto_express: summary.has_mto_express ? 'true' : 'false',
      has_mto_bespoke: 'false'
    };
    var markerSig = Array.isArray(opts.markers) ? opts.markers.join(',') : '';
    var key = query.market + '|' + query.pre_discount_minor + '|' + query.has_mto_express + '|' + markerSig;

    var hit = shippingCache[key];
    if (hit && (Date.now() - hit.ts) < SHIPPING_CACHE_TTL_MS && !opts.bypassCache) {
      if (s) s.setShippingQuote(hit.data);
      renderDynamicShipping(hit.data);
      return Promise.resolve({ ok: true, data: hit.data, cached: true });
    }

    var debounceMs = opts.immediate ? 0 : SHIPPING_DEBOUNCE_MS;
    return new Promise(function (resolve) {
      shippingWaiters.push(resolve);
      if (shippingTimer) clearTimeout(shippingTimer);
      shippingTimer = setTimeout(function () {
        shippingTimer = null;
        var waiters = shippingWaiters.slice();
        shippingWaiters = [];
        executeShippingFetch(key, query, opts).then(function (result) {
          waiters.forEach(function (w) { w(result); });
        });
      }, debounceMs);
    });
  }

  function fetchProductShippingGuidance(country, productIds) {
    var d = getDriver();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    var ids = Array.isArray(productIds) ? productIds.join(',') : String(productIds || '');
    return d.fetchWorker('shipping', '/product-shipping-guidance', {
      method: 'GET',
      query: { country: String(country || 'US').toUpperCase(), productIds: ids }
    });
  }

  /* --------------------------------------------------------------------------
   * 2. Catalog / Bundle / Promotion (Privilege) / MTO-Status Real Route Adapters
   * -------------------------------------------------------------------------- */
  function normalizeCatalogItem(raw) {
    if (!raw || typeof raw !== 'object') return raw;
    var ft = normalizeFulfillmentType(raw.fulfillment_type || raw.fulfillmentType || (raw.eligibleFlags && raw.eligibleFlags.airOnly ? 'air_only' : 'regular'));
    return {
      sku_id: raw.sku_id || raw.skuId || '',
      title: raw.title || '',
      pool_number: Number(raw.pool_number || raw.pool || 4),
      fulfillment_type: ft,
      bundle_eligible: raw.bundle_eligible !== undefined ? !!raw.bundle_eligible : !(raw.eligibleFlags && raw.eligibleFlags.bundleEligible === false),
      price_minor: Number(raw.price_minor !== undefined ? raw.price_minor : (raw.unitPriceCents || 0)),
      glb_key: raw.glb_key || raw.glbKey || '',
      lab_report_ref: raw.lab_report_ref || raw.labReportRef || '',
      dietary: Array.isArray(raw.dietary) ? raw.dietary : []
    };
  }

  function fetchCatalogBundlePool(market, season) {
    var d = getDriver();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    var q = { market: String(market || 'en-us') };
    if (season) q.season = String(season);
    return d.fetchWorker('catalog', '/catalog/bundle-pool', { method: 'GET', query: q }).then(function (res) {
      if (res && res.ok && res.data && Array.isArray(res.data.items)) {
        res.data.items = res.data.items.map(normalizeCatalogItem);
      }
      return res;
    });
  }

  function fetchCatalogScenes(market, slug) {
    var d = getDriver();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    var path = slug ? ('/catalog/scenes/' + encodeURIComponent(String(slug))) : '/catalog/scenes';
    return d.fetchWorker('catalog', path, { method: 'GET', query: { market: String(market || 'en-us') } });
  }

  function fetchCatalogMtoSlots() {
    var d = getDriver();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    return d.fetchWorker('catalog', '/catalog/mto-slots', { method: 'GET' });
  }

  function fetchCatalogLabReports() {
    var d = getDriver();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    return d.fetchWorker('catalog', '/catalog/lab-reports', { method: 'GET' });
  }

  function fetchCatalogV2(market, pool, season) {
    var d = getDriver();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    var q = { market: String(market || 'en-us') };
    if (pool && pool !== 'all') q.pool = String(pool);
    return fetchCatalogBundlePool(market, season).then(function (res) {
      if (res && res.ok && res.data && Array.isArray(res.data.items)) return res;
      return d.fetchWorker('catalog', '/v2/catalog/items', { method: 'GET', query: q }).then(function (leg) {
        if (leg && leg.ok && leg.data && Array.isArray(leg.data.items)) {
          leg.data.items = leg.data.items.map(normalizeCatalogItem);
        }
        return leg;
      });
    });
  }

  function evaluateBundleV2(payload) {
    var d = getDriver();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    var body = Object.assign({ mode: 'bundle_standalone' }, payload || {});
    return d.fetchWorker('bundle', '/bundle/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: body
    }).then(function (res) {
      if (res && res.ok && res.data) return res;
      return d.fetchWorker('bundle', '/v2/bundle/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: body
      });
    });
  }

  function fetchBundleQuoteV2(payload) {
    return evaluateBundleV2(payload);
  }

  function fetchMtoQuoteCheckV2(payload) {
    var d = getDriver();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    return d.fetchWorker('mto', '/v2/mto/quote-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: payload || {}
    });
  }

  function fetchMtoStatus(reqId) {
    var d = getDriver();
    if (!d || !reqId) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    return d.fetchWorker('mto', '/api/mto/' + encodeURIComponent(String(reqId)), { method: 'GET' });
  }

  function reviseMtoRequest(reqId, payload) {
    var d = getDriver();
    if (!d || !reqId) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    return d.fetchWorker('mto', '/api/mto/' + encodeURIComponent(String(reqId)) + '/revise', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: payload || {}
    });
  }

  function approveMtoRequest(reqId, payload) {
    var d = getDriver();
    if (!d || !reqId) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    return d.fetchWorker('mto', '/api/mto/' + encodeURIComponent(String(reqId)) + '/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: payload || {}
    });
  }

  function fetchMtoManifestV2(modelId) {
    var d = getDriver();
    if (!d) return Promise.resolve({ ok: false, deferred: true, reason: 'NO_DRIVER', data: null });
    return d.fetchWorker('mto', '/v2/mto-model/manifest', {
      method: 'GET',
      query: modelId ? { model_id: String(modelId) } : {}
    }).then(function (res) {
      if (!res || !res.ok) return { ok: false, deferred: true, reason: (res && res.reason) || 'DEFERRED', data: null };
      return res;
    }).catch(function () {
      return { ok: false, deferred: true, reason: 'DEFERRED_TIMEOUT', data: null };
    });
  }

  function fetchPrivilegeHub(market, season) {
    var d = getDriver();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    var q = { market: String(market || 'en-us') };
    if (season) q.season = String(season);
    return d.fetchWorker('privilege', '/privilege/hub', { method: 'GET', query: q });
  }

  function postPrivilegePreselect(payload) {
    var d = getDriver();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    return d.fetchWorker('privilege', '/privilege/preselect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: payload || {}
    });
  }

  function postPrivilegeFreightEval(payload) {
    var d = getDriver();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    return d.fetchWorker('privilege', '/privilege/freight-eval', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: payload || {}
    });
  }

  function fetchPrivilegeSamplesV2(market, season) {
    var d = getDriver();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    return fetchPrivilegeHub(market, season).then(function (res) {
      if (res && res.ok && res.data && (Array.isArray(res.data.samples) || Array.isArray(res.data.tastingSlots))) {
        if (!res.data.samples && Array.isArray(res.data.tastingSlots)) {
          res.data.samples = res.data.tastingSlots;
        }
        return res;
      }
      return d.fetchWorker('privilege', '/v2/privilege/samples', {
        method: 'GET',
        query: { market: String(market || 'en-us') }
      });
    });
  }

  /* --------------------------------------------------------------------------
   * 2b. R2 Model Manifest Dynamic Key Resolver (Bucket-Root + sv-model/* + P3 KTX2)
   * -------------------------------------------------------------------------- */
  function resolveR2ModelUrl(manifestEntry, r2BaseUrl) {
    var base = String(r2BaseUrl || '').replace(/\/+$/, '');
    if (!manifestEntry) return { url: '', sha256: '', ktx2: false };
    var key = typeof manifestEntry === 'string'
      ? manifestEntry
      : String(manifestEntry.r2_key || manifestEntry.glbKey || manifestEntry.path || '');
    key = key.replace(/^\/+/, '');
    if (/^https?:\/\//i.test(key)) {
      return {
        url: key,
        sha256: String((manifestEntry && manifestEntry.sha256) || ''),
        ktx2: !!(manifestEntry && (manifestEntry.ktx2 || manifestEntry.compression === 'ktx2'))
      };
    }
    return {
      url: base ? (base + '/' + key) : ('/' + key),
      sha256: String((manifestEntry && manifestEntry.sha256) || ''),
      ktx2: !!(manifestEntry && (manifestEntry.ktx2 || manifestEntry.compression === 'ktx2'))
    };
  }

  /* --------------------------------------------------------------------------
   * 3. Desktop r3 4-Plane Z-Wave & On-Demand RAF (Auto-Pause 500ms after Idle)
   * -------------------------------------------------------------------------- */
  function createOnDemandRenderer(stageEl) {
    var active = false;
    var rafId = 0;
    var idleTimer = null;
    var frameCount = 0;

    function pauseNow() {
      active = false;
      if (rafId) {
        safe(function () { global.cancelAnimationFrame(rafId); }, undefined);
        rafId = 0;
      }
      if (stageEl) stageEl.setAttribute('data-sv-raf-state', 'idle-paused');
    }

    function tick() {
      if (!active) return;
      frameCount++;
      rafId = global.requestAnimationFrame(tick);
    }

    function poke() {
      if (prefersReducedMotion() || document.documentElement.getAttribute('data-sv-view-mode') === '2d') {
        pauseNow();
        return;
      }
      if (!active) {
        active = true;
        if (stageEl) stageEl.setAttribute('data-sv-raf-state', 'active-60fps');
        rafId = global.requestAnimationFrame(tick);
      }
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(pauseNow, DESKTOP_RAF_IDLE_MS);
    }

    if (stageEl) {
      stageEl.setAttribute('data-sv-raf-state', 'idle-paused');
      ['pointerdown', 'pointermove', 'wheel', 'click'].forEach(function (ev) {
        stageEl.addEventListener(ev, poke, { passive: true });
      });
    }

    return {
      poke: poke,
      pause: pauseNow,
      isRunning: function () { return active; },
      getFrameCount: function () { return frameCount; }
    };
  }

  function initDesktopWaveAndCopySettle(rootEl) {
    if (!rootEl) return;
    /* Settle all .sv-copy-reveal elements cleanly to transform: none once revealed */
    var copyNodes = rootEl.querySelectorAll('.sv-copy-reveal');
    var tier = document.documentElement.getAttribute('data-sv-fx-tier') || 'r2';
    if (prefersReducedMotion() || tier === 'r1' || typeof IntersectionObserver !== 'function') {
      Array.prototype.forEach.call(copyNodes, function (n) { n.classList.add('is-settled'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-settled');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.05 });
      Array.prototype.forEach.call(copyNodes, function (n) {
        if (n.getAttribute('data-sv-lcp') === 'true') n.classList.add('is-settled');
        else io.observe(n);
      });
    }

    /* Desktop r3 Z-plane scroll parallax (NEVER on mobile, NEVER touches html/body/main perspective) */
    if (isMobileViewport() || prefersReducedMotion() || tier !== 'r3') return;
    var z0Nodes = rootEl.querySelectorAll('.sv-wave-z0');
    var z2Nodes = rootEl.querySelectorAll('.sv-wave-z2');
    if (!z0Nodes.length && !z2Nodes.length) return;

    var ticking = false;
    function updateWave() {
      ticking = false;
      var sy = Math.min(400, global.scrollY || 0);
      var z0Shift = Math.round((sy / 400) * 18); /* <= 20px Z-Back shift */
      var z2Shift = -Math.round((sy / 400) * 12); /* <= 16px Home Z-Front shift */
      Array.prototype.forEach.call(z0Nodes, function (el) { el.style.setProperty('--sv-wave-z0-y', z0Shift + 'px'); });
      Array.prototype.forEach.call(z2Nodes, function (el) { el.style.setProperty('--sv-wave-y', z2Shift + 'px'); });
    }
    global.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        global.requestAnimationFrame(updateWave);
      }
    }, { passive: true });
  }

  /* --------------------------------------------------------------------------
   * 4. Mobile 375px Tactile Physics, Haptics & Dual-Stage Hard Circuit Breaker
   * -------------------------------------------------------------------------- */
  function triggerTactile(el, kind) {
    if (!el || prefersReducedMotion()) return;
    var isSlot = kind === 'slot-drop';
    el.classList.add('is-seam-ripple');
    if (isSlot) el.classList.add('is-slot-dropped');

    /* Android Chrome Vibration API guarded by active user gesture; iOS Safari uses CSS visual rim flash */
    safe(function () {
      if (global.navigator && typeof global.navigator.vibrate === 'function') {
        global.navigator.vibrate(isSlot ? [10, 24, 14] : 8);
      }
    }, undefined);

    setTimeout(function () {
      el.classList.remove('is-seam-ripple');
      el.classList.remove('is-slot-dropped');
    }, 380);
  }

  function runPreflightBreaker(overrideProbe) {
    var ov = overrideProbe || {};
    var reasons = [];
    var reduced = ov.prefersReducedMotion !== undefined ? !!ov.prefersReducedMotion : prefersReducedMotion();
    if (reduced) reasons.push('PREFERS_REDUCED_MOTION');

    var conn = ov.connection || (global.navigator && global.navigator.connection) || {};
    if (conn.saveData === true) reasons.push('SAVE_DATA');
    if (conn.effectiveType && /^(slow-2g|2g|3g)$/i.test(String(conn.effectiveType))) {
      reasons.push('SLOW_NETWORK_' + String(conn.effectiveType).toUpperCase());
    }

    var mem = ov.deviceMemory !== undefined ? Number(ov.deviceMemory) : Number((global.navigator && global.navigator.deviceMemory) || 8);
    if (mem <= 2) reasons.push('LOW_DEVICE_MEMORY');

    var d = getDriver();
    var caps = d && typeof d.getGpuCapabilities === 'function' ? d.getGpuCapabilities(ov.gpuProbe) : { maxTextureSize: 4096 };
    if (caps.maxTextureSize === 0) reasons.push('MAX_TEXTURE_SIZE_ZERO');

    if (reasons.length > 0) {
      document.documentElement.setAttribute('data-sv-fx-tier', 'r1');
      document.documentElement.setAttribute('data-sv-breaker-state', 'preflight-r1');
      document.documentElement.setAttribute('data-sv-breaker-reasons', reasons.join(','));
      return { tripped: true, stage: 'preflight', targetTier: 'r1', reasons: reasons };
    }
    document.documentElement.setAttribute('data-sv-breaker-state', 'nominal');
    return { tripped: false, stage: 'preflight', targetTier: document.documentElement.getAttribute('data-sv-fx-tier') || 'r3', reasons: [] };
  }

  function applyRuntimeBreaker(medianFps, sustainedMs) {
    var fps = Number(medianFps || 60);
    var ms = Number(sustainedMs || 0);
    var d = getDriver();
    var s = getStore();

    if (ms < 1500) {
      return { level: 0, action: 'NOMINAL', fps: fps, sustainedMs: ms };
    }

    /* Level 2 Fallback: < 24fps continuously for >= 1500ms -> silent 2D Minimal Companion */
    if (fps < 24) {
      document.documentElement.setAttribute('data-sv-breaker-state', 'L2-fallback-2d');
      document.documentElement.setAttribute('data-sv-dpr', '1.0');
      document.documentElement.setAttribute('data-sv-msaa', 'off');
      if (d && typeof d.releaseActiveWebGL === 'function') d.releaseActiveWebGL();
      if (s && typeof s.setViewMode === 'function') s.setViewMode('2d');
      else document.documentElement.setAttribute('data-sv-view-mode', '2d');
      return {
        level: 2,
        action: 'FALLBACK_2D',
        fps: fps,
        sustainedMs: ms,
        viewMode: document.documentElement.getAttribute('data-sv-view-mode'),
        webglActive: d ? d.getWebGLContextCount() : 0
      };
    }

    /* Level 1 Throttle: < 36fps continuously for >= 1500ms -> DPR 1.0, MSAA off, preserve FOV & tactile */
    if (fps < 36) {
      document.documentElement.setAttribute('data-sv-breaker-state', 'L1-throttled');
      document.documentElement.setAttribute('data-sv-dpr', '1.0');
      document.documentElement.setAttribute('data-sv-msaa', 'off');
      return {
        level: 1,
        action: 'THROTTLE_DPR1_NO_MSAA',
        fps: fps,
        sustainedMs: ms,
        dpr: 1.0,
        msaa: false,
        preserveFovAndTactile: true
      };
    }

    return { level: 0, action: 'NOMINAL', fps: fps, sustainedMs: ms };
  }

  function bindMarketHeaderSync() {
    var s = getStore();
    if (!s) return;
    syncHeaderMarketSelect(s.getState().market);
    if (typeof s.subscribe === 'function') {
      s.subscribe(function (st) {
        if (st && st.market) syncHeaderMarketSelect(st.market);
      });
    }
  }
  if (document.readyState !== 'loading') bindMarketHeaderSync();
  else document.addEventListener('DOMContentLoaded', bindMarketHeaderSync);

  global.SVTemplateRuntime = {
    version: '1.7.0',
    SHIPPING_DEBOUNCE_MS: SHIPPING_DEBOUNCE_MS,
    SHIPPING_CACHE_TTL_MS: SHIPPING_CACHE_TTL_MS,
    DESKTOP_RAF_IDLE_MS: DESKTOP_RAF_IDLE_MS,
    CHECKOUT_MARKER_IDS: CHECKOUT_MARKER_IDS,
    buildR46QuotePayload: buildR46QuotePayload,
    fetchShippingV2: fetchShippingV2,
    fetchProductShippingGuidance: fetchProductShippingGuidance,
    fetchCatalogBundlePool: fetchCatalogBundlePool,
    fetchCatalogScenes: fetchCatalogScenes,
    fetchCatalogMtoSlots: fetchCatalogMtoSlots,
    fetchCatalogLabReports: fetchCatalogLabReports,
    fetchCatalogV2: fetchCatalogV2,
    evaluateBundleV2: evaluateBundleV2,
    fetchBundleQuoteV2: fetchBundleQuoteV2,
    fetchMtoQuoteCheckV2: fetchMtoQuoteCheckV2,
    fetchMtoStatus: fetchMtoStatus,
    reviseMtoRequest: reviseMtoRequest,
    approveMtoRequest: approveMtoRequest,
    fetchMtoManifestV2: fetchMtoManifestV2,
    fetchPrivilegeHub: fetchPrivilegeHub,
    postPrivilegePreselect: postPrivilegePreselect,
    postPrivilegeFreightEval: postPrivilegeFreightEval,
    fetchPrivilegeSamplesV2: fetchPrivilegeSamplesV2,
    resolveR2ModelUrl: resolveR2ModelUrl,
    normalizeFulfillmentType: normalizeFulfillmentType,
    renderFulfillmentBadge: renderFulfillmentBadge,
    syncHeaderMarketSelect: syncHeaderMarketSelect,
    createOnDemandRenderer: createOnDemandRenderer,
    initDesktopWaveAndCopySettle: initDesktopWaveAndCopySettle,
    triggerTactile: triggerTactile,
    runPreflightBreaker: runPreflightBreaker,
    applyRuntimeBreaker: applyRuntimeBreaker,
    clearShippingCache: function () { shippingCache = Object.create(null); }
  };
})(window);
