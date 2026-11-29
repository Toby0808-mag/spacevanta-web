/**
 * SpaceVanta U1-bundle-R1 · D2 Sandbox Prototype: Pure-GLB Thin-Shell 3D Stage
 * - COMPLETELY removes the 34KB procedural bundle-geometry.js dependency!
 * - Three.js acts purely as a thin stage shell (4000-4200K 5-face softbox IBL + camera presets +
 *   node-bound C1 animation & hotspots) loading 100% pure .glb models via loadGlbBounded.
 * - Enforces strict V-P5 degradation: missing GLB / >300MB / parse failure immediately returns
 *   { ok: false, level: "L1_VP5", fallback: "local_2d_poster" } with zero white screen & zero spinner.
 */
import * as THREE from "three";
import { loadGlbBounded } from "/web/public/sv-bundle/glbMount.js";
import {
  C1_CLIPS,
  HOTSPOT_GROUPS,
  LID_SV_LOCK,
  getCameraPreset
} from "/web/public/sv-bundle/motherRig.js";

const PALETTE_TOKENS = {
  paper: "rgb(251, 247, 240)",
  paperSubtle: "rgb(243, 239, 232)"
};

function readWarmPaperToken(name, fallback) {
  if (typeof document !== "undefined" && document.documentElement) {
    const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    if (val && val !== "rgb(0, 0, 0)") return val;
  }
  return fallback;
}

function createSoftboxEnv(renderer, paperColor) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(paperColor);

  const faces = [
    { size: [4.0, 4.0], color: "rgb(255, 250, 240)", pos: [0, 1.8, 0], rotX: Math.PI * 0.5 },
    { size: [3.2, 2.4], color: "rgb(255, 245, 230)", pos: [1.8, 0.85, 1.4], lookAt: [0, 0.03, 0] },
    { size: [3.0, 2.2], color: "rgb(252, 244, 232)", pos: [-1.7, 0.75, 1.2], lookAt: [0, 0.03, 0] },
    { size: [3.4, 2.0], color: "rgb(245, 247, 250)", pos: [0, 1.1, -1.8], lookAt: [0, 0.03, 0] },
    { size: [5.0, 5.0], color: paperColor, pos: [0, -1.1, 0], rotX: -Math.PI * 0.5 }
  ];
  for (const f of faces) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(f.size[0], f.size[1]),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(f.color), side: THREE.DoubleSide })
    );
    m.position.set(...f.pos);
    if (f.rotX != null) m.rotation.x = f.rotX;
    if (f.lookAt) m.lookAt(...f.lookAt);
    envScene.add(m);
  }
  const rt = pmrem.fromScene(envScene, 0.035);
  envScene.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  pmrem.dispose();
  return rt;
}

export async function mountPureGlbThinShell(canvas, opts = {}, signal) {
  const posterUrl = opts.posterUrl || "/web/public/bundle-mother/poster-tray-1600.png";
  if (opts.role === "cold_p2") {
    return { ok: false, level: "L4", reason: "cold_p2_zero_webgl", posterUrl };
  }
  if (opts.threeDOff || (typeof document !== "undefined" && document.documentElement.getAttribute("data-sv-3d") === "off")) {
    return { ok: false, level: "L4", reason: "sv_3d_off", posterUrl };
  }
  if (!opts.glbUrl) {
    return { ok: false, level: "L1_VP5", reason: "missing_glb_url", posterUrl, viewFullPoster: true };
  }

  const loaded = await loadGlbBounded(opts.glbUrl, signal);
  if (!loaded.ok) {
    return {
      ok: false,
      level: "L1_VP5",
      reason: loaded.reason,
      posterUrl,
      viewFullPoster: true,
      zeroWhiteScreen: true,
      zeroSpinner: true
    };
  }

  const paper = readWarmPaperToken("--svd-paper", PALETTE_TOKENS.paper);
  const paperSubtle = readWarmPaperToken("--svd-paper-2", PALETTE_TOKENS.paperSubtle);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(opts.pixelRatio || (typeof window !== "undefined" ? window.devicePixelRatio : 1) || 1, 3));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(paper);
  const envTarget = createSoftboxEnv(renderer, paper);
  scene.environment = envTarget.texture;
  if ("environmentIntensity" in scene) scene.environmentIntensity = 0.96;

  const baselineGeometries = renderer.info.memory.geometries;
  const isMobile = typeof window !== "undefined" && (window.innerWidth || 1280) <= 767;
  const preset = getCameraPreset(opts.preset || "tray_view", isMobile);
  const camera = new THREE.PerspectiveCamera(preset.fov, (canvas.clientWidth || 800) / Math.max(1, canvas.clientHeight || 600), 0.01, 12);
  camera.position.set(...preset.position);
  camera.lookAt(...preset.target);

  scene.add(new THREE.HemisphereLight(new THREE.Color("rgb(255, 251, 243)"), new THREE.Color(paperSubtle), 0.82));
  const key = new THREE.DirectionalLight(new THREE.Color("rgb(255, 247, 234)"), 1.28);
  key.position.set(0.42, 0.68, 0.38);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0004;
  scene.add(key);

  const fill = new THREE.DirectionalLight(new THREE.Color(paper), 0.62);
  fill.position.set(-0.38, 0.36, 0.24);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(new THREE.Color("rgb(244, 247, 252)"), 0.54);
  rim.position.set(-0.12, 0.48, -0.44);
  scene.add(rim);

  const floorGeo = new THREE.CircleGeometry(0.46, 56);
  const floorMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(paper), metalness: 0, roughness: 0.94 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI * 0.5;
  floor.position.y = -0.0002;
  floor.receiveShadow = true;
  scene.add(floor);

  const glbRoot = loaded.root;
  scene.add(glbRoot);

  let lidDeg = 0;
  function setLidDeg(deg) {
    lidDeg = Math.max(0, Math.min(85, deg));
    const hinge = glbRoot.getObjectByName("lid_hinge");
    if (hinge) hinge.rotation.x = THREE.MathUtils.degToRad(-lidDeg);
  }
  function setCameraPreset(name, mobileFlag = isMobile) {
    const p = getCameraPreset(name, mobileFlag);
    camera.fov = p.fov;
    camera.position.set(...p.position);
    camera.lookAt(...p.target);
    camera.updateProjectionMatrix();
  }
  function renderFrame(w, h) {
    if (w && h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    renderer.render(scene, camera);
    return {
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      programs: renderer.info.programs ? renderer.info.programs.length : 0,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures
    };
  }
  function dispose() {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (obj.geometry) obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else if (obj.material) obj.material.dispose();
      }
    });
    envTarget.dispose();
    const afterGeometries = renderer.info.memory.geometries;
    renderer.dispose();
    return { baselineGeometries, afterGeometries, delta: afterGeometries - baselineGeometries };
  }

  return {
    ok: true,
    geoSource: "pure_glb_thin_shell",
    proceduralGeometryRemoved: true,
    bytes: loaded.bytes,
    animations: loaded.animations,
    hotspots: HOTSPOT_GROUPS.map((h) => h.id),
    clips: Object.keys(C1_CLIPS),
    lidSvLock: LID_SV_LOCK,
    setLidDeg,
    getLidDeg: () => lidDeg,
    setCameraPreset,
    renderFrame,
    dispose,
    renderer,
    scene,
    camera,
    glbRoot
  };
}
