/* ============================================================================
 * Space Vanta — Wave FX-3 Opening Dual-Rail Calibration Seam (SFX-1 v2)
 * Target Path: web/public/sv-driver/fx/opening/sv-fx-opening-seam.js
 * Specs:
 *   - First-visit-per-session dual-rail 1.5px --sv-seam convergence + --sv-seam-lock
 *     micro-flash reveal (Desktop <= 1150ms, Mobile <= 900ms), pointer-events: none.
 *   - Pure WAAPI transform/opacity ONLY; [data-sv-lcp="true"] visible at 0ms.
 *   - <= 16ms instant WAAPI cancel + DOM teardown on wheel/touch/pointer/key/scroll.
 *   - Physical skip on /checkout*, /cart*, policy-lite, r1, P-C, reduced-motion,
 *     saveData, low deviceMemory, or ?sv_fx_opening=off.
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;
  if (global.SVFxOpeningSeam && global.SVFxOpeningSeam.version === '2.0.0') return;

  var SESSION_KEY = 'sv_fx_opening_seam_seen_v2';
  var DESKTOP_DUR_MS = 880;
  var MOBILE_DUR_MS = 720;

  var state = {
    version: '2.0.0',
    registered: false,
    played: false,
    active: false,
    skipped: false,
    skippedReason: '',
    skipReason: '',
    dualRail: true,
    durationMs: 0,
    startedAt: 0,
    finishedAt: 0,
    abortedByUser: false,
    teardownMs: 0
  };

  function safe(fn, fb) {
    try { return fn(); } catch (e) { return fb; }
  }

  function getSearch() {
    return (global.location && global.location.search) || '';
  }

  function isSwitchDisabled() {
    return safe(function () {
      var ds = (document.body && document.body.dataset) || {};
      if (ds.svFxEnabled === 'false' || ds.svFxOpening === 'false') return true;
      var q = getSearch();
      if (/(?:^|[?&])sv_(?:fx|fx_opening|opening|season)=off(?:&|$)/i.test(q)) return true;
      return false;
    }, false);
  }

  function hasReplayOverride() {
    return safe(function () {
      return /(?:^|[?&])sv_fx_opening=replay(?:&|$)/i.test(getSearch());
    }, false);
  }

  function isForbiddenRouteOrSector() {
    var p = (global.location && global.location.pathname) || '';
    if (/^(\/[a-z]{2,3}-[a-z]{2})?\/(checkout|cart|pages\/(trust-policy|shipping-ddp-guarantee|policies))(\/|$)/i.test(p)) {
      return true;
    }
    var main = document.getElementById('MainContent');
    if (main) {
      var tm = main.getAttribute('data-sv-trust-mode');
      var ly = main.getAttribute('data-sv-layout');
      var sec = main.getAttribute('data-sv-sector');
      if (tm === 'policy-lite' || ly === 'policy-lite' || sec === 'trust' || sec === 'cart') return true;
    }
    var bodySec = document.body && document.body.getAttribute('data-sv-fx-sector');
    if (bodySec === 'policy-lite' || bodySec === 'trust' || bodySec === 'cart') return true;
    return false;
  }

  function isSaveDataOrLowMem() {
    return safe(function () {
      var nav = global.navigator || {};
      if (nav.connection && nav.connection.saveData) return true;
      if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) return true;
      return false;
    }, false);
  }

  function prefersReducedMotion() {
    return safe(function () {
      return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }, false);
  }

  function resolveTier() {
    if (prefersReducedMotion() || isSaveDataOrLowMem()) return 'r1';
    if (global.SVFxSource && typeof global.SVFxSource.getTier === 'function') {
      return String(global.SVFxSource.getTier() || 'r2').toLowerCase();
    }
    var root = document.documentElement;
    var perf = root && root.getAttribute('data-sv-perf-tier');
    if (perf === 'P-C') return 'r1';
    return String((root && root.getAttribute('data-sv-fx-tier')) || 'r2').toLowerCase();
  }

  function hasSeenInSession() {
    return safe(function () {
      return !!(global.sessionStorage && global.sessionStorage.getItem(SESSION_KEY) === '1');
    }, false);
  }

  function markSeenInSession() {
    safe(function () {
      if (global.sessionStorage) global.sessionStorage.setItem(SESSION_KEY, '1');
    }, undefined);
  }

  function runSweep(forceAudit) {
    if (!forceAudit) {
      if (isSwitchDisabled()) { state.skipped = true; state.skippedReason = state.skipReason = 'switch-off'; return false; }
      if (isForbiddenRouteOrSector()) { state.skipped = true; state.skippedReason = state.skipReason = 'forbidden-zone'; return false; }
      var tier = resolveTier();
      if (tier === 'r1' || tier === 'p-c') { state.skipped = true; state.skippedReason = state.skipReason = 'tier-r1-or-reduced'; return false; }
      if (hasSeenInSession() && !hasReplayOverride()) { state.skipped = true; state.skippedReason = state.skipReason = 'session-seen'; return false; }
    }

    var isMobile = (global.innerWidth || 1024) < 768;
    var dur = isMobile ? MOBILE_DUR_MS : DESKTOP_DUR_MS;
    state.durationMs = dur;
    state.played = true;
    state.active = true;
    state.skipped = false;
    state.skippedReason = '';
    state.skipReason = '';
    state.abortedByUser = false;
    state.teardownMs = 0;
    state.startedAt = Date.now();
    markSeenInSession();

    var parent = document.body || document.documentElement;
    if (!parent) return false;

    var host = document.createElement('div');
    host.setAttribute('data-sv-fx-opening-seam', 'v2');
    host.setAttribute('data-sv-opening-seam', 'active');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;top:0;left:0;right:0;height:3px;z-index:9990;pointer-events:none;overflow:hidden;contain:layout paint style;';

    var leftRail = document.createElement('span');
    leftRail.setAttribute('data-sv-opening-seam-rail', 'left');
    leftRail.style.cssText =
      'position:absolute;left:0;top:0;width:50.2%;height:1.5px;' +
      'background:var(--sv-seam, rgb(29, 107, 255));' +
      'transform-origin:left center;transform:scaleX(0);opacity:0.94;';

    var rightRail = document.createElement('span');
    rightRail.setAttribute('data-sv-opening-seam-rail', 'right');
    rightRail.style.cssText =
      'position:absolute;right:0;top:0;width:50.2%;height:1.5px;' +
      'background:var(--sv-seam, rgb(29, 107, 255));' +
      'transform-origin:right center;transform:scaleX(0);opacity:0.94;';

    var lockFlash = document.createElement('span');
    lockFlash.setAttribute('data-sv-opening-seam-lock', 'true');
    lockFlash.style.cssText =
      'position:absolute;left:35%;width:30%;top:0;height:1.5px;' +
      'background:linear-gradient(90deg, transparent 0%, var(--sv-seam-lock, rgb(229, 255, 255)) 50%, transparent 100%);' +
      'transform-origin:center center;transform:scaleX(0.4);opacity:0;';

    host.appendChild(leftRail);
    host.appendChild(rightRail);
    host.appendChild(lockFlash);
    parent.appendChild(host);

    var cleaned = false;
    var anims = [];
    var endTimer = null;
    var events = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'scroll'];

    function cleanup(byUser) {
      if (cleaned) return;
      var t0 = (global.performance && global.performance.now) ? global.performance.now() : Date.now();
      cleaned = true;
      state.active = false;
      state.finishedAt = Date.now();
      if (byUser) state.abortedByUser = true;
      if (endTimer) clearTimeout(endTimer);
      for (var i = 0; i < events.length; i++) {
        global.removeEventListener(events[i], onUserInterrupt, true);
      }
      for (var j = 0; j < anims.length; j++) {
        try { anims[j].cancel(); } catch (_) {}
      }
      anims.length = 0;
      if (host.parentNode) host.parentNode.removeChild(host);
      var t1 = (global.performance && global.performance.now) ? global.performance.now() : Date.now();
      state.teardownMs = Math.max(0, Number((t1 - t0).toFixed(3)));
    }

    function onUserInterrupt() { cleanup(true); }
    for (var k = 0; k < events.length; k++) {
      global.addEventListener(events[k], onUserInterrupt, { capture: true, passive: true });
    }

    var easing = 'cubic-bezier(0.22, 1, 0.36, 1)';
    if (typeof leftRail.animate === 'function') {
      var railFrames = [
        { transform: 'scaleX(0)', opacity: 0.94, offset: 0 },
        { transform: 'scaleX(1)', opacity: 0.96, offset: 0.60 },
        { transform: 'scaleX(1)', opacity: 0.90, offset: 0.74 },
        { transform: 'scaleX(1)', opacity: 0, offset: 1 }
      ];
      var a1 = leftRail.animate(railFrames, { duration: dur, easing: easing, fill: 'none' });
      var a2 = rightRail.animate(railFrames, { duration: dur, easing: easing, fill: 'none' });
      var a3 = lockFlash.animate([
        { opacity: 0, transform: 'scaleX(0.4)', offset: 0 },
        { opacity: 0, transform: 'scaleX(0.4)', offset: 0.54 },
        { opacity: 0.96, transform: 'scaleX(1.08)', offset: 0.64 },
        { opacity: 0, transform: 'scaleX(1.16)', offset: 0.84 },
        { opacity: 0, transform: 'scaleX(1.16)', offset: 1 }
      ], { duration: dur, easing: easing, fill: 'none' });
      anims.push(a1, a2, a3);
      a1.onfinish = function () { cleanup(false); };
    }

    endTimer = setTimeout(function () {
      cleanup(false);
    }, dur + 24);

    return true;
  }

  function registerPlugin() {
    if (state.registered) return;
    if (global.SVFxSource && typeof global.SVFxSource.registerPlugin === 'function') {
      safe(function () {
        global.SVFxSource.registerPlugin('SFX-1-OPENING-SEAM', {
          scope: 'SFX-1',
          version: '2.0.0',
          priority: 'critical',
          carrierType: 'inline',
          slotId: 'inline:opening-seam',
          tier: 'r2|r3',
          onMount: function () {}
        });
      }, undefined);
    }
    state.registered = true;
  }

  function boot() {
    registerPlugin();
    runSweep(false);
  }

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);

  global.SVFxOpeningSeam = {
    version: '2.0.0',
    pluginId: 'SFX-1-OPENING-SEAM',
    sessionKey: SESSION_KEY,
    replayForAudit: function () { return runSweep(true); },
    getStatus: function () {
      return Object.assign({ tier: resolveTier(), seenInSession: hasSeenInSession() }, state);
    }
  };
})(window);
