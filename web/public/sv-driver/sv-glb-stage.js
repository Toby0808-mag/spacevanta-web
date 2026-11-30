/**
 * SpaceVanta Unified Real GLB WebGL Stage Renderer Source (bundled to sv-glb-stage.bundle.js)
 * Supports:
 *   - Stage 1: Single 3D GLB product model (`glbUrl`)
 *   - Stage 2: Multi-model group side-by-side (`items: [{ sku, glbUrl, xOffset, scaleBoost }]`)
 *   - Stage 3: Interactive click/focus switching (`focusIndex(i)`) & full-stage promotion
 *
 * Self-contained bundle with Three.js + GLTFLoader (zero CDN relative-import 404s).
 */
import * as THREE from '../sv-vendor/three/build/three.module.js';
import { GLTFLoader } from '../sv-vendor/three/examples/jsm/loaders/GLTFLoader.js';

const HARD_MAX_BYTES = 314572800; // 300MB
const DEFAULT_TIMEOUT_MS = 8000;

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

async function loadNormalizedModel(loader, url, targetDim, timeoutMs) {
  const buf = await fetchGlbArrayBuffer(url, timeoutMs);
  const gltf = await new Promise((resolve, reject) => {
    loader.parse(buf, url.replace(/[^/]+$/, ''), resolve, reject);
  });
  const model = gltf.scene || (gltf.scenes && gltf.scenes[0]);
  const holder = new THREE.Group();
  if (model) {
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = (targetDim || 1.65) / maxDim;
    model.scale.setScalar(scale);
    model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    holder.add(model);
  }
  return holder;
}

export async function mountGlbStage(container, opts) {
  const cfg = opts || {};
  const itemList = Array.isArray(cfg.items) && cfg.items.length
    ? cfg.items
    : (cfg.glbUrl ? [{ glbUrl: cfg.glbUrl, xOffset: 0, scaleBoost: 1 }] : []);
  if (!container || !itemList.length) return { ok: false, reason: 'missing_target_or_url' };

  if (container.__svGlbStage && typeof container.__svGlbStage.dispose === 'function') {
    container.__svGlbStage.dispose();
    container.__svGlbStage = null;
  }

  container.setAttribute('data-sv-model-state', 'loading');

  const loader = new GLTFLoader();
  const isMulti = itemList.length > 1;
  const targetDim = isMulti ? 1.15 : 1.75;
  const loadedHolders = await Promise.all(
    itemList.map((it) => loadNormalizedModel(loader, it.glbUrl, targetDim * (it.scaleBoost || 1), cfg.timeoutMs))
  );

  const width = Math.max(container.clientWidth || 480, 260);
  const height = Math.max(container.clientHeight || 340, 220);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const canvas = renderer.domElement;
  canvas.className = 'sv-glb-canvas';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.style.cursor = 'grab';
  canvas.style.touchAction = 'pan-y';
  canvas.setAttribute('aria-label', cfg.ariaLabel || 'SpaceVanta interactive 3D model');

  container.innerHTML = '';
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.background = readPaperColor();

  // 4100K Warm Studio Lighting
  scene.add(new THREE.HemisphereLight(0xfff9f0, 0xd8cfc2, 1.4));
  const key = new THREE.DirectionalLight(0xfff4e4, 1.65);
  key.position.set(2.4, 3.6, 2.8);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xeef4ff, 0.78);
  fill.position.set(-2.5, 1.8, -1.8);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 0.58);
  rim.position.set(0, 2.2, -3.0);
  scene.add(rim);

  const pivot = new THREE.Group();
  const baseOffsets = [];
  loadedHolders.forEach((holder, i) => {
    const defaultX = isMulti ? (i - (loadedHolders.length - 1) / 2) * 1.45 : 0;
    const x = typeof itemList[i].xOffset === 'number' ? itemList[i].xOffset : defaultX;
    const y = typeof itemList[i].yOffset === 'number' ? itemList[i].yOffset : 0;
    const z = typeof itemList[i].zOffset === 'number' ? itemList[i].zOffset : 0;
    holder.position.set(x, y, z);
    baseOffsets.push({ x, y, z });
    pivot.add(holder);
  });

  pivot.rotation.y = typeof cfg.initialRotY === 'number' ? cfg.initialRotY : (isMulti ? 0.12 : 0.45);
  pivot.rotation.x = typeof cfg.initialRotX === 'number' ? cfg.initialRotX : 0.14;
  scene.add(pivot);

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.05, 50);
  const baseCamZ = isMulti ? 4.35 : 3.15;
  const baseCamY = isMulti ? 0.8 : 0.65;
  camera.position.set(0, baseCamY, baseCamZ);
  let targetCamX = 0;
  let targetCamZ = baseCamZ;
  let activeFocusIdx = -1;

  let raf = 0;
  let disposed = false;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let targetRotY = pivot.rotation.y;
  let targetRotX = pivot.rotation.x;
  const reduced = isReducedMotion();

  function onPointerDown(e) {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.style.cursor = 'grabbing';
  }
  function onPointerMove(e) {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    targetRotY += dx * 0.01;
    targetRotX = Math.max(-0.55, Math.min(0.85, targetRotX + dy * 0.008));
  }
  function onPointerUp() {
    dragging = false;
    canvas.style.cursor = 'grab';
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
    if (!dragging && !reduced) {
      if (isMulti) {
        loadedHolders.forEach((h, i) => {
          h.rotation.y += (i === activeFocusIdx ? 0.008 : 0.003);
        });
      } else {
        targetRotY += 0.0028;
      }
    }
    pivot.rotation.y += (targetRotY - pivot.rotation.y) * 0.12;
    pivot.rotation.x += (targetRotX - pivot.rotation.x) * 0.12;
    camera.position.x += (targetCamX - camera.position.x) * 0.12;
    camera.position.z += (targetCamZ - camera.position.z) * 0.12;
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
      targetCamZ = 2.65;
      loadedHolders.forEach((h, i) => h.scale.setScalar(i === idx ? 1.15 : 0.92));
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
    }
  };

  container.__svGlbStage = handle;
  return handle;
}

if (typeof window !== 'undefined') {
  window.SVGlbStage = { mountGlbStage };
}
