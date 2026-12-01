/**
 * SpaceVanta Bundle 3D Stage Engine (Series B · L5@v01 · Pure .glb Thin Shell)
 * - Series B L5@v01: geometry / 12 PBR material slots / empty-node anchors / 4 C1 clips live 100%
 *   inside Child_Tray_B.glb (LOD0) & Child_Tray_B_lod1.glb (LOD1). Zero procedural JS geometry.
 * - V1-T2 Responsive Shadow Split: Desktop >=768px -> T2-A (512px PCF soft shadow);
 *   Mobile <768px -> T2-B (baked warm-paper contact AO, shadowMap.enabled = false).
 * - P2 Critical Damping (zeta=1.0, omega=8.5, 0.000 deg overshoot) for 0<->12<->72 deg lid,
 *   and clip_slot_add/swap floor clamp y >= 0.0000mm.
 * - 4000-4200K 5-Face Softbox PMREMGenerator Studio IBL + 3-point warm lights (anti-black guarantee).
 */
import * as THREE from "three";
import {
  ANCHOR_COORDS,
  BAY_ORDER,
  C1_CLIPS,
  CAMERA_PRESETS,
  HOTSPOT_GROUPS,
  LID_SV_LOCK,
  MOTHER_ANCHORS,
  MOTHER_ID,
  P2_CRITICAL_DAMPING,
  VIEW_MODES,
  criticalDampingEase,
  getCameraPreset,
  getHotspotP1,
  lidForHotspot,
  nextBay,
  selectShadowProfile
} from "./motherRig.js";
import { BAY_ENVELOPE, autoFitExternalSkuToBay } from "./bayAutoMountAdapter.js";

/* Stage-only E0 paper tokens (--svd-* -> --sv-* -> PALETTE v1.2.1 sRGB fallback, never black). */
var STAGE_PALETTE_FALLBACK = {
  paper: "rgb(251, 247, 240)",
  paperSubtle: "rgb(243, 239, 232)"
};

function readCssToken(names, fallback) {
  try {
    if (typeof document !== "undefined" && typeof getComputedStyle === "function") {
      var cs = getComputedStyle(document.documentElement);
      for (var i = 0; i < names.length; i++) {
        var v = cs.getPropertyValue(names[i]);
        if (v && v.trim()) return v.trim();
      }
    }
  } catch (_e) {}
  return fallback;
}

function resolvePaletteTokens() {
  return {
    paper: readCssToken(["--svd-paper", "--sv-paper"], STAGE_PALETTE_FALLBACK.paper),
    paperSubtle: readCssToken(["--svd-paper-2", "--sv-paper-subtle"], STAGE_PALETTE_FALLBACK.paperSubtle)
  };
}

/* L5@v03 thin shell: invisible Bundle_MOTHER root (0 tris / 0 mats / 0 shadows) + anchor_A/B/C empties. */
function buildThinShell() {
  var root = new THREE.Group();
  root.name = "sv_bundle_stage_root";
  var motherRoot = new THREE.Group();
  motherRoot.name = MOTHER_ID;
  MOTHER_ANCHORS.forEach(function (id) {
    var a = new THREE.Object3D();
    a.name = id;
    var c = ANCHOR_COORDS[id];
    a.position.set(c[0], c[1], c[2]);
    motherRoot.add(a);
  });
  var rigOverlay = new THREE.Group();
  rigOverlay.name = "mother_rig_overlay";
  rigOverlay.visible = false;
  motherRoot.add(rigOverlay);
  root.add(motherRoot);
  return { root: root, motherRoot: motherRoot, rigOverlay: rigOverlay, motherMeshCount: 0 };
}

/* L5@v03 P1: padded world-space bay hit boxes (runtime only, nothing added to the GLB). */
function bayHitBoxes(root) {
  var t = getHotspotP1("HS_BAY_GRID");
  var out = [];
  if (!root || !t) return out;
  root.updateWorldMatrix(true, true);
  BAY_ORDER[0].concat(BAY_ORDER[1]).forEach(function (id, idx) {
    var n = root.getObjectByName(id);
    if (!n) return;
    var c = new THREE.Vector3();
    n.getWorldPosition(c);
    var h = new THREE.Vector3(t.bayHalfExtentM[0], t.bayHalfExtentM[1], t.bayHalfExtentM[2]).addScalar(t.hitPadM);
    out.push({ id: id, bayIndex: idx, box: new THREE.Box3(c.clone().sub(h), c.clone().add(h)) });
  });
  return out;
}

function pickBay(boxes, ray) {
  var best = null;
  var bd = Infinity;
  var p = new THREE.Vector3();
  boxes.forEach(function (b) {
    if (ray.intersectBox(b.box, p)) {
      var d = p.distanceTo(ray.origin);
      if (d < bd) { bd = d; best = b; }
    }
  });
  return best;
}

