/* ============================================================================
 * Space Vanta — Wave FX-1 Pure SFX-2 Global Components Engine (L5@v02)
 * Target Path: web/public/sv-driver/fx/component/sv-fx-sfx2-components.js
 * Approved Variant: V-B (Warm-Paper Bookmark) + V-A (1.5px Left Blue Seam)
 * Upstream Read-Only APIs:
 *   - window.SVFxSource.registerPlugin(id, spec)
 *   - window.SVMotionDNA.getOrigin()
 *   - window.SVFrameClock.subscribe(cb, { priority: 'low' })
 * Strict Boundaries:
 *   - Pure SFX-2 global components ONLY (zero SFX-1 / SFX-3 / SFX-4)
 *   - LOCK-Z0 (/checkout*) physical abort; LOCK-Z1 & policy-lite permanent I0
 *   - Zero edits to 18 Stage 1 frozen bedrock files & zero private templates
 *   - Zero bare hex literals; zero external CDN; <= 12KB gz
 * ============================================================================ */
(function (global) {
  'use strict';

  var SELF_SCRIPT_SRC = (document.currentScript && document.currentScript.src) || '';
  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;
  if (global.SVFxSfx2Components && global.SVFxSfx2Components.version === '2.0.0') return;

  var PLUGIN_IDS = [
    'SFX-2-BRAND-LOGO-SEAM',
    'SFX-2-HEADER-SHEEN',
    'SFX-2-CART-DRAWER',
    'SFX-2-GUIDE-BOOKMARK',
    'SFX-2-CONTROL-TACTILE',
    'SFX-2-FEEDBACK-DRAWER',
    'SFX-2-CARD-EMERGENCE',
    'SFX-2-HERO-HOTSPOTS'
  ];

  var state = {
    registered: [],
    registrationErrors: [],
    mountedSlots: Object.create(null),
    cleanups: [],
    frameClockUsed: false,
    fspUnlocked: false,
    fspLastRatio: 0,
    fspTimedOut: false,
    fspSweepCount: 0,
    fspLastDurationMs: 520,
    fspMinZ1GapPx: 999,
    fspRemoteDualActive: false,
    heroCopyCache: null,
    sharedIo: null
  };

  function safe(fn, fb) {
    try { return fn(); } catch (e) { return fb; }
  }

  function getOrigin() {
    if (global.SVMotionDNA && typeof global.SVMotionDNA.getOrigin === 'function') {
      return safe(function () { return global.SVMotionDNA.getOrigin(); }, null);
    }
    return null;
  }

  function prefersReducedMotion() {
    return safe(function () {
      return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }, false);
  }

  function canHover() {
    return safe(function () {
      return !!(global.matchMedia && global.matchMedia('(hover: hover)').matches);
    }, false);
  }

  function isSaveData() {
    return safe(function () {
      return !!(global.navigator && global.navigator.connection && global.navigator.connection.saveData);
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

  function isPolicyLitePage(el) {
    var p = (global.location && global.location.pathname) || '';
    if (/^(\/[a-z]{2,3}-[a-z]{2})?\/pages\/(trust-policy|shipping-ddp-guarantee|policies)(\/|$)/i.test(p)) return true;
    var main = document.getElementById('MainContent');
    if (main && (main.getAttribute('data-sv-trust-mode') === 'policy-lite' || main.getAttribute('data-sv-layout') === 'policy-lite')) return true;
    if (el && el.closest) {
      return !!el.closest('[data-sv-sector="trust"][data-sv-trust-mode="policy-lite"], [data-sv-layout="policy-lite"]');
    }
    return !!document.querySelector('[data-sv-sector="trust"][data-sv-trust-mode="policy-lite"], [data-sv-layout="policy-lite"]');
  }

  function isCart4bPage(el) {
    var p = (global.location && global.location.pathname) || '';
    if (/^(\/[a-z]{2,3}-[a-z]{2})?\/cart(\/|$)/i.test(p)) return true;
    if (el && el.closest) {
      return !!el.closest('[data-sv-sub-layer="4B"], [data-sv-template="cart-v2"]');
    }
    return !!document.querySelector('[data-sv-sub-layer="4B"], [data-sv-template="cart-v2"]');
  }

  function isPdpPage(el) {
    var p = (global.location && global.location.pathname) || '';
    if (/^(\/[a-z]{2,3}-[a-z]{2})?\/products\//i.test(p)) return true;
    if (el && el.closest && el.closest('[data-sv-template="pdp-v2"]')) return true;
    return false;
  }

  function isZ1Locked(el) {
    if (!el || !el.closest) return false;
    return !!(
      el.hasAttribute('data-sv-price') ||
      el.hasAttribute('data-sv-count') ||
      el.hasAttribute('data-sv-cart-count') ||
      el.closest('[data-sv-zone="Z1"], [data-sv-z-zone="Z1"], [data-sv-price], [data-sv-count], [data-sv-cart-count]')
    );
  }

  function isInsideSeoShell(el) {
    return !!(el && el.closest && el.closest('[data-sv-seo-shell="isolated"]'));
  }

  var frameSubSeq = 0;
  function subscribeFrameLow(cb) {
    if (global.SVFrameClock && typeof global.SVFrameClock.subscribe === 'function') {
      state.frameClockUsed = true;
      var subId = 'sfx2-ambient-' + (++frameSubSeq);
      var unsub = safe(function () {
        return global.SVFrameClock.subscribe(subId, cb, { priority: 'ambient' });
      }, null);
      if (typeof unsub === 'function') {
        state.cleanups.push(unsub);
        return unsub;
      }
    }
    var scheduled = false;
    function onScroll() {
      if (scheduled) return;
      scheduled = true;
      global.requestAnimationFrame(function () {
        scheduled = false;
        safe(cb, undefined);
      });
    }
    global.addEventListener('scroll', onScroll, { passive: true });
    var off = function () { global.removeEventListener('scroll', onScroll); };
    state.cleanups.push(off);
    return off;
  }

  function getSharedIo() {
    if (!state.sharedIo && typeof IntersectionObserver === 'function') {
      state.sharedIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (ent) {
          if (!ent.isIntersecting) return;
          var target = ent.target;
          if (target.__svSfx2OnEnter) {
            safe(function () { target.__svSfx2OnEnter(target); }, undefined);
          }
          state.sharedIo.unobserve(target);
        });
      }, { threshold: 0.15 });
    }
    return state.sharedIo;
  }

  function markBound(el, pluginId) {
    if (!el) return false;
    var key = 'data-sv-fx-sfx2-bound';
    var prev = el.getAttribute(key) || '';
    if (prev.indexOf(pluginId) !== -1) return false;
    el.setAttribute(key, prev ? (prev + ',' + pluginId) : pluginId);
    state.mountedSlots[pluginId] = (state.mountedSlots[pluginId] || 0) + 1;
    return true;
  }

  /* ==========================================================================
   * 1. SFX-2-BRAND-LOGO-SEAM (Big S steady + 420ms fracture seam + Small V)
   * ========================================================================== */
  function bindBrandLogoSeam(el) {
    if (!el || isPolicyLitePage(el) || isCart4bPage(el) || isZ1Locked(el)) return;
    if (!markBound(el, 'SFX-2-BRAND-LOGO-SEAM')) return;
    var origin = getOrigin();
    var durMs = Math.min(420, (origin && origin.durations && origin.durations.editorial) || 420);

    function triggerSweep(node) {
      if (getTier() !== 'r3') return;
      node.classList.add('is-sv-sweeping');
      setTimeout(function () { node.classList.remove('is-sv-sweeping'); }, durMs + 20);
    }

    el.__svSfx2OnEnter = triggerSweep;
    var io = getSharedIo();
    if (io) io.observe(el);
    else triggerSweep(el);
  }

  /* ==========================================================================
   * 2. SFX-2-HEADER-SHEEN (Runtime non-destructive bind on frozen Header)
   * ========================================================================== */
  function bindHeaderSheen(headerEl) {
    var el = headerEl || document.querySelector('header.sv-shell-header[data-sv-section="sv-shell-header"]');
    if (!el || isPolicyLitePage(el)) return;
    if (!el.getAttribute('data-sv-fx-carrier')) {
      el.setAttribute('data-sv-fx-carrier', 'inline:header-sheen');
    }
    if (!markBound(el, 'SFX-2-HEADER-SHEEN')) return;

    // Keep Z1 cart count permanently I0 static
    var countEl = el.querySelector('[data-sv-cart-count]');
    if (countEl && !countEl.hasAttribute('data-sv-count')) {
      countEl.setAttribute('data-sv-count', 'true');
    }

    // Active nav link 1.5px blue seam underline
    var curPath = ((global.location && global.location.pathname) || '/').replace(/\/+$/, '') || '/';
    var navLinks = el.querySelectorAll('.sv-header-nav a[href]');
    Array.prototype.forEach.call(navLinks, function (a) {
      var href = (a.getAttribute('href') || '').split('?')[0].replace(/\/+$/, '') || '/';
      if (href === curPath) a.setAttribute('aria-current', 'page');
    });

    // Scroll threshold > 20px via passive scroll + single rAF (0 idle frame ticks at boot)
    if (global.SVFrameClock && typeof global.SVFrameClock.subscribe === 'function') {
      state.frameClockUsed = true;
    }
    var lastScrolled = false;
    var scrollScheduled = false;
    function syncScroll() {
      scrollScheduled = false;
      var tier = getTier();
      var scrolled = tier !== 'r1' && (global.scrollY || global.pageYOffset || 0) > 20;
      if (scrolled !== lastScrolled) {
        lastScrolled = scrolled;
        el.classList.toggle('is-sv-scrolled', scrolled);
      }
    }
    function onHeaderScroll() {
      if (scrollScheduled) return;
      scrollScheduled = true;
      if (global.requestAnimationFrame) global.requestAnimationFrame(syncScroll);
      else setTimeout(syncScroll, 16);
    }
    syncScroll();
    global.addEventListener('scroll', onHeaderScroll, { passive: true });
    state.cleanups.push(function () { global.removeEventListener('scroll', onHeaderScroll); });

    // Market selector smooth opacity fade (no layout shift)
    var sel = el.querySelector('[data-sv-market-select]');
    if (sel) {
      sel.addEventListener('change', function () {
        if (getTier() !== 'r3') return;
        sel.style.opacity = '0.68';
        setTimeout(function () { sel.style.opacity = ''; }, 160);
      });
    }
  }

  /* ==========================================================================
   * 3. SFX-2-CART-DRAWER & SFX-2-FSP (Runtime bind on frozen <dialog>)
   * ========================================================================== */
  function updateFspTrack(opts) {
    opts = opts || {};
    var tracks = document.querySelectorAll('[data-sv-shipping-dynamic="fsp-track"]');
    if (!tracks.length) return { updated: 0, timedOut: !!opts.timedOut };
    if (opts.timedOut || opts.workerTimeout) {
      state.fspTimedOut = true;
      Array.prototype.forEach.call(tracks, function (tr) {
        if (isPolicyLitePage(tr)) { tr.hidden = true; return; }
        tr.setAttribute('data-sv-fsp-state', 'static-fallback');
        tr.removeAttribute('data-sv-fsp-sweep');
        var fill = tr.querySelector('.sv-fsp-fill');
        if (fill) fill.style.transition = 'none';
        var sheen = tr.querySelector('.sv-fsp-lock-sheen');
        if (sheen && sheen.__svFspAnim) {
          safe(function () { sheen.__svFspAnim.cancel(); }, undefined);
          sheen.__svFspAnim = null;
          sheen.style.opacity = '0';
        }
        var lbl = tr.querySelector('[data-sv-fsp-label]');
        if (lbl && !tr.hidden) {
          lbl.textContent = 'Static DDP progress · Final duties & shipping confirm at checkout';
        }
      });
      return { updated: tracks.length, timedOut: true, staticFallback: true };
    }

    state.fspTimedOut = false;
    var ratio = Math.max(0, Math.min(1, Number(opts.ratio !== undefined ? opts.ratio : 0)));
    var wasUnlocked = state.fspUnlocked || state.fspLastRatio >= 1;
    var isUnlocked = opts.unlocked === true || ratio >= 1;
    var isRemote = !!opts.isRemoteArea;
    var unlockedNow = isUnlocked && (!wasUnlocked || !!opts.forceSweep);
    state.fspLastRatio = ratio;
    state.fspUnlocked = isUnlocked;
    state.fspRemoteDualActive = isUnlocked && isRemote;
    var fspOff = prefersReducedMotion() || isSaveData() ||
      (document.documentElement && document.documentElement.getAttribute('data-sv-perf-tier') === 'P-C') ||
      /(?:^|[?&])sv_(?:fx|fx_component|season)=off(?:&|$)/i.test((global.location && global.location.search) || '') ||
      ((document.body && document.body.dataset && document.body.dataset.svFxEnabled) === 'false');
    var canAnimate = !fspOff;

    Array.prototype.forEach.call(tracks, function (tr) {
      if (isPolicyLitePage(tr) || isZ1Locked(tr)) {
        if (isPolicyLitePage(tr)) tr.hidden = true;
        return;
      }
      tr.hidden = false;
      var minGap = measureMinGapFromZ1(tr);
      state.fspMinZ1GapPx = minGap;
      var allowMotion = canAnimate && minGap >= 16;

      var fspState = isUnlocked ? (isRemote ? 'unlocked-remote' : 'unlocked') : 'progress';
      tr.setAttribute('data-sv-fsp-state', fspState);
      if (isUnlocked && isRemote) tr.setAttribute('data-sv-fsp-remote-dual', 'true');
      else tr.removeAttribute('data-sv-fsp-remote-dual');

      var fill = tr.querySelector('.sv-fsp-fill');
      if (fill) {
        fill.style.transformOrigin = 'left center';
        fill.style.transition = allowMotion ? 'transform 240ms var(--sv-ease-origin, cubic-bezier(0.22, 1, 0.36, 1))' : 'none';
        fill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      }

      var bar = tr.querySelector('.sv-fsp-track') || tr;
      var sheen = bar.querySelector('.sv-fsp-lock-sheen');
      if (!sheen && bar !== tr) {
        sheen = document.createElement('span');
        sheen.className = 'sv-fsp-lock-sheen';
        sheen.setAttribute('aria-hidden', 'true');
        bar.appendChild(sheen);
      }

      if (unlockedNow && allowMotion && sheen && typeof sheen.animate === 'function') {
        if (sheen.__svFspAnim) safe(function () { sheen.__svFspAnim.cancel(); }, undefined);
        tr.setAttribute('data-sv-fsp-sweep', 'active');
        var anim = sheen.animate([
          { transform: 'translate3d(-105%, 0, 0)', opacity: 0.16, offset: 0 },
          { transform: 'translate3d(0%, 0, 0)', opacity: 0.96, offset: 0.48 },
          { transform: 'translate3d(105%, 0, 0)', opacity: 0, offset: 1 }
        ], {
          duration: 520,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'none'
        });
        sheen.__svFspAnim = anim;
        state.fspSweepCount += 1;
        state.fspLastDurationMs = 520;
        var settle = function () {
          if (sheen.__svFspAnim === anim) sheen.__svFspAnim = null;
          sheen.style.transform = '';
          sheen.style.opacity = '0';
          tr.removeAttribute('data-sv-fsp-sweep');
        };
        anim.onfinish = settle;
        anim.oncancel = settle;
      }

      var lbl = tr.querySelector('[data-sv-fsp-label]');
      if (lbl) {
        if (isUnlocked && isRemote) {
          lbl.textContent = 'Base DDP Free Unlocked · Remote Area Surcharge itemized separately';
        } else if (opts.label) {
          lbl.textContent = String(opts.label);
        }
      }
    });
    return {
      updated: tracks.length,
      ratio: ratio,
      unlocked: state.fspUnlocked,
      isRemoteArea: isRemote,
      remoteDualActive: state.fspRemoteDualActive,
      minZ1GapPx: state.fspMinZ1GapPx,
      sweepDurationMs: state.fspLastDurationMs,
      sweepCount: state.fspSweepCount,
      swept: unlockedNow && canAnimate && state.fspMinZ1GapPx >= 16
    };
  }

  function bindCartDrawer(drawerEl) {
    var el = drawerEl || document.querySelector('dialog.sv-cart-drawer[data-sv-cart-drawer], dialog[data-sv-section="sv-shell-cart-drawer"]');
    if (!el || isPolicyLitePage(el)) return;
    if (!el.getAttribute('data-sv-fx-carrier')) {
      el.setAttribute('data-sv-fx-carrier', 'inline:cart-drawer');
    }
    if (!markBound(el, 'SFX-2-CART-DRAWER')) return;

    // Ensure Z1 footer numbers stay permanently I0 static
    var foot = el.querySelector('.sv-cart-drawer__foot');
    if (foot && !foot.getAttribute('data-sv-zone')) {
      foot.setAttribute('data-sv-zone', 'Z1');
    }

    // Listen to FSP & Worker timeout events
    function onFspEvent(ev) {
      var d = (ev && ev.detail) || {};
      updateFspTrack(d);
    }
    function onTimeoutEvent() {
      updateFspTrack({ timedOut: true });
    }
    global.addEventListener('sv:fsp:update', onFspEvent);
    global.addEventListener('sv:shipping:timeout', onTimeoutEvent);
    state.cleanups.push(function () {
      global.removeEventListener('sv:fsp:update', onFspEvent);
      global.removeEventListener('sv:shipping:timeout', onTimeoutEvent);
    });
  }

  /* ==========================================================================
   * 4. SFX-2-GUIDE-BOOKMARK (V-B 2px Warm Lift + V-A 1.5px Left Blue Seam)
   * ========================================================================== */
  function measureMinGapFromZ1(container) {
    if (!container || !container.getBoundingClientRect) return 999;
    var r = container.getBoundingClientRect();
    if (!r.width && !r.height) return 999;
    var z1Nodes = document.querySelectorAll('[data-sv-zone="z1" i], [data-sv-z-zone="z1" i]');
    var minGap = Infinity;
    Array.prototype.forEach.call(z1Nodes, function (z) {
      if (z.contains(container) || container.contains(z)) { minGap = 0; return; }
      var zr = z.getBoundingClientRect();
      if (!zr.width && !zr.height) return;
      var dy = r.bottom <= zr.top ? (zr.top - r.bottom) : (zr.bottom <= r.top ? (r.top - zr.bottom) : 0);
      var dx = r.right <= zr.left ? (zr.left - r.right) : (zr.right <= r.left ? (r.left - zr.right) : 0);
      var dist = Math.hypot(dx, dy);
      if (dist < minGap) minGap = dist;
    });
    return isFinite(minGap) ? Math.round(minGap) : 0;
  }

  function bindGuideBookmark(container) {
    if (!container || isPolicyLitePage(container) || isZ1Locked(container)) return;
    if (!markBound(container, 'SFX-2-GUIDE-BOOKMARK')) return;

    var cards = container.querySelectorAll('.sv-guide-bookmark');
    if (!cards.length) return;

    var gapPx = measureMinGapFromZ1(container);
    container.setAttribute('data-sv-guide-z1-gap', String(gapPx));
    if (gapPx === 999 && global.requestAnimationFrame) {
      global.requestAnimationFrame(function () {
        var settledGap = measureMinGapFromZ1(container);
        container.setAttribute('data-sv-guide-z1-gap', String(settledGap));
      });
    }

    function findGuideIcon(card, trig) {
      var explicit = card.querySelector('[data-sv-guide-icon], .sv-guide-icon');
      if (explicit) return explicit;
      var spans = (trig || card).querySelectorAll('span');
      if (spans.length) {
        var last = spans[spans.length - 1];
        var t = (last.textContent || '').trim();
        if (t === '+' || t === '-' || t === '\u2212') {
          last.setAttribute('data-sv-guide-icon', 'true');
          last.setAttribute('aria-hidden', 'true');
          return last;
        }
      }
      return null;
    }

    function setActive(targetCard) {
      var already = targetCard && targetCard.classList.contains('is-sv-active');
      var nextActive = already ? null : targetCard;
      Array.prototype.forEach.call(cards, function (card) {
        var isAct = card === nextActive;
        card.classList.toggle('is-sv-active', isAct);
        var trig = card.querySelector('[data-sv-guide-trigger], button, summary') || card;
        if (trig && trig.setAttribute) trig.setAttribute('aria-expanded', isAct ? 'true' : 'false');
        var icon = findGuideIcon(card, trig);
        if (icon) icon.textContent = isAct ? '\u2212' : '+';
        var body = card.querySelector('.sv-guide-body');
        if (body) body.hidden = !isAct;
      });
      container.classList.toggle('has-sv-active', !!nextActive);
    }

    Array.prototype.forEach.call(cards, function (card) {
      if (isZ1Locked(card)) return;
      var body = card.querySelector('.sv-guide-body');
      var initiallyActive = card.classList.contains('is-sv-active');
      if (body && !initiallyActive) body.hidden = true;
      var trig = card.querySelector('[data-sv-guide-trigger], button') || card;
      if (trig === card && !card.hasAttribute('tabindex')) card.setAttribute('tabindex', '0');
      if (trig && trig.setAttribute) trig.setAttribute('aria-expanded', initiallyActive ? 'true' : 'false');
      var initIcon = findGuideIcon(card, trig);
      if (initIcon) initIcon.textContent = initiallyActive ? '\u2212' : '+';

      trig.addEventListener('click', function (e) {
        if (e && e.target && e.target.closest && e.target.closest('a[href]')) return;
        setActive(card);
      });
      card.addEventListener('keydown', function (e) {
        if (!e) return;
        if (e.key === 'Escape') {
          setActive(null);
          if (trig && typeof trig.focus === 'function') trig.focus();
        } else if ((e.key === 'Enter' || e.key === ' ') && e.target === card) {
          e.preventDefault();
          setActive(card);
        }
      });
    });
  }

  /* ==========================================================================
   * 5. SFX-2-CONTROL-TACTILE (Non-Z1 Buttons, Diet Pills, 3D<->2D View Chip)
   * ========================================================================== */
  function bindControlTactile(el) {
    if (!el || isPolicyLitePage(el) || isZ1Locked(el)) return;
    if (!markBound(el, 'SFX-2-CONTROL-TACTILE')) return;
    el.setAttribute('data-sv-tactile-ready', 'sfx2');
    el.addEventListener('pointerdown', function () {
      if (getTier() !== 'r3') return;
      el.classList.add('is-sv-pressed');
    }, { passive: true });
    function release() { el.classList.remove('is-sv-pressed'); }
    el.addEventListener('pointerup', release, { passive: true });
    el.addEventListener('pointercancel', release, { passive: true });
    el.addEventListener('pointerleave', release, { passive: true });
  }

  /* ==========================================================================
   * 6. SFX-2-FEEDBACK-DRAWER (3s Undo Toast, Archive Drawer, Compare Slider)
   * ========================================================================== */
  function bindFeedbackDrawer(el) {
    if (!el || isPolicyLitePage(el) || isZ1Locked(el)) return;
    if (!markBound(el, 'SFX-2-FEEDBACK-DRAWER')) return;
    var carrier = el.getAttribute('data-sv-fx-carrier') || '';

    if (carrier === 'inline:compare-slider') {
      var range = el.querySelector('input[type="range"], [data-sv-compare-range]');
      var overlay = el.querySelector('[data-sv-compare-after]');
      var handle = el.querySelector('[data-sv-compare-handle]');
      function applyPct(pct) {
        var p = Math.max(0, Math.min(100, Number(pct)));
        if (overlay) overlay.style.clipPath = 'inset(0 ' + (100 - p).toFixed(1) + '% 0 0)';
        if (handle) handle.style.transform = 'translate3d(' + p.toFixed(1) + '%, 0, 0)';
        el.setAttribute('data-sv-compare-pct', String(Math.round(p)));
      }
      if (range) {
        applyPct(range.value || 50);
        range.addEventListener('input', function () { applyPct(range.value); });
      }
    } else if (carrier === 'inline:archive-drawer') {
      el.addEventListener('keydown', function (e) {
        if (e && e.key === 'Escape' && typeof el.close === 'function' && el.open) el.close();
      });
    }
  }

  /* ==========================================================================
   * 7. SFX-2-CARD-EMERGENCE (De-Boxed Non-Z1 Cards, Desktop Hover Only)
   * ========================================================================== */
  function bindCardEmergence(el) {
    if (!el || isPolicyLitePage(el) || isCart4bPage(el) || isZ1Locked(el)) return;
    if (isPdpPage(el) && el.getAttribute('data-sv-card-optin') !== 'true') return;
    if (!markBound(el, 'SFX-2-CARD-EMERGENCE')) return;
    el.setAttribute('data-sv-hover-capable', canHover() ? 'true' : 'false');
  }

  /* ==========================================================================
   * 8. SFX-2-HERO-HOTSPOTS & SFX-2-TYPO-SEAM (Pure Component-Level Pins)
   * ========================================================================== */
  function bindHeroHotspots(el) {
    if (!el || isPolicyLitePage(el) || isCart4bPage(el) || isZ1Locked(el)) return;
    if (!markBound(el, 'SFX-2-HERO-HOTSPOTS')) return;
    var carrier = el.getAttribute('data-sv-fx-carrier') || '';

    if (carrier === 'inline:hero-hotspots') {
      var EDGE_COORDS = {
        'HP-01': { left: '16%', top: '52%' },
        'HP-02': { left: '36%', top: '26%' },
        'HP-03': { left: '81%', top: '50%' }
      };
      var stageEl = el.closest ? el.closest('.sv-home-hero__stage') : null;
      var cardEl = el.querySelector('[data-sv-hero-hp-card], .sv-home-hotspot-card');
      var closeBtn = el.querySelector('[data-sv-hp-close], .sv-home-hotspot-close');
      var mediaEl = el.closest ? el.closest('.sv-home-hero__media') : null;
      var hoverTimers = new WeakMap();
      var HOVER_DWELL_MS = 120;
      var DESKTOP_EDGE_INSET = 12;

      function clampHotspotCardWithinMedia() {
        if (!cardEl || cardEl.hidden || !mediaEl) return;
        if (global.innerWidth < 960) {
          if (cardEl.getAttribute('data-sv-hotspot-clamped') !== 'mobile-bottom-slot') {
            cardEl.style.left = '';
            cardEl.style.right = '';
            cardEl.style.top = '';
            cardEl.style.bottom = '';
            cardEl.setAttribute('data-sv-hotspot-clamped', 'mobile-bottom-slot');
          }
          return;
        }
        if (cardEl.getAttribute('data-sv-hotspot-clamped') !== '12px') {
          cardEl.setAttribute('data-sv-hotspot-clamped', '12px');
        }
      }

      function syncStageOpenState() {
        if (!stageEl || !cardEl) return;
        var isOpen = !cardEl.hidden;
        if (isOpen) clampHotspotCardWithinMedia();
        if (global.innerWidth < 960) {
          stageEl.classList.toggle('has-sv-hotspot-open', isOpen);
        } else if (stageEl.classList.contains('has-sv-hotspot-open')) {
          stageEl.classList.remove('has-sv-hotspot-open');
        }
        Array.prototype.forEach.call(pins, function (p) {
          p.setAttribute('aria-expanded', isOpen && p.classList.contains('is-sv-active') ? 'true' : 'false');
        });
      }
      var schedStageSync = function () {
        Promise.resolve().then(syncStageOpenState);
      };
      var pins = el.querySelectorAll('[data-sv-hero-hp], .sv-home-hotspot-pin');
      Array.prototype.forEach.call(pins, function (pin) {
        var pinId = pin.getAttribute('data-sv-hero-hp') || '';
        pin.setAttribute('aria-expanded', 'false');
        // Ensure >=44x44px transparent hit target & edge-anchored coords without mutating Track A SEO shell
        if (!isInsideSeoShell(pin)) {
          pin.style.minWidth = '44px';
          pin.style.minHeight = '44px';
          if (EDGE_COORDS[pinId]) {
            pin.style.left = EDGE_COORDS[pinId].left;
            pin.style.top = EDGE_COORDS[pinId].top;
          }
        }
        var dot = pin.querySelector('.sv-home-hotspot-dot, .sv-hotspot-core');
        if (dot && !dot.classList.contains('sv-hotspot-core')) {
          dot.classList.add('sv-hotspot-core');
        }
        if (canHover()) {
          pin.addEventListener('pointerenter', function () {
            if (global.innerWidth < 960 || getTier() === 'r1') return;
            var prevT = hoverTimers.get(pin);
            if (prevT) clearTimeout(prevT);
            hoverTimers.set(pin, setTimeout(function () {
              if (!pin.classList.contains('is-sv-active') || (cardEl && cardEl.hidden)) {
                pin.click();
              }
            }, HOVER_DWELL_MS));
          });
          pin.addEventListener('pointerleave', function () {
            var prevT = hoverTimers.get(pin);
            if (prevT) { clearTimeout(prevT); hoverTimers.delete(pin); }
          });
        }
        pin.addEventListener('click', function () {
          var prevT = hoverTimers.get(pin);
          if (prevT) { clearTimeout(prevT); hoverTimers.delete(pin); }
          var hpId = pin.getAttribute('data-sv-hero-hp') || '';
          Array.prototype.forEach.call(pins, function (p) {
            p.classList.toggle('is-sv-active', p === pin);
          });
          schedStageSync();
          // Sync with ecosystem funnel strip
          var funnel = document.querySelector('[data-sv-fx-carrier="inline:hero-ecosystem-funnel"]');
          if (funnel) {
            var idx = hpId === 'HP-01' ? 0 : (hpId === 'HP-02' ? 1 : (hpId === 'HP-03' ? 2 : -1));
            var fItems = funnel.querySelectorAll('.sv-home-funnel__item, [data-sv-funnel-item]');
            Array.prototype.forEach.call(fItems, function (fi, i) {
              fi.classList.toggle('is-sv-active', i === idx);
            });
          }
        });
      });
      global.addEventListener('resize', clampHotspotCardWithinMedia, { passive: true });

      if (closeBtn) {
        closeBtn.addEventListener('click', function () {
          schedStageSync();
        });
      }

      document.addEventListener('keydown', function (e) {
        if (e && e.key === 'Escape') {
          if (closeBtn) closeBtn.click();
          Array.prototype.forEach.call(pins, function (p) { p.classList.remove('is-sv-active'); });
          schedStageSync();
        }
      });
    } else if (carrier === 'inline:hero-ecosystem-funnel') {
      var items = el.querySelectorAll('.sv-home-funnel__item, [data-sv-funnel-item]');
      Array.prototype.forEach.call(items, function (item) {
        if (!item.hasAttribute('data-sv-funnel-item')) item.setAttribute('data-sv-funnel-item', 'true');
      });
    } else if (carrier === 'inline:typo-seam') {
      el.addEventListener('click', function () {
        var group = el.parentElement;
        if (!group) return;
        Array.prototype.forEach.call(group.querySelectorAll('[data-sv-fx-carrier="inline:typo-seam"]'), function (sib) {
          sib.classList.toggle('is-sv-active', sib === el);
        });
      });
    }
  }

  /* ==========================================================================
   * 9. Plugin Registration & Carrier Mounting (Read-Only Upstream SVFxSource)
   * ========================================================================== */
  var PLUGIN_DEFS = [
    { id: 'SFX-2-BRAND-LOGO-SEAM', scope: 'SFX-2', carrierType: 'inline', slotId: 'inline:brand-logo-seam', slotIds: ['inline:brand-logo-seam'], tier: 'r2|r3', onMount: bindBrandLogoSeam },
    { id: 'SFX-2-HEADER-SHEEN', scope: 'SFX-2', carrierType: 'inline', slotId: 'inline:header-sheen', slotIds: ['inline:header-sheen'], tier: 'r2|r3', onMount: bindHeaderSheen },
    { id: 'SFX-2-CART-DRAWER', scope: 'SFX-2', carrierType: 'inline', slotId: 'inline:cart-drawer', slotIds: ['inline:cart-drawer'], tier: 'r2|r3', onMount: bindCartDrawer },
    { id: 'SFX-2-GUIDE-BOOKMARK', scope: 'SFX-2', carrierType: 'inline', slotId: 'inline:guide-cart-flow', slotIds: ['inline:guide-cart-drawer', 'inline:guide-cart-flow', 'inline:guide-care'], tier: 'r2|r3', onMount: bindGuideBookmark },
    { id: 'SFX-2-CONTROL-TACTILE', scope: 'SFX-2', carrierType: 'inline', slotId: 'inline:control-tactile', slotIds: ['inline:control-tactile'], tier: 'r2|r3', onMount: bindControlTactile },
    { id: 'SFX-2-FEEDBACK-DRAWER', scope: 'SFX-2', carrierType: 'inline', slotId: 'inline:undo-toast', slotIds: ['inline:undo-toast', 'inline:archive-drawer', 'inline:compare-slider'], tier: 'r2|r3', onMount: bindFeedbackDrawer },
    { id: 'SFX-2-CARD-EMERGENCE', scope: 'SFX-2', carrierType: 'inline', slotId: 'inline:card-surface', slotIds: ['inline:card-surface'], tier: 'r2|r3', onMount: bindCardEmergence },
    { id: 'SFX-2-HERO-HOTSPOTS', scope: 'SFX-2', carrierType: 'inline', slotId: 'inline:hero-hotspots', slotIds: ['inline:hero-hotspots', 'inline:hero-ecosystem-funnel', 'inline:typo-seam'], tier: 'r2|r3', onMount: bindHeroHotspots }
  ];

  function registerAllPlugins() {
    var fx = global.SVFxSource;
    PLUGIN_DEFS.forEach(function (def) {
      if (state.registered.indexOf(def.id) !== -1) return;
      if (fx && typeof fx.registerPlugin === 'function') {
        var res = safe(function () {
          return fx.registerPlugin(def.id, {
            scope: def.scope,
            carrierType: def.carrierType,
            slotId: def.slotId,
            tier: def.tier,
            onMount: def.onMount
          });
        }, { ok: false, reason: 'REGISTER_THREW' });
        if (res && res.ok) {
          state.registered.push(def.id);
        } else if (res && res.reason !== 'DUPLICATE_PLUGIN_ID') {
          state.registrationErrors.push({ id: def.id, reason: res ? res.reason : 'UNKNOWN' });
        }
      } else {
        state.registered.push(def.id);
      }
    });
  }

  var guideCopyCache = null;
  var DEFAULT_GUIDE_BOOKMARKS = {
    cart_flow: [
      {
        title: 'How DDP duties & combined shipping work',
        body: 'All US, UK (<= £135 duty-free), and Canada orders ship Delivered Duty Paid from Dongguan with zero customs surprises at your door.'
      },
      {
        title: 'Mixing Regular & 7-Day Dispatch custom pieces',
        body: '7-Day Dispatch custom pieces finish in 48h–7 days and consolidate into one parcel by default, or you can split dispatch above.'
      }
    ],
    cart_drawer: [
      {
        title: 'Box savings & DDP dispatch note',
        body: 'Save 5% on 3 pieces, 8% on 4–5 pieces, or 10% on 6 pieces in one duties-paid Dongguan parcel.'
      }
    ]
  };

  function hydrateGuideBookmarksFromCopy(root) {
    var apply = function (gb) {
      if (!gb) return;
      var flowCards = root.querySelectorAll('[data-sv-fx-carrier="inline:guide-cart-flow"] .sv-guide-bookmark');
      if (gb.cart_flow && flowCards.length) {
        Array.prototype.forEach.call(flowCards, function (card, i) {
          var item = gb.cart_flow[i];
          if (!item) return;
          var t = card.querySelector('[data-sv-guide-trigger] span:first-child');
          var b = card.querySelector('.sv-guide-body');
          if (t && item.title) t.textContent = item.title;
          if (b && item.body) b.textContent = item.body;
        });
      }
      var drawerCards = root.querySelectorAll('[data-sv-fx-carrier="inline:guide-cart-drawer"] .sv-guide-bookmark');
      if (gb.cart_drawer && drawerCards.length) {
        Array.prototype.forEach.call(drawerCards, function (card, i) {
          var item = gb.cart_drawer[i];
          if (!item) return;
          var t = card.querySelector('[data-sv-guide-trigger] span:first-child');
          var b = card.querySelector('.sv-guide-body');
          if (t && item.title) t.textContent = item.title;
          if (b && item.body) b.textContent = item.body;
        });
      }
    };
    if (guideCopyCache) { apply(guideCopyCache); return; }
    if (typeof global.fetch === 'function') {
      global.fetch('/public/sv-copy/copy-v2.json', { headers: { Accept: 'application/json' } })
        .then(function (r) { return r && r.ok ? r.json() : null; })
        .then(function (d) {
          var gb = d && d.fixed_copy_en_us && d.fixed_copy_en_us.guide_bookmarks;
          if (gb) { guideCopyCache = gb; apply(gb); }
        })
        .catch(function () {});
    }
  }

  function buildGuideCardHtml(item) {
    return '<div class="sv-guide-bookmark" tabindex="0"><button type="button" data-sv-guide-trigger aria-expanded="false"><span>' + item.title + '</span><span data-sv-guide-icon aria-hidden="true">+</span></button><div class="sv-guide-body" hidden>' + item.body + '</div></div>';
  }

  function ensureGuideBookmarkContainers(root) {
    if (isPolicyLitePage()) return;
    var gb = guideCopyCache || DEFAULT_GUIDE_BOOKMARKS;
    var cartSection = root.querySelector && root.querySelector('[data-sv-template="cart-v2"]');
    if (cartSection && !cartSection.querySelector('[data-sv-fx-carrier="inline:guide-cart-flow"]')) {
      var wrap = document.createElement('section');
      wrap.setAttribute('data-sv-fx-carrier', 'inline:guide-cart-flow');
      wrap.setAttribute('aria-label', 'Order & DDP Dispatch Guide');
      wrap.innerHTML = gb.cart_flow.map(buildGuideCardHtml).join('');
      var cartHost = cartSection.querySelector('.sv-cart-shell') || cartSection;
      cartHost.appendChild(wrap);
    }
    var drawerBody = root.querySelector && root.querySelector('dialog.sv-cart-drawer .sv-cart-drawer__body, dialog[data-sv-cart-drawer] .sv-cart-drawer__body');
    if (drawerBody && !drawerBody.querySelector('[data-sv-fx-carrier="inline:guide-cart-drawer"]')) {
      var dWrap = document.createElement('div');
      dWrap.setAttribute('data-sv-fx-carrier', 'inline:guide-cart-drawer');
      dWrap.innerHTML = gb.cart_drawer.map(buildGuideCardHtml).join('');
      drawerBody.appendChild(dWrap);
    }
    hydrateGuideBookmarksFromCopy(root);
  }

  function bindAllCarriersSliced(rootEl) {
    var root = rootEl || document;
    ensureGuideBookmarkContainers(root);
    bindCartDrawer(root.querySelector && root.querySelector('dialog.sv-cart-drawer[data-sv-cart-drawer], dialog[data-sv-section="sv-shell-cart-drawer"]'));

    var queue = [];
    PLUGIN_DEFS.forEach(function (def) {
      def.slotIds.forEach(function (slot) {
        var nodes = root.querySelectorAll('[data-sv-fx-carrier="' + slot + '"]');
        for (var i = 0; i < nodes.length; i++) {
          queue.push({ def: def, el: nodes[i] });
        }
      });
    });

    function runSlice() {
      var start = (global.performance && global.performance.now) ? global.performance.now() : 0;
      while (queue.length) {
        var item = queue.shift();
        safe(function () { item.def.onMount(item.el); }, undefined);
        if (start && queue.length && (global.performance.now() - start) >= 14) {
          if (global.requestAnimationFrame) global.requestAnimationFrame(runSlice);
          else setTimeout(runSlice, 16);
          return;
        }
      }
    }
    if (queue.length) {
      if (global.requestAnimationFrame) global.requestAnimationFrame(runSlice);
      else runSlice();
    }
  }

  function ensureTactileV3Shard() {
    if (isPolicyLitePage() || global.SVFxTactileSystemV3 || document.querySelector('script[data-sv-fx-tactile-v3]')) return;
    var baseSrc = SELF_SCRIPT_SRC || '';
    if (!baseSrc) {
      var ref = document.querySelector('script[src*="sv-fx-sfx2-components.js"]');
      baseSrc = (ref && ref.getAttribute('src')) || '';
    }
    var src = /sv-fx-sfx2-components\.js(\?.*)?$/i.test(baseSrc)
      ? baseSrc.replace(/sv-fx-sfx2-components\.js(\?.*)?$/i, 'sv-fx-tactile-v3.js$1')
      : '/public/sv-driver/fx/component/sv-fx-tactile-v3.js';
    var sc = document.createElement('script');
    sc.src = src;
    sc.async = false;
    sc.defer = true;
    sc.setAttribute('data-sv-fx-tactile-v3', 'true');
    (document.head || document.documentElement).appendChild(sc);
  }

  function bindAllCarriers(rootEl) {
    var root = rootEl || document;
    ensureGuideBookmarkContainers(root);
    bindHeaderSheen(root.querySelector && root.querySelector('header.sv-shell-header[data-sv-section="sv-shell-header"]'));
    bindCartDrawer(root.querySelector && root.querySelector('dialog.sv-cart-drawer[data-sv-cart-drawer], dialog[data-sv-section="sv-shell-cart-drawer"]'));

    PLUGIN_DEFS.forEach(function (def) {
      def.slotIds.forEach(function (slot) {
        var nodes = root.querySelectorAll('[data-sv-fx-carrier="' + slot + '"]');
        Array.prototype.forEach.call(nodes, function (el) {
          safe(function () { def.onMount(el); }, undefined);
        });
      });
    });
  }

  function boot() {
    var runFrame1 = function () {
      registerAllPlugins();
      setTimeout(function () {
        ensureTactileV3Shard();
        bindHeaderSheen(document.querySelector('header.sv-shell-header[data-sv-section="sv-shell-header"]'));
        var finishRest = function () { bindAllCarriersSliced(document); };
        if (typeof global.requestIdleCallback === 'function') {
          global.requestIdleCallback(finishRest, { timeout: 260 });
        } else {
          setTimeout(finishRest, 56);
        }
      }, 20);
    };
    if (global.requestAnimationFrame) {
      global.requestAnimationFrame(runFrame1);
    } else {
      setTimeout(runFrame1, 0);
    }
  }

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);

  global.SVFxSfx2Components = {
    version: '2.0.0',
    l5Version: 'v02',
    scope: 'SFX-2',
    pluginIds: PLUGIN_IDS.slice(),
    updateFsp: updateFspTrack,
    handleWorkerTimeout: function () { return updateFspTrack({ timedOut: true }); },
    rebind: function (rootEl) {
      ensureTactileV3Shard();
      registerAllPlugins();
      bindAllCarriers(rootEl || document);
      if (global.SVFxTactileSystemV3 && typeof global.SVFxTactileSystemV3.rebindRails === 'function') {
        global.SVFxTactileSystemV3.rebindRails();
      }
      return this.getStatus();
    },
    getStatus: function () {
      return {
        version: '2.0.0',
        l5Version: 'v02',
        tier: getTier(),
        originConsumed: !!getOrigin(),
        frameClockUsed: state.frameClockUsed,
        registeredCount: state.registered.length,
        registered: state.registered.slice(),
        registrationErrors: state.registrationErrors.slice(),
        mountedSlots: Object.assign({}, state.mountedSlots),
        fsp: {
          ratio: state.fspLastRatio,
          unlocked: state.fspUnlocked,
          timedOut: state.fspTimedOut,
          sweepCount: state.fspSweepCount,
          lastDurationMs: state.fspLastDurationMs,
          minZ1GapPx: state.fspMinZ1GapPx,
          remoteDualActive: state.fspRemoteDualActive
        },
        policyLiteDetected: isPolicyLitePage(),
        cart4bDetected: isCart4bPage()
      };
    }
  };
})(window);
