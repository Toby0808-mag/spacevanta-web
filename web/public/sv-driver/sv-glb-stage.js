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

const texturePending = new Map();
const subGlbTemplateCache = new Map();
const subGlbPending = new Map();
const nameplateTextureCache = new Map();
const AUTO_FORMS = ['pouch', 'stick_box', 'tin_jar', 'craft_box', 'flat_case', 'tasting_sachet'];

function normalizeFormFactor(ff) {
  const key = String(ff || 'craft_box').trim().toLowerCase().replace(/-/g, '_');
  if (key === 'cup') return 'tin_jar';
  return AUTO_FORMS.indexOf(key) >= 0 ? key : 'craft_box';
}

function buildAspectSafeLabelTexture(img) {
  if (typeof document === 'undefined' || !img) {
    const fallback = new THREE.Texture(img);
    fallback.colorSpace = THREE.SRGBColorSpace;
    fallback.needsUpdate = true;
    return fallback;
  }
  const size = 256;
  const cvs = document.createElement('canvas');
  cvs.width = size;
  cvs.height = size;
  const ctx = cvs.getContext('2d');
  if (!ctx) {
    const rawTex = new THREE.Texture(img);
    rawTex.colorSpace = THREE.SRGBColorSpace;
    rawTex.needsUpdate = true;
    return rawTex;
  }
  // 4000-4200K warm cotton-paper safe margin framing around centered 1:1 photo (prevents stretch/bleed onto seal edges)
  ctx.fillStyle = 'rgb(251, 247, 240)';
  ctx.fillRect(0, 0, size, size);
  const iw = img.naturalWidth || img.width || size;
  const ih = img.naturalHeight || img.height || size;
  const side = Math.min(iw, ih);
  const sx = Math.max(0, (iw - side) / 2);
  const sy = Math.max(0, (ih - side) / 2);
  const pad = 16;
  ctx.drawImage(img, sx, sy, side, side, pad, pad, size - pad * 2, size - pad * 2);
  ctx.strokeStyle = 'rgba(74, 70, 66, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, size - 20, size - 20);
  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function loadProductTexture(url, timeoutMs) {
  if (!url) return Promise.resolve(null);
  if (textureCache.has(url)) return Promise.resolve(textureCache.get(url));
  if (texturePending.has(url)) return texturePending.get(url);
  const p = new Promise((resolve) => {
    let settled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      texturePending.delete(url);
      resolve(null);
    }, timeoutMs || 3000);
    img.onload = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const tex = buildAspectSafeLabelTexture(img);
      textureCache.set(url, tex);
      texturePending.delete(url);
      resolve(tex);
    };
    img.onerror = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      texturePending.delete(url);
      resolve(null);
    };
    img.src = url;
  });
  texturePending.set(url, p);
  return p;
}

function buildWarmPaperNameplateTexture(item) {
  const sku = String((item && (item.skuId || item.sku || item.id)) || 'SV').toUpperCase();
  const title = String((item && item.title) || sku);
  const ff = normalizeFormFactor(item && item.formFactor);
  const isTasting = ff === 'tasting_sachet' || sku.indexOf('TASTE') >= 0;
  const cacheKey = sku + '|' + title + '|' + (isTasting ? 'taste' : 'std');
  if (nameplateTextureCache.has(cacheKey)) return nameplateTextureCache.get(cacheKey);
  if (typeof document === 'undefined') return null;
  const cvs = document.createElement('canvas');
  cvs.width = 256;
  cvs.height = 256;
  const ctx = cvs.getContext('2d');
  if (!ctx) return null;
  // 4000-4200K uncoated warm cotton paper (zero blue bleed, zero black block)
  ctx.fillStyle = 'rgb(251, 247, 240)';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle debossed archival border
  ctx.strokeStyle = 'rgba(74, 70, 66, 0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 228, 228);
  ctx.strokeStyle = 'rgba(74, 70, 66, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, 212, 212);
  ctx.fillStyle = 'rgb(37, 35, 33)';
  ctx.textAlign = 'center';
  if (isTasting) {
    ctx.font = '600 28px Georgia, serif';
    ctx.fillText('PRIVILEGE', 128, 108);
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillStyle = 'rgb(92, 86, 78)';
    ctx.fillText('TASTING · 1 PC', 128, 150);
    ctx.font = '500 14px system-ui, sans-serif';
    ctx.fillStyle = 'rgb(118, 110, 100)';
    ctx.fillText(sku.slice(0, 18), 128, 188);
  } else {
    const initials = title
      .replace(/[^A-Za-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('') || sku.slice(0, 2);
    ctx.font = '600 54px Georgia, serif';
    ctx.fillText(initials, 128, 118);
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillStyle = 'rgb(92, 86, 78)';
    ctx.fillText(sku.slice(0, 14), 128, 162);
    ctx.font = '500 14px system-ui, sans-serif';
    ctx.fillStyle = 'rgb(118, 110, 100)';
    ctx.fillText(title.slice(0, 22), 128, 198);
  }

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  nameplateTextureCache.set(cacheKey, tex);
  return tex;
}

function loadSubGlbTemplate(loader, url, timeoutMs) {
  if (!url) return Promise.resolve(null);
  if (subGlbTemplateCache.has(url)) return Promise.resolve(subGlbTemplateCache.get(url));
  if (subGlbPending.has(url)) return subGlbPending.get(url);
  const p = fetchGlbArrayBuffer(url, timeoutMs || 3000)
    .then((buf) => new Promise((resolve, reject) => {
      loader.parse(buf, url.replace(/[^/]+$/, ''), resolve, reject);
    }))
    .then((gltf) => {
      const root = gltf.scene || (gltf.scenes && gltf.scenes[0]) || null;
      if (root) subGlbTemplateCache.set(url, root);
      subGlbPending.delete(url);
      return root;
    })
    .catch(() => {
      subGlbPending.delete(url);
      return null;
    });
  subGlbPending.set(url, p);
  return p;
}

function cloneAndFitSubGlb(templateRoot, dims) {
  const wrapper = new THREE.Group();
  wrapper.name = 'sv_mproto_slot_instance';
  const clone = templateRoot.clone(true);
  clone.traverse((n) => {
    if (n.isMesh && n.material) {
      n.material = Array.isArray(n.material)
        ? n.material.map((m) => (m && typeof m.clone === 'function' ? m.clone() : m))
        : (typeof n.material.clone === 'function' ? n.material.clone() : n.material);
    }
  });
  const box = new THREE.Box3().setFromObject(clone);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxW = Math.min(0.076, (dims && dims.w) ? dims.w * 1.06 : 0.076);
  const maxD = Math.min(0.082, (dims && dims.d) ? dims.d * 1.06 : 0.082);
  const maxH = 0.0265;
  const sx = size.x > 0.0001 ? maxW / size.x : 1;
  const sz = size.z > 0.0001 ? maxD / size.z : 1;
  const sy = size.y > 0.0001 ? maxH / size.y : 1;
  const scale = Math.min(1.0, sx, sz, sy);
  clone.scale.setScalar(scale);
  // Ground strictly at local y === 0.0000m (zero floor penetration)
  clone.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  wrapper.add(clone);
  return wrapper;
}

function bindAutoLabelTexture(rootObj, tex) {
  let bound = false;
  if (!rootObj) return false;
  rootObj.traverse((ch) => {
    if (!ch.isMesh || !ch.material) return;
    const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
    mats.forEach((m) => {
      if (!m) return;
      if (String(m.name || '') === 'MAT_AUTO_LABEL') {
        m.map = tex || null;
        if (tex) tex.colorSpace = THREE.SRGBColorSpace;
        m.color.setHex(0xffffff);
        m.roughness = 0.85;
        m.metalness = 0.0;
        m.needsUpdate = true;
        bound = true;
      }
    });
  });
  return bound;
}

function preloadTextureUrls(urls) {
  if (!Array.isArray(urls)) return;
  urls.forEach((u) => {
    if (u && !textureCache.has(u) && !texturePending.has(u)) {
      loadProductTexture(u, 3000);
    }
  });
}

function createLiveProductCardMesh(tex, accentHex, dims) {
  const group = new THREE.Group();
  group.name = 'sv_live_slot_card';
  const w = (dims && dims.w) || 0.066;
  const h = (dims && dims.h) || 0.014;
  const d = (dims && dims.d) || 0.066;

  // Used for MTO satellite live cards; Bundle slots exclusively use Hero 3D / Auto Base .glb!
  const bodyGeo = new THREE.BoxGeometry(w, h, d);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xfbf7f0,
    roughness: 0.78,
    metalness: 0.04
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = h * 0.5;
  group.add(body);

  const rimH = Math.max(0.002, h * 0.16);
  const rimGeo = new THREE.BoxGeometry(w + 0.0025, rimH, d + 0.0025);
  const rimMat = new THREE.MeshStandardMaterial({
    color: accentHex || 0x313540,
    roughness: 0.42,
    metalness: 0.65
  });
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.position.y = h - rimH * 0.4;
  rim.userData.isAccentRim = true;
  group.add(rim);

  const topGeo = new THREE.PlaneGeometry(w * 0.92, d * 0.92);
  const topMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    map: tex || null
  });
  const top = new THREE.Mesh(topGeo, topMat);
  top.rotation.x = -Math.PI / 2;
  top.position.y = h + 0.0008;
  group.add(top);

  return group;
}

function buildIndependentBlockUnit(w, h, d, name, mountName) {
  const unit = new THREE.Group();
  unit.name = name;

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x313540,
    roughness: 0.36,
    metalness: 0.72
  });
  const seamMat = new THREE.MeshStandardMaterial({
    color: 0x1d6bff,
    emissive: 0x0b2a78,
    roughness: 0.28,
    metalness: 0.18
  });
  const auraMat = new THREE.MeshStandardMaterial({
    color: 0xe5ffff,
    emissive: 0x5f8892,
    roughness: 0.25,
    metalness: 0.0
  });
  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xfbf7f0,
    roughness: 0.78,
    metalness: 0.04
  });

  const baseH = h * 0.72;
  const base = new THREE.Mesh(new THREE.BoxGeometry(w, baseH, d), metalMat);
  base.position.y = baseH * 0.5;
  unit.add(base);

  const seamH = h * 0.09;
  const seam = new THREE.Mesh(new THREE.BoxGeometry(w * 0.97, seamH, d * 0.97), seamMat);
  seam.position.y = baseH + seamH * 0.5;
  seam.userData.isAccentRim = true;
  unit.add(seam);

  const auraH = h * 0.03;
  const aura = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, auraH, d * 0.98), auraMat);
  aura.position.y = baseH + seamH * 0.5;
  unit.add(aura);

  const deckH = h * 0.19;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, deckH, d * 0.94), paperMat);
  deck.position.y = baseH + seamH + deckH * 0.5;
  unit.add(deck);

  const mount = new THREE.Group();
  mount.name = mountName;
  mount.position.set(0, baseH + seamH + deckH, 0);
  unit.add(mount);

  return { unit, mount };
}

