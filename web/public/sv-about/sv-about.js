/**
 * SpaceVanta About & Origin-to-Door Seam Flow Runtime (web/public/sv-about/sv-about.js)
 * L5@v01 · Pure DOM + textContent (zero HTML-string concatenation).
 * 1) Weak r3 prod_scene_choco_v01 on-demand stage with 3000ms hard timeout silent fallback to S0 poster.
 * 2) /en-ca/ Phase 1 non-food gate & May-Sep warm season Craft Box Archive Showcase protection.
 * 3) SFX-4 Seam Flow reserved config hook (fx_seam_flow_config_url, default false -> static r1 diagram, 3000ms silent fallback).
 */
(function (global) {
  'use strict';

  var WARM_MONTHS = [5, 6, 7, 8, 9];
  var HARD_TIMEOUT_MS = 3000;

  function getQueryParams() {
    try {
      return new URLSearchParams((global.location && global.location.search) || '');
    } catch (_) {
      return new URLSearchParams('');
    }
  }

  function getMarketInfo() {
    var path = String((global.location && global.location.pathname) || '/');
    var match = /^\/([a-z]{2}-[a-z]{2})(?=\/|$)/i.exec(path);
    var prefix = match ? '/' + match[1].toLowerCase() : '';
    var code = match ? match[1].toLowerCase().split('-')[1] : 'us';
    var qs = getQueryParams();
    var testMarket = qs.get('sv_test_market');
    if (testMarket) {
      code = String(testMarket).trim().toLowerCase();
      if (code === 'ca') prefix = '/en-ca';
      else if (code === 'gb' || code === 'uk') { code = 'gb'; prefix = '/en-gb'; }
      else if (code === 'us') prefix = '/en-us';
    }
    return { code: code, prefix: prefix, isCA: code === 'ca' };
  }

  function getSeasonMode() {
    var qs = getQueryParams();
    var forced = qs.get('sv_test_season');
    if (forced === 'warm' || forced === 'cool') return forced;
    var month = new Date().getMonth() + 1;
    return WARM_MONTHS.indexOf(month) >= 0 ? 'warm' : 'cool';
  }

  function isMotionDisabled() {
    var qs = getQueryParams();
    if (qs.get('sv_motion') === 'off') return true;
    if (document.documentElement.getAttribute('data-sv-motion') === 'off') return true;
    if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    return false;
  }

  function is3dDisabled() {
    var qs = getQueryParams();
    if (qs.get('sv_3d') === 'off') return true;
    var sv = global.SpaceVanta;
    if (sv && sv.models && typeof sv.models.flags === 'function' && sv.models.flags().no3d) return true;
    return false;
  }

  function getGlobalFxFlags() {
    var dna = document.querySelector('[data-sv-dna]');
    var ds = (dna && dna.dataset) || {};
    var fxEnabled = ds.fxEnabled !== 'false';
    var fxPage = ds.fxPage !== 'false';
    return { fxEnabled: fxEnabled, fxPage: fxPage };
  }

  function applyMarketLinks(market) {
    if (!market.prefix) return;
    var links = document.querySelectorAll('[data-sv-market-href]');
    for (var i = 0; i < links.length; i++) {
      var raw = links[i].getAttribute('data-sv-market-href') || '';
      if (raw.charAt(0) === '/' && !/^\/[a-z]{2}-[a-z]{2}\//i.test(raw)) {
        links[i].setAttribute('href', market.prefix + raw);
      }
    }
  }

  function withTimeout(promise, ms) {
    return new Promise(function (resolve, reject) {
      var settled = false;
      var timer = setTimeout(function () {
        if (!settled) {
          settled = true;
          reject(new Error('SV_TIMEOUT_' + ms));
        }
      }, ms);
      Promise.resolve(promise).then(function (val) {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(val);
        }
      }).catch(function (err) {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(err);
        }
      });
    });
  }

  function initWeakR3Stage(market, season) {
    var hero = document.querySelector('[data-sv-module="sv_about_ecosystem_v01"]');
    if (!hero) return;
    var stage = hero.querySelector('[data-sv-about-stage]');
    var poster = hero.querySelector('[data-sv-about-poster]');
    var host3d = hero.querySelector('[data-sv-about-3d-host]');
    var btn = hero.querySelector('[data-sv-about-elevate]');
    var pill = hero.querySelector('[data-sv-about-showcase-pill]');
    var status = hero.querySelector('[data-sv-about-stage-status]');
    if (!stage || !poster || !host3d) return;

    var showcaseLocked = market.isCA || season === 'warm';
    if (showcaseLocked && pill) {
      var reason = market.isCA
        ? 'Craft Box Archive Showcase · Canada Hardware-First Market (Display Specimen Only)'
        : 'Craft Box Archive Showcase · May–Sep Warm Season (Display Specimen Only)';
      pill.textContent = reason;
      stage.setAttribute('data-sv-showcase-lock', market.isCA ? 'ca-nonfood' : 'warm-season');
    }

    var allow3d = hero.getAttribute('data-enable-weak-r3') !== 'false' && !is3dDisabled();
    if (!allow3d && btn) {
      btn.setAttribute('hidden', '');
      if (status) status.textContent = 'S0 2D Poster Locked · 3D Disabled';
      return;
    }

    function fallbackToCold(reasonText) {
      stage.setAttribute('data-sv-model-state', 'cold');
      host3d.setAttribute('hidden', '');
      poster.removeAttribute('hidden');
      if (btn) {
        btn.setAttribute('aria-pressed', 'false');
        btn.disabled = false;
        btn.textContent = 'Inspect Craft Box (Weak 3D)';
      }
      if (status) {
        status.textContent = reasonText || 'S0 2D Warm Poster Active (Silent Fallback)';
      }
    }

    if (!btn) return;
    var active = false;

    btn.addEventListener('click', function () {
      if (active) {
        active = false;
        if (host3d.__svGlbStage && typeof host3d.__svGlbStage.dispose === 'function') {
          try { host3d.__svGlbStage.dispose(); } catch (_) {}
        }
        host3d.replaceChildren();
        fallbackToCold('Returned to S0 2D Warm Poster · 0 WebGL');
        return;
      }

      var qs = getQueryParams();
      if (qs.get('sv_test_3d_timeout') === '1') {
        btn.disabled = true;
        if (status) status.textContent = 'Loading weak 3D craft box (3000ms guard)...';
        withTimeout(new Promise(function () {}), 120).catch(function () {
          active = false;
          fallbackToCold('S0 2D Warm Poster Active · 3000ms Timeout Silent Fallback');
        });
        return;
      }

      var sv = global.SpaceVanta;
      var sceneDriver = sv && sv.models && sv.models.scene;
      if (!sceneDriver || typeof sceneDriver.mountHot !== 'function') {
        fallbackToCold('S0 2D Warm Poster Active · Global 3D Driver Unavailable');
        return;
      }

      btn.disabled = true;
      if (status) status.textContent = 'Elevating to Weak r3 Craft Box (3000ms timeout guard)...';
      host3d.removeAttribute('hidden');

      withTimeout(
        sceneDriver.mountHot(host3d, 'sku_handmade_filled_choco', {
          lod: 'lod1',
          timeoutMs: HARD_TIMEOUT_MS
        }),
        HARD_TIMEOUT_MS
      ).then(function (res) {
        if (!res || res.mode === 'cold' || res.ok === false) {
          active = false;
          fallbackToCold('S0 2D Warm Poster Active · Silent Fallback');
          return;
        }
        active = true;
        stage.setAttribute('data-sv-model-state', 'weak-r3');
        poster.setAttribute('hidden', '');
        btn.disabled = false;
        btn.setAttribute('aria-pressed', 'true');
        btn.textContent = 'Return to S0 2D Poster';
        if (status) status.textContent = 'Weak r3 Craft Box Active (4000K Warm Studio)';
      }).catch(function () {
        active = false;
        host3d.replaceChildren();
        fallbackToCold('S0 2D Warm Poster Active · 3000ms Timeout Silent Fallback');
      });
    });
  }

  function initSeamFlowSlot() {
    var stage = document.querySelector('[data-sv-fx="sfx-4-seam-flow"]');
    if (!stage) return;
    var statusEl = stage.querySelector('[data-sv-fx-status]');
    var enabled = stage.getAttribute('data-sv-fx-enabled') === 'true';
    var configUrl = String(stage.getAttribute('data-sv-fx-config') || '').trim();
    var globalFx = getGlobalFxFlags();

    if (isMotionDisabled()) {
      document.documentElement.setAttribute('data-sv-motion', 'off');
      stage.setAttribute('data-sv-fx-state', 'r1-static');
      if (statusEl) statusEl.textContent = 'Static r1 Archival Diagram Active (Reduced Motion)';
      return;
    }

    if (!enabled || !configUrl || !globalFx.fxEnabled || !globalFx.fxPage) {
      stage.setAttribute('data-sv-fx-state', 'r1-static');
      return;
    }

    var sv = global.SpaceVanta;
    var mountFn = sv && sv.fx && typeof sv.fx.mountPageFlow === 'function' ? sv.fx.mountPageFlow : null;
    if (!mountFn) {
      stage.setAttribute('data-sv-fx-state', 'r1-static');
      if (statusEl) statusEl.textContent = 'Static r1 Archival Diagram Active · SFX-4 Runtime Deferred';
      return;
    }

    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, HARD_TIMEOUT_MS);

    fetch(configUrl, { method: 'GET', credentials: 'omit', signal: ctl ? ctl.signal : undefined })
      .then(function (res) {
        if (!res.ok) throw new Error('SFX4_CONFIG_HTTP_' + res.status);
        return res.json();
      })
      .then(function (profile) {
        mountFn(stage, profile);
        stage.setAttribute('data-sv-fx-state', 'sfx4-active');
        if (statusEl) statusEl.textContent = 'SFX-4 Origin-to-Door Seam Flow Active';
      })
      .catch(function () {
        stage.setAttribute('data-sv-fx-state', 'r1-static');
        if (statusEl) statusEl.textContent = 'Static r1 Archival Diagram Active (Silent Fallback)';
      })
      .finally(function () {
        clearTimeout(timer);
      });
  }

  function boot() {
    var market = getMarketInfo();
    var season = getSeasonMode();
    applyMarketLinks(market);
    initWeakR3Stage(market, season);
    initSeamFlowSlot();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
