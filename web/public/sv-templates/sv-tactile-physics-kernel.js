/* ============================================================================
 * Space Vanta Theme v2.0 — SV-Tactile-Physics-Kernel (v2.5.0)
 * Path: web/public/sv-templates/sv-tactile-physics-kernel.js
 * Features:
 *   - Analytical Spring-Damper Solver: a = -w^2*(x-target) - 2*zeta*w*v (zeta >= 0.70)
 *   - Low-Sensitivity Clamped Orbit: 0.0038 rad/px yaw, [-24, +24] deg yaw, [-8, +10] deg pitch
 *   - 10px Deadzone + Card-Grab Priority Anti-Misorbit Guard (orbitLocked = true on card hit)
 *   - 1:1 Continuous Finger-Follow Card Flip + 80ms Lift Shadow + 32px Magnetic Well + Flick 3s Undo
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;
  if (global.SVTactilePhysicsKernel && global.SVTactilePhysicsKernel.version === '2.5.0') return;

  function safe(fn, fb) { try { return fn(); } catch (e) { return fb; } }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  var DEG_TO_RAD = Math.PI / 180;
  var YAW_SENSITIVITY_RAD_PER_PX = 0.0038;
  var PITCH_SENSITIVITY_RAD_PER_PX = 0.0024;
  var YAW_CLAMP_DEG = [-24, 24];
  var PITCH_CLAMP_DEG = [-8, 10];
  var DRAG_DEADZONE_PX = 10;
  var ZETA_MIN_FLOOR = 0.70;

  var DEFAULT_ZETAS = { 'M-Bundle': 0.88, 'M-MTO': 0.92, 'M-Scene': 0.95 };

  function validateZeta(zeta) {
    var z = Number(zeta);
    if (!Number.isFinite(z) || z < ZETA_MIN_FLOOR) {
      return { ok: false, blocked: true, reason: 'UNDERDAMPED_PLASTIC_BOUNCE', floor: ZETA_MIN_FLOOR, value: z };
    }
    return { ok: true, blocked: false, zeta: z };
  }

  function getProfile(modelId) {
    var dna = global.SVMotionDNA;
    var defaultZeta = DEFAULT_ZETAS[modelId] || 0.88;
    if (dna && typeof dna.deriveModelProfile === 'function') {
      var res = dna.deriveModelProfile(modelId, { zeta: defaultZeta });
      if (res && res.ok && res.profile) return res.profile;
    }
    return { modelId: modelId || 'M-Bundle', zeta: defaultZeta, liftMs: 80, magnetPx: 32, slotDropMs: 360, undoMs: 3000, ratchetStepMm: 50 };
  }

  function stepSpring(state, dtSec) {
    var dt = clamp(dtSec || 0.016, 0.001, 0.033);
    var omega = Number(state.omega || 18);
    var zeta = Math.max(ZETA_MIN_FLOOR, Number(state.zeta || 0.88));
    var a = -(omega * omega) * (state.x - state.target) - 2 * zeta * omega * state.v;
    state.v += a * dt;
    state.x += state.v * dt;
    if (Math.abs(state.x - state.target) < 0.0008 && Math.abs(state.v) < 0.002) {
      state.x = state.target;
      state.v = 0;
      return true;
    }
    return false;
  }

  function createStageGestureController(stageEl, opts) {
    opts = opts || {};
    var yawLimits = [YAW_CLAMP_DEG[0] * DEG_TO_RAD, YAW_CLAMP_DEG[1] * DEG_TO_RAD];
    var pitchLimits = [PITCH_CLAMP_DEG[0] * DEG_TO_RAD, PITCH_CLAMP_DEG[1] * DEG_TO_RAD];
    var state = {
      dragging: false,
      intent: 'idle',
      orbitLocked: false,
      cardIdx: -1,
      cardBounds: null,
      startX: 0,
      startY: 0,
      startYaw: 0,
      startPitch: 0,
      yawRad: 0,
      pitchRad: 0,
      deadzoneCleared: false,
      holdTimer: null,
      lifted: false,
      baseFlipRad: 0,
      currentFlipRad: 0,
      samples: [],
      manualOrbitLock: false
    };

    function recordSample(x, y) {
      var t = Date.now();
      state.samples.push({ x: x, y: y, t: t });
      if (state.samples.length > 4) state.samples.shift();
    }

    function computeVelocity() {
      if (state.samples.length < 2) return { vx: 0, vy: 0 };
      var a = state.samples[0], b = state.samples[state.samples.length - 1];
      var dt = Math.max(1, b.t - a.t);
      return { vx: (b.x - a.x) / dt, vy: (b.y - a.y) / dt };
    }

    function animateFlipSettle(cardIdx, fromRad, targetRad, zeta) {
      var spring = { x: fromRad, v: 0, target: targetRad, omega: 20, zeta: Math.max(ZETA_MIN_FLOOR, zeta || 0.88) };
      var steps = 0;
      function tick() {
        var settled = stepSpring(spring, 0.016);
        if (opts.onFlipDrag) opts.onFlipDrag(cardIdx, spring.x);
        steps++;
        if (!settled && steps < 45 && global.requestAnimationFrame) {
          global.requestAnimationFrame(tick);
        } else {
          if (opts.onFlipDrag) opts.onFlipDrag(cardIdx, null);
          if (opts.onFlipCommit) opts.onFlipCommit(cardIdx, targetRad > 1.5);
        }
      }
      if (opts.onFlipCommit) opts.onFlipCommit(cardIdx, targetRad > 1.5);
      if (global.requestAnimationFrame) global.requestAnimationFrame(tick);
    }

    function clearHold() {
      if (state.holdTimer) { clearTimeout(state.holdTimer); state.holdTimer = null; }
    }

    function onPointerDown(e) {
      if (!stageEl) return;
      var tEl = e.target;
      if (tEl && tEl.closest && tEl.closest('button, input, select, a, .sv-rail-anchor, .sv-asc-dock-card, .sv-asc-left-info')) {
        return;
      }
      var x = e.clientX || 0, y = e.clientY || 0;
      var hit = opts.hitTestHeroCard ? opts.hitTestHeroCard(x, y) : null;
      state.dragging = true;
      state.startX = x;
      state.startY = y;
      state.deadzoneCleared = false;
      state.samples = [];
      recordSample(x, y);

      if (hit) {
        /* Card-Grab Priority: Lock stage orbit completely so dragging card never misorbits model */
        state.intent = 'card-manipulate';
        state.orbitLocked = true;
        state.cardIdx = hit.index;
        state.cardBounds = hit.bounds;
        state.lifted = false;
        state.baseFlipRad = opts.getCardFlipRad ? opts.getCardFlipRad(hit.index) : 0;
        state.currentFlipRad = state.baseFlipRad;
        if (opts.onCardSelect) opts.onCardSelect(hit.index);
        clearHold();
        state.holdTimer = setTimeout(function () {
          if (!state.dragging || state.intent !== 'card-manipulate') return;
          state.lifted = true;
          if (opts.onLiftChange) opts.onLiftChange(state.cardIdx, 1.0);
          safe(function () { if (global.navigator && global.navigator.vibrate) global.navigator.vibrate(8); });
        }, 80);
      } else {
        state.intent = 'stage-orbit';
        state.orbitLocked = !!state.manualOrbitLock;
        state.cardIdx = -1;
        state.startYaw = state.yawRad;
        state.startPitch = state.pitchRad;
      }
      if (global.SVFrameClock) global.SVFrameClock.setInteractionActive(true, 'SV-Tactile-Physics');
    }

    function onPointerMove(e) {
      if (!state.dragging) return;
      var x = e.clientX || 0, y = e.clientY || 0;
      recordSample(x, y);
      var dx = x - state.startX, dy = y - state.startY;
      var dist = Math.hypot(dx, dy);

      if (state.intent === 'card-manipulate') {
        state.orbitLocked = true;
        var cardW = Math.max(120, (state.cardBounds && state.cardBounds.width) || 180);
        if (Math.abs(dx) >= 6) {
          state.deadzoneCleared = true;
          clearHold();
          state.currentFlipRad = clamp(state.baseFlipRad + (dx / cardW) * Math.PI, 0, Math.PI);
          if (opts.onFlipDrag) opts.onFlipDrag(state.cardIdx, state.currentFlipRad);
        }
        return;
      }

      if (state.intent === 'stage-orbit' && !state.orbitLocked && !state.manualOrbitLock) {
        if (!state.deadzoneCleared && dist <= DRAG_DEADZONE_PX) return;
        if (!state.deadzoneCleared) {
          state.deadzoneCleared = true;
          state.startX = x;
          state.startY = y;
          return;
        }
        state.yawRad = clamp(state.startYaw + dx * YAW_SENSITIVITY_RAD_PER_PX, yawLimits[0], yawLimits[1]);
        state.pitchRad = clamp(state.startPitch + dy * PITCH_SENSITIVITY_RAD_PER_PX, pitchLimits[0], pitchLimits[1]);
        if (opts.onOrbitChange) opts.onOrbitChange(state.yawRad, state.pitchRad);
      }
    }

    function onPointerUp(e) {
      if (!state.dragging) return;
      clearHold();
      var x = e.clientX || 0, y = e.clientY || 0;
      var dx = x - state.startX, dy = y - state.startY;
      var vel = computeVelocity();
      var prevIntent = state.intent;
      var cIdx = state.cardIdx;
      var wasLifted = state.lifted;
      var wasFlipping = prevIntent === 'card-manipulate' && Math.abs(dx) >= 6;
      state.dragging = false;
      state.lifted = false;

      if (prevIntent === 'card-manipulate') {
        if (wasLifted && opts.onLiftChange) opts.onLiftChange(cIdx, 0);
        if (dy < -42 || vel.vy < -0.55) {
          if (opts.onFlickRemove) opts.onFlickRemove(cIdx);
        } else if (wasFlipping) {
          var targetRad = state.currentFlipRad >= Math.PI * 0.5 ? Math.PI : 0;
          animateFlipSettle(cIdx, state.currentFlipRad, targetRad, 0.88);
        }
      }
      state.intent = 'idle';
      state.orbitLocked = !!state.manualOrbitLock;
      if (global.SVFrameClock) global.SVFrameClock.setInteractionActive(false, 'SV-Tactile-Physics');
    }

    if (stageEl) {
      stageEl.addEventListener('pointerdown', onPointerDown);
      stageEl.addEventListener('pointermove', onPointerMove);
      stageEl.addEventListener('pointerup', onPointerUp);
      stageEl.addEventListener('pointercancel', onPointerUp);
    }

    return {
      getOrbitState: function () {
        return {
          yawRad: Number(state.yawRad.toFixed(4)),
          pitchRad: Number(state.pitchRad.toFixed(4)),
          yawDeg: Number((state.yawRad / DEG_TO_RAD).toFixed(2)),
          pitchDeg: Number((state.pitchRad / DEG_TO_RAD).toFixed(2)),
          orbitLocked: state.orbitLocked,
          lastIntent: state.intent,
          deadzonePx: DRAG_DEADZONE_PX,
          yawSensitivityRadPerPx: YAW_SENSITIVITY_RAD_PER_PX
        };
      },
      lockOrbit: function (v) { state.manualOrbitLock = !!v; if (v) state.orbitLocked = true; },
      resetOrbit: function () {
        state.yawRad = 0; state.pitchRad = 0;
        if (opts.onOrbitChange) opts.onOrbitChange(0, 0);
      },
      dispose: function () {
        clearHold();
        if (stageEl) {
          stageEl.removeEventListener('pointerdown', onPointerDown);
          stageEl.removeEventListener('pointermove', onPointerMove);
          stageEl.removeEventListener('pointerup', onPointerUp);
          stageEl.removeEventListener('pointercancel', onPointerUp);
        }
      }
    };
  }

  function attachRailAnchorPhysics(anchorEl, item, idx, opts) {
    opts = opts || {};
    var prof = getProfile('M-Bundle');
    var liftDelay = Number(prof.liftMs || 80);
    var magnetDist = Number(prof.magnetPx || 32);
    var holdTimer = null, rimTimer = null, startX = 0, startY = 0, samples = [], magnetTarget = null;

    function clearMagnet() {
      if (magnetTarget) {
        magnetTarget.classList.remove('is-magnet-attracting');
        magnetTarget.removeAttribute('data-sv-magnet-slot');
        magnetTarget = null;
      }
    }

    anchorEl.addEventListener('pointerdown', function (e) {
      startX = e.clientX || 0;
      startY = e.clientY || 0;
      samples = [{ x: startX, y: startY, t: Date.now() }];
      if (opts.onSelect) opts.onSelect(idx);
      holdTimer = setTimeout(function () {
        anchorEl.classList.add('is-lifted');
        anchorEl.setAttribute('data-sv-drag-state', 'lifted');
        anchorEl.setAttribute('data-sv-tactile-rim', 'flash');
        if (opts.onLiftChange) opts.onLiftChange(idx, 1.0);
        rimTimer = setTimeout(function () { anchorEl.removeAttribute('data-sv-tactile-rim'); }, 120);
        safe(function () { if (global.navigator && global.navigator.vibrate) global.navigator.vibrate(8); });
      }, liftDelay);
    });

    anchorEl.addEventListener('pointermove', function (e) {
      var cx = e.clientX || 0, cy = e.clientY || 0;
      samples.push({ x: cx, y: cy, t: Date.now() });
      if (samples.length > 4) samples.shift();
      if (!anchorEl.classList.contains('is-lifted') && Math.hypot(cx - startX, cy - startY) < 8) return;
      var root = opts.getOverlayEl ? opts.getOverlayEl() : document;
      var emptyAnchors = root ? root.querySelectorAll('.sv-rail-anchor:not(.is-filled)') : [];
      var nearest = null, bestD = magnetDist + 1;
      Array.prototype.forEach.call(emptyAnchors, function (es) {
        var r = es.getBoundingClientRect();
        var mx = r.left + r.width * 0.5, my = r.top + r.height * 0.5;
        var dist = Math.hypot(cx - mx, cy - my) - Math.min(r.width, r.height) * 0.5;
        if (dist <= magnetDist && dist < bestD) { bestD = dist; nearest = es; }
      });
      if (nearest !== magnetTarget) {
        clearMagnet();
        if (nearest) {
          magnetTarget = nearest;
          nearest.classList.add('is-magnet-attracting');
          nearest.setAttribute('data-sv-magnet-slot', 'true');
        }
      }
    });

    function onEnd(e) {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      if (rimTimer) { clearTimeout(rimTimer); rimTimer = null; }
      var dy = (e.clientY || 0) - startY;
      var velY = samples.length >= 2 ? ((samples[samples.length - 1].y - samples[0].y) / Math.max(1, samples[samples.length - 1].t - samples[0].t)) : 0;
      var hadMagnet = !!magnetTarget;
      clearMagnet();
      anchorEl.classList.remove('is-lifted');
      anchorEl.removeAttribute('data-sv-drag-state');
      anchorEl.removeAttribute('data-sv-tactile-rim');
      if (opts.onLiftChange) opts.onLiftChange(idx, 0);
      if (dy < -42 || velY < -0.55) {
        if (opts.onFlickRemove) opts.onFlickRemove(item.sku_id, anchorEl);
      } else if (hadMagnet && opts.onSlotDrop) {
        opts.onSlotDrop(idx);
      }
    }

    anchorEl.addEventListener('pointerup', onEnd);
    anchorEl.addEventListener('pointercancel', onEnd);
  }

  global.SVTactilePhysicsKernel = {
    version: '2.5.0',
    YAW_SENSITIVITY_RAD_PER_PX: YAW_SENSITIVITY_RAD_PER_PX,
    PITCH_SENSITIVITY_RAD_PER_PX: PITCH_SENSITIVITY_RAD_PER_PX,
    YAW_CLAMP_DEG: YAW_CLAMP_DEG,
    PITCH_CLAMP_DEG: PITCH_CLAMP_DEG,
    DRAG_DEADZONE_PX: DRAG_DEADZONE_PX,
    ZETA_MIN_FLOOR: ZETA_MIN_FLOOR,
    validateZeta: validateZeta,
    getProfile: getProfile,
    stepSpring: stepSpring,
    createStageGestureController: createStageGestureController,
    attachRailAnchorPhysics: attachRailAnchorPhysics
  };
})(window);
