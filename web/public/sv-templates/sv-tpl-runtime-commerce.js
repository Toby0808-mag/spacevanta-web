/* ============================================================================
 * Space Vanta Theme v2.0 — Run 1-A: Async Commerce & Worker DataPort Chunk
 * Path: web/public/sv-templates/sv-tpl-runtime-commerce.js
 * Loaded dynamically from same-origin directory by sv-tpl-runtime.js:
 *   - Bundle r004 Live 3 Routes (GET /ship/classes, /bundle/pool, /bundle/offer)
 *   - Shipping 001H-R47.1 POST /quote (4+1 modes, Remote surcharge, Restricted)
 *   - C-03 Metadata Dictionary + Static Media v3 Fallback + Cross-Market Repricing
 *   - MTO & Privilege Worker Adapters
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  var rt = global.SVTemplateRuntime;
  if (!rt || !rt.__shared) return;
  if (rt.__commerceChunkInstalled) return;
  rt.__commerceChunkInstalled = true;

  var shared = rt.__shared;
  var WORKER_TIMEOUT_MS = rt.WORKER_TIMEOUT_MS || 3000;
  var SHIPPING_DEBOUNCE_MS = rt.SHIPPING_DEBOUNCE_MS || 350;
  var SHIPPING_CACHE_TTL_MS = rt.SHIPPING_CACHE_TTL_MS || 15000;
  var CHECKOUT_MARKER_IDS = rt.CHECKOUT_MARKER_IDS;
  var resolveMarketContext = rt.resolveMarketContext;
  var readSessionPostcode = rt.readSessionPostcode;
  var convertUsdCentsForMarket = rt.convertUsdCentsForMarket;
  var resolveCopyAssetUrl = rt.resolveCopyAssetUrl;
  var normalizeFulfillmentType = rt.normalizeFulfillmentType;
  var evaluateDualDiscount = rt.evaluateDualDiscount;

  var shippingTimer = null;
  var shippingWaiters = [];
  var shippingInFlightKey = '';
  var shippingInFlightPromise = null;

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

  function getDriver() {
    return global.SVDriver || (global.SpaceVanta && global.SpaceVanta.driver) || null;
  }

  function getStore() {
    return global.SVEcoStore || (global.SpaceVanta && global.SpaceVanta.ecoStore) || null;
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

  function hasNonEmptyArray(arr) { return Array.isArray(arr) && arr.length > 0; }
  function hasNonEmptyString(val) { return typeof val === 'string' && val.trim().length > 0; }

  function resolveValidPoolNumber(raw, c03) {
    var candidates = [raw && raw.pool_number, raw && raw.pool, c03 && c03.pool_number];
    for (var i = 0; i < candidates.length; i++) {
      var v = candidates[i];
      if (v !== null && v !== undefined && v !== '') {
        var n = Number(v);
        if (Number.isInteger(n) && n > 0) return n;
      }
    }
    return null;
  }

  function getC03Item(idOrHandle) {
    return idOrHandle ? (shared.c03ById[String(idOrHandle)] || null) : null;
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
      : (c03 && c03.ca_month1_food_lock !== undefined ? !!c03.ca_month1_food_lock : (resolvedPool !== null ? resolvedPool < 4 : false));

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

  function enrichSlotWithLiveMeta(it) {
    if (!it || typeof it !== 'object') return it;
    var pid = String(it.product_id || it.sku_id || it.skuId || '');
    var live = (pid && shared.liveItemById[pid]) || (it.handle && shared.liveItemById[String(it.handle)]) || null;
    var c03 = (pid && shared.c03ById[pid]) || (it.handle && shared.c03ById[String(it.handle)]) || null;
    var sc = shared.shipClassesCache;
    var inAir = !!(sc && pid && ((sc.airMap && sc.airMap[pid]) || (sc.airOnlyMap && sc.airOnlyMap[pid])));
    var inMto = !!(sc && pid && sc.mtoMap && sc.mtoMap[pid]);
    var isAirMto = (inAir && inMto) || it.effective_shipping_class === 'air_mto' || (live && live.effective_shipping_class === 'air_mto');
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

  function cdnAsset(p) {
    return (typeof global.__svResolveCdnAsset === 'function') ? global.__svResolveCdnAsset(p) : p;
  }

  function resolveItemImage(it) {
    if (!it || typeof it !== 'object') return cdnAsset('sv-copy/samples/pool5-monogram-4000k.webp');
    var pid = String(it.product_id || it.sku_id || it.skuId || '');
    var handle = String(it.handle || '');
    var portItem = (global.SVModelDataPort && typeof global.SVModelDataPort.getItemById === 'function' && pid)
      ? global.SVModelDataPort.getItemById(pid)
      : null;
    var mctx = resolveMarketContext(it.market);
    var marketMap = shared.liveItemsByMarket[mctx.workerMarket] || null;
    var marketLive = (marketMap && ((pid && marketMap[pid]) || (handle && marketMap[handle]))) || null;
    var live = marketLive || (pid && shared.liveItemById[pid]) || (handle && shared.liveItemById[handle]) || null;
    var c03 = (pid && shared.c03ById[pid]) || (handle && shared.c03ById[handle]) || null;
    var med = (pid && shared.mediaV3ById[pid]) || null;

    var candidates = [
      it.clean_override_url, it.image, it.image_url, it.primary_image_url,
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
    if (ft === 'air_only' || poolNum === 2 || poolNum === 3) return cdnAsset('sv-copy/samples/scene-choco-4000k.webp');
    if (poolNum === 1) return cdnAsset('sv-copy/samples/scene-coffee-4000k.webp');
    if (poolNum === 5 || ft === 'mto_express') return cdnAsset('sv-copy/samples/pool5-monogram-4000k.webp');
    return cdnAsset('sv-copy/samples/pool5-monogram-4000k.webp');
  }

  function isCompanionItem(it) {
    return !!(it && (it.isPrivilegeCompanion === true || it.is_privilege_companion === true));
  }

  function evaluateDualDiscountCommerce(items) {
    var list = Array.isArray(items) ? items : [];
    var p = 0, f = 0, a = 0;
    for (var i = 0; i < list.length; i++) {
      var raw = list[i];
      if (!raw || isCompanionItem(raw)) continue;
      var it = enrichSlotWithLiveMeta(raw);
      var q = Math.max(1, Number(it.qty || it.quantity || 1));
      var ft = resolveItemFulfillment(it);
      var be = it.bundle_eligible !== false;
      if (be) p += q;
      if (be && ft !== 'air_only' && it.requiredMethod !== 'air' && it.freight_discount_eligible !== false) f += q;
      if (ft === 'air_only') a += q;
    }
    return {
      productEligibleCount: p,
      freightEligibleCount: f,
      airOnlyCount: a,
      productDiscountPct: p >= 6 ? 10 : (p >= 4 ? 8 : (p >= 3 ? 5 : 0)),
      seaPerkThresholdMet: f >= 4,
      hasAirOnlyDecoupling: a > 0,
      decouplingNotice: a > 0 ? 'Air Only items count toward 5–10% Box savings but ship independently by Air DDP.' : ''
    };
  }

  function isCompanionLaneCompatible(sample, shippingPrefs, paidItems) {
    if (!sample) return true;
    var prefs = shippingPrefs || {};
    var sc = String(sample.effective_shipping_class || '').toLowerCase();
    var ft = String(sample.fulfillment_type || '').toLowerCase();
    var airReq = sample.airOnly === true || sample.air_only === true || sample.requiredMethod === 'air' ||
      sc === 'air_only' || sc === 'air_mto' || ft === 'air_only';
    var mtoReq = sc === 'on_demand' || sc === 'air_mto' || ft === 'mto_express' || ft === 'mto_bespoke';
    if (prefs.mergeAllByAir === true) return true;
    var regularMethod = prefs.regularMethod === 'air' ? 'air' : 'sea';
    var mtoMethod = prefs.mtoMethod === 'air' ? 'air' : (prefs.mtoMethod === 'sea' ? 'sea' : regularMethod);
    if (airReq) {
      if (regularMethod === 'air' || mtoMethod === 'air') return true;
      var hasPaidAir = Array.isArray(paidItems) && paidItems.some(function (it) {
        return resolveItemFulfillment(it) === 'air_only';
      });
      return hasPaidAir && (regularMethod === 'air' || prefs.mergeAllByAir === true);
    }
    if (mtoReq) return mtoMethod === 'air' || mtoMethod === 'sea';
    return regularMethod === 'sea' || regularMethod === 'air' || prefs.combineNonAir === true;
  }

  function privClaimStorageKey(market) {
    return 'sv_priv_s1_claim_' + resolveMarketContext(market).workerMarket;
  }

  // Apply the same explicit hardware-only rule to every hub consumer and cached claim.
  function permittedCanadianSample(sample) {
    return !!sample && sample.is_food === false && sample.ca_month1_food_lock === false;
  }

  function requestPrivilegeHub(mctx, q) {
    return promoCall('/privilege/hub', 'GET', q).then(function (res) {
      if (mctx.workerMarket !== 'ca' || !res?.data) return res;
      var data = res.data;
      var eligible = (data.samples || data.mechanisms?.s1_companion?.samples || []);
      data.samples = Array.isArray(eligible) ? eligible.filter(permittedCanadianSample) : [];
      if (data.mechanisms?.s1_companion) data.mechanisms.s1_companion.samples = data.samples;
      return res;
    });
  }

  function readPrivilegeS1Claim(market) {
    try {
      if (!global.sessionStorage) return null;
      var raw = global.sessionStorage.getItem(privClaimStorageKey(market));
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.sample_id || !parsed.selection_token) return null;
      if (resolveMarketContext(market).workerMarket === 'ca' && !permittedCanadianSample(parsed.sample)) return null;
      if (parsed.expires_at && Date.now() > Number(parsed.expires_at)) {
        global.sessionStorage.removeItem(privClaimStorageKey(market));
        return null;
      }
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function writePrivilegeS1Claim(market, claim) {
    var mctx = resolveMarketContext(market);
    if (!claim || typeof claim !== 'object' || !claim.sample_id || !claim.selection_token) return null;
    if (mctx.workerMarket === 'ca' && !permittedCanadianSample(claim.sample)) return null;
    var ttlSec = Math.max(60, Number(claim.expires_in || 900));
    var record = Object.assign({}, claim, {
      market: mctx.workerMarket,
      currency: mctx.currency,
      expires_at: claim.expires_at || (Date.now() + ttlSec * 1000)
    });
    try {
      if (global.sessionStorage) {
        global.sessionStorage.setItem(privClaimStorageKey(mctx.routeMarket), JSON.stringify(record));
      }
    } catch (e) {}
    try {
      global.dispatchEvent(new CustomEvent('sv:privilege:claim-changed', { detail: { market: mctx.workerMarket, claim: record } }));
    } catch (e) {}
    return record;
  }

  function clearPrivilegeS1Claim(market) {
    var mctx = resolveMarketContext(market);
    try {
      if (global.sessionStorage) global.sessionStorage.removeItem(privClaimStorageKey(mctx.routeMarket));
    } catch (e) {}
    try {
      global.dispatchEvent(new CustomEvent('sv:privilege:claim-changed', { detail: { market: mctx.workerMarket, claim: null } }));
    } catch (e) {}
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
    var marketMap = shared.liveItemsByMarket[mctx.workerMarket] || Object.create(null);
    var cachedPool = shared.bundlePoolCache[mctx.workerMarket];
    if (cachedPool && cachedPool.data && Array.isArray(cachedPool.data.items)) {
      cachedPool.data.items.forEach(function (it) {
        if (!it) return;
        if (it.product_id && !marketMap[String(it.product_id)]) marketMap[String(it.product_id)] = it;
        if (it.sku_id && !marketMap[String(it.sku_id)]) marketMap[String(it.sku_id)] = it;
      });
    }

    var repricedSlots = [], excludedSlots = [], subtotalMinor = 0, eligibleCount = 0, hasMtoExpress = false;
    (Array.isArray(slots) ? slots : []).forEach(function (raw) {
      if (!raw || isCompanionItem(raw)) return;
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
        var c03 = (pid && shared.c03ById[pid]) || (handle && shared.c03ById[handle]) || null;
        var slotCurr = String(raw.currency || '').toUpperCase();
        var baseUsdMinor = (c03 && Number(c03.price_minor) > 0)
          ? Number(c03.price_minor)
          : Number(raw.price_minor || candidate.price_minor || 0);
        priceMinor = (slotCurr && slotCurr === mctx.currency && Number(raw.price_minor) > 0)
          ? Number(raw.price_minor)
          : convertUsdCentsForMarket(baseUsdMinor, mctx.workerMarket);
      }
      var imgUrl = resolveItemImage(Object.assign({}, candidate, { market: mctx.routeMarket }));
      var qty = Math.max(1, Number(raw.qty || raw.quantity || 1));
      var finalSlot = Object.assign({}, candidate, {
        price_minor: priceMinor, currency: mctx.currency, market: mctx.routeMarket, image: imgUrl, qty: qty
      });
      if (raw.fulfillment_type === 'mto_express' && (raw.finish || raw.engraving_text)) {
        finalSlot.fulfillment_type = 'mto_express';
        finalSlot.engraving_text = String(raw.engraving_text || '').slice(0, 24);
        finalSlot.finish = raw.finish;
      }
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
      market: mctx.routeMarket, workerMarket: mctx.workerMarket, currency: mctx.currency,
      slots: repricedSlots, excludedSlots: excludedSlots, count: eligibleCount, max_slots: 6,
      subtotal_minor: subtotalMinor, discount_percent: discountPercent, discount_minor: discountMinor,
      saving_minor: discountMinor, total_minor: totalMinor, code: discountPercent > 0 ? code : '',
      has_mto_express: hasMtoExpress, formatted_subtotal: fmt(subtotalMinor),
      formatted_saving: fmt(discountMinor), formatted_total: fmt(totalMinor)
    };
  }

  /* --------------------------------------------------------------------------
   * Shipping 001H-R47.1 Adapter: POST /quote (4+1 modes, Remote, Restricted)
   * -------------------------------------------------------------------------- */
  function hideDynamicShipping() {
    var nodes = document.querySelectorAll('[data-sv-shipping-dynamic]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.getAttribute('data-sv-shipping-dynamic') === 'fsp-track') {
        if (global.SVFxSfx2Components && typeof global.SVFxSfx2Components.handleWorkerTimeout === 'function') {
          global.SVFxSfx2Components.handleWorkerTimeout();
        }
        continue;
      }
      el.hidden = true;
    }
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
    var mergeAllByAir = spIn.mergeAllByAir !== undefined ? !!spIn.mergeAllByAir : !!mkObj.mergeAllByAir;
    var combineNonAir = mergeAllByAir ? false : (spIn.combineNonAir !== undefined ? !!spIn.combineNonAir : (mkObj.combine !== undefined ? !!mkObj.combine : markers.indexOf(CHECKOUT_MARKER_IDS.combine) !== -1));
    var regularMethod = mergeAllByAir ? 'air' : String(spIn.regularMethod || ((mkObj.regAir || markers.indexOf(CHECKOUT_MARKER_IDS.regAir) !== -1) ? 'air' : 'sea')).toLowerCase();
    var mtoMethod = mergeAllByAir ? 'air' : String(spIn.mtoMethod || ((mkObj.mtoAir || markers.indexOf(CHECKOUT_MARKER_IDS.mtoAir) !== -1) ? 'air' : 'sea')).toLowerCase();

    var rawPostcode = opts.postalCode !== undefined ? String(opts.postalCode) : readSessionPostcode(mctx.routeMarket);
    var normalizedPostcode = String(rawPostcode || '').replace(/\s+/g, ' ').trim();
    var effectivePostalCode = normalizedPostcode || mctx.urbanBaselinePostcode;

    var sourceItems = ((Array.isArray(opts.items) && opts.items.length) ? opts.items : getActiveBoxSlots(s)).filter(function (it) {
      return !isCompanionItem(it);
    });
    var mappedItems = [], productIds = [];
    sourceItems.forEach(function (raw) {
      var it = enrichSlotWithLiveMeta(raw);
      var pid = String((it && (it.product_id || it.sku_id || it.skuId)) || '').trim();
      if (!pid || !/^\d{6,}$/.test(pid)) return;
      var qty = Math.max(1, Number(it.qty || it.quantity || 1));
      var priceMinor = Math.max(0, Number(it.price_minor !== undefined ? it.price_minor : (it.price !== undefined ? it.price : (it.unitPriceCents || 0))));
      var grams = Math.max(1, Number(it.grams || 400));
      productIds.push(pid);
      mappedItems.push({ product_id: pid, quantity: qty, price: priceMinor, grams: grams });
    });

    if (mappedItems.length === 0) {
      var fallbackPid = mctx.workerMarket === 'ca' ? '16078190337850230773211170' : '16078190337773894438541170';
      var fallbackPrice = mctx.workerMarket === 'ca' ? 3800 : 2800;
      productIds.push(fallbackPid);
      mappedItems.push({ product_id: fallbackPid, quantity: 1, price: fallbackPrice, grams: 400 });
    }

    var comp = opts.quoteCompanionItem;
    if (comp && comp.product_id && /^\d{6,}$/.test(String(comp.product_id))) {
      mappedItems.push({
        product_id: String(comp.product_id),
        quantity: 1,
        price: 0,
        grams: Math.max(1, Number(comp.grams || 200))
      });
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
      ok: false, isRestricted: false, isCombineConflict: false, isRemoteArea: false,
      areaState: 'UNVERIFIED', areaReason: '', unavailableMethodGroups: [],
      baseShippingMinor: 0, remoteSurchargeMinor: 0, allBaseFree: false,
      remoteFeeLookupRequired: false, remoteNotice: null, groupSummaries: [],
      primaryTrack: null, etaSummary: '', bundleSeaPerk: data ? data.bundleSeaPerk : null
    };
    if (!data || typeof data !== 'object' || data.ok !== true) return empty;

    var areaState = (data.area && data.area.state) ? String(data.area.state).toUpperCase() : 'STANDARD';
    var isRestricted = areaState === 'RESTRICTED' || data.reason === 'restricted-area';
    var isCombineConflict = !isRestricted && data.available === false && data.reason === 'combined_non_air_methods_must_match';
    var remoteNotice = (data.notices && data.notices.remoteArea) || null;
    var isRemoteArea = !isRestricted && (areaState === 'REMOTE' || !!remoteNotice);

    var groups = (data.groups && typeof data.groups === 'object') ? data.groups : {};
    var groupOrder = ['combinedAir', 'combinedNonAir', 'regular', 'onDemand', 'airOnly'];
    Object.keys(groups).forEach(function (k) { if (groupOrder.indexOf(k) === -1) groupOrder.push(k); });
    var groupLabels = {
      combinedAir: 'All Items Merged (Air DDP)', combinedNonAir: 'Combined Non-Air Parcel',
      regular: 'Regular Parcel', onDemand: 'MTO 7-Day Parcel', airOnly: 'Air Only Parcel'
    };

    var unavailableMethodGroups = [], groupSummaries = [], baseShippingMinor = 0, remoteSurchargeMinor = 0;
    var activeServiceCount = 0, freeServiceCount = 0, primaryTrack = null;
    var remoteFeeLookupRequired = !!(remoteNotice && remoteNotice.feeLookupRequired);

    groupOrder.forEach(function (gk) {
      var g = groups[gk];
      if (!g || typeof g !== 'object') return;
      if (!primaryTrack && Array.isArray(g.tracks) && g.tracks.length) primaryTrack = g.tracks[0];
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
      var svcBase = 0, svcRemote = 0;
      if (svc.free === true) {
        freeServiceCount++;
        if (isRemoteArea && finalMinor > 0) svcRemote = finalMinor;
      } else if (isRemoteArea && finalMinor > normalMinor) {
        svcBase = normalMinor; svcRemote = finalMinor - normalMinor;
      } else {
        svcBase = finalMinor;
      }
      baseShippingMinor += svcBase;
      remoteSurchargeMinor += svcRemote;
      groupSummaries.push({
        key: gk, label: groupLabels[gk] || gk, serviceName: svc.serviceName || '',
        capability: svc.capability || '', etaLabel: (svc.eta && svc.eta.label) || '',
        baseMinor: svcBase, remoteMinor: svcRemote, free: svc.free === true,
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
      ok: true, isRestricted: isRestricted, isCombineConflict: isCombineConflict, isRemoteArea: isRemoteArea,
      areaState: areaState, areaReason: (data.area && data.area.reason) || data.reason || '',
      unavailableMethodGroups: unavailableMethodGroups, baseShippingMinor: baseShippingMinor,
      remoteSurchargeMinor: remoteSurchargeMinor, allBaseFree: allBaseFree,
      remoteFeeLookupRequired: remoteFeeLookupRequired, remoteNotice: remoteNotice,
      groupSummaries: groupSummaries, primaryTrack: primaryTrack, etaSummary: etaSummary,
      bundleSeaPerk: data.bundleSeaPerk || null, festival: data.festival || null
    };
  }

  function formatCompactEta(breakdown) {
    var raw = String((breakdown && breakdown.etaSummary) || '').trim();
    var gs = (breakdown && Array.isArray(breakdown.groupSummaries) && breakdown.groupSummaries[0]) || null;
    var isAir = /air/i.test(raw) || (gs && String(gs.capability || '').toLowerCase() === 'air');
    var range = /(\d+\s*[–-]\s*\d+)/.exec(raw);
    if (range) return range[1].replace(/\s+/g, '') + 'd ' + (isAir ? 'Air DDP' : 'Sea DDP');
    var single = /(?:about|~|approx\.?)?\s*(\d+)\s*(?:business\s*)?days?/i.exec(raw);
    if (single) return (~raw.toLowerCase().indexOf('about') ? '~' : '') + single[1] + 'd ' + (isAir ? 'Air DDP' : 'Sea DDP');
    return isAir ? 'Air DDP' : 'Sea DDP';
  }

  function renderDynamicShipping(data, opts) {
    opts = opts || {};
    var nodes = document.querySelectorAll('[data-sv-shipping-dynamic]');
    if (!data || typeof data !== 'object' || data.ok !== true) { hideDynamicShipping(); return; }
    var s = getStore();
    var mctx = resolveMarketContext(opts.market);
    var fmt = function (minor) { return s ? s.formatMoney(minor, mctx.routeMarket) : ''; };
    var breakdown = parseQuoteBreakdown(data, opts);
    var r47Perk = data.bundleSeaPerk || null;
    var seaPromo = data.bundle_sea_promo || data.bundleSeaPromo || null;
    var carrierRes = data.notices && data.notices.carrierRestrictionResolution;
    var dualEval = evaluateDualDiscountCommerce(getActiveBoxSlots(s));
    var isNarrow = !!(global.innerWidth && global.innerWidth <= 959);

    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var slotType = el.getAttribute('data-sv-shipping-dynamic');
      if (slotType === 'ddp-eta') {
        if (breakdown.isRestricted || !breakdown.etaSummary) el.hidden = true;
        else {
          var isTopbar = !!(el.closest && el.closest('.sv-ddp-topbar'));
          var isHeroMeta = !!(el.closest && el.closest('.sv-home-hero__meta'));
          if (isTopbar) {
            el.textContent = isNarrow ? ('· ' + formatCompactEta(breakdown)) : (' · Est. ' + breakdown.etaSummary);
          } else if (isHeroMeta) {
            el.textContent = '· ' + formatCompactEta(breakdown);
          } else {
            el.textContent = 'DDP Tax-Included · Est. ' + breakdown.etaSummary;
          }
          el.hidden = false;
        }
      } else if (slotType === 'fsp-track') {
        var tr = breakdown.primaryTrack;
        if (breakdown.isRestricted || !tr) el.hidden = true;
        else {
          var ratio = Math.min(1, Math.max(0, Number(tr.progress || 0)));
          var remLocal = Number(tr.remainingLocalMinor || 0);
          var isUnlocked = tr.unlocked === true || remLocal <= 0;
          var isRemote = !!breakdown.isRemoteArea;
          var capLabel = String(tr.capability || 'sea').toUpperCase() === 'AIR' ? 'Air DDP' : 'Sea DDP';
          var fspText = isUnlocked
            ? (isRemote ? 'Base DDP Free Unlocked · Remote Area Surcharge itemized separately' : ('Free Base ' + capLabel + ' unlocked'))
            : ('Add ' + fmt(remLocal) + ' more for Free Base ' + capLabel);
          el.hidden = false;
          if (global.SVFxSfx2Components && typeof global.SVFxSfx2Components.updateFsp === 'function') {
            global.SVFxSfx2Components.updateFsp({
              ratio: ratio,
              unlocked: isUnlocked,
              isRemoteArea: isRemote,
              label: fspText
            });
          } else {
            var fill = el.querySelector('.sv-fsp-fill');
            var label = el.querySelector('[data-sv-fsp-label]');
            if (fill) fill.style.transform = 'scaleX(' + ratio.toFixed(3) + ')';
            if (label) label.textContent = fspText;
          }
        }
      } else if (slotType === 'air-copay') {
        if (typeof data.air_copay_minor === 'number') {
          el.textContent = 'Optional Air Upgrade: +' + fmt(data.air_copay_minor);
          el.hidden = false;
        } else el.hidden = true;
      } else if (slotType === 'bundle-sea-promo') {
        var sp = opts.shippingPreferences || {};
        var isCombinedSea = !!(sp.combineNonAir && sp.regularMethod === 'sea' && sp.mtoMethod === 'sea');
        if (!dualEval.seaPerkThresholdMet || !isCombinedSea || breakdown.isRestricted) el.hidden = true;
        else if (r47Perk && r47Perk.applied && r47Perk.applied.applied === true) {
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
        } else el.hidden = true;
      } else if (slotType === 'carrier-resolution') {
        if (carrierRes && (typeof carrierRes === 'string' || carrierRes.summary || carrierRes.message)) {
          el.textContent = typeof carrierRes === 'string' ? carrierRes : (carrierRes.summary || carrierRes.message);
          el.hidden = false;
        } else el.hidden = true;
      } else if (slotType !== 'combine-conflict' && slotType !== 'method-notice') {
        el.hidden = true;
      }
    }
  }

  function executeShippingFetch(key, built, opts) {
    var d = getDriver(), s = getStore();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', cached: false, meta: built.meta });
    var hit = shared.shippingCache[key];
    if (hit && (Date.now() - hit.ts) < SHIPPING_CACHE_TTL_MS && !(opts && opts.bypassCache)) {
      if (s) s.setShippingQuote(hit.data);
      renderDynamicShipping(hit.data, opts);
      return Promise.resolve({ ok: true, data: hit.data, cached: true, meta: built.meta });
    }
    if (shippingInFlightPromise && shippingInFlightKey === key && !(opts && opts.bypassCache)) return shippingInFlightPromise;
    if (shared.faultInjection.forceTimeout || shared.faultInjection.forceShippingTimeout) {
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
        method: 'POST', timeoutMs: WORKER_TIMEOUT_MS,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: built.payload
      }),
      WORKER_TIMEOUT_MS, 'TIMEOUT_3000MS'
    );
    shippingInFlightPromise = reqPromise.then(function (res) {
      shippingInFlightPromise = null; shippingInFlightKey = '';
      if (!res || !res.ok || !res.data || res.data.ok !== true) {
        if (s) s.setShippingQuote(null);
        hideDynamicShipping();
        return { ok: false, reason: (res && res.reason) || 'TIMEOUT_3000MS', cached: false, meta: built.meta };
      }
      shared.shippingCache[key] = { ts: Date.now(), data: res.data };
      if (s) s.setShippingQuote(res.data);
      renderDynamicShipping(res.data, { market: opts.market, seaCarrier: built.meta.seaCarrier, shippingPreferences: built.payload.shippingPreferences });
      return { ok: true, data: res.data, cached: false, meta: built.meta };
    }).catch(function () {
      shippingInFlightPromise = null; shippingInFlightKey = '';
      if (s) s.setShippingQuote(null);
      hideDynamicShipping();
      return { ok: false, reason: 'TIMEOUT_3000MS', cached: false, meta: built.meta };
    });
    return shippingInFlightPromise;
  }

  function fetchShippingV2(opts) {
    opts = opts || {};
    var built = buildShippingQuotePayload(opts);
    var p = built.payload, sp = p.shippingPreferences;
    var itemsSig = p.items.map(function (it) { return it.product_id + 'x' + it.quantity + '@' + it.price; }).join(',');
    var compSig = (opts.quoteCompanionItem && opts.quoteCompanionItem.product_id) ? String(opts.quoteCompanionItem.product_id) : '';
    var key = [p.country, p.currency, String(p.postalCode || '').toUpperCase(), itemsSig, compSig, sp.regularMethod, sp.mtoMethod, sp.combineNonAir ? '1' : '0', sp.mergeAllByAir ? '1' : '0', built.meta.seaCarrier].join('|');
    var hit = shared.shippingCache[key];
    if (hit && (Date.now() - hit.ts) < SHIPPING_CACHE_TTL_MS && !opts.bypassCache) {
      var s = getStore();
      if (s) s.setShippingQuote(hit.data);
      renderDynamicShipping(hit.data, { market: opts.market, seaCarrier: built.meta.seaCarrier, shippingPreferences: sp });
      return Promise.resolve({ ok: true, data: hit.data, cached: true, meta: built.meta });
    }
    if (opts.immediate) return executeShippingFetch(key, built, opts);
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
      }, SHIPPING_DEBOUNCE_MS);
    });
  }

  function fetchProductShippingGuidance(country, productIds) {
    var d = getDriver();
    if (!d || !d.getEndpoint || !d.getEndpoint('shipping')) return Promise.resolve({ ok: false, reason: 'UNLINKED', data: null });
    var ids = Array.isArray(productIds) ? productIds.join(',') : String(productIds || '');
    return withHardTimeout(
      d.fetchWorker('shipping', '/product-shipping-guidance', { method: 'GET', timeoutMs: WORKER_TIMEOUT_MS, query: { country: String(country || 'US').toUpperCase(), productIds: ids } }),
      WORKER_TIMEOUT_MS, 'TIMEOUT_3000MS'
    );
  }

  /* --------------------------------------------------------------------------
   * C-03, Media v3 & Bundle r004 Live 3 Routes
   * -------------------------------------------------------------------------- */
  function fetchC03Metadata(forceReload) {
    if (shared.c03DataCache && !forceReload) return Promise.resolve(shared.c03DataCache);
    if (shared.c03MetadataPromise && !forceReload) return shared.c03MetadataPromise;
    shared.c03MetadataPromise = fetch(resolveCopyAssetUrl('metadata-c03-v1.json'), { headers: { Accept: 'application/json' } })
      .then(function (r) { return r && r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) return null;
        shared.c03DataCache = data;
        shared.c03ById = Object.create(null);
        if (Array.isArray(data.items)) {
          data.items.forEach(function (it) {
            if (!it) return;
            if (it.product_id) shared.c03ById[String(it.product_id)] = it;
            if (it.handle) shared.c03ById[String(it.handle)] = it;
          });
        }
        return data;
      })
      .catch(function () { return null; });
    return shared.c03MetadataPromise;
  }

  function fetchStaticMediaV3(forceReload) {
    if (shared.mediaV3Promise && !forceReload) return shared.mediaV3Promise;
    shared.mediaV3Promise = fetch(resolveCopyAssetUrl('media-v3.json'), { headers: { Accept: 'application/json' } })
      .then(function (r) { return r && r.ok ? r.json() : null; })
      .then(function (data) {
        shared.mediaV3ById = Object.create(null);
        if (data && Array.isArray(data.products)) {
          data.products.forEach(function (p) {
            if (!p) return;
            if (p.product_id) shared.mediaV3ById[String(p.product_id)] = p;
            if (p.sku_id) shared.mediaV3ById[String(p.sku_id)] = p;
          });
        }
        return data;
      })
      .catch(function () { return null; });
    return shared.mediaV3Promise;
  }

  function buildShipClassMaps(raw) {
    var airMap = Object.create(null), mtoMap = Object.create(null), airOnlyMap = Object.create(null);
    (Array.isArray(raw && raw.air) ? raw.air : []).forEach(function (id) { airMap[String(id)] = true; });
    (Array.isArray(raw && raw.mto) ? raw.mto : []).forEach(function (id) { mtoMap[String(id)] = true; });
    (Array.isArray(raw && raw.airOnly) ? raw.airOnly : []).forEach(function (id) { airOnlyMap[String(id)] = true; });
    return { ok: !!(raw && raw.ok === true), source: (raw && raw.source) || 'fallback', airMap: airMap, mtoMap: mtoMap, airOnlyMap: airOnlyMap, raw: raw || null };
  }

  function fetchShipClassesLive(forceReload) {
    if (shared.shipClassesCache && !forceReload) return Promise.resolve(shared.shipClassesCache);
    if (shared.shipClassesPromise && !forceReload) return shared.shipClassesPromise;
    var d = getDriver();
    var fbPayload = { ok: false, air: Object.keys(KNOWN_AIR_ONLY_IDS), airOnly: Object.keys(KNOWN_AIR_ONLY_IDS), mto: [] };
    if (!d || !d.getEndpoint || !d.getEndpoint('bundle')) return Promise.resolve(buildShipClassMaps(fbPayload));
    if (shared.faultInjection.forceTimeout || shared.faultInjection.forceBundleTimeout) {
      return withHardTimeout(new Promise(function () {}), WORKER_TIMEOUT_MS, 'TIMEOUT_3000MS').then(function () { return buildShipClassMaps(fbPayload); });
    }
    shared.shipClassesPromise = withHardTimeout(
      d.fetchWorker('bundle', '/ship/classes', { method: 'GET', timeoutMs: WORKER_TIMEOUT_MS }),
      WORKER_TIMEOUT_MS, 'TIMEOUT_3000MS'
    ).then(function (res) {
      shared.shipClassesPromise = null;
      if (res && res.ok && res.data && res.data.ok === true) {
        shared.shipClassesCache = buildShipClassMaps(res.data);
        return shared.shipClassesCache;
      }
      return buildShipClassMaps(fbPayload);
    });
    return shared.shipClassesPromise;
  }

  function indexLiveItems(items, workerMarket) {
    var wk = workerMarket ? String(workerMarket).toLowerCase() : '';
    var mMap = wk ? (shared.liveItemsByMarket[wk] || (shared.liveItemsByMarket[wk] = Object.create(null))) : null;
    (Array.isArray(items) ? items : []).forEach(function (it) {
      if (!it) return;
      if (it.product_id) { shared.liveItemById[String(it.product_id)] = it; if (mMap) mMap[String(it.product_id)] = it; }
      if (it.sku_id) { shared.liveItemById[String(it.sku_id)] = it; if (mMap) mMap[String(it.sku_id)] = it; }
      if (it.handle) { shared.liveItemById[String(it.handle)] = it; if (mMap) mMap[String(it.handle)] = it; }
    });
  }

  function buildNormalizedItemFromSetProd(prod, poolNum, setId, syncIt, sc, mctx) {
    var pid = String(prod.productId || prod.product_id || '');
    var c03 = getC03Item(pid) || (prod.handle ? getC03Item(prod.handle) : null);
    var med = shared.mediaV3ById[pid] || null;
    var inAir = !!(sc && ((sc.airMap && sc.airMap[pid]) || (sc.airOnlyMap && sc.airOnlyMap[pid])));
    var inMto = !!(sc && sc.mtoMap && sc.mtoMap[pid]);
    var rawMode = String(prod.mode || (syncIt && syncIt.mode) || 'regular').toLowerCase();
    var isAirMto = (prod.effective_shipping_class === 'air_mto') || (inAir && inMto) || (rawMode === 'mto' && (prod.airOnly === true || prod.requiredMethod === 'air'));
    var isAirLocked = isAirMto || inAir || prod.airOnly === true || (syncIt && syncIt.airOnly === true) || prod.requiredMethod === 'air' || (syncIt && syncIt.requiredMethod === 'air');
    var isMto = !isAirLocked && (inMto || rawMode === 'mto');
    var fulfillmentType = isAirLocked ? 'air_only' : (isMto ? 'mto_express' : 'regular');
    var effectiveClass = isAirMto ? 'air_mto' : (isAirLocked ? 'air_only' : (isMto ? 'mto' : 'regular'));
    var priceMinor = (syncIt && Number(syncIt.unitPriceCents) > 0) ? Number(syncIt.unitPriceCents) : convertUsdCentsForMarket((med && med.price_minor) || 2400, mctx.workerMarket);
    return mergeItemWithC03({
      source: 'live_worker', product_id: pid, sku_id: pid,
      variant_id: String(prod.variantId || (syncIt && syncIt.variantId) || ''),
      collection_id: String(setId || ''),
      handle: prod.handle || (syncIt && syncIt.shoplineHandle) || (c03 && c03.handle) || '',
      title: prod.title || (syncIt && syncIt.title) || (c03 && c03.title) || pid,
      pool_number: poolNum, fulfillment_type: fulfillmentType, effective_shipping_class: effectiveClass,
      requiredMethod: isAirLocked ? 'air' : (prod.requiredMethod || null),
      airOnly: isAirLocked, air_only: isAirLocked, bundle_eligible: true, freight_discount_eligible: !isAirLocked,
      price_minor: priceMinor, currency: mctx.currency,
      grams: Number((syncIt && syncIt.grams) || (c03 && c03.grams) || 400),
      image: prod.image || (syncIt && syncIt.textureThumbUrl) || (med && med.image) || KNOWN_PRODUCT_IMAGES[pid] || '',
      lab_report_ref: (syncIt && syncIt.labReportRef) || (c03 && c03.lab_batch_id) || '',
      dietary_tags: (syncIt && Array.isArray(syncIt.dietTags) && syncIt.dietTags.length) ? syncIt.dietTags : ((med && med.dietary) || undefined)
    });
  }

  function buildFallbackCatalogItems(mctx, sc) {
    var isCa = mctx.workerMarket === 'ca';
    var baseList = (shared.c03DataCache && Array.isArray(shared.c03DataCache.items) && shared.c03DataCache.items.length)
      ? shared.c03DataCache.items.slice()
      : Object.keys(shared.mediaV3ById).map(function (k) { return shared.mediaV3ById[k]; }).filter(Boolean);
    var seen = Object.create(null), out = [];
    baseList.forEach(function (raw) {
      if (!raw) return;
      var pid = String(raw.product_id || raw.sku_id || '');
      if (!pid || seen[pid] || /cocoa/i.test(String(raw.scene_id || raw.scene_tag || raw.title || '')) || raw.bundle_eligible === false) return;
      var m = mergeItemWithC03(raw);
      if (isCa && (m.ca_month1_food_lock === true || (m.pool_number !== null && m.pool_number < 4))) return;
      seen[pid] = true;
      var inAir = !!(sc && ((sc.airMap && sc.airMap[pid]) || (sc.airOnlyMap && sc.airOnlyMap[pid]))) || !!KNOWN_AIR_ONLY_IDS[pid];
      var inMto = !!(sc && sc.mtoMap && sc.mtoMap[pid]);
      var isAirMto = inAir && (inMto || m.fulfillment_type === 'mto_express');
      var isAirLocked = isAirMto || inAir || m.fulfillment_type === 'air_only';
      var med = shared.mediaV3ById[pid] || null;
      out.push(Object.assign({}, m, {
        source: shared.c03DataCache ? 'c03_metadata_fallback' : 'static_fallback_json',
        fulfillment_type: isAirLocked ? 'air_only' : m.fulfillment_type,
        effective_shipping_class: isAirMto ? 'air_mto' : (isAirLocked ? 'air_only' : m.fulfillment_type),
        requiredMethod: isAirLocked ? 'air' : null,
        airOnly: isAirLocked, air_only: isAirLocked, freight_discount_eligible: !isAirLocked,
        price_minor: convertUsdCentsForMarket((med && med.price_minor) || raw.price_minor || 2400, mctx.workerMarket),
        currency: mctx.currency, grams: Number(raw.grams || 400)
      }));
    });
    return out;
  }

  function fetchBundlePoolLive(market, count, opts) {
    opts = opts || {};
    var d = getDriver();
    var mctx = resolveMarketContext(market);
    var cnt = Math.max(1, Math.min(6, Number(count || 4)));
    if (!opts.bypassCache && shared.bundlePoolCache[mctx.workerMarket]) {
      return Promise.resolve(shared.bundlePoolCache[mctx.workerMarket]);
    }
    var poolPromise;
    if (!d || !d.getEndpoint || !d.getEndpoint('bundle')) {
      poolPromise = Promise.resolve({ ok: false, reason: 'UNLINKED', data: null });
    } else if (shared.faultInjection.forceTimeout || shared.faultInjection.forceBundleTimeout) {
      poolPromise = withHardTimeout(new Promise(function () {}), WORKER_TIMEOUT_MS, 'TIMEOUT_3000MS');
    } else {
      poolPromise = withHardTimeout(
        d.fetchWorker('bundle', '/bundle/pool', { method: 'GET', timeoutMs: WORKER_TIMEOUT_MS, query: { count: cnt, market: mctx.workerMarket, currency: mctx.currency } }),
        WORKER_TIMEOUT_MS, 'TIMEOUT_3000MS'
      );
    }
    return Promise.all([poolPromise, fetchShipClassesLive(), fetchC03Metadata(), fetchStaticMediaV3()]).then(function (tuple) {
      var res = tuple[0], sc = tuple[1];
      if (res && res.ok && res.data && res.data.ok === true && Array.isArray(res.data.sets) && res.data.sets.length) {
        var syncByPid = Object.create(null), syncByHandle = Object.create(null);
        (Array.isArray(res.data.items) ? res.data.items : []).forEach(function (it) {
          if (!it || !it.shoplineProductId) return;
          syncByPid[String(it.shoplineProductId)] = it;
          if (it.shoplineHandle) syncByHandle[String(it.shoplineHandle)] = it;
        });
        var isCa = mctx.workerMarket === 'ca' || res.data.caNonFoodOnly === true;
        var seenProd = Object.create(null), items = [];
        res.data.sets.forEach(function (setObj, idx) {
          var poolNum = idx + 1;
          if (isCa && poolNum < 4) return;
          if (!shared.defaultCollectionByMarket[mctx.workerMarket] && setObj && setObj.id) shared.defaultCollectionByMarket[mctx.workerMarket] = String(setObj.id);
          (Array.isArray(setObj && setObj.products) ? setObj.products : []).forEach(function (prod) {
            if (!prod || !prod.productId) return;
            var pid = String(prod.productId);
            if (seenProd[pid] || /cocoa/i.test(String(prod.title || prod.handle || ''))) return;
            var syncIt = syncByPid[pid] || (prod.handle ? syncByHandle[String(prod.handle)] : null) || null;
            var item = buildNormalizedItemFromSetProd(prod, poolNum, setObj.id, syncIt, sc, mctx);
            if (isCa && (item.ca_month1_food_lock === true || item.is_food === true || item.pool_number < 4)) return;
            seenProd[pid] = true;
            items.push(item);
          });
        });
        indexLiveItems(items, mctx.workerMarket);
        try { global.dispatchEvent(new CustomEvent('sv:dataport:hydrated')); } catch (e) {}
        var liveOut = {
          ok: true, sourceMode: 'live_bundle_worker', market: mctx.workerMarket, currency: mctx.currency, caNonFoodOnly: isCa,
          data: { items: items, pools: res.data.pools || [], sets: res.data.sets || [], source: res.data.source || 'catalog-d1', caNonFoodOnly: isCa }
        };
        shared.bundlePoolCache[mctx.workerMarket] = liveOut;
        return liveOut;
      }
      var fallbackItems = buildFallbackCatalogItems(mctx, sc);
      indexLiveItems(fallbackItems, mctx.workerMarket);
      try { global.dispatchEvent(new CustomEvent('sv:dataport:hydrated')); } catch (e) {}
      return {
        ok: true, fallback: true, reason: (res && res.reason) || 'LIVE_POOL_UNAVAILABLE',
        sourceMode: shared.c03DataCache ? 'c03_metadata_fallback' : 'static_fallback_json',
        market: mctx.workerMarket, currency: mctx.currency, caNonFoodOnly: mctx.workerMarket === 'ca',
        data: { items: fallbackItems, pools: [], caNonFoodOnly: mctx.workerMarket === 'ca' }
      };
    });
  }

  function fetchBundleOfferLive(opts) {
    opts = opts || {};
    var d = getDriver(), s = getStore(), mctx = resolveMarketContext(opts.market);
    var rawItems = Array.isArray(opts.items) ? opts.items : getActiveBoxSlots(s);
    var repriced = repriceBoxSlotsForMarket(rawItems, mctx.routeMarket);
    var eligible = repriced.slots.filter(function (it) { return it && it.bundle_eligible !== false; });
    var count = opts.count !== undefined ? Number(opts.count) : repriced.count;
    var subtotalMinor = repriced.subtotal_minor;
    var collectionId = opts.collection || (eligible[0] && eligible[0].collection_id) || shared.defaultCollectionByMarket[mctx.workerMarket] || '';

    function buildLocalFallback(reason) {
      var pct = count >= 6 ? 10 : (count >= 4 ? 8 : (count === 3 ? 5 : 0));
      var disc = Math.round(subtotalMinor * pct / 100);
      return {
        ok: true, fallback: true, reason: reason || 'LOCAL_TIER_FALLBACK', sourceMode: 'local_tier_fallback',
        data: {
          version: 'local-fallback', count: count, percent: pct, discount_percent: pct, discount_pct: pct,
          discount_minor: disc, subtotal_minor: subtotalMinor,
          code: pct === 10 ? 'SV-ROUTINE-10' : (pct === 8 ? 'SV-ROUTINE-8' : (pct === 5 ? 'SV-ROUTINE-5' : null)),
          currency: mctx.currency, market: mctx.workerMarket,
          tiers: [
            { tierCode: 'T1_5PCT', min: 3, max: 3, percent: 5, code: 'SV-ROUTINE-5' },
            { tierCode: 'T2_8PCT', min: 4, max: 5, percent: 8, code: 'SV-ROUTINE-8' },
            { tierCode: 'T3_10PCT', min: 6, max: 6, percent: 10, code: 'SV-ROUTINE-10' }
          ]
        }
      };
    }

    if (!d || !d.getEndpoint || !d.getEndpoint('bundle')) return Promise.resolve(buildLocalFallback('UNLINKED'));
    if (shared.faultInjection.forceTimeout || shared.faultInjection.forceBundleTimeout) {
      return withHardTimeout(new Promise(function () {}), WORKER_TIMEOUT_MS, 'TIMEOUT_3000MS').then(function () { return buildLocalFallback('TIMEOUT_3000MS'); });
    }
    var query = { count: Math.max(0, count), market: mctx.workerMarket, currency: mctx.currency };
    if (collectionId) query.collection = String(collectionId);
    return withHardTimeout(
      d.fetchWorker('bundle', '/bundle/offer', { method: 'GET', timeoutMs: WORKER_TIMEOUT_MS, query: query }),
      WORKER_TIMEOUT_MS, 'TIMEOUT_3000MS'
    ).then(function (res) {
      if (res && res.ok && res.data && res.data.ok === true) {
        var pct = Number(res.data.percent || 0);
        var discMinor = Math.round(subtotalMinor * pct / 100);
        return {
          ok: true, sourceMode: 'live_bundle_offer',
          data: Object.assign({}, res.data, { discount_percent: pct, discount_pct: pct, discount_minor: discMinor, subtotal_minor: subtotalMinor, currency: mctx.currency, market: mctx.workerMarket })
        };
      }
      return buildLocalFallback((res && res.reason) || 'OFFER_FALLBACK');
    });
  }

  function fetchCatalogV2(market, pool) {
    return fetchBundlePoolLive(market, 4).then(function (res) {
      if (res && res.ok && res.data && Array.isArray(res.data.items) && pool && pool !== 'all') {
        var pNum = Number(pool);
        return Object.assign({}, res, { data: Object.assign({}, res.data, { items: res.data.items.filter(function (it) { return Number(it.pool_number) === pNum; }) }) });
      }
      return res;
    });
  }

  function mtoCall(path, method, payloadOrQuery) {
    var d = getDriver();
    if (!d || !d.getEndpoint || !d.getEndpoint('mto')) return Promise.resolve({ ok: false, reason: 'UNLINKED', data: null });
    var opts = { method: method, timeoutMs: WORKER_TIMEOUT_MS };
    if (method === 'GET') opts.query = payloadOrQuery;
    else { opts.headers = { 'Content-Type': 'application/json', Accept: 'application/json' }; opts.body = payloadOrQuery; }
    return withHardTimeout(d.fetchWorker('mto', path, opts), WORKER_TIMEOUT_MS, 'TIMEOUT_3000MS');
  }

  // The proxy authenticates the session. A timed-out hub switches this
  // document to the guest channel, including the subsequent selection.
  var guestChannel = false;
  async function promoCall(path, method, payloadOrQuery) {
    if (!guestChannel && (path === '/privilege/hub' || path === '/privilege/preselect') &&
        global.document.querySelector('[data-sv-customer-logged-in="true"]')) {
      var controller = new AbortController();
      var timer = setTimeout(function () { controller.abort(); }, 3000);
      try {
        var url = new URL('/apps' + path, global.location.origin);
        var init = { method: method, credentials: 'same-origin', signal: controller.signal, cache: 'no-store', redirect: 'error' };
        if (method === 'GET') url.search = new URLSearchParams(payloadOrQuery).toString();
        else {
          init.headers = { 'Content-Type': 'application/json' };
          init.body = JSON.stringify(payloadOrQuery);
        }
        var response = await global.fetch(url.href, init);
        if (response.ok || method !== 'GET') return { ok: response.ok, status: response.status, data: await response.json() };
      } catch (err) {
        // Never repeat a potentially completed selection on another channel.
        if (method !== 'GET') return { ok: false, status: 0, data: null, reason: 'SELECTION_UNCONFIRMED' };
      } finally { clearTimeout(timer); }
      guestChannel = true;
    }
    var d = getDriver();
    var hasEp = d && d.getEndpoint && (d.getEndpoint('promotion') || d.getEndpoint('privilege'));
    if (!hasEp) return Promise.resolve({ ok: false, status: 0, reason: 'UNLINKED', data: null });
    if (shared.faultInjection.forceTimeout || shared.faultInjection.forcePromotionTimeout) {
      return withHardTimeout(new Promise(function () {}), WORKER_TIMEOUT_MS, 'TIMEOUT_3000MS');
    }
    var opts = { method: method, timeoutMs: WORKER_TIMEOUT_MS };
    if (method === 'GET') opts.query = payloadOrQuery;
    else { opts.headers = { 'Content-Type': 'application/json', Accept: 'application/json' }; opts.body = payloadOrQuery; }
    return withHardTimeout(d.fetchWorker('promotion', path, opts), WORKER_TIMEOUT_MS, 'TIMEOUT_3000MS');
  }

  function evaluateBundleOptionA(opts) {
    opts = opts || {};
    var d = getDriver();
    var mctx = resolveMarketContext(opts.market);
    if (!d || !d.getEndpoint || !d.getEndpoint('bundle')) {
      return Promise.resolve({ ok: false, reason: 'UNLINKED', data: null });
    }
    if (shared.faultInjection.forceTimeout || shared.faultInjection.forceBundleTimeout) {
      return withHardTimeout(new Promise(function () {}), WORKER_TIMEOUT_MS, 'TIMEOUT_3000MS');
    }
    var paidSlots = (Array.isArray(opts.items) ? opts.items : []).filter(function (it) { return it && !isCompanionItem(it); });
    var bays = [];
    var idx = 1;
    paidSlots.forEach(function (it) {
      var qty = Math.max(1, Math.min(6, Number(it.qty || it.quantity || 1)));
      var sku = String(it.sku_id || it.product_id || it.skuId || '').trim();
      for (var q = 0; q < qty && idx <= 6; q++) {
        bays.push({ bayIndex: idx++, skuId: sku, engravingText: it.engravingText || null });
      }
    });
    var payload = {
      market: mctx.workerMarket,
      country: mctx.country,
      currency: mctx.currency,
      mode: 'bundle_standalone',
      bays: bays,
      shippingPreferences: opts.shippingPreferences || { regularMethod: 'sea', mtoMethod: 'sea', combineNonAir: false, mergeAllByAir: false }
    };
    if (opts.sample_id) payload.sample_id = String(opts.sample_id);
    if (opts.selection_token) payload.selection_token = String(opts.selection_token);
    if (opts.member_assertion) payload.member_assertion = String(opts.member_assertion);
    return withHardTimeout(
      d.fetchWorker('bundle', '/bundle/evaluate', {
        method: 'POST',
        timeoutMs: WORKER_TIMEOUT_MS,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: payload
      }),
      WORKER_TIMEOUT_MS,
      'TIMEOUT_3000MS'
    );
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
      try { global.dispatchEvent(new CustomEvent('sv:dataport:hydrated')); } catch (e) {}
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
        return portById[String(id || '')] || shared.liveItemById[String(id || '')] || null;
      }
    };
  }

  function syncHeaderCartCount(overrideCount) {
    var count = 0;
    if (typeof overrideCount === 'number' && isFinite(overrideCount) && overrideCount >= 0) {
      count = Math.round(overrideCount);
    } else {
      var st = getStore();
      var state = st && typeof st.getState === 'function' ? st.getState() : null;
      var boxes = (state && Array.isArray(state.boxes)) ? state.boxes : [];
      count = boxes.reduce(function (sum, b) {
        return sum + ((b && Array.isArray(b.slots)) ? b.slots.reduce(function (n, it) {
          return n + Math.max(1, Number((it && (it.qty || it.quantity)) || 1));
        }, 0) : 0);
      }, 0);
    }
    var txt = String(count);
    if (global.document && global.document.querySelectorAll) {
      Array.prototype.forEach.call(global.document.querySelectorAll('[data-sv-cart-count]'), function (el) {
        if (el.textContent !== txt) el.textContent = txt;
      });
    }
    return count;
  }

  rt.__installCommerceChunk({
    syncHeaderCartCount: syncHeaderCartCount,
    createLiveBundleDataPortProvider: createLiveBundleDataPortProvider,
    evaluateDualDiscount: evaluateDualDiscountCommerce,
    isCompanionItem: isCompanionItem,
    isCompanionLaneCompatible: isCompanionLaneCompatible,
    readPrivilegeS1Claim: readPrivilegeS1Claim,
    writePrivilegeS1Claim: writePrivilegeS1Claim,
    clearPrivilegeS1Claim: clearPrivilegeS1Claim,
    setFaultInjection: function (cfg) {
      cfg = cfg || {};
      ['forceTimeout', 'forceBundleTimeout', 'forceShippingTimeout', 'forcePromotionTimeout'].forEach(function (k) {
        if (cfg[k] !== undefined) shared.faultInjection[k] = !!cfg[k];
      });
      return Object.assign({}, shared.faultInjection);
    },
    evaluateBundleOptionA: evaluateBundleOptionA,
    fetchC03Metadata: fetchC03Metadata,
    fetchStaticMediaV3: fetchStaticMediaV3,
    getC03Item: getC03Item,
    mergeItemWithC03: mergeItemWithC03,
    enrichSlotWithLiveMeta: enrichSlotWithLiveMeta,
    isCaMonth1Allowed: isCaMonth1Allowed,
    buildShippingQuotePayload: buildShippingQuotePayload,
    parseQuoteBreakdown: parseQuoteBreakdown,
    resolveItemFulfillment: resolveItemFulfillment,
    resolveItemImage: resolveItemImage,
    repriceBoxSlotsForMarket: repriceBoxSlotsForMarket,
    fetchShipClassesLive: fetchShipClassesLive,
    fetchBundlePoolLive: fetchBundlePoolLive,
    fetchBundleOfferLive: fetchBundleOfferLive,
    fetchShippingV2: fetchShippingV2,
    fetchProductShippingGuidance: fetchProductShippingGuidance,
    fetchCatalogBundlePool: function (market, count) { return fetchBundlePoolLive(market, count || 4); },
    fetchCatalogV2: fetchCatalogV2,
    evaluateBundleV2: function (payload) { return fetchBundleOfferLive(payload || {}); },
    fetchBundleQuoteV2: function (payload) { return fetchBundleOfferLive(payload || {}); },
    fetchMtoQuoteCheckV2: function (payload) { return mtoCall('/mto/request', 'POST', payload || {}); },
    fetchMtoStatus: function (reqId) { return reqId ? mtoCall('/mto/status', 'GET', { id: String(reqId) }) : Promise.resolve({ ok: false, reason: 'UNLINKED', data: null }); },
    reviseMtoRequest: function (reqId, payload) { return reqId ? mtoCall('/mto/more', 'POST', Object.assign({ id: String(reqId) }, payload || {})) : Promise.resolve({ ok: false, reason: 'UNLINKED', data: null }); },
    approveMtoRequest: function (reqId, payload) { return reqId ? mtoCall('/mto/confirm', 'POST', Object.assign({ id: String(reqId) }, payload || {})) : Promise.resolve({ ok: false, reason: 'UNLINKED', data: null }); },
    fetchMtoManifestV2: function () { return Promise.resolve({ ok: false, deferred: true, reason: 'DEFERRED', data: null }); },
    fetchPrivilegeHub: function (market, seasonOrOpts) {
      var mctx = resolveMarketContext(market);
      var opts = (seasonOrOpts && typeof seasonOrOpts === 'object') ? seasonOrOpts : { season: seasonOrOpts };
      var q = { market: mctx.workerMarket, country: mctx.country };
      if (opts.season) q.season = String(opts.season);
      if (opts.boxCount !== undefined && opts.boxCount !== null) q.boxCount = String(opts.boxCount);
      return requestPrivilegeHub(mctx, q);
    },
    postPrivilegePreselect: function (payload) {
      payload = payload || {};
      var mctx = resolveMarketContext(payload.market);
      var body = Object.assign({}, payload, {
        market: mctx.workerMarket,
        country: payload.country || mctx.country,
        currency: payload.currency || mctx.currency
      });
      return promoCall('/privilege/preselect', 'POST', body);
    },
    fetchPrivilegeAccessDrops: function (market, season) {
      var mctx = resolveMarketContext(market);
      var q = { market: mctx.workerMarket, country: mctx.country };
      if (season) q.season = String(season);
      return promoCall('/privilege/access-drops', 'GET', q);
    },
    postPrivilegeUnlockAccess: function (payload) {
      payload = payload || {};
      var mctx = resolveMarketContext(payload.market);
      var body = Object.assign({}, payload, {
        market: mctx.workerMarket,
        country: payload.country || mctx.country,
        currency: payload.currency || mctx.currency
      });
      return promoCall('/privilege/unlock-access', 'POST', body);
    },
    fetchPrivilegeRestockBlueprints: function (market, season) {
      var mctx = resolveMarketContext(market);
      var q = { market: mctx.workerMarket, country: mctx.country };
      if (season) q.season = String(season);
      return promoCall('/privilege/restock-blueprints', 'GET', q);
    },
    postPrivilegeFreightEval: function (payload) {
      payload = payload || {};
      var mctx = resolveMarketContext(payload.market);
      var body = Object.assign({}, payload, {
        market: mctx.workerMarket,
        country: payload.country || mctx.country,
        currency: payload.currency || mctx.currency
      });
      return promoCall('/privilege/freight-eval', 'POST', body);
    },
    fetchPrivilegeSamplesV2: function (market, season) {
      var mctx = resolveMarketContext(market);
      var q = { market: mctx.workerMarket, country: mctx.country };
      if (season) q.season = String(season);
      return requestPrivilegeHub(mctx, q);
    }
  });

  if (global.SVModelDataPort && typeof global.SVModelDataPort.registerProvider === 'function' && global.SVModelDataPort.getProviderName() === 'static-c03-fixture') {
    global.SVModelDataPort.registerProvider(createLiveBundleDataPortProvider());
  }
  if (!/^(\/[a-z]{2,3}-[a-z]{2})?\/cart(\/|$)/i.test(pathname)) {
    syncHeaderCartCount();
  }
  if (global.addEventListener) {
    global.addEventListener('sv:eco:change', function () {
      var curPath = (global.location && global.location.pathname) || '';
      if (!/^(\/[a-z]{2,3}-[a-z]{2})?\/cart(\/|$)/i.test(curPath)) {
        syncHeaderCartCount();
      }
    });
  }
})(window);