/* Screen footprint (CSS px) of a world box; used to assert >= 44px touch targets. */
function screenSizePx(box, camera, w, h) {
  var xs = [];
  var ys = [];
  [box.min.x, box.max.x].forEach(function (x) {
    [box.min.y, box.max.y].forEach(function (y) {
      [box.min.z, box.max.z].forEach(function (z) {
        var v = new THREE.Vector3(x, y, z).project(camera);
        xs.push((v.x + 1) / 2 * w);
        ys.push((1 - v.y) / 2 * h);
      });
    });
  });
  var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
  var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
  return { w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

function isReducedMotion() {
  if (typeof document !== "undefined" && document.documentElement) {
    if (document.documentElement.getAttribute("data-sv-motion") === "off") return true;
  }
  if (typeof window !== "undefined") {
    if (window.SpaceVanta && window.SpaceVanta.flags && window.SpaceVanta.flags.isMotionOff()) return true;
    try {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
    } catch (_e) {}
  }
  return false;
}

function isMobileViewport() {
  if (typeof window === "undefined") return false;
  return (window.innerWidth || 1280) <= 767;
}

function easeOutCubic(t) {
  var inv = 1 - Math.max(0, Math.min(1, t));
  return 1 - inv * inv * inv;
}

/**
 * L5@v02 §3.3: Procedural 4000-4200K 5-Face Softbox Studio IBL via PMREMGenerator.
 * Guarantees satin brushed metal (gunmetal/slate/steel/pewter) & bright silver SV
 * never reflect pure black, maintaining W/C >= 1.60.
 */
function createFiveFaceSoftboxEnv(renderer, p) {
  var pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  var envScene = new THREE.Scene();
  envScene.background = new THREE.Color(p.paper);

  // Face 1 (+Y): Overhead 4100K main softbox
  var topFace = new THREE.Mesh(
    new THREE.PlaneGeometry(4.0, 4.0),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("rgb(255, 250, 240)"), side: THREE.DoubleSide })
  );
  topFace.position.set(0, 1.8, 0);
  topFace.rotation.x = Math.PI * 0.5;
  envScene.add(topFace);

  // Face 2 (+X/+Z): Front-right 4050K warm key softbox
  var keyFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 2.4),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("rgb(255, 245, 230)"), side: THREE.DoubleSide })
  );
  keyFace.position.set(1.8, 0.85, 1.4);
  keyFace.lookAt(0, 0.03, 0);
  envScene.add(keyFace);

  // Face 3 (-X/+Z): Front-left 4150K fill softbox
  var fillFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 2.2),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("rgb(252, 244, 232)"), side: THREE.DoubleSide })
  );
  fillFace.position.set(-1.7, 0.75, 1.2);
  fillFace.lookAt(0, 0.03, 0);
  envScene.add(fillFace);

  // Face 4 (-Z/+Y): Rear-top 4200K neutral-warm rim softbox for brushed edge separation
  var rimFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 2.0),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("rgb(245, 247, 250)"), side: THREE.DoubleSide })
  );
  rimFace.position.set(0.0, 1.1, -1.8);
  rimFace.lookAt(0, 0.03, 0);
  envScene.add(rimFace);

  // Face 5 (-Y): Warm paper bounce floor (--svd-paper)
  var bounceFace = new THREE.Mesh(
    new THREE.PlaneGeometry(5.0, 5.0),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(p.paper), side: THREE.DoubleSide })
  );
  bounceFace.position.set(0, -1.1, 0);
  bounceFace.rotation.x = -Math.PI * 0.5;
  envScene.add(bounceFace);

  var rt = pmrem.fromScene(envScene, 0.035);
  envScene.traverse(function (obj) {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      obj.material.dispose();
    }
  });
  pmrem.dispose();
  return rt;
}

