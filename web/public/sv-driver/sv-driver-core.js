/* ============================================================================
 * Space Vanta Theme v2.0 — Four-Sector Source Driver & R2 Model Bedrock (L5@v01)
 * Path: web/public/sv-driver/sv-driver-core.js
 * Implements:
 *   - LOCK-Z0 physical zero intrusion on /checkout*
 *   - Four-sector policy arbitration (business / functional / trust / transaction 4A-4C)
 *   - Four-layer r-series governance (M-P / M-E / W / F) & r3->r2->r1->2D degrade
 *   - Single WebGL context pool + contentvisibilityautostatechange / IO pause
 *   - R2 https://assets.spacevanta.com/ contract loader + 3000ms hard timeout +
 *     5-class silent fault isolation (MISSING_MOUNT, SHA256_MISMATCH,
 *     MALFORMED_CONFIG, TIMEOUT_3000MS, WEBGL_CONTEXT_LOST)
 *   - Dynamic shipping-intelligence Worker hydration (timeout -> hidden)
 *   - Bundle x MTO 3-Wing Desktop & Mobile 375px Tri-State Sheet controller
 *   - Global bundle_eligible gate & native <dialog> Cart Drawer controller
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) {
    return; /* LOCK-Z0: Physical zero intrusion on /checkout* */
  }

  var SV = (global.SpaceVanta = global.SpaceVanta || {});
  if (SV.driver && SV.driver.version === '2.0.0') return;

  var R2_ALLOWED_ORIGIN = 'https://assets.spacevanta.com/';
  var HARD_TIMEOUT_MS = 3000;
  var activeWebGL = { stageId: null, canvas: null, gl: null };
  var pausedStages = Object.create(null);

  var SECTOR_POLICIES = {
    business: {
      sector: 'business',
      allow3D: true,
      webglBudget: 1,
      rLayer: 'M-E',
      defaultTier: 'r3',
      allowPrivateMotion: true,
      metalMaxPct: { home: 14, bundle: 15, scene: 15, mto: 20, privilege: 12 }
    },
    functional: {
      sector: 'functional',
      allow3D: 'on-demand',
      webglBudget: 1,
      rLayer: 'M-P',
      defaultTier: 'r2',
      allowPrivateMotion: false,
      metalMaxPct: { default: 12 }
    },
    trust: {
      sector: 'trust',
      allow3D: false,
      webglBudget: 0,
      rLayer: 'NONE',
      defaultTier: 'r1',
      allowPrivateMotion: false,
      metalMaxPct: { 'policy-lite': 0, lab: 8, editorial: 0 }
    },
    transaction_4A: {
      sector: 'transaction',
      subLayer: '4A',
      allow3D: 'moderate',
      webglBudget: 1,
      rLayer: 'M-P',
      defaultTier: 'r2',
      allowPrivateMotion: false,
      metalMaxPct: { pdp: 8 },
      enforceBundleEligibleGate: true
    },
    transaction_4B: {
      sector: 'transaction',
      subLayer: '4B',
      allow3D: false,
      webglBudget: 0,
      rLayer: 'NONE',
      defaultTier: 'r1',
      allowPrivateMotion: false,
      metalMaxPct: { cart: 0 },
      enforceBundleEligibleGate: true
    }
  };

  function safe(fn, fallback) {
    try { return fn(); } catch (e) { return fallback; }
  }

  function emit(name, detail) {
    safe(function () {
      global.dispatchEvent(new CustomEvent(name, { detail: detail }));
    }, undefined);
  }

  function prefersReducedMotion() {
    return safe(function () {
      return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }, false);
  }

  function getPageSectorContext() {
    var main = document.getElementById('MainContent') || document.querySelector('[data-sv-sector]');
    var sector = (main && main.getAttribute('data-sv-sector')) || 'business';
    var subLayer = (main && main.getAttribute('data-sv-sub-layer')) || '';
    var trustMode = (main && main.getAttribute('data-sv-trust-mode')) || '';
    return { sector: sector, subLayer: subLayer, trustMode: trustMode };
  }

  function getSectorPolicy(sector, subLayer) {
    var s = String(sector || 'business').toLowerCase();
    var sub = String(subLayer || '').toUpperCase();
    if (s === 'trust') return SECTOR_POLICIES.trust;
    if (s === 'functional') return SECTOR_POLICIES.functional;
    if (s === 'transaction') {
      return sub === '4A' ? SECTOR_POLICIES.transaction_4A : SECTOR_POLICIES.transaction_4B;
    }
    return SECTOR_POLICIES.business;
  }

  function resolveTier(policy) {
    if (prefersReducedMotion()) return 'r1';
    if (!policy || !policy.allow3D) return 'r1';
    var q = /[?&]sv_tier=(r3|r2|r1|2d)\b/i.exec((global.location && global.location.search) || '');
    if (q) {
      var forced = q[1].toLowerCase();
      if (forced === '2d') {
        if (SV.ecoStore) SV.ecoStore.setViewMode('2d');
        return 'r1';
      }
      return forced;
    }
    var mem = Number((global.navigator && global.navigator.deviceMemory) || 8);
    var cores = Number((global.navigator && global.navigator.hardwareConcurrency) || 4);
    if (mem <= 2 || cores <= 2) return 'r1';
    if (mem <= 4 || cores <= 4) return policy.defaultTier === 'r3' ? 'r2' : policy.defaultTier;
    return policy.defaultTier || 'r2';
  }

  function releaseActiveWebGL() {
    if (!activeWebGL.stageId) return;
    safe(function () {
      if (activeWebGL.gl && typeof activeWebGL.gl.getExtension === 'function') {
        var ext = activeWebGL.gl.getExtension('WEBGL_lose_context');
        if (ext && typeof ext.loseContext === 'function') ext.loseContext();
      }
    }, undefined);
    activeWebGL = { stageId: null, canvas: null, gl: null };
  }

  function getWebGLContextCount() {
    return activeWebGL.stageId ? 1 : 0;
  }

  function triggerStageFallback(stageEl, stageId, reason) {
    if (stageEl) {
      stageEl.setAttribute('data-sv-stage-state', 'fallback-2d');
      stageEl.setAttribute('data-sv-fallback-reason', reason);
      var canvas = stageEl.querySelector('canvas');
      if (canvas) canvas.hidden = true;
      var fb = stageEl.querySelector('[data-sv-stage-fallback]');
      if (fb) fb.hidden = false;
    }
    if (activeWebGL.stageId === stageId) releaseActiveWebGL();
    emit('sv:driver:fallback', { stageId: stageId, reason: reason, tier: '2d' });
    return { ok: false, fallback: '2d', reason: reason };
  }

  function fetchJsonWithTimeout(url, timeoutMs) {
    var ms = timeoutMs || HARD_TIMEOUT_MS;
    if (typeof fetch !== 'function') {
      return Promise.reject(new Error('FETCH_UNAVAILABLE'));
    }
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timedOut = false;
    var timer = setTimeout(function () {
      timedOut = true;
      if (ctl) ctl.abort();
    }, ms);
    return fetch(url, { method: 'GET', credentials: 'omit', signal: ctl ? ctl.signal : undefined })
      .then(function (res) {
        clearTimeout(timer);
        if (!res || !res.ok) throw new Error('HTTP_' + (res ? res.status : 0));
        return res.json();
      })
      .catch(function (err) {
        clearTimeout(timer);
        if (timedOut || (err && err.name === 'AbortError')) throw new Error('TIMEOUT_3000MS');
        throw err;
      });
  }

  function isValidR2Url(url, allowLocalTest) {
    var s = String(url || '');
    if (s.indexOf(R2_ALLOWED_ORIGIN) === 0) return true;
    if (allowLocalTest && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//i.test(s)) return true;
    return false;
  }

  function loadR2Model(opts) {
    opts = opts || {};
    var stageId = String(opts.stageId || 'default-stage');
    var stageEl = opts.stageEl || document.querySelector('[data-sv-stage-id="' + stageId + '"]');
    var ctx = getPageSectorContext();
    var policy = getSectorPolicy(opts.sector || ctx.sector, opts.subLayer || ctx.subLayer);

    if (!policy.allow3D || policy.webglBudget === 0) {
      return Promise.resolve(triggerStageFallback(stageEl, stageId, 'SECTOR_3D_FORBIDDEN'));
    }
    if (!stageEl) {
      return Promise.resolve(triggerStageFallback(null, stageId, 'MISSING_MOUNT'));
    }
    if (opts.requireHotspot && !stageEl.querySelector('[data-sv-hotspot]')) {
      return Promise.resolve(triggerStageFallback(stageEl, stageId, 'MISSING_MOUNT'));
    }

    var allowLocal = /^(127\.0\.0\.1|localhost)$/.test((global.location && global.location.hostname) || '');
    var manifestUrl = opts.manifestUrl || '';
    var profileUrl = opts.profileUrl || '';
    if (manifestUrl && !isValidR2Url(manifestUrl, allowLocal)) {
      return Promise.resolve(triggerStageFallback(stageEl, stageId, 'MALFORMED_CONFIG'));
    }

    var timeoutMs = Math.min(HARD_TIMEOUT_MS, Number(opts.timeoutMs || HARD_TIMEOUT_MS));
    var checks = [];
    if (manifestUrl) checks.push(fetchJsonWithTimeout(manifestUrl, timeoutMs));
    else checks.push(Promise.resolve(opts.manifestData || { sha256: opts.expectedSha256 || 'stage1-bedrock-stub', r_tier: policy.defaultTier }));

    if (profileUrl) checks.push(fetchJsonWithTimeout(profileUrl, timeoutMs));
    else checks.push(Promise.resolve(opts.profileData || { model_sha256: opts.expectedSha256 || 'stage1-bedrock-stub', schema_version: '2.0.0' }));

    return Promise.all(checks).then(function (pair) {
      var manifest = pair[0];
      var profile = pair[1];
      if (!manifest || typeof manifest !== 'object' || !profile || typeof profile !== 'object') {
        return triggerStageFallback(stageEl, stageId, 'MALFORMED_CONFIG');
      }
      if (manifest.sha256 && profile.model_sha256 && manifest.sha256 !== profile.model_sha256) {
        return triggerStageFallback(stageEl, stageId, 'SHA256_MISMATCH');
      }
      if (opts.simulateWebGLLoss) {
        return triggerStageFallback(stageEl, stageId, 'WEBGL_CONTEXT_LOST');
      }

      /* Single WebGL Context Pool Enforcement */
      releaseActiveWebGL();
      var canvas = stageEl.querySelector('canvas');
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        stageEl.appendChild(canvas);
      }
      var gl = safe(function () {
        return canvas.getContext('webgl2', { alpha: true, antialias: true }) ||
               canvas.getContext('webgl', { alpha: true, antialias: true });
      }, null);
      if (!gl && !opts.allowHeadlessCanvasFallback) {
        return triggerStageFallback(stageEl, stageId, 'WEBGL_CONTEXT_LOST');
      }

      activeWebGL = { stageId: stageId, canvas: canvas, gl: gl };
      canvas.hidden = false;
      canvas.addEventListener('webglcontextlost', function (e) {
        if (e && typeof e.preventDefault === 'function') e.preventDefault();
        triggerStageFallback(stageEl, stageId, 'WEBGL_CONTEXT_LOST');
      }, { once: true });

      stageEl.setAttribute('data-sv-stage-state', 'ready');
      stageEl.removeAttribute('data-sv-fallback-reason');
      var fb = stageEl.querySelector('[data-sv-stage-fallback]');
      if (fb) fb.hidden = true;
      bindVisibilityPause(stageEl, stageId);
      emit('sv:driver:stage-ready', { stageId: stageId, webglActive: getWebGLContextCount(), tier: document.documentElement.getAttribute('data-sv-fx-tier') });
      return { ok: true, stageId: stageId, webglActive: getWebGLContextCount() };
    }).catch(function (err) {
      var msg = (err && err.message) || 'MALFORMED_CONFIG';
      var reason = msg === 'TIMEOUT_3000MS' ? 'TIMEOUT_3000MS' : 'MALFORMED_CONFIG';
      return triggerStageFallback(stageEl, stageId, reason);
    });
  }

  function bindVisibilityPause(stageEl, stageId) {
    if (!stageEl || stageEl.getAttribute('data-sv-vis-bound') === 'true') return;
    stageEl.setAttribute('data-sv-vis-bound', 'true');
    if ('contentVisibility' in document.documentElement.style) {
      stageEl.addEventListener('contentvisibilityautostatechange', function (e) {
        pausedStages[stageId] = !!(e && e.skipped);
        stageEl.setAttribute('data-sv-render-paused', pausedStages[stageId] ? 'true' : 'false');
      });
    } else if (typeof IntersectionObserver === 'function') {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          pausedStages[stageId] = !entry.isIntersecting;
          stageEl.setAttribute('data-sv-render-paused', pausedStages[stageId] ? 'true' : 'false');
        });
      }, { rootMargin: '200px' });
      io.observe(stageEl);
    }
  }

  function hideAllDynamicShipping() {
    var nodes = document.querySelectorAll('[data-sv-shipping-dynamic]');
    Array.prototype.forEach.call(nodes, function (el) { el.hidden = true; });
  }

  function renderDynamicShipping(data) {
    var nodes = document.querySelectorAll('[data-sv-shipping-dynamic]');
    if (!data || typeof data !== 'object' || data.ddp_included !== true) {
      hideAllDynamicShipping();
      return;
    }
    var store = SV.ecoStore;
    var market = store ? store.getState().market : 'en-us';
    var fmt = function (minor) { return store ? store.formatMoney(minor, market) : ''; };

    Array.prototype.forEach.call(nodes, function (el) {
      var slotType = el.getAttribute('data-sv-shipping-dynamic');
      if (slotType === 'ddp-eta' && data.eta_regular_days) {
        var isTopbar = !!(el.closest && el.closest('.sv-ddp-topbar'));
        el.textContent = isTopbar
          ? (' · Est. ' + data.eta_regular_days + ' days')
          : ('DDP Tax-Included · Est. ' + data.eta_regular_days + ' days');
        el.hidden = false;
      } else if (slotType === 'fsp-track' && typeof data.free_sea_threshold_minor === 'number') {
        var summary = store ? store.getBoxSummary() : { subtotal_minor: 0 };
        var ratio = Math.min(1, Math.max(0, summary.subtotal_minor / Math.max(1, data.free_sea_threshold_minor)));
        var fill = el.querySelector('.sv-fsp-fill');
        var track = el.querySelector('.sv-fsp-track');
        var label = el.querySelector('[data-sv-fsp-label]');
        if (fill) fill.style.transform = 'scaleX(' + ratio.toFixed(3) + ')';
        if (track && ratio >= 1 && !prefersReducedMotion()) {
          track.classList.add('is-sweeping');
          setTimeout(function () { track.classList.remove('is-sweeping'); }, 600);
        }
        if (label) {
          var rem = Math.max(0, data.free_sea_threshold_minor - summary.subtotal_minor);
          label.textContent = rem === 0
            ? 'Free Sea DDP unlocked'
            : ('Add ' + fmt(rem) + ' more for Free Sea DDP');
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

  function hydrateShipping(opts) {
    opts = opts || {};
    var host = document.querySelector('[data-sv-dna]');
    var endpoint = opts.endpoint || (host && host.dataset && host.dataset.endpointShipping) || '';
    if (!endpoint) {
      if (SV.ecoStore) SV.ecoStore.setShippingQuote(null);
      hideAllDynamicShipping();
      return Promise.resolve({ ok: false, reason: 'NO_ENDPOINT', hidden: true });
    }
    var store = SV.ecoStore;
    var st = store ? store.getState() : { market: 'en-us' };
    var summary = store ? store.getBoxSummary() : { subtotal_minor: 0, has_mto_express: false };
    var base = endpoint.replace(/\/+$/, '');
    var url = opts.url || (base + '/v2/shipping/quote?market=' + encodeURIComponent(st.market) +
      '&pre_discount_minor=' + encodeURIComponent(summary.subtotal_minor) +
      '&has_mto_express=' + (summary.has_mto_express ? 'true' : 'false') +
      '&has_mto_bespoke=false');

    return fetchJsonWithTimeout(url, Math.min(HARD_TIMEOUT_MS, Number(opts.timeoutMs || HARD_TIMEOUT_MS)))
      .then(function (data) {
        if (!data || typeof data !== 'object' || data.ddp_included !== true) {
          if (SV.ecoStore) SV.ecoStore.setShippingQuote(null);
          hideAllDynamicShipping();
          return { ok: false, reason: 'EMPTY_PAYLOAD', hidden: true };
        }
        if (SV.ecoStore) SV.ecoStore.setShippingQuote(data);
        renderDynamicShipping(data);
        return { ok: true, data: data, hidden: false };
      })
      .catch(function (err) {
        if (SV.ecoStore) SV.ecoStore.setShippingQuote(null);
        hideAllDynamicShipping();
        return { ok: false, reason: (err && err.message) || 'TIMEOUT_3000MS', hidden: true };
      });
  }

  function applyBundleEligibilityGates() {
    var gates = document.querySelectorAll('[data-sv-bundle-gate]');
    Array.prototype.forEach.call(gates, function (el) {
      var eligible = el.getAttribute('data-sv-bundle-eligible') === 'true';
      var ft = (el.getAttribute('data-sv-fulfillment-type') || 'regular').toLowerCase();
      var allowed = eligible && ft !== 'mto_bespoke';
      el.hidden = !allowed;
    });
  }

  function initMotionReveals(policy) {
    var nodes = document.querySelectorAll('[data-sv-fx="typo-curtain"], [data-sv-fx="typo-stagger"]');
    if (!nodes.length) return;
    if (!policy.allowPrivateMotion || prefersReducedMotion() || document.documentElement.getAttribute('data-sv-fx-tier') === 'r1') {
      Array.prototype.forEach.call(nodes, function (n) { n.classList.add('is-revealed'); });
      return;
    }
    if (typeof IntersectionObserver !== 'function') {
      Array.prototype.forEach.call(nodes, function (n) { n.classList.add('is-revealed'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    Array.prototype.forEach.call(nodes, function (n) {
      if (n.getAttribute('data-sv-lcp') === 'true') {
        n.classList.add('is-revealed');
      } else {
        io.observe(n);
      }
    });
  }

  function bindStudioControls() {
    var studios = document.querySelectorAll('[data-sv-spatial-studio]');
    Array.prototype.forEach.call(studios, function (studio) {
      if (studio.getAttribute('data-sv-studio-bound') === 'true') return;
      studio.setAttribute('data-sv-studio-bound', 'true');

      var rightRail = studio.querySelector('[data-sv-studio-right]');
      var leftInfo = studio.querySelector('[data-sv-studio-left]');
      var center = studio.querySelector('[data-sv-studio-center]');

      /* Desktop collapse/expand right rail */
      var collapseBtn = studio.querySelector('[data-sv-rail-collapse]');
      if (collapseBtn) {
        collapseBtn.addEventListener('click', function () {
          var next = studio.getAttribute('data-sv-right-collapsed') !== 'true';
          studio.setAttribute('data-sv-right-collapsed', next ? 'true' : 'false');
          collapseBtn.setAttribute('aria-expanded', next ? 'false' : 'true');
          collapseBtn.textContent = next ? '+' : 'Hide';
        });
      }

      /* Mobile 375px Tri-State Bottom Sheet toggle (collapsed <-> expanded) */
      var sheetToggle = studio.querySelector('[data-sv-sheet-toggle]');
      if (sheetToggle && rightRail) {
        sheetToggle.addEventListener('click', function () {
          var cur = rightRail.getAttribute('data-sv-sheet-state') || 'collapsed';
          var next = cur === 'collapsed' ? 'expanded' : 'collapsed';
          rightRail.setAttribute('data-sv-sheet-state', next);
          sheetToggle.setAttribute('aria-expanded', next === 'expanded' ? 'true' : 'false');
          sheetToggle.textContent = next === 'expanded' ? 'Collapse' : 'Expand';
          if (leftInfo && next === 'expanded') leftInfo.setAttribute('data-sv-open', 'false');
        });
      }

      /* Mobile 3D touch-engage guard (pan-y default prevents scroll-jacking) */
      var engageBtn = studio.querySelector('[data-sv-3d-engage-btn]');
      if (engageBtn && center) {
        engageBtn.addEventListener('click', function () {
          var engaged = center.getAttribute('data-sv-3d-engaged') === 'true';
          var next = !engaged;
          center.setAttribute('data-sv-3d-engaged', next ? 'true' : 'false');
          engageBtn.setAttribute('aria-pressed', next ? 'true' : 'false');
          engageBtn.textContent = next ? 'Exit 3D Orbit (Enable Scroll)' : 'Interact with 3D Stage';
        });
      }

      /* View mode toggle (3D <-> 2D List View) */
      var viewToggle = studio.querySelector('[data-sv-view-toggle]');
      if (viewToggle) {
        viewToggle.addEventListener('click', function () {
          var cur = document.documentElement.getAttribute('data-sv-view-mode') || '3d';
          var next = cur === '2d' ? '3d' : '2d';
          if (SV.ecoStore) SV.ecoStore.setViewMode(next);
          else document.documentElement.setAttribute('data-sv-view-mode', next);
          viewToggle.setAttribute('aria-pressed', next === '2d' ? 'true' : 'false');
          viewToggle.textContent = next === '2d' ? 'Return to 3D Stage' : 'List View (2D)';
        });
      }

      /* Hotspot clicks -> open Desktop Left-Wing Info / Mobile Inspector Sheet */
      var hotspots = studio.querySelectorAll('[data-sv-hotspot]');
      Array.prototype.forEach.call(hotspots, function (btn) {
        btn.addEventListener('click', function () {
          Array.prototype.forEach.call(hotspots, function (b) { b.setAttribute('aria-pressed', 'false'); });
          btn.setAttribute('aria-pressed', 'true');
          var item = {
            sku_id: btn.getAttribute('data-sv-sku') || 'slot-item',
            title: btn.getAttribute('data-sv-title') || btn.textContent.trim(),
            fulfillment_type: btn.getAttribute('data-sv-fulfillment-type') || 'regular',
            bundle_eligible: btn.getAttribute('data-sv-bundle-eligible') === 'true',
            subtitle: btn.getAttribute('data-sv-subtitle') || ''
          };
          if (SV.ecoStore) SV.ecoStore.openInspector(item);
          if (leftInfo) {
            var titleEl = leftInfo.querySelector('[data-sv-inspector-title]');
            var subEl = leftInfo.querySelector('[data-sv-inspector-subtitle]');
            if (titleEl) titleEl.textContent = item.title;
            if (subEl) subEl.textContent = item.subtitle;
            leftInfo.setAttribute('data-sv-open', 'true');
            if (rightRail) rightRail.setAttribute('data-sv-sheet-state', 'collapsed');
          }
        });
      });

      /* Close left-wing inspector */
      var closeInfo = studio.querySelector('[data-sv-inspector-close]');
      if (closeInfo && leftInfo) {
        closeInfo.addEventListener('click', function () {
          leftInfo.setAttribute('data-sv-open', 'false');
          Array.prototype.forEach.call(hotspots, function (b) { b.setAttribute('aria-pressed', 'false'); });
          if (SV.ecoStore) SV.ecoStore.closeInspector();
        });
      }

      /* Rail tab switching */
      var tabs = studio.querySelectorAll('[data-sv-rail-tab]');
      var panels = studio.querySelectorAll('[data-sv-rail-panel]');
      Array.prototype.forEach.call(tabs, function (tab) {
        tab.addEventListener('click', function () {
          var target = tab.getAttribute('data-sv-rail-tab');
          Array.prototype.forEach.call(tabs, function (t) {
            t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
          });
          Array.prototype.forEach.call(panels, function (p) {
            p.hidden = p.getAttribute('data-sv-rail-panel') !== target;
          });
        });
      });
    });
  }

  function bindGlobalShellControls() {
    /* Market switcher */
    var marketSel = document.querySelector('[data-sv-market-select]');
    if (marketSel && SV.ecoStore) {
      marketSel.value = SV.ecoStore.getState().market;
      marketSel.addEventListener('change', function () {
        SV.ecoStore.setMarket(marketSel.value);
        hydrateShipping();
      });
    }

    /* Native <dialog> Cart Drawer */
    var drawer = document.querySelector('dialog[data-sv-cart-drawer]');
    var openBtns = document.querySelectorAll('[data-sv-cart-open]');
    var closeBtns = document.querySelectorAll('[data-sv-cart-close]');
    if (drawer) {
      Array.prototype.forEach.call(openBtns, function (btn) {
        btn.addEventListener('click', function () {
          if (typeof drawer.showModal === 'function' && !drawer.open) drawer.showModal();
          else drawer.setAttribute('open', '');
        });
      });
      Array.prototype.forEach.call(closeBtns, function (btn) {
        btn.addEventListener('click', function () {
          if (typeof drawer.close === 'function' && drawer.open) drawer.close();
          else drawer.removeAttribute('open');
        });
      });
      drawer.addEventListener('click', function (e) {
        if (e.target === drawer && typeof drawer.close === 'function') drawer.close();
      });
    }

    /* Sync cart count badges */
    function updateCounts() {
      if (!SV.ecoStore) return;
      var count = SV.ecoStore.getCartCount();
      var summary = SV.ecoStore.getBoxSummary();
      Array.prototype.forEach.call(document.querySelectorAll('[data-sv-cart-count]'), function (el) {
        el.textContent = String(count);
      });
      Array.prototype.forEach.call(document.querySelectorAll('[data-sv-box-count]'), function (el) {
        el.textContent = summary.count + '/' + summary.max_slots;
      });
      Array.prototype.forEach.call(document.querySelectorAll('[data-sv-box-total]'), function (el) {
        el.textContent = summary.formatted_total;
      });
    }
    updateCounts();
    global.addEventListener('sv:eco:change', updateCounts);
  }

  function boot() {
    var ctx = getPageSectorContext();
    var policy = getSectorPolicy(ctx.sector, ctx.subLayer);
    var tier = resolveTier(policy);
    document.documentElement.setAttribute('data-sv-fx-tier', tier);
    document.documentElement.setAttribute('data-sv-sector-active', policy.sector);

    /* Hard enforce zero WebGL inside trust or cart (4B) */
    if (!policy.allow3D || policy.webglBudget === 0) {
      releaseActiveWebGL();
      Array.prototype.forEach.call(document.querySelectorAll('[data-sv-stage="3d-primary"]'), function (st) {
        st.hidden = true;
      });
    }

    applyBundleEligibilityGates();
    initMotionReveals(policy);
    bindStudioControls();
    bindGlobalShellControls();
    hideAllDynamicShipping();

    emit('sv:driver:ready', {
      version: '2.0.0',
      sector: policy.sector,
      subLayer: policy.subLayer || '',
      tier: tier,
      webglBudget: policy.webglBudget
    });
  }

  SV.driver = {
    version: '2.0.0',
    R2_ALLOWED_ORIGIN: R2_ALLOWED_ORIGIN,
    HARD_TIMEOUT_MS: HARD_TIMEOUT_MS,
    getSectorPolicy: getSectorPolicy,
    getPageSectorContext: getPageSectorContext,
    resolveTier: resolveTier,
    getWebGLContextCount: getWebGLContextCount,
    releaseActiveWebGL: releaseActiveWebGL,
    loadR2Model: loadR2Model,
    hydrateShipping: hydrateShipping,
    hideAllDynamicShipping: hideAllDynamicShipping,
    applyBundleEligibilityGates: applyBundleEligibilityGates,
    boot: boot
  };

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})(window);
