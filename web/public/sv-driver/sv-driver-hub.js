/**
 * SpaceVanta Unified Global Model & Soft-FX Driver Hub (web/public/sv-driver/sv-driver-hub.js)
 * Single source of truth for Mother, Hot (WebGL .glb), and Cold (0-WebGL 2D) models + Worker data:
 *   1. MTO    -> R2: assets/mto/ (SV_MOTHER_MTO_v01, BLOCK/FOLIO/PRISM lod0..2) & product/mto-sku-01..05/ + Worker: sv_endpoint_mto
 *   2. Bundle -> R2: assets/bundle/ (Bundle_MOTHER, Child_Tray lod0..2, SV_CHILD_COLD_P2 01..06) & product/SV_MP_SKU_01..09/ + Worker: sv_endpoint_bundle
 *   3. Scene  -> R2: product/sku_* (tumbler / choco / matcha lod0..2 + poster1600.png) + Worker: sv_endpoint_bundle (/scene/items)
 *
 * Rules:
 * - Zero eager Three.js / GLB network requests on 0-WebGL pages or Cold state.
 * - All templates MUST consume window.SpaceVanta.models instead of hardcoding URLs or private loaders.
 * - Respects all 6 Kill Switches (?sv_3d=off, ?sv_motion=off, ?sv_season=off, ?sv_agent=off, ?sv_kv=off, ?sv_mock).
 */
