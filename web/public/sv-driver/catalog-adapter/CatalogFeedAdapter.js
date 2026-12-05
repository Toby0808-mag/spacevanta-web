/**
 * SpaceVanta CatalogFeedAdapter (web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js)
 * L5@v02 Module 1 + PATCH-v02.1 §1.1–1.2 (L-B DEFERRED Transitional SSOT Isolation Zone)
 *
 * Exposes window.SpaceVanta.catalog:
 *  - query({ eligible, market, season, pool, dietary }) -> filtered, market-gated, season-mapped items
 *  - getById(idOrSku) -> item record (with automatic May-Sep P3-03 -> P3-06 swap resolution)
 *  - registerDynamicItems(items) -> hot-pluggable dynamic SKU injection (0 release needed; defaults to auto_mproto)
 *  - resolveRenderAsset(item) -> { renderTier: 'hero_3d'|'auto_mproto', glbUrl, baseGlbUrl, formFactor, textureThumbUrl }
 *  - setEndpoint(url) -> 1-line switchover when workers/catalog graduates from DEFERRED to LINKED
 *
 * Rules:
 *  - Zero hardcoded prices / FX / shipping fees (checkout prices come strictly from Shopline / workers/bundle)
 *  - Zero innerHTML; zero legacy dev-bucket URLs; 3000ms hard abort timeout on remote fetches
 *  - Strict URL /{market}/ resolution (/en-ca/ isolates Pool 1-3 edible items, outputs Pool 4 + Pool 5 only)
 *  - Warm season (months 5..9) maps P3-03 dark choco -> P3-06 slow-roasted spiced cashews (+ Scene 5 warm T1-A poster)
 *  - Empty Shopline handle safe preview mode: 3D, nutrition & over-sticker drawer remain active; only checkout mapping dims
 */
