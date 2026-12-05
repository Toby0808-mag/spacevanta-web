/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 2 Slice 1.5: Template Runtime Helper
 * Path: web/public/sv-templates/sv-tpl-runtime.js
 * Zero edits to 18 frozen Stage 1 bedrock files. Provides:
 *   1. Shipping v2 GET /v2/shipping/quote w/ 300ms debounce + 15s session cache
 *   2. Catalog v2 GET /v2/catalog/items?market=&pool=
 *   3. Bundle v2 explicit POST /v2/bundle/quote
 *   4. Desktop 1440px+ r3 4-plane Z-wave & on-demand RAF (500ms idle auto-pause)
 *   5. Mobile 375px tactile physics, Android/iOS haptics & dual-stage circuit
 *      breaker (Preflight + Runtime L1 <36fps/1500ms + Runtime L2 <24fps/1500ms)
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;
  if (global.SVTemplateRuntime && global.SVTemplateRuntime.version === '1.6.0') return;

  var SHIPPING_DEBOUNCE_MS = 300;
  var SHIPPING_CACHE_TTL_MS = 15000;
  var DESKTOP_RAF_IDLE_MS = 500;

  var shippingCache = Object.create(null);
  var shippingTimer = null;
  var shippingWaiters = [];
  var shippingInFlightKey = '';
  var shippingInFlightPromise = null;

  function safe(fn, fallback) {
    try { return fn(); } catch (e) { return fallback; }
  }

  function prefersReducedMotion() {
    return safe(function () {
      return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }, false);
  }

  function isMobileViewport() {
    return !!(global.innerWidth && global.innerWidth <= 959);
  }

  function getDriver() {
    return global.SVDriver || (global.SpaceVanta && global.SpaceVanta.driver) || null;
  }

  function getStore() {
    return global.SVEcoStore || (global.SpaceVanta && global.SpaceVanta.ecoStore) || null;
  }

  /* --------------------------------------------------------------------------
   * 1. Worker Contract v2.1: GET /v2/shipping/quote (300ms debounce + 15s cache)
   * -------------------------------------------------------------------------- */
  function hideDynamicShipping() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-sv-shipping-dynamic]'), function (el) {
      el.hidden = true;
    });
  }

  function renderDynamicShipping(data) {
    var nodes = document.querySelectorAll('[data-sv-shipping-dynamic]');
    if (!data || typeof data !== 'object' || (data.ddp_included !== true && data.dutiesTaxesIncluded !== true)) {
      hideDynamicShipping();
      return;
    }
    var s = getStore();
    var market = s ? s.getState().market : 'en-us';
    var fmt = function (minor) { return s ? s.formatMoney(minor, market) : ''; };
    var eta = data.eta_regular_days || data.etaText || '';

    Array.prototype.forEach.call(nodes, function (el) {
      var slotType = el.getAttribute('data-sv-shipping-dynamic');
      if (slotType === 'ddp-eta' && eta) {
        var isTopbar = !!(el.closest && el.closest('.sv-ddp-topbar'));
        el.textContent = isTopbar ? (' · Est. ' + eta + ' days') : ('DDP Tax-Included · Est. ' + eta + ' days');
        el.hidden = false;
      } else if (slotType === 'fsp-track' && typeof data.free_sea_threshold_minor === 'number') {
        var summary = s ? s.getBoxSummary() : { subtotal_minor: 0 };
        var ratio = Math.min(1, Math.max(0, summary.subtotal_minor / Math.max(1, data.free_sea_threshold_minor)));
        var fill = el.querySelector('.sv-fsp-fill');
        var label = el.querySelector('[data-sv-fsp-label]');
        if (fill) fill.style.transform = 'scaleX(' + ratio.toFixed(3) + ')';
        if (label) {
          var rem = Math.max(0, data.free_sea_threshold_minor - summary.subtotal_minor);
          label.textContent = rem === 0 ? 'Free Sea DDP unlocked' : ('Add ' + fmt(rem) + ' more for Free Sea DDP');
        }
        el.hidden = false;
      } else if (slotType === 'air-copay' && typeof data.air_copay_minor === 'number') {
        el.textContent = 'Optional Air Upgrade: +' + fmt(data.air_copay_minor);
        el.hidden = false;
      } else {
        el.hidden = true;
      }
    });
  }

  function executeShippingFetch(key, query) {
    var d = getDriver();
    var s = getStore();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', cached: false });

    var hit = shippingCache[key];
    if (hit && (Date.now() - hit.ts) < SHIPPING_CACHE_TTL_MS) {
      if (s) s.setShippingQuote(hit.data);
      renderDynamicShipping(hit.data);
      return Promise.resolve({ ok: true, data: hit.data, cached: true });
    }
    if (shippingInFlightPromise && shippingInFlightKey === key) {
      return shippingInFlightPromise;
    }

    shippingInFlightKey = key;
    shippingInFlightPromise = d.fetchWorker('shipping', '/v2/shipping/quote', {
      method: 'GET',
      query: query
    }).then(function (res) {
      shippingInFlightPromise = null;
      shippingInFlightKey = '';
      if (!res || !res.ok || !res.data || (res.data.ddp_included !== true && res.data.dutiesTaxesIncluded !== true)) {
        if (s) s.setShippingQuote(null);
        hideDynamicShipping();
        return { ok: false, reason: (res && res.reason) || 'EMPTY_PAYLOAD', cached: false };
      }
      shippingCache[key] = { ts: Date.now(), data: res.data };
      if (s) s.setShippingQuote(res.data);
      renderDynamicShipping(res.data);
      return { ok: true, data: res.data, cached: false };
    }).catch(function () {
      shippingInFlightPromise = null;
      shippingInFlightKey = '';
      if (s) s.setShippingQuote(null);
      hideDynamicShipping();
      return { ok: false, reason: 'TIMEOUT_3000MS', cached: false };
    });
    return shippingInFlightPromise;
  }

  function fetchShippingV2(opts) {
    opts = opts || {};
    var s = getStore();
    var st = s ? s.getState() : { market: 'en-us' };
    var summary = s ? s.getBoxSummary() : { subtotal_minor: 0, has_mto_express: false };
    var query = {
      market: opts.market || st.market,
      pre_discount_minor: opts.pre_discount_minor !== undefined ? opts.pre_discount_minor : summary.subtotal_minor,
      has_mto_express: summary.has_mto_express ? 'true' : 'false',
      has_mto_bespoke: 'false'
    };
    var key = query.market + '|' + query.pre_discount_minor + '|' + query.has_mto_express;

    /* Instant hit from 15s session cache without waiting for debounce */
    var hit = shippingCache[key];
    if (hit && (Date.now() - hit.ts) < SHIPPING_CACHE_TTL_MS && !opts.bypassCache) {
      if (s) s.setShippingQuote(hit.data);
      renderDynamicShipping(hit.data);
      return Promise.resolve({ ok: true, data: hit.data, cached: true });
    }

    var debounceMs = opts.immediate ? 0 : SHIPPING_DEBOUNCE_MS;
    return new Promise(function (resolve) {
      shippingWaiters.push(resolve);
      if (shippingTimer) clearTimeout(shippingTimer);
      shippingTimer = setTimeout(function () {
        shippingTimer = null;
        var waiters = shippingWaiters.slice();
        shippingWaiters = [];
        executeShippingFetch(key, query).then(function (result) {
          waiters.forEach(function (w) { w(result); });
        });
      }, debounceMs);
    });
  }

  /* --------------------------------------------------------------------------
   * 2. Catalog v2 GET /v2/catalog/items?market=&pool= & Bundle POST /v2/bundle/quote
   * -------------------------------------------------------------------------- */
  function fetchCatalogV2(market, pool) {
    var d = getDriver();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    var q = { market: String(market || 'en-us') };
    if (pool && pool !== 'all') q.pool = String(pool);
    return d.fetchWorker('catalog', '/v2/catalog/items', { method: 'GET', query: q });
  }

  function fetchBundleQuoteV2(payload) {
    var d = getDriver();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    return d.fetchWorker('bundle', '/v2/bundle/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: payload || {}
    });
  }

  function fetchMtoQuoteCheckV2(payload) {
    var d = getDriver();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    return d.fetchWorker('mto', '/v2/mto/quote-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: payload || {}
    });
  }

  function fetchMtoManifestV2(modelId) {
    var d = getDriver();
    if (!d) return Promise.resolve({ ok: false, deferred: true, reason: 'NO_DRIVER', data: null });
    return d.fetchWorker('mto', '/v2/mto-model/manifest', {
      method: 'GET',
      query: modelId ? { model_id: String(modelId) } : {}
    }).then(function (res) {
      if (!res || !res.ok) return { ok: false, deferred: true, reason: (res && res.reason) || 'DEFERRED', data: null };
      return res;
    }).catch(function () {
      return { ok: false, deferred: true, reason: 'DEFERRED_TIMEOUT', data: null };
    });
  }

  function fetchPrivilegeSamplesV2(market) {
    var d = getDriver();
    if (!d) return Promise.resolve({ ok: false, reason: 'NO_DRIVER', data: null });
    return d.fetchWorker('privilege', '/v2/privilege/samples', {
      method: 'GET',
      query: { market: String(market || 'en-us') }
    });
  }

  /* --------------------------------------------------------------------------
   * 3. Desktop r3 4-Plane Z-Wave & On-Demand RAF (Auto-Pause 500ms after Idle)
   * -------------------------------------------------------------------------- */
  function createOnDemandRenderer(stageEl) {
    var active = false;
    var rafId = 0;
    var idleTimer = null;
    var frameCount = 0;

    function pauseNow() {
      active = false;
      if (rafId) {
        safe(function () { global.cancelAnimationFrame(rafId); }, undefined);
        rafId = 0;
      }
      if (stageEl) stageEl.setAttribute('data-sv-raf-state', 'idle-paused');
    }

    function tick() {
      if (!active) return;
      frameCount++;
      rafId = global.requestAnimationFrame(tick);
    }

    function poke() {
      if (prefersReducedMotion() || document.documentElement.getAttribute('data-sv-view-mode') === '2d') {
        pauseNow();
        return;
      }
      if (!active) {
        active = true;
        if (stageEl) stageEl.setAttribute('data-sv-raf-state', 'active-60fps');
        rafId = global.requestAnimationFrame(tick);
      }
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(pauseNow, DESKTOP_RAF_IDLE_MS);
    }

    if (stageEl) {
      stageEl.setAttribute('data-sv-raf-state', 'idle-paused');
      ['pointerdown', 'pointermove', 'wheel', 'click'].forEach(function (ev) {
        stageEl.addEventListener(ev, poke, { passive: true });
      });
    }

    return {
      poke: poke,
      pause: pauseNow,
      isRunning: function () { return active; },
      getFrameCount: function () { return frameCount; }
    };
  }

  function initDesktopWaveAndCopySettle(rootEl) {
    if (!rootEl) return;
    /* Settle all .sv-copy-reveal elements cleanly to transform: none once revealed */
    var copyNodes = rootEl.querySelectorAll('.sv-copy-reveal');
    var tier = document.documentElement.getAttribute('data-sv-fx-tier') || 'r2';
    if (prefersReducedMotion() || tier === 'r1' || typeof IntersectionObserver !== 'function') {
      Array.prototype.forEach.call(copyNodes, function (n) { n.classList.add('is-settled'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-settled');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.05 });
      Array.prototype.forEach.call(copyNodes, function (n) {
        if (n.getAttribute('data-sv-lcp') === 'true') n.classList.add('is-settled');
        else io.observe(n);
      });
    }

    /* Desktop r3 Z-plane scroll parallax (NEVER on mobile, NEVER touches html/body/main perspective) */
    if (isMobileViewport() || prefersReducedMotion() || tier !== 'r3') return;
    var z0Nodes = rootEl.querySelectorAll('.sv-wave-z0');
    var z2Nodes = rootEl.querySelectorAll('.sv-wave-z2');
    if (!z0Nodes.length && !z2Nodes.length) return;

    var ticking = false;
    function updateWave() {
      ticking = false;
      var sy = Math.min(400, global.scrollY || 0);
      var z0Shift = Math.round((sy / 400) * 18); /* <= 20px Z-Back shift */
      var z2Shift = -Math.round((sy / 400) * 12); /* <= 16px Home Z-Front shift */
      Array.prototype.forEach.call(z0Nodes, function (el) { el.style.setProperty('--sv-wave-z0-y', z0Shift + 'px'); });
      Array.prototype.forEach.call(z2Nodes, function (el) { el.style.setProperty('--sv-wave-y', z2Shift + 'px'); });
    }
    global.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        global.requestAnimationFrame(updateWave);
      }
    }, { passive: true });
  }

  /* --------------------------------------------------------------------------
   * 4. Mobile 375px Tactile Physics, Haptics & Dual-Stage Hard Circuit Breaker
   * -------------------------------------------------------------------------- */
  function triggerTactile(el, kind) {
    if (!el || prefersReducedMotion()) return;
    var isSlot = kind === 'slot-drop';
    el.classList.add('is-seam-ripple');
    if (isSlot) el.classList.add('is-slot-dropped');

    /* Android Chrome Vibration API guarded by active user gesture; iOS Safari uses CSS visual rim flash */
    safe(function () {
      if (global.navigator && typeof global.navigator.vibrate === 'function') {
        global.navigator.vibrate(isSlot ? [10, 24, 14] : 8);
      }
    }, undefined);

    setTimeout(function () {
      el.classList.remove('is-seam-ripple');
      el.classList.remove('is-slot-dropped');
    }, 380);
  }

  function runPreflightBreaker(overrideProbe) {
    var ov = overrideProbe || {};
    var reasons = [];
    var reduced = ov.prefersReducedMotion !== undefined ? !!ov.prefersReducedMotion : prefersReducedMotion();
    if (reduced) reasons.push('PREFERS_REDUCED_MOTION');

    var conn = ov.connection || (global.navigator && global.navigator.connection) || {};
    if (conn.saveData === true) reasons.push('SAVE_DATA');
    if (conn.effectiveType && /^(slow-2g|2g|3g)$/i.test(String(conn.effectiveType))) {
      reasons.push('SLOW_NETWORK_' + String(conn.effectiveType).toUpperCase());
    }

    var mem = ov.deviceMemory !== undefined ? Number(ov.deviceMemory) : Number((global.navigator && global.navigator.deviceMemory) || 8);
    if (mem <= 2) reasons.push('LOW_DEVICE_MEMORY');

    var d = getDriver();
    var caps = d && typeof d.getGpuCapabilities === 'function' ? d.getGpuCapabilities(ov.gpuProbe) : { maxTextureSize: 4096 };
    if (caps.maxTextureSize === 0) reasons.push('MAX_TEXTURE_SIZE_ZERO');

    if (reasons.length > 0) {
      document.documentElement.setAttribute('data-sv-fx-tier', 'r1');
      document.documentElement.setAttribute('data-sv-breaker-state', 'preflight-r1');
      document.documentElement.setAttribute('data-sv-breaker-reasons', reasons.join(','));
      return { tripped: true, stage: 'preflight', targetTier: 'r1', reasons: reasons };
    }
    document.documentElement.setAttribute('data-sv-breaker-state', 'nominal');
    return { tripped: false, stage: 'preflight', targetTier: document.documentElement.getAttribute('data-sv-fx-tier') || 'r3', reasons: [] };
  }

  function applyRuntimeBreaker(medianFps, sustainedMs) {
    var fps = Number(medianFps || 60);
    var ms = Number(sustainedMs || 0);
    var d = getDriver();
    var s = getStore();

    if (ms < 1500) {
      return { level: 0, action: 'NOMINAL', fps: fps, sustainedMs: ms };
    }

    /* Level 2 Fallback: < 24fps continuously for >= 1500ms -> silent 2D Minimal Companion */
    if (fps < 24) {
      document.documentElement.setAttribute('data-sv-breaker-state', 'L2-fallback-2d');
      document.documentElement.setAttribute('data-sv-dpr', '1.0');
      document.documentElement.setAttribute('data-sv-msaa', 'off');
      if (d && typeof d.releaseActiveWebGL === 'function') d.releaseActiveWebGL();
      if (s && typeof s.setViewMode === 'function') s.setViewMode('2d');
      else document.documentElement.setAttribute('data-sv-view-mode', '2d');
      return {
        level: 2,
        action: 'FALLBACK_2D',
        fps: fps,
        sustainedMs: ms,
        viewMode: document.documentElement.getAttribute('data-sv-view-mode'),
        webglActive: d ? d.getWebGLContextCount() : 0
      };
    }

    /* Level 1 Throttle: < 36fps continuously for >= 1500ms -> DPR 1.0, MSAA off, preserve FOV & tactile */
    if (fps < 36) {
      document.documentElement.setAttribute('data-sv-breaker-state', 'L1-throttled');
      document.documentElement.setAttribute('data-sv-dpr', '1.0');
      document.documentElement.setAttribute('data-sv-msaa', 'off');
      return {
        level: 1,
        action: 'THROTTLE_DPR1_NO_MSAA',
        fps: fps,
        sustainedMs: ms,
        dpr: 1.0,
        msaa: false,
        preserveFovAndTactile: true
      };
    }

    return { level: 0, action: 'NOMINAL', fps: fps, sustainedMs: ms };
  }

  global.SVTemplateRuntime = {
    version: '1.6.0',
    SHIPPING_DEBOUNCE_MS: SHIPPING_DEBOUNCE_MS,
    SHIPPING_CACHE_TTL_MS: SHIPPING_CACHE_TTL_MS,
    DESKTOP_RAF_IDLE_MS: DESKTOP_RAF_IDLE_MS,
    fetchShippingV2: fetchShippingV2,
    fetchCatalogV2: fetchCatalogV2,
    fetchBundleQuoteV2: fetchBundleQuoteV2,
    fetchMtoQuoteCheckV2: fetchMtoQuoteCheckV2,
    fetchMtoManifestV2: fetchMtoManifestV2,
    fetchPrivilegeSamplesV2: fetchPrivilegeSamplesV2,
    createOnDemandRenderer: createOnDemandRenderer,
    initDesktopWaveAndCopySettle: initDesktopWaveAndCopySettle,
    triggerTactile: triggerTactile,
    runPreflightBreaker: runPreflightBreaker,
    applyRuntimeBreaker: applyRuntimeBreaker,
    clearShippingCache: function () { shippingCache = Object.create(null); }
  };
})(window);
