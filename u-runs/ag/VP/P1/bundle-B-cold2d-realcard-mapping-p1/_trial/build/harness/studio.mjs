// SpaceVanta · P1 studio harness (headless QA only — not a runtime driver).
// Reproduces the frozen L5@v02 tray_view camera (motherRig.js CAMERA_PRESETS) and the 3-point warm rig
// (BundleScene3D.js L270-310) with a kelvin-parameterised key so the 4000K cold base and the 4100K live
// S3 frame can be compared pixel-for-pixel (DeltaE2000).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const CAMERA_PRESETS = {
  tray_view: { desktop: { position: [0.33, 0.30, 0.37], target: [0.0, 0.026, -0.008], fov: 34 }, mobile: { position: [0.33, 0.30, 0.37], target: [0.0, 0.026, -0.008], fov: 34 } },
  sv_crest: { desktop: { position: [0.045, 0.245, 0.085], target: [0.0, 0.043, 0.0], fov: 28 }, mobile: { position: [0.05, 0.275, 0.095], target: [0.0, 0.043, 0.0], fov: 30 } },
  bay_grid: { desktop: { position: [0.18, 0.34, 0.24], target: [0.0, 0.018, 0.010], fov: 32 }, mobile: { position: [0.22, 0.38, 0.28], target: [0.0, 0.018, 0.010], fov: 36 } },
};

/** Tanner Helland kelvin -> sRGB (0..1), then blended over white by `mix` (studio gel strength). */
export function kelvinRGB(K, mix = 0.22) {
  const t = K / 100;
  const r = 255;
  const g = Math.min(255, Math.max(0, 99.4708025861 * Math.log(t) - 161.1195681661));
  const b = t <= 19 ? 0 : Math.min(255, Math.max(0, 138.5177312231 * Math.log(t - 10) - 305.0447927307));
  return [r, g, b].map((c) => (255 - (255 - c) * mix) / 255);
}

let S = null;

