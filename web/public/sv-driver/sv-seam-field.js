/* SpaceVanta SoftFX 1.0 — Global Driver Runtime (sv-seam-field · L5@v01)
 * Path: web/public/sv-driver/sv-seam-field.js (Protocol 12 §4 & 13 §3 fixed global driver)
 * Fixed API namespace: window.SV.seamField (aliased on window.SpaceVanta.driver.seamField).
 *   - init(options?), refresh(), setProfile(profileName), yieldHotspot(isActive), getState(), destroy()
 *   - Layer A (V-03 6:4 Tidemark Bevel): v > 0.55 px/ms FAST_SKIP; 0.02..0.55 TIDAL_GLIDE (<=90px); >=420ms BEVEL_DWELL (160px)
 *   - Layer B (Visual Haptics): Desktop passive scroll 0.03..2.2 px/ms reading band 30%-65% (~260ms WHEEL_DETENT);
 *     Mobile passive touchstart/move/end within 220px single nearest seam (120ms, -30% half-tier peak, zero blank ripple)
 *   - Mandatory IntersectionObserver viewport hibernation (rootMargin: "120px 0px") + 600ms idle & tab-hidden rAF suspension
 *   - 4 PALETTE profiles + Checkout physical zero-injection + 3s timeout silent fallback + never throws.
 */
