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
  if (global.SVTemplateRuntime && global.SVTemplateRuntime.version === '1.9.0') return;

  var DATA_PRIORITY = 'LIVE_WORKER_FIRST_THEN_C03_METADATA_THEN_STATIC_MEDIA_V3';
  var SHIPPING_DEBOUNCE_MS = 300;
  var SHIPPING_CACHE_TTL_MS = 15000;
  var DESKTOP_RAF_IDLE_MS = 500;
  var c03MetadataPromise = null;
  var c03DataCache = null;
  var c03ById = Object.create(null);
  var skippedEmptyPostQuoteCount = 0;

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
   * 0b. 4th Fulfillment Tag Helper & Dual-Discount Decoupling Evaluator
   *     Strict Data Priority: Live Worker payload > Static media-v3.json fallback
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

  /* Static media-v3.json fallback ONLY when live Worker omits fields or frozen store strips metadata */
  var KNOWN_AIR_ONLY_IDS = {
    '16077872741237729594831170': true,
    '16075695105851478577721170': true,
    '16077872915372480988191170': true
  };

  var KNOWN_PRODUCT_IMAGES = {
    '16077903942110866329511170': 'https://img.myshopline.com/image/store/1781249818214/img-mwgyoqqf-e44c0619.png?w=2048&h=2048',
    '16077807139069899588741170': 'https://img.myshopline.com/image/store/1781249818214/img-mw7fwhns-3b814138.png?w=2048&h=2048',
    '16077709827590704380401170': 'https://img.myshopline.com/image/store/1781249818214/img-mvyi9jtp-19bc292c.png?w=2048&h=2048',
    '16076259261661764230551170': 'https://img.myshopline.com/image/store/1781249818214/img-mvxcclrd-0dbc5b9b.png?w=2048&h=2048',
    '16077709396489066329681170': 'https://img.myshopline.com/image/store/1781249818214/img-mvygoydz-8a22f03c.png?w=2048&h=2048',
    '16077873110712459007351170': 'https://img.myshopline.com/image/store/1781249818214/img-mwdnrrsu-7112b88d.png?w=2048&h=2048',
    '16077605699530158264661170': 'https://img.myshopline.com/image/store/1781249818214/img-mvyqdf0f-bb4d901e.png?w=2048&h=2048',
    '16077605699502475857951170': 'https://img.myshopline.com/image/store/1781249818214/img-mvxx6a5d-500ddce8.png?w=2048&h=2048',
    '16076490009290942769341170': 'https://img.myshopline.com/image/store/1781249818214/img-mvz1qwn9-5ddd09a8.png?w=2048&h=2048',
    '16077342851613744237041170': 'https://img.myshopline.com/image/store/1781249818214/img-mvz16ae6-c255ea73.png?w=2048&h=2048',
    '16077872741237729594831170': 'https://img.myshopline.com/image/store/1781249818214/img-mwdi4fw8-d2766f87.png?w=2048&h=2048',
    '16075695105851478577721170': 'https://img.myshopline.com/image/store/1781249818214/img-mvz06zqu-aa8962cc.png?w=2048&h=2048'
  };

  function resolveItemFulfillment(it) {
    /* Priority 1: Explicit live Worker field (shippingClass / air_only / fulfillmentType) */
    if (it && it.source === 'live_worker') {
      if (it.air_only === 1 || it.air_only === true || String(it.shippingClass || '').toLowerCase() === 'air only') return 'air_only';
      if (it.fulfillment_type || it.fulfillmentType || it.shippingClass) {
        return normalizeFulfillmentType(it.shippingClass || it.fulfillment_type || it.fulfillmentType);
      }
    }
    if (it && (it.air_only === 1 || it.air_only === true || String(it.shippingClass || '').toLowerCase() === 'air only')) {
      return 'air_only';
    }
    /* Priority 2: Known static fallback for frozen store metadata preservation */
    var pid = String((it && (it.product_id || it.sku_id || it.skuId)) || '');
    if (KNOWN_AIR_ONLY_IDS[pid]) return 'air_only';
    return normalizeFulfillmentType(it && (it.fulfillment_type || it.fulfillmentType));
  }

  function resolveItemImage(it) {
    /* Priority 1: Clean override URL or live Worker image URL */
    if (it && it.clean_override_url) return it.clean_override_url;
    if (it && (it.image || it.image_url)) return it.image || it.image_url;
    /* Priority 2: Static media-v3.json fallback */
    var pid = String((it && (it.product_id || it.sku_id || it.skuId)) || '');
    return KNOWN_PRODUCT_IMAGES[pid] || '';
  }

  function evaluateDualDiscount(items) {
    var list = Array.isArray(items) ? items : [];
    var productEligibleCount = 0;
    var freightEligibleCount = 0;
    var airOnlyCount = 0;
    list.forEach(function (it) {
      var qty = Math.max(1, Number(it.qty || it.quantity || 1));
      var ft = resolveItemFulfillment(it);
      var bElig = it.bundle_eligible !== false;
      var fElig = bElig && ft !== 'air_only' && it.freight_discount_eligible !== false;
      if (bElig) productEligibleCount += qty;
      if (fElig) freightEligibleCount += qty;
      if (ft === 'air_only') airOnlyCount += qty;
    });
    var productDiscountPct = productEligibleCount >= 6 ? 10 : (productEligibleCount >= 4 ? 8 : (productEligibleCount >= 3 ? 5 : 0));
    return {
      productEligibleCount: productEligibleCount,
      freightEligibleCount: freightEligibleCount,
      airOnlyCount: airOnlyCount,
      productDiscountPct: productDiscountPct,
      seaPerkThresholdMet: freightEligibleCount >= 4,
      hasAirOnlyDecoupling: airOnlyCount > 0,
      decouplingNotice: airOnlyCount > 0
        ? 'Air Only items count toward 5–10% Box product savings, but ship independently by Air DDP and do not count toward Sea Freight Credit (sea-eligible pieces in the same box still qualify when reaching 4–6 pcs).'
        : ''
    };
  }

  /* --------------------------------------------------------------------------
   * 1. Shipping R47 Adapter: POST /quote (nested groups + combine + itemQuantities)
   *    + bundleSeaPerk.applied (strictly gated on freightEligibleCount >= 4)
   *    + notices.carrierRestrictionResolution
   * -------------------------------------------------------------------------- */
  function hideDynamicShipping() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-sv-shipping-dynamic]'), function (el) {
      el.hidden = true;
    });
  }

  function getActiveBoxSlots(s) {
    if (!s) return [];
    if (typeof s.getActiveBox === 'function') {
      var ab = s.getActiveBox();
      if (ab && Array.isArray(ab.slots)) return ab.slots;
    }
    var st = typeof s.getState === 'function' ? s.getState() : null;
    if (st && Array.isArray(st.boxes) && st.boxes[0] && Array.isArray(st.boxes[0].slots)) {
      return st.boxes[0].slots;
    }
    return (st && Array.isArray(st.slots)) ? st.slots : [];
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
    var r47Perk = data.bundleSeaPerk || null;
    var seaPromo = data.bundle_sea_promo || data.bundleSeaPromo || null;
    var carrierRes = data.notices && data.notices.carrierRestrictionResolution;

    var activeSlots = getActiveBoxSlots(s);
    var dualEval = evaluateDualDiscount(activeSlots);
    var boxSubtotalMinor = activeSlots.reduce(function (sum, it) { return sum + Number(it.price_minor || 0); }, 0);
    var boxDiscountMinor = dualEval.productDiscountPct > 0 ? Math.round(boxSubtotalMinor * dualEval.productDiscountPct / 100) : 0;
    var effectiveTotalMinor = Math.max(0, boxSubtotalMinor - boxDiscountMinor);

    Array.prototype.forEach.call(nodes, function (el) {
      var slotType = el.getAttribute('data-sv-shipping-dynamic');
      if (slotType === 'ddp-eta' && eta) {
        var isTopbar = !!(el.closest && el.closest('.sv-ddp-topbar'));
        el.textContent = isTopbar ? (' · Est. ' + eta + ' days') : ('DDP Tax-Included · Est. ' + eta + ' days');
        el.hidden = false;
      } else if (slotType === 'fsp-track' && typeof data.free_sea_threshold_minor === 'number') {
        var ratio = Math.min(1, Math.max(0, effectiveTotalMinor / Math.max(1, data.free_sea_threshold_minor)));
        var fill = el.querySelector('.sv-fsp-fill');
        var label = el.querySelector('[data-sv-fsp-label]');
        if (fill) fill.style.transform = 'scaleX(' + ratio.toFixed(3) + ')';
        if (label) {
          var rem = Math.max(0, data.free_sea_threshold_minor - effectiveTotalMinor);
          label.textContent = rem === 0 ? 'Free Sea DDP unlocked' : ('Add ' + fmt(rem) + ' more for Free Sea DDP');
        }
        el.hidden = false;
      } else if (slotType === 'air-copay' && typeof data.air_copay_minor === 'number') {
        el.textContent = 'Optional Air Upgrade: +' + fmt(data.air_copay_minor);
        el.hidden = false;
      } else if (slotType === 'bundle-sea-promo') {
        /* Hard arithmetic guard: NEVER show R47 Sea Perk when sea-eligible items < 4 */
        if (!dualEval.seaPerkThresholdMet) {
          el.hidden = true;
        } else if (r47Perk && r47Perk.applied === true) {
          var r47Label = r47Perk.label || (r47Perk.freeBaseSea
            ? 'Bundle Sea Freight Perk: Free Base Sea DDP applied'
            : ('Bundle Sea Freight Perk: -' + fmt(r47Perk.creditMinor || r47Perk.credit_minor || 0) + ' applied'));
          el.textContent = r47Label;
          el.hidden = false;
        } else if (seaPromo && seaPromo.active === true && (seaPromo.label || typeof seaPromo.credit_minor === 'number' || seaPromo.free_base_sea === true)) {
          var promoText = seaPromo.label || (seaPromo.free_base_sea ? 'Bundle Sea Freight Credit: Free Base Sea DDP applied' : ('Bundle Sea Freight Credit: -' + fmt(seaPromo.credit_minor)));
          el.textContent = promoText;
          el.hidden = false;
        } else {
          el.hidden = true;
        }
      } else if (slotType === 'carrier-resolution') {
        if (carrierRes && (typeof carrierRes === 'string' || carrierRes.summary || carrierRes.message)) {
          el.textContent = typeof carrierRes === 'string' ? carrierRes : (carrierRes.summary || carrierRes.message);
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
    var st = s ? s.getState() : { market: 'en-us' };
    var market = String(opts.market || st.market || 'en-us').toLowerCase();
    var slots = Array.isArray(opts.items) ? opts.items : getActiveBoxSlots(s);
    var groups = { regular: [], special: [], onDemand: [] };
    var itemQuantities = [];

    slots.forEach(function (it) {
      var ft = normalizeFulfillmentType(it.fulfillment_type || it.fulfillmentType);
      var pid = String(it.product_id || it.sku_id || it.skuId || 'SV-ITEM');
      var qty = Math.max(1, Number(it.qty || it.quantity || 1));
      var entry = {
        skuId: pid,
        product_id: pid,
        qty: qty,
        unitPriceMinor: Number(it.price_minor || it.unitPriceCents || 0),
        bundleEligible: it.bundle_eligible !== false,
        freightDiscountEligible: ft !== 'air_only' && it.freight_discount_eligible !== false
      };
      itemQuantities.push({ product_id: pid, quantity: qty });
      if (ft === 'air_only') groups.special.push(entry);
      else if (ft === 'mto_express' || ft === 'mto_bespoke') groups.onDemand.push(entry);
      else groups.regular.push(entry);
    });

    var markers = Array.isArray(opts.markers) ? opts.markers : [];
    var combineFlag = opts.combine !== undefined ? !!opts.combine : (markers.indexOf(CHECKOUT_MARKER_IDS.combine) !== -1 || true);

    return {
      country: opts.country || MARKET_TO_COUNTRY[market] || 'US',
      currency: opts.currency || MARKET_TO_CURRENCY[market] || 'USD',
      combine: combineFlag,
      itemQuantities: itemQuantities,
      groups: groups,
      markers: markers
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

    var isEmptyCart = !r46Payload.itemQuantities || r46Payload.itemQuantities.length === 0;
    shippingInFlightKey = key;
    var reqPromise;
    if (protocol === 'r46') {
      reqPromise = callR46Post();
    } else if (protocol === 'legacy') {
      reqPromise = callLegacyGet();
    } else if (isEmptyCart) {
      skippedEmptyPostQuoteCount++;
      reqPromise = callLegacyGet();
    } else {
      reqPromise = callR46Post().then(function (r) {
        if (r && r.ok && r.data && (r.data.ddp_included === true || r.data.dutiesTaxesIncluded === true)) return r;
        return callLegacyGet();
      });
    }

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
   * 1b. C-03 Enhanced Metadata Dictionary (43 SKUs) — Strict Priority:
   *     LIVE_WORKER > C03_METADATA > STATIC_MEDIA_V3
   * -------------------------------------------------------------------------- */
  function resolveC03AssetUrl() {
    var scripts = document.querySelectorAll('script[src*="sv-tpl-runtime.js"]');
    if (scripts && scripts.length) {
      var src = String(scripts[0].getAttribute('src') || '');
      if (src.indexOf('/sv-templates/') !== -1) {
        return src.replace(/\/sv-templates\/sv-tpl-runtime\.js.*$/, '/sv-copy/metadata-c03-v1.json');
      }
    }
    return '/public/sv-copy/metadata-c03-v1.json';
  }

  function indexC03Payload(data) {
    c03DataCache = data;
    c03ById = Object.create(null);
    if (data && Array.isArray(data.items)) {
      data.items.forEach(function (it) {
        if (!it) return;
        if (it.product_id) c03ById[String(it.product_id)] = it;
        if (it.handle) c03ById[String(it.handle)] = it;
      });
    }
    return data;
  }

  function fetchC03Metadata(forceReload) {
    if (c03DataCache && !forceReload) return Promise.resolve(c03DataCache);
    if (c03MetadataPromise && !forceReload) return c03MetadataPromise;
    var url = resolveC03AssetUrl();
    c03MetadataPromise = fetch(url, { headers: { Accept: 'application/json' } })
      .then(function (r) { return r && r.ok ? r.json() : null; })
      .then(function (data) { return data ? indexC03Payload(data) : null; })
      .catch(function () { return null; });
    return c03MetadataPromise;
  }

  function getC03Item(idOrHandle) {
    if (!idOrHandle) return null;
    return c03ById[String(idOrHandle)] || null;
  }

  function hasNonEmptyArray(arr) {
    return Array.isArray(arr) && arr.length > 0;
  }

  function hasNonEmptyString(val) {
    return typeof val === 'string' && val.trim().length > 0;
  }

  function resolveValidPoolNumber(raw, c03) {
    var candidates = [
      raw && raw.pool_number,
      raw && raw.pool,
      c03 && c03.pool_number
    ];
    for (var i = 0; i < candidates.length; i++) {
      var v = candidates[i];
      if (v !== null && v !== undefined && v !== '') {
        var n = Number(v);
        if (Number.isInteger(n) && n > 0) return n;
      }
    }
    return null;
  }

  function mergeItemWithC03(raw) {
    if (!raw || typeof raw !== 'object') return raw;
    var id = String(raw.product_id || raw.sku_id || raw.skuId || '');
    var c03 = getC03Item(id) || (raw.handle ? getC03Item(raw.handle) : null);
    var liveDiet = hasNonEmptyArray(raw.dietary_tags) ? raw.dietary_tags : (hasNonEmptyArray(raw.dietary) ? raw.dietary : null);
    var c03Diet = c03 && hasNonEmptyArray(c03.dietary_tags) ? c03.dietary_tags : [];
    var mergedDiet = liveDiet || c03Diet;
    var liveSubtitle = hasNonEmptyString(raw.subtitle_sensory) ? raw.subtitle_sensory : (hasNonEmptyString(raw.subtitle) ? raw.subtitle : '');
    var c03Subtitle = c03 && hasNonEmptyString(c03.subtitle_sensory) ? c03.subtitle_sensory : '';
    var liveClean = hasNonEmptyString(raw.clean_override_url) ? raw.clean_override_url : '';
    var c03Clean = c03 && hasNonEmptyString(c03.clean_override_url) ? c03.clean_override_url : '';
    var liveImg = hasNonEmptyString(raw.primary_image_url) ? raw.primary_image_url : (hasNonEmptyString(raw.image) ? raw.image : (hasNonEmptyString(raw.image_url) ? raw.image_url : ''));
    var c03Img = c03 && hasNonEmptyString(c03.primary_image_url) ? c03.primary_image_url : '';
    var liveBatch = hasNonEmptyString(raw.lab_batch_id) ? raw.lab_batch_id : (hasNonEmptyString(raw.lab_report_ref) ? raw.lab_report_ref : '');
    var c03Batch = c03 && hasNonEmptyString(c03.lab_batch_id) ? c03.lab_batch_id : '';
    var liveModel = hasNonEmptyString(raw.model_id_v03) ? raw.model_id_v03 : '';
    var c03Model = c03 && hasNonEmptyString(c03.model_id_v03) ? c03.model_id_v03 : null;
    var resolvedPool = resolveValidPoolNumber(raw, c03);
    var caLock = raw.ca_month1_food_lock !== undefined
      ? !!raw.ca_month1_food_lock
      : (c03 && c03.ca_month1_food_lock !== undefined
        ? !!c03.ca_month1_food_lock
        : (resolvedPool !== null ? resolvedPool < 4 : false));

    return Object.assign({}, raw, {
      product_id: id || (c03 ? c03.product_id : ''),
      sku_id: id || (c03 ? c03.product_id : ''),
      handle: raw.handle || (c03 ? c03.handle : ''),
      title: raw.title || (c03 ? c03.title : ''),
      pool_number: resolvedPool,
      fulfillment_type: normalizeFulfillmentType(raw.fulfillment_type || raw.fulfillmentType || (c03 ? c03.fulfillment_type : 'regular')),
      bundle_eligible: raw.bundle_eligible !== undefined ? !!raw.bundle_eligible : (c03 ? !!c03.bundle_eligible : true),
      freight_discount_eligible: raw.freight_discount_eligible !== undefined ? !!raw.freight_discount_eligible : (c03 ? !!c03.freight_discount_eligible : true),
      ca_month1_food_lock: caLock,
      is_food: raw.is_food !== undefined ? !!raw.is_food : (c03 ? !!c03.is_food : caLock),
      subtitle_sensory: liveSubtitle || c03Subtitle,
      dietary_tags: mergedDiet,
      dietary: mergedDiet,
      lab_batch_id: liveBatch || c03Batch,
      lab_standard: (hasNonEmptyString(raw.lab_standard) ? raw.lab_standard : (c03 ? c03.lab_standard : '')) || '',
      lab_pdf_url: raw.lab_pdf_url || (c03 ? c03.lab_pdf_url : null),
      model_id_v03: liveModel || c03Model,
      model_role: raw.model_role || (c03 ? c03.model_role : 'spatial_3d_card_instanced'),
      clean_override_url: liveClean || c03Clean || null,
      image: liveClean || liveImg || c03Clean || c03Img || resolveItemImage(raw),
      primary_image_url: liveClean || liveImg || c03Clean || c03Img || resolveItemImage(raw),
      packaging_compare: (raw.packaging_compare && (raw.packaging_compare.original_url || raw.packaging_compare.over_label_url))
        ? raw.packaging_compare
        : (c03 && c03.packaging_compare ? c03.packaging_compare : { original_url: null, over_label_url: null, graceful_hide_when_null: true })
    });
  }

  function isCaMonth1Allowed(item) {
    if (!item || typeof item !== 'object') return false;
    var merged = mergeItemWithC03(item);
    return merged.ca_month1_food_lock === false;
  }

  /* --------------------------------------------------------------------------
   * 2. Catalog / Bundle / Promotion (Privilege) / MTO-Status Real Route Adapters
   * -------------------------------------------------------------------------- */
  function normalizeCatalogItem(raw) {
    if (!raw || typeof raw !== 'object') return raw;
    var ft = normalizeFulfillmentType(raw.fulfillment_type || raw.fulfillmentType || (raw.eligibleFlags && raw.eligibleFlags.airOnly ? 'air_only' : 'regular'));
    var rawPool = raw.pool_number !== undefined ? raw.pool_number : (raw.pool !== undefined ? raw.pool : null);
    return mergeItemWithC03(Object.assign({}, raw, {
      sku_id: raw.sku_id || raw.skuId || raw.product_id || '',
      product_id: raw.product_id || raw.sku_id || raw.skuId || '',
      title: raw.title || '',
      pool_number: rawPool,
      fulfillment_type: ft,
      bundle_eligible: raw.bundle_eligible !== undefined ? !!raw.bundle_eligible : !(raw.eligibleFlags && raw.eligibleFlags.bundleEligible === false),
      price_minor: Number(raw.price_minor !== undefined ? raw.price_minor : (raw.unitPriceCents || 0)),
      glb_key: raw.glb_key || raw.glbKey || '',
      lab_report_ref: raw.lab_report_ref || raw.labReportRef || raw.lab_batch_id || '',
      dietary: hasNonEmptyArray(raw.dietary_tags) ? raw.dietary_tags : (Array.isArray(raw.dietary) ? raw.dietary : [])
    }));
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

    /* Desktop r3 Z-plane scroll parallax on non-Hero sections (Hero wave FX-1 deferred to SV-FX-Source) */
    if (isMobileViewport() || prefersReducedMotion() || tier !== 'r3') return;
    if (rootEl.getAttribute('data-sv-template') === 'home-v2') return;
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

  /* --------------------------------------------------------------------------
   * 5. Cross-Page Market Header Sync (S3-P3) & 2D/3D View Pref Mirror (S3-P4)
   * -------------------------------------------------------------------------- */
  var VIEW_PREF_KEY = 'sv_view_pref_v2';
  var ECO_STORE_STORAGE_KEY = 'sv_v2_eco_store_state';
  var runtimeGlobalSyncBound = false;

  function viewModeToPref(mode) {
    return String(mode || '').toLowerCase() === '2d' ? '2d-minimal' : '3d-spatial';
  }

  function prefToViewMode(pref) {
    var p = String(pref || '').toLowerCase();
    if (p === '2d-minimal' || p === '2d') return '2d';
    if (p === '3d-spatial' || p === '3d') return '3d';
    return null;
  }

  function readViewPrefStorage() {
    return safe(function () { return global.localStorage ? global.localStorage.getItem(VIEW_PREF_KEY) : null; }, null);
  }

  function writeViewPrefStorage(mode) {
    var val = viewModeToPref(mode);
    safe(function () {
      if (global.localStorage && global.localStorage.getItem(VIEW_PREF_KEY) !== val) {
        global.localStorage.setItem(VIEW_PREF_KEY, val);
      }
    }, undefined);
    return val;
  }

  function syncViewToggleButtons(mode) {
    var is2d = String(mode || '').toLowerCase() === '2d';
    document.documentElement.setAttribute('data-sv-view-mode', is2d ? '2d' : '3d');
    var btns = document.querySelectorAll('[data-sv-view-toggle]');
    Array.prototype.forEach.call(btns, function (btn) {
      btn.setAttribute('aria-pressed', is2d ? 'true' : 'false');
      btn.textContent = is2d ? 'Return to 3D Stage' : 'List View (2D)';
    });
    var engageBtns = document.querySelectorAll('[data-sv-3d-engage-btn]');
    Array.prototype.forEach.call(engageBtns, function (eb) {
      eb.hidden = is2d;
    });
  }

  function syncViewModePreference(explicitMode) {
    var s = getStore();
    var mode = null;
    if (explicitMode) {
      mode = String(explicitMode).toLowerCase() === '2d' ? '2d' : '3d';
      if (s && typeof s.setViewMode === 'function' && s.getState().view_mode !== mode) {
        s.setViewMode(mode);
      }
    } else {
      var storedPref = prefToViewMode(readViewPrefStorage());
      var storeMode = s && typeof s.getState === 'function' ? s.getState().view_mode : null;
      var hasPersistedStore = !!safe(function () { return global.localStorage && global.localStorage.getItem(ECO_STORE_STORAGE_KEY); }, null);
      if (storedPref === '2d' && (!hasPersistedStore || storeMode !== '2d')) {
        mode = '2d';
        if (s && typeof s.setViewMode === 'function' && storeMode !== '2d') {
          s.setViewMode('2d');
        }
      } else if (storeMode === '2d' || storeMode === '3d') {
        mode = storeMode;
      } else if (storedPref) {
        mode = storedPref;
      } else {
        mode = document.documentElement.getAttribute('data-sv-view-mode') === '2d' ? '2d' : '3d';
      }
    }
    writeViewPrefStorage(mode);
    syncViewToggleButtons(mode);
    return { view_mode: mode, sv_view_pref_v2: viewModeToPref(mode) };
  }

  function resolveBrandAssetUrl(filename) {
    var scripts = document.querySelectorAll('script[src*="sv-tpl-runtime.js"]');
    if (scripts && scripts.length) {
      var src = String(scripts[0].getAttribute('src') || '');
      if (src.indexOf('/sv-templates/') !== -1) {
        return src.replace(/\/sv-templates\/sv-tpl-runtime\.js.*$/, '/sv-brand/' + filename);
      }
    }
    return '/public/sv-brand/' + filename;
  }

  function mountGlobalBrandAndFxCarriers() {
    var isPolicyLite = !!document.querySelector('[data-sv-trust-mode="policy-lite"], [data-sv-layout="policy-lite"]');
    var isCart4B = !!document.querySelector('[data-sv-sub-layer="4B"], [data-sv-template="cart-v2"]');

    if (!document.querySelector('link[rel="icon"]')) {
      var fav = document.createElement('link');
      fav.setAttribute('rel', 'icon');
      fav.setAttribute('type', 'image/svg+xml');
      fav.setAttribute('href', resolveBrandAssetUrl('sv-favicon-sv.svg'));
      if (document.head) document.head.appendChild(fav);
    }

    var wordmark = document.querySelector('.sv-shell-header .sv-brand-wordmark');
    if (wordmark && !wordmark.querySelector('[data-sv-brand-img]')) {
      var img = document.createElement('img');
      img.setAttribute('data-sv-brand-img', 'true');
      img.setAttribute('src', resolveBrandAssetUrl(isPolicyLite ? 'sv-logo-mono-ink.svg' : 'sv-logo-primary-transparent.png'));
      img.setAttribute('alt', '');
      img.setAttribute('aria-hidden', 'true');
      img.setAttribute('width', '26');
      img.setAttribute('height', '26');
      img.style.width = '26px';
      img.style.height = '26px';
      img.style.objectFit = 'contain';
      img.style.flexShrink = '0';
      wordmark.insertBefore(img, wordmark.firstChild);
      if (!isPolicyLite) {
        wordmark.setAttribute('data-sv-logo-mark', 'sv-primary');
        wordmark.setAttribute('data-sv-fx-carrier', 'inline:brand-logo-seam');
      }
    }

    var footerBrand = document.querySelector('.sv-shell-footer .sv-brand-wordmark, .sv-shell-footer .sv-footer-brand, footer[data-sv-section="sv-shell-footer"] strong');
    if (footerBrand && !footerBrand.querySelector('[data-sv-brand-img]')) {
      footerBrand.setAttribute('data-sv-footer-logo', 'true');
      var fImg = document.createElement('img');
      fImg.setAttribute('data-sv-brand-img', 'true');
      fImg.setAttribute('src', resolveBrandAssetUrl(isPolicyLite ? 'sv-logo-mono-ink.svg' : 'sv-logo-primary-transparent.png'));
      fImg.setAttribute('alt', '');
      fImg.setAttribute('aria-hidden', 'true');
      fImg.setAttribute('width', '20');
      fImg.setAttribute('height', '20');
      fImg.style.width = '20px';
      fImg.style.height = '20px';
      fImg.style.objectFit = 'contain';
      fImg.style.verticalAlign = 'middle';
      fImg.style.marginRight = '8px';
      footerBrand.insertBefore(fImg, footerBrand.firstChild);
    }

    if (!isPolicyLite && !isCart4B) {
      var header = document.querySelector('.sv-shell-header');
      if (header && !header.hasAttribute('data-sv-fx-carrier')) {
        header.setAttribute('data-sv-fx-carrier', 'inline:header-sheen');
      }
      var drawer = document.querySelector('.sv-cart-drawer');
      if (drawer && !drawer.hasAttribute('data-sv-fx-carrier')) {
        drawer.setAttribute('data-sv-fx-carrier', 'inline:cart-drawer');
      }
      Array.prototype.forEach.call(document.querySelectorAll('.sv-tactile-target'), function (el) {
        if (el.closest && el.closest('[data-sv-zone="Z1"], [data-sv-z-zone="Z1"]')) return;
        if (!el.hasAttribute('data-sv-fx-carrier')) {
          el.setAttribute('data-sv-fx-carrier', 'inline:control-tactile');
        }
      });
    }

    if (global.SVFxSource && typeof global.SVFxSource.mountCarriers === 'function') {
      global.SVFxSource.mountCarriers(document);
    }
  }

  /* --------------------------------------------------------------------------
   * SEO Isolation Wall v2.5 External Add-on (Zero edits to sv-fx-source-core.js)
   * - Computed-style Anti-Cloaking Patrol (display:none / visibility:hidden /
   *   opacity:0 > 1200ms / font-size:0 on Track A [data-sv-seo-shell="isolated"])
   * - Canonical & Hreflang Immunity against ?from=... & shallow pushState
   * -------------------------------------------------------------------------- */
  var seoV25BootTs = Date.now();
  var canonicalLockedHref = '';

  function lockCanonicalAndHreflang() {
    var seoEl = document.querySelector('[data-sv-seo-head]');
    var allCanon = Array.prototype.slice.call(document.querySelectorAll('link[rel="canonical"]'));
    var link = allCanon[0] || null;
    var rawCanon = (seoEl && seoEl.getAttribute('data-sv-seo-canonical')) || (link && link.getAttribute('href')) || ((global.location && global.location.origin + global.location.pathname) || '');
    var cleanCanon = String(rawCanon).split('?')[0].split('#')[0];
    canonicalLockedHref = cleanCanon;
    if (link && cleanCanon) {
      link.setAttribute('href', cleanCanon);
      if (document.head && link.parentNode !== document.head) document.head.appendChild(link);
    }
    for (var ci = 1; ci < allCanon.length; ci++) {
      if (allCanon[ci].parentNode) allCanon[ci].parentNode.removeChild(allCanon[ci]);
    }
    if (document.head && !link && cleanCanon) {
      var nl = document.createElement('link');
      nl.setAttribute('rel', 'canonical');
      nl.setAttribute('data-sv-canonical-lock', 'true');
      nl.setAttribute('href', cleanCanon);
      document.head.appendChild(nl);
    }
    var seenHreflang = Object.create(null);
    Array.prototype.forEach.call(document.querySelectorAll('link[rel="alternate"][hreflang]'), function (el) {
      var lang = String(el.getAttribute('hreflang') || '').toLowerCase();
      if (!lang) return;
      if (seenHreflang[lang]) {
        if (el.parentNode) el.parentNode.removeChild(el);
      } else {
        seenHreflang[lang] = true;
        if (document.head && el.parentNode !== document.head) document.head.appendChild(el);
      }
    });
  }

  function auditComputedAntiCloaking() {
    var shells = document.querySelectorAll('[data-sv-seo-shell="isolated"]');
    var violations = [];
    var checked = 0;
    var elapsedMs = Date.now() - seoV25BootTs;
    Array.prototype.forEach.call(shells, function (sh) {
      var nodes = sh.querySelectorAll('h1, h2, h3, p, li, dd, summary');
      Array.prototype.forEach.call(nodes, function (n) {
        if (n.hidden || (n.closest && n.closest('[hidden], details:not([open])'))) return;
        var txt = String(n.textContent || '').trim();
        if (!txt) return;
        checked++;
        var cs = global.getComputedStyle ? global.getComputedStyle(n) : null;
        if (!cs) return;
        var fs = parseFloat(cs.fontSize || '14');
        var op = parseFloat(cs.opacity || '1');
        if (cs.display === 'none') violations.push({ tag: n.tagName, reason: 'display:none', text: txt.slice(0, 40) });
        else if (cs.visibility === 'hidden') violations.push({ tag: n.tagName, reason: 'visibility:hidden', text: txt.slice(0, 40) });
        else if (fs <= 0) violations.push({ tag: n.tagName, reason: 'font-size:0', text: txt.slice(0, 40) });
        else if (op <= 0.01 && elapsedMs > 1200) violations.push({ tag: n.tagName, reason: 'opacity:0>1200ms', text: txt.slice(0, 40) });
      });
    });
    return {
      version: '2.5.0',
      checkedNodes: checked,
      elapsedMs: elapsedMs,
      violations: violations,
      passed: violations.length === 0
    };
  }

  function getCanonicalAndHreflangAudit() {
    var canonLink = document.querySelector('link[rel="canonical"]');
    var hrefs = {};
    Array.prototype.forEach.call(document.querySelectorAll('link[rel="alternate"][hreflang]'), function (el) {
      hrefs[String(el.getAttribute('hreflang') || '').toLowerCase()] = el.getAttribute('href') || '';
    });
    var canonHref = canonLink ? (canonLink.getAttribute('href') || '') : '';
    return {
      canonicalHref: canonHref,
      canonicalLockedHref: canonicalLockedHref,
      canonicalHasQuery: canonHref.indexOf('?') !== -1,
      canonicalImmune: !!canonHref && canonHref.indexOf('?') === -1 && (!canonicalLockedHref || canonHref === canonicalLockedHref),
      hreflangs: hrefs,
      hreflangClosedLoop: !!(hrefs['en-us'] && hrefs['en-gb'] && hrefs['en-ca'] && hrefs['x-default'])
    };
  }

  global.SVSeoSentinelV25 = {
    version: '2.5.0',
    lockCanonicalAndHreflang: lockCanonicalAndHreflang,
    auditComputedAntiCloaking: auditComputedAntiCloaking,
    getCanonicalAndHreflangAudit: getCanonicalAndHreflangAudit,
    getAuditReport: function () {
      var coreDrift = (global.SVSeoIsolationSentinel && typeof global.SVSeoIsolationSentinel.getDriftReport === 'function')
        ? global.SVSeoIsolationSentinel.getDriftReport()
        : { driftPct: 0, hashMatched: true, fallback: 'no-fx-core-on-page' };
      return {
        version: '2.5.0',
        coreDrift: coreDrift,
        antiCloaking: auditComputedAntiCloaking(),
        canonicalAndHreflang: getCanonicalAndHreflangAudit()
      };
    }
  };

  function mountArrivalParamEcho() {
    if (!global.location || !global.location.search) return;
    if (document.querySelector('[data-sv-arrival-echo="true"]')) return;
    var isPolicy = !!document.querySelector('[data-sv-trust-mode="policy-lite"], [data-sv-layout="policy-lite"]');
    if (isPolicy) return;
    var params = safe(function () { return new URLSearchParams(global.location.search); }, null);
    if (!params) return;
    var from = (params.get('from') || '').trim();
    var preset = (params.get('preset') || '').trim();
    var track = (params.get('track') || '').trim();
    if (!from && !preset && !track) return;
    var parts = [];
    if (from === 'home-hero') parts.push('From Home Hero');
    else if (from) parts.push('From ' + from.replace(/[^a-zA-Z0-9_-]/g, ' '));
    if (preset) parts.push('Preset: ' + preset.replace(/-/g, ' '));
    if (track) parts.push('Track: ' + track.replace(/-/g, ' '));
    if (!parts.length) return;
    var main = document.getElementById('MainContent');
    if (!main) return;
    var bar = document.createElement('div');
    bar.setAttribute('data-sv-arrival-echo', 'true');
    bar.setAttribute('role', 'status');
    bar.style.cssText = 'display:inline-flex;align-items:center;gap:8px;margin:12px 16px 0;padding:5px 12px;border-radius:999px;border:1px solid var(--sv-border-warm);background:var(--sv-paper-subtle);color:var(--sv-ink);font-size:12px;font-weight:600;line-height:1.35;';
    bar.textContent = parts.join(' · ');
    main.insertBefore(bar, main.firstChild);
  }

  function lazyLoadWaveFx2FromRuntime() {
    var p = (global.location && global.location.pathname) || '';
    if (/^(\/[a-z]{2,3}-[a-z]{2})?\/(checkout|cart)(\/|$)/i.test(p)) return;
    if (document.querySelector('[data-sv-trust-mode="policy-lite"], [data-sv-layout="policy-lite"], [data-sv-sub-layer="4B"]')) return;
    var ds = (document.body && document.body.dataset) || {};
    if (ds.svFxEnabled === 'false') return;
    var base = document.querySelector('script[src*="sv-tpl-runtime.js"]');
    var rootFx = base ? String(base.getAttribute('src') || '').replace(/\/sv-templates\/sv-tpl-runtime\.js.*$/, '/sv-driver/fx/') : '/public/sv-driver/fx/';

    if (!global.SVFxEditorialStagger && !document.querySelector('script[data-sv-fx-stagger-loader="true"]')) {
      var s0 = document.createElement('script');
      s0.setAttribute('data-sv-fx-stagger-loader', 'true');
      s0.defer = true;
      s0.src = rootFx + 'component/sv-fx-editorial-stagger.js';
      if (document.head) document.head.appendChild(s0);
    }

    if (ds.svFxOpening !== 'false' && !global.SVFxOpeningSeam && !document.querySelector('script[data-sv-fx-opening-loader="true"]')) {
      var s1 = document.createElement('script');
      s1.setAttribute('data-sv-fx-opening-loader', 'true');
      s1.defer = true;
      s1.src = rootFx + 'opening/sv-fx-opening-seam.js';
      if (document.head) document.head.appendChild(s1);
    }

    if (ds.svFxPage !== 'false') {
      if (!document.querySelector('link[data-sv-fx-page-css="true"]')) {
        var lk = document.createElement('link');
        lk.setAttribute('data-sv-fx-page-css', 'true');
        lk.rel = 'stylesheet';
        lk.href = rootFx + 'page/sv-fx-page-spatial-v2.css';
        if (document.head) document.head.appendChild(lk);
      }
      if (!global.SVFxPageSpatialV2 && !document.querySelector('script[data-sv-fx-page-loader="true"]')) {
        var s2 = document.createElement('script');
        s2.setAttribute('data-sv-fx-page-loader', 'true');
        s2.defer = true;
        s2.src = rootFx + 'page/sv-fx-page-spatial-v2.js';
        if (document.head) document.head.appendChild(s2);
      }
    }
  }

  function bindMarketHeaderSync() {
    lockCanonicalAndHreflang();
    mountArrivalParamEcho();
    lazyLoadWaveFx2FromRuntime();
    var s = getStore();
    if (s && typeof s.getState === 'function') {
      syncHeaderMarketSelect(s.getState().market);
    }
    syncViewModePreference();
    mountGlobalBrandAndFxCarriers();

    if (runtimeGlobalSyncBound) return;
    runtimeGlobalSyncBound = true;

    global.addEventListener('sv:eco:change', function (e) {
      var st = (e && e.detail && e.detail.state) || (getStore() && getStore().getState());
      if (!st) return;
      if (st.market) syncHeaderMarketSelect(st.market);
      if (st.view_mode) {
        writeViewPrefStorage(st.view_mode);
        syncViewToggleButtons(st.view_mode);
      }
    });

    global.addEventListener('storage', function (e) {
      if (!e) return;
      if (e.key === VIEW_PREF_KEY && e.newValue) {
        var nextMode = prefToViewMode(e.newValue);
        if (nextMode) syncViewModePreference(nextMode);
      }
    });
  }
  if (document.readyState !== 'loading') bindMarketHeaderSync();
  else document.addEventListener('DOMContentLoaded', bindMarketHeaderSync);

  global.SVTemplateRuntime = {
    version: '1.9.0',
    resolveBrandAssetUrl: resolveBrandAssetUrl,
    mountGlobalBrandAndFxCarriers: mountGlobalBrandAndFxCarriers,
    DATA_PRIORITY: DATA_PRIORITY,
    SHIPPING_DEBOUNCE_MS: SHIPPING_DEBOUNCE_MS,
    SHIPPING_CACHE_TTL_MS: SHIPPING_CACHE_TTL_MS,
    DESKTOP_RAF_IDLE_MS: DESKTOP_RAF_IDLE_MS,
    CHECKOUT_MARKER_IDS: CHECKOUT_MARKER_IDS,
    VIEW_PREF_KEY: VIEW_PREF_KEY,
    fetchC03Metadata: fetchC03Metadata,
    getC03Item: getC03Item,
    mergeItemWithC03: mergeItemWithC03,
    isCaMonth1Allowed: isCaMonth1Allowed,
    getSkippedEmptyPostQuoteCount: function () { return skippedEmptyPostQuoteCount; },
    buildR46QuotePayload: buildR46QuotePayload,
    evaluateDualDiscount: evaluateDualDiscount,
    resolveItemFulfillment: resolveItemFulfillment,
    resolveItemImage: resolveItemImage,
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
    syncViewToggleButtons: syncViewToggleButtons,
    syncViewModePreference: syncViewModePreference,
    createOnDemandRenderer: createOnDemandRenderer,
    initDesktopWaveAndCopySettle: initDesktopWaveAndCopySettle,
    triggerTactile: triggerTactile,
    runPreflightBreaker: runPreflightBreaker,
    applyRuntimeBreaker: applyRuntimeBreaker,
    clearShippingCache: function () { shippingCache = Object.create(null); }
  };
})(window);
