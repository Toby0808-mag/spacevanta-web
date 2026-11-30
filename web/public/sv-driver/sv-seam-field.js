/* SpaceVanta SoftFX 1.0 — Global Driver Runtime (sv-seam-field · L3)
 * Path: web/public/sv-driver/sv-seam-field.js (Protocol 12 §4 & 13 §3 fixed global driver)
 * Exposes window.SpaceVanta.driver.seamField (no page template, global application).
 *   - Layer A (V-03 6:4 Tidemark Bevel): v > 0.55 px/ms FAST_SKIP; 0.02..0.55 TIDAL_GLIDE (<=90px); >=420ms BEVEL_DWELL (160px)
 *   - Layer B (Visual Haptics): Desktop passive scroll 0.03..2.2 px/ms reading band 30%-65% (~260ms WHEEL_DETENT);
 *     Mobile passive touchstart/move/end within 220px single nearest seam (120ms, -30% half-tier peak, zero blank ripple)
 *   - 4 PALETTE profiles: home_scene_season (3 seams), bundle_mto (1 seam + 3D/video yield), pdp_collection (1 subtle), cart_checkout (0 / Checkout zero injection)
 *   - Hard stability: never throws, never calls preventDefault, never blocks LCP, 3s timeout silent fallback, prefers-reduced-motion static state.
 */
