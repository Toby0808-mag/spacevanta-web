/**
 * SpaceVanta Unified Real GLB + Draco + Live Worker Product-in-Slot WebGL Stage
 * Capabilities:
 *  1. Full Draco WASM/JS Decoder integrated via Shopline asset_url().
 *  2. Live 3D Slot Product Cards INSIDE Bundle Tray (`bay_1..bay_6`) & MTO Satellites (`HS_MTO_01_SAT_01..04` / `HS_MTO_02_*`):
 *     - Replaces baked M-Proto dummy blocks in `Child_Tray.glb` with real 3D packaged cards textured from live Worker product images!
 *     - Renders real 3D product cards directly on MTO satellites/blocks from live Worker items!
 *     - Supports live `updateSlotItems(items)`: empty slot (`null`) hides 3D item & shows warm-paper empty outline;
 *       filled slot mounts real textured 3D item with gentle drop-in animation!
 *     - Supports HTML5 Drag & Drop directly onto the 3D WebGL `<canvas>` (raycasts hovered bay/satellite and drops item into that exact 3D slot)!
 *  3. Pure Touch/Click Interaction (zero surrounding control console):
 *     - Bundle: tap lid -> toggle 0° <-> 72°; tap bay -> select/swap/remove slot.
 *     - MTO: tap center block -> toggle Orbit-Dock <-> Expanded split; tap any satellite -> select/configure that MTO product slot.
 *     - Scene: tap product -> cycle through embedded GLB animations + tilt inspection; drag to rotate; Prev/Next multi-product switch.
 */
import * as THREE from '../sv-vendor/three/build/three.module.js';
import { GLTFLoader } from '../sv-vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from '../sv-vendor/three/examples/jsm/loaders/DRACOLoader.js';

const HARD_MAX_BYTES = 314572800; // 300MB
const DEFAULT_TIMEOUT_MS = 10000;

let sharedDracoLoader = null;
const textureCache = new Map();

function getHostDataset() {
  if (typeof document === 'undefined') return {};
  const el = document.querySelector('[data-sv-dna]');
  return (el && el.dataset) || {};
}

function getDracoLoader() {
  if (sharedDracoLoader) return sharedDracoLoader;
  const ds = getHostDataset();
  const wrapperUrl = ds.dracoWrapper || '';
  const wasmUrl = ds.dracoWasm || '';
  const jsUrl = ds.dracoJs || '';
  if (!wrapperUrl && !jsUrl) return null;

  const draco = new DRACOLoader();
  if (wrapperUrl && wasmUrl) draco.setDecoderConfig({ type: 'wasm' });
  else draco.setDecoderConfig({ type: 'js' });

  draco._loadLibrary = function (url, responseType) {
    let targetUrl = url;
    if (url === 'draco_wasm_wrapper.js' && wrapperUrl) targetUrl = wrapperUrl;
    else if (url === 'draco_decoder.wasm' && wasmUrl) targetUrl = wasmUrl;
    else if (url === 'draco_decoder.js' && jsUrl) targetUrl = jsUrl;
    return fetch(targetUrl, { mode: 'cors', credentials: 'omit' }).then((res) => {
      if (!res.ok) throw new Error('DRACO_FETCH_' + res.status);
      return responseType === 'arraybuffer' ? res.arrayBuffer() : res.text();
    });
  };
  draco.preload();
  sharedDracoLoader = draco;
  return draco;
}

