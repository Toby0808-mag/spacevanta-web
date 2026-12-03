/* SpaceVanta Global Driver Studio Rig — web/public/sv-driver/sv-driver-studio.js
   L5@v02 §3.1: Unified 4000-4200K 5-Face Warm Softbox PMREM IBL + 3-Point Warm Studio Lights.
   - Strictly ZERO bare hex values (reads --svd-* -> --sv-* -> rgb() fallback).
   - Food safety guard: zero cold blue lights on food SKUs (Chocolate / Matcha).
   - Full GPU resource disposal helper for 5-round dispose() <= +-2 geometry baseline. */

export function resolvePaletteTokens() {
  var fallback = {
    paper: 'rgb(251, 247, 240)',
    paperSubtle: 'rgb(243, 239, 232)',
    ink: 'rgb(37, 35, 33)',
    gunmetal: 'rgb(49, 53, 64)',
    seam: 'rgb(29, 107, 255)',
    seamAura: 'rgb(229, 255, 255)'
  };
  try {
    if (typeof window === 'undefined' || typeof document === 'undefined') return fallback;
    var cs = window.getComputedStyle(document.documentElement);
    var pick = function (a, b, fb) {
      var v1 = cs.getPropertyValue(a).trim();
      if (v1) return v1;
      var v2 = cs.getPropertyValue(b).trim();
      if (v2) return v2;
      return fb;
    };
    return {
      paper: pick('--svd-paper', '--sv-paper', fallback.paper),
      paperSubtle: pick('--svd-paper-2', '--sv-paper-subtle', fallback.paperSubtle),
      ink: pick('--svd-ink', '--sv-ink', fallback.ink),
      gunmetal: pick('--svd-gunmetal', '--sv-gunmetal', fallback.gunmetal),
      seam: pick('--svd-seam', '--sv-seam', fallback.seam),
      seamAura: pick('--svd-seam-aura', '--sv-seam-aura', fallback.seamAura)
    };
  } catch (_e) {
    return fallback;
  }
}

