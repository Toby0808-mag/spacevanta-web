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

  /* Vision owns its trigger as soon as the host is present. Decode its modules on demand. */
  var visionModules, visionStyles;
  host.ownsVisionTrigger = function (trigger) {
    return !!trigger?.closest('[data-sv-capsule="vision"][data-sv-capsule-driver="SFX-4-VISION-JOURNEY-SPACE"]');
  };
  function assetUrl(key) { return new URL(host.resolve(key), D.baseURI).href; }
  function loadVision() {
    if (!visionStyles) {
      visionStyles = Promise.all([
        'sv-driver/fx/page/sv-fx-page-spatial-v2.css',
        'sv-driver/fx/sv-vision-journey-driver-v2.css'
      ].map(function (key) {
        return new Promise(function (resolve, reject) {
          var link = D.createElement('link');
          link.rel = 'stylesheet';
          link.href = assetUrl(key);
          link.onload = resolve;
          link.onerror = function () { link.remove(); reject(new Error('Vision stylesheet failed to load')); };
          D.head.appendChild(link);
        });
      })).catch(function (error) { visionStyles = null; throw error; });
    }
    if (!visionModules) {
      visionModules = Promise.all([
        import(assetUrl('sv-model/space/sv-engine-core-v2.js')),
        import(assetUrl('sv-driver/fx/sv-vision-journey-driver-v2.js'))
      ]).catch(function (error) { visionModules = null; throw error; });
    }
    return Promise.all([visionModules, visionStyles]).then(function (result) { return result[0]; });
  }
  var visions = new WeakMap();
  var visionCapsule = {
    mount: function (element, dataset, arbiter) {
      if (visions.has(element)) return visions.get(element);
      var instance, pending, disposed = false;
      var handle = {
        open: function (trigger) {
          if (instance || pending) return;
          pending = loadVision().then(function (modules) {
            if (disposed || !element.isConnected) return;
            instance = modules[1].createVisionJourneyDriver({ frame: modules[0].getPageFrame(G) });
            instance.mount(element, dataset, arbiter);
            instance.open(trigger, trigger.dataset.svVisionPortalTrigger);
          }).catch(function () {
            if (!disposed && G.SVFxPageSpatialV2?.openVisionPortal) {
              G.SVFxPageSpatialV2.openVisionPortal(trigger, trigger.dataset.svVisionPortalTrigger);
            }
          }).finally(function () { pending = null; });
        },
        unmount: function () {
          disposed = true;
          instance?.unmount();
          visions.delete(element);
        }
      };
      visions.set(element, handle);
      return handle;
    }
  };
  host.register('vision', visionCapsule);
  D.addEventListener('click', function (event) {
    var trigger = event.target.closest?.('[data-sv-vision-portal-trigger]');
    if (!host.ownsVisionTrigger(trigger)) return;
    event.preventDefault();
    var element = trigger.closest('[data-sv-capsule="vision"]');
    visionCapsule.mount(element, element.dataset, G.SVElevationArbiter).open(trigger);
  }, true);

  /* Load each controller after a paint, then run optional FX in a separate queue. */
  function runShellScripts(scripts, done, startWhenIdle) {
    function next() {
      var src = scripts.shift();
      if (!src) { done(); return; }
      var script = D.createElement('script');
      script.src = src;
      script.onload = script.onerror = schedule;
      D.head.appendChild(script);
    }
    function schedule() {
      if (scripts.length) G.requestAnimationFrame(function () { G.setTimeout(next, 0); });
      else done();
    }
    if (startWhenIdle && G.requestIdleCallback) G.requestIdleCallback(schedule, { timeout: 300 });
    else schedule();
  }
  function loadShellFx() {
    var main = D.getElementById('MainContent');
    var mode = main && main.getAttribute('data-sv-trust-mode');
    var controllers = Array.from(D.querySelectorAll('[data-sv-shell-controller]'), function (entry) {
      return entry.getAttribute('href');
    }).filter(Boolean);
    var sources = new Set(), effects = new Set(), spatial = new Set();
    if (mode !== 'policy-lite') D.querySelectorAll('[data-sv-shell-script]').forEach(function (entry) {
      var kind = entry.getAttribute('data-sv-shell-script');
      if (kind === 'flow' && (mode === 'about' || mode === 'contact' ||
          (main && main.getAttribute('data-sv-sub-layer') === '4B'))) return;
      var src = entry.getAttribute('data-sv-shell-src');
      if (src) (kind === 'source' ? sources : kind === 'spatial' ? spatial : effects).add(src);
    });
    runShellScripts(controllers, function () {
      if (!sources.size && !effects.size && !spatial.size) return;
      afterLcp(function () {
        runShellScripts(Array.from(sources), function () {
          runShellScripts(Array.from(effects), function () {
            if (spatial.size) runShellScripts(Array.from(spatial), function () {}, true);
          });
        }, sources.size > 0);
      });
    });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', loadShellFx, { once: true });
  else loadShellFx();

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

  /* ---- Step 1: empty-box flag (MTO hides its sticky bar while Active Box is 0/6) ---- */
  function boxCount() {
    var st = G.SVEcoStore; if (!st || typeof st.getState !== 'function') return -1;
    try {
      var x = st.getState(), bx = (x.boxes || []).filter(function (b) { return b && b.box_id === x.active_box_id; })[0] || (x.boxes || [])[0];
      return bx && bx.slots ? bx.slots.filter(function (i) { return i && i.isPrivilegeCompanion !== true && i.is_privilege_companion !== true; }).length : 0;
    } catch (_) { return -1; }
  }
  function syncBoxFlag() { var n = boxCount(); if (n < 0) return; D.documentElement.setAttribute('data-sv-box-empty', n === 0 ? 'true' : 'false'); }
  G.addEventListener('sv:eco:change', syncBoxFlag);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', syncBoxFlag); else syncBoxFlag();
  G.setTimeout(syncBoxFlag, 400);

  /* ---- Step 1: warm-paper image skeleton states (no coral / broken-image blocks) ---- */
  function skel(img) {
    if (!img || img.__svSkel || img.hasAttribute('data-sv-photo-pending')) return;
    img.__svSkel = 1;
    if (img.complete && img.naturalWidth > 0) return;
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) { img.setAttribute('data-sv-img-failed', 'true'); return; }
    img.classList.add('is-sv-skel');
    img.addEventListener('load', function () { img.classList.remove('is-sv-skel'); img.removeAttribute('data-sv-img-failed'); });
    img.addEventListener('error', function () { img.classList.remove('is-sv-skel'); img.setAttribute('data-sv-img-failed', 'true'); });
  }
  var imageQueue = new Set(), imageSlicePending = false;
  function runImageSlice() {
    var deadline = G.performance.now() + 12;
    for (var img of imageQueue) {
      imageQueue.delete(img);
      if (img.isConnected) skel(img);
      if (G.performance.now() >= deadline) break;
    }
    if (imageQueue.size) scheduleImages();
    else imageSlicePending = false;
  }
  function scheduleImages() {
    if (G.requestIdleCallback) G.requestIdleCallback(runImageSlice, { timeout: 350 });
    else G.requestAnimationFrame(function () { G.setTimeout(runImageSlice, 0); });
  }
  function queueImages(root) {
    if (root.matches && root.matches('img')) imageQueue.add(root);
    root.querySelectorAll('img').forEach(function (img) { imageQueue.add(img); });
    if (!imageSlicePending && imageQueue.size) {
      imageSlicePending = true;
      afterLcp(scheduleImages);
    }
  }
  function watchImages() {
    var root = D.querySelector('main');
    if (!root) return;
    queueImages(root);
    if (!G.MutationObserver) return;
    new G.MutationObserver(function (records) {
      records.forEach(function (record) {
        record.addedNodes.forEach(function (node) { if (node.nodeType === 1) queueImages(node); });
      });
    }).observe(root, { childList: true, subtree: true });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', watchImages); else watchImages();

  /* Customer Help clears text, LOCK-Z1, and the full outline of marked banners. */
  var FG = host.fabGuard = { dy: 0, runs: 0, pending: false };
  var Z1_SEL = '[data-sv-zone="z1" i],[data-sv-z-zone="z1" i],[data-sv-price],.sv-bundle-priv-bar,.sv-bundle-quote-strip,.sv-pdp-cta-primary,[data-sv-pdp-add-cart]';
  var TXT_SEL = 'main p,main h1,main h2,main h3,main li,main strong,main label,main summary,main button,main a,main select,main input';
  var CARD_SEL = '[data-sv-fab-clearance]';
  var CARD_CLEARANCE = 14;
  var GUARD_SEL = Z1_SEL + ',' + TXT_SEL + ',' + CARD_SEL;
  function inter(a, b, pad) {
    return a.left < b.right + pad && a.right > b.left - pad && a.top < b.bottom + pad && a.bottom > b.top - pad;
  }
  function distance(a, b) {
    return Math.hypot(Math.max(b.left - a.right, a.left - b.right, 0),
      Math.max(b.top - a.bottom, a.top - b.bottom, 0));
  }
  function guardRects(fabRect, vh) {
    var list = [];
    D.querySelectorAll(GUARD_SEL).forEach(function (el) {
      if (el.closest('.sv-help-drawer,[hidden]')) return;
      if (el.checkVisibility && !el.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true })) return;
      var b = el.getBoundingClientRect();
      if (!(b.width > 0 && b.height > 0 && b.bottom > 0 && b.top < vh)) return;
      var z1 = el.matches(Z1_SEL), card = el.matches(CARD_SEL), pad = z1 ? 16 : card ? CARD_CLEARANCE : 6;
      if (fabRect.right <= b.left - pad || fabRect.left >= b.right + pad) return;
      if (G.getComputedStyle(el).visibility === 'hidden') return;
      list.push({ rect: b, pad: pad, card: card });
    });
    return list.sort(function (a, b) { return b.rect.top - b.pad - (a.rect.top - a.pad); });
  }
  function guardRun() {
    FG.pending = false; FG.runs++;
    var fab = D.querySelector('.sv-help-fab'); if (!fab || fab.hidden) return;
    var vh = G.innerHeight || 800, r = fab.getBoundingClientRect(); if (!r.width) return;
    var base = { left: r.left, right: r.right, top: r.top - FG.dy, bottom: r.bottom - FG.dy };
    var dy = 0;
    guardRects(base, vh).forEach(function (hit) {
      var candidate = { left: base.left, right: base.right, top: base.top + dy, bottom: base.bottom + dy };
      if (inter(candidate, hit.rect, hit.pad)) dy = hit.rect.top - hit.pad - base.bottom;
    });
    var yielded = dy < -(vh * 0.5) || base.top + dy < 0;
    if (yielded) dy = 0;
    if (yielded !== !!FG.yielded) {
      FG.yielded = yielded;
      if (yielded) fab.setAttribute('data-sv-fab-guard', 'yield');
      else fab.removeAttribute('data-sv-fab-guard');
    }
    if (dy !== FG.dy) { FG.dy = dy; fab.style.setProperty('--sv-fab-guard-y', dy + 'px'); }
  }
  function guardSched() { if (FG.pending) return; FG.pending = true; (G.requestAnimationFrame || setTimeout)(guardRun); }
  G.addEventListener('scroll', guardSched, { passive: true }); G.addEventListener('resize', guardSched, { passive: true });
  D.addEventListener('DOMContentLoaded', guardSched); G.addEventListener('load', function () { setTimeout(guardSched, 600); });
  D.addEventListener('toggle', guardSched, true);
  G.addEventListener('sv:eco:change', guardSched);
  /* Probe for verification: max overlap (px) of the FAB with visible text blocks, min distance to Z1 */
  host.fabProbe = function () {
    var fab = D.querySelector('.sv-help-fab'); if (!fab || fab.hidden || fab.getAttribute('data-sv-fab-guard') === 'yield') return { present: false, yielded: !!(fab && fab.getAttribute('data-sv-fab-guard') === 'yield'), fabTextOverlapPx: 0, minDistanceToZ1Px: 999, minDistanceToCardBorderPx: null };
    var r = fab.getBoundingClientRect(), vh = G.innerHeight, over = 0, md = 999;
    D.querySelectorAll(TXT_SEL + ',[data-sv-price]').forEach(function (e) {
      if (e.closest('.sv-help-fab,.sv-help-drawer')) return;
      var b = e.getBoundingClientRect(); if (!b.width || b.bottom < 0 || b.top > vh) return;
      var ox = Math.min(r.right, b.right) - Math.max(r.left, b.left), oy = Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top);
      if (ox > 0 && oy > 0) over = Math.max(over, Math.min(ox, oy));
    });
    D.querySelectorAll(Z1_SEL).forEach(function (e) {
      if (e.closest('.sv-help-fab,.sv-help-drawer,[hidden]')) return;
      var b = e.getBoundingClientRect(); if (!b.width || b.bottom < 0 || b.top > vh) return;
      md = Math.min(md, Math.floor(distance(r, b)));
    });
    var cardDistance = Infinity, cardOverlap = false;
    D.querySelectorAll(CARD_SEL).forEach(function (el) {
      if (el.closest('[hidden]') || G.getComputedStyle(el).visibility === 'hidden') return;
      var b = el.getBoundingClientRect();
      if (!b.width || !b.height || b.bottom < 0 || b.top > vh) return;
      cardDistance = Math.min(cardDistance, distance(r, b));
      cardOverlap = cardOverlap || inter(r, b, 0);
    });
    return { present: true, fabTextOverlapPx: Math.round(over), minDistanceToZ1Px: md,
      minDistanceToCardBorderPx: isFinite(cardDistance) ? Math.floor(cardDistance) : null,
      fabCardOverlap: cardOverlap, guardDy: FG.dy };
  };
})(window);