(function (global) {
  'use strict';

  var SV = (global.SpaceVanta = global.SpaceVanta || {});
  SV.driver = SV.driver || {};
  if (SV.driver.seamField && SV.driver.seamField.version === '1.0.0') return;

  function safe(fn, fallback) {
    return function () {
      try {
        return fn.apply(this, arguments);
      } catch (e) {
        return fallback;
      }
    };
  }

  /* ---- Checkout Physical Zero-Injection Gate (Protocol 10 §3 & L3 §2) ---- */
  function isCheckoutPage() {
    var path = (global.location && global.location.pathname) || '';
    if (/\/checkouts?(?:\/|$)/i.test(path)) return true;
    var dna = document.querySelector('[data-sv-dna]');
    var pt = (dna && dna.getAttribute('data-page-type')) || '';
    if (pt.toLowerCase() === 'checkout') return true;
    if (document.body && document.body.getAttribute('data-sv-page') === 'checkout') return true;
    return false;
  }

  if (isCheckoutPage()) {
    SV.driver.seamField = {
      version: '1.0.0',
      disabled: true,
      reason: 'checkout_zero_injection',
      getMetrics: function () {
        return { state: 'CHECKOUT_ZERO_INJECTION', profile: 'cart_checkout', activeSeams: 0, disabled: true };
      }
    };
    return;
  }

  /* ---- Constants (L3 §1.1 & §1.2) ---- */
  var POINTER_V_MIN = 0.02;      /* px/ms */
  var POINTER_V_MAX = 0.55;      /* px/ms: > 0.55 => FAST_SKIP */
  var POINTER_DIST_MAX = 90;     /* px normal distance */
  var DWELL_MS = 420;            /* ms */
  var DWELL_DRIFT_PX = 6;        /* px */
  var SCROLL_V_MIN = 0.03;       /* px/ms */
  var SCROLL_V_MAX = 2.2;        /* px/ms: > 2.2 => silent skip */
  var DETENT_MS = 260;           /* ms */
  var TOUCH_RADIUS_PX = 220;     /* px */
  var INIT_TIMEOUT_MS = 3000;    /* ms silent fallback */

  var PROFILE_LIMITS = {
    home_scene_season: { maxSeams: 3, allowLayerA: true, allowBevel: true, allowLayerB: true },
    bundle_mto:        { maxSeams: 1, allowLayerA: true, allowBevel: true, allowLayerB: true },
    pdp_collection:    { maxSeams: 1, allowLayerA: true, allowBevel: false, allowLayerB: true },
    cart_checkout:     { maxSeams: 0, allowLayerA: false, allowBevel: false, allowLayerB: false }
  };

  function detectProfile() {
    var explicit = document.documentElement.getAttribute('data-sv-softfx-profile') ||
                   (document.body && document.body.getAttribute('data-sv-softfx-profile'));
    if (explicit && PROFILE_LIMITS[explicit]) return explicit;
    var dna = document.querySelector('[data-sv-dna]');
    var pt = ((dna && dna.getAttribute('data-page-type')) || '').toLowerCase();
    var path = ((global.location && global.location.pathname) || '').toLowerCase();
    if (pt === 'cart' || /\/cart(?:\/|$)/.test(path)) return 'cart_checkout';
    if (pt === 'product' || pt === 'collection' || /\/(products|collections)(?:\/|$)/.test(path)) return 'pdp_collection';
    if (/\/(bundles?|mto)(?:\/|$)/.test(path)) return 'bundle_mto';
    return 'home_scene_season';
  }

  function isReducedMotion() {
    if (document.documentElement.getAttribute('data-sv-motion') === 'off') return true;
    if (document.documentElement.getAttribute('data-sv-softfx') === 'off') return true;
    return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function isHotspotYieldTarget(target) {
    if (!target || !target.closest) return false;
    return !!target.closest('canvas, video, [data-sv-3d-stage], [data-sv-bundle-stage], [data-sv-hot-yield], .sv-bundle-stage');
  }

  /* ---- Runtime State ---- */
  var profile = detectProfile();
  var limits = PROFILE_LIMITS[profile] || PROFILE_LIMITS.home_scene_season;
  var seams = [];
  var seamStates = [];
  var rafId = 0;
  var initialized = false;
  var destroyed = false;

  var stateCode = 'IDLE';
  var lastPx = 0, lastPy = 0, lastPt = 0;
  var dwellAnchorX = 0, dwellAnchorY = 0, dwellStart = 0;
  var pointerActive = false;
  var pointerYield = false;
  var lastScrollY = global.scrollY || 0;
  var lastScrollT = 0;

  /* Performance telemetry (L3 §3 item 1) */
  var frameCount = 0;
  var totalFrameJsMs = 0;
  var maxFrameJsMs = 0;
  var yieldCount = 0;
  var detentCount = 0;
  var touchCount = 0;
  var fastSkipCount = 0;

  function scanSeams() {
    var nodes = document.querySelectorAll('[data-sv-seam]');
    seams = Array.prototype.slice.call(nodes);
    seamStates = seams.map(function (el) {
      return {
        el: el,
        energy: 0,
        targetEnergy: 0,
        bevel: 0,
        targetBevel: 0,
        detent: 0,
        detentUntil: 0,
        focusX: 50,
        lastBandHit: false
      };
    });
  }

  function resetAllTargets(nextState) {
    for (var i = 0; i < seamStates.length; i++) {
      seamStates[i].targetEnergy = 0;
      seamStates[i].targetBevel = 0;
    }
    if (nextState) stateCode = nextState;
  }

  function applyStaticZero() {
    for (var i = 0; i < seamStates.length; i++) {
      var st = seamStates[i];
      st.energy = 0; st.targetEnergy = 0;
      st.bevel = 0; st.targetBevel = 0;
      st.detent = 0; st.detentUntil = 0;
      st.el.style.setProperty('--sv-sf-energy', '0');
      st.el.style.setProperty('--sv-sf-bevel', '0');
      st.el.style.setProperty('--sv-sf-detent', '0');
    }
  }

  function scheduleFrame() {
    if (rafId || destroyed || isReducedMotion() || limits.maxSeams === 0) return;
    rafId = global.requestAnimationFrame(tick);
  }

  function tick(now) {
    rafId = 0;
    if (destroyed || isReducedMotion() || limits.maxSeams === 0) {
      applyStaticZero();
      return;
    }
    var t0 = (global.performance && performance.now) ? performance.now() : Date.now();
    var anyActive = false;
    var activeCount = 0;

    for (var i = 0; i < seamStates.length; i++) {
      var st = seamStates[i];
      /* 7:3 tidal damping lerp */
      st.energy += (st.targetEnergy - st.energy) * 0.18;
      st.bevel += (st.targetBevel - st.bevel) * 0.16;

      if (st.detentUntil > now) {
        var remain = (st.detentUntil - now) / DETENT_MS;
        /* Smooth elastic curve peaking early then returning cleanly */
        st.detent = Math.sin(Math.max(0, Math.min(1, remain)) * Math.PI);
      } else {
        st.detent = 0;
      }

      if (st.energy < 0.005) st.energy = 0;
      if (st.bevel < 0.005) st.bevel = 0;
      if (st.detent < 0.005) st.detent = 0;

      st.el.style.setProperty('--sv-sf-energy', st.energy.toFixed(3));
      st.el.style.setProperty('--sv-sf-bevel', st.bevel.toFixed(3));
      st.el.style.setProperty('--sv-sf-detent', st.detent.toFixed(3));
      st.el.style.setProperty('--sv-sf-focus-x', st.focusX.toFixed(1) + '%');

      if (st.energy > 0 || st.bevel > 0 || st.detent > 0) {
        activeCount++;
        anyActive = true;
      }
    }

    var t1 = (global.performance && performance.now) ? performance.now() : Date.now();
    var dt = Math.max(0, t1 - t0);
    frameCount++;
    totalFrameJsMs += dt;
    if (dt > maxFrameJsMs) maxFrameJsMs = dt;

    if (anyActive || (pointerActive && !pointerYield)) {
      scheduleFrame();
    } else if (activeCount === 0 && stateCode !== 'YIELD_HOTSPOT' && stateCode !== 'FAST_SKIP') {
      stateCode = 'IDLE';
    }
  }

  /* ---- Layer A: Desktop Pointer Velocity Gate + 420ms Bevel Dwell ---- */
  function onPointerMove(e) {
    if (!limits.allowLayerA || isReducedMotion() || e.pointerType === 'touch') return;
    if (isHotspotYieldTarget(e.target)) {
      if (!pointerYield) yieldCount++;
      pointerYield = true;
      resetAllTargets('YIELD_HOTSPOT');
      scheduleFrame();
      return;
    }
    pointerYield = false;
    pointerActive = true;

    var now = (global.performance && performance.now) ? performance.now() : Date.now();
    var x = e.clientX;
    var y = e.clientY;
    var dt = lastPt ? Math.max(1, now - lastPt) : 16;
    var dist = lastPt ? Math.hypot(x - lastPx, y - lastPy) : 0;
    var v = dist / dt;
    lastPx = x; lastPy = y; lastPt = now;

    if (v > POINTER_V_MAX) {
      fastSkipCount++;
      dwellStart = 0;
      resetAllTargets('FAST_SKIP');
      scheduleFrame();
      return;
    }

    if (Math.hypot(x - dwellAnchorX, y - dwellAnchorY) >= DWELL_DRIFT_PX || !dwellStart) {
      dwellAnchorX = x;
      dwellAnchorY = y;
      dwellStart = now;
    }
    var isDwelling = limits.allowBevel && (now - dwellStart >= DWELL_MS);

    /* Rank seams by normal distance <= 90px, enforce profile maxSeams limit */
    var candidates = [];
    for (var i = 0; i < seamStates.length; i++) {
      var st = seamStates[i];
      var rect = st.el.getBoundingClientRect();
      if (rect.width <= 0 || rect.bottom < -POINTER_DIST_MAX || rect.top > global.innerHeight + POINTER_DIST_MAX) {
        st.targetEnergy = 0;
        st.targetBevel = 0;
        continue;
      }
      var seamY = rect.bottom;
      var dy = Math.abs(y - seamY);
      if (dy <= POINTER_DIST_MAX && x >= rect.left - 24 && x <= rect.right + 24) {
        candidates.push({ st: st, dy: dy, rect: rect });
      } else {
        st.targetEnergy = 0;
        st.targetBevel = 0;
      }
    }

    candidates.sort(function (a, b) { return a.dy - b.dy; });
    var engaged = 0;
    for (var j = 0; j < candidates.length; j++) {
      var c = candidates[j];
      if (j < limits.maxSeams && (v >= POINTER_V_MIN || isDwelling)) {
        var proximity = 1 - (c.dy / POINTER_DIST_MAX);
        var relX = Math.max(0, Math.min(100, ((x - c.rect.left) / Math.max(1, c.rect.width)) * 100));
        c.st.focusX = relX;
        c.st.targetEnergy = Math.max(0.25, proximity);
        c.st.targetBevel = (isDwelling && j === 0) ? 1 : 0;
        engaged++;
      } else {
        c.st.targetEnergy = 0;
        c.st.targetBevel = 0;
      }
    }

    if (engaged > 0) {
      stateCode = isDwelling ? 'BEVEL_DWELL' : 'TIDAL_GLIDE';
    } else {
      stateCode = 'IDLE';
    }
    scheduleFrame();
  }

  function onPointerLeave() {
    pointerActive = false;
    dwellStart = 0;
    resetAllTargets('IDLE');
    scheduleFrame();
  }

  /* ---- Layer B (Desktop): Passive Scroll Wheel Detent (0.03..2.2 px/ms, reading band 30%-65%) ---- */
  function onScroll() {
    if (!limits.allowLayerB || isReducedMotion() || limits.maxSeams === 0) return;
    var now = (global.performance && performance.now) ? performance.now() : Date.now();
    var sy = global.scrollY || global.pageYOffset || 0;
    var dt = lastScrollT ? Math.max(1, now - lastScrollT) : 16;
    var vScroll = Math.abs(sy - lastScrollY) / dt;
    lastScrollY = sy;
    lastScrollT = now;

    if (vScroll > SCROLL_V_MAX) {
      fastSkipCount++;
      stateCode = 'FAST_SKIP';
      return;
    }
    if (vScroll < SCROLL_V_MIN) return;

    var vh = global.innerHeight || 800;
    var bandTop = vh * 0.30;
    var bandBot = vh * 0.65;
    var triggered = 0;

    for (var i = 0; i < seamStates.length; i++) {
      var st = seamStates[i];
      var rect = st.el.getBoundingClientRect();
      var inBand = rect.bottom >= bandTop && rect.bottom <= bandBot;
      if (inBand && !st.lastBandHit && triggered < limits.maxSeams) {
        st.detentUntil = now + DETENT_MS;
        st.focusX = 50;
        detentCount++;
        triggered++;
        stateCode = 'WHEEL_DETENT';
      }
      st.lastBandHit = inBand;
    }
    if (triggered > 0) scheduleFrame();
  }

  /* ---- Layer B (Mobile): Passive Touch Proximity (<=220px single nearest seam, 120ms, zero blank ripple) ---- */
  function handleTouchPoint(e) {
    if (!limits.allowLayerB || isReducedMotion() || limits.maxSeams === 0) return;
    if (isHotspotYieldTarget(e.target)) {
      yieldCount++;
      resetAllTargets('YIELD_HOTSPOT');
      scheduleFrame();
      return;
    }
    var touch = (e.touches && e.touches[0]) || null;
    if (!touch) return;
    var x = touch.clientX;
    var y = touch.clientY;
    var nearest = null;
    var bestDy = TOUCH_RADIUS_PX + 1;

    for (var i = 0; i < seamStates.length; i++) {
      var st = seamStates[i];
      var rect = st.el.getBoundingClientRect();
      var dy = Math.abs(y - rect.bottom);
      if (dy <= TOUCH_RADIUS_PX && dy < bestDy && rect.width > 0) {
        bestDy = dy;
        nearest = { st: st, rect: rect, dy: dy };
      }
      st.targetEnergy = 0;
      st.targetBevel = 0;
    }

    if (nearest) {
      var relX = Math.max(0, Math.min(100, ((x - nearest.rect.left) / Math.max(1, nearest.rect.width)) * 100));
      nearest.st.focusX = relX;
      nearest.st.targetEnergy = Math.max(0.3, 1 - (nearest.dy / TOUCH_RADIUS_PX));
      touchCount++;
      stateCode = 'TOUCH_PROXIMITY';
      scheduleFrame();
    }
  }

  function onTouchEnd() {
    resetAllTargets('IDLE');
    scheduleFrame();
  }

  function setProfile(nextProfile) {
    if (!PROFILE_LIMITS[nextProfile]) return false;
    profile = nextProfile;
    limits = PROFILE_LIMITS[profile];
    document.documentElement.setAttribute('data-sv-softfx-profile', profile);
    if (limits.maxSeams === 0) {
      applyStaticZero();
      stateCode = 'CART_QUIET';
    }
    return true;
  }

  function init() {
    if (initialized || destroyed) return;
    initialized = true;
    profile = detectProfile();
    limits = PROFILE_LIMITS[profile] || PROFILE_LIMITS.home_scene_season;
    document.documentElement.setAttribute('data-sv-softfx-profile', profile);
    scanSeams();

    if (isReducedMotion() || limits.maxSeams === 0) {
      applyStaticZero();
      stateCode = isReducedMotion() ? 'REDUCED_MOTION_STATIC' : 'CART_QUIET';
      return;
    }

    global.addEventListener('pointermove', safe(onPointerMove), { passive: true });
    document.addEventListener('pointerleave', safe(onPointerLeave), { passive: true });
    global.addEventListener('scroll', safe(onScroll), { passive: true });
    global.addEventListener('touchstart', safe(handleTouchPoint), { passive: true });
    global.addEventListener('touchmove', safe(handleTouchPoint), { passive: true });
    global.addEventListener('touchend', safe(onTouchEnd), { passive: true });
    global.addEventListener('touchcancel', safe(onTouchEnd), { passive: true });
  }

  /* 3s silent safety guard: never leaves broken state if DOM ready stalls */
  var initGuardTimer = setTimeout(safe(function () {
    if (!initialized && !destroyed) {
      scanSeams();
      applyStaticZero();
      stateCode = 'TIMEOUT_STATIC_FALLBACK';
    }
  }), INIT_TIMEOUT_MS);

  function boot() {
    clearTimeout(initGuardTimer);
    safe(init)();
  }

  SV.driver.seamField = {
    version: '1.0.0',
    disabled: false,
    refresh: safe(scanSeams),
    setProfile: safe(setProfile, false),
    getMetrics: function () {
      var activeSeams = 0;
      for (var i = 0; i < seamStates.length; i++) {
        if (seamStates[i].energy > 0 || seamStates[i].bevel > 0 || seamStates[i].detent > 0) activeSeams++;
      }
      return {
        state: stateCode,
        profile: profile,
        seamCount: seamStates.length,
        activeSeams: activeSeams,
        frames: frameCount,
        avgFrameJsMs: frameCount ? Number((totalFrameJsMs / frameCount).toFixed(3)) : 0,
        maxFrameJsMs: Number(maxFrameJsMs.toFixed(3)),
        yieldCount: yieldCount,
        detentCount: detentCount,
        touchCount: touchCount,
        fastSkipCount: fastSkipCount,
        reducedMotion: isReducedMotion(),
        disabled: false
      };
    },
    destroy: safe(function () {
      destroyed = true;
      if (rafId) global.cancelAnimationFrame(rafId);
      applyStaticZero();
    })
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
