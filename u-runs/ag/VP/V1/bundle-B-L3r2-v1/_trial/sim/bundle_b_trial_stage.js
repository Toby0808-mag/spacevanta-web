/**
 * SpaceVanta Bundle B-Gen (L3r2-B) Unified Trial Stage & Verification Engine
 * - Consumes real Child_Tray_B (LOD0 / LOD1 / LOD2) + Bundle_MOTHER + 1:1 M-Proto LOD2 GLBs
 * - Zero bare hex literals (uses rgb(...) and CSS custom properties --svd-*)
 * - Implements viewMode: "scene_hybrid" & "bundle_standalone"
 * - Exposes deterministic inspection hooks on window.SVBundleBTrial for Playwright Gate C / P1 / V1 / P2
 */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const MODEL_ROOT = "/u-runs/ag/VP/P1/bundle-B-L3r2-p1/_trial/models";
const MOCK_URL = "/u-runs/ag/VP/V1/bundle-B-L3r2-v1/_trial/sim/mock_worker_payloads.json";

const gltfLoader = new GLTFLoader();
const glbPromiseCache = new Map(); // Declarative useGLTF-equivalent cache for Gate C

function isMotionOff() {
  const qs = new URLSearchParams(window.location.search || "");
  if (qs.get("sv_motion") === "off") return true;
  if (document.documentElement.getAttribute("data-sv-motion") === "off") return true;
  try {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (_e) {
    return false;
  }
}

export function criticalDamping(u, omega = 8.5) {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  const raw = 1 - (1 + omega * u) * Math.exp(-omega * u);
  const end = 1 - (1 + omega) * Math.exp(-omega);
  return Math.max(0, Math.min(1, raw / end));
}

export function slotAddCurveY(u) {
  // Strictly y >= 0.0000m gentle drop-in + 1.4mm micro-rebound settle
  if (u <= 0) return 0.012;
  if (u >= 1) return 0.0;
  if (u < 0.5) {
    const k = u / 0.5;
    return 0.012 * (1 - k * k);
  }
  const r = (u - 0.5) / 0.5;
  return Math.max(0.0, 0.0014 * Math.sin(Math.PI * r) * Math.exp(-2.6 * r));
}

function loadGlbCached(url, timeoutMs = 10000) {
  if (glbPromiseCache.has(url)) return glbPromiseCache.get(url);
  const p = new Promise((resolve, reject) => {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeoutMs);
    const t0 = performance.now();
    fetch(url, { signal: ctl.signal })
      .then((res) => {
        if (!res.ok) throw new Error("HTTP_" + res.status);
        return res.arrayBuffer();
      })
      .then((buf) => {
        clearTimeout(timer);
        gltfLoader.parse(
          buf,
          "",
          (gltf) => resolve({ gltf, bytes: buf.byteLength, loadMs: performance.now() - t0 }),
          (err) => reject(err)
        );
      })
      .catch((err) => {
        clearTimeout(timer);
        glbPromiseCache.delete(url);
        reject(err);
      });
  });
  glbPromiseCache.set(url, p);
  return p;
}

function createWarmStudioIBL(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const env = new THREE.Scene();
  env.background = new THREE.Color("rgb(251, 247, 240)");

  const addSoftbox = (w, h, colorStr, pos, look) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(colorStr), side: THREE.DoubleSide })
    );
    m.position.set(pos[0], pos[1], pos[2]);
    m.lookAt(look[0], look[1], look[2]);
    env.add(m);
  };

  // 4000–4200K 5-Face Warm Studio Softbox (0 blue light in food zone, anti-black metal reflections)
  addSoftbox(4.2, 4.2, "rgb(255, 250, 241)", [0, 1.85, 0], [0, 0, 0]);
  addSoftbox(3.4, 2.4, "rgb(255, 245, 231)", [1.8, 0.9, 1.4], [0, 0.02, 0]);
  addSoftbox(3.0, 2.2, "rgb(252, 244, 232)", [-1.7, 0.8, 1.2], [0, 0.02, 0]);
  addSoftbox(3.4, 2.0, "rgb(246, 247, 249)", [0, 1.15, -1.8], [0, 0.02, 0]);
  addSoftbox(5.0, 5.0, "rgb(251, 247, 240)", [0, -1.1, 0], [0, 0, 0]);

  const rt = pmrem.fromScene(env, 0.035);
  env.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  pmrem.dispose();
  return rt;
}

function createBakedContactShadowTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(128, 128, 28, 128, 128, 122);
  g.addColorStop(0.0, "rgba(37, 35, 33, 0.22)");
  g.addColorStop(0.65, "rgba(37, 35, 33, 0.09)");
  g.addColorStop(1.0, "rgba(251, 247, 240, 0.0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBonusSixthBayMarkerMesh() {
  // Warm-paper dashed metallic frame inside Bay 06 when 5-piece Scene is active (V1-T3)
  const g = new THREE.Group();
  g.name = "sv_bay6_bonus_marker";
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.0012, 0.074),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("rgb(251, 247, 240)"),
      roughness: 0.9,
      metalness: 0.02
    })
  );
  pad.position.y = 0.0006;
  g.add(pad);

  const dashMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("rgb(139, 146, 158)"),
    roughness: 0.35,
    metalness: 0.62
  });
  const segPositions = [
    [-0.022, 0.0015, -0.032, 0.014, 0.002],
    [0.022, 0.0015, -0.032, 0.014, 0.002],
    [-0.022, 0.0015, 0.032, 0.014, 0.002],
    [0.022, 0.0015, 0.032, 0.014, 0.002],
    [-0.030, 0.0015, -0.018, 0.002, 0.014],
    [-0.030, 0.0015, 0.018, 0.002, 0.014],
    [0.030, 0.0015, -0.018, 0.002, 0.014],
    [0.030, 0.0015, 0.018, 0.002, 0.014]
  ];
  for (const [x, y, z, sx, sz] of segPositions) {
    const dm = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.0008, sz), dashMat);
    dm.position.set(x, y, z);
    g.add(dm);
  }
  return g;
}

