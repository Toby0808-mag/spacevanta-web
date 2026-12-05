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
  if (SV.models && SV.models.__version === '1.6.0') return;

  var DEFAULT_R2_ROOT = 'https://assets.spacevanta.com';
  var P1_MTO_STAGE_SHA256 = 'f9bab4d773f64398ee2916be2c003989a4ce06e78128f42717146784e81958d6';
  var MTO_CM_PER_INCH = 2.54;
  var MTO_ROUTINE_KEY = 'sv_routine_draft_v1';
  var MTO_HANDOFF_KEY = 'sv_hcs_mto_draft';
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

  var SCENE_R2_PATHS = {
    sku_oil_coffee_tumbler: {
      dir: 'product/oil-paintings-coffee-tumbler',
      file: 'prod_scene_tumbler_v01'
    },
    sku_handmade_filled_choco: {
      dir: 'product/handmade-filled-choco',
      file: 'prod_scene_choco_v01'
    }
  };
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
    var coldBase = String(ds.mtoColdBase || '').replace(/\/+$/, '');
    if (coldBase && !/r2\.dev/i.test(coldBase)) {
      if (k && k !== 'stage') return coldBase + '/SV_MTO_COLD_' + k.toUpperCase() + '_v02.webp';
      return coldBase + '/SV_MTO_COLD_STAGE_v02.webp';
    }
    if (ds.mtoColdPoster) return ds.mtoColdPoster;
    if (k && k !== 'stage') {
      return resolveR2('assets/mto/cold/SV_MTO_COLD_' + k.toUpperCase() + '_v02.webp');
    }
    return resolveR2('assets/mto/cold/SV_MTO_COLD_STAGE_v02.webp');
  }

  function resolveMtoProductUrl(indexOrSku, lod) {
    var ds = getHostDataset();
    var key = String(indexOrSku || '1').trim().toLowerCase();
    var base = MTO_SKU_GLB_BASE[key] || 'SV_MTO_PROXY_PEDESTAL';
    var file = base === 'SV_MTO_PROXY_PEDESTAL' ? 'SV_MTO_PROXY_PEDESTAL.glb' : (base + lodSuffix(lod) + '.glb');
    var prodBase = String(ds.mtoProductBase || '').replace(/\/+$/, '');
    if (prodBase && !/r2\.dev/i.test(prodBase)) {
      return prodBase + '/' + file;
    }
    return resolveR2('product/mto/' + file);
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
        if (s && (
          s.sku.toLowerCase() === needle
          || s.handle.toLowerCase() === needle
          || (s.usCompliantVariantOf && s.usCompliantVariantOf.toLowerCase() === needle)
          || (s.reroutedFromSku && s.reroutedFromSku.toLowerCase() === needle)
        )) {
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

  /* ---- Unified MTO 1+4 Spatial Float Overlay Engine (P2 · L3r2-A · L5@v02.1) ---- */
  var MTO_SMART_SLOT = Object.freeze({
    slotId: 'SMART_MODEL_SLOT_MTO_G0',
    mode: 'deterministic_local_rules',
    llmToolCallingAllowed: false,
    getLlmCallsCount: function () { return 0; }
  });

  function mtoRound1(n) {
    return Math.round(Number(n) * 10) / 10;
  }

  function mtoFormatUnit(cmVal, unit) {
    var v = Number(cmVal) || 0;
    return unit === 'in' ? mtoRound1(v / MTO_CM_PER_INCH) : mtoRound1(v);
  }

  function mtoToCm(val, unit) {
    var v = Number(val);
    if (!isFinite(v)) return 0;
    return unit === 'in' ? mtoRound1(v * MTO_CM_PER_INCH) : mtoRound1(v);
  }

  function mtoMarketPrefix(mkt) {
    var m = getMtoMarket(mkt);
    return m && m !== 'hk' ? ('/en-' + m) : '';
  }

  function makeBrandSpan(term) {
    var sp = document.createElement('span');
    sp.setAttribute('translate', 'no');
    sp.className = 'notranslate';
    sp.textContent = term;
    return sp;
  }

  function appendBrandRichText(parent, segments) {
    if (!parent) return;
    var frag = document.createDocumentFragment();
    (segments || []).forEach(function (seg) {
      if (seg && typeof seg === 'object' && seg.brand) {
        frag.appendChild(makeBrandSpan(seg.brand));
      } else {
        frag.appendChild(document.createTextNode(String(seg || '')));
      }
    });
    parent.replaceChildren(frag);
  }

  function buildMtoZeroResetUrl(snap, routeBase) {
    var s = snap || mtoSelection;
    var mkt = getMtoMarket(s.market);
    var prefix = mkt && mkt !== 'hk' ? ('/en-' + mkt) : '';
    var base = String(routeBase || '/pages/mto').trim();
    if (!/^\/[a-z]{2}-[a-z]{2}\//i.test(base) && base.charAt(0) === '/') {
      base = prefix + base;
    }
    var draft = s.draftSpec || {};
    var qs = new URLSearchParams();
    qs.set('slot', (s.item && s.item.sku) || s.sku || 'P5-05');
    if (draft.engraveText) qs.set('engrave', String(draft.engraveText));
    if (isFinite(Number(draft.wCm)) && Number(draft.wCm) > 0) qs.set('dim_w', String(mtoRound1(draft.wCm)));
    if (isFinite(Number(draft.dCm)) && Number(draft.dCm) > 0) qs.set('dim_d', String(mtoRound1(draft.dCm)));
    if (isFinite(Number(draft.hCm)) && Number(draft.hCm) > 0) qs.set('dim_h', String(mtoRound1(draft.hCm)));
    qs.set('unit', draft.unit === 'in' ? 'in' : 'cm');
    qs.set('zero_reset', '1');
    return base + (base.indexOf('?') >= 0 ? '&' : '?') + qs.toString();
  }

  var mtoFloatPortal = null;
  var mtoFloatSession = null;
  var mtoDisposeHistory = [];

  function closeMtoSpatialFloat(reason) {
    if (!mtoFloatSession) return false;
    var sess = mtoFloatSession;
    mtoFloatSession = null;

    var memBefore = null;
    var memAfter = null;
    if (sess.stageHandle) {
      if (typeof sess.stageHandle.getRenderInfo === 'function') {
        try { memBefore = sess.stageHandle.getRenderInfo(); } catch (_) {}
      }
      if (typeof sess.stageHandle.dispose === 'function') {
        try { sess.stageHandle.dispose(); } catch (_) {}
      }
      if (typeof sess.stageHandle.getRenderInfo === 'function') {
        try { memAfter = sess.stageHandle.getRenderInfo(); } catch (_) {}
      }
      mtoDisposeHistory.push({
        cycle: mtoDisposeHistory.length + 1,
        reason: reason || 'close',
        before: memBefore,
        after: memAfter
      });
    }
    if (typeof sess.unsub === 'function') {
      try { sess.unsub(); } catch (_) {}
    }
    if (sess.portal && sess.portal.getActiveSlot && sess.portal.getActiveSlot() === 'mto-float-3d') {
      sess.portal.close(reason || 'close');
    }
    if (sess.rootEl && sess.rootEl.parentNode) {
      sess.rootEl.parentNode.removeChild(sess.rootEl);
    }
    if (typeof sess.onClose === 'function') {
      try { sess.onClose(reason || 'close'); } catch (_) {}
    }
    return true;
  }

  function openMtoSpatialFloat(options) {
    var opts = options || {};
    if (mtoFloatSession) closeMtoSpatialFloat('reopen');

    var authorityMode = opts.authorityMode === 'studio_full' ? 'studio_full' : 'home_preview';
    var mkt = getMtoMarket(opts.market || mtoSelection.market);
    var cat = SV.catalog;

    // Ensure reactive selection is hydrated for active market & slot
    var initSnap = setMtoActiveProduct(
      opts.initialSlot != null ? opts.initialSlot : mtoSelection.index,
      opts.initialDraftPatch || null,
      { market: mkt, adminOverrides: opts.adminOverrides, forceResolve: Boolean(opts.adminOverrides || mtoSelection.market !== mkt || !mtoSelection.slots.length) }
    );

    // Ensure SVRootPortal singleton
    if (!mtoFloatPortal && global.SVRootPortal && typeof global.SVRootPortal.create === 'function') {
      mtoFloatPortal = global.SVRootPortal.create({
        onClose: function (slotId, closeReason) {
          if (slotId === 'mto-float-3d' && mtoFloatSession) {
            closeMtoSpatialFloat(closeReason || 'portal_close');
          }
        }
      });
    }

    var rootEl = document.createElement('div');
    rootEl.id = 'sv-mto-spatial-float';
    rootEl.className = 'sv-mto-float';
    rootEl.setAttribute('data-sv-overlay-kind', 'float-3d');
    rootEl.setAttribute('data-sv-authority-mode', authorityMode);
    rootEl.setAttribute('role', 'dialog');
    rootEl.setAttribute('aria-modal', 'true');
    rootEl.setAttribute('aria-label', 'SpaceVanta MTO 3D Spatial Calibration Studio');

    /* ---- Header ---- */
    var header = document.createElement('header');
    header.className = 'sv-mto-float__header';

    var headLeft = document.createElement('div');
    headLeft.className = 'sv-mto-float__head-left';

    var eyebrow = document.createElement('span');
    eyebrow.className = 'sv-mto-float__eyebrow';
    appendBrandRichText(eyebrow, [
      { brand: 'Space Vanta' }, ' · ', { brand: 'MTO' },
      authorityMode === 'studio_full' ? ' Calibration Studio' : ' Live Spatial Preview'
    ]);

    var titleEl = document.createElement('h2');
    titleEl.className = 'sv-mto-float__title';
    titleEl.setAttribute('data-sv-float-title', '');

    var zeroPill = document.createElement('span');
    zeroPill.className = 'sv-mto-float__pill';
    zeroPill.textContent = '$0 Charged Until 72h Review';

    headLeft.appendChild(eyebrow);
    headLeft.appendChild(titleEl);
    headLeft.appendChild(zeroPill);

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'sv-mto-float__close';
    closeBtn.setAttribute('data-portal-close', '');
    closeBtn.setAttribute('aria-label', 'Close 3D spatial preview');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', function () {
      closeMtoSpatialFloat('close_button');
    });

    header.appendChild(headLeft);
    header.appendChild(closeBtn);
    rootEl.appendChild(header);

    /* ---- Split Body (Desktop 1440x900 Left-Right | Mobile 375x812 Top-Bottom) ---- */
    var body = document.createElement('div');
    body.className = 'sv-mto-float__body';

    /* ---- Left Pane: 1+4 3D Stage + Seam Spine + 4 Satellite Switcher ---- */
    var stagePane = document.createElement('div');
    stagePane.className = 'sv-mto-float__stage-pane';

    var viewport = document.createElement('div');
    viewport.className = 'sv-mto-float__viewport';
    viewport.setAttribute('data-sv-float-viewport', '');
    viewport.setAttribute('data-sv-model-state', 'cold');
    viewport.setAttribute('data-sv-webgl', '0');

    var spineEl = document.createElement('div');
    spineEl.className = 'sv-mto-float__spine';
    spineEl.setAttribute('data-sv-float-spine', '');
    spineEl.setAttribute('aria-hidden', 'true');
    var spL1 = document.createElement('span');
    spL1.className = 'sv-mto-float__spine-line';
    var spLbl = document.createElement('span');
    spLbl.className = 'sv-mto-float__spine-label';
    spLbl.textContent = '1+4 Calibration Bus · C2 Critical Damping · ≤120ms';
    var spL2 = document.createElement('span');
    spL2.className = 'sv-mto-float__spine-line';
    spineEl.appendChild(spL1);
    spineEl.appendChild(spLbl);
    spineEl.appendChild(spL2);

    var satRow = document.createElement('div');
    satRow.className = 'sv-mto-float__sats';
    satRow.setAttribute('role', 'tablist');
    satRow.setAttribute('aria-label', 'Switch 1+4 Specimen Slot');
    var satBtns = [];
    for (var sIdx = 0; sIdx < 4; sIdx++) {
      (function (slotIndex) {
        var sb = document.createElement('button');
        sb.type = 'button';
        sb.className = 'sv-mto-float__sat-btn';
        sb.setAttribute('role', 'tab');
        sb.setAttribute('data-sv-float-slot', String(slotIndex));
        sb.setAttribute('aria-selected', 'false');
        sb.addEventListener('click', function () {
          var t0 = performance.now();
          setMtoActiveProduct(slotIndex);
          recordSyncLatency(performance.now() - t0, 'satellite_tab');
        });
        satRow.appendChild(sb);
        satBtns.push(sb);
      })(sIdx);
    }

    var stageStatus = document.createElement('p');
    stageStatus.className = 'sv-mto-float__status-line';
    stageStatus.setAttribute('data-sv-float-status', '');
    stageStatus.setAttribute('aria-live', 'polite');
    stageStatus.textContent = 'Promoting 1+4 calibration stage...';

    stagePane.appendChild(viewport);
    stagePane.appendChild(spineEl);
    stagePane.appendChild(satRow);
    stagePane.appendChild(stageStatus);

    /* ---- Right Pane: Customizer Selector Cabin ---- */
    var cabin = document.createElement('aside');
    cabin.className = 'sv-mto-float__cabin';
    cabin.setAttribute('aria-label', 'Live Customizer Controls');

    var cabinScroll = document.createElement('div');
    cabinScroll.className = 'sv-mto-float__cabin-scroll';

    // Card 01: HS_ENGRAVE_ZONE
    var cardEngrave = document.createElement('section');
    cardEngrave.className = 'sv-mto-float__card';
    cardEngrave.setAttribute('data-sv-float-anchor', 'HS_ENGRAVE_ZONE');

    var engHead = document.createElement('div');
    engHead.className = 'sv-mto-float__card-head';
    var engKick = document.createElement('span');
    engKick.className = 'sv-mto-float__card-kicker';
    engKick.textContent = '01 · HS_ENGRAVE_ZONE';
    var engCount = document.createElement('span');
    engCount.className = 'sv-mto-float__pill';
    engCount.setAttribute('data-sv-float-engrave-count', '');
    engHead.appendChild(engKick);
    engHead.appendChild(engCount);

    var engTitle = document.createElement('h3');
    engTitle.className = 'sv-mto-float__card-title';
    engTitle.textContent = 'Live Laser Engraving Preview';

    var engZoneDesc = document.createElement('p');
    engZoneDesc.className = 'sv-mto-float__meta-text';
    engZoneDesc.setAttribute('data-sv-float-engrave-zone', '');

    var engField = document.createElement('label');
    engField.className = 'sv-mto-float__field';
    var engLbl = document.createElement('span');
    engLbl.className = 'sv-mto-float__field-row';
    engLbl.textContent = 'ASCII Laser Inscription (48h Hub Bay)';
    var engInput = document.createElement('input');
    engInput.type = 'text';
    engInput.className = 'sv-mto-float__input';
    engInput.setAttribute('data-sv-float-engrave-input', '');
    engInput.setAttribute('autocomplete', 'off');
    engField.appendChild(engLbl);
    engField.appendChild(engInput);

    var engAlert = document.createElement('p');
    engAlert.className = 'sv-mto-float__alert';
    engAlert.setAttribute('data-sv-float-engrave-alert', '');
    engAlert.setAttribute('role', 'alert');
    engAlert.hidden = true;

    cardEngrave.appendChild(engHead);
    cardEngrave.appendChild(engTitle);
    cardEngrave.appendChild(engZoneDesc);
    cardEngrave.appendChild(engField);
    cardEngrave.appendChild(engAlert);
    cabinScroll.appendChild(cardEngrave);

    // Card 02: HS_FOOTPRINT_DIM
    var cardDim = document.createElement('section');
    cardDim.className = 'sv-mto-float__card';
    cardDim.setAttribute('data-sv-float-anchor', 'HS_FOOTPRINT_DIM');

    var dimHead = document.createElement('div');
    dimHead.className = 'sv-mto-float__card-head';
    var dimKick = document.createElement('span');
    dimKick.className = 'sv-mto-float__card-kicker';
    dimKick.textContent = '02 · HS_FOOTPRINT_DIM';

    var unitBar = document.createElement('div');
    unitBar.className = 'sv-mto-float__unit-bar';
    unitBar.setAttribute('role', 'group');
    unitBar.setAttribute('aria-label', 'Dimension Unit Toggle');
    var unitBtnCm = document.createElement('button');
    unitBtnCm.type = 'button';
    unitBtnCm.className = 'sv-mto-float__unit-btn';
    unitBtnCm.setAttribute('data-sv-float-unit', 'cm');
    unitBtnCm.setAttribute('aria-pressed', 'true');
    unitBtnCm.textContent = 'cm';
    var unitBtnIn = document.createElement('button');
    unitBtnIn.type = 'button';
    unitBtnIn.className = 'sv-mto-float__unit-btn';
    unitBtnIn.setAttribute('data-sv-float-unit', 'in');
    unitBtnIn.setAttribute('aria-pressed', 'false');
    unitBtnIn.textContent = 'in';
    unitBar.appendChild(unitBtnCm);
    unitBar.appendChild(unitBtnIn);
    dimHead.appendChild(dimKick);
    dimHead.appendChild(unitBar);

    var dimTitle = document.createElement('h3');
    dimTitle.className = 'sv-mto-float__card-title';
    dimTitle.textContent = 'Calibrated Dimensions & Presets';

    var presetsWrap = document.createElement('div');
    presetsWrap.className = 'sv-mto-float__presets';
    presetsWrap.setAttribute('data-sv-float-presets', '');

    var slidersWrap = document.createElement('div');
    slidersWrap.className = 'sv-mto-float__slider-grid';

    function makeAxisRow(axisKey, labelPrefix) {
      var row = document.createElement('div');
      row.className = 'sv-mto-float__slider-row';
      var lbl = document.createElement('label');
      lbl.textContent = labelPrefix;
      var range = document.createElement('input');
      range.type = 'range';
      range.step = '0.5';
      range.className = 'sv-mto-float__range';
      range.setAttribute('data-sv-float-range', axisKey);
      range.setAttribute('aria-label', labelPrefix + ' slider');
      var num = document.createElement('input');
      num.type = 'number';
      num.step = '0.5';
      num.className = 'sv-mto-float__num';
      num.setAttribute('data-sv-float-num', axisKey);
      num.setAttribute('aria-label', labelPrefix + ' value');
      row.appendChild(lbl);
      row.appendChild(range);
      row.appendChild(num);
      slidersWrap.appendChild(row);
      return { lbl: lbl, range: range, num: num };
    }

    var axisW = makeAxisRow('w', 'Width');
    var axisD = makeAxisRow('d', 'Depth');
    var axisH = makeAxisRow('h', 'Height');

    var dimBoundsLine = document.createElement('p');
    dimBoundsLine.className = 'sv-mto-float__meta-text';
    dimBoundsLine.setAttribute('data-sv-float-dim-bounds', '');

    var dimAlert = document.createElement('p');
    dimAlert.className = 'sv-mto-float__alert';
    dimAlert.setAttribute('data-sv-float-dim-alert', '');
    dimAlert.setAttribute('role', 'alert');
    dimAlert.hidden = true;

    cardDim.appendChild(dimHead);
    cardDim.appendChild(dimTitle);
    cardDim.appendChild(presetsWrap);
    cardDim.appendChild(slidersWrap);
    cardDim.appendChild(dimBoundsLine);
    cardDim.appendChild(dimAlert);
    cabinScroll.appendChild(cardDim);

    // Card 03: HS_MATERIAL_PROOF + Approved vs Declined
    var cardProof = document.createElement('section');
    cardProof.className = 'sv-mto-float__card';
    cardProof.setAttribute('data-sv-float-anchor', 'HS_MATERIAL_PROOF');

    var mpHead = document.createElement('div');
    mpHead.className = 'sv-mto-float__card-head';
    var mpKick = document.createElement('span');
    mpKick.className = 'sv-mto-float__card-kicker';
    mpKick.textContent = '03 · HS_MATERIAL_PROOF';
    var mpSeal = document.createElement('span');
    mpSeal.className = 'sv-mto-float__pill';
    mpSeal.setAttribute('data-sv-float-lab-id', '');
    mpHead.appendChild(mpKick);
    mpHead.appendChild(mpSeal);

    var mpSummary = document.createElement('p');
    mpSummary.className = 'sv-mto-float__meta-text';
    mpSummary.setAttribute('data-sv-float-mat-summary', '');

    var mpLabLink = null;
    if (authorityMode === 'studio_full') {
      mpLabLink = document.createElement('a');
      mpLabLink.className = 'sv-mto-float__lab-link';
      mpLabLink.setAttribute('data-sv-float-lab-link', '');
      mpLabLink.target = '_blank';
      mpLabLink.rel = 'noopener';
      mpLabLink.textContent = 'Inspect CNAS / PONY Lab Report Archive ↗';
    }

    var boundaries = document.createElement('div');
    boundaries.className = 'sv-mto-float__boundaries';
    boundaries.setAttribute('data-sv-float-boundaries', '');

    var appBox = document.createElement('div');
    appBox.className = 'sv-mto-float__boundary-box sv-mto-float__boundary-box--approved';
    var appH = document.createElement('h4');
    appH.className = 'sv-mto-float__boundary-title';
    appH.textContent = 'Approved Scope';
    var appList = document.createElement('ul');
    appList.className = 'sv-mto-float__list';
    appBox.appendChild(appH);
    appBox.appendChild(appList);

    var decBox = document.createElement('div');
    decBox.className = 'sv-mto-float__boundary-box';
    var decH = document.createElement('h4');
    decH.className = 'sv-mto-float__boundary-title';
    decH.textContent = 'Declined Boundaries';
    var decList = document.createElement('ul');
    decList.className = 'sv-mto-float__list';
    decBox.appendChild(decH);
    decBox.appendChild(decList);

    boundaries.appendChild(appBox);
    boundaries.appendChild(decBox);

    cardProof.appendChild(mpHead);
    cardProof.appendChild(mpSummary);
    if (mpLabLink) cardProof.appendChild(mpLabLink);
    cardProof.appendChild(boundaries);
    cabinScroll.appendChild(cardProof);

    /* ---- Authority-Gated Section: studio_full ONLY (NEVER embedded in home_preview!) ---- */
    var trackABox = null;
    var addRoutineBtn = null;
    var routineMsgEl = null;
    var formEl = null;
    var emailInput = null;
    var qtyInput = null;
    var notesInput = null;
    var hpInput = null;
    var submitBtn = null;
    var receiptEl = null;
    var receiptCodeEl = null;
    var receiptMsgEl = null;
    var formAlertEl = null;
    var trackInput = null;
    var trackBtn = null;
    var statusCard = null;
    var statusBadgeEl = null;
    var statusSummaryEl = null;
    var statusHoldEl = null;

    if (authorityMode === 'studio_full') {
      // Track A Routine Box Handoff
      trackABox = document.createElement('section');
      trackABox.className = 'sv-mto-float__card';
      trackABox.setAttribute('data-sv-float-track-a', '');
      var taTitle = document.createElement('h3');
      taTitle.className = 'sv-mto-float__card-title';
      appendBrandRichText(taTitle, ['Express Studio · 48h Laser Craft (Ships in ', { brand: 'Bundle' }, ')']);
      addRoutineBtn = document.createElement('button');
      addRoutineBtn.type = 'button';
      addRoutineBtn.className = 'sv-mto-float__cta-ghost';
      addRoutineBtn.setAttribute('data-sv-float-add-routine', '');
      addRoutineBtn.textContent = 'Add to Routine Box (Ships Together in 1 DDP Parcel)';
      routineMsgEl = document.createElement('p');
      routineMsgEl.className = 'sv-mto-float__meta-text';
      routineMsgEl.setAttribute('data-sv-float-routine-msg', '');
      routineMsgEl.setAttribute('aria-live', 'polite');
      routineMsgEl.hidden = true;
      trackABox.appendChild(taTitle);
      trackABox.appendChild(addRoutineBtn);
      trackABox.appendChild(routineMsgEl);
      cabinScroll.appendChild(trackABox);

      // Track B / Universal $0 72h Request Form
      var cardForm = document.createElement('section');
      cardForm.className = 'sv-mto-float__card';
      formEl = document.createElement('form');
      formEl.setAttribute('data-sv-float-form', '');
      formEl.noValidate = true;

      var fTitle = document.createElement('h3');
      fTitle.className = 'sv-mto-float__card-title';
      fTitle.textContent = '72h Engineering Feasibility Request ($0 Charged Now)';
      var fDesc = document.createElement('p');
      fDesc.className = 'sv-mto-float__meta-text';
      fDesc.textContent = 'Human review by Dongguan engineers · Outcomes: Feasible & Quoted / Adjustment Needed / Declined ($0).';

      var fRow = document.createElement('div');
      fRow.className = 'sv-mto-float__form-grid';
      var eField = document.createElement('label');
      eField.className = 'sv-mto-float__field';
      var eLbl = document.createElement('span');
      eLbl.className = 'sv-mto-float__field-row';
      eLbl.textContent = 'Email for Spec & Quote';
      emailInput = document.createElement('input');
      emailInput.type = 'email';
      emailInput.required = true;
      emailInput.className = 'sv-mto-float__input';
      emailInput.setAttribute('data-sv-float-email', '');
      emailInput.placeholder = 'name@example.com';
      eField.appendChild(eLbl);
      eField.appendChild(emailInput);

      var qField = document.createElement('label');
      qField.className = 'sv-mto-float__field';
      var qLbl = document.createElement('span');
      qLbl.className = 'sv-mto-float__field-row';
      qLbl.textContent = 'Qty';
      qtyInput = document.createElement('input');
      qtyInput.type = 'number';
      qtyInput.min = '1';
      qtyInput.max = '50';
      qtyInput.value = '1';
      qtyInput.className = 'sv-mto-float__input';
      qtyInput.setAttribute('data-sv-float-qty', '');
      qField.appendChild(qLbl);
      qField.appendChild(qtyInput);
      fRow.appendChild(eField);
      fRow.appendChild(qField);

      var nField = document.createElement('label');
      nField.className = 'sv-mto-float__field';
      var nLbl = document.createElement('span');
      nLbl.className = 'sv-mto-float__field-row';
      nLbl.textContent = 'Engineering & Placement Notes';
      notesInput = document.createElement('textarea');
      notesInput.rows = 2;
      notesInput.className = 'sv-mto-float__textarea';
      notesInput.setAttribute('data-sv-float-notes', '');
      notesInput.placeholder = 'Alcove clearance, finish notes...';
      nField.appendChild(nLbl);
      nField.appendChild(notesInput);

      hpInput = document.createElement('input');
      hpInput.type = 'text';
      hpInput.name = 'hp';
      hpInput.tabIndex = -1;
      hpInput.className = 'sv-mto-float__hp';
      hpInput.setAttribute('aria-hidden', 'true');

      submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.className = 'sv-mto-float__z1-btn';
      submitBtn.setAttribute('data-sv-zone', 'Z1');
      submitBtn.setAttribute('data-sv-intensity', 'I0');
      submitBtn.setAttribute('data-sv-float-submit', '');
      submitBtn.textContent = 'Submit Customization Request ($0 Now · 72h Review)';

      formAlertEl = document.createElement('p');
      formAlertEl.className = 'sv-mto-float__alert';
      formAlertEl.setAttribute('data-sv-float-form-alert', '');
      formAlertEl.setAttribute('role', 'alert');
      formAlertEl.hidden = true;

      receiptEl = document.createElement('div');
      receiptEl.className = 'sv-mto-float__receipt';
      receiptEl.setAttribute('data-sv-float-receipt', '');
      receiptEl.setAttribute('role', 'status');
      receiptEl.setAttribute('aria-live', 'polite');
      receiptEl.hidden = true;
      receiptCodeEl = document.createElement('strong');
      receiptCodeEl.className = 'sv-mto-float__receipt-code';
      receiptCodeEl.setAttribute('data-sv-float-receipt-code', '');
      receiptMsgEl = document.createElement('p');
      receiptMsgEl.className = 'sv-mto-float__meta-text';
      receiptEl.appendChild(receiptCodeEl);
      receiptEl.appendChild(receiptMsgEl);

      formEl.appendChild(fTitle);
      formEl.appendChild(fDesc);
      formEl.appendChild(fRow);
      formEl.appendChild(nField);
      formEl.appendChild(hpInput);
      formEl.appendChild(submitBtn);
      formEl.appendChild(formAlertEl);
      formEl.appendChild(receiptEl);
      cardForm.appendChild(formEl);
      cabinScroll.appendChild(cardForm);

      // SV-XXXX-XXXX 3-Way Status Tracker (dynamic hold_hours; hidden when absent)
      var cardTrack = document.createElement('section');
      cardTrack.className = 'sv-mto-float__card';
      cardTrack.setAttribute('data-sv-float-tracker', '');
      var trTitle = document.createElement('h3');
      trTitle.className = 'sv-mto-float__card-title';
      trTitle.textContent = 'Track Request Status (SV-XXXX-XXXX)';
      var trRow = document.createElement('div');
      trRow.className = 'sv-mto-float__tracker-row';
      trackInput = document.createElement('input');
      trackInput.type = 'text';
      trackInput.className = 'sv-mto-float__input';
      trackInput.setAttribute('data-sv-float-track-input', '');
      trackInput.placeholder = 'SV-XXXX-XXXX';
      trackBtn = document.createElement('button');
      trackBtn.type = 'button';
      trackBtn.className = 'sv-mto-float__cta-ghost';
      trackBtn.setAttribute('data-sv-float-track-btn', '');
      trackBtn.textContent = 'Check Status';
      trRow.appendChild(trackInput);
      trRow.appendChild(trackBtn);

      statusCard = document.createElement('div');
      statusCard.className = 'sv-mto-float__receipt';
      statusCard.setAttribute('data-sv-float-status-card', '');
      statusCard.hidden = true;
      statusBadgeEl = document.createElement('strong');
      statusBadgeEl.setAttribute('data-sv-float-status-badge', '');
      statusSummaryEl = document.createElement('p');
      statusSummaryEl.className = 'sv-mto-float__meta-text';
      statusSummaryEl.setAttribute('data-sv-float-status-summary', '');
      statusHoldEl = document.createElement('p');
      statusHoldEl.className = 'sv-mto-float__meta-text';
      statusHoldEl.setAttribute('data-sv-float-status-hold', '');
      statusHoldEl.hidden = true;
      statusCard.appendChild(statusBadgeEl);
      statusCard.appendChild(statusSummaryEl);
      statusCard.appendChild(statusHoldEl);

      cardTrack.appendChild(trTitle);
      cardTrack.appendChild(trRow);
      cardTrack.appendChild(statusCard);
      cabinScroll.appendChild(cardTrack);
    }

    /* ---- Footer CTA ---- */
    var footer = document.createElement('footer');
    footer.className = 'sv-mto-float__footer';
    var homeZeroCta = null;
    if (authorityMode === 'home_preview') {
      homeZeroCta = document.createElement('a');
      homeZeroCta.className = 'sv-mto-float__cta-primary';
      homeZeroCta.setAttribute('data-sv-float-cta', 'zero-reset');
      appendBrandRichText(homeZeroCta, ['Continue in ', { brand: 'MTO' }, ' Studio (Zero Reset) →']);
      homeZeroCta.addEventListener('click', function (ev) {
        var cur = mtoSelection;
        var nextHref = buildMtoZeroResetUrl(cur, opts.routeMtoBase || '/pages/mto');
        homeZeroCta.href = nextHref;
        try {
          global.sessionStorage.setItem(MTO_HANDOFF_KEY, JSON.stringify({
            slot: (cur.item && cur.item.sku) || cur.sku,
            engrave: (cur.draftSpec && cur.draftSpec.engraveText) || '',
            dim_w: cur.draftSpec && cur.draftSpec.wCm,
            dim_d: cur.draftSpec && cur.draftSpec.dCm,
            dim_h: cur.draftSpec && cur.draftSpec.hCm,
            unit: (cur.draftSpec && cur.draftSpec.unit) || 'cm',
            zero_reset: 1,
            market: cur.market,
            ts: Date.now()
          }));
        } catch (_) {}
        if (typeof opts.onZeroResetCta === 'function') {
          opts.onZeroResetCta(nextHref, cur, ev);
        }
      });
      footer.appendChild(homeZeroCta);
    } else {
      var studioFootNote = document.createElement('p');
      studioFootNote.className = 'sv-mto-float__meta-text';
      studioFootNote.textContent = 'Press Esc or click backdrop anytime to return cleanly to the main studio spine.';
      footer.appendChild(studioFootNote);
    }

    cabin.appendChild(cabinScroll);
    cabin.appendChild(footer);

    body.appendChild(stagePane);
    body.appendChild(cabin);
    rootEl.appendChild(body);

    var session = {
      authorityMode: authorityMode,
      rootEl: rootEl,
      portal: mtoFloatPortal,
      stageHandle: null,
      sfx3Handle: null,
      unsub: null,
      onClose: opts.onClose,
      syncTimingsMs: [],
      lastSyncLatencyMs: 0,
      lastAckResult: null,
      lastIdemKey: '',
      lastSubmitTs: 0,
      engraveBlocked: false,
      smartModelSlot: MTO_SMART_SLOT,
      _lastSlotKey: '',
      _lastEngKey: '',
      _lastDimKey: '',
      _lastProofKey: ''
    };
    mtoFloatSession = session;

    function recordSyncLatency(ms, tag) {
      var r = Math.max(0.1, Math.round(ms * 100) / 100);
      session.lastSyncLatencyMs = r;
      session.syncTimingsMs.push({ tag: tag, ms: r });
    }

    function fillList(ul, arr) {
      var fg = document.createDocumentFragment();
      (arr || []).forEach(function (txt) {
        var li = document.createElement('li');
        li.textContent = String(txt || '');
        fg.appendChild(li);
      });
      ul.replaceChildren(fg);
    }

    function syncStageVisuals(snap, focusAnchorKey) {
      var h = session.stageHandle;
      if (!h || !snap || !snap.item) return;
      var item = snap.item;
      var draft = snap.draftSpec || {};
      var slotKey = snap.index + ':' + item.sku;
      if (session._lastSlotKey !== slotKey) {
        session._lastSlotKey = slotKey;
        if (typeof h.updateSlotItems === 'function') {
          h.updateSlotItems(snap.slots, snap.index);
        }
        session._lastEngKey = '';
        session._lastDimKey = '';
        session._lastProofKey = '';
      }
      var engKey = item.sku + '|' + (draft.engraveText || '') + '|' + (session.engraveBlocked ? '1' : '0');
      if (session._lastEngKey !== engKey && typeof h.setMtoEngravePreview === 'function') {
        session._lastEngKey = engKey;
        h.setMtoEngravePreview(draft.engraveText || '', item, { blocked: session.engraveBlocked, focus: false });
      }
      var dimKey = item.sku + '|' + draft.wCm + '|' + draft.dCm + '|' + draft.hCm + '|' + (draft.unit || 'cm');
      if (session._lastDimKey !== dimKey && typeof h.setMtoDimensionPreview === 'function') {
        session._lastDimKey = dimKey;
        h.setMtoDimensionPreview({
          wCm: draft.wCm,
          dCm: draft.dCm,
          hCm: draft.hCm,
          unit: draft.unit || 'cm',
          itemMeta: item,
          visible: true,
          focus: false
        });
      }
      var proofActive = snap.activeAnchor === 'HS_MATERIAL_PROOF';
      var proofKey = item.sku + '|' + (proofActive ? '1' : '0');
      if (session._lastProofKey !== proofKey && typeof h.setMtoMaterialProofHighlight === 'function') {
        session._lastProofKey = proofKey;
        h.setMtoMaterialProofHighlight(proofActive, item.materialProof, {
          market: snap.market,
          focus: false
        });
      }
      if (focusAnchorKey && typeof h.focusAnchor === 'function') {
        h.focusAnchor(focusAnchorKey);
      }
    }

    function renderOverlay(snap) {
      if (!snap || !snap.item) return;
      var t0 = performance.now();
      var item = snap.item;
      var draft = snap.draftSpec || {};
      var unit = draft.unit === 'in' ? 'in' : 'cm';

      titleEl.textContent = item.sku + ' · ' + item.title;

      // Update 4 satellite tabs
      satBtns.forEach(function (btn, idx) {
        var sl = snap.slots[idx];
        btn.setAttribute('aria-selected', idx === snap.index ? 'true' : 'false');
        if (!sl) { btn.hidden = true; return; }
        btn.hidden = false;
        btn.setAttribute('data-sv-sku', sl.sku);
        var cEl = document.createElement('span');
        cEl.className = 'sv-mto-float__sat-code';
        cEl.textContent = '0' + (idx + 1) + ' · ' + sl.sku;
        var nEl = document.createElement('span');
        nEl.className = 'sv-mto-float__sat-name';
        nEl.textContent = sl.shortLabel || sl.title;
        btn.replaceChildren(cEl, nEl);
      });

      // Cold image fallback if WebGL not mounted yet
      if (!session.stageHandle) {
        renderColdImage(viewport, item.coldImage || resolveMtoColdUrl(item.coldImageKey || 'stage'), item.title);
      }

      // Card 01: Engrave
      var eng = item.engraveSpec || { maxChars: 20, zone: '', placeholder: '' };
      engZoneDesc.textContent = eng.zone || '';
      engInput.maxLength = Number(eng.maxChars || 20) + 12; // allow typing so Defense #4 / length alert surfaces cleanly
      engInput.placeholder = eng.placeholder || 'e.g. A. CHEN / 07:30';
      if (engInput.value !== (draft.engraveText || '') && document.activeElement !== engInput) {
        engInput.value = draft.engraveText || '';
      }
      engCount.textContent = String((engInput.value || '').length) + ' / ' + String(eng.maxChars || 20);

      // Card 02: Dimensions
      unitBtnCm.setAttribute('aria-pressed', unit === 'cm' ? 'true' : 'false');
      unitBtnIn.setAttribute('aria-pressed', unit === 'in' ? 'true' : 'false');
      var dim = item.dimSpecCm || { minCm: { w: 8, d: 8, h: 10 }, maxCm: { w: 60, d: 40, h: 100 }, presets: [] };
      var axes = [
        { ui: axisW, key: 'w', name: 'W', min: dim.minCm.w, max: dim.maxCm.w, val: draft.wCm },
        { ui: axisD, key: 'd', name: 'D', min: dim.minCm.d, max: dim.maxCm.d, val: draft.dCm },
        { ui: axisH, key: 'h', name: 'H', min: dim.minCm.h, max: dim.maxCm.h, val: draft.hCm }
      ];
      axes.forEach(function (ax) {
        var dMin = mtoFormatUnit(ax.min, unit);
        var dMax = mtoFormatUnit(ax.max, unit);
        var dVal = mtoFormatUnit(ax.val, unit);
        ax.ui.lbl.textContent = ax.name + ' (' + unit + ')';
        ax.ui.range.min = String(dMin);
        ax.ui.range.max = String(dMax);
        ax.ui.range.value = String(dVal);
        ax.ui.num.min = String(dMin);
        ax.ui.num.max = String(dMax);
        if (document.activeElement !== ax.ui.num) ax.ui.num.value = String(dVal);
      });
      dimBoundsLine.textContent = 'Envelope: W ' + mtoFormatUnit(dim.minCm.w, unit) + '–' + mtoFormatUnit(dim.maxCm.w, unit)
        + ' × D ' + mtoFormatUnit(dim.minCm.d, unit) + '–' + mtoFormatUnit(dim.maxCm.d, unit)
        + ' × H ' + mtoFormatUnit(dim.minCm.h, unit) + '–' + mtoFormatUnit(dim.maxCm.h, unit) + ' ' + unit;

      var pFrag = document.createDocumentFragment();
      (dim.presets || []).forEach(function (pr) {
        var pb = document.createElement('button');
        pb.type = 'button';
        pb.className = 'sv-mto-float__preset-btn';
        pb.setAttribute('data-sv-float-preset', pr.id);
        pb.setAttribute('aria-pressed', draft.presetId === pr.id ? 'true' : 'false');
        pb.textContent = pr.label;
        pb.addEventListener('click', function () {
          var pt0 = performance.now();
          dimAlert.hidden = true;
          var next = setMtoActiveProduct(snap.index, { wCm: pr.w, dCm: pr.d, hCm: pr.h, presetId: pr.id });
          syncStageVisuals(next, 'HS_FOOTPRINT_DIM');
          recordSyncLatency(performance.now() - pt0, 'preset_click');
        });
        pFrag.appendChild(pb);
      });
      presetsWrap.replaceChildren(pFrag);

      // Card 03: Material Proof & Approved vs Declined
      var mp = item.materialProof || {};
      mpSeal.textContent = mp.reportId || 'PENDING-72H';
      mpSummary.textContent = mp.summary || '';
      if (mpLabLink) {
        mpLabLink.href = (cat && typeof cat.resolveLabArchiveUrl === 'function')
          ? cat.resolveLabArchiveUrl(item, snap.market)
          : (mtoMarketPrefix(snap.market) + '/pages/quality-lab-reports');
      }
      fillList(appList, item.approvedScope || []);
      var decs = (item.declinedBoundaries || []).slice();
      if (cat && typeof cat.getBlockedRules === 'function') {
        cat.getBlockedRules(snap.market).slice(0, 2).forEach(function (r) { decs.push(r.label); });
      }
      fillList(decList, decs);

      // Highlight active anchor card & boundaries
      [cardEngrave, cardDim, cardProof].forEach(function (c) {
        var ak = c.getAttribute('data-sv-float-anchor');
        c.setAttribute('data-active', snap.activeAnchor === ak ? 'true' : 'false');
      });
      boundaries.setAttribute('data-active', snap.activeAnchor ? 'true' : 'false');

      // Authority-specific updates
      if (homeZeroCta) {
        homeZeroCta.href = buildMtoZeroResetUrl(snap, opts.routeMtoBase || '/pages/mto');
      }
      if (trackABox) {
        trackABox.hidden = item.track !== 'mto_express';
      }

      syncStageVisuals(snap, '');
      recordSyncLatency(performance.now() - t0, 'render_overlay');
    }

    /* ---- Forward Sync Listeners ---- */
    engInput.addEventListener('input', function () {
      var t0 = performance.now();
      var snap = mtoSelection;
      var item = snap.item;
      var raw = engInput.value || '';
      engCount.textContent = String(raw.length) + ' / ' + String((item && item.engraveSpec && item.engraveSpec.maxChars) || 20);
      var chk = (cat && typeof cat.checkEngraveCompliance === 'function')
        ? cat.checkEngraveCompliance(raw, item && item.engraveSpec)
        : { ok: true, sanitized: raw };
      session.engraveBlocked = !chk.ok;
      if (!chk.ok) {
        engAlert.textContent = chk.message;
        engAlert.hidden = false;
        session._lastEngKey = (item ? item.sku : '') + '|' + raw + '|1';
        if (session.stageHandle && typeof session.stageHandle.setMtoEngravePreview === 'function') {
          session.stageHandle.setMtoEngravePreview(raw, item, { blocked: true, reasonCode: chk.reason_code, focus: true });
        }
      } else {
        engAlert.hidden = true;
        // Fast-path partial sync: update active draftSpec, CTA Zero-Reset href, and 3D CanvasTexture directly (skip full overlay DOM rebuild)
        mtoSelection.draftSpec = Object.assign({}, mtoSelection.draftSpec, { engraveText: chk.sanitized });
        mtoSelection.updatedAt = Date.now();
        if (homeZeroCta) {
          homeZeroCta.href = buildMtoZeroResetUrl(mtoSelection, opts.routeMtoBase || '/pages/mto');
        }
        session._lastEngKey = (item ? item.sku : '') + '|' + chk.sanitized + '|0';
        if (session.stageHandle && typeof session.stageHandle.setMtoEngravePreview === 'function') {
          session.stageHandle.setMtoEngravePreview(chk.sanitized, item, { blocked: false, focus: true });
        }
        // Keep background studio listeners synchronized without re-entering renderOverlay
        var nextSnap = Object.assign({}, mtoSelection, { draftSpec: Object.assign({}, mtoSelection.draftSpec) });
        mtoListeners.slice().forEach(function (fn) {
          if (fn === renderOverlay) return;
          try { fn(nextSnap); } catch (_) {}
        });
        try {
          global.dispatchEvent(new CustomEvent('sv:mto:selection', { detail: nextSnap }));
        } catch (_) {}
      }
      recordSyncLatency(performance.now() - t0, 'forward_engrave');
    });

    function onUnitClick(nextUnit) {
      var t0 = performance.now();
      var next = setMtoActiveProduct(mtoSelection.index, { unit: nextUnit });
      syncStageVisuals(next, 'HS_FOOTPRINT_DIM');
      recordSyncLatency(performance.now() - t0, 'unit_toggle');
    }
    unitBtnCm.addEventListener('click', function () { onUnitClick('cm'); });
    unitBtnIn.addEventListener('click', function () { onUnitClick('in'); });

    function applyAxisValue(axisKey, rawDisplayVal, isFinalCommit) {
      var t0 = performance.now();
      var snap = mtoSelection;
      var item = snap.item;
      if (!item || !item.dimSpecCm) return;
      var unit = snap.draftSpec.unit === 'in' ? 'in' : 'cm';
      var cmVal = mtoToCm(rawDisplayVal, unit);
      var minV = item.dimSpecCm.minCm[axisKey];
      var maxV = item.dimSpecCm.maxCm[axisKey];
      var oob = cmVal < minV || cmVal > maxV;
      var clamped = Math.max(minV, Math.min(maxV, cmVal));
      if (oob) {
        dimAlert.textContent = 'Out-of-bounds ' + axisKey.toUpperCase() + ' value clamped to approved envelope ('
          + mtoFormatUnit(minV, unit) + '–' + mtoFormatUnit(maxV, unit) + ' ' + unit + ').';
        dimAlert.hidden = false;
        if (session.stageHandle && typeof session.stageHandle.setMtoDimensionPreview === 'function') {
          session.stageHandle.setMtoDimensionPreview({
            wCm: axisKey === 'w' ? cmVal : snap.draftSpec.wCm,
            dCm: axisKey === 'd' ? cmVal : snap.draftSpec.dCm,
            hCm: axisKey === 'h' ? cmVal : snap.draftSpec.hCm,
            unit: unit,
            itemMeta: item,
            outOfBounds: true,
            visible: true,
            focus: true
          });
        }
        if (isFinalCommit) {
          var patchOob = { presetId: '' };
          patchOob[axisKey + 'Cm'] = clamped;
          var nextC = setMtoActiveProduct(snap.index, patchOob);
          syncStageVisuals(nextC, 'HS_FOOTPRINT_DIM');
        }
      } else {
        dimAlert.hidden = true;
        var patch = { presetId: '' };
        patch[axisKey + 'Cm'] = clamped;
        var nextOk = setMtoActiveProduct(snap.index, patch);
        syncStageVisuals(nextOk, 'HS_FOOTPRINT_DIM');
      }
      recordSyncLatency(performance.now() - t0, 'forward_dim_' + axisKey);
    }

    [['w', axisW], ['d', axisD], ['h', axisH]].forEach(function (pair) {
      var k = pair[0];
      var ui = pair[1];
      ui.range.addEventListener('input', function () {
        ui.num.value = ui.range.value;
        applyAxisValue(k, ui.range.value, false);
      });
      ui.num.addEventListener('change', function () {
        applyAxisValue(k, ui.num.value, true);
      });
    });

    cardProof.addEventListener('click', function () {
      var snap = mtoSelection;
      registry.mto.setActiveAnchor('HS_MATERIAL_PROOF');
      if (session.stageHandle && typeof session.stageHandle.setMtoMaterialProofHighlight === 'function') {
        session.stageHandle.setMtoMaterialProofHighlight(true, snap.item && snap.item.materialProof, { market: snap.market, focus: true });
      }
    });

    /* ---- studio_full Actions (Track A Routine Box, Track B Z1 Submit + 3-Click Idempotency + Dual-Mount SFX-3, SV-XXXX-XXXX Tracker) ---- */
    if (addRoutineBtn) {
      addRoutineBtn.addEventListener('click', function () {
        var snap = mtoSelection;
        if (!snap.item || snap.item.track !== 'mto_express') return;
        if (session.engraveBlocked) {
          routineMsgEl.textContent = 'Please resolve the Defense #4 engraving redline before adding to Routine Box.';
          routineMsgEl.hidden = false;
          return;
        }
        var routineSku = snap.item.routineSkuId || 'p5-anchor-tumbler';
        try {
          var raw = global.localStorage.getItem(MTO_ROUTINE_KEY);
          var parsed = raw ? JSON.parse(raw) : { version: 1, market: snap.market, sourceScene: 'mto-spatial-float', bays: [null, null, null, null, null, null] };
          if (!Array.isArray(parsed.bays) || parsed.bays.length !== 6) parsed.bays = [null, null, null, null, null, null];
          var emptyIdx = parsed.bays.indexOf(null);
          parsed.bays[emptyIdx >= 0 ? emptyIdx : 5] = routineSku;
          parsed.engravingText = snap.draftSpec.engraveText || '';
          parsed.mtoExpressSku = snap.item.sku;
          parsed.updatedAt = Date.now();
          global.localStorage.setItem(MTO_ROUTINE_KEY, JSON.stringify(parsed));
        } catch (_) {}
        routineMsgEl.textContent = 'Saved ' + snap.item.title + (snap.draftSpec.engraveText ? (' ("' + snap.draftSpec.engraveText + '")') : '') + ' to Routine Box draft (sv_routine_draft_v1).';
        routineMsgEl.hidden = false;
      });
    }

    if (formEl) {
      formEl.addEventListener('submit', function (ev) {
        ev.preventDefault();
        formAlertEl.hidden = true;
        var snap = mtoSelection;
        var item = snap.item;
        if (!item) return;

        var email = String((emailInput && emailInput.value) || '').trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
          formAlertEl.textContent = 'Please enter a valid email address for our Dongguan engineering review.';
          formAlertEl.hidden = false;
          if (emailInput) emailInput.focus();
          return;
        }
        var notes = String((notesInput && notesInput.value) || '').trim();
        var comp = (cat && typeof cat.checkMtoCompliance === 'function')
          ? cat.checkMtoCompliance({
              sku: item.sku,
              engraveText: (engInput && engInput.value) || snap.draftSpec.engraveText || '',
              engraveSpec: item.engraveSpec,
              notes: notes,
              market: snap.market
            })
          : { allowed: true };
        if (!comp.allowed) {
          formAlertEl.textContent = 'Compliance Pre-Screen Block (' + comp.reason_code + '): ' + comp.label + ' ($0 charged).';
          formAlertEl.hidden = false;
          return;
        }

        // 3-click idempotency guard (2500ms dedupe window; Z1 I0 0ms async dispatch)
        var nowMs = Date.now();
        var summary = item.sku + ' · ' + item.title
          + ' | Size: ' + snap.draftSpec.wCm + 'x' + snap.draftSpec.dCm + 'x' + snap.draftSpec.hCm + ' cm'
          + (snap.draftSpec.engraveText ? (' | Engraving: ' + snap.draftSpec.engraveText) : '')
          + (notes ? (' | Notes: ' + notes) : '');
        var idemKey = 'mto:' + item.sku + ':' + email + ':' + summary.length;
        if (session.lastIdemKey === idemKey && (nowMs - session.lastSubmitTs) < 2500) {
          return;
        }
        session.lastIdemKey = idemKey;
        session.lastSubmitTs = nowMs;
        if (submitBtn) submitBtn.disabled = true;

        registry.mto.submitRequest({
          kind: 'customize',
          handle: item.handle,
          category: item.track,
          qty: Math.max(1, Math.min(50, parseInt((qtyInput && qtyInput.value) || '1', 10) || 1)),
          text: summary,
          email: email,
          market: snap.market.toUpperCase(),
          hp: String((hpInput && hpInput.value) || ''),
          idem: idemKey + ':' + Math.floor(nowMs / 10000)
        }).then(function (res) {
          if (submitBtn) submitBtn.disabled = false;
          if (res && res.ok && res.code) {
            receiptCodeEl.textContent = res.code;
            receiptMsgEl.textContent = 'Pending Feasibility Review ($0 charged). Dongguan engineers review within 72h.';
            receiptEl.hidden = false;
            if (trackInput) trackInput.value = res.code;
            if (session.sfx3Handle && typeof session.sfx3Handle.triggerBlueprintAck === 'function') {
              session.lastAckResult = session.sfx3Handle.triggerBlueprintAck({
                stageHandle: session.stageHandle,
                spineEl: spineEl,
                spineLowerEl: opts.externalSpineEl || null
              });
            }
          } else {
            formAlertEl.textContent = 'Unable to reach engineering review service right now ($0 charged). Please retry.';
            formAlertEl.hidden = false;
          }
        });
      });
    }

    function renderFloatStatus(data) {
      if (!statusCard) return;
      statusCard.hidden = false;
      if (!data || !data.ok) {
        statusBadgeEl.textContent = 'Not Found';
        statusSummaryEl.textContent = 'No matching SV-XXXX-XXXX request found.';
        statusHoldEl.textContent = '';
        statusHoldEl.hidden = true;
        return;
      }
      var badge = 'Pending Feasibility Review ($0)';
      if (data.status === 'list_sent' || data.status === 'confirmed' || data.status === 'paid') badge = 'Feasible & Quoted';
      else if (data.status === 'archived') badge = 'Adjustment Needed';
      else if (data.status === 'declined' || data.status === 'declined_by_user' || data.status === 'cancelled') badge = 'Declined · $0 Charged';
      statusBadgeEl.textContent = (data.code || '') + ' · ' + badge;
      statusSummaryEl.textContent = data.summary || ('Status: ' + data.status);
      if (typeof data.hold_hours === 'number' && data.hold_hours > 0) {
        statusHoldEl.textContent = 'Quote Hold Window: ' + data.hold_hours + ' hours.';
        statusHoldEl.hidden = false;
      } else {
        statusHoldEl.textContent = '';
        statusHoldEl.hidden = true;
      }
    }

    if (trackBtn && trackInput) {
      trackBtn.addEventListener('click', function () {
        var code = String(trackInput.value || '').trim().toUpperCase();
        if (!code) return;
        registry.mto.fetchStatus({ code: code }).then(renderFloatStatus);
      });
    }

    session.renderStatus = renderFloatStatus;

    // Register & open via SVRootPortal (zero scroll jump, background inert, Esc/backdrop focus restore)
    if (mtoFloatPortal) {
      mtoFloatPortal.registerSlot('mto-float-3d', rootEl);
      mtoFloatPortal.open('mto-float-3d', opts.triggerEl || document.activeElement);
    } else {
      document.body.appendChild(rootEl);
    }

    renderOverlay(initSnap);
    session.unsub = registry.mto.subscribe(renderOverlay);

    // Promote Hot 3D 1+4 Calibration Stage on next animation frame so portal open INP stays <= 200ms
    var lodChoice = (global.innerWidth || 1280) >= 768 ? 'lod0' : 'lod1';
    var stagePromise = new Promise(function (resolve) {
      var launch = function () {
        if (mtoFloatSession !== session) { resolve(null); return; }
        registry.mto.mountHot(viewport, 'v1c', {
          lod: lodChoice,
          slotItems: initSnap.slots,
          centerIdx: initSnap.index,
          showHotspots: true,
          timeoutMs: typeof opts.timeoutMs === 'number' ? opts.timeoutMs : 3000,
          mtoProfileUrl: opts.profileUrlOverride || getHostDataset().sfx3MtoProfile || '',
          onMtoSlotSelect: function (slotIdx) {
            var st0 = performance.now();
            setMtoActiveProduct(slotIdx);
            recordSyncLatency(performance.now() - st0, '3d_satellite_click');
          },
          onMtoHotspotSelect: function (anchorKey) {
            var ht0 = performance.now();
            registry.mto.setActiveAnchor(anchorKey);
            var targetCard = rootEl.querySelector('[data-sv-float-anchor="' + anchorKey + '"]');
            if (targetCard && typeof targetCard.scrollIntoView === 'function') {
              try { targetCard.scrollIntoView({ behavior: getFlags().noMotion ? 'auto' : 'smooth', block: 'nearest' }); } catch (_) {}
            }
            recordSyncLatency(performance.now() - ht0, 'reverse_hotspot_' + anchorKey);
          },
          onWebglLost: function () {
            if (session.sfx3Handle && typeof session.sfx3Handle.notifyWebglContextLost === 'function') {
              session.sfx3Handle.notifyWebglContextLost();
            }
            stageStatus.textContent = 'WebGL paused — silently restored Cold 2D studio preview.';
          }
        }).then(function (h) {
          if (mtoFloatSession !== session) {
            if (h && typeof h.dispose === 'function') h.dispose();
            resolve(null);
            return;
          }
          if (h && h.mode === 'hot') {
            session.stageHandle = h;
            session._lastSlotKey = mtoSelection.index + ':' + ((mtoSelection.item && mtoSelection.item.sku) || '');
            viewport.setAttribute('data-sv-webgl', '1');
            stageStatus.textContent = '1+4 Calibration Stage active (bbox.min.y = 0.0000m). Drag to orbit or tap 01–03 anchors.';
            syncStageVisuals(mtoSelection, '');
            if (SV.sfx3 && typeof SV.sfx3.bindStage === 'function') {
              var prefetchedProfile = (!opts.profileUrlOverride && typeof h.getMtoProfile === 'function') ? h.getMtoProfile() : null;
              session.sfx3Handle = SV.sfx3.bindStage({
                hostEl: viewport,
                stageHandle: h,
                inlineProfile: prefetchedProfile || undefined,
                profileUrl: opts.profileUrlOverride || getHostDataset().sfx3MtoProfile || '',
                expectedModelSha256: P1_MTO_STAGE_SHA256,
                availableMountNodes: typeof h.getMountNodes === 'function' ? h.getMountNodes() : [],
                onFallback: function (info) {
                  if (info && info.fallback === 'cold_2d') {
                    if (session.stageHandle && typeof session.stageHandle.dispose === 'function') {
                      session.stageHandle.dispose();
                      session.stageHandle = null;
                    }
                    var cur = mtoSelection;
                    renderColdImage(viewport, (cur.item && cur.item.coldImage) || resolveMtoColdUrl('stage'), 'Cold 2D specimen');
                  }
                }
              });
            }
          } else {
            stageStatus.textContent = 'Cold 2D studio preview active (0 WebGL). All customizer controls remain live.';
          }
          resolve(session);
        });
      };
      if (typeof global.requestAnimationFrame === 'function') global.requestAnimationFrame(launch);
      else setTimeout(launch, 0);
    });

    session.ready = stagePromise;
    return session;
  }

  var registry = Object.freeze({
    /* ---- 1. MTO Series A L5@v02.1 (Mother + Hot Stage v02 + 5 Bespoke & 1 Proxy GLBs + 3-Tier Dynamic Slots + Unified Spatial Float + Cold 2D + Corner Card + L-A Worker) ---- */
    mto: Object.freeze({
      baselineDesignation: 'L3r2-A',
      l5Version: 'L5@v03',
      stageSha256: P1_MTO_STAGE_SHA256,
      smartModelSlot: MTO_SMART_SLOT,
      r2AssetsBase: function () { return resolveR2('assets/mto'); },
      r2ProductBase: function () { return resolveR2('product/mto'); },
      manifestUrl: function () { return resolveR2('assets/mto/MODEL_MANIFEST.json'); },
      motherUrl: function () { return resolveR2('assets/mto/SV_MOTHER_MTO_v01.glb'); },
      hotUrl: function (mode, lod) {
        var ds = getHostDataset();
        var base = MTO_MODE_FILE[String(mode || 'v1c').toLowerCase()] || MTO_MODE_FILE.v1c;
        var file = base + lodSuffix(lod) + '.glb';
        var ecoBase = String(ds.mtoEcoBase || '').replace(/\/+$/, '');
        if (ecoBase && !/r2\.dev/i.test(ecoBase)) return ecoBase + '/' + file;
        return resolveR2('assets/mto/' + file);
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
        var timeoutMs = typeof opts.timeoutMs === 'number' ? opts.timeoutMs : 6000;
        var mtoDisplayMode = opts.mtoProductDisplayMode || 'architectural_card_3d';
        return loadGlbStage().then(function (mod) {
          return mod.mountGlbStage(container, Object.assign({
            kind: 'mto',
            glbUrl: glbUrl,
            timeoutMs: timeoutMs,
            mtoProductDisplayMode: mtoDisplayMode,
            ariaLabel: 'SpaceVanta Made to Order 3D calibration stage'
          }, opts)).catch(function () {
            if (glbUrl !== fallbackLod2) {
              return mod.mountGlbStage(container, Object.assign({
                kind: 'mto',
                glbUrl: fallbackLod2,
                timeoutMs: timeoutMs,
                mtoProductDisplayMode: mtoDisplayMode,
                ariaLabel: 'SpaceVanta Made to Order 3D calibration stage (r1)'
              }, opts)).catch(function () {
                return mod.mountGlbStage(container, Object.assign({
                  kind: 'mto',
                  glbUrl: fallbackV01,
                  timeoutMs: timeoutMs,
                  mtoProductDisplayMode: mtoDisplayMode,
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
      },
      buildZeroResetUrl: buildMtoZeroResetUrl,
      openSpatialFloat: openMtoSpatialFloat,
      closeSpatialFloat: closeMtoSpatialFloat,
      getSpatialFloatState: function () {
        if (!mtoFloatSession) return { open: false, authorityMode: '', disposeHistory: mtoDisposeHistory.slice() };
        return {
          open: true,
          authorityMode: mtoFloatSession.authorityMode,
          lastSyncLatencyMs: mtoFloatSession.lastSyncLatencyMs,
          syncTimingsMs: mtoFloatSession.syncTimingsMs.slice(),
          lastAckResult: mtoFloatSession.lastAckResult,
          stageHandle: mtoFloatSession.stageHandle,
          sfx3Handle: mtoFloatSession.sfx3Handle,
          renderStatus: mtoFloatSession.renderStatus,
          disposeHistory: mtoDisposeHistory.slice(),
          smartModelSlot: MTO_SMART_SLOT
        };
      },
      getDisposeHistory: function () {
        return mtoDisposeHistory.slice();
      }
    }),

    /* ---- 2. Bundle Series B L5@v03 (732B Mother + Child_Tray_B lod0..2 + 30 Hero 3D + 6 Auto Bases incl. tasting_sachet + T1-A Cold WebP) ---- */
    bundle: Object.freeze({
      series: 'B',
      l5Version: 'L5@v03',
      patch: 'PATCH-v02.1',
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
        var entry = SCENE_R2_PATHS[sku];
        var suffix = lodSuffix(lod);
        if (entry) return resolveR2(entry.dir + '/' + entry.file + suffix + '.glb');
        var prefix = SCENE_FILE_PREFIX[sku] || (sku + '_v01');
        return resolveR2('product/' + prefix + suffix + '.glb');
      },
      hotUrlCandidates: function (sku, lod) {
        var entry = SCENE_R2_PATHS[sku];
        var suffix = lodSuffix(lod);
        var list = [];
        var pushUniq = function (u) { if (u && list.indexOf(u) === -1) list.push(u); };
        if (entry) {
          pushUniq(resolveR2(entry.dir + '/' + entry.file + suffix + '.glb'));
          pushUniq(getR2Root() + '/sv-model/' + entry.dir + '/' + entry.file + suffix + '.glb');
          pushUniq(resolveR2('product/' + entry.file + suffix + '.glb'));
          if (suffix === '') {
            pushUniq(resolveR2(entry.dir + '/' + entry.file + '_lod1.glb'));
          }
        } else {
          var prefix = SCENE_FILE_PREFIX[sku] || (sku + '_v01');
          pushUniq(resolveR2('product/' + prefix + suffix + '.glb'));
          if (suffix === '') pushUniq(resolveR2('product/' + prefix + '_lod1.glb'));
        }
        return list;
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
        var opts = options || {};
        var candidates = opts.glbUrl ? [opts.glbUrl] : registry.scene.hotUrlCandidates(skuId, opts.lod);
        return loadGlbStage().then(function (mod) {
          return mod.mountGlbStage(container, Object.assign({
            kind: 'scene',
            sku: skuId,
            glbUrl: candidates[0],
            fallbackUrls: candidates.slice(1),
            timeoutMs: opts.timeoutMs || (opts.lod === 'lod1' ? 8000 : 14000),
            initialRotX: 0.16,
            initialRotY: 0.38,
            skuId: skuId,
            isFoodSku: /choco|p5-02|matcha/i.test(String(skuId || '')),
            floatingStudio4100k: true,
            ariaLabel: 'SpaceVanta Scene 3D Product (' + skuId + ')'
          }, opts));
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
        var opts = options || {};
        var items = list.map(function (sku) {
          var cands = registry.scene.hotUrlCandidates(sku, opts.lod);
          return { sku: sku, glbUrl: cands[0], fallbackUrls: cands.slice(1) };
        });
        return loadGlbStage().then(function (mod) {
          return mod.mountGlbStage(container, Object.assign({
            kind: 'scene',
            items: items,
            timeoutMs: opts.timeoutMs || 14000,
            ariaLabel: 'SpaceVanta 3-Product 3D Showcase'
          }, opts));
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

  /**
   * Global anti-misclick single-tap model promotion helper (applicable to ALL models:
   * Bundle Cold2D, HCS Bundle Peek, HCS Scene inline 3D, Hero Bridge, MTO preview).
   * Fires ONLY on an intentional primary tap:
   *   - Primary pointer (left mouse / single touch), zero multi-touch
   *   - Pointer displacement <= maxMovePx (default 8px — never fires on scroll or 3D orbit drag)
   *   - Press duration <= maxDurationMs (default 380ms — never fires on long-press / text selection)
   *   - Window scroll drift <= 4px (never fires during inertial scroll stop)
   *   - Ignores inner buttons/links/inputs unless matched by opts.allowSelector
   *   - 300ms cooldown throttle against double-firing
   */
  function bindSafeTapPromote(el, onPromote, opts) {
    if (!el || typeof onPromote !== 'function') return function () {};
    var cfg = opts || {};
    var maxMove = typeof cfg.maxMovePx === 'number' ? cfg.maxMovePx : 8;
    var maxDur = typeof cfg.maxDurationMs === 'number' ? cfg.maxDurationMs : 380;
    var cooldownMs = typeof cfg.cooldownMs === 'number' ? cfg.cooldownMs : 300;
    var ignoreSel = cfg.ignoreSelector || 'button, a, input, select, textarea, label, [data-sv-no-promote]';
    var allowSel = cfg.allowSelector || '';

    var down = null;
    var activePointers = 0;
    var lastFireAt = 0;

    function isIgnoredTarget(target) {
      if (!target || typeof target.closest !== 'function') return false;
      if (allowSel && target.closest(allowSel)) return false;
      var hit = target.closest(ignoreSel);
      if (!hit || hit === el) return false;
      return true;
    }

    function onPointerDown(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      activePointers++;
      if (activePointers > 1) { down = null; return; }
      if (isIgnoredTarget(e.target)) { down = null; return; }
      down = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        t: performance.now(),
        scrollX: global.scrollX || 0,
        scrollY: global.scrollY || 0,
        target: e.target
      };
    }

    function onPointerCancel() {
      activePointers = Math.max(0, activePointers - 1);
      down = null;
    }

    function onPointerUp(e) {
      activePointers = Math.max(0, activePointers - 1);
      if (!down || e.pointerId !== down.id) return;
      var d = down;
      down = null;
      if (isIgnoredTarget(e.target)) return;
      var dist = Math.hypot(e.clientX - d.x, e.clientY - d.y);
      var dur = performance.now() - d.t;
      var scrollDrift = Math.hypot((global.scrollX || 0) - d.scrollX, (global.scrollY || 0) - d.scrollY);
      if (dist > maxMove || dur > maxDur || scrollDrift > 4) return;
      var now = performance.now();
      if (now - lastFireAt < cooldownMs) return;
      lastFireAt = now;
      if (typeof cfg.shouldPromote === 'function' && !cfg.shouldPromote(e, d)) return;
      onPromote(e, d.target);
    }

    function onKeyDown(e) {
      if (cfg.keyboard === false) return;
      if (e.target !== el) return;
      if (e.key === 'Enter' || e.key === ' ') {
        var now = performance.now();
        if (now - lastFireAt < cooldownMs) return;
        lastFireAt = now;
        e.preventDefault();
        onPromote(e, el);
      }
    }

    el.setAttribute('data-sv-tap-promote', 'ready');
    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerCancel);
    el.addEventListener('keydown', onKeyDown);

    return function unbind() {
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('pointercancel', onPointerCancel);
      el.removeEventListener('keydown', onKeyDown);
    };
  }

  SV.bindSafeTapPromote = bindSafeTapPromote;

  SV.models = Object.freeze({
    __version: '1.7.0',
    r2Root: getR2Root,
    resolveR2: resolveR2,
    bindSafeTapPromote: bindSafeTapPromote,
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
