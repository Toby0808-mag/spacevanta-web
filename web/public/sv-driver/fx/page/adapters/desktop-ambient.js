/* SpaceVanta SFX-4 Sub-Engine A — Desktop Ambient Adapter (desktop-ambient.js · A / VA-03 · L5@v01)
 * Loaded on demand ONLY on desktop fine-pointer viewports (<= 30 KB gz).
 * Features: Seam-In, C2 velocity gate (FAST_SKIP >0.55 px/ms, 7:3 tidal glide 0.02..0.55, >=420ms 160px bevel),
 * passive scroll 1px ruler + 30%-65% reading-band ~260ms optical detent, Z3 r3 golden-ratio bi-harmonic light layer,
 * YIELD_HOTSPOT over 3D/canvas/video, 600ms idle & tab-hidden rAF suspension.
 */
(function (global) {
  'use strict';

  var PHI = 1.61803398875;
  var PHI_INV = 0.61803398875;
  var V_MIN = 0.02;
  var V_MAX = 0.55;
  var DIST_MAX = 90;
  var DWELL_MS = 420;
  var DWELL_DRIFT = 6;
  var SCROLL_V_MIN = 0.03;
  var SCROLL_V_MAX = 2.2;
  var DETENT_MS = 260;
  var IDLE_SUSPEND_MS = 600;

  function createDesktopAdapter(ctx) {
    var running = false;
    var rafId = 0;
    var lastActivityTs = 0;
    var lastPtr = { x: 0, y: 0, t: 0, valid: false };
    var dwellAnchor = { x: 0, y: 0, t: 0, seam: null };
    var lastScroll = { y: global.scrollY || 0, t: 0 };
    var scrollRatio = 0;
    var z3Layers = [];
    var detentTimers = typeof WeakMap === 'function' ? new WeakMap() : null;
    var phaseStart = (global.performance && performance.now()) || Date.now();

    function now() {
      return (global.performance && typeof performance.now === 'function') ? performance.now() : Date.now();
    }

    function clearAllSeams(reason) {
      var seams = ctx.getSeams();
      for (var i = 0; i < seams.length; i++) {
        var el = seams[i];
        el.style.setProperty('--sv-seam-energy', '0');
        el.style.setProperty('--sv-seam-bevel', '0');
        el.removeAttribute('data-sv-seam-detent');
      }
      ctx.reportMetrics(0, reason || 'CLEARED');
    }

    function mountZ3LightLayers() {
      teardownZ3LightLayers();
      if (ctx.getTier() !== 'r3') return;
      var hosts = document.querySelectorAll('[data-sv-zone="z3"], [data-sv-zone="Z3"], [data-sv-seam="z3-stage"]');
      for (var i = 0; i < hosts.length; i++) {
        var host = hosts[i];
        if (host.closest && host.closest('[data-sv-food-window], [data-sv-zone="z1"], [data-sv-zone="Z1"]')) continue;
        if (host.querySelector('.sv-sf-z3-light')) continue;
        var cs = global.getComputedStyle ? global.getComputedStyle(host) : null;
        if (cs && cs.position === 'static') {
          host.style.position = 'relative';
        }
        var wrap = document.createElement('div');
        wrap.className = 'sv-sf-z3-light';
        wrap.setAttribute('aria-hidden', 'true');
        var band = document.createElement('div');
        band.className = 'sv-sf-z3-light__band';
        wrap.appendChild(band);
        host.insertBefore(wrap, host.firstChild);
        z3Layers.push({ host: host, wrap: wrap, band: band });
      }
    }

    function teardownZ3LightLayers() {
      for (var i = 0; i < z3Layers.length; i++) {
        var w = z3Layers[i].wrap;
        if (w && w.parentNode) w.parentNode.removeChild(w);
      }
      z3Layers = [];
    }

    function tick(ts) {
      rafId = 0;
      if (!running || document.hidden || ctx.isYielded()) return;

      var tier = ctx.getTier();
      var spec = ctx.getProfileSpec();

      /* Update 1px top scroll ruler */
      document.documentElement.style.setProperty('--sv-sf-scroll-ratio', scrollRatio.toFixed(4));

      /* Check dwell bevel convergence (>= 420ms within 6px) */
      if (tier !== 'r1' && spec.allowBevel && dwellAnchor.seam && (ts - dwellAnchor.t) >= DWELL_MS) {
        dwellAnchor.seam.style.setProperty('--sv-seam-bevel', '1');
        dwellAnchor.seam.style.setProperty('--sv-seam-energy', '0.95');
        ctx.reportMetrics(1, 'BEVEL_DWELL');
      }

      /* Z3 r3 Golden-Ratio Bi-Harmonic Caustic Wave (no mechanical sine repetition) */
      if (tier === 'r3' && z3Layers.length) {
        var elapsed = (ts - phaseStart) * 0.00055;
        for (var i = 0; i < z3Layers.length; i++) {
          var wave = 0.62 * Math.sin(elapsed + i * 0.9) + 0.38 * Math.sin(PHI * elapsed * 1.15 - PHI_INV * i);
          var shiftPct = (wave * 14).toFixed(2);
          var op = (0.14 + 0.08 * (0.5 + 0.5 * wave)).toFixed(3);
          z3Layers[i].band.style.transform = 'translate3d(' + shiftPct + '%, 0, 0)';
          z3Layers[i].band.style.opacity = op;
        }
      }

      /* Suspend rAF when idle > 600ms (unless r3 visible light layer is active) */
      var keepWarm = (tier === 'r3' && z3Layers.length > 0 && (ts - lastActivityTs) < 4000);
      if ((ts - lastActivityTs) < IDLE_SUSPEND_MS || keepWarm) {
        rafId = global.requestAnimationFrame(tick);
      }
    }

    function scheduleTick() {
      lastActivityTs = now();
      if (!rafId && running && !document.hidden) {
        rafId = global.requestAnimationFrame(tick);
      }
    }

    function onPointerMove(e) {
      if (!running) return;
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;

      if (ctx.isHotspotYieldTarget(e.target)) {
        ctx.setYield(true);
        clearAllSeams('YIELD_HOTSPOT');
        return;
      }
      if (ctx.isYielded()) {
        ctx.setYield(false);
      }

      var t = now();
      var x = e.clientX;
      var y = e.clientY;
      var v = 0;
      if (lastPtr.valid && t > lastPtr.t) {
        var dist = Math.hypot(x - lastPtr.x, y - lastPtr.y);
        v = dist / (t - lastPtr.t);
      }
      lastPtr = { x: x, y: y, t: t, valid: true };

      /* Fast sweep -> FAST_SKIP (zero stain on warm paper) */
      if (v > V_MAX) {
        dwellAnchor.seam = null;
        clearAllSeams('FAST_SKIP');
        return;
      }

      var visible = ctx.getVisibleSeams();
      if (!visible.length) return;

      var tier = ctx.getTier();
      var spec = ctx.getProfileSpec();
      var maxActive = tier === 'r1' ? 1 : (spec.maxPrimary + spec.maxSecondary);
      if (maxActive <= 0) return;

      /* Score seams by normal distance to top structural edge */
      var scored = [];
      for (var i = 0; i < visible.length; i++) {
        var el = visible[i];
        var r = el.getBoundingClientRect();
        if (x < r.left - 24 || x > r.right + 24) continue;
        var dy = Math.abs(y - r.top);
        if (dy <= DIST_MAX) {
          scored.push({ el: el, rect: r, dy: dy });
        }
      }
      scored.sort(function (a, b) { return a.dy - b.dy; });

      var activeCount = 0;
      for (var j = 0; j < visible.length; j++) {
        var node = visible[j];
        var hit = null;
        for (var s = 0; s < scored.length && s < maxActive; s++) {
          if (scored[s].el === node) { hit = scored[s]; break; }
        }
        if (hit && v >= V_MIN) {
          var relX = Math.max(0, Math.min(100, ((x - hit.rect.left) / Math.max(1, hit.rect.width)) * 100));
          var prox = 1 - (hit.dy / DIST_MAX);
          var energy = (s === 0 ? 0.70 : 0.30) * prox;
          node.style.setProperty('--sv-seam-x', relX.toFixed(1) + '%');
          node.style.setProperty('--sv-seam-energy', energy.toFixed(3));
          if (node !== dwellAnchor.seam) node.style.setProperty('--sv-seam-bevel', '0');
          activeCount++;
        } else if (node !== dwellAnchor.seam) {
          node.style.setProperty('--sv-seam-energy', '0');
          node.style.setProperty('--sv-seam-bevel', '0');
        }
      }

      /* Track dwell anchor (within 6px drift for >= 420ms -> 5:5 metallic bevel) */
      if (scored.length) {
        var primary = scored[0].el;
        if (dwellAnchor.seam !== primary || Math.hypot(x - dwellAnchor.x, y - dwellAnchor.y) > DWELL_DRIFT) {
          dwellAnchor = { x: x, y: y, t: t, seam: primary };
          primary.style.setProperty('--sv-seam-bevel', '0');
        }
      } else {
        dwellAnchor.seam = null;
      }

      ctx.reportMetrics(activeCount, activeCount > 0 ? 'TIDAL_GLIDE' : 'IDLE');
      scheduleTick();
    }

    function onScroll() {
      if (!running || ctx.isYielded()) return;
      var t = now();
      var y = global.scrollY || document.documentElement.scrollTop || 0;
      var maxScroll = Math.max(1, (document.documentElement.scrollHeight || 1) - (global.innerHeight || 1));
      scrollRatio = Math.max(0, Math.min(1, y / maxScroll));

      var dt = Math.max(1, t - lastScroll.t);
      var sv = Math.abs(y - lastScroll.y) / dt;
      lastScroll = { y: y, t: t };

      /* Reading band 30%-65% optical detent (~260ms, passive zero preventDefault) */
      if (ctx.getTier() !== 'r1' && sv >= SCROLL_V_MIN && sv <= SCROLL_V_MAX) {
        var vh = global.innerHeight || 900;
        var bandTop = vh * 0.30;
        var bandBot = vh * 0.65;
        var visible = ctx.getVisibleSeams();
        for (var i = 0; i < visible.length; i++) {
          var el = visible[i];
          var r = el.getBoundingClientRect();
          if (r.top >= bandTop && r.top <= bandBot) {
            el.setAttribute('data-sv-seam-detent', 'true');
            if (detentTimers) {
              var prev = detentTimers.get(el);
              if (prev) clearTimeout(prev);
              (function (targetEl) {
                detentTimers.set(targetEl, setTimeout(function () {
                  targetEl.removeAttribute('data-sv-seam-detent');
                }, DETENT_MS));
              })(el);
            }
            ctx.reportMetrics(1, 'WHEEL_DETENT');
            break;
          }
        }
      }
      scheduleTick();
    }

    function onVisibility() {
      if (document.hidden && rafId) {
        global.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function onWebGLContextLost() {
      teardownZ3LightLayers();
      ctx.degradeToR2('WEBGL_CONTEXT_LOST');
    }

    return {
      start: function () {
        if (running) return;
        running = true;
        mountZ3LightLayers();
        global.addEventListener('pointermove', onPointerMove, { passive: true });
        global.addEventListener('scroll', onScroll, { passive: true });
        document.addEventListener('visibilitychange', onVisibility);
        global.addEventListener('webglcontextlost', onWebGLContextLost, { passive: true });
        scheduleTick();
      },
      refresh: function () {
        mountZ3LightLayers();
      },
      onProfileChange: function () {
        clearAllSeams('PROFILE_CHANGE');
        mountZ3LightLayers();
      },
      onYield: function (isYielded) {
        if (isYielded) clearAllSeams('YIELD_HOTSPOT');
      },
      destroy: function () {
        running = false;
        if (rafId) { global.cancelAnimationFrame(rafId); rafId = 0; }
        global.removeEventListener('pointermove', onPointerMove);
        global.removeEventListener('scroll', onScroll);
        document.removeEventListener('visibilitychange', onVisibility);
        global.removeEventListener('webglcontextlost', onWebGLContextLost);
        teardownZ3LightLayers();
        clearAllSeams('DESTROYED');
      }
    };
  }

  if (global.SV && global.SV.seamField && typeof global.SV.seamField._registerAdapter === 'function') {
    global.SV.seamField._registerAdapter('desktop', createDesktopAdapter);
  }
})(window);
