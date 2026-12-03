/**
 * SpaceVanta · Bundle B · V1 Unified Singleton 3D Stage (P1 Child_Tray_B + bayAutoMountAdapter)
 * Guarantees Active WebGL <= 1 across all surfaces, uses the exact P1 tray_view camera_frame
 * (4100K warm studio rig, desktop T2-A 512px PCFShadowMap / mobile T2-B baked contact shadow),
 * and mounts real SKU .glb assets via autoFitExternalSkuToBay (minY === 0.0000m, zero penetration).
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const BAY_ENVELOPE = Object.freeze({
  innerWidth: 0.080,
  innerDepth: 0.086,
  clearHeight: 0.0285,
  safetyMargin: 0.0020,
});

function kelvinRGB(K, mix = 0.22) {
  const t = K / 100;
  const r = 255;
  const g = Math.min(255, Math.max(0, 99.4708025861 * Math.log(t) - 161.1195681661));
  const b = t <= 19 ? 0 : Math.min(255, Math.max(0, 138.5177312231 * Math.log(t - 10) - 305.0447927307));
  return [r, g, b].map((c) => (255 - (255 - c) * mix) / 255);
}

/** Exact bayAutoMountAdapter math (L5@v03 §6.1 · D3): center X/Z, ground minY === 0, uniform fit <= 76x82x26.5mm. */
export function autoFitExternalSkuToBay(skuRoot, bayMountNode, env = BAY_ENVELOPE) {
  const wrapper = new THREE.Group();
  wrapper.name = ((skuRoot && skuRoot.name) || 'external_sku') + '_autofit';
  wrapper.add(skuRoot);
  wrapper.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(skuRoot);
  if (rawBox.isEmpty()) {
    if (bayMountNode) { bayMountNode.clear(); bayMountNode.add(wrapper); }
    return { wrapper, appliedScale: 1, finalSizeMm: [0, 0, 0], finalMinYMm: 0, fitsEnvelope: true };
  }
  const rawSize = new THREE.Vector3();
  rawBox.getSize(rawSize);
  const maxW = Math.max(0.001, env.innerWidth - env.safetyMargin * 2);
  const maxD = Math.max(0.001, env.innerDepth - env.safetyMargin * 2);
  const maxH = Math.max(0.001, env.clearHeight - env.safetyMargin);
  const appliedScale = Math.min(
    1.0,
    rawSize.x > 0 ? maxW / rawSize.x : 1.0,
    rawSize.z > 0 ? maxD / rawSize.z : 1.0,
    rawSize.y > 0 ? maxH / rawSize.y : 1.0,
  );
  skuRoot.scale.multiplyScalar(appliedScale);
  wrapper.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(skuRoot);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);
  skuRoot.position.x -= scaledCenter.x;
  skuRoot.position.z -= scaledCenter.z;
  skuRoot.position.y -= scaledBox.min.y;
  wrapper.updateMatrixWorld(true);

  const finalBox = new THREE.Box3().setFromObject(wrapper);
  const finalSize = new THREE.Vector3();
  const finalCenter = new THREE.Vector3();
  finalBox.getSize(finalSize);
  finalBox.getCenter(finalCenter);
  if (bayMountNode) { bayMountNode.clear(); bayMountNode.add(wrapper); }

  const report = {
    appliedScale: Number(appliedScale.toFixed(5)),
    rawSizeMm: [+(rawSize.x * 1000).toFixed(2), +(rawSize.y * 1000).toFixed(2), +(rawSize.z * 1000).toFixed(2)],
    finalSizeMm: [+(finalSize.x * 1000).toFixed(2), +(finalSize.y * 1000).toFixed(2), +(finalSize.z * 1000).toFixed(2)],
    finalMinYMm: Number((finalBox.min.y * 1000).toFixed(4)),
    finalMaxYMm: Number((finalBox.max.y * 1000).toFixed(3)),
    fitsEnvelope:
      finalSize.x <= maxW + 1e-4 &&
      finalSize.z <= maxD + 1e-4 &&
      finalSize.y <= maxH + 1e-4 &&
      Math.abs(finalBox.min.y) < 1e-4 &&
      Math.abs(finalCenter.x) < 1e-4 &&
      Math.abs(finalCenter.z) < 1e-4,
  };
  wrapper.userData.svAutoFit = report;
  return { wrapper, ...report };
}

// Singleton active stage guard: Active WebGL <= 1 across the entire page.
let ACTIVE = null;
const SKU_GLB_CACHE = new Map();

function disposeObject3D(obj) {
  if (!obj) return;
  obj.traverse((n) => {
    if (n.geometry && n.geometry.dispose) n.geometry.dispose();
    const mats = n.material ? (Array.isArray(n.material) ? n.material : [n.material]) : [];
    mats.forEach((m) => {
      for (const k in m) {
        if (m[k] && m[k].isTexture && m[k].dispose) m[k].dispose();
      }
      if (m.dispose) m.dispose();
    });
  });
}

