/**
 * SpaceVanta · Bundle B · P2 Consolidated Single 3D Driver (L3r2-B P2 trial)
 * Consolidates legacy sv-glb-stage.js + BundleDriver/BundleScene3D.js into ONE persistent
 * WebGL runtime (Active WebGL <= 1) with full SFX-3 separation (curves, rig, camera, hotspots
 * read from bundle-tray-b.json), 4-direction physical interactions, 4D business linkage,
 * deterministic M-S command bus (sv:bundle:cmd / sv:bundle:state_snapshot, llmCallsCount === 0),
 * 0ms motion-off support, and 5 SFX-3 + 4 network silent r1/2D fallback policies.
 */
import * as THREE from '../sv-vendor/three/build/three.module.js';
import { GLTFLoader } from '../sv-vendor/three/examples/jsm/loaders/GLTFLoader.js';

const BAY_ENVELOPE = Object.freeze({ innerWidth: 0.080, innerDepth: 0.086, clearHeight: 0.0285, safetyMargin: 0.0020 });
const REQUIRED_ANCHORS_DEFAULT = ['SVFX_seam_seal', 'HS_SV_CREST', 'HS_BAY_GRID'];
const DEFAULT_TIMEOUT_MS = 3000;

let ACTIVE = null; // Strict Active WebGL <= 1 singleton
const DEGRADE_LOG = [];
const SKU_CACHE = new Map();

function isMotionOff(opts) {
  if (opts && opts.motionOff) return true;
  try {
    const qs = new URLSearchParams((typeof location !== 'undefined' && location.search) || '');
    if (qs.get('sv_motion') === 'off') return true;
  } catch (_) {}
  return Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function kelvinRGB(K, mix = 0.22) {
  const t = K / 100;
  const r = 255;
  const g = Math.min(255, Math.max(0, 99.4708025861 * Math.log(t) - 161.1195681661));
  const b = t <= 19 ? 0 : Math.min(255, Math.max(0, 138.5177312231 * Math.log(t - 10) - 305.0447927307));
  return [r, g, b].map((c) => (255 - (255 - c) * mix) / 255);
}

async function sha256Hex(arrayBuffer) {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const dig = await crypto.subtle.digest('SHA-256', arrayBuffer);
    return Array.from(new Uint8Array(dig)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return null;
}

async function fetchWithTimeout(url, timeoutMs = DEFAULT_TIMEOUT_MS, kind = 'arrayBuffer') {
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = setTimeout(() => { if (ctl) ctl.abort(); }, timeoutMs);
  try {
    const res = await fetch(url, { credentials: 'omit', signal: ctl ? ctl.signal : undefined });
    if (!res.ok) throw new Error(`HTTP_${res.status}`);
    if (kind === 'text') return await res.text();
    return await res.arrayBuffer();
  } catch (err) {
    if (err && err.name === 'AbortError') throw new Error('RESOURCE_TIMEOUT');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export function autoFitExternalSkuToBay(skuRoot, bayMountNode, env = BAY_ENVELOPE) {
  const wrapper = new THREE.Group();
  wrapper.name = ((skuRoot && skuRoot.name) || 'sku') + '_autofit';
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
  const appliedScale = Math.min(1.0, rawSize.x > 0 ? maxW / rawSize.x : 1, rawSize.z > 0 ? maxD / rawSize.z : 1, rawSize.y > 0 ? maxH / rawSize.y : 1);
  skuRoot.scale.multiplyScalar(appliedScale);
  wrapper.updateMatrixWorld(true);
  const sBox = new THREE.Box3().setFromObject(skuRoot);
  const sCtr = new THREE.Vector3();
  sBox.getCenter(sCtr);
  skuRoot.position.x -= sCtr.x;
  skuRoot.position.z -= sCtr.z;
  skuRoot.position.y -= sBox.min.y;
  wrapper.updateMatrixWorld(true);
  const fBox = new THREE.Box3().setFromObject(wrapper);
  const fSize = new THREE.Vector3(), fCtr = new THREE.Vector3();
  fBox.getSize(fSize); fBox.getCenter(fCtr);
  if (bayMountNode) { bayMountNode.clear(); bayMountNode.add(wrapper); }
  const report = {
    appliedScale: +appliedScale.toFixed(5),
    finalSizeMm: [+(fSize.x * 1000).toFixed(2), +(fSize.y * 1000).toFixed(2), +(fSize.z * 1000).toFixed(2)],
    finalMinYMm: +(fBox.min.y * 1000).toFixed(4),
    fitsEnvelope: fSize.x <= maxW + 1e-4 && fSize.z <= maxD + 1e-4 && fSize.y <= maxH + 1e-4 && Math.abs(fBox.min.y) < 1e-4,
  };
  return { wrapper, ...report };
}

function disposeSubtree(obj) {
  if (!obj) return;
  obj.traverse((n) => {
    if (n.geometry && n.geometry.dispose) n.geometry.dispose();
    const mats = n.material ? (Array.isArray(n.material) ? n.material : [n.material]) : [];
    mats.forEach((m) => {
      for (const k in m) if (m[k] && m[k].isTexture && m[k].dispose) m[k].dispose();
      if (m.dispose) m.dispose();
    });
  });
}

function makeFallbackBox(formFactor, item) {
  const g = new THREE.Group();
  const ff = String(formFactor || 'craft_box');
  let bw = 0.056, bh = 0.021, bd = 0.062;
  let geo;
  if (ff === 'tin_jar') {
    geo = new THREE.CylinderGeometry(0.023, 0.023, 0.024, 24);
    bw = 0.036; bh = 0.024; bd = 0.036;
  } else if (ff === 'stick_box') {
    bw = 0.040; bh = 0.023; bd = 0.068;
    geo = new THREE.BoxGeometry(bw, bh, bd);
  } else if (ff === 'flat_case') {
    bw = 0.064; bh = 0.015; bd = 0.070;
    geo = new THREE.BoxGeometry(bw, bh, bd);
  } else if (ff === 'pouch' || ff === 'tasting_sachet') {
    bw = 0.056; bh = 0.013; bd = 0.066;
    geo = new THREE.BoxGeometry(bw, bh, bd);
  } else {
    geo = new THREE.BoxGeometry(bw, bh, bd);
  }
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(ff === 'tin_jar' ? '#313540' : '#FBF7F0'),
    roughness: ff === 'tin_jar' ? 0.36 : 0.72,
    metalness: ff === 'tin_jar' ? 0.62 : 0.05,
  });
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true;
  m.position.y = bh * 0.5;
  g.add(m);

  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#FBF7F0'; ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#313540'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, 240, 240);
      ctx.fillStyle = '#313540'; ctx.fillRect(8, 8, 240, 52);
      ctx.fillStyle = '#1D6BFF'; ctx.fillRect(8, 60, 240, 6);
      const sku = String((item && (item.skuId || item.id)) || ff).toUpperCase();
      const title = String((item && (item.shortTitle || item.title)) || 'SpaceVanta Piece').slice(0, 22);
      ctx.fillStyle = '#FBF7F0'; ctx.font = '700 22px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(sku, 128, 34);
      ctx.fillStyle = '#121418'; ctx.font = '600 18px system-ui, sans-serif';
      ctx.fillText(title, 128, 146);
      ctx.fillStyle = '#535866'; ctx.font = '500 14px system-ui, sans-serif';
      ctx.fillText('SERIES B · VERIFIED', 128, 206);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const top = new THREE.Mesh(
        new THREE.PlaneGeometry(bw * 0.88, bd * 0.88),
        new THREE.MeshBasicMaterial({ map: tex }),
      );
      top.rotation.x = -Math.PI / 2;
      top.position.y = bh + 0.0007;
      g.add(top);
    }
  }
  return g;
}

function makeEngraveBadgeMesh(text) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#313540'; g.fillRect(0, 0, 256, 64);
  g.strokeStyle = '#B7BCC4'; g.lineWidth = 4; g.strokeRect(3, 3, 250, 58);
  g.fillStyle = '#FBF7F0'; g.font = '700 22px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText((text || '48h LASER').slice(0, 16), 128, 26);
  g.fillStyle = '#DBD9DA'; g.font = '500 13px system-ui, sans-serif';
  g.fillText('48h LASER · SHIP TOGETHER', 128, 48);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(0.052, 0.013),
    new THREE.MeshBasicMaterial({ map: tex, transparent: false }),
  );
  m.name = 'sv_pool5_engrave_badge';
  m.rotation.x = -Math.PI / 2;
  m.position.set(0, 0.0255, 0);
  return m;
}

function recordDegrade(reason, extra, onDegrade) {
  const entry = { reason, tier: 'r1', ts: Date.now(), ...(extra || {}) };
  DEGRADE_LOG.push(entry);
  if (typeof onDegrade === 'function') { try { onDegrade(entry); } catch (_) {} }
  return { ok: false, degraded: true, tier: 'r1', reason, entry };
}

