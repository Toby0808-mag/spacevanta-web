/**
 * SpaceVanta Unified Real GLB + Draco + Raycast Interactive WebGL Stage (bundled to sv-glb-stage.bundle.js)
 * Fixes & Upgrades:
 *  1. Full Draco WASM/JS Decoder integrated via Shopline asset_url() map (decodes all 3 Scene R2 GLBs!).
 *  2. Real Canvas Touch/Click Raycasting:
 *     - Bundle Child_Tray.glb: tap/click lid (`lid_hinge`/`lid_panel`/`svLogoGroup`) toggles 0° <-> 72° smoothly;
 *       tap/click `bay_1..bay_6` focuses bay & fires `onBaySelect(bayIndex)`!
 *     - MTO BLOCK_v01.glb / PRISM_v01.glb: tap/click satellites (`HS_MTO_01_SAT_01..04`) or layers (`HS_MTO_02_*`)
 *       animates part separation/focus & fires `onPartSelect(partName)`!
 *     - Scene 3-Up / Single: tap/click directly on any of the 3 product meshes focuses that product (`onProductSelect(i)`);
 *       tap/click hotspots (`HS_TUMB_*`, `HS_MATC_*`, cutaway) plays embedded GLB animation clips!
 *  3. Self-contained single-file bundle (zero ES relative import 404s on Shopline CDN).
 */
import * as THREE from '../sv-vendor/three/build/three.module.js';
import { GLTFLoader } from '../sv-vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from '../sv-vendor/three/examples/jsm/loaders/DRACOLoader.js';

const HARD_MAX_BYTES = 314572800; // 300MB
const DEFAULT_TIMEOUT_MS = 10000;

let sharedDracoLoader = null;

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
  if (wrapperUrl && wasmUrl) {
    draco.setDecoderConfig({ type: 'wasm' });
  } else {
    draco.setDecoderConfig({ type: 'js' });
  }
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
  return new THREE.Color(251 / 255, 247 / 240 / 255);
}