async function fetchGlb(url, timeoutMs = 3000) {
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = setTimeout(() => { if (ctl) ctl.abort(); }, timeoutMs);
  try {
    const res = await fetch(url, { credentials: 'omit', signal: ctl ? ctl.signal : undefined });
    if (!res.ok) throw new Error('GLB_HTTP_' + res.status);
    const buf = await res.arrayBuffer();
    return await new Promise((ok, ko) => new GLTFLoader().parse(buf, '', ok, ko));
  } finally {
    clearTimeout(timer);
  }
}

async function loadSkuScene(url) {
  if (!url) return null;
  if (!SKU_GLB_CACHE.has(url)) {
    SKU_GLB_CACHE.set(url, fetchGlb(url, 3000).then((g) => g.scene).catch(() => null));
  }
  const base = await SKU_GLB_CACHE.get(url);
  return base ? base.clone(true) : null;
}

function makeFallbackMesh(formFactor) {
  const grp = new THREE.Group();
  grp.name = 'fallback_' + (formFactor || 'box');
  let geom;
  if (formFactor === 'tin_jar') geom = new THREE.CylinderGeometry(0.024, 0.024, 0.024, 20);
  else if (formFactor === 'stick_box') geom = new THREE.BoxGeometry(0.036, 0.024, 0.068);
  else if (formFactor === 'flat_case') geom = new THREE.BoxGeometry(0.066, 0.016, 0.072);
  else geom = new THREE.BoxGeometry(0.056, 0.022, 0.064);
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#E8E1D5'), roughness: 0.72, metalness: 0.05 });
  const m = new THREE.Mesh(geom, mat);
  m.castShadow = true; m.receiveShadow = true;
  grp.add(m);
  return grp;
}