function validateProfile(profile) {
  if (!profile || typeof profile !== 'object') return 'corrupt_profile';
  if (!profile.schema_version || !profile.model_sha256 || !/^[0-9a-f]{64}$/i.test(profile.model_sha256)) return 'corrupt_profile';
  return null;
}

async function loadProfileSafe(profileUrl, timeoutMs) {
  const txt = await fetchWithTimeout(profileUrl, timeoutMs, 'text');
  try {
    return JSON.parse(txt);
  } catch (_) {
    throw new Error('CORRUPT_PROFILE');
  }
}

async function parseGlbBuffer(buf) {
  return new Promise((ok, ko) => {
    try { new GLTFLoader().parse(buf, '', ok, (e) => ko(e || new Error('GLB_PARSE_ERROR'))); }
    catch (e) { ko(e); }
  });
}

async function loadSkuClone(url, timeoutMs = DEFAULT_TIMEOUT_MS) {
  if (!url) return null;
  if (!SKU_CACHE.has(url)) {
    SKU_CACHE.set(url, fetchWithTimeout(url, timeoutMs, 'arrayBuffer').then(parseGlbBuffer).then((g) => g.scene).catch(() => null));
  }
  const base = await SKU_CACHE.get(url);
  return base ? base.clone(true) : null;
}