(function (global) {
  'use strict';

  var SVNS = (global.SV = global.SV || {});
  var SpaceVanta = (global.SpaceVanta = global.SpaceVanta || {});
  SpaceVanta.driver = SpaceVanta.driver || {};
  if (SVNS.seamField && SVNS.seamField.version === '1.0.0-L5v01') return;

  function safe(fn, fallback) {
    return function () {
      try {
        return fn.apply(this, arguments);
      } catch (e) {
        return fallback;
      }
    };
  }

  /* ---- Checkout Physical Zero-Injection Gate (Protocol 10 §3 & L5 §5-1) ---- */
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
    var noopCheckout = {
      version: '1.0.0-L5v01',
      disabled: true,
      init: function () { return false; },
      refresh: function () {},
      setProfile: function () { return false; },
      yieldHotspot: function () {},
      getState: function () {
        return {
          profile: 'cart_checkout',
          state: 'CHECKOUT_ZERO_INJECTION',
          activeSeams: 0,
          visibleSeams: 0,
          degraded: false,
          reducedMotion: false,
          disabled: true
        };
      },
      getMetrics: function () { return noopCheckout.getState(); },
      destroy: function () {}
    };
    SVNS.seamField = noopCheckout;
    SpaceVanta.driver.seamField = noopCheckout;
    return;
  }

  /* ---- L5@v01 Frozen Constants (§3.2 & §4) ---- */
  var POINTER_V_MIN = 0.02;      /* px/ms */
  var POINTER_V_MAX = 0.55;      /* px/ms: > 0.55 => FAST_SKIP */
  var POINTER_DIST_MAX = 90;     /* px normal distance */
  var DWELL_MS = 420;            /* ms */
  var DWELL_DRIFT_PX = 6;        /* px */
  var SCROLL_V_MIN = 0.03;       /* px/ms */
  var SCROLL_V_MAX = 2.2;        /* px/ms: > 2.2 => silent skip */
  var DETENT_MS = 260;           /* ms */
  var TOUCH_RADIUS_PX = 220;     /* px */
  var IDLE_SUSPEND_MS = 600;     /* ms: suspend rAF when idle > 600ms */
  var INIT_TIMEOUT_MS = 3000;    /* ms silent fallback */

  var PROFILE_LIMITS = {
    home_scene_season: { maxSeams: 3, maxPrimary: 1, maxSecondary: 2, allowLayerA: true, allowBevel: true, allowLayerB: true },
    bundle_mto:        { maxSeams: 1, maxPrimary: 1, maxSecondary: 0, allowLayerA: true, allowBevel: true, allowLayerB: true },
    pdp_collection:    { maxSeams: 1, maxPrimary: 1, maxSecondary: 0, allowLayerA: true, allowBevel: false, allowLayerB: true },
    cart_checkout:     { maxSeams: 0, maxPrimary: 0, maxSecondary: 0, allowLayerA: false, allowBevel: false, allowLayerB: false }
  };

  function detectProfile() {
    var explicit =
      (document.body && (document.body.getAttribute('data-sv-profile') || document.body.getAttribute('data-sv-softfx-profile'))) ||
      document.documentElement.getAttribute('data-sv-profile') ||
      document.documentElement.getAttribute('data-sv-softfx-profile');
    if (explicit && PROFILE_LIMITS[explicit]) return explicit;
    var dna = document.querySelector('[data-sv-dna]');
    var pt = ((dna && dna.getAttribute('data-page-type')) || '').toLowerCase();
    var path = ((global.location && global.location.pathname) || '').toLowerCase();
    if (pt === 'cart' || /\/cart(?:\/|$)/.test(path)) return 'cart_checkout';
    if (pt === 'product' || pt === 'collection' || /\/(products|collections)(?:\/|$)/.test(path)) return 'pdp_collection';
    if (/\/pages\/(trust|customer-care|contact|policy|shipping|return|privacy|terms|quality-lab-reports|legal-entity-disclosure|how-routines-work|privilege)/.test(path)) return 'pdp_collection';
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
    return !!target.closest(
      '[data-sv-bundle-stage], [data-sv-yield-hotspot], [data-sv-3d-stage], [data-sv-hot-yield], canvas, video, .sv-bundle-stage'
    );
  }

  /* ---- Runtime State ---- */
  var profile = detectProfile();
  var limits = PROFILE_LIMITS[profile] || PROFILE_LIMITS.home_scene_season;
  var seamStates = [];
  var visibleSet = typeof Set === 'function' ? new Set() : null;
  var io = null;
  var rafId = 0;
  var initialized = false;
  var boundListeners = false;
  var destroyed = false;
  var degraded = false;

  var stateCode = 'IDLE';
  var lastPx = 0, lastPy = 0, lastPt = 0;
  var dwellAnchorX = 0, dwellAnchorY = 0, dwellStart = 0;
  var lastActivityAt = 0;
  var pointerYield = false;
  var externalYield = false;
  var lastScrollY = global.scrollY || 0;
  var lastScrollT = 0;

  /* Performance telemetry */
  var frameCount = 0;
  var totalFrameJsMs = 0;
  var maxFrameJsMs = 0;
  var yieldCount = 0;
  var detentCount = 0;
  var touchCount = 0;
  var fastSkipCount = 0;

  /* Bound handler refs for clean destroy() */
  var hPointerMove = null;
  var hPointerLeave = null;
  var hScroll = null;
  var hTouchStart = null;
  var hTouchMove = null;
  var hTouchEnd = null;
  var hVisibility = null;

  function nowMs() {
    return (global.performance && performance.now) ? performance.now() : Date.now();
  }

  function getActivePool() {
    if (!visibleSet || !io) return seamStates;
    var pool = [];
    for (var i = 0; i < seamStates.length; i++) {
      if (visibleSet.has(seamStates[i].el)) pool.push(seamStates[i]);
    }
    return pool;
  }

  function setupIntersectionObserver() {
    if (io) {
      safe(function () { io.disconnect(); })();
      io = null;
    }
    if (visibleSet) visibleSet.clear();
    if (typeof global.IntersectionObserver !== 'function') return;

    io = new global.IntersectionObserver(
      safe(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          var entry = entries[i];
          if (entry.isIntersecting) {
            visibleSet.add(entry.target);
          } else {
            visibleSet.delete(entry.target);
          }
        }
      }),
      { rootMargin: '120px 0px', threshold: 0 }
    );

    for (var j = 0; j < seamStates.length; j++) {
      var el = seamStates[j].el;
      io.observe(el);
      /* Seed initial visibility synchronously so first interaction before IO callback still works */
      var r = el.getBoundingClientRect();
      if (r.bottom >= -120 && r.top <= (global.innerHeight || 900) + 120) {
        visibleSet.add(el);
      }
    }
  }

  function scanSeams() {
    var nodes = document.querySelectorAll('[data-sv-seam]');
    seamStates = Array.prototype.map.call(nodes, function (el) {
      var kind = (el.getAttribute('data-sv-seam') || 'primary').toLowerCase();
      return {
        el: el,
        kind: kind,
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
    setupIntersectionObserver();
  }

  function resetAllTargets(nextState) {
    for (var i = 0; i < seamStates.length; i++) {
      seamStates[i].targetEnergy = 0;
      seamStates[i].targetBevel = 0;
    }
    if (nextState) stateCode = nextState;
  }

  function applyStaticZero(clearProps) {
    for (var i = 0; i < seamStates.length; i++) {
      var st = seamStates[i];
      st.energy = 0; st.targetEnergy = 0;
      st.bevel = 0; st.targetBevel = 0;
      st.detent = 0; st.detentUntil = 0;
      if (clearProps) {
        st.el.style.removeProperty('--sv-sf-energy');
        st.el.style.removeProperty('--sv-sf-bevel');
        st.el.style.removeProperty('--sv-sf-detent');
        st.el.style.removeProperty('--sv-sf-focus-x');
      } else {
        st.el.style.setProperty('--sv-sf-energy', '0');
        st.el.style.setProperty('--sv-sf-bevel', '0');
        st.el.style.setProperty('--sv-sf-detent', '0');
      }
    }
  }

  function stopRaf() {
    if (rafId) {
      global.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function scheduleFrame() {
    if (rafId || destroyed || isReducedMotion() || limits.maxSeams === 0) return;
    if (document.visibilityState === 'hidden') return;
    rafId = global.requestAnimationFrame(tick);
  }

  function tick(now) {
    rafId = 0;
    if (destroyed || isReducedMotion() || limits.maxSeams === 0 || document.visibilityState === 'hidden') {
      applyStaticZero(false);
      return;
    }
    var t0 = nowMs();
    var anyActive = false;
    var pool = getActivePool();

    for (var i = 0; i < pool.length; i++) {
      var st = pool[i];
      if (st.kind === 'progress') continue;
      st.energy += (st.targetEnergy - st.energy) * 0.18;
      st.bevel += (st.targetBevel - st.bevel) * 0.16;

      if (st.detentUntil > now) {
        var remain = (st.detentUntil - now) / DETENT_MS;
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
        anyActive = true;
      }
    }

    var t1 = nowMs();
    var dt = Math.max(0, t1 - t0);
    frameCount++;
    totalFrameJsMs += dt;
    if (dt > maxFrameJsMs) maxFrameJsMs = dt;

    /* Suspend rAF when idle > 600ms and no active animation energy remains (L5 §4-3) */
    if (anyActive || (t1 - lastActivityAt < IDLE_SUSPEND_MS && !pointerYield && !externalYield)) {
      scheduleFrame();
    } else if (stateCode !== 'YIELD_HOTSPOT' && stateCode !== 'FAST_SKIP') {
      stateCode = 'IDLE';
    }
  }

  /* ---- Layer A: Desktop Pointer Velocity Gate + 420ms Bevel Dwell ---- */
  function onPointerMove(e) {
    if (!limits.allowLayerA || isReducedMotion() || e.pointerType === 'touch') return;
    if (externalYield || isHotspotYieldTarget(e.target)) {
      if (!pointerYield) yieldCount++;
      pointerYield = true;
      resetAllTargets('YIELD_HOTSPOT');
      scheduleFrame();
      return;
    }
    pointerYield = false;
    var now = nowMs();
    lastActivityAt = now;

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

    var pool = getActivePool();
    var candidates = [];
    for (var i = 0; i < pool.length; i++) {
      var st = pool[i];
      if (st.kind === 'progress') continue;
      if (st.kind === 'secondary' && limits.maxSecondary === 0) {
        st.targetEnergy = 0;
        st.targetBevel = 0;
        continue;
      }
      var rect = st.el.getBoundingClientRect();
      if (rect.width <= 0) continue;
      var dy = Math.abs(y - rect.bottom);
      if (dy <= POINTER_DIST_MAX && x >= rect.left - 24 && x <= rect.right + 24) {
        candidates.push({ st: st, dy: dy, rect: rect });
      } else {
        st.targetEnergy = 0;
        st.targetBevel = 0;
      }
    }

    candidates.sort(function (a, b) { return a.dy - b.dy; });
    var engaged = 0;
    var primUsed = 0;
    var secUsed = 0;
    for (var j = 0; j < candidates.length; j++) {
      var c = candidates[j];
      var isSec = c.st.kind === 'secondary';
      var allowedByKind = isSec ? (secUsed < limits.maxSecondary) : (primUsed < limits.maxPrimary || engaged < limits.maxSeams);
      if (engaged < limits.maxSeams && allowedByKind && (v >= POINTER_V_MIN || isDwelling)) {
        var proximity = 1 - (c.dy / POINTER_DIST_MAX);
        var relX = Math.max(0, Math.min(100, ((x - c.rect.left) / Math.max(1, c.rect.width)) * 100));
        c.st.focusX = relX;
        c.st.targetEnergy = Math.max(0.25, proximity);
        c.st.targetBevel = (isDwelling && engaged === 0 && c.st.kind !== 'edge') ? 1 : 0;
        engaged++;
        if (isSec) secUsed++; else primUsed++;
      } else {
        c.st.targetEnergy = 0;
        c.st.targetBevel = 0;
      }
    }

    stateCode = engaged > 0 ? (isDwelling ? 'BEVEL_DWELL' : 'TIDAL_GLIDE') : 'IDLE';
    scheduleFrame();
  }

  function onPointerLeave() {
    dwellStart = 0;
    resetAllTargets('IDLE');
    scheduleFrame();
  }

  /* ---- Layer B (Desktop): Passive Scroll Wheel Detent ---- */
  function onScroll() {
    if (!limits.allowLayerB || isReducedMotion() || limits.maxSeams === 0 || externalYield) return;
    var now = nowMs();
    lastActivityAt = now;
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
    var pool = getActivePool();

    for (var i = 0; i < pool.length; i++) {
      var st = pool[i];
      if (st.kind === 'progress') continue;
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

  /* ---- Layer B (Mobile): Passive Touch Proximity (<=220px single nearest seam) ---- */
  function handleTouchPoint(e) {
    if (!limits.allowLayerB || isReducedMotion() || limits.maxSeams === 0) return;
    if (externalYield || isHotspotYieldTarget(e.target)) {
      yieldCount++;
      resetAllTargets('YIELD_HOTSPOT');
      scheduleFrame();
      return;
    }
    var touch = (e.touches && e.touches[0]) || null;
    if (!touch) return;
    lastActivityAt = nowMs();

    var x = touch.clientX;
    var y = touch.clientY;
    var nearest = null;
    var bestDy = TOUCH_RADIUS_PX + 1;
    var pool = getActivePool();

    for (var i = 0; i < pool.length; i++) {
      var st = pool[i];
      if (st.kind === 'progress') continue;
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

  function onVisibilityChange() {
    if (document.visibilityState === 'hidden') {
      stopRaf();
    }
  }

  function bindListeners() {
    if (boundListeners) return;
    boundListeners = true;
    hPointerMove = safe(onPointerMove);
    hPointerLeave = safe(onPointerLeave);
    hScroll = safe(onScroll);
    hTouchStart = safe(handleTouchPoint);
    hTouchMove = safe(handleTouchPoint);
    hTouchEnd = safe(onTouchEnd);
    hVisibility = safe(onVisibilityChange);

    global.addEventListener('pointermove', hPointerMove, { passive: true });
    document.addEventListener('pointerleave', hPointerLeave, { passive: true });
    global.addEventListener('scroll', hScroll, { passive: true });
    global.addEventListener('touchstart', hTouchStart, { passive: true });
    global.addEventListener('touchmove', hTouchMove, { passive: true });
    global.addEventListener('touchend', hTouchEnd, { passive: true });
    global.addEventListener('touchcancel', hTouchEnd, { passive: true });
    document.addEventListener('visibilitychange', hVisibility);
  }

  function unbindListeners() {
    if (!boundListeners) return;
    boundListeners = false;
    if (hPointerMove) global.removeEventListener('pointermove', hPointerMove);
    if (hPointerLeave) document.removeEventListener('pointerleave', hPointerLeave);
    if (hScroll) global.removeEventListener('scroll', hScroll);
    if (hTouchStart) global.removeEventListener('touchstart', hTouchStart);
    if (hTouchMove) global.removeEventListener('touchmove', hTouchMove);
    if (hTouchEnd) {
      global.removeEventListener('touchend', hTouchEnd);
      global.removeEventListener('touchcancel', hTouchEnd);
    }
    if (hVisibility) document.removeEventListener('visibilitychange', hVisibility);
  }

  function setProfile(profileName) {
    if (isCheckoutPage()) {
      stateCode = 'CHECKOUT_ZERO_INJECTION';
      return false;
    }
    /* L5 §2.1: unknown profile safely falls back to pdp_collection */
    profile = PROFILE_LIMITS[profileName] ? profileName : 'pdp_collection';
    limits = PROFILE_LIMITS[profile];
    document.documentElement.setAttribute('data-sv-profile', profile);
    document.documentElement.setAttribute('data-sv-softfx-profile', profile);
    if (limits.maxSeams === 0) {
      applyStaticZero(false);
      stateCode = 'CART_QUIET';
    }
    return true;
  }

  function yieldHotspot(isActive) {
    externalYield = !!isActive;
    if (externalYield) {
      yieldCount++;
      resetAllTargets('YIELD_HOTSPOT');
      scheduleFrame();
    } else if (stateCode === 'YIELD_HOTSPOT') {
      stateCode = 'IDLE';
    }
  }

  function init(options) {
    if (initialized && !destroyed) return true;
    destroyed = false;
    initialized = true;
    var opts = options || {};
    var requested = opts.profile || detectProfile();
    profile = PROFILE_LIMITS[requested] ? requested : 'pdp_collection';
    limits = PROFILE_LIMITS[profile];
    document.documentElement.setAttribute('data-sv-profile', profile);
    document.documentElement.setAttribute('data-sv-softfx-profile', profile);
    scanSeams();

    if (isReducedMotion() || limits.maxSeams === 0) {
      applyStaticZero(false);
      stateCode = isReducedMotion() ? 'REDUCED_MOTION_STATIC' : 'CART_QUIET';
      return true;
    }

    bindListeners();
    return true;
  }

  function getState() {
    var activeSeams = 0;
    for (var i = 0; i < seamStates.length; i++) {
      if (seamStates[i].energy > 0 || seamStates[i].bevel > 0 || seamStates[i].detent > 0) activeSeams++;
    }
    return {
      profile: profile,
      state: stateCode,
      seamCount: seamStates.length,
      visibleSeams: visibleSet ? visibleSet.size : seamStates.length,
      activeSeams: activeSeams,
      degraded: degraded,
      reducedMotion: isReducedMotion(),
      disabled: false,
      frames: frameCount,
      avgFrameJsMs: frameCount ? Number((totalFrameJsMs / frameCount).toFixed(3)) : 0,
      maxFrameJsMs: Number(maxFrameJsMs.toFixed(3)),
      yieldCount: yieldCount,
      detentCount: detentCount,
      touchCount: touchCount,
      fastSkipCount: fastSkipCount
    };
  }

  function destroy() {
    destroyed = true;
    initialized = false;
    stopRaf();
    unbindListeners();
    if (io) {
      safe(function () { io.disconnect(); })();
      io = null;
    }
    if (visibleSet) visibleSet.clear();
    applyStaticZero(true);
    stateCode = 'DESTROYED';
  }

  /* 3000ms silent timeout fallback (L5 §4-4) */
  var initGuardTimer = setTimeout(safe(function () {
    if (!initialized && !destroyed) {
      degraded = true;
      scanSeams();
      applyStaticZero(false);
      stateCode = 'TIMEOUT_STATIC_FALLBACK';
    }
  }), INIT_TIMEOUT_MS);

  var mutTimer = 0;
  function boot() {
    clearTimeout(initGuardTimer);
    safe(init)();
    global.addEventListener('load', safe(scanSeams), { once: true });
    if (typeof global.MutationObserver === 'function' && document.body) {
      var mo = new global.MutationObserver(safe(function (muts) {
        if (destroyed) return;
        for (var i = 0; i < muts.length; i++) {
          if (muts[i].addedNodes && muts[i].addedNodes.length) {
            clearTimeout(mutTimer);
            mutTimer = setTimeout(safe(scanSeams), 180);
            break;
          }
        }
      }));
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }

  var api = {
    version: '1.0.0-L5v01',
    disabled: false,
    init: safe(init, false),
    refresh: safe(scanSeams),
    setProfile: safe(setProfile, false),
    yieldHotspot: safe(yieldHotspot),
    getState: safe(getState, { profile: 'pdp_collection', state: 'DEGRADED', activeSeams: 0, degraded: true }),
    getMetrics: safe(getState, { profile: 'pdp_collection', state: 'DEGRADED', activeSeams: 0, degraded: true }),
    destroy: safe(destroy)
  };

  SVNS.seamField = api;
  SpaceVanta.driver.seamField = api;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
