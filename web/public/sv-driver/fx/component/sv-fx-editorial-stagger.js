/* ============================================================================
 * Space Vanta — Below-the-Fold Editorial Stagger Plugin (SFX-4-EDITORIAL-STAGGER)
 * Target Path: web/public/sv-driver/fx/component/sv-fx-editorial-stagger.js
 * Rules:
 *   - r3 exclusive: 60ms stagger step, single section <= 550ms, plays once then
 *     unobserve() (never replays), 1200ms anti-invisibility failsafe -> opacity:1, transform:none.
 *   - r2 degrade: 200ms pure opacity fade, zero transform displacement.
 *   - r1 / prefers-reduced-motion / saveData: instant static render.
 *   - Physical abort on /checkout* (LOCK-Z0), LOCK-Z1, policy-lite, cart-4b.
 *   - Never touches above-the-fold [data-sv-lcp="true"] or Track A text content.
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;
  if (global.SVFxEditorialStagger && global.SVFxEditorialStagger.version === '1.0.0') return;

  var STEP_MS = 60;
  var MAX_SECTION_MS = 550;
  var FAILSAFE_MS = 1200;

  var state = {
    registered: false,
    observedCount: 0,
    settledCount: 0,
    unobservedCount: 0,
    failsafeTriggeredCount: 0,
    shortCircuited: false,
    shortCircuitReason: ''
  };

  function safe(fn, fb) {
    try { return fn(); } catch (e) { return fb; }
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

  function getTier() {
    if (prefersReducedMotion() || isSaveData()) return 'r1';
    var q = (global.location && global.location.search) || '';
    if (/(?:^|[?&])sv_(?:fx|season)=off(?:&|$)/i.test(q)) return 'r1';
    if (global.SVFxSource && typeof global.SVFxSource.getTier === 'function') {
      return String(global.SVFxSource.getTier() || 'r2').toLowerCase();
    }
    return String(document.documentElement.getAttribute('data-sv-fx-tier') || 'r2').toLowerCase();
  }

  function isForbiddenZone(el) {
    var p = (global.location && global.location.pathname) || '';
    if (/^(\/[a-z]{2,3}-[a-z]{2})?\/(checkout|cart|pages\/(trust-policy|shipping-ddp-guarantee|policies))(\/|$)/i.test(p)) {
      return true;
    }
    var main = document.getElementById('MainContent');
    if (main) {
      var tm = main.getAttribute('data-sv-trust-mode');
      var ly = main.getAttribute('data-sv-layout');
      var sl = main.getAttribute('data-sv-sub-layer');
      if (tm === 'policy-lite' || ly === 'policy-lite' || sl === '4B') return true;
    }
    if (el && el.closest) {
      if (el.closest('[data-sv-zone="Z1"], [data-sv-z-zone="Z1"], [data-sv-trust-mode="policy-lite"], [data-sv-layout="policy-lite"], [data-sv-sub-layer="4B"], [data-sv-lcp="true"]')) {
        return true;
      }
    }
    return false;
  }

  function isInsideSeoShell(el) {
    return !!(el && el.closest && el.closest('[data-sv-seo-shell="isolated"]'));
  }

  function finalizeRestState(el) {
    if (!el) return;
    el.classList.remove('is-sv-stagger-settled');
    el.classList.add('is-sv-stagger-rest');
    if (!isInsideSeoShell(el)) {
      el.style.animation = 'none';
      el.style.opacity = '1';
      el.style.transform = 'none';
    }
  }

  function settleItem(el, immediate) {
    if (!el || el.getAttribute('data-sv-fx-stagger-state') === 'settled') return;
    el.setAttribute('data-sv-fx-stagger-state', 'settled');
    el.classList.add('is-sv-stagger-settled');
    if (!isInsideSeoShell(el)) {
      el.style.opacity = '';
      el.style.transform = 'none';
    }
    state.settledCount++;

    if (immediate || getTier() === 'r1') {
      finalizeRestState(el);
      return;
    }
    var delay = Number(el.getAttribute('data-sv-fx-stagger-delay') || 0) || 0;
    var done = false;
    var finish = function () {
      if (done) return;
      done = true;
      finalizeRestState(el);
    };
    el.addEventListener('animationend', finish, { once: true });
    setTimeout(finish, Math.min(MAX_SECTION_MS + 40, delay + 270));
  }

  function mountSection(sectionEl) {
    if (!sectionEl || isForbiddenZone(sectionEl)) {
      state.shortCircuited = true;
      state.shortCircuitReason = 'FORBIDDEN_ZONE';
      return;
    }
    if (sectionEl.getAttribute('data-sv-stagger-bound') === 'true') return;
    sectionEl.setAttribute('data-sv-stagger-bound', 'true');

    var tier = getTier();
    var items = Array.prototype.slice.call(
      sectionEl.querySelectorAll('[data-sv-stagger-item], .sv-editorial-figure, .sv-journal-card, .sv-about-step, .sv-about-steps > li, .sv-home-funnel__item')
    ).filter(function (el) {
      return !isForbiddenZone(el) && !el.querySelector('[data-sv-lcp="true"]');
    });
    if (!items.length) return;

    if (tier === 'r1') {
      items.forEach(function (el) { settleItem(el, true); });
      return;
    }

    var maxDelay = Math.max(0, MAX_SECTION_MS - 240);
    items.forEach(function (el, idx) {
      var clampedIdx = Math.min(idx, 5);
      var delay = Math.min(idx * STEP_MS, maxDelay);
      el.setAttribute('data-sv-fx-stagger-item', 'true');
      el.setAttribute('data-sv-fx-stagger-idx', String(clampedIdx));
      el.setAttribute('data-sv-fx-stagger-delay', String(delay));
      if (!isInsideSeoShell(el)) {
        el.style.setProperty('--sv-stagger-delay', delay + 'ms');
      }
    });

    var failsafeTimer = null;
    var revealed = false;

    function triggerReveal(io) {
      if (revealed) return;
      revealed = true;
      if (failsafeTimer) { clearTimeout(failsafeTimer); failsafeTimer = null; }
      items.forEach(function (el) {
        settleItem(el);
      });
      if (io) {
        safe(function () { io.unobserve(sectionEl); }, undefined);
        state.unobservedCount++;
      }
    }

    if (typeof global.IntersectionObserver === 'function') {
      state.observedCount++;
      var io = new global.IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            triggerReveal(io);
            break;
          }
        }
      }, { rootMargin: '0px 0px -4% 0px', threshold: 0.02 });
      io.observe(sectionEl);

      /* Hard 1200ms anti-invisibility failsafe (only triggers if still opaque-hidden and never observed) */
      failsafeTimer = setTimeout(function () {
        if (revealed) return;
        var anyUnsettled = items.some(function (el) { return el.getAttribute('data-sv-fx-stagger-state') !== 'settled'; });
        if (anyUnsettled) {
          state.failsafeTriggeredCount++;
          triggerReveal(io);
        }
      }, FAILSAFE_MS);
    } else {
      triggerReveal(null);
    }
  }

  function registerPlugin() {
    if (state.registered) return;
    var fx = global.SVFxSource;
    if (fx && typeof fx.registerPlugin === 'function') {
      safe(function () {
        fx.registerPlugin('SFX-4-EDITORIAL-STAGGER', {
          scope: 'SFX-4',
          carrierType: 'inline',
          slotId: 'inline:editorial-stagger',
          tier: 'r2|r3',
          onMount: mountSection
        });
      }, undefined);
    }
    state.registered = true;
  }

  function mountSectionsSliced() {
    var sections = Array.prototype.slice.call(
      document.querySelectorAll('[data-sv-fx-carrier="inline:editorial-stagger"], .sv-home-bridge, .sv-journal-list, .sv-about-timeline')
    );
    function runSlice() {
      var start = (global.performance && global.performance.now) ? global.performance.now() : 0;
      while (sections.length) {
        mountSection(sections.shift());
        if (start && sections.length && (global.performance.now() - start) >= 14) {
          if (global.requestAnimationFrame) global.requestAnimationFrame(runSlice);
          else setTimeout(runSlice, 16);
          return;
        }
      }
    }
    runSlice();
  }

  function boot() {
    if (isForbiddenZone(null)) {
      state.shortCircuited = true;
      state.shortCircuitReason = 'FORBIDDEN_PAGE';
      return;
    }
    registerPlugin();
    var scheduleIdle = function () {
      if (typeof global.requestIdleCallback === 'function') {
        global.requestIdleCallback(mountSectionsSliced, { timeout: 420 });
      } else {
        setTimeout(mountSectionsSliced, 72);
      }
    };
    if (global.requestAnimationFrame) {
      global.requestAnimationFrame(scheduleIdle);
    } else {
      scheduleIdle();
    }
  }

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);

  global.SVFxEditorialStagger = {
    version: '1.0.0',
    pluginId: 'SFX-4-EDITORIAL-STAGGER',
    stepMs: STEP_MS,
    maxSectionMs: MAX_SECTION_MS,
    failsafeMs: FAILSAFE_MS,
    getStatus: function () {
      return Object.assign({ tier: getTier(), saveData: isSaveData(), reducedMotion: prefersReducedMotion() }, state);
    }
  };
})(window);
