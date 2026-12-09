/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 4-B: Live Cutover Template Runtime Helper
 * Path: web/public/sv-templates/sv-tpl-runtime.js
 * Zero edits to 18 frozen Stage 1 bedrock files. Provides:
 *   1. Canonical 3-Market Mapper (en-us -> us/USD | en-gb -> gb/GBP | en-ca -> ca/CAD)
 *   2. Bundle r004 Live 3 Routes (GET /ship/classes, /bundle/pool, /bundle/offer)
 *      + SVModelDataPort live provider + air_mto lock + 3000ms silent fallback
 *   3. Shipping 001H-R47.1 POST /quote (4+1 modes, Remote surcharge, Restricted gate)
 *   4. Desktop 1440px+ r3 4-plane Z-wave & on-demand RAF (500ms idle auto-pause)
 *   5. Mobile 375px tactile physics, dual-stage breaker & Global Customer Help loader
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;
  if (global.SVTemplateRuntime && global.SVTemplateRuntime.version === '2.0.0') return;

  var DATA_PRIORITY = 'LIVE_BUNDLE_WORKER_FIRST_THEN_C03_METADATA_THEN_STATIC_MEDIA_V3';
  var WORKER_TIMEOUT_MS = 3000;
  var SHIPPING_DEBOUNCE_MS = 350;
  var SHIPPING_CACHE_TTL_MS = 15000;
  var DESKTOP_RAF_IDLE_MS = 500;
  var c03MetadataPromise = null;
  var c03DataCache = null;
  var c03ById = Object.create(null);
  var mediaV3Promise = null;
  var mediaV3ById = Object.create(null);
  var shipClassesPromise = null;
  var shipClassesCache = null;
  var liveItemById = Object.create(null);
  var liveItemsByMarket = Object.create(null);
  var bundlePoolCache = Object.create(null);
  var defaultCollectionByMarket = Object.create(null);
  var skippedEmptyPostQuoteCount = 0;
  var faultInjection = {
    forceTimeout: false,
    forceBundleTimeout: false,
    forceShippingTimeout: false
  };
  var restrictedCheckoutLockState = {
    locked: false,
    market: 'en-us',
    postalCode: ''
  };

  var CHECKOUT_MARKER_IDS = {
    regAir: '16077757929307287092261170',
    mtoAir: '16077757944442684737921170',
    combine: '16077757954209037718031170',
    hd: '16077757961400088037741170',
    matson: '16077757970738622012191170'
  };

  var MARKET_CONTEXTS = {
    'en-us': {
      routeMarket: 'en-us',
      workerMarket: 'us',
      country: 'US',
      currency: 'USD',
      symbol: '$',
      urbanBaselinePostcode: '10001',
      postcodeLabel: 'Destination ZIP Code',
      postcodePlaceholder: '10001'
    },
    'en-gb': {
      routeMarket: 'en-gb',
      workerMarket: 'gb',
      country: 'GB',
      currency: 'GBP',
      symbol: '£',
      urbanBaselinePostcode: 'SW1A 1AA',
      postcodeLabel: 'Destination Postcode',
      postcodePlaceholder: 'SW1A 1AA'
    },
    'en-ca': {
      routeMarket: 'en-ca',
      workerMarket: 'ca',
      country: 'CA',
      currency: 'CAD',
      symbol: 'C$',
      urbanBaselinePostcode: 'M5V 2T6',
      postcodeLabel: 'Destination Postal Code',
      postcodePlaceholder: 'M5V 2T6'
    }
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

  function resolveMarketContext(rawMarketOrPath) {
    var path = (global.location && global.location.pathname) || '';
    var pathMatch = /^\/(en-us|en-gb|en-ca)(?=\/|$)/i.exec(path);
    var storeMarket = safe(function () {
      var s = getStore();
      return s && typeof s.getState === 'function' ? s.getState().market : '';
    }, '');
    var raw = String(rawMarketOrPath || (pathMatch ? pathMatch[1] : '') || storeMarket || 'en-us').trim().toLowerCase();
    if (raw === 'en-gb' || raw === 'gb' || raw === 'uk' || raw === 'gbp') return MARKET_CONTEXTS['en-gb'];
    if (raw === 'en-ca' || raw === 'ca' || raw === 'cad') return MARKET_CONTEXTS['en-ca'];
    return MARKET_CONTEXTS['en-us'];
  }

  function withHardTimeout(promise, ms, timeoutReason) {
    var limit = Math.max(200, Math.min(WORKER_TIMEOUT_MS, Number(ms || WORKER_TIMEOUT_MS)));
    return new Promise(function (resolve) {
      var settled = false;
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        resolve({ ok: false, status: 0, reason: timeoutReason || 'TIMEOUT_3000MS', data: null });
      }, limit);
      Promise.resolve(promise).then(function (res) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(res || { ok: false, status: 0, reason: 'EMPTY_RESPONSE', data: null });
      }).catch(function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve({ ok: false, status: 0, reason: timeoutReason || 'NETWORK_ERROR', data: null });
      });
    });
  }

  function readSessionPostcode(routeMarket) {
    var mctx = resolveMarketContext(routeMarket);
    return safe(function () {
      return global.sessionStorage ? String(global.sessionStorage.getItem('sv_cart_postcode_' + mctx.routeMarket) || '') : '';
    }, '');
  }

  function writeSessionPostcode(routeMarket, value) {
    var mctx = resolveMarketContext(routeMarket);
    var clean = String(value || '').replace(/\s+/g, ' ').trim();
    safe(function () {
      if (global.sessionStorage) {
        if (clean) global.sessionStorage.setItem('sv_cart_postcode_' + mctx.routeMarket, clean);
        else global.sessionStorage.removeItem('sv_cart_postcode_' + mctx.routeMarket);
      }
    }, undefined);
    return clean;
  }

  /* --------------------------------------------------------------------------
   * 0. Global Header Market Select Sync (without touching frozen header HTML)
   * -------------------------------------------------------------------------- */
  function syncHeaderMarketSelect(market) {
    var m = resolveMarketContext(market).routeMarket;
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
   *     Strict Priority: Live Worker + /ship/classes > C-03 > Static Fallback
   * -------------------------------------------------------------------------- */
  function normalizeFulfillmentType(raw) {
    var v = String(raw || 'regular').toLowerCase().replace(/[\s-]+/g, '_');
    if (v === 'air_mto' || v === 'air_only' || v === 'aironly' || v === 'special') return 'air_only';
    if (v === 'mto_bespoke' || v === 'bespoke') return 'mto_bespoke';
    if (v === 'mto_express' || v === 'mto' || v === 'on_demand' || v === 'ondemand') return 'mto_express';
    return 'regular';
  }

  function renderFulfillmentBadge(rawType, meta) {
    var ft = normalizeFulfillmentType(rawType);
    var isAirMto = !!(meta && (meta.effective_shipping_class === 'air_mto' || meta.isAirMto === true));
    var span = document.createElement('span');
    span.setAttribute('data-sv-fulfillment-badge', ft);
    if (ft === 'air_only') {
      span.className = 'sv-fulfillment-tag sv-fulfillment-tag--air-only';
      span.setAttribute('data-sv-required-method', 'air');
      if (isAirMto) {
        span.setAttribute('data-sv-shipping-class', 'air_mto');
        span.title = 'Made to order · Ships independently by Air DDP (locked)';
        span.textContent = 'Air Only · 7-Day';
      } else {
        span.title = 'Ships independently by Air DDP';
        span.textContent = 'Air Only';
      }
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

  /* Static fallback ONLY when live /ship/classes or /bundle/pool is unavailable */
  var KNOWN_AIR_ONLY_IDS = {
    '16077872741237729594831170': true,
    '16075695105851478577721170': true,
    '16077872915372480988191170': true,
    '16075694914656815091701170': true,
    '16077605699654477436681170': true,
    '16077605699676623362151170': true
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

  function enrichSlotWithLiveMeta(it) {
    if (!it || typeof it !== 'object') return it;
    var pid = String(it.product_id || it.sku_id || it.skuId || '');
    var live = (pid && liveItemById[pid]) || (it.handle && liveItemById[String(it.handle)]) || null;
    var c03 = (pid && c03ById[pid]) || (it.handle && c03ById[String(it.handle)]) || null;
    var sc = shipClassesCache;
    var inAir = !!(sc && pid && ((sc.airMap && sc.airMap[pid]) || (sc.airOnlyMap && sc.airOnlyMap[pid])));
    var inMto = !!(sc && pid && sc.mtoMap && sc.mtoMap[pid]);
    var isAirMto = (inAir && inMto) ||
      it.effective_shipping_class === 'air_mto' ||
      (live && live.effective_shipping_class === 'air_mto');
    var isAirLocked = isAirMto || inAir ||
      it.air_only === true || it.airOnly === true || it.requiredMethod === 'air' ||
      (live && (live.air_only === true || live.airOnly === true || live.requiredMethod === 'air')) ||
      !!KNOWN_AIR_ONLY_IDS[pid];
    var resolvedFt = isAirLocked
      ? 'air_only'
      : normalizeFulfillmentType(
          (live && live.fulfillment_type) ||
          (inMto ? 'mto_express' : '') ||
          it.fulfillment_type || it.fulfillmentType ||
          (c03 && c03.fulfillment_type) || 'regular'
        );
    var grams = Number(it.grams || (live && live.grams) || (c03 && c03.grams) || 400);
    return Object.assign({}, c03 || {}, live || {}, it, {
      product_id: pid || (live && live.product_id) || (c03 && c03.product_id) || '',
      sku_id: String(it.sku_id || pid || ''),
      fulfillment_type: resolvedFt,
      effective_shipping_class: isAirMto ? 'air_mto' : (isAirLocked ? 'air_only' : ((resolvedFt === 'mto_express' || resolvedFt === 'mto_bespoke') ? 'mto' : 'regular')),
      requiredMethod: isAirLocked ? 'air' : ((live && live.requiredMethod) || it.requiredMethod || null),
      air_only: isAirLocked,
      airOnly: isAirLocked,
      freight_discount_eligible: !isAirLocked && it.freight_discount_eligible !== false,
      bundle_eligible: it.bundle_eligible !== false,
      grams: grams > 0 ? grams : 400,
      collection_id: it.collection_id || (live && live.collection_id) || ''
    });
  }

  function resolveItemFulfillment(it) {
    var enriched = enrichSlotWithLiveMeta(it);
    if (!enriched) return 'regular';
    if (enriched.effective_shipping_class === 'air_mto' || enriched.requiredMethod === 'air' || enriched.air_only === true || enriched.airOnly === true) {
      return 'air_only';
    }
    return normalizeFulfillmentType(enriched.fulfillment_type || enriched.fulfillmentType || enriched.shippingClass);
  }

  function resolveItemImage(it) {
    if (!it || typeof it !== 'object') return '/public/sv-copy/samples/pool4-tabletop-4000k.webp';
    var pid = String(it.product_id || it.sku_id || it.skuId || '');
    var handle = String(it.handle || '');
    var portItem = (global.SVModelDataPort && typeof global.SVModelDataPort.getItemById === 'function' && pid)
      ? global.SVModelDataPort.getItemById(pid)
      : null;
    var mctx = resolveMarketContext(it.market);
    var marketMap = liveItemsByMarket[mctx.workerMarket] || null;
    var marketLive = (marketMap && ((pid && marketMap[pid]) || (handle && marketMap[handle]))) || null;
    var live = marketLive || (pid && liveItemById[pid]) || (handle && liveItemById[handle]) || null;
    var c03 = (pid && c03ById[pid]) || (handle && c03ById[handle]) || null;
    var med = (pid && mediaV3ById[pid]) || null;

    var candidates = [
      it.clean_override_url,
      it.image,
      it.image_url,
      it.primary_image_url,
      portItem && (portItem.clean_override_url || portItem.image || portItem.image_url || portItem.primary_image_url),
      live && (live.clean_override_url || live.image || live.image_url || live.primary_image_url),
      c03 && (c03.clean_override_url || c03.image || c03.image_url || c03.primary_image_url),
      med && (med.clean_override_url || med.image),
      pid && KNOWN_PRODUCT_IMAGES[pid]
    ];
    for (var i = 0; i < candidates.length; i++) {
      if (candidates[i] && String(candidates[i]).trim()) return String(candidates[i]).trim();
    }
    var poolNum = Number(it.pool_number || (live && live.pool_number) || (c03 && c03.pool_number) || 4);
    var ft = String(it.fulfillment_type || (live && live.fulfillment_type) || '');
    if (ft === 'air_only' || poolNum === 2 || poolNum === 3) return '/public/sv-copy/samples/scene-choco-4000k.webp';
    if (poolNum === 1) return '/public/sv-copy/samples/scene-coffee-4000k.webp';
    if (poolNum === 5 || ft === 'mto_express') return '/public/sv-copy/samples/pool5-monogram-4000k.webp';
    return '/public/sv-copy/samples/pool4-tabletop-4000k.webp';
  }

  function repriceBoxSlotsForMarket(slots, market, liveQuote, extraCatalog) {
    var mctx = resolveMarketContext(market);
    var extraMap = Object.create(null);
    (Array.isArray(extraCatalog) ? extraCatalog : []).forEach(function (it) {
      if (!it) return;
      if (it.product_id) extraMap[String(it.product_id)] = it;
      if (it.sku_id) extraMap[String(it.sku_id)] = it;
      if (it.handle) extraMap[String(it.handle)] = it;
    });
    var marketMap = liveItemsByMarket[mctx.workerMarket] || Object.create(null);
    var cachedPool = bundlePoolCache[mctx.workerMarket];
    if (cachedPool && cachedPool.data && Array.isArray(cachedPool.data.items)) {
      cachedPool.data.items.forEach(function (it) {
        if (!it) return;
        if (it.product_id && !marketMap[String(it.product_id)]) marketMap[String(it.product_id)] = it;
        if (it.sku_id && !marketMap[String(it.sku_id)]) marketMap[String(it.sku_id)] = it;
      });
    }

    var repricedSlots = [];
    var excludedSlots = [];
    var subtotalMinor = 0;
    var eligibleCount = 0;
    var hasMtoExpress = false;

    (Array.isArray(slots) ? slots : []).forEach(function (raw) {
      if (!raw) return;
      var pid = String(raw.product_id || raw.sku_id || raw.skuId || '');
      var handle = String(raw.handle || '');
      var marketHit = (pid && (extraMap[pid] || marketMap[pid])) || (handle && (extraMap[handle] || marketMap[handle])) || null;
      var base = enrichSlotWithLiveMeta(Object.assign({}, raw, { market: mctx.routeMarket }));
      var candidate = marketHit ? Object.assign({}, base, marketHit) : base;

      if (mctx.workerMarket === 'ca' && (!isCaMonth1Allowed(candidate) || Number(candidate.pool_number) < 4)) {
        excludedSlots.push(candidate);
        return;
      }

      var priceMinor = 0;
      if (marketHit && Number(marketHit.price_minor) > 0) {
        priceMinor = Number(marketHit.price_minor);
      } else {
        var c03 = (pid && c03ById[pid]) || (handle && c03ById[handle]) || null;
        var slotCurr = String(raw.currency || '').toUpperCase();
        var baseUsdMinor = (c03 && Number(c03.price_minor) > 0)
          ? Number(c03.price_minor)
          : Number(raw.price_minor || candidate.price_minor || 0);
        if (slotCurr && slotCurr === mctx.currency && Number(raw.price_minor) > 0) {
          priceMinor = Number(raw.price_minor);
        } else {
          priceMinor = convertUsdCentsForMarket(baseUsdMinor, mctx.workerMarket);
        }
      }

      var imgUrl = resolveItemImage(Object.assign({}, candidate, { market: mctx.routeMarket }));
      var qty = Math.max(1, Number(raw.qty || raw.quantity || 1));
      var finalSlot = Object.assign({}, candidate, {
        price_minor: priceMinor,
        currency: mctx.currency,
        market: mctx.routeMarket,
        image: imgUrl,
        qty: qty
      });

      repricedSlots.push(finalSlot);
      if (finalSlot.bundle_eligible !== false) {
        eligibleCount += qty;
        subtotalMinor += priceMinor * qty;
      }
      if (finalSlot.fulfillment_type === 'mto_express') hasMtoExpress = true;
    });

    var tierPercent = eligibleCount >= 6 ? 10 : (eligibleCount >= 4 ? 8 : (eligibleCount >= 3 ? 5 : 0));
    var discountPercent = tierPercent;
    var code = tierPercent === 10 ? 'SV-ROUTINE-10' : (tierPercent === 8 ? 'SV-ROUTINE-8' : (tierPercent === 5 ? 'SV-ROUTINE-5' : ''));

    if (liveQuote && typeof liveQuote === 'object') {
      var qCount = Number(liveQuote.count);
      var qMarket = String(liveQuote.market || '').toLowerCase();
      var qPct = typeof liveQuote.discount_percent === 'number'
        ? liveQuote.discount_percent
        : (typeof liveQuote.discount_pct === 'number' ? liveQuote.discount_pct : (typeof liveQuote.percent === 'number' ? liveQuote.percent : null));
      if (qPct !== null && (isNaN(qCount) || qCount === eligibleCount) && (!qMarket || qMarket === mctx.workerMarket)) {
        discountPercent = qPct;
        if (liveQuote.code) code = String(liveQuote.code);
      }
    }

    var discountMinor = Math.round(subtotalMinor * discountPercent / 100);
    var totalMinor = Math.max(0, subtotalMinor - discountMinor);
    var s = getStore();
    var fmt = s && typeof s.formatMoney === 'function'
      ? function (v) { return s.formatMoney(v, mctx.routeMarket); }
      : function (v) { return mctx.symbol + (Number(v || 0) / 100).toFixed(2); };

    return {
      market: mctx.routeMarket,
      workerMarket: mctx.workerMarket,
      currency: mctx.currency,
      slots: repricedSlots,
      excludedSlots: excludedSlots,
      count: eligibleCount,
      max_slots: 6,
      subtotal_minor: subtotalMinor,
      discount_percent: discountPercent,
      discount_minor: discountMinor,
      saving_minor: discountMinor,
      total_minor: totalMinor,
      code: discountPercent > 0 ? code : '',
      has_mto_express: hasMtoExpress,
      formatted_subtotal: fmt(subtotalMinor),
      formatted_saving: fmt(discountMinor),
      formatted_total: fmt(totalMinor)
    };
  }

  function syncBoxTotalDisplays(repriced) {
    if (!repriced) return;
    safe(function () {
      Array.prototype.forEach.call(document.querySelectorAll('[data-sv-box-total]'), function (el) {
        el.textContent = repriced.formatted_total;
      });
      Array.prototype.forEach.call(document.querySelectorAll('[data-sv-box-count]'), function (el) {
        el.textContent = String(repriced.count) + '/' + String(repriced.max_slots || 6);
      });
    }, undefined);
  }

  function evaluateDualDiscount(items) {
    var list = Array.isArray(items) ? items : [];
    var productEligibleCount = 0;
    var freightEligibleCount = 0;
    var airOnlyCount = 0;
    list.forEach(function (raw) {
      var it = enrichSlotWithLiveMeta(raw);
      var qty = Math.max(1, Number(it.qty || it.quantity || 1));
      var ft = resolveItemFulfillment(it);
      var bElig = it.bundle_eligible !== false;
      var fElig = bElig && ft !== 'air_only' && it.requiredMethod !== 'air' && it.freight_discount_eligible !== false;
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
   * 1. Shipping 001H-R47.1 Adapter: POST /quote (4+1 modes, Remote, Restricted)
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
    if (st && Array.isArray(st.boxes) && st.boxes.length) {
      var active = st.boxes.filter(function (b) { return b && b.box_id === st.active_box_id; })[0] || st.boxes[0];
      if (active && Array.isArray(active.slots)) return active.slots;
    }
    return [];
  }

  function buildShippingQuotePayload(opts) {
    opts = opts || {};
    var s = getStore();
    var mctx = resolveMarketContext(opts.market);
    var spIn = opts.shippingPreferences || {};
    var mkObj = opts.markersObj || {};
    var markers = Array.isArray(opts.markers) ? opts.markers : [];
    var mergeAllByAir = spIn.mergeAllByAir !== undefined
      ? !!spIn.mergeAllByAir
      : !!mkObj.mergeAllByAir;
    var combineNonAir = mergeAllByAir
      ? false
      : (spIn.combineNonAir !== undefined
        ? !!spIn.combineNonAir
        : (mkObj.combine !== undefined ? !!mkObj.combine : markers.indexOf(CHECKOUT_MARKER_IDS.combine) !== -1));
    var regularMethod = mergeAllByAir
      ? 'air'
      : String(spIn.regularMethod || ((mkObj.regAir || markers.indexOf(CHECKOUT_MARKER_IDS.regAir) !== -1) ? 'air' : 'sea')).toLowerCase();
    var mtoMethod = mergeAllByAir
      ? 'air'
      : String(spIn.mtoMethod || ((mkObj.mtoAir || markers.indexOf(CHECKOUT_MARKER_IDS.mtoAir) !== -1) ? 'air' : 'sea')).toLowerCase();

    var rawPostcode = opts.postalCode !== undefined ? String(opts.postalCode) : readSessionPostcode(mctx.routeMarket);
    var normalizedPostcode = String(rawPostcode || '').replace(/\s+/g, ' ').trim();
    var effectivePostalCode = normalizedPostcode || mctx.urbanBaselinePostcode;

    var sourceItems = (Array.isArray(opts.items) && opts.items.length) ? opts.items : getActiveBoxSlots(s);
    var mappedItems = [];
    var productIds = [];
    sourceItems.forEach(function (raw) {
      var it = enrichSlotWithLiveMeta(raw);
      var pid = String((it && (it.product_id || it.sku_id || it.skuId)) || '').trim();
      if (!pid || !/^\d{6,}$/.test(pid)) return;
      var qty = Math.max(1, Number(it.qty || it.quantity || 1));
      var priceMinor = Math.max(0, Number(it.price_minor !== undefined ? it.price_minor : (it.price !== undefined ? it.price : (it.unitPriceCents || 0))));
      var grams = Math.max(1, Number(it.grams || 400));
      productIds.push(pid);
      mappedItems.push({
        product_id: pid,
        quantity: qty,
        price: priceMinor,
        grams: grams
      });
    });

    if (mappedItems.length === 0) {
      var fallbackPid = mctx.workerMarket === 'ca' ? '16078190337850230773211170' : '16078190337773894438541170';
      var fallbackPrice = mctx.workerMarket === 'ca' ? 3800 : 2800;
      productIds.push(fallbackPid);
      mappedItems.push({ product_id: fallbackPid, quantity: 1, price: fallbackPrice, grams: 400 });
    }

    return {
      payload: {
        country: opts.country || mctx.country,
        currency: opts.currency || mctx.currency,
        postalCode: effectivePostalCode,
        productIds: productIds,
        items: mappedItems,
        shippingPreferences: {
          regularMethod: regularMethod === 'air' ? 'air' : 'sea',
          mtoMethod: mtoMethod === 'air' ? 'air' : 'sea',
          combineNonAir: combineNonAir,
          mergeAllByAir: mergeAllByAir
        }
      },
      meta: {
        routeMarket: mctx.routeMarket,
        isUrbanBaseline: !normalizedPostcode,
        userPostalCode: normalizedPostcode,
        seaCarrier: String(opts.seaCarrier || mkObj.seaCarrier || '')
      }
    };
  }

  function pickPreferredService(services, seaCarrier) {
    if (!Array.isArray(services) || !services.length) return null;
    if (seaCarrier === 'hd' || seaCarrier === 'matson') {
      for (var i = 0; i < services.length; i++) {
        var code = String((services[i] && services[i].serviceCode) || '').toLowerCase();
        if (code.indexOf(seaCarrier) !== -1) return services[i];
      }
    }
    return services[0];
  }

  function parseQuoteBreakdown(data, opts) {
    opts = opts || {};
    var seaCarrier = String(opts.seaCarrier || '');
    var empty = {
      ok: false,
      isRestricted: false,
      isCombineConflict: false,
      isRemoteArea: false,
      areaState: 'UNVERIFIED',
      areaReason: '',
      unavailableMethodGroups: [],
      baseShippingMinor: 0,
      remoteSurchargeMinor: 0,
      allBaseFree: false,
      remoteFeeLookupRequired: false,
      remoteNotice: null,
      groupSummaries: [],
      primaryTrack: null,
      etaSummary: '',
      bundleSeaPerk: data ? data.bundleSeaPerk : null
    };
    if (!data || typeof data !== 'object' || data.ok !== true) return empty;

    var areaState = (data.area && data.area.state) ? String(data.area.state).toUpperCase() : 'STANDARD';
    var isRestricted = areaState === 'RESTRICTED' || data.reason === 'restricted-area';
    var isCombineConflict = !isRestricted && data.available === false && data.reason === 'combined_non_air_methods_must_match';
    var remoteNotice = (data.notices && data.notices.remoteArea) || null;
    var isRemoteArea = !isRestricted && (areaState === 'REMOTE' || !!remoteNotice);

    var groups = (data.groups && typeof data.groups === 'object') ? data.groups : {};
    var groupOrder = ['combinedAir', 'combinedNonAir', 'regular', 'onDemand', 'airOnly'];
    Object.keys(groups).forEach(function (k) {
      if (groupOrder.indexOf(k) === -1) groupOrder.push(k);
    });

    var groupLabels = {
      combinedAir: 'All Items Merged (Air DDP)',
      combinedNonAir: 'Combined Non-Air Parcel',
      regular: 'Regular Parcel',
      onDemand: 'MTO 7-Day Parcel',
      airOnly: 'Air Only Parcel'
    };

    var unavailableMethodGroups = [];
    var groupSummaries = [];
    var baseShippingMinor = 0;
    var remoteSurchargeMinor = 0;
    var activeServiceCount = 0;
    var freeServiceCount = 0;
    var primaryTrack = null;
    var remoteFeeLookupRequired = !!(remoteNotice && remoteNotice.feeLookupRequired);

    groupOrder.forEach(function (gk) {
      var g = groups[gk];
      if (!g || typeof g !== 'object') return;
      if (!primaryTrack && Array.isArray(g.tracks) && g.tracks.length) {
        primaryTrack = g.tracks[0];
      }
      if (g.available === false && g.reason === 'selected_shipping_method_unavailable') {
        unavailableMethodGroups.push({
          groupKey: gk,
          selectedMethod: g.shippingPolicy && g.shippingPolicy.selectedMethod,
          availableMethods: (g.shippingPolicy && g.shippingPolicy.availableMethods) || []
        });
      }
      var svc = pickPreferredService(g.services, seaCarrier);
      if (!svc) return;
      activeServiceCount++;
      var finalMinor = Math.max(0, Number(svc.finalRateMinor || 0));
      var normalMinor = Math.max(0, Number(svc.normalRateMinor !== undefined ? svc.normalRateMinor : finalMinor));
      var svcBase = 0;
      var svcRemote = 0;
      if (svc.free === true) {
        freeServiceCount++;
        svcBase = 0;
        if (isRemoteArea && finalMinor > 0) svcRemote = finalMinor;
      } else if (isRemoteArea && finalMinor > normalMinor) {
        svcBase = normalMinor;
        svcRemote = finalMinor - normalMinor;
      } else {
        svcBase = finalMinor;
        svcRemote = 0;
      }
      baseShippingMinor += svcBase;
      remoteSurchargeMinor += svcRemote;
      groupSummaries.push({
        key: gk,
        label: groupLabels[gk] || gk,
        serviceName: svc.serviceName || '',
        capability: svc.capability || '',
        etaLabel: (svc.eta && svc.eta.label) || '',
        baseMinor: svcBase,
        remoteMinor: svcRemote,
        free: svc.free === true,
        selectedMethod: (g.shippingPolicy && g.shippingPolicy.selectedMethod) || svc.capability || ''
      });
    });

    if (isRemoteArea && remoteSurchargeMinor === 0 && remoteNotice && Array.isArray(remoteNotice.feeLookupRequiredServices)) {
      var hasLookupLane = groupSummaries.some(function (gs) {
        return remoteNotice.feeLookupRequiredServices.indexOf(gs.capability) !== -1;
      });
      remoteFeeLookupRequired = remoteFeeLookupRequired && hasLookupLane;
    } else if (remoteSurchargeMinor > 0) {
      remoteFeeLookupRequired = false;
    }

    var allBaseFree = activeServiceCount > 0 && freeServiceCount === activeServiceCount && baseShippingMinor === 0;
    var etaSummary = data.eta_regular_days || data.etaText || (groupSummaries[0] && groupSummaries[0].etaLabel) || '';

    return {
      ok: true,
      isRestricted: isRestricted,
      isCombineConflict: isCombineConflict,
      isRemoteArea: isRemoteArea,
      areaState: areaState,
      areaReason: (data.area && data.area.reason) || data.reason || '',
      unavailableMethodGroups: unavailableMethodGroups,
      baseShippingMinor: baseShippingMinor,
      remoteSurchargeMinor: remoteSurchargeMinor,
      allBaseFree: allBaseFree,
      remoteFeeLookupRequired: remoteFeeLookupRequired,
      remoteNotice: remoteNotice,
      groupSummaries: groupSummaries,
      primaryTrack: primaryTrack,
      etaSummary: etaSummary,
      bundleSeaPerk: data.bundleSeaPerk || null,
      festival: data.festival || null
    };
  }

  function renderDynamicShipping(data, opts) {
    opts = opts || {};
    var nodes = document.querySelectorAll('[data-sv-shipping-dynamic]');
    if (!data || typeof data !== 'object' || data.ok !== true) {
      hideDynamicShipping();
      return;
    }
    var s = getStore();
    var mctx = resolveMarketContext(opts.market);
    var fmt = function (minor) { return s ? s.formatMoney(minor, mctx.routeMarket) : ''; };
    var breakdown = parseQuoteBreakdown(data, opts);
    var r47Perk = data.bundleSeaPerk || null;
    var seaPromo = data.bundle_sea_promo || data.bundleSeaPromo || null;
    var carrierRes = data.notices && data.notices.carrierRestrictionResolution;

    var activeSlots = getActiveBoxSlots(s);
    var dualEval = evaluateDualDiscount(activeSlots);

    Array.prototype.forEach.call(nodes, function (el) {
      var slotType = el.getAttribute('data-sv-shipping-dynamic');
      if (slotType === 'ddp-eta') {
        if (breakdown.isRestricted || !breakdown.etaSummary) {
          el.hidden = true;
        } else {
          var isTopbar = !!(el.closest && el.closest('.sv-ddp-topbar'));
          el.textContent = isTopbar ? (' · Est. ' + breakdown.etaSummary) : ('DDP Tax-Included · Est. ' + breakdown.etaSummary);
          el.hidden = false;
        }
      } else if (slotType === 'fsp-track') {
        var tr = breakdown.primaryTrack;
        if (breakdown.isRestricted || !tr) {
          el.hidden = true;
        } else {
          var ratio = Math.min(1, Math.max(0, Number(tr.progress || 0)));
          var fill = el.querySelector('.sv-fsp-fill');
          var label = el.querySelector('[data-sv-fsp-label]');
          var capLabel = String(tr.capability || 'sea').toUpperCase() === 'AIR' ? 'Air DDP' : 'Sea DDP';
          if (fill) fill.style.transform = 'scaleX(' + ratio.toFixed(3) + ')';
          if (label) {
            var remLocal = Number(tr.remainingLocalMinor || 0);
            label.textContent = (tr.unlocked === true || remLocal <= 0)
              ? ('Free Base ' + capLabel + ' unlocked')
              : ('Add ' + fmt(remLocal) + ' more for Free Base ' + capLabel);
          }
          el.hidden = false;
        }
      } else if (slotType === 'air-copay') {
        if (typeof data.air_copay_minor === 'number') {
          el.textContent = 'Optional Air Upgrade: +' + fmt(data.air_copay_minor);
          el.hidden = false;
        } else {
          el.hidden = true;
        }
      } else if (slotType === 'bundle-sea-promo') {
        var sp = opts.shippingPreferences || {};
        var isCombinedSea = !!(sp.combineNonAir && sp.regularMethod === 'sea' && sp.mtoMethod === 'sea');
        if (!dualEval.seaPerkThresholdMet || !isCombinedSea || breakdown.isRestricted) {
          el.hidden = true;
        } else if (r47Perk && r47Perk.applied && r47Perk.applied.applied === true) {
          var ap = r47Perk.applied;
          el.textContent = ap.freeBaseSea
            ? 'Bundle Sea Freight Perk: Free Base Sea DDP applied'
            : ('Bundle Sea Freight Perk: -' + fmt(ap.discountLocalMinor || ap.discountMinor || 0) + ' applied');
          el.hidden = false;
        } else if (r47Perk && r47Perk.applied === true) {
          el.textContent = r47Perk.label || 'Bundle Sea Freight Perk applied';
          el.hidden = false;
        } else if (seaPromo && seaPromo.active === true && seaPromo.label) {
          el.textContent = seaPromo.label;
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
      } else if (slotType === 'combine-conflict' || slotType === 'method-notice') {
        /* Managed directly by sv-tpl-cart.js state controller */
      } else {
        el.hidden = true;
      }
    });
  }

  function executeShippingFetch(key, built, opts) {
    var d = getDriver();
    var s = getStore();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', cached: false, meta: built.meta });

    var hit = shippingCache[key];
    if (hit && (Date.now() - hit.ts) < SHIPPING_CACHE_TTL_MS && !(opts && opts.bypassCache)) {
      if (s) s.setShippingQuote(hit.data);
      renderDynamicShipping(hit.data, opts);
      return Promise.resolve({ ok: true, data: hit.data, cached: true, meta: built.meta });
    }
    if (shippingInFlightPromise && shippingInFlightKey === key && !(opts && opts.bypassCache)) {
      return shippingInFlightPromise;
    }

    if (faultInjection.forceTimeout || faultInjection.forceShippingTimeout) {
      return new Promise(function (resolve) {
        setTimeout(function () {
          if (s) s.setShippingQuote(null);
          hideDynamicShipping();
          resolve({ ok: false, reason: 'TIMEOUT_3000MS', cached: false, meta: built.meta });
        }, 3050);
      });
    }

    shippingInFlightKey = key;
    var reqPromise = withHardTimeout(
      d.fetchWorker('shipping', '/quote', {
        method: 'POST',
        timeoutMs: WORKER_TIMEOUT_MS,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: built.payload
      }),
      WORKER_TIMEOUT_MS,
      'TIMEOUT_3000MS'
    );

    shippingInFlightPromise = reqPromise.then(function (res) {
      shippingInFlightPromise = null;
      shippingInFlightKey = '';
      if (!res || !res.ok || !res.data || res.data.ok !== true) {
        if (s) s.setShippingQuote(null);
        hideDynamicShipping();
        return { ok: false, reason: (res && res.reason) || 'TIMEOUT_3000MS', cached: false, meta: built.meta };
      }
      shippingCache[key] = { ts: Date.now(), data: res.data };
      if (s) s.setShippingQuote(res.data);
      renderDynamicShipping(res.data, {
        market: opts.market,
        seaCarrier: built.meta.seaCarrier,
        shippingPreferences: built.payload.shippingPreferences
      });
      return { ok: true, data: res.data, cached: false, meta: built.meta };
    }).catch(function () {
      shippingInFlightPromise = null;
      shippingInFlightKey = '';
      if (s) s.setShippingQuote(null);
      hideDynamicShipping();
      return { ok: false, reason: 'TIMEOUT_3000MS', cached: false, meta: built.meta };
    });
    return shippingInFlightPromise;
  }

  function fetchShippingV2(opts) {
    opts = opts || {};
    var built = buildShippingQuotePayload(opts);
    var p = built.payload;
    var sp = p.shippingPreferences;
    var itemsSig = p.items.map(function (it) { return it.product_id + 'x' + it.quantity + '@' + it.price; }).join(',');
    var key = [
      p.country,
      p.currency,
      String(p.postalCode || '').toUpperCase(),
      itemsSig,
      sp.regularMethod,
      sp.mtoMethod,
      sp.combineNonAir ? '1' : '0',
      sp.mergeAllByAir ? '1' : '0',
      built.meta.seaCarrier
    ].join('|');

    var hit = shippingCache[key];
    if (hit && (Date.now() - hit.ts) < SHIPPING_CACHE_TTL_MS && !opts.bypassCache) {
      var s = getStore();
      if (s) s.setShippingQuote(hit.data);
      renderDynamicShipping(hit.data, {
        market: opts.market,
        seaCarrier: built.meta.seaCarrier,
        shippingPreferences: sp
      });
      return Promise.resolve({ ok: true, data: hit.data, cached: true, meta: built.meta });
    }

    var debounceMs = opts.immediate ? 0 : SHIPPING_DEBOUNCE_MS;
    if (debounceMs === 0) {
      return executeShippingFetch(key, built, opts);
    }
    return new Promise(function (resolve) {
      shippingWaiters.push(resolve);
      if (shippingTimer) clearTimeout(shippingTimer);
      shippingTimer = setTimeout(function () {
        shippingTimer = null;
        var waiters = shippingWaiters.slice();
        shippingWaiters = [];
        executeShippingFetch(key, built, opts).then(function (result) {
          waiters.forEach(function (w) { w(result); });
        });
      }, debounceMs);
    });
  }

  function fetchProductShippingGuidance(country, productIds) {
    var d = getDriver();
    if (!d || !d.getEndpoint || !d.getEndpoint('shipping')) {
      return Promise.resolve({ ok: false, reason: 'UNLINKED', data: null });
    }
    var ids = Array.isArray(productIds) ? productIds.join(',') : String(productIds || '');
    return withHardTimeout(
      d.fetchWorker('shipping', '/product-shipping-guidance', {
        method: 'GET',
        timeoutMs: WORKER_TIMEOUT_MS,
        query: { country: String(country || 'US').toUpperCase(), productIds: ids }
      }),
      WORKER_TIMEOUT_MS,
      'TIMEOUT_3000MS'
    );
  }

  /* --------------------------------------------------------------------------
   * 1b. C-03 Enhanced Metadata Dictionary & Static Media v3 Fallback
   * -------------------------------------------------------------------------- */
  function resolveCopyAssetUrl(filename) {
    var scripts = document.querySelectorAll('script[src*="sv-tpl-runtime.js"]');
    if (scripts && scripts.length) {
      var src = String(scripts[0].getAttribute('src') || '');
      if (src.indexOf('/sv-templates/') !== -1) {
        return src.replace(/\/sv-templates\/sv-tpl-runtime\.js.*$/, '/sv-copy/' + filename);
      }
    }
    return '/public/sv-copy/' + filename;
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
    var url = resolveCopyAssetUrl('metadata-c03-v1.json');
    c03MetadataPromise = fetch(url, { headers: { Accept: 'application/json' } })
      .then(function (r) { return r && r.ok ? r.json() : null; })
      .then(function (data) { return data ? indexC03Payload(data) : null; })
      .catch(function () { return null; });
    return c03MetadataPromise;
  }

  function fetchStaticMediaV3(forceReload) {
    if (mediaV3Promise && !forceReload) return mediaV3Promise;
    var url = resolveCopyAssetUrl('media-v3.json');
    mediaV3Promise = fetch(url, { headers: { Accept: 'application/json' } })
      .then(function (r) { return r && r.ok ? r.json() : null; })
      .then(function (data) {
        mediaV3ById = Object.create(null);
        if (data && Array.isArray(data.products)) {
          data.products.forEach(function (p) {
            if (!p) return;
            if (p.product_id) mediaV3ById[String(p.product_id)] = p;
            if (p.sku_id) mediaV3ById[String(p.sku_id)] = p;
          });
        }
        return data;
      })
      .catch(function () { return null; });
    return mediaV3Promise;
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

  function convertUsdCentsForMarket(usdMinor, workerMarket) {
    var base = Math.max(0, Number(usdMinor || 0));
    if (workerMarket === 'gb') return Math.round((base * 0.8) / 10) * 10;
    if (workerMarket === 'ca') return Math.round((base * 1.38) / 10) * 10;
    return base;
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
      image: liveClean || liveImg || c03Clean || c03Img || KNOWN_PRODUCT_IMAGES[id] || '',
      primary_image_url: liveClean || liveImg || c03Clean || c03Img || KNOWN_PRODUCT_IMAGES[id] || '',
      packaging_compare: (raw.packaging_compare && (raw.packaging_compare.original_url || raw.packaging_compare.over_label_url))
        ? raw.packaging_compare
        : (c03 && c03.packaging_compare ? c03.packaging_compare : { original_url: null, over_label_url: null, graceful_hide_when_null: true })
    });
  }

  function isCaMonth1Allowed(item) {
    if (!item || typeof item !== 'object') return false;
    var merged = mergeItemWithC03(item);
    return merged.ca_month1_food_lock === false && (merged.pool_number === null || merged.pool_number >= 4);
  }

  /* --------------------------------------------------------------------------
   * 2. Bundle r004 Live 3 Routes (/ship/classes, /bundle/pool, /bundle/offer)
   *    + Null-safe UNLINKED checks for deferred/unlinked workers
   * -------------------------------------------------------------------------- */
  function buildShipClassMaps(raw) {
    var airMap = Object.create(null);
    var mtoMap = Object.create(null);
    var airOnlyMap = Object.create(null);
    (Array.isArray(raw && raw.air) ? raw.air : []).forEach(function (id) { airMap[String(id)] = true; });
    (Array.isArray(raw && raw.mto) ? raw.mto : []).forEach(function (id) { mtoMap[String(id)] = true; });
    (Array.isArray(raw && raw.airOnly) ? raw.airOnly : []).forEach(function (id) { airOnlyMap[String(id)] = true; });
    return {
      ok: !!(raw && raw.ok === true),
      source: (raw && raw.source) || 'fallback',
      airMap: airMap,
      mtoMap: mtoMap,
      airOnlyMap: airOnlyMap,
      raw: raw || null
    };
  }

  function fetchShipClassesLive(forceReload) {
    if (shipClassesCache && !forceReload) return Promise.resolve(shipClassesCache);
    if (shipClassesPromise && !forceReload) return shipClassesPromise;
    var d = getDriver();
    if (!d || !d.getEndpoint || !d.getEndpoint('bundle')) {
      var unlinked = buildShipClassMaps({ ok: false, air: Object.keys(KNOWN_AIR_ONLY_IDS), airOnly: Object.keys(KNOWN_AIR_ONLY_IDS), mto: [] });
      return Promise.resolve(unlinked);
    }
    if (faultInjection.forceTimeout || faultInjection.forceBundleTimeout) {
      return withHardTimeout(new Promise(function () {}), WORKER_TIMEOUT_MS, 'TIMEOUT_3000MS').then(function () {
        return buildShipClassMaps({ ok: false, air: Object.keys(KNOWN_AIR_ONLY_IDS), airOnly: Object.keys(KNOWN_AIR_ONLY_IDS), mto: [] });
      });
    }
    shipClassesPromise = withHardTimeout(
      d.fetchWorker('bundle', '/ship/classes', { method: 'GET', timeoutMs: WORKER_TIMEOUT_MS }),
      WORKER_TIMEOUT_MS,
      'TIMEOUT_3000MS'
    ).then(function (res) {
      shipClassesPromise = null;
      if (res && res.ok && res.data && res.data.ok === true) {
        shipClassesCache = buildShipClassMaps(res.data);
        return shipClassesCache;
      }
      return buildShipClassMaps({ ok: false, air: Object.keys(KNOWN_AIR_ONLY_IDS), airOnly: Object.keys(KNOWN_AIR_ONLY_IDS), mto: [] });
    });
    return shipClassesPromise;
  }

  function indexLiveItems(items, workerMarket) {
    var wk = workerMarket ? String(workerMarket).toLowerCase() : '';
    var mMap = wk ? (liveItemsByMarket[wk] || (liveItemsByMarket[wk] = Object.create(null))) : null;
    (Array.isArray(items) ? items : []).forEach(function (it) {
      if (!it) return;
      if (it.product_id) {
        liveItemById[String(it.product_id)] = it;
        if (mMap) mMap[String(it.product_id)] = it;
      }
      if (it.sku_id) {
        liveItemById[String(it.sku_id)] = it;
        if (mMap) mMap[String(it.sku_id)] = it;
      }
      if (it.handle) {
        liveItemById[String(it.handle)] = it;
        if (mMap) mMap[String(it.handle)] = it;
      }
    });
  }

  function buildNormalizedItemFromSetProd(prod, poolNum, setId, syncIt, sc, mctx) {
    var pid = String(prod.productId || prod.product_id || '');
    var c03 = getC03Item(pid) || (prod.handle ? getC03Item(prod.handle) : null);
    var med = mediaV3ById[pid] || null;
    var inAir = !!(sc && ((sc.airMap && sc.airMap[pid]) || (sc.airOnlyMap && sc.airOnlyMap[pid])));
    var inMto = !!(sc && sc.mtoMap && sc.mtoMap[pid]);
    var rawMode = String(prod.mode || (syncIt && syncIt.mode) || 'regular').toLowerCase();
    var isAirMto = (prod.effective_shipping_class === 'air_mto') ||
      (inAir && inMto) ||
      (rawMode === 'mto' && (prod.airOnly === true || prod.requiredMethod === 'air'));
    var isAirLocked = isAirMto || inAir ||
      prod.airOnly === true || (syncIt && syncIt.airOnly === true) ||
      prod.requiredMethod === 'air' || (syncIt && syncIt.requiredMethod === 'air');
    var isMto = !isAirLocked && (inMto || rawMode === 'mto');
    var fulfillmentType = isAirLocked ? 'air_only' : (isMto ? 'mto_express' : 'regular');
    var effectiveClass = isAirMto ? 'air_mto' : (isAirLocked ? 'air_only' : (isMto ? 'mto' : 'regular'));

    var priceMinor = (syncIt && Number(syncIt.unitPriceCents) > 0)
      ? Number(syncIt.unitPriceCents)
      : convertUsdCentsForMarket((med && med.price_minor) || 2400, mctx.workerMarket);

    return mergeItemWithC03({
      source: 'live_worker',
      product_id: pid,
      sku_id: pid,
      variant_id: String(prod.variantId || (syncIt && syncIt.variantId) || ''),
      collection_id: String(setId || ''),
      handle: prod.handle || (syncIt && syncIt.shoplineHandle) || (c03 && c03.handle) || '',
      title: prod.title || (syncIt && syncIt.title) || (c03 && c03.title) || pid,
      pool_number: poolNum,
      fulfillment_type: fulfillmentType,
      effective_shipping_class: effectiveClass,
      requiredMethod: isAirLocked ? 'air' : (prod.requiredMethod || null),
      airOnly: isAirLocked,
      air_only: isAirLocked,
      bundle_eligible: true,
      freight_discount_eligible: !isAirLocked,
      price_minor: priceMinor,
      currency: mctx.currency,
      grams: Number((syncIt && syncIt.grams) || (c03 && c03.grams) || 400),
      image: prod.image || (syncIt && syncIt.textureThumbUrl) || (med && med.image) || KNOWN_PRODUCT_IMAGES[pid] || '',
      lab_report_ref: (syncIt && syncIt.labReportRef) || (c03 && c03.lab_batch_id) || '',
      dietary_tags: (syncIt && Array.isArray(syncIt.dietTags) && syncIt.dietTags.length) ? syncIt.dietTags : ((med && med.dietary) || undefined)
    });
  }

  function buildFallbackCatalogItems(mctx, sc) {
    var isCa = mctx.workerMarket === 'ca';
    var baseList = [];
    if (c03DataCache && Array.isArray(c03DataCache.items) && c03DataCache.items.length) {
      baseList = c03DataCache.items.slice();
    } else {
      Object.keys(mediaV3ById).forEach(function (k) {
        if (mediaV3ById[k] && baseList.indexOf(mediaV3ById[k]) === -1) baseList.push(mediaV3ById[k]);
      });
    }
    var seen = Object.create(null);
    var out = [];
    baseList.forEach(function (raw) {
      if (!raw) return;
      var pid = String(raw.product_id || raw.sku_id || '');
      if (!pid || seen[pid]) return;
      if (/cocoa/i.test(String(raw.scene_id || raw.scene_tag || raw.title || ''))) return;
      if (raw.bundle_eligible === false) return;
      var m = mergeItemWithC03(raw);
      if (isCa && (m.ca_month1_food_lock === true || (m.pool_number !== null && m.pool_number < 4))) return;
      seen[pid] = true;
      var inAir = !!(sc && ((sc.airMap && sc.airMap[pid]) || (sc.airOnlyMap && sc.airOnlyMap[pid]))) || !!KNOWN_AIR_ONLY_IDS[pid];
      var inMto = !!(sc && sc.mtoMap && sc.mtoMap[pid]);
      var isAirMto = inAir && (inMto || m.fulfillment_type === 'mto_express');
      var isAirLocked = isAirMto || inAir || m.fulfillment_type === 'air_only';
      var med = mediaV3ById[pid] || null;
      var priceMinor = convertUsdCentsForMarket((med && med.price_minor) || raw.price_minor || 2400, mctx.workerMarket);
      out.push(Object.assign({}, m, {
        source: c03DataCache ? 'c03_metadata_fallback' : 'static_fallback_json',
        fulfillment_type: isAirLocked ? 'air_only' : m.fulfillment_type,
        effective_shipping_class: isAirMto ? 'air_mto' : (isAirLocked ? 'air_only' : m.fulfillment_type),
        requiredMethod: isAirLocked ? 'air' : null,
        airOnly: isAirLocked,
        air_only: isAirLocked,
        freight_discount_eligible: !isAirLocked,
        price_minor: priceMinor,
        currency: mctx.currency,
        grams: Number(raw.grams || 400)
      }));
    });
    return out;
  }

  function fetchBundlePoolLive(market, count, opts) {
    opts = opts || {};
    var d = getDriver();
    var mctx = resolveMarketContext(market);
    var cnt = Math.max(1, Math.min(6, Number(count || 4)));

    if (!opts.bypassCache && bundlePoolCache[mctx.workerMarket]) {
      return Promise.resolve(bundlePoolCache[mctx.workerMarket]);
    }

    var poolPromise;
    if (!d || !d.getEndpoint || !d.getEndpoint('bundle')) {
      poolPromise = Promise.resolve({ ok: false, reason: 'UNLINKED', data: null });
    } else if (faultInjection.forceTimeout || faultInjection.forceBundleTimeout) {
      poolPromise = withHardTimeout(new Promise(function () {}), WORKER_TIMEOUT_MS, 'TIMEOUT_3000MS');
    } else {
      poolPromise = withHardTimeout(
        d.fetchWorker('bundle', '/bundle/pool', {
          method: 'GET',
          timeoutMs: WORKER_TIMEOUT_MS,
          query: { count: cnt, market: mctx.workerMarket, currency: mctx.currency }
        }),
        WORKER_TIMEOUT_MS,
        'TIMEOUT_3000MS'
      );
    }

    return Promise.all([poolPromise, fetchShipClassesLive(), fetchC03Metadata(), fetchStaticMediaV3()]).then(function (tuple) {
      var res = tuple[0];
      var sc = tuple[1];
      if (res && res.ok && res.data && res.data.ok === true && Array.isArray(res.data.sets) && res.data.sets.length) {
        var syncByPid = Object.create(null);
        var syncByHandle = Object.create(null);
        (Array.isArray(res.data.items) ? res.data.items : []).forEach(function (it) {
          if (!it || !it.shoplineProductId) return;
          syncByPid[String(it.shoplineProductId)] = it;
          if (it.shoplineHandle) syncByHandle[String(it.shoplineHandle)] = it;
        });

        var isCa = mctx.workerMarket === 'ca' || res.data.caNonFoodOnly === true;
        var seenProd = Object.create(null);
        var items = [];
        res.data.sets.forEach(function (setObj, idx) {
          var poolNum = idx + 1;
          if (isCa && poolNum < 4) return;
          if (!defaultCollectionByMarket[mctx.workerMarket] && setObj && setObj.id) {
            defaultCollectionByMarket[mctx.workerMarket] = String(setObj.id);
          }
          (Array.isArray(setObj && setObj.products) ? setObj.products : []).forEach(function (prod) {
            if (!prod || !prod.productId) return;
            var pid = String(prod.productId);
            if (seenProd[pid]) return;
            if (/cocoa/i.test(String(prod.title || prod.handle || ''))) return;
            var syncIt = syncByPid[pid] || (prod.handle ? syncByHandle[String(prod.handle)] : null) || null;
            var item = buildNormalizedItemFromSetProd(prod, poolNum, setObj.id, syncIt, sc, mctx);
            if (isCa && (item.ca_month1_food_lock === true || item.is_food === true || item.pool_number < 4)) return;
            seenProd[pid] = true;
            items.push(item);
          });
        });

        indexLiveItems(items, mctx.workerMarket);
        var liveOut = {
          ok: true,
          sourceMode: 'live_bundle_worker',
          market: mctx.workerMarket,
          currency: mctx.currency,
          caNonFoodOnly: isCa,
          data: {
            items: items,
            pools: res.data.pools || [],
            sets: res.data.sets || [],
            source: res.data.source || 'catalog-d1',
            caNonFoodOnly: isCa
          }
        };
        bundlePoolCache[mctx.workerMarket] = liveOut;
        return liveOut;
      }

      var fallbackItems = buildFallbackCatalogItems(mctx, sc);
      indexLiveItems(fallbackItems, mctx.workerMarket);
      return {
        ok: true,
        fallback: true,
        reason: (res && res.reason) || 'LIVE_POOL_UNAVAILABLE',
        sourceMode: c03DataCache ? 'c03_metadata_fallback' : 'static_fallback_json',
        market: mctx.workerMarket,
        currency: mctx.currency,
        caNonFoodOnly: mctx.workerMarket === 'ca',
        data: {
          items: fallbackItems,
          pools: [],
          caNonFoodOnly: mctx.workerMarket === 'ca'
        }
      };
    });
  }

  function fetchBundleOfferLive(opts) {
    opts = opts || {};
    var d = getDriver();
    var s = getStore();
    var mctx = resolveMarketContext(opts.market);
    var rawItems = Array.isArray(opts.items) ? opts.items : getActiveBoxSlots(s);
    var repriced = repriceBoxSlotsForMarket(rawItems, mctx.routeMarket);
    var eligible = repriced.slots.filter(function (it) { return it && it.bundle_eligible !== false; });
    var count = opts.count !== undefined ? Number(opts.count) : repriced.count;
    var subtotalMinor = repriced.subtotal_minor;

    var collectionId = opts.collection ||
      (eligible[0] && eligible[0].collection_id) ||
      defaultCollectionByMarket[mctx.workerMarket] ||
      '';

    function buildLocalFallback(reason) {
      var pct = count >= 6 ? 10 : (count >= 4 ? 8 : (count === 3 ? 5 : 0));
      var disc = Math.round(subtotalMinor * pct / 100);
      return {
        ok: true,
        fallback: true,
        reason: reason || 'LOCAL_TIER_FALLBACK',
        sourceMode: 'local_tier_fallback',
        data: {
          version: 'local-fallback',
          count: count,
          percent: pct,
          discount_percent: pct,
          discount_pct: pct,
          discount_minor: disc,
          subtotal_minor: subtotalMinor,
          code: pct === 10 ? 'SV-ROUTINE-10' : (pct === 8 ? 'SV-ROUTINE-8' : (pct === 5 ? 'SV-ROUTINE-5' : null)),
          currency: mctx.currency,
          market: mctx.workerMarket,
          tiers: [
            { tierCode: 'T1_5PCT', min: 3, max: 3, percent: 5, code: 'SV-ROUTINE-5' },
            { tierCode: 'T2_8PCT', min: 4, max: 5, percent: 8, code: 'SV-ROUTINE-8' },
            { tierCode: 'T3_10PCT', min: 6, max: 6, percent: 10, code: 'SV-ROUTINE-10' }
          ]
        }
      };
    }

    if (!d || !d.getEndpoint || !d.getEndpoint('bundle')) {
      return Promise.resolve(buildLocalFallback('UNLINKED'));
    }
    if (faultInjection.forceTimeout || faultInjection.forceBundleTimeout) {
      return withHardTimeout(new Promise(function () {}), WORKER_TIMEOUT_MS, 'TIMEOUT_3000MS').then(function () {
        return buildLocalFallback('TIMEOUT_3000MS');
      });
    }

    var query = {
      count: Math.max(0, count),
      market: mctx.workerMarket,
      currency: mctx.currency
    };
    if (collectionId) query.collection = String(collectionId);

    return withHardTimeout(
      d.fetchWorker('bundle', '/bundle/offer', {
        method: 'GET',
        timeoutMs: WORKER_TIMEOUT_MS,
        query: query
      }),
      WORKER_TIMEOUT_MS,
      'TIMEOUT_3000MS'
    ).then(function (res) {
      if (res && res.ok && res.data && res.data.ok === true) {
        var pct = Number(res.data.percent || 0);
        var discMinor = Math.round(subtotalMinor * pct / 100);
        return {
          ok: true,
          sourceMode: 'live_bundle_offer',
          data: Object.assign({}, res.data, {
            discount_percent: pct,
            discount_pct: pct,
            discount_minor: discMinor,
            subtotal_minor: subtotalMinor,
            currency: mctx.currency,
            market: mctx.workerMarket
          })
        };
      }
      return buildLocalFallback((res && res.reason) || 'OFFER_FALLBACK');
    });
  }

  function fetchCatalogBundlePool(market, count) {
    return fetchBundlePoolLive(market, count || 4);
  }

  function fetchCatalogV2(market, pool) {
    return fetchBundlePoolLive(market, 4).then(function (res) {
      if (res && res.ok && res.data && Array.isArray(res.data.items) && pool && pool !== 'all') {
        var pNum = Number(pool);
        return Object.assign({}, res, {
          data: Object.assign({}, res.data, {
            items: res.data.items.filter(function (it) { return Number(it.pool_number) === pNum; })
          })
        });
      }
      return res;
    });
  }

  function evaluateBundleV2(payload) {
    return fetchBundleOfferLive(payload || {});
  }

  function fetchBundleQuoteV2(payload) {
    return fetchBundleOfferLive(payload || {});
  }

  function fetchMtoQuoteCheckV2(payload) {
    var d = getDriver();
    if (!d || !d.getEndpoint || !d.getEndpoint('mto')) {
      return Promise.resolve({ ok: false, reason: 'UNLINKED', data: null });
    }
    return withHardTimeout(
      d.fetchWorker('mto', '/mto/request', {
        method: 'POST',
        timeoutMs: WORKER_TIMEOUT_MS,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: payload || {}
      }),
      WORKER_TIMEOUT_MS,
      'TIMEOUT_3000MS'
    );
  }

  function fetchMtoStatus(reqId) {
    var d = getDriver();
    if (!d || !reqId || !d.getEndpoint || !d.getEndpoint('mto')) {
      return Promise.resolve({ ok: false, reason: 'UNLINKED', data: null });
    }
    return withHardTimeout(
      d.fetchWorker('mto', '/mto/status', { method: 'GET', timeoutMs: WORKER_TIMEOUT_MS, query: { id: String(reqId) } }),
      WORKER_TIMEOUT_MS,
      'TIMEOUT_3000MS'
    );
  }

  function reviseMtoRequest(reqId, payload) {
    var d = getDriver();
    if (!d || !reqId || !d.getEndpoint || !d.getEndpoint('mto')) {
      return Promise.resolve({ ok: false, reason: 'UNLINKED', data: null });
    }
    return withHardTimeout(
      d.fetchWorker('mto', '/mto/more', {
        method: 'POST',
        timeoutMs: WORKER_TIMEOUT_MS,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: Object.assign({ id: String(reqId) }, payload || {})
      }),
      WORKER_TIMEOUT_MS,
      'TIMEOUT_3000MS'
    );
  }

  function approveMtoRequest(reqId, payload) {
    var d = getDriver();
    if (!d || !reqId || !d.getEndpoint || !d.getEndpoint('mto')) {
      return Promise.resolve({ ok: false, reason: 'UNLINKED', data: null });
    }
    return withHardTimeout(
      d.fetchWorker('mto', '/mto/confirm', {
        method: 'POST',
        timeoutMs: WORKER_TIMEOUT_MS,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: Object.assign({ id: String(reqId) }, payload || {})
      }),
      WORKER_TIMEOUT_MS,
      'TIMEOUT_3000MS'
    );
  }

  function fetchMtoManifestV2() {
    /* Stage 4-B: mto-model remains DEFERRED and local placeholders stay read-only */
    return Promise.resolve({ ok: false, deferred: true, reason: 'DEFERRED', data: null });
  }

  function fetchPrivilegeHub(market, season) {
    var d = getDriver();
    var hasEp = d && d.getEndpoint && (d.getEndpoint('promotion') || d.getEndpoint('privilege'));
    if (!hasEp) {
      return Promise.resolve({ ok: false, status: 0, reason: 'UNLINKED', data: null });
    }
    var mctx = resolveMarketContext(market);
    var q = { market: mctx.workerMarket };
    if (season) q.season = String(season);
    return withHardTimeout(
      d.fetchWorker('promotion', '/privilege/hub', { method: 'GET', timeoutMs: WORKER_TIMEOUT_MS, query: q }),
      WORKER_TIMEOUT_MS,
      'TIMEOUT_3000MS'
    );
  }

  function postPrivilegePreselect(payload) {
    var d = getDriver();
    var hasEp = d && d.getEndpoint && (d.getEndpoint('promotion') || d.getEndpoint('privilege'));
    if (!hasEp) {
      return Promise.resolve({ ok: false, status: 0, reason: 'UNLINKED', data: null });
    }
    return withHardTimeout(
      d.fetchWorker('promotion', '/privilege/preselect', {
        method: 'POST',
        timeoutMs: WORKER_TIMEOUT_MS,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: payload || {}
      }),
      WORKER_TIMEOUT_MS,
      'TIMEOUT_3000MS'
    );
  }

  function postPrivilegeFreightEval(payload) {
    var d = getDriver();
    var hasEp = d && d.getEndpoint && (d.getEndpoint('promotion') || d.getEndpoint('privilege'));
    if (!hasEp) {
      return Promise.resolve({ ok: false, status: 0, reason: 'UNLINKED', data: null });
    }
    return withHardTimeout(
      d.fetchWorker('promotion', '/privilege/freight-eval', {
        method: 'POST',
        timeoutMs: WORKER_TIMEOUT_MS,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: payload || {}
      }),
      WORKER_TIMEOUT_MS,
      'TIMEOUT_3000MS'
    );
  }

  function fetchPrivilegeSamplesV2(market, season) {
    var d = getDriver();
    var hasEp = d && d.getEndpoint && (d.getEndpoint('promotion') || d.getEndpoint('privilege'));
    if (!hasEp) {
      return Promise.resolve({ ok: false, status: 0, reason: 'UNLINKED', data: null });
    }
    return fetchPrivilegeHub(market, season);
  }

  function createLiveBundleDataPortProvider() {
    var portItems = [];
    var portById = Object.create(null);
    var sourceMode = 'c03_metadata_fallback';

    function indexPortItems(list) {
      portItems = Array.isArray(list) ? list.slice() : [];
      portById = Object.create(null);
      portItems.forEach(function (it) {
        if (!it) return;
        if (it.product_id) portById[String(it.product_id)] = it;
        if (it.sku_id) portById[String(it.sku_id)] = it;
        if (it.handle) portById[String(it.handle)] = it;
      });
    }

    return {
      name: 'live-bundle-worker',
      getSourceMode: function () { return sourceMode; },
      load: function (market) {
        var mctx = resolveMarketContext(market);
        return fetchBundlePoolLive(mctx.routeMarket, 4).then(function (res) {
          sourceMode = (res && res.sourceMode) || 'c03_metadata_fallback';
          var list = (res && res.data && Array.isArray(res.data.items)) ? res.data.items : [];
          indexPortItems(list);
          return portItems;
        });
      },
      getPoolItems: function (pool, market) {
        var mctx = resolveMarketContext(market);
        var p = pool === 'all' || pool === undefined || pool === null ? null : Number(pool);
        return portItems.filter(function (it) {
          if (!it || it.bundle_eligible === false) return false;
          if (mctx.workerMarket === 'ca' && (it.ca_month1_food_lock === true || Number(it.pool_number) < 4)) return false;
          if (p !== null && Number(it.pool_number) !== p) return false;
          return true;
        });
      },
      getItemById: function (id) {
        return portById[String(id || '')] || liveItemById[String(id || '')] || null;
      }
    };
  }

  function setRestrictedCheckoutLock(state) {
    state = state || {};
    restrictedCheckoutLockState = {
      locked: !!state.locked,
      market: resolveMarketContext(state.market).routeMarket,
      postalCode: String(state.postalCode || '').trim()
    };
    safe(function () {
      var storageKey = 'sv_cart_restricted_' + restrictedCheckoutLockState.market;
      if (global.sessionStorage) {
        if (restrictedCheckoutLockState.locked) {
          global.sessionStorage.setItem(storageKey, restrictedCheckoutLockState.postalCode || 'restricted');
        } else {
          global.sessionStorage.removeItem(storageKey);
        }
      }
      var drawer = document.querySelector('dialog[data-sv-cart-drawer]');
      if (drawer) {
        var ctas = drawer.querySelectorAll('a[href*="/checkout"], button[data-sv-checkout-btn], .sv-cart-drawer__foot a.sv-btn--solid');
        Array.prototype.forEach.call(ctas, function (el) {
          if (restrictedCheckoutLockState.locked) {
            el.setAttribute('aria-disabled', 'true');
            el.setAttribute('data-sv-checkout-locked', 'restricted');
          } else {
            el.removeAttribute('aria-disabled');
            el.removeAttribute('data-sv-checkout-locked');
          }
        });
      }
      global.dispatchEvent(new CustomEvent('sv:postcode:lock-change', { detail: Object.assign({}, restrictedCheckoutLockState) }));
    }, undefined);
    return restrictedCheckoutLockState;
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

  function mountCustomerHelpFromRuntime() {
    var p = (global.location && global.location.pathname) || '';
    if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(p)) return;
    var base = document.querySelector('script[src*="sv-tpl-runtime.js"]');
    var rootTpl = base ? String(base.getAttribute('src') || '').replace(/\/sv-templates\/sv-tpl-runtime\.js.*$/, '/sv-templates/') : '/public/sv-templates/';
    if (!document.querySelector('link[data-sv-customer-help-css="true"]')) {
      var css = document.createElement('link');
      css.setAttribute('data-sv-customer-help-css', 'true');
      css.rel = 'stylesheet';
      css.href = rootTpl + 'sv-customer-help.css';
      if (document.head) document.head.appendChild(css);
    }
    if (!global.SVCustomerHelp && !document.querySelector('script[data-sv-customer-help-js="true"]')) {
      var js = document.createElement('script');
      js.setAttribute('data-sv-customer-help-js', 'true');
      js.defer = true;
      js.src = rootTpl + 'sv-customer-help.js';
      if (document.head) document.head.appendChild(js);
    }
  }

  function bindMarketHeaderSync() {
    lockCanonicalAndHreflang();
    mountArrivalParamEcho();
    lazyLoadWaveFx2FromRuntime();
    mountCustomerHelpFromRuntime();
    var s = getStore();
    if (s && typeof s.getState === 'function') {
      syncHeaderMarketSelect(s.getState().market);
    }
    syncViewModePreference();
    mountGlobalBrandAndFxCarriers();

    if (global.SVModelDataPort && typeof global.SVModelDataPort.registerProvider === 'function' && global.SVModelDataPort.getProviderName() === 'static-c03-fixture') {
      var liveProvider = createLiveBundleDataPortProvider();
      global.SVModelDataPort.registerProvider(liveProvider);
    }

    safe(function () {
      var curCtx = resolveMarketContext();
      var savedRestrictedPc = global.sessionStorage ? global.sessionStorage.getItem('sv_cart_restricted_' + curCtx.routeMarket) : '';
      if (savedRestrictedPc) {
        setRestrictedCheckoutLock({ locked: true, market: curCtx.routeMarket, postalCode: savedRestrictedPc });
      }
    }, undefined);

    if (runtimeGlobalSyncBound) return;
    runtimeGlobalSyncBound = true;

    document.addEventListener('click', function (e) {
      var target = e && e.target && e.target.closest
        ? e.target.closest('dialog[data-sv-cart-drawer] [data-sv-checkout-locked="restricted"]')
        : null;
      if (target) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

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
    version: '2.0.0',
    resolveBrandAssetUrl: resolveBrandAssetUrl,
    mountGlobalBrandAndFxCarriers: mountGlobalBrandAndFxCarriers,
    DATA_PRIORITY: DATA_PRIORITY,
    WORKER_TIMEOUT_MS: WORKER_TIMEOUT_MS,
    SHIPPING_DEBOUNCE_MS: SHIPPING_DEBOUNCE_MS,
    SHIPPING_CACHE_TTL_MS: SHIPPING_CACHE_TTL_MS,
    DESKTOP_RAF_IDLE_MS: DESKTOP_RAF_IDLE_MS,
    CHECKOUT_MARKER_IDS: CHECKOUT_MARKER_IDS,
    VIEW_PREF_KEY: VIEW_PREF_KEY,
    resolveMarketContext: resolveMarketContext,
    readSessionPostcode: readSessionPostcode,
    writeSessionPostcode: writeSessionPostcode,
    fetchC03Metadata: fetchC03Metadata,
    fetchStaticMediaV3: fetchStaticMediaV3,
    getC03Item: getC03Item,
    mergeItemWithC03: mergeItemWithC03,
    enrichSlotWithLiveMeta: enrichSlotWithLiveMeta,
    isCaMonth1Allowed: isCaMonth1Allowed,
    getSkippedEmptyPostQuoteCount: function () { return skippedEmptyPostQuoteCount; },
    buildShippingQuotePayload: buildShippingQuotePayload,
    parseQuoteBreakdown: parseQuoteBreakdown,
    evaluateDualDiscount: evaluateDualDiscount,
    resolveItemFulfillment: resolveItemFulfillment,
    resolveItemImage: resolveItemImage,
    repriceBoxSlotsForMarket: repriceBoxSlotsForMarket,
    syncBoxTotalDisplays: syncBoxTotalDisplays,
    fetchShipClassesLive: fetchShipClassesLive,
    fetchBundlePoolLive: fetchBundlePoolLive,
    fetchBundleOfferLive: fetchBundleOfferLive,
    createLiveBundleDataPortProvider: createLiveBundleDataPortProvider,
    fetchShippingV2: fetchShippingV2,
    fetchProductShippingGuidance: fetchProductShippingGuidance,
    fetchCatalogBundlePool: fetchCatalogBundlePool,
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
    setRestrictedCheckoutLock: setRestrictedCheckoutLock,
    getRestrictedCheckoutLock: function () { return Object.assign({}, restrictedCheckoutLockState); },
    setFaultInjection: function (cfg) {
      cfg = cfg || {};
      if (cfg.forceTimeout !== undefined) faultInjection.forceTimeout = !!cfg.forceTimeout;
      if (cfg.forceBundleTimeout !== undefined) faultInjection.forceBundleTimeout = !!cfg.forceBundleTimeout;
      if (cfg.forceShippingTimeout !== undefined) faultInjection.forceShippingTimeout = !!cfg.forceShippingTimeout;
      return Object.assign({}, faultInjection);
    },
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
    clearShippingCache: function () { shippingCache = Object.create(null); },
    clearBundleCache: function () { bundlePoolCache = Object.create(null); shipClassesCache = null; }
  };
})(window);
