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
 *  - Zero innerHTML; zero r2.dev; 3000ms hard abort timeout on remote fetches
 *  - Strict URL /{market}/ resolution (/en-ca/ isolates Pool 1-3 edible items, outputs Pool 4 + Pool 5 only)
 *  - Warm season (months 5..9) maps P3-03 dark choco -> P3-06 slow-roasted spiced cashews (+ Scene 5 warm T1-A poster)
 *  - Empty Shopline handle safe preview mode: 3D, nutrition & over-sticker drawer remain active; only checkout mapping dims
 */
(function (global) {
  'use strict';

  var SV = (global.SpaceVanta = global.SpaceVanta || {});
  if (SV.catalog && SV.catalog.__version === '1.0.0') return;

  // Single-line cutover target when workers/catalog graduates from DEFERRED -> LINKED:
  var CATALOG_WORKER_ENDPOINT = '';

  var VALID_FORMS = {
    pouch: 'pouch',
    stick_box: 'stick_box',
    tin_jar: 'tin_jar',
    craft_box: 'craft_box',
    flat_case: 'flat_case',
    cup: 'tin_jar'
  };

  var CA_ISOLATED_POOLS = { pool_1: true, pool_2: true, pool_3: true };
  var WARM_MONTHS = [5, 6, 7, 8, 9];

  var DEFAULT_POOLS = [
    { id: 'pool_1', code: 'Pool 1', label: 'Specialty Coffee & Botanicals', edible: true },
    { id: 'pool_2', code: 'Pool 2', label: 'High-Fiber Morning & Pantry', edible: true },
    { id: 'pool_3', code: 'Pool 3', label: 'Clean Low-GI Snacks & Bites', edible: true },
    { id: 'pool_4', code: 'Pool 4', label: 'Compact Desk & Ritual Vessels', edible: false },
    { id: 'pool_5', code: 'Pool 5', label: '48h Laser Light-MTO Anchors', edible: false, laser48h: true }
  ];

  // Compact SV-SPEC-04-v2.1 45-SKU baseline seed (hydrated/replaced seamlessly from catalog-bundle-seed.v1.json or live worker)
  var seedPools = DEFAULT_POOLS.slice();
  var seedItems = [];
  var dynamicItems = [];
  var itemIndex = Object.create(null);
  var seedLoaded = false;
  var seedPromise = null;
  var listeners = [];

  function getHostDataset() {
    if (typeof document === 'undefined') return {};
    var el = document.querySelector('[data-sv-dna]');
    return (el && el.dataset) || {};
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

  function normalizeItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var skuId = String(raw.skuId || raw.sku || raw.id || '').trim().toUpperCase();
    var id = String(raw.id || skuId.toLowerCase()).trim();
    if (!id) return null;
    var hasGlb = Boolean(raw.glbKey || raw.glbUrl);
    var tier = (raw.renderTier === 'hero_3d' && hasGlb) ? 'hero_3d' : 'auto_mproto';
    var ff = normalizeFormFactor(raw.formFactor || raw.form);
    var handle = raw.shoplineHandle ? String(raw.shoplineHandle).trim() : '';
    var diet = Array.isArray(raw.dietTags || raw.diet) ? (raw.dietTags || raw.diet).map(function (t) {
      return String(t).trim().toLowerCase().replace(/\s+/g, '-');
    }) : [];
    return {
      id: id,
      skuId: skuId || id.toUpperCase(),
      pool: String(raw.pool || 'pool_4'),
      title: String(raw.title || skuId || id),
      maker: String(raw.maker || 'SpaceVanta Verified Workshop'),
      eligible: raw.eligible !== false,
      renderTier: tier,
      glbKey: raw.glbKey || null,
      glbUrl: raw.glbUrl || (raw.glbKey ? resolveR2(raw.glbKey) : null),
      formFactor: ff,
      baseGlbKey: 'sv-model/assets/bundle/B/mproto-base/SV_MPROTO_BASE_' + ff + '.glb',
      textureThumbUrl: (function (u) {
        if (!u) return null;
        var s = String(u).trim();
        if (/^(https?:|data:|\/)/i.test(s)) return /r2\.dev/i.test(s) ? null : s;
        return resolveR2(s);
      })(raw.textureThumbUrl || raw.image),
      coldPosterKey: raw.coldPosterKey || null,
      dietTags: diet,
      diet: diet,
      labReportRef: String(raw.labReportRef || raw.lab || 'CNAS-PENDING-REF'),
      lab: String(raw.labReportRef || raw.lab || 'CNAS-PENDING-REF'),
      engraveEligible: Boolean(raw.engraveEligible || raw.laser48h),
      laser48h: Boolean(raw.engraveEligible || raw.laser48h),
      markets: Array.isArray(raw.markets) ? raw.markets.slice() : ['us', 'gb', 'ca', 'hk', 'au', 'sg'],
      seasonSwap: raw.seasonSwap || null,
      shoplineHandle: handle || null,
      variantId: raw.variantId || null,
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
    var snap = { count: seedItems.length + dynamicItems.length, loaded: seedLoaded };
    listeners.forEach(function (fn) {
      try { fn(snap); } catch (_) {}
    });
  }

  function hydrateFromPayload(payload) {
    if (!payload || !Array.isArray(payload.items)) return false;
    if (Array.isArray(payload.pools) && payload.pools.length) {
      seedPools = payload.pools.slice();
    }
    seedItems = payload.items.map(normalizeItem).filter(Boolean);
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
    var targetUrl = forceUrl || CATALOG_WORKER_ENDPOINT || ds.catalogAdapterSeed || '';
    if (!targetUrl) {
      return Promise.resolve(seedItems.slice());
    }
    seedPromise = fetchWithTimeout(targetUrl, 3000)
      .then(function (data) {
        hydrateFromPayload(data);
        return seedItems.slice();
      })
      .catch(function () {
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
      // 3. Market gate (/en-ca/ isolates Pool 1-3 edible items, outputs Pool 4 + Pool 5 only)
      if (mInfo.isCA && CA_ISOLATED_POOLS[item.pool]) return;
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

  var api = Object.freeze({
    __version: '1.0.0',
    sourceMode: function () { return CATALOG_WORKER_ENDPOINT ? 'worker_catalog_live' : 'adapter_seed_v1'; },
    setEndpoint: function (url) {
      if (!url || /^https:\/\//i.test(url)) CATALOG_WORKER_ENDPOINT = url || '';
    },
    hydrate: hydrateFromPayload,
    loadSeed: loadSeed,
    query: query,
    getById: getById,
    getVisiblePools: getVisiblePools,
    resolveMarket: resolveMarket,
    resolveSeason: resolveSeason,
    resolveRenderAsset: resolveRenderAsset,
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
        sourceMode: CATALOG_WORKER_ENDPOINT ? 'worker_catalog_live' : 'adapter_seed_v1'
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