export async function mountBundleBStage(canvas, opts = {}) {
  const tMount0 = performance.now();
  const lod = opts.lod ?? (opts.viewMode === "scene_hybrid" ? 1 : 0);
  const shadowProfile = opts.shadowProfile || "T2-A"; // T2-A: lightweight PCF soft shadow | T2-B: baked contact AO
  const transparent = Boolean(opts.transparent);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: transparent,
    premultipliedAlpha: false,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance"
  });
  const dpr = opts.dpr || Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  const w = opts.width || canvas.clientWidth || 720;
  const h = opts.height || canvas.clientHeight || 460;
  renderer.setSize(w, h, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const useRealtimeShadow = !transparent && shadowProfile === "T2-A";
  renderer.shadowMap.enabled = useRealtimeShadow;
  if (useRealtimeShadow) {
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  const scene = new THREE.Scene();
  if (transparent) {
    // Gunmetal RGB with 0.0 alpha prevents white premultiplied fringe on 84:16 deep metal rail!
    renderer.setClearColor(new THREE.Color("rgb(49, 53, 64)"), 0.0);
    scene.background = null;
  } else {
    scene.background = new THREE.Color("rgb(251, 247, 240)");
  }

  const baselineGeometries = renderer.info.memory.geometries;
  const envRt = createWarmStudioIBL(renderer);
  scene.environment = envRt.texture;
  if ("environmentIntensity" in scene) {
    scene.environmentIntensity = 0.96;
  }

  const camera = new THREE.PerspectiveCamera(opts.fov || 31, w / h, 0.01, 8.0);
  const camPos = opts.cameraPos || [0.0, 0.355, 0.415];
  const camTarget = opts.cameraTarget || [0.0, 0.048, -0.015];
  camera.position.set(camPos[0], camPos[1], camPos[2]);
  camera.lookAt(camTarget[0], camTarget[1], camTarget[2]);

  // 4000-4200K Warm Studio Lights
  const hemi = new THREE.HemisphereLight(
    new THREE.Color("rgb(255, 251, 243)"),
    new THREE.Color("rgb(243, 239, 232)"),
    0.84
  );
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(new THREE.Color("rgb(255, 247, 234)"), 1.26);
  keyLight.position.set(0.38, 0.66, 0.36);
  if (useRealtimeShadow) {
    keyLight.castShadow = true;
    const mapSz = lod === 0 ? 1024 : 512;
    keyLight.shadow.mapSize.set(mapSz, mapSz);
    keyLight.shadow.camera.near = 0.05;
    keyLight.shadow.camera.far = 2.2;
    keyLight.shadow.camera.left = -0.24;
    keyLight.shadow.camera.right = 0.24;
    keyLight.shadow.camera.top = 0.24;
    keyLight.shadow.camera.bottom = -0.24;
    keyLight.shadow.bias = -0.0004;
  }
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(new THREE.Color("rgb(251, 247, 240)"), 0.58);
  fillLight.position.set(-0.36, 0.38, 0.24);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(new THREE.Color("rgb(246, 247, 250)"), 0.48);
  rimLight.position.set(-0.10, 0.46, -0.42);
  scene.add(rimLight);

  let floorMesh = null;
  let contactAoMesh = null;
  let contactAoTex = null;
  if (!transparent) {
    floorMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 1.2),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("rgb(251, 247, 240)"),
        roughness: 0.94,
        metalness: 0.0
      })
    );
    floorMesh.rotation.x = -Math.PI * 0.5;
    floorMesh.position.y = -0.0002;
    floorMesh.receiveShadow = useRealtimeShadow;
    scene.add(floorMesh);

    if (shadowProfile === "T2-B") {
      contactAoTex = createBakedContactShadowTexture();
      contactAoMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.36, 0.28),
        new THREE.MeshBasicMaterial({ map: contactAoTex, transparent: true, depthWrite: false })
      );
      contactAoMesh.rotation.x = -Math.PI * 0.5;
      contactAoMesh.position.y = 0.0001;
      scene.add(contactAoMesh);
    }
  }

  // Load frozen Bundle_MOTHER.glb + Child_Tray_B (LOD0/1/2)
  const trayFile = lod === 0 ? "Child_Tray_B.glb" : lod === 1 ? "Child_Tray_B_lod1.glb" : "Child_Tray_B_lod2.glb";
  const [motherLoaded, trayLoaded] = await Promise.all([
    loadGlbCached(`${MODEL_ROOT}/Bundle_MOTHER.glb`),
    loadGlbCached(`${MODEL_ROOT}/${trayFile}`)
  ]);

  const motherRoot = motherLoaded.gltf.scene.clone(true);
  const trayRoot = trayLoaded.gltf.scene.clone(true);
  trayRoot.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = useRealtimeShadow;
      o.receiveShadow = useRealtimeShadow;
    }
  });
  motherRoot.add(trayRoot);
  scene.add(motherRoot);

  const lidHinge = trayRoot.getObjectByName("lid_hinge");
  const bayNodes = [];
  const bayMounts = [];
  const hitColliders = [];

  // Build invisible precision +4mm touch-tolerance raycast colliders (88mm x 94mm) on bay_1..bay_6
  const colliderGeo = new THREE.BoxGeometry(0.088, 0.0285, 0.094);
  const colliderMat = new THREE.MeshBasicMaterial({ visible: false });

  for (let i = 1; i <= 6; i++) {
    const bNode = trayRoot.getObjectByName("bay_" + i);
    const mNode = trayRoot.getObjectByName("bay_" + i + "_item_mount");
    bayNodes.push(bNode);
    bayMounts.push(mNode);
    const col = new THREE.Mesh(colliderGeo, colliderMat);
    col.name = `bay_${i}_touch_collider`;
    col.position.set(0, 0.01425, 0);
    col.userData = { hotspotGroup: "HS_BAY_GRID", bayIndex: i - 1, slotId: `bay_${i}` };
    bNode.add(col);
    hitColliders.push(col);
  }

  const crestNode = trayRoot.getObjectByName("svLogoGroup");
  const crestCollider = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.010, 0.080), colliderMat);
  crestCollider.name = "HS_SV_CREST_collider";
  crestCollider.position.set(0, 0.003, 0);
  crestCollider.userData = { hotspotGroup: "HS_SV_CREST", slotId: "HS_SV_CREST" };
  crestNode.add(crestCollider);
  hitColliders.push(crestCollider);

  let lidDeg = opts.initialLidDeg ?? 72;
  const setLidDegImmediate = (deg) => {
    lidDeg = Math.max(0, Math.min(85, deg));
    if (lidHinge) {
      lidHinge.rotation.set(THREE.MathUtils.degToRad(-lidDeg), 0, 0);
    }
  };
  setLidDegImmediate(lidDeg);

  const allocatedGeos = new Set();
  const allocatedMats = new Set();
  function trackSubtreeResources(node) {
    node.traverse((o) => {
      if (o.geometry) allocatedGeos.add(o.geometry);
      if (o.material) {
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        ms.forEach((m) => m && allocatedMats.add(m));
      }
    });
  }
  trackSubtreeResources(motherRoot);

  let mountedSkus = [null, null, null, null, null, null];

  async function setBaySkus(skuList) {
    mountedSkus = skuList.slice(0, 6);
    while (mountedSkus.length < 6) mountedSkus.push(null);

    for (let i = 0; i < 6; i++) {
      const mount = bayMounts[i];
      while (mount.children.length > 0) {
        mount.remove(mount.children[0]);
      }
      const sku = mountedSkus[i];
      if (sku) {
        const fname = `SV_MPROTO_${sku.replace(/-/g, "_")}_lod2.glb`;
        const loaded = await loadGlbCached(`${MODEL_ROOT}/mproto/${fname}`);
        const item = loaded.gltf.scene.clone(true);
        item.name = `mounted_${sku}`;
        item.userData = { skuId: sku, bayIndex: i };
        item.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = useRealtimeShadow;
            o.receiveShadow = useRealtimeShadow;
          }
        });
        trackSubtreeResources(item);
        mount.add(item);
      } else if (i === 5 && opts.showBonusMarker !== false) {
        const bonusMarker = createBonusSixthBayMarkerMesh();
        trackSubtreeResources(bonusMarker);
        mount.add(bonusMarker);
      }
    }
    renderer.render(scene, camera);
  }

  if (Array.isArray(opts.baySkus)) {
    await setBaySkus(opts.baySkus);
  } else {
    renderer.render(scene, camera);
  }

  const firstFrameMs = performance.now() - tMount0;

  // Raycast helper
  const raycaster = new THREE.Raycaster();
  function raycastNdc(ndcX, ndcY) {
    scene.updateMatrixWorld(true);
    raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
    const hits = raycaster.intersectObjects(hitColliders, false);
    return hits.length > 0 ? hits[0].object.userData : null;
  }

  function getProjectedBayRectsPx() {
    scene.updateMatrixWorld(true);
    const cw = canvas.clientWidth || w;
    const ch = canvas.clientHeight || h;
    return hitColliders.slice(0, 6).map((col, idx) => {
      const box = new THREE.Box3().setFromObject(col);
      const pts = [
        new THREE.Vector3(box.min.x, box.min.y, box.min.z),
        new THREE.Vector3(box.max.x, box.min.y, box.min.z),
        new THREE.Vector3(box.min.x, box.max.y, box.min.z),
        new THREE.Vector3(box.max.x, box.max.y, box.min.z),
        new THREE.Vector3(box.min.x, box.min.y, box.max.z),
        new THREE.Vector3(box.max.x, box.min.y, box.max.z),
        new THREE.Vector3(box.min.x, box.max.y, box.max.z),
        new THREE.Vector3(box.max.x, box.max.y, box.max.z)
      ];
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const p of pts) {
        p.project(camera);
        const sx = (p.x * 0.5 + 0.5) * cw;
        const sy = (-p.y * 0.5 + 0.5) * ch;
        minX = Math.min(minX, sx);
        maxX = Math.max(maxX, sx);
        minY = Math.min(minY, sy);
        maxY = Math.max(maxY, sy);
      }
      return {
        bay: `bay_${idx + 1}`,
        widthPx: +(maxX - minX).toFixed(1),
        heightPx: +(maxY - minY).toFixed(1),
        centerNdc: [
          +(((minX + maxX) * 0.5 / cw) * 2 - 1).toFixed(4),
          +(-(((minY + maxY) * 0.5 / ch) * 2 - 1)).toFixed(4)
        ]
      };
    });
  }

  // Exact 144-frame 360° x 4-pitch world-space interpenetration audit
  function run360InterpenetrationAudit() {
    const pitchesDeg = [18, 36, 54, 72];
    let totalFrames = 0;
    let interpenetrationFrames = 0;
    let minWallMarginMm = Infinity;
    let minFloorYMm = Infinity;

    const cavityShell = trayRoot.getObjectByName("tray_single_layer_cavity");
    const lidPanel = trayRoot.getObjectByName("lid_panel");

    for (const pitch of pitchesDeg) {
      for (let az = 0; az < 360; az += 10) {
        const r = 0.46;
        const phi = THREE.MathUtils.degToRad(90 - pitch);
        const theta = THREE.MathUtils.degToRad(az);
        camera.position.set(
          r * Math.sin(phi) * Math.sin(theta),
          r * Math.cos(phi),
          r * Math.sin(phi) * Math.cos(theta)
        );
        camera.lookAt(0, 0.018, 0);
        camera.updateMatrixWorld(true);
        scene.updateMatrixWorld(true);
        if (az % 90 === 0) {
          renderer.render(scene, camera);
        }
        totalFrames++;

        // Verify every mounted M-Proto world AABB strictly clears floor (Y >= 0.0075m), walls, adjacent items, and lid
        const itemBoxes = [];
        for (let i = 0; i < 6; i++) {
          const m = bayMounts[i];
          const item = m.children.find((c) => c.name.startsWith("mounted_"));
          if (!item) continue;
          const b = new THREE.Box3().setFromObject(item);
          itemBoxes.push({ idx: i, box: b });

          const bCenter = new THREE.Vector3();
          bayNodes[i].getWorldPosition(bCenter);
          // Physical bay bounds: bCenter.x +- 0.040m, bCenter.z +- 0.043m, Y in [0.0075, 0.0360]
          const marginX = Math.min(b.min.x - (bCenter.x - 0.040), (bCenter.x + 0.040) - b.max.x) * 1000;
          const marginZ = Math.min(b.min.z - (bCenter.z - 0.043), (bCenter.z + 0.043) - b.max.z) * 1000;
          const floorDeltaMm = (b.min.y - 0.0075) * 1000;
          minWallMarginMm = Math.min(minWallMarginMm, marginX, marginZ);
          minFloorYMm = Math.min(minFloorYMm, floorDeltaMm);

          if (marginX < -0.01 || marginZ < -0.01 || floorDeltaMm < -0.01 || b.max.y > 0.0360) {
            interpenetrationFrames++;
          }
        }
        // Pairwise item intersection check
        for (let a = 0; a < itemBoxes.length; a++) {
          for (let b = a + 1; b < itemBoxes.length; b++) {
            if (itemBoxes[a].box.intersectsBox(itemBoxes[b].box)) {
              interpenetrationFrames++;
            }
          }
        }
        // Closed-lid clearance check at 0 deg
        setLidDegImmediate(0);
        scene.updateMatrixWorld(true);
        const lidBox = new THREE.Box3().setFromObject(lidPanel);
        for (const it of itemBoxes) {
          if (it.box.max.y > lidBox.min.y + 0.00001) {
            interpenetrationFrames++;
          }
        }
        setLidDegImmediate(72);
      }
    }

    camera.position.set(camPos[0], camPos[1], camPos[2]);
    camera.lookAt(camTarget[0], camTarget[1], camTarget[2]);
    renderer.render(scene, camera);

    return {
      totalFrames,
      interpenetrationFrames,
      minWallMarginMm: +minWallMarginMm.toFixed(3),
      minFloorOffsetMm: +minFloorYMm.toFixed(4),
      cavityPresent: Boolean(cavityShell)
    };
  }

  const scheduleFrame = (cb) => setTimeout(() => cb(performance.now()), 16);

  // Triggered animations respecting ?sv_motion=off / prefers-reduced-motion
  function animateLidTo(targetDeg, durationMs = 400) {
    if (isMotionOff() || durationMs <= 0) {
      setLidDegImmediate(targetDeg);
      renderer.render(scene, camera);
      return Promise.resolve({ durationActualMs: 0, overshootDeg: 0, samples: [{ t: 0, deg: targetDeg }] });
    }
    const startDeg = lidDeg;
    const t0 = performance.now();
    const samples = [];
    let maxOvershoot = 0;

    return new Promise((resolve) => {
      function step(now) {
        const elapsed = now - t0;
        const u = Math.min(1, elapsed / durationMs);
        const k = criticalDamping(u, 8.5);
        const cur = startDeg + (targetDeg - startDeg) * k;
        if (targetDeg > startDeg && cur > targetDeg) maxOvershoot = Math.max(maxOvershoot, cur - targetDeg);
        if (targetDeg < startDeg && cur < targetDeg) maxOvershoot = Math.max(maxOvershoot, startDeg - cur);
        setLidDegImmediate(cur);
        samples.push({ t: +elapsed.toFixed(1), deg: +cur.toFixed(4) });
        if (u < 1) scheduleFrame(step);
        else {
          renderer.render(scene, camera);
          resolve({ durationActualMs: +(performance.now() - t0).toFixed(1), overshootDeg: +maxOvershoot.toFixed(5), samples });
        }
      }
      scheduleFrame(step);
    });
  }

  async function triggerSlotActionWithClosedLidGuard(bayIdx, skuId, mode = "add") {
    let autoOpenedFromClosed = false;
    if (lidDeg <= 15) {
      autoOpenedFromClosed = true;
      await animateLidTo(72, 400);
    }
    const mount = bayMounts[bayIdx];
    const nextSkus = mountedSkus.slice();
    nextSkus[bayIdx] = mode === "remove" ? null : skuId;
    await setBaySkus(nextSkus);

    if (isMotionOff()) {
      mount.position.set(0, 0, 0);
      renderer.render(scene, camera);
      return { autoOpenedFromClosed, minLocalYMm: 0, durationActualMs: 0 };
    }

    const dur = mode === "remove" ? 220 : mode === "swap" ? 320 : 280;
    const t0 = performance.now();
    let minY = Infinity;
    return new Promise((resolve) => {
      function tick(now) {
        const u = Math.min(1, (now - t0) / dur);
        const y = mode === "remove" ? 0.016 * u : slotAddCurveY(u);
        minY = Math.min(minY, y);
        mount.position.set(0, y, 0);
        if (u < 1) scheduleFrame(tick);
        else {
          mount.position.set(0, 0, 0);
          renderer.render(scene, camera);
          resolve({ autoOpenedFromClosed, minLocalYMm: +(minY * 1000).toFixed(4), durationActualMs: +(performance.now() - t0).toFixed(1) });
        }
      }
      scheduleFrame(tick);
    });
  }

  function dispose() {
    allocatedGeos.forEach((g) => g.dispose());
    allocatedMats.forEach((m) => m.dispose());
    allocatedGeos.clear();
    allocatedMats.clear();
    if (floorMesh) {
      floorMesh.geometry.dispose();
      floorMesh.material.dispose();
    }
    if (contactAoMesh) {
      contactAoMesh.geometry.dispose();
      contactAoMesh.material.dispose();
    }
    if (contactAoTex) contactAoTex.dispose();
    colliderGeo.dispose();
    colliderMat.dispose();
    envRt.dispose();
    scene.clear();
    const afterGeos = renderer.info.memory.geometries;
    const delta = afterGeos - baselineGeometries;
    renderer.dispose();
    if (typeof renderer.forceContextLoss === "function") {
      renderer.forceContextLoss();
    }
    return { baselineGeometries, afterGeometries: afterGeos, delta };
  }

  return {
    renderer,
    scene,
    camera,
    lod,
    shadowProfile,
    firstFrameMs: +firstFrameMs.toFixed(2),
    motherLoadMs: +motherLoaded.loadMs.toFixed(2),
    trayLoadMs: +trayLoaded.loadMs.toFixed(2),
    drawCalls: renderer.info.render.calls,
    trianglesRendered: renderer.info.render.triangles,
    setBaySkus,
    setLidDegImmediate: (d) => { setLidDegImmediate(d); renderer.render(scene, camera); },
    getLidDeg: () => lidDeg,
    animateLidTo,
    triggerSlotActionWithClosedLidGuard,
    raycastNdc,
    getProjectedBayRectsPx,
    run360InterpenetrationAudit,
    renderNow: () => renderer.render(scene, camera),
    dispose
  };
}

