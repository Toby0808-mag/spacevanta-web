// bundle-child-u1-rerun-v01 · P1 hotspot fineness add-on (sandbox proposal; NOT a new hotspot system)
// Consumes the existing L5@v02 HOTSPOT_GROUPS (HS_BAY_GRID + HS_SV_CREST) and only tunes hit areas,
// feedback and hints. No colour literals: feedback colours resolve from E0 CSS tokens at runtime.

export const P1_TUNING = {
  version: 'bundle-child-u1-rerun-v01',
  groups: ['HS_BAY_GRID', 'HS_SV_CREST'], // frozen: must equal HOTSPOT_GROUPS ids
  HS_BAY_GRID: {
    bayHalfExtentM: [0.040, 0.012, 0.044],   // visual bay cell (pitch 88 x 97 mm) (x, y, z half-extents)
    hitPadM: 0.004,                           // +4 mm padding each side -> forgiving touch
    minTouchPx: 44,
    pressLiftM: 0.0012,                       // item_mount lift on press
    pressMs: 120, releaseMs: 160, reducedMotionMs: 0,
    focusRingToken: '--sv-seam-aura',          // E0 locked token, ring over dark metal parent
    hintKey: 'bundle.hotspot.bay_grid_hint',
    hintEn: 'Tap a bay to add, swap or remove · Arrow keys to move, Enter to select',
    requiredLidDeg: 72,
  },
  HS_SV_CREST: {
    hitRadiusM: 0.034, minTouchPx: 44, pressMs: 120,
    focusRingToken: '--sv-seam-aura',
    hintKey: 'bundle.hotspot.sv_crest_hint',
    hintEn: 'Tap the SpaceVanta crest to view the origami seam',
    requiredLidDeg: 0,
  },
};

export const BAY_ORDER = [['bay_1', 'bay_2', 'bay_3'], ['bay_4', 'bay_5', 'bay_6']];

// Keyboard alternative: 3 x 2 grid navigation (wraps within row/column).
export function nextBay(current, key) {
  let r = 0, c = 0;
  BAY_ORDER.forEach((row, ri) => row.forEach((b, ci) => { if (b === current) { r = ri; c = ci; } }));
  if (key === 'ArrowRight') c = (c + 1) % 3;
  else if (key === 'ArrowLeft') c = (c + 2) % 3;
  else if (key === 'ArrowDown' || key === 'ArrowUp') r = 1 - r;
  else if (key === 'Home') { r = 0; c = 0; } else if (key === 'End') { r = 1; c = 2; }
  return BAY_ORDER[r][c];
}

// Anti-clipping link: closed (0) or peek (12) lid auto-opens to 72 before any bay interaction.
export function lidForHotspot(id, lidDeg) {
  const need = P1_TUNING[id] && P1_TUNING[id].requiredLidDeg;
  if (id === 'HS_BAY_GRID' && lidDeg < need) return { targetDeg: need, autoOpen: true };
  return { targetDeg: lidDeg, autoOpen: false };
}

// Padded world-space hit boxes for bay_1..bay_6 (runtime only, nothing added to the GLB).
export function bayHitBoxes(THREE, root) {
  const t = P1_TUNING.HS_BAY_GRID; const out = [];
  root.updateWorldMatrix(true, true);
  for (const id of BAY_ORDER.flat()) {
    const n = root.getObjectByName(id); if (!n) continue;
    const c = new THREE.Vector3(); n.getWorldPosition(c);
    const h = new THREE.Vector3(...t.bayHalfExtentM).addScalar(t.hitPadM);
    out.push({ id, box: new THREE.Box3(c.clone().sub(h), c.clone().add(h)) });
  }
  return out;
}

export function pickBay(THREE, boxes, ray) {
  let best = null, bd = Infinity; const p = new THREE.Vector3();
  for (const b of boxes) if (ray.intersectBox(b.box, p)) { const d = p.distanceTo(ray.origin); if (d < bd) { bd = d; best = b.id; } }
  return best;
}

// Screen footprint (CSS px) of a world box; used to assert >= 44px touch targets.
export function screenSizePx(THREE, box, camera, w, h) {
  const xs = [], ys = [];
  for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
    const v = new THREE.Vector3(x, y, z).project(camera); xs.push((v.x + 1) / 2 * w); ys.push((1 - v.y) / 2 * h);
  }
  return { w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys),
           cx: (Math.max(...xs) + Math.min(...xs)) / 2, cy: (Math.max(...ys) + Math.min(...ys)) / 2 };
}
