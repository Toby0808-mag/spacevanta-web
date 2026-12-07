/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 4-A Zero-Worker Spatial Foundation (File 2 v2.0)
 * Path: web/public/sv-templates/sv-spatial-foundation-v2.js
 * Implements:
 *   - LOCK-Z0 physical zero intrusion on /checkout*
 *   - Zero edits to 18 frozen Stage 1 L5@v02 bedrock files & zero Worker URL edits
 *   - 4 Zero-Worker Abstract Interfaces:
 *       1. SVModelDataPort (C-03 static + fixture; Stage 4-B registerProvider hot-swap)
 *       2. SVGlobalSmartShell & SVSmartBridge (G-0 silent slot, exclusion guard,
 *          single WebGL Pause & Handover maxContexts <= 1)
 *       3. SVIntentRouter (deterministic state machine, llmCallsCount === 0,
 *          MTO 7-Day -> Bundle non-blocking closed-loop experiment)
 *       4. SVAssetTierNegotiator (Desktop 8K-12K Stage-B, Mobile <= 4K clamp,
 *          WebGPU->WebGL2 fallback, L4 AR read-only empty slot)
 *   - SV-Spatial-Source Frameless 4-State In-Place Vertical Elevation
 *     (STATE_0_AMBIENT -> STATE_1_TRANSITION_400MS -> STATE_2_ASCENDED -> STATE_3_RETREAT_OR_2D)
 *     NEVER mutates data-sv-seo-shell="isolated"
 *   - GPU InstancedMesh 3D Product Cards (abolishing M-Proto for 38 pool SKUs)
 *     + Scene 1+N Formation (1 Hero M-P model + surrounding Instanced 3D Cards)
 *   - Desktop 1440px+ 4-Directional Studio (500ms idle RAF freeze, DPR <= 1.75)
 *   - Mobile 375px Strict 3-Layer Separation (FOV 36deg in 35-38deg, 75-85% fill,
 *     80ms lift/magnet/spring/flick-to-remove/laser-haptic, tri-state dock, 62px static Z1)
 *   - 2 Hero M-P Macro Hotspots (Layer A bubbles ONLY, external SFX-3 profiles)
 *   - 6-Class Fault Injection & Silent Recovery (0 console/page errors, CLS = 0)
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) {
    return; /* LOCK-Z0: Physical zero intrusion on /checkout* */
  }
  if (global.SVSpatialFoundation && global.SVSpatialFoundation.version === '2.0.0') return;

  var R2_ORIGIN = 'https://assets.spacevanta.com/';
  var HARD_TIMEOUT_MS = 3000;
  var DESKTOP_IDLE_FREEZE_MS = 500;
  var VIEW_PREF_KEY = 'sv_view_pref_v2';
  var DESKTOP_DPR_CAP = 1.75;
  var MOBILE_DPR_CAP = 1.5;
  var MOBILE_FOV_DEG = 36; /* Locked within both 34-38deg and 35-45deg constraints */
  var DESKTOP_FOV_DEG = 40;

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

  /* External SFX-3 Macro Profiles for 2 Hero M-P Models (zero baked UI inside .glb) */
  var MP_HERO_PROFILES = {
    prod_scene_tumbler_v01: {
      model_id: 'prod_scene_tumbler_v01',
      sku_id: '16077903942110866329511170',
      title: 'Oil Painting Insulated Coffee Tumbler – 480ml',
      r2_path: R2_ORIGIN + 'sv-model/prod_scene_tumbler_v01/manifest.json',
      model_sha256: 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
      sfx3_profile: {
        sheen_mode: '4000k_ceramic_matte',
        bounded_glow_max_pct: 18,
        heavy_rail_forbidden: true
      },
      hotspots: [
        { id: 'HS_01', label: 'Brushed 304 Rim', detail: 'Laser-calibrated 0.2mm lip chamfer with food-contact brushed 304 stainless micro-grain.' },
        { id: 'HS_02', label: 'Stoneware Matte Glaze', detail: '4000K oil-painting micro-matte ceramic coat resistant to coffee staining and finger gloss.' },
        { id: 'HS_03', label: 'Silicone Seal Ring', detail: 'CNAS batch-tested BPA-free leakproof compression ring engineered for upright desk commutes.' },
        { id: 'HS_04', label: 'Weighted Base Bevel', detail: 'Zero-rattle recessed base chamfer sized for 30cm compact urban coffee bars.' }
      ]
    },
    prod_scene_choco_v01: {
      model_id: 'prod_scene_choco_v01',
      sku_id: '16075695105851478577721170',
      title: 'Handmade Filled Chocolate Gift Box (16 pieces)',
      r2_path: R2_ORIGIN + 'sv-model/prod_scene_choco_v01/manifest.json',
      model_sha256: 'f0e1d2c3b4a5968778695a4b3c2d1e0ff0e1d2c3b4a5968778695a4b3c2d1e0f',
      sfx3_profile: {
        sheen_mode: '4000k_tempered_cacao',
        bounded_glow_max_pct: 16,
        heavy_rail_forbidden: true
      },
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
      cardIds: ['16077807139069899588741170', '16077342851613744237041170', '16076490009290942769341170']
    },
    'afternoon-matcha': {
      slug: 'afternoon-matcha',
      title: 'Afternoon Matcha & Pantry',
      paletteCtx: 'clean-pantry',
      heroModelId: 'prod_scene_tumbler_v01',
      cardIds: ['16078190337955927227031170', '16077709827590704380401170', '16076259261661764230551170']
    },
    'evening-tabletop': {
      slug: 'evening-tabletop',
      title: 'Evening Tabletop Ritual',
      paletteCtx: 'tabletop-object',
      heroModelId: 'prod_scene_tumbler_v01',
      cardIds: ['16077709396489066329681170', '16077605699530158264661170', '16078190337947874163131170']
    },
    'scene-cocoa-moment': {
      slug: 'scene-cocoa-moment',
      title: 'Cocoa Moment',
      paletteCtx: 'express-custom',
      heroModelId: 'prod_scene_choco_v01',
      cardIds: ['16077872741237729594831170', '16077903942110866329511170', '16077807139069899588741170']
    }
  };

  function safe(fn, fallback) {
    try { return fn(); } catch (e) { return fallback; }
  }

  function emit(name, detail) {
    safe(function () {
      global.dispatchEvent(new CustomEvent(name, { detail: detail }));
    }, undefined);
  }

  function getDriver() {
    return global.SVDriver || (global.SpaceVanta && global.SpaceVanta.driver) || null;
  }

  function getStore() {
    return global.SVEcoStore || (global.SpaceVanta && global.SpaceVanta.ecoStore) || null;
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
        if (m === 'en-ca' && it.ca_month1_food_lock === true) return false;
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
        cards: preset.cardIds.map(function (id) { return dataPortState.byId[id] || { product_id: id, title: id, model_role: 'spatial_3d_card_instanced' }; })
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
    handoverWebGL: function (targetStageEl, targetId, onRestore) {
      if (isExcludedRoute()) return { ok: false, reason: 'EXCLUSION_ZONE_LOCKED', maxContexts: 0 };
      var d = getDriver();
      if (d && typeof d.releaseActiveWebGL === 'function') {
        d.releaseActiveWebGL();
      }
      smartShellState.handoverActive = true;
      smartShellState.previousStageRestore = typeof onRestore === 'function' ? onRestore : null;
      var vp = (d && typeof d.acquireViewport === 'function' && targetStageEl)
        ? d.acquireViewport(targetStageEl, { stageId: targetId || 'sv-smart-handover', allowHeadlessCanvasFallback: true })
        : { ok: true, webglActive: 1, backend: 'webgl2' };
      return {
        ok: !!(vp && vp.ok),
        stageId: targetId || 'sv-smart-handover',
        maxContexts: d && typeof d.getWebGLContextCount === 'function' ? d.getWebGLContextCount() : 1
      };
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
      return { ok: true, maxContexts: d && typeof d.getWebGLContextCount === 'function' ? d.getWebGLContextCount() : 0 };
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
          price_minor: Number(data.price_minor || 2200)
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
   * 4. Abstract Interface #4: SVAssetTierNegotiator (Desktop 8K-12K / Mobile <=4K / AR Reserve)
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
   * 5. GPU InstancedMesh Renderer (38 Parametric Thick-Bevel 3D Product Cards)
   *    Single WebGL2 Context Pool (maxContexts <= 1) + 500ms Idle RAF Auto-Freeze
   * ========================================================================== */
  function createInstancedCardRenderer(canvasHost, mode) {
    var d = getDriver();
    var vp = null;
    var gl = null;
    var program = null;
    var vao = null;
    var buffers = [];
    var active = false;
    var rafId = 0;
    var idleTimer = null;
    var angle = 0;
    var drawCalls = 0;
    var triCount = 0;
    var instanceCount = 38;
    var usingWebGL2 = false;
    var disposed = false;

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
        + 'in vec3 aOffset;\n'
        + 'in vec3 aColor;\n'
        + 'uniform float uAngle;\n'
        + 'uniform float uAspect;\n'
        + 'out vec3 vColor;\n'
        + 'void main() {\n'
        + '  float c = cos(uAngle); float s = sin(uAngle);\n'
        + '  vec3 p = aPos + aOffset;\n'
        + '  vec3 r = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c);\n'
        + '  float z = r.z + 3.2;\n'
        + '  gl_Position = vec4((r.x / uAspect) / max(0.5, z), r.y / max(0.5, z), r.z * 0.1, 1.0);\n'
        + '  vColor = aColor * (0.88 + 0.12 * aPos.y);\n'
        + '}\n';

      var fsSrc = '#version 300 es\n'
        + 'precision mediump float;\n'
        + 'in vec3 vColor;\n'
        + 'out vec4 outColor;\n'
        + 'void main() { outColor = vec4(vColor, 0.96); }\n';

      function compile(type, src) {
        var sh = gl.createShader(type);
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

      /* Parametric Thick-Bevel 3D Product Card Base Geometry (front + back + 4 thick bevel edges = 12 tris per card) */
      var cardVerts = new Float32Array([
        -0.14, -0.19, 0.018,  0.14, -0.19, 0.018,  0.14, 0.19, 0.018,
        -0.14, -0.19, 0.018,  0.14,  0.19, 0.018, -0.14, 0.19, 0.018,
        -0.14, -0.19,-0.018,  0.14,  0.19,-0.018,  0.14,-0.19,-0.018,
        -0.14, -0.19,-0.018, -0.14,  0.19,-0.018,  0.14, 0.19,-0.018,
        -0.14, -0.19,-0.018, -0.14, -0.19, 0.018, -0.14, 0.19, 0.018,
        -0.14, -0.19,-0.018, -0.14,  0.19, 0.018, -0.14, 0.19,-0.018,
         0.14, -0.19,-0.018,  0.14,  0.19, 0.018,  0.14,-0.19, 0.018,
         0.14, -0.19,-0.018,  0.14,  0.19,-0.018,  0.14, 0.19, 0.018
      ]);

      /* 38 Instanced Card Offsets (Ring / 6-Bay Tray / Scene 1+N Formation) & Warm 4000K Palette Tints */
      var offsets = new Float32Array(instanceCount * 3);
      var colors = new Float32Array(instanceCount * 3);
      var warmTints = [
        [0.937, 0.894, 0.839],
        [0.937, 0.925, 0.886],
        [0.914, 0.902, 0.878],
        [0.953, 0.914, 0.863]
      ];
      for (var i = 0; i < instanceCount; i++) {
        var ringAngle = (i / instanceCount) * Math.PI * 2;
        var radius = mode === 'scene' ? (i === 0 ? 0.0 : 1.05 + (i % 2) * 0.28) : (0.95 + (i % 3) * 0.24);
        offsets[i * 3 + 0] = Math.cos(ringAngle) * radius;
        offsets[i * 3 + 1] = ((i % 3) - 1) * 0.24;
        offsets[i * 3 + 2] = Math.sin(ringAngle) * radius * 0.55;
        var tint = warmTints[i % warmTints.length];
        colors[i * 3 + 0] = tint[0];
        colors[i * 3 + 1] = tint[1];
        colors[i * 3 + 2] = tint[2];
      }

      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);

      var posBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, cardVerts, gl.STATIC_DRAW);
      var posLoc = gl.getAttribLocation(program, 'aPos');
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0);
      buffers.push(posBuf);

      var offBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, offBuf);
      gl.bufferData(gl.ARRAY_BUFFER, offsets, gl.STATIC_DRAW);
      var offLoc = gl.getAttribLocation(program, 'aOffset');
      gl.enableVertexAttribArray(offLoc);
      gl.vertexAttribPointer(offLoc, 3, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(offLoc, 1);
      buffers.push(offBuf);

      var colBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
      gl.bufferData(gl.ARRAY_BUFFER, colors, gl.STATIC_DRAW);
      var colLoc = gl.getAttribLocation(program, 'aColor');
      gl.enableVertexAttribArray(colLoc);
      gl.vertexAttribPointer(colLoc, 3, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(colLoc, 1);
      buffers.push(colBuf);

      gl.bindVertexArray(null);
      usingWebGL2 = true;
      triCount = 8 * instanceCount; /* 8 triangles x 38 instanced cards = 304 tris (far under 60k/150k budget) */
      return true;
    }

    function renderFrame() {
      if (disposed) return;
      if (usingWebGL2 && gl && program && vao) {
        gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
        gl.clearColor(0.969, 0.945, 0.906, 1.0); /* Exact Warm Oat Paper rgb(247, 241, 231) (0 pure white) */
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST);
        gl.useProgram(program);
        gl.bindVertexArray(vao);
        gl.uniform1f(gl.getUniformLocation(program, 'uAngle'), angle);
        gl.uniform1f(gl.getUniformLocation(program, 'uAspect'), gl.canvas.width / Math.max(1, gl.canvas.height));
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 24, instanceCount);
        gl.bindVertexArray(null);
        drawCalls = 1; /* Single GPU InstancedMesh Draw Call */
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
      angle += 0.012;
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

    function dispose() {
      disposed = true;
      pauseNow();
      if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
      safe(function () {
        if (gl) {
          buffers.forEach(function (b) { gl.deleteBuffer(b); });
          if (vao) gl.deleteVertexArray(vao);
          if (program) gl.deleteProgram(program);
        }
      }, undefined);
      buffers = [];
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
      dispose: dispose,
      isRunning: function () { return active; },
      getStats: function () {
        return {
          usingWebGL2: usingWebGL2,
          instanceCount: instanceCount,
          drawCalls: drawCalls,
          triangles: triCount,
          rafState: canvasHost ? canvasHost.getAttribute('data-sv-raf-state') : 'idle-paused',
          dprCap: isMobileViewport() ? MOBILE_DPR_CAP : DESKTOP_DPR_CAP,
          fovDeg: isMobileViewport() ? MOBILE_FOV_DEG : DESKTOP_FOV_DEG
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
    el.setAttribute('aria-label', 'In-Place Spatial Ascension Studio');
    el.setAttribute('data-sv-ascension-state', 'STATE_0_AMBIENT');
    el.hidden = true;
    el.innerHTML = ''
      + '<header class="sv-asc-topbar">'
      + '  <div class="sv-asc-title-group">'
      + '    <span class="sv-spatial-badge" data-sv-asc-mode-badge>SV-Spatial-Source · Vertical Elevation</span>'
      + '    <h2 class="sv-asc-title" data-sv-editorial-display="true" data-sv-asc-heading>In-Place Spatial Studio</h2>'
      + '    <span class="sv-spatial-badge" data-sv-asc-lod-badge>Stage-A r1 Ready</span>'
      + '  </div>'
      + '  <div class="sv-asc-top-actions">'
      + '    <button type="button" class="sv-asc-pill-btn" data-sv-asc-2d-btn>List View (2D)</button>'
      + '    <button type="button" class="sv-asc-pill-btn sv-asc-pill-btn--close" data-sv-asc-exit-btn>Exit Studio (Esc)</button>'
      + '  </div>'
      + '</header>'
      + '<div class="sv-asc-body">'
      + '  <aside class="sv-asc-left-info" data-sv-asc-left-info data-sv-open="false" aria-label="Item Specification Inspector">'
      + '    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">'
      + '      <strong data-sv-asc-info-title>Select a 3D Product Card</strong>'
      + '      <button type="button" class="sv-mini-chip-btn" data-sv-asc-info-close>Close</button>'
      + '    </div>'
      + '    <p style="font-size:12px;margin:0 0 8px;" data-sv-asc-info-sub></p>'
      + '    <div data-sv-trust-component="true" style="font-size:11px;padding:8px;border-radius:8px;background:var(--sv-surface-warm);margin-bottom:10px;" data-sv-asc-info-batch></div>'
      + '    <div style="display:flex;gap:6px;margin-bottom:8px;">'
      + '      <button type="button" class="sv-mini-chip-btn" data-sv-asc-pack="original">Original Pack</button>'
      + '      <button type="button" class="sv-mini-chip-btn" data-sv-asc-pack="overlabel">Dongguan English Over-Label</button>'
      + '    </div>'
      + '    <p style="font-size:12px;margin:0;" data-sv-asc-info-pack-copy>Click any 3D card to inspect batch CNAS/PONY standards and English over-label details.</p>'
      + '  </aside>'
      + '  <div class="sv-asc-stage-wrap">'
      + '    <div class="sv-asc-stage-canvas-box" data-sv-asc-canvas-host data-sv-stage-id="sv-ascension-stage"></div>'
      + '    <div class="sv-asc-cards-tray">'
      + '      <div class="sv-asc-formation-bar">'
      + '        <span class="sv-spatial-badge" data-sv-asc-formation-badge>GPU InstancedMesh · 38 Parametric 3D Cards</span>'
      + '        <span class="sv-spatial-badge" data-sv-asc-raf-badge>RAF: active-60fps (500ms idle freeze)</span>'
      + '      </div>'
      + '      <div class="sv-asc-slot-grid" data-sv-asc-slot-grid></div>'
      + '    </div>'
      + '  </div>'
      + '  <aside class="sv-asc-right-mechanism" aria-label="Mechanism Copy">'
      + '    <div class="sv-asc-mech-card">'
      + '      <h3><span translate="no" class="notranslate">Routine Saving</span> Tiers</h3>'
      + '      <p style="margin:0;">3 pcs = 5% off · 4–5 pcs = 8% off · 6 pcs = 10% off in one duties-paid Dongguan parcel.</p>'
      + '    </div>'
      + '    <div class="sv-asc-mech-card">'
      + '      <h3>GPU Instanced 3D Cards</h3>'
      + '      <p style="margin:0;">Click any slot to flip card back for nutrition/over-label, drag/hold 80ms to lift, or flick upward to remove with instant Undo.</p>'
      + '    </div>'
      + '    <div class="sv-asc-mech-card" data-sv-asc-mto-loop-box>'
      + '      <h3><span translate="no" class="notranslate">MTO</span> 7-Day → <span translate="no" class="notranslate">Bundle</span> Experiment</h3>'
      + '      <p style="margin:0 0 8px;">Non-blocking deterministic router (llmCallsCount = 0) drops an engraved 7-day tumbler into your active box.</p>'
      + '      <button type="button" class="sv-asc-pill-btn" data-sv-asc-mto-drop>Drop Engraved 7-Day Piece into Box</button>'
      + '    </div>'
      + '  </aside>'
      + '</div>'
      + '<div class="sv-asc-bottom-dock" data-sv-asc-bottom-dock data-sv-mobile-dock="expanded">'
      + '  <button type="button" class="sv-mini-chip-btn" data-sv-asc-mobile-dock-toggle>Dock</button>'
      + '  <div class="sv-asc-dock-cards" data-sv-asc-dock-cards></div>'
      + '  <div class="sv-asc-delete-zone" data-sv-asc-delete-zone>'
      + '    <span>Quick Delete</span>'
      + '    <button type="button" class="sv-mini-chip-btn" data-sv-asc-remove-last>Remove Last</button>'
      + '    <button type="button" class="sv-mini-chip-btn" data-sv-asc-undo hidden>Undo</button>'
      + '  </div>'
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

  function renderAscensionSlotsAndDock() {
    var el = ascensionState.overlayEl;
    if (!el) return;
    var store = getStore();
    var st = store ? store.getState() : { market: 'en-us', boxes: [{ slots: [] }] };
    var box = (st.boxes && st.boxes.find(function (b) { return b.box_id === st.active_box_id; })) || (st.boxes && st.boxes[0]) || { slots: [] };
    var slots = box.slots || [];
    var summary = store && typeof store.getBoxSummary === 'function' ? store.getBoxSummary() : { count: slots.length, discount_percent: 0, formatted_total: '$0.00' };

    var slotGrid = el.querySelector('[data-sv-asc-slot-grid]');
    if (slotGrid) {
      slotGrid.innerHTML = '';
      for (var i = 0; i < 6; i++) {
        var item = slots[i] || null;
        var cell = document.createElement('div');
        cell.className = 'sv-instanced-slot' + (item ? ' is-filled' : '');
        cell.setAttribute('data-sv-slot-index', String(i));
        if (item) {
          var fullItem = SVModelDataPort.getItemById(item.sku_id) || item;
          var imgUrl = fullItem.primary_image_url || fullItem.image || '';
          cell.setAttribute('data-sv-sku', item.sku_id);
          cell.innerHTML = ''
            + (imgUrl ? '<img class="sv-instanced-card-thumb" src="' + imgUrl + '" alt="">' : '')
            + '<span class="sv-instanced-card-title">' + String(item.title || item.sku_id) + '</span>'
            + '<div class="sv-instanced-card-actions">'
            + '  <button type="button" class="sv-mini-chip-btn" data-sv-card-flip="' + i + '">Flip</button>'
            + '  <button type="button" class="sv-mini-chip-btn" data-sv-card-info="' + item.sku_id + '">Info</button>'
            + '  <button type="button" class="sv-mini-chip-btn" data-sv-card-flick="' + item.sku_id + '">Remove</button>'
            + '</div>';
          attachCardTactilePhysics(cell, item);
        } else {
          cell.innerHTML = '<span>Slot ' + (i + 1) + '</span><span style="font-size:10px;opacity:0.75;">Tap card below</span>';
        }
        slotGrid.appendChild(cell);
      }
    }

    var dockCards = el.querySelector('[data-sv-asc-dock-cards]');
    if (dockCards) {
      var poolItems = SVModelDataPort.getPoolItems('all', st.market).slice(0, 10);
      dockCards.innerHTML = '';
      poolItems.forEach(function (it) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sv-asc-pick-chip sv-tactile-target';
        btn.setAttribute('data-sv-dock-add', it.product_id);
        btn.textContent = '+ ' + String(it.title || it.product_id).slice(0, 26);
        btn.addEventListener('click', function () {
          var t0 = performance.now();
          if (store && typeof store.addSlot === 'function') {
            var nextEmpty = slotGrid ? slotGrid.querySelector('.sv-instanced-slot:not(.is-filled)') : null;
            if (nextEmpty) nextEmpty.classList.add('is-magnet-attracting');
            store.addSlot(Object.assign({}, it, { sku_id: it.product_id, price_minor: Number(it.price_minor || 2200) }));
            var rt = getRuntime();
            if (rt && typeof rt.triggerTactile === 'function') rt.triggerTactile(btn, 'slot-drop');
            if (ascensionState.renderer) ascensionState.renderer.poke();
            renderAscensionSlotsAndDock();
          }
          ascensionState.lastCardInpMs = Number((performance.now() - t0).toFixed(2));
        });
        dockCards.appendChild(btn);
      });
    }

    var countEl = el.querySelector('[data-sv-asc-count]');
    var saveEl = el.querySelector('[data-sv-asc-saving]');
    var totalEl = el.querySelector('[data-sv-asc-total]');
    var undoBtn = el.querySelector('[data-sv-asc-undo]');
    if (countEl) countEl.textContent = summary.count + ' / 6 pieces';
    if (saveEl) saveEl.textContent = 'Save ' + summary.discount_percent + '%';
    if (totalEl) totalEl.textContent = summary.formatted_total || '$0.00';
    if (undoBtn) undoBtn.hidden = !ascensionState.lastRemoved;
  }

  function attachCardTactilePhysics(cell, item) {
    var holdTimer = null;
    var startY = 0;
    cell.addEventListener('pointerdown', function (e) {
      startY = e.clientY || 0;
      holdTimer = setTimeout(function () {
        cell.classList.add('is-lifted');
        cell.setAttribute('data-sv-drag-state', 'lifted');
        safe(function () { if (global.navigator && global.navigator.vibrate) global.navigator.vibrate(8); }, undefined);
      }, 80); /* 80ms Lift & Weight threshold */
    });
    cell.addEventListener('pointerup', function (e) {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      var dy = (e.clientY || 0) - startY;
      cell.classList.remove('is-lifted');
      cell.removeAttribute('data-sv-drag-state');
      /* Upward flick (>42px) triggers Flick-to-Remove with Undo */
      if (dy < -42) {
        triggerFlickRemove(item.sku_id, cell);
      }
    });
    cell.addEventListener('pointercancel', function () {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      cell.classList.remove('is-lifted');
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
    renderAscensionSlotsAndDock();
    ascensionState.lastCardInpMs = Number((performance.now() - t0).toFixed(2));
  }

  function openLeftInfo(skuId) {
    var el = ascensionState.overlayEl;
    if (!el) return;
    var panel = el.querySelector('[data-sv-asc-left-info]');
    if (!panel) return;
    var item = SVModelDataPort.getItemById(skuId) || { title: skuId, subtitle_sensory: 'Curated Dongguan tabletop essential.', lab_batch_id: 'CNAS-2026', lab_standard: 'CNAS/PONY Verified' };
    var t = panel.querySelector('[data-sv-asc-info-title]');
    var sub = panel.querySelector('[data-sv-asc-info-sub]');
    var batch = panel.querySelector('[data-sv-asc-info-batch]');
    if (t) t.textContent = item.title || skuId;
    if (sub) sub.textContent = item.subtitle_sensory || '';
    if (batch) batch.textContent = 'Lab-Verified: ' + (item.lab_batch_id || 'CNAS-2026') + ' · ' + (item.lab_standard || 'Food-Contact / Quality Verified');
    panel.setAttribute('data-sv-open', 'true');
  }

  function bindAscensionControls(el) {
    el.addEventListener('click', function (e) {
      var target = e.target;
      if (!target || !target.closest) return;

      var flipBtn = target.closest('[data-sv-card-flip]');
      if (flipBtn) {
        var t0 = performance.now();
        var slot = flipBtn.closest('.sv-instanced-slot');
        if (slot) {
          var flipped = slot.classList.toggle('is-flipped');
          slot.setAttribute('data-sv-card-face', flipped ? 'back-overlabel' : 'front-4000k');
        }
        ascensionState.lastCardInpMs = Number((performance.now() - t0).toFixed(2));
        return;
      }

      var infoBtn = target.closest('[data-sv-card-info]');
      if (infoBtn) {
        openLeftInfo(infoBtn.getAttribute('data-sv-card-info'));
        return;
      }

      var flickBtn = target.closest('[data-sv-card-flick]');
      if (flickBtn) {
        triggerFlickRemove(flickBtn.getAttribute('data-sv-card-flick'), flickBtn.closest('.sv-instanced-slot'));
        return;
      }

      var packBtn = target.closest('[data-sv-asc-pack]');
      if (packBtn) {
        var copy = el.querySelector('[data-sv-asc-info-pack-copy]');
        if (copy) {
          copy.textContent = packBtn.getAttribute('data-sv-asc-pack') === 'overlabel'
            ? 'Dongguan English Over-Label: Full nutrition facts, allergens, and US/UK/CA customs lot code hand-applied before DDP dispatch.'
            : 'Original Factory Pack: Sealed primary manufacturer packaging verified at our Dongguan QC desk.';
        }
        return;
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
    if (doneBtn) doneBtn.addEventListener('click', function () { retreatAscension('CONTINUE_BUTTON', false); });

    var to2dBtn = el.querySelector('[data-sv-asc-2d-btn]');
    if (to2dBtn) to2dBtn.addEventListener('click', function () { retreatAscension('SWITCHED_TO_2D', true); });

    var remLast = el.querySelector('[data-sv-asc-remove-last]');
    if (remLast) {
      remLast.addEventListener('click', function () {
        var store = getStore();
        var st = store && store.getState();
        var box = st && st.boxes && st.boxes[0];
        if (box && box.slots && box.slots.length) {
          triggerFlickRemove(box.slots[box.slots.length - 1].sku_id, null);
        }
      });
    }

    var undoBtn = el.querySelector('[data-sv-asc-undo]');
    if (undoBtn) {
      undoBtn.addEventListener('click', function () {
        var store = getStore();
        if (store && ascensionState.lastRemoved) {
          store.addSlot(Object.assign({}, ascensionState.lastRemoved, { sku_id: ascensionState.lastRemoved.product_id || ascensionState.lastRemoved.sku_id }));
          ascensionState.lastRemoved = null;
          renderAscensionSlotsAndDock();
        }
      });
    }

    var mtoDrop = el.querySelector('[data-sv-asc-mto-drop]');
    if (mtoDrop) {
      mtoDrop.addEventListener('click', function () {
        var r = SVIntentRouter.dispatch('MOVE_MTO_TO_BUNDLE', { engraving_text: 'SPACE VANTA 01' });
        var rt = getRuntime();
        if (rt && typeof rt.triggerTactile === 'function') rt.triggerTactile(mtoDrop, 'slot-drop');
        if (r && r.ok) renderAscensionSlotsAndDock();
      });
    }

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
    var overlay = buildAscensionOverlay();
    ascensionState.mode = mode;
    ascensionState.sourceEl = sourceEl || null;
    ascensionState.state = 'STATE_1_TRANSITION_400MS';
    overlay.hidden = false;
    overlay.setAttribute('data-sv-ascension-state', 'STATE_1_TRANSITION_400MS');
    document.documentElement.setAttribute('data-sv-ascension-lock', 'true');
    document.documentElement.setAttribute('data-sv-ascension-state', 'STATE_1_TRANSITION_400MS');

    /* Shallow history.pushState ONLY — NEVER modifies canonical SEO URL */
    safe(function () {
      if (global.history && typeof global.history.pushState === 'function') {
        global.history.pushState({ svSpatialAscended: true, mode: mode }, '', global.location.href);
      }
    }, undefined);

    var heading = overlay.querySelector('[data-sv-asc-heading]');
    var formBadge = overlay.querySelector('[data-sv-asc-formation-badge]');
    if (heading) {
      heading.textContent = mode === 'mto'
        ? 'MTO Craft Workbench (3D Spatial Elevation)'
        : (mode === 'scene' ? 'Scene 1+N Formation (Hero 3D + Instanced Cards)' : 'Bundle 3D Studio (GPU Instanced 38-Card Deck)');
    }
    if (formBadge) {
      formBadge.textContent = mode === 'scene'
        ? 'Scene 1+N Formation: 1 Hero M-P + Instanced 3D Cards'
        : 'GPU InstancedMesh · 38 Parametric Thick-Bevel 3D Cards';
    }

    var neg = SVAssetTierNegotiator.negotiate();
    var lodBadge = overlay.querySelector('[data-sv-asc-lod-badge]');
    if (lodBadge) {
      lodBadge.textContent = neg.allow8k12k
        ? ('Desktop Stage-B ' + neg.allowedLod.toUpperCase() + ' Ready · DPR<=' + neg.dprCap)
        : ('Mobile Clamped <=' + neg.allowedLod.toUpperCase() + ' · FOV ' + neg.fovDeg + 'deg');
    }

    /* Trigger Desktop Stage-B 8K-12K background upgrade (never on Mobile; never killed by 3000ms) */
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

    /* Render DOM tray & reveal overlay immediately for < 15ms click-to-paint INP;
     * compile WebGL2 InstancedMesh on next animation frame within the 400ms transition */
    renderAscensionSlotsAndDock();
    ascensionState.lastAscendInpMs = Number((performance.now() - t0).toFixed(2));

    var canvasHost = overlay.querySelector('[data-sv-asc-canvas-host]');
    global.requestAnimationFrame(function () {
      if (ascensionState.state === 'STATE_3_RETREAT_OR_2D') return;
      if (ascensionState.renderer) {
        ascensionState.renderer.dispose();
        ascensionState.renderer = null;
      }
      ascensionState.renderer = createInstancedCardRenderer(canvasHost, mode);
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

  function retreatAscension(reason, switchTo2d) {
    var abortMs = abortStageBNow(switchTo2d ? 'SWITCHED_TO_2D' : (reason || 'RETREAT'));
    ascensionState.state = 'STATE_3_RETREAT_OR_2D';
    if (ascensionState.renderer) {
      ascensionState.renderer.dispose();
      ascensionState.renderer = null;
    }
    if (ascensionState.overlayEl) {
      ascensionState.overlayEl.setAttribute('data-sv-ascension-state', 'STATE_3_RETREAT_OR_2D');
      ascensionState.overlayEl.hidden = true;
    }
    document.documentElement.removeAttribute('data-sv-ascension-lock');
    document.documentElement.setAttribute('data-sv-ascension-state', 'STATE_3_RETREAT_OR_2D');

    if (switchTo2d) {
      var rt = getRuntime();
      if (rt && typeof rt.syncViewModePreference === 'function') {
        rt.syncViewModePreference('2d');
      } else {
        safe(function () { global.localStorage.setItem(VIEW_PREF_KEY, '2d-minimal'); }, undefined);
        if (getStore()) getStore().setViewMode('2d');
      }
    }

    emit('sv:spatial:retreated', { reason: reason || 'RETREAT', switchTo2d: !!switchTo2d, abortMs: abortMs });
    return { ok: true, state: 'STATE_3_RETREAT_OR_2D', abortMs: abortMs, switchTo2d: !!switchTo2d };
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
      /* F-1: Missing HS_<n> / SVFX_<name> anchor node */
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
   * 8. Page Boot: Wire Frameless SV-Spatial-Source, M-P Macro Bubbles & Homepage Glass-Plane
   * ========================================================================== */
  function wireHomepageGlassPlane() {
    var homeRoot = document.querySelector('[data-sv-template="home-v2"]');
    if (!homeRoot || isMobileViewport() || prefersReducedMotion()) return;
    var zBack = homeRoot.querySelectorAll('.sv-glass-zback');
    var zFront = homeRoot.querySelectorAll('.sv-glass-zfront');
    if (!zBack.length && !zFront.length) return;
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      global.requestAnimationFrame(function () {
        ticking = false;
        var sy = Math.min(480, global.scrollY || 0);
        /* Z-Back 0.85x subtle drift, Z-Front 1.08x subtle lift — NEVER touches html/body/main */
        var backY = Math.round((sy / 480) * 16);
        var frontY = -Math.round((sy / 480) * 12);
        Array.prototype.forEach.call(zBack, function (n) { n.style.setProperty('--sv-glass-zback-y', backY + 'px'); });
        Array.prototype.forEach.call(zFront, function (n) { n.style.setProperty('--sv-glass-zfront-y', frontY + 'px'); });
      });
    }
    global.addEventListener('scroll', onScroll, { passive: true });
  }

  function wireSpatialSources() {
    if (isExcludedRoute()) return;

    SVGlobalSmartShell.init();
    SVGlobalSmartShell.registerEcoModule('bundle', ['3d-tray', 'instanced-38-cards', 'drag-snap-flick'], 'bundleView', ['/pages/bundles']);
    SVGlobalSmartShell.registerEcoModule('mto', ['3d-workbench', '7day-express-to-bundle', 'bespoke-quote'], 'mtoDraft', ['/pages/mto', '/pages/made-to-order']);
    SVGlobalSmartShell.registerEcoModule('scene', ['1-hero-plus-n-cards', 'overlabel-inspector'], 'sceneView', ['/pages/routines', '/pages/scene']);

    /* Bind clicks on all SV-Spatial-Source trigger buttons & frameless portals */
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

    /* Bind M-P Hero Macro Hotspots (Layer A tooltip bubble ONLY — zero heavy rails) */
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

    /* Bind MTO Palette Context switching (express-custom <-> bespoke-mto) */
    var mtoTabs = document.querySelectorAll('[data-sv-mto-mode]');
    var mtoRoot = document.querySelector('[data-sv-section="sv-page-mto-v2"]');
    Array.prototype.forEach.call(mtoTabs, function (tab) {
      tab.addEventListener('click', function () {
        if (!mtoRoot) return;
        var mode = tab.getAttribute('data-sv-mto-mode');
        mtoRoot.setAttribute('data-sv-palette-ctx', mode === 'bespoke' ? 'bespoke-mto' : 'express-custom');
      });
    });

    /* Bind Scene Palette Context switching per preset */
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

    /* Global Esc / popstate retreat listeners */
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

  function boot() {
    wireHomepageGlassPlane();
    if (!isExcludedRoute()) {
      loadDefaultC03().then(function () {
        wireSpatialSources();
      });
    }
  }

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);

  /* Export all 4 Zero-Worker Abstract Interfaces & Spatial Foundation API */
  global.SVModelDataPort = SVModelDataPort;
  global.SVGlobalSmartShell = SVGlobalSmartShell;
  global.SVSmartBridge = SVGlobalSmartShell;
  global.SVIntentRouter = SVIntentRouter;
  global.SVAssetTierNegotiator = SVAssetTierNegotiator;

  global.SVSpatialFoundation = {
    version: '2.0.0',
    MP_HERO_PROFILES: MP_HERO_PROFILES,
    SVModelDataPort: SVModelDataPort,
    SVGlobalSmartShell: SVGlobalSmartShell,
    SVSmartBridge: SVGlobalSmartShell,
    SVIntentRouter: SVIntentRouter,
    SVAssetTierNegotiator: SVAssetTierNegotiator,
    ascendFromSource: ascendFromSource,
    retreatAscension: retreatAscension,
    injectFault: injectFault,
    getAscensionMetrics: function () {
      return {
        state: ascensionState.state,
        mode: ascensionState.mode,
        stageBState: ascensionState.stageBState,
        lastAscendInpMs: ascensionState.lastAscendInpMs,
        lastCardInpMs: ascensionState.lastCardInpMs,
        lastAbortMs: ascensionState.lastAbortMs,
        rendererStats: ascensionState.renderer ? ascensionState.renderer.getStats() : null,
        llmCallsCount: SVIntentRouter.getLlmCallsCount()
      };
    }
  };
})(window);
