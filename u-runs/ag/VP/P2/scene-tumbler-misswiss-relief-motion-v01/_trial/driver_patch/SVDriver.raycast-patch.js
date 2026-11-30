/**
 * SVDriver Raycaster Touch Patch — Tumbler VP (scene-tumbler-misswiss-relief-motion-v01)
 * Sandbox-isolated in u-runs/ag/VP/P2/scene-tumbler-misswiss-relief-motion-v01/_trial/driver_patch/
 *
 * Maps pointer/touch raycast hits to 3 embedded C1 clips:
 *  - Lid / cap / spout meshes (HS_TUMB_04..06) -> clip_tumbler_lid_open (520ms)
 *  - Oil impasto sleeve / body meshes -> clip_tumbler_relief_pan (780ms, drag-interruptible)
 *  - Woven lanyard / strap meshes -> clip_tumbler_lanyard_sway (640ms, damped non-looping)
 * Supports ?sv_motion=off (0ms snap) and prefers-reduced-motion.
 */

export const TUMBLER_RAYCAST_BINDINGS = [
  {
    matchNames: ['lid', 'cap', 'spout', 'flip_latch', 'tumbler_lid', 'HS_TUMB_04', 'HS_TUMB_05', 'HS_TUMB_06'],
    clip: 'clip_tumbler_lid_open',
    durationMs: 520,
    interruptibleByDrag: false,
    hotspotIds: ['HS_TUMB_04', 'HS_TUMB_05', 'HS_TUMB_06'],
    label: 'Lid Open',
  },
  {
    matchNames: ['oil_sleeve', 'impasto', 'tumbler_body', 'body', 'nameplate', 'misswiss'],
    clip: 'clip_tumbler_relief_pan',
    durationMs: 780,
    interruptibleByDrag: true,
    hotspotIds: ['HS_TUMB_01', 'HS_TUMB_02', 'HS_TUMB_03'],
    label: 'Relief Grazing Pan',
  },
  {
    matchNames: ['lanyard', 'strap', 'cord', 'ring', 'buckle'],
    clip: 'clip_tumbler_lanyard_sway',
    durationMs: 640,
    interruptibleByDrag: false,
    hotspotIds: ['HS_TUMB_08'],
    label: 'Lanyard Sway',
  },
];

export function isReducedMotionActive() {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('sv_motion') === 'off') return true;
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function attachTumblerRaycastController({
  THREE,
  camera,
  domElement,
  rootGroup,
  mixer,
  animations,
  controls,
  onClipTriggered,
}) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const actions = new Map();
  let activeAction = null;
  let activeBinding = null;
  let pointerDownPos = null;
  let isDragging = false;

  for (const clip of animations || []) {
    const action = mixer.clipAction(clip);
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    actions.set(clip.name, action);
  }

  function resolveBinding(object) {
    let cur = object;
    while (cur && cur !== rootGroup.parent) {
      const n = (cur.name || '').toLowerCase();
      for (const b of TUMBLER_RAYCAST_BINDINGS) {
        if (b.matchNames.some((k) => n.includes(k.toLowerCase()))) {
          return b;
        }
      }
      cur = cur.parent;
    }
    return null;
  }

  function triggerClip(binding) {
    if (!binding) return false;
    const action = actions.get(binding.clip);
    if (!action) return false;

    const reduced = isReducedMotionActive();
    if (activeAction && activeAction !== action) {
      activeAction.fadeOut(reduced ? 0 : 0.12);
    }

    action.reset();
    action.enabled = true;
    action.setEffectiveTimeScale(1);
    action.setEffectiveWeight(1);
    action.play();

    if (reduced) {
      // 0ms snap to end-state keyframe under ?sv_motion=off
      action.time = action.getClip().duration;
      mixer.update(0);
    }

    activeAction = action;
    activeBinding = binding;
    if (typeof onClipTriggered === 'function') {
      onClipTriggered({
        clip: binding.clip,
        reducedMotion: reduced,
        durationMs: reduced ? 0 : binding.durationMs,
        hotspotIds: binding.hotspotIds,
      });
    }
    return true;
  }

  function interruptPanOnDrag() {
    if (activeAction && activeBinding && activeBinding.interruptibleByDrag) {
      activeAction.stop();
      activeAction = null;
      activeBinding = null;
    }
  }

  function onPointerDown(e) {
    pointerDownPos = { x: e.clientX, y: e.clientY };
    isDragging = false;
  }

  function onPointerMove(e) {
    if (!pointerDownPos) return;
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    if (dx * dx + dy * dy > 36) {
      isDragging = true;
      interruptPanOnDrag();
    }
  }

  function onPointerUp(e) {
    if (!pointerDownPos) return;
    const wasDrag = isDragging;
    pointerDownPos = null;
    isDragging = false;
    if (wasDrag) return;

    const rect = domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const hits = raycaster.intersectObject(rootGroup, true);
    if (hits.length > 0) {
      const binding = resolveBinding(hits[0].object);
      if (binding) triggerClip(binding);
    }
  }

  if (controls && typeof controls.addEventListener === 'function') {
    controls.addEventListener('start', interruptPanOnDrag);
  }
  domElement.addEventListener('pointerdown', onPointerDown);
  domElement.addEventListener('pointermove', onPointerMove);
  domElement.addEventListener('pointerup', onPointerUp);

  return {
    triggerClipByName(clipName) {
      const b = TUMBLER_RAYCAST_BINDINGS.find((x) => x.clip === clipName);
      return triggerClip(b);
    },
    dispose() {
      if (controls && typeof controls.removeEventListener === 'function') {
        controls.removeEventListener('start', interruptPanOnDrag);
      }
      domElement.removeEventListener('pointerdown', onPointerDown);
      domElement.removeEventListener('pointermove', onPointerMove);
      domElement.removeEventListener('pointerup', onPointerUp);
      actions.clear();
    },
  };
}