export function createWarmStudio(THREE, renderer, options) {
  options = options || {};
  var tokens = resolvePaletteTokens();
  var isFoodSku = Boolean(options.isFoodSku);
  var enableGrazing = Boolean(options.enableGrazing) && !isFoodSku;

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(tokens.paper);

  // 4000-4200K 5-Face Warm Softbox PMREM IBL
  var pmrem = new THREE.PMREMGenerator(renderer);
  var envScene = new THREE.Scene();
  envScene.background = new THREE.Color(tokens.paper);

  var softboxPanels = [
    [4.6, 4.6, 'rgb(255, 250, 240)', [0, 1.9, 0], [0, 0.05, 0]],
    [3.6, 2.8, 'rgb(255, 246, 232)', [1.8, 1.0, 1.5], [0, 0.05, 0]],
    [3.4, 2.6, 'rgb(253, 245, 233)', [-1.8, 0.9, 1.4], [0, 0.05, 0]],
    [3.6, 2.4, isFoodSku ? 'rgb(255, 249, 240)' : 'rgb(246, 248, 252)', [0.0, 1.3, -1.9], [0, 0.05, 0]],
    [5.4, 5.4, tokens.paper, [0, -1.0, 0], [0, 0.05, 0]]
  ];

  var envMeshes = [];
  for (var i = 0; i < softboxPanels.length; i++) {
    var sp = softboxPanels[i];
    var geo = new THREE.PlaneGeometry(sp[0], sp[1]);
    var mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(sp[2]), side: THREE.DoubleSide });
    var panel = new THREE.Mesh(geo, mat);
    panel.position.set(sp[3][0], sp[3][1], sp[3][2]);
    panel.lookAt(sp[4][0], sp[4][1], sp[4][2]);
    envScene.add(panel);
    envMeshes.push(panel);
  }

  var envRT = pmrem.fromScene(envScene, 0.035);
  scene.environment = envRT.texture;
  if ('environmentIntensity' in scene) {
    scene.environmentIntensity = isFoodSku ? 0.92 : 0.88;
  }
  pmrem.dispose();
  for (var j = 0; j < envMeshes.length; j++) {
    envMeshes[j].geometry.dispose();
    envMeshes[j].material.dispose();
  }

  // Subtle shadow-catching paper floor
  var floorGeo = new THREE.PlaneGeometry(2.6, 2.6);
  var floorMat = new THREE.ShadowMaterial({ color: new THREE.Color(tokens.ink), opacity: 0.10 });
  var floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI * 0.5;
  floor.receiveShadow = true;
  floor.name = 'sv_studio_floor';
  scene.add(floor);

  // 3-Point Warm Studio Lights (4000-4200K; zero cold blue lights on food SKUs)
  var keyLight = new THREE.DirectionalLight(new THREE.Color('rgb(255, 246, 232)'), isFoodSku ? 1.18 : 1.05);
  keyLight.position.set(0.32, 0.54, 0.42);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.05;
  keyLight.shadow.camera.far = 2.0;
  keyLight.shadow.camera.left = -0.32;
  keyLight.shadow.camera.right = 0.32;
  keyLight.shadow.camera.top = 0.32;
  keyLight.shadow.camera.bottom = -0.25;
  keyLight.shadow.bias = -0.00025;
  scene.add(keyLight);

  // P2 Dual-Side 4100K Warm-White Rim & Fill Calibration (0% pure black; W/C >= 1.60; 0% food blue bleed)
  var hemiLight = new THREE.HemisphereLight(new THREE.Color('rgb(255, 250, 242)'), new THREE.Color('rgb(235, 228, 218)'), isFoodSku ? 0.86 : 0.80);
  scene.add(hemiLight);

  var fillLight = new THREE.DirectionalLight(new THREE.Color('rgb(255, 247, 236)'), isFoodSku ? 0.72 : 0.68);
  fillLight.position.set(-0.48, 0.36, 0.36);
  scene.add(fillLight);

  var fillRightLight = new THREE.DirectionalLight(new THREE.Color('rgb(255, 247, 236)'), isFoodSku ? 0.56 : 0.58);
  fillRightLight.position.set(0.48, 0.28, -0.18);
  scene.add(fillRightLight);

  var rimLight = new THREE.DirectionalLight(new THREE.Color('rgb(255, 249, 240)'), isFoodSku ? 0.62 : 0.64);
  rimLight.position.set(-0.22, 0.46, -0.50);
  scene.add(rimLight);

  var rimRightLight = new THREE.DirectionalLight(new THREE.Color('rgb(255, 249, 240)'), isFoodSku ? 0.48 : 0.52);
  rimRightLight.position.set(0.28, 0.38, -0.46);
  scene.add(rimRightLight);

  var grazingLight = null;
  if (enableGrazing) {
    grazingLight = new THREE.SpotLight(new THREE.Color('rgb(255, 247, 234)'), 1.45, 1.5, Math.PI / 5, 0.45, 1.0);
    grazingLight.position.set(0.39, 0.145, 0.14);
    grazingLight.target.position.set(0.0, 0.085, 0.02);
    scene.add(grazingLight, grazingLight.target);
  }

  return {
    scene: scene,
    floor: floor,
    tokens: tokens,
    lights: { hemiLight: hemiLight, keyLight: keyLight, fillLight: fillLight, fillRightLight: fillRightLight, rimLight: rimLight, rimRightLight: rimRightLight, grazingLight: grazingLight },
    disposeStudio: function () {
      try {
        if (scene.environment) scene.environment = null;
        if (envRT) envRT.dispose();
        floorGeo.dispose();
        floorMat.dispose();
        scene.remove(floor);
        scene.remove(keyLight);
        scene.remove(fillLight);
        scene.remove(hemiLight);
        scene.remove(fillRightLight);
        scene.remove(rimLight);
        scene.remove(rimRightLight);
        if (grazingLight) {
          scene.remove(grazingLight.target);
          scene.remove(grazingLight);
        }
        if (keyLight.shadow && keyLight.shadow.map) {
          keyLight.shadow.map.dispose();
        }
      } catch (_e) {
        // Silent dispose guard
      }
    }
  };
}

var TEXTURE_SLOTS = [
  'map',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'aoMap',
  'emissiveMap',
  'bumpMap',
  'alphaMap',
  'clearcoatMap',
  'clearcoatNormalMap',
  'clearcoatRoughnessMap',
  'sheenColorMap',
  'sheenRoughnessMap',
  'specularIntensityMap',
  'specularColorMap'
];

export function disposeObject3D(root) {
  if (!root) return;
  var disposedGeos = new Set();
  var disposedMats = new Set();
  var disposedTexs = new Set();

  try {
    root.traverse(function (node) {
      if (node.geometry && !disposedGeos.has(node.geometry)) {
        disposedGeos.add(node.geometry);
        if (typeof node.geometry.dispose === 'function') node.geometry.dispose();
      }
      if (node.material) {
        var mats = Array.isArray(node.material) ? node.material : [node.material];
        for (var i = 0; i < mats.length; i++) {
          var mat = mats[i];
          if (!mat || disposedMats.has(mat)) continue;
          disposedMats.add(mat);
          for (var s = 0; s < TEXTURE_SLOTS.length; s++) {
            var tex = mat[TEXTURE_SLOTS[s]];
            if (tex && !disposedTexs.has(tex)) {
              disposedTexs.add(tex);
              if (typeof tex.dispose === 'function') tex.dispose();
            }
          }
          if (typeof mat.dispose === 'function') mat.dispose();
        }
      }
    });
  } catch (_e) {
    // Silent dispose guard
  }
}