function loadProductTexture(url) {
  if (!url) return Promise.resolve(null);
  if (textureCache.has(url)) return Promise.resolve(textureCache.get(url));
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const tex = new THREE.Texture(img);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      textureCache.set(url, tex);
      resolve(tex);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function createLiveProductCardMesh(tex, accentHex) {
  const group = new THREE.Group();
  group.name = 'sv_live_slot_card';
  // Warm paper packaged box body + top real product image label
  const bodyGeo = new THREE.BoxGeometry(0.068, 0.022, 0.068);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xfbf7f0,
    roughness: 0.78,
    metalness: 0.04
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.011;
  group.add(body);

  // Brushed metal framing rim
  const rimGeo = new THREE.BoxGeometry(0.071, 0.003, 0.071);
  const rimMat = new THREE.MeshStandardMaterial({
    color: accentHex || 0x313540,
    roughness: 0.42,
    metalness: 0.65
  });
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.position.y = 0.0215;
  group.add(rim);

  // Top face real Worker product image plate
  const topGeo = new THREE.PlaneGeometry(0.064, 0.064);
  const topMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    map: tex || null
  });
  const top = new THREE.Mesh(topGeo, topMat);
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.0232;
  group.add(top);

  return group;
}

function isReducedMotion() {
  try {
    const qs = new URLSearchParams(window.location.search || '');
    if (qs.get('sv_motion') === 'off') return true;
    return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (_) {
    return false;
  }
}

function readPaperColor() {
  try {
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--svd-paper').trim();
    const m = raw.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    if (m) return new THREE.Color(Number(m[1]) / 255, Number(m[2]) / 255, Number(m[3]) / 255);
  } catch (_) {}
  return new THREE.Color(251 / 255, 247 / 255, 240 / 255);
}

function disposeObject(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry && typeof obj.geometry.dispose === 'function') obj.geometry.dispose();
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((mat) => {
        if (!mat) return;
        if (typeof mat.dispose === 'function') mat.dispose();
      });
    }
  });
}

async function fetchGlbArrayBuffer(url, timeoutMs) {
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = setTimeout(() => { if (ctl) ctl.abort(); }, timeoutMs || DEFAULT_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: 'GET',
      mode: 'cors',
      credentials: 'omit',
      signal: ctl ? ctl.signal : undefined
    });
    if (!res.ok) throw new Error('HTTP_' + res.status);
    const len = Number(res.headers.get('content-length') || 0);
    if (len > HARD_MAX_BYTES) throw new Error('OVER_300MB');
    const buf = await res.arrayBuffer();
    if (buf.byteLength > HARD_MAX_BYTES) throw new Error('OVER_300MB');
    return buf;
  } finally {
    clearTimeout(timer);
  }
}

async function loadNormalizedModel(loader, url, targetDim, timeoutMs, indexTag) {
  const buf = await fetchGlbArrayBuffer(url, timeoutMs);
  const gltf = await new Promise((resolve, reject) => {
    loader.parse(buf, url.replace(/[^/]+$/, ''), resolve, reject);
  });
  const model = gltf.scene || (gltf.scenes && gltf.scenes[0]);
  const holder = new THREE.Group();
  holder.userData.slotIndex = indexTag;
  let normScale = 1;
  if (model) {
    model.traverse((n) => { n.userData.slotIndex = indexTag; });
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    normScale = (targetDim || 1.75) / maxDim;
    model.scale.setScalar(normScale);
    model.position.set(-center.x * normScale, -center.y * normScale, -center.z * normScale);
    holder.add(model);
  }
  return { holder, model, normScale, animations: gltf.animations || [] };
}

function findAncestorMatch(obj, predicate) {
  let cur = obj;
  while (cur) {
    if (predicate(cur)) return cur;
    cur = cur.parent;
  }
  return null;
}

