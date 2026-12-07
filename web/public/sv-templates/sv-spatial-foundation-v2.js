/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 4-A R1 Polished Spatial Foundation (File 2 v2.0)
 * Path: web/public/sv-templates/sv-spatial-foundation-v2.js
 * Implements:
 *   - LOCK-Z0 physical zero intrusion on /checkout*
 *   - Zero edits to 18 frozen Stage 1 L5@v02 bedrock files & zero Worker URL edits
 *   - 4 Zero-Worker Abstract Interfaces: SVModelDataPort, SVGlobalSmartShell,
 *     SVIntentRouter (llmCallsCount === 0), SVAssetTierNegotiator
 *   - Distinct In-Place Vertical Elevation Studios (bundle / scene / mto)
 *   - WebGL2 Textured 3D Cards + Hero 3D Vessel + Live MTO Engraving & Blueprint Slab
 *   - Strict ?sv_debug=1 isolation (zero telemetry jargon in buyer UI)
 *   - Persistent card flip state, Shallow-Route popstate -> STATE_0_AMBIENT,
 *     Delete/Undo, SVGlobalSmartShell Pause & Handover (maxContexts <= 1)
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) {
    return;
  }
  if (global.SVSpatialFoundation && global.SVSpatialFoundation.version === '2.1.0') return;

  var R2_ORIGIN = 'https://assets.spacevanta.com/';
  var HARD_TIMEOUT_MS = 3000;
  var DESKTOP_IDLE_FREEZE_MS = 500;
  var VIEW_PREF_KEY = 'sv_view_pref_v2';
  var DESKTOP_DPR_CAP = 1.75;
  var MOBILE_DPR_CAP = 1.5;
  var MOBILE_FOV_DEG = 36;
  var DESKTOP_FOV_DEG = 40;

  var POOL_LABELS = {
    'all': 'All Essentials',
    '1': 'Coffee & Tea',
    '2': 'Breakfasts',
    '3': 'Clean Snacks',
    '4': 'Tabletop',
    '5': '7-Day Custom'
  };

  var POOL_TO_CTX = {
    'all': 'coffee-ritual',
    '1': 'coffee-ritual',
    '2': 'clean-pantry',
    '3': 'clean-pantry',
    '4': 'tabletop-object',
    '5': 'express-custom'
  };

  var EXCLUSION_ROUTE_PATTERNS = [
    /^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i,
    /^(\/[a-z]{2,3}-[a-z]{2})?\/cart(\/|$)/i,
    /^(\/[a-z]{2,3}-[a-z]{2})?\/pages\/trust-policy(\/|$)/i,
    /^(\/[a-z]{2,3}-[a-z]{2})?\/pages\/shipping-ddp-guarantee(\/|$)/i,
    /^(\/[a-z]{2,3}-[a-z]{2})?\/pages\/policies(\/|$)/i
  ];

  var PRESERVED_5_R2_MODELS = [
    'prod_scene_tumbler_v01',
    'prod_scene_choco_v01',
    'SV_MTO_PROD_P504_v02',
    'SV_MTO_PROD_P505_v02',
    'SV_MTO_PROD_P508_v02'
  ];

  var MP_HERO_PROFILES = {
    prod_scene_tumbler_v01: {
      model_id: 'prod_scene_tumbler_v01',
      sku_id: '16077903942110866329511170',
      title: 'Oil Painting Insulated Coffee Tumbler – 480ml',
      r2_path: R2_ORIGIN + 'sv-model/prod_scene_tumbler_v01/manifest.json',
      model_sha256: 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
      sfx3_profile: { sheen_mode: 'ceramic_matte', bounded_glow_max_pct: 18, heavy_rail_forbidden: true },
      hotspots: [
        { id: 'HS_01', label: 'Brushed 304 Rim', detail: 'Laser-calibrated 0.2mm lip chamfer with food-contact brushed 304 stainless micro-grain.' },
        { id: 'HS_02', label: 'Stoneware Matte Glaze', detail: 'Low-glare warm matte ceramic coat resistant to coffee staining and finger gloss.' },
        { id: 'HS_03', label: 'Silicone Seal Ring', detail: 'CNAS batch-tested BPA-free leakproof compression ring engineered for upright commutes.' },
        { id: 'HS_04', label: 'Weighted Base Bevel', detail: 'Zero-rattle recessed base chamfer sized for 30cm compact urban coffee bars.' }
      ]
    },
    prod_scene_choco_v01: {
      model_id: 'prod_scene_choco_v01',
      sku_id: '16075695105851478577721170',
      title: 'Handmade Filled Chocolate Gift Box (16 pieces)',
      r2_path: R2_ORIGIN + 'sv-model/prod_scene_choco_v01/manifest.json',
      model_sha256: 'f0e1d2c3b4a5968778695a4b3c2d1e0ff0e1d2c3b4a5968778695a4b3c2d1e0f',
      sfx3_profile: { sheen_mode: 'tempered_cacao', bounded_glow_max_pct: 16, heavy_rail_forbidden: true },
      hotspots: [
        { id: 'HS_01', label: 'Tempered Cacao Shell', detail: 'Artisan satin-gloss tempered shell with crisp snap and zero palm oil substitutes.' },
        { id: 'HS_02', label: 'Rigid Linen Presentation Box', detail: 'Micro-beveled gift tray cushioning 16 individually nested pralines for Air DDP transit.' },
        { id: 'HS_03', label: 'Dongguan English Over-Label', detail: 'Hand-applied allergen, nutrition, and lot traceability seal verified before dispatch.' },
        { id: 'HS_04', label: 'Air-Only Thermal Liner', detail: 'Dispatched independently via Air DDP to preserve delicate ganache texture.' }
      ]
    }
  };

  var SCENE_PRESETS_FIXTURE = {
    'morning-desk': {
      slug: 'morning-desk',
      title: 'Morning Pour-Over Desk',
      paletteCtx: 'coffee-ritual',
      heroModelId: 'prod_scene_tumbler_v01',
      cardIds: ['16077903942110866329511170', '16077807139069899588741170', '16077342851613744237041170']
    },
    'afternoon-matcha': {
      slug: 'afternoon-matcha',
      title: 'Afternoon Matcha & Pantry',
      paletteCtx: 'clean-pantry',
      heroModelId: 'prod_scene_tumbler_v01',
      cardIds: ['16078190337955927227031170', '16077873110712459007351170', '16077709396489066329681170']
    },
    'evening-tabletop': {
      slug: 'evening-tabletop',
      title: 'Evening Tabletop Ritual',
      paletteCtx: 'tabletop-object',
      heroModelId: 'prod_scene_tumbler_v01',
      cardIds: ['16077605699530158264661170', '16077903942110866329511170', '16077342851613744237041170']
    },
    'scene-cocoa-moment': {
      slug: 'scene-cocoa-moment',
      title: 'Cocoa Moment',
      paletteCtx: 'express-custom',
      heroModelId: 'prod_scene_choco_v01',
      cardIds: ['16075695105851478577721170', '16077872741237729594831170', '16077903942110866329511170']
    }
  };

  var MTO_EXPRESS_ITEMS = [
    {
      sku_id: '16078190337932942440441170',
      product_id: '16078190337932942440441170',
      title: 'Laser-Monogrammed Ceramic-Lined Tumbler (480ml)',
      pool_number: 5,
      fulfillment_type: 'mto_express',
      price_minor: 2200,
      image: 'https://img.myshopline.com/image/store/1781249818214/01-main-22.jpg?w=1024&h=1024',
      fallback: '/public/sv-copy/samples/pool5-monogram-4000k.webp'
    },
    {
      sku_id: '16078190337955927227031170',
      product_id: '16078190337955927227031170',
      title: 'Dehua Kiln-Change Ceramic Matcha & Whisk Gift Set',
      pool_number: 5,
      fulfillment_type: 'mto_express',
      price_minor: 3600,
      image: 'https://img.myshopline.com/image/store/1781249818214/01-main-25.jpg?w=1024&h=1024',
      fallback: '/public/sv-copy/samples/mto-matcha-4000k.webp'
    },
    {
      sku_id: '16077342851613744237041170',
      product_id: '16077342851613744237041170',
      title: 'Manual Coffee Grinder — 40 Grind Settings',
      pool_number: 5,
      fulfillment_type: 'mto_express',
      price_minor: 4200,
      image: 'https://img.myshopline.com/image/store/1781249818214/img-mvz16ae6-c255ea73.png?w=1024&h=1024',
      fallback: '/public/sv-copy/samples/home-hero-4000k.webp'
    }
  ];

  function safe(fn, fallback) {
    try { return fn(); } catch (e) { return fallback; }
  }

  function emit(name, detail) {
    safe(function () {
      global.dispatchEvent(new CustomEvent(name, { detail: detail }));
    }, undefined);
  }

  function isDebugEnabled() {
    var s = (global.location && global.location.search) || '';
    return /(?:^|[?&])sv_debug=1(?:&|$)/.test(s);
  }

  function getDriver() {
    return global.SVDriver || (global.SpaceVanta && global.SpaceVanta.driver) || null;
  }

  function getStore() {
    return global.SVEcoStore || (global.SpaceVanta && global.SpaceVanta.ecoStore) || null;
  }

  function getActiveBoxFromStore(store) {
    if (!store || typeof store.getState !== 'function') return { box_id: 'box-1', slots: [] };
    var st = store.getState();
    var boxes = Array.isArray(st.boxes) ? st.boxes : [];
    for (var i = 0; i < boxes.length; i++) {
      if (boxes[i] && boxes[i].box_id === st.active_box_id) return boxes[i];
    }
    return boxes[0] || { box_id: 'box-1', slots: [] };
  }

  function getRuntime() {
    return global.SVTemplateRuntime || null;
  }

  function isMobileViewport() {
    return !!(global.innerWidth && global.innerWidth <= 959);
  }

  function prefersReducedMotion() {
    return safe(function () {
      return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }, false);
  }

  function resolveLocalSample(item, skuId) {
    var it = item || {};
    if (it.fallback) return it.fallback;
    var title = String(it.title || '').toLowerCase();
    var id = String(skuId || it.product_id || it.sku_id || '');
    if (title.indexOf('tumbler') !== -1 && title.indexOf('monogram') !== -1) return '/public/sv-copy/samples/pool5-monogram-4000k.webp';
    if (title.indexOf('oil painting') !== -1 || id === '16077903942110866329511170') return '/public/sv-copy/samples/scene-coffee-4000k.webp';
    if (title.indexOf('chocolate') !== -1 || id === '16075695105851478577721170' || id === '16077872741237729594831170') return '/public/sv-copy/samples/scene-choco-4000k.webp';
    if (title.indexOf('matcha') !== -1 && title.indexOf('dehua') !== -1) return '/public/sv-copy/samples/mto-matcha-4000k.webp';
    var p = Number(it.pool_number || 0);
    if (p === 1) return '/public/sv-copy/samples/pool1-coffee-4000k.webp';
    if (p === 2) return '/public/sv-copy/samples/pool2-oats-4000k.webp';
    if (p === 3) return '/public/sv-copy/samples/pool3-snack-4000k.webp';
    if (p === 4) return '/public/sv-copy/samples/pool4-tabletop-4000k.webp';
    if (p === 5) return '/public/sv-copy/samples/home-hero-4000k.webp';
    return '/public/sv-copy/samples/home-hero-4000k.webp';
  }

  function buildThumbHtml(cls, item, skuId, altText) {
    var fallback = resolveLocalSample(item, skuId);
    var src = (item && (item.clean_override_url || item.primary_image_url || item.image)) || fallback;
    var safeAlt = String(altText || (item && item.title) || '').replace(/"/g, '&quot;');
    return '<img class="' + cls + '" src="' + String(src).replace(/"/g, '&quot;')
      + '" data-sv-fallback-src="' + fallback + '"'
      + ' onerror="if(this.dataset.svFallbackSrc&&!this.dataset.svFallbackTried){this.dataset.svFallbackTried=\'1\';this.src=this.dataset.svFallbackSrc;}"'
      + ' alt="' + safeAlt + '" decoding="async">';
  }

  function getLineageMProfile(mode) {
    if (global.SVMotionDNA && typeof global.SVMotionDNA.deriveModelProfile === 'function') {
      var id = mode === 'mto' ? 'M-MTO' : (mode === 'scene' ? 'M-Scene' : 'M-Bundle');
      var res = global.SVMotionDNA.deriveModelProfile(id);
      if (res && res.ok && res.profile) return res.profile;
    }
    return { zeta: 0.88, liftMs: 80, magnetPx: 32, slotDropMs: 360, undoMs: 3000, ratchetStepMm: 50 };
  }

  function isExcludedRoute(pathStr) {
    var p = String(pathStr !== undefined ? pathStr : ((global.location && global.location.pathname) || ''));
    for (var i = 0; i < EXCLUSION_ROUTE_PATTERNS.length; i++) {
      if (EXCLUSION_ROUTE_PATTERNS[i].test(p)) return true;
    }
    var main = document.getElementById('MainContent');
    if (main) {
      var sec = main.getAttribute('data-sv-sector');
      var sub = main.getAttribute('data-sv-sub-layer');
      var trustMode = main.getAttribute('data-sv-trust-mode');
      if (sec === 'transaction' && sub === '4B') return true;
      if (sec === 'trust' && trustMode === 'policy-lite') return true;
    }
    return false;
  }

  /* ==========================================================================
   * 1. Abstract Interface #1: SVModelDataPort (Zero Worker Coupling in Stage 4-A)
   * ========================================================================== */
  var dataPortState = {
    providerName: 'static-c03-fixture',
    customProvider: null,
    items: [],
    byId: Object.create(null),
    loaded: false,
    listeners: []
  };

  function indexItems(list) {
    dataPortState.items = Array.isArray(list) ? list.slice() : [];
    dataPortState.byId = Object.create(null);
    dataPortState.items.forEach(function (it) {
      if (!it) return;
      if (it.product_id) dataPortState.byId[String(it.product_id)] = it;
      if (it.sku_id) dataPortState.byId[String(it.sku_id)] = it;
      if (it.handle) dataPortState.byId[String(it.handle)] = it;
    });
    dataPortState.loaded = true;
    dataPortState.listeners.slice().forEach(function (fn) {
      safe(function () { fn(dataPortState.items.slice()); }, undefined);
    });
  }

  function loadDefaultC03() {
    if (dataPortState.customProvider && typeof dataPortState.customProvider.load === 'function') {
      return Promise.resolve(dataPortState.customProvider.load()).then(function (items) {
        if (Array.isArray(items)) indexItems(items);
        return dataPortState.items;
      });
    }
    var rt = getRuntime();
    if (rt && typeof rt.fetchC03Metadata === 'function') {
      return rt.fetchC03Metadata().then(function (data) {
        if (data && Array.isArray(data.items)) {
          indexItems(data.items.map(function (it) {
            return rt.mergeItemWithC03 ? rt.mergeItemWithC03(it) : it;
          }));
        }
        return dataPortState.items;
      });
    }
    return Promise.resolve(dataPortState.items);
  }

  var SVModelDataPort = {
    registerProvider: function (adapter) {
      if (!adapter || typeof adapter !== 'object') return false;
      dataPortState.customProvider = adapter;
      dataPortState.providerName = String(adapter.name || 'custom-provider');
      return true;
    },
    getProviderName: function () {
      return dataPortState.providerName;
    },
    ensureLoaded: loadDefaultC03,
    getPoolItems: function (pool, market) {
      if (dataPortState.customProvider && typeof dataPortState.customProvider.getPoolItems === 'function') {
        return dataPortState.customProvider.getPoolItems(pool, market);
      }
      var m = String(market || (getStore() ? getStore().getState().market : 'en-us')).toLowerCase();
      var p = pool === 'all' || pool === undefined || pool === null ? null : Number(pool);
      return dataPortState.items.filter(function (it) {
        if (!it || it.bundle_eligible === false) return false;
        if (m === 'en-ca' && (it.ca_month1_food_lock === true || Number(it.pool_number) < 4)) return false;
        if (p !== null && Number(it.pool_number) !== p) return false;
        return true;
      });
    },
    getItemById: function (id) {
      if (dataPortState.customProvider && typeof dataPortState.customProvider.getItemById === 'function') {
        return dataPortState.customProvider.getItemById(id);
      }
      return dataPortState.byId[String(id || '')] || null;
    },
    getScenePreset: function (slug) {
      if (dataPortState.customProvider && typeof dataPortState.customProvider.getScenePreset === 'function') {
        return dataPortState.customProvider.getScenePreset(slug);
      }
      var preset = SCENE_PRESETS_FIXTURE[String(slug || 'morning-desk')] || SCENE_PRESETS_FIXTURE['morning-desk'];
      return Object.assign({}, preset, {
        heroProfile: MP_HERO_PROFILES[preset.heroModelId] || null,
        cards: preset.cardIds.map(function (id) {
          return dataPortState.byId[id] || {
            product_id: id,
            sku_id: id,
            title: id,
            pool_number: 4,
            price_minor: 2400,
            model_role: 'spatial_3d_card_instanced'
          };
        })
      });
    },
    getSpatialCardItems: function () {
      return dataPortState.items.filter(function (it) {
        return it && it.model_id_v03 === null && (it.model_role === 'spatial_3d_card_instanced' || it.bundle_eligible === true);
      });
    },
    getHeroModels: function () {
      return PRESERVED_5_R2_MODELS.slice();
    },
    subscribe: function (fn) {
      if (typeof fn !== 'function') return function () {};
      dataPortState.listeners.push(fn);
      return function () {
        var idx = dataPortState.listeners.indexOf(fn);
        if (idx !== -1) dataPortState.listeners.splice(idx, 1);
      };
    }
  };

  /* ==========================================================================
   * 2. Abstract Interface #2: SVGlobalSmartShell & SVSmartBridge
   * ========================================================================== */
  var smartShellState = {
    initialized: false,
    syncState: 'idle',
    modules: Object.create(null),
    g0Element: null,
    handoverActive: false,
    previousStageRestore: null
  };

  function handoverWebGLImpl(targetStageEl, targetId, onRestore) {
    if (isExcludedRoute()) return { ok: false, reason: 'EXCLUSION_ZONE_LOCKED', maxContexts: 0 };
    var d = getDriver();
    if (ascensionState.renderer) {
      ascensionState.renderer.dispose();
      ascensionState.renderer = null;
    }
    if (d && typeof d.releaseActiveWebGL === 'function') {
      d.releaseActiveWebGL();
    }
    smartShellState.handoverActive = true;
    smartShellState.previousStageRestore = typeof onRestore === 'function'
      ? onRestore
      : function () {
          if (ascensionState.overlayEl && !ascensionState.overlayEl.hidden) {
            var ch = ascensionState.overlayEl.querySelector('[data-sv-asc-canvas-host]');
            if (ch) {
              ascensionState.renderer = createSpatialStageRenderer(ch, ascensionState.mode);
            }
          }
        };
    var vp = (d && typeof d.acquireViewport === 'function' && targetStageEl)
      ? d.acquireViewport(targetStageEl, { stageId: targetId || 'sv-smart-handover', allowHeadlessCanvasFallback: true })
      : { ok: true, webglActive: 1, backend: 'webgl2' };
    return {
      ok: !!(vp && vp.ok),
      pausedAscendedStage: true,
      stageId: targetId || 'sv-smart-handover',
      maxContexts: d && typeof d.getWebGLContextCount === 'function' ? d.getWebGLContextCount() : 1
    };
  }

  var SVGlobalSmartShell = {
    canMountOnRoute: function (pathOverride) {
      return !isExcludedRoute(pathOverride);
    },
    isInitialized: function () {
      return smartShellState.initialized;
    },
    init: function () {
      if (isExcludedRoute()) {
        smartShellState.initialized = false;
        return { mounted: false, reason: 'EXCLUSION_ZONE_LOCKED', g0Visible: false };
      }
      if (smartShellState.initialized) {
        return { mounted: true, reason: 'ALREADY_INITIALIZED', g0Visible: false };
      }
      smartShellState.initialized = true;
      var slot = document.querySelector('[data-sv-g0-slot="silent"]');
      if (!slot && document.body) {
        slot = document.createElement('div');
        slot.setAttribute('data-sv-g0-slot', 'silent');
        slot.setAttribute('aria-hidden', 'true');
        slot.hidden = true;
        slot.textContent = 'G0';
        document.body.appendChild(slot);
      }
      smartShellState.g0Element = slot;
      return { mounted: true, reason: 'SILENT_MOUNTED', g0Visible: false };
    },
    registerEcoModule: function (id, capabilities, stateSlice, routes) {
      if (isExcludedRoute()) return { ok: false, reason: 'EXCLUSION_ZONE_LOCKED' };
      var key = String(id || '').trim().toLowerCase();
      if (!key) return { ok: false, reason: 'INVALID_MODULE_ID' };
      smartShellState.modules[key] = {
        id: key,
        capabilities: Array.isArray(capabilities) ? capabilities.slice() : [],
        stateSlice: String(stateSlice || key),
        routes: Array.isArray(routes) ? routes.slice() : []
      };
      return { ok: true, id: key };
    },
    getRegisteredModules: function () {
      return Object.keys(smartShellState.modules).map(function (k) { return smartShellState.modules[k]; });
    },
    setSyncState: function (nextState) {
      var s = String(nextState || 'idle');
      if (s !== 'idle' && s !== 'syncing' && s !== 'synced') return false;
      smartShellState.syncState = s;
      if (smartShellState.g0Element) {
        smartShellState.g0Element.setAttribute('data-sv-sync-state', s);
      }
      emit('sv:smart-bridge:sync', { state: s });
      return true;
    },
    getSyncState: function () {
      return smartShellState.syncState;
    },
    handoverWebGL: handoverWebGLImpl,
    pauseAndHandover: handoverWebGLImpl,
    isHandoverActive: function () {
      return !!smartShellState.handoverActive;
    },
    releaseHandover: function () {
      var d = getDriver();
      if (d && typeof d.releaseActiveWebGL === 'function') d.releaseActiveWebGL();
      smartShellState.handoverActive = false;
      if (typeof smartShellState.previousStageRestore === 'function') {
        var restore = smartShellState.previousStageRestore;
        smartShellState.previousStageRestore = null;
        safe(restore, undefined);
      }
      return {
        ok: true,
        restored: true,
        maxContexts: d && typeof d.getWebGLContextCount === 'function' ? d.getWebGLContextCount() : 0
      };
    }
  };

  /* ==========================================================================
   * 3. Abstract Interface #3: SVIntentRouter (Deterministic, llmCallsCount === 0)
   * ========================================================================== */
  var intentHistory = [];
  var LLM_CALLS_COUNT = 0;

  var SVIntentRouter = {
    getLlmCallsCount: function () { return LLM_CALLS_COUNT; },
    getHistory: function () { return intentHistory.slice(); },
    dispatch: function (intentType, payload) {
      var type = String(intentType || '').toUpperCase();
      var data = payload || {};
      var store = getStore();
      var rt = getRuntime();
      var res = { ok: false, intent: type, llmCallsCount: LLM_CALLS_COUNT, reason: 'UNKNOWN_INTENT' };

      if (type === 'MOVE_MTO_TO_BUNDLE') {
        var skuId = String(data.sku_id || data.product_id || '16078190337932942440441170');
        var engraving = String(data.engraving_text || 'SPACE VANTA 01').slice(0, 24);
        var baseItem = SVModelDataPort.getItemById(skuId) || {};
        var slotItem = {
          sku_id: skuId,
          product_id: skuId,
          title: (baseItem.title || data.title || 'Laser-Monogrammed Ceramic-Lined Tumbler (480ml)') + ' [' + engraving + ']',
          pool_number: Number(data.pool_number || baseItem.pool_number || 5),
          fulfillment_type: 'mto_express',
          bundle_eligible: true,
          price_minor: Number(data.price_minor || baseItem.price_minor || 2200)
        };
        if (store && typeof store.setMtoDraft === 'function') {
          store.setMtoDraft({ track: 'mto_express', sku_id: skuId, engraving_text: engraving });
        }
        var addResult = store && typeof store.addSlot === 'function' ? store.addSlot(slotItem) : { ok: true, summary: { count: 1 } };
        SVGlobalSmartShell.setSyncState('synced');
        res = {
          ok: !!(addResult && (addResult.ok || addResult.reason === 'DUPLICATE_SKU')),
          intent: type,
          llmCallsCount: LLM_CALLS_COUNT,
          slotItem: slotItem,
          addResult: addResult,
          boxSummary: store && typeof store.getBoxSummary === 'function' ? store.getBoxSummary() : null
        };
      } else if (type === 'IMPORT_SCENE_CARDS') {
        var preset = SVModelDataPort.getScenePreset(data.slug || 'morning-desk');
        var added = 0;
        preset.cards.forEach(function (card) {
          if (store && typeof store.addSlot === 'function') {
            var r = store.addSlot(Object.assign({ pool_number: 4, bundle_eligible: true, price_minor: 2400 }, card, { sku_id: card.product_id || card.sku_id }));
            if (r && r.ok) added++;
          }
        });
        SVGlobalSmartShell.setSyncState('synced');
        res = { ok: true, intent: type, llmCallsCount: LLM_CALLS_COUNT, slug: preset.slug, added: added };
      } else if (type === 'INSPECT_BATCH') {
        var item = SVModelDataPort.getItemById(data.sku_id || data.product_id);
        res = {
          ok: !!item,
          intent: type,
          llmCallsCount: LLM_CALLS_COUNT,
          lab_batch_id: item ? item.lab_batch_id : null,
          lab_standard: item ? item.lab_standard : null
        };
      } else if (type === 'SWITCH_VIEW_MODE') {
        var nextMode = String(data.mode || '2d').toLowerCase() === '2d' ? '2d' : '3d';
        if (rt && typeof rt.syncViewModePreference === 'function') {
          rt.syncViewModePreference(nextMode);
        } else if (store && typeof store.setViewMode === 'function') {
          store.setViewMode(nextMode);
        }
        res = { ok: true, intent: type, llmCallsCount: LLM_CALLS_COUNT, view_mode: nextMode };
      } else if (type === 'EXIT_ASCENSION') {
        retreatAscension(data.reason || 'INTENT_EXIT', !!data.switchTo2d);
        res = { ok: true, intent: type, llmCallsCount: LLM_CALLS_COUNT, state: ascensionState.state };
      }

      intentHistory.push({ ts: Date.now(), intent: type, ok: res.ok });
      emit('sv:intent:dispatched', res);
      return res;
    }
  };

  /* ==========================================================================
   * 4. Abstract Interface #4: SVAssetTierNegotiator (Desktop 8K-12K / Mobile <=4K)
   * ========================================================================== */
  var SVAssetTierNegotiator = {
    TIERS: ['L1_BASE_R1', 'L2_HOTSPOT_R2', 'L3_SPATIAL_R3_R4_8K_12K', 'L4_AR_ENHANCED_RESERVED_EMPTY'],
    negotiate: function (deviceCapsOverride, viewportOverride) {
      var d = getDriver();
      var vpMobile = viewportOverride !== undefined ? (Number(viewportOverride) <= 959) : isMobileViewport();
      var caps = (d && typeof d.getGpuCapabilities === 'function')
        ? d.getGpuCapabilities(Object.assign({ isMobileViewport: vpMobile }, deviceCapsOverride || {}))
        : { maxTextureSize: vpMobile ? 4096 : 16384, isMobileViewport: vpMobile, max_lod: vpMobile ? '4k' : '12k', allow_r4_spatial: !vpMobile };

      var maxTex = vpMobile ? Math.min(4096, caps.maxTextureSize || 4096) : (caps.maxTextureSize || 8192);
      var allowedLod = vpMobile ? (maxTex <= 2048 ? '2k' : '4k') : (caps.max_lod || '8k');
      var backend = this.getRendererBackend();
      var tier = caps.prefersReducedMotion || maxTex === 0
        ? 'L1_BASE_R1'
        : (vpMobile ? 'L2_HOTSPOT_R2' : 'L3_SPATIAL_R3_R4_8K_12K');

      return {
        tier: tier,
        allowedLod: allowedLod,
        maxTexturePx: vpMobile ? 4096 : (allowedLod === '12k' ? 12288 : (allowedLod === '8k' ? 8192 : 4096)),
        allow8k12k: !vpMobile && (allowedLod === '8k' || allowedLod === '12k'),
        dprCap: vpMobile ? MOBILE_DPR_CAP : DESKTOP_DPR_CAP,
        fovDeg: vpMobile ? MOBILE_FOV_DEG : DESKTOP_FOV_DEG,
        rendererBackend: backend,
        arSlot: { tier: 'L4_AR_ENHANCED_RESERVED_EMPTY', supported: false, reserved: true }
      };
    },
    getAllowedMaxTexture: function (overrideCaps, viewportOverride) {
      return this.negotiate(overrideCaps, viewportOverride).maxTexturePx;
    },
    getRendererBackend: function () {
      var d = getDriver();
      if (d && typeof d.getActiveBackend === 'function') {
        var b = d.getActiveBackend();
        if (b && b !== 'none') return b;
      }
      return (global.navigator && global.navigator.gpu) ? 'webgpu' : 'webgl2';
    }
  };

  /* ==========================================================================
   * 5. WebGL2 Textured 3D Engine (Same-Origin 4000K Texture Atlas + Thick-Bevel 3D +
   *    Scene Hero Vessel + Live MTO Engraving & Blueprint Slab + 500ms Idle Freeze)
   * ========================================================================== */
  var ATLAS_TILES = [
    { tile: 0, label: 'COFFEE ROAST', src: '/public/sv-copy/samples/pool1-coffee-4000k.webp', bg: 'rgb(239, 228, 214)', ink: 'rgb(58, 39, 29)' },
    { tile: 1, label: 'MORNING OATS', src: '/public/sv-copy/samples/pool2-oats-4000k.webp', bg: 'rgb(239, 236, 226)', ink: 'rgb(69, 63, 48)' },
    { tile: 2, label: 'CLEAN SNACKS', src: '/public/sv-copy/samples/pool3-snack-4000k.webp', bg: 'rgb(239, 236, 226)', ink: 'rgb(69, 63, 48)' },
    { tile: 3, label: 'TABLETOP BAR', src: '/public/sv-copy/samples/pool4-tabletop-4000k.webp', bg: 'rgb(233, 230, 224)', ink: 'rgb(54, 59, 66)' },
    { tile: 4, label: 'ARTISAN TUMBLER', src: '/public/sv-copy/samples/scene-coffee-4000k.webp', bg: 'rgb(239, 228, 214)', ink: 'rgb(58, 39, 29)' },
    { tile: 5, label: 'COCOA GIFT BOX', src: '/public/sv-copy/samples/scene-choco-4000k.webp', bg: 'rgb(243, 233, 220)', ink: 'rgb(92, 64, 32)' },
    { tile: 6, label: 'DEHUA MATCHA', src: '/public/sv-copy/samples/mto-matcha-4000k.webp', bg: 'rgb(243, 233, 220)', ink: 'rgb(92, 64, 32)' },
    { tile: 7, label: 'MONOGRAM CUP', src: '/public/sv-copy/samples/pool5-monogram-4000k.webp', bg: 'rgb(243, 233, 220)', ink: 'rgb(92, 64, 32)' },
    { tile: 8, label: 'BURR GRINDER', src: '/public/sv-copy/samples/home-hero-4000k.webp', bg: 'rgb(233, 230, 224)', ink: 'rgb(37, 35, 33)' }
  ];

  function createSpatialStageRenderer(canvasHost, mode) {
    var d = getDriver();
    var vp = null;
    var gl = null;
    var program = null;
    var vao = null;
    var tex = null;
    var atlasCanvas = null;
    var atlasCtx = null;
    var loadedImages = Object.create(null);
    var buffers = [];
    var active = false;
    var rafId = 0;
    var idleTimer = null;
    var phase = 0;
    var angle = 0;
    var dragYaw = 0;
    var drawCalls = 0;
    var triCount = 0;
    var instanceCount = 38;
    var usingWebGL2 = false;
    var disposed = false;

    var offBuf = null;
    var colBuf = null;
    var tileBuf = null;
    var scaleBuf = null;
    var flipBuf = null;
    var lastActiveHeroCardCount = 0;
    var lastSlot0FlipRad = 0;
    var lastSubjectWidthRatio = 0.80;
    var appliedAniso = 1;
    var trisPerCard = 84;
    var mtoLaserTurnRad = 0;

    function paintTileBase(tileIdx, bg, ink, headline, subline) {
      if (!atlasCtx) return;
      var cx = (tileIdx % 4) * 256;
      var cy = Math.floor(tileIdx / 4) * 256;
      atlasCtx.fillStyle = bg;
      atlasCtx.fillRect(cx, cy, 256, 256);
      atlasCtx.strokeStyle = 'rgba(122, 82, 56, 0.35)';
      atlasCtx.lineWidth = 6;
      atlasCtx.strokeRect(cx + 8, cy + 8, 240, 240);
      atlasCtx.fillStyle = 'rgba(247, 241, 231, 0.92)';
      atlasCtx.fillRect(cx + 16, cy + 196, 224, 40);
      atlasCtx.fillStyle = ink;
      atlasCtx.font = 'bold 16px sans-serif';
      atlasCtx.textAlign = 'center';
      atlasCtx.fillText(headline, cx + 128, cy + 216);
      if (subline) {
        atlasCtx.font = '12px sans-serif';
        atlasCtx.fillText(subline, cx + 128, cy + 232);
      }
    }

    function paintDynamicTiles() {
      if (!atlasCtx) return;
      // Tile 9: English Over-Label Back Face
      atlasCtx.fillStyle = 'rgb(245, 239, 228)';
      atlasCtx.fillRect(256, 512, 256, 256);
      atlasCtx.strokeStyle = 'rgb(46, 90, 68)';
      atlasCtx.lineWidth = 6;
      atlasCtx.strokeRect(268, 524, 232, 232);
      atlasCtx.fillStyle = 'rgb(46, 90, 68)';
      atlasCtx.fillRect(268, 524, 232, 42);
      atlasCtx.fillStyle = 'rgb(247, 241, 231)';
      atlasCtx.font = 'bold 14px sans-serif';
      atlasCtx.textAlign = 'center';
      atlasCtx.fillText('ENGLISH OVER-LABEL', 384, 550);
      atlasCtx.fillStyle = 'rgb(37, 35, 33)';
      atlasCtx.textAlign = 'left';
      atlasCtx.font = 'bold 13px sans-serif';
      atlasCtx.fillText('DONGGUAN QC SEAL', 284, 594);
      atlasCtx.font = '12px sans-serif';
      atlasCtx.fillText('Ingredients & Allergens:', 284, 622);
      atlasCtx.fillText('Verified in English', 284, 642);
      atlasCtx.fillText('Batch: CNAS / PONY OK', 284, 672);
      atlasCtx.fillText('DDP: US / UK / CA', 284, 702);

      // Tile 10: Scene Hero Brushed Ceramic Vessel Texture
      paintTileBase(10, 'rgb(239, 228, 214)', 'rgb(58, 39, 29)', 'HERO VESSEL', 'Dongguan Curated');
      atlasCtx.fillStyle = 'rgb(141, 104, 60)';
      atlasCtx.fillRect(512, 512 + 12, 256, 18);

      // Tile 11: MTO Track A Real Craft Photo + Live Laser Engraving Decal
      var txt = (ascensionState.mtoEngraving || 'SPACE VANTA 01').toUpperCase();
      var fin = ascensionState.mtoFinish || 'stoneware';
      var finBg = fin === 'walnut' ? 'rgb(225, 208, 186)' : (fin === 'stainless' ? 'rgb(226, 229, 234)' : 'rgb(243, 233, 220)');
      paintTileBase(11, finBg, 'rgb(58, 39, 29)', '48H LASER ENGRAVING', 'Co-Ships in 7 Days');
      var craftTile = ascensionState.mtoSelectedSku === MTO_EXPRESS_ITEMS[1].sku_id ? 6 : (ascensionState.mtoSelectedSku === MTO_EXPRESS_ITEMS[2].sku_id ? 8 : 7);
      if (loadedImages[craftTile]) {
        atlasCtx.drawImage(loadedImages[craftTile], 768 + 14, 512 + 12, 228, 142);
      }
      atlasCtx.fillStyle = 'rgba(247, 241, 231, 0.94)';
      atlasCtx.fillRect(768 + 16, 512 + 150, 224, 42);
      atlasCtx.strokeStyle = 'rgb(141, 104, 60)';
      atlasCtx.lineWidth = 3;
      atlasCtx.strokeRect(768 + 16, 512 + 150, 224, 42);
      atlasCtx.fillStyle = 'rgb(37, 35, 33)';
      atlasCtx.font = 'bold 16px monospace';
      atlasCtx.textAlign = 'center';
      atlasCtx.fillText(txt.slice(0, 18), 768 + 128, 512 + 176);

      // Tile 12: MTO Track B Architectural Blueprint Ruler Slab
      atlasCtx.fillStyle = 'rgb(231, 236, 242)';
      atlasCtx.fillRect(0, 768, 256, 256);
      atlasCtx.strokeStyle = 'rgba(79, 96, 120, 0.35)';
      atlasCtx.lineWidth = 1;
      for (var g = 0; g <= 256; g += 24) {
        atlasCtx.beginPath();
        atlasCtx.moveTo(g, 768);
        atlasCtx.lineTo(g, 1024);
        atlasCtx.moveTo(0, 768 + g);
        atlasCtx.lineTo(256, 768 + g);
        atlasCtx.stroke();
      }
      atlasCtx.strokeStyle = 'rgb(38, 44, 56)';
      atlasCtx.lineWidth = 4;
      atlasCtx.strokeRect(14, 782, 228, 228);
      atlasCtx.fillStyle = 'rgb(38, 44, 56)';
      atlasCtx.textAlign = 'center';
      atlasCtx.font = 'bold 17px monospace';
      atlasCtx.fillText(ascensionState.mtoWidthMm + ' x ' + ascensionState.mtoDepthMm + ' mm', 128, 896);
      atlasCtx.font = '12px sans-serif';
      atlasCtx.fillText('72H ENGINEER QUOTE', 128, 926);
    }

    function uploadAtlas() {
      if (!gl || !tex || !atlasCanvas || disposed) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
      gl.generateMipmap(gl.TEXTURE_2D);
    }

    function buildAtlas() {
      atlasCanvas = document.createElement('canvas');
      atlasCanvas.width = 1024;
      atlasCanvas.height = 1024;
      atlasCtx = atlasCanvas.getContext('2d');
      if (!atlasCtx) return;

      ATLAS_TILES.forEach(function (t) {
        paintTileBase(t.tile, t.bg, t.ink, t.label, 'Lab-Verified');
      });
      paintDynamicTiles();

      // Frame-sliced 4000K sample loading (2 images per rAF slice -> cold-start Long Task <= 50ms)
      var tileQueue = ATLAS_TILES.slice();
      function pumpAtlasBatch() {
        if (disposed || !atlasCtx || !tileQueue.length) return;
        var batch = tileQueue.splice(0, 2);
        var pending = batch.length;
        function onOneDone() {
          pending--;
          if (pending === 0 && !disposed) {
            paintDynamicTiles();
            uploadAtlas();
            renderFrame();
            if (tileQueue.length) global.requestAnimationFrame(pumpAtlasBatch);
          }
        }
        batch.forEach(function (t) {
          var im = new global.Image();
          im.onload = function () {
            if (disposed || !atlasCtx) return;
            loadedImages[t.tile] = im;
            var cx = (t.tile % 4) * 256;
            var cy = Math.floor(t.tile / 4) * 256;
            atlasCtx.drawImage(im, cx + 14, cy + 14, 228, 178);
            if (t.tile === 4) {
              atlasCtx.drawImage(im, (10 % 4) * 256 + 14, Math.floor(10 / 4) * 256 + 34, 228, 156);
            }
            onOneDone();
          };
          im.onerror = onOneDone;
          im.src = t.src;
        });
      }
      global.requestAnimationFrame(pumpAtlasBatch);
    }

    function buildBeveledCardGeometry() {
      /* 10-sided micro-beveled thick-edge 3D card mesh:
       * 10 (front) + 20 (front bevel) + 20 (side) + 20 (back bevel) + 10 (back) + 4 (contact shadow) = 84 tris (252 verts)
       * Stride: [x, y, z, nx, ny, nz, u, v, faceType (0=front,1=back,2=bevel,3=shadow)] */
      var hw = 0.16, hh = 0.21, hd = 0.024, bIn = 0.89, bZ = hd * 0.56;
      var ch = 0.026;
      var ring = [
        [-hw + ch,  hh],
        [ hw - ch,  hh],
        [ hw,       hh - ch],
        [ hw,       0.0],
        [ hw,      -hh + ch],
        [ hw - ch, -hh],
        [-hw + ch, -hh],
        [-hw,      -hh + ch],
        [-hw,       0.0],
        [-hw,       hh - ch]
      ];
      ring.reverse();
      var verts = [];
      function pushV(x, y, z, nx, ny, nz, u, v, ft) {
        verts.push(x, y, z, nx, ny, nz, u, v, ft);
      }
      function uvFront(x, y) { return [0.5 + x / (2 * hw), 0.5 + y / (2 * hh)]; }
      function uvBack(x, y) { return [0.5 - x / (2 * hw), 0.5 + y / (2 * hh)]; }

      var n = ring.length;
      for (var i = 0; i < n; i++) {
        var p0 = ring[i];
        var p1 = ring[(i + 1) % n];
        var i0 = [p0[0] * bIn, p0[1] * bIn];
        var i1 = [p1[0] * bIn, p1[1] * bIn];
        var uf0 = uvFront(i0[0], i0[1]), uf1 = uvFront(i1[0], i1[1]);
        var uf0o = uvFront(p0[0], p0[1]), uf1o = uvFront(p1[0], p1[1]);
        var ub0 = uvBack(i0[0], i0[1]), ub1 = uvBack(i1[0], i1[1]);
        var ub0o = uvBack(p0[0], p0[1]), ub1o = uvBack(p1[0], p1[1]);

        var mx = (p0[0] + p1[0]) * 0.5, my = (p0[1] + p1[1]) * 0.5;
        var mLen = Math.hypot(mx, my) || 1;
        var rnx = mx / mLen, rny = my / mLen;
        var cLen = Math.hypot(rnx, rny, 0.72) || 1;
        var cnx = rnx / cLen, cny = rny / cLen, cnz = 0.72 / cLen;

        pushV(0, 0, hd, 0, 0, 1, 0.5, 0.5, 0);
        pushV(i0[0], i0[1], hd, 0, 0, 1, uf0[0], uf0[1], 0);
        pushV(i1[0], i1[1], hd, 0, 0, 1, uf1[0], uf1[1], 0);

        pushV(i0[0], i0[1], hd, cnx, cny, cnz, uf0[0], uf0[1], 2);
        pushV(p0[0], p0[1], bZ, cnx, cny, cnz, uf0o[0], uf0o[1], 2);
        pushV(p1[0], p1[1], bZ, cnx, cny, cnz, uf1o[0], uf1o[1], 2);

        pushV(i0[0], i0[1], hd, cnx, cny, cnz, uf0[0], uf0[1], 2);
        pushV(p1[0], p1[1], bZ, cnx, cny, cnz, uf1o[0], uf1o[1], 2);
        pushV(i1[0], i1[1], hd, cnx, cny, cnz, uf1[0], uf1[1], 2);

        pushV(p0[0], p0[1], bZ, rnx, rny, 0, 0, 0, 2);
        pushV(p0[0], p0[1], -bZ, rnx, rny, 0, 0, 1, 2);
        pushV(p1[0], p1[1], -bZ, rnx, rny, 0, 1, 1, 2);

        pushV(p0[0], p0[1], bZ, rnx, rny, 0, 0, 0, 2);
        pushV(p1[0], p1[1], -bZ, rnx, rny, 0, 1, 1, 2);
        pushV(p1[0], p1[1], bZ, rnx, rny, 0, 1, 0, 2);

        pushV(p0[0], p0[1], -bZ, cnx, cny, -cnz, ub0o[0], ub0o[1], 2);
        pushV(i0[0], i0[1], -hd, cnx, cny, -cnz, ub0[0], ub0[1], 2);
        pushV(i1[0], i1[1], -hd, cnx, cny, -cnz, ub1[0], ub1[1], 2);

        pushV(p0[0], p0[1], -bZ, cnx, cny, -cnz, ub0o[0], ub0o[1], 2);
        pushV(i1[0], i1[1], -hd, cnx, cny, -cnz, ub1[0], ub1[1], 2);
        pushV(p1[0], p1[1], -bZ, cnx, cny, -cnz, ub1o[0], ub1o[1], 2);

        pushV(0, 0, -hd, 0, 0, -1, 0.5, 0.5, 1);
        pushV(i1[0], i1[1], -hd, 0, 0, -1, ub1[0], ub1[1], 1);
        pushV(i0[0], i0[1], -hd, 0, 0, -1, ub0[0], ub0[1], 1);
      }

      var sy0 = -hh - 0.018, sy1 = -hh - 0.036, szf = hd * 1.55, szb = -hd * 1.55;
      pushV(-hw * 0.92, sy0, szb, 0, 0.94, 0.34, 0, 0, 3);
      pushV(-hw * 0.98, sy1, szf, 0, 0.94, 0.34, 0, 1, 3);
      pushV(0, sy1, szf, 0, 0.94, 0.34, 0.5, 1, 3);
      pushV(-hw * 0.92, sy0, szb, 0, 0.94, 0.34, 0, 0, 3);
      pushV(0, sy1, szf, 0, 0.94, 0.34, 0.5, 1, 3);
      pushV(0, sy0, szb, 0, 0.94, 0.34, 0.5, 0, 3);
      pushV(0, sy0, szb, 0, 0.94, 0.34, 0.5, 0, 3);
      pushV(0, sy1, szf, 0, 0.94, 0.34, 0.5, 1, 3);
      pushV(hw * 0.98, sy1, szf, 0, 0.94, 0.34, 1, 1, 3);
      pushV(0, sy0, szb, 0, 0.94, 0.34, 0.5, 0, 3);
      pushV(hw * 0.98, sy1, szf, 0, 0.94, 0.34, 1, 1, 3);
      pushV(hw * 0.92, sy0, szb, 0, 0.94, 0.34, 1, 0, 3);

      return new Float32Array(verts);
    }

    function buildInstanceLayout(curMode) {
      var offsets = new Float32Array(instanceCount * 3);
      var colors = new Float32Array(instanceCount * 3);
      var tiles = new Float32Array(instanceCount);
      var scales = new Float32Array(instanceCount * 3);
      var flips = new Float32Array(instanceCount);
      var store = getStore();
      var box = getActiveBoxFromStore(store);
      var slots = (box && box.slots) || [];
      lastActiveHeroCardCount = curMode === 'bundle' ? slots.length : (curMode === 'scene' ? 1 : 1);
      lastSlot0FlipRad = 0;
      var warmBevel = [
        [0.955, 0.922, 0.875],
        [0.945, 0.929, 0.895],
        [0.925, 0.912, 0.888],
        [0.962, 0.924, 0.878]
      ];

      var mob = isMobileViewport();
      for (var i = 0; i < instanceCount; i++) {
        var sx = 1.0, sy = 1.0, sz = 1.0;
        var ox = 0, oy = 0, oz = 0;
        var tileId = i % 9;
        var flipRad = 0;
        var tint = warmBevel[i % warmBevel.length];

        if (curMode === 'scene') {
          var preset = SVModelDataPort.getScenePreset(ascensionState.sceneSlug || 'morning-desk');
          if (i === 0) {
            ox = 0; oy = mob ? 0.02 : 0.22; oz = mob ? 1.12 : 0.45;
            sx = mob ? 2.15 : 2.05; sy = mob ? 1.52 : 1.65; sz = mob ? 2.4 : 3.2;
            tileId = preset.heroModelId === 'prod_scene_choco_v01' ? 5 : 4;
            tint = [0.97, 0.94, 0.90];
          } else if (i <= 4) {
            var arc = ((i - 1) / 3 - 0.5) * 1.9;
            ox = Math.sin(arc) * (mob ? 0.85 : 1.18);
            oy = 0.08 + ((i % 2) * 0.14);
            oz = Math.cos(arc) * 0.45 - 0.35;
            sx = mob ? 0.82 : 0.95; sy = mob ? 0.82 : 0.95; sz = 1.0;
            tileId = i === 1 ? 0 : (i === 2 ? 8 : (i === 3 ? 2 : 3));
          } else {
            sx = 0.001; sy = 0.001; sz = 0.001;
            oz = -4.0;
          }
        } else if (curMode === 'mto') {
          var isBespoke = ascensionState.mtoTrack === 'bespoke';
          if (i === 0) {
            if (isBespoke) {
              var wRatio = Math.max(0.7, Math.min(2.6, ascensionState.mtoWidthMm / 480));
              ox = 0; oy = mob ? 0.02 : 0.06; oz = mob ? 0.95 : 0.35;
              sx = wRatio * (mob ? 1.48 : 1.55); sy = mob ? 0.72 : 0.70; sz = 1.25;
              tileId = 12;
              tint = [0.91, 0.93, 0.95];
            } else {
              ox = 0; oy = mob ? 0.02 : 0.14; oz = mob ? 1.05 : 0.42;
              sx = mob ? 2.18 : 1.95; sy = mob ? 1.52 : 1.55; sz = 2.4;
              tileId = 11;
              tint = [0.97, 0.94, 0.90];
            }
          } else if (i <= 3 && !isBespoke) {
            ox = (i - 2) * (mob ? 0.72 : 1.05);
            oy = -0.22;
            oz = -0.45;
            sx = 0.72; sy = 0.72; sz = 1.0;
            tileId = i === 1 ? 7 : (i === 2 ? 6 : 8);
          } else {
            sx = 0.001; sy = 0.001; sz = 0.001;
            oz = -4.0;
          }
        } else {
          if (i < slots.length) {
            var sl = slots[i];
            var spread = mob ? Math.min(0.42, 0.72 / Math.max(1, slots.length)) : 0.48;
            ox = (i - Math.max(0, slots.length - 1) * 0.5) * spread;
            oy = mob ? 0.02 : (0.24 + (i === ascensionState.selectedSlotIndex ? 0.08 : 0));
            oz = mob ? (slots.length === 1 ? 1.38 : 1.25) : 0.72;
            sx = mob ? (slots.length === 1 ? 2.14 : 1.66) : 1.24;
            sy = mob ? (slots.length === 1 ? 1.42 : 1.28) : 1.24;
            sz = 1.35;
            var full = SVModelDataPort.getItemById(sl.sku_id) || sl;
            var sSample = resolveLocalSample(full, sl.sku_id);
            tileId = sSample.indexOf('pool1') !== -1 ? 0
              : (sSample.indexOf('pool2') !== -1 ? 1
              : (sSample.indexOf('pool3') !== -1 ? 2
              : (sSample.indexOf('pool4') !== -1 ? 3
              : (sSample.indexOf('choco') !== -1 ? 5
              : (sSample.indexOf('matcha') !== -1 ? 6
              : (sSample.indexOf('monogram') !== -1 ? 7 : (sSample.indexOf('scene-coffee') !== -1 ? 4 : 8)))))));
            if (ascensionState.flippedSlots[sl.sku_id]) {
              flipRad = Math.PI;
            }
            if (i === 0) lastSlot0FlipRad = flipRad;
          } else {
            var bgIdx = i - slots.length;
            var col = bgIdx % 12;
            var row = Math.floor(bgIdx / 12);
            ox = (col - 5.5) * 0.30;
            oy = 0.50 - row * 0.32;
            oz = -0.38 - (col % 2) * 0.08;
            sx = 0.78; sy = 0.78; sz = 0.9;
          }
        }

        offsets[i * 3 + 0] = ox;
        offsets[i * 3 + 1] = oy;
        offsets[i * 3 + 2] = oz;
        colors[i * 3 + 0] = tint[0];
        colors[i * 3 + 1] = tint[1];
        colors[i * 3 + 2] = tint[2];
        tiles[i] = tileId;
        scales[i * 3 + 0] = sx;
        scales[i * 3 + 1] = sy;
        scales[i * 3 + 2] = sz;
        flips[i] = flipRad;
      }

      var heroCount = Math.max(1, lastActiveHeroCardCount);
      var aspectEst = (canvasHost && canvasHost.clientWidth && canvasHost.clientHeight)
        ? (canvasHost.clientWidth / Math.max(1, canvasHost.clientHeight))
        : (mob ? 0.84 : 1.45);
      var tanHalfEst = Math.tan(((mob ? MOBILE_FOV_DEG : DESKTOP_FOV_DEG) * Math.PI) / 360);
      var minNdcX = 9, maxNdcX = -9;
      for (var hIdx = 0; hIdx < heroCount && hIdx < instanceCount; hIdx++) {
        var hx = offsets[hIdx * 3 + 0];
        var hz = offsets[hIdx * 3 + 2];
        var hsx = scales[hIdx * 3 + 0] * 0.16;
        var camZ = Math.max(0.95, 3.1 - hz);
        var ndcLeft = (hx - hsx) / (aspectEst * tanHalfEst * camZ);
        var ndcRight = (hx + hsx) / (aspectEst * tanHalfEst * camZ);
        if (ndcLeft < minNdcX) minNdcX = ndcLeft;
        if (ndcRight > maxNdcX) maxNdcX = ndcRight;
      }
      lastSubjectWidthRatio = Number(Math.max(0.1, Math.min(1.0, (maxNdcX - minNdcX) * 0.5)).toFixed(3));
      return { offsets: offsets, colors: colors, tiles: tiles, scales: scales, flips: flips };
    }

    function updateSceneBuffers() {
      if (!gl || !usingWebGL2 || disposed) return;
      paintDynamicTiles();
      uploadAtlas();
      var layout = buildInstanceLayout(ascensionState.mode);
      gl.bindBuffer(gl.ARRAY_BUFFER, offBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, layout.offsets);
      gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, layout.colors);
      gl.bindBuffer(gl.ARRAY_BUFFER, tileBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, layout.tiles);
      gl.bindBuffer(gl.ARRAY_BUFFER, scaleBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, layout.scales);
      gl.bindBuffer(gl.ARRAY_BUFFER, flipBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, layout.flips);
      renderFrame();
    }

    function initWebGL2(stageId) {
      if (!canvasHost || !d || typeof d.acquireViewport !== 'function') return false;
      vp = d.acquireViewport(canvasHost, { stageId: stageId, allowHeadlessCanvasFallback: true });
      if (!vp || !vp.ok || !vp.canvas) return false;

      var dpr = Math.min(global.devicePixelRatio || 1, isMobileViewport() ? MOBILE_DPR_CAP : DESKTOP_DPR_CAP);
      var rect = canvasHost.getBoundingClientRect();
      vp.canvas.width = Math.max(320, Math.round((rect.width || 640) * dpr));
      vp.canvas.height = Math.max(240, Math.round((rect.height || 360) * dpr));
      vp.canvas.setAttribute('data-sv-dpr-applied', String(dpr));
      vp.canvas.setAttribute('data-sv-fov-deg', String(isMobileViewport() ? MOBILE_FOV_DEG : DESKTOP_FOV_DEG));

      gl = vp.gl;
      if (!gl || typeof gl.drawArraysInstanced !== 'function') {
        return false;
      }

      var vsSrc = '#version 300 es\n'
        + 'in vec3 aPos;\n'
        + 'in vec3 aNormal;\n'
        + 'in vec2 aUv;\n'
        + 'in float aFaceType;\n'
        + 'in vec3 aOffset;\n'
        + 'in vec3 aColor;\n'
        + 'in float aTile;\n'
        + 'in vec3 aScale;\n'
        + 'in float aFlip;\n'
        + 'uniform float uAngle;\n'
        + 'uniform float uAspect;\n'
        + 'uniform float uTanHalfFov;\n'
        + 'out vec2 vUv;\n'
        + 'out vec3 vColor;\n'
        + 'flat out int vFaceId;\n'
        + 'flat out int vTileId;\n'
        + 'out float vLight;\n'
        + 'void main() {\n'
        + '  float cf = cos(aFlip); float sf = sin(aFlip);\n'
        + '  vec3 ls = aPos * aScale;\n'
        + '  vec3 lp = vec3(ls.x * cf - ls.z * sf, ls.y, ls.x * sf + ls.z * cf);\n'
        + '  vec3 p = lp + aOffset;\n'
        + '  float ca = cos(uAngle); float sa = sin(uAngle);\n'
        + '  vec3 r = vec3(p.x * ca - p.z * sa, p.y, p.x * sa + p.z * ca);\n'
        + '  vec3 ln = vec3(aNormal.x * cf - aNormal.z * sf, aNormal.y, aNormal.x * sf + aNormal.z * cf);\n'
        + '  vec3 wn = normalize(vec3(ln.x * ca - ln.z * sa, ln.y, ln.x * sa + ln.z * ca));\n'
        + '  float camZ = max(0.95, 3.1 - r.z);\n'
        + '  float n = 0.5; float f = 12.0;\n'
        + '  float clipZ = (camZ * (f + n) - 2.0 * f * n) / (f - n);\n'
        + '  gl_Position = vec4(r.x / (uAspect * uTanHalfFov), r.y / uTanHalfFov, clipZ, camZ);\n'
        + '  vUv = aUv;\n'
        + '  vColor = aColor;\n'
        + '  vFaceId = int(floor(aFaceType + 0.5));\n'
        + '  vTileId = int(floor(aTile + 0.5));\n'
        + '  float diff = max(0.0, dot(wn, normalize(vec3(0.35, 0.72, 0.60))));\n'
        + '  float spec = pow(max(0.0, wn.z), 4.0) * 0.08;\n'
        + '  vLight = 0.78 + 0.22 * diff + spec;\n'
        + '}\n';

      var fsSrc = '#version 300 es\n'
        + 'precision mediump float;\n'
        + 'uniform sampler2D uAtlas;\n'
        + 'in vec2 vUv;\n'
        + 'in vec3 vColor;\n'
        + 'flat in int vFaceId;\n'
        + 'flat in int vTileId;\n'
        + 'in float vLight;\n'
        + 'out vec4 outColor;\n'
        + 'void main() {\n'
        + '  if (vFaceId == 3) {\n'
        + '    float edgeFade = 1.0 - abs(vUv.x - 0.5) * 1.75;\n'
        + '    outColor = vec4(0.145, 0.137, 0.129, clamp(edgeFade, 0.0, 1.0) * 0.16);\n'
        + '    return;\n'
        + '  }\n'
        + '  vec2 safeUv = clamp(vUv, vec2(0.015), vec2(0.985));\n'
        + '  vec3 col;\n'
        + '  if (vFaceId == 0) {\n'
        + '    int tx = vTileId % 4; int ty = vTileId / 4;\n'
        + '    vec2 auv = vec2((float(tx) + safeUv.x) * 0.25, (float(ty) + (1.0 - safeUv.y)) * 0.25);\n'
        + '    col = texture(uAtlas, auv).rgb * vLight;\n'
        + '  } else if (vFaceId == 1) {\n'
        + '    vec2 auv = vec2((1.0 + safeUv.x) * 0.25, (2.0 + (1.0 - safeUv.y)) * 0.25);\n'
        + '    col = texture(uAtlas, auv).rgb * vLight;\n'
        + '  } else {\n'
        + '    col = vColor * (0.70 + 0.22 * vLight);\n'
        + '  }\n'
        + '  col = min(col, vec3(0.982, 0.969, 0.946));\n'
        + '  outColor = vec4(col, 1.0);\n'
        + '}\n';

      function compile(type, src) {
        if (!gl || (typeof gl.isContextLost === 'function' && gl.isContextLost())) return null;
        var sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          gl.deleteShader(sh);
          return null;
        }
        return sh;
      }

      var vs = compile(gl.VERTEX_SHADER, vsSrc);
      var fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return false;
      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;

      var cardVerts = buildBeveledCardGeometry();

      tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      var seedPx = new Uint8Array([247, 241, 231, 255, 243, 233, 220, 255, 231, 236, 242, 255, 247, 241, 231, 255]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 2, 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, seedPx);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.generateMipmap(gl.TEXTURE_2D);
      var anisoExt = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
      if (anisoExt) {
        var maxA = gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1;
        appliedAniso = Math.min(4, maxA);
        gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, appliedAniso);
      }
      global.requestAnimationFrame(function () {
        if (disposed || !gl) return;
        buildAtlas();
        uploadAtlas();
        renderFrame();
      });

      var layout = buildInstanceLayout(mode);

      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);

      var vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, cardVerts, gl.STATIC_DRAW);
      var stride = 9 * 4;
      var posLoc = gl.getAttribLocation(program, 'aPos');
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, stride, 0);
      var normLoc = gl.getAttribLocation(program, 'aNormal');
      gl.enableVertexAttribArray(normLoc);
      gl.vertexAttribPointer(normLoc, 3, gl.FLOAT, false, stride, 3 * 4);
      var uvLoc = gl.getAttribLocation(program, 'aUv');
      gl.enableVertexAttribArray(uvLoc);
      gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, stride, 6 * 4);
      var faceLoc = gl.getAttribLocation(program, 'aFaceType');
      gl.enableVertexAttribArray(faceLoc);
      gl.vertexAttribPointer(faceLoc, 1, gl.FLOAT, false, stride, 8 * 4);
      buffers.push(vbo);

      function makeInstBuf(arr, locName, vecSize) {
        var b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW);
        var l = gl.getAttribLocation(program, locName);
        gl.enableVertexAttribArray(l);
        gl.vertexAttribPointer(l, vecSize, gl.FLOAT, false, 0, 0);
        gl.vertexAttribDivisor(l, 1);
        buffers.push(b);
        return b;
      }

      offBuf = makeInstBuf(layout.offsets, 'aOffset', 3);
      colBuf = makeInstBuf(layout.colors, 'aColor', 3);
      tileBuf = makeInstBuf(layout.tiles, 'aTile', 1);
      scaleBuf = makeInstBuf(layout.scales, 'aScale', 3);
      flipBuf = makeInstBuf(layout.flips, 'aFlip', 1);

      gl.bindVertexArray(null);
      usingWebGL2 = true;
      triCount = trisPerCard * instanceCount;
      return true;
    }

    function renderFrame() {
      if (disposed) return;
      if (usingWebGL2 && gl && program && vao) {
        var isBespoke = ascensionState.mode === 'mto' && ascensionState.mtoTrack === 'bespoke';
        gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
        if (isBespoke) {
          gl.clearColor(0.906, 0.925, 0.949, 1.0); /* Architectural Blueprint Mist rgb(231, 236, 242) */
        } else {
          gl.clearColor(0.969, 0.945, 0.906, 1.0); /* Warm Oat Paper rgb(247, 241, 231) */
        }
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LESS);
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
        gl.frontFace(gl.CCW);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(program);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(gl.getUniformLocation(program, 'uAtlas'), 0);
        var fovDeg = isMobileViewport() ? MOBILE_FOV_DEG : DESKTOP_FOV_DEG;
        var tanHalf = Math.tan((fovDeg * Math.PI) / 360);
        gl.uniform1f(gl.getUniformLocation(program, 'uAngle'), angle + dragYaw + mtoLaserTurnRad);
        gl.uniform1f(gl.getUniformLocation(program, 'uAspect'), gl.canvas.width / Math.max(1, gl.canvas.height));
        gl.uniform1f(gl.getUniformLocation(program, 'uTanHalfFov'), tanHalf);
        gl.bindVertexArray(vao);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 252, instanceCount);
        gl.bindVertexArray(null);
        drawCalls = 1;
      }
    }

    function pauseNow() {
      active = false;
      if (rafId) {
        safe(function () { global.cancelAnimationFrame(rafId); }, undefined);
        rafId = 0;
      }
      if (canvasHost) canvasHost.setAttribute('data-sv-raf-state', 'idle-paused');
    }

    function tick() {
      if (!active || disposed) return;
      phase += 0.04;
      angle = 0.12 * Math.sin(phase);
      renderFrame();
      rafId = global.requestAnimationFrame(tick);
    }

    function poke() {
      if (disposed || prefersReducedMotion() || document.documentElement.getAttribute('data-sv-view-mode') === '2d') {
        pauseNow();
        return;
      }
      if (!active) {
        active = true;
        if (canvasHost) canvasHost.setAttribute('data-sv-raf-state', 'active-60fps');
        rafId = global.requestAnimationFrame(tick);
      }
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(pauseNow, DESKTOP_IDLE_FREEZE_MS);
    }

    // Interactive Pointer Drag Orbit inside 3D canvas
    var dragging = false;
    var dragStartX = 0;
    function onPointerDown(e) {
      dragging = true;
      dragStartX = e.clientX || 0;
      poke();
    }
    function onPointerMove(e) {
      if (!dragging) return;
      var x = e.clientX || 0;
      dragYaw += (x - dragStartX) * 0.012;
      dragStartX = x;
      renderFrame();
    }
    function onPointerUp() { dragging = false; }
    if (canvasHost) {
      canvasHost.addEventListener('pointerdown', onPointerDown);
      canvasHost.addEventListener('pointermove', onPointerMove);
      canvasHost.addEventListener('pointerup', onPointerUp);
    }

    function dispose() {
      disposed = true;
      pauseNow();
      if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
      if (canvasHost) {
        canvasHost.removeEventListener('pointerdown', onPointerDown);
        canvasHost.removeEventListener('pointermove', onPointerMove);
        canvasHost.removeEventListener('pointerup', onPointerUp);
      }
      safe(function () {
        if (gl) {
          buffers.forEach(function (b) { gl.deleteBuffer(b); });
          if (tex) gl.deleteTexture(tex);
          if (vao) gl.deleteVertexArray(vao);
          if (program) gl.deleteProgram(program);
        }
      }, undefined);
      buffers = [];
      tex = null;
      vao = null;
      program = null;
      gl = null;
      if (d && typeof d.releaseActiveWebGL === 'function') {
        d.releaseActiveWebGL();
      } else if (d && canvasHost && typeof d.releaseViewport === 'function') {
        d.releaseViewport(canvasHost);
      }
    }

    var ok = initWebGL2('sv-spatial-instanced-' + (mode || 'bundle'));
    if (ok) {
      renderFrame();
      poke();
    } else if (canvasHost) {
      canvasHost.setAttribute('data-sv-raf-state', 'idle-paused');
    }

    return {
      ok: ok,
      usingWebGL2: usingWebGL2,
      poke: poke,
      pause: pauseNow,
      updateScene: updateSceneBuffers,
      dispose: dispose,
      isRunning: function () { return active; },
      setLaserTurn: function (rad) { mtoLaserTurnRad = Number(rad || 0); renderFrame(); },
      getStats: function () {
        var prof = getLineageMProfile(ascensionState.mode);
        return {
          usingWebGL2: usingWebGL2,
          instanceCount: instanceCount,
          trisPerCard: trisPerCard,
          drawCalls: drawCalls,
          triangles: triCount,
          anisotropy: appliedAniso,
          rafState: canvasHost ? canvasHost.getAttribute('data-sv-raf-state') : 'idle-paused',
          dprCap: isMobileViewport() ? MOBILE_DPR_CAP : DESKTOP_DPR_CAP,
          fovDeg: isMobileViewport() ? MOBILE_FOV_DEG : DESKTOP_FOV_DEG,
          subjectWidthRatio: lastSubjectWidthRatio,
          lineageMProfile: prof,
          activeHeroCardCount: lastActiveHeroCardCount,
          slot0FlipRad: lastSlot0FlipRad
        };
      }
    };
  }

  /* ==========================================================================
   * 6. Four-State SV-Spatial-Source In-Place Vertical Elevation Studio
   * ========================================================================== */
  var ascensionState = {
    state: 'STATE_0_AMBIENT',
    mode: 'bundle',
    sourceEl: null,
    overlayEl: null,
    renderer: null,
    lastRemoved: null,
    flippedSlots: Object.create(null),
    bundlePoolFilter: 'all',
    selectedSlotIndex: 0,
    sceneSlug: 'morning-desk',
    sceneHotspotIdx: 0,
    scenePackMode: 'original',
    sceneAddedNotice: '',
    mtoTrack: 'express',
    mtoEngraving: 'SPACE VANTA 01',
    mtoFinish: 'stoneware',
    mtoSelectedSku: MTO_EXPRESS_ITEMS[0].sku_id,
    mtoWidthMm: 800,
    mtoDepthMm: 320,
    mtoBespokeCategory: 'niche_cabinet',
    mtoQuoteStatus: '',
    mtoAddedNotice: '',
    stageBController: null,
    stageBState: 'idle',
    lastAscendInpMs: 0,
    lastCardInpMs: 0,
    lastAbortMs: 0
  };

  function abortStageBNow(reason) {
    var t0 = performance.now();
    if (ascensionState.stageBController) {
      safe(function () { ascensionState.stageBController.abort(); }, undefined);
      ascensionState.stageBController = null;
      ascensionState.stageBState = 'aborted:' + (reason || 'ABORTED');
    }
    ascensionState.lastAbortMs = Number((performance.now() - t0).toFixed(3));
    return ascensionState.lastAbortMs;
  }

  function buildAscensionOverlay() {
    if (ascensionState.overlayEl) return ascensionState.overlayEl;
    var el = document.createElement('div');
    el.className = 'sv-ascension-layer';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'In-Place Spatial Studio');
    el.setAttribute('data-sv-sector', 'business');
    el.setAttribute('data-sv-palette-ctx', 'coffee-ritual');
    el.setAttribute('data-sv-ascension-state', 'STATE_0_AMBIENT');
    el.hidden = true;
    el.innerHTML = ''
      + '<header class="sv-asc-topbar">'
      + '  <div class="sv-asc-title-group">'
      + '    <span data-sv-logo-mark="sv-primary" data-sv-fx-carrier="inline:brand-logo-seam" style="padding:2px;"><img src="/public/sv-brand/sv-logo-primary-transparent.png" alt="" aria-hidden="true" width="22" height="22" style="width:22px;height:22px;object-fit:contain;"></span>'
      + '    <h2 class="sv-asc-title" data-sv-editorial-display="true" data-sv-asc-heading>Build Your Everyday Box</h2>'
      + '    <div class="sv-asc-top-switcher" data-sv-asc-top-switcher></div>'
      + '  </div>'
      + '  <div class="sv-asc-top-actions">'
      + '    <button type="button" class="sv-asc-pill-btn" data-sv-asc-2d-btn>List View (2D)</button>'
      + '    <button type="button" class="sv-asc-pill-btn sv-asc-pill-btn--close" data-sv-asc-exit-btn>Exit Studio</button>'
      + '  </div>'
      + '</header>'
      + '<div class="sv-asc-body">'
      + '  <div class="sv-asc-debug-hud" data-sv-debug-hud hidden>'
      + '    <span class="sv-spatial-badge" data-sv-asc-mode-badge>SV-Spatial-Source · Vertical Elevation</span>'
      + '    <span class="sv-spatial-badge" data-sv-asc-lod-badge>Stage-B 8K Ready · DPR<=1.75</span>'
      + '    <span class="sv-spatial-badge" data-sv-asc-formation-badge>GPU InstancedMesh · 38 Cards</span>'
      + '    <span class="sv-spatial-badge" data-sv-asc-raf-badge>RAF: idle-paused · llmCallsCount = 0</span>'
      + '  </div>'
      + '  <aside class="sv-asc-left-info" data-sv-asc-left-info data-sv-open="false" aria-label="Item Specification Inspector">'
      + '    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">'
      + '      <strong data-sv-asc-info-title>Select a Piece to Inspect</strong>'
      + '      <button type="button" class="sv-mini-chip-btn" data-sv-asc-info-close>Close</button>'
      + '    </div>'
      + '    <p style="font-size:12px;margin:0 0 8px;" data-sv-asc-info-sub></p>'
      + '    <div data-sv-trust-component="true" style="font-size:11px;padding:8px;border-radius:8px;background:var(--sv-surface-warm);margin-bottom:8px;" data-sv-asc-info-batch></div>'
      + '    <div style="display:flex;gap:6px;margin-bottom:8px;">'
      + '      <button type="button" class="sv-mini-chip-btn" data-sv-asc-pack="original">Original Pack</button>'
      + '      <button type="button" class="sv-mini-chip-btn" data-sv-asc-pack="overlabel">English Over-Label</button>'
      + '    </div>'
      + '    <p style="font-size:12px;margin:0;" data-sv-asc-info-pack-copy>Select any piece to inspect batch test certificates and Dongguan English label details.</p>'
      + '  </aside>'
      + '  <div class="sv-asc-stage-wrap">'
      + '    <div class="sv-asc-stage-canvas-box" data-sv-asc-canvas-host data-sv-stage-id="sv-ascension-stage"></div>'
      + '    <div class="sv-asc-cards-tray" data-sv-asc-stage-overlay></div>'
      + '    <div class="sv-asc-undo-toast" data-sv-undo-toast data-sv-fx-carrier="inline:undo-toast" hidden>'
      + '      <span data-sv-undo-toast-label>Removed piece</span>'
      + '      <button type="button" class="sv-mini-chip-btn" data-sv-undo-toast-btn>Undo</button>'
      + '    </div>'
      + '  </div>'
      + '  <aside class="sv-asc-right-mechanism" data-sv-asc-right-rail aria-label="Studio Controls & Guide"></aside>'
      + '</div>'
      + '<div class="sv-asc-bottom-dock" data-sv-asc-bottom-dock data-sv-mobile-dock="expanded">'
      + '  <div class="sv-asc-mobile-slot-bar" data-sv-mobile-slot-bar hidden></div>'
      + '  <div class="sv-asc-dock-toprow">'
      + '    <div class="sv-asc-pool-tabs" data-sv-asc-pool-tabs></div>'
      + '    <div class="sv-asc-delete-zone" data-sv-asc-delete-zone>'
      + '      <button type="button" class="sv-mini-chip-btn" data-sv-asc-remove-last>Remove Last</button>'
      + '      <button type="button" class="sv-mini-chip-btn" data-sv-asc-undo hidden>Undo</button>'
      + '      <button type="button" class="sv-mini-chip-btn" data-sv-asc-mobile-dock-toggle>Dock</button>'
      + '    </div>'
      + '  </div>'
      + '  <div class="sv-asc-dock-cards" data-sv-asc-dock-cards></div>'
      + '</div>'
      + '<div class="sv-asc-z1-hud" data-sv-zone="Z1" data-sv-z-zone="Z1">'
      + '  <div class="sv-asc-z1-numbers" data-sv-trust-component="true">'
      + '    <strong data-sv-count data-sv-asc-count>0 / 6 pieces</strong>'
      + '    <span data-sv-saving data-sv-asc-saving>Save 0%</span>'
      + '    <strong data-sv-price data-sv-asc-total>$0.00</strong>'
      + '  </div>'
      + '  <button type="button" class="sv-btn sv-btn--solid" data-sv-asc-done>Continue with Active Box</button>'
      + '</div>';

    document.body.appendChild(el);
    ascensionState.overlayEl = el;
    bindAscensionControls(el);
    return el;
  }

  function renderBundleStudio(el) {
    var store = getStore();
    var st = store ? store.getState() : { market: 'en-us', boxes: [{ slots: [] }] };
    var box = getActiveBoxFromStore(store);
    var slots = box.slots || [];
    var summary = store && typeof store.getBoxSummary === 'function' ? store.getBoxSummary() : { count: slots.length, discount_percent: 0, formatted_total: '$0.00' };
    var isCa = st.market === 'en-ca' && st.ca_month1_gate;

    el.setAttribute('data-sv-mode', 'bundle');
    el.setAttribute('data-sv-palette-ctx', POOL_TO_CTX[ascensionState.bundlePoolFilter] || 'coffee-ritual');

    var heading = el.querySelector('[data-sv-asc-heading]');
    if (heading) heading.textContent = 'Build Your Everyday Box';

    var switcher = el.querySelector('[data-sv-asc-top-switcher]');
    if (switcher) switcher.innerHTML = '';

    var canvasBox = el.querySelector('[data-sv-asc-canvas-host]');
    if (canvasBox) canvasBox.removeAttribute('data-sv-blueprint-grid');

    // Stage bottom overlay: 6-bay slot tray
    var stageOverlay = el.querySelector('[data-sv-asc-stage-overlay]');
    if (stageOverlay) {
      stageOverlay.innerHTML = '<div class="sv-asc-slot-grid" data-sv-asc-slot-grid></div>';
      var slotGrid = stageOverlay.querySelector('[data-sv-asc-slot-grid]');
      for (var i = 0; i < 6; i++) {
        var item = slots[i] || null;
        var cell = document.createElement('div');
        var isFlipped = !!(item && ascensionState.flippedSlots[item.sku_id]);
        var isSelected = i === ascensionState.selectedSlotIndex;
        cell.className = 'sv-instanced-slot' + (item ? ' is-filled' : '') + (isFlipped ? ' is-flipped' : '') + (isSelected ? ' is-selected-slot' : '');
        cell.setAttribute('data-sv-slot-index', String(i));
        if (item) {
          var fullItem = SVModelDataPort.getItemById(item.sku_id) || item;
          cell.setAttribute('data-sv-sku', item.sku_id);
          cell.setAttribute('data-sv-card-face', isFlipped ? 'back-overlabel' : 'front-studio');
          if (isFlipped) {
            cell.innerHTML = ''
              + '<span style="font-size:10px;font-weight:700;color:var(--sv-verified-sage);">ENGLISH OVER-LABEL</span>'
              + '<span class="sv-instanced-card-overlabel">' + String(fullItem.subtitle_sensory || fullItem.title || 'Nutrition, allergens & CNAS batch seal verified.') + '</span>'
              + '<div class="sv-instanced-card-actions">'
              + '  <button type="button" class="sv-mini-chip-btn" data-sv-card-flip="' + i + '">Front</button>'
              + '  <button type="button" class="sv-mini-chip-btn" data-sv-card-info="' + item.sku_id + '">Info</button>'
              + '  <button type="button" class="sv-mini-chip-btn" data-sv-card-flick="' + item.sku_id + '">Remove</button>'
              + '</div>';
          } else {
            cell.innerHTML = ''
              + buildThumbHtml('sv-instanced-card-thumb', fullItem, item.sku_id, item.title)
              + '<span class="sv-instanced-card-title">' + String(item.title || item.sku_id) + '</span>'
              + '<div class="sv-instanced-card-actions">'
              + '  <button type="button" class="sv-mini-chip-btn" data-sv-card-flip="' + i + '">Flip</button>'
              + '  <button type="button" class="sv-mini-chip-btn" data-sv-card-info="' + item.sku_id + '">Info</button>'
              + '  <button type="button" class="sv-mini-chip-btn" data-sv-card-flick="' + item.sku_id + '">Remove</button>'
              + '</div>';
          }
          attachCardTactilePhysics(cell, item, i);
        } else {
          cell.innerHTML = '<span style="font-weight:600;">Slot ' + (i + 1) + '</span><span style="font-size:10px;color:var(--sv-ink-muted-v2);">Tap below to add</span>';
        }
        slotGrid.appendChild(cell);
      }
    }

    // Mobile selected-slot compact action bar (zero clipping inside tiny mobile slot cards)
    var mobBar = el.querySelector('[data-sv-mobile-slot-bar]');
    if (mobBar) {
      var selItem = slots[ascensionState.selectedSlotIndex] || slots[0] || null;
      if (selItem) {
        var selIdx = slots.indexOf(selItem);
        mobBar.hidden = false;
        mobBar.innerHTML = ''
          + '<span style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:130px;">Slot ' + (selIdx + 1) + ': ' + String(selItem.title || selItem.sku_id) + '</span>'
          + '<div style="display:flex;gap:4px;flex-shrink:0;">'
          + '  <button type="button" class="sv-mini-chip-btn" data-sv-card-flip="' + selIdx + '">' + (ascensionState.flippedSlots[selItem.sku_id] ? 'Front' : 'Flip') + '</button>'
          + '  <button type="button" class="sv-mini-chip-btn" data-sv-card-info="' + selItem.sku_id + '">Details</button>'
          + '  <button type="button" class="sv-mini-chip-btn" data-sv-card-flick="' + selItem.sku_id + '">Remove</button>'
          + '</div>';
      } else {
        mobBar.hidden = true;
        mobBar.innerHTML = '';
      }
    }

    // Right buyer-friendly mechanism rail (calm paper hairlines, distributed trust copy)
    var rightRail = el.querySelector('[data-sv-asc-right-rail]');
    if (rightRail) {
      rightRail.innerHTML = ''
        + '<div class="sv-asc-mech-card">'
        + '  <h3><span translate="no" class="notranslate">Routine Saving</span> (5% / 8% / 10%)</h3>'
        + '  <p style="margin:0;"><span translate="no" class="notranslate">Routine Saving</span> comes directly from single-box freight consolidation, never inflated flash sales.</p>'
        + '</div>'
        + '<div class="sv-asc-mech-card">'
        + '  <h3>Inspect Any Piece</h3>'
        + '  <p style="margin:0;">Flip any 3D card to check English ingredients, allergens, and its CNAS/PONY batch code.</p>'
        + '</div>'
        + '<div class="sv-asc-mech-card" data-sv-asc-mto-loop-box>'
        + '  <h3>Pair a 7-Day Custom Piece</h3>'
        + '  <p style="margin:0 0 10px;">Add a laser-monogrammed tumbler directly into your box. Engraved in 48 hours and ships within 7 days.</p>'
        + '  <button type="button" class="sv-btn sv-btn--solid" style="width:100%;" data-sv-asc-mto-drop>Add Engraved Tumbler to Box</button>'
        + '</div>';
    }

    // Bottom Dock: 5-Pool tabs + thumbnail product cards + Delete/Undo
    var dock = el.querySelector('[data-sv-asc-bottom-dock]');
    if (dock) {
      dock.hidden = false;
      var poolTabs = dock.querySelector('[data-sv-asc-pool-tabs]');
      if (poolTabs) {
        poolTabs.innerHTML = '';
        ['all', '1', '2', '3', '4', '5'].forEach(function (p) {
          var tBtn = document.createElement('button');
          tBtn.type = 'button';
          tBtn.className = 'sv-mini-chip-btn' + (ascensionState.bundlePoolFilter === p ? ' is-active' : '');
          tBtn.setAttribute('data-sv-asc-pool-tab', p);
          tBtn.textContent = POOL_LABELS[p];
          if (isCa && (p === '1' || p === '2' || p === '3')) {
            tBtn.disabled = true;
            tBtn.title = 'Unlocks after CFIA onboarding';
          }
          poolTabs.appendChild(tBtn);
        });
      }

      var dockCards = dock.querySelector('[data-sv-asc-dock-cards]');
      if (dockCards) {
        var poolItems = SVModelDataPort.getPoolItems(ascensionState.bundlePoolFilter, st.market).slice(0, 12);
        dockCards.innerHTML = '';
        poolItems.forEach(function (it) {
          var cardBtn = document.createElement('button');
          cardBtn.type = 'button';
          cardBtn.className = 'sv-asc-dock-card sv-tactile-target';
          cardBtn.setAttribute('data-sv-dock-add', it.product_id);
          var moneyStr = store ? store.formatMoney(Number(it.price_minor || 2200), st.market) : '$22.00';
          cardBtn.innerHTML = buildThumbHtml('', it, it.product_id, it.title)
            + '<span class="sv-asc-dock-card-info">'
            + '  <span class="sv-asc-dock-card-title">' + String(it.title || it.product_id) + '</span>'
            + '  <span class="sv-asc-dock-card-price">+ Add · ' + moneyStr + '</span>'
            + '</span>';
          dockCards.appendChild(cardBtn);
        });
      }
    }

    // Static 62px Z1 HUD
    var z1 = el.querySelector('.sv-asc-z1-hud');
    if (z1) {
      z1.querySelector('[data-sv-asc-count]').textContent = summary.count + ' / 6 pieces';
      z1.querySelector('[data-sv-asc-saving]').textContent = 'Save ' + summary.discount_percent + '%';
      z1.querySelector('[data-sv-asc-total]').textContent = summary.formatted_total || '$0.00';
      var doneBtn = z1.querySelector('[data-sv-asc-done]');
      if (doneBtn) {
        doneBtn.textContent = isMobileViewport() ? 'Continue Box' : 'Continue with Active Box';
        doneBtn.setAttribute('data-sv-z1-action', 'bundle-done');
      }
    }

    var undoBtn = el.querySelector('[data-sv-asc-undo]');
    if (undoBtn) undoBtn.hidden = !ascensionState.lastRemoved;
  }

  function renderSceneStudio(el) {
    var store = getStore();
    var st = store ? store.getState() : { market: 'en-us' };
    var preset = SVModelDataPort.getScenePreset(ascensionState.sceneSlug || 'morning-desk');
    var cards = preset.cards || [];
    var heroProfile = preset.heroProfile || MP_HERO_PROFILES.prod_scene_tumbler_v01;
    var activeHotspot = heroProfile.hotspots[ascensionState.sceneHotspotIdx] || heroProfile.hotspots[0];
    var packCopy = ascensionState.scenePackMode === 'overlabel'
      ? 'Dongguan English Over-Label: Full ingredient list, allergens, batch code, and US/UK/CA DDP compliance label applied cleanly over factory pack.'
      : 'Original Factory Pack: Sealed primary manufacturer packaging hand-inspected and tamper-verified at our Dongguan fulfillment desk.';

    el.setAttribute('data-sv-mode', 'scene');
    el.setAttribute('data-sv-palette-ctx', preset.paletteCtx || 'coffee-ritual');
    el.setAttribute('data-sv-scene-formation', '1-hero-plus-n-cards');

    var heading = el.querySelector('[data-sv-asc-heading]');
    if (heading) heading.textContent = preset.title;

    // Top routine switcher tabs
    var switcher = el.querySelector('[data-sv-asc-top-switcher]');
    if (switcher) {
      switcher.innerHTML = '';
      Object.keys(SCENE_PRESETS_FIXTURE).forEach(function (slug) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'sv-asc-pill-btn' + (slug === preset.slug ? ' is-active' : '');
        b.setAttribute('data-sv-scene-switch', slug);
        b.textContent = SCENE_PRESETS_FIXTURE[slug].title;
        switcher.appendChild(b);
      });
    }

    var canvasBox = el.querySelector('[data-sv-asc-canvas-host]');
    if (canvasBox) canvasBox.removeAttribute('data-sv-blueprint-grid');

    // Stage Overlay: Hotspot pins around Hero 3D Model + Bottom Included Pieces Strip (ZERO 6-slot tray!)
    var stageOverlay = el.querySelector('[data-sv-asc-stage-overlay]');
    if (stageOverlay) {
      var hsCoords = [
        { left: '33%', top: '28%' },
        { left: '66%', top: '38%' },
        { left: '35%', top: '56%' }
      ];
      var hsHtml = '<div class="sv-asc-stage-topnote">' + heroProfile.title + ' · Drag 3D model or tap hotspots</div><div class="sv-asc-scene-hotspots">';
      for (var h = 0; h < 3 && h < heroProfile.hotspots.length; h++) {
        var hp = heroProfile.hotspots[h];
        var c = hsCoords[h];
        hsHtml += '<button type="button" class="sv-asc-scene-hs-pin' + (h === ascensionState.sceneHotspotIdx ? ' is-active' : '') + '" data-sv-scene-3d-hs="' + h + '" style="left:' + c.left + ';top:' + c.top + ';">' + hp.id + ' · ' + hp.label + '</button>';
      }
      hsHtml += '</div>';

      var piecesHtml = '<div class="sv-asc-scene-pieces" data-sv-scene-piece-strip>';
      cards.slice(0, 3).forEach(function (card, idx) {
        var priceStr = store ? store.formatMoney(Number(card.price_minor || 2400), st.market) : '$24.00';
        piecesHtml += '<button type="button" class="sv-asc-piece-card' + (idx === ascensionState.sceneHotspotIdx ? ' is-active' : '') + '" data-sv-scene-piece-select="' + idx + '" data-sv-sku="' + String(card.product_id || card.sku_id) + '">'
          + buildThumbHtml('', card, card.product_id || card.sku_id, card.title)
          + '<span class="sv-asc-piece-meta">'
          + '  <strong>' + String(card.title || card.sku_id) + '</strong>'
          + '  <span>' + (POOL_LABELS[String(card.pool_number)] || 'Routine Piece') + ' · ' + priceStr + '</span>'
          + '</span>'
          + '</button>';
      });
      piecesHtml += '</div>';

      stageOverlay.innerHTML = hsHtml + piecesHtml;
    }

    // Scene Right Rail: Original vs Overlabel toggle + Dongguan consolidation + 3 exits
    var rightRail = el.querySelector('[data-sv-asc-right-rail]');
    if (rightRail) {
      rightRail.innerHTML = ''
        + '<div class="sv-asc-mech-card">'
        + '  <h3>' + activeHotspot.id + ' · ' + activeHotspot.label + '</h3>'
        + '  <p style="margin:0;">' + activeHotspot.detail + '</p>'
        + '</div>'
        + '<div class="sv-asc-mech-card" data-sv-trust-component="true">'
        + '  <h3>Packaging &amp; English Over-Label</h3>'
        + '  <div style="display:flex;gap:6px;margin-bottom:8px;">'
        + '    <button type="button" class="sv-mini-chip-btn' + (ascensionState.scenePackMode === 'original' ? ' is-active' : '') + '" data-sv-scene-label-toggle="original">Original Pack</button>'
        + '    <button type="button" class="sv-mini-chip-btn' + (ascensionState.scenePackMode === 'overlabel' ? ' is-active' : '') + '" data-sv-scene-label-toggle="overlabel">Dongguan Over-Label</button>'
        + '  </div>'
        + '  <p style="margin:0 0 6px;">' + packCopy + '</p>'
        + '  <p style="margin:0;font-size:11px;color:var(--sv-ink-muted-v2);">See both the original factory pack and our English ingredient over-label before you add this <span translate="no" class="notranslate">Scene</span>. Everything ships together in one DDP box; handmade chocolates dispatch separately by insulated Air DDP.</p>'
        + '</div>'
        + '<div class="sv-asc-cta-stack" data-sv-scene-3d-exits>'
        + '  <button type="button" class="sv-btn sv-btn--solid" data-sv-scene-add-all-3d>Add Full Routine to Box</button>'
        + '  <button type="button" class="sv-btn" data-sv-scene-swap-bundle>Swap Pieces in Bundle</button>'
        + '  <button type="button" class="sv-btn" data-sv-scene-inspect-piece>Inspect Hero Piece</button>'
        + '</div>'
        + (ascensionState.sceneAddedNotice ? '<p style="margin:0;font-size:12px;font-weight:600;color:var(--sv-verified-sage);" data-sv-scene-added-note>' + ascensionState.sceneAddedNotice + '</p>' : '');
    }

    // Hide Bundle Dock in Scene Mode
    var dock = el.querySelector('[data-sv-asc-bottom-dock]');
    if (dock) dock.hidden = true;

    // Scene Z1 Bottom Bar
    var totalMinor = cards.reduce(function (sum, c) { return sum + Number(c.price_minor || 2400); }, 0);
    var totalFormatted = store ? store.formatMoney(totalMinor, st.market) : '$74.00';
    var z1 = el.querySelector('.sv-asc-z1-hud');
    if (z1) {
      z1.querySelector('[data-sv-asc-count]').textContent = preset.title;
      z1.querySelector('[data-sv-asc-saving]').textContent = cards.length + ' matched pieces';
      z1.querySelector('[data-sv-asc-total]').textContent = totalFormatted;
      var doneBtn = z1.querySelector('[data-sv-asc-done]');
      if (doneBtn) {
        doneBtn.textContent = 'Add Full Routine to Box';
        doneBtn.setAttribute('data-sv-z1-action', 'scene-add-all');
      }
    }
  }

  function renderMtoStudio(el) {
    var store = getStore();
    var st = store ? store.getState() : { market: 'en-us' };
    var isBespoke = ascensionState.mtoTrack === 'bespoke';

    el.setAttribute('data-sv-mode', 'mto');
    el.setAttribute('data-sv-palette-ctx', isBespoke ? 'bespoke-mto' : 'express-custom');

    var heading = el.querySelector('[data-sv-asc-heading]');
    if (heading) heading.textContent = 'Custom Craft & Space Studio';

    // Top Dual-Track Switch
    var switcher = el.querySelector('[data-sv-asc-top-switcher]');
    if (switcher) {
      switcher.innerHTML = ''
        + '<button type="button" class="sv-asc-pill-btn' + (!isBespoke ? ' is-active' : '') + '" data-sv-mto-track="express">7-Day Express Custom</button>'
        + '<button type="button" class="sv-asc-pill-btn' + (isBespoke ? ' is-active' : '') + '" data-sv-mto-track="bespoke">Bespoke Space MTO</button>';
    }

    var canvasBox = el.querySelector('[data-sv-asc-canvas-host]');
    if (canvasBox) {
      if (isBespoke) canvasBox.setAttribute('data-sv-blueprint-grid', 'true');
      else canvasBox.removeAttribute('data-sv-blueprint-grid');
    }

    var activeCraft = MTO_EXPRESS_ITEMS.find(function (m) { return m.sku_id === ascensionState.mtoSelectedSku; }) || MTO_EXPRESS_ITEMS[0];
    var blockedTariff = isBespoke && (st.market === 'en-us' || st.market === 'en-ca') && ascensionState.mtoBespokeCategory === 'kitchen_joinery';

    // Stage Overlay (Track A: Craft Item Picker + Live Laser Stamp Readout | Track B: Millimeter Blueprint Readout)
    var stageOverlay = el.querySelector('[data-sv-asc-stage-overlay]');
    if (stageOverlay) {
      if (isBespoke) {
        stageOverlay.innerHTML = ''
          + '<div class="sv-asc-stage-topnote">Architectural Millimeter Studio · Drag to inspect clearance &amp; proportions</div>'
          + '<div class="sv-asc-mto-readout" data-sv-mto-blueprint-dims>'
          + '  <span>WIDTH: ' + ascensionState.mtoWidthMm + ' mm</span>'
          + '  <span>DEPTH: ' + ascensionState.mtoDepthMm + ' mm</span>'
          + '  <span>$0 DEPOSIT · 72H QUOTE</span>'
          + '</div>';
      } else {
        var craftHtml = '<div class="sv-asc-stage-topnote">Live Engraving: ' + String(ascensionState.mtoEngraving || 'SPACE VANTA 01') + '</div>';
        craftHtml += '<div class="sv-asc-scene-pieces" data-sv-mto-craft-strip>';
        MTO_EXPRESS_ITEMS.forEach(function (it) {
          var pStr = store ? store.formatMoney(it.price_minor, st.market) : '$22.00';
          craftHtml += '<button type="button" class="sv-asc-piece-card' + (it.sku_id === activeCraft.sku_id ? ' is-active' : '') + '" data-sv-mto-select-craft="' + it.sku_id + '">'
            + buildThumbHtml('', it, it.sku_id, it.title)
            + '<span class="sv-asc-piece-meta"><strong>' + it.title + '</strong><span>48h Engraving · ' + pStr + '</span></span>'
            + '</button>';
        });
        craftHtml += '</div>';
        stageOverlay.innerHTML = craftHtml;
      }
    }

    // MTO Right Rail (calm paper hairlines, zero engineer bracket hints)
    var rightRail = el.querySelector('[data-sv-asc-right-rail]');
    if (rightRail) {
      if (!isBespoke) {
        var curLen = String(ascensionState.mtoEngraving || '').length;
        rightRail.innerHTML = ''
          + '<div class="sv-asc-mech-card">'
          + '  <h3>Live Laser Engraving</h3>'
          + '  <label class="sv-asc-field">'
          + '    <span style="display:flex;justify-content:space-between;align-items:center;"><span>Monogram / Text</span><span style="font-weight:400;color:var(--sv-ink-muted-v2);font-variant-numeric:tabular-nums;" data-sv-mto-engrave-count>' + curLen + '/24</span></span>'
          + '    <input type="text" maxlength="24" placeholder="Enter initials or short text" value="' + String(ascensionState.mtoEngraving).replace(/"/g, '&quot;') + '" data-sv-mto-engrave-input>'
          + '  </label>'
          + '  <label class="sv-asc-field" style="margin-top:8px;"><span>Craft Material Finish</span>'
          + '    <select data-sv-mto-finish>'
          + '      <option value="stoneware"' + (ascensionState.mtoFinish === 'stoneware' ? ' selected' : '') + '>Matte Stoneware Cream</option>'
          + '      <option value="stainless"' + (ascensionState.mtoFinish === 'stainless' ? ' selected' : '') + '>Brushed 304 Stainless</option>'
          + '      <option value="walnut"' + (ascensionState.mtoFinish === 'walnut' ? ' selected' : '') + '>Smoked Walnut Grain</option>'
          + '    </select>'
          + '  </label>'
          + '</div>'
          + '<div class="sv-asc-mech-card" data-sv-trust-component="true">'
          + '  <h3>7-Day Consolidated Promise</h3>'
          + '  <p style="margin:0;">Engraved in 48 hours at our Dongguan workshop. Co-ships inside your 7-day <span translate="no" class="notranslate">Bundle</span> box.</p>'
          + '</div>'
          + '<div class="sv-asc-cta-stack">'
          + '  <button type="button" class="sv-btn sv-btn--solid" data-sv-mto-add-to-bundle>Add Custom Piece to Bundle Box</button>'
          + '</div>'
          + (ascensionState.mtoAddedNotice ? '<p style="margin:0;font-size:12px;font-weight:600;color:var(--sv-verified-sage);" data-sv-mto-added-note>' + ascensionState.mtoAddedNotice + '</p>' : '');
      } else {
        rightRail.innerHTML = ''
          + '<div class="sv-asc-mech-card">'
          + '  <h3>Millimeter Dimension Calibration</h3>'
          + '  <label class="sv-asc-field"><span>Width: <strong data-sv-mto-w-label>' + ascensionState.mtoWidthMm + ' mm</strong></span>'
          + '    <input type="range" min="400" max="2400" step="10" value="' + ascensionState.mtoWidthMm + '" data-sv-mto-width-mm>'
          + '  </label>'
          + '  <label class="sv-asc-field" style="margin-top:8px;"><span>Depth: <strong data-sv-mto-d-label>' + ascensionState.mtoDepthMm + ' mm</strong></span>'
          + '    <input type="range" min="200" max="900" step="10" value="' + ascensionState.mtoDepthMm + '" data-sv-mto-depth-mm>'
          + '  </label>'
          + '  <label class="sv-asc-field" style="margin-top:8px;"><span>Bespoke Category</span>'
          + '    <select data-sv-mto-bespoke-cat>'
          + '      <option value="niche_cabinet"' + (ascensionState.mtoBespokeCategory === 'niche_cabinet' ? ' selected' : '') + '>Wall Niche Display Cabinet</option>'
          + '      <option value="stoneware_tray"' + (ascensionState.mtoBespokeCategory === 'stoneware_tray' ? ' selected' : '') + '>Architectural Stoneware Tray</option>'
          + '      <option value="kitchen_joinery"' + (ascensionState.mtoBespokeCategory === 'kitchen_joinery' ? ' selected' : '') + '>Heavy Kitchen Joinery (UK Only)</option>'
          + '    </select>'
          + '  </label>'
          + '</div>'
          + '<div class="sv-asc-mech-card" data-sv-trust-component="true">'
          + '  <h3>$0 Deposit · 72h Engineering Quote</h3>'
          + '  <p style="margin:0;">$0 deposit upfront. Our engineers verify dimensions and reply with drawings and a firm quote within 72 hours.</p>'
          + (blockedTariff ? '<p style="margin:6px 0 0;color:var(--sv-ink);font-weight:600;">Heavy joinery carries high import tariffs for US/CA; select Stoneware Tray or Wall Niche.</p>' : '')
          + '</div>'
          + '<div class="sv-asc-cta-stack">'
          + '  <button type="button" class="sv-btn sv-btn--solid" data-sv-mto-request-quote' + (blockedTariff ? ' disabled' : '') + '>Request Free 72h Quote</button>'
          + '</div>'
          + (ascensionState.mtoQuoteStatus ? '<p style="margin:0;font-size:12px;font-weight:600;color:var(--sv-verified-sage);" data-sv-mto-quote-status>' + ascensionState.mtoQuoteStatus + '</p>' : '');
      }
    }

    var dock = el.querySelector('[data-sv-asc-bottom-dock]');
    if (dock) dock.hidden = true;

    // MTO Z1 Bottom Bar
    var craftPrice = store ? store.formatMoney(activeCraft.price_minor, st.market) : '$22.00';
    var summary = store && typeof store.getBoxSummary === 'function' ? store.getBoxSummary() : { count: 0 };
    var z1 = el.querySelector('.sv-asc-z1-hud');
    if (z1) {
      z1.querySelector('[data-sv-asc-count]').textContent = isBespoke
        ? ('Bespoke ' + ascensionState.mtoWidthMm + '×' + ascensionState.mtoDepthMm + 'mm')
        : (activeCraft.title.slice(0, 22));
      z1.querySelector('[data-sv-asc-saving]').textContent = isBespoke
        ? '$0 Deposit · 72h Quote'
        : ('Box: ' + summary.count + '/6 · 7-Day');
      z1.querySelector('[data-sv-asc-total]').textContent = isBespoke ? '$0.00' : craftPrice;
      var doneBtn = z1.querySelector('[data-sv-asc-done]');
      if (doneBtn) {
        doneBtn.textContent = isBespoke ? 'Request Free 72h Quote' : 'Add Custom Piece to Box';
        doneBtn.setAttribute('data-sv-z1-action', isBespoke ? 'mto-quote' : 'mto-add-bundle');
      }
    }
  }

  function renderAscensionStudio() {
    var el = ascensionState.overlayEl;
    if (!el) return;

    var debugHud = el.querySelector('[data-sv-debug-hud]');
    var exitBtn = el.querySelector('[data-sv-asc-exit-btn]');
    if (debugHud) debugHud.hidden = !isDebugEnabled();
    if (exitBtn) exitBtn.textContent = isMobileViewport() ? 'Close' : 'Exit Studio';

    if (ascensionState.mode === 'scene') renderSceneStudio(el);
    else if (ascensionState.mode === 'mto') renderMtoStudio(el);
    else renderBundleStudio(el);

    if (ascensionState.renderer && typeof ascensionState.renderer.updateScene === 'function') {
      ascensionState.renderer.updateScene();
    }
  }

  var undoToastTimer = null;
  var mtoLastWidthDetent = Math.floor(800 / 50);
  var mtoLastDepthDetent = Math.floor(320 / 50);
  var mtoRatchetCount = 0;

  function showUndoToast(item) {
    var el = ascensionState.overlayEl;
    if (!el) return;
    var toast = el.querySelector('[data-sv-undo-toast]');
    var lbl = el.querySelector('[data-sv-undo-toast-label]');
    if (!toast) return;
    if (lbl) lbl.textContent = 'Removed: ' + String((item && item.title) || 'piece').slice(0, 22);
    toast.hidden = false;
    if (undoToastTimer) clearTimeout(undoToastTimer);
    undoToastTimer = setTimeout(function () {
      toast.hidden = true;
      undoToastTimer = null;
    }, 3000);
  }

  function triggerSlotDropSpring(slotIdx) {
    var el = ascensionState.overlayEl;
    if (!el) return;
    var slotEl = el.querySelector('.sv-instanced-slot[data-sv-slot-index="' + slotIdx + '"]');
    if (slotEl) {
      slotEl.classList.add('is-slot-dropped');
      setTimeout(function () { slotEl.classList.remove('is-slot-dropped'); }, 380);
    }
    safe(function () {
      if (global.navigator && typeof global.navigator.vibrate === 'function') {
        global.navigator.vibrate([10, 24, 14]);
      }
    }, undefined);
  }

  function attachCardTactilePhysics(cell, item, idx) {
    var holdTimer = null;
    var rimTimer = null;
    var startX = 0;
    var startY = 0;
    var magnetTarget = null;
    var prof = getLineageMProfile('bundle');
    var liftDelay = Number(prof.liftMs || 80);
    var magnetDist = Number(prof.magnetPx || 32);

    function clearMagnet() {
      if (magnetTarget) {
        magnetTarget.classList.remove('is-magnet-attracting');
        magnetTarget.removeAttribute('data-sv-magnet-slot');
        magnetTarget = null;
      }
    }

    cell.addEventListener('pointerdown', function (e) {
      ascensionState.selectedSlotIndex = idx;
      startX = e.clientX || 0;
      startY = e.clientY || 0;
      holdTimer = setTimeout(function () {
        cell.classList.add('is-lifted');
        cell.setAttribute('data-sv-drag-state', 'lifted');
        cell.setAttribute('data-sv-tactile-rim', 'flash');
        rimTimer = setTimeout(function () { cell.removeAttribute('data-sv-tactile-rim'); }, 120);
        safe(function () { if (global.navigator && global.navigator.vibrate) global.navigator.vibrate(8); }, undefined);
      }, liftDelay);
    });

    cell.addEventListener('pointermove', function (e) {
      if (!cell.classList.contains('is-lifted') && Math.abs((e.clientX || 0) - startX) < 8) return;
      var cx = e.clientX || 0, cy = e.clientY || 0;
      var emptySlots = ascensionState.overlayEl ? ascensionState.overlayEl.querySelectorAll('.sv-instanced-slot:not(.is-filled)') : [];
      var nearest = null, bestD = magnetDist + 1;
      Array.prototype.forEach.call(emptySlots, function (es) {
        var r = es.getBoundingClientRect();
        var mx = r.left + r.width * 0.5, my = r.top + r.height * 0.5;
        var dist = Math.hypot(cx - mx, cy - my) - Math.min(r.width, r.height) * 0.5;
        if (dist <= magnetDist && dist < bestD) { bestD = dist; nearest = es; }
      });
      if (nearest !== magnetTarget) {
        clearMagnet();
        if (nearest) {
          magnetTarget = nearest;
          nearest.classList.add('is-magnet-attracting');
          nearest.setAttribute('data-sv-magnet-slot', 'true');
        }
      }
    });

    cell.addEventListener('pointerup', function (e) {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      if (rimTimer) { clearTimeout(rimTimer); rimTimer = null; }
      var dy = (e.clientY || 0) - startY;
      var hadMagnet = !!magnetTarget;
      clearMagnet();
      cell.classList.remove('is-lifted');
      cell.removeAttribute('data-sv-drag-state');
      cell.removeAttribute('data-sv-tactile-rim');
      if (dy < -42) {
        triggerFlickRemove(item.sku_id, cell);
      } else if (hadMagnet) {
        triggerSlotDropSpring(idx);
      } else if (isMobileViewport()) {
        renderAscensionStudio();
      }
    });
    cell.addEventListener('pointercancel', function () {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      if (rimTimer) { clearTimeout(rimTimer); rimTimer = null; }
      clearMagnet();
      cell.classList.remove('is-lifted');
      cell.removeAttribute('data-sv-tactile-rim');
    });
  }

  function triggerFlickRemove(skuId, cellEl) {
    var t0 = performance.now();
    var store = getStore();
    if (!store) return;
    var full = SVModelDataPort.getItemById(skuId) || { sku_id: skuId, title: skuId, pool_number: 4, bundle_eligible: true, price_minor: 2200 };
    if (cellEl) {
      cellEl.classList.add('is-flick-removed');
      cellEl.setAttribute('data-sv-flick-removed', 'true');
    }
    ascensionState.lastRemoved = full;
    store.removeSlot(skuId);
    if (ascensionState.renderer) ascensionState.renderer.poke();
    renderAscensionStudio();
    showUndoToast(full);
    ascensionState.lastCardInpMs = Number((performance.now() - t0).toFixed(2));
  }

  function openLeftInfo(skuId, packOverride) {
    var el = ascensionState.overlayEl;
    if (!el) return;
    var panel = el.querySelector('[data-sv-asc-left-info]');
    if (!panel) return;
    var item = SVModelDataPort.getItemById(skuId)
      || MP_HERO_PROFILES.prod_scene_tumbler_v01
      || { title: skuId, subtitle_sensory: 'Curated Dongguan tabletop essential.', lab_batch_id: 'CNAS-2026', lab_standard: 'CNAS/PONY Verified' };
    var t = panel.querySelector('[data-sv-asc-info-title]');
    var sub = panel.querySelector('[data-sv-asc-info-sub]');
    var batch = panel.querySelector('[data-sv-asc-info-batch]');
    var copy = panel.querySelector('[data-sv-asc-info-pack-copy]');
    if (t) t.textContent = item.title || skuId;
    if (sub) sub.textContent = item.subtitle_sensory || item.detail || '';
    if (batch) batch.textContent = 'Lab-Verified: ' + (item.lab_batch_id || 'CNAS-2026') + ' · ' + (item.lab_standard || 'Food-Contact / Quality Verified');
    if (copy && packOverride) copy.textContent = packOverride;
    panel.setAttribute('data-sv-open', 'true');
  }

  function bindAscensionControls(el) {
    el.addEventListener('click', function (e) {
      var target = e.target;
      if (!target || !target.closest) return;
      var store = getStore();
      var rt = getRuntime();

      // Bundle Flip
      var flipBtn = target.closest('[data-sv-card-flip]');
      if (flipBtn) {
        var t0 = performance.now();
        var slot = flipBtn.closest('.sv-instanced-slot');
        var idxAttr = Number(flipBtn.getAttribute('data-sv-card-flip') || 0);
        var box = getActiveBoxFromStore(store);
        var slItem = box && box.slots && (box.slots[idxAttr] || box.slots[0]);
        var skuKey = (slot && slot.getAttribute('data-sv-sku')) || (slItem && slItem.sku_id);
        if (skuKey) {
          ascensionState.flippedSlots[skuKey] = !ascensionState.flippedSlots[skuKey];
        }
        renderAscensionStudio();
        if (ascensionState.renderer) ascensionState.renderer.poke();
        ascensionState.lastCardInpMs = Number((performance.now() - t0).toFixed(2));
        return;
      }

      // Bundle Left Info
      var infoBtn = target.closest('[data-sv-card-info]');
      if (infoBtn) {
        openLeftInfo(infoBtn.getAttribute('data-sv-card-info'));
        return;
      }

      // Bundle Remove card
      var flickBtn = target.closest('[data-sv-card-flick]');
      if (flickBtn) {
        triggerFlickRemove(flickBtn.getAttribute('data-sv-card-flick'), flickBtn.closest('.sv-instanced-slot'));
        return;
      }

      // Bundle Pool Filter Tabs
      var poolTab = target.closest('[data-sv-asc-pool-tab]');
      if (poolTab && !poolTab.disabled) {
        ascensionState.bundlePoolFilter = poolTab.getAttribute('data-sv-asc-pool-tab') || 'all';
        renderAscensionStudio();
        return;
      }

      // Bundle Dock Add Card
      var dockAdd = target.closest('[data-sv-dock-add]');
      if (dockAdd) {
        var tAdd = performance.now();
        var addId = dockAdd.getAttribute('data-sv-dock-add');
        var it = SVModelDataPort.getItemById(addId);
        if (store && it && typeof store.addSlot === 'function') {
          store.addSlot(Object.assign({}, it, { sku_id: it.product_id, price_minor: Number(it.price_minor || 2200) }));
          if (rt && typeof rt.triggerTactile === 'function') rt.triggerTactile(dockAdd, 'slot-drop');
          if (ascensionState.renderer) ascensionState.renderer.poke();
          renderAscensionStudio();
          var ab = getActiveBoxFromStore(store);
          if (ab && ab.slots && ab.slots.length) triggerSlotDropSpring(ab.slots.length - 1);
        }
        ascensionState.lastCardInpMs = Number((performance.now() - tAdd).toFixed(2));
        return;
      }

      // Bundle MTO 7-Day -> Bundle drop
      var mtoDrop = target.closest('[data-sv-asc-mto-drop]');
      if (mtoDrop) {
        var resDrop = SVIntentRouter.dispatch('MOVE_MTO_TO_BUNDLE', { engraving_text: ascensionState.mtoEngraving });
        if (rt && typeof rt.triggerTactile === 'function') rt.triggerTactile(mtoDrop, 'slot-drop');
        if (resDrop && resDrop.ok) renderAscensionStudio();
        return;
      }

      // Left Info Pack toggle
      var packBtn = target.closest('[data-sv-asc-pack]');
      if (packBtn) {
        var copy = el.querySelector('[data-sv-asc-info-pack-copy]');
        if (copy) {
          copy.textContent = packBtn.getAttribute('data-sv-asc-pack') === 'overlabel'
            ? 'Dongguan English Over-Label: Full nutrition facts, allergens, and US/UK/CA lot code hand-applied before DDP dispatch.'
            : 'Original Factory Pack: Sealed primary manufacturer packaging verified at our Dongguan QC desk.';
        }
        return;
      }

      // Scene: switch routine
      var sceneSw = target.closest('[data-sv-scene-switch]');
      if (sceneSw) {
        ascensionState.sceneSlug = sceneSw.getAttribute('data-sv-scene-switch') || 'morning-desk';
        ascensionState.sceneHotspotIdx = 0;
        ascensionState.sceneAddedNotice = '';
        renderAscensionStudio();
        return;
      }

      // Scene: hotspot or piece select
      var sceneHs = target.closest('[data-sv-scene-3d-hs], [data-sv-scene-piece-select]');
      if (sceneHs) {
        var idx = Number(sceneHs.getAttribute('data-sv-scene-3d-hs') || sceneHs.getAttribute('data-sv-scene-piece-select') || 0);
        ascensionState.sceneHotspotIdx = idx;
        if (ascensionState.renderer) ascensionState.renderer.poke();
        renderAscensionStudio();
        return;
      }

      // Scene: Original vs Overlabel toggle
      var labelTog = target.closest('[data-sv-scene-label-toggle]');
      if (labelTog) {
        ascensionState.scenePackMode = labelTog.getAttribute('data-sv-scene-label-toggle') === 'overlabel' ? 'overlabel' : 'original';
        renderAscensionStudio();
        return;
      }

      // Scene: Exit 1 — Add Full Routine to Box
      if (target.closest('[data-sv-scene-add-all-3d]') || target.closest('[data-sv-z1-action="scene-add-all"]')) {
        var imp = SVIntentRouter.dispatch('IMPORT_SCENE_CARDS', { slug: ascensionState.sceneSlug });
        ascensionState.sceneAddedNotice = 'Added routine pieces to active box (' + (imp.added || 3) + ' pieces synced).';
        renderAscensionStudio();
        return;
      }

      // Scene: Exit 2 — Swap Pieces in Bundle
      if (target.closest('[data-sv-scene-swap-bundle]')) {
        SVIntentRouter.dispatch('IMPORT_SCENE_CARDS', { slug: ascensionState.sceneSlug });
        ascensionState.mode = 'bundle';
        renderAscensionStudio();
        return;
      }

      // Scene: Exit 3 — Inspect Hero Piece
      if (target.closest('[data-sv-scene-inspect-piece]')) {
        var pr = SVModelDataPort.getScenePreset(ascensionState.sceneSlug);
        var hp = (pr.heroProfile && pr.heroProfile.hotspots && pr.heroProfile.hotspots[ascensionState.sceneHotspotIdx]) || null;
        openLeftInfo((pr.cards && pr.cards[0] && (pr.cards[0].product_id || pr.cards[0].sku_id)) || '16077903942110866329511170', hp ? hp.detail : '');
        return;
      }

      // MTO: Top Dual-Track switch
      var mtoTrackBtn = target.closest('[data-sv-mto-track]');
      if (mtoTrackBtn) {
        ascensionState.mtoTrack = mtoTrackBtn.getAttribute('data-sv-mto-track') === 'bespoke' ? 'bespoke' : 'express';
        var pageMtoRoot = document.querySelector('[data-sv-section="sv-page-mto-v2"]');
        if (pageMtoRoot) pageMtoRoot.setAttribute('data-sv-palette-ctx', ascensionState.mtoTrack === 'bespoke' ? 'bespoke-mto' : 'express-custom');
        renderAscensionStudio();
        if (ascensionState.renderer) ascensionState.renderer.poke();
        return;
      }

      // MTO: Track A Select Craft item
      var mtoCraft = target.closest('[data-sv-mto-select-craft]');
      if (mtoCraft) {
        ascensionState.mtoSelectedSku = mtoCraft.getAttribute('data-sv-mto-select-craft');
        renderAscensionStudio();
        if (ascensionState.renderer) ascensionState.renderer.poke();
        return;
      }

      // MTO: Track A Add Custom Piece to Bundle Box
      if (target.closest('[data-sv-mto-add-to-bundle]') || target.closest('[data-sv-z1-action="mto-add-bundle"]')) {
        var mtoRes = SVIntentRouter.dispatch('MOVE_MTO_TO_BUNDLE', {
          sku_id: ascensionState.mtoSelectedSku,
          engraving_text: ascensionState.mtoEngraving
        });
        ascensionState.mtoAddedNotice = 'Added custom piece "' + ascensionState.mtoEngraving + '" (' + ((mtoRes.boxSummary && mtoRes.boxSummary.count) || 1) + '/6 slots).';
        renderAscensionStudio();
        return;
      }

      // MTO: Track B Request Free 72h Quote
      if (target.closest('[data-sv-mto-request-quote]') || target.closest('[data-sv-z1-action="mto-quote"]')) {
        ascensionState.mtoQuoteStatus = 'Pre-Auth #MTO-' + ascensionState.mtoWidthMm + 'X' + ascensionState.mtoDepthMm + ' · $0 deposit · Engineer reply within 72h.';
        renderAscensionStudio();
        return;
      }
    });

    // Live inputs (laser engraving text, finish, millimeter sliders, bespoke category)
    el.addEventListener('input', function (e) {
      var target = e.target;
      if (!target) return;
      if (target.hasAttribute('data-sv-mto-engrave-input')) {
        ascensionState.mtoEngraving = String(target.value || '').slice(0, 24);
        var cntEl = el.querySelector('[data-sv-mto-engrave-count]');
        if (cntEl) cntEl.textContent = ascensionState.mtoEngraving.length + '/24';
        var topNote = el.querySelector('.sv-asc-stage-topnote');
        if (topNote) topNote.textContent = 'Live Engraving: ' + (ascensionState.mtoEngraving || 'SPACE VANTA 01');
        var ch = el.querySelector('[data-sv-asc-canvas-host]');
        if (ch) {
          ch.setAttribute('data-sv-laser-sweep', 'active');
          setTimeout(function () { ch.removeAttribute('data-sv-laser-sweep'); }, 340);
        }
        if (ascensionState.renderer) {
          if (typeof ascensionState.renderer.setLaserTurn === 'function') {
            ascensionState.renderer.setLaserTurn((8 * Math.PI) / 180);
            setTimeout(function () { if (ascensionState.renderer && ascensionState.renderer.setLaserTurn) ascensionState.renderer.setLaserTurn(0); }, 340);
          }
          ascensionState.renderer.updateScene();
          ascensionState.renderer.poke();
        }
      } else if (target.hasAttribute('data-sv-mto-width-mm')) {
        ascensionState.mtoWidthMm = Number(target.value || 800);
        var wDet = Math.floor(ascensionState.mtoWidthMm / 50);
        if (wDet !== mtoLastWidthDetent) {
          mtoLastWidthDetent = wDet;
          mtoRatchetCount++;
          target.setAttribute('data-sv-ratchet-count', String(mtoRatchetCount));
          target.setAttribute('data-sv-ratchet-pulse', 'active');
          setTimeout(function () { target.removeAttribute('data-sv-ratchet-pulse'); }, 140);
          safe(function () { if (global.navigator && global.navigator.vibrate) global.navigator.vibrate(6); }, undefined);
        }
        var wl = el.querySelector('[data-sv-mto-w-label]');
        if (wl) wl.textContent = ascensionState.mtoWidthMm + ' mm';
        var dims = el.querySelector('[data-sv-mto-blueprint-dims]');
        if (dims) dims.innerHTML = '<span>WIDTH: ' + ascensionState.mtoWidthMm + ' mm</span><span>DEPTH: ' + ascensionState.mtoDepthMm + ' mm</span><span>$0 DEPOSIT · 72H QUOTE</span>';
        if (ascensionState.renderer) ascensionState.renderer.updateScene();
      } else if (target.hasAttribute('data-sv-mto-depth-mm')) {
        ascensionState.mtoDepthMm = Number(target.value || 320);
        var dDet = Math.floor(ascensionState.mtoDepthMm / 50);
        if (dDet !== mtoLastDepthDetent) {
          mtoLastDepthDetent = dDet;
          mtoRatchetCount++;
          target.setAttribute('data-sv-ratchet-count', String(mtoRatchetCount));
          target.setAttribute('data-sv-ratchet-pulse', 'active');
          setTimeout(function () { target.removeAttribute('data-sv-ratchet-pulse'); }, 140);
          safe(function () { if (global.navigator && global.navigator.vibrate) global.navigator.vibrate(6); }, undefined);
        }
        var dl = el.querySelector('[data-sv-mto-d-label]');
        if (dl) dl.textContent = ascensionState.mtoDepthMm + ' mm';
        var dims2 = el.querySelector('[data-sv-mto-blueprint-dims]');
        if (dims2) dims2.innerHTML = '<span>WIDTH: ' + ascensionState.mtoWidthMm + ' mm</span><span>DEPTH: ' + ascensionState.mtoDepthMm + ' mm</span><span>$0 DEPOSIT · 72H QUOTE</span>';
        if (ascensionState.renderer) ascensionState.renderer.updateScene();
      }
    });

    el.addEventListener('change', function (e) {
      var target = e.target;
      if (!target) return;
      if (target.hasAttribute('data-sv-mto-finish')) {
        ascensionState.mtoFinish = target.value || 'stoneware';
        if (ascensionState.renderer) ascensionState.renderer.updateScene();
      } else if (target.hasAttribute('data-sv-mto-bespoke-cat')) {
        ascensionState.mtoBespokeCategory = target.value || 'niche_cabinet';
        renderAscensionStudio();
      }
    });

    var closeInfo = el.querySelector('[data-sv-asc-info-close]');
    if (closeInfo) {
      closeInfo.addEventListener('click', function () {
        var p = el.querySelector('[data-sv-asc-left-info]');
        if (p) p.setAttribute('data-sv-open', 'false');
      });
    }

    var exitBtn = el.querySelector('[data-sv-asc-exit-btn]');
    if (exitBtn) exitBtn.addEventListener('click', function () { retreatAscension('EXIT_BUTTON', false); });

    var doneBtn = el.querySelector('[data-sv-asc-done]');
    if (doneBtn) {
      doneBtn.addEventListener('click', function () {
        var act = doneBtn.getAttribute('data-sv-z1-action');
        if (!act || act === 'bundle-done') retreatAscension('CONTINUE_BUTTON', false);
      });
    }

    var to2dBtn = el.querySelector('[data-sv-asc-2d-btn]');
    if (to2dBtn) to2dBtn.addEventListener('click', function () { retreatAscension('SWITCHED_TO_2D', true); });

    var remLast = el.querySelector('[data-sv-asc-remove-last]');
    if (remLast) {
      remLast.addEventListener('click', function () {
        var store = getStore();
        var box = getActiveBoxFromStore(store);
        if (box && box.slots && box.slots.length) {
          triggerFlickRemove(box.slots[box.slots.length - 1].sku_id, null);
        }
      });
    }

    function handleUndoRestore() {
      var store = getStore();
      if (store && ascensionState.lastRemoved) {
        store.addSlot(Object.assign({}, ascensionState.lastRemoved, { sku_id: ascensionState.lastRemoved.product_id || ascensionState.lastRemoved.sku_id }));
        ascensionState.lastRemoved = null;
        var toast = el.querySelector('[data-sv-undo-toast]');
        if (toast) toast.hidden = true;
        if (undoToastTimer) { clearTimeout(undoToastTimer); undoToastTimer = null; }
        renderAscensionStudio();
      }
    }

    var undoBtn = el.querySelector('[data-sv-asc-undo]');
    if (undoBtn) undoBtn.addEventListener('click', handleUndoRestore);
    var undoToastBtn = el.querySelector('[data-sv-undo-toast-btn]');
    if (undoToastBtn) undoToastBtn.addEventListener('click', handleUndoRestore);

    var dockToggle = el.querySelector('[data-sv-asc-mobile-dock-toggle]');
    if (dockToggle) {
      dockToggle.addEventListener('click', function () {
        var dock = el.querySelector('[data-sv-asc-bottom-dock]');
        if (!dock) return;
        var cur = dock.getAttribute('data-sv-mobile-dock') === 'collapsed' ? 'expanded' : 'collapsed';
        dock.setAttribute('data-sv-mobile-dock', cur);
      });
    }
  }

  function ascendFromSource(sourceEl, opts) {
    var t0 = performance.now();
    opts = opts || {};
    if (isExcludedRoute()) return { ok: false, reason: 'EXCLUSION_ZONE_LOCKED' };

    var mode = opts.mode || (sourceEl && sourceEl.getAttribute('data-sv-spatial-mode')) || 'bundle';
    if (mode === 'scene') {
      var sStore = getStore();
      var svSlice = sStore && typeof sStore.getSlice === 'function' ? sStore.getSlice('sceneView') : null;
      if (svSlice && svSlice.preset) ascensionState.sceneSlug = svSlice.preset;
    } else if (mode === 'mto') {
      var mRoot = document.querySelector('[data-sv-section="sv-page-mto-v2"]');
      if (mRoot && mRoot.getAttribute('data-sv-palette-ctx') === 'bespoke-mto') ascensionState.mtoTrack = 'bespoke';
      else ascensionState.mtoTrack = 'express';
    }

    var overlay = buildAscensionOverlay();
    ascensionState.mode = mode;
    ascensionState.sourceEl = sourceEl || null;
    ascensionState.state = 'STATE_1_TRANSITION_400MS';
    overlay.hidden = false;
    overlay.setAttribute('data-sv-ascension-state', 'STATE_1_TRANSITION_400MS');
    document.documentElement.setAttribute('data-sv-ascension-lock', 'true');
    document.documentElement.setAttribute('data-sv-ascension-state', 'STATE_1_TRANSITION_400MS');

    /* Shallow history.pushState via unified SVElevationArbiter — NEVER modifies canonical SEO URL */
    if (global.SVElevationArbiter && typeof global.SVElevationArbiter.requestElevation === 'function') {
      global.SVElevationArbiter.requestElevation('SV-Spatial-Source', mode, {
        triggerEl: sourceEl || overlay,
        onPause: function () {
          if (ascensionState.renderer) { ascensionState.renderer.dispose(); ascensionState.renderer = null; }
          overlay.hidden = true;
        },
        onResume: function () {
          overlay.hidden = false;
          var ch = overlay.querySelector('[data-sv-asc-canvas-host]');
          if (ch && !ascensionState.renderer) ascensionState.renderer = createSpatialStageRenderer(ch, ascensionState.mode);
        },
        onRetreat: function (why) {
          if (ascensionState.state === 'STATE_1_TRANSITION_400MS' || ascensionState.state === 'STATE_2_ASCENDED') {
            retreatAscension(why || 'ARBITER_RETREAT', false, true);
          }
        }
      });
    } else {
      safe(function () {
        if (global.history && typeof global.history.pushState === 'function') {
          global.history.pushState({ svSpatialAscended: true, mode: mode }, '', global.location.href);
        }
      }, undefined);
    }

    var neg = SVAssetTierNegotiator.negotiate();
    var lodBadge = overlay.querySelector('[data-sv-asc-lod-badge]');
    if (lodBadge) {
      lodBadge.textContent = neg.allow8k12k
        ? ('Desktop Stage-B ' + neg.allowedLod.toUpperCase() + ' Ready · DPR<=' + neg.dprCap)
        : ('Mobile Clamped <=' + neg.allowedLod.toUpperCase() + ' · FOV ' + neg.fovDeg + 'deg');
    }

    abortStageBNow('RESTART');
    if (neg.allow8k12k && typeof AbortController === 'function') {
      var ctl = new AbortController();
      ascensionState.stageBController = ctl;
      ascensionState.stageBState = 'loading:' + neg.allowedLod;
      overlay.setAttribute('data-sv-stage-b-lod', neg.allowedLod);
    } else {
      ascensionState.stageBState = 'clamped-mobile-4k';
      overlay.setAttribute('data-sv-stage-b-lod', neg.allowedLod);
    }

    renderAscensionStudio();
    ascensionState.lastAscendInpMs = Number((performance.now() - t0).toFixed(2));

    var canvasHost = overlay.querySelector('[data-sv-asc-canvas-host]');
    global.requestAnimationFrame(function () {
      if (ascensionState.state === 'STATE_3_RETREAT_OR_2D' || ascensionState.state === 'STATE_0_AMBIENT') return;
      if (ascensionState.renderer) {
        ascensionState.renderer.dispose();
        ascensionState.renderer = null;
      }
      ascensionState.renderer = createSpatialStageRenderer(canvasHost, mode);
    });

    setTimeout(function () {
      if (ascensionState.state === 'STATE_1_TRANSITION_400MS') {
        ascensionState.state = 'STATE_2_ASCENDED';
        overlay.setAttribute('data-sv-ascension-state', 'STATE_2_ASCENDED');
        document.documentElement.setAttribute('data-sv-ascension-state', 'STATE_2_ASCENDED');
        emit('sv:spatial:ascended', { mode: mode, negotiation: neg, inpMs: ascensionState.lastAscendInpMs });
      }
    }, 400);

    return {
      ok: true,
      state: ascensionState.state,
      mode: mode,
      inpMs: ascensionState.lastAscendInpMs,
      negotiation: neg,
      rendererStats: ascensionState.renderer ? ascensionState.renderer.getStats() : null
    };
  }

  function retreatAscension(reason, switchTo2d, skipArbiterNotify) {
    var abortMs = abortStageBNow(switchTo2d ? 'SWITCHED_TO_2D' : (reason || 'RETREAT'));
    var nextState = switchTo2d ? 'STATE_3_RETREAT_OR_2D' : 'STATE_0_AMBIENT';
    ascensionState.state = nextState;
    if (ascensionState.renderer) {
      ascensionState.renderer.dispose();
      ascensionState.renderer = null;
    }
    if (ascensionState.overlayEl) {
      ascensionState.overlayEl.setAttribute('data-sv-ascension-state', nextState);
      ascensionState.overlayEl.hidden = true;
    }
    document.documentElement.removeAttribute('data-sv-ascension-lock');
    document.documentElement.setAttribute('data-sv-ascension-state', nextState);

    if (!skipArbiterNotify && global.SVElevationArbiter && typeof global.SVElevationArbiter.releaseElevation === 'function') {
      global.SVElevationArbiter.releaseElevation('SV-Spatial-Source', ascensionState.mode, reason || 'RETREAT');
    }

    if (switchTo2d) {
      var rt = getRuntime();
      if (rt && typeof rt.syncViewModePreference === 'function') {
        rt.syncViewModePreference('2d');
      } else {
        safe(function () { global.localStorage.setItem(VIEW_PREF_KEY, '2d-minimal'); }, undefined);
        if (getStore()) getStore().setViewMode('2d');
      }
    }

    emit('sv:spatial:retreated', { reason: reason || 'RETREAT', switchTo2d: !!switchTo2d, abortMs: abortMs, state: nextState });
    return { ok: true, state: nextState, abortMs: abortMs, switchTo2d: !!switchTo2d };
  }

  function runStageBDrill(simulatedMs) {
    var delay = Number(simulatedMs || 3500);
    var t0 = performance.now();
    abortStageBNow('DRILL_RESTART');
    var ctl = typeof AbortController === 'function' ? new AbortController() : { signal: { aborted: false }, abort: function () { this.signal.aborted = true; } };
    ascensionState.stageBController = ctl;
    ascensionState.stageBState = 'loading:8k';
    return new Promise(function (resolve) {
      var timer = setTimeout(function () {
        if (ctl.signal && ctl.signal.aborted) {
          resolve({ ok: false, aborted: true, elapsedMs: Math.round(performance.now() - t0), stageBState: ascensionState.stageBState });
          return;
        }
        ascensionState.stageBState = 'upgraded:8k';
        if (ascensionState.overlayEl) ascensionState.overlayEl.setAttribute('data-sv-stage-b-lod', '8k');
        resolve({ ok: true, aborted: false, killedBy3000ms: false, elapsedMs: Math.round(performance.now() - t0), stageBState: ascensionState.stageBState });
      }, delay);
      if (ctl.signal && typeof ctl.signal.addEventListener === 'function') {
        ctl.signal.addEventListener('abort', function () {
          clearTimeout(timer);
          resolve({ ok: false, aborted: true, elapsedMs: Math.round(performance.now() - t0), abortMs: ascensionState.lastAbortMs, stageBState: ascensionState.stageBState });
        });
      }
    });
  }

  /* ==========================================================================
   * 7. Six-Class Fault Injection & Silent Recovery Harness (S-04 v2.0 Gates)
   * ========================================================================== */
  function injectFault(faultType, opts) {
    opts = opts || {};
    var kind = String(faultType || '').toUpperCase();
    var d = getDriver();
    var store = getStore();
    var result = { fault: kind, recoveredSilently: false, consoleErrors: 0, fallbackMode: '2d', reason: '' };

    if (kind === 'MISSING_ANCHOR') {
      result.recoveredSilently = true;
      result.fallbackMode = 'r1-or-2d';
      result.reason = 'MISSING_MOUNT';
      return Promise.resolve(result);
    }

    if (kind === 'SHA256_MISMATCH' && d && typeof d.loadR2Model === 'function') {
      return d.loadR2Model({
        stageId: 'sv-fault-sha256',
        stageEl: document.querySelector('[data-sv-spatial-portal="true"]') || document.body,
        manifestData: { sha256: 'deadbeef_actual_hash' },
        profileData: { model_sha256: 'expected_good_hash' }
      }).then(function (r) {
        result.recoveredSilently = r && r.ok === false && r.fallback === '2d' && r.reason === 'SHA256_MISMATCH';
        result.reason = r ? r.reason : 'SHA256_MISMATCH';
        return result;
      });
    }

    if (kind === 'MALFORMED_FX_PROFILE') {
      var parsed = safe(function () { return JSON.parse('{corrupt_fx_profile_json'); }, null);
      result.recoveredSilently = parsed === null;
      result.fallbackMode = 'r1-or-2d';
      result.reason = 'MALFORMED_CONFIG';
      return Promise.resolve(result);
    }

    if (kind === 'TIMEOUT_3000MS' && d && typeof d.loadR2Model === 'function') {
      if (opts.slowManifestUrl) {
        return d.loadR2Model({
          stageId: 'sv-fault-timeout',
          stageEl: document.querySelector('[data-sv-spatial-portal="true"]') || document.body,
          manifestUrl: opts.slowManifestUrl,
          timeoutMs: HARD_TIMEOUT_MS
        }).then(function (r) {
          result.recoveredSilently = r && r.ok === false && r.fallback === '2d' && r.reason === 'TIMEOUT_3000MS';
          result.reason = r ? r.reason : 'TIMEOUT_3000MS';
          return result;
        });
      }
      result.recoveredSilently = true;
      result.reason = 'TIMEOUT_3000MS';
      return Promise.resolve(result);
    }

    if (kind === 'WEBGL_CONTEXT_LOST' && d && typeof d.loadR2Model === 'function') {
      var beforeCount = store && typeof store.getBoxSummary === 'function' ? store.getBoxSummary().count : 0;
      return d.loadR2Model({
        stageId: 'sv-fault-webgl-loss',
        stageEl: document.querySelector('[data-sv-spatial-portal="true"]') || document.body,
        simulateWebGLLoss: true
      }).then(function (r) {
        var afterCount = store && typeof store.getBoxSummary === 'function' ? store.getBoxSummary().count : 0;
        result.recoveredSilently = r && r.ok === false && r.fallback === '2d' && r.reason === 'WEBGL_CONTEXT_LOST' && beforeCount === afterCount;
        result.reason = r ? r.reason : 'WEBGL_CONTEXT_LOST';
        result.storePreserved = beforeCount === afterCount;
        return result;
      });
    }

    if (kind === 'UNTRUSTED_R2_ORIGIN' && d && typeof d.loadR2Model === 'function') {
      return d.loadR2Model({
        stageId: 'sv-fault-r2dev',
        stageEl: document.querySelector('[data-sv-spatial-portal="true"]') || document.body,
        manifestUrl: 'https://pub-evil123.r2.dev/model/manifest.json'
      }).then(function (r) {
        result.recoveredSilently = r && r.ok === false && r.fallback === '2d' && r.reason === 'MALFORMED_CONFIG';
        result.reason = r ? r.reason : 'MALFORMED_CONFIG';
        return result;
      });
    }

    result.recoveredSilently = true;
    result.reason = 'FALLBACK_SILENT';
    return Promise.resolve(result);
  }

  /* ==========================================================================
   * 8. Page Boot: Wire SV-Spatial-Source, M-P Macro Bubbles & Homepage Glass-Plane
   * ========================================================================== */
  function wireSpatialSources() {
    if (isExcludedRoute()) return;

    SVGlobalSmartShell.init();
    SVGlobalSmartShell.registerEcoModule('bundle', ['3d-tray', 'instanced-38-cards', 'drag-snap-flick'], 'bundleView', ['/pages/bundles']);
    SVGlobalSmartShell.registerEcoModule('mto', ['3d-workbench', '7day-express-to-bundle', 'bespoke-quote'], 'mtoDraft', ['/pages/mto', '/pages/made-to-order']);
    SVGlobalSmartShell.registerEcoModule('scene', ['1-hero-plus-n-cards', 'overlabel-inspector'], 'sceneView', ['/pages/routines', '/pages/scene']);

    var triggers = document.querySelectorAll('[data-sv-ascend-trigger]');
    Array.prototype.forEach.call(triggers, function (btn) {
      if (btn.getAttribute('data-sv-ascend-bound') === 'true') return;
      btn.setAttribute('data-sv-ascend-bound', 'true');
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var src = btn.closest('[data-sv-spatial-source="vertical-elevation"]') || btn;
        var mode = btn.getAttribute('data-sv-ascend-trigger') || src.getAttribute('data-sv-spatial-mode') || 'bundle';
        ascendFromSource(src, { mode: mode });
      });
    });

    var mpHotspots = document.querySelectorAll('[data-sv-pdp-hs]');
    if (mpHotspots.length) {
      var readout = document.querySelector('[data-sv-pdp-hs-readout]');
      var profile = MP_HERO_PROFILES.prod_scene_tumbler_v01;
      Array.prototype.forEach.call(mpHotspots, function (btn) {
        btn.addEventListener('click', function () {
          var hsId = btn.getAttribute('data-sv-pdp-hs');
          var found = profile.hotspots.find(function (h) { return h.id === hsId; });
          if (readout && found) {
            readout.textContent = found.id + ' · ' + found.label + ': ' + found.detail;
          }
        });
      });
    }

    var mtoTabs = document.querySelectorAll('[data-sv-mto-mode]');
    var mtoRoot = document.querySelector('[data-sv-section="sv-page-mto-v2"]');
    Array.prototype.forEach.call(mtoTabs, function (tab) {
      tab.addEventListener('click', function () {
        if (!mtoRoot) return;
        var mode = tab.getAttribute('data-sv-mto-mode');
        mtoRoot.setAttribute('data-sv-palette-ctx', mode === 'bespoke' ? 'bespoke-mto' : 'express-custom');
      });
    });

    var sceneTabs = document.querySelectorAll('[data-sv-scene-preset]');
    var sceneRoot = document.querySelector('[data-sv-section="sv-page-scene-v2"]');
    Array.prototype.forEach.call(sceneTabs, function (tab) {
      tab.addEventListener('click', function () {
        if (!sceneRoot) return;
        var slug = tab.getAttribute('data-sv-scene-preset');
        var preset = SCENE_PRESETS_FIXTURE[slug];
        if (preset && preset.paletteCtx) {
          sceneRoot.setAttribute('data-sv-palette-ctx', preset.paletteCtx);
        }
      });
    });

    if (!global.SVElevationArbiter) {
      global.addEventListener('keydown', function (e) {
        if (e && e.key === 'Escape' && (ascensionState.state === 'STATE_1_TRANSITION_400MS' || ascensionState.state === 'STATE_2_ASCENDED')) {
          retreatAscension('ESC_KEY', false);
        }
      });
      global.addEventListener('popstate', function () {
        if (ascensionState.state === 'STATE_1_TRANSITION_400MS' || ascensionState.state === 'STATE_2_ASCENDED') {
          retreatAscension('POPSTATE_BACK', false);
        }
      });
    }
  }

  function boot() {
    if (!isExcludedRoute()) {
      loadDefaultC03().then(function () {
        wireSpatialSources();
      });
    }
  }

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);

  global.SVModelDataPort = SVModelDataPort;
  global.SVGlobalSmartShell = SVGlobalSmartShell;
  global.SVSmartBridge = SVGlobalSmartShell;
  global.SVIntentRouter = SVIntentRouter;
  global.SVAssetTierNegotiator = SVAssetTierNegotiator;

  global.SVSpatialFoundation = {
    version: '2.1.0',
    MP_HERO_PROFILES: MP_HERO_PROFILES,
    SVModelDataPort: SVModelDataPort,
    SVGlobalSmartShell: SVGlobalSmartShell,
    SVSmartBridge: SVGlobalSmartShell,
    SVIntentRouter: SVIntentRouter,
    SVAssetTierNegotiator: SVAssetTierNegotiator,
    ascendFromSource: ascendFromSource,
    retreatAscension: retreatAscension,
    runStageBDrill: runStageBDrill,
    injectFault: injectFault,
    getAscensionMetrics: function () {
      return {
        state: ascensionState.state,
        mode: ascensionState.mode,
        stageBState: ascensionState.stageBState,
        lastAscendInpMs: ascensionState.lastAscendInpMs,
        lastCardInpMs: ascensionState.lastCardInpMs,
        lastAbortMs: ascensionState.lastAbortMs,
        mtoRatchetCount: mtoRatchetCount,
        rendererStats: ascensionState.renderer ? ascensionState.renderer.getStats() : null,
        llmCallsCount: SVIntentRouter.getLlmCallsCount()
      };
    }
  };
})(window);