function createBundleScene(canvas, config, initialPresetName, extras) {
  var cfg = config || {};
  var ext = extras || {};
  var tStart = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
  var p = resolvePaletteTokens();
  var viewMode = ext.viewMode || VIEW_MODES.STANDALONE;
  var shadowProfile = ext.shadowProfile || selectShadowProfile(ext.viewportWidth);

  var baselineGeometries = 0;
  var renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min((typeof window !== "undefined" && window.devicePixelRatio) || 1, 2));
  renderer.shadowMap.enabled = Boolean(shadowProfile.shadowMapEnabled);
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(p.paper);
  scene.fog = new THREE.FogExp2(new THREE.Color(p.paper).getHex(), 0.22);

  var envTarget = createFiveFaceSoftboxEnv(renderer, p);
  scene.environment = envTarget.texture;
  if ("environmentIntensity" in scene) {
    scene.environmentIntensity = 0.96;
  }
  baselineGeometries = renderer.info.memory.geometries;

  var activePreset = initialPresetName || "tray_view";
  var mobileFlag = shadowProfile.id === "T2-B" || isMobileViewport();
  var initCamSpec = getCameraPreset(activePreset, mobileFlag);

  var cam = new THREE.PerspectiveCamera(initCamSpec.fov, 1, 0.01, 12);
  var camPos = new THREE.Vector3(initCamSpec.position[0], initCamSpec.position[1], initCamSpec.position[2]);
  var camTarget = new THREE.Vector3(initCamSpec.target[0], initCamSpec.target[1], initCamSpec.target[2]);
  var spherical = new THREE.Spherical().setFromVector3(camPos.clone().sub(camTarget));

  function syncCameraFromSpherical() {
    spherical.phi = Math.max(0.18, Math.min(Math.PI * 0.5 - 0.06, spherical.phi));
    spherical.radius = Math.max(0.16, Math.min(1.15, spherical.radius));
    var nextPos = new THREE.Vector3().setFromSpherical(spherical).add(camTarget);
    cam.position.copy(nextPos);
    cam.lookAt(camTarget);
  }
  cam.position.copy(camPos);
  cam.lookAt(camTarget);

  // 3-Point Warm Studio Lighting (4000-4200K) + Hemisphere Warm Paper Bounce
  scene.add(new THREE.HemisphereLight(new THREE.Color("rgb(255, 251, 243)"), new THREE.Color(p.paperSubtle), 0.82));

  var keyLight = new THREE.DirectionalLight(new THREE.Color("rgb(255, 247, 234)"), 1.28);
  keyLight.position.set(0.42, 0.68, 0.38);
  keyLight.castShadow = Boolean(shadowProfile.shadowMapEnabled);
  var shadowRes = shadowProfile.shadowMapSize || 512;
  keyLight.shadow.mapSize.set(shadowRes, shadowRes);
  keyLight.shadow.camera.near = 0.05;
  keyLight.shadow.camera.far = 2.5;
  keyLight.shadow.camera.left = -0.32;
  keyLight.shadow.camera.right = 0.32;
  keyLight.shadow.camera.top = 0.32;
  keyLight.shadow.camera.bottom = -0.32;
  keyLight.shadow.bias = -0.0004;
  scene.add(keyLight);

  if (shadowProfile.bakedContactAo) {
    // V1-T2 Mobile <768px T2-B: warm-paper baked contact AO disc (0 real-time shadow pass overhead)
    var aoPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.25),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(p.paperSubtle),
        transparent: true,
        opacity: 0.42,
        depthWrite: false
      })
    );
    aoPlane.name = "sv_t2b_baked_contact_ao";
    aoPlane.rotation.x = -Math.PI * 0.5;
    aoPlane.position.y = 0.0001;
    scene.add(aoPlane);
  }

  var fillLight = new THREE.DirectionalLight(new THREE.Color(p.paper), 0.62);
  fillLight.position.set(-0.38, 0.36, 0.24);
  scene.add(fillLight);

  var rimLight = new THREE.DirectionalLight(new THREE.Color("rgb(244, 247, 252)"), 0.54);
  rimLight.position.set(-0.12, 0.48, -0.44);
  scene.add(rimLight);

  // L5@v03 pure .glb thin shell: invisible Mother (0 tris) + Child_Tray.glb. No GLB -> no stage
  // (the driver falls back to the local V-P5 poster; zero procedural JS geometry).
  if (!ext.glbRoot) {
    envTarget.dispose();
    renderer.dispose();
    throw new Error("glb_required_thin_shell");
  }
  var built = buildThinShell();
  scene.add(built.root);

  var geoSource = "pure_glb_thin_shell";
  ext.glbRoot.name = "Child_Tray_GLB";
  built.motherRoot.add(ext.glbRoot);

  // Warm paper shadow-catcher ground disc (--svd-paper, never black)
  var floorGeo = new THREE.CircleGeometry(0.46, 56);
  var floorMat = new THREE.MeshStandardMaterial({
    name: "warm_paper_floor_mat",
    color: new THREE.Color(p.paper),
    metalness: 0.0,
    roughness: 0.94
  });
  var floor = new THREE.Mesh(floorGeo, floorMat);
  floor.name = "warm_paper_floor";
  floor.rotation.x = -Math.PI * 0.5;
  floor.position.y = -0.0002;
  floor.receiveShadow = true;
  scene.add(floor);

  function getActiveTrayRoot() {
    return ext.glbRoot;
  }

  function getHingeNode() {
    return getActiveTrayRoot().getObjectByName("lid_hinge") || null;
  }

  function resolveBayNodes() {
    var r = getActiveTrayRoot();
    var out = [];
    for (var i = 1; i <= 6; i++) {
      out.push(r.getObjectByName("bay_" + i) || null);
    }
    return out;
  }

  var bayMountReports = [null, null, null, null, null, null];

  /* Bay items: reuse the matching mproto_<sku> node embedded in Child_Tray.glb (0 requests),
   * otherwise ask the driver's bounded loader (MODEL_MANIFEST.json key mapping).
   * Every mounted item passes through D3 autoFitExternalSkuToBay (center X/Z, bbox.min.y === 0,
   * 80x86x28.5mm envelope with 2.0mm safety margin). */
  function mountItem(mount, skuId, bayIndex) {
    var holder = new THREE.Group();
    holder.name = "bay_" + (bayIndex + 1) + "_item";
    holder.userData.bayIndex = bayIndex;
    holder.userData.skuId = skuId;
    mount.add(holder);
    var embedded = itemTemplates[skuId];
    if (embedded) {
      var fitEmb = autoFitExternalSkuToBay(embedded.clone(true), holder, BAY_ENVELOPE);
      bayMountReports[bayIndex] = {
        bay: "bay_" + (bayIndex + 1),
        skuId: skuId,
        source: "embedded_mproto",
        appliedScale: fitEmb.appliedScale,
        finalMinYMm: fitEmb.finalMinYMm,
        finalSizeMm: fitEmb.finalSizeMm,
        fitsEnvelope: fitEmb.fitsEnvelope
      };
    } else if (typeof ext.loadItem === "function") {
      Promise.resolve(ext.loadItem(skuId)).then(function (obj) {
        if (obj && !disposed && holder.parent) {
          var fitExt = autoFitExternalSkuToBay(obj, holder, BAY_ENVELOPE);
          bayMountReports[bayIndex] = {
            bay: "bay_" + (bayIndex + 1),
            skuId: skuId,
            source: "external_glb",
            appliedScale: fitExt.appliedScale,
            finalMinYMm: fitExt.finalMinYMm,
            finalSizeMm: fitExt.finalSizeMm,
            fitsEnvelope: fitExt.fitsEnvelope
          };
        }
      }).catch(function () {});
    }
    return holder;
  }

  function mountExternalBayObject(bayIndex, skuObj, meta) {
    var idx = typeof bayIndex === "number"
      ? bayIndex
      : (typeof bayIndex === "string" && /^bay_[1-6]$/.test(bayIndex) ? Number(bayIndex.slice(4)) - 1 : -1);
    var bayNodes = resolveBayNodes();
    var bay = idx >= 0 && idx < 6 ? bayNodes[idx] : null;
    if (!bay || !skuObj) return null;
    var mount = bay.getObjectByName("bay_" + (idx + 1) + "_item_mount") || bay;
    clearMountChildren(mount);
    var emptyLine = bay.getObjectByName("bay_" + (idx + 1) + "_empty_outline");
    if (emptyLine) emptyLine.visible = false;
    var holder = new THREE.Group();
    holder.name = "bay_" + (idx + 1) + "_item";
    holder.userData.bayIndex = idx;
    holder.userData.skuId = (meta && meta.skuId) || skuObj.name || ("bay_" + (idx + 1));
    if (meta) holder.userData.slot = Object.assign({ bayIndex: idx, slotId: "bay_" + (idx + 1) }, meta);
    mount.add(holder);
    var fit = autoFitExternalSkuToBay(skuObj, holder, BAY_ENVELOPE);
    bayMountReports[idx] = {
      bay: "bay_" + (idx + 1),
      skuId: holder.userData.skuId,
      source: "worker_feed_glb",
      appliedScale: fit.appliedScale,
      finalMinYMm: fit.finalMinYMm,
      finalSizeMm: fit.finalSizeMm,
      fitsEnvelope: fit.fitsEnvelope
    };
    return bayMountReports[idx];
  }

  var itemTemplates = {};
  resolveBayNodes().forEach(function (bay, idx) {
    if (!bay) return;
    var mount = bay.getObjectByName("bay_" + (idx + 1) + "_item_mount");
    if (!mount || !mount.children.length) return;
    var skuTag = null;
    mount.children.forEach(function (ch) {
      if (ch.name && ch.name.indexOf("mproto_") === 0) skuTag = ch.name.slice(7);
    });
    if (skuTag && !itemTemplates[skuTag]) {
      var tpl = new THREE.Group();
      tpl.name = "tpl_" + skuTag;
      mount.children.forEach(function (ch) {
        ch.traverse(function (m) { m.userData.svShared = true; });
        var cl = ch.clone(true);
        cl.traverse(function (m) { m.userData.svShared = true; });
        tpl.add(cl);
      });
      itemTemplates[skuTag] = tpl;
    }
  });
  ext.glbRoot.traverse(function (o) {
    if (o.name && o.name.indexOf("mproto_") === 0 && o.children.length > 0 && !itemTemplates[o.name.slice(7)]) {
      o.traverse(function (m) { m.userData.svShared = true; });
      var cTpl = o.clone(true);
      cTpl.traverse(function (m) { m.userData.svShared = true; });
      itemTemplates[o.name.slice(7)] = cTpl;
    }
  });

  // Lid & Camera Tween State
  var currentLidDeg = 0;
  var lidTween = null;
  var camTween = null;
  var slotTasks = [];
  var currentSlots = [null, null, null, null, null, null];
  var activeHotspotId = null;
  var activeBayIndex = -1;
  var onSlotSelect = typeof ext.onSlotSelect === "function" ? ext.onSlotSelect : null;
  var onTelemetry = typeof ext.onTelemetry === "function" ? ext.onTelemetry : null;

  function applyLidAngleImmediate(deg) {
    currentLidDeg = Math.max(0, Math.min(85, deg));
    var h = getHingeNode();
    if (h) {
      h.rotation.x = THREE.MathUtils.degToRad(-currentLidDeg);
    }
  }

  function startLidTween(targetDeg, durationMs, onDone) {
    var clamped = Math.max(0, Math.min(85, targetDeg));
    if (isReducedMotion() || durationMs <= 0 || Math.abs(clamped - currentLidDeg) < 0.2) {
      lidTween = null;
      applyLidAngleImmediate(clamped);
      if (typeof onDone === "function") onDone();
      return;
    }
    lidTween = {
      fromDeg: currentLidDeg,
      toDeg: clamped,
      startMs: performance.now(),
      durationMs: durationMs,
      onDone: onDone || null
    };
  }

  function startCameraPresetTween(presetName, customEaseMs) {
    activePreset = CAMERA_PRESETS[presetName] ? presetName : "tray_view";
    var spec = getCameraPreset(activePreset, isMobileViewport());
    var dur = isReducedMotion() ? 0 : (customEaseMs != null ? customEaseMs : CAMERA_PRESETS[activePreset].easeMs);

    if (dur <= 0) {
      camTween = null;
      camPos.set(spec.position[0], spec.position[1], spec.position[2]);
      camTarget.set(spec.target[0], spec.target[1], spec.target[2]);
      cam.fov = spec.fov;
      cam.position.copy(camPos);
      cam.lookAt(camTarget);
      cam.updateProjectionMatrix();
      spherical.setFromVector3(camPos.clone().sub(camTarget));
      return;
    }

    camTween = {
      fromPos: cam.position.clone(),
      toPos: new THREE.Vector3(spec.position[0], spec.position[1], spec.position[2]),
      fromTarget: camTarget.clone(),
      toTarget: new THREE.Vector3(spec.target[0], spec.target[1], spec.target[2]),
      fromFov: cam.fov,
      toFov: spec.fov,
      startMs: performance.now(),
      durationMs: dur
    };
  }

  function clearMountChildren(mountNode) {
    if (!mountNode) return;
    var copy = mountNode.children.slice();
    copy.forEach(function (ch) {
      mountNode.remove(ch);
      ch.traverse(function (o) {
        if (o instanceof THREE.Mesh && !o.userData.svShared) {
          if (o.geometry) o.geometry.dispose();
          if (Array.isArray(o.material)) o.material.forEach(function (m) { m.dispose(); });
          else if (o.material) o.material.dispose();
        }
      });
    });
  }

  function syncSlotsImmediate(slotsArray, highlightIdx) {
    var bayNodes = resolveBayNodes();
    activeBayIndex = highlightIdx != null ? highlightIdx : activeBayIndex;
    for (var i = 0; i < 6; i++) {
      var s = slotsArray && slotsArray[i] ? slotsArray[i] : null;
      currentSlots[i] = s ? Object.assign({}, s) : null;
      var bay = bayNodes[i];
      if (!bay) continue;

      var mount = bay.getObjectByName("bay_" + (i + 1) + "_item_mount") || bay;
      clearMountChildren(mount);

      var emptyLine = bay.getObjectByName("bay_" + (i + 1) + "_empty_outline");
      var collar = bay.getObjectByName("bay_" + (i + 1) + "_collar");
      if (collar && collar.material && "emissiveIntensity" in collar.material) {
        collar.material.emissiveIntensity = i === activeBayIndex ? 0.55 : 0.0;
      }

      if (s && s.skuId) {
        if (emptyLine) emptyLine.visible = false;
        var item = mountItem(mount, s.skuId, i);
        item.userData.slot = Object.assign({ bayIndex: i, slotId: "bay_" + (i + 1) }, s);
      } else if (emptyLine) {
        emptyLine.visible = true;
      }
    }
  }

  /**
   * L5@v02 §6.2: Execute one of the 4 C1 triggered clips:
   * - clip_lid_toggle (~400ms)
   * - clip_slot_add (~280ms)
   * - clip_slot_swap (~320ms)
   * - clip_slot_remove (~220ms)
   * Enforces mandatory closed-lid -> auto-open 72 deg anti-interpenetration linkage!
   */
  function playClip(clipId, payload) {
    var opts = payload || {};
    var motionOff = isReducedMotion();

    if (clipId === "clip_lid_toggle") {
      var nextDeg = opts.targetDeg != null
        ? opts.targetDeg
        : (currentLidDeg < 40 ? LID_SV_LOCK.openDeg : LID_SV_LOCK.closedDeg);
      startLidTween(nextDeg, motionOff ? 0 : C1_CLIPS.clip_lid_toggle.durationMs, opts.onDone);
      return { clipId: clipId, autoOpenedLid: false, targetLidDeg: nextDeg };
    }

    // Slot C1 clips: check mandatory anti-interpenetration auto-open to 72 deg!
    var needsAutoOpen = currentLidDeg < LID_SV_LOCK.openDeg - 1;
    var bayIdx = typeof opts.bayIndex === "number" ? Math.max(0, Math.min(5, opts.bayIndex)) : 0;
    var bayNodes = resolveBayNodes();
    var bay = bayNodes[bayIdx];

    function runSlotAnimation() {
      if (!bay) {
        if (opts.slots) syncSlotsImmediate(opts.slots, bayIdx);
        return;
      }
      var mount = bay.getObjectByName("bay_" + (bayIdx + 1) + "_item_mount") || bay;
      var collar = bay.getObjectByName("bay_" + (bayIdx + 1) + "_collar");
      var emptyLine = bay.getObjectByName("bay_" + (bayIdx + 1) + "_empty_outline");

      if (motionOff) {
        if (opts.slots) syncSlotsImmediate(opts.slots, bayIdx);
        return;
      }

      if (clipId === "clip_slot_add") {
        clearMountChildren(mount);
        if (emptyLine) emptyLine.visible = false;
        var skuAdd = (opts.skuId) || (opts.slots && opts.slots[bayIdx] && opts.slots[bayIdx].skuId) || "SV_MP_SKU_01_v01";
        var addMesh = mountItem(mount, skuAdd, bayIdx);
        addMesh.position.y = 0.036;
        addMesh.userData.slot = { bayIndex: bayIdx, slotId: "bay_" + (bayIdx + 1), skuId: skuAdd };
        currentSlots[bayIdx] = { skuId: skuAdd };
        slotTasks.push({
          type: "add",
          mesh: addMesh,
          collar: collar,
          startMs: performance.now(),
          durationMs: C1_CLIPS.clip_slot_add.durationMs
        });
      } else if (clipId === "clip_slot_swap") {
        var oldMesh = mount.children[0] || null;
        var skuNext = (opts.skuId) || (opts.slots && opts.slots[bayIdx] && opts.slots[bayIdx].skuId) || "SV_MP_SKU_02_v01";
        currentSlots[bayIdx] = { skuId: skuNext };
        slotTasks.push({
          type: "swap",
          mount: mount,
          oldMesh: oldMesh,
          swapped: false,
          nextSku: skuNext,
          bayIndex: bayIdx,
          collar: collar,
          emptyLine: emptyLine,
          startMs: performance.now(),
          durationMs: C1_CLIPS.clip_slot_swap.durationMs
        });
      } else if (clipId === "clip_slot_remove") {
        var remMesh = mount.children[0] || null;
        currentSlots[bayIdx] = null;
        if (!remMesh) {
          if (emptyLine) emptyLine.visible = true;
          return;
        }
        slotTasks.push({
          type: "remove",
          mount: mount,
          mesh: remMesh,
          emptyLine: emptyLine,
          startMs: performance.now(),
          durationMs: C1_CLIPS.clip_slot_remove.durationMs
        });
      }
    }

    if (needsAutoOpen) {
      if (motionOff) {
        applyLidAngleImmediate(LID_SV_LOCK.openDeg);
        runSlotAnimation();
      } else {
        startLidTween(LID_SV_LOCK.openDeg, C1_CLIPS.clip_lid_toggle.durationMs, runSlotAnimation);
      }
    } else {
      runSlotAnimation();
    }

    if (onTelemetry) {
      onTelemetry("sv_bundle_slot_edit", {
        op: clipId.replace("clip_slot_", ""),
        clipId: clipId,
        bayIndex: bayIdx,
        skuId: opts.skuId || "",
        autoOpenedLid: needsAutoOpen
      });
    }

    return {
      clipId: clipId,
      autoOpenedLid: needsAutoOpen,
      targetLidDeg: LID_SV_LOCK.openDeg
    };
  }

  /**
   * L5@v02 §6.2 & §6.3: Focus one of the 2 core hotspot groups:
   * - HS_SV_CREST: if lid open, auto-closes to 0 deg, eases camera to sv_crest (~70 deg oblique)
   * - HS_BAY_GRID: if lid closed, auto-opens to 72 deg, eases camera to bay_grid
   */
  function focusHotspot(hotspotId, subBayIdx) {
    if (!hotspotId || hotspotId === "tray_view") {
      activeHotspotId = null;
      startCameraPresetTween("tray_view");
      return { hotspotId: null, cameraPreset: "tray_view", lidDeg: currentLidDeg };
    }

    activeHotspotId = hotspotId;
    var link = lidForHotspot(hotspotId, currentLidDeg);
    if (hotspotId === "HS_SV_CREST") {
      // L5@v03 P1: open lid auto-closes to 0 deg first, then eases to the ~70 deg crest close-up
      if (link.autoClose) {
        startLidTween(link.targetDeg, C1_CLIPS.clip_lid_toggle.durationMs, function () {
          startCameraPresetTween("sv_crest");
        });
      } else {
        startCameraPresetTween("sv_crest");
      }
      if (onTelemetry) {
        onTelemetry("sv_bundle_hotspot_focus", {
          hotspotId: "HS_SV_CREST",
          bayIndex: -1,
          cameraPreset: "sv_crest",
          lidDeg: 0
        });
      }
      return { hotspotId: "HS_SV_CREST", cameraPreset: "sv_crest", lidDeg: 0 };
    }

    if (hotspotId === "HS_BAY_GRID") {
      var bIdx = typeof subBayIdx === "number" ? subBayIdx : (activeBayIndex >= 0 ? activeBayIndex : 0);
      activeBayIndex = bIdx;
      // L5@v03 P1: closed (0) / peek (12) lid auto-opens to 72 deg first, then focuses the bay
      if (link.autoOpen) {
        startLidTween(link.targetDeg, C1_CLIPS.clip_lid_toggle.durationMs, function () {
          startCameraPresetTween("bay_grid");
        });
      } else {
        startCameraPresetTween("bay_grid");
      }
      // Highlight selected bay collar
      var bays = resolveBayNodes();
      bays.forEach(function (b, idx) {
        var col = b.getObjectByName("bay_" + (idx + 1) + "_collar");
        if (col && col.material && "emissiveIntensity" in col.material) {
          col.material.emissiveIntensity = idx === bIdx ? 0.55 : 0.0;
        }
      });
      if (onTelemetry) {
        onTelemetry("sv_bundle_hotspot_focus", {
          hotspotId: "HS_BAY_GRID",
          bayIndex: bIdx,
          cameraPreset: "bay_grid",
          lidDeg: LID_SV_LOCK.openDeg
        });
      }
      return { hotspotId: "HS_BAY_GRID", bayIndex: bIdx, cameraPreset: "bay_grid", lidDeg: LID_SV_LOCK.openDeg };
    }

    return { hotspotId: hotspotId, cameraPreset: activePreset, lidDeg: currentLidDeg };
  }

  function getHotspotScreenCoords() {
    var rect = canvas.getBoundingClientRect();
    var w = rect.width || canvas.clientWidth || 640;
    var h = rect.height || canvas.clientHeight || 380;
    built.root.updateMatrixWorld(true);

    return HOTSPOT_GROUPS.map(function (hs) {
      var targetObj = getActiveTrayRoot().getObjectByName(hs.id);
      var wp = new THREE.Vector3();
      if (targetObj) {
        targetObj.getWorldPosition(wp);
      } else {
        wp.set(hs.anchorLocal[0], hs.anchorLocal[1], hs.anchorLocal[2]);
      }
      var proj = wp.clone().project(cam);
      return {
        id: hs.id,
        xPx: Math.round((proj.x * 0.5 + 0.5) * w),
        yPx: Math.round((-proj.y * 0.5 + 0.5) * h),
        active: activeHotspotId === hs.id
      };
    });
  }

  // Pointer Orbit + Bay Raycast Click
  var raycaster = new THREE.Raycaster();
  var pointer = new THREE.Vector2();
  var dragging = false;
  var moved = false;
  var lastX = 0;
  var lastY = 0;

  var onPointerDown = function (e) {
    dragging = true;
    moved = false;
    lastX = e.clientX;
    lastY = e.clientY;
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (_err) {}
    }
  };

  var onPointerMove = function (e) {
    if (!dragging) return;
    var dx = e.clientX - lastX;
    var dy = e.clientY - lastY;
    if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
    lastX = e.clientX;
    lastY = e.clientY;
    camTween = null;
    spherical.theta -= dx * 0.0065;
    spherical.phi -= dy * 0.005;
    syncCameraFromSpherical();
  };

  var onPointerUp = function (e) {
    if (!dragging) return;
    dragging = false;
    if (!moved) {
      var rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, cam);
        if (selectFromRay(raycaster.ray)) return;
        var hits = raycaster.intersectObjects(getActiveTrayRoot().children, true);
        for (var i = 0; i < hits.length; i++) {
          var cur = hits[i].object;
          while (cur) {
            if (cur.name === "svLogoGroup") {
              focusHotspot("HS_SV_CREST");
              return;
            }
            if (typeof cur.userData.bayIndex === "number") {
              var bIdx = cur.userData.bayIndex;
              focusHotspot("HS_BAY_GRID", bIdx);
              if (onSlotSelect) {
                onSlotSelect(Object.assign({ bayIndex: bIdx, slotId: "bay_" + (bIdx + 1) }, currentSlots[bIdx] || {}));
              }
              return;
            }
            cur = cur.parent;
          }
        }
      }
    }
  };

  /* ---- L5@v03 P1: padded picking, press feedback, keyboard grid, hints ---- */
  var pressTasks = [];

  function pressBay(bIdx) {
    var t = getHotspotP1("HS_BAY_GRID");
    var bay = resolveBayNodes()[bIdx];
    if (!bay || !t) return;
    var mount = bay.getObjectByName("bay_" + (bIdx + 1) + "_item_mount") || bay;
    if (mount.userData.svRestY == null) mount.userData.svRestY = mount.position.y;
    var off = isReducedMotion();
    pressTasks.push({ node: mount, lift: t.pressLiftM, startMs: null, peaked: false, releaseStartMs: 0,
      pressMs: off ? 0 : t.pressMs, releaseMs: off ? 0 : t.releaseMs });
  }

  function selectBay(bIdx) {
    pressBay(bIdx);
    var res = focusHotspot("HS_BAY_GRID", bIdx);
    if (onSlotSelect) {
      onSlotSelect(Object.assign({ bayIndex: bIdx, slotId: "bay_" + (bIdx + 1) }, currentSlots[bIdx] || {}));
    }
    return res;
  }

  function crestHit(ray) {
    var t = getHotspotP1("HS_SV_CREST");
    var logo = getActiveTrayRoot().getObjectByName("svLogoGroup") || getActiveTrayRoot().getObjectByName("HS_SV_CREST");
    if (!logo || !t) return false;
    var c = new THREE.Vector3();
    logo.getWorldPosition(c);
    return ray.distanceSqToPoint(c) <= t.hitRadiusM * t.hitRadiusM;
  }

  function selectFromRay(ray) {
    var lidOpen = currentLidDeg >= LID_SV_LOCK.openDeg - 1;
    var bayPick = pickBay(bayHitBoxes(getActiveTrayRoot()), ray);
    if (bayPick && (lidOpen || !crestHit(ray))) {
      selectBay(bayPick.bayIndex);
      return true;
    }
    if (crestHit(ray)) {
      focusHotspot("HS_SV_CREST");
      return true;
    }
    return false;
  }

  function handleKey(key) {
    var cur = "bay_" + ((activeBayIndex >= 0 ? activeBayIndex : 0) + 1);
    if (key === "ArrowRight" || key === "ArrowLeft" || key === "ArrowUp" || key === "ArrowDown" || key === "Home" || key === "End") {
      var nb = activeBayIndex < 0 ? "bay_1" : nextBay(cur, key);
      return focusHotspot("HS_BAY_GRID", Number(nb.slice(4)) - 1);
    }
    if (key === "Enter" || key === " ") {
      return selectBay(activeBayIndex >= 0 ? activeBayIndex : 0);
    }
    if (key === "Escape") {
      return focusHotspot(null);
    }
    return null;
  }

  var onKeyDown = function (e) {
    var r = handleKey(e.key);
    if (r) e.preventDefault();
  };

  function getHint(hotspotId) {
    var t = getHotspotP1(hotspotId || activeHotspotId || "HS_BAY_GRID");
    return t ? { key: t.hintKey, en: t.hintEn } : null;
  }

  function getBayTouchTargets() {
    var rect = canvas.getBoundingClientRect();
    var w = rect.width || canvas.clientWidth || 640;
    var h = rect.height || canvas.clientHeight || 380;
    var min = (getHotspotP1("HS_BAY_GRID") || {}).minTouchPx || 44;
    return bayHitBoxes(getActiveTrayRoot()).map(function (b) {
      var sz = screenSizePx(b.box, cam, w, h);
      return { id: b.id, wPx: Math.round(sz.w), hPx: Math.round(sz.h), cx: Math.round(sz.cx), cy: Math.round(sz.cy),
        pass: sz.w >= min && sz.h >= min };
    });
  }

  var onWheel = function (e) {
    e.preventDefault();
    camTween = null;
    spherical.radius += e.deltaY * 0.00045;
    syncCameraFromSpherical();
  };

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("keydown", onKeyDown);
  if (!canvas.hasAttribute("tabindex")) canvas.setAttribute("tabindex", "0");

  var raf = 0;
  var paused = false;
  var disposed = false;
  var firstFrameEmitted = false;

  function stepAnimations(nowMs) {
    if (lidTween) {
      var lt = (nowMs - lidTween.startMs) / lidTween.durationMs;
      if (lt >= 1) {
        var doneCb = lidTween.onDone;
        var finalDeg = lidTween.toDeg;
        lidTween = null;
        applyLidAngleImmediate(finalDeg);
        if (typeof doneCb === "function") doneCb();
      } else {
        // P2 Critical Damping (zeta=1.0, omega=8.5): strictly monotonic, 0.000 deg overshoot
        var k = criticalDampingEase(lt);
        applyLidAngleImmediate(lidTween.fromDeg + (lidTween.toDeg - lidTween.fromDeg) * k);
      }
    }

    if (camTween) {
      var ct = (nowMs - camTween.startMs) / camTween.durationMs;
      if (ct >= 1) {
        cam.position.copy(camTween.toPos);
        camTarget.copy(camTween.toTarget);
        cam.fov = camTween.toFov;
        cam.lookAt(camTarget);
        cam.updateProjectionMatrix();
        spherical.setFromVector3(cam.position.clone().sub(camTarget));
        camTween = null;
      } else {
        var ck = easeOutCubic(ct);
        cam.position.lerpVectors(camTween.fromPos, camTween.toPos, ck);
        camTarget.lerpVectors(camTween.fromTarget, camTween.toTarget, ck);
        cam.fov = camTween.fromFov + (camTween.toFov - camTween.fromFov) * ck;
        cam.lookAt(camTarget);
        cam.updateProjectionMatrix();
        spherical.setFromVector3(cam.position.clone().sub(camTarget));
      }
    }

    for (var q = pressTasks.length - 1; q >= 0; q--) {
      var pt = pressTasks[q];
      var rest = pt.node.userData.svRestY || 0;
      if (pt.pressMs <= 0 && pt.releaseMs <= 0) {
        pt.node.position.y = rest;
        pressTasks.splice(q, 1);
        continue;
      }
      if (pt.startMs == null) pt.startMs = nowMs;
      var el = nowMs - pt.startMs;
      if (!pt.peaked) {
        if (el >= pt.pressMs) {
          pt.peaked = true;
          pt.releaseStartMs = nowMs;
          pt.node.position.y = rest + pt.lift;
        } else {
          pt.node.position.y = rest + pt.lift * easeOutCubic(el / pt.pressMs);
        }
      } else {
        var rel = nowMs - pt.releaseStartMs;
        if (rel >= pt.releaseMs) {
          pt.node.position.y = rest;
          pressTasks.splice(q, 1);
        } else {
          pt.node.position.y = rest + pt.lift * (1 - easeOutCubic(rel / pt.releaseMs));
        }
      }
    }

    for (var s = slotTasks.length - 1; s >= 0; s--) {
      var task = slotTasks[s];
      var pRatio = Math.min(1, (nowMs - task.startMs) / task.durationMs);
      if (task.type === "add") {
        // P2 settle: soft landing + 1.4mm positive micro-rebound, strictly clamped y >= 0.0000m
        var baseDrop = pRatio < 0.72
          ? 0.036 * (1 - criticalDampingEase(pRatio / 0.72))
          : 0.0014 * Math.sin(((pRatio - 0.72) / 0.28) * Math.PI);
        task.mesh.position.y = Math.max(0, baseDrop);
        if (task.collar && task.collar.material && "emissiveIntensity" in task.collar.material) {
          task.collar.material.emissiveIntensity = Math.sin(pRatio * Math.PI) * 0.85;
        }
        if (pRatio >= 1) {
          task.mesh.position.y = 0;
          slotTasks.splice(s, 1);
        }
      } else if (task.type === "swap") {
        // Staggered phase: 0..0.48 lift out oldMesh, 0.50 swap (0 interpenetration!), 0.50..1.0 drop in newMesh (y >= 0.0000m)
        if (pRatio < 0.5) {
          if (task.oldMesh) {
            task.oldMesh.position.y = Math.max(0, 0.034 * easeOutCubic(pRatio * 2));
          }
        } else {
          if (!task.swapped) {
            task.swapped = true;
            clearMountChildren(task.mount);
            if (task.emptyLine) task.emptyLine.visible = false;
            var incoming = mountItem(task.mount, task.nextSku, task.bayIndex);
            incoming.position.y = 0.034;
            task.newMesh = incoming;
          }
          if (task.newMesh) {
            task.newMesh.position.y = Math.max(0, 0.034 * (1 - criticalDampingEase((pRatio - 0.5) * 2)));
          }
        }
        if (pRatio >= 1) {
          if (task.newMesh) task.newMesh.position.y = 0;
          slotTasks.splice(s, 1);
        }
      } else if (task.type === "remove") {
        task.mesh.position.y = Math.max(0, 0.034 * easeOutCubic(pRatio));
        if (pRatio >= 1) {
          clearMountChildren(task.mount);
          if (task.emptyLine) task.emptyLine.visible = true;
          slotTasks.splice(s, 1);
        }
      }
    }
  }

  var resize = function () {
    if (disposed) return;
    var parent = canvas.parentElement;
    var w = Math.max(240, (parent && parent.clientWidth) || canvas.clientWidth || 640);
    var h = Math.max(300, (parent && parent.clientHeight) || Math.round(w * 0.62));
    canvas.style.width = "100%";
    canvas.style.height = h + "px";
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    renderer.render(scene, cam);
  };

  var loop = function (ts) {
    if (disposed || paused) return;
    var nowMs = ts || performance.now();
    stepAnimations(nowMs);
    renderer.render(scene, cam);
    if (!firstFrameEmitted) {
      firstFrameEmitted = true;
      var firstFrameMs = Math.round(nowMs - tStart);
      if (onTelemetry) {
        onTelemetry("sv_bundle_stage_ready", {
          geoSource: geoSource,
          viewMode: viewMode,
          shadowProfile: shadowProfile.id,
          firstFrameMs: firstFrameMs,
          modelTier: "r2",
          llmCallsCount: 0
        });
      }
    }
    raf = requestAnimationFrame(loop);
  };

  resize();
  loop(performance.now());

  return {
    canvas: canvas,
    geoSource: geoSource,
    viewMode: viewMode,
    shadowProfile: shadowProfile,
    motherMeshCount: built.motherMeshCount,
    baselineGeometries: baselineGeometries,
    memoryGeometries: function () { return renderer.info.memory.geometries; },
    getViewMode: function () { return viewMode; },
    getShadowProfile: function () { return shadowProfile; },
    getCriticalDampingParams: function () { return P2_CRITICAL_DAMPING; },
    getBoundSlots: function () { return currentSlots.slice(); },
    getLidOpenDeg: function () { return currentLidDeg; },
    getCameraState: function () {
      return {
        preset: activePreset,
        position: [
          Number(cam.position.x.toFixed(4)),
          Number(cam.position.y.toFixed(4)),
          Number(cam.position.z.toFixed(4))
        ],
        target: [
          Number(camTarget.x.toFixed(4)),
          Number(camTarget.y.toFixed(4)),
          Number(camTarget.z.toFixed(4))
        ],
        fov: Number(cam.fov.toFixed(2)),
        lidDeg: Number(currentLidDeg.toFixed(2)),
        activeHotspotId: activeHotspotId,
        activeBayIndex: activeBayIndex,
        viewMode: viewMode,
        shadowProfile: shadowProfile.id
      };
    },
    getSvCrestMetrics: function () {
      var logoNode = getActiveTrayRoot().getObjectByName("svLogoGroup");
      if (!logoNode) return null;
      var minX = Infinity, maxX = -Infinity;
      var minY = Infinity, maxY = -Infinity;
      var minZ = Infinity, maxZ = -Infinity;
      logoNode.updateMatrixWorld(true);
      var invLogo = logoNode.matrixWorld.clone().invert();
      logoNode.traverse(function (m) {
        if (m instanceof THREE.Mesh && m.geometry) {
          m.geometry.computeBoundingBox();
          var bb = m.geometry.boundingBox;
          if (bb) {
            var relMat = m.matrixWorld.clone().premultiply(invLogo);
            var localBb = bb.clone().applyMatrix4(relMat);
            if (localBb.min.x < minX) minX = localBb.min.x;
            if (localBb.max.x > maxX) maxX = localBb.max.x;
            if (localBb.min.y < minY) minY = localBb.min.y;
            if (localBb.max.y > maxY) maxY = localBb.max.y;
            if (localBb.min.z < minZ) minZ = localBb.min.z;
            if (localBb.max.z > maxZ) maxZ = localBb.max.z;
          }
        }
      });
      var wMm = (maxX - minX) * 1000;
      var hMm = (maxZ - minZ) * 1000;
      var tMm = (maxY - minY) * 1000;
      return {
        widthMm: Number(wMm.toFixed(1)),
        heightMm: Number(hMm.toFixed(1)),
        thicknessMm: Number(tMm.toFixed(2)),
        aspectRatio: Number((wMm / (hMm || 1)).toFixed(2)),
        logoLocalY: Number(logoNode.position.y.toFixed(4)),
        localBboxMinY: Number((minY === Infinity ? 0 : minY).toFixed(5)),
        hasPlinth: Boolean(getActiveTrayRoot().getObjectByName("svPlinth"))
      };
    },
    getMotherInspection: function () {
      var mNode = built.motherRoot;
      var directMeshes = 0;
      var directMaterials = 0;
      var directShadows = 0;
      var anchorsFound = [];
      mNode.children.forEach(function (ch) {
        if (ch instanceof THREE.Mesh) {
          directMeshes += 1;
          if (ch.material) directMaterials += 1;
          if (ch.castShadow || ch.receiveShadow) directShadows += 1;
        }
        if (ch.name.indexOf("anchor_") === 0) {
          anchorsFound.push({
            name: ch.name,
            hasRotor: Boolean(ch.getObjectByName("rotor") || ch.getObjectByName("Rotor"))
          });
        }
      });
      return {
        motherId: mNode.name,
        triangles: directMeshes,
        materials: directMaterials,
        shadows: directShadows,
        anchors: anchorsFound
      };
    },
    getHotspotScreenCoords: getHotspotScreenCoords,
    getBayTouchTargets: getBayTouchTargets,
    getBayLiftM: function (bIdx) {
      var bay = resolveBayNodes()[bIdx];
      var mount = bay && (bay.getObjectByName("bay_" + (bIdx + 1) + "_item_mount") || bay);
      if (!mount) return 0;
      return Number((mount.position.y - (mount.userData.svRestY != null ? mount.userData.svRestY : mount.position.y)).toFixed(5));
    },
    getHint: getHint,
    handleKey: handleKey,
    selectBay: selectBay,
    mountExternalBayObject: mountExternalBayObject,
    getBayMountReports: function () { return bayMountReports.slice(); },
    setCameraPreset: function (presetName, customEaseMs) {
      startCameraPresetTween(presetName, customEaseMs);
    },
    focusHotspot: focusHotspot,
    playClip: playClip,
    setLidOpenDeg: function (deg, animate) {
      if (animate) {
        playClip("clip_lid_toggle", { targetDeg: deg });
      } else {
        lidTween = null;
        applyLidAngleImmediate(deg);
      }
    },
    setSlots: function (slots, activeIdx, clipHint) {
      if (clipHint && clipHint.clipId) {
        playClip(clipHint.clipId, {
          bayIndex: clipHint.bayIndex,
          skuId: clipHint.skuId,
          slots: slots
        });
        return;
      }
      syncSlotsImmediate(slots, activeIdx != null ? activeIdx : -1);
    },
    setMotherRigVisible: function (on) {
      built.rigOverlay.visible = Boolean(on);
    },
    refreshTokens: function () {
      var nextP = resolvePaletteTokens();
      scene.background = new THREE.Color(nextP.paper);
      if (scene.fog) scene.fog.color = new THREE.Color(nextP.paper);
      floorMat.color = new THREE.Color(nextP.paper);
    },
    pause: function () {
      paused = true;
      cancelAnimationFrame(raf);
    },
    resume: function () {
      if (disposed || !paused) return;
      paused = false;
      loop(performance.now());
    },
    resize: resize,
    dispose: function () {
      if (disposed) return { geometriesAfter: 0, baselineDelta: 0 };
      disposed = true;
      paused = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("keydown", onKeyDown);

      // 3-Part Explicit Dispose (L5@v01 §4 S5_COLD_PARK):
      // 1) Environment & Textures, 2) Geometries & Materials, 3) WebGLRenderer + context release
      envTarget.dispose();
      scene.environment = null;
      scene.traverse(function (obj) {
        if (obj.geometry && typeof obj.geometry.dispose === "function") {
          obj.geometry.dispose();
        }
        var mat = obj.material;
        if (Array.isArray(mat)) {
          mat.forEach(function (m) {
            if (m && m.map) m.map.dispose();
            if (m && typeof m.dispose === "function") m.dispose();
          });
        } else if (mat) {
          if (mat.map) mat.map.dispose();
          if (typeof mat.dispose === "function") mat.dispose();
        }
      });
      var geoAfter = renderer.info.memory.geometries;
      renderer.dispose();
      if (typeof renderer.forceContextLoss === "function") {
        try { renderer.forceContextLoss(); } catch (_e) {}
      }
      return {
        geometriesAfter: geoAfter,
        baselineDelta: Math.abs(geoAfter - baselineGeometries)
      };
    }
  };
}

function webglAvailable() {
  try {
    if (typeof document === "undefined") return false;
    var c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch (_e) {
    return false;
  }
}

export {
  BAY_ENVELOPE,
  autoFitExternalSkuToBay,
  createBundleScene,
  createFiveFaceSoftboxEnv,
  isMobileViewport,
  isReducedMotion,
  webglAvailable
};
