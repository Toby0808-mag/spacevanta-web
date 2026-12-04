/* SpaceVanta SFX-4 Global Page Driver — Isomorphic Micro-Kernel (sv-seam-field · A / VA-03 · L5@v01)
 * Path: web/public/sv-driver/fx/page/sv-seam-field.js
 * Namespace: window.SV.seamField (aliased on window.SpaceVanta.driver.seamField)
 * Guarantees: Checkout double zero-injection, C2 6 switches, C3 P-A/P-B/P-C probe, Z0-Z4 & Z1 16px clearance,
 * IntersectionObserver viewport hibernation, dynamic single-adapter loading (desktop-ambient OR mobile-recess),
 * 3000ms silent fallback, try/catch zero uncaught errors.
 */
(function (global) {
  'use strict';

  var SVNS = (global.SV = global.SV || {});
  var SpaceVanta = (global.SpaceVanta = global.SpaceVanta || {});
  SpaceVanta.driver = SpaceVanta.driver || {};

  if (SVNS.seamField && SVNS.seamField.version === '2.0.0-A-L5v01') return;

  function warn(msg, err) {
    try {
      if (global.console && typeof global.console.warn === 'function') {
        global.console.warn('[SV.seamField]', msg, err || '');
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
      var ptCfg = (cfgEl && cfgEl.getAttribute('data-sv-page-type')) || '';
      if (ptCfg.toLowerCase() === 'checkout') return true;
      var dna = document.querySelector('[data-sv-dna]');
      var pt = (dna && dna.getAttribute('data-page-type')) || '';
      if (pt.toLowerCase() === 'checkout') return true;
      if (document.body && document.body.getAttribute('data-sv-page') === 'checkout') return true;
    } catch (_) {}
    return false;
  }

  if (isCheckoutPage()) {
    var checkoutNoop = {
      version: '2.0.0-A-L5v01',
      disabled: true,
      init: function () { return false; },
      refresh: function () {},
      setProfile: function () { return false; },
      yieldHotspot: function () {},
      getState: function () {
        return {
          version: '2.0.0-A-L5v01',
          profile: 'cart_checkout',
          state: 'CHECKOUT_ZERO_INJECTION',
          adapter: 'none',
          capabilityTier: 'static',
          effectiveTier: 'static',
          activeSeams: 0,
          visibleSeams: 0,
          yielded: false,
          degraded: false,
          disabled: true
        };
      },
      destroy: function () {},
      _registerAdapter: function () {}
    };
    SVNS.seamField = checkoutNoop;
    SpaceVanta.driver.seamField = checkoutNoop;
    return;
  }

  var PROFILE_SPECS = {
    home_scene_season: { code: 'alpha', maxPrimary: 1, maxSecondary: 2, allowBevel: true, allowR3: true, peakDesktop: 1.0, peakMobile: 0.70 },
    bundle_mto:        { code: 'beta',  maxPrimary: 1, maxSecondary: 0, allowBevel: true, allowR3: false, peakDesktop: 0.85, peakMobile: 0.60 },
    pdp_collection:    { code: 'gamma', maxPrimary: 1, maxSecondary: 0, allowBevel: false, allowR3: false, peakDesktop: 0.45, peakMobile: 0.32 },
    cart_checkout:     { code: 'delta', maxPrimary: 0, maxSecondary: 0, allowBevel: false, allowR3: false, peakDesktop: 0, peakMobile: 0 }
  };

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
    var pdpTier = (el && el.getAttribute('data-sv-fx-pdp-tier')) || 'off';
    return {
      enabled: boolAttr('data-sv-fx-enabled', true),
      pageEnabled: boolAttr('data-sv-fx-page', true),
      pdpTier: pdpTier === 'weak' ? 'weak' : 'off',
      pageType: ((el && el.getAttribute('data-sv-page-type')) || '').toLowerCase(),
      desktopAdapterUrl: (el && el.getAttribute('data-sv-adapter-desktop')) || '',
      mobileAdapterUrl: (el && el.getAttribute('data-sv-adapter-mobile')) || ''
    };
  }

  function detectProfile(cfg) {
    var explicit =
      (document.body && (document.body.getAttribute('data-sv-profile') || document.body.getAttribute('data-sv-softfx-profile'))) ||
      document.documentElement.getAttribute('data-sv-profile') ||
      document.documentElement.getAttribute('data-sv-softfx-profile');
    if (explicit && PROFILE_SPECS[explicit]) return explicit;
    var dna = document.querySelector('[data-sv-dna]');
    var pt = (cfg.pageType || (dna && dna.getAttribute('data-page-type')) || '').toLowerCase();
    var path = ((global.location && global.location.pathname) || '').toLowerCase();
    if (pt === 'cart' || /\/cart(?:\/|$)/.test(path)) return 'cart_checkout';
    if (pt === 'product' || pt === 'collection' || /\/(products|collections)(?:\/|$)/.test(path)) return 'pdp_collection';
    if (/\/pages\/(trust|customer-care|policy|shipping|return|privacy|terms|quality-lab-reports)/.test(path)) return 'pdp_collection';
    if (/\/pages\/(bundles?|mto)(?:\/|$)/.test(path)) return 'bundle_mto';
    return 'home_scene_season';
  }

  function isMotionDisabled(cfg) {
    if (!cfg.enabled || !cfg.pageEnabled) return true;
    if (readFlag('sv_motion') === 'off' || readFlag('sv_softfx') === 'off') return true;
    if (document.documentElement.getAttribute('data-sv-motion') === 'off') return true;
    if (document.documentElement.getAttribute('data-sv-softfx') === 'off') return true;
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

  function resolveEffectiveTier(capTier, profileName, adapterKind) {
    if (capTier === 'static' || profileName === 'cart_checkout') return 'static';
    if (capTier === 'P-C') return 'r1';
    var spec = PROFILE_SPECS[profileName] || PROFILE_SPECS.home_scene_season;
    if (capTier === 'P-A' && spec.allowR3) {
      return 'r3';
    }
    return 'r2';
  }

  function detectAdapterKind(forcedAdapter) {
    if (forcedAdapter === 'desktop' || forcedAdapter === 'mobile') return forcedAdapter;
    var coarse = !!(global.matchMedia && global.matchMedia('(pointer: coarse)').matches);
    var narrow = (global.innerWidth || 1280) < 768;
    return (coarse || narrow) ? 'mobile' : 'desktop';
  }

  function isInsideProtectedZone(el) {
    if (!el || !el.closest) return false;
    if (el.closest('[data-sv-zone="z0"], [data-sv-zone="Z0"], [data-sv-zone="z1"], [data-sv-zone="Z1"]')) return true;
    if (el.closest('[data-sv-food-window]')) return true;
    return false;
  }

  function violatesZ1Clearance(el) {
    try {
      var z1Nodes = document.querySelectorAll('[data-sv-zone="z1"], [data-sv-zone="Z1"]');
      if (!z1Nodes.length) return false;
      var r = el.getBoundingClientRect();
      if (!r || (r.width === 0 && r.height === 0)) return false;
      for (var i = 0; i < z1Nodes.length; i++) {
        var zr = z1Nodes[i].getBoundingClientRect();
        if (!zr || (zr.width === 0 && zr.height === 0)) continue;
        var dx = Math.max(zr.left - r.right, r.left - zr.right, 0);
        var dy = Math.max(zr.top - r.bottom, r.top - zr.bottom, 0);
        if (dx < 16 && dy < 16 && !(r.contains && r.contains(zr))) {
          /* Allow ancestor container wrapping Z1 if top seam edge is >=16px away from Z1 */
          var seamEdgeDist = Math.abs(r.top - zr.top);
          if (r.top <= zr.top && r.bottom >= zr.bottom && seamEdgeDist >= 16) continue;
          if (dy < 16 && dx < 16 && seamEdgeDist < 16) return true;
        }
      }
    } catch (_) {}
    return false;
  }

  function isHotspotYieldTarget(target) {
    if (!target || !target.closest) return false;
    return !!target.closest('[data-sv-bundle-stage], [data-sv-yield-hotspot], [data-sv-3d-stage], [data-sv-hot-yield], canvas, video, .sv-bundle-stage');
  }

  var state = {
    initialized: false,
    destroyed: false,
    config: readConfig(),
    profile: 'home_scene_season',
    capabilityTier: 'P-B',
    effectiveTier: 'r2',
    adapterKind: 'desktop',
    adapterFactoryMap: {},
    adapterInstance: null,
    seamNodes: [],
    visibleSet: typeof Set === 'function' ? new Set() : null,
    io: null,
    rulerEl: null,
    yielded: false,
    degraded: false,
    lastReason: 'IDLE',
    activeSeams: 0,
    loadTimer: null
  };

  function applyRootAttrs() {
    var docEl = document.documentElement;
    docEl.setAttribute('data-sv-sf-profile', state.profile);
    docEl.setAttribute('data-sv-sf-tier', state.effectiveTier);
    docEl.setAttribute('data-sv-sf-cap', state.capabilityTier);
    docEl.setAttribute('data-sv-sf-adapter', state.adapterKind);
    docEl.setAttribute('data-sv-pdp-tier', state.config.pdpTier);
    docEl.setAttribute('data-sv-sf-yield', state.yielded ? 'true' : 'false');
    docEl.setAttribute('data-sv-sf-active', state.effectiveTier !== 'static' && !state.degraded ? 'true' : 'false');
  }

  function ensureRuler() {
    if (state.effectiveTier === 'static' || state.profile === 'cart_checkout') return;
    if (state.rulerEl && document.contains(state.rulerEl)) return;
    var existing = document.querySelector('.sv-sf-top-ruler');
    if (existing) {
      state.rulerEl = existing;
      return;
    }
    var bar = document.createElement('div');
    bar.className = 'sv-sf-top-ruler';
    bar.setAttribute('aria-hidden', 'true');
    var fill = document.createElement('span');
    fill.className = 'sv-sf-top-ruler__fill';
    bar.appendChild(fill);
    if (document.body) {
      document.body.appendChild(bar);
      state.rulerEl = bar;
    }
  }

  function scanSeams() {
    if (state.io) {
      try { state.io.disconnect(); } catch (_) {}
      state.io = null;
    }
    if (state.visibleSet) state.visibleSet.clear();
    var raw = document.querySelectorAll('[data-sv-seam]');
    var list = [];
    for (var i = 0; i < raw.length; i++) {
      var el = raw[i];
      if (isInsideProtectedZone(el)) continue;
      if (violatesZ1Clearance(el)) continue;
      if (!el.hasAttribute('data-sv-seam-entered')) {
        el.setAttribute('data-sv-seam-entered', state.effectiveTier === 'static' ? 'true' : 'false');
      }
      list.push(el);
    }
    state.seamNodes = list;

    if (typeof global.IntersectionObserver === 'function' && state.effectiveTier !== 'static') {
      state.io = new global.IntersectionObserver(function (entries) {
        for (var j = 0; j < entries.length; j++) {
          var ent = entries[j];
          if (ent.isIntersecting) {
            if (state.visibleSet) state.visibleSet.add(ent.target);
            if (ent.target.getAttribute('data-sv-seam-entered') === 'false') {
              ent.target.setAttribute('data-sv-seam-entered', 'true');
            }
          } else if (state.visibleSet) {
            state.visibleSet.delete(ent.target);
          }
        }
      }, { rootMargin: '120px 0px', threshold: 0.01 });
      for (var k = 0; k < list.length; k++) {
        state.io.observe(list[k]);
      }
    } else {
      for (var m = 0; m < list.length; m++) {
        list[m].setAttribute('data-sv-seam-entered', 'true');
        if (state.visibleSet) state.visibleSet.add(list[m]);
      }
    }
  }

  function buildAdapterContext() {
    var spec = PROFILE_SPECS[state.profile] || PROFILE_SPECS.home_scene_season;
    return {
      getSeams: function () { return state.seamNodes; },
      getVisibleSeams: function () {
        if (!state.visibleSet) return state.seamNodes;
        var out = [];
        for (var i = 0; i < state.seamNodes.length; i++) {
          if (state.visibleSet.has(state.seamNodes[i])) out.push(state.seamNodes[i]);
        }
        return out;
      },
      getProfileSpec: function () { return spec; },
      getProfileName: function () { return state.profile; },
      getTier: function () { return state.effectiveTier; },
      getCapability: function () { return state.capabilityTier; },
      isYielded: function () { return state.yielded; },
      isHotspotYieldTarget: isHotspotYieldTarget,
      setYield: function (v) { api.yieldHotspot(Boolean(v)); },
      reportMetrics: function (activeCount, reason) {
        state.activeSeams = Number(activeCount) || 0;
        if (reason) state.lastReason = String(reason);
      },
      degradeToR2: function (reason) {
        if (state.effectiveTier === 'r3') {
          state.effectiveTier = 'r2';
          state.degraded = true;
          state.lastReason = reason || 'R3_FALLBACK_R2';
          applyRootAttrs();
          warn('r3 silently degraded to r2: ' + state.lastReason);
        }
      }
    };
  }

  function mountAdapter(kind) {
    if (state.destroyed || state.effectiveTier === 'static' || state.profile === 'cart_checkout') return;
    var factory = state.adapterFactoryMap[kind];
    if (typeof factory !== 'function') return;
    if (state.loadTimer) {
      clearTimeout(state.loadTimer);
      state.loadTimer = null;
    }
    if (state.adapterInstance && typeof state.adapterInstance.destroy === 'function') {
      try { state.adapterInstance.destroy(); } catch (_) {}
      state.adapterInstance = null;
    }
    try {
      state.adapterInstance = factory(buildAdapterContext());
      if (state.adapterInstance && typeof state.adapterInstance.start === 'function') {
        state.adapterInstance.start();
      }
      state.lastReason = kind === 'desktop' ? 'DESKTOP_READY' : 'MOBILE_READY';
    } catch (e) {
      state.degraded = true;
      state.effectiveTier = 'static';
      state.lastReason = 'ADAPTER_INIT_FALLBACK';
      applyRootAttrs();
      warn('adapter mount failed, degraded to static', e);
    }
  }

  function loadAdapterScript(kind) {
    if (state.adapterFactoryMap[kind]) {
      mountAdapter(kind);
      return;
    }
    var url = kind === 'mobile' ? state.config.mobileAdapterUrl : state.config.desktopAdapterUrl;
    if (!url) {
      /* Resolve relative to sv-seam-field.js when mounted outside Sline */
      var cur = document.querySelector('script[src*="fx/page/sv-seam-field.js"]');
      if (cur && cur.src) {
        url = cur.src.replace(/sv-seam-field\.js(?:\?.*)?$/, 'adapters/' + (kind === 'mobile' ? 'mobile-recess.js' : 'desktop-ambient.js'));
      }
    }
    if (!url) {
      state.degraded = true;
      state.effectiveTier = 'static';
      state.lastReason = 'ADAPTER_URL_MISSING';
      applyRootAttrs();
      return;
    }

    state.loadTimer = setTimeout(function () {
      if (!state.adapterInstance && !state.destroyed) {
        state.degraded = true;
        state.effectiveTier = 'static';
        state.lastReason = 'INIT_TIMEOUT_3000MS';
        applyRootAttrs();
        warn('adapter load timeout (>3000ms), silent fallback to static');
      }
    }, 3000);

    var s = document.createElement('script');
    s.src = url;
    s.async = true;
    s.setAttribute('data-sv-sf-adapter-script', kind);
    s.onerror = function () {
      if (state.loadTimer) { clearTimeout(state.loadTimer); state.loadTimer = null; }
      state.degraded = true;
      state.effectiveTier = 'static';
      state.lastReason = 'ADAPTER_LOAD_ERROR';
      applyRootAttrs();
      warn('adapter script load error, silent fallback to static');
    };
    (document.head || document.documentElement).appendChild(s);
  }

  var api = {
    version: '2.0.0-A-L5v01',
    disabled: false,

    init: safe(function (options) {
      var opts = options || {};
      state.destroyed = false;
      state.degraded = false;
      state.config = readConfig();
      if (typeof opts.enabled === 'boolean') state.config.enabled = opts.enabled;
      if (typeof opts.pageEnabled === 'boolean') state.config.pageEnabled = opts.pageEnabled;
      if (opts.pdpTier === 'weak' || opts.pdpTier === 'off') state.config.pdpTier = opts.pdpTier;

      if (readFlag('sv_season') === 'off') {
        document.documentElement.setAttribute('data-sv-season', 'off');
      }

      state.profile = (opts.profile && PROFILE_SPECS[opts.profile]) ? opts.profile : detectProfile(state.config);
      state.adapterKind = detectAdapterKind(opts.adapter);
      state.capabilityTier = probeCapability(state.config, opts.capabilityTier);
      state.effectiveTier = resolveEffectiveTier(state.capabilityTier, state.profile, state.adapterKind);
      if (opts.forceTier && /^(r1|r2|r3|static)$/.test(opts.forceTier)) {
        state.effectiveTier = opts.forceTier;
      }

      applyRootAttrs();
      scanSeams();

      if (state.profile === 'cart_checkout') {
        state.lastReason = 'CART_QUIET';
        state.initialized = true;
        return true;
      }
      if (state.effectiveTier === 'static') {
        state.lastReason = 'STATIC_MODE';
        state.initialized = true;
        return true;
      }

      ensureRuler();
      loadAdapterScript(state.adapterKind);
      state.initialized = true;
      return true;
    }, false),

    refresh: safe(function () {
      if (state.destroyed) return;
      scanSeams();
      if (state.adapterInstance && typeof state.adapterInstance.refresh === 'function') {
        state.adapterInstance.refresh();
      }
    }),

    setProfile: safe(function (profileName) {
      if (!PROFILE_SPECS[profileName]) return false;
      state.profile = profileName;
      state.effectiveTier = resolveEffectiveTier(state.capabilityTier, state.profile, state.adapterKind);
      applyRootAttrs();
      if (state.adapterInstance && typeof state.adapterInstance.onProfileChange === 'function') {
        state.adapterInstance.onProfileChange(profileName, state.effectiveTier);
      }
      if (state.profile === 'cart_checkout') {
        state.lastReason = 'CART_QUIET';
      }
      return true;
    }, false),

    yieldHotspot: safe(function (isActive) {
      var next = Boolean(isActive);
      if (state.yielded === next) return;
      state.yielded = next;
      if (next) state.lastReason = 'YIELD_HOTSPOT';
      applyRootAttrs();
      if (state.adapterInstance && typeof state.adapterInstance.onYield === 'function') {
        state.adapterInstance.onYield(next);
      }
    }),

    getState: safe(function () {
      return {
        version: '2.0.0-A-L5v01',
        profile: state.profile,
        profileCode: (PROFILE_SPECS[state.profile] && PROFILE_SPECS[state.profile].code) || 'alpha',
        state: state.lastReason,
        adapter: state.adapterKind,
        adapterLoaded: Boolean(state.adapterInstance),
        capabilityTier: state.capabilityTier,
        effectiveTier: state.effectiveTier,
        pdpTier: state.config.pdpTier,
        activeSeams: state.activeSeams,
        visibleSeams: state.visibleSet ? state.visibleSet.size : state.seamNodes.length,
        totalSeams: state.seamNodes.length,
        yielded: state.yielded,
        degraded: state.degraded,
        disabled: false
      };
    }, { disabled: true }),

    destroy: safe(function () {
      state.destroyed = true;
      if (state.loadTimer) { clearTimeout(state.loadTimer); state.loadTimer = null; }
      if (state.adapterInstance && typeof state.adapterInstance.destroy === 'function') {
        state.adapterInstance.destroy();
      }
      state.adapterInstance = null;
      if (state.io) {
        state.io.disconnect();
        state.io = null;
      }
      if (state.visibleSet) state.visibleSet.clear();
      if (state.rulerEl && state.rulerEl.parentNode) {
        state.rulerEl.parentNode.removeChild(state.rulerEl);
      }
      state.rulerEl = null;
      state.activeSeams = 0;
      state.lastReason = 'DESTROYED';
      document.documentElement.setAttribute('data-sv-sf-active', 'false');
    }),

    _registerAdapter: safe(function (kind, factory) {
      state.adapterFactoryMap[kind] = factory;
      if (state.initialized && !state.destroyed && state.adapterKind === kind) {
        mountAdapter(kind);
      }
    })
  };

  SVNS.seamField = api;
  SpaceVanta.driver.seamField = api;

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
