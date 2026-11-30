/**
 * SVDriver Raycaster Touch Patch — Matcha Nut Crisps VP (scene-matcha-rerun-v01 · Weak r1)
 * Sandbox-isolated in u-runs/ag/VP/V1/scene-matcha-rerun-v01/_trial/driver_patch/
 *
 * Maps direct crisp touch + 1 >=44px keyboard fallback button to:
 *  - clip_crisp_snap (320ms, C1, <=6 rigid crumbs settling cleanly on ground)
 * Supports ?sv_motion=off (0ms snap) and prefers-reduced-motion.
 */

export const MATCHA_RAYCAST_BINDING = {
  matchNames: ['crisp', 'matcha_crisp', 'nut_crisp', 'crumb', 'HS_MATC_02'],
  clip: 'clip_crisp_snap',
  durationMs: 320,
  hotspotId: 'HS_MATC_02',
  label: 'Snap Crisp',
};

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

export function attachMatchaRaycastController({
  THREE,
  camera,
  domElement,
  rootGroup,
  mixer,
  animations,
  a11yContainer,
  onSnapTriggered,
}) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const clip = (animations || []).find((c) => c.name === MATCHA_RAYCAST_BINDING.clip);
  const action = clip ? mixer.clipAction(clip) : null;
  if (action) {
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
  }

  let pointerDownPos = null;
  let isDragging = false;

  function triggerSnap() {
    if (!action) return false;
    const reduced = isReducedMotionActive();
    action.reset();
    action.enabled = true;
    action.setEffectiveTimeScale(1);
    action.setEffectiveWeight(1);
    action.play();

    if (reduced) {
      action.time = action.getClip().duration;
      mixer.update(0);
    }

    if (typeof onSnapTriggered === 'function') {
      onSnapTriggered({
        clip: MATCHA_RAYCAST_BINDING.clip,
        reducedMotion: reduced,
        durationMs: reduced ? 0 : MATCHA_RAYCAST_BINDING.durationMs,
        hotspotId: MATCHA_RAYCAST_BINDING.hotspotId,
      });
    }
    return true;
  }

  function isCrispHit(object) {
    let cur = object;
    while (cur && cur !== rootGroup.parent) {
      const n = (cur.name || '').toLowerCase();
      if (MATCHA_RAYCAST_BINDING.matchNames.some((k) => n.includes(k.toLowerCase()))) {
        return true;
      }
      cur = cur.parent;
    }
    return false;
  }

  function onPointerDown(e) {
    pointerDownPos = { x: e.clientX, y: e.clientY };
    isDragging = false;
  }

  function onPointerMove(e) {
    if (!pointerDownPos) return;
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    if (dx * dx + dy * dy > 36) isDragging = true;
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
    if (hits.length > 0 && isCrispHit(hits[0].object)) {
      triggerSnap();
    }
  }

  // 1 >=44px keyboard-accessible fallback button
  let kbdBtn = null;
  if (a11yContainer && typeof document !== 'undefined') {
    kbdBtn = document.createElement('button');
    kbdBtn.type = 'button';
    kbdBtn.className = 'sv-matcha-snap-btn notranslate';
    kbdBtn.setAttribute('translate', 'no');
    kbdBtn.setAttribute('aria-label', 'Snap Matcha Nut Crisp (C1)');
    kbdBtn.textContent = 'Snap Crisp';
    kbdBtn.style.minWidth = '44px';
    kbdBtn.style.minHeight = '44px';
    kbdBtn.style.padding = '10px 16px';
    kbdBtn.addEventListener('click', triggerSnap);
    a11yContainer.appendChild(kbdBtn);
  }

  domElement.addEventListener('pointerdown', onPointerDown);
  domElement.addEventListener('pointermove', onPointerMove);
  domElement.addEventListener('pointerup', onPointerUp);

  return {
    triggerSnap,
    dispose() {
      domElement.removeEventListener('pointerdown', onPointerDown);
      domElement.removeEventListener('pointermove', onPointerMove);
      domElement.removeEventListener('pointerup', onPointerUp);
      if (kbdBtn && kbdBtn.parentNode) {
        kbdBtn.removeEventListener('click', triggerSnap);
        kbdBtn.parentNode.removeChild(kbdBtn);
      }
    },
  };
}
