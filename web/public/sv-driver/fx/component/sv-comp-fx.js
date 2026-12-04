/* SpaceVanta SFX-2 Global Component Driver — Sole Component Kernel (sv-comp-fx.js · A / VC-03R · L5@v01)
 * Path: web/public/sv-driver/fx/component/sv-comp-fx.js
 * Namespace: window.SV.compFx (aliased on window.SpaceVanta.driver.compFx)
 * Modules:
 *  1) sv-fsp-seam (SFX-2-FSP, Z4·I2): Read-only shipping-intelligence Worker + SVCart subscriber,
 *     SV -> Sea/Pickup -> Air/Door parcel fulfillment (<= 580ms single unlock), 0ms Rule 2-d numbers,
 *     >3000ms timeout/error silent hide.
 *  2) sv-vision-space (Z3·I2 embedded / Z3·I3 <dialog> P-A r3): Lazy-loads vision-origami-scene.js.
 */
(function (global) {
  'use strict';

  var SVNS = (global.SV = global.SV || {});
  var SpaceVanta = (global.SpaceVanta = global.SpaceVanta || {});
  SpaceVanta.driver = SpaceVanta.driver || {};

  if (SVNS.compFx && SVNS.compFx.version === '1.0.0-A-L5v01') return;

  function warn(msg, err) {
    try {
      if (global.console && typeof global.console.warn === 'function') {
        global.console.warn('[SV.compFx]', msg, err || '');
      }
    } catch (_) {}
  }

  function safe(fn, fallback) {
    return function () {
      try {
        return fn.apply(this, arguments);
      } catch (e) {
        warn('guarded exception', e);
        return fallback;
      }
    };
  }

  function isCheckoutPage() {
    try {
      var path = (global.location && global.location.pathname) || '';
      if (/\/checkouts?(?:\/|$)/i.test(path)) return true;
      var cfgEl = document.getElementById('sv-fx-config');
      if (cfgEl && String(cfgEl.getAttribute('data-sv-page-type') || '').toLowerCase() === 'checkout') return true;
      var dna = document.querySelector('[data-sv-dna]');
      if (dna && String(dna.getAttribute('data-page-type') || '').toLowerCase() === 'checkout') return true;
      if (document.body && document.body.getAttribute('data-sv-page') === 'checkout') return true;
    } catch (_) {}
    return false;
  }

  if (isCheckoutPage()) {
    var checkoutNoop = {
      version: '1.0.0-A-L5v01',
      disabled: true,
      init: function () { return false; },
      refresh: function () {},
      openVisionSpace: function () { return false; },
      closeVisionSpace: function () { return false; },
      getState: function () {
        return {
          version: '1.0.0-A-L5v01',
          capabilityTier: 'static',
          effectiveCompTier: 'static',
          effectiveDialogTier: 'static',
          fspState: 'CHECKOUT_ZERO_INJECTION',
          visionNode: 'none',
          numberAnimationMs: 0,
          disabled: true
        };
      },
      destroy: function () {},
      _registerVision: function () {}
    };
    SVNS.compFx = checkoutNoop;
    SpaceVanta.driver.compFx = checkoutNoop;
    return;
  }

  var WORKER_TIMEOUT_MS = 3000;

  function readFlag(name) {
    try {
      var q = ((global.location && global.location.search) || '') + '&' + ((global.location && global.location.hash) || '').replace(/^#[^?]*\??/, '');
      var m = q.match(new RegExp('(?:^|[?&])' + name + '=([^&#]*)', 'i'));
      return m ? decodeURIComponent(m[1]).toLowerCase() : '';
    } catch (_) {
      return '';
    }
  }

  function readConfig() {
    var el = document.getElementById('sv-fx-config');
    var boolAttr = function (attr, def) {
      if (!el) return def;
      var v = el.getAttribute(attr);
      if (v === null || v === '') return def;
      return String(v).toLowerCase() !== 'false' && v !== '0';
    };
    return {
      enabled: boolAttr('data-sv-fx-enabled', true),
      componentEnabled: boolAttr('data-sv-fx-component', true),
      visionSceneUrl: (el && el.getAttribute('data-sv-vision-scene')) || ''
    };
  }

  function isMotionDisabled(cfg) {
    if (!cfg.enabled || !cfg.componentEnabled) return true;
    if (readFlag('sv_motion') === 'off' || readFlag('sv_softfx') === 'off') return true;
    if (document.documentElement.getAttribute('data-sv-motion') === 'off') return true;
    return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function probeCapability(cfg, forcedCap) {
    if (isMotionDisabled(cfg)) return 'static';
    if (forcedCap && /^(P-A|P-B|P-C)$/.test(forcedCap)) return forcedCap;
    var nav = global.navigator || {};
    var conn = nav.connection || nav.mozConnection || nav.webkitConnection;
    if (conn && conn.saveData) return 'P-C';
    var mem = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 4;
    var cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : 4;
    if (mem <= 2 || cores <= 2) return 'P-C';
    if (mem >= 4 && cores >= 4) return 'P-A';
    return 'P-B';
  }

  function resolveMarketLabels() {
    var sv = global.SpaceVanta || global.SV || {};
    var m = (sv.market && typeof sv.market.get === 'function') ? sv.market.get() : null;
    var code = String((m && (m.code || m.key)) || 'HK').toUpperCase();
    if (code === 'HK') {
      return { code: 'HK', tier1: 'Pickup', tier2: 'Door' };
    }
    return { code: code, tier1: 'Sea', tier2: 'Air · Door' };
  }

  var state = {
    initialized: false,
    destroyed: false,
    config: readConfig(),
    capabilityTier: 'P-B',
    effectiveCompTier: 'r2',
    effectiveDialogTier: 'r2',
    fspHosts: [],
    fspState: 'idle',
    fspWorkerFailed: false,
    tier1Fired: false,
    tier2Fired: false,
    lastProgress: { available: false, pct: 0, tier1Pct: 52, copy: '', unlocked: false },
    visionHosts: [],
    visionFactory: null,
    visionController: null,
    visionNode: 'vn-04-return',
    boundListeners: false
  };

  function applyRootAttrs() {
    var docEl = document.documentElement;
    docEl.setAttribute('data-sv-cf-cap', state.capabilityTier);
    docEl.setAttribute('data-sv-cf-tier', state.effectiveCompTier);
    docEl.setAttribute('data-sv-cf-dialog-tier', state.effectiveDialogTier);
  }

  function createSvgEl(tag, attrs) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) el.setAttribute(k, String(attrs[k]));
      }
    }
    return el;
  }

  function buildParcelSvg() {
    var svg = createSvgEl('svg', { viewBox: '0 0 24 22', width: 24, height: 22, 'aria-hidden': 'true' });
    /* Isometric warm-paper top, subtle left, gunmetal right, seam tape strip backed by seam-aura */
    svg.appendChild(createSvgEl('polygon', { points: '12,2 22,7 12,12 2,7', fill: 'var(--sv-paper, var(--svd-paper))', stroke: 'var(--sv-gunmetal, var(--svd-gunmetal))', 'stroke-width': '1' }));
    svg.appendChild(createSvgEl('polygon', { points: '2,7 12,12 12,20 2,15', fill: 'var(--sv-paper-subtle, var(--svd-paper-2))', stroke: 'var(--sv-gunmetal, var(--svd-gunmetal))', 'stroke-width': '1' }));
    svg.appendChild(createSvgEl('polygon', { points: '22,7 12,12 12,20 22,15', fill: 'var(--sv-gunmetal, var(--svd-gunmetal))', stroke: 'var(--sv-gunmetal, var(--svd-gunmetal))', 'stroke-width': '1' }));
    svg.appendChild(createSvgEl('line', { x1: '7', y1: '4.5', x2: '17', y2: '9.5', stroke: 'var(--sv-seam-aura, var(--svd-seam-aura))', 'stroke-width': '2.4' }));
    svg.appendChild(createSvgEl('line', { x1: '7', y1: '4.5', x2: '17', y2: '9.5', stroke: 'var(--sv-seam, var(--svd-seam))', 'stroke-width': '1.35' }));
    return svg;
  }

  function buildWaveSvg() {
    var svg = createSvgEl('svg', { viewBox: '0 0 28 20', width: 28, height: 20, 'aria-hidden': 'true' });
    svg.appendChild(createSvgEl('path', { d: 'M2,13 Q7,6 14,11 T26,9', fill: 'none', stroke: 'var(--sv-seam-aura, var(--svd-seam-aura))', 'stroke-width': '2.8', 'stroke-linecap': 'round' }));
    svg.appendChild(createSvgEl('path', { d: 'M2,13 Q7,6 14,11 T26,9', fill: 'none', stroke: 'var(--sv-seam, var(--svd-seam))', 'stroke-width': '1.4', 'stroke-linecap': 'round' }));
    return svg;
  }

  function ensureFspStage(host) {
    if (!host || host.getAttribute('data-sv-fsp-mounted') === 'true') return;
    host.setAttribute('data-sv-fsp-mounted', 'true');
    host.setAttribute('data-sv-zone', 'Z4');

    var labels = resolveMarketLabels();
    var stage = document.createElement('div');
    stage.className = 'sv-fsp-stage';
    stage.setAttribute('aria-hidden', 'true');
    stage.setAttribute('data-sv-fsp-stage', 'true');

    var origin = document.createElement('span');
    origin.className = 'sv-fsp-origin notranslate';
    origin.setAttribute('translate', 'no');
    origin.setAttribute('data-sv-p2-origin', 'sv-prism');
    origin.setAttribute('data-sv-p2-node', 'fsp-sv');
    origin.textContent = 'SV';

    var rail = document.createElement('div');
    rail.className = 'sv-fsp-rail';

    var comet = document.createElement('span');
    comet.className = 'sv-fsp-comet';
    rail.appendChild(comet);

    var wave = document.createElement('span');
    wave.className = 'sv-fsp-wave';
    wave.appendChild(buildWaveSvg());
    rail.appendChild(wave);

    var tier1 = document.createElement('span');
    tier1.className = 'sv-fsp-milestone';
    tier1.setAttribute('data-sv-p2-node', 'fsp-tier1');
    var t1Lbl = document.createElement('span');
    t1Lbl.className = 'sv-fsp-milestone__label';
    t1Lbl.setAttribute('data-sv-fsp-t1-label', 'true');
    t1Lbl.textContent = labels.tier1;
    tier1.appendChild(t1Lbl);
    rail.appendChild(tier1);

    var parcel = document.createElement('span');
    parcel.className = 'sv-fsp-parcel';
    parcel.setAttribute('data-sv-p2-obj', 'parcel');
    parcel.appendChild(buildParcelSvg());
    rail.appendChild(parcel);

    var door = document.createElement('span');
    door.className = 'sv-fsp-door';
    door.setAttribute('data-sv-p2-node', 'fsp-door');
    var frame = document.createElement('span');
    frame.className = 'sv-fsp-door__frame';
    var leaf = document.createElement('span');
    leaf.className = 'sv-fsp-door__leaf';
    frame.appendChild(leaf);
    door.appendChild(frame);
    var t2Lbl = document.createElement('span');
    t2Lbl.className = 'sv-fsp-door__label';
    t2Lbl.setAttribute('data-sv-fsp-t2-label', 'true');
    t2Lbl.textContent = labels.tier2;
    door.appendChild(t2Lbl);

    stage.appendChild(origin);
    stage.appendChild(rail);
    stage.appendChild(door);

    /* Hide legacy flat fill track visually while preserving SVCart data-sv-progress-fill node */
    var oldTrack = host.querySelector('.sv-m02-track');
    if (oldTrack) oldTrack.setAttribute('hidden', '');

    host.appendChild(stage);
  }

  function renderFsp(prog, workerError) {
    var hosts = document.querySelectorAll('[data-sv-fx="fsp-seam"], [data-sv-fx="sfx-2-fsp"]');
    state.fspHosts = Array.prototype.slice.call(hosts);
    if (!state.fspHosts.length) return;

    if (workerError || (prog && (prog.timeout || prog.error))) {
      state.fspWorkerFailed = true;
      state.fspState = 'hidden_worker_degraded';
      for (var h = 0; h < state.fspHosts.length; h++) {
        state.fspHosts[h].setAttribute('data-sv-fsp-hidden', 'true');
        state.fspHosts[h].setAttribute('hidden', '');
      }
      return;
    }

    var p = prog || state.lastProgress;
    state.lastProgress = {
      available: Boolean(p && p.available),
      pct: Math.max(0, Math.min(100, Number(p && p.pct) || 0)),
      tier1Pct: Math.max(25, Math.min(80, Number(p && p.tier1Pct) || 52)),
      copy: String((p && p.copy) || ''),
      unlocked: Boolean(p && (p.unlocked || Number(p.pct) >= 100))
    };

    if (!state.lastProgress.available) {
      state.fspState = 'idle_hidden';
      for (var u = 0; u < state.fspHosts.length; u++) {
        state.fspHosts[u].setAttribute('data-sv-fsp-hidden', 'true');
      }
      return;
    }

    state.fspWorkerFailed = false;
    var pct = state.lastProgress.pct;
    var ratio = (pct / 100).toFixed(4);
    var t1Hit = pct >= state.lastProgress.tier1Pct;
    var t2Hit = state.lastProgress.unlocked || pct >= 100;
    var labels = resolveMarketLabels();

    var triggerT1 = t1Hit && !state.tier1Fired && state.effectiveCompTier === 'r2';
    var triggerT2 = t2Hit && !state.tier2Fired && state.effectiveCompTier === 'r2';
    if (t1Hit) state.tier1Fired = true; else state.tier1Fired = false;
    if (t2Hit) state.tier2Fired = true; else state.tier2Fired = false;

    state.fspState = t2Hit ? 'tier2_door_unlocked' : (t1Hit ? 'tier1_unlocked' : 'progressing');

    for (var i = 0; i < state.fspHosts.length; i++) {
      var host = state.fspHosts[i];
      ensureFspStage(host);
      host.removeAttribute('data-sv-fsp-hidden');
      host.removeAttribute('hidden');

      /* Rule 2-d: Synchronous 0ms numeric/copy update */
      var copyEl = host.querySelector('[data-sv-progress-copy]');
      if (copyEl && state.lastProgress.copy) {
        copyEl.textContent = state.lastProgress.copy;
      }

      var stage = host.querySelector('[data-sv-fsp-stage]');
      if (!stage) continue;
      stage.style.setProperty('--sv-fsp-ratio', ratio);
      stage.style.setProperty('--sv-fsp-parcel-x', pct.toFixed(1) + '%');
      stage.style.setProperty('--sv-fsp-tier1-pos', state.lastProgress.tier1Pct + '%');

      var t1Lbl = stage.querySelector('[data-sv-fsp-t1-label]');
      var t2Lbl = stage.querySelector('[data-sv-fsp-t2-label]');
      if (t1Lbl) t1Lbl.textContent = labels.tier1;
      if (t2Lbl) t2Lbl.textContent = labels.tier2;

      var originEl = stage.querySelector('.sv-fsp-origin');
      var m1 = stage.querySelector('.sv-fsp-milestone');
      var doorEl = stage.querySelector('.sv-fsp-door');
      if (m1) m1.setAttribute('data-sv-unlocked', t1Hit ? 'true' : 'false');
      if (doorEl) doorEl.setAttribute('data-sv-unlocked', t2Hit ? 'true' : 'false');

      if (originEl && state.effectiveCompTier === 'r2') {
        originEl.setAttribute('data-sv-pulse', 'true');
        (function (o) { setTimeout(function () { o.removeAttribute('data-sv-pulse'); }, 140); })(originEl);
      }

      if (triggerT1) {
        stage.setAttribute('data-sv-tier1-burst', 'true');
        (function (st) { setTimeout(function () { st.removeAttribute('data-sv-tier1-burst'); }, 540); })(stage);
      }
      if (triggerT2) {
        stage.setAttribute('data-sv-tier2-burst', 'true');
        (function (st) { setTimeout(function () { st.removeAttribute('data-sv-tier2-burst'); }, 580); })(stage);
      }
    }
  }

  function fetchShippingReadOnly() {
    try {
      var sv = global.SpaceVanta || global.SV || {};
      if (!sv.api || typeof sv.api.get !== 'function') return;
      var m = (sv.market && typeof sv.market.get === 'function') ? sv.market.get() : { key: 'hk' };
      sv.api.get('shipping', 'markets', { market: (m && m.key) || 'hk' }, { timeout: WORKER_TIMEOUT_MS })
        .then(function (data) {
          if (!data || data.ok === false || data.error) {
            renderFsp({ error: true }, true);
          }
        })
        .catch(function () {
          renderFsp({ timeout: true }, true);
        });
    } catch (_) {}
  }

  function mountVision() {
    var nodes = document.querySelectorAll('[data-sv-fx="vision-space"]');
    state.visionHosts = Array.prototype.slice.call(nodes);
    if (!state.visionHosts.length) return;

    if (typeof state.visionFactory === 'function') {
      if (state.visionController && typeof state.visionController.destroy === 'function') {
        try { state.visionController.destroy(); } catch (_) {}
      }
      state.visionController = state.visionFactory({
        hosts: state.visionHosts,
        getCompTier: function () { return state.effectiveCompTier; },
        getDialogTier: function () { return state.effectiveDialogTier; },
        onNodeChange: function (n) { state.visionNode = n; },
        degradeDialogToR2: function () {
          if (state.effectiveDialogTier === 'r3') {
            state.effectiveDialogTier = 'r2';
            applyRootAttrs();
          }
        }
      });
      return;
    }

    var url = state.config.visionSceneUrl;
    if (!url) {
      var cur = document.querySelector('script[src*="fx/component/sv-comp-fx.js"]');
      if (cur && cur.src) url = cur.src.replace(/sv-comp-fx\.js(?:\?.*)?$/, 'vision-origami-scene.js');
    }
    if (!url || document.querySelector('script[data-sv-vision-scene-script]')) return;

    var s = document.createElement('script');
    s.src = url;
    s.async = true;
    s.setAttribute('data-sv-vision-scene-script', 'true');
    s.onerror = function () { warn('vision-origami-scene load failed; static HTML copy remains intact'); };
    (document.head || document.documentElement).appendChild(s);
  }

  function onCartUpdated(e) {
    var d = e && e.detail ? e.detail : null;
    if (d && d.shipping_progress) {
      renderFsp(d.shipping_progress, false);
    }
  }

  function onDataEvent(e) {
    var d = e && e.detail ? e.detail : null;
    if (d && (d.timeout || d.error) && (!d.source || d.source === 'shipping')) {
      renderFsp({ timeout: true }, true);
    }
  }

  function onMarketChange() {
    renderFsp(state.lastProgress, false);
  }

  function bindEvents() {
    if (state.boundListeners) return;
    state.boundListeners = true;
    global.addEventListener('sv:cart:updated', onCartUpdated);
    global.addEventListener('sv:data', onDataEvent);
    global.addEventListener('sv:market', onMarketChange);
  }

  function unbindEvents() {
    if (!state.boundListeners) return;
    state.boundListeners = false;
    global.removeEventListener('sv:cart:updated', onCartUpdated);
    global.removeEventListener('sv:data', onDataEvent);
    global.removeEventListener('sv:market', onMarketChange);
  }

  var api = {
    version: '1.0.0-A-L5v01',
    disabled: false,

    init: safe(function (options) {
      var opts = options || {};
      state.destroyed = false;
      state.config = readConfig();
      if (typeof opts.enabled === 'boolean') state.config.enabled = opts.enabled;
      if (typeof opts.componentEnabled === 'boolean') state.config.componentEnabled = opts.componentEnabled;

      state.capabilityTier = probeCapability(state.config, opts.capabilityTier);
      if (state.capabilityTier === 'static') {
        state.effectiveCompTier = 'static';
        state.effectiveDialogTier = 'static';
      } else if (state.capabilityTier === 'P-C') {
        state.effectiveCompTier = 'r1';
        state.effectiveDialogTier = 'r1';
      } else if (state.capabilityTier === 'P-A') {
        state.effectiveCompTier = 'r2';
        state.effectiveDialogTier = 'r3';
      } else {
        state.effectiveCompTier = 'r2';
        state.effectiveDialogTier = 'r2';
      }

      if (opts.forceTier && /^(r1|r2|r3|static)$/.test(opts.forceTier)) {
        state.effectiveCompTier = opts.forceTier === 'r3' ? 'r2' : opts.forceTier;
        state.effectiveDialogTier = opts.forceTier;
      }

      applyRootAttrs();
      bindEvents();

      /* Hydrate from SVCart if already populated */
      if (global.SVCart && typeof global.SVCart.getState === 'function') {
        var cs = global.SVCart.getState();
        if (cs && cs.shipping_progress) {
          renderFsp(cs.shipping_progress, false);
        }
      }
      if (opts.progress) renderFsp(opts.progress, false);
      if (!opts.skipWorkerProbe) fetchShippingReadOnly();

      mountVision();
      state.initialized = true;
      return true;
    }, false),

    refresh: safe(function (progOverride) {
      if (state.destroyed) return;
      if (progOverride) {
        renderFsp(progOverride, Boolean(progOverride.timeout || progOverride.error));
      } else if (global.SVCart && typeof global.SVCart.getState === 'function') {
        var cs = global.SVCart.getState();
        if (cs && cs.shipping_progress) renderFsp(cs.shipping_progress, false);
      } else {
        renderFsp(state.lastProgress, false);
      }
      mountVision();
    }),

    openVisionSpace: safe(function () {
      if (!state.visionController || typeof state.visionController.openDialog !== 'function') return false;
      return state.visionController.openDialog();
    }, false),

    closeVisionSpace: safe(function () {
      if (!state.visionController || typeof state.visionController.closeDialog !== 'function') return false;
      return state.visionController.closeDialog();
    }, false),

    getState: safe(function () {
      return {
        version: '1.0.0-A-L5v01',
        capabilityTier: state.capabilityTier,
        effectiveCompTier: state.effectiveCompTier,
        effectiveDialogTier: state.effectiveDialogTier,
        fspState: state.fspState,
        fspWorkerFailed: state.fspWorkerFailed,
        fspHostsCount: state.fspHosts.length,
        visionHostsCount: state.visionHosts.length,
        visionNode: state.visionNode,
        visionDialogOpen: Boolean(state.visionController && state.visionController.isDialogOpen && state.visionController.isDialogOpen()),
        numberAnimationMs: 0,
        disabled: false
      };
    }, { disabled: true, numberAnimationMs: 0 }),

    destroy: safe(function () {
      state.destroyed = true;
      unbindEvents();
      if (state.visionController && typeof state.visionController.destroy === 'function') {
        state.visionController.destroy();
      }
      state.visionController = null;
      state.fspState = 'destroyed';
    }),

    _registerVision: safe(function (factory) {
      state.visionFactory = factory;
      if (state.initialized && !state.destroyed) {
        mountVision();
      }
    })
  };

  SVNS.compFx = api;
  SpaceVanta.driver.compFx = api;

  function autoBoot() {
    if (!state.initialized && !state.destroyed) {
      api.init();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoBoot, { once: true });
  } else {
    autoBoot();
  }
})(window);