export async function mountGlbStage(container, opts) {
  const cfg = opts || {};
  const kind = cfg.kind || 'generic'; // 'bundle' | 'mto' | 'scene' | 'generic'
  const itemList = Array.isArray(cfg.items) && cfg.items.length
    ? cfg.items
    : (cfg.glbUrl ? [{ glbUrl: cfg.glbUrl, sku: cfg.sku || '', xOffset: 0, scaleBoost: 1 }] : []);
  if (!container || !itemList.length) return { ok: false, reason: 'missing_target_or_url' };

  if (container.__svGlbStage && typeof container.__svGlbStage.dispose === 'function') {
    container.__svGlbStage.dispose();
    container.__svGlbStage = null;
  }

  container.setAttribute('data-sv-model-state', 'loading');

  const loader = new GLTFLoader();
  const draco = getDracoLoader();
  if (draco) loader.setDRACOLoader(draco);

  const isMulti = itemList.length > 1;
  const targetDim = isMulti ? 1.2 : 1.85;
  const loaded = await Promise.all(
    itemList.map((it, idx) => loadNormalizedModel(loader, it.glbUrl, targetDim * (it.scaleBoost || 1), cfg.timeoutMs, idx))
  );

  const width = Math.max(container.clientWidth || 480, 260);
  const height = Math.max(container.clientHeight || 360, 240);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const canvas = renderer.domElement;
  canvas.className = 'sv-glb-canvas';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.style.cursor = 'pointer';
  canvas.style.touchAction = 'pan-y';
  canvas.setAttribute('aria-label', cfg.ariaLabel || 'SpaceVanta interactive 3D stage');

  container.innerHTML = '';
  if (getComputedStyle(container).position === 'static') {
    container.style.position = 'relative';
  }
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.background = readPaperColor();

  // 4100K Warm Studio Lighting
  scene.add(new THREE.HemisphereLight(0xfff9f0, 0xd8cfc2, 1.45));
  const key = new THREE.DirectionalLight(0xfff4e4, 1.7);
  key.position.set(2.4, 3.8, 2.8);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xeef4ff, 0.82);
  fill.position.set(-2.5, 1.9, -1.8);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 0.6);
  rim.position.set(0, 2.4, -3.0);
  scene.add(rim);

  const pivot = new THREE.Group();
  const baseOffsets = [];
  const mixers = [];
  const loadedHolders = loaded.map((entry, i) => {
    const holder = entry.holder;
    const defaultX = isMulti ? (i - (loaded.length - 1) / 2) * 1.42 : 0;
    const x = typeof itemList[i].xOffset === 'number' ? itemList[i].xOffset : defaultX;
    const y = typeof itemList[i].yOffset === 'number' ? itemList[i].yOffset : 0;
    const z = typeof itemList[i].zOffset === 'number' ? itemList[i].zOffset : 0;
    holder.position.set(x, y, z);
    baseOffsets.push({ x, y, z });
    pivot.add(holder);

    if (entry.model && entry.animations.length) {
      const mixer = new THREE.AnimationMixer(entry.model);
      mixers.push({ mixer, clips: entry.animations, root: entry.model, clipCursor: 0 });
    }
    return holder;
  });

  // Bundle & MTO Slot Anchor Discovery
  let lidNode = null;
  let lidOpen = cfg.initialLidOpen !== false;
  let targetLidRad = lidOpen ? (-72 * Math.PI / 180) : 0;
  const bundleBayMounts = []; // index 0..5 -> { bayNode, mountNode, liveCard }
  const mtoSlotMounts = [];   // index 0..3 -> { satNode, liveCard, basePos }
  const mtoPrismLayers = [];
  let mtoExpandedToggle = false;
  let selectedSlotIdx = -1;

  if (loaded[0] && loaded[0].model) {
    const rootModel = loaded[0].model;
    rootModel.traverse((n) => {
      const nm = String(n.name || '');
      if ((nm === 'lid_hinge' || nm === 'lidPivot') && !lidNode) {
        lidNode = n;
      }
      // Hide baked dummy M-Proto meshes inside Child_Tray so real Worker product cards replace them!
      if (kind === 'bundle' && /^mproto_/i.test(nm)) {
        n.visible = false;
      }
      const bayMatch = /^bay_([1-6])$/.exec(nm);
      if (bayMatch) {
        const idx = Number(bayMatch[1]) - 1;
        let mountNode = n;
        n.children.forEach((ch) => {
          if (/item_mount$/.test(ch.name || '')) mountNode = ch;
        });
        bundleBayMounts[idx] = { bayNode: n, mountNode, liveCard: null, idx };
      }
      const satMatch = /^HS_MTO_01_SAT_0([1-4])$/.exec(nm);
      if (satMatch) {
        const idx = Number(satMatch[1]) - 1;
        n.userData.basePos = n.position.clone();
        mtoSlotMounts[idx] = { satNode: n, liveCard: null, idx };
      }
      if (/^HS_MTO_02_(FORM|FINISH|SPEC)$/.test(nm)) {
        n.userData.basePos = n.position.clone();
        mtoPrismLayers.push(n);
      }
    });
  }
  if (lidNode) lidNode.rotation.x = targetLidRad;

  // Live update 3D product cards inside Bundle 6 bays or MTO 4 satellite blocks (zero clipping!)
  async function updateSlotItems(slotItems) {
    const arr = Array.isArray(slotItems) ? slotItems : [];
    if (kind === 'bundle') {
      for (let i = 0; i < 6; i++) {
        const slot = bundleBayMounts[i];
        if (!slot || !slot.mountNode) continue;
        if (slot.liveCard && slot.liveCard.parent) {
          slot.liveCard.parent.remove(slot.liveCard);
          disposeObject(slot.liveCard);
          slot.liveCard = null;
        }
        const item = arr[i] || null;
        if (item) {
          const tex = await loadProductTexture(item.image || '');
          const cardMesh = createLiveProductCardMesh(tex, i === selectedSlotIdx ? 0x1d6bff : 0x313540);
          cardMesh.userData.bayIdx = i;
          cardMesh.userData.baseY = 0.0;
          cardMesh.position.y = 0.032; // spring drop-in from above
          slot.mountNode.add(cardMesh);
          slot.liveCard = cardMesh;
        }
      }
    } else if (kind === 'mto') {
      for (let i = 0; i < mtoSlotMounts.length; i++) {
        const slot = mtoSlotMounts[i];
        if (!slot || !slot.satNode) continue;
        if (slot.liveCard && slot.liveCard.parent) {
          slot.liveCard.parent.remove(slot.liveCard);
          disposeObject(slot.liveCard);
          slot.liveCard = null;
        }
        const item = arr[i] || null;
        if (item) {
          // Compute exact local top of satellite mesh so the 3D card NEVER clips into the cylinder/pad!
          let localMaxY = 0.045;
          try {
            slot.satNode.updateMatrixWorld(true);
            const tmpBox = new THREE.Box3();
            slot.satNode.traverse((ch) => {
              if (ch.isMesh && ch.geometry) {
                ch.geometry.computeBoundingBox();
                if (ch.geometry.boundingBox) {
                  tmpBox.union(ch.geometry.boundingBox);
                }
              }
            });
            if (isFinite(tmpBox.max.y) && tmpBox.max.y > 0) {
              localMaxY = Math.max(localMaxY, tmpBox.max.y);
            }
          } catch (_) {}

          const tex = await loadProductTexture(item.image || '');
          const cardMesh = createLiveProductCardMesh(tex, i === selectedSlotIdx ? 0x1d6bff : 0x232833);
          cardMesh.scale.setScalar(1.25);
          const safeY = localMaxY + 0.018;
          cardMesh.position.set(0, safeY + 0.025, 0);
          cardMesh.userData.baseY = safeY;
          cardMesh.userData.mtoSlotIdx = i;
          slot.satNode.add(cardMesh);
          slot.liveCard = cardMesh;
        }
      }
    }
  }

  function highlightSlot(idx) {
    selectedSlotIdx = idx;
    const slots = kind === 'bundle' ? bundleBayMounts : mtoSlotMounts;
    slots.forEach((s, i) => {
      if (!s || !s.liveCard) return;
      s.liveCard.traverse((ch) => {
        if (ch.material && ch.material.metalness > 0.4) {
          ch.material.color.setHex(i === idx ? 0x1d6bff : 0x313540);
        }
      });
    });
  }

  if (Array.isArray(cfg.slotItems) && cfg.slotItems.length) {
    updateSlotItems(cfg.slotItems);
  }

  // Optional seamless surface background matching parent card (--svd-paper-2)
  if (cfg.seamlessSurface) {
    try {
      const raw2 = getComputedStyle(document.documentElement).getPropertyValue('--svd-paper-2').trim();
      const m2 = raw2.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
      if (m2) scene.background = new THREE.Color(Number(m2[1]) / 255, Number(m2[2]) / 255, Number(m2[3]) / 255);
    } catch (_) {}
  }

  pivot.rotation.y = typeof cfg.initialRotY === 'number' ? cfg.initialRotY : (isMulti ? 0.08 : (kind === 'bundle' ? 0.0 : 0.42));
  pivot.rotation.x = typeof cfg.initialRotX === 'number' ? cfg.initialRotX : (kind === 'bundle' ? 0.56 : (kind === 'mto' ? 0.48 : 0.16));
  scene.add(pivot);

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.05, 50);
  const baseCamZ = isMulti ? 4.35 : (kind === 'bundle' ? 2.8 : 3.0);
  const baseCamY = isMulti ? 0.72 : (kind === 'bundle' ? 0.92 : 0.65);
  camera.position.set(0, baseCamY, baseCamZ);
  let targetCamX = 0;
  let targetCamZ = baseCamZ;
  let activeFocusIdx = -1;
  let hoveredSlotIdx = -1;

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const clock = new THREE.Clock();

  let raf = 0;
  let disposed = false;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let movedDist = 0;
  let targetRotY = pivot.rotation.y;
  let targetRotX = pivot.rotation.x;
  let velRotY = 0;
  let velRotX = 0;
  const reduced = isReducedMotion();

  function playNextClip(slotIdx) {
    const mEntry = mixers[slotIdx || 0];
    if (!mEntry || !mEntry.clips.length) return '';
    const clip = mEntry.clips[mEntry.clipCursor % mEntry.clips.length];
    mEntry.clipCursor += 1;
    mEntry.mixer.stopAllAction();
    const action = mEntry.mixer.clipAction(clip);
    action.reset();
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
    return clip.name;
  }

  function toggleBundleLid(forceOpen) {
    if (!lidNode) return;
    lidOpen = typeof forceOpen === 'boolean' ? forceOpen : !lidOpen;
    targetLidRad = lidOpen ? (-72 * Math.PI / 180) : 0;
    if (!lidOpen) selectedSlotIdx = -1;
    if (typeof cfg.onLidToggle === 'function') {
      try { cfg.onLidToggle(lidOpen ? 72 : 0); } catch (_) {}
    }
  }

  function toggleMtoExpand(forceState) {
    mtoExpandedToggle = typeof forceState === 'boolean' ? forceState : !mtoExpandedToggle;
    mtoSlotMounts.forEach((s) => {
      if (!s || !s.satNode || !s.satNode.userData.basePos) return;
      const bp = s.satNode.userData.basePos;
      const f = mtoExpandedToggle ? 1.32 : 1.0;
      s.satNode.userData.targetPos = new THREE.Vector3(bp.x * f, bp.y + (mtoExpandedToggle ? 0.024 : 0), bp.z * f);
    });
    mtoPrismLayers.forEach((n) => {
      const bp = n.userData.basePos;
      if (!bp) return;
      const f = mtoExpandedToggle ? 1.7 : 1.0;
      n.userData.targetPos = new THREE.Vector3(bp.x, bp.y * f, bp.z);
    });
  }

  function raycastAtClientXY(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return [];
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    return raycaster.intersectObjects(pivot.children, true);
  }

  function handleStageTap(clientX, clientY) {
    const hits = raycastAtClientXY(clientX, clientY);
    if (!hits.length) {
      if (isMulti && activeFocusIdx !== -1) handle.focusIndex(-1);
      if (kind === 'bundle' && selectedSlotIdx !== -1) highlightSlot(-1);
      targetCamZ = baseCamZ;
      return;
    }
    const hitObj = hits[0].object;

    if (isMulti) {
      const idx = typeof hitObj.userData.slotIndex === 'number' ? hitObj.userData.slotIndex : 0;
      if (activeFocusIdx === idx) {
        playNextClip(idx);
        if (typeof cfg.onPromoteIndex === 'function') {
          try { cfg.onPromoteIndex(idx, itemList[idx]); } catch (_) {}
        }
      } else {
        handle.focusIndex(idx);
        playNextClip(idx);
        if (typeof cfg.onSelectIndex === 'function') {
          try { cfg.onSelectIndex(idx, itemList[idx]); } catch (_) {}
        }
      }
      return;
    }

    if (kind === 'bundle') {
      const hitBay = findAncestorMatch(hitObj, (n) => /^bay_[1-6]$/.test(n.name || '') || typeof n.userData.bayIdx === 'number');
      if (hitBay) {
        const bayIdx = typeof hitBay.userData.bayIdx === 'number'
          ? hitBay.userData.bayIdx
          : (Number(String(hitBay.name).split('_')[1]) - 1);
        if (!lidOpen) toggleBundleLid(true);
        // Toggle focus-lift on same bay, or lift new bay
        highlightSlot(selectedSlotIdx === bayIdx ? -1 : bayIdx);
        if (typeof cfg.onBaySelect === 'function') {
          try { cfg.onBaySelect(bayIdx, bayIdx + 1); } catch (_) {}
        }
        return;
      }
      toggleBundleLid();
      return;
    }

    if (kind === 'mto') {
      const hitSat = findAncestorMatch(hitObj, (n) => /^HS_MTO_01_SAT_0[1-4]$/.test(n.name || '') || typeof n.userData.mtoSlotIdx === 'number');
      if (hitSat) {
        const sIdx = typeof hitSat.userData.mtoSlotIdx === 'number'
          ? hitSat.userData.mtoSlotIdx
          : (Number(String(hitSat.name).slice(-1)) - 1);
        toggleMtoExpand(true);
        highlightSlot(selectedSlotIdx === sIdx ? -1 : sIdx);
        if (typeof cfg.onMtoSlotSelect === 'function') {
          try { cfg.onMtoSlotSelect(sIdx); } catch (_) {}
        }
        return;
      }
      toggleMtoExpand();
      playNextClip(0);
      if (typeof cfg.onPartSelect === 'function') {
        try { cfg.onPartSelect('MtoCenterShowcase', mtoExpandedToggle); } catch (_) {}
      }
      return;
    }

    // Scene single product: cycle animation clip + smooth inertial spin kick
    const clipName = playNextClip(0);
    velRotY = 0.045;
    if (typeof cfg.onSceneInteract === 'function') {
      try { cfg.onSceneInteract(clipName || 'tap'); } catch (_) {}
    }
  }

  function onDragOver(e) {
    if (kind !== 'bundle' && kind !== 'mto') return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
  }
  function onDrop(e) {
    if (kind !== 'bundle' && kind !== 'mto') return;
    e.preventDefault();
    let raw = '';
    try { raw = e.dataTransfer.getData('text/plain') || ''; } catch (_) {}
    if (!raw) return;
    const hits = raycastAtClientXY(e.clientX, e.clientY);
    let targetIdx = selectedSlotIdx >= 0 ? selectedSlotIdx : 0;
    if (hits.length) {
      const hitObj = hits[0].object;
      if (kind === 'bundle') {
        const hb = findAncestorMatch(hitObj, (n) => /^bay_[1-6]$/.test(n.name || '') || typeof n.userData.bayIdx === 'number');
        if (hb) targetIdx = typeof hb.userData.bayIdx === 'number' ? hb.userData.bayIdx : (Number(String(hb.name).split('_')[1]) - 1);
      } else {
        const hs = findAncestorMatch(hitObj, (n) => /^HS_MTO_01_SAT_0[1-4]$/.test(n.name || '') || typeof n.userData.mtoSlotIdx === 'number');
        if (hs) targetIdx = typeof hs.userData.mtoSlotIdx === 'number' ? hs.userData.mtoSlotIdx : (Number(String(hs.name).slice(-1)) - 1);
      }
    }
    if (kind === 'bundle' && !lidOpen) toggleBundleLid(true);
    highlightSlot(targetIdx);
    if (typeof cfg.onSlotDrop === 'function') {
      try { cfg.onSlotDrop(targetIdx, raw); } catch (_) {}
    }
  }

  function onPointerDown(e) {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    movedDist = 0;
    velRotY = 0;
    velRotX = 0;
    canvas.style.cursor = 'grabbing';
  }
  function onPointerMove(e) {
    if (dragging) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      movedDist += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;
      if (movedDist > 4) {
        velRotY = dx * 0.011;
        velRotX = dy * 0.008;
        targetRotY += velRotY;
        targetRotX = Math.max(-0.35, Math.min(0.95, targetRotX + velRotX));
      }
      return;
    }
    // Live hover-lift feedback on Bundle bays & MTO satellites
    if (kind === 'bundle' || kind === 'mto') {
      const hits = raycastAtClientXY(e.clientX, e.clientY);
      let nextHover = -1;
      if (hits.length) {
        const h = hits[0].object;
        if (kind === 'bundle' && lidOpen) {
          const hb = findAncestorMatch(h, (n) => /^bay_[1-6]$/.test(n.name || '') || typeof n.userData.bayIdx === 'number');
          if (hb) nextHover = typeof hb.userData.bayIdx === 'number' ? hb.userData.bayIdx : (Number(String(hb.name).split('_')[1]) - 1);
        } else if (kind === 'mto') {
          const hs = findAncestorMatch(h, (n) => /^HS_MTO_01_SAT_0[1-4]$/.test(n.name || '') || typeof n.userData.mtoSlotIdx === 'number');
          if (hs) nextHover = typeof hs.userData.mtoSlotIdx === 'number' ? hs.userData.mtoSlotIdx : (Number(String(hs.name).slice(-1)) - 1);
        }
      }
      hoveredSlotIdx = nextHover;
    }
  }
  function onPointerLeave() {
    hoveredSlotIdx = -1;
  }
  function onPointerUp(e) {
    if (!dragging) return;
    dragging = false;
    canvas.style.cursor = 'pointer';
    if (movedDist < 6) handleStageTap(e.clientX, e.clientY);
  }
  function onWheel(e) {
    if (!e.ctrlKey && Math.abs(e.deltaY) < 120) {
      targetCamZ = Math.max(1.85, Math.min(baseCamZ + 0.9, targetCamZ + e.deltaY * 0.0025));
    }
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerleave', onPointerLeave);
  canvas.addEventListener('dragover', onDragOver);
  canvas.addEventListener('drop', onDrop);
  canvas.addEventListener('wheel', onWheel, { passive: true });
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  let resizeObs = null;
  if (typeof ResizeObserver === 'function') {
    resizeObs = new ResizeObserver(() => {
      if (disposed) return;
      const w = Math.max(container.clientWidth || width, 200);
      const h = Math.max(container.clientHeight || height, 180);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObs.observe(container);
  }

  function tick() {
    if (disposed) return;
    const dt = clock.getDelta();
    mixers.forEach((m) => m.mixer.update(dt));

    if (lidNode) {
      lidNode.rotation.x += (targetLidRad - lidNode.rotation.x) * (reduced ? 1 : 0.14);
    }
    // Bundle bay cards: hover lift + selected focus-lift & tilt toward viewer!
    bundleBayMounts.forEach((s, i) => {
      if (!s || !s.liveCard) return;
      const baseY = typeof s.liveCard.userData.baseY === 'number' ? s.liveCard.userData.baseY : 0;
      const isSel = i === selectedSlotIdx && lidOpen;
      const isHov = i === hoveredSlotIdx && lidOpen;
      const wantY = baseY + (isSel ? 0.036 : (isHov ? 0.012 : 0));
      const wantTiltX = isSel ? 0.32 : (isHov ? 0.1 : 0);
      const k = reduced ? 1 : 0.18;
      s.liveCard.position.y += (wantY - s.liveCard.position.y) * k;
      s.liveCard.rotation.x += (wantTiltX - s.liveCard.rotation.x) * k;
    });
    // MTO satellite cards: zero-clip hover lift & selected tilt
    mtoSlotMounts.forEach((s, i) => {
      if (s && s.satNode && s.satNode.userData.targetPos) {
        s.satNode.position.lerp(s.satNode.userData.targetPos, reduced ? 1 : 0.15);
      }
      if (s && s.liveCard) {
        const baseY = typeof s.liveCard.userData.baseY === 'number' ? s.liveCard.userData.baseY : 0.06;
        const isSel = i === selectedSlotIdx;
        const isHov = i === hoveredSlotIdx;
        const wantY = baseY + (isSel ? 0.028 : (isHov ? 0.01 : 0));
        const wantTiltX = isSel ? 0.25 : 0;
        const k = reduced ? 1 : 0.18;
        s.liveCard.position.y += (wantY - s.liveCard.position.y) * k;
        s.liveCard.rotation.x += (wantTiltX - s.liveCard.rotation.x) * k;
      }
    });
    mtoPrismLayers.forEach((n) => {
      if (n.userData.targetPos) n.position.lerp(n.userData.targetPos, reduced ? 1 : 0.16);
    });

    if (!dragging) {
      // Smooth inertial glide after release
      if (Math.abs(velRotY) > 0.0002) {
        targetRotY += velRotY;
        velRotY *= 0.92;
      } else if (!reduced) {
        if (isMulti) {
          loadedHolders.forEach((h, i) => { h.rotation.y += (i === activeFocusIdx ? 0.007 : 0.0025); });
        } else if (kind === 'scene') {
          targetRotY += 0.0022;
        }
      }
    }
    pivot.rotation.y += (targetRotY - pivot.rotation.y) * 0.15;
    pivot.rotation.x += (targetRotX - pivot.rotation.x) * 0.15;
    camera.position.x += (targetCamX - camera.position.x) * 0.14;
    camera.position.z += (targetCamZ - camera.position.z) * 0.14;
    camera.lookAt(camera.position.x * 0.85, 0, 0);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  }
  tick();

  container.setAttribute('data-sv-model-state', 'hot');

  const handle = {
    ok: true,
    mode: 'hot',
    count: loadedHolders.length,
    toggleLid: toggleBundleLid,
    toggleMtoExpand,
    updateSlotItems,
    highlightSlot,
    focusIndex(idx) {
      if (!isMulti || idx < 0 || idx >= loadedHolders.length) {
        activeFocusIdx = -1;
        targetCamX = 0;
        targetCamZ = baseCamZ;
        loadedHolders.forEach((h) => h.scale.setScalar(1));
        return;
      }
      activeFocusIdx = idx;
      targetCamX = baseOffsets[idx].x;
      targetCamZ = 2.6;
      loadedHolders.forEach((h, i) => h.scale.setScalar(i === idx ? 1.16 : 0.9));
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('dragover', onDragOver);
      canvas.removeEventListener('drop', onDrop);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      if (resizeObs) resizeObs.disconnect();
      disposeObject(scene);
      renderer.dispose();
      if (canvas.parentElement === container) container.removeChild(canvas);
    }
  };

  container.__svGlbStage = handle;
  return handle;
}

if (typeof window !== 'undefined') {
  window.SVGlbStage = { mountGlbStage };
}
