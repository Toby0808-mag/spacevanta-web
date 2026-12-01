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

function loadProductTexture(url) {
  if (!url) return Promise.resolve(null);
  if (textureCache.has(url)) return Promise.resolve(textureCache.get(url));
  if (texturePending.has(url)) return texturePending.get(url);
  const p = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const tex = new THREE.Texture(img);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      textureCache.set(url, tex);
      texturePending.delete(url);
      resolve(tex);
    };
    img.onerror = () => {
      texturePending.delete(url);
      resolve(null);
    };
    img.src = url;
  });
  texturePending.set(url, p);
  return p;
}

function preloadTextureUrls(urls) {
  if (!Array.isArray(urls)) return;
  urls.forEach((u) => {
    if (u && !textureCache.has(u) && !texturePending.has(u)) {
      loadProductTexture(u);
    }
  });
}

function createLiveProductCardMesh(tex, accentHex, dims) {
  const group = new THREE.Group();
  group.name = 'sv_live_slot_card';
  const w = (dims && dims.w) || 0.066;
  const h = (dims && dims.h) || 0.014;
  const d = (dims && dims.d) || 0.066;

  // Single-layer warm paper packaged box body (sized to fit inside bay with zero clipping)
  const bodyGeo = new THREE.BoxGeometry(w, h, d);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xfbf7f0,
    roughness: 0.78,
    metalness: 0.04
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = h * 0.5;
  group.add(body);

  // Subtle brushed metal framing rim flush with top edge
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

  // Top face real Worker product image plate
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

  const useTransparentBg = Boolean(cfg.transparentBg);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: useTransparentBg, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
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

  container.innerHTML = '';
  if (getComputedStyle(container).position === 'static') {
    container.style.position = 'relative';
  }
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.background = useTransparentBg ? null : readPaperColor();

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

  function discoverMtoNodes(targetRoot) {
    mtoSlotMounts.length = 0;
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
  let mtoCenterGen = 0;
  let mtoCenterKey = '';

  function slotItemKey(item) {
    if (!item) return '';
    return String(item.id || item.sku || item.title || '') + '|' + String(item.image || '');
  }

  function applyCardTexture(cardMesh, tex) {
    if (!cardMesh || !tex) return;
    cardMesh.traverse((ch) => {
      if (ch.isMesh && ch.material && ch.geometry && ch.geometry.type === 'PlaneGeometry') {
        ch.material.map = tex;
        ch.material.needsUpdate = true;
      }
    });
  }

  if (loaded[0] && loaded[0].model) {
    const rootModel = loaded[0].model;
    rootModel.traverse((n) => {
      const nm = String(n.name || '');
      if ((nm === 'lid_hinge' || nm === 'lidPivot') && !lidNode) {
        lidNode = n;
      }
      const bayMatch = /^bay_([1-6])$/.exec(nm);
      if (bayMatch) {
        const idx = Number(bayMatch[1]) - 1;
        let mountNode = n;
        n.children.forEach((ch) => {
          if (/item_mount$/.test(ch.name || '')) mountNode = ch;
        });
        // Series B Child_Tray_B has clean 80x86x28.5mm single-layer cavities (0 baked mproto).
        let dims = cfg.series === 'B'
          ? { w: 0.068, h: 0.016, d: 0.072, minY: 0.001 }
          : { w: 0.064, h: 0.014, d: 0.064, minY: 0 };
        try {
          const tmpBox = new THREE.Box3();
          mountNode.traverse((ch) => {
            const cn = String(ch.name || '');
            if (ch.isMesh && ch.geometry && (/^mproto_/i.test(cn) || /^d8_bay\d+_item_mat_mproto/i.test(cn))) {
              ch.geometry.computeBoundingBox();
              if (ch.geometry.boundingBox) tmpBox.union(ch.geometry.boundingBox);
            }
          });
          if (isFinite(tmpBox.max.x) && isFinite(tmpBox.min.x)) {
            const sz = tmpBox.getSize(new THREE.Vector3());
            if (sz.x > 0.01 && sz.z > 0.01) {
              dims = {
                w: Math.max(0.042, Math.min(0.074, sz.x * 0.96)),
                h: Math.max(0.010, Math.min(0.016, sz.y * 0.85)),
                d: Math.max(0.042, Math.min(0.074, sz.z * 0.96)),
                minY: Math.max(0, tmpBox.min.y)
              };
            }
          }
        } catch (_) {}

        // Static invisible bay hitbox: prevents empty/edge clicks from slipping to shell/lid & eliminates hover tilt jitter
        const hitGeo = new THREE.BoxGeometry(dims.w * 1.12, Math.max(0.024, dims.h * 1.5), dims.d * 1.12);
        const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
        const hitMesh = new THREE.Mesh(hitGeo, hitMat);
        hitMesh.name = 'sv_bay_hitbox_' + (idx + 1);
        hitMesh.position.set(0, (dims.minY || 0) + 0.012, 0);
        hitMesh.userData.bayIdx = idx;
        hitMesh.userData.isBayHitBox = true;
        mountNode.add(hitMesh);
        bayHitMeshes.push(hitMesh);

        bundleBayMounts[idx] = { bayNode: n, mountNode, hitMesh, liveCard: null, dims, idx, itemKey: '', gen: 0 };
      }
      if (kind === 'bundle' && (/^mproto_/i.test(nm) || /^d8_bay\d+_item_mat_mproto/i.test(nm))) {
        n.visible = false;
      }
    });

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

  function renderMtoCenterCard(item) {
    const host = mtoCenterMount || mtoCenterNode;
    if (!host) return;
    const nextKey = slotItemKey(item);
    if (mtoCenterKey === nextKey && ((item && mtoCenterCard) || (!item && !mtoCenterCard))) return;
    const myGen = ++mtoCenterGen;
    mtoCenterKey = nextKey;
    if (mtoCenterCard && mtoCenterCard.parent) {
      mtoCenterCard.parent.remove(mtoCenterCard);
      disposeObject(mtoCenterCard);
      mtoCenterCard = null;
    }
    if (!item) return;
    const cachedTex = item.image ? (textureCache.get(item.image) || null) : null;
    const cardMesh = createLiveProductCardMesh(cachedTex, 0x1d6bff, { w: 0.165, h: 0.032, d: 0.165 });
    const baseY = mtoCenterMount ? 0.002 : 0.058;
    cardMesh.position.set(0, baseY + 0.018, 0);
    cardMesh.userData.baseY = baseY;
    cardMesh.userData.isMtoCenter = true;
    host.add(cardMesh);
    mtoCenterCard = cardMesh;
    if (item.image && !cachedTex) {
      loadProductTexture(item.image).then((tex) => {
        if (disposed || mtoCenterGen !== myGen || !tex) return;
        applyCardTexture(cardMesh, tex);
      });
    }
  }

  // Zero-latency synchronous bay diffing (instant 0ms removal/swap + non-blocking cached texture hydration)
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
        if (slot.liveCard && slot.liveCard.parent) {
          slot.liveCard.parent.remove(slot.liveCard);
          disposeObject(slot.liveCard);
          slot.liveCard = null;
        }
        if (item) {
          const cachedTex = item.image ? (textureCache.get(item.image) || null) : null;
          const cardMesh = createLiveProductCardMesh(cachedTex, i === selectedSlotIdx ? 0x1d6bff : 0x313540, slot.dims);
          const baseY = (slot.dims && slot.dims.minY) || 0;
          cardMesh.userData.bayIdx = i;
          cardMesh.userData.baseY = baseY;
          cardMesh.position.y = baseY + 0.016;
          slot.mountNode.add(cardMesh);
          slot.liveCard = cardMesh;
          if (item.image && !cachedTex) {
            loadProductTexture(item.image).then((tex) => {
              if (disposed || slot.gen !== myGen || !tex) return;
              applyCardTexture(cardMesh, tex);
            });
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

      // 1. Occupied Bundle bay: drag > 10px pulls the 3D card directly out of the bay (NO accidental tray rotation!)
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

      // 2. Shell / empty bay / other models: clean deadzone (8px, 12px on empty bay) before rotating model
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
    const wasOrbiting = orbitDragging;
    pullingBayIdx = -1;
    pressBayIdx = -1;
    orbitDragging = false;
    canvas.style.cursor = 'pointer';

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

    // Clean straight-line displacement tap guard (12px) prevents trackpad micro-jitter from swallowing clicks
    if (!wasOrbiting && maxDisp <= 12) {
      handleStageTap(e.clientX, e.clientY);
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

  function tick() {
    if (disposed) return;
    const dt = clock.getDelta();
    mixers.forEach((m) => m.mixer.update(dt));

    if (lidNode) {
      lidNode.rotation.x += (targetLidRad - lidNode.rotation.x) * (reduced ? 1 : 0.16);
    }
    // Calm, jitter-free Bundle card elevation (0 tilt on hover, clean lift on select / 3D pull-out)
    bundleBayMounts.forEach((s, i) => {
      if (!s || !s.liveCard) return;
      const baseY = typeof s.liveCard.userData.baseY === 'number' ? s.liveCard.userData.baseY : 0;
      const isPulling = i === pullingBayIdx;
      const isSel = i === selectedSlotIdx && lidOpen;
      const isHov = i === hoveredSlotIdx && lidOpen;
      const wantY = baseY + (isPulling ? 0.030 : (isSel ? 0.015 : (isHov ? 0.004 : 0)));
      const wantTiltX = isPulling ? 0.16 : (isSel ? 0.09 : 0);
      const k = reduced ? 1 : 0.22;
      s.liveCard.position.y += (wantY - s.liveCard.position.y) * k;
      s.liveCard.rotation.x += (wantTiltX - s.liveCard.rotation.x) * k;
    });
    if (mtoCenterCard) {
      const cBaseY = typeof mtoCenterCard.userData.baseY === 'number' ? mtoCenterCard.userData.baseY : 0.002;
      const k = reduced ? 1 : 0.18;
      mtoCenterCard.position.y += (cBaseY - mtoCenterCard.position.y) * k;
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
    preloadTextures: preloadTextureUrls,
    highlightSlot,
    setMtoCenterIndex,
    getSelectedSlot: () => selectedSlotIdx,
    getBayCount: () => bundleBayMounts.filter((s) => s && s.liveCard).length,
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
  window.SVGlbStage = { mountGlbStage, preloadTextureUrls };
}