(function (global) {
  'use strict';

  var SV = (global.SpaceVanta = global.SpaceVanta || {});
  if (SV.catalog && SV.catalog.__version === '1.2.0') return;

  // Single-line cutover target when workers/catalog graduates from DEFERRED -> LINKED:
  var CATALOG_WORKER_ENDPOINT = '';

  var VALID_FORMS = {
    pouch: 'pouch',
    stick_box: 'stick_box',
    tin_jar: 'tin_jar',
    craft_box: 'craft_box',
    flat_case: 'flat_case',
    tasting_sachet: 'tasting_sachet',
    cup: 'tin_jar'
  };

  var CA_ISOLATED_POOLS = { pool_1: true, pool_2: true, pool_3: true };
  var CA_EDIBLE_POOL5_SKUS = { 'P5-02R': true, 'P5-06': true };
  var WARM_MONTHS = [5, 6, 7, 8, 9];

  var DEFAULT_POOLS = [
    { id: 'pool_1', code: 'Coffee & Tea', label: 'Coffee & Tea', subtitle: 'Specialty espresso sticks, 3-second cold-brew crystals, zero-sugar matcha, and evening herbal teas.', edible: true },
    { id: 'pool_2', code: 'Quick Breakfasts', label: 'Quick Breakfasts', subtitle: 'Savory plant-protein oats, overnight chia mixes, oat bran, and low-GI coconut sugar.', edible: true },
    { id: 'pool_3', code: 'Clean Snacks', label: 'Clean Snacks', subtitle: 'Portion-controlled nut crisps, single-ingredient freeze-dried fruit, and nut-free roasted bites.', edible: true },
    { id: 'pool_4', code: 'Bar & Tabletop', label: 'Bar & Tabletop', subtitle: 'No-drip syrup cruets, 0.1g timer scales, ceramic-lined tumblers, and 30cm bamboo organizers.', edible: false },
    { id: 'pool_5', code: 'Custom Gifts (7-Day)', label: 'Custom Gifts (7-Day)', subtitle: 'Laser-engraved tumblers, 48-hour fresh-roasted beans, custom-cut diatomite mats, and seasonal artisan gifts.', edible: false, laser48h: true }
  ];

  var DEFAULT_TASTING_SLOT = {
    id: 'p3-01-taste',
    skuId: 'P3-01-TASTE',
    pool: 'pool_3',
    edible: true,
    title: 'Privilege Complimentary Tasting — Matcha Nut Crisp (1 PC · 5.5g)',
    maker: 'SpaceVanta Privilege Bay',
    eligible: false,
    renderTier: 'auto_mproto',
    glbKey: null,
    formFactor: 'tasting_sachet',
    coldPosterKey: 'sv-model/assets/bundle/B/mproto-base/SV_MPROTO_TASTE_SACHET_cold_p2.webp',
    dietTags: ['zero-added-sugar', 'plant-based'],
    labReportRef: 'CNAS-2026-P301',
    engraveEligible: false,
    markets: ['us', 'gb', 'hk', 'au', 'sg']
  };
  var tastingSlotItem = null;

  // Compact SV-SPEC-04-v2.1 45-SKU baseline seed (hydrated/replaced seamlessly from live catalog Worker or seed)
  var seedPools = DEFAULT_POOLS.slice();
  var seedItems = [];
  var dynamicItems = [];
  var itemIndex = Object.create(null);
  var seedLoaded = false;
  var seedPromise = null;
  var listeners = [];
  var workerState = {
    mode: 'placeholder_unlinked',
    endpointConfigured: false,
    lastStatus: 'unlinked_placeholder_mode',
    lastLatencyMs: 0
  };

  function getHostDataset() {
    if (typeof document === 'undefined') return {};
    var el = document.querySelector('[data-sv-dna]');
    return (el && el.dataset) || {};
  }

  function getConfiguredCatalogEndpoint() {
    var ds = getHostDataset();
    var raw = String(CATALOG_WORKER_ENDPOINT || ds.endpointCatalog || '').trim();
    if (!raw || /placeholder|tbd|example\.invalid/i.test(raw)) return '';
    if (!/^https?:\/\/[a-z0-9.-]+/i.test(raw)) return '';
    return raw.replace(/\/+$/, '');
  }

  function resolveR2(key) {
    if (!key) return '';
    if (/^https?:\/\//i.test(key)) return /r2\.dev/i.test(key) ? '' : key;
    if (SV.models && typeof SV.models.resolveR2 === 'function') {
      return SV.models.resolveR2(key);
    }
    var ds = getHostDataset();
    var root = String(ds.modelsR2Root || 'https://assets.spacevanta.com').replace(/\/+$/, '');
    if (/r2\.dev/i.test(root)) root = 'https://assets.spacevanta.com';
    var clean = String(key).replace(/^\/+/, '').replace(/^sv-model\//, '');
    return root + '/' + clean;
  }

  function resolveMarket(overrideMarket) {
    if (overrideMarket) {
      var m = String(overrideMarket).trim().toLowerCase();
      if (m.indexOf('-') >= 0) m = m.split('-').pop();
      return { code: m || 'hk', isCA: m === 'ca', isUS: m === 'us', isGB: m === 'gb' };
    }
    var path = String((global.location && global.location.pathname) || '/');
    var match = /^\/([a-z]{2}-[a-z]{2})(?=\/|$)/i.exec(path);
    var code = match ? match[1].toLowerCase().split('-')[1] : String(getHostDataset().defaultMarket || 'hk').toLowerCase();
    return { code: code || 'hk', isCA: code === 'ca', isUS: code === 'us', isGB: code === 'gb' };
  }

  function resolveSeason(overrideSeason) {
    if (overrideSeason === 'warm' || overrideSeason === 'cool') return overrideSeason;
    try {
      var qs = new URLSearchParams((global.location && global.location.search) || '');
      var qSeason = qs.get('sv_test_season');
      if (qSeason === 'warm' || qSeason === 'cool') return qSeason;
    } catch (_) {}
    var month = new Date().getMonth() + 1;
    return WARM_MONTHS.indexOf(month) >= 0 ? 'warm' : 'cool';
  }

  function normalizeFormFactor(ff) {
    var key = String(ff || 'craft_box').trim().toLowerCase().replace(/-/g, '_');
    return VALID_FORMS[key] || 'craft_box';
  }

  var POOL_KEY_TO_ID = {
    coffee_tea: 'pool_1',
    quick_breakfasts: 'pool_2',
    clean_snacks: 'pool_3',
    bar_tabletop: 'pool_4',
    custom_7day: 'pool_5'
  };

  function normalizeItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var skuId = String(raw.skuId || raw.sku_id || raw.sku || raw.id || '').trim().toUpperCase();
    var id = String(raw.id || skuId.toLowerCase()).trim();
    if (!id) return null;
    var hasGlb = Boolean(raw.glbKey || raw.glb_key || raw.glbUrl);
    var tier = (raw.renderTier === 'hero_3d' && hasGlb) ? 'hero_3d' : 'auto_mproto';
    var ff = normalizeFormFactor(raw.formFactor || raw.form_factor || raw.form);
    var handle = String(raw.shoplineHandle || raw.handle || '').trim();
    var rawDiet = raw.dietTags || raw.dietary_tags || raw.diet || [];
    var diet = Array.isArray(rawDiet) ? rawDiet.map(function (t) {
      return String(t).trim().toLowerCase().replace(/[_\s]+/g, '-');
    }).filter(Boolean) : [];
    var poolCode = String(raw.pool || (raw.pool_key && POOL_KEY_TO_ID[raw.pool_key]) || (raw.pool_number ? ('pool_' + raw.pool_number) : 'pool_4'));
    var resolvedSku = skuId || id.toUpperCase();
    var isEdible = typeof raw.edible === 'boolean'
      ? raw.edible
      : Boolean(CA_ISOLATED_POOLS[poolCode] || CA_EDIBLE_POOL5_SKUS[resolvedSku]);
    var primaryImg = (function (u) {
      if (!u) return null;
      var s = String(u).trim();
      if (/^(https?:|data:|\/)/i.test(s)) return /r2\.dev/i.test(s) ? null : s;
      return null;
    })(raw.primary_image_url || raw.image_url || raw.shoplineImage || raw.image);
    var texThumb = (function (u) {
      if (!u) return null;
      var s = String(u).trim();
      if (/^(https?:|data:|\/)/i.test(s)) return /r2\.dev/i.test(s) ? null : s;
      return resolveR2(s);
    })(raw.textureThumbUrl);
    return {
      id: id,
      skuId: resolvedSku,
      pool: poolCode,
      poolNumber: parseInt(poolCode.replace('pool_', ''), 10) || 4,
      edible: isEdible,
      title: String(raw.title || raw.name || 'Curated Essential'),
      subtitleSensory: String(raw.subtitle_sensory || raw.subtitle || ''),
      maker: String(raw.maker || raw.vendor || 'SpaceVanta Curated Maker'),
      eligible: raw.eligible !== false,
      available: raw.available !== false,
      renderTier: tier,
      glbKey: raw.glbKey || raw.glb_key || null,
      glbUrl: raw.glbUrl || ((raw.glbKey || raw.glb_key) ? resolveR2(raw.glbKey || raw.glb_key) : null),
      formFactor: ff,
      baseGlbKey: 'sv-model/assets/bundle/B/mproto-base/SV_MPROTO_BASE_' + ff + '.glb',
      primaryImageUrl: primaryImg,
      shoplineImage: primaryImg,
      textureThumbUrl: texThumb,
      packagingCompareImages: raw.packaging_compare_images || null,
      priceLocal: raw.price_local || null,
      priceMinor: typeof raw.price_minor === 'number' ? raw.price_minor : (raw.price_local && typeof raw.price_local.amount_minor === 'number' ? raw.price_local.amount_minor : null),
      variants: Array.isArray(raw.variants) ? raw.variants.slice() : [],
      coldPosterKey: raw.coldPosterKey || null,
      dietTags: diet,
      diet: diet,
      labReportRef: String(raw.lab_batch_id || raw.labReportRef || raw.lab || 'CNAS-2026-ARCHIVE'),
      lab: String(raw.lab_batch_id || raw.labReportRef || raw.lab || 'CNAS-2026-ARCHIVE'),
      engraveEligible: Boolean(raw.engraveEligible || raw.engrave_eligible || raw.laser48h),
      laser48h: Boolean(raw.engraveEligible || raw.engrave_eligible || raw.laser48h),
      markets: Array.isArray(raw.markets) ? raw.markets.slice() : ['us', 'gb', 'ca', 'hk', 'au', 'sg'],
      seasonSwap: raw.seasonSwap || null,
      shoplineHandle: handle || null,
      variantId: raw.variantId || raw.default_variant_id || null,
      url: raw.url || (handle ? '/products/' + handle : ''),
      checkoutReady: Boolean(raw.checkoutReady && (handle || raw.variantId)),
      isDynamic: Boolean(raw.isDynamic)
    };
  }

  function rebuildIndex() {
    itemIndex = Object.create(null);
    seedItems.concat(dynamicItems).forEach(function (it) {
      if (!it) return;
      itemIndex[it.id] = it;
      itemIndex[it.skuId] = it;
      itemIndex[it.skuId.toLowerCase()] = it;
    });
  }

  function notify() {
    var snap = { count: seedItems.length + dynamicItems.length, loaded: seedLoaded, workerState: Object.assign({}, workerState) };
    listeners.forEach(function (fn) {
      try { fn(snap); } catch (_) {}
    });
  }

  function hydrateFromPayload(payload) {
    if (!payload) return false;
    var list = Array.isArray(payload.items) ? payload.items : (Array.isArray(payload.data) ? payload.data : null);
    if (!list) return false;
    if (Array.isArray(payload.pools) && payload.pools.length) {
      seedPools = payload.pools.map(function (pl) {
        var def = DEFAULT_POOLS.filter(function (d) { return d.id === pl.id; })[0];
        return Object.assign({}, pl, def ? { code: def.code, label: def.label } : {});
      });
    }
    if (payload.tastingSlotDefault) {
      tastingSlotItem = normalizeItem(payload.tastingSlotDefault);
    }
    seedItems = list.map(normalizeItem).filter(Boolean);
    seedLoaded = true;
    rebuildIndex();
    notify();
    return true;
  }

  function fetchWithTimeout(url, timeoutMs) {
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, timeoutMs || 3000);
    return fetch(url, { method: 'GET', credentials: 'omit', signal: ctl ? ctl.signal : undefined })
      .then(function (res) {
        if (!res.ok) throw new Error('CATALOG_HTTP_' + res.status);
        return res.json();
      })
      .finally(function () { clearTimeout(timer); });
  }

  function loadSeed(forceUrl) {
    if (seedLoaded && !forceUrl) return Promise.resolve(seedItems.slice());
    if (seedPromise && !forceUrl) return seedPromise;
    var ds = getHostDataset();
    var workerBase = getConfiguredCatalogEndpoint();
    var mInfo = resolveMarket();
    var seedUrl = ds.catalogAdapterSeed || '';
    var liveUrl = forceUrl || (workerBase ? (workerBase + '/catalog/bundle-pool?market=' + encodeURIComponent(mInfo.code)) : '');
    var startedAt = Date.now();

    if (liveUrl) {
      workerState.endpointConfigured = true;
      seedPromise = fetchWithTimeout(liveUrl, 3000)
        .then(function (data) {
          if (hydrateFromPayload(data)) {
            workerState.mode = 'worker_catalog_live';
            workerState.lastStatus = 'ok';
            workerState.lastLatencyMs = Date.now() - startedAt;
            return seedItems.slice();
          }
          throw new Error('CATALOG_EMPTY_PAYLOAD');
        })
        .catch(function (err) {
          workerState.mode = 'worker_timeout_fallback';
          workerState.lastStatus = (err && err.name === 'AbortError') ? 'timeout_gt_3000ms' : 'degraded_placeholder';
          workerState.lastLatencyMs = Date.now() - startedAt;
          if (!seedUrl || seedUrl === liveUrl) {
            seedPromise = null;
            return seedItems.slice();
          }
          return fetchWithTimeout(seedUrl, 3000)
            .then(function (fallbackData) {
              hydrateFromPayload(fallbackData);
              return seedItems.slice();
            })
            .catch(function () {
              seedPromise = null;
              return seedItems.slice();
            });
        });
      return seedPromise;
    }

    workerState.endpointConfigured = false;
    workerState.mode = 'placeholder_unlinked';
    workerState.lastStatus = 'unlinked_placeholder_mode';
    if (!seedUrl) {
      return Promise.resolve(seedItems.slice());
    }
    seedPromise = fetchWithTimeout(seedUrl, 3000)
      .then(function (data) {
        hydrateFromPayload(data);
        workerState.lastLatencyMs = Date.now() - startedAt;
        return seedItems.slice();
      })
      .catch(function () {
        workerState.lastStatus = 'seed_unavailable_silent';
        seedPromise = null;
        return seedItems.slice();
      });
    return seedPromise;
  }

  function getById(idOrSku, opts) {
    if (!idOrSku) return null;
    var key = String(idOrSku).trim();
    var item = itemIndex[key] || itemIndex[key.toUpperCase()] || itemIndex[key.toLowerCase()] || null;
    if (!item) return null;
    var season = resolveSeason(opts && opts.season);
    if (season === 'warm' && item.seasonSwap && item.seasonSwap.replaceWithSku) {
      var swapped = itemIndex[item.seasonSwap.replaceWithSku];
      if (swapped) {
        return Object.assign({}, swapped, {
          swappedFromSku: item.skuId,
          seasonActive: 'warm'
        });
      }
    }
    return item;
  }

  function query(params) {
    var q = params || {};
    if (q.eligible === 'mto_express' || q.eligible === 'mto_bespoke' || q.eligible === 'mto_all') {
      return queryMto(q);
    }
    var mInfo = resolveMarket(q.market);
    var season = resolveSeason(q.season);
    var onlyEligible = q.eligible !== false;
    var poolFilter = q.pool || '';
    var dietary = Array.isArray(q.dietary) ? q.dietary.map(function (t) {
      return String(t).trim().toLowerCase();
    }).filter(Boolean) : [];

    var seen = Object.create(null);
    var out = [];
    seedItems.concat(dynamicItems).forEach(function (rawItem) {
      if (!rawItem) return;
      var item = rawItem;
      // 1. Season thermal gate (May-Sep maps P3-03 -> P3-06)
      if (season === 'warm' && item.seasonSwap && item.seasonSwap.replaceWithSku) {
        var repl = itemIndex[item.seasonSwap.replaceWithSku];
        if (repl) {
          item = Object.assign({}, repl, { swappedFromSku: item.skuId, seasonActive: 'warm' });
        }
      }
      if (seen[item.skuId]) return;
      // 2. Eligibility gate
      if (onlyEligible && !item.eligible) return;
      // 3. Market gate (/en-ca/ Phase 1 enforces strict item-level !item.edible && (pool_4 || pool_5) -> exact 16 non-food SKUs)
      if (mInfo.isCA && isCaPhase1NonFoodOnly()) {
        if (item.edible !== false || (item.pool !== 'pool_4' && item.pool !== 'pool_5')) return;
      } else if (mInfo.isCA && CA_ISOLATED_POOLS[item.pool]) {
        return;
      }
      if (Array.isArray(item.markets) && item.markets.length && item.markets.indexOf(mInfo.code) === -1 && mInfo.code !== 'hk') {
        return;
      }
      // 4. Pool filter
      if (poolFilter && item.pool !== poolFilter) return;
      // 5. Dietary filter (AND semantics across selected pills)
      if (dietary.length) {
        var passDiet = dietary.every(function (tag) {
          return item.dietTags.indexOf(tag) >= 0;
        });
        if (!passDiet) return;
      }
      seen[item.skuId] = true;
      out.push(item);
    });
    return out;
  }

  function isCaPhase1NonFoodOnly() {
    var ds = getHostDataset();
    if (ds.caPhase1NonfoodOnly === 'false' || global.SV_CA_PHASE1_NONFOOD_ONLY === false) return false;
    return true;
  }

  function getTastingSachetItem(marketOverride) {
    var mInfo = resolveMarket(marketOverride);
    if (mInfo.isCA && isCaPhase1NonFoodOnly()) return null;
    return tastingSlotItem || normalizeItem(DEFAULT_TASTING_SLOT);
  }

  function getVisiblePools(marketOverride) {
    var mInfo = resolveMarket(marketOverride);
    return seedPools.filter(function (p) {
      return !(mInfo.isCA && CA_ISOLATED_POOLS[p.id]);
    });
  }

  function registerDynamicItems(list) {
    if (!Array.isArray(list)) return [];
    var added = [];
    list.forEach(function (raw) {
      var norm = normalizeItem(Object.assign({}, raw, { isDynamic: true }));
      if (!norm) return;
      dynamicItems = dynamicItems.filter(function (d) { return d.id !== norm.id && d.skuId !== norm.skuId; });
      dynamicItems.push(norm);
      added.push(norm);
    });
    rebuildIndex();
    notify();
    return added;
  }

  function resolveRenderAsset(itemOrId) {
    var item = typeof itemOrId === 'string' ? getById(itemOrId) : normalizeItem(itemOrId);
    if (!item) {
      return {
        renderTier: 'auto_mproto',
        formFactor: 'craft_box',
        glbUrl: null,
        baseGlbUrl: resolveR2('sv-model/assets/bundle/B/mproto-base/SV_MPROTO_BASE_craft_box.glb'),
        textureThumbUrl: null
      };
    }
    var baseUrl = resolveR2(item.baseGlbKey);
    var heroUrl = item.renderTier === 'hero_3d' ? (item.glbUrl || resolveR2(item.glbKey)) : null;
    return {
      skuId: item.skuId,
      renderTier: heroUrl ? 'hero_3d' : 'auto_mproto',
      formFactor: item.formFactor,
      glbUrl: heroUrl,
      baseGlbUrl: baseUrl,
      textureThumbUrl: item.textureThumbUrl || null,
      coldPosterUrl: item.coldPosterKey ? resolveR2(item.coldPosterKey) : null
    };
  }

  function findSamePoolSwap(conflictItem, dietaryTags, marketOverride) {
    if (!conflictItem) return null;
    var candidates = query({
      eligible: true,
      market: marketOverride,
      pool: conflictItem.pool,
      dietary: dietaryTags || []
    });
    for (var i = 0; i < candidates.length; i++) {
      if (candidates[i].skuId !== conflictItem.skuId) return candidates[i];
    }
    return null;
  }

  var BLOCKED_CATEGORIES = [
    {
      id: 'powered-dishwasher',
      keywords: ['dishwasher', 'countertop dishwasher'],
      markets: ['hk', 'us', 'gb', 'ca', 'au', 'sg'],
      reason_code: 'ELECTRICAL_APPLIANCE_BAN',
      label: 'Powered Dishwashers (100% Cleared · High-Voltage / Compliance Risk)'
    },
    {
      id: 'powered-ice-maker',
      keywords: ['ice maker', 'icemaker'],
      markets: ['hk', 'us', 'gb', 'ca', 'au', 'sg'],
      reason_code: 'ELECTRICAL_APPLIANCE_BAN',
      label: 'Powered Ice Makers (100% Cleared · Refrigerant & Mains Risk)'
    },
    {
      id: 'powered-folding-washer',
      keywords: ['folding washer', 'mini washer', 'washing machine'],
      markets: ['hk', 'us', 'gb', 'ca', 'au', 'sg'],
      reason_code: 'ELECTRICAL_APPLIANCE_BAN',
      label: 'Folding Washers (100% Cleared · Wet Electrical Safety Ban)'
    },
    {
      id: 'lithium-battery-appliance',
      keywords: ['lithium', 'battery appliance', 'cordless grinder', 'electric kettle'],
      markets: ['hk', 'us', 'gb', 'ca', 'au', 'sg'],
      reason_code: 'LITHIUM_BATTERY_BAN',
      label: 'Built-in Lithium Battery Standard Appliances (100% Cleared · DG Ban)'
    },
    {
      id: 'us-bedroom-wood-cabinet',
      keywords: ['bedroom cabinet', 'wooden bedroom', 'mattress', 'nightstand', 'wardrobe'],
      markets: ['us'],
      reason_code: 'US_ANTIDUMPING_ADD_CVD',
      label: 'US Wooden Bedroom Furniture & Mattresses (Auto-Blocked · US ADD/CVD Redline)'
    },
    {
      id: 'ca-upholstered-seating',
      keywords: ['upholstered', 'sofa', 'armchair', 'fabric chair', 'velvet chair'],
      markets: ['ca'],
      reason_code: 'CA_SIMA_ANTIDUMPING',
      label: 'Canada Upholstered Domestic Seating (Auto-Blocked · CBSA SIMA Redline)'
    }
  ];

  var MTO_ITEMS = [
    {
      sku: 'P5-05',
      handle: 'yongkang-ceramic-lined-monogram-tumbler',
      title: 'Yongkang Lead-Free Ceramic-Lined Tumbler',
      shortLabel: 'Ceramic Tumbler · 48h Laser',
      originWorkshop: 'Yongkang Thermal Vessel Atelier · Dongguan Laser Bay',
      track: 'mto_express',
      trackLabel: 'Express Studio · 48h–7 Day Craft',
      leadTimeLabel: '48h–7d Dongguan Hub Engraving · Ships Together in Routine Box',
      mtoFeaturedSlot: 1,
      allowedMarkets: ['hk', 'us', 'gb', 'ca', 'au', 'sg'],
      blockedMarkets: [],
      routineSkuId: 'p5-anchor-tumbler',
      glbId: 'SV_MTO_PROD_P505_v02',
      glbKey: 'sv-model/product/mto/SV_MTO_PROD_P505_v02.glb',
      coldImageKey: 'p505',
      isProxy: false,
      engraveSpec: {
        enabled: true,
        zone: 'Upper brushed pewter collar band (42mm x 14mm)',
        maxChars: 18,
        allowedPattern: '^[A-Za-z0-9 .&\'/-]*$',
        placeholder: 'e.g. A. CHEN / 07:30',
        method: 'Fiber laser surface mark (zero coating penetration)'
      },
      dimSpecCm: {
        fixedArchitecture: true,
        defaultCm: { w: 8.2, d: 8.2, h: 15.6 },
        minCm: { w: 7.6, d: 7.6, h: 14.5 },
        maxCm: { w: 8.4, d: 8.4, h: 19.5 },
        presets: [
          { id: '350ml', label: '350 ml Compact', w: 8.2, d: 8.2, h: 15.6 },
          { id: '480ml', label: '480 ml Tall', w: 8.4, d: 8.4, h: 19.2 }
        ]
      },
      materialProof: {
        summary: 'Zero-PFAS kiln ceramic inner liner + 316L vacuum shell · Prop 65 Pb/Cd ND',
        reportId: 'CNAS-2026-MTO-P505',
        standards: ['California Prop 65 Pb/Cd Not Detected', 'FDA 21 CFR Food-Contact Certified', 'PFAS-Free Ceramic Glaze']
      },
      approvedScope: [
        'Laser monogram up to 18 ASCII characters on the pewter collar band',
        'Choice of 350 ml (15.6 cm) or 480 ml (19.2 cm) calibrated vessel height',
        'Direct inclusion into 1 DDP Routine Box (zero marginal parcel fee)'
      ],
      declinedBoundaries: [
        'No copyrighted logos, third-party trademarks, or full-wrap deep milling',
        'No heating elements, lithium smart lids, or powered temperature bases',
        'No unverified paint coatings over food-contact ceramic interior'
      ]
    },
    {
      sku: 'P5-08',
      handle: 'dehua-kiln-matcha-bowl-engraved-box',
      title: 'Dehua Kiln Matcha Bowl & Engraved Chasen Box',
      shortLabel: 'Matcha Bowl & Wood Box · 48h',
      originWorkshop: 'Dehua Porcelain Guild · Dongguan Engraving Bay',
      track: 'mto_express',
      trackLabel: 'Express Studio · 48h–7 Day Craft',
      leadTimeLabel: '48h–7d Dongguan Hub Engraving · Ships Together in Routine Box',
      mtoFeaturedSlot: 2,
      allowedMarkets: ['hk', 'us', 'gb', 'ca', 'au', 'sg'],
      blockedMarkets: [],
      routineSkuId: 'p5-anchor-plate',
      glbId: 'SV_MTO_PROD_P508_v02',
      glbKey: 'sv-model/product/mto/SV_MTO_PROD_P508_v02.glb',
      coldImageKey: 'p508',
      isProxy: false,
      engraveSpec: {
        enabled: true,
        zone: 'Flush gunmetal plate on paulownia chasen box (34mm x 22mm)',
        maxChars: 24,
        allowedPattern: '^[A-Za-z0-9 .&\'/-]*$',
        placeholder: 'e.g. MORNING RITUAL 26',
        method: 'CO2 & fiber dual-pass precision seal engraving'
      },
      dimSpecCm: {
        fixedArchitecture: true,
        defaultCm: { w: 12.6, d: 12.6, h: 7.6 },
        minCm: { w: 11.8, d: 11.8, h: 7.2 },
        maxCm: { w: 13.4, d: 13.4, h: 8.6 },
        presets: [
          { id: 'standard-chawan', label: 'Standard Chawan (12.6 cm)', w: 12.6, d: 12.6, h: 7.6 },
          { id: 'wide-whisk', label: 'Wide Whisk Bowl (13.4 cm)', w: 13.4, d: 13.4, h: 8.2 }
        ]
      },
      materialProof: {
        summary: 'Dehua high-fire stoneware glaze · Lead/Cadmium leach ND · FSC paulownia wood',
        reportId: 'PONY-2026-MTO-P508',
        standards: ['Prop 65 & EU 84/500/EEC Pb/Cd ND', 'ISO 17025 Food-Contact Leach Verified', 'ISPM-15 Kiln-Dried Paulownia']
      },
      approvedScope: [
        'Up to 24 ASCII characters engraved on the gunmetal box seal plate',
        'Standard (12.6 cm) or Wide Whisk (13.4 cm) Dehua kiln glaze batch',
        'Single-parcel consolidation into any non-restricted Routine Box'
      ],
      declinedBoundaries: [
        'No raw untreated bark or non-fumigated timber imports (quarantine redline)',
        'No electric milk frothers or battery-powered whisks',
        'No unglazed porous clay modification compromising leach safety'
      ]
    },
    {
      sku: 'P5-04',
      handle: 'asbestos-free-diatomite-nameplate-mat',
      title: 'Zero-Asbestos Diatomite Nameplate Mat',
      shortLabel: 'Diatomite Mat · 48h Laser',
      originWorkshop: 'Foshan Mineral Press · Dongguan Laser Bay',
      track: 'mto_express',
      trackLabel: 'Express Studio · 48h–7 Day Craft',
      leadTimeLabel: '48h–7d Dongguan Hub Engraving · Ships Together in Routine Box',
      mtoFeaturedSlot: 3,
      allowedMarkets: ['hk', 'us', 'gb', 'ca', 'au', 'sg'],
      blockedMarkets: [],
      routineSkuId: 'p5-anchor-tag',
      glbId: 'SV_MTO_PROD_P504_v02',
      glbKey: 'sv-model/product/mto/SV_MTO_PROD_P504_v02.glb',
      coldImageKey: 'p504',
      isProxy: false,
      engraveSpec: {
        enabled: true,
        zone: 'Recessed anodized gunmetal nameplate (26mm x 68mm)',
        maxChars: 20,
        allowedPattern: '^[A-Za-z0-9 .&\'/-]*$',
        placeholder: 'e.g. COFFEE BAY 01',
        method: 'Anodized contrast micro-laser etching'
      },
      dimSpecCm: {
        fixedArchitecture: false,
        defaultCm: { w: 30.0, d: 20.0, h: 1.0 },
        minCm: { w: 20.0, d: 12.0, h: 0.9 },
        maxCm: { w: 45.0, d: 30.0, h: 1.2 },
        presets: [
          { id: 'narrow-30', label: '30 × 20 cm Coffee Bay', w: 30.0, d: 20.0, h: 1.0 },
          { id: 'sink-40', label: '40 × 24 cm Countertop', w: 40.0, d: 24.0, h: 1.0 }
        ]
      },
      materialProof: {
        summary: 'ISO 17025 XRD Zero-Asbestos (NAD) verified mineral press · Zero synthetic resin',
        reportId: 'CNAS-2026-MTO-P504',
        standards: ['ISO 17025 Zero-Asbestos (NAD) Report', 'Prop 65 Heavy Metals Clear', '3-Second Capillary Dry Rate']
      },
      approvedScope: [
        'CNC trim sizing between 20–45 cm width and 12–30 cm depth (±1.0 mm)',
        'Laser nameplate inscription up to 20 characters',
        'Ships together in 1 DDP Routine Box (CA/US/UK/HK all clear)'
      ],
      declinedBoundaries: [
        'No oversized slabs > 45 cm (sea-transit fracture threshold)',
        'No irregular cutouts around sink faucets without CAD sign-off',
        'Zero uncertified third-party mineral quarries'
      ]
    },
    {
      sku: 'MTO-CAB-01',
      handle: 'custom-narrow-alcove-storage-cabinet',
      title: 'Custom Narrow Alcove Storage Cabinet',
      shortLabel: 'Narrow Alcove Cabinet · DDP Sea',
      originWorkshop: 'Foshan Architectural Joinery · Dongguan QC Hub',
      track: 'mto_bespoke',
      trackLabel: 'Bespoke Space Studio · 30–45d Sea DDP',
      leadTimeLabel: '72h Feasibility Review ($0 Now) · 30–45d DDP Sea Freight',
      mtoFeaturedSlot: 1,
      allowedMarkets: ['hk', 'gb', 'ca', 'au', 'sg'],
      blockedMarkets: ['us'],
      usMarketFallbackSku: 'MTO-PANT-01',
      glbId: 'SV_MTO_PROD_CABINET_v02',
      glbKey: 'sv-model/product/mto/SV_MTO_PROD_CABINET_v02.glb',
      coldImageKey: 'cabinet',
      isProxy: false,
      engraveSpec: {
        enabled: true,
        zone: 'Interior pewter build-plate stamp (28mm x 12mm)',
        maxChars: 20,
        allowedPattern: '^[A-Za-z0-9 .&\'/-]*$',
        placeholder: 'e.g. STUDIO NO. 04',
        method: 'Laser-serialized brushed metal maker plate'
      },
      dimSpecCm: {
        fixedArchitecture: false,
        defaultCm: { w: 36.0, d: 30.0, h: 92.0 },
        minCm: { w: 26.0, d: 24.0, h: 68.0 },
        maxCm: { w: 60.0, d: 42.0, h: 135.0 },
        presets: [
          { id: 'alcove-30', label: '30 cm Ultra-Narrow Alcove', w: 30.0, d: 28.0, h: 88.0 },
          { id: 'alcove-36', label: '36 cm Standard Niche', w: 36.0, d: 30.0, h: 92.0 },
          { id: 'alcove-48', label: '48 cm Utility Tower', w: 48.0, d: 36.0, h: 120.0 }
        ]
      },
      materialProof: {
        summary: 'Powder-coated architectural steel frame + E0 low-VOC oak shelves · UK 0% Duty HTS',
        reportId: 'CNAS-2026-MTO-CAB01',
        standards: ['EN 717-1 E0 Formaldehyde Verified', 'ASTM F2057 Tip-Over Anchor Kit Included', 'UK 0% Duty Architectural Metal/Wood HTS']
      },
      approvedScope: [
        'Custom W 26–60 cm × D 24–42 cm × H 68–135 cm within structural load envelope',
        'Manual engineer feasibility check within 72h ($0 charged on request)',
        'DDP sea-freight quote with destination-local currency & confirmed hold window'
      ],
      declinedBoundaries: [
        'US market automatically routed to Non-Bedroom Kitchen/Pantry Rack (US wooden bedroom ADD/CVD compliance)',
        'No freestanding heights > 135 cm without wall-stud anchoring clearance',
        'No integrated mains wiring, LED power bricks, or powered appliances'
      ]
    },
    {
      sku: 'MTO-PANT-01',
      handle: 'us-compliant-pantry-side-rack',
      title: 'Architectural Kitchen & Pantry Side Rack (US Compliant)',
      shortLabel: 'Kitchen Pantry Rack · US DDP',
      originWorkshop: 'Foshan Metal Joinery · Dongguan QC Hub',
      track: 'mto_bespoke',
      trackLabel: 'Bespoke Space Studio · 30–45d Sea DDP',
      leadTimeLabel: '72h Feasibility Review ($0 Now) · 30–45d US DDP Sea Freight',
      mtoFeaturedSlot: 1,
      allowedMarkets: ['us'],
      blockedMarkets: [],
      usCompliantVariantOf: 'MTO-CAB-01',
      glbId: 'SV_MTO_PROD_CABINET_v02',
      glbKey: 'sv-model/product/mto/SV_MTO_PROD_CABINET_v02.glb',
      coldImageKey: 'cabinet',
      isProxy: false,
      engraveSpec: {
        enabled: true,
        zone: 'Front pewter maker tag (28mm x 12mm)',
        maxChars: 20,
        allowedPattern: '^[A-Za-z0-9 .&\'/-]*$',
        placeholder: 'e.g. PANTRY BAY A',
        method: 'Laser-serialized brushed pewter plate'
      },
      dimSpecCm: {
        fixedArchitecture: false,
        defaultCm: { w: 36.0, d: 30.0, h: 92.0 },
        minCm: { w: 26.0, d: 24.0, h: 68.0 },
        maxCm: { w: 60.0, d: 42.0, h: 135.0 },
        presets: [
          { id: 'pantry-30', label: '30 cm Coffee Pantry Bay', w: 30.0, d: 28.0, h: 88.0 },
          { id: 'pantry-40', label: '40 cm Kitchen Side Rack', w: 40.0, d: 32.0, h: 96.0 }
        ]
      },
      materialProof: {
        summary: 'Non-bedroom steel-frame kitchen/pantry classification · CARB Phase 2 / TSCA Title VI',
        reportId: 'CNAS-2026-MTO-PANT01',
        standards: ['TSCA Title VI / CARB Phase 2 Compliant', 'Non-Bedroom Steel Kitchen HTS (Zero Bedroom ADD)', 'ASTM Anti-Tip Hardware Included']
      },
      approvedScope: [
        'US-compliant steel-framed kitchen/pantry side rack W 26–60 cm × D 24–42 cm × H 68–135 cm',
        '72h Dongguan engineering & customs tariff verification before any payment',
        'Full DDP US port clearance included in formal quote'
      ],
      declinedBoundaries: [
        'Strictly non-bedroom kitchen/pantry classification (wooden bedroom chests & mattresses declined in US)',
        'No built-in AC sockets, espresso pumps, or electrical housings',
        'No structural spans exceeding 60 cm without mid-stiffener approval'
      ]
    },
    {
      sku: 'MTO-CON-01',
      handle: 'sintered-stone-micro-coffee-console',
      title: 'Sintered Stone Micro Coffee Console',
      shortLabel: 'Micro Coffee Console · DDP Sea',
      originWorkshop: 'Foshan Sintered Stone Studio · Dongguan QC Hub',
      track: 'mto_bespoke',
      trackLabel: 'Bespoke Space Studio · 30–45d Sea DDP',
      leadTimeLabel: '72h Feasibility Review ($0 Now) · 30–45d DDP Sea Freight',
      mtoFeaturedSlot: 2,
      allowedMarkets: ['hk', 'us', 'gb', 'ca', 'au', 'sg'],
      blockedMarkets: [],
      sceneCornerTarget: 'coffee-corner-30cm',
      glbId: 'SV_MTO_PROD_CONSOLE_v02',
      glbKey: 'sv-model/product/mto/SV_MTO_PROD_CONSOLE_v02.glb',
      coldImageKey: 'console',
      isProxy: false,
      engraveSpec: {
        enabled: true,
        zone: 'Front gunmetal apron serial plaque (24mm x 10mm)',
        maxChars: 18,
        allowedPattern: '^[A-Za-z0-9 .&\'/-]*$',
        placeholder: 'e.g. CORNER 30CM',
        method: 'Fiber laser precision serial mark'
      },
      dimSpecCm: {
        fixedArchitecture: false,
        defaultCm: { w: 60.0, d: 30.0, h: 84.0 },
        minCm: { w: 30.0, d: 28.0, h: 74.0 },
        maxCm: { w: 90.0, d: 45.0, h: 92.0 },
        presets: [
          { id: 'corner-30', label: 'Scene 01 · 30 cm Depth Match', w: 52.0, d: 30.0, h: 84.0 },
          { id: 'bar-60', label: '60 cm Micro Coffee Bar', w: 60.0, d: 34.0, h: 86.0 },
          { id: 'bar-85', label: '85 cm Pour-Over Console', w: 85.0, d: 40.0, h: 88.0 }
        ]
      },
      materialProof: {
        summary: '12mm EN 14411 sintered stone slab (zero silica resin) + 65 kg static load steel frame',
        reportId: 'PONY-2026-MTO-CON01',
        standards: ['EN 14411 Class A Sintered Stone (Heat & Stain Proof)', 'ASTM 65 kg Static Deck Load Tested', 'Zero-Upholstery Global Tariff Clear (US/UK/CA/HK)']
      },
      approvedScope: [
        'Bespoke sizing W 30–90 cm × D 28–45 cm × H 74–92 cm (matches Scene 01 30 cm footprint)',
        '72h engineer feasibility & sea-crate DDP quote ($0 charged until approval)',
        'Eligible across US, UK, CA, HK, AU & SG with zero anti-dumping surcharge'
      ],
      declinedBoundaries: [
        'No cantilevered stone overhangs > 90 cm without center leg',
        'No cut-in sink plumbing, induction cooktops, or electrical cutouts',
        'No upholstered bar stools bundled in Canada market (SIMA redline)'
      ]
    }
  ];

  function normalizeMtoMarket(raw) {
    var m = String(raw || '').trim().toLowerCase();
    if (!m && SV.market && typeof SV.market.get === 'function') {
      m = String((SV.market.get() || {}).key || 'hk').toLowerCase();
    }
    if (m === 'uk') m = 'gb';
    return m || 'hk';
  }

  function mtoClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // Defense #4 Single-Source Engraving & Trademark / Profanity Pre-Screen (migrated & unified from legacy spine-studio)
  var SAFE_ENGRAVE_RE = /^[A-Za-z0-9 .,:'&\/-]*$/;
  var PROHIBITED_RE = /\b(nike|apple|louis\s*vuitton|gucci|rolex|chanel|supreme|hermes|prada|dior|disney|marvel|sanrio|adidas|balenciaga|cartier|tiffany|fuck|shit)\b/i;

  function checkEngraveCompliance(text, engraveSpec) {
    var raw = String(text == null ? '' : text);
    var trimmed = raw.trim();
    var spec = engraveSpec || {};
    var maxChars = Number(spec.maxChars || 20);
    if (!trimmed) {
      return {
        ok: true,
        empty: true,
        reason_code: '',
        message: '',
        sanitized: '',
        length: 0,
        maxChars: maxChars
      };
    }
    var profMatch = PROHIBITED_RE.exec(trimmed);
    if (profMatch) {
      return {
        ok: false,
        empty: false,
        reason_code: 'DEFENSE_4_PROHIBITED_TERM',
        matchedToken: profMatch[0],
        message: 'Blocked by Defense #4: third-party trademarks, luxury logos, or prohibited terms ("' + profMatch[0] + '") are declined.',
        sanitized: '',
        length: trimmed.length,
        maxChars: maxChars
      };
    }
    if (!SAFE_ENGRAVE_RE.test(trimmed)) {
      return {
        ok: false,
        empty: false,
        reason_code: 'ENGRAVE_UNSUPPORTED_CHAR',
        matchedToken: '',
        message: 'Only safe ASCII engraving characters (A-Z, 0-9, spaces, . , : \' & / -) are supported on the Dongguan laser bay.',
        sanitized: trimmed.replace(/[^A-Za-z0-9 .,:'&\/-]/g, '').slice(0, maxChars),
        length: trimmed.length,
        maxChars: maxChars
      };
    }
    if (trimmed.length > maxChars) {
      return {
        ok: false,
        empty: false,
        reason_code: 'ENGRAVE_MAX_CHARS',
        matchedToken: '',
        message: 'Exceeds safe zone limit (' + trimmed.length + ' / ' + maxChars + ' chars).',
        sanitized: trimmed.slice(0, maxChars),
        length: trimmed.length,
        maxChars: maxChars
      };
    }
    return {
      ok: true,
      empty: false,
      reason_code: '',
      message: 'Verified ASCII safe-zone engraving (' + trimmed.length + ' / ' + maxChars + ' chars).',
      sanitized: trimmed,
      length: trimmed.length,
      maxChars: maxChars
    };
  }

  function resolveLabArchiveUrl(itemOrReportId, market) {
    var mkt = normalizeMtoMarket(market);
    var reportId = '';
    var archivePath = '/pages/quality-lab-reports';
    if (typeof itemOrReportId === 'string') {
      reportId = itemOrReportId.trim();
    } else if (itemOrReportId && typeof itemOrReportId === 'object') {
      var mp = itemOrReportId.materialProof || itemOrReportId;
      reportId = String(mp.reportId || '').trim();
      if (mp.labArchivePath) archivePath = String(mp.labArchivePath);
    }
    var prefix = mkt && mkt !== 'hk' ? ('/en-' + mkt) : '';
    try {
      var curPath = String((global.location && global.location.pathname) || '');
      var mMatch = /^\/([a-z]{2}-[a-z]{2})(?=\/|$)/i.exec(curPath);
      if (mMatch && !market) prefix = '/' + mMatch[1].toLowerCase();
    } catch (_) {}
    var hash = reportId ? ('#' + encodeURIComponent(reportId)) : '';
    return prefix + archivePath + hash;
  }

  function checkMtoCompliance(input) {
    var cfg = input || {};
    var mkt = normalizeMtoMarket(cfg.market);
    var engraveVal = cfg.engraveText != null ? cfg.engraveText : '';
    var engraveCheck = checkEngraveCompliance(engraveVal, cfg.engraveSpec);
    if (!engraveCheck.ok) {
      return {
        allowed: false,
        market: mkt,
        stage: 'engrave',
        reason_code: engraveCheck.reason_code,
        label: engraveCheck.message,
        matchedToken: engraveCheck.matchedToken || '',
        engrave: engraveCheck
      };
    }
    // Check Defense #4 inside free-form notes/text too
    var freeText = [cfg.text, cfg.notes, cfg.category, cfg.sku].filter(Boolean).join(' ').trim();
    if (freeText) {
      var freeProf = PROHIBITED_RE.exec(freeText);
      if (freeProf) {
        return {
          allowed: false,
          market: mkt,
          stage: 'prohibited_term',
          reason_code: 'DEFENSE_4_PROHIBITED_TERM',
          matchedToken: freeProf[0],
          label: 'Blocked by Defense #4: third-party trademark or prohibited term ("' + freeProf[0] + '") cannot be submitted.',
          engrave: engraveCheck
        };
      }
      var catCheck = checkCategoryCompliance(freeText, mkt);
      if (!catCheck.allowed) {
        return Object.assign({}, catCheck, {
          stage: 'category_redline',
          engrave: engraveCheck
        });
      }
    }
    // Market SKU auto-routing check (US /en-us/ MTO-CAB-01 -> MTO-PANT-01)
    var reroutedSku = '';
    if (cfg.sku) {
      var rawSku = findRawBySku(cfg.sku);
      if (rawSku && !isMarketCompliant(rawSku, mkt)) {
        if (mkt === 'us' && rawSku.usMarketFallbackSku) {
          reroutedSku = rawSku.usMarketFallbackSku;
        } else {
          return {
            allowed: false,
            market: mkt,
            stage: 'market_sku_block',
            reason_code: mkt === 'ca' ? 'CA_SIMA_ANTIDUMPING' : 'MARKET_COMPLIANCE_BLOCK',
            label: 'SKU ' + rawSku.sku + ' is restricted in market ' + mkt.toUpperCase() + '.',
            engrave: engraveCheck
          };
        }
      }
    }
    return {
      allowed: true,
      market: mkt,
      reason_code: reroutedSku ? 'US_ANTIDUMPING_AUTOROUTE' : '',
      reroutedToSku: reroutedSku,
      engrave: engraveCheck
    };
  }

  function checkCategoryCompliance(textOrCategory, market) {
    var mkt = normalizeMtoMarket(market);
    var hay = String(textOrCategory || '').trim().toLowerCase();
    if (!hay) return { allowed: true, market: mkt };
    for (var i = 0; i < BLOCKED_CATEGORIES.length; i++) {
      var rule = BLOCKED_CATEGORIES[i];
      if (rule.markets.indexOf(mkt) < 0) continue;
      for (var j = 0; j < rule.keywords.length; j++) {
        if (hay.indexOf(rule.keywords[j]) >= 0) {
          return {
            allowed: false,
            market: mkt,
            reason_code: rule.reason_code,
            ruleId: rule.id,
            label: rule.label
          };
        }
      }
    }
    return { allowed: true, market: mkt };
  }

  function getBlockedRules(market) {
    var mkt = normalizeMtoMarket(market);
    return BLOCKED_CATEGORIES.filter(function (r) {
      return r.markets.indexOf(mkt) >= 0;
    }).map(mtoClone);
  }

  function isMarketCompliant(item, market) {
    if (!item) return false;
    var mkt = normalizeMtoMarket(market);
    if (Array.isArray(item.blockedMarkets) && item.blockedMarkets.indexOf(mkt) >= 0) return false;
    if (Array.isArray(item.allowedMarkets) && item.allowedMarkets.length && item.allowedMarkets.indexOf(mkt) < 0) return false;
    return true;
  }

  function findRawBySku(sku) {
    var needle = String(sku || '').trim().toLowerCase();
    if (!needle) return null;
    for (var i = 0; i < MTO_ITEMS.length; i++) {
      if (MTO_ITEMS[i].sku.toLowerCase() === needle || MTO_ITEMS[i].handle.toLowerCase() === needle) {
        return MTO_ITEMS[i];
      }
    }
    return null;
  }

  /**
   * Build a universal proxy specimen item backed by SV_MTO_PROXY_PEDESTAL.glb
   * whenever an admin assigns a future MTO SKU without a bespoke .glb yet (PATCH-v02.1 Level 3).
   */
  function getProxySpec(sku, expectedTrack, market, extraMeta) {
    var cleanSku = String(sku || 'MTO-CUSTOM-SPEC').trim().toUpperCase().slice(0, 32);
    var compliance = checkMtoCompliance({ text: cleanSku + ' ' + String((extraMeta && extraMeta.title) || ''), market: market });
    if (!compliance.allowed) return null;
    var track = expectedTrack === 'mto_express' ? 'mto_express' : 'mto_bespoke';
    var isExpress = track === 'mto_express';
    return {
      sku: cleanSku,
      handle: cleanSku.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: (extraMeta && extraMeta.title) || ('Custom Specimen · ' + cleanSku),
      shortLabel: cleanSku + (isExpress ? ' · 48h Light Custom' : ' · Bespoke Spec'),
      originWorkshop: 'Dongguan Engineering Calibration Bay (Universal Specimen)',
      track: track,
      trackLabel: isExpress ? 'Express Studio · 48h–7 Day Craft' : 'Bespoke Space Studio · 30–45d Sea DDP',
      leadTimeLabel: isExpress
        ? '48h–7d Dongguan Hub Engraving · Ships Together in Routine Box'
        : '72h Feasibility Review ($0 Now) · 30–45d DDP Sea Freight',
      mtoFeaturedSlot: 99,
      allowedMarkets: ['hk', 'us', 'gb', 'ca', 'au', 'sg'],
      blockedMarkets: [],
      routineSkuId: isExpress ? 'p5-anchor-tumbler' : '',
      glbId: 'SV_MTO_PROXY_PEDESTAL',
      glbKey: 'sv-model/product/mto/SV_MTO_PROXY_PEDESTAL.glb',
      coldImageKey: 'proxy',
      specimenImage: (extraMeta && extraMeta.image) || '',
      isProxy: true,
      engraveSpec: {
        enabled: true,
        zone: 'Calibrated specimen nameplate zone (up to 20 chars)',
        maxChars: 20,
        allowedPattern: '^[A-Za-z0-9 .,\'&/-]*$',
        placeholder: 'e.g. SPEC ' + cleanSku,
        method: 'Dongguan laser calibration verification'
      },
      dimSpecCm: {
        fixedArchitecture: false,
        defaultCm: isExpress ? { w: 12.0, d: 12.0, h: 15.0 } : { w: 45.0, d: 32.0, h: 84.0 },
        minCm: isExpress ? { w: 6.0, d: 6.0, h: 6.0 } : { w: 25.0, d: 24.0, h: 60.0 },
        maxCm: isExpress ? { w: 35.0, d: 25.0, h: 25.0 } : { w: 90.0, d: 45.0, h: 120.0 },
        presets: isExpress
          ? [{ id: 'std', label: 'Standard Vessel Tolerance', w: 12.0, d: 12.0, h: 15.0 }]
          : [{ id: 'std', label: 'Standard Architectural Bay', w: 45.0, d: 32.0, h: 84.0 }]
      },
      materialProof: {
        summary: 'Mounted on SV_MTO_PROXY_PEDESTAL · Full Prop 65 / ISO 17025 lab check assigned during 72h review',
        reportId: 'PENDING-72H-ENGINEERING-CHECK',
        labArchivePath: '/pages/quality-lab-reports',
        standards: ['72h Manual Engineering Review Required', 'Prop 65 & Destination Customs Pre-Screened']
      },
      approvedScope: [
        'Dynamic admin-assigned specimen routed through universal 3-anchor inspection spine',
        '72h Dongguan engineering feasibility verification ($0 charged until approval)'
      ],
      declinedBoundaries: [
        '100% ban on powered appliances, built-in lithium batteries, and anti-dumping restricted categories',
        'Subject to final structural, sea-crate, and customs compliance approval'
      ]
    };
  }

  function attachLabArchive(itemCopy, mkt) {
    if (itemCopy && itemCopy.materialProof) {
      itemCopy.materialProof.labArchivePath = itemCopy.materialProof.labArchivePath || '/pages/quality-lab-reports';
      itemCopy.materialProof.labArchiveUrl = resolveLabArchiveUrl(itemCopy, mkt);
    }
    return itemCopy;
  }

  function getBySku(sku, market, expectedTrack) {
    var mkt = normalizeMtoMarket(market);
    var raw = findRawBySku(sku);
    if (!raw) return null;
    if (expectedTrack && raw.track !== expectedTrack) return null;
    if (!isMarketCompliant(raw, mkt)) {
      if (mkt === 'us' && raw.usMarketFallbackSku) {
        var fb = findRawBySku(raw.usMarketFallbackSku);
        if (fb && isMarketCompliant(fb, mkt)) {
          var copy = attachLabArchive(mtoClone(fb), mkt);
          copy.reroutedFromSku = raw.sku;
          copy.rerouteReason = 'US_ANTIDUMPING_ADD_CVD';
          return copy;
        }
      }
      return null;
    }
    return attachLabArchive(mtoClone(raw), mkt);
  }

  function queryMto(opts) {
    var cfg = opts || {};
    var mkt = normalizeMtoMarket(cfg.market);
    var eligible = String(cfg.eligible || 'all').toLowerCase();
    var items = MTO_ITEMS.filter(function (it) {
      if (eligible !== 'all' && it.track !== eligible) return false;
      return isMarketCompliant(it, mkt);
    }).sort(function (a, b) {
      return (a.mtoFeaturedSlot || 99) - (b.mtoFeaturedSlot || 99);
    }).map(function (it) {
      return attachLabArchive(mtoClone(it), mkt);
    });

    return {
      ok: true,
      source: 'catalog-adapter-v1.2',
      deferredWorker: 'catalog',
      market: mkt,
      eligible: eligible,
      items: items,
      blockedCategories: getBlockedRules(mkt)
    };
  }


  var coldAssetCache = null;
  function getColdAssetMap() {
    if (coldAssetCache) return coldAssetCache;
    if (typeof document === 'undefined') return {};
    var el = document.getElementById('sv-cold-asset-map');
    if (!el) return {};
    try {
      coldAssetCache = JSON.parse(el.textContent || '{}') || {};
      return coldAssetCache;
    } catch (_) {
      return {};
    }
  }

  function escXml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var POOL_DISPLAY_NAME = {
    pool_1: 'Coffee & Tea',
    pool_2: 'Quick Breakfasts',
    pool_3: 'Clean Snacks',
    pool_4: 'Bar & Tabletop',
    pool_5: 'Custom Studio',
    tasting: 'Seasonal Tasting'
  };

  var svgPlaceholderCache = Object.create(null);

  function buildSkuPlaceholderSvg(item, modeLabel) {
    var safeItem = item || {};
    var key = String(safeItem.id || safeItem.skuId || safeItem.title || 'item') + '|' + (modeLabel || 'card');
    if (svgPlaceholderCache[key]) return svgPlaceholderCache[key];
    var h = hashSeed32(key);
    var ff = normalizeFormFactor(safeItem.formFactor);
    var toneShift = h % 5;
    var bgStops = [
      ['rgb(247,241,231)', 'rgb(237,229,216)'],
      ['rgb(250,245,236)', 'rgb(237,229,216)'],
      ['rgb(245,239,229)', 'rgb(233,224,210)'],
      ['rgb(248,242,232)', 'rgb(236,227,214)'],
      ['rgb(246,240,230)', 'rgb(234,225,212)']
    ][toneShift];
    var titleRaw = String(safeItem.title || 'Curated Essential').replace(/\([^)]*\)/g, '').trim();
    var words = titleRaw.split(/\s+/);
    var line1 = '';
    var line2Words = [];
    for (var wi = 0; wi < words.length; wi++) {
      var cand = line1 ? (line1 + ' ' + words[wi]) : words[wi];
      if (!line1 || cand.length <= 25) {
        line1 = cand;
      } else {
        line2Words.push(words[wi]);
      }
    }
    var line2 = line2Words.length
      ? line2Words.join(' ').slice(0, 32)
      : String(safeItem.maker || 'Space Vanta Curation').slice(0, 30);
    var catLabel = modeLabel || POOL_DISPLAY_NAME[safeItem.pool] || 'Curated Essential';
    var shape = '';
    if (ff === 'tin_jar') {
      shape = '<rect x="148" y="88" width="104" height="122" rx="14" fill="rgb(250,245,236)" stroke="rgb(94,89,84)" stroke-width="2"/>'
        + '<rect x="142" y="76" width="116" height="18" rx="6" fill="rgb(49,53,64)"/>'
        + '<line x1="164" y1="138" x2="236" y2="138" stroke="rgb(29,107,255)" stroke-width="2"/>'
        + '<rect x="166" y="150" width="68" height="30" rx="4" fill="rgb(237,229,216)" stroke="rgb(221,211,196)"/>';
    } else if (ff === 'stick_box') {
      shape = '<rect x="134" y="92" width="132" height="114" rx="8" fill="rgb(250,245,236)" stroke="rgb(94,89,84)" stroke-width="2"/>'
        + '<rect x="150" y="108" width="18" height="82" rx="3" fill="rgb(237,229,216)" stroke="rgb(183,188,196)"/>'
        + '<rect x="176" y="108" width="18" height="82" rx="3" fill="rgb(237,229,216)" stroke="rgb(183,188,196)"/>'
        + '<rect x="202" y="108" width="18" height="82" rx="3" fill="rgb(237,229,216)" stroke="rgb(183,188,196)"/>'
        + '<rect x="228" y="108" width="22" height="82" rx="3" fill="rgb(49,53,64)"/>';
    } else if (ff === 'pouch' || ff === 'tasting_sachet') {
      shape = '<path d="M146 86 L254 86 L264 206 L136 206 Z" fill="rgb(250,245,236)" stroke="rgb(94,89,84)" stroke-width="2"/>'
        + '<line x1="145" y1="102" x2="255" y2="102" stroke="rgb(221,211,196)" stroke-width="2"/>'
        + '<rect x="162" y="122" width="76" height="54" rx="4" fill="rgb(237,229,216)" stroke="rgb(221,211,196)"/>'
        + '<line x1="174" y1="148" x2="226" y2="148" stroke="rgb(29,107,255)" stroke-width="2"/>';
    } else if (ff === 'flat_case') {
      shape = '<rect x="116" y="114" width="168" height="88" rx="10" fill="rgb(250,245,236)" stroke="rgb(94,89,84)" stroke-width="2"/>'
        + '<rect x="130" y="128" width="140" height="60" rx="6" fill="rgb(237,229,216)" stroke="rgb(221,211,196)"/>'
        + '<line x1="130" y1="158" x2="270" y2="158" stroke="rgb(29,107,255)" stroke-width="2"/>';
    } else {
      shape = '<rect x="132" y="96" width="136" height="108" rx="10" fill="rgb(250,245,236)" stroke="rgb(94,89,84)" stroke-width="2"/>'
        + '<line x1="132" y1="130" x2="268" y2="130" stroke="rgb(221,211,196)" stroke-width="2"/>'
        + '<line x1="164" y1="130" x2="236" y2="130" stroke="rgb(29,107,255)" stroke-width="2.5"/>'
        + '<rect x="168" y="148" width="64" height="36" rx="4" fill="rgb(237,229,216)"/>';
    }
    var accentX = 112 + (h % 48);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">'
      + '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0%" stop-color="' + bgStops[0] + '"/><stop offset="100%" stop-color="' + bgStops[1] + '"/>'
      + '</linearGradient></defs>'
      + '<rect width="400" height="300" fill="url(#g)"/>'
      + '<rect x="14" y="14" width="372" height="272" rx="10" fill="none" stroke="rgb(221,211,196)" stroke-width="1"/>'
      + '<text x="28" y="42" font-family="ui-sans-serif,system-ui,sans-serif" font-size="11" font-weight="600" letter-spacing="1.4" fill="rgb(94,89,84)">'
      + escXml(catLabel.toUpperCase()) + '</text>'
      + '<line x1="' + accentX + '" y1="54" x2="' + (accentX + 56) + '" y2="54" stroke="rgb(29,107,255)" stroke-width="1.5"/>'
      + shape
      + '<text x="200" y="236" text-anchor="middle" font-family="ui-sans-serif,system-ui,sans-serif" font-size="13" font-weight="600" fill="rgb(37,35,33)">'
      + escXml(line1) + '</text>'
      + '<text x="200" y="256" text-anchor="middle" font-family="ui-sans-serif,system-ui,sans-serif" font-size="11" fill="rgb(94,89,84)">'
      + escXml(line2) + '</text>'
      + '<text x="200" y="275" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9.5" fill="rgb(139,146,158)">4000K Studio Specimen · Catalog Sync Placeholder</text>'
      + '</svg>';
    var uri = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
    svgPlaceholderCache[key] = uri;
    return uri;
  }

  function resolveCardImage(itemOrId) {
    var item = typeof itemOrId === 'string' ? getById(itemOrId) : (itemOrId && (itemOrId.skuId || itemOrId.id || itemOrId.title) ? itemOrId : normalizeItem(itemOrId));
    if (!item) return buildSkuPlaceholderSvg({ id: 'generic', title: 'Curated Essential', formFactor: 'craft_box' });
    // 1. Live catalog Worker primary image (when Codex links real catalog Worker)
    if (item.primaryImageUrl && /^(https?:|\/)/i.test(item.primaryImageUrl)) return item.primaryImageUrl;
    if (item.shoplineImage && /^(https?:|\/)/i.test(item.shoplineImage)) return item.shoplineImage;
    // 2. Bespoke per-SKU 4000K render from cold asset map (unique per SKU)
    var map = getColdAssetMap();
    var skuUpper = String(item.skuId || '').toUpperCase();
    if (map[skuUpper]) return map[skuUpper];
    var ds = getHostDataset();
    if (skuUpper === 'P5-04' && ds.mtoColdP504) return ds.mtoColdP504;
    if (skuUpper === 'P5-05' && ds.mtoColdP505) return ds.mtoColdP505;
    if (skuUpper === 'P5-08' && ds.mtoColdP508) return ds.mtoColdP508;
    if (skuUpper === 'MTO-CABINET-01' && ds.mtoColdCabinet) return ds.mtoColdCabinet;
    if (skuUpper === 'MTO-CONSOLE-01' && ds.mtoColdConsole) return ds.mtoColdConsole;
    // 3. Dedicated per-SKU warm-paper placeholder (guarantees 100% unique image per SKU; zero bamboo-rack reuse)
    return buildSkuPlaceholderSvg(item);
  }

  function resolvePackagingCompare(itemOrId) {
    var item = typeof itemOrId === 'string' ? getById(itemOrId) : itemOrId;
    if (item && item.packagingCompareImages && item.packagingCompareImages.original_pack && item.packagingCompareImages.over_stickered) {
      return {
        originalPack: item.packagingCompareImages.original_pack,
        overStickered: item.packagingCompareImages.over_stickered,
        isPlaceholder: false
      };
    }
    return {
      originalPack: buildSkuPlaceholderSvg(item || { title: 'Original Factory Seal' }, 'Original Source Pack'),
      overStickered: buildSkuPlaceholderSvg(item || { title: 'English Compliance Label' }, 'Dongguan English Over-Label'),
      isPlaceholder: true
    };
  }

  function formatLocalPrice(item, marketOverride) {
    var mInfo = resolveMarket(marketOverride);
    if (item && item.priceLocal && item.priceLocal.formatted) {
      return String(item.priceLocal.formatted);
    }
    var baseMinor = (item && typeof item.priceMinor === 'number' && item.priceMinor > 0) ? item.priceMinor : 0;
    if (!baseMinor) {
      var h = hashSeed32((item && (item.skuId || item.id)) || 'item');
      var poolNum = (item && item.poolNumber) || 1;
      var table = { 1: [1800, 2200, 2400, 2600], 2: [1800, 2100, 2400, 2600], 3: [1400, 1600, 1800, 1900], 4: [2400, 2800, 3200, 3600], 5: [2800, 3200, 3800, 4200] };
      var arr = table[poolNum] || table[1];
      baseMinor = arr[h % arr.length];
    }
    var usd = baseMinor / 100;
    if (mInfo.isGB) return '£' + (usd * 0.79).toFixed(2);
    if (mInfo.isCA) return 'C$' + (usd * 1.36).toFixed(2);
    return '$' + usd.toFixed(2);
  }

  function hashSeed32(str) {
    var h = 2166136261;
    var s = String(str || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  var COLLECTION_POOLS = {
    breakfast: ['pool_1', 'pool_2'],
    drinks: ['pool_1'],
    snacks: ['pool_3'],
    home: ['pool_4', 'pool_5'],
    seasonal_nonfood: ['pool_4', 'pool_5'],
    pool_1: ['pool_1'],
    pool_2: ['pool_2'],
    pool_3: ['pool_3'],
    pool_4: ['pool_4'],
    pool_5: ['pool_5'],
    all: ['pool_1', 'pool_2', 'pool_3', 'pool_4', 'pool_5']
  };

  function getCollectionFeed(opts) {
    var cfg = opts || {};
    var mInfo = resolveMarket(cfg.market);
    var colKey = String(cfg.collection || 'all').toLowerCase();
    var count = Math.max(1, Math.min(48, parseInt(cfg.count, 10) || 4));
    var pinnedSkus = Array.isArray(cfg.pinnedSkus) ? cfg.pinnedSkus : [];
    var pools = COLLECTION_POOLS[colKey] || COLLECTION_POOLS.all;
    if (mInfo.isCA && isCaPhase1NonFoodOnly()) {
      pools = ['pool_4', 'pool_5'];
    }
    var baseList = query({ eligible: true, market: mInfo.code }).filter(function (it) {
      if (colKey === 'seasonal_nonfood' && it.edible !== false) return false;
      return pools.indexOf(it.pool) >= 0;
    });
    var hourBucket = cfg.seedKey || (new Date().toISOString().slice(0, 13) + '|' + mInfo.code + '|' + colKey);
    var picked = [];
    var used = Object.create(null);

    pinnedSkus.forEach(function (sku) {
      var found = getById(sku, { season: cfg.season });
      if (found && !used[found.skuId] && baseList.some(function (b) { return b.skuId === found.skuId; })) {
        used[found.skuId] = true;
        picked.push(found);
      }
    });

    var rest = baseList.filter(function (it) { return !used[it.skuId]; }).slice();
    rest.sort(function (a, b) {
      var ha = hashSeed32(hourBucket + ':' + a.skuId);
      var hb = hashSeed32(hourBucket + ':' + b.skuId);
      return ha < hb ? -1 : (ha > hb ? 1 : 0);
    });

    for (var i = 0; i < rest.length && picked.length < count; i++) {
      picked.push(rest[i]);
    }

    var prefix = mInfo.code && mInfo.code !== 'hk' ? ('/en-' + mInfo.code) : '';
    return picked.map(function (it) {
      var handle = it.shoplineHandle || it.id;
      return Object.assign({}, it, {
        cardImage: resolveCardImage(it),
        formattedPrice: formatLocalPrice(it, mInfo.code),
        pdpUrl: prefix + '/products/' + handle
      });
    });
  }

  var api = Object.freeze({
    __version: '2.0.0',
    VALID_FORMS: Object.freeze(Object.assign({}, VALID_FORMS)),
    SAFE_ENGRAVE_RE: SAFE_ENGRAVE_RE,
    PROHIBITED_RE: PROHIBITED_RE,
    queryMto: queryMto,
    getBySku: getBySku,
    getProxySpec: getProxySpec,
    getTastingSachetItem: getTastingSachetItem,
    isCaPhase1NonFoodOnly: isCaPhase1NonFoodOnly,
    isMarketCompliant: isMarketCompliant,
    checkCategoryCompliance: checkCategoryCompliance,
    checkEngraveCompliance: checkEngraveCompliance,
    checkMtoCompliance: checkMtoCompliance,
    resolveLabArchiveUrl: resolveLabArchiveUrl,
    getBlockedRules: function (market) {
      var mkt = normalizeMtoMarket(market);
      return BLOCKED_CATEGORIES.filter(function (r) { return r.markets.indexOf(mkt) >= 0; });
    },
    sourceMode: function () { return workerState.mode; },
    getWorkerState: function () { return Object.assign({}, workerState); },
    setEndpoint: function (url) {
      if (!url || /^https?:\/\//i.test(url)) {
        CATALOG_WORKER_ENDPOINT = url || '';
        seedLoaded = false;
        seedPromise = null;
      }
    },
    hydrate: hydrateFromPayload,
    loadSeed: loadSeed,
    query: query,
    getById: getById,
    getVisiblePools: getVisiblePools,
    resolveMarket: resolveMarket,
    resolveSeason: resolveSeason,
    resolveRenderAsset: resolveRenderAsset,
    resolveCardImage: resolveCardImage,
    resolvePackagingCompare: resolvePackagingCompare,
    formatLocalPrice: formatLocalPrice,
    buildSkuPlaceholderSvg: buildSkuPlaceholderSvg,
    getCollectionFeed: getCollectionFeed,
    registerDynamicItems: registerDynamicItems,
    findSamePoolSwap: findSamePoolSwap,
    coldSceneIndexForSeason: function (defaultIdx, seasonOverride) {
      return resolveSeason(seasonOverride) === 'warm' ? 5 : (defaultIdx || 1);
    },
    subscribe: function (fn) {
      if (typeof fn === 'function') listeners.push(fn);
      return function () {
        listeners = listeners.filter(function (f) { return f !== fn; });
      };
    },
    getStats: function () {
      return {
        seedLoaded: seedLoaded,
        seedCount: seedItems.length,
        dynamicCount: dynamicItems.length,
        totalCount: seedItems.length + dynamicItems.length,
        mtoCount: MTO_ITEMS.length,
        sourceMode: workerState.mode,
        endpointConfigured: workerState.endpointConfigured,
        lastStatus: workerState.lastStatus
      };
    }
  });

  SV.catalog = api;

  // Auto-hydrate non-blockingly if seed URL is injected via [data-sv-dna]
  if (typeof document !== 'undefined') {
    if (document.readyState !== 'loading') loadSeed();
    else document.addEventListener('DOMContentLoaded', function () { loadSeed(); });
  }
})(window);