function buildProceduralMtoBlocksRig() {
  const rig = new THREE.Group();
  rig.name = 'SV_MP_MTO_BLOCK_PROCEDURAL';

  const center = buildIndependentBlockUnit(0.21, 0.056, 0.21, 'MtoCenterShowcase', 'hero_mto_mount');
  rig.add(center.unit);

  const satCoords = [
    [-0.21, 0, -0.16],
    [0.21, 0, -0.16],
    [-0.21, 0, 0.16],
    [0.21, 0, 0.16]
  ];
  satCoords.forEach((pos, idx) => {
    const sat = buildIndependentBlockUnit(0.11, 0.036, 0.11, 'HS_MTO_01_SAT_0' + (idx + 1), 'sat_mount_0' + (idx + 1));
    sat.unit.position.set(pos[0], pos[1], pos[2]);
    rig.add(sat.unit);
  });

  return rig;
}

function isReducedMotion() {
  try {
    if (typeof document !== 'undefined' && document.documentElement && document.documentElement.getAttribute('data-sv-motion') === 'off') {
      return true;
    }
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

async function loadNormalizedModel(loader, url, targetDim, timeoutMs, indexTag, fallbackUrls) {
  const candidates = [url].concat(Array.isArray(fallbackUrls) ? fallbackUrls : []).filter(Boolean);
  let buf = null;
  let usedUrl = url;
  let lastErr = null;
  const totalBudget = timeoutMs || DEFAULT_TIMEOUT_MS;
  const startAt = Date.now();
  for (let i = 0; i < candidates.length; i++) {
    const remaining = Math.max(400, totalBudget - (Date.now() - startAt));
    try {
      buf = await fetchGlbArrayBuffer(candidates[i], remaining);
      usedUrl = candidates[i];
      break;
    } catch (err) {
      lastErr = err;
      if (Date.now() - startAt >= totalBudget) break;
    }
  }
  if (!buf) throw lastErr || new Error('GLB_FETCH_ALL_FAILED');
  const gltf = await new Promise((resolve, reject) => {
    loader.parse(buf, usedUrl.replace(/[^/]+$/, ''), resolve, reject);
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
  return { holder, model, normScale, usedUrl, animations: gltf.animations || [] };
}

function findAncestorMatch(obj, predicate) {
  let cur = obj;
  while (cur) {
    if (predicate(cur)) return cur;
    cur = cur.parent;
  }
  return null;
}

function criticalDampingFactor(tNorm, omega) {
  const w = omega || 8.5;
  if (tNorm <= 0) return 0;
  if (tNorm >= 1) return 1;
  const raw = 1 - (1 + w * tNorm) * Math.exp(-w * tNorm);
  const end = 1 - (1 + w) * Math.exp(-w);
  return Math.max(0, Math.min(1, raw / end));
}

export async function mountGlbStage(container, opts) {
  const cfg = opts || {};
  const kind = cfg.kind || 'generic'; // 'bundle' | 'mto' | 'scene' | 'generic'
  const itemList = Array.isArray(cfg.items) && cfg.items.length
    ? cfg.items
    : (cfg.glbUrl ? [{ glbUrl: cfg.glbUrl, fallbackUrls: cfg.fallbackUrls || [], sku: cfg.sku || '', xOffset: 0, scaleBoost: 1 }] : []);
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
    itemList.map((it, idx) => loadNormalizedModel(loader, it.glbUrl, targetDim * (it.scaleBoost || 1), cfg.timeoutMs || (kind === 'bundle' ? 3000 : DEFAULT_TIMEOUT_MS), idx, it.fallbackUrls))
  );

  const width = Math.max(container.clientWidth || 480, 260);
  const height = Math.max(container.clientHeight || 360, 240);

  const useTransparentBg = Boolean(cfg.transparentBg);
  const shadowProfile = cfg.shadowProfile || ((typeof window !== 'undefined' && window.innerWidth < 768) ? 'T2-B' : 'T2-A');
  const useShadowMap = kind === 'bundle' && shadowProfile === 'T2-A';

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: useTransparentBg, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = useShadowMap;
  if (useShadowMap) {
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }
  if (useTransparentBg) {
    renderer.setClearColor(0x000000, 0);
  }

  const canvas = renderer.domElement;
  canvas.className = 'sv-glb-canvas';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.style.cursor = 'pointer';
  canvas.style.touchAction = 'pan-y';
  canvas.setAttribute('aria-label', cfg.ariaLabel || 'SpaceVanta interactive 3D stage');

  container.replaceChildren();
  if (getComputedStyle(container).position === 'static') {
    container.style.position = 'relative';
  }
  container.appendChild(canvas);

  let webglLost = false;
  function onContextLost(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    webglLost = true;
    container.setAttribute('data-sv-model-state', 'degraded_cold');
    if (typeof cfg.onWebglLost === 'function') {
      try { cfg.onWebglLost(); } catch (_) {}
    }
  }
  canvas.addEventListener('webglcontextlost', onContextLost, false);

  const scene = new THREE.Scene();
  scene.background = useTransparentBg ? null : readPaperColor();

  let key;
  if (kind === 'mto') {
    // 4100K Warm Studio Five-Side Softbox PMREM IBL (matches MTO Cold 2D WebP lighting identically; 0% pure black)
    try {
      const pmremGen = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0xeae3d8);
      const panels = [
        { pos: [0, 6, 0],  rot: [Math.PI / 2, 0, 0],  color: 0xfff8ee, sz: [12, 12] },
        { pos: [6, 2, 3],  rot: [0, -Math.PI / 2, 0], color: 0xfff2df, sz: [10, 8] },
        { pos: [-6, 2, 3], rot: [0, Math.PI / 2, 0],  color: 0xf7f1e6, sz: [10, 8] },
        { pos: [0, 2, 6],  rot: [0, Math.PI, 0],      color: 0xfbf7f0, sz: [12, 8] },
        { pos: [0, -5, 0], rot: [-Math.PI / 2, 0, 0], color: 0xd8cfc2, sz: [14, 14] }
      ];
      panels.forEach((sp) => {
        const pm = new THREE.Mesh(
          new THREE.PlaneGeometry(sp.sz[0], sp.sz[1]),
          new THREE.MeshBasicMaterial({ color: sp.color })
        );
        pm.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
        pm.rotation.set(sp.rot[0], sp.rot[1], sp.rot[2]);
        envScene.add(pm);
      });
      scene.environment = pmremGen.fromScene(envScene, 0.04).texture;
      pmremGen.dispose();
    } catch (_) {}
    scene.add(new THREE.AmbientLight(0xfbf7f0, 0.42));
    scene.add(new THREE.HemisphereLight(0xfff8ee, 0xe8dfd1, 1.35));
    key = new THREE.DirectionalLight(0xfff2df, 1.55);
  } else {
    // 4100K Warm Studio Lighting (Bundle L3r2-B zero blue bleed on food cavity)
    scene.add(new THREE.HemisphereLight(0xfff9f0, 0xd8cfc2, 1.45));
    key = new THREE.DirectionalLight(0xfff4e4, 1.7);
  }
  key.position.set(2.4, 3.8, 2.8);
  if (useShadowMap) {
    key.castShadow = true;
    key.shadow.mapSize.set(512, 512);
    key.shadow.bias = -0.0005;
  }
  scene.add(key);
  if (kind === 'mto') {
    const fill = new THREE.DirectionalLight(0xfff5e8, 0.78);
    fill.position.set(-2.5, 2.0, 1.6);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xf6f2ea, 0.50);
    rim.position.set(0, 2.2, -3.0);
    scene.add(rim);
  } else {
    const fill = new THREE.DirectionalLight(0xeef4ff, 0.72);
    fill.position.set(-2.5, 1.9, -1.8);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffffff, 0.56);
    rim.position.set(0, 2.4, -3.0);
    scene.add(rim);
  }

  // T2-B Mobile Baked Contact AO Plane (shadowMap=false) / T2-A Shadow Receiver
  if (kind === 'bundle') {
    const contactGeo = new THREE.PlaneGeometry(2.2, 1.7);
    const contactMat = useShadowMap
      ? new THREE.ShadowMaterial({ opacity: 0.16 })
      : new THREE.MeshBasicMaterial({ color: 0x313540, transparent: true, opacity: 0.12, depthWrite: false });
    const contactPlane = new THREE.Mesh(contactGeo, contactMat);
    contactPlane.name = 'sv_bundle_contact_shadow';
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = -0.22;
    contactPlane.receiveShadow = useShadowMap;
    scene.add(contactPlane);
  }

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
  const bundleBayMounts = []; // index 0..5 -> { bayNode, mountNode, liveCard, dims }
  const mtoSlotMounts = [];   // index 0..3 -> { satNode, mountNode, liveCard }
  const mtoPrismLayers = [];
  let mtoCenterNode = null;
  let mtoCenterMount = null;
  let mtoCenterCard = null;
  let mtoActiveCenterIdx = 0;
  let lastSlotItems = [];
  let mtoExpandedToggle = false;
  let selectedSlotIdx = -1;

  const mtoSfxNodes = new Map();
  const mtoGlbCache = new Map();
  let mtoActiveAnchors = [];
  let mtoC2Anim = null;
  let mtoAckAnim = null;
  let mtoFocusedAnchor = '';

  function discoverMtoNodes(targetRoot) {
    mtoSlotMounts.length = 0;
    mtoSfxNodes.clear();
    mtoCenterNode = null;
    mtoCenterMount = null;
    targetRoot.traverse((n) => {
      const nm = String(n.name || '');
      if (nm === 'MtoCenterShowcase') {
        mtoCenterNode = n;
        n.children.forEach((ch) => {
          if (ch.name === 'hero_mto_mount') mtoCenterMount = ch;
        });
      }
      if (nm === 'hero_mto_mount' && !mtoCenterMount) {
        mtoCenterMount = n;
      }
      if (/^SVFX_/.test(nm)) {
        mtoSfxNodes.set(nm, n);
      }
      const satMatch = /^HS_MTO_01_SAT_0([1-4])$/.exec(nm);
      if (satMatch) {
        const idx = Number(satMatch[1]) - 1;
        n.userData.basePos = n.position.clone();
        let mNode = null;
        n.children.forEach((ch) => {
          if (/^sat_mount_0[1-4]$/.test(ch.name || '')) mNode = ch;
        });
        mtoSlotMounts[idx] = { satNode: n, mountNode: mNode, liveCard: null, idx };
      }
      if (/^HS_MTO_02_(FORM|FINISH|SPEC)$/.test(nm)) {
        n.userData.basePos = n.position.clone();
        mtoPrismLayers.push(n);
      }
    });
  }

  const bayHitMeshes = [];
  const sfxAnchors = Object.create(null);
  let sealSweepGroup = null;
  let sealSweepMat = null;
  let crestNodeRef = null;
  let sfxState = { active: false, tier: 'r1', reason: 'not_attached', profile: null, handle: null };
  let conflictBaySet = new Set();
  let mtoCenterGen = 0;
  let mtoCenterKey = '';

  function slotItemKey(item) {
    if (!item) return '';
    return String(item.skuId || item.id || item.sku || item.title || '') + '|' + String(item.glbUrl || '') + '|' + String(item.textureThumbUrl || item.image || item.specimenImage || '') + '|' + String(item.renderTier || '') + '|' + String(item.formFactor || '');
  }

  function applyCardTexture(cardMesh, tex) {
    if (!cardMesh || !tex) return;
    cardMesh.traverse((ch) => {
      if (ch.isMesh && ch.material) {
        const isSpecimen = ch.material.name === 'MAT_MTO_SPECIMEN';
        const isPlane = ch.geometry && ch.geometry.type === 'PlaneGeometry';
        if (isSpecimen || isPlane) {
          ch.material.map = tex;
          ch.material.needsUpdate = true;
        }
      }
    });
  }

  function resolveBundleAssetUrls(item) {
    const svCat = typeof window !== 'undefined' && window.SpaceVanta && window.SpaceVanta.catalog;
    const resolved = (svCat && typeof svCat.resolveRenderAsset === 'function') ? svCat.resolveRenderAsset(item) : null;
    const formFactor = normalizeFormFactor((item && item.formFactor) || (resolved && resolved.formFactor) || 'craft_box');
    const explicitGlb = (item && item.glbUrl) || (resolved && resolved.glbUrl) || null;
    const renderTier = ((item && item.renderTier) === 'hero_3d' || (resolved && resolved.renderTier === 'hero_3d')) && (explicitGlb || cfg.heroGlbUrlResolver)
      ? 'hero_3d'
      : 'auto_mproto';
    const heroGlbUrl = renderTier === 'hero_3d'
      ? (explicitGlb || (typeof cfg.heroGlbUrlResolver === 'function' ? cfg.heroGlbUrlResolver(item.skuId || item.sku || item.id) : null))
      : null;
    const baseGlbUrl = (item && item.baseGlbUrl)
      || (typeof cfg.autoBaseUrlResolver === 'function' ? cfg.autoBaseUrlResolver(formFactor) : null)
      || (resolved && resolved.baseGlbUrl)
      || ('https://assets.spacevanta.com/assets/bundle/B/mproto-base/SV_MPROTO_BASE_' + formFactor + '.glb');
    const thumbUrl = (item && (item.textureThumbUrl || item.image)) || (resolved && resolved.textureThumbUrl) || null;
    return { renderTier, formFactor, heroGlbUrl, baseGlbUrl, thumbUrl };
  }

  function triggerBayPulse(slot, isConflict) {
    if (!slot || !slot.pulseRing) return;
    slot.pulseUntil = performance.now() + 180;
    slot.pulseRing.visible = true;
    slot.pulseRing.material.color.setHex(isConflict ? 0xc0392b : 0x1d6bff);
    slot.pulseRing.material.opacity = 0.85;
    try {
      const canVibrate = typeof navigator !== 'undefined'
        && typeof navigator.vibrate === 'function'
        && (!navigator.userActivation || navigator.userActivation.hasBeenActive)
        && !isReducedMotion();
      if (canVibrate) {
        navigator.vibrate(8);
      }
    } catch (_) {}
  }

  function preloadAutoBases() {
    if (kind !== 'bundle') return Promise.resolve();
    return Promise.all(AUTO_FORMS.map((ff) => {
      const url = typeof cfg.autoBaseUrlResolver === 'function'
        ? cfg.autoBaseUrlResolver(ff)
        : ('https://assets.spacevanta.com/assets/bundle/B/mproto-base/SV_MPROTO_BASE_' + ff + '.glb');
      return loadSubGlbTemplate(loader, url, 3000);
    }));
  }

  if (loaded[0] && loaded[0].model) {
    const rootModel = loaded[0].model;
    rootModel.traverse((n) => {
      const nm = String(n.name || '');
      if (useShadowMap && n.isMesh) {
        n.castShadow = true;
        n.receiveShadow = true;
      }
      if ((nm === 'lid_hinge' || nm === 'lidPivot') && !lidNode) {
        lidNode = n;
      }
      if (nm === 'SVFX_seam_seal' || nm === 'HS_SV_CREST' || nm === 'HS_BAY_GRID') {
        sfxAnchors[nm] = n;
      }
      if (nm === 'svLogoGroup' || nm === 'HS_SV_CREST') {
        crestNodeRef = n;
      }
      const bayMatch = /^bay_([1-6])$/.exec(nm);
      if (bayMatch) {
        const idx = Number(bayMatch[1]) - 1;
        let mountNode = n;
        n.children.forEach((ch) => {
          if (/item_mount$/.test(ch.name || '')) mountNode = ch;
        });
        let dims = cfg.series === 'B'
          ? { w: 0.072, h: 0.022, d: 0.078, minY: 0.0 }
          : { w: 0.064, h: 0.014, d: 0.064, minY: 0.0 };

        // Static invisible bay hitbox (>= 44x44px projected target on desktop & mobile)
        const hitGeo = new THREE.BoxGeometry(0.080, 0.028, 0.086);
        const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
        const hitMesh = new THREE.Mesh(hitGeo, hitMat);
        hitMesh.name = 'sv_bay_hitbox_' + (idx + 1);
        hitMesh.position.set(0, 0.014, 0);
        hitMesh.userData.bayIdx = idx;
        hitMesh.userData.isBayHitBox = true;
        mountNode.add(hitMesh);
        bayHitMeshes.push(hitMesh);

        // 180ms bay lock pulse & dietary conflict cue ring (strictly inside bay floor perimeter)
        const pulseGeo = new THREE.RingGeometry(0.032, 0.037, 4);
        const pulseMat = new THREE.MeshBasicMaterial({
          color: 0x1d6bff,
          transparent: true,
          opacity: 0.0,
          side: THREE.DoubleSide,
          depthWrite: false
        });
        const pulseRing = new THREE.Mesh(pulseGeo, pulseMat);
        pulseRing.rotation.x = -Math.PI / 2;
        pulseRing.rotation.z = Math.PI / 4;
        pulseRing.position.set(0, 0.0007, 0);
        pulseRing.visible = false;
        mountNode.add(pulseRing);

        bundleBayMounts[idx] = {
          bayNode: n,
          mountNode,
          hitMesh,
          pulseRing,
          pulseUntil: 0,
          liveCard: null,
          dims,
          idx,
          itemKey: '',
          gen: 0,
          snapStartAt: 0,
          renderMeta: null
        };
      }
      if (kind === 'bundle' && (/^mproto_/i.test(nm) || /^d8_bay\d+_item_mat_mproto/i.test(nm))) {
        n.visible = false;
      }
    });

    // Build SFX-3 single-pass 45-deg mitered seal sweep overlay attached to SVFX_seam_seal anchor (never baked into .glb!)
    if (kind === 'bundle' && sfxAnchors.SVFX_seam_seal) {
      sealSweepGroup = new THREE.Group();
      sealSweepGroup.name = 'svfx_seam_seal_runtime';
      sealSweepMat = new THREE.MeshBasicMaterial({
        color: 0x1d6bff,
        transparent: true,
        opacity: 0.0,
        depthWrite: false
      });
      const auraSweepMat = new THREE.MeshBasicMaterial({
        color: 0xe5ffff,
        transparent: true,
        opacity: 0.0,
        depthWrite: false
      });
      const oW = 0.282, oD = 0.212, bar = 0.0022;
      const bars = [
        [0, 0.0005, oD / 2, oW, bar, bar],
        [0, 0.0005, -oD / 2, oW, bar, bar],
        [oW / 2, 0.0005, 0, bar, bar, oD],
        [-oW / 2, 0.0005, 0, bar, bar, oD]
      ];
      bars.forEach(([bx, by, bz, sx, sy, sz]) => {
        const m1 = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), sealSweepMat);
        m1.position.set(bx, by, bz);
        sealSweepGroup.add(m1);
        const m2 = new THREE.Mesh(new THREE.BoxGeometry(sx * 0.99, sy * 0.45, sz * 0.99), auraSweepMat);
        m2.position.set(bx, by + 0.0012, bz);
        m2.userData.isAuraSweep = true;
        sealSweepGroup.add(m2);
      });
      sealSweepGroup.userData.auraMat = auraSweepMat;
      sealSweepGroup.visible = false;
      sfxAnchors.SVFX_seam_seal.add(sealSweepGroup);
    }

    if (kind === 'bundle' && typeof window !== 'undefined' && window.SpaceVanta && window.SpaceVanta.fx && window.SpaceVanta.fx.model) {
      window.SpaceVanta.fx.model.attach({
        modelId: 'Child_Tray_B',
        expectedSha256: cfg.expectedSha256,
        anchors: sfxAnchors,
        canvas: canvas,
        profileUrl: cfg.fxProfileUrl,
        profileObject: cfg.fxProfileObject,
        allowReducedStatic: true,
        onDegrade: (reason) => {
          sfxState = { active: false, tier: 'r1', reason, profile: null, handle: null };
          if (sealSweepGroup) sealSweepGroup.visible = false;
        }
      }).then((res) => {
        if (disposed) {
          if (res && typeof res.dispose === 'function') res.dispose();
          return;
        }
        sfxState = {
          active: Boolean(res && res.active),
          tier: (res && res.tier) || 'r1',
          reason: (res && res.reason) || 'ok',
          profile: (res && res.profile) || null,
          handle: res || null
        };
      });
    }

    if (kind === 'mto') {
      discoverMtoNodes(rootModel);
      if (mtoSlotMounts.filter(Boolean).length < 4 || !mtoCenterNode) {
        rootModel.visible = false;
        const procRig = buildProceduralMtoBlocksRig();
        const pBox = new THREE.Box3().setFromObject(procRig);
        const pSize = pBox.getSize(new THREE.Vector3());
        const pCenter = pBox.getCenter(new THREE.Vector3());
        const pScale = 1.85 / Math.max(pSize.x, pSize.y, pSize.z, 0.001);
        procRig.scale.setScalar(pScale);
        procRig.position.set(-pCenter.x * pScale, -pCenter.y * pScale, -pCenter.z * pScale);
        loadedHolders[0].add(procRig);
        discoverMtoNodes(procRig);
      }
      mtoSlotMounts.forEach((s) => {
        if (s) { s.itemKey = ''; s.gen = 0; }
      });
    }
  }
  if (lidNode) lidNode.rotation.x = targetLidRad;

  function collectProductAnchors(obj) {
    const found = [];
    if (!obj) return found;
    obj.traverse((n) => {
      if (/^HS_(ENGRAVE_ZONE|FOOTPRINT_DIM|MATERIAL_PROOF)$/.test(n.name || '')) {
        found.push({ name: n.name, node: n });
      }
    });
    return found;
  }

  function mountCenterObjectWithC2(host, nextObj, isInstant) {
    const baseY = mtoCenterMount ? 0.0 : 0.056;
    nextObj.userData.baseY = baseY;
    nextObj.userData.isMtoCenter = true;
    const oldObj = mtoCenterCard;
    mtoCenterCard = nextObj;
    mtoActiveAnchors = collectProductAnchors(nextObj);

    const noAnim = isInstant || isReducedMotion();
    if (noAnim || !oldObj) {
      if (oldObj && oldObj.parent) {
        oldObj.parent.remove(oldObj);
        disposeObject(oldObj);
      }
      nextObj.position.set(0, baseY, 0);
      host.add(nextObj);
      mtoC2Anim = null;
      return;
    }

    // C2 transition (ZONE: Z3, INTENSITY: I2): 140ms old settle-fade -> 220ms critically-damped (zeta=1.0) zero-clip lift-in
    nextObj.visible = false;
    nextObj.position.set(0, baseY + 0.022, 0);
    host.add(nextObj);
    mtoC2Anim = {
      phase: 'out',
      startMs: performance.now(),
      outDurMs: 140,
      inDurMs: 220,
      omega: 9.2,
      baseY,
      oldObj,
      nextObj
    };
  }

  const mtoGlbInflight = new Map();
  let mtoCenterLoadingKey = '';

  function loadMtoProductGlb(url) {
    if (mtoGlbCache.has(url)) return Promise.resolve(mtoGlbCache.get(url));
    if (mtoGlbInflight.has(url)) return mtoGlbInflight.get(url);
    const p = fetchGlbArrayBuffer(url, cfg.timeoutMs || 3000).then((buf) => {
      const prodLoader = new GLTFLoader();
      if (draco) prodLoader.setDRACOLoader(draco);
      return new Promise((resolve, reject) => {
        prodLoader.parse(buf, url.replace(/[^/]+$/, ''), resolve, reject);
      });
    }).then((gltf) => {
      mtoGlbInflight.delete(url);
      mtoGlbCache.set(url, gltf);
      return gltf;
    }).catch((err) => {
      mtoGlbInflight.delete(url);
      throw err;
    });
    mtoGlbInflight.set(url, p);
    return p;
  }

  function renderMtoCenterCard(item, instant) {
    const host = mtoCenterMount || mtoCenterNode;
    if (!host) return;
    const nextKey = slotItemKey(item);
    if (mtoCenterKey === nextKey && ((item && (mtoCenterCard || mtoCenterLoadingKey === nextKey)) || (!item && !mtoCenterCard))) return;
    const myGen = ++mtoCenterGen;
    mtoCenterKey = nextKey;

    if (!item) {
      mtoCenterLoadingKey = '';
      if (mtoCenterCard && mtoCenterCard.parent) {
        mtoCenterCard.parent.remove(mtoCenterCard);
        disposeObject(mtoCenterCard);
        mtoCenterCard = null;
      }
      mtoActiveAnchors = [];
      return;
    }

    const glbUrl = item.glbUrl || item.productGlbUrl || '';
    if (glbUrl) {
      mtoCenterLoadingKey = nextKey;
      loadMtoProductGlb(glbUrl).then((gltf) => {
        if (disposed || mtoCenterGen !== myGen) return;
        mtoCenterLoadingKey = '';
        const clone = gltf.scene.clone(true);
        clone.traverse((n) => {
          n.userData.isMtoCenter = true;
          if (n.isMesh) {
            n.geometry = n.geometry.clone();
            n.material = Array.isArray(n.material) ? n.material.map((m) => m.clone()) : n.material.clone();
          }
        });
        // Guarantee exact bbox.min.y === 0.0000m flush seating onto hero_mto_mount
        clone.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(clone);
        if (isFinite(box.min.y) && Math.abs(box.min.y) > 1e-6) {
          clone.position.y -= box.min.y;
        }
        const wrapper = new THREE.Group();
        wrapper.name = 'sv_mto_center_glb_wrap';
        wrapper.add(clone);
        mountCenterObjectWithC2(host, wrapper, Boolean(instant));

        const texUrl = item.specimenImage || item.image || '';
        if (item.isProxy && texUrl) {
          loadProductTexture(texUrl).then((tex) => {
            if (disposed || mtoCenterGen !== myGen || !tex) return;
            applyCardTexture(wrapper, tex);
          });
        }
      }).catch(() => {
        if (disposed || mtoCenterGen !== myGen) return;
        mtoCenterLoadingKey = '';
        const cachedTex = item.image ? (textureCache.get(item.image) || null) : null;
        const fallbackMesh = createLiveProductCardMesh(cachedTex, 0x1d6bff, { w: 0.165, h: 0.032, d: 0.165 });
        mountCenterObjectWithC2(host, fallbackMesh, Boolean(instant));
      });
      return;
    }

    const cachedTex = item.image ? (textureCache.get(item.image) || null) : null;
    const cardMesh = createLiveProductCardMesh(cachedTex, 0x1d6bff, { w: 0.165, h: 0.032, d: 0.165 });
    mountCenterObjectWithC2(host, cardMesh, Boolean(instant));
    if (item.image && !cachedTex) {
      loadProductTexture(item.image).then((tex) => {
        if (disposed || mtoCenterGen !== myGen || !tex) return;
        applyCardTexture(cardMesh, tex);
      });
    }
  }

  function mountBundleSubInstance(slot, myGen, item, instanceRoot, meta) {
    if (disposed || slot.gen !== myGen) {
      disposeObject(instanceRoot);
      return;
    }
    if (slot.liveCard && slot.liveCard.parent) {
      slot.liveCard.parent.remove(slot.liveCard);
      disposeObject(slot.liveCard);
      slot.liveCard = null;
    }
    instanceRoot.userData.bayIdx = slot.idx;
    instanceRoot.userData.baseY = 0.0;
    instanceRoot.position.y = reduced ? 0.0 : 0.012;
    slot.mountNode.add(instanceRoot);
    slot.liveCard = instanceRoot;
    slot.snapStartAt = reduced ? 0 : performance.now();
    slot.renderMeta = meta;
    triggerBayPulse(slot, conflictBaySet.has(slot.idx));
  }

  // Zero-latency synchronous bay diffing + Dual-Track Hero 3D & Auto Minimal M-Proto parametric base GLB hydration
  function updateSlotItems(slotItems, centerIdxOverride) {
    const arr = Array.isArray(slotItems) ? slotItems : [];
    lastSlotItems = arr.slice();
    if (kind === 'bundle') {
      for (let i = 0; i < 6; i++) {
        const slot = bundleBayMounts[i];
        if (!slot || !slot.mountNode) continue;
        const item = arr[i] || null;
        const nextKey = slotItemKey(item);
        if (slot.itemKey === nextKey && ((item && slot.liveCard) || (!item && !slot.liveCard))) {
          continue;
        }
        const myGen = ++slot.gen;
        slot.itemKey = nextKey;
        slot.renderMeta = null;
        if (slot.liveCard && slot.liveCard.parent) {
          slot.liveCard.parent.remove(slot.liveCard);
          disposeObject(slot.liveCard);
          slot.liveCard = null;
        }
        if (!item) continue;

        const assets = resolveBundleAssetUrls(item);
        const hydrateAutoBase = (baseTemplate) => {
          if (!baseTemplate || disposed || slot.gen !== myGen) return;
          const inst = cloneAndFitSubGlb(baseTemplate, slot.dims);
          // Apply warm-paper debossed nameplate synchronously first so zero black/blank frame ever flashes
          const fallbackTex = buildWarmPaperNameplateTexture(item);
          const hasMat = bindAutoLabelTexture(inst, fallbackTex);
          const meta = {
            bayIdx: i,
            skuId: item.skuId || item.sku || item.id,
            renderTier: 'auto_mproto',
            formFactor: assets.formFactor,
            sourceGlb: assets.baseGlbUrl,
            hasAutoLabelMat: hasMat,
            hasTexture: Boolean(fallbackTex),
            isFallbackNameplate: true,
            minY: 0.0
          };
          mountBundleSubInstance(slot, myGen, item, inst, meta);
          if (assets.thumbUrl) {
            loadProductTexture(assets.thumbUrl, 3000).then((tex) => {
              if (disposed || slot.gen !== myGen || !tex) return;
              bindAutoLabelTexture(inst, tex);
              meta.hasTexture = true;
              meta.isFallbackNameplate = false;
            });
          }
        };

        const hydrateHeroInstance = (heroTemplate) => {
          if (!heroTemplate || disposed || slot.gen !== myGen) return;
          const inst = cloneAndFitSubGlb(heroTemplate, slot.dims);
          const fallbackTex = buildWarmPaperNameplateTexture(item);
          const hasMat = bindAutoLabelTexture(inst, fallbackTex);
          const meta = {
            bayIdx: i,
            skuId: item.skuId || item.sku || item.id,
            renderTier: 'hero_3d',
            formFactor: assets.formFactor,
            sourceGlb: assets.heroGlbUrl,
            hasAutoLabelMat: hasMat,
            hasTexture: hasMat ? Boolean(fallbackTex) : true,
            isFallbackNameplate: hasMat ? true : false,
            minY: 0.0
          };
          mountBundleSubInstance(slot, myGen, item, inst, meta);
          if (hasMat && assets.thumbUrl) {
            loadProductTexture(assets.thumbUrl, 3000).then((tex) => {
              if (disposed || slot.gen !== myGen || !tex) return;
              bindAutoLabelTexture(inst, tex);
              meta.hasTexture = true;
              meta.isFallbackNameplate = false;
            });
          }
        };

        if (assets.renderTier === 'hero_3d' && assets.heroGlbUrl) {
          const cachedHero = subGlbTemplateCache.get(assets.heroGlbUrl);
          if (cachedHero) {
            hydrateHeroInstance(cachedHero);
          } else {
            loadSubGlbTemplate(loader, assets.heroGlbUrl, 3000).then((tpl) => {
              if (disposed || slot.gen !== myGen) return;
              if (tpl) {
                hydrateHeroInstance(tpl);
              } else {
                loadSubGlbTemplate(loader, assets.baseGlbUrl, 3000).then(hydrateAutoBase);
              }
            });
          }
        } else {
          const cachedBase = subGlbTemplateCache.get(assets.baseGlbUrl);
          if (cachedBase) {
            hydrateAutoBase(cachedBase);
          } else {
            loadSubGlbTemplate(loader, assets.baseGlbUrl, 3000).then(hydrateAutoBase);
          }
        }
      }
    } else if (kind === 'mto') {
      if (typeof centerIdxOverride === 'number' && centerIdxOverride >= 0 && centerIdxOverride < 4) {
        mtoActiveCenterIdx = centerIdxOverride;
      } else if (!arr[mtoActiveCenterIdx]) {
        const firstValid = arr.findIndex(Boolean);
        mtoActiveCenterIdx = firstValid >= 0 ? firstValid : 0;
      }
      renderMtoCenterCard(arr[mtoActiveCenterIdx] || null);

      for (let i = 0; i < mtoSlotMounts.length; i++) {
        const slot = mtoSlotMounts[i];
        if (!slot || !slot.satNode) continue;
        const item = arr[i] || null;
        const nextKey = slotItemKey(item);
        if (slot.itemKey === nextKey && ((item && slot.liveCard) || (!item && !slot.liveCard))) {
          continue;
        }
        const myGen = ++slot.gen;
        slot.itemKey = nextKey;
        if (slot.liveCard && slot.liveCard.parent) {
          slot.liveCard.parent.remove(slot.liveCard);
          disposeObject(slot.liveCard);
          slot.liveCard = null;
        }
        if (item) {
          const cachedTex = item.image ? (textureCache.get(item.image) || null) : null;
          const isCenterActive = i === mtoActiveCenterIdx;
          const cardMesh = createLiveProductCardMesh(cachedTex, isCenterActive ? 0x1d6bff : 0x313540, { w: 0.088, h: 0.018, d: 0.088 });
          const mountTarget = slot.mountNode || slot.satNode;
          const baseY = slot.mountNode ? 0.002 : 0.038;
          cardMesh.position.set(0, baseY + 0.012, 0);
          cardMesh.userData.baseY = baseY;
          cardMesh.userData.mtoSlotIdx = i;
          mountTarget.add(cardMesh);
          slot.liveCard = cardMesh;
          if (item.image && !cachedTex) {
            loadProductTexture(item.image).then((tex) => {
              if (disposed || slot.gen !== myGen || !tex) return;
              applyCardTexture(cardMesh, tex);
            });
          }
        }
      }
      selectedSlotIdx = mtoActiveCenterIdx;
      highlightSlot(mtoActiveCenterIdx);
    }
  }

  function highlightSlot(idx) {
    selectedSlotIdx = idx;
    const slots = kind === 'bundle' ? bundleBayMounts : mtoSlotMounts;
    slots.forEach((s, i) => {
      if (!s || !s.liveCard) return;
      s.liveCard.traverse((ch) => {
        if (ch.material && (ch.userData.isAccentRim || ch.material.metalness > 0.4)) {
          ch.material.color.setHex(i === idx ? 0x1d6bff : 0x313540);
        }
      });
    });
  }

  function setMtoCenterIndex(idx) {
    if (kind !== 'mto') return;
    if (idx < 0 || idx >= 4 || !lastSlotItems[idx]) return;
    mtoActiveCenterIdx = idx;
    highlightSlot(idx);
    renderMtoCenterCard(lastSlotItems[idx]);
  }

  if (Array.isArray(cfg.slotItems) && cfg.slotItems.length) {
    updateSlotItems(cfg.slotItems);
  }

  if (cfg.seamlessSurface && !useTransparentBg) {
    try {
      const raw2 = getComputedStyle(document.documentElement).getPropertyValue('--svd-paper-2').trim();
      const m2 = raw2.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
      if (m2) scene.background = new THREE.Color(Number(m2[1]) / 255, Number(m2[2]) / 255, Number(m2[3]) / 255);
    } catch (_) {}
  }

  pivot.rotation.y = typeof cfg.initialRotY === 'number' ? cfg.initialRotY : (isMulti ? 0.08 : (kind === 'bundle' ? 0.0 : (kind === 'mto' ? 0.35 : 0.42)));
  pivot.rotation.x = typeof cfg.initialRotX === 'number' ? cfg.initialRotX : (kind === 'bundle' ? 0.56 : (kind === 'mto' ? 0.52 : 0.16));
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
  let pointerActive = false;
  let orbitDragging = false;
  let pressBayIdx = -1;
  let pullingBayIdx = -1;
  let pullGhostEl = null;
  let activeRemoveZoneEl = null;
  let downX = 0;
  let downY = 0;
  let lastX = 0;
  let lastY = 0;
  let maxDisp = 0;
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

  function raycastObjectsAtClientXY(clientX, clientY, targets) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return [];
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    return raycaster.intersectObjects(targets, true);
  }

  function raycastAtClientXY(clientX, clientY) {
    return raycastObjectsAtClientXY(clientX, clientY, pivot.children);
  }

  function findBayAtClientXY(clientX, clientY) {
    if (kind !== 'bundle' || !lidOpen) return -1;
    if (bayHitMeshes.length) {
      const boxHits = raycastObjectsAtClientXY(clientX, clientY, bayHitMeshes);
      if (boxHits.length) {
        const bIdx = boxHits[0].object.userData.bayIdx;
        if (typeof bIdx === 'number' && bIdx >= 0 && bIdx < 6) return bIdx;
      }
    }
    const hits = raycastAtClientXY(clientX, clientY);
    for (let i = 0; i < hits.length; i++) {
      const hb = findAncestorMatch(hits[i].object, (n) => typeof n.userData.bayIdx === 'number' || /^bay_[1-6]$/.test(n.name || ''));
      if (hb) {
        return typeof hb.userData.bayIdx === 'number' ? hb.userData.bayIdx : (Number(String(hb.name).split('_')[1]) - 1);
      }
    }
    return -1;
  }

  function isLidHit(hits) {
    for (let i = 0; i < hits.length; i++) {
      const h = findAncestorMatch(hits[i].object, (n) => /^(lid_panel|lidPivot|lid_hinge|HS_SV_CREST|svLogoGroup)$/.test(n.name || ''));
      if (h) return true;
    }
    return false;
  }

  function findRemoveZoneAt(clientX, clientY) {
    if (typeof document.elementsFromPoint !== 'function') return null;
    const els = document.elementsFromPoint(clientX, clientY) || [];
    for (let i = 0; i < els.length; i++) {
      const rz = els[i].closest && els[i].closest('[data-sv-drop-remove], [data-sv-dropzone="dont-want-it"]');
      if (rz) return rz;
    }
    return null;
  }

  function setRemoveZoneHighlight(zoneEl) {
    if (activeRemoveZoneEl && activeRemoveZoneEl !== zoneEl) {
      activeRemoveZoneEl.classList.remove('is-dragover');
      activeRemoveZoneEl.setAttribute('data-sv-dragover', 'false');
    }
    activeRemoveZoneEl = zoneEl || null;
    if (activeRemoveZoneEl) {
      activeRemoveZoneEl.classList.add('is-dragover');
      activeRemoveZoneEl.setAttribute('data-sv-dragover', 'true');
    }
  }

  function createPullGhost(item, bayIdx, clientX, clientY) {
    removePullGhost();
    const el = document.createElement('div');
    el.className = 'sv-glb-pull-ghost';
    el.style.cssText = [
      'position:fixed',
      'left:' + clientX + 'px',
      'top:' + clientY + 'px',
      'transform:translate(-50%,-115%)',
      'z-index:9999',
      'pointer-events:none',
      'display:inline-flex',
      'align-items:center',
      'gap:8px',
      'padding:7px 12px',
      'border-radius:999px',
      'background:var(--svd-paper, rgb(251,247,240))',
      'color:var(--svd-ink, rgb(18,20,24))',
      'border:1.5px solid var(--svd-seam, rgb(29,107,255))',
      'box-shadow:0 10px 24px rgba(18,20,24,0.18)',
      'font-size:12px',
      'font-weight:600',
      'white-space:nowrap'
    ].join(';');
    if (item && item.image) {
      const im = document.createElement('img');
      im.src = item.image;
      im.alt = '';
      im.style.cssText = 'width:24px;height:24px;border-radius:4px;object-fit:cover;flex:0 0 auto;';
      el.appendChild(im);
    }
    const label = document.createElement('span');
    label.setAttribute('data-ghost-label', '');
    label.textContent = (item && item.title ? item.title : ('BAY 0' + (bayIdx + 1))) + ' · Drag out to remove';
    el.appendChild(label);
    document.body.appendChild(el);
    pullGhostEl = el;
  }

  function updatePullGhost(clientX, clientY, hintText, isRemoveIntent) {
    if (!pullGhostEl) return;
    pullGhostEl.style.left = clientX + 'px';
    pullGhostEl.style.top = clientY + 'px';
    pullGhostEl.style.borderColor = isRemoveIntent ? 'var(--svd-ink, rgb(18,20,24))' : 'var(--svd-seam, rgb(29,107,255))';
    const lbl = pullGhostEl.querySelector('[data-ghost-label]');
    if (lbl && hintText) lbl.textContent = hintText;
  }

  function removePullGhost() {
    setRemoveZoneHighlight(null);
    if (pullGhostEl && pullGhostEl.parentNode) {
      pullGhostEl.parentNode.removeChild(pullGhostEl);
    }
    pullGhostEl = null;
  }

  function handleStageTap(clientX, clientY) {
    if (kind === 'bundle') {
      // 1. Prioritize bay hitboxes so filled & empty bays select cleanly and NEVER hijack into shell/lid
      if (lidOpen) {
        const bayIdx = findBayAtClientXY(clientX, clientY);
        if (bayIdx >= 0) {
          const nextSel = selectedSlotIdx === bayIdx ? -1 : bayIdx;
          highlightSlot(nextSel);
          if (typeof cfg.onBaySelect === 'function') {
            try { cfg.onBaySelect(nextSel, nextSel >= 0 ? nextSel + 1 : 0, nextSel >= 0, nextSel >= 0 ? (lastSlotItems[nextSel] || null) : null); } catch (_) {}
          }
          return;
        }
      }
      const hits = raycastAtClientXY(clientX, clientY);
      if (!hits.length) {
        if (selectedSlotIdx !== -1) {
          highlightSlot(-1);
          if (typeof cfg.onBaySelect === 'function') {
            try { cfg.onBaySelect(-1, 0, false, null); } catch (_) {}
          }
        }
        targetCamZ = baseCamZ;
        if (typeof cfg.onEmptyTap === 'function') {
          try { cfg.onEmptyTap(); } catch (_) {}
        }
        return;
      }
      // 2. Toggle lid ONLY when clicking lid / hinge / crest (or when lid is closed)
      if (!lidOpen || isLidHit(hits)) {
        toggleBundleLid();
      }
      return;
    }

    const hits = raycastAtClientXY(clientX, clientY);
    if (!hits.length) {
      if (isMulti && activeFocusIdx !== -1) handle.focusIndex(-1);
      targetCamZ = baseCamZ;
      if (typeof cfg.onEmptyTap === 'function') {
        try { cfg.onEmptyTap(); } catch (_) {}
      }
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

    if (kind === 'mto') {
      // 1. Tap any of the 4 surrounding aligned independent small blocks -> switch Center Block product
      for (let i = 0; i < hits.length; i++) {
        const hitSat = findAncestorMatch(hits[i].object, (n) => /^HS_MTO_01_SAT_0[1-4]$/.test(n.name || '') || typeof n.userData.mtoSlotIdx === 'number');
        if (hitSat) {
          const sIdx = typeof hitSat.userData.mtoSlotIdx === 'number'
            ? hitSat.userData.mtoSlotIdx
            : (Number(String(hitSat.name).slice(-1)) - 1);
          setMtoCenterIndex(sIdx);
          if (typeof cfg.onMtoSlotSelect === 'function') {
            try { cfg.onMtoSlotSelect(sIdx, lastSlotItems[sIdx] || null); } catch (_) {}
          }
          return;
        }
      }
      // 2. Tap Center Independent Block -> open Short Info Intro for the centered MTO product (do NOT cycle)
      for (let i = 0; i < hits.length; i++) {
        const hitCenter = findAncestorMatch(hits[i].object, (n) => n.name === 'MtoCenterShowcase' || Boolean(n.userData.isMtoCenter));
        if (hitCenter) {
          const curItem = lastSlotItems[mtoActiveCenterIdx] || null;
          if (typeof cfg.onMtoCenterInfo === 'function') {
            try { cfg.onMtoCenterInfo(mtoActiveCenterIdx, curItem); } catch (_) {}
          } else if (typeof cfg.onMtoSlotSelect === 'function') {
            try { cfg.onMtoSlotSelect(mtoActiveCenterIdx, curItem); } catch (_) {}
          }
          return;
        }
      }
      toggleMtoExpand();
      playNextClip(0);
      if (typeof cfg.onPartSelect === 'function') {
        try { cfg.onPartSelect('MtoCenterShowcase', mtoExpandedToggle); } catch (_) {}
      }
      return;
    }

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
    if (kind === 'bundle') {
      hoveredSlotIdx = findBayAtClientXY(e.clientX, e.clientY);
      return;
    }
    const hits = raycastAtClientXY(e.clientX, e.clientY);
    let nextHover = -1;
    if (hits.length) {
      const hs = findAncestorMatch(hits[0].object, (n) => /^HS_MTO_01_SAT_0[1-4]$/.test(n.name || '') || typeof n.userData.mtoSlotIdx === 'number');
      if (hs) nextHover = typeof hs.userData.mtoSlotIdx === 'number' ? hs.userData.mtoSlotIdx : (Number(String(hs.name).slice(-1)) - 1);
    }
    hoveredSlotIdx = nextHover;
  }

  function onDrop(e) {
    if (kind !== 'bundle' && kind !== 'mto') return;
    e.preventDefault();
    hoveredSlotIdx = -1;
    let raw = '';
    try { raw = e.dataTransfer.getData('text/plain') || ''; } catch (_) {}
    if (!raw) return;
    let targetIdx = selectedSlotIdx >= 0 ? selectedSlotIdx : (kind === 'mto' ? mtoActiveCenterIdx : 0);
    if (kind === 'bundle') {
      const hitBay = findBayAtClientXY(e.clientX, e.clientY);
      if (hitBay >= 0) targetIdx = hitBay;
      if (!lidOpen) toggleBundleLid(true);
    } else {
      const hits = raycastAtClientXY(e.clientX, e.clientY);
      if (hits.length) {
        const hs = findAncestorMatch(hits[0].object, (n) => /^HS_MTO_01_SAT_0[1-4]$/.test(n.name || '') || typeof n.userData.mtoSlotIdx === 'number');
        if (hs) targetIdx = typeof hs.userData.mtoSlotIdx === 'number' ? hs.userData.mtoSlotIdx : (Number(String(hs.name).slice(-1)) - 1);
      }
    }
    highlightSlot(targetIdx);
    if (typeof cfg.onSlotDrop === 'function') {
      try { cfg.onSlotDrop(targetIdx, raw); } catch (_) {}
    }
  }

  // L5@v02 P2 + SFX-3 Ceremony & C1 Welcome Timeline State
  let sealAnim = null;     // { startAt, resolve, maxOvershootDeg }
  let welcomeAnim = null;  // { startAt, fromRad, toRad, focusIdx }
  const baseFov = 34;
  let targetFov = baseFov;

  function setConflictBays(indices) {
    conflictBaySet = new Set(Array.isArray(indices) ? indices : []);
    bundleBayMounts.forEach((slot, i) => {
      if (!slot || !slot.pulseRing) return;
      if (conflictBaySet.has(i)) {
        slot.pulseRing.visible = true;
        slot.pulseRing.material.color.setHex(0xc0392b);
        slot.pulseRing.material.opacity = 0.72;
      } else if (performance.now() >= slot.pulseUntil) {
        slot.pulseRing.visible = false;
        slot.pulseRing.material.opacity = 0;
      }
    });
  }

  function playWelcomeOpen(focusBayIdx) {
    if (kind !== 'bundle' || !lidNode) return Promise.resolve({ ok: false });
    const fIdx = typeof focusBayIdx === 'number' ? focusBayIdx : 5;
    lidOpen = true;
    targetLidRad = -72 * Math.PI / 180;
    if (isReducedMotion() || (sfxState.handle && sfxState.handle.reducedMotion)) {
      lidNode.rotation.x = targetLidRad;
      highlightSlot(fIdx);
      return Promise.resolve({ ok: true, durationMs: 0, focusBayIdx: fIdx });
    }
    const fromRad = -12 * Math.PI / 180;
    lidNode.rotation.x = fromRad;
    welcomeAnim = { startAt: performance.now(), fromRad, toRad: targetLidRad, focusIdx: fIdx };
    highlightSlot(fIdx);
    return new Promise((resolve) => {
      setTimeout(() => resolve({ ok: true, durationMs: 240, focusBayIdx: fIdx }), 250);
    });
  }

  function playSealCeremony() {
    if (kind !== 'bundle') return Promise.resolve({ ok: false, durationMs: 0 });
    lidOpen = false;
    targetLidRad = 0;
    selectedSlotIdx = -1;
    targetFov = baseFov;

    // 03 v2.0 C3/C9: reduced-motion / ?sv_motion=off / SFX-3 r1 degrade -> instant 0ms closed badge state
    if (isReducedMotion() || !sfxState.active || sfxState.tier === 'r1') {
      if (lidNode) lidNode.rotation.x = 0;
      if (sealSweepGroup) sealSweepGroup.visible = false;
      bundleBayMounts.forEach((s) => {
        if (s && s.liveCard) s.liveCard.position.y = 0.0;
      });
      if (typeof cfg.onLidToggle === 'function') {
        try { cfg.onLidToggle(0); } catch (_) {}
      }
      return Promise.resolve({ ok: true, durationMs: 0, mode: 'instant_r1', maxOvershootDeg: 0.0 });
    }

    return new Promise((resolve) => {
      if (sealAnim && typeof sealAnim.resolve === 'function') {
        sealAnim.resolve({ ok: true, durationMs: 0, superseded: true, maxOvershootDeg: 0.0 });
      }
      sealAnim = {
        startAt: performance.now(),
        startLidRad: lidNode ? lidNode.rotation.x : (-72 * Math.PI / 180),
        maxOvershootDeg: 0.0,
        resolve
      };
    });
  }

  function onPointerDown(e) {
    if (typeof e.button === 'number' && e.button !== 0) return;
    pointerActive = true;
    orbitDragging = false;
    pressBayIdx = -1;
    pullingBayIdx = -1;
    downX = e.clientX;
    downY = e.clientY;
    lastX = e.clientX;
    lastY = e.clientY;
    maxDisp = 0;
    velRotY = 0;
    velRotX = 0;

    if (kind === 'bundle' && lidOpen) {
      const hitBay = findBayAtClientXY(e.clientX, e.clientY);
      if (hitBay >= 0) {
        pressBayIdx = hitBay;
        canvas.style.cursor = (bundleBayMounts[hitBay] && bundleBayMounts[hitBay].liveCard) ? 'grab' : 'pointer';
        return;
      }
    }
    canvas.style.cursor = 'grabbing';
  }

  function onPointerMove(e) {
    if (pointerActive) {
      const disp = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (disp > maxDisp) maxDisp = disp;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      const isMobileTouch = (typeof window !== 'undefined' && window.innerWidth < 768) || e.pointerType === 'touch';

      // 1. Mobile <768px P1: abolish cross-screen drag conflict; keep horizontal swipe inside bay for quick-swap
      if (kind === 'bundle' && pressBayIdx >= 0 && isMobileTouch) {
        return;
      }

      // 2. Desktop Occupied Bundle bay: drag > 10px pulls the 3D card directly out of the bay (NO accidental tray rotation!)
      if (kind === 'bundle' && pressBayIdx >= 0 && bundleBayMounts[pressBayIdx] && bundleBayMounts[pressBayIdx].liveCard) {
        if (pullingBayIdx === -1 && disp > 10) {
          pullingBayIdx = pressBayIdx;
          canvas.style.cursor = 'grabbing';
          createPullGhost(lastSlotItems[pullingBayIdx], pullingBayIdx, e.clientX, e.clientY);
        }
        if (pullingBayIdx >= 0) {
          const rect = canvas.getBoundingClientRect();
          const rz = findRemoveZoneAt(e.clientX, e.clientY);
          const outsideCanvas = (e.clientX < rect.left - 4 || e.clientX > rect.right + 4 || e.clientY < rect.top - 4 || e.clientY > rect.bottom + 4);
          const item = lastSlotItems[pullingBayIdx];
          const nm = (item && item.title) ? item.title : ('BAY 0' + (pullingBayIdx + 1));
          if (rz || outsideCanvas) {
            hoveredSlotIdx = -1;
            setRemoveZoneHighlight(rz);
            updatePullGhost(e.clientX, e.clientY, '× Release to remove ' + nm, true);
          } else {
            setRemoveZoneHighlight(null);
            const targetBay = findBayAtClientXY(e.clientX, e.clientY);
            hoveredSlotIdx = (targetBay >= 0 && targetBay !== pullingBayIdx) ? targetBay : -1;
            updatePullGhost(
              e.clientX,
              e.clientY,
              hoveredSlotIdx >= 0 ? ('⇄ Release to move into BAY 0' + (hoveredSlotIdx + 1)) : ('Drag outside tray to remove · ' + nm),
              false
            );
          }
        }
        return;
      }

      // 3. Shell / empty bay / other models: clean 12px straight-line deadzone before rotating model
      const dragThreshold = (pressBayIdx >= 0 || kind === 'mto') ? 12 : 8;
      if (disp > dragThreshold) {
        orbitDragging = true;
        velRotY = dx * 0.010;
        velRotX = dy * 0.007;
        targetRotY += velRotY;
        targetRotX = Math.max(-0.35, Math.min(0.95, targetRotX + velRotX));
      }
      return;
    }

    // Calm hover detection against static bay hitboxes (zero tilt oscillation)
    if (kind === 'bundle') {
      const nextBay = findBayAtClientXY(e.clientX, e.clientY);
      hoveredSlotIdx = nextBay;
      canvas.style.cursor = (nextBay >= 0 && bundleBayMounts[nextBay] && bundleBayMounts[nextBay].liveCard) ? 'grab' : 'pointer';
    } else if (kind === 'mto') {
      const hits = raycastAtClientXY(e.clientX, e.clientY);
      let nextHover = -1;
      if (hits.length) {
        const hs = findAncestorMatch(hits[0].object, (n) => /^HS_MTO_01_SAT_0[1-4]$/.test(n.name || '') || typeof n.userData.mtoSlotIdx === 'number');
        if (hs) nextHover = typeof hs.userData.mtoSlotIdx === 'number' ? hs.userData.mtoSlotIdx : (Number(String(hs.name).slice(-1)) - 1);
      }
      hoveredSlotIdx = nextHover;
    }
  }

  function onPointerLeave() {
    if (!pointerActive) hoveredSlotIdx = -1;
  }

  function onPointerUp(e) {
    if (!pointerActive) return;
    pointerActive = false;
    const wasPulling = pullingBayIdx;
    const wasPressBay = pressBayIdx;
    const wasOrbiting = orbitDragging;
    pullingBayIdx = -1;
    pressBayIdx = -1;
    orbitDragging = false;
    canvas.style.cursor = 'pointer';

    // Mobile <768px P1 horizontal swipe inside bay -> quick swap without triggering scroll or rotation
    const totalDx = e.clientX - downX;
    const totalDy = e.clientY - downY;
    const isMobileTouch = (typeof window !== 'undefined' && window.innerWidth < 768) || e.pointerType === 'touch';
    if (kind === 'bundle' && isMobileTouch && wasPressBay >= 0 && Math.abs(totalDx) >= 28 && Math.abs(totalDx) > Math.abs(totalDy) * 1.4) {
      const dir = totalDx > 0 ? 1 : -1;
      if (typeof cfg.onBaySwipeSwap === 'function') {
        try { cfg.onBaySwipeSwap(wasPressBay, dir); } catch (_) {}
      }
      return;
    }

    if (wasPulling >= 0) {
      const rect = canvas.getBoundingClientRect();
      const rz = findRemoveZoneAt(e.clientX, e.clientY);
      const outsideCanvas = (e.clientX < rect.left - 4 || e.clientX > rect.right + 4 || e.clientY < rect.top - 4 || e.clientY > rect.bottom + 4);
      const targetBay = outsideCanvas ? -1 : findBayAtClientXY(e.clientX, e.clientY);
      removePullGhost();
      hoveredSlotIdx = -1;
      if (rz || outsideCanvas) {
        if (typeof cfg.onBayRemove === 'function') {
          try { cfg.onBayRemove(wasPulling, lastSlotItems[wasPulling] || null); } catch (_) {}
        }
      } else if (targetBay >= 0 && targetBay !== wasPulling) {
        if (typeof cfg.onBaySwap === 'function') {
          try { cfg.onBaySwap(wasPulling, targetBay); } catch (_) {}
        }
      }
      return;
    }

    // Clean straight-line displacement tap guard (12px) prevents trackpad/thumb micro-jitter from swallowing clicks
    if (!wasOrbiting && maxDisp <= 12) {
      handleStageTap(e.clientX, e.clientY);
      // C2 4-deg camera micro-zoom breath on bay focus (CLS = 0)
      if (kind === 'bundle') {
        targetFov = (selectedSlotIdx >= 0 && lidOpen && !reduced) ? (baseFov - 4) : baseFov;
      }
    }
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

  // Accessible >= 44x44px 3D Projected Hotspot Overlay for MTO (HS_ENGRAVE_ZONE / HS_FOOTPRINT_DIM / HS_MATERIAL_PROOF)
  let hotspotLayer = null;
  const hotspotBtns = new Map();
  const ANCHOR_META = {
    HS_ENGRAVE_ZONE: { short: '01', label: 'Engraving Safe Zone', yaw: 0.24 },
    HS_FOOTPRINT_DIM: { short: '02', label: 'Approved Dimensions', yaw: -0.56 },
    HS_MATERIAL_PROOF: { short: '03', label: 'Lab & Material Proof', yaw: 0.86 }
  };
  if (kind === 'mto' && cfg.showHotspots !== false) {
    hotspotLayer = document.createElement('div');
    hotspotLayer.className = 'sv-mto-hotspot-layer';
    hotspotLayer.setAttribute('role', 'group');
    hotspotLayer.setAttribute('aria-label', '3D Engineering Calibration Anchors');
    Object.keys(ANCHOR_META).forEach((anchorKey) => {
      const meta = ANCHOR_META[anchorKey];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sv-mto-hotspot-pin';
      btn.setAttribute('data-sv-hotspot', anchorKey);
      btn.setAttribute('aria-label', meta.label);
      btn.setAttribute('aria-pressed', 'false');
      btn.hidden = true;
      const dot = document.createElement('span');
      dot.className = 'sv-mto-hotspot-pin__dot';
      dot.textContent = meta.short;
      btn.appendChild(dot);
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        focusAnchor(anchorKey);
        if (typeof cfg.onMtoHotspotSelect === 'function') {
          try { cfg.onMtoHotspotSelect(anchorKey, mtoActiveCenterIdx); } catch (_) {}
        }
      });
      btn.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape') {
          mtoFocusedAnchor = '';
          hotspotBtns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
          if (typeof cfg.onMtoHotspotBlur === 'function') {
            try { cfg.onMtoHotspotBlur(); } catch (_) {}
          }
        }
      });
      hotspotLayer.appendChild(btn);
      hotspotBtns.set(anchorKey, btn);
    });
    container.appendChild(hotspotLayer);
  }

  const projVec = new THREE.Vector3();
  function syncHotspotProjections() {
    if (!hotspotLayer || !mtoActiveAnchors.length) {
      hotspotBtns.forEach((b) => { b.hidden = true; });
      return;
    }
    const w = canvas.clientWidth || width;
    const h = canvas.clientHeight || height;
    const seen = new Set();
    mtoActiveAnchors.forEach((entry) => {
      const btn = hotspotBtns.get(entry.name);
      if (!btn || !entry.node) return;
      seen.add(entry.name);
      entry.node.getWorldPosition(projVec);
      projVec.project(camera);
      const visible = projVec.z > -1 && projVec.z < 1;
      btn.hidden = !visible;
      if (visible) {
        const sx = Math.max(26, Math.min(w - 26, (projVec.x * 0.5 + 0.5) * w));
        const sy = Math.max(26, Math.min(h - 26, (-projVec.y * 0.5 + 0.5) * h));
        btn.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0) translate(-50%,-50%)';
        btn.setAttribute('aria-pressed', mtoFocusedAnchor === entry.name ? 'true' : 'false');
      }
    });
    hotspotBtns.forEach((b, k) => {
      if (!seen.has(k)) b.hidden = true;
    });
  }

  function focusAnchor(anchorName) {
    mtoFocusedAnchor = String(anchorName || '');
    const meta = ANCHOR_META[mtoFocusedAnchor];
    if (meta) {
      targetRotY = meta.yaw;
      targetRotX = 0.42;
      velRotY = 0;
      velRotX = 0;
    }
    hotspotBtns.forEach((b, k) => {
      b.setAttribute('aria-pressed', k === mtoFocusedAnchor ? 'true' : 'false');
    });
  }

  function triggerPedestalAck(opts) {
    const o = opts || {};
    const mountKey = o.mountNode || 'SVFX_pedestal_ack';
    if (!mtoSfxNodes.has(mountKey)) {
      return { ok: false, fault: 'missing_mount', fallback: 'r1' };
    }
    const dur = reduced ? 0 : Math.min(420, Number(o.durationMs || 420));
    if (dur <= 0) return { ok: true, durationMs: 0, mode: 'static' };
    const seamMeshes = [];
    if (mtoCenterNode) {
      mtoCenterNode.traverse((ch) => {
        if (ch.isMesh && ch.material && (ch.material.name === 'MAT_MTO_SEAM_BLUE' || ch.material.name === 'MAT_MTO_SEAM_AURA' || ch.userData.isAccentRim)) {
          seamMeshes.push({ mat: ch.material, baseColor: ch.material.color.clone() });
        }
      });
    }
    mtoAckAnim = { startMs: performance.now(), durationMs: dur, seamMeshes };
    return { ok: true, durationMs: dur, mode: 'pulse', mountNode: mountKey };
  }

  function tick() {
    if (disposed) return;
    const nowMs = performance.now();
    const dt = clock.getDelta();
    mixers.forEach((m) => m.mixer.update(dt));

    // 1. P2 + SFX-3 480ms 3-Stage Seal Ceremony (0-120ms settle -> 120-340ms zeta=1.0 close -> 340-480ms SVFX_seam_seal sweep)
    if (sealAnim) {
      const elapsed = nowMs - sealAnim.startAt;
      if (elapsed <= 120) {
        const u = Math.max(0, Math.min(1, elapsed / 120));
        // Subtle 1.0mm settle-into-lock while keeping floor clamp y >= 0.0000m
        const yOff = Math.max(0.0, 0.0010 * (1 - u));
        bundleBayMounts.forEach((s) => {
          if (s && s.liveCard) s.liveCard.position.y = yOff;
        });
      } else if (elapsed <= 340) {
        const u = Math.max(0, Math.min(1, (elapsed - 120) / 220));
        const f = criticalDampingFactor(u, 8.5);
        const rad = sealAnim.startLidRad * (1 - f);
        // Strictly clamp <= 0 rad (0.000 deg overshoot!)
        const clamped = Math.min(0, rad);
        if (rad > 0) {
          sealAnim.maxOvershootDeg = Math.max(sealAnim.maxOvershootDeg, rad * 180 / Math.PI);
        }
        if (lidNode) lidNode.rotation.x = clamped;
        bundleBayMounts.forEach((s) => {
          if (s && s.liveCard) s.liveCard.position.y = 0.0;
        });
      } else if (elapsed <= 480) {
        if (lidNode) lidNode.rotation.x = 0;
        const u = Math.max(0, Math.min(1, (elapsed - 340) / 140));
        const wave = Math.sin(u * Math.PI);
        if (sealSweepGroup && sealSweepMat) {
          sealSweepGroup.visible = true;
          sealSweepMat.opacity = 0.88 * wave;
          if (sealSweepGroup.userData.auraMat) {
            sealSweepGroup.userData.auraMat.opacity = 0.92 * wave;
          }
        }
        if (crestNodeRef) {
          crestNodeRef.scale.setScalar(1 + 0.015 * wave);
        }
      } else {
        if (lidNode) lidNode.rotation.x = 0;
        if (sealSweepGroup) sealSweepGroup.visible = false;
        if (crestNodeRef) crestNodeRef.scale.setScalar(1.0);
        const done = sealAnim;
        sealAnim = null;
        if (typeof cfg.onLidToggle === 'function') {
          try { cfg.onLidToggle(0); } catch (_) {}
        }
        if (typeof done.resolve === 'function') {
          done.resolve({ ok: true, durationMs: Math.round(elapsed), mode: 'sfx3_480ms', maxOvershootDeg: done.maxOvershootDeg });
        }
      }
    } else if (welcomeAnim) {
      const elapsed = nowMs - welcomeAnim.startAt;
      const u = Math.max(0, Math.min(1, elapsed / 240));
      const f = criticalDampingFactor(u, 8.5);
      if (lidNode) lidNode.rotation.x = welcomeAnim.fromRad + (welcomeAnim.toRad - welcomeAnim.fromRad) * f;
      if (u >= 1) welcomeAnim = null;
    } else if (lidNode) {
      lidNode.rotation.x += (targetLidRad - lidNode.rotation.x) * (reduced ? 1 : 0.16);
    }
    // 2. P1 Tap-to-Snap 280ms (1.4mm physical micro-rebound strictly y >= 0.0000m) + 180ms Bay Lock Pulse
    if (!sealAnim) {
      bundleBayMounts.forEach((s, i) => {
        if (s && s.pulseRing) {
          if (nowMs < s.pulseUntil) {
            const rem = (s.pulseUntil - nowMs) / 180;
            s.pulseRing.visible = true;
            s.pulseRing.material.opacity = Math.max(0, Math.min(0.85, rem * 0.85));
          } else if (!conflictBaySet.has(i)) {
            s.pulseRing.visible = false;
            s.pulseRing.material.opacity = 0;
          }
        }
        if (!s || !s.liveCard) return;
        const baseY = 0.0;
        if (s.snapStartAt > 0) {
          const el = nowMs - s.snapStartAt;
          if (el < 280) {
            // 0-140ms: +12mm -> 0mm; 140-210ms: 0 -> +1.4mm rebound; 210-280ms: +1.4mm -> 0mm (strictly y >= 0!)
            let snapY = 0.0;
            if (el < 140) {
              const p = el / 140;
              snapY = 0.012 * (1 - p * p);
            } else if (el < 210) {
              const p = (el - 140) / 70;
              snapY = 0.0014 * Math.sin(p * Math.PI * 0.5);
            } else {
              const p = (el - 210) / 70;
              snapY = 0.0014 * (1 - p);
            }
            s.liveCard.position.y = Math.max(0.0, snapY);
            s.liveCard.rotation.x = 0;
            return;
          }
          s.snapStartAt = 0;
        }
        const isPulling = i === pullingBayIdx;
        const isSel = i === selectedSlotIdx && lidOpen;
        const isHov = i === hoveredSlotIdx && lidOpen;
        const wantY = Math.max(0.0, baseY + (isPulling ? 0.026 : (isSel ? 0.009 : (isHov ? 0.003 : 0))));
        const wantTiltX = isPulling ? 0.14 : (isSel ? 0.05 : 0);
        const k = reduced ? 1 : 0.22;
        s.liveCard.position.y = Math.max(0.0, s.liveCard.position.y + (wantY - s.liveCard.position.y) * k);
        s.liveCard.rotation.x += (wantTiltX - s.liveCard.rotation.x) * k;
      });
    }

    // MTO C2 Satellite Switch Curve (140ms old settle-out -> 220ms critically-damped zeta=1.0 zero-clip lift-in)
    if (mtoC2Anim) {
      const elapsed = nowMs - mtoC2Anim.startMs;
      if (mtoC2Anim.phase === 'out') {
        const u = Math.min(1, elapsed / mtoC2Anim.outDurMs);
        if (mtoC2Anim.oldObj) {
          mtoC2Anim.oldObj.scale.setScalar(Math.max(0.86, 1 - 0.14 * u));
          mtoC2Anim.oldObj.position.y = mtoC2Anim.baseY; // never dips below 0.0000m
        }
        if (u >= 1) {
          if (mtoC2Anim.oldObj && mtoC2Anim.oldObj.parent) {
            mtoC2Anim.oldObj.parent.remove(mtoC2Anim.oldObj);
            disposeObject(mtoC2Anim.oldObj);
          }
          mtoC2Anim.oldObj = null;
          mtoC2Anim.phase = 'in';
          mtoC2Anim.startMs = nowMs;
          if (mtoC2Anim.nextObj) mtoC2Anim.nextObj.visible = true;
        }
      } else {
        const u = Math.min(1, elapsed / mtoC2Anim.inDurMs);
        const x = mtoC2Anim.omega * u;
        const crit = 1 - (1 + x) * Math.exp(-x); // zeta=1.0 strictly monotonic [0..1], zero overshoot
        if (mtoC2Anim.nextObj) {
          mtoC2Anim.nextObj.position.y = mtoC2Anim.baseY + Math.max(0, 0.020 * (1 - crit));
        }
        if (u >= 1) {
          if (mtoC2Anim.nextObj) mtoC2Anim.nextObj.position.y = mtoC2Anim.baseY;
          mtoC2Anim = null;
        }
      }
    } else if (mtoCenterCard) {
      const cBaseY = typeof mtoCenterCard.userData.baseY === 'number' ? mtoCenterCard.userData.baseY : 0;
      const k = reduced ? 1 : 0.18;
      mtoCenterCard.position.y = Math.max(cBaseY, mtoCenterCard.position.y + (cBaseY - mtoCenterCard.position.y) * k);
    }

    // SFX-3 Pedestal Ack Pulse (<= 420ms sage-tint & seam weave, then exact restore)
    if (mtoAckAnim) {
      const u = Math.min(1, (nowMs - mtoAckAnim.startMs) / mtoAckAnim.durationMs);
      const env = Math.sin(u * Math.PI);
      const sageTarget = new THREE.Color(0x9fc4a2);
      mtoAckAnim.seamMeshes.forEach((entry) => {
        entry.mat.color.copy(entry.baseColor).lerp(sageTarget, env * 0.65);
      });
      if (u >= 1) {
        mtoAckAnim.seamMeshes.forEach((entry) => entry.mat.color.copy(entry.baseColor));
        mtoAckAnim = null;
      }
    }

    mtoSlotMounts.forEach((s, i) => {
      if (s && s.satNode && s.satNode.userData.targetPos) {
        s.satNode.position.lerp(s.satNode.userData.targetPos, reduced ? 1 : 0.15);
      }
      if (s && s.liveCard) {
        const baseY = typeof s.liveCard.userData.baseY === 'number' ? s.liveCard.userData.baseY : 0.002;
        const isSel = i === selectedSlotIdx;
        const isHov = i === hoveredSlotIdx;
        const wantY = baseY + (isSel ? 0.012 : (isHov ? 0.005 : 0));
        const wantTiltX = isSel ? 0.10 : 0;
        const k = reduced ? 1 : 0.20;
        s.liveCard.position.y += (wantY - s.liveCard.position.y) * k;
        s.liveCard.rotation.x += (wantTiltX - s.liveCard.rotation.x) * k;
      }
    });
    mtoPrismLayers.forEach((n) => {
      if (n.userData.targetPos) n.position.lerp(n.userData.targetPos, reduced ? 1 : 0.16);
    });

    if (!orbitDragging) {
      if (Math.abs(velRotY) > 0.0002) {
        targetRotY += velRotY;
        velRotY *= 0.90;
      } else if (!reduced) {
        if (isMulti) {
          loadedHolders.forEach((h, i) => { h.rotation.y += (i === activeFocusIdx ? 0.007 : 0.0025); });
        } else if (kind === 'scene') {
          targetRotY += 0.0022;
        }
      }
    }
    pivot.rotation.y += (targetRotY - pivot.rotation.y) * 0.16;
    pivot.rotation.x += (targetRotX - pivot.rotation.x) * 0.16;
    camera.position.x += (targetCamX - camera.position.x) * 0.14;
    camera.position.z += (targetCamZ - camera.position.z) * 0.14;
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov += (targetFov - camera.fov) * (reduced ? 1 : 0.16);
      camera.updateProjectionMatrix();
    }
    camera.lookAt(camera.position.x * 0.85, 0, 0);
    if (!webglLost) {
      renderer.render(scene, camera);
    }
    if (kind === 'mto') {
      syncHotspotProjections();
    }
    raf = requestAnimationFrame(tick);
  }
  tick();

  if (kind === 'bundle') {
    preloadAutoBases();
  }

  container.setAttribute('data-sv-model-state', 'hot');

  const handle = {
    ok: true,
    mode: 'hot',
    shadowProfile,
    shadowMapEnabled: useShadowMap,
    count: loadedHolders.length,
    toggleLid: toggleBundleLid,
    toggleMtoExpand,
    updateSlotItems,
    preloadTextures: preloadTextureUrls,
    preloadAutoBases,
    highlightSlot,
    setConflictBays,
    playWelcomeOpen,
    playSealCeremony,
    setMtoCenterIndex,
    focusAnchor,
    triggerPedestalAck,
    getMountNodes: () => Array.from(mtoSfxNodes.keys()),
    getActiveAnchors: () => mtoActiveAnchors.map((a) => a.name),
    isWebglLost: () => webglLost,
    getSelectedSlot: () => selectedSlotIdx,
    getBayCount: () => bundleBayMounts.filter((s) => s && s.liveCard).length,
    getSlotRenderInfo: () => bundleBayMounts.map((s) => (s && s.renderMeta) ? Object.assign({}, s.renderMeta) : null),
    getSfxStatus: () => ({
      active: sfxState.active,
      tier: sfxState.tier,
      reason: sfxState.reason,
      anchorsFound: Object.keys(sfxAnchors).sort()
    }),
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
      removePullGhost();
      if (sfxState.handle && typeof sfxState.handle.dispose === 'function') {
        sfxState.handle.dispose();
      }
      if (raf) cancelAnimationFrame(raf);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('dragover', onDragOver);
      canvas.removeEventListener('drop', onDrop);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      if (resizeObs) resizeObs.disconnect();
      if (hotspotLayer && hotspotLayer.parentElement === container) {
        container.removeChild(hotspotLayer);
      }
      disposeObject(scene);
      renderer.dispose();
      if (canvas.parentElement === container) container.removeChild(canvas);
    }
  };

  container.__svGlbStage = handle;
  return handle;
}

if (typeof window !== 'undefined') {
  window.SVGlbStage = { mountGlbStage, preloadTextureUrls };
}