export async function mountStage(host, opts = {}) {
  // Enforce Active WebGL <= 1: explicitly tear down any prior stage first.
  if (ACTIVE) { ACTIVE.dispose(); ACTIVE = null; }
  const mobile = (window.innerWidth || 1280) < 768;
  const trayUrl = mobile ? (opts.lod1Url || opts.lod0Url) : opts.lod0Url;
  const headroom = opts.headroom != null ? opts.headroom : 0.2;
  const w = Math.max(240, Math.round(host.clientWidth || (mobile ? 375 : 720)));
  const h = Math.max(180, Math.round(host.clientHeight || Math.round(w * 0.75)));

  const canvas = document.createElement('canvas');
  canvas.className = 'sv-v1-3d-canvas';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  while (host.firstChild) host.removeChild(host.firstChild);
  host.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  const c = (rgb) => new THREE.Color().setRGB(...rgb, THREE.SRGBColorSpace);
  const paper = [0.984, 0.969, 0.941], paperSubtle = [0.953, 0.937, 0.910];
  scene.add(new THREE.HemisphereLight(c(kelvinRGB(4100, 0.08)), c(paperSubtle), 0.82));
  const keyLight = new THREE.DirectionalLight(c(kelvinRGB(4100, 0.22)), 1.28);
  keyLight.position.set(0.42, 0.68, 0.38);
  keyLight.castShadow = !mobile;
  keyLight.shadow.mapSize.set(512, 512);
  Object.assign(keyLight.shadow.camera, { near: 0.05, far: 2.5, left: -0.32, right: 0.32, top: 0.32, bottom: -0.32 });
  keyLight.shadow.bias = -0.0004; keyLight.shadow.radius = 4;
  scene.add(keyLight);
  const fill = new THREE.DirectionalLight(c(paper), 0.62); fill.position.set(-0.38, 0.36, 0.24); scene.add(fill);
  const rim = new THREE.DirectionalLight(c([0.957, 0.969, 0.988]), 0.54); rim.position.set(-0.12, 0.48, -0.44); scene.add(rim);

  if (!mobile) {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 1.2),
      new THREE.ShadowMaterial({ color: c([0.192, 0.208, 0.251]), opacity: 0.16 }),
    );
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    scene.add(ground);
  }

  const gltf = await fetchGlb(trayUrl, 3000);
  const root = gltf.scene;
  root.traverse((n) => { if (n.isMesh) { n.castShadow = !mobile; n.receiveShadow = !mobile; } });
  scene.add(root);

  const hinge = root.getObjectByName('lid_hinge');
  let lidDeg = opts.lidDeg != null ? opts.lidDeg : 72;
  if (hinge) hinge.rotation.x = -lidDeg * Math.PI / 180;

  // Same frozen tray_view camera as P1 Cold 2D base -> 1:1 visual parity
  const fullH = Math.round(h / (1 + headroom));
  const camera = new THREE.PerspectiveCamera(34, w / fullH, 0.01, 10);
  camera.position.set(0.33, 0.30, 0.37);
  camera.lookAt(new THREE.Vector3(0.0, 0.026, -0.008));
  if (headroom) camera.setViewOffset(w, fullH, 0, -(h - fullH), w, h);

  // Subtle bay selection indicator ring (sits above rim perimeter only — never bleeds blue into food paper floor)
  const ringGeom = new THREE.RingGeometry(0.036, 0.039, 32);
  ringGeom.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#1D6BFF'), transparent: true, opacity: 0.0, depthWrite: false });
  const focusRing = new THREE.Mesh(ringGeom, ringMat);
  focusRing.position.set(0, 0.0365, 0);
  scene.add(focusRing);

  const mounts = [];
  for (let i = 1; i <= 6; i++) {
    mounts.push(root.getObjectByName(`bay_${i}_item_mount`));
  }

  const autoFitReports = [null, null, null, null, null, null];
  let disposed = false;

  function renderNow() {
    if (disposed) return;
    renderer.render(scene, camera);
  }

  function resize() {
    if (disposed) return;
    const nw = Math.max(240, Math.round(host.clientWidth || w));
    const nh = Math.max(180, Math.round(host.clientHeight || Math.round(nw * 0.75)));
    const nf = Math.round(nh / (1 + headroom));
    renderer.setSize(nw, nh, false);
    camera.aspect = nw / nf;
    if (headroom) camera.setViewOffset(nw, nf, 0, -(nh - nf), nw, nh);
    camera.updateProjectionMatrix();
    renderNow();
  }

  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(host);

  const rc = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  const onClick = (ev) => {
    if (disposed) return;
    const rect = canvas.getBoundingClientRect();
    ptr.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    ptr.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    rc.setFromCamera(ptr, camera);
    const hits = rc.intersectObjects(root.children, true);
    for (const h0 of hits) {
      let cur = h0.object;
      while (cur) {
        if (/^bay_([1-6])$/.test(cur.name)) {
          const idx = Number(cur.name.slice(4)) - 1;
          if (opts.onBayClick) opts.onBayClick(idx);
          return;
        }
        if (cur.name === 'HS_SV_CREST') {
          if (opts.onCrestClick) opts.onCrestClick();
          return;
        }
        cur = cur.parent;
      }
    }
  };
  canvas.addEventListener('click', onClick);

  async function syncSlots(slots, resolveGlbUrl) {
    if (disposed) return autoFitReports;
    await Promise.all((slots || []).slice(0, 6).map(async (item, idx) => {
      const mount = mounts[idx];
      if (!mount) return;
      mount.clear();
      autoFitReports[idx] = null;
      if (!item) return;
      const glbUrl = resolveGlbUrl ? resolveGlbUrl(item) : null;
      const loaded = await loadSkuScene(glbUrl);
      if (disposed) return;
      const obj = loaded || makeFallbackMesh(item.formFactor);
      const fit = autoFitExternalSkuToBay(obj, mount);
      const { wrapper: _w, ...plainFit } = fit;
      autoFitReports[idx] = { skuId: item.skuId, ...plainFit, usedGlb: Boolean(loaded) };
    }));
    renderNow();
    return autoFitReports;
  }

  function highlightBay(idx) {
    if (disposed) return;
    const bay = root.getObjectByName(`bay_${idx + 1}`);
    if (!bay) { ringMat.opacity = 0; renderNow(); return; }
    const wp = bay.getWorldPosition(new THREE.Vector3());
    focusRing.position.set(wp.x, 0.0365, wp.z);
    ringMat.opacity = 0.55;
    renderNow();
  }

  function setLid(deg) {
    lidDeg = deg;
    if (hinge) hinge.rotation.x = -deg * Math.PI / 180;
    renderNow();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (ro) ro.disconnect();
    canvas.removeEventListener('click', onClick);
    // Explicit 3-stage dispose: 1) meshes/materials/textures, 2) scene + pmrem, 3) renderer + DOM
    disposeObject3D(scene);
    if (envTex && envTex.dispose) envTex.dispose();
    pmrem.dispose();
    scene.clear();
    renderer.dispose();
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    if (ACTIVE === handle) ACTIVE = null;
  }

  renderNow();
  const handle = {
    syncSlots,
    highlightBay,
    setLid,
    renderNow,
    dispose,
    getAutoFitReports: () => autoFitReports.slice(),
    getInfo: () => ({ lod: mobile ? 'lod1' : 'lod0', mobile, activeWebGL: ACTIVE ? 1 : 0, lidDeg }),
  };
  ACTIVE = handle;
  return handle;
}

export function getActiveWebGLCount() { return ACTIVE ? 1 : 0; }

if (typeof window !== 'undefined') {
  window.SVBundleStageV1 = { mountStage, getActiveWebGLCount, autoFitExternalSkuToBay, BAY_ENVELOPE };
}