/* ---- Interactive Host Wiring & Deterministic G-0 Read-Only Bus ---- */
const g0State = {
  llmCallsCount: 0,
  eventsEmitted: [],
  activeBayIndex: 0,
  activeDietFilter: null
};

async function bootInteractiveHost() {
  const hostRoot = document.getElementById("svb-app");
  if (!hostRoot) return;

  const qs = new URLSearchParams(window.location.search || "");
  const mode = qs.get("mode") || "workbench"; // cold_rail | workbench | batch_studio
  const viewMode = qs.get("viewMode") || "scene_hybrid"; // scene_hybrid | bundle_standalone
  const market = qs.get("market") || "en-hk";
  const seamBeta = qs.get("beta") || "0.32";
  const bonusVariant = qs.get("t3") || "T3-A";
  const densityVariant = qs.get("t4") || "T4-A";
  const shadowProfile = qs.get("t2") || "T2-A";
  const sceneIdx = parseInt(qs.get("scene") || "0", 10);
  const coldImgSrc = qs.get("coldImg") || "";

  const mock = await fetch(MOCK_URL).then((r) => r.json());
  const mkt = mock.markets[market] || mock.markets[mock.defaultMarket];
  const sceneSpec = mock.scenes[sceneIdx] || mock.scenes[0];

  const mprotoManifest = await fetch(`${MODEL_ROOT}/mproto/MODEL_MANIFEST.json`).then((r) => r.json());
  const skuMap = Object.fromEntries(mprotoManifest.models.map((m) => [m.skuId, m]));

  if (mode === "cold_rail") {
    // S0 Strictly 0 WebGL · 0 GLB!
    hostRoot.innerHTML = `
      <section class="svb-fusion-shell" data-s0-cold="true">
        <div class="svb-scene-84">
          <div>
            <p class="svb-eyebrow"><span translate="no" class="notranslate">SpaceVanta</span> · Routine Fusion (${mkt.label})</p>
            <h1 class="svb-scene-title">${sceneSpec.title}</h1>
            <p class="svb-scene-sub">${sceneSpec.subtitle}</p>
            <div class="svb-trust-strip">
              <span class="svb-trust-chip">${mkt.dutyNote}</span>
              <span class="svb-trust-chip">${mkt.leadTime}</span>
              <span class="svb-trust-chip">CNAS / ISO 17025 Lab Verified</span>
            </div>
          </div>
          <div class="svb-f2-ship-together">${sceneSpec.shipTogetherHint}</div>
        </div>
        <aside class="svb-rail-16" data-seam-beta="${seamBeta}">
          <span class="svb-rail-tag">CURATED 6-BAY · <span translate="no" class="notranslate">SpaceVanta</span></span>
          <div class="svb-cold-img-wrap">
            <img id="svb-s0-img" src="${coldImgSrc}" alt="SpaceVanta 6-Bay Curated Tray 2D Precision Replica" />
          </div>
          <button type="button" class="svb-rail-cta" id="svb-promote-trigger">Inspect 3D Tray →</button>
        </aside>
      </section>
    `;
    return;
  }

  if (mode === "batch_studio") {
    hostRoot.innerHTML = `<canvas id="svb-studio-canvas" width="1600" height="1200" style="width:800px;height:600px;display:block;"></canvas>`;
    return;
  }

  // Interactive Dual-Track Workbench (scene_hybrid & bundle_standalone)
  hostRoot.innerHTML = `
    <main class="svb-workbench" data-view-mode="${viewMode}">
      <div class="svb-stage-column">
        <div class="svb-stage-frame" id="svb-stage-frame">
          <canvas id="svb-main-canvas" tabindex="0" aria-label="SpaceVanta 6-Bay Curated Tray 3D Stage"></canvas>
          <div class="svb-promote-cold-overlay" id="svb-cold-overlay" style="opacity:0;" hidden>
            <img id="svb-cold-overlay-img" alt="Cold 2D replica overlay" />
          </div>
        </div>
        <div class="svb-g0-lab-bar" id="svb-g0-bar" role="status" aria-live="polite">
          <div>
            <span class="svb-g0-badge" translate="no" class="notranslate">G-0 VERIFIED</span>
            <span id="svb-g0-text">Select any bay to inspect CNAS / PONY lab verification & DDP parcel seal</span>
          </div>
          <span id="svb-g0-zero-llm">Read-Only · 0 LLM</span>
        </div>
        <div class="svb-dropzone-remove" id="svb-dont-want-zone" data-dropzone="dont-want-it">
          Drag item here — Don't want it (Remove from bay)
        </div>
      </div>

      <div class="svb-panel-column">
        <div class="svb-ecosystem-slot">
          <span><strong translate="no" class="notranslate">Space Express</strong> · One DDP Parcel (${mkt.label})</span>
          <span>${mkt.thresholdNote}</span>
        </div>

        <div class="svb-diet-pills" role="group" aria-label="Dietary quick filters">
          <button type="button" class="svb-diet-pill" data-diet="Nut-Free" aria-pressed="false">Nut-Free</button>
          <button type="button" class="svb-diet-pill" data-diet="Caffeine-Free" aria-pressed="false">Caffeine-Free</button>
          <button type="button" class="svb-diet-pill" data-diet="0g Added Sugar" aria-pressed="false">0g Added Sugar</button>
          <button type="button" class="svb-diet-pill" data-diet="100% Vegan" aria-pressed="false">100% Vegan</button>
        </div>

        <div class="svb-bay-grid" id="svb-bay-grid" role="listbox" aria-label="6-Bay Curated Tray Slots"></div>

        <section class="svb-arrives-drawer" id="svb-arrives-drawer" data-density="${densityVariant}">
          <div class="svb-arrives-head">
            <span>What Arrives at Your Door · Zero-Surprise Packaging</span>
            <span id="svb-arrives-sku-tag">BAY 01</span>
          </div>
          <div class="svb-arrives-split">
            <div class="svb-arrives-pane">
              <strong>1. Authentic Workshop Inner Pouch</strong>
              <div id="svb-arrives-left">Original craft workshop sealed inner pack preserved without inflated OEM re-bagging MOQ.</div>
            </div>
            <div class="svb-arrives-pane svb-arrives-pane--seal">
              <strong>2. Dongguan Compliance Over-Sticker & Seal</strong>
              <div id="svb-arrives-right">FDA/FSA/CFIA English nutrition & bold allergen label + <span translate="no" class="notranslate">SpaceVanta</span> blue-seam DDP inspection seal.</div>
            </div>
          </div>
        </section>

        <div class="svb-f2-ship-together" id="svb-f2-bar">${sceneSpec.shipTogetherHint}</div>
      </div>
    </main>
  `;

  const canvas = document.getElementById("svb-main-canvas");
  const handle = await mountBundleBStage(canvas, {
    viewMode,
    lod: viewMode === "scene_hybrid" ? 1 : 0,
    shadowProfile,
    baySkus: sceneSpec.baySkus
  });

  let currentSkus = sceneSpec.baySkus.slice();

  function renderBayCards() {
    const grid = document.getElementById("svb-bay-grid");
    grid.innerHTML = "";
    currentSkus.forEach((sku, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = `svb-card-bay-${idx + 1}`;
      btn.dataset.bayIndex = String(idx);
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", idx === g0State.activeBayIndex ? "true" : "false");

      if (sku) {
        const info = skuMap[sku] || { title: sku, pool: "Pool", lab: "CNAS Verified", custom48h: false, diet: [] };
        const filteredOut = g0State.activeDietFilter && !(info.diet || []).includes(g0State.activeDietFilter);
        btn.className = "svb-bay-card";
        if (info.custom48h) btn.dataset.laserAnchor = "true";
        btn.draggable = true;
        btn.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
            <span class="svb-bay-slot-num">BAY 0${idx + 1} · ${info.pool}</span>
            ${info.custom48h ? '<span class="svb-laser-badge">48H LASER ANCHOR</span>' : ""}
          </div>
          <div class="svb-bay-title">${info.title}</div>
          <div class="svb-bay-sub">${filteredOut ? "Tap to swap for " + g0State.activeDietFilter + " match" : info.lab}</div>
        `;
      } else {
        btn.className = "svb-bay-card svb-bay-card--bonus";
        btn.dataset.bonusVariant = bonusVariant;
        const bonusTitle = bonusVariant === "T3-B"
          ? "Add 6th Piece · Unlock 10% Routine Saving"
          : "+$0 Privilege · New-Arrival Tasting Slot";
        const bonusSub = bonusVariant === "T3-B"
          ? "Pre-discount >= $130 unlocks Free US Air Express DDP"
          : "Complimentary single-pack taster · $0 extra parcel shipping";
        btn.innerHTML = `
          <span class="svb-bay-slot-num">BAY 06 · DYNAMIC ${bonusVariant === "T3-B" ? "UPGRADE" : "BONUS"}</span>
          <div class="svb-bay-title">${bonusTitle}</div>
          <div class="svb-bay-sub">${bonusSub}</div>
        `;
      }

      btn.addEventListener("click", () => selectBay(idx));
      grid.appendChild(btn);
    });
  }

  function selectBay(idx) {
    g0State.activeBayIndex = (idx + 6) % 6;
    const sku = currentSkus[g0State.activeBayIndex];
    const info = sku ? skuMap[sku] : null;
    const g0Text = document.getElementById("svb-g0-text");
    const skuTag = document.getElementById("svb-arrives-sku-tag");
    const leftPane = document.getElementById("svb-arrives-left");
    const rightPane = document.getElementById("svb-arrives-right");

    skuTag.textContent = `BAY 0${g0State.activeBayIndex + 1}${sku ? " · " + sku : " · BONUS"}`;
    if (info) {
      g0Text.textContent = `${sku} · ${info.lab} · Ships in One DDP Parcel`;
      leftPane.textContent = `${info.title}: Workshop factory-sealed primary pouch/vessel preserved intact.`;
      rightPane.textContent = `Dongguan CNAS/ISO check + English nutrition/allergen over-sticker (${mkt.currency} DDP cleared).`;
    } else {
      g0Text.textContent = `Bay 06 Bonus/Upgrade Slot · $0 marginal parcel shipping weight buffer`;
      leftPane.textContent = `5.5g–15g single-serve workshop tasting sachet nestled in warm-paper Bay 06.`;
      rightPane.textContent = `Full English ingredient & allergen compliance sticker applied prior to DDP seal.`;
    }

    g0State.eventsEmitted.push({ type: "sv:bundle:focus_bay", bayIndex: g0State.activeBayIndex, skuId: sku, llmCalls: 0 });
    window.dispatchEvent(new CustomEvent("sv:bundle:state_snapshot", {
      detail: { activeBayIndex: g0State.activeBayIndex, skuId: sku, llmCallsCount: g0State.llmCallsCount }
    }));
    renderBayCards();
  }

  // Diet filter pills
  document.querySelectorAll(".svb-diet-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      const d = pill.dataset.diet;
      g0State.activeDietFilter = g0State.activeDietFilter === d ? null : d;
      document.querySelectorAll(".svb-diet-pill").forEach((p) => {
        p.setAttribute("aria-pressed", p.dataset.diet === g0State.activeDietFilter ? "true" : "false");
      });
      renderBayCards();
    });
  });

  // 3x2 Keyboard Navigation: Arrow keys wraparound, Home, End, Esc focus return
  let lastTriggerButtonId = "svb-card-bay-1";
  document.addEventListener("keydown", (ev) => {
    const cur = g0State.activeBayIndex;
    if (ev.key === "ArrowRight") { ev.preventDefault(); selectBay((cur + 1) % 6); }
    else if (ev.key === "ArrowLeft") { ev.preventDefault(); selectBay((cur + 5) % 6); }
    else if (ev.key === "ArrowDown" || ev.key === "ArrowUp") { ev.preventDefault(); selectBay((cur + 3) % 6); }
    else if (ev.key === "Home") { ev.preventDefault(); selectBay(0); }
    else if (ev.key === "End") { ev.preventDefault(); selectBay(5); }
    else if (ev.key === "Escape") {
      ev.preventDefault();
      const btn = document.getElementById(lastTriggerButtonId);
      if (btn) btn.focus();
      g0State.eventsEmitted.push({ type: "sv:bundle:demote_esc_focus", restoredId: lastTriggerButtonId });
    }
  });

  selectBay(0);

  window.SVBundleBTrial = {
    handle,
    g0State,
    mountBundleBStage,
    selectBay,
    setTriggerId: (id) => { lastTriggerButtonId = id; },
    dragOutRemoveBay: async (bayIdx) => {
      const zone = document.getElementById("svb-dont-want-zone");
      zone.dataset.active = "true";
      const res = await handle.triggerSlotActionWithClosedLidGuard(bayIdx, null, "remove");
      currentSkus[bayIdx] = null;
      renderBayCards();
      zone.dataset.active = "false";
      return res;
    },
    runPromoteCrossfade: async (coldWebpUrl) => {
      const overlay = document.getElementById("svb-cold-overlay");
      const img = document.getElementById("svb-cold-overlay-img");
      img.src = coldWebpUrl;
      await img.decode().catch(() => {});
      overlay.hidden = false;
      const instant = isMotionOff();
      overlay.dataset.instant = instant ? "true" : "false";
      overlay.style.opacity = "1";
      const t0 = performance.now();
      if (instant) {
        overlay.style.opacity = "0";
        overlay.hidden = true;
        return { s1ArmMs: 0, s2CrossfadeMs: 0, motionOffSnap: true };
      }
      await new Promise((r) => setTimeout(r, 48)); // S1 <= 80ms arm
      const s1Ms = performance.now() - t0;
      const tCross = performance.now();
      overlay.style.opacity = "0";
      await new Promise((r) => setTimeout(r, 245)); // S2 240ms crossfade
      overlay.hidden = true;
      return { s1ArmMs: +s1Ms.toFixed(1), s2CrossfadeMs: +(performance.now() - tCross).toFixed(1), motionOffSnap: false };
    }
  };
}

window.SVBundleBEngine = { mountBundleBStage, criticalDamping, slotAddCurveY };
bootInteractiveHost();
