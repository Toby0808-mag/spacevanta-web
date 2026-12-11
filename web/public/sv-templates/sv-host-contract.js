/* SV Driver-Capsule Host Contract v1 | pure host layer: capsule registry, asset-map resolution, post-LCP sliced boot,
   Shopline editor re-mount, standard capsule events. No engine code. Codex SVEngineCore v2 drops in via SVCapsuleHost.register(). */
(function (G) {
  'use strict';
  var D = document, P = (G.location && G.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(P)) return;
  if (G.SVCapsuleHost && G.SVCapsuleHost.version) return;
  var drivers = {}, mounted = new WeakMap(), queue = [], sliceBusy = false;
  var host = G.SVCapsuleHost = { version: '1.0.0', drivers: drivers, queueDepth: 0, maxSliceMs: 0, mounts: 0, unmounts: 0 };

  function readMap() {
    var el = D.querySelector('script[data-sv-asset-map]'); if (!el) return {};
    if (el.__svMap) return el.__svMap;
    try { el.__svMap = JSON.parse(el.textContent || '{}'); } catch (_) { el.__svMap = {}; }
    return el.__svMap;
  }
  host.assetMap = readMap;
  host.resolve = function (key) {
    var m = readMap(); if (m[key] && String(m[key]).indexOf('{{') === -1) return m[key];
    return typeof G.__svResolveCdnAsset === 'function' ? G.__svResolveCdnAsset(key) : key;
  };
  host.r2Base = function () { var el = D.querySelector('script[data-sv-asset-map]'); return (el && el.getAttribute('data-sv-r2-base')) || 'https://assets.spacevanta.com/'; };

  host.register = function (kind, driver) {
    if (!driver || typeof driver.mount !== 'function') return false;
    drivers[kind] = driver;
    D.querySelectorAll('[data-sv-capsule="' + kind + '"]').forEach(enqueue);
    return true;
  };
  function emit(name, detail, el) { try { (el || G).dispatchEvent(new CustomEvent(name, { detail: detail || {}, bubbles: true })); } catch (_) {} }
  host.emit = emit;

  /* <=12ms slices, post-LCP, one capsule per slice */
  function pump() {
    if (sliceBusy) return; sliceBusy = true;
    var run = function () {
      var t0 = G.performance.now();
      while (queue.length && G.performance.now() - t0 < 12) {
        var el = queue.shift(); host.queueDepth = queue.length;
        if (mounted.has(el) || !el.isConnected) continue;
        var kind = el.getAttribute('data-sv-capsule'), d = drivers[kind];
        if (!d) continue;
        try { mounted.set(el, d.mount(el, el.dataset, G.SVElevationArbiter || null) || true); host.mounts++; el.setAttribute('data-sv-capsule-state', 'mounted'); emit('sv:capsule:mounted', { kind: kind }, el); } catch (e) { el.setAttribute('data-sv-capsule-state', 'failed'); }
        break;
      }
      var dt = G.performance.now() - t0; if (dt > host.maxSliceMs) host.maxSliceMs = dt;
      sliceBusy = false; if (queue.length) pump();
    };
    (G.requestIdleCallback ? G.requestIdleCallback(run, { timeout: 1200 }) : G.requestAnimationFrame(function () { setTimeout(run, 0); }));
  }
  function enqueue(el) { if (!el || mounted.has(el) || queue.indexOf(el) !== -1) return; queue.push(el); host.queueDepth = queue.length; afterLcp(pump); }
  var lcpDone = false, lcpWaiters = [];
  function afterLcp(fn) { if (lcpDone) return fn(); lcpWaiters.push(fn); }
  function releaseLcp() { if (lcpDone) return; lcpDone = true; lcpWaiters.splice(0).forEach(function (f) { f(); }); }
  try {
    var po = new PerformanceObserver(function (l) { if (l.getEntries().length) { clearTimeout(host._t); host._t = setTimeout(releaseLcp, 250); } });
    po.observe({ type: 'largest-contentful-paint', buffered: true });
    G.addEventListener('load', function () { setTimeout(releaseLcp, 400); }, { once: true });
    G.addEventListener('pointerdown', releaseLcp, { once: true, passive: true });
  } catch (_) { G.addEventListener('load', releaseLcp, { once: true }); }
  host.whenAfterLcp = afterLcp;

  /* Standard capsule events -> dataset hooks (drag fade on right whisper, left info drawer focus) */
  G.addEventListener('sv:capsule:drag-active', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-sv-capsule]') : D.querySelector('[data-sv-capsule]');
    var on = !!(e.detail && e.detail.active !== false); if (el) el.setAttribute('data-sv-capsule-drag', on ? 'active' : 'idle');
  }, true);
  G.addEventListener('sv:capsule:item-focus', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-sv-capsule]') : D.querySelector('[data-sv-capsule]');
    if (el) el.setAttribute('data-sv-capsule-focus', (e.detail && e.detail.id) || '');
  }, true);

  /* Shopline Theme Editor: re-mount without orphan canvases */
  function teardown(root) {
    (root || D).querySelectorAll('[data-sv-capsule]').forEach(function (el) {
      var m = mounted.get(el); if (m && typeof m.unmount === 'function') { try { m.unmount(); } catch (_) {} }
      mounted.delete(el); host.unmounts++;
      el.querySelectorAll('canvas').forEach(function (c) { try { var gl = c.getContext('webgl2') || c.getContext('webgl'); var x = gl && gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (_) {} if (c.parentNode) c.parentNode.removeChild(c); });
    });
  }
  function remount(root) { (root || D).querySelectorAll('[data-sv-capsule]').forEach(function (el) { el.removeAttribute('data-sv-capsule-state'); enqueue(el); });
    if (typeof G.__svRefreshBundle25d === 'function') G.__svRefreshBundle25d(); if (typeof G.__svRefreshMto25d === 'function') G.__svRefreshMto25d(); }
  ['shopline:section:load', 'section:load', 'shopline:section:reorder'].forEach(function (n) { D.addEventListener(n, function (e) { remount(e.target || D); emit('sv:capsule:remount', { via: n }); }); });
  ['shopline:section:unload', 'section:unload'].forEach(function (n) { D.addEventListener(n, function (e) { teardown(e.target || D); }); });
  host.teardown = teardown; host.remount = remount;

  /* Safe insets for hosts that declare data-sv-safe-insets */
  function insets() { D.querySelectorAll('[data-sv-safe-insets]').forEach(function (el) { el.style.setProperty('--sv-safe-bottom', 'env(safe-area-inset-bottom, 0px)'); }); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', insets); else insets();

  /* Cart 4B / ITP: dual-persist engraving/finish/dispatch/slot manifest (localStorage + cart attributes mirror) */
  host.persistProps = function (props) {
    try { G.localStorage.setItem('sv_props_v1', JSON.stringify(props || {})); } catch (_) {}
    try { D.cookie = 'sv_props_v1=' + encodeURIComponent(JSON.stringify(props || {})).slice(0, 1800) + ';path=/;max-age=1209600;SameSite=Lax'; } catch (_) {}
  };
  host.readProps = function () {
    try { var v = G.localStorage.getItem('sv_props_v1'); if (v) return JSON.parse(v); } catch (_) {}
    var m = /(?:^|;\s*)sv_props_v1=([^;]+)/.exec(D.cookie || ''); if (m) { try { return JSON.parse(decodeURIComponent(m[1])); } catch (_) {} }
    return {};
  };
})(window);