function disposeObject(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry && typeof obj.geometry.dispose === 'function') obj.geometry.dispose();
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((mat) => {
        if (!mat) return;
        for (const k of Object.keys(mat)) {
          const val = mat[k];
          if (val && typeof val.dispose === 'function') val.dispose();
        }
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
  if (model) {
    model.traverse((n) => {
      n.userData.slotIndex = indexTag;
    });
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = (targetDim || 1.65) / maxDim;
    model.scale.setScalar(scale);
    model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    holder.add(model);
  }
  return { holder, model, animations: gltf.animations || [] };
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
  const targetDim = isMulti ? 1.2 : 1.82;
  const loaded = await Promise.all(
    itemList.map((it, idx) => loadNormalizedModel(loader, it.glbUrl, targetDim * (it.scaleBoost || 1), cfg.timeoutMs, idx))
  );

  const width = Math.max(container.clientWidth || 480, 260);
  const height = Math.max(container.clientHeight || 340, 240);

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
  canvas.setAttribute('aria-label', cfg.ariaLabel || 'SpaceVanta interactive 3D stage — tap model to interact or drag to rotate');

  container.innerHTML = '';
  container.appendChild(canvas);

  // Subtle touch-hint pill inside stage
  const hint = document.createElement('div');
  hint.className = 'sv-glb-touch-hint';
  hint.style.cssText = 'position:absolute;left:12px;bottom:12px;padding:4px 10px;font-size:11px;border-radius:999px;background:rgba(251,247,240,0.88);color:var(--svd-ink);border:1px solid var(--svd-line);pointer-events:none;z-index:2;';
  hint.textContent = kind === 'bundle'
    ? 'Tap lid to open/close · Tap bay to inspect · Drag to rotate'
    : (kind === 'mto'
      ? 'Tap module/layer to expand · Drag to rotate'
      : (isMulti ? 'Tap any product to focus · Drag to rotate' : 'Tap product to trigger action · Drag to rotate'));
  if (getComputedStyle(container).position === 'static') {
    container.style.position = 'relative';
  }
  container.appendChild(hint);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(251 / 255, 247 / 255, 240 / 255);
  try { scene.background = readPaperColor(); } catch (_) {}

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
      mixers.push({ mixer, clips: entry.animations, root: entry.model });
    }
    return holder;
  });

  // Bundle Child_Tray direct interactive state: start closed (0°) or open (72°), tap lid toggles!
  let lidNode = null;
  let lidOpen = cfg.initialLidOpen !== false; // open 72° on promote so 6 bays are visible & tappable, tap lid to close/open!
  let targetLidRad = lidOpen ? (-72 * Math.PI / 180) : 0;
  const bayNodes = {};

  // MTO interactive nodes (satellites & prism layers)
  const mtoInteractiveNodes = [];
  let mtoExpandedToggle = false;

  if (loaded[0] && loaded[0].model) {
    loaded[0].model.traverse((n) => {
      const nm = String(n.name || '');
      if (nm === 'lid_hinge' || nm === 'lidPivot') {
        if (!lidNode) lidNode = n;
      }
      const bayMatch = /^bay_([1-6])$/.exec(nm);
      if (bayMatch) {
        bayNodes[Number(bayMatch[1])] = n;
      }
      if (/^HS_MTO_01_SAT_0[1-4]$/.test(nm) || /^HS_MTO_02_(FORM|FINISH|SPEC)$/.test(nm) || nm === 'MtoCenterShowcase') {
        n.userData.basePos = n.position.clone();
        mtoInteractiveNodes.push(n);
      }
    });
  }
  if (lidNode) {
    lidNode.rotation.x = targetLidRad;
  }

  pivot.rotation.y = typeof cfg.initialRotY === 'number' ? cfg.initialRotY : (isMulti ? 0.08 : 0.42);
  pivot.rotation.x = typeof cfg.initialRotX === 'number' ? cfg.initialRotX : (kind === 'bundle' ? 0.46 : 0.16);
  scene.add(pivot);

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.05, 50);
  const baseCamZ = isMulti ? 4.35 : 3.1;
  const baseCamY = isMulti ? 0.72 : (kind === 'bundle' ? 0.95 : 0.62);
  camera.position.set(0, baseCamY, baseCamZ);
  let targetCamX = 0;
  let targetCamZ = baseCamZ;
  let activeFocusIdx = -1;

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const clock = new THREE.Clock();

  let raf = 0;
  let disposed = false;
  let dragging = false;
  let downX = 0;
  let downY = 0;
  let lastX = 0;
  let lastY = 0;
  let movedDist = 0;
  let targetRotY = pivot.rotation.y;
  let targetRotX = pivot.rotation.x;
  const reduced = isReducedMotion();

  function playFirstInteractiveClip(slotIdx) {
    const mEntry = mixers[slotIdx || 0];
    if (!mEntry || !mEntry.clips.length) return false;
    // Prefer lid_open / cutaway / snap clips over idle
    const preferred = mEntry.clips.find((c) => /open|cutaway|snap|part|unfold/i.test(c.name)) || mEntry.clips[0];
    const action = mEntry.mixer.clipAction(preferred);
    action.reset();
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
    return preferred.name;
  }

  function toggleBundleLid() {
    if (!lidNode) return;
    lidOpen = !lidOpen;
    targetLidRad = lidOpen ? (-72 * Math.PI / 180) : 0;
    if (typeof cfg.onLidToggle === 'function') {
      try { cfg.onLidToggle(lidOpen ? 72 : 0); } catch (_) {}
    }
  }

  function pulseObject(obj) {
    if (!obj) return;
    const origY = obj.position.y;
    obj.position.y = origY + 0.012;
    setTimeout(() => { obj.position.y = origY; }, 220);
  }

  function handleStageTap(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);

    const hits = raycaster.intersectObjects(pivot.children, true);
    if (!hits.length) {
      if (isMulti && activeFocusIdx !== -1) {
        handle.focusIndex(-1);
      }
      return;
    }

    const hitObj = hits[0].object;

    // 1. Multi-model group (Hero Bridge 3-Up): tap directly focuses or promotes that product
    if (isMulti) {
      const idx = typeof hitObj.userData.slotIndex === 'number' ? hitObj.userData.slotIndex : 0;
      if (activeFocusIdx === idx) {
        playFirstInteractiveClip(idx);
        if (typeof cfg.onPromoteIndex === 'function') {
          try { cfg.onPromoteIndex(idx, itemList[idx]); } catch (_) {}
        }
      } else {
        handle.focusIndex(idx);
        playFirstInteractiveClip(idx);
        if (typeof cfg.onSelectIndex === 'function') {
          try { cfg.onSelectIndex(idx, itemList[idx]); } catch (_) {}
        }
      }
      return;
    }

    // 2. Bundle Child_Tray: direct touch on lid vs bay_1..bay_6
    if (kind === 'bundle') {
      const hitLid = findAncestorMatch(hitObj, (n) => /lid|svLogo|sv_s_|sv_v_|hinge/i.test(n.name || ''));
      if (hitLid) {
        toggleBundleLid();
        return;
      }
      const hitBay = findAncestorMatch(hitObj, (n) => /^bay_[1-6]$/.test(n.name || ''));
      if (hitBay) {
        const bayNum = Number(hitBay.name.split('_')[1]) || 1;
        if (!lidOpen) toggleBundleLid();
        pulseObject(hitBay);
        if (typeof cfg.onBaySelect === 'function') {
          try { cfg.onBaySelect(bayNum - 1, bayNum); } catch (_) {}
        }
        return;
      }
      toggleBundleLid();
      return;
    }

    // 3. MTO Child (BLOCK / PRISM): direct touch on satellites or prism layers expands/contracts & notifies template
    if (kind === 'mto') {
      const hitPart = findAncestorMatch(hitObj, (n) => /^HS_MTO_/.test(n.name || '') || n.name === 'MtoCenterShowcase');
      mtoExpandedToggle = !mtoExpandedToggle;
      mtoInteractiveNodes.forEach((n) => {
        const bp = n.userData.basePos;
        if (!bp) return;
        if (/^HS_MTO_01_SAT_/.test(n.name)) {
          const factor = mtoExpandedToggle ? 1.28 : 1.0;
          n.userData.targetPos = new THREE.Vector3(bp.x * factor, bp.y + (mtoExpandedToggle ? 0.03 : 0), bp.z * factor);
        } else if (/^HS_MTO_02_/.test(n.name)) {
          const factor = mtoExpandedToggle ? 1.65 : 1.0;
          n.userData.targetPos = new THREE.Vector3(bp.x, bp.y * factor, bp.z);
        }
      });
      playFirstInteractiveClip(0);
      if (typeof cfg.onPartSelect === 'function') {
        try { cfg.onPartSelect(hitPart ? hitPart.name : 'MtoCenterShowcase', mtoExpandedToggle); } catch (_) {}
      }
      return;
    }

    // 4. Single Scene Product (Tumbler / Choco / Matcha): tap triggers embedded animation clip (lid open / cutaway / snap)
    const clipPlayed = playFirstInteractiveClip(0);
    if (typeof cfg.onSceneInteract === 'function') {
      try { cfg.onSceneInteract(clipPlayed || 'tap'); } catch (_) {}
    }
  }

  function onPointerDown(e) {
    dragging = true;
    downX = lastX = e.clientX;
    downY = lastY = e.clientY;
    movedDist = 0;
    canvas.style.cursor = 'grabbing';
  }
  function onPointerMove(e) {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    movedDist += Math.hypot(dx, dy);
    lastX = e.clientX;
    lastY = e.clientY;
    if (movedDist > 4) {
      targetRotY += dx * 0.01;
      targetRotX = Math.max(-0.45, Math.min(0.95, targetRotX + dy * 0.008));
    }
  }
  function onPointerUp(e) {
    if (!dragging) return;
    dragging = false;
    canvas.style.cursor = 'pointer';
    if (movedDist < 6) {
      handleStageTap(e.clientX, e.clientY);
    }
  }

  canvas.addEventListener('pointerdown', onPointerDown);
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
      lidNode.rotation.x += (targetLidRad - lidNode.rotation.x) * (reduced ? 1 : 0.16);
    }
    mtoInteractiveNodes.forEach((n) => {
      if (n.userData.targetPos) {
        n.position.lerp(n.userData.targetPos, reduced ? 1 : 0.16);
      }
    });

    if (!dragging && !reduced) {
      if (isMulti) {
        loadedHolders.forEach((h, i) => {
          h.rotation.y += (i === activeFocusIdx ? 0.007 : 0.0025);
        });
      } else if (kind === 'scene') {
        targetRotY += 0.0025;
      }
    }
    pivot.rotation.y += (targetRotY - pivot.rotation.y) * 0.14;
    pivot.rotation.x += (targetRotX - pivot.rotation.x) * 0.14;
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
    setView(rotX, rotY) {
      if (typeof rotX === 'number') targetRotX = rotX;
      if (typeof rotY === 'number') targetRotY = rotY;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      if (resizeObs) resizeObs.disconnect();
      disposeObject(scene);
      renderer.dispose();
      if (canvas.parentElement === container) container.removeChild(canvas);
      if (hint.parentElement === container) container.removeChild(hint);
    }
  };

  container.__svGlbStage = handle;
  return handle;
}

if (typeof window !== 'undefined') {
  window.SVGlbStage = { mountGlbStage };
}