export async function mountUnifiedStage(host, opts = {}) {
  // Singleton Active WebGL <= 1 enforcement
  if (ACTIVE) { ACTIVE.dispose('remount'); ACTIVE = null; }

  const timeoutMs = Number(opts.timeoutMs) || DEFAULT_TIMEOUT_MS;
  const mobile = (window.innerWidth || 1280) < 768;
  const lodKey = opts.forceLod || (mobile ? 'lod1' : 'lod0');
  const trayUrl = lodKey === 'lod2' ? opts.lod2Url : (lodKey === 'lod1' ? (opts.lod1Url || opts.lod0Url) : opts.lod0Url);

  // 1. Load & validate external SFX-3 profile (bundle-tray-b.json)
  let profile = opts.profileObj || null;
  if (!profile) {
    try {
      profile = await loadProfileSafe(opts.profileUrl, timeoutMs);
    } catch (e) {
      const r = e.message === 'RESOURCE_TIMEOUT' ? 'resource_timeout' : (e.message === 'CORRUPT_PROFILE' ? 'corrupt_profile' : 'profile_fetch_failed');
      return recordDegrade(r, { url: opts.profileUrl, err: String(e.message) }, opts.onDegrade);
    }
  }
  const profErr = validateProfile(profile);
  if (profErr) return recordDegrade(profErr, { url: opts.profileUrl }, opts.onDegrade);

  // 2. Fetch & verify tray GLB (hard <=3000ms timeout + SHA-256 binding check)
  let trayBuf;
  try {
    trayBuf = await fetchWithTimeout(trayUrl, timeoutMs, 'arrayBuffer');
  } catch (e) {
    const r = e.message === 'RESOURCE_TIMEOUT' ? 'resource_timeout' : 'glb_network_error';
    return recordDegrade(r, { url: trayUrl, err: String(e.message) }, opts.onDegrade);
  }

  const hdr = trayBuf && trayBuf.byteLength >= 12 ? new DataView(trayBuf) : null;
  if (!hdr || hdr.getUint32(0, true) !== 0x46546C67 || hdr.getUint32(4, true) !== 2 || hdr.getUint32(8, true) !== trayBuf.byteLength) {
    return recordDegrade('glb_corrupt', { url: trayUrl, err: 'INVALID_GLB_HEADER' }, opts.onDegrade);
  }

  const actualSha = await sha256Hex(trayBuf);
  const expectedSha = (opts.expectedSha256) || (profile.lod_sha256 && profile.lod_sha256[lodKey]) || profile.model_sha256;
  if (actualSha && expectedSha && actualSha.toLowerCase() !== expectedSha.toLowerCase()) {
    return recordDegrade('sha256_mismatch', { expectedSha, actualSha, lodKey }, opts.onDegrade);
  }

  let gltf;
  try {
    gltf = await parseGlbBuffer(trayBuf);
  } catch (e) {
    return recordDegrade('glb_corrupt', { url: trayUrl, err: String(e.message || e) }, opts.onDegrade);
  }
  const root = gltf.scene;

  // 3. Required anchors gate (SFX-3 missing_anchor fault check)
  const reqAnchors = Array.isArray(profile.required_anchors) ? profile.required_anchors : REQUIRED_ANCHORS_DEFAULT;
  if (opts.simulateMissingAnchor) {
    const victim = root.getObjectByName(opts.simulateMissingAnchor);
    if (victim && victim.parent) victim.parent.remove(victim);
  }
  for (const name of reqAnchors) {
    if (!root.getObjectByName(name)) {
      disposeSubtree(root);
      return recordDegrade('missing_anchor', { anchor: name }, opts.onDegrade);
    }
  }

  // 4. Create single persistent WebGLRenderer + 4100K studio rig (from bundle-tray-b.json)
  const rig = profile.studio_rig || {};
  const cf = rig.camera_frame || { position: [0.33, 0.30, 0.37], target: [0, 0.026, -0.008], fov: 34, headroom: 0.2, lid_deg: 72 };
  const presets = rig.camera_presets || {};
  const orbitCfg = profile.orbit_controls || { pitch_min_deg: -18, pitch_max_deg: 58, zoom_min: 0.65, zoom_max: 1.45, drag_deadzone_px: 12, damping: 0.14 };
  const yCfg = profile.y_axis_physics || {};
  const zCfg = profile.z_axis_float || {};
  const sealCfg = profile.seal_ceremony || { total_duration_ms: 480, stages: [] };

  const w = Math.max(240, Math.round(host.clientWidth || (mobile ? 375 : 740)));
  const h = Math.max(180, Math.round(host.clientHeight || Math.round(w * 0.75)));
  const headroom = cf.headroom != null ? cf.headroom : 0.2;

  const canvas = document.createElement('canvas');
  canvas.className = 'sv-p2-canvas';
  canvas.style.cssText = 'width:100%;height:100%;display:block;touch-action:pan-y;';
  while (host.firstChild) host.removeChild(host.firstChild);
  host.appendChild(canvas);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  } catch (e) {
    disposeSubtree(root);
    return recordDegrade('webgl_unavailable', { err: String(e) }, opts.onDegrade);
  }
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
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('rgb(245, 240, 232)');
  [
    { pos: [0, 6, 0],  rot: [Math.PI / 2, 0, 0],  color: 'rgb(255, 250, 242)', sz: [12, 12] },
    { pos: [6, 2, 3],  rot: [0, -Math.PI / 2, 0], color: 'rgb(255, 246, 232)', sz: [10, 8] },
    { pos: [-6, 2, 3], rot: [0, Math.PI / 2, 0],  color: 'rgb(255, 247, 235)', sz: [10, 8] },
    { pos: [0, 2, 6],  rot: [0, Math.PI, 0],      color: 'rgb(251, 247, 240)', sz: [12, 8] },
    { pos: [0, 2, -6], rot: [0, 0, 0],            color: 'rgb(255, 248, 238)', sz: [12, 8] },
    { pos: [0, -5, 0], rot: [-Math.PI / 2, 0, 0], color: 'rgb(236, 230, 220)', sz: [14, 14] },
  ].forEach((sp) => {
    const pm = new THREE.Mesh(
      new THREE.PlaneGeometry(sp.sz[0], sp.sz[1]),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(sp.color), side: THREE.DoubleSide }),
    );
    pm.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
    pm.rotation.set(sp.rot[0], sp.rot[1], sp.rot[2]);
    envScene.add(pm);
  });
  const envTex = pmrem.fromScene(envScene, 0.04).texture;
  disposeSubtree(envScene);
  scene.environment = envTex;
  scene.environmentIntensity = 0.65;

  const K = rig.color_temp_k || 4100;
  const col = (rgb) => new THREE.Color().setRGB(...rgb, THREE.SRGBColorSpace);
  const paper = [0.984, 0.969, 0.941], paperSubtle = [0.953, 0.937, 0.910];
  scene.add(new THREE.HemisphereLight(col(kelvinRGB(K, 0.08)), col(paperSubtle), 0.82));
  const keyLight = new THREE.DirectionalLight(col(kelvinRGB(K, 0.22)), 1.28);
  keyLight.position.set(0.42, 0.68, 0.38);
  keyLight.castShadow = !mobile;
  keyLight.shadow.mapSize.set(512, 512);
  Object.assign(keyLight.shadow.camera, { near: 0.05, far: 2.5, left: -0.32, right: 0.32, top: 0.32, bottom: -0.32 });
  keyLight.shadow.bias = -0.0004; keyLight.shadow.radius = 4;
  scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(col(paper), 0.62); fillLight.position.set(-0.38, 0.36, 0.24); scene.add(fillLight);
  const rimLight = new THREE.DirectionalLight(col([0.957, 0.969, 0.988]), 0.54); rimLight.position.set(-0.12, 0.48, -0.44); scene.add(rimLight);

  if (!mobile) {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 1.2),
      new THREE.ShadowMaterial({ color: col([0.192, 0.208, 0.251]), opacity: 0.16 }),
    );
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    scene.add(ground);
  }

  // Tray wrapper for subtle micro-shake on cross-pool 2/2 reject
  const trayGroup = new THREE.Group();
  trayGroup.name = 'sv_tray_motion_group';
  root.traverse((n) => { if (n.isMesh) { n.castShadow = !mobile; n.receiveShadow = !mobile; } });
  trayGroup.add(root);
  scene.add(trayGroup);

  canvas.style.touchAction = 'none';

  const hinge = root.getObjectByName('lid_hinge');
  const crestAnchor = root.getObjectByName('HS_SV_CREST');
  const seamAnchor = root.getObjectByName('SVFX_seam_seal');
  const bays = [];
  const mounts = [];
  const bayHitMeshes = [];
  const hitGeo = new THREE.BoxGeometry(0.082, 0.032, 0.088);
  const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  for (let i = 1; i <= 6; i++) {
    const bNode = root.getObjectByName(`bay_${i}`);
    const mNode = root.getObjectByName(`bay_${i}_item_mount`);
    bays.push(bNode);
    mounts.push(mNode);
    if (bNode) {
      const hm = new THREE.Mesh(hitGeo, hitMat);
      hm.name = `sv_bay_hitbox_${i}`;
      hm.position.set(0, 0.016, 0);
      hm.userData.bayIndex = i - 1;
      bNode.add(hm);
      bayHitMeshes.push(hm);
    }
  }

  // Bay rings: magnetic hover preview ring + lock pulse ring + conflict perimeter rings
  const makeRing = (colorHex, rIn, rOut, y) => {
    const g = new THREE.RingGeometry(rIn, rOut, 36); g.rotateX(-Math.PI / 2);
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(colorHex), transparent: true, opacity: 0, depthWrite: false });
    const mesh = new THREE.Mesh(g, m); mesh.position.y = y;
    return mesh;
  };
  const hoverRing = makeRing('#1D6BFF', 0.032, 0.038, 0.0085);
  const pulseRing = makeRing('#1D6BFF', 0.030, 0.038, 0.0086);
  const focusRing = makeRing('#1D6BFF', 0.037, 0.041, 0.0366);
  scene.add(hoverRing, pulseRing, focusRing);

  const conflictRings = [];
  for (let i = 0; i < 6; i++) {
    const r = makeRing('#154BB8', 0.036, 0.040, 0.0368);
    if (bays[i]) { const wp = bays[i].getWorldPosition(new THREE.Vector3()); r.position.x = wp.x; r.position.z = wp.z; }
    scene.add(r);
    conflictRings.push(r);
  }

  // SVFX_seam_seal single-pass 45deg miter sweep bar + HS_SV_CREST silver glint mesh (zero particles, zero loops)
  const sweepMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#1D6BFF'), transparent: true, opacity: 0, depthWrite: false });
  const sweepBar = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.0022, 0.003), sweepMat);
  sweepBar.position.set(0, 0.0365, 0.106);
  trayGroup.add(sweepBar);

  const crestGlintMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#E5FFFF'), transparent: true, opacity: 0, depthWrite: false });
  const crestGlint = new THREE.Mesh(new THREE.RingGeometry(0.020, 0.036, 28), crestGlintMat);
  crestGlint.rotation.x = -Math.PI / 2;
  if (crestAnchor) crestAnchor.add(crestGlint);
  crestGlint.position.set(0, 0.0025, 0);

  // Camera + spherical orbit state (exact tray_view alignment with P1 Cold 2D)
  const basePos = new THREE.Vector3(...cf.position);
  const baseTarget = new THREE.Vector3(...cf.target);
  const baseOff = basePos.clone().sub(baseTarget);
  const baseR = baseOff.length();
  const baseTheta = Math.atan2(baseOff.x, baseOff.z);
  const baseElevDeg = Math.asin(baseOff.y / baseR) * 180 / Math.PI;

  const fullH = Math.round(h / (1 + headroom));
  const camera = new THREE.PerspectiveCamera(cf.fov || 34, w / fullH, 0.01, 10);
  if (headroom) camera.setViewOffset(w, fullH, 0, -(h - fullH), w, h);

  const camState = {
    preset: 'tray_view',
    theta: baseTheta,
    elevDeg: baseElevDeg,
    radius: baseR,
    target: baseTarget.clone(),
    fov: cf.fov || 34,
    // Orbit inertia targets
    tTheta: baseTheta,
    tElevDeg: baseElevDeg,
    tRadius: baseR,
    tTarget: baseTarget.clone(),
    tFov: cf.fov || 34,
    useDirectPos: false,
    directPos: basePos.clone(),
  };

  let lidDeg = opts.initialLidDeg != null ? opts.initialLidDeg : (cf.lid_deg != null ? cf.lid_deg : 72);
  if (hinge) hinge.rotation.x = -lidDeg * Math.PI / 180;

  let disposed = false;
  let idleTimer = null;
  let rafId = 0;
  let activeBay = -1;
  let focusedBay = -1;
  let hoveredBay = -1;
  let conflictBays = [];
  let pullingBay = -1;
  let pullTiltDeg = 0;
  let bay6Mode = 'T3-A';
  let engraveText = '';
  let engravePlain = false;
  let currentSlots = [null, null, null, null, null, null];
  const autoFitReports = [null, null, null, null, null, null];
  const tweens = [];
  const telemetry = {
    welcomed: false,
    lastSealMs: null,
    lastSealMaxOvershootDeg: 0,
    lastDropMinYMm: 0,
    lastPullTiltDeg: 0,
    lastFocusLiftMm: 0,
    orbitPitchClamped: false,
    deadzoneIgnoredClicks: 0,
    mobileSwipes: 0,
    vibrateCalls: 0,
    degrades: DEGRADE_LOG,
  };

  // Showcase orbit cone: clamp yaw to +-42 deg around front view (no useless back-of-lid 360 spin)
  // and keep pitch comfortably looking down into all 6 bays (12..62 deg)
  const yawLimitRad = ((orbitCfg.yaw_max_deg != null ? orbitCfg.yaw_max_deg : 42) * Math.PI) / 180;
  const minTheta = baseTheta - yawLimitRad;
  const maxTheta = baseTheta + yawLimitRad;
  const pitchMinClamp = Math.max(12, orbitCfg.pitch_min_deg != null ? orbitCfg.pitch_min_deg : 12);
  const pitchMaxClamp = Math.min(62, orbitCfg.pitch_max_deg != null ? orbitCfg.pitch_max_deg : 62);

  function clampTheta(v) {
    return Math.max(minTheta, Math.min(maxTheta, v));
  }

  function applyCamera() {
    if (camState.elevDeg < pitchMinClamp) { camState.elevDeg = pitchMinClamp; telemetry.orbitPitchClamped = true; }
    if (camState.elevDeg > pitchMaxClamp) { camState.elevDeg = pitchMaxClamp; telemetry.orbitPitchClamped = true; }
    camState.theta = clampTheta(camState.theta);
    const elevRad = camState.elevDeg * Math.PI / 180;
    const cosE = Math.cos(elevRad);
    if (!camState.useDirectPos) {
      camera.position.set(
        camState.target.x + camState.radius * cosE * Math.sin(camState.theta),
        camState.target.y + camState.radius * Math.sin(elevRad),
        camState.target.z + camState.radius * cosE * Math.cos(camState.theta),
      );
    } else {
      camera.position.copy(camState.directPos);
    }
    camera.fov = camState.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(camState.target);
  }

  function renderNow() {
    if (disposed) return;
    applyCamera();
    renderer.render(scene, camera);
  }

  function bumpIdle() {
    if (idleTimer) clearTimeout(idleTimer);
    const ms = opts.idleDisposeMs != null ? opts.idleDisposeMs : (zCfg.s5_idle_dispose_ms || 60000);
    if (ms > 0) {
      idleTimer = setTimeout(() => {
        if (!disposed) {
          if (typeof opts.onIdleDispose === 'function') opts.onIdleDispose();
          dispose('s5_idle_timeout');
        }
      }, ms);
    }
  }

  // On-demand RAF loop: runs ONLY while tweens or orbit damping are active (0 idle CPU!)
  function needTick() {
    const orbDiff = Math.abs(camState.tTheta - camState.theta) + Math.abs(camState.tElevDeg - camState.elevDeg) + Math.abs(camState.tRadius - camState.radius) + camState.tTarget.distanceTo(camState.target) + Math.abs(camState.tFov - camState.fov);
    return tweens.length > 0 || orbDiff > 1e-4;
  }

  function kickLoop() {
    if (disposed || rafId) return;
    const step = (now) => {
      rafId = 0;
      if (disposed) return;
      // 1. Advance active tweens
      for (let i = tweens.length - 1; i >= 0; i--) {
        const tw = tweens[i];
        const t = tw.dur <= 0 ? 1 : Math.min(1, (now - tw.start) / tw.dur);
        tw.onUpdate(t, now - tw.start);
        if (t >= 1) {
          tweens.splice(i, 1);
          if (tw.onDone) tw.onDone(now - tw.start);
        }
      }
      // 2. Smooth crisp orbit damping
      const d = orbitCfg.damping || 0.18;
      if (!camState.useDirectPos) {
        camState.theta += (camState.tTheta - camState.theta) * d;
        camState.elevDeg += (camState.tElevDeg - camState.elevDeg) * d;
        camState.radius += (camState.tRadius - camState.radius) * d;
        camState.target.lerp(camState.tTarget, d);
        camState.fov += (camState.tFov - camState.fov) * d;
        if (Math.abs(camState.tTheta - camState.theta) < 1e-4) camState.theta = camState.tTheta;
        if (Math.abs(camState.tElevDeg - camState.elevDeg) < 1e-3) camState.elevDeg = camState.tElevDeg;
        if (Math.abs(camState.tRadius - camState.radius) < 1e-4) camState.radius = camState.tRadius;
        if (camState.tTarget.distanceTo(camState.target) < 1e-4) camState.target.copy(camState.tTarget);
        if (Math.abs(camState.tFov - camState.fov) < 1e-3) camState.fov = camState.tFov;
      }
      renderNow();
      if (needTick()) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
  }

  function addTween(durMs, onUpdate) {
    const dur = isMotionOff(opts) ? 0 : Math.max(0, durMs);
    return new Promise((resolve) => {
      if (dur === 0) {
        onUpdate(1, 0);
        renderNow();
        resolve(0);
        return;
      }
      tweens.push({ start: performance.now(), dur, onUpdate, onDone: (elapsed) => resolve(elapsed) });
      kickLoop();
    });
  }

  function setLidImmediate(deg) {
    lidDeg = Math.max(0, Math.min(105, deg));
    if (hinge) hinge.rotation.x = -lidDeg * Math.PI / 180;
  }

  async function animateLid(toDeg, durMs = 240, criticalDamp = true) {
    const from = lidDeg;
    const target = Math.max(0, Math.min(105, toDeg));
    const omega = 8.5; // critically damped zeta=1.0
    const normEnd = 1 - (1 + omega * 1.0) * Math.exp(-omega * 1.0);
    await addTween(durMs, (t) => {
      const e = criticalDamp ? Math.min(1, (1 - (1 + omega * t) * Math.exp(-omega * t)) / normEnd) : (1 - Math.pow(1 - t, 3));
      const cur = from + (target - from) * e;
      if (target === 0 && cur < 0) telemetry.lastSealMaxOvershootDeg = Math.max(telemetry.lastSealMaxOvershootDeg, -cur);
      setLidImmediate(cur);
    });
    setLidImmediate(target);
    renderNow();
    return lidDeg;
  }

  function setCameraGoal({ pos, target, fov, preset, durMs = 380 }) {
    camState.preset = preset || 'custom';
    const startPos = camera.position.clone();
    const startTgt = camState.target.clone();
    const startFov = camState.fov;
    const endPos = new THREE.Vector3(...pos);
    const endTgt = new THREE.Vector3(...target);
    const endOff = endPos.clone().sub(endTgt);
    const endR = endOff.length();
    const endTheta = Math.atan2(endOff.x, endOff.z);
    const endElev = Math.asin(Math.max(-1, Math.min(1, endOff.y / endR))) * 180 / Math.PI;
    camState.useDirectPos = true;
    return addTween(durMs, (t) => {
      const e = 1 - Math.pow(1 - t, 3);
      camState.directPos.lerpVectors(startPos, endPos, e);
      camState.target.lerpVectors(startTgt, endTgt, e);
      camState.fov = startFov + (fov - startFov) * e;
    }).then(() => {
      camState.useDirectPos = false;
      camState.theta = camState.tTheta = endTheta;
      camState.elevDeg = camState.tElevDeg = endElev;
      camState.radius = camState.tRadius = endR;
      camState.target.copy(endTgt); camState.tTarget.copy(endTgt);
      camState.fov = camState.tFov = fov;
      renderNow();
    });
  }

  function resetFocusItemLift() {
    mounts.forEach((m) => { if (m) { m.position.y = 0; m.rotation.set(0, 0, 0); } });
    focusedBay = -1;
  }

  function clearBaySelection() {
    resetFocusItemLift();
    focusRing.material.opacity = 0;
    activeBay = -1;
    renderNow();
  }

  async function focusBay(bayIndex, focusOpts) {
    bumpIdle();
    const idx = Math.max(0, Math.min(5, bayIndex | 0));
    const shouldZoom = Boolean(focusOpts && focusOpts.zoom === true);
    activeBay = idx;
    resetFocusItemLift();
    // Anti-penetration smart camera: if lid is closed, open to 72deg FIRST!
    if (lidDeg < 60) await animateLid(72, 220, true);
    const bay = bays[idx];
    if (!bay) return;
    const wp = bay.getWorldPosition(new THREE.Vector3());
    focusRing.position.set(wp.x, 0.0366, wp.z);
    focusRing.material.opacity = 0.72;
    const bf = presets.bay_focus_offset || { position: [0.095, 0.175, 0.125], fov: 29, dolly_ms: 380, item_lift_mm: 7.5 };
    const liftM = (bf.item_lift_mm || 7.5) / 1000;
    focusedBay = idx;
    telemetry.lastFocusLiftMm = bf.item_lift_mm || 7.5;
    renderNow();
    // Instant 0ms UI feedback (Item Card + Bay Pill + Highlight) while 3D lift runs smoothly in parallel!
    if (typeof opts.onBayFocus === 'function') {
      opts.onBayFocus({ bayIndex: idx, item: currentSlots[idx], liftMm: telemetry.lastFocusLiftMm, zoomed: shouldZoom });
    }
    const mount = mounts[idx];
    const tasks = [
      addTween(shouldZoom ? (bf.dolly_ms || 380) : 160, (t) => {
        if (mount) mount.position.y = liftM * (1 - Math.pow(1 - t, 3));
      }),
    ];
    if (shouldZoom) {
      tasks.push(setCameraGoal({
        pos: [wp.x + bf.position[0], wp.y + bf.position[1], wp.z + bf.position[2]],
        target: [wp.x, wp.y + 0.015, wp.z],
        fov: bf.fov || 29,
        preset: `bay_${idx + 1}`,
        durMs: bf.dolly_ms || 380,
      }));
    }
    await Promise.all(tasks);
  }

  async function removeBayAnimated(bayIndex) {
    bumpIdle();
    const idx = Math.max(0, Math.min(5, bayIndex | 0));
    const mount = mounts[idx];
    if (focusedBay === idx) {
      focusRing.material.opacity = 0;
      focusedBay = -1;
    }
    if (mount && mount.children.length > 0) {
      await addTween(yCfg.remove_exit_ms || 220, (t) => {
        const s = Math.max(0.01, 1 - t);
        mount.scale.setScalar(s);
        mount.position.y = 0.024 * t;
      });
      mount.clear();
      mount.scale.setScalar(1);
      mount.position.set(0, 0, 0);
      mount.rotation.set(0, 0, 0);
    }
    currentSlots[idx] = null;
    autoFitReports[idx] = null;
    renderNow();
    return { action: 'removed', bayIndex: idx };
  }

  async function focusCrest() {
    bumpIdle();
    resetFocusItemLift();
    focusRing.material.opacity = 0;
    // Anti-penetration smart camera: if lid is open, close to 0deg FIRST!
    if (lidDeg > 1) await animateLid(0, 220, true);
    const sc = presets.sv_crest || { position: [0.042, 0.215, 0.078], target: [0, 0.043, 0], fov: 28 };
    await setCameraGoal({ pos: sc.position, target: sc.target, fov: sc.fov, preset: 'sv_crest', durMs: 360 });
    if (typeof opts.onCrestFocus === 'function') opts.onCrestFocus({ preset: 'sv_crest', lidDeg });
  }

  async function resetCamera(durMs = 280) {
    bumpIdle();
    resetFocusItemLift();
    focusRing.material.opacity = 0;
    await setCameraGoal({ pos: cf.position, target: cf.target, fov: cf.fov || 34, preset: 'tray_view', durMs });
  }

  // Y-axis: hover magnetic preview ring + resident yield-tilt (10 deg)
  function previewHoverBay(bayIndex) {
    bumpIdle();
    if (hoveredBay >= 0 && mounts[hoveredBay] && hoveredBay !== pullingBay) {
      mounts[hoveredBay].rotation.x = 0;
    }
    hoveredBay = bayIndex;
    if (bayIndex < 0 || bayIndex > 5 || !bays[bayIndex]) {
      hoverRing.material.opacity = 0;
      renderNow();
      return;
    }
    const wp = bays[bayIndex].getWorldPosition(new THREE.Vector3());
    hoverRing.position.set(wp.x, 0.0085, wp.z);
    hoverRing.material.opacity = 0.72;
    const tiltRad = (yCfg.hover_yield_tilt_deg || 10) * Math.PI / 180;
    if (mounts[bayIndex] && mounts[bayIndex].children.length > 0) {
      mounts[bayIndex].rotation.x = -tiltRad;
    }
    renderNow();
  }

  // Y-axis: 280ms drop + 1.4mm rebound (minY >= 0.0000m!) + 180ms bay-floor pulse
  async function animateBayDrop(bayIndex) {
    bumpIdle();
    previewHoverBay(-1);
    const mount = mounts[bayIndex];
    const bay = bays[bayIndex];
    if (!mount || !bay) return { minYMm: 0 };
    const dropMs = yCfg.drop_snap_ms || 280;
    const rebM = (yCfg.rebound_mm || 1.4) / 1000;
    let minY = Infinity;
    await addTween(dropMs, (t) => {
      let y;
      if (t < 0.65) {
        const u = t / 0.65;
        y = 0.026 * Math.pow(1 - u, 2);
      } else {
        const u = (t - 0.65) / 0.35;
        y = rebM * Math.sin(u * Math.PI); // 1.4mm micro-rebound strictly >= 0!
      }
      y = Math.max(0, y);
      if (y < minY) minY = y;
      mount.position.y = y;
      mount.rotation.set(0, 0, 0);
    });
    mount.position.y = 0;
    telemetry.lastDropMinYMm = +(Math.max(0, minY) * 1000).toFixed(4);
    const wp = bay.getWorldPosition(new THREE.Vector3());
    pulseRing.position.set(wp.x, 0.0086, wp.z);
    await addTween(yCfg.bay_lock_pulse_ms || 180, (t) => {
      const s = 0.85 + 0.3 * t;
      pulseRing.scale.set(s, 1, s);
      pulseRing.material.opacity = Math.sin(t * Math.PI) * 0.75;
    });
    pulseRing.material.opacity = 0;
    renderNow();
    return { minYMm: telemetry.lastDropMinYMm };
  }

  // Y-axis: desktop pull-out (3D entity lifts with pointer + forward tilt 8-14 deg)
  function startPullOut(bayIndex, velocity = 0.5) {
    bumpIdle();
    const mount = mounts[bayIndex];
    if (!mount || mount.children.length === 0) return null;
    pullingBay = bayIndex;
    const [tMin, tMax] = yCfg.pull_forward_tilt_deg_range || [8, 14];
    pullTiltDeg = Math.max(tMin, Math.min(tMax, tMin + (tMax - tMin) * Math.max(0, Math.min(1, velocity))));
    telemetry.lastPullTiltDeg = +pullTiltDeg.toFixed(1);
    mount.position.y = (yCfg.pull_lift_mm || 22) / 1000;
    mount.rotation.x = pullTiltDeg * Math.PI / 180;
    renderNow();
    return { bayIndex, liftMm: yCfg.pull_lift_mm || 22, tiltDeg: telemetry.lastPullTiltDeg };
  }

  function movePullOut(dxM, dzM) {
    if (pullingBay < 0 || !mounts[pullingBay]) return;
    mounts[pullingBay].position.x = dxM;
    mounts[pullingBay].position.z = dzM;
    renderNow();
  }

  async function finishPullOut(action, targetBay) {
    if (pullingBay < 0) return;
    const fromBay = pullingBay;
    const mount = mounts[fromBay];
    pullingBay = -1;
    if (action === 'remove' && mount) {
      mount.clear();
      mount.scale.setScalar(1);
      mount.position.set(0, 0, 0);
      mount.rotation.set(0, 0, 0);
      currentSlots[fromBay] = null;
      autoFitReports[fromBay] = null;
      renderNow();
      return { action: 'removed', fromBay };
    }
    if (mount) { mount.position.set(0, 0, 0); mount.rotation.set(0, 0, 0); }
    if (action === 'swap' && typeof targetBay === 'number' && targetBay >= 0 && targetBay <= 5 && targetBay !== fromBay) {
      const tmp = currentSlots[fromBay];
      currentSlots[fromBay] = currentSlots[targetBay];
      currentSlots[targetBay] = tmp;
      const tmpRep = autoFitReports[fromBay];
      autoFitReports[fromBay] = autoFitReports[targetBay];
      autoFitReports[targetBay] = tmpRep;
      const mFrom = mounts[fromBay];
      const mTo = mounts[targetBay];
      // Fast 0ms in-place 3D mesh swap (zero GLB reload flicker!); only call syncSlots if Bay 06 T3-A state changed
      const touchesBay6 = (fromBay === 5 || targetBay === 5) && (!currentSlots[5] || !tmp);
      if (mFrom && mTo && !touchesBay6) {
        const fromKids = mFrom.children.slice();
        const toKids = mTo.children.slice();
        fromKids.forEach((c) => mFrom.remove(c));
        toKids.forEach((c) => mTo.remove(c));
        toKids.forEach((c) => mFrom.add(c));
        fromKids.forEach((c) => mTo.add(c));
        mFrom.position.set(0, 0, 0); mFrom.rotation.set(0, 0, 0);
        mTo.position.set(0, 0, 0); mTo.rotation.set(0, 0, 0);
        applyPool5EngraveBadges();
        renderNow();
      } else {
        await syncSlots(currentSlots, opts.resolveGlbUrl);
      }
      animateBayDrop(targetBay);
      return { action: 'swapped', fromBay, targetBay };
    }
    renderNow();
    return { action: 'canceled', fromBay };
  }

  // Business: Cross-pool 2/2 limit damped reject micro-shake
  async function playRejectShake() {
    bumpIdle();
    await addTween(yCfg.cross_pool_reject_shake_ms || 220, (t) => {
      trayGroup.position.x = 0.004 * Math.exp(-5 * t) * Math.sin(t * Math.PI * 6);
    });
    trayGroup.position.x = 0;
    renderNow();
  }

  // Timeline: Cross-page draft welcome open (240ms, 12 -> 72 deg, soft focus Bay 6)
  async function playWelcomeOpen() {
    bumpIdle();
    const wCfg = profile.c1_welcome_open || { duration_ms: 240, from_deg: 12, to_deg: 72, focus_bay_index: 5 };
    setLidImmediate(wCfg.from_deg != null ? wCfg.from_deg : 12);
    renderNow();
    const t0 = performance.now();
    await animateLid(wCfg.to_deg != null ? wCfg.to_deg : 72, wCfg.duration_ms || 240, true);
    activeBay = wCfg.focus_bay_index != null ? wCfg.focus_bay_index : 5;
    if (bays[activeBay]) {
      const wp = bays[activeBay].getWorldPosition(new THREE.Vector3());
      focusRing.position.set(wp.x, 0.0366, wp.z);
      focusRing.material.opacity = 0.55;
    }
    telemetry.welcomed = true;
    renderNow();
    return { durationMs: +(performance.now() - t0).toFixed(1), lidDeg, focusBay: activeBay };
  }

  // Timeline: <= 480ms 3-stage seal ceremony (hard-clamped to 480ms wall-clock, zero overshoot!)
  // Stage 1 (0-120ms): 1.0mm settle-lock (clamped minY >= 0)
  // Stage 2 (120-340ms): zeta=1.0, omega=8.5 zero-overshoot lid close 72 -> 0 deg
  // Stage 3 (340-480ms): SVFX_seam_seal single-pass 45deg miter sweep + HS_SV_CREST glint freeze
  async function playSealCeremony() {
    bumpIdle();
    resetFocusItemLift();
    focusRing.material.opacity = 0;
    const totalMs = isMotionOff(opts) ? 0 : Math.min(460, sealCfg.total_duration_ms || 480); // 20ms safety buffer so wall-clock stays strictly <= 480ms even on SwiftShader
    const startLid = Math.max(lidDeg, 0);
    telemetry.lastSealMaxOvershootDeg = 0;
    const t0 = performance.now();

    if (totalMs === 0) {
      setLidImmediate(0);
      sweepMat.opacity = 0;
      crestGlintMat.opacity = 0;
      renderNow();
      telemetry.lastSealMs = 0;
      return { elapsedMs: 0, lidDeg: 0, maxOvershootDeg: 0, motionOff: true };
    }

    const s1End = 120 / 480, s2End = 340 / 480;
    const omega = 8.5;
    const normEnd = 1 - (1 + omega) * Math.exp(-omega);

    const applyStage = (u) => {
      if (u <= s1End) {
        const p = u / s1End;
        const y = Math.max(0, 0.001 * (1 - p)); // 1.0mm settle-lock, strictly >= 0
        mounts.forEach((m) => { if (m && m.children.length) m.position.y = y; });
      } else if (u <= s2End) {
        mounts.forEach((m) => { if (m) m.position.y = 0; });
        const p = (u - s1End) / (s2End - s1End);
        const e = Math.min(1, (1 - (1 + omega * p) * Math.exp(-omega * p)) / normEnd);
        const cur = startLid * (1 - e);
        if (cur < 0) telemetry.lastSealMaxOvershootDeg = Math.max(telemetry.lastSealMaxOvershootDeg, -cur);
        setLidImmediate(Math.max(0, cur));
      } else {
        setLidImmediate(0);
        const p = (u - s2End) / (1 - s2End);
        sweepBar.position.x = -0.13 + 0.26 * p;
        sweepMat.opacity = Math.sin(p * Math.PI) * 0.92;
        crestGlintMat.opacity = Math.sin(p * Math.PI) * 0.78;
      }
    };

    // Race RAF animation against a hard 440ms wall-clock deadline so even CPU SwiftShader never breaches <=480ms SLA
    await new Promise((resolve) => {
      let settled = false;
      const tw = {
        start: t0,
        dur: totalMs,
        onUpdate: (u) => { if (!settled) applyStage(u); },
        onDone: () => finish(),
      };
      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(hardTimer);
        const idx = tweens.indexOf(tw);
        if (idx >= 0) tweens.splice(idx, 1);
        setLidImmediate(0);
        mounts.forEach((m) => { if (m) m.position.y = 0; });
        sweepMat.opacity = 0;
        crestGlintMat.opacity = 0;
        resolve();
      };
      const hardTimer = setTimeout(finish, Math.max(0, totalMs - 20));
      tweens.push(tw);
      kickLoop();
    });
    const elapsed = +(performance.now() - t0).toFixed(1);
    renderNow();
    telemetry.lastSealMs = elapsed;
    return { elapsedMs: elapsed, lidDeg: 0, maxOvershootDeg: telemetry.lastSealMaxOvershootDeg, motionOff: false };
  }

  function applyPool5EngraveBadges() {
    mounts.forEach((mount, i) => {
      if (!mount) return;
      const old = mount.getObjectByName('sv_pool5_engrave_badge');
      if (old && old.parent) { disposeSubtree(old); old.parent.remove(old); }
      const it = currentSlots[i];
      if (it && (it.pool === 'pool_5' || it.engraveEligible || it.laser48h) && engraveText && !engravePlain && mount.children.length) {
        mount.add(makeEngraveBadgeMesh(engraveText));
      }
    });
  }

  async function syncSlots(slots, resolveGlbUrl) {
    if (disposed) return autoFitReports;
    currentSlots = (slots || []).slice(0, 6);
    while (currentSlots.length < 6) currentSlots.push(null);
    await Promise.all(currentSlots.map(async (item, idx) => {
      const mount = mounts[idx];
      if (!mount) return;
      mount.clear();
      autoFitReports[idx] = null;
      // Bay 6 T3-A tasting sachet auto-mount when empty and in T3-A mode!
      if (!item && idx === 5 && bay6Mode === 'T3-A' && opts.tastingSachetUrl) {
        const sac = await loadSkuClone(opts.tastingSachetUrl, timeoutMs);
        if (disposed) return;
        const obj = sac || makeFallbackBox('pouch');
        const { wrapper: _w, ...fit } = autoFitExternalSkuToBay(obj, mount);
        autoFitReports[5] = { skuId: 'SV_TASTING_SACHET_T3A', ...fit, usedGlb: Boolean(sac) };
        return;
      }
      if (!item) return;
      const url = resolveGlbUrl ? resolveGlbUrl(item) : null;
      let loaded = await loadSkuClone(url, timeoutMs);
      if (!loaded && typeof opts.resolveFallbackGlbUrl === 'function') {
        const fbUrl = opts.resolveFallbackGlbUrl(item);
        if (fbUrl && fbUrl !== url) loaded = await loadSkuClone(fbUrl, timeoutMs);
      }
      if (disposed) return;
      const obj = loaded || makeFallbackBox(item.formFactor, item);
      const { wrapper: _w, ...fit } = autoFitExternalSkuToBay(obj, mount);
      autoFitReports[idx] = { skuId: item.skuId, ...fit, usedGlb: Boolean(loaded) };
    }));
    applyPool5EngraveBadges();
    renderNow();
    return autoFitReports;
  }

  function setConflictBays(indices) {
    conflictBays = Array.isArray(indices) ? indices.slice() : [];
    conflictRings.forEach((r, i) => { r.material.opacity = conflictBays.includes(i) ? 0.78 : 0; });
    renderNow();
  }

  async function setBay6Mode(mode, item6) {
    bay6Mode = mode === 'T3-B' ? 'T3-B' : 'T3-A';
    if (bay6Mode === 'T3-B' && item6) currentSlots[5] = item6;
    else if (bay6Mode === 'T3-A') currentSlots[5] = null;
    await syncSlots(currentSlots, opts.resolveGlbUrl);
    if (bay6Mode === 'T3-B') await animateBayDrop(5);
    return { bay6Mode, bay6Asset: autoFitReports[5] };
  }

  function setPool5Engraving(text, plain) {
    engraveText = String(text || '').slice(0, 16);
    engravePlain = Boolean(plain);
    applyPool5EngraveBadges();
    renderNow();
  }

  // ---- Precision Bay Hitbox Picking + Direct 3D Grab/Swap/Pull-Out + Clamped Showcase Orbit + Mobile Swipe ----
  const rc = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const trayPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.028);
  const planePt = new THREE.Vector3();

  function setRayFromClient(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    rc.setFromCamera(ndc, camera);
    return true;
  }

  function projectToTrayPlane(clientX, clientY) {
    if (!setRayFromClient(clientX, clientY)) return null;
    return rc.ray.intersectPlane(trayPlane, planePt) ? planePt.clone() : null;
  }

  function findNearestBayAtClient(clientX, clientY, maxRadiusM = 0.068) {
    if (lidDeg < 20) return -1;
    const pt = projectToTrayPlane(clientX, clientY);
    if (!pt) return -1;
    let best = -1;
    let bestDist = maxRadiusM;
    const wp = new THREE.Vector3();
    for (let i = 0; i < 6; i++) {
      if (!bays[i]) continue;
      bays[i].getWorldPosition(wp);
      const d = Math.hypot(pt.x - wp.x, pt.z - wp.z);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  }

  function raycastAt(clientX, clientY) {
    if (!setRayFromClient(clientX, clientY)) return null;
    // 1. Test precision enlarged bay hitboxes FIRST when lid is open (ultra-responsive picking!)
    if (lidDeg >= 20 && bayHitMeshes.length) {
      const boxHits = rc.intersectObjects(bayHitMeshes, false);
      if (boxHits.length > 0 && typeof boxHits[0].object.userData.bayIndex === 'number') {
        return { type: 'bay', bayIndex: boxHits[0].object.userData.bayIndex };
      }
    }
    // 2. Fallback to exact mesh hierarchy (crest, tray lid/rim)
    const hits = rc.intersectObjects(root.children, true);
    for (const h0 of hits) {
      let cur = h0.object;
      while (cur) {
        if (/^bay_([1-6])$/.test(cur.name)) return { type: 'bay', bayIndex: Number(cur.name.slice(4)) - 1 };
        if (cur.name === 'HS_SV_CREST') return { type: 'crest' };
        cur = cur.parent;
      }
    }
    if (hits.length > 0) return { type: 'tray' };
    return null;
  }

  function isClientOverRemoveZone(clientX, clientY) {
    if (typeof document === 'undefined' || typeof document.elementsFromPoint !== 'function') return false;
    const els = document.elementsFromPoint(clientX, clientY);
    for (let i = 0; i < els.length; i++) {
      if (els[i] && typeof els[i].closest === 'function' && els[i].closest('[data-sv-dropzone="dont-want-it"]')) {
        return true;
      }
    }
    return false;
  }

  let ptrDown = null;
  let draggingOrbit = false;
  let draggingItem = false;
  let pullStartWorld = null;
  let pullBayOrigin = null;
  let lastOrbitEndMs = 0;
  const activePointers = new Map();
  let lastPinchDist = 0;

  const onPointerDown = (e) => {
    bumpIdle();
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 2) {
      const pts = [...activePointers.values()];
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      lastOrbitEndMs = performance.now();
      ptrDown = null;
      draggingItem = false;
      return;
    }
    const hit = raycastAt(e.clientX, e.clientY);
    ptrDown = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      t: performance.now(),
      hit,
      startTheta: camState.tTheta,
      startElev: camState.tElevDeg,
      isTouch: e.pointerType === 'touch' || mobile,
    };
    draggingOrbit = false;
    draggingItem = false;
    pullStartWorld = null;
    pullBayOrigin = null;
  };

  const onPointerMove = (e) => {
    if (activePointers.has(e.pointerId)) activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 2) {
      const pts = [...activePointers.values()];
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDist > 0) {
        const ratio = lastPinchDist / Math.max(10, d);
        camState.tRadius = Math.max(baseR * (orbitCfg.zoom_min || 0.72), Math.min(baseR * (orbitCfg.zoom_max || 1.35), camState.tRadius * ratio));
        lastOrbitEndMs = performance.now();
        kickLoop();
      }
      lastPinchDist = d;
      return;
    }

    // Live desktop hover highlight & tactile cursor when not pressing
    if (!ptrDown) {
      if (e.pointerType !== 'touch' && !mobile && e.target === canvas) {
        const hv = raycastAt(e.clientX, e.clientY);
        if (hv && hv.type === 'bay') {
          if (hoveredBay !== hv.bayIndex) previewHoverBay(hv.bayIndex);
          canvas.style.cursor = currentSlots[hv.bayIndex] ? 'grab' : 'pointer';
        } else {
          if (hoveredBay !== -1) previewHoverBay(-1);
          canvas.style.cursor = hv ? 'grab' : 'default';
        }
      }
      return;
    }

    if (e.pointerId !== ptrDown.id) return;
    const dx = e.clientX - ptrDown.x, dy = e.clientY - ptrDown.y;
    const dist = Math.hypot(dx, dy);

    // 1. Mobile in-bay horizontal swipe quick-swap (>=24px & |dx| > 1.3*|dy|) — never conflicts with orbit!
    if (ptrDown.isTouch && ptrDown.hit && ptrDown.hit.type === 'bay') {
      const minDx = Math.min(24, yCfg.mobile_swipe_min_dx_px || 24);
      const ratio = 1.3;
      if (Math.abs(dx) >= minDx && Math.abs(dx) > ratio * Math.abs(dy)) {
        const dir = dx > 0 ? 1 : -1;
        const bayIdx = ptrDown.hit.bayIndex;
        ptrDown = null;
        telemetry.mobileSwipes++;
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          try { navigator.vibrate(yCfg.haptic_vibrate_ms || 8); telemetry.vibrateCalls++; } catch (_) {}
        }
        if (typeof opts.onMobileSwipeBay === 'function') opts.onMobileSwipeBay({ bayIndex: bayIdx, dir });
        return;
      }
      // On touch inside bay: small drag waits for tap or horizontal swipe; large vertical/diagonal drag orbits cleanly
      if (dist < 18) return;
    }

    // 2. Desktop direct 3D Grab → Drag-Swap / Drag-Out on FILLED bay (ultra-responsive 6px threshold!)
    if (!ptrDown.isTouch && ptrDown.hit && ptrDown.hit.type === 'bay' && currentSlots[ptrDown.hit.bayIndex] && !draggingOrbit) {
      if (!draggingItem && dist >= 6) {
        draggingItem = true;
        const fromIdx = ptrDown.hit.bayIndex;
        startPullOut(fromIdx, Math.min(1, dist / 24));
        pullStartWorld = projectToTrayPlane(e.clientX, e.clientY);
        pullBayOrigin = bays[fromIdx] ? bays[fromIdx].getWorldPosition(new THREE.Vector3()) : new THREE.Vector3();
        canvas.style.cursor = 'grabbing';
        if (typeof opts.onPullStateChange === 'function') {
          opts.onPullStateChange({ dragging: true, bayIndex: fromIdx, overRemoveZone: false, targetBay: -1 });
        }
      }
      if (draggingItem) {
        const curWorld = projectToTrayPlane(e.clientX, e.clientY);
        const pullBayNode = bays[pullingBay];
        if (curWorld && pullBayNode) {
          const localPt = pullBayNode.worldToLocal(curWorld.clone());
          movePullOut(Math.max(-0.24, Math.min(0.24, localPt.x)), Math.max(-0.22, Math.min(0.22, localPt.z)));
        }
        const rect = canvas.getBoundingClientRect();
        const overRm = isClientOverRemoveZone(e.clientX, e.clientY)
          || e.clientX < rect.left - 8 || e.clientX > rect.right + 8
          || e.clientY < rect.top - 8 || e.clientY > rect.bottom + 8;
        const hitMove = overRm ? null : raycastAt(e.clientX, e.clientY);
        const overBay = overRm ? -1 : ((hitMove && hitMove.type === 'bay') ? hitMove.bayIndex : findNearestBayAtClient(e.clientX, e.clientY, 0.095));
        previewHoverBay(overBay >= 0 && overBay !== pullingBay ? overBay : -1);
        if (typeof opts.onPullStateChange === 'function') {
          opts.onPullStateChange({ dragging: true, bayIndex: pullingBay, overRemoveZone: overRm, targetBay: overBay });
        }
        return;
      }
      return;
    }

    // 3. Clamped showcase orbit (+-42 deg yaw, 12..62 deg pitch) — crisp 8px threshold!
    const deadzone = ptrDown.isTouch ? 10 : 8;
    if (!draggingOrbit && dist < deadzone) return;

    draggingOrbit = true;
    lastOrbitEndMs = performance.now();
    canvas.style.cursor = 'grabbing';
    camState.tTheta = clampTheta(ptrDown.startTheta - dx * 0.0065);
    const rawElev = ptrDown.startElev + dy * 0.28;
    if (rawElev < pitchMinClamp || rawElev > pitchMaxClamp) telemetry.orbitPitchClamped = true;
    camState.tElevDeg = Math.max(pitchMinClamp, Math.min(pitchMaxClamp, rawElev));
    kickLoop();
  };

  const onPointerUp = (e) => {
    activePointers.delete(e.pointerId);
    if (!ptrDown || e.pointerId !== ptrDown.id) return;
    const dx = e.clientX - ptrDown.x, dy = e.clientY - ptrDown.y;
    const dist = Math.hypot(dx, dy);
    const dur = performance.now() - ptrDown.t;
    const hit = ptrDown.hit;
    const isTouch = ptrDown.isTouch;
    const wasOrbit = draggingOrbit;
    const wasItemDrag = draggingItem;
    ptrDown = null;
    draggingOrbit = false;
    draggingItem = false;
    canvas.style.cursor = 'default';

    // Complete direct 3D Grab → Swap or Pull-Out Remove!
    if (wasItemDrag && pullingBay >= 0) {
      const fromBay = pullingBay;
      const rect = canvas.getBoundingClientRect();
      const overRm = isClientOverRemoveZone(e.clientX, e.clientY)
        || e.clientX < rect.left - 8 || e.clientX > rect.right + 8
        || e.clientY < rect.top - 8 || e.clientY > rect.bottom + 8;
      const hitDrop = overRm ? null : raycastAt(e.clientX, e.clientY);
      const targetBay = overRm ? -1 : ((hitDrop && hitDrop.type === 'bay') ? hitDrop.bayIndex : findNearestBayAtClient(e.clientX, e.clientY, 0.095));
      previewHoverBay(-1);
      if (typeof opts.onPullStateChange === 'function') {
        opts.onPullStateChange({ dragging: false, bayIndex: fromBay, overRemoveZone: false, targetBay: -1 });
      }
      if (overRm) {
        const removedItem = currentSlots[fromBay];
        finishPullOut('remove').then(() => {
          if (typeof opts.onBayQuickRemove === 'function') {
            opts.onBayQuickRemove({ bayIndex: fromBay, item: removedItem, alreadyAnimated: true });
          }
        });
      } else if (targetBay >= 0 && targetBay !== fromBay) {
        finishPullOut('swap', targetBay).then(() => {
          if (typeof opts.onBaySwap === 'function') {
            opts.onBaySwap({ fromBay, toBay: targetBay });
          }
        });
      } else {
        finishPullOut('cancel');
      }
      lastOrbitEndMs = performance.now();
      return;
    }

    if (wasOrbit) {
      lastOrbitEndMs = performance.now();
      return;
    }

    const tapMaxDist = isTouch ? 12 : 8;
    if (dist > 0 && dist < tapMaxDist) telemetry.deadzoneIgnoredClicks++;
    if (hit && hit.type === 'bay' && dist <= tapMaxDist) {
      focusBay(hit.bayIndex, { zoom: false });
    } else if (hit && hit.type === 'crest' && dist <= tapMaxDist) {
      focusCrest();
    } else if (!hit && dist <= 6 && dur <= 280 && (performance.now() - lastOrbitEndMs) > 320) {
      if (typeof opts.onEmptyTap === 'function') opts.onEmptyTap({ source: 'canvas_empty' });
    }
  };

  const onPointerLeave = () => {
    if (!ptrDown && hoveredBay !== -1) previewHoverBay(-1);
  };

  const onContextMenu = (e) => {
    const hit = raycastAt(e.clientX, e.clientY);
    if (hit && hit.type === 'bay' && currentSlots[hit.bayIndex] && typeof opts.onBayQuickRemove === 'function') {
      e.preventDefault();
      opts.onBayQuickRemove({ bayIndex: hit.bayIndex, item: currentSlots[hit.bayIndex] });
    }
  };

  const onWheel = (e) => {
    e.preventDefault();
    bumpIdle();
    lastOrbitEndMs = performance.now();
    const factor = e.deltaY > 0 ? 1.07 : 0.93;
    camState.tRadius = Math.max(baseR * (orbitCfg.zoom_min || 0.72), Math.min(baseR * (orbitCfg.zoom_max || 1.35), camState.tRadius * factor));
    kickLoop();
  };

  // HTML5 drag-in over 3D canvas: enlarged hitbox FIRST, then nearest-bay tray plane snap (never misses!)
  const onDragOver = (e) => {
    e.preventDefault();
    const hit = raycastAt(e.clientX, e.clientY);
    const bIdx = (hit && hit.type === 'bay') ? hit.bayIndex : findNearestBayAtClient(e.clientX, e.clientY, 0.078);
    previewHoverBay(bIdx);
  };
  const onDragLeave = () => previewHoverBay(-1);
  const onDrop = (e) => {
    e.preventDefault();
    const hit = raycastAt(e.clientX, e.clientY);
    const bIdx = (hit && hit.type === 'bay') ? hit.bayIndex : findNearestBayAtClient(e.clientX, e.clientY, 0.078);
    const skuId = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
    previewHoverBay(-1);
    if (bIdx >= 0 && skuId && typeof opts.onDropSkuToBay === 'function') {
      opts.onDropSkuToBay({ bayIndex: bIdx, skuId });
    }
  };

  // SFX-3 fault #5: webglcontextlost -> silent degrade to r1 / P1 2D
  const onContextLost = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    recordDegrade('webgl_context_lost', { lodKey }, opts.onDegrade);
    dispose('webgl_context_lost');
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('contextmenu', onContextMenu);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('dragover', onDragOver);
  canvas.addEventListener('dragleave', onDragLeave);
  canvas.addEventListener('drop', onDrop);
  canvas.addEventListener('webglcontextlost', onContextLost);

  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => {
    if (disposed) return;
    const nw = Math.max(240, Math.round(host.clientWidth || w));
    const nh = Math.max(180, Math.round(host.clientHeight || Math.round(nw * 0.75)));
    const nf = Math.round(nh / (1 + headroom));
    renderer.setSize(nw, nh, false);
    camera.aspect = nw / nf;
    if (headroom) camera.setViewOffset(nw, nf, 0, -(nh - nf), nw, nh);
    camera.updateProjectionMatrix();
    renderNow();
  }) : null;
  if (ro) ro.observe(host);

  // Explicit 3-stage S5 dispose() — verified across 5 consecutive cycles for geometry drift <= +-2
  function dispose(reason = 'manual') {
    if (disposed) return { disposed: true, reason };
    disposed = true;
    if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    tweens.length = 0;
    if (ro) ro.disconnect();
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('contextmenu', onContextMenu);
    canvas.removeEventListener('wheel', onWheel);
    canvas.removeEventListener('dragover', onDragOver);
    canvas.removeEventListener('dragleave', onDragLeave);
    canvas.removeEventListener('drop', onDrop);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    // Stage 1: dispose every geometry, material, texture, PMREM target
    disposeSubtree(scene);
    if (envTex && envTex.dispose) envTex.dispose();
    pmrem.dispose();
    // Stage 2: clear scene graph & detach canvas
    scene.clear();
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    // Stage 3: dispose WebGLRenderer and release GPU context cleanly
    const memAfter = { geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures };
    renderer.dispose();
    if (ACTIVE === handle) ACTIVE = null;
    return { disposed: true, reason, memAfter };
  }

  bumpIdle();
  renderNow();

  const handle = {
    ok: true,
    degraded: false,
    profile,
    syncSlots,
    focusBay,
    selectBay: (idx) => focusBay(idx, { zoom: false }),
    zoomToBay: (idx) => focusBay(idx, { zoom: true }),
    clearBaySelection,
    removeBayAnimated,
    focusCrest,
    resetCamera,
    getLastOrbitEndMs: () => lastOrbitEndMs,
    setLid: (deg) => animateLid(deg, 240, true),
    toggleLid: () => animateLid(lidDeg > 30 ? 0 : 72, 240, true),
    previewHoverBay,
    animateBayDrop,
    startPullOut,
    movePullOut,
    finishPullOut,
    playRejectShake,
    playWelcomeOpen,
    playSealCeremony,
    setConflictBays,
    setBay6Mode,
    setPool5Engraving,
    setOrbit: (thetaDeg, elevDeg, zoom) => {
      if (elevDeg < pitchMinClamp || elevDeg > pitchMaxClamp) telemetry.orbitPitchClamped = true;
      camState.theta = camState.tTheta = clampTheta(thetaDeg * Math.PI / 180);
      camState.elevDeg = camState.tElevDeg = Math.max(pitchMinClamp, Math.min(pitchMaxClamp, elevDeg));
      if (zoom) camState.radius = camState.tRadius = Math.max(baseR * (orbitCfg.zoom_min || 0.72), Math.min(baseR * (orbitCfg.zoom_max || 1.35), baseR / zoom));
      renderNow();
      return { thetaDeg: +(camState.theta * 180 / Math.PI).toFixed(1), elevDeg: +camState.elevDeg.toFixed(1), radius: +camState.radius.toFixed(4) };
    },
    simulateContextLoss: () => {
      const gl = renderer.getContext();
      const ext = gl && gl.getExtension('WEBGL_lose_context');
      if (ext) ext.loseContext();
      else onContextLost(null);
    },
    getMemoryInfo: () => ({
      geometries: disposed ? 0 : renderer.info.memory.geometries,
      textures: disposed ? 0 : renderer.info.memory.textures,
      activeWebGL: ACTIVE ? 1 : 0,
      disposed,
    }),
    getTelemetry: () => ({
      ...telemetry,
      lidDeg: +lidDeg.toFixed(1),
      cameraPreset: camState.preset,
      elevDeg: +camState.elevDeg.toFixed(1),
      thetaDeg: +(camState.theta * 180 / Math.PI).toFixed(1),
      activeBay,
      focusedBay,
      bay6Mode,
      activeWebGL: ACTIVE ? 1 : 0,
      autoFitReports: autoFitReports.slice(),
      lodKey,
      profileSha256: profile.model_sha256,
    }),
    getBayScreenPositions: () => {
      const rect = canvas.getBoundingClientRect();
      const wp = new THREE.Vector3();
      return bays.map((b, i) => {
        if (!b || !rect.width || !rect.height) return null;
        b.getWorldPosition(wp);
        wp.y += 0.016;
        wp.project(camera);
        return {
          bayIndex: i,
          x: +(rect.left + (wp.x * 0.5 + 0.5) * rect.width).toFixed(1),
          y: +(rect.top + (-wp.y * 0.5 + 0.5) * rect.height).toFixed(1),
        };
      });
    },
    dispose,
  };
  ACTIVE = handle;
  return handle;
}

export function getActiveWebGLCount() { return ACTIVE ? 1 : 0; }
export function getDegradeLog() { return DEGRADE_LOG.slice(); }
export function clearDegradeLog() { DEGRADE_LOG.length = 0; }

// Consolidated global surface: replaces BOTH legacy sv-glb-stage.js AND BundleDriver/BundleScene3D.js
if (typeof window !== 'undefined') {
  const api = {
    version: '2.0.0-p2-unified',
    mountUnifiedStage,
    getActiveWebGLCount,
    getDegradeLog,
    clearDegradeLog,
    autoFitExternalSkuToBay,
    BAY_ENVELOPE,
  };
  window.SVBundleUnifiedDriver = api;
  // Backward-compatible shims so zero dual-context split can occur
  window.BundleDriver = Object.assign(window.BundleDriver || {}, {
    mountStage: (host, o) => mountUnifiedStage(host, o),
    unmountStage: () => (ACTIVE ? ACTIVE.dispose('unmountStage') : null),
    getActiveStageCount: getActiveWebGLCount,
    __unified: true,
  });
}