(function (global) {
  'use strict';

  var SV = (global.SpaceVanta = global.SpaceVanta || {});
  if (SV.models && SV.models.__version === '1.2.0') return;

  var DEFAULT_R2_ROOT = 'https://assets.spacevanta.com';
  var loaderCache = Object.create(null);

  function getHostDataset() {
    var el = document.querySelector('[data-sv-dna]');
    return (el && el.dataset) || {};
  }

  function getR2Root() {
    var ds = getHostDataset();
    var root = String(ds.modelsR2Root || DEFAULT_R2_ROOT).replace(/\/+$/, '');
    if (/r2\.dev/i.test(root)) return DEFAULT_R2_ROOT;
    return root;
  }

  function resolveR2(subpath) {
    var clean = String(subpath || '').replace(/^\/+/, '').replace(/^sv-model\//, '');
    return getR2Root() + (clean ? '/' + clean : '');
  }

  function toKebabSku(sku) {
    return String(sku || '').trim().toLowerCase().replace(/_/g, '-');
  }

  function getFlags() {
    if (SV.kit && SV.kit.flags) return SV.kit.flags;
    var qs = new URLSearchParams(global.location ? global.location.search : '');
    return {
      no3d: qs.get('sv_3d') === 'off',
      noMotion: qs.get('sv_motion') === 'off',
      noSeason: qs.get('sv_season') === 'off',
      noAgent: qs.get('sv_agent') === 'off',
      noKv: qs.get('sv_kv') === 'off'
    };
  }

  function loadModuleOnce(key, url) {
    if (!url) return Promise.reject(new Error('MISSING_DRIVER_URL:' + key));
    if (!loaderCache[key]) {
      loaderCache[key] = import(url).catch(function (err) {
        delete loaderCache[key];
        throw err;
      });
    }
    return loaderCache[key];
  }

  function fetchWorker(endpointKey, path, params, opts) {
    if (!SV.api || typeof SV.api.get !== 'function') return Promise.resolve(null);
    return SV.api.get(endpointKey, path, params, opts);
  }

  function renderColdImage(container, url, altText) {
    if (!container || !url) return { ok: false, reason: 'invalid_cold_target' };
    container.setAttribute('data-sv-model-state', 'cold');
    var img = container.querySelector('img[data-sv-cold-img]');
    if (!img) {
      img = document.createElement('img');
      img.setAttribute('data-sv-cold-img', 'true');
      img.decoding = 'async';
      img.loading = 'lazy';
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'contain';
      img.style.display = 'block';
      container.replaceChildren(img);
    }
    img.src = url;
    img.alt = altText || 'SpaceVanta 2D preview';
    return { ok: true, mode: 'cold', url: url, webgl: 0 };
  }

  function lodSuffix(lod) {
    if (lod === 'lod1' || lod === 1) return '_lod1';
    if (lod === 'lod2' || lod === 2) return '_lod2';
    return '';
  }

  function bundleLodPath(lod, viewMode) {
    if (lod === 'lod2' || lod === 2) return 'assets/bundle/B/lod2/Child_Tray_B_lod2.glb';
    if (lod === 'lod1' || lod === 1 || viewMode === 'scene_hybrid') return 'assets/bundle/B/lod1/Child_Tray_B_lod1.glb';
    return 'assets/bundle/B/lod0/Child_Tray_B.glb';
  }

  var BUNDLE_T1A_SCENES = [
    'SV_COLD_B_T1A_isometric_3q_scene_01.webp',
    'SV_COLD_B_T1A_isometric_3q_scene_02.webp',
    'SV_COLD_B_T1A_isometric_3q_scene_03.webp',
    'SV_COLD_B_T1A_isometric_3q_scene_04.webp',
    'SV_COLD_B_T1A_isometric_3q_scene_seasonal_warm.webp'
  ];

  var SCENE_FILE_PREFIX = {
    sku_oil_coffee_tumbler: 'prod_scene_tumbler_v01',
    sku_handmade_filled_choco: 'prod_scene_choco_v01'
  };

  var MTO_MODE_FILE = {
    v1c: 'SV_MP_MTO_STAGE_V1C_v02',
    stage: 'SV_MP_MTO_STAGE_V1C_v02',
    v1c_v01: 'SV_MP_MTO_STAGE_V1C_v01'
  };

  var MTO_SKU_GLB_BASE = {
    'p5-05': 'SV_MTO_PROD_P505_v02',
    'p5-08': 'SV_MTO_PROD_P508_v02',
    'p5-04': 'SV_MTO_PROD_P504_v02',
    'mto-cab-01': 'SV_MTO_PROD_CABINET_v02',
    'mto-pant-01': 'SV_MTO_PROD_CABINET_v02',
    'mto-con-01': 'SV_MTO_PROD_CONSOLE_v02',
    'proxy': 'SV_MTO_PROXY_PEDESTAL',
    '1': 'SV_MTO_PROD_P505_v02',
    '2': 'SV_MTO_PROD_P508_v02',
    '3': 'SV_MTO_PROD_CABINET_v02',
    '4': 'SV_MTO_PROD_CONSOLE_v02'
  };

  function getMtoMarket(overrideMarket) {
    var m = String(overrideMarket || '').trim().toLowerCase();
    if (!m && SV.market && typeof SV.market.get === 'function') {
      m = String((SV.market.get() || {}).key || 'hk').toLowerCase();
    }
    if (m === 'uk') m = 'gb';
    return m || 'hk';
  }

  function resolveMtoColdUrl(coldKey) {
    var ds = getHostDataset();
    var k = String(coldKey || '').toLowerCase();
    var map = {
      p505: ds.mtoColdP505,
      p508: ds.mtoColdP508,
      p504: ds.mtoColdP504,
      cabinet: ds.mtoColdCabinet,
      console: ds.mtoColdConsole,
      proxy: ds.mtoColdProxy
    };
    if (k && map[k]) return map[k];
    if (ds.mtoColdPoster) return ds.mtoColdPoster;
    if (k && k !== 'stage') {
      return resolveR2('assets/mto/cold/SV_MTO_COLD_' + k.toUpperCase() + '_v02.webp');
    }
    return resolveR2('assets/mto/cold/SV_MTO_COLD_STAGE_v02.webp');
  }

  function resolveMtoProductUrl(indexOrSku, lod) {
    var key = String(indexOrSku || '1').trim().toLowerCase();
    var base = MTO_SKU_GLB_BASE[key] || 'SV_MTO_PROXY_PEDESTAL';
    if (base === 'SV_MTO_PROXY_PEDESTAL') {
      return resolveR2('product/mto/SV_MTO_PROXY_PEDESTAL.glb');
    }
    return resolveR2('product/mto/' + base + lodSuffix(lod) + '.glb');
  }

  function decorateSlotItem(item, slotIdx, resolvedSource, lod) {
    if (!item) return null;
    var copy = Object.assign({}, item);
    copy.slotIndex = slotIdx;
    copy.resolvedSource = resolvedSource;
    copy.glbUrl = copy.isProxy
      ? resolveMtoProductUrl('proxy')
      : resolveMtoProductUrl(copy.sku || (slotIdx + 1), lod);
    copy.coldImage = resolveMtoColdUrl(copy.coldImageKey || (copy.isProxy ? 'proxy' : 'stage'));
    if (!copy.image) copy.image = copy.coldImage;
    return copy;
  }

  /**
   * 3-Tier Dynamic Slot Resolver (PATCH_DISPATCH_mto_A_v02_1.md §1.1):
   *  - Level 1: Admin Theme Editor SKU overrides (mto_slot_1..4_sku) validated by track & market compliance
   *  - Level 2: Dynamic CatalogFeedAdapter (future workers/catalog) top-2 Track A + top-2 Track B
   *  - Level 3: Empty Handle full demo mode + arbitrary custom SKU automatic SV_MTO_PROXY_PEDESTAL.glb fallback
   */
  function resolveMtoStageSlots(market, adminOverrides, opts) {
    var mkt = getMtoMarket(market);
    var cat = SV.catalog;
    var lod = (opts && opts.lod) || 'lod0';
    var ov = adminOverrides || {};
    var rawOverrides = Array.isArray(ov)
      ? ov
      : [ov.mto_slot_1_sku || ov.slot1 || '', ov.mto_slot_2_sku || ov.slot2 || '', ov.mto_slot_3_sku || ov.slot3 || '', ov.mto_slot_4_sku || ov.slot4 || ''];

    var expressPool = cat ? cat.query({ eligible: 'mto_express', market: mkt }).items : [];
    var bespokePool = cat ? cat.query({ eligible: 'mto_bespoke', market: mkt }).items : [];

    var usedSkus = Object.create(null);
    var slots = [];

    for (var i = 0; i < 4; i++) {
      var expectedTrack = i < 2 ? 'mto_express' : 'mto_bespoke';
      var pool = i < 2 ? expressPool : bespokePool;
      var adminSku = String(rawOverrides[i] || '').trim();
      var chosen = null;
      var source = 'level2_catalog_default';

      if (adminSku && cat) {
        var matched = cat.getBySku(adminSku, mkt, expectedTrack);
        if (matched && !usedSkus[matched.sku]) {
          chosen = matched;
          source = matched.reroutedFromSku ? 'level1_admin_market_reroute' : 'level1_admin_override';
        } else {
          // Check if admin entered an arbitrary new custom SKU not in bespoke GLB pool yet
          var knownAny = cat.getBySku(adminSku, mkt);
          var compliance = cat.checkCategoryCompliance(adminSku, mkt);
          if (!knownAny && compliance.allowed && !usedSkus[adminSku.toUpperCase()]) {
            var proxyItem = cat.getProxySpec(adminSku, expectedTrack, mkt, opts && opts.customMeta && opts.customMeta[adminSku]);
            if (proxyItem) {
              chosen = proxyItem;
              source = 'level3_proxy_pedestal';
            }
          }
        }
      }

      if (!chosen) {
        for (var j = 0; j < pool.length; j++) {
          if (!usedSkus[pool[j].sku]) {
            chosen = pool[j];
            break;
          }
        }
      }
      if (!chosen && pool.length) {
        chosen = pool[0];
      }
      if (chosen) {
        usedSkus[chosen.sku] = true;
        slots.push(decorateSlotItem(chosen, i, source, lod));
      } else {
        slots.push(null);
      }
    }
    return slots;
  }

  var mtoListeners = [];
  var mtoSelection = {
    index: 0,
    sku: 'P5-05',
    market: 'hk',
    slots: [],
    item: null,
    activeAnchor: '',
    draftSpec: {
      unit: 'cm',
      wCm: 8.2,
      dCm: 8.2,
      hCm: 15.6,
      engraveText: '',
      presetId: '',
      notes: ''
    },
    updatedAt: 0
  };

  function emitMtoSelection() {
    var snap = Object.assign({}, mtoSelection, {
      draftSpec: Object.assign({}, mtoSelection.draftSpec)
    });
    mtoListeners.slice().forEach(function (fn) {
      try { fn(snap); } catch (_) {}
    });
    try {
      global.dispatchEvent(new CustomEvent('sv:mto:selection', { detail: snap }));
    } catch (_) {}
    return snap;
  }

  function setMtoActiveProduct(indexOrSku, draftSpecPatch, opts) {
    var cfg = opts || {};
    var mkt = getMtoMarket(cfg.market || mtoSelection.market);
    if (!mtoSelection.slots.length || cfg.adminOverrides || cfg.forceResolve || mtoSelection.market !== mkt) {
      mtoSelection.slots = resolveMtoStageSlots(mkt, cfg.adminOverrides, cfg);
      mtoSelection.market = mkt;
    }
    var targetIdx = mtoSelection.index;
    if (typeof indexOrSku === 'number' && indexOrSku >= 0 && indexOrSku < mtoSelection.slots.length) {
      targetIdx = indexOrSku;
    } else if (typeof indexOrSku === 'string' && indexOrSku.trim()) {
      var needle = indexOrSku.trim().toLowerCase();
      for (var i = 0; i < mtoSelection.slots.length; i++) {
        var s = mtoSelection.slots[i];
        if (s && (s.sku.toLowerCase() === needle || s.handle.toLowerCase() === needle)) {
          targetIdx = i;
          break;
        }
      }
    }
    var item = mtoSelection.slots[targetIdx] || mtoSelection.slots[0] || null;
    var switchedItem = !mtoSelection.item || !item || mtoSelection.item.sku !== item.sku;
    mtoSelection.index = targetIdx;
    mtoSelection.item = item;
    mtoSelection.sku = item ? item.sku : '';
    if (switchedItem && item && item.dimSpecCm && item.dimSpecCm.defaultCm) {
      mtoSelection.draftSpec = {
        unit: mtoSelection.draftSpec.unit || 'cm',
        wCm: item.dimSpecCm.defaultCm.w,
        dCm: item.dimSpecCm.defaultCm.d,
        hCm: item.dimSpecCm.defaultCm.h,
        engraveText: '',
        presetId: (item.dimSpecCm.presets && item.dimSpecCm.presets[0] && item.dimSpecCm.presets[0].id) || '',
        notes: ''
      };
      mtoSelection.activeAnchor = '';
    }
    if (draftSpecPatch && typeof draftSpecPatch === 'object') {
      mtoSelection.draftSpec = Object.assign({}, mtoSelection.draftSpec, draftSpecPatch);
    }
    mtoSelection.updatedAt = Date.now();
    return emitMtoSelection();
  }

  function loadGlbStage() {
    if (global.SVGlbStage && typeof global.SVGlbStage.mountGlbStage === 'function') {
      return Promise.resolve(global.SVGlbStage);
    }
    var url = getHostDataset().driverGlbStage;
    if (!url) return Promise.reject(new Error('MISSING_GLB_STAGE_URL'));
    if (!loaderCache.glbStage) {
      loaderCache.glbStage = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = url;
        s.async = true;
        s.onload = function () {
          if (global.SVGlbStage && typeof global.SVGlbStage.mountGlbStage === 'function') {
            resolve(global.SVGlbStage);
          } else {
            delete loaderCache.glbStage;
            reject(new Error('GLB_STAGE_GLOBAL_MISSING'));
          }
        };
        s.onerror = function () {
          delete loaderCache.glbStage;
          reject(new Error('GLB_STAGE_SCRIPT_LOAD_ERROR'));
        };
        document.head.appendChild(s);
      });
    }
    return loaderCache.glbStage;
  }

  var registry = Object.freeze({
    /* ---- 1. MTO Series A L5@v02.1 (Mother + Hot Stage v02 + 5 Bespoke & 1 Proxy GLBs + 3-Tier Dynamic Slots + Cold 2D + Corner Card + L-A Worker) ---- */
    mto: Object.freeze({
      baselineDesignation: 'L3r2-A',
      l5Version: 'L5@v02.1',
      r2AssetsBase: function () { return resolveR2('assets/mto'); },
      r2ProductBase: function () { return resolveR2('product/mto'); },
      manifestUrl: function () { return resolveR2('assets/mto/MODEL_MANIFEST.json'); },
      motherUrl: function () { return resolveR2('assets/mto/SV_MOTHER_MTO_v01.glb'); },
      hotUrl: function (mode, lod) {
        var base = MTO_MODE_FILE[String(mode || 'v1c').toLowerCase()] || MTO_MODE_FILE.v1c;
        return resolveR2('assets/mto/' + base + lodSuffix(lod) + '.glb');
      },
      productUrl: resolveMtoProductUrl,
      coldUrl: resolveMtoColdUrl,
      workerKey: 'mto',
      get activeSelection() {
        return Object.assign({}, mtoSelection, { draftSpec: Object.assign({}, mtoSelection.draftSpec) });
      },
      resolveStageSlots: resolveMtoStageSlots,
      setActiveProduct: setMtoActiveProduct,
      setActiveAnchor: function (anchorName) {
        mtoSelection.activeAnchor = String(anchorName || '');
        mtoSelection.updatedAt = Date.now();
        return emitMtoSelection();
      },
      subscribe: function (fn) {
        if (typeof fn !== 'function') return function () {};
        mtoListeners.push(fn);
        return function () {
          var i = mtoListeners.indexOf(fn);
          if (i >= 0) mtoListeners.splice(i, 1);
        };
      },
      loadDriver: function () {
        return loadModuleOnce('mto', getHostDataset().driverMto);
      },
      mountCold: function (container, altOrKey, altText) {
        var isKey = altOrKey && /^(stage|p505|p508|p504|cabinet|console|proxy)$/i.test(String(altOrKey));
        var url = resolveMtoColdUrl(isKey ? altOrKey : 'stage');
        var alt = isKey ? (altText || 'SpaceVanta Made to Order preview') : (altOrKey || 'SpaceVanta Made to Order preview');
        return renderColdImage(container, url, alt);
      },
      mountHot: function (container, mode, options) {
        if (getFlags().no3d) return Promise.resolve(registry.mto.mountCold(container));
        var opts = options || {};
        var glbUrl = opts.glbUrlOverride || registry.mto.hotUrl(mode || 'v1c', opts.lod);
        var fallbackLod2 = registry.mto.hotUrl('v1c', 'lod2');
        var fallbackV01 = registry.mto.hotUrl('v1c_v01', 'lod2');
        var timeoutMs = typeof opts.timeoutMs === 'number' ? opts.timeoutMs : 3000;
        return loadGlbStage().then(function (mod) {
          return mod.mountGlbStage(container, Object.assign({
            kind: 'mto',
            glbUrl: glbUrl,
            timeoutMs: timeoutMs,
            ariaLabel: 'SpaceVanta Made to Order 3D calibration stage'
          }, opts)).catch(function () {
            if (glbUrl !== fallbackLod2) {
              return mod.mountGlbStage(container, Object.assign({
                kind: 'mto',
                glbUrl: fallbackLod2,
                timeoutMs: timeoutMs,
                ariaLabel: 'SpaceVanta Made to Order 3D calibration stage (r1)'
              }, opts)).catch(function () {
                return mod.mountGlbStage(container, Object.assign({
                  kind: 'mto',
                  glbUrl: fallbackV01,
                  timeoutMs: timeoutMs,
                  ariaLabel: 'SpaceVanta Made to Order 3D stage fallback'
                }, opts));
              });
            }
            throw new Error('MTO_GLB_FAILED');
          });
        }).catch(function () {
          return registry.mto.mountCold(container);
        });
      },
      /**
       * Scene 01 Complete the Corner S0 Cold 2D Card (L5@v02 Module 5: 0 WebGL, 0 GLB, 0 innerHTML).
       */
      mountCornerCard: function (el, opts) {
        if (!el) return { ok: false, reason: 'missing_el' };
        var cfg = opts || {};
        var mkt = getMtoMarket(cfg.market);
        var targetSku = cfg.sku || (cfg.productIndex === 3 ? 'MTO-CAB-01' : 'MTO-CON-01');
        var item = SV.catalog ? SV.catalog.getBySku(targetSku, mkt) : null;
        if (!item && SV.catalog) {
          var q = SV.catalog.query({ eligible: 'mto_bespoke', market: mkt });
          item = (q.items && q.items[0]) || null;
        }
        var titleText = (item && item.title) || 'Sintered Stone Micro Coffee Console';
        var skuCode = (item && item.sku) || 'MTO-CON-01';
        var coldUrl = resolveMtoColdUrl((item && item.coldImageKey) || 'console');
        var sceneSlug = (cfg.sceneContext && (cfg.sceneContext.slug || cfg.sceneContext.id)) || 'coffee-corner-30cm';
        var dimD = (cfg.sceneContext && cfg.sceneContext.depthCm) || 30;
        var mktPrefix = mkt && mkt !== 'hk' ? ('/en-' + mkt) : '';
        var href = mktPrefix + '/pages/mto?slot=' + encodeURIComponent(skuCode) + '&scene=' + encodeURIComponent(sceneSlug) + '&dim_d=' + encodeURIComponent(String(dimD));

        var card = document.createElement('article');
        card.className = 'sv-mto-corner-card';
        card.setAttribute('data-sv-mto-corner-card', skuCode);
        card.setAttribute('data-sv-webgl', '0');

        var media = document.createElement('div');
        media.className = 'sv-mto-corner-card__media';
        var img = document.createElement('img');
        img.className = 'sv-mto-corner-card__img';
        img.src = coldUrl;
        img.alt = titleText + ' — 4000K warm studio preview';
        img.loading = 'lazy';
        img.decoding = 'async';
        media.appendChild(img);

        var body = document.createElement('div');
        body.className = 'sv-mto-corner-card__body';

        var badge = document.createElement('span');
        badge.className = 'sv-mto-corner-card__badge';
        badge.textContent = 'Complete the Corner · $0 Request · 72h Review';

        var h3 = document.createElement('h3');
        h3.className = 'sv-mto-corner-card__title';
        h3.textContent = titleText;

        var desc = document.createElement('p');
        desc.className = 'sv-mto-corner-card__desc';
        desc.textContent = 'Pre-calibrated to ' + dimD + ' cm narrow coffee-corner depth. Inspect engineering tolerances & request a DDP sea-freight quote with $0 charged upfront.';

        var cta = document.createElement('a');
        cta.className = 'sv-mto-corner-card__cta';
        cta.href = href;
        cta.appendChild(document.createTextNode('Calibrate in '));
        var brandSpan = document.createElement('span');
        brandSpan.setAttribute('translate', 'no');
        brandSpan.className = 'notranslate';
        brandSpan.textContent = 'MTO';
        cta.appendChild(brandSpan);
        cta.appendChild(document.createTextNode(' Studio →'));

        body.appendChild(badge);
        body.appendChild(h3);
        body.appendChild(desc);
        body.appendChild(cta);
        card.appendChild(media);
        card.appendChild(body);
        el.replaceChildren(card);
        return { ok: true, webgl: 0, sku: skuCode, href: href };
      },
      submitRequest: function (payload) {
        if (!SV.api || typeof SV.api.post !== 'function') {
          return Promise.resolve({ ok: false, degraded: true, error: 'api_unavailable' });
        }
        return SV.api.post('mto', '/mto/request', payload);
      },
      fetchStatus: function (params) {
        return fetchWorker('mto', '/mto/status', params, { noSwr: true, ttl: 0 });
      },
      actRequest: function (action, body) {
        var allowed = { confirm: 1, decline: 1, reopen: 1, more: 1, ship: 1, cancel: 1 };
        if (!allowed[action] || !SV.api || typeof SV.api.post !== 'function') {
          return Promise.resolve({ ok: false, error: 'invalid_action' });
        }
        return SV.api.post('mto', '/mto/' + action, body);
      }
    }),

    /* ---- 2. Bundle Series B L5@v03 (L3r2-B · Unique Source Child_Tray_B lod0..2 + 6 Auto Bases incl. tasting_sachet + 4000K Cold 2D Real-Card Map + V1-Float-B + MS-BUNDLE-B-TRAY-01) ---- */
    bundle: Object.freeze({
      series: 'B',
      baselineDesignation: 'L3r2-B',
      l5Version: 'L5@v03',
      defaultLayoutVariant: 'float_b',
      smartModelSlotId: 'MS-BUNDLE-B-TRAY-01',
      trayLodSha256: Object.freeze({
        lod0: '20a3ad113e9d833d1872565f35126d4ce53e7a5c2450f01f021ef5b6a5827e41',
        lod1: '8bbc601e173a96de0735d9a5c362abe68a86eaa6b19e5732597ffda8bb150735',
        lod2: '034c3cf5ccff6778c33c3681a11470955d9701c2f86c088fa721030a54785c1c'
      }),
      tastingSachetSha256: 'f08a311b61f39e3b4b9017bb2105bd8f5df6f828e2dafbd83ed4f2f7252c3dbf',
      r2AssetsBase: function () { return resolveR2('assets/bundle/B'); },
      r2ProductBase: function (sku) { return resolveR2('product/' + toKebabSku(sku)); },
      manifestUrl: function () { return resolveR2('assets/bundle/B/lod0/MODEL_MANIFEST.json'); },
      motherUrl: function () { return resolveR2('assets/bundle/Bundle_MOTHER.glb'); },
      hotUrl: function (lod, viewMode) {
        return resolveR2(bundleLodPath(lod, viewMode));
      },
      hotUrlCandidates: function (lod, viewMode) {
        var rel = bundleLodPath(lod, viewMode);
        var ds = getHostDataset();
        var list = [];
        var customBase = String(ds.modelsBase || '').replace(/\/+$/, '');
        if (customBase && !/r2\.dev/i.test(customBase)) {
          var sub = rel.replace(/^assets\/bundle\//, '');
          list.push(customBase + '/' + sub);
        }
        var canonical = resolveR2(rel);
        if (list.indexOf(canonical) === -1) list.push(canonical);
        var prefixed = getR2Root() + '/sv-model/' + rel;
        if (list.indexOf(prefixed) === -1) list.push(prefixed);
        var legacy = getR2Root() + '/m/bundle/' + rel.replace(/^assets\/bundle\//, '');
        if (list.indexOf(legacy) === -1) list.push(legacy);
        return list;
      },
      mprotoUrl: function (skuId) {
        var clean = String(skuId || '').trim();
        var code = clean.toUpperCase().replace(/-/g, '_');
        return resolveR2('product/' + toKebabSku(clean) + '/SV_MPROTO_' + code + '_lod2.glb');
      },
      autoBaseUrl: function (formFactor) {
        var ff = String(formFactor || 'craft_box').trim().toLowerCase().replace(/-/g, '_');
        if (ff === 'cup') ff = 'tin_jar';
        if (['pouch', 'stick_box', 'tin_jar', 'craft_box', 'flat_case', 'tasting_sachet'].indexOf(ff) === -1) ff = 'craft_box';
        return resolveR2('assets/bundle/B/mproto-base/SV_MPROTO_BASE_' + ff + '.glb');
      },
      coldUrl: function (index) {
        var idx = Math.max(1, Math.min(BUNDLE_T1A_SCENES.length, parseInt(index, 10) || 1));
        var ds = getHostDataset();
        if (idx === 5 && ds.bundleColdPosterWarm) return ds.bundleColdPosterWarm;
        if (idx === 1 && ds.bundleColdPoster) return ds.bundleColdPoster;
        return resolveR2('assets/bundle/B/cold/' + BUNDLE_T1A_SCENES[idx - 1]);
      },
      workerKey: 'bundle',
      loadDriver: function () {
        return loadModuleOnce('bundle', getHostDataset().driverBundle);
      },
      mountCold: function (container, index, altText) {
        var seasonIdx = (index == null && SV.catalog && typeof SV.catalog.coldSceneIndexForSeason === 'function')
          ? SV.catalog.coldSceneIndexForSeason(1)
          : (index || 1);
        return renderColdImage(container, registry.bundle.coldUrl(seasonIdx), altText || 'SpaceVanta Series B 6-Bay Curated Tray preview');
      },
      mountHot: function (container, options) {
        if (getFlags().no3d) return Promise.resolve(registry.bundle.mountCold(container, 1));
        var opts = options || {};
        var viewMode = opts.viewMode || 'bundle_standalone';
        var lodKey = (opts.lod === 'lod2' || opts.lod === 2) ? 'lod2'
          : ((opts.lod === 'lod1' || opts.lod === 1 || viewMode === 'scene_hybrid') ? 'lod1' : 'lod0');
        var candidates = opts.glbUrl ? [opts.glbUrl] : registry.bundle.hotUrlCandidates(lodKey, viewMode);
        var shadowProfile = (global.innerWidth || 1280) >= 768 ? 'T2-A' : 'T2-B';
        return loadGlbStage().then(function (mod) {
          return mod.mountGlbStage(container, Object.assign({
            kind: 'bundle',
            series: 'B',
            l5Version: 'L5@v03',
            viewMode: viewMode,
            lod: lodKey,
            expectedSha256: registry.bundle.trayLodSha256[lodKey],
            shadowProfile: shadowProfile,
            glbUrl: candidates[0],
            fallbackUrls: candidates.slice(1),
            timeoutMs: opts.timeoutMs || 3000,
            autoBaseUrlResolver: registry.bundle.autoBaseUrl,
            heroGlbUrlResolver: registry.bundle.mprotoUrl,
            initialRotX: 0.46,
            initialRotY: 0.48,
            ariaLabel: 'SpaceVanta 6-Bay Curated Bundle 3D Tray'
          }, opts));
        }).catch(function () {
          return registry.bundle.mountCold(container, 1);
        });
      },
      fetchPool: function (params) {
        return fetchWorker('bundle', '/bundle/pool', params);
      },
      fetchFeatured: function (params) {
        return fetchWorker('bundle', '/bundle/featured', params);
      },
      fetchOffer: function (params) {
        return fetchWorker('bundle', '/bundle/offer', params);
      }
    }),

    /* ---- 3. Scene Products (Tumbler + Choco; Matcha Nut Crisps stays in Pool 3 self-pick only) ---- */
    scene: Object.freeze({
      r2ProductBase: function () { return resolveR2('product'); },
      coldUrl: function (sku) {
        var ds = getHostDataset();
        if (sku === 'sku_oil_coffee_tumbler' && ds.posterTumbler) return ds.posterTumbler;
        if (sku === 'sku_handmade_filled_choco' && ds.posterChoco) return ds.posterChoco;
        var prefix = SCENE_FILE_PREFIX[sku] || (sku + '_v01');
        return resolveR2('product/' + prefix + '_poster1600.png');
      },
      hotUrl: function (sku, lod) {
        var prefix = SCENE_FILE_PREFIX[sku] || (sku + '_v01');
        return resolveR2('product/' + prefix + lodSuffix(lod) + '.glb');
      },
      workerKey: 'bundle',
      loadDriver: function () {
        return loadModuleOnce('scene', getHostDataset().driverScene).then(function (mod) {
          return global.SVDriver || mod.default || mod;
        });
      },
      fetchItems: function (collectionId) {
        return fetchWorker('bundle', '/scene/items', collectionId ? { collection: collectionId } : {});
      },
      mountCold: function (container, skuId, altText) {
        return renderColdImage(container, registry.scene.coldUrl(skuId), altText || ('SpaceVanta ' + skuId + ' preview'));
      },
      mountHot: function (container, skuId, options) {
        return registry.scene.mountProduct(container, skuId, options);
      },
      mountProduct: function (container, skuId, options) {
        if (getFlags().no3d) return Promise.resolve(registry.scene.mountCold(container, skuId));
        var glbUrl = registry.scene.hotUrl(skuId, options && options.lod);
        return loadGlbStage().then(function (mod) {
          return mod.mountGlbStage(container, Object.assign({
            kind: 'scene',
            sku: skuId,
            glbUrl: glbUrl,
            initialRotX: 0.16,
            initialRotY: 0.38,
            skuId: skuId,
            isFoodSku: /choco|p5-02|matcha/i.test(String(skuId || '')),
            floatingStudio4100k: true,
            ariaLabel: 'SpaceVanta Scene 3D Product (' + skuId + ')'
          }, options || {}));
        }).catch(function () {
          return registry.scene.mountCold(container, skuId);
        });
      },
      mountGroup: function (container, skuList, options) {
        var list = Array.isArray(skuList) && skuList.length ? skuList : [
          'sku_oil_coffee_tumbler',
          'sku_handmade_filled_choco'
        ];
        if (getFlags().no3d) return Promise.resolve(registry.scene.mountCold(container, list[0]));
        var items = list.map(function (sku) {
          return { sku: sku, glbUrl: registry.scene.hotUrl(sku, options && options.lod) };
        });
        return loadGlbStage().then(function (mod) {
          return mod.mountGlbStage(container, Object.assign({
            kind: 'scene',
            items: items,
            ariaLabel: 'SpaceVanta 3-Product 3D Showcase'
          }, options || {}));
        }).catch(function () {
          return registry.scene.mountCold(container, list[0]);
        });
      },
      promoteModal: function (skuId, titleText, triggerEl) {
        if (!global.SVRootPortal || typeof global.SVRootPortal.create !== 'function') return Promise.resolve(false);
        var slotId = 'sv-scene-3d-promote';
        var existing = document.getElementById(slotId);
        var host;
        if (!existing) {
          existing = document.createElement('div');
          existing.id = slotId;
          existing.className = 'sv-overlay';
          existing.setAttribute('data-sv-overlay-kind', 'float-3d');
          existing.setAttribute('data-sv-open', 'false');
          existing.setAttribute('hidden', '');

          var stageWrap = document.createElement('div');
          stageWrap.style.position = 'relative';
          stageWrap.style.width = 'min(760px,92vw)';
          stageWrap.style.height = 'min(72vh,620px)';
          stageWrap.style.pointerEvents = 'auto';

          var stageNode = document.createElement('div');
          stageNode.setAttribute('data-sv-promote-stage', '');
          stageNode.setAttribute('translate', 'no');
          stageNode.classList.add('notranslate');
          stageNode.style.width = '100%';
          stageNode.style.height = '100%';
          stageNode.style.background = 'transparent';
          stageWrap.appendChild(stageNode);

          var bar = document.createElement('div');
          bar.style.position = 'fixed';
          bar.style.left = '50%';
          bar.style.bottom = '24px';
          bar.style.transform = 'translateX(-50%)';
          bar.style.display = 'inline-flex';
          bar.style.alignItems = 'center';
          bar.style.gap = '12px';
          bar.style.padding = '8px 14px';
          bar.style.background = 'var(--svd-paper, var(--sv-paper))';
          bar.style.border = '1px solid var(--svd-line)';
          bar.style.borderRadius = '999px';
          bar.style.backdropFilter = 'blur(10px)';
          bar.style.pointerEvents = 'auto';

          var titleStrong = document.createElement('strong');
          titleStrong.setAttribute('data-sv-promote-title', '');
          titleStrong.style.fontSize = '12px';
          titleStrong.style.color = 'var(--svd-ink)';
          titleStrong.textContent = '3D Inspection';

          var closeBtn = document.createElement('button');
          closeBtn.type = 'button';
          closeBtn.className = 'sv-act sv-act--a3';
          closeBtn.setAttribute('data-portal-close', '');
          closeBtn.setAttribute('aria-label', 'Close 3D inspection');
          closeBtn.style.padding = '5px 12px';
          closeBtn.style.borderRadius = '999px';
          closeBtn.textContent = 'Close ×';

          bar.appendChild(titleStrong);
          bar.appendChild(closeBtn);
          existing.appendChild(stageWrap);
          existing.appendChild(bar);
        }
        var titleEl = existing.querySelector('[data-sv-promote-title]');
        if (titleEl) titleEl.textContent = titleText || 'SpaceVanta 3D Product Inspection';
        host = existing.querySelector('[data-sv-promote-stage]');
        var portal = global.SVRootPortal.create({
          onClose: function () {
            if (host && host.__svGlbStage && typeof host.__svGlbStage.dispose === 'function') {
              host.__svGlbStage.dispose();
            }
          }
        });
        portal.registerSlot(slotId, existing);
        portal.open(slotId, triggerEl);
        return registry.scene.mountProduct(host, skuId, {
          lod: 'lod0',
          transparentBg: true,
          onEmptyTap: function () { portal.close(); }
        });
      }
    })
  });

  SV.models = Object.freeze({
    __version: '1.5.0',
    r2Root: getR2Root,
    resolveR2: resolveR2,
    flags: getFlags,
    stats: function () {
      return {
        glbStageLoaded: Boolean(global.SVGlbStage && typeof global.SVGlbStage.mountGlbStage === 'function'),
        cachedDrivers: Object.keys(loaderCache),
        active3DCanvases: typeof document !== 'undefined' ? document.querySelectorAll('canvas.sv-glb-canvas').length : 0
      };
    },
    mto: registry.mto,
    bundle: registry.bundle,
    scene: registry.scene
  });
})(window);
