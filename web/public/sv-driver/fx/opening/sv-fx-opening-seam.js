/* ============================================================================
 * Space Vanta — Wave FX-2 Opening Brand Seam Plugin (SFX-1-OPENING-SEAM)
 * Target Path: web/public/sv-driver/fx/opening/sv-fx-opening-seam.js
 * Specs:
 *   - First-visit-per-session 1.5px --sv-seam top-center sweep (Desktop <= 900ms,
 *     Mobile <= 700ms). Pure GPU transform/opacity, zero WebGL, CLS === 0.
 *   - Never blocks H1 or [data-sv-lcp="true"] (LCP delta <= 100ms).
 *   - Instant skip on any scroll / click / keydown; never replays in same session.
 *   - Hard short-circuit on /checkout* (LOCK-Z0), policy-lite, trust components,
 *     r1, P-C, prefers-reduced-motion, saveData, or C2 switch off.
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;
  if (global.SVFxOpeningSeam && global.SVFxOpeningSeam.version === '1.0.0') return;

  var SESSION_KEY = 'sv_fx_opening_seam_seen_v1';
  var DESKTOP_DUR_MS = 760;
  var MOBILE_DUR_MS = 620;

  var state = {
    registered: false,
    played: false,
    active: false,
    skipped: false,
    skipReason: '',
    durationMs: 0,
    startedAt: 0,
    finishedAt: 0,
    abortedByUser: false
  };

  function safe(fn, fb) {
    try { return fn(); } catch (e) { return fb; }
  }

  function isSwitchDisabled() {
    return safe(function () {
      var ds = (document.body && document.body.dataset) || {};
      if (ds.svFxEnabled === 'false' || ds.svFxOpening === 'false') return true;
      var q = (global.location && global.location.search) || '';
      if (/(?:^|[?&])sv_(?:fx|opening|season)=off(?:&|$)/i.test(q)) return true;
      return false;
    }, false);
  }

  function isPolicyLiteOrTrustOnly() {
    var p = (global.location && global.location.pathname) || '';
    if (/^(\/[a-z]{2,3}-[a-z]{2})?\/(checkout|cart|pages\/(trust-policy|shipping-ddp-guarantee|policies))(\/|$)/i.test(p)) {
      return true;
    }
    var main = document.getElementById('MainContent');
    if (main) {
      var tm = main.getAttribute('data-sv-trust-mode');
      var ly = main.getAttribute('data-sv-layout');
      var sec = main.getAttribute('data-sv-sector');
      if (tm === 'policy-lite' || ly === 'policy-lite' || sec === 'trust') return true;
    }
    return false;
  }

  function isSaveData() {
    return safe(function () {
      return !!(global.navigator && global.navigator.connection && global.navigator.connection.saveData);
    }, false);
  }

  function prefersReducedMotion() {
    return safe(function () {
      return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }, false);
  }

  function resolveTier() {
    if (prefersReducedMotion() || isSaveData()) return 'r1';
    if (global.SVFxSource && typeof global.SVFxSource.getTier === 'function') {
      return String(global.SVFxSource.getTier() || 'r2').toLowerCase();
    }
    return String((document.documentElement && document.documentElement.getAttribute('data-sv-fx-tier')) || 'r2').toLowerCase();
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
      if (isSwitchDisabled()) { state.skipped = true; state.skipReason = 'C2_SWITCH_OFF'; return false; }
      if (isPolicyLiteOrTrustOnly()) { state.skipped = true; state.skipReason = 'FORBIDDEN_ZONE'; return false; }
      var tier = resolveTier();
      if (tier === 'r1' || tier === 'p-c') { state.skipped = true; state.skipReason = 'TIER_R1_OR_REDUCED'; return false; }
      if (hasSeenInSession()) { state.skipped = true; state.skipReason = 'ALREADY_SEEN_IN_SESSION'; return false; }
    }

    var isMobile = (global.innerWidth || 1024) < 960;
    var dur = isMobile ? MOBILE_DUR_MS : DESKTOP_DUR_MS;
    state.durationMs = dur;
    state.played = true;
    state.active = true;
    state.skipped = false;
    state.skipReason = '';
    state.startedAt = Date.now();
    markSeenInSession();

    var host = document.createElement('div');
    host.setAttribute('data-sv-opening-seam', 'active');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;top:0;left:0;right:0;height:2px;z-index:9990;pointer-events:none;overflow:hidden;';

    var line = document.createElement('span');
    line.setAttribute('data-sv-opening-seam-line', 'true');
    line.style.cssText =
      'display:block;width:100%;height:1.5px;background:var(--sv-seam, rgb(29, 107, 255));' +
      'transform-origin:center center;transform:scaleX(0);opacity:0.94;' +
      'transition:transform ' + Math.round(dur * 0.62) + 'ms var(--sv-ease-origin, cubic-bezier(0.22, 1, 0.36, 1)),' +
      'opacity ' + Math.round(dur * 0.38) + 'ms var(--sv-ease-origin, cubic-bezier(0.22, 1, 0.36, 1));';
    host.appendChild(line);
    if (document.body) document.body.appendChild(host);

    var cleaned = false;
    var endTimer = null;
    var fadeTimer = null;

    function cleanup(byUser) {
      if (cleaned) return;
      cleaned = true;
      state.active = false;
      state.finishedAt = Date.now();
      if (byUser) state.abortedByUser = true;
      if (endTimer) clearTimeout(endTimer);
      if (fadeTimer) clearTimeout(fadeTimer);
      ['wheel', 'scroll', 'pointerdown', 'keydown'].forEach(function (ev) {
        global.removeEventListener(ev, onUserInterrupt, true);
      });
      if (host.parentNode) host.parentNode.removeChild(host);
    }

    function onUserInterrupt() { cleanup(true); }
    ['wheel', 'scroll', 'pointerdown', 'keydown'].forEach(function (ev) {
      global.addEventListener(ev, onUserInterrupt, { capture: true, passive: true });
    });

    var triggerExpand = function () {
      if (cleaned) return;
      line.style.transform = 'scaleX(1)';
    };
    if (global.requestAnimationFrame) {
      global.requestAnimationFrame(function () { global.requestAnimationFrame(triggerExpand); });
    } else {
      setTimeout(triggerExpand, 16);
    }

    fadeTimer = setTimeout(function () {
      if (cleaned) return;
      line.style.opacity = '0';
    }, Math.round(dur * 0.64));

    endTimer = setTimeout(function () {
      cleanup(false);
    }, dur);

    return true;
  }

  function registerPlugin() {
    if (state.registered) return;
    if (global.SVFxSource && typeof global.SVFxSource.registerPlugin === 'function') {
      safe(function () {
        global.SVFxSource.registerPlugin('SFX-1-OPENING-SEAM', {
          scope: 'SFX-1',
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
    version: '1.0.0',
    pluginId: 'SFX-1-OPENING-SEAM',
    sessionKey: SESSION_KEY,
    replayForAudit: function () { return runSweep(true); },
    getStatus: function () {
      return Object.assign({ tier: resolveTier(), seenInSession: hasSeenInSession() }, state);
    }
  };
})(window);
