/* SV Model-Space ambient boot (shared, cold). One continuous stage: live ambient 3D when capable, same-container 2.5D tray otherwise. No user-facing mode switch. */
(function (global) {
  'use strict';
  var pn = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pn)) return;
  /* ---- State 0 ambient boot: one continuous stage, capability-decided (no user-facing 3D/2.5D mode switch) ---- */
  (function ambientBoot() {
    var engineLoad;
    function cdnAsset(u) { return (typeof global.__svResolveCdnAsset === 'function') ? global.__svResolveCdnAsset(u) : u; }
    function loadBundleEngine(host) {
      if (global.SVModelSpaceSource) return Promise.resolve(global.SVModelSpaceSource);
      if (!engineLoad) engineLoad = new Promise(function (resolve, reject) {
        var script = document.createElement('script');
        var to = Number(host.dataset.svMspTimeoutMs); if (!(to > 0)) to = 3000;
        var timer = setTimeout(function () { reject(new Error('ENGINE_TIMEOUT')); }, to);
        script.onload = function () { clearTimeout(timer); resolve(global.SVModelSpaceSource); };
        script.onerror = function () { clearTimeout(timer); reject(new Error('ENGINE_LOAD_FAILED')); };
        script.src = cdnAsset(host.dataset.svMspEngine || 'sv-model/space/sv-model-space-source-v1.js');
        document.head.appendChild(script);
      });
      return engineLoad;
    }
    function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
    ready(function () {
      var host = document.querySelector('[data-sv-msp-lazy="declarative"][data-sv-model-space-preset]');
      var amb = host && host.querySelector('[data-sv-model-space-ambient]');
      if (!host || !amb) return;
      var html = document.documentElement;
      var poster = amb.querySelector('.sv-msp-state0-picture img');
      if (poster) {
        var sources = Array.from(poster.parentElement.querySelectorAll('source[data-sv-poster-key]'));
        var posterAttempt = 0;
        function recoverPoster() {
          if (posterAttempt >= 2) return;
          if (posterAttempt++ === 0) {
            var active = sources.find(function (source) { return !source.media || global.matchMedia(source.media).matches; });
            var map = document.getElementById('sv-cdn-asset-map');
            var base = map && map.dataset.svR2Base;
            if (active && base && poster.currentSrc !== poster.src) {
              sources.forEach(function (source) { source.remove(); });
              poster.src = new URL(active.dataset.svPosterKey, base).href;
              return;
            }
          }
          posterAttempt = 2;
          sources.forEach(function (source) { source.remove(); });
          if (host.dataset.svMspPosterPng) poster.src = host.dataset.svMspPosterPng;
        }
        poster.addEventListener('error', recoverPoster);
        if (poster.complete && !poster.naturalWidth) recoverPoster();
      }
      function setMode(m) {
        html.setAttribute('data-sv-view-mode', m);
        try { localStorage.setItem('sv_view_pref_v2', m === '2d' ? '2d-minimal' : '3d-spatial'); } catch (_) {}
        try { if (global.SVEcoStore && typeof global.SVEcoStore.setViewMode === 'function') global.SVEcoStore.setViewMode(m); } catch (_) {}
      }
      function toFallback(reason) {
        if (reason === 'ambient-timeout' || reason === 'engine-load-failed') glSet('0');
        amb.setAttribute('data-sv-ambient-state', 'fallback');
        host.setAttribute('data-sv-ambient-fallback-reason', reason || 'unavailable');
        setMode('2d');
        if (typeof global.__svRefreshBundle25d === 'function') global.__svRefreshBundle25d();
        if (typeof global.__svRefreshMto25d === 'function') global.__svRefreshMto25d();
      }
      function glCap() { try { return global.localStorage.getItem('sv_gl_cap_v1') || ''; } catch (_) { return ''; } }
      function glSet(v) { try { global.localStorage.setItem('sv_gl_cap_v1', v); } catch (_) {} }
      function eligible() {
        var q = (global.location && global.location.search) || '';
        if (/[?&]sv_fx_model=off(&|$)/.test(q)) return 'flag-off';
        if (/[?&]sv_tier=(r1|2d)(&|$)/.test(q)) return 'tier-2d';
        try { if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'reduced-motion'; } catch (_) {}
        var c = global.navigator && global.navigator.connection;
        if (c && c.saveData) return 'save-data';
        if (global.navigator && global.navigator.deviceMemory && global.navigator.deviceMemory <= 2) return 'low-memory';
        if (glCap() === '0') return 'no-webgl';
        return '';
      }
      var why = eligible();
      if (why) { toFallback(why); return; }
      setMode('3d');
      var started = false;
      function start() {
        if (started) return;
        started = true;
        loadBundleEngine(host).then(function () {
          var t0 = Date.now();
          (function poll() {
            var st = amb.getAttribute('data-sv-ambient-state');
            if (st === 'live') { glSet('1'); return; }
            if (html.getAttribute('data-sv-model-space-state') === 'STATE_2_ASCENDED') return;
            if (Date.now() - t0 > 3000) { toFallback('ambient-timeout'); return; }
            setTimeout(poll, 120);
          })();
        }).catch(function () { toFallback('engine-load-failed'); });
      }
      function schedule() {
        var go = function () { if (global.requestIdleCallback) global.requestIdleCallback(start, { timeout: 2200 }); else setTimeout(start, 400); };
        if (global.SVCapsuleHost && typeof global.SVCapsuleHost.whenAfterLcp === 'function') {
          global.SVCapsuleHost.whenAfterLcp(go);
        } else if (document.readyState === 'complete') go();
        else global.addEventListener('load', go, { once: true });
      }
      if (typeof IntersectionObserver === 'function') {
        var io = new IntersectionObserver(function (es) {
          if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); schedule(); }
        }, { rootMargin: '200px' });
        io.observe(amb);
      } else schedule();
    });
  })();
})(window);
