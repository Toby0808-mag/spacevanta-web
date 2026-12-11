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
var boundSections = new WeakSet();
var ITEM_SELECTOR = '[data-sv-stagger-item], .sv-editorial-figure, .sv-journal-card, .sv-about-step, .sv-about-steps > li, .sv-home-funnel__item';

function postPaint(work) {
  if (global.requestAnimationFrame) {
    global.requestAnimationFrame(function () { global.setTimeout(work, 0); });
  } else {
    global.setTimeout(work, 16);
  }
}

function revealItems(section, tier) {
  var items = Array.prototype.filter.call(section.querySelectorAll(ITEM_SELECTOR), function (el) {
    return !isForbiddenZone(el) && !el.querySelector('[data-sv-lcp="true"]');
  }).map(function (el) {
    return { element: el, seo: isInsideSeoShell(el) };
  });
  var index = 0;
  function revealNext() {
    var item = items[index];
    var delay = Math.min(index * STEP_MS, MAX_SECTION_MS - 240);
    var el = item.element;
    index++;
    if (el.isConnected) {
      el.setAttribute('data-sv-stagger-item', 'true');
      el.setAttribute('data-sv-fx-stagger-item', 'true');
      el.setAttribute('data-sv-fx-stagger-idx', String(Math.min(index - 1, 5)));
      el.setAttribute('data-sv-fx-stagger-delay', String(delay));
      el.setAttribute('data-sv-fx-stagger-state', 'settled');
      if (!item.seo && tier === 'r3') el.style.setProperty('--sv-stagger-delay', delay + 'ms');
      el.classList.add('is-sv-stagger-settled');
      state.settledCount++;
      function finish() {
        global.clearTimeout(timer);
        el.removeEventListener('animationend', finish);
        el.classList.remove('is-sv-stagger-settled');
        el.classList.add('is-sv-stagger-rest');
      }
      var timer = global.setTimeout(finish, tier === 'r3' ? delay + 270 : 240);
      el.addEventListener('animationend', finish, { once: true });
    }
    if (index < items.length) postPaint(revealNext);
  }
  if (items.length) postPaint(revealNext);
}

function mountSection(section) {
  if (!section || isForbiddenZone(section)) {
    state.shortCircuited = true;
    state.shortCircuitReason = 'FORBIDDEN_ZONE';
    return;
  }
  if (boundSections.has(section)) return;
  boundSections.add(section);

  // The SSR content stays visible. Animate only sections subsequently reached by scrolling.
  if (getTier() === 'r1' || typeof global.IntersectionObserver !== 'function') return;
  var initial = true;
  var timer = null;
  var io = new global.IntersectionObserver(function (entries) {
    var visible = entries.some(function (entry) { return entry.isIntersecting; });
    if (visible) {
      disconnect();
      if (!initial) postPaint(function () {
        var tier = getTier();
        if (tier !== 'r1') revealItems(section, tier);
      });
    }
    initial = false;
  }, { rootMargin: '0px 0px -4% 0px', threshold: 0.02 });

  function disconnect() {
    global.clearTimeout(timer);
    io.disconnect();
    state.unobservedCount++;
  }

  state.observedCount++;
  io.observe(section);
  timer = global.setTimeout(function () {
    state.failsafeTriggeredCount++;
    disconnect();
  }, FAILSAFE_MS);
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
  var sections = document.querySelectorAll('[data-sv-fx-carrier="inline:editorial-stagger"], .sv-home-bridge, .sv-journal-list, .sv-about-timeline');
  var index = 0;
  function mountNext() {
    mountSection(sections[index++]);
    if (index < sections.length) postPaint(mountNext);
  }
  if (sections.length) postPaint(mountNext);
}
function boot() {
if (isForbiddenZone(null)) {
state.shortCircuited = true;
state.shortCircuitReason = 'FORBIDDEN_PAGE';
return;
}
setTimeout(function () { registerPlugin(); }, 28);
setTimeout(mountSectionsSliced, 176);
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
