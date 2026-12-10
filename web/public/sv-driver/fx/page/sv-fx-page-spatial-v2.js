/* ============================================================================
 * Space Vanta — Wave FX-2 Page-Level 3D & 2D Workbench Depth Engine
 * Target Path: web/public/sv-driver/fx/page/sv-fx-page-spatial-v2.js
 * Plugins Registered via SVFxSource.registerPlugin():
 *   - SFX-4-HERO-GLASS (Homepage Hero 4-layer optical depth + SVFrameClock yield)
 *   - SFX-4-SPATIAL-CARD-PLANE (Desktop hover <= 3deg optical tilt + warm sheen)
 *   - SFX-4-CRAFT-LAYERS-PORTAL (Zero-WebGL CSS 3D 3-layer exploded viewport)
 *   - SFX-4-WORKBENCH-2D-DEPTH (2D fallback 2.5D sliding seam, lift, pop, breathe)
 * Hard Redlines:
 *   - Zero WebGL contexts created (maxContexts <= 1)
 *   - Zero edits to sv-fx-source-core.js, 18 frozen files, or Bundle target files
 *   - Physical short-circuit on /checkout* (LOCK-Z0), policy-lite, trust components
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;
  if (global.SVFxPageSpatialV2 && global.SVFxPageSpatialV2.version === '2.0.0') return;

  var state = {
    registered: [],
    opticalRim: { mounted: false, quarantined: false, bandsCount: 0, triggersCount: 0, opticalOverlayOnProductImgCount: 0, activeBeaconAnimations: 0, lastTriggeredSource: '' },
    heroGlass: { mounted: false, active: false, idlePaused: false, yieldedTo3d: false, lastRx: 0, lastRy: 0, lastScrollY: 0 },
    spatialCards: { boundCount: 0, excludedCount: 0, activeTiltCount: 0 },
    craftPortal: { mountedTrigger: false, open: false, openCount: 0, activeLayer: 0, locale: 'en-us', arbiterGranted: false, canonicalIntact: true, savedScrollY: 0 },
    workbench2d: { mounted: false, mode: 'unmounted', activeSlotIdx: 0, popCount: 0, transitionCount: 0, z1GapPx: 0 }
  };

  function safe(fn, fb) {
    try { return fn(); } catch (e) { return fb; }
  }

  function isSwitchDisabled() {
    return safe(function () {
      var ds = (document.body && document.body.dataset) || {};
      if (ds.svFxEnabled === 'false' || ds.svFxPage === 'false') return true;
      var q = (global.location && global.location.search) || '';
      if (/(?:^|[?&])sv_(?:fx|fx_page|page|season)=off(?:&|$)/i.test(q)) return true;
      return false;
    }, false);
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

  function canHover() {
    return safe(function () {
      return !!(global.matchMedia && global.matchMedia('(hover: hover)').matches);
    }, false);
  }

  function isL2BreakerActive() {
    return document.documentElement && document.documentElement.getAttribute('data-sv-breaker-state') === 'L2-fallback-2d';
  }

  function resolveTier() {
    if (prefersReducedMotion() || isSaveData() || isL2BreakerActive()) return 'r1';
    if (global.SVFxSource && typeof global.SVFxSource.getTier === 'function') {
      return String(global.SVFxSource.getTier() || 'r2').toLowerCase();
    }
    return String((document.documentElement && document.documentElement.getAttribute('data-sv-fx-tier')) || 'r2').toLowerCase();
  }

  function isPolicyLiteOrExcludedPage() {
    var p = (global.location && global.location.pathname) || '';
    if (/^(\/[a-z]{2,3}-[a-z]{2})?\/(checkout|pages\/(trust-policy|shipping-ddp-guarantee|policies))(\/|$)/i.test(p)) {
      return true;
    }
    var main = document.getElementById('MainContent');
    if (main) {
      var tm = main.getAttribute('data-sv-trust-mode');
      var ly = main.getAttribute('data-sv-layout');
      if (tm === 'policy-lite' || ly === 'policy-lite') return true;
    }
    return false;
  }

  function isExcludedElement(el) {
    if (!el || !el.closest) return true;
    if (el.closest('[data-sv-zone="Z1"], [data-sv-z-zone="Z1"], [data-sv-trust-component="true"], [data-sv-trust-mode="policy-lite"], [data-sv-layout="policy-lite"], [data-sv-sub-layer="4A"], [data-sv-sub-layer="4B"], [data-sv-template="pdp-v2"], [data-sv-template="cart-v2"]')) {
      return true;
    }
    return false;
  }

  function isCanadaLocale() {
    var p = (global.location && global.location.pathname) || '';
    if (/^\/en-ca(\/|$)/i.test(p)) return true;
    var iso = (document.documentElement && document.documentElement.getAttribute('lang')) || '';
    if (/^en-ca$/i.test(iso)) return true;
    var s = global.SVEcoStore || (global.SpaceVanta && global.SpaceVanta.ecoStore);
    if (s && typeof s.getState === 'function') {
      return String(s.getState().market || '').toLowerCase() === 'en-ca';
    }
    return false;
  }

  function is3DStageBusy() {
    if (global.SVFrameClock && typeof global.SVFrameClock.getStats === 'function') {
      var st = safe(function () { return global.SVFrameClock.getStats(); }, null);
      if (st && st.interactionActive) return true;
    }
    return !!document.querySelector('.sv-ascension-layer[data-sv-asc-open="true"]');
  }

  function measureMinGapFromZ1(el) {
    if (!el || !el.getBoundingClientRect) return 0;
    var r = el.getBoundingClientRect();
    if (!r.width && !r.height) return 0;
    var z1s = document.querySelectorAll('[data-sv-zone="Z1"], [data-sv-z-zone="Z1"]');
    var minGap = Infinity;
    Array.prototype.forEach.call(z1s, function (z) {
      if (z.contains(el) || el.contains(z)) { minGap = 0; return; }
      if (global.getComputedStyle && global.getComputedStyle(z).position === 'fixed') return;
      var zr = z.getBoundingClientRect();
      if (!zr.width && !zr.height) return;
      var dy = r.bottom <= zr.top ? (zr.top - r.bottom) : (zr.bottom <= r.top ? (r.top - zr.bottom) : 0);
      var dx = r.right <= zr.left ? (zr.left - r.right) : (zr.right <= r.left ? (r.left - zr.right) : 0);
      var d = Math.hypot(dx, dy);
      if (d < minGap) minGap = d;
    });
    return isFinite(minGap) ? Math.round(minGap) : 24;
  }

  var layoutEpoch = 0;
  var epochListenersBound = false;
  function ensureLayoutEpochListeners() {
    if (epochListenersBound) return;
    epochListenersBound = true;
    var bump = function () { layoutEpoch++; };
    global.addEventListener('scroll', bump, { passive: true });
    global.addEventListener('resize', bump, { passive: true });
  }

  /* ==========================================================================
   * 1. SFX-4-HERO-GLASS (Homepage Hero 4-Layer Optical Depth)
   * ========================================================================== */
  function mountHeroGlass(stageEl) {
    var stage = stageEl || document.querySelector('[data-sv-template="home-v2"] .sv-home-hero__stage');
    if (!stage || isPolicyLiteOrExcludedPage() || stage.getAttribute('data-sv-hero-glass-bound') === 'true') return;
    stage.setAttribute('data-sv-hero-glass-bound', 'true');
    state.heroGlass.mounted = true;
    ensureLayoutEpochListeners();

    var tier = resolveTier();
    if (tier !== 'r3') {
      stage.setAttribute('data-sv-hero-glass-settled', 'true');
      return;
    }

    stage.setAttribute('data-sv-hero-glass-active', 'true');
    state.heroGlass.active = true;

    var targetRx = 0, targetRy = 0, targetTx = 0, targetTy = 0, targetScroll = 0;
    var curRx = 0, curRy = 0, curTx = 0, curTy = 0, curScroll = 0;
    var idleTimer = null;
    var clockId = 'sfx4-hero-glass';
    var cachedRect = null;
    var cachedRectEpoch = -1;

    function getStageRect() {
      if (!cachedRect || cachedRectEpoch !== layoutEpoch) {
        cachedRect = stage.getBoundingClientRect();
        cachedRectEpoch = layoutEpoch;
      }
      return cachedRect;
    }

    var lastAppliedSig = '';
    function applyVars() {
      var rxS = curRx.toFixed(2);
      var ryS = curRy.toFixed(2);
      var txS = curTx.toFixed(2);
      var tyS = curTy.toFixed(2);
      var scS = curScroll.toFixed(2);
      var sig = rxS + '|' + ryS + '|' + txS + '|' + tyS + '|' + scS;
      if (sig === lastAppliedSig) return;
      lastAppliedSig = sig;
      stage.style.setProperty('--sv-hg-rx', rxS + 'deg');
      stage.style.setProperty('--sv-hg-ry', ryS + 'deg');
      stage.style.setProperty('--sv-hg-tx', txS + 'px');
      stage.style.setProperty('--sv-hg-ty', tyS + 'px');
      stage.style.setProperty('--sv-hg-scroll-y', scS + 'px');
      state.heroGlass.lastRx = Number(rxS);
      state.heroGlass.lastRy = Number(ryS);
      state.heroGlass.lastScrollY = Number(scS);
    }

    function onClockTick() {
      if (is3DStageBusy()) {
        state.heroGlass.yieldedTo3d = true;
        return;
      }
      curRx += (targetRx - curRx) * 0.18;
      curRy += (targetRy - curRy) * 0.18;
      curTx += (targetTx - curTx) * 0.18;
      curTy += (targetTy - curTy) * 0.18;
      curScroll += (targetScroll - curScroll) * 0.22;
      applyVars();
    }

    function pokeClock() {
      state.heroGlass.idlePaused = false;
      stage.removeAttribute('data-sv-hero-glass-settled');
      if (global.SVFrameClock && typeof global.SVFrameClock.subscribe === 'function') {
        global.SVFrameClock.subscribe(clockId, onClockTick, { priority: 'ambient' });
        global.SVFrameClock.poke();
      } else {
        curRx = targetRx; curRy = targetRy; curTx = targetTx; curTy = targetTy; curScroll = targetScroll;
        applyVars();
      }
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(function () {
        state.heroGlass.idlePaused = true;
        if (global.SVFrameClock && typeof global.SVFrameClock.unsubscribe === 'function') {
          global.SVFrameClock.unsubscribe(clockId);
        }
      }, 460);
    }

    if (canHover()) {
      stage.addEventListener('pointerenter', function () {
        cachedRect = stage.getBoundingClientRect();
        cachedRectEpoch = layoutEpoch;
      }, { passive: true });

      stage.addEventListener('pointermove', function (e) {
        if (resolveTier() !== 'r3' || is3DStageBusy()) return;
        if (e.target && e.target.closest && e.target.closest('button, a, [data-sv-hero-hp], [data-sv-hero-hp-card]')) return;
        var rect = getStageRect();
        if (!rect.width || !rect.height) return;
        var nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        var ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        targetRy = Math.max(-2.5, Math.min(2.5, nx * 2.4));
        targetRx = Math.max(-2.5, Math.min(2.5, -ny * 2.0));
        targetTx = Math.max(-8, Math.min(8, nx * 7));
        targetTy = Math.max(-8, Math.min(8, ny * 6));
        pokeClock();
      }, { passive: true });

      stage.addEventListener('pointerleave', function () {
        cachedRect = null;
        targetRx = 0; targetRy = 0; targetTx = 0; targetTy = 0;
        curRx = 0; curRy = 0; curTx = 0; curTy = 0;
        applyVars();
        stage.setAttribute('data-sv-hero-glass-settled', 'true');
      }, { passive: true });
    }

    global.addEventListener('scroll', function () {
      if (resolveTier() !== 'r3' || is3DStageBusy()) return;
      var sy = Math.min(480, Math.max(0, global.scrollY || 0));
      var nextScroll = Math.max(-16, Math.min(16, (sy / 480) * 14));
      if (Math.abs(nextScroll - curScroll) < 0.05) return;
      targetScroll = nextScroll;
      curScroll = nextScroll;
      applyVars();
    }, { passive: true });
  }

  /* ==========================================================================
   * 2. SFX-4-SPATIAL-CARD-PLANE (Desktop Hover Optical Tilt <= 3deg + Warm Sheen)
   * ========================================================================== */
  function mountSpatialCards(root) {
    if (isPolicyLiteOrExcludedPage() || resolveTier() !== 'r3' || !canHover()) return;
    ensureLayoutEpochListeners();
    var candidates = (root || document).querySelectorAll(
      '.sv-home-funnel__item, .sv-editorial-figure, .sv-journal-card, [data-sv-fx-carrier="inline:spatial-card-plane"]'
    );
    Array.prototype.forEach.call(candidates, function (card) {
      if (isExcludedElement(card)) {
        state.spatialCards.excludedCount++;
        return;
      }
      if (card.getAttribute('data-sv-fx-spatial-card') === 'true') return;
      card.setAttribute('data-sv-fx-spatial-card', 'true');
      state.spatialCards.boundCount++;

      var cardRect = null;
      var cardEpoch = -1;
      var rafPending = false;
      var nextRx = 0;
      var nextRy = 0;

      card.addEventListener('pointerenter', function () {
        cardRect = card.getBoundingClientRect();
        cardEpoch = layoutEpoch;
      }, { passive: true });

      card.addEventListener('pointermove', function (e) {
        if (resolveTier() !== 'r3' || is3DStageBusy()) return;
        if (!cardRect || cardEpoch !== layoutEpoch) {
          cardRect = card.getBoundingClientRect();
          cardEpoch = layoutEpoch;
        }
        if (!cardRect.width || !cardRect.height) return;
        var nx = ((e.clientX - cardRect.left) / cardRect.width) * 2 - 1;
        var ny = ((e.clientY - cardRect.top) / cardRect.height) * 2 - 1;
        nextRy = Math.max(-3, Math.min(3, nx * 2.8));
        nextRx = Math.max(-3, Math.min(3, -ny * 2.8));
        if (!rafPending) {
          rafPending = true;
          global.requestAnimationFrame(function () {
            rafPending = false;
            card.style.setProperty('--sv-card-rx', nextRx.toFixed(2) + 'deg');
            card.style.setProperty('--sv-card-ry', nextRy.toFixed(2) + 'deg');
            if (!card.classList.contains('is-sv-card-tilting')) {
              card.classList.add('is-sv-card-tilting');
              state.spatialCards.activeTiltCount++;
            }
          });
        }
      }, { passive: true });

      card.addEventListener('pointerleave', function () {
        cardRect = null;
        rafPending = false;
        card.classList.remove('is-sv-card-tilting');
        card.style.removeProperty('--sv-card-rx');
        card.style.removeProperty('--sv-card-ry');
        card.style.transform = 'none';
      }, { passive: true });
    });
  }

  /* ==========================================================================
   * 3. SFX-4-CRAFT-LAYERS-PORTAL (Zero-WebGL CSS 3D 3-Layer Exploded Viewport)
   * ========================================================================== */
  var portalBackdrop = null;
  var portalTriggerEl = null;

  function getCraftLayersCopy(isCa) {
    if (isCa) {
      return {
        eyebrow: 'DONGGUAN CRAFT & SHIPPING ARCHITECTURE · CANADA',
        title: 'Three-Layer Vessel & Compliance Inspection',
        layers: [
          { badge: 'LAYER 01 · PROTECTION', title: 'Shock-Tested Vessel Pack', desc: 'Molded protective sleeves and shock-tested corrugated inserts verified at our Dongguan craft bench.' },
          { badge: 'LAYER 02 · COMPLIANCE', title: 'Dongguan Craft & Food-Contact Label', desc: 'Hand-applied English care, material grade, and food-contact safety label for Canada customs.' },
          { badge: 'LAYER 03 · VERIFICATION', title: 'CNAS / PONY Lot Seal', desc: 'Tamper-evident lot seal traceable directly to independent CNAS & PONY material lab certificates.' }
        ]
      };
    }
    return {
      eyebrow: 'DONGGUAN QUALITY-CONTROL ARCHITECTURE · US & UK',
      title: 'Three-Layer Packaging & Compliance Inspection',
      layers: [
        { badge: 'LAYER 01 · ORIGIN SEAL', title: 'Original Sealed Pack', desc: 'Factory-sealed roast bags, clean-label staples, and stoneware vessels received directly at our Dongguan bench.' },
        { badge: 'LAYER 02 · OVER-LABEL', title: 'Dongguan English Compliance Over-Label', desc: 'Hand-applied English nutrition, ingredient, allergen, and handling compliance label verified per destination.' },
        { badge: 'LAYER 03 · VERIFICATION', title: 'CNAS / PONY Lot Seal', desc: 'Batch-tracked CNAS & PONY safety seal linking every consolidated duties-paid parcel to its open lab report.' }
      ]
    };
  }

  function closeCraftPortal(fromPopstate) {
    if (!state.craftPortal.open) return;
    state.craftPortal.open = false;
    if (portalBackdrop && portalBackdrop.parentNode) {
      portalBackdrop.parentNode.removeChild(portalBackdrop);
    }
    portalBackdrop = null;

    if (global.SVElevationArbiter && typeof global.SVElevationArbiter.releaseElevation === 'function') {
      safe(function () { global.SVElevationArbiter.releaseElevation('elevated-fx-carrier'); }, undefined);
    }

    if (!fromPopstate && global.history && global.history.state && global.history.state.svCraftPortal) {
      safe(function () { global.history.back(); }, undefined);
    }

    if (typeof state.craftPortal.savedScrollY === 'number') {
      safe(function () { global.scrollTo(0, state.craftPortal.savedScrollY); }, undefined);
    }
    if (portalTriggerEl && typeof portalTriggerEl.focus === 'function') {
      safe(function () { portalTriggerEl.focus(); }, undefined);
    }
  }

  function openCraftPortal(triggerEl) {
    if (isPolicyLiteOrExcludedPage() || state.craftPortal.open) return false;
    portalTriggerEl = triggerEl || portalTriggerEl;
    state.craftPortal.savedScrollY = global.scrollY || 0;

    var canonBefore = (document.querySelector('link[rel="canonical"]') || {}).getAttribute ? document.querySelector('link[rel="canonical"]').getAttribute('href') : '';
    var pathBefore = (global.location && global.location.pathname) || '';

    var granted = true;
    if (global.SVElevationArbiter && typeof global.SVElevationArbiter.requestElevation === 'function') {
      var res = safe(function () {
        return global.SVElevationArbiter.requestElevation('elevated-fx-carrier', { id: 'SFX-4-CRAFT-LAYERS-PORTAL' });
      }, { ok: true });
      granted = !!(res && (res.ok || res.granted !== false));
    }
    state.craftPortal.arbiterGranted = granted;
    if (!granted) return false;

    /* Push shallow hash state WITHOUT changing location.pathname or canonical */
    safe(function () {
      if (global.history && typeof global.history.pushState === 'function') {
        global.history.pushState(
          { svCraftPortal: true },
          '',
          ((global.location && global.location.pathname) || '/') + ((global.location && global.location.search) || '') + '#craft-layers'
        );
      }
      if (global.SVSeoSentinelV25 && typeof global.SVSeoSentinelV25.lockCanonicalAndHreflang === 'function') {
        global.SVSeoSentinelV25.lockCanonicalAndHreflang();
      }
    }, undefined);

    var canonAfter = (document.querySelector('link[rel="canonical"]') || {}).getAttribute ? document.querySelector('link[rel="canonical"]').getAttribute('href') : '';
    var pathAfter = (global.location && global.location.pathname) || '';
    state.craftPortal.canonicalIntact = (canonBefore === canonAfter) && (pathBefore === pathAfter);

    var isCa = isCanadaLocale();
    state.craftPortal.locale = isCa ? 'en-ca' : 'en-us';
    var copy = getCraftLayersCopy(isCa);
    var tier = resolveTier();

    var backdrop = document.createElement('div');
    backdrop.className = 'sv-craft-portal-backdrop';
    backdrop.setAttribute('data-sv-craft-portal', 'open');
    backdrop.setAttribute('data-sv-craft-locale', state.craftPortal.locale);
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', copy.title);

    var platesHtml = copy.layers.map(function (l, idx) {
      return (
        '<button type="button" class="sv-craft-layer-plate' + (idx === 1 ? ' is-active' : '') + '" data-sv-layer-idx="' + idx + '">' +
          '<span class="sv-craft-layer-badge">' + l.badge + '</span>' +
          '<h3>' + l.title + '</h3>' +
          '<p>' + l.desc + '</p>' +
        '</button>'
      );
    }).join('');

    var tabsHtml = copy.layers.map(function (l, idx) {
      return '<button type="button" class="sv-craft-portal-tab' + (idx === 1 ? ' is-active' : '') + '" data-sv-layer-tab="' + idx + '">0' + (idx + 1) + ' · ' + l.title + '</button>';
    }).join('');

    var closeLabel = ((global.innerWidth || 1024) <= 767) ? 'Close' : 'Close (Esc)';
    backdrop.innerHTML =
      '<div class="sv-craft-portal-dialog">' +
        '<div class="sv-craft-portal-head">' +
          '<div><p class="sv-eyebrow" style="margin:0;">' + copy.eyebrow + '</p><h2>' + copy.title + '</h2></div>' +
          '<button type="button" class="sv-craft-portal-close" data-sv-craft-portal-close>' + closeLabel + '</button>' +
        '</div>' +
        '<div class="sv-craft-portal-stage" data-sv-craft-stage>' +
          '<div class="sv-craft-stack" data-sv-craft-stack>' + platesHtml + '</div>' +
        '</div>' +
        '<div class="sv-craft-portal-tabs" role="tablist" aria-label="Inspection layers">' + tabsHtml + '</div>' +
      '</div>';

    document.body.appendChild(backdrop);
    portalBackdrop = backdrop;
    state.craftPortal.open = true;
    state.craftPortal.openCount++;
    state.craftPortal.activeLayer = 1;

    function selectLayer(idx) {
      state.craftPortal.activeLayer = idx;
      Array.prototype.forEach.call(backdrop.querySelectorAll('[data-sv-layer-idx]'), function (p, i) {
        p.classList.toggle('is-active', i === idx);
      });
      Array.prototype.forEach.call(backdrop.querySelectorAll('[data-sv-layer-tab]'), function (t, i) {
        t.classList.toggle('is-active', i === idx);
      });
    }

    Array.prototype.forEach.call(backdrop.querySelectorAll('[data-sv-layer-idx]'), function (p, i) {
      p.addEventListener('click', function () { selectLayer(i); });
    });
    Array.prototype.forEach.call(backdrop.querySelectorAll('[data-sv-layer-tab]'), function (t, i) {
      t.addEventListener('click', function () { selectLayer(i); });
    });

    var closeBtn = backdrop.querySelector('[data-sv-craft-portal-close]');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () { closeCraftPortal(false); });
      safe(function () { closeBtn.focus(); }, undefined);
    }
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeCraftPortal(false);
    });

    var stackEl = backdrop.querySelector('[data-sv-craft-stack]');
    var stageEl = backdrop.querySelector('[data-sv-craft-stage]');
    if (stageEl && stackEl && tier === 'r3' && canHover()) {
      stageEl.addEventListener('pointermove', function (e) {
        var r = stageEl.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        var ny = ((e.clientY - r.top) / r.height) * 2 - 1;
        stackEl.style.setProperty('--sv-cp-ry', (nx * 9).toFixed(2) + 'deg');
        stackEl.style.setProperty('--sv-cp-rx', (6 - ny * 5).toFixed(2) + 'deg');
      }, { passive: true });
      stageEl.addEventListener('pointerleave', function () {
        stackEl.style.setProperty('--sv-cp-ry', '-8deg');
        stackEl.style.setProperty('--sv-cp-rx', '6deg');
      }, { passive: true });
    }

    return true;
  }

  function mountCraftPortalTrigger() {
    if (isPolicyLiteOrExcludedPage()) return;
    var trigger = document.querySelector('[data-sv-craft-portal-trigger]');
    if (!trigger || trigger.getAttribute('data-sv-craft-bound') === 'true') return;
    trigger.setAttribute('data-sv-craft-bound', 'true');
    state.craftPortal.mountedTrigger = true;
    portalTriggerEl = trigger;
    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      openCraftPortal(trigger);
    });
  }

  /* ==========================================================================
   * 4. SFX-4-WORKBENCH-2D-DEPTH (2D Minimal Fallback 2.5D Source FX)
   * ========================================================================== */
  function mountWorkbench2D(wbEl) {
    var wb = wbEl || document.querySelector('[data-sv-2d-workbench="true"]');
    if (!wb || isPolicyLiteOrExcludedPage() || wb.getAttribute('data-sv-wb2d-bound') === 'true') return;
    wb.setAttribute('data-sv-wb2d-bound', 'true');
    state.workbench2d.mounted = true;

    var tier = resolveTier();
    var useDepth = (tier === 'r3' || tier === 'r2') && !isL2BreakerActive() && !prefersReducedMotion() && !isSaveData();
    var modeLabel = useDepth ? 'depth-25d' : 'static-i0';
    wb.setAttribute('data-sv-wb2d-mode', modeLabel);
    state.workbench2d.mode = modeLabel;
    state.workbench2d.z1GapPx = measureMinGapFromZ1(wb);

    var railSlots = wb.querySelector('.sv-wb2d-rail-slots');
    var slots = Array.prototype.slice.call(wb.querySelectorAll('[data-sv-wb2d-slot]'));
    var indicator = wb.querySelector('[data-sv-wb2d-seam-indicator]');
    var cards = Array.prototype.slice.call(wb.querySelectorAll('[data-sv-wb2d-card]'));

    function syncSeamGeometry() {
      var activeBtn = slots[state.workbench2d.activeSlotIdx] || slots[0];
      if (!indicator || !activeBtn) return;
      var w = activeBtn.offsetWidth;
      if (w <= 0) return;
      var scrollX = railSlots ? railSlots.scrollLeft : 0;
      var x = activeBtn.offsetLeft - scrollX;
      indicator.style.width = Math.round(w) + 'px';
      indicator.style.transform = 'translate3d(' + Math.round(x) + 'px, 0, 0)';
    }

    function updateSeamPosition(idx, ensureVisible) {
      state.workbench2d.activeSlotIdx = idx;
      var gapNow = measureMinGapFromZ1(wb);
      if (gapNow > 0) state.workbench2d.z1GapPx = gapNow;
      slots.forEach(function (b, i) {
        b.classList.toggle('is-active', i === idx);
        b.setAttribute('aria-selected', i === idx ? 'true' : 'false');
      });
      cards.forEach(function (c, i) {
        c.classList.toggle('is-active', i === idx);
      });
      var activeBtn = slots[idx];
      if (ensureVisible && railSlots && activeBtn && railSlots.clientWidth > 0) {
        var bLeft = activeBtn.offsetLeft;
        var bRight = bLeft + activeBtn.offsetWidth;
        if (bLeft < railSlots.scrollLeft) {
          railSlots.scrollLeft = Math.max(0, bLeft - 8);
        } else if (bRight > railSlots.scrollLeft + railSlots.clientWidth) {
          railSlots.scrollLeft = bRight - railSlots.clientWidth + 8;
        }
      }
      syncSeamGeometry();
    }

    function triggerPop(cardEl) {
      if (!cardEl || wb.getAttribute('data-sv-wb2d-mode') !== 'depth-25d') return;
      cardEl.classList.remove('is-sv-wb2d-pop');
      void cardEl.offsetWidth;
      cardEl.classList.add('is-sv-wb2d-pop');
      state.workbench2d.popCount++;
      setTimeout(function () { cardEl.classList.remove('is-sv-wb2d-pop'); }, 200);
    }

    slots.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        updateSeamPosition(idx, true);
        if (cards[idx]) triggerPop(cards[idx]);
      });
    });

    cards.forEach(function (card, idx) {
      var act = card.querySelector('[data-sv-wb2d-action]');
      if (act) {
        act.addEventListener('click', function () {
          updateSeamPosition(idx, true);
          triggerPop(card);
        });
      }
    });

    if (railSlots) {
      railSlots.addEventListener('scroll', syncSeamGeometry, { passive: true });
    }
    global.addEventListener('resize', syncSeamGeometry, { passive: true });

    updateSeamPosition(0, false);

    global.addEventListener('sv:eco:change', function () {
      var curTier = resolveTier();
      var nextMode = (curTier === 'r3' || curTier === 'r2') && !isL2BreakerActive() ? 'depth-25d' : 'static-i0';
      wb.setAttribute('data-sv-wb2d-mode', nextMode);
      state.workbench2d.mode = nextMode;
      if (typeof global.requestAnimationFrame === 'function') {
        global.requestAnimationFrame(syncSeamGeometry);
      } else {
        setTimeout(syncSeamGeometry, 16);
      }
      if (nextMode === 'depth-25d' && document.documentElement.getAttribute('data-sv-view-mode') === '2d') {
        wb.classList.add('is-sv-wb2d-entering');
        state.workbench2d.transitionCount++;
        setTimeout(function () {
          wb.classList.remove('is-sv-wb2d-entering');
          syncSeamGeometry();
          var g = measureMinGapFromZ1(wb);
          if (g > 0) state.workbench2d.z1GapPx = g;
        }, 200);
      }
    });
  }

  /* ==========================================================================
   * 5. Registration, Global Listeners & Boot
   * ========================================================================== */
  function isForbiddenOpticalRimPage() {
    if (isPolicyLiteOrExcludedPage()) return true;
    var p = (global.location && global.location.pathname) || '';
    if (/^(\/[a-z]{2,3}-[a-z]{2})?\/(cart|products|collections)(\/|$)/i.test(p)) return true;
    return !!document.querySelector('[data-sv-template="cart-v2"], [data-sv-template="pdp-v2"], [data-sv-template="collection-v2"], [data-sv-sub-layer="4A"], [data-sv-sub-layer="4B"]');
  }

  var beaconListenerBound = false;
  function mountOpticalRimAndBeacon() {
    var rootEl = document.documentElement;
    var bands = document.querySelectorAll('[data-sv-optical-rim-band]');
    var triggers = document.querySelectorAll('[data-sv-vision-portal-trigger]');
    state.opticalRim.bandsCount = bands.length;
    state.opticalRim.triggersCount = triggers.length;
    state.opticalRim.activeBeaconAnimations = 0;

    var imgOverlayCount = 0;
    Array.prototype.forEach.call(bands, function (band) {
      if (band.querySelector && band.querySelector('img')) imgOverlayCount++;
    });
    state.opticalRim.opticalOverlayOnProductImgCount = imgOverlayCount;

    var tier = resolveTier();
    var perfTier = (rootEl && rootEl.getAttribute('data-sv-perf-tier')) || '';
    if (isForbiddenOpticalRimPage() || isSwitchDisabled() || tier === 'r1' || perfTier === 'P-C' || !bands.length) {
      if (rootEl) rootEl.removeAttribute('data-sv-fx-optical-rim');
      state.opticalRim.mounted = false;
      state.opticalRim.quarantined = isForbiddenOpticalRimPage();
      return;
    }

    if (rootEl) rootEl.setAttribute('data-sv-fx-optical-rim', 'on');
    state.opticalRim.mounted = true;
    state.opticalRim.quarantined = false;

    if (!beaconListenerBound) {
      beaconListenerBound = true;
      document.addEventListener('click', function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest('[data-sv-vision-portal-trigger]') : null;
        if (!btn) return;
        var src = btn.getAttribute('data-sv-vision-portal-trigger') || 'narrative';
        btn.setAttribute('data-sv-portal-ready', 'step2-beacon');
        state.opticalRim.lastTriggeredSource = src;
        global.dispatchEvent(new CustomEvent('sv:vision-portal:request', {
          bubbles: true,
          detail: { source: src, trigger: btn }
        }));
      });
    }
  }

  var PLUGIN_DEFS = [
    { id: 'SFX-4-OPTICAL-RIM', scope: 'SFX-4', carrierType: 'inline', slotId: 'inline:optical-rim-beacon', tier: 'r2|r3', onMount: mountOpticalRimAndBeacon },
    { id: 'SFX-4-HERO-GLASS', scope: 'SFX-4', carrierType: 'inline', slotId: 'inline:hero-glass', tier: 'r2|r3', onMount: mountHeroGlass },
    { id: 'SFX-4-SPATIAL-CARD-PLANE', scope: 'SFX-4', carrierType: 'inline', slotId: 'inline:spatial-card-plane', tier: 'r3', onMount: mountSpatialCards },
    { id: 'SFX-4-CRAFT-LAYERS-PORTAL', scope: 'SFX-4', carrierType: 'elevated-fx-carrier', slotId: 'elevated:craft-layers-portal', tier: 'r1|r2|r3', onMount: mountCraftPortalTrigger },
    { id: 'SFX-4-WORKBENCH-2D-DEPTH', scope: 'SFX-4', carrierType: 'inline', slotId: 'inline:workbench-2d-depth', tier: 'r2|r3', onMount: mountWorkbench2D }
  ];

  function registerAll() {
    var fx = global.SVFxSource;
    PLUGIN_DEFS.forEach(function (def) {
      if (state.registered.indexOf(def.id) !== -1) return;
      if (fx && typeof fx.registerPlugin === 'function') {
        safe(function () {
          fx.registerPlugin(def.id, {
            scope: def.scope,
            carrierType: def.carrierType,
            slotId: def.slotId,
            tier: def.tier,
            onMount: def.onMount
          });
        }, undefined);
      }
      state.registered.push(def.id);
    });
  }

  function boot() {
    if (isSwitchDisabled() || isPolicyLiteOrExcludedPage()) {
      if (document.documentElement) document.documentElement.removeAttribute('data-sv-fx-optical-rim');
      state.opticalRim.quarantined = true;
      return;
    }

    document.addEventListener('keydown', function (e) {
      if (e && e.key === 'Escape' && state.craftPortal.open) {
        closeCraftPortal(false);
      }
    });
    global.addEventListener('popstate', function () {
      if (state.craftPortal.open) closeCraftPortal(true);
    });

    var slices = [
      function () {
        registerAll();
        mountOpticalRimAndBeacon();
      },
      function () { mountHeroGlass(); },
      function () { mountSpatialCards(document); },
      function () {
        mountCraftPortalTrigger();
        mountWorkbench2D();
      }
    ];

    function runNextSlice() {
      var start = (global.performance && global.performance.now) ? global.performance.now() : 0;
      while (slices.length) {
        safe(slices.shift(), undefined);
        if (start && slices.length && (global.performance.now() - start) >= 16) {
          if (global.requestAnimationFrame) global.requestAnimationFrame(runNextSlice);
          else setTimeout(runNextSlice, 16);
          return;
        }
      }
    }

    var scheduleSliced = function () {
      if (typeof global.requestIdleCallback === 'function') {
        global.requestIdleCallback(function () {
          if (global.requestAnimationFrame) global.requestAnimationFrame(runNextSlice);
          else runNextSlice();
        }, { timeout: 480 });
      } else {
        setTimeout(runNextSlice, 84);
      }
    };

    if (global.requestAnimationFrame) global.requestAnimationFrame(scheduleSliced);
    else scheduleSliced();
  }

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);

  global.SVFxPageSpatialV2 = {
    version: '2.0.0',
    plugins: PLUGIN_DEFS.map(function (d) { return d.id; }),
    openCraftPortal: openCraftPortal,
    closeCraftPortal: function () { return closeCraftPortal(false); },
    getStatus: function () {
      return {
        version: '2.0.0',
        tier: resolveTier(),
        registered: state.registered.slice(),
        opticalRim: Object.assign({}, state.opticalRim),
        heroGlass: Object.assign({}, state.heroGlass),
        spatialCards: Object.assign({}, state.spatialCards),
        craftPortal: Object.assign({}, state.craftPortal),
        workbench2d: Object.assign({}, state.workbench2d)
      };
    }
  };
})(window);
