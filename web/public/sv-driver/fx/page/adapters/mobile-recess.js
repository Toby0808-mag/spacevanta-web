/* SpaceVanta SFX-4 Sub-Engine B — Mobile Recess Adapter (mobile-recess.js · A / VA-03 · L5@v01)
 * Loaded on demand ONLY on mobile coarse-pointer / narrow (<768px) viewports (<= 30 KB gz).
 * Features: passive touch proximity (220px single nearest structural seam, 120ms, 0.70 half-tier peak, zero blank ripple),
 * 375px zero-overflow -Z 3-layer Pocket Diorama Recess (0 / -8 / -16px, 2-4px inverse parallax, ZERO gyroscope prompts),
 * zero click interception, YIELD_HOTSPOT over 3D stages/canvas/video.
 */
(function (global) {
  'use strict';

  var TOUCH_RADIUS_PX = 220;
  var PULSE_MS = 120;
  var PARALLAX_MAX_PX = 3.5;

  function createMobileAdapter(ctx) {
    var running = false;
    var pulseTimer = null;
    var activeSeam = null;
    var lastTouch = { x: 0, y: 0 };
    var recessHosts = [];

    function resetSeam(el) {
      if (!el) return;
      el.style.setProperty('--sv-seam-energy', '0');
      el.style.setProperty('--sv-seam-bevel', '0');
    }

    function clearActive(reason) {
      if (pulseTimer) { clearTimeout(pulseTimer); pulseTimer = null; }
      if (activeSeam) {
        resetSeam(activeSeam);
        activeSeam = null;
      }
      ctx.reportMetrics(0, reason || 'MOBILE_IDLE');
    }

    function scanRecessHosts() {
      recessHosts = [];
      if (ctx.getTier() === 'r1' || ctx.getTier() === 'static') return;
      var nodes = document.querySelectorAll('[data-sv-recess-host], [data-sv-zone="z3"], [data-sv-zone="Z3"]');
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        if (el.closest && el.closest('[data-sv-food-window], [data-sv-zone="z1"], [data-sv-zone="Z1"]')) continue;
        el.setAttribute('data-sv-recess-host', 'true');
        recessHosts.push(el);
      }
    }

    function updateRecessParallax(nx, ny) {
      if (ctx.getTier() === 'r1' || ctx.getTier() === 'static' || ctx.isYielded()) return;
      var px = (Math.max(-1, Math.min(1, nx)) * -PARALLAX_MAX_PX).toFixed(2) + 'px';
      var py = (Math.max(-1, Math.min(1, ny)) * -PARALLAX_MAX_PX).toFixed(2) + 'px';
      document.documentElement.style.setProperty('--sv-sf-recess-x', px);
      document.documentElement.style.setProperty('--sv-sf-recess-y', py);
    }

    function findNearestSeam(tx, ty) {
      var visible = ctx.getVisibleSeams();
      var best = null;
      var bestDist = TOUCH_RADIUS_PX + 1;
      for (var i = 0; i < visible.length; i++) {
        var el = visible[i];
        var r = el.getBoundingClientRect();
        var dy = Math.abs(ty - r.top);
        if (dy <= TOUCH_RADIUS_PX && dy < bestDist) {
          bestDist = dy;
          best = { el: el, rect: r, dist: dy };
        }
      }
      return best;
    }

    function handleTouch(e) {
      if (!running || !e.touches || !e.touches.length) return;
      if (ctx.isHotspotYieldTarget(e.target)) {
        ctx.setYield(true);
        clearActive('YIELD_HOTSPOT');
        return;
      }
      if (ctx.isYielded()) ctx.setYield(false);

      var t = e.touches[0];
      lastTouch.x = t.clientX;
      lastTouch.y = t.clientY;

      var vw = Math.max(1, global.innerWidth || 375);
      var vh = Math.max(1, global.innerHeight || 812);
      updateRecessParallax((t.clientX / vw - 0.5) * 2, (t.clientY / vh - 0.5) * 2);

      var nearest = findNearestSeam(t.clientX, t.clientY);
      if (!nearest) {
        /* Strictly zero blank-paper ripple when no structural seam is within 220px */
        clearActive('TOUCH_NO_SEAM');
        return;
      }

      if (activeSeam && activeSeam !== nearest.el) {
        resetSeam(activeSeam);
      }
      activeSeam = nearest.el;

      var relX = Math.max(0, Math.min(100, ((t.clientX - nearest.rect.left) / Math.max(1, nearest.rect.width)) * 100));
      var prox = 1 - (nearest.dist / TOUCH_RADIUS_PX);
      var energy = (0.70 * prox).toFixed(3);
      activeSeam.style.setProperty('--sv-seam-x', relX.toFixed(1) + '%');
      activeSeam.style.setProperty('--sv-seam-energy', energy);
      if (ctx.getTier() !== 'r1' && ctx.getProfileSpec().allowBevel) {
        activeSeam.style.setProperty('--sv-seam-bevel', (0.55 * prox).toFixed(3));
      }

      ctx.reportMetrics(1, 'TOUCH_PROXIMITY');
      if (pulseTimer) clearTimeout(pulseTimer);
      pulseTimer = setTimeout(function () {
        if (activeSeam) {
          resetSeam(activeSeam);
          activeSeam = null;
        }
        ctx.reportMetrics(0, 'MOBILE_IDLE');
      }, PULSE_MS + 140);
    }

    function onScroll() {
      if (!running || ctx.isYielded()) return;
      var y = global.scrollY || document.documentElement.scrollTop || 0;
      var maxScroll = Math.max(1, (document.documentElement.scrollHeight || 1) - (global.innerHeight || 1));
      var ratio = Math.max(0, Math.min(1, y / maxScroll));
      document.documentElement.style.setProperty('--sv-sf-scroll-ratio', ratio.toFixed(4));
      var scrollTilt = Math.sin(ratio * Math.PI * 4) * 0.65;
      updateRecessParallax(0, scrollTilt);
    }

    return {
      start: function () {
        if (running) return;
        running = true;
        scanRecessHosts();
        global.addEventListener('touchstart', handleTouch, { passive: true });
        global.addEventListener('touchmove', handleTouch, { passive: true });
        global.addEventListener('scroll', onScroll, { passive: true });
      },
      refresh: function () {
        scanRecessHosts();
      },
      onProfileChange: function () {
        clearActive('PROFILE_CHANGE');
        scanRecessHosts();
      },
      onYield: function (isYielded) {
        if (isYielded) clearActive('YIELD_HOTSPOT');
      },
      destroy: function () {
        running = false;
        global.removeEventListener('touchstart', handleTouch);
        global.removeEventListener('touchmove', handleTouch);
        global.removeEventListener('scroll', onScroll);
        clearActive('DESTROYED');
        document.documentElement.style.setProperty('--sv-sf-recess-x', '0px');
        document.documentElement.style.setProperty('--sv-sf-recess-y', '0px');
      }
    };
  }

  if (global.SV && global.SV.seamField && typeof global.SV.seamField._registerAdapter === 'function') {
    global.SV.seamField._registerAdapter('mobile', createMobileAdapter);
  }
})(window);