export async function init(o) {
  let { w = 1280, h = 800, dpr = 1, kelvin = 4100, url, lidDeg = 72, preset = 'tray_view', mobile = false,
          transparent = false, background = [0.984, 0.969, 0.941], shadowPlane = true, exposure = 1.0, headroom = 0 } = o;
  // headroom: extends the frozen tray_view frame upward (setViewOffset) so the 72deg lid never touches the border;
  // tray pixels stay identical to the un-extended preset, which keeps Cold 2D <-> S3 alignment exact.
  const fullH = h; h = Math.round(fullH * (1 + headroom));
  // GLTFLoader load+parse is measured BEFORE any WebGL work: on SwiftShader the PMREM/shader backlog in the GPU
  // process otherwise delays the fetch callback by seconds and pollutes the number (see gates/gate_c notes).
  const t0 = performance.now();
  const res = await fetch(url, { cache: 'no-store' });
  const buf = await res.arrayBuffer();
  const t1 = performance.now();
  const gltf = await new Promise((ok, ko) => new GLTFLoader().parse(buf, '', ok, ko));
  const t2 = performance.now();
  const canvas = document.createElement('canvas');
  canvas.width = w * dpr; canvas.height = h * dpr; canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  document.body.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: transparent, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(w * dpr, h * dpr, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = !mobile; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  if (!transparent) scene.background = new THREE.Color().setRGB(...background, THREE.SRGBColorSpace);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const key = kelvinRGB(kelvin);
  const c = (rgb) => new THREE.Color().setRGB(...rgb, THREE.SRGBColorSpace);
  const paper = [0.984, 0.969, 0.941], paperSubtle = [0.953, 0.937, 0.910];
  scene.add(new THREE.HemisphereLight(c(kelvinRGB(kelvin, 0.08)), c(paperSubtle), 0.82));
  const keyLight = new THREE.DirectionalLight(c(key), 1.28);
  keyLight.position.set(0.42, 0.68, 0.38); keyLight.castShadow = !mobile;
  keyLight.shadow.mapSize.set(512, 512); Object.assign(keyLight.shadow.camera, { near: 0.05, far: 2.5, left: -0.32, right: 0.32, top: 0.32, bottom: -0.32 });
  keyLight.shadow.bias = -0.0004; keyLight.shadow.radius = 4;
  scene.add(keyLight);
  const fill = new THREE.DirectionalLight(c(paper), 0.62); fill.position.set(-0.38, 0.36, 0.24); scene.add(fill);
  const rim = new THREE.DirectionalLight(c([0.957, 0.969, 0.988]), 0.54); rim.position.set(-0.12, 0.48, -0.44); scene.add(rim);

  if (shadowPlane && !mobile) {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.ShadowMaterial({ color: c([0.192, 0.208, 0.251]), opacity: 0.16 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  }

  const root = gltf.scene;
  let tris = 0, meshes = 0; const mats = new Set();
  root.traverse((n) => {
    if (n.isMesh) { meshes++; n.castShadow = true; n.receiveShadow = true; const g = n.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; [].concat(n.material).forEach((m) => mats.add(m.name)); }
  });
  scene.add(root);
  const hinge = root.getObjectByName('lid_hinge');
  if (hinge) hinge.rotation.x = -lidDeg * Math.PI / 180;

  const P = CAMERA_PRESETS[preset][mobile ? 'mobile' : 'desktop'];
  const camera = new THREE.PerspectiveCamera(P.fov, w / fullH, 0.01, 10);
  camera.position.set(...P.position); camera.lookAt(new THREE.Vector3(...P.target));
  if (headroom) camera.setViewOffset(w, fullH, 0, -(h - fullH), w, h);
  S = { renderer, scene, camera, root, gltf, w, h, dpr, canvas };
  const t3 = performance.now();
  renderer.compile(scene, camera);
  renderer.render(scene, camera);
  const gl = renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); // GPU sync
  const t4 = performance.now();
  return { fetchMs: +(t1 - t0).toFixed(1), parseMs: +(t2 - t1).toFixed(1), loadParseMs: +(t2 - t0).toFixed(1), firstFrameMs: +(t4 - t3).toFixed(1), bytes: buf.byteLength,
           tris, meshes, materials: [...mats].sort(), materialCount: mats.size,
           nodes: (() => { const a = []; root.traverse((n) => a.push(n.name)); return a; })(), renderer: renderer.getContext().getParameter(renderer.getContext().VERSION) };
}

export function setLid(deg) { const h = S.root.getObjectByName('lid_hinge'); if (h) h.rotation.x = -deg * Math.PI / 180; S.renderer.render(S.scene, S.camera); }
export function render() { S.renderer.render(S.scene, S.camera); return S.canvas.toDataURL('image/png'); }

/** Project the bay clearance openings (rim plane) and floors to CSS px — feeds the Cold 2D hot zones 1:1. */
export function projectBays() {
  S.root.updateMatrixWorld(true);
  const toPx = (v) => { const p = v.clone().project(S.camera); return [+((p.x * 0.5 + 0.5) * S.w).toFixed(2), +((-p.y * 0.5 + 0.5) * S.h).toFixed(2)]; };
  const out = [];
  for (let i = 1; i <= 6; i++) {
    const bay = S.root.getObjectByName('bay_' + i);
    const mount = S.root.getObjectByName('bay_' + i + '_item_mount');
    const ex = mount.userData; const [cw, cd, ch] = ex.clearanceMm.map((x) => x / 1000);
    const corners = (y) => [[-cw / 2, y, -cd / 2], [cw / 2, y, -cd / 2], [cw / 2, y, cd / 2], [-cw / 2, y, cd / 2]]
      .map((p) => toPx(bay.localToWorld(new THREE.Vector3(...p))));
    const [sw] = ex.safeItemEnvelopeMm.map((x) => x / 1000);
    // Postcard leaning on the back wall: top edge 2.5 mm under the rim, foot 24 mm forward on the floor (~47deg lean).
    const zTop = -cd / 2 + 0.0015, yTop = ch - 0.0025, zBot = zTop + 0.024, yBot = 0.0006;
    const card = [[-sw / 2, yTop, zTop], [sw / 2, yTop, zTop], [sw / 2, yBot, zBot], [-sw / 2, yBot, zBot]]
      .map((p) => toPx(bay.localToWorld(new THREE.Vector3(...p))));
    const wp0 = bay.getWorldPosition(new THREE.Vector3());
    const col = wp0.x < -0.04 ? 0 : wp0.x > 0.04 ? 2 : 1, row = wp0.z < 0 ? 0 : 1;
    // Hit tile at rim height: divider mid-lines between bays (pitch/2 = 43 / 47 mm), outer bays run to the tray edge (54 / 58 mm).
    const L = col === 0 ? 0.054 : 0.043, R = col === 2 ? 0.054 : 0.043, B = row === 0 ? 0.058 : 0.047, F = row === 1 ? 0.058 : 0.047;
    const tile = [[-L, ch, -B], [R, ch, -B], [R, ch, F], [-L, ch, F]].map((p) => toPx(bay.localToWorld(new THREE.Vector3(...p))));
    out.push({ bay: i, index: i - 1, row, col, rim: corners(ch), floor: corners(0), card, tile, center: toPx(bay.localToWorld(new THREE.Vector3(0, ch / 2, 0))),
               floorCenter: toPx(bay.localToWorld(new THREE.Vector3(0, 0, 0))), bonusEligible: !!ex.bonusEligible });
  }
  const crest = S.root.getObjectByName('HS_SV_CREST');
  const dock = S.root.getObjectByName('SVFX_ms_dock');
  const seam = S.root.getObjectByName('SVFX_seam_seal');
  const wp = (o) => toPx(o.getWorldPosition(new THREE.Vector3()));
  return { viewport: [S.w, S.h], bays: out, HS_SV_CREST: wp(crest), SVFX_ms_dock: wp(dock), SVFX_seam_seal: wp(seam),
           camera: { position: S.camera.position.toArray(), fov: S.camera.fov, aspect: S.camera.aspect } };
}

/** Min-Y audit for every mesh (zero-penetration: bbox.min.y >= 0). */
export function minY() {
  const b = new THREE.Box3().setFromObject(S.root); return { min: b.min.toArray(), max: b.max.toArray() };
}

/** Raycast clearance audit: measures each bay's physical inner width/depth (at mid-height) and floor->rim height in mm. */
export function measureBays() {
  S.root.updateMatrixWorld(true);
  const hinge = S.root.getObjectByName('lid_hinge'); const prev = hinge ? hinge.rotation.x : 0;
  if (hinge) { hinge.rotation.x = -110 * Math.PI / 180; S.root.updateMatrixWorld(true); } // lid fully out of the way
  const meshes = []; S.root.traverse((n) => { if (n.isMesh && !/shadow/.test(n.name)) meshes.push(n); });
  const rc = new THREE.Raycaster();
  const hit = (o, d) => { rc.set(o, d); rc.near = 0; rc.far = 1; const h = rc.intersectObjects(meshes, false)[0]; return h ? h.distance : NaN; };
  const out = [];
  for (let i = 1; i <= 6; i++) {
    const bay = S.root.getObjectByName('bay_' + i);
    const c = bay.getWorldPosition(new THREE.Vector3());
    const mid = c.clone(); mid.y += 0.014;
    const W = hit(mid, new THREE.Vector3(1, 0, 0)) + hit(mid, new THREE.Vector3(-1, 0, 0));
    const D = hit(mid, new THREE.Vector3(0, 0, 1)) + hit(mid, new THREE.Vector3(0, 0, -1));
    const top = c.clone(); top.y = 0.2; const floorY = 0.2 - hit(top, new THREE.Vector3(0, -1, 0));
    const ex = S.root.getObjectByName('bay_' + i + '_item_mount').userData;
    out.push({ bay: i, innerWidthMm: +(W * 1000).toFixed(2), innerDepthMm: +(D * 1000).toFixed(2), floorYmm: +(floorY * 1000).toFixed(2),
               heightToRimMm: +((0.036 - floorY) * 1000).toFixed(2), mountYmm: +(c.y * 1000).toFixed(2), extras: ex });
  }
  if (hinge) { hinge.rotation.x = prev; S.root.updateMatrixWorld(true); }
  return out;
}

export async function fpsProbe(ms = 2000) {
  let frames = 0; const t0 = performance.now();
  await new Promise((done) => { const tick = () => { S.root.rotation.y += 0.01; S.renderer.render(S.scene, S.camera); frames++; if (performance.now() - t0 < ms) requestAnimationFrame(tick); else done(); }; tick(); });
  S.root.rotation.y = 0; S.renderer.render(S.scene, S.camera);
  return +(frames / ((performance.now() - t0) / 1000)).toFixed(1);
}

window.SVStudio = { init, render, setLid, projectBays, measureBays, minY, fpsProbe, kelvinRGB, CAMERA_PRESETS, THREE };
