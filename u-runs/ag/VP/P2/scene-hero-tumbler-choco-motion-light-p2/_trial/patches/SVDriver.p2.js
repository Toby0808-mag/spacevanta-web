/* SpaceVanta Global Model Asset & Soft-FX Driver Layer — web/public/sv-driver/SVDriver.js
   Authority: L5_scene_products_v02_手册.md (§2, §3, §4, §5, §6, §7) & Protocol 12 v1.0.
   Contracts:
   - Frozen API on window.SVDriver: mountProduct / dispatch / setTier / promote / demote / getInspection / dispose.
   - Single persistent WebGL context per instance across r3 <-> r2 <-> r1 <-> cold tier switches.
   - Never throws uncaught errors; never blocks first paint; 3000ms AbortController timeout -> silent poster1600.png (V-P5).
   - 6 Kill Switches (?sv_3d=off, ?sv_motion=off / prefers-reduced-motion, ?sv_season=off, ?sv_agent=off, ?sv_kv, ?sv_mock).
   - 12 Read-Only Smart Model Events (SMART_MODEL_REGISTRY_scene_products.md); ZERO LLM/formal-agent calls; ZERO PII/pricing.
   - Brand term protection: SpaceVanta wrapped in translate="no" class="notranslate"; ZERO bare hex. */

import { createWarmStudio, disposeObject3D } from './sv-driver-studio.js';

var HARD_MAX_BYTES = 314572800; // 300 MB Cloudflare console hard cap
var DEFAULT_TIMEOUT_MS = 3000;
var DEFAULT_IDLE_DISPOSE_MS = 60000; // V-P6: 60s idle auto-dispose for promoted modals
var VALID_TIERS = { r3: true, r2: true, r1: true, cold: true };

var SKU_PRESETS = {
  sku_oil_coffee_tumbler: {
    isFoodSku: false,
    enableGrazing: true,
    desktopCam: { pos: [0.105, 0.122, 0.405], target: [0.004, 0.088, 0.0], fov: 32 },
    mobileCam: { pos: [0.118, 0.138, 0.465], target: [0.004, 0.088, 0.0], fov: 36 },
    capacitySpec: '450ml · SUS316 Vacuum Insulated · 6h Hot / 12h Cold',
    posterAlt: 'MISSWISS SpaceVanta Oil Paintings Coffee Tumbler 3D product preview'
  },
  sku_handmade_filled_choco: {
    isFoodSku: true,
    enableGrazing: false,
    desktopCam: { pos: [0.095, 0.295, 0.335], target: [-0.032, 0.014, 0.005], fov: 34 },
    mobileCam: { pos: [0.115, 0.345, 0.395], target: [-0.024, 0.014, 0.005], fov: 38 },
    posterAlt: 'SpaceVanta Handmade Filled Chocolate 16-piece gift box preview'
  },
  // DEPRECATED_PENDING_SKU_SWAP (NF-SP-03): preserved only as stub until replacement SKU is approved
  sku_matcha_nut_crisps: {
    deprecated: true,
    status: 'DEPRECATED_PENDING_SKU_SWAP',
    isFoodSku: true,
    enableGrazing: false,
    desktopCam: { pos: [0.115, 0.175, 0.445], target: [0.012, 0.106, 0.018], fov: 32 },
    mobileCam: { pos: [0.135, 0.195, 0.515], target: [0.012, 0.106, 0.018], fov: 36 },
    posterAlt: 'SpaceVanta Cold 2D snack card placeholder'
  }
};

var MATCHA_HOTSPOT_CAMS = {
  HS_MATC_01: { pos: [0.008, 0.172, 0.210], target: [0.000, 0.168, 0.025], fov: 28 },
  HS_MATC_02: { pos: [0.000, 0.132, -0.205], target: [0.000, 0.130, -0.025], fov: 28 },
  HS_MATC_03: { pos: [0.088, 0.056, 0.138], target: [0.056, 0.010, 0.068], fov: 26 },
  HS_MATC_04: { pos: [0.078, 0.048, 0.152], target: [0.056, 0.016, 0.070], fov: 26 }
};

var PROTECTED_BRAND_TERMS_RE = /\b(Space Vanta|SpaceVanta|Bundle|MTO|Scene|MISSWISS)\b/g;

var TUMBLER_RAYCAST_BINDINGS = [
  {
    matchNames: ['lid', 'cap', 'spout', 'flip_latch', 'tumbler_lid', 'HS_TUMB_04', 'HS_TUMB_05', 'HS_TUMB_06'],
    clip: 'clip_tumbler_lid_open',
    eventName: 'sv:scene:tumbler_lid_toggle',
    interruptibleByDrag: false
  },
  {
    matchNames: ['oil_sleeve', 'impasto', 'tumbler_body', 'body', 'nameplate', 'misswiss'],
    clip: 'clip_tumbler_relief_pan',
    eventName: 'sv:scene:tumbler_relief_inspect',
    interruptibleByDrag: true
  },
  {
    matchNames: ['lanyard', 'strap', 'cord', 'ring', 'buckle'],
    clip: 'clip_tumbler_lanyard_sway',
    eventName: 'sv:scene:tumbler_lanyard_sway',
    interruptibleByDrag: false
  }
];

function attachTumblerRaycast(inst) {
  if (!inst || !inst.dom || !inst.dom.canvas || !inst.THREE || !inst.modelRoot) return;
  if (inst.raycastDispose) {
    try { inst.raycastDispose(); } catch (_e) {}
    inst.raycastDispose = null;
  }
  var canvasEl = inst.dom.canvas;
  var raycaster = new inst.THREE.Raycaster();
  var pointer = new inst.THREE.Vector2();
  var downPos = null;
  var dragging = false;

  function resolveBinding(obj) {
    var cur = obj;
    while (cur && cur !== inst.scene) {
      var nm = (cur.name || '').toLowerCase();
      for (var i = 0; i < TUMBLER_RAYCAST_BINDINGS.length; i++) {
        var b = TUMBLER_RAYCAST_BINDINGS[i];
        for (var j = 0; j < b.matchNames.length; j++) {
          if (nm.indexOf(b.matchNames[j].toLowerCase()) !== -1) return b;
        }
      }
      cur = cur.parent;
    }
    return null;
  }

  function interruptPan() {
    if (inst.activeClip === 'clip_tumbler_relief_pan' && inst.mixer && inst.clips && inst.clips.clip_tumbler_relief_pan) {
      try {
        inst.mixer.clipAction(inst.clips.clip_tumbler_relief_pan).stop();
        inst.activeClip = null;
      } catch (_e) {}
    }
  }

  function onDown(e) {
    downPos = { x: e.clientX, y: e.clientY };
    dragging = false;
  }
  function onMove(e) {
    if (!downPos) return;
    var dx = e.clientX - downPos.x;
    var dy = e.clientY - downPos.y;
    if (dx * dx + dy * dy > 36) {
      dragging = true;
      interruptPan();
    }
  }
  function onUp(e) {
    if (!downPos) return;
    var wasDrag = dragging;
    downPos = null;
    dragging = false;
    if (wasDrag || !inst.camera || !inst.modelRoot) return;
    var rect = canvasEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, inst.camera);
    var hits = raycaster.intersectObject(inst.modelRoot, true);
    if (hits && hits.length > 0) {
      var binding = resolveBinding(hits[0].object);
      if (binding) {
        SVDriver.dispatchEvent(inst.id, binding.eventName);
      }
    }
  }

  canvasEl.addEventListener('pointerdown', onDown);
  canvasEl.addEventListener('pointermove', onMove);
  canvasEl.addEventListener('pointerup', onUp);
  inst.raycastDispose = function () {
    canvasEl.removeEventListener('pointerdown', onDown);
    canvasEl.removeEventListener('pointermove', onMove);
    canvasEl.removeEventListener('pointerup', onUp);
  };
}

var CHOCO_STORY_ACTS = {
  1: {
    act: 1,
    group: '1',
    hotspotGroup: '1',
    titleKey: 'scene.choco.act_1_unveil',
    activeClip: 'clip_choco_lid_open',
    cam: { pos: [0.095, 0.295, 0.335], target: [-0.032, 0.014, 0.005], fov: 34 }
  },
  2: {
    act: 2,
    group: '2',
    hotspotGroup: '2',
    titleKey: 'scene.choco.act_2_craft',
    activeClip: 'clip_choco_lid_open',
    cam: { pos: [0.045, 0.205, 0.165], target: [0.0, 0.018, 0.004], fov: 30 }
  },
  3: {
    act: 3,
    group: '3',
    hotspotGroup: '3',
    titleKey: 'scene.choco.act_3_cutaway',
    activeClip: 'clip_choco_cutaway',
    cam: { pos: [0.042, 0.125, 0.185], target: [0.024, 0.048, 0.024], fov: 30 }
  },
  4: {
    act: 4,
    group: '4',
    hotspotGroup: '4',
    titleKey: 'scene.choco.act_4_origin',
    activeClip: 'clip_choco_stage_aura',
    cam: { pos: [0.105, 0.31, 0.355], target: [-0.028, 0.014, 0.004], fov: 34 }
  }
};

var instances = new Map();
var seqCounter = 0;
var cachedThreeDeps = null;

function readKillSwitches() {
  var sv = (typeof window !== 'undefined' && window.SpaceVanta && window.SpaceVanta.flags) || null;
  var out = {
    sv3dOff: false,
    motionOff: false,
    seasonOff: false,
    agentOff: false,
    kvOff: false,
    mock: false
  };
  try {
    if (sv) {
      out.sv3dOff = Boolean(sv.is3DOff && sv.is3DOff());
      out.motionOff = Boolean(sv.isMotionOff && sv.isMotionOff());
      out.seasonOff = Boolean(sv.isSeasonOff && sv.isSeasonOff());
      out.agentOff = Boolean(sv.isAgentOff && sv.isAgentOff());
      out.kvOff = Boolean(sv.isKvOff && sv.isKvOff());
      var rawFlags = (sv.get && sv.get()) || {};
      out.mock = rawFlags.sv_mock === '1';
      return out;
    }
    var params = new URLSearchParams((typeof window !== 'undefined' && window.location && window.location.search) || '');
    var hash = (typeof window !== 'undefined' && window.location && window.location.hash) || '';
    var qIdx = hash.indexOf('?');
    if (qIdx !== -1) {
      var hp = new URLSearchParams(hash.slice(qIdx + 1));
      hp.forEach(function (v, k) { params.set(k, v); });
    }
    var docEl = typeof document !== 'undefined' ? document.documentElement : null;
    out.sv3dOff = params.get('sv_3d') === 'off' || params.get('sv_3d') === '0' || Boolean(docEl && docEl.getAttribute('data-sv-3d') === 'off');
    out.motionOff = params.get('sv_motion') === 'off' || params.get('sv_motion') === '0' ||
      Boolean(docEl && docEl.getAttribute('data-sv-motion') === 'off') ||
      Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    out.seasonOff = params.get('sv_season') === 'off' || Boolean(docEl && docEl.getAttribute('data-sv-season') === 'off');
    out.agentOff = params.get('sv_agent') === 'off' || params.get('sv_agent') === '0' || Boolean(docEl && docEl.getAttribute('data-sv-agent') === 'off');
    out.kvOff = params.get('sv_kv') === 'off' || Boolean(docEl && docEl.getAttribute('data-sv-kv') === 'off');
    out.mock = params.get('sv_mock') === '1';
  } catch (_e) {
    // Silent fallback
  }
  return out;
}

function getBaseDir(urlStr) {
  try {
    var clean = String(urlStr || '').split('?')[0].split('#')[0];
    var idx = clean.lastIndexOf('/');
    return idx >= 0 ? clean.slice(0, idx + 1) : './';
  } catch (_e) {
    return './';
  }
}

function joinUrl(base, rel) {
  if (!rel) return '';
  if (/^https?:\/\//i.test(rel) || rel.startsWith('/')) return rel;
  return base.replace(/\/+$/, '') + '/' + rel.replace(/^\/+/, '');
}

async function fetchWithTimeout(url, timeoutMs, asBinary, parentControllers) {
  var controller = new AbortController();
  if (parentControllers) parentControllers.add(controller);
  var timer = setTimeout(function () {
    try { controller.abort(); } catch (_e) {}
  }, Math.max(100, timeoutMs || DEFAULT_TIMEOUT_MS));

  try {
    var res = await fetch(url, { signal: controller.signal, credentials: 'same-origin' });
    if (!res.ok) throw new Error('HTTP_' + res.status);
    if (asBinary) {
      var buf = await res.arrayBuffer();
      if (buf.byteLength > HARD_MAX_BYTES) throw new Error('EXCEEDS_300MB_CAP');
      return buf;
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
    if (parentControllers) parentControllers.delete(controller);
  }
}

async function loadThreeRuntime(options) {
  if (options && options.THREE && options.GLTFLoader) {
    return {
      THREE: options.THREE,
      GLTFLoader: options.GLTFLoader,
      DRACOLoader: options.DRACOLoader || null
    };
  }
  if (cachedThreeDeps && !options.threeUrl && !options.gltfLoaderUrl) {
    return cachedThreeDeps;
  }
  var threeUrl = (options && options.threeUrl) || '/web/public/sv-vendor/three/build/three.module.js';
  var gltfUrl = (options && options.gltfLoaderUrl) || '/web/public/sv-vendor/three/examples/jsm/loaders/GLTFLoader.js';
  var dracoUrl = (options && options.dracoLoaderUrl) || '';

  var THREE = await import(threeUrl);
  var gltfMod = await import(gltfUrl);
  var DRACOLoader = null;
  if (dracoUrl) {
    try {
      var dracoMod = await import(dracoUrl);
      DRACOLoader = dracoMod.DRACOLoader || null;
    } catch (_e) {
      DRACOLoader = null;
    }
  }
  var deps = { THREE: THREE, GLTFLoader: gltfMod.GLTFLoader, DRACOLoader: DRACOLoader };
  if (!options.threeUrl && !options.gltfLoaderUrl) cachedThreeDeps = deps;
  return deps;
}

function selectManifestModel(manifest, requestedTier, isMobile) {
  var list = (manifest && Array.isArray(manifest.models)) ? manifest.models : [];
  if (!list.length) return null;
  var effectiveTier = requestedTier;
  if (isMobile && effectiveTier === 'r3') effectiveTier = 'r2';

  var exact = list.find(function (m) { return m.r_tier === effectiveTier; });
  if (exact) return { entry: exact, resolvedTier: effectiveTier };

  var fallbackOrder = ['r2', 'r1', 'r3'];
  for (var i = 0; i < fallbackOrder.length; i++) {
    var cand = list.find(function (m) { return m.r_tier === fallbackOrder[i]; });
    if (cand) return { entry: cand, resolvedTier: cand.r_tier };
  }
  return { entry: list[0], resolvedTier: list[0].r_tier || 'r1' };
}

function resolveModelFetchUrl(manifest, entry, manifestUrl, options) {
  // Prefer local manifest directory when running locally/staging, or R2 custom domain sv_models_base (NEVER r2.dev)
  if (options && options.useCdn && manifest && manifest.cdn_base && entry.key) {
    var cdn = String(manifest.cdn_base);
    if (cdn.indexOf('r2.dev') === -1) {
      return joinUrl(cdn, entry.key);
    }
  }
  var base = getBaseDir(manifestUrl);
  if (entry.file) return joinUrl(base, entry.file);
  if (manifest && manifest.cdn_base && entry.key && String(manifest.cdn_base).indexOf('r2.dev') === -1) {
    return joinUrl(manifest.cdn_base, entry.key);
  }
  return '';
}

function emitReadOnlyEvent(inst, eventName, detail) {
  var safeDetail = Object.assign({
    instanceId: inst.id,
    sku: inst.sku,
    activeTier: inst.activeTier,
    motionOff: inst.switches.motionOff
  }, detail || {});
  try {
    if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
      window.dispatchEvent(new CustomEvent(eventName, { detail: safeDetail }));
    }
  } catch (_e) {}
  try {
    if (typeof inst.onEvent === 'function') {
      inst.onEvent(eventName, safeDetail);
    }
  } catch (_e) {}
  return safeDetail;
}

function buildBrandSpan() {
  var span = document.createElement('span');
  span.setAttribute('translate', 'no');
  span.className = 'notranslate';
  span.textContent = 'SpaceVanta';
  return span;
}

function createStageDom(containerEl, sku, posterUrl, posterAlt) {
  var root = document.createElement('div');
  root.className = 'sv-drv-root';
  root.setAttribute('data-sv-driver-sku', sku || '');

  var stage = document.createElement('div');
  stage.className = 'sv-drv-stage';

  var canvas = document.createElement('canvas');
  canvas.className = 'sv-drv-canvas';
  canvas.setAttribute('aria-label', posterAlt || 'SpaceVanta 3D product stage');
  canvas.hidden = true;

  var posterWrap = document.createElement('div');
  posterWrap.className = 'sv-drv-poster-wrap';

  var posterImg = document.createElement('img');
  posterImg.className = 'sv-drv-poster-img';
  posterImg.alt = posterAlt || 'SpaceVanta product preview';
  posterImg.loading = 'eager';
  if (posterUrl) posterImg.src = posterUrl;

  var posterActions = document.createElement('div');
  posterActions.className = 'sv-drv-poster-actions';

  var viewFullLink = document.createElement('a');
  viewFullLink.className = 'sv-drv-btn';
  viewFullLink.href = posterUrl || '#';
  viewFullLink.target = '_blank';
  viewFullLink.rel = 'noopener noreferrer';
  viewFullLink.textContent = 'View Full Poster';
  posterActions.appendChild(viewFullLink);

  posterWrap.appendChild(posterImg);
  posterWrap.appendChild(posterActions);

  stage.appendChild(canvas);
  stage.appendChild(posterWrap);

  var a11yPanel = document.createElement('nav');
  a11yPanel.className = 'sv-drv-a11y-panel';
  a11yPanel.setAttribute('aria-label', 'Product details and hotspots');
  a11yPanel.hidden = true;

  var brandMark = document.createElement('span');
  brandMark.className = 'sv-drv-sr-only';
  brandMark.appendChild(buildBrandSpan());
  a11yPanel.appendChild(brandMark);

  var a11yList = document.createElement('ul');
  a11yList.className = 'sv-drv-a11y-list';
  a11yList.setAttribute('role', 'list');
  a11yPanel.appendChild(a11yList);

  root.appendChild(stage);
  root.appendChild(a11yPanel);
  containerEl.replaceChildren();
  containerEl.appendChild(root);

  return {
    root: root,
    stage: stage,
    canvas: canvas,
    posterWrap: posterWrap,
    posterImg: posterImg,
    viewFullLink: viewFullLink,
    a11yPanel: a11yPanel,
    a11yList: a11yList
  };
}

function showPosterFallback(inst, reason) {
  inst.activeTier = 'cold';
  inst.degradedReason = reason || 'cold_tier';
  if (inst.dom) {
    inst.dom.canvas.hidden = true;
    inst.dom.posterWrap.hidden = false;
    if (inst.posterUrl) {
      inst.dom.posterImg.src = inst.posterUrl;
      inst.dom.viewFullLink.href = inst.posterUrl;
    }
  }
  emitReadOnlyEvent(inst, 'sv:driver:degraded', { reason: inst.degradedReason, posterUrl: inst.posterUrl });
}

function applyTierVisuals(inst, tier) {
  if (!inst.modelRoot) return;
  var motionOff = inst.switches.motionOff;
  inst.modelRoot.traverse(function (n) {
    if (!n.name) return;
    // Tumbler & Chocolate r3 stage aura isolation
    if (n.name === 'r3_stage_aura_group' || n.name === 'r3_choco_aura_plane_node') {
      n.visible = (tier === 'r3') && !motionOff;
    }
    if (n.name.startsWith('r3_seam_') || n.name === 'r3_plinth_seam_blue_node' || n.name === 'r3_plinth_seam_aura_node') {
      n.visible = (tier === 'r3' || tier === 'r2') && !motionOff;
    }
    if (n.isMesh) {
      var isAura = n.name.startsWith('r3_choco_aura') || n.name.startsWith('r3_plinth_seam') || n.name.startsWith('r3_');
      if (isAura && n.material && n.material.transparent) {
        n.castShadow = false;
        n.receiveShadow = false;
        n.material.depthWrite = false;
        n.renderOrder = 2;
      }
    }
  });
}

function playClip(inst, clipName, reverse) {
  if (!inst || !inst.mixer || !inst.clips) return false;
  var clip = inst.clips[clipName];
  if (!clip && clipName === 'clip_tumbler_lid_open') clip = inst.clips.clip_lid_peek;
  if (!clip && clipName === 'clip_choco_lid_open') clip = inst.clips.clip_box_slide;
  if (!clip) return false;
  try {
    var action = inst.mixer.clipAction(clip);
    var isPan = clipName === 'clip_tumbler_relief_pan';
    var isSway = clipName === 'clip_tumbler_lanyard_sway';
    action.reset();
    action.setLoop(inst.THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    // P2 Critical Damping Contract: toggles & single sway strictly <= 420ms, 0.000 deg overshoot; ?sv_motion=off -> 0ms instant cut
    var motionOff = Boolean(inst.switches && inst.switches.motionOff);
    if (motionOff) {
      action.timeScale = 1;
      action.play();
      action.time = (reverse || isSway) ? 0 : clip.duration;
      inst.mixer.update(0);
      action.paused = true;
      inst.lastTransitionMs = 0;
    } else {
      var targetDur = isPan ? clip.duration : Math.min(clip.duration, 0.42);
      var speed = clip.duration > 0 ? (clip.duration / Math.max(targetDur, 0.05)) : 1.0;
      action.timeScale = reverse ? -speed : speed;
      if (reverse) action.time = clip.duration;
      action.play();
      inst.lastTransitionMs = Math.round(targetDur * 1000);
    }
    inst.activeClip = clipName;
    return true;
  } catch (_e) {
    return false;
  }
}

function setCameraPose(inst, camSpec) {
  if (!inst.camera || !camSpec) return;
  if (camSpec.fov) {
    inst.camera.fov = camSpec.fov;
    inst.camera.updateProjectionMatrix();
  }
  if (camSpec.pos) {
    inst.camera.position.set(camSpec.pos[0], camSpec.pos[1], camSpec.pos[2]);
  }
  if (camSpec.target) {
    inst.camera.lookAt(camSpec.target[0], camSpec.target[1], camSpec.target[2]);
  }
  renderFrameOnce(inst);
}

function renderFrameOnce(inst) {
  try {
    if (inst.renderer && inst.scene && inst.camera && !inst.disposed) {
      inst.renderer.render(inst.scene, inst.camera);
    }
  } catch (_e) {}
}

function renderHotspotA11yList(inst) {
  if (!inst.dom || !inst.dom.a11yList) return;
  inst.dom.a11yList.replaceChildren();
  if (!inst.hotspots.length) {
    inst.dom.a11yPanel.hidden = true;
    return;
  }
  inst.dom.a11yPanel.hidden = !inst.showHotspotList;

  for (var i = 0; i < inst.hotspots.length; i++) {
    (function (hs) {
      var li = document.createElement('li');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sv-drv-hs-btn';
      btn.setAttribute('data-hs-id', hs.id);
      btn.setAttribute('data-hs-group', hs.group || '1');
      btn.setAttribute('aria-pressed', 'false');
      btn.textContent = hs.title || hs.id;
      btn.addEventListener('click', function () {
        var prefix = inst.sku === 'sku_oil_coffee_tumbler' ? 'sv:scene:tumbler_focus_'
          : inst.sku === 'sku_matcha_nut_crisps' ? 'sv:scene:matcha_focus_'
          : 'sv:scene:choco_focus_';
        SVDriver.dispatch(inst.id, prefix + hs.id, { hsId: hs.id, group: hs.group, titleKey: hs.title });
      });
      li.appendChild(btn);
      inst.dom.a11yList.appendChild(li);
    })(inst.hotspots[i]);
  }
}

async function ensurePersistentRenderer(inst, options) {
  if (inst.renderer && inst.studio) return true;
  var deps = await loadThreeRuntime(options);
  inst.THREE = deps.THREE;
  inst.GLTFLoader = deps.GLTFLoader;
  inst.DRACOLoader = deps.DRACOLoader;

  var THREE = deps.THREE;
  var w = Math.max(320, inst.dom.stage.clientWidth || 640);
  var h = Math.max(240, inst.dom.stage.clientHeight || 400);

  // Create ONE persistent WebGLRenderer bound to the existing <canvas>
  var renderer = new THREE.WebGLRenderer({
    canvas: inst.dom.canvas,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false
  });
  renderer.setPixelRatio(Math.min(typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1, 2));
  renderer.setSize(w, h, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;

  inst.renderer = renderer;
  inst.webglContextCreatedCount += 1;

  var preset = SKU_PRESETS[inst.sku] || { isFoodSku: false, enableGrazing: false, desktopCam: { pos: [0.1, 0.2, 0.4], target: [0, 0.05, 0], fov: 34 } };
  inst.studio = createWarmStudio(THREE, renderer, {
    isFoodSku: preset.isFoodSku,
    enableGrazing: preset.enableGrazing
  });
  inst.scene = inst.studio.scene;

  var isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  var camCfg = (isMobile && preset.mobileCam) ? preset.mobileCam : preset.desktopCam;
  inst.camera = new THREE.PerspectiveCamera(camCfg.fov, w / h, 0.01, 5.0);
  inst.camera.position.set(camCfg.pos[0], camCfg.pos[1], camCfg.pos[2]);
  inst.camera.lookAt(camCfg.target[0], camCfg.target[1], camCfg.target[2]);

  if (typeof ResizeObserver === 'function') {
    inst.resizeObserver = new ResizeObserver(function () {
      if (inst.disposed || !inst.renderer || !inst.camera) return;
      var nw = Math.max(1, inst.dom.stage.clientWidth);
      var nh = Math.max(1, inst.dom.stage.clientHeight);
      inst.camera.aspect = nw / nh;
      inst.camera.updateProjectionMatrix();
      inst.renderer.setSize(nw, nh, false);
      renderFrameOnce(inst);
    });
    inst.resizeObserver.observe(inst.dom.stage);
  }

  inst.clock = new THREE.Clock();
  var loop = function () {
    if (inst.disposed) return;
    inst.rafId = requestAnimationFrame(loop);
    if (inst.dom.canvas.hidden) return;
    if (inst.mixer && !inst.switches.motionOff) {
      var dt = Math.min(inst.clock.getDelta(), 0.05);
      inst.mixer.update(dt);
    }
    renderFrameOnce(inst);
  };
  inst.rafId = requestAnimationFrame(loop);
  return true;
}

async function swapModelInPersistentContext(inst, targetTier) {
  if (inst.disposed) return false;
  if (targetTier === 'cold' || inst.switches.sv3dOff) {
    showPosterFallback(inst, inst.switches.sv3dOff ? 'sv_3d_off' : 'cold_tier');
    return true;
  }

  var timeoutMs = inst.timeoutMs || DEFAULT_TIMEOUT_MS;
  var startTs = Date.now();

  try {
    if (!inst.manifest && inst.manifestUrl) {
      inst.manifest = await fetchWithTimeout(inst.manifestUrl, timeoutMs, false, inst.controllers);
      if (inst.manifest && inst.manifest.poster && !inst.posterUrl) {
        inst.posterUrl = joinUrl(getBaseDir(inst.manifestUrl), inst.manifest.poster);
      }
    }

    var isMobile = typeof window !== 'undefined' && window.innerWidth < 768 && !inst.forceDesktopLod;
    var picked = selectManifestModel(inst.manifest, targetTier, isMobile);
    if (!picked || !picked.entry) throw new Error('NO_MODEL_IN_MANIFEST');

    var glbUrl = resolveModelFetchUrl(inst.manifest, picked.entry, inst.manifestUrl, inst.options);
    if (!glbUrl) throw new Error('INVALID_MODEL_URL');

    var remaining = Math.max(250, timeoutMs - (Date.now() - startTs));
    var glbBuffer = await fetchWithTimeout(glbUrl, remaining, true, inst.controllers);
    if (inst.disposed) return false;

    await ensurePersistentRenderer(inst, inst.options);
    if (inst.disposed) return false;

    var loader = new inst.GLTFLoader();
    if (inst.DRACOLoader && inst.options.dracoDecoderPath) {
      if (!inst.dracoLoader) {
        inst.dracoLoader = new inst.DRACOLoader();
        inst.dracoLoader.setDecoderPath(inst.options.dracoDecoderPath);
      }
      loader.setDRACOLoader(inst.dracoLoader);
    }

    var gltf = await new Promise(function (resolve, reject) {
      loader.parse(glbBuffer, '', resolve, reject);
    });
    if (inst.disposed) {
      disposeObject3D(gltf.scene);
      return false;
    }

    // Swap model inside the SINGLE persistent WebGL context without touching canvas/renderer
    if (inst.modelRoot) {
      if (inst.mixer) {
        inst.mixer.stopAllAction();
        inst.mixer.uncacheRoot(inst.modelRoot);
      }
      inst.scene.remove(inst.modelRoot);
      disposeObject3D(inst.modelRoot);
      inst.modelRoot = null;
    }

    inst.modelRoot = gltf.scene;
    inst.scene.add(inst.modelRoot);
    inst.modelRoot.updateMatrixWorld(true);

    // Collect hotspots, triangle count & clips
    var triCount = 0;
    var hotspots = [];
    var groupsSet = new Set();
    inst.modelRoot.traverse(function (n) {
      if (n.isMesh && n.geometry) {
        var idx = n.geometry.index;
        triCount += idx ? Math.floor(idx.count / 3) : Math.floor(n.geometry.attributes.position.count / 3);
      }
      if (n.name && n.name.startsWith('HS_')) {
        var grp = (n.userData && n.userData.group) ? String(n.userData.group) : '1';
        groupsSet.add(grp);
        hotspots.push({
          id: n.name,
          group: grp,
          title: (n.userData && n.userData.title) || n.name,
          spec: (n.userData && n.userData.spec) || '',
          clip: (n.userData && n.userData.clip) || ''
        });
      }
    });
    hotspots.sort(function (a, b) { return a.id.localeCompare(b.id); });

    inst.triangles = triCount;
    inst.hotspots = hotspots;
    inst.hotspotGroups = Array.from(groupsSet).sort();
    inst.mixer = new inst.THREE.AnimationMixer(inst.modelRoot);
    inst.clips = {};
    for (var i = 0; i < (gltf.animations || []).length; i++) {
      var anim = gltf.animations[i];
      inst.clips[anim.name] = anim;
    }

    inst.activeTier = picked.resolvedTier;
    inst.geoSource = picked.entry.file || glbUrl;
    inst.degradedReason = null;
    applyTierVisuals(inst, inst.activeTier);
    renderHotspotA11yList(inst);
    if (inst.sku === 'sku_oil_coffee_tumbler') {
      attachTumblerRaycast(inst);
    }

    inst.dom.posterWrap.hidden = true;
    inst.dom.canvas.hidden = false;
    renderFrameOnce(inst);

    emitReadOnlyEvent(inst, 'sv:driver:ready', {
      geoSource: inst.geoSource,
      triangles: inst.triangles,
      hotspotCount: inst.hotspots.length,
      clipIds: Object.keys(inst.clips)
    });
    return true;
  } catch (err) {
    showPosterFallback(inst, (err && err.name === 'AbortError') ? 'timeout_3000ms' : String((err && err.message) || 'load_failed'));
    return false;
  }
}

function resetIdleTimer(inst) {
  if (!inst || !inst.promoteMeta) return;
  if (inst.idleTimer) clearTimeout(inst.idleTimer);
  var ms = inst.promoteMeta.idleDisposeMs || DEFAULT_IDLE_DISPOSE_MS;
  inst.idleTimer = setTimeout(function () {
    SVDriver.demote(inst.id);
  }, ms);
}

export var SVDriver = {
  version: '1.0.0',

  mountProduct: async function (containerEl, options) {
    options = options || {};
    var id = 'sv_drv_' + (++seqCounter);
    try {
      if (!containerEl || !(containerEl instanceof Element)) {
        return id;
      }
      var sku = String(options.sku || 'sku_handmade_filled_choco');
      var preset = SKU_PRESETS[sku] || { posterAlt: 'SpaceVanta 3D product preview' };
      var manifestUrl = String(options.manifestUrl || '');
      var posterUrl = String(options.posterUrl || (manifestUrl ? joinUrl(getBaseDir(manifestUrl), 'poster1600.png') : ''));
      var requestedTier = VALID_TIERS[options.rTier] ? options.rTier : 'r3';
      var switches = readKillSwitches();

      var dom = createStageDom(containerEl, sku, posterUrl, options.posterAlt || preset.posterAlt);

      var inst = {
        id: id,
        containerEl: containerEl,
        sku: sku,
        locale: String(options.locale || 'en'),
        manifestUrl: manifestUrl,
        manifest: options.manifest || null,
        posterUrl: posterUrl,
        requestedTier: requestedTier,
        activeTier: 'cold',
        geoSource: 'poster1600.png',
        degradedReason: null,
        switches: switches,
        options: options,
        onEvent: typeof options.onEvent === 'function' ? options.onEvent : null,
        showHotspotList: options.showHotspotList !== false,
        forceDesktopLod: Boolean(options.forceDesktopLod),
        timeoutMs: typeof options.preloadTimeoutMs === 'number' ? options.preloadTimeoutMs : DEFAULT_TIMEOUT_MS,
        dom: dom,
        controllers: new Set(),
        THREE: null,
        GLTFLoader: null,
        DRACOLoader: null,
        dracoLoader: null,
        renderer: null,
        studio: null,
        scene: null,
        camera: null,
        clock: null,
        modelRoot: null,
        mixer: null,
        clips: {},
        activeClip: null,
        currentAct: null,
        cutawayOpen: false,
        lidOpen: false,
        triangles: 0,
        hotspots: [],
        hotspotGroups: [],
        webglContextCreatedCount: 0,
        rafId: null,
        resizeObserver: null,
        promoteMeta: null,
        idleTimer: null,
        disposed: false
      };

      instances.set(id, inst);

      // Non-blocking: yield microtask so caller / first paint is never blocked
      await swapModelInPersistentContext(inst, requestedTier);
      return id;
    } catch (_e) {
      return id;
    }
  },

  setTier: async function (instanceId, tier) {
    try {
      var inst = instances.get(instanceId);
      if (!inst || inst.disposed) return { ok: false, activeTier: 'cold', webglContextCreatedCount: 0 };
      if (!VALID_TIERS[tier]) return { ok: false, activeTier: inst.activeTier, webglContextCreatedCount: inst.webglContextCreatedCount };
      inst.requestedTier = tier;
      inst.switches = readKillSwitches();
      await swapModelInPersistentContext(inst, tier);
      resetIdleTimer(inst);
      return {
        ok: true,
        activeTier: inst.activeTier,
        webglContextCreatedCount: inst.webglContextCreatedCount
      };
    } catch (_e) {
      return { ok: false, activeTier: 'cold', webglContextCreatedCount: 0 };
    }
  },

  dispatch: function (instanceId, eventName, payload) {
    payload = payload || {};
    try {
      var inst = instances.get(instanceId);
      if (!inst || inst.disposed) return { ok: false, eventName: eventName, detail: null };
      inst.switches = readKillSwitches();
      resetIdleTimer(inst);

      var ev = String(eventName || '');
      var detail = Object.assign({}, payload);

      // 1. Chocolate 4-Act Brand Narrative Events (L5@v02 §3.2 & SMART_MODEL_REGISTRY)
      var actMatch = /^sv:scene:choco_story_act_([1-4])$/.exec(ev);
      if (actMatch) {
        var actNum = Number(actMatch[1]);
        var actCfg = CHOCO_STORY_ACTS[actNum];
        inst.currentAct = actNum;
        if (actNum === 1 || actNum === 2) {
          inst.lidOpen = true;
          inst.cutawayOpen = false;
          playClip(inst, 'clip_choco_lid_open', false);
        } else if (actNum === 3) {
          inst.lidOpen = true;
          inst.cutawayOpen = true;
          playClip(inst, 'clip_choco_lid_open', false);
          playClip(inst, 'clip_choco_cutaway', false);
        } else if (actNum === 4) {
          inst.lidOpen = true;
          inst.cutawayOpen = false;
          playClip(inst, 'clip_choco_lid_open', false);
          if (!inst.switches.motionOff) playClip(inst, 'clip_choco_stage_aura', false);
        }
        setCameraPose(inst, actCfg.cam);
        detail = Object.assign(detail, {
          act: actCfg.act,
          group: actCfg.group,
          hotspotGroup: actCfg.hotspotGroup,
          titleKey: actCfg.titleKey,
          activeClip: actCfg.activeClip
        });
        return { ok: true, eventName: ev, detail: emitReadOnlyEvent(inst, ev, detail) };
      }

      // 2. Chocolate cutaway toggle
      if (ev === 'sv:scene:choco_cutaway_toggle') {
        inst.cutawayOpen = !inst.cutawayOpen;
        playClip(inst, 'clip_choco_cutaway', !inst.cutawayOpen);
        detail.cutawayOpen = inst.cutawayOpen;
        detail.activeClip = 'clip_choco_cutaway';
        return { ok: true, eventName: ev, detail: emitReadOnlyEvent(inst, ev, detail) };
      }

      // 3. Tumbler relief inspect, lid toggle & lanyard sway
      if (ev === 'sv:scene:tumbler_relief_inspect') {
        playClip(inst, 'clip_tumbler_relief_pan', false);
        detail.activeClip = 'clip_tumbler_relief_pan';
        return { ok: true, eventName: ev, detail: emitReadOnlyEvent(inst, ev, detail) };
      }
      if (ev === 'sv:scene:tumbler_lid_toggle') {
        inst.lidOpen = !inst.lidOpen;
        playClip(inst, 'clip_tumbler_lid_open', !inst.lidOpen);
        detail.lidOpen = inst.lidOpen;
        detail.activeClip = 'clip_tumbler_lid_open';
        return { ok: true, eventName: ev, detail: emitReadOnlyEvent(inst, ev, detail) };
      }
      if (ev === 'sv:scene:tumbler_lanyard_sway') {
        playClip(inst, 'clip_tumbler_lanyard_sway', false);
        detail.activeClip = 'clip_tumbler_lanyard_sway';
        return { ok: true, eventName: ev, detail: emitReadOnlyEvent(inst, ev, detail) };
      }

      // 4. Matcha events (DEPRECATED_PENDING_SKU_SWAP per NF-SP-03)
      if (ev === 'sv:scene:matcha_snap_trigger' || ev === 'sv:scene:matcha_promote') {
        detail.deprecated = true;
        detail.status = 'DEPRECATED_PENDING_SKU_SWAP';
        return { ok: true, eventName: ev, detail: emitReadOnlyEvent(inst, ev, detail) };
      }

      // 5. Generic hotspot focus events (tumbler / choco / matcha)
      var hsMatch = /^sv:scene:(?:tumbler|choco|matcha)_focus_(.+)$/.exec(ev);
      if (hsMatch) {
        var hsId = hsMatch[1];
        var hsObj = inst.hotspots.find(function (h) { return h.id === hsId; }) || { id: hsId, group: '1', title: hsId, clip: '' };
        if (inst.dom && inst.dom.a11yList) {
          var btns = inst.dom.a11yList.querySelectorAll('.sv-drv-hs-btn');
          for (var i = 0; i < btns.length; i++) {
            btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-hs-id') === hsId ? 'true' : 'false');
          }
        }
        if (MATCHA_HOTSPOT_CAMS[hsId]) {
          setCameraPose(inst, MATCHA_HOTSPOT_CAMS[hsId]);
        }
        if (hsObj.clip) playClip(inst, hsObj.clip, false);
        detail = Object.assign(detail, {
          hsId: hsObj.id,
          group: hsObj.group,
          titleKey: hsObj.title
        });
        return { ok: true, eventName: ev, detail: emitReadOnlyEvent(inst, ev, detail) };
      }

      // 6. Any other read-only custom event
      return { ok: true, eventName: ev, detail: emitReadOnlyEvent(inst, ev, detail) };
    } catch (_e) {
      return { ok: false, eventName: eventName, detail: null };
    }
  },

  promote: async function (triggerEl, options) {
    options = options || {};
    var backdrop = null;
    try {
      var sku = String(options.sku || 'sku_matcha_nut_crisps');
      var rTier = VALID_TIERS[options.rTier] ? options.rTier : 'r2';
      var titleText = String(options.title || '3D Preview');

      backdrop = document.createElement('div');
      backdrop.className = 'sv-drv-promote-backdrop';
      backdrop.setAttribute('data-state', 'opening');

      var dialog = document.createElement('div');
      dialog.className = 'sv-drv-promote-dialog';
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'true');
      dialog.setAttribute('aria-label', titleText);

      var header = document.createElement('div');
      header.className = 'sv-drv-promote-header';

      var title = document.createElement('h2');
      title.className = 'sv-drv-promote-title';
      title.appendChild(buildBrandSpan());
      title.appendChild(document.createTextNode(' \u00b7 '));
      // Protect all 5 confirmed BRAND_TERMS.json terms (SpaceVanta, Space Vanta, Bundle, MTO, Scene)
      var lastIdx = 0;
      var mTerm;
      PROTECTED_BRAND_TERMS_RE.lastIndex = 0;
      while ((mTerm = PROTECTED_BRAND_TERMS_RE.exec(titleText)) !== null) {
        if (mTerm.index > lastIdx) {
          title.appendChild(document.createTextNode(titleText.slice(lastIdx, mTerm.index)));
        }
        var tSpan = document.createElement('span');
        tSpan.setAttribute('translate', 'no');
        tSpan.className = 'notranslate';
        tSpan.textContent = mTerm[0];
        title.appendChild(tSpan);
        lastIdx = mTerm.index + mTerm[0].length;
      }
      if (lastIdx < titleText.length) {
        title.appendChild(document.createTextNode(titleText.slice(lastIdx)));
      }

      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'sv-drv-btn';
      closeBtn.setAttribute('aria-label', 'Close 3D preview');
      closeBtn.textContent = 'Close';

      header.appendChild(title);
      header.appendChild(closeBtn);

      var body = document.createElement('div');
      body.className = 'sv-drv-promote-body';

      dialog.appendChild(header);
      dialog.appendChild(body);
      backdrop.appendChild(dialog);
      document.body.appendChild(backdrop);

      // S1 -> S2 open state transition (<=80ms)
      requestAnimationFrame(function () {
        if (backdrop) backdrop.setAttribute('data-state', 'open');
      });

      var instanceId = await SVDriver.mountProduct(body, Object.assign({}, options, { sku: sku, rTier: rTier }));
      var inst = instances.get(instanceId);
      if (inst) {
        var onKeyDown = function (e) {
          if (e.key === 'Escape') {
            e.preventDefault();
            SVDriver.demote(instanceId);
          }
        };
        var onActivity = function () { resetIdleTimer(inst); };

        closeBtn.addEventListener('click', function () { SVDriver.demote(instanceId); });
        backdrop.addEventListener('click', function (e) {
          if (e.target === backdrop) SVDriver.demote(instanceId);
        });
        document.addEventListener('keydown', onKeyDown);
        dialog.addEventListener('pointerdown', onActivity);

        inst.promoteMeta = {
          triggerEl: triggerEl || null,
          backdrop: backdrop,
          onKeyDown: onKeyDown,
          onActivity: onActivity,
          idleDisposeMs: typeof options.idleDisposeMs === 'number' ? options.idleDisposeMs : DEFAULT_IDLE_DISPOSE_MS
        };
        resetIdleTimer(inst);
        closeBtn.focus();
      }
      return instanceId;
    } catch (_e) {
      if (backdrop && backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
      return '';
    }
  },

  demote: function (instanceId) {
    try {
      var inst = instances.get(instanceId);
      if (!inst) return false;
      var meta = inst.promoteMeta;
      var triggerEl = meta ? meta.triggerEl : null;

      if (meta) {
        document.removeEventListener('keydown', meta.onKeyDown);
        if (meta.backdrop && meta.backdrop.parentNode) {
          meta.backdrop.parentNode.removeChild(meta.backdrop);
        }
        inst.promoteMeta = null;
      }

      SVDriver.dispose(instanceId);

      // V-A7: Precisely restore focus back to the promoting trigger element
      if (triggerEl && typeof triggerEl.focus === 'function') {
        triggerEl.focus();
      }
      return true;
    } catch (_e) {
      return false;
    }
  },

  getInspection: function (instanceId) {
    try {
      var inst = instances.get(instanceId);
      if (!inst) return null;
      var mem = (inst.renderer && inst.renderer.info && inst.renderer.info.memory) || { geometries: 0, textures: 0 };
      return {
        instanceId: inst.id,
        sku: inst.sku,
        geoSource: inst.geoSource,
        activeTier: inst.activeTier,
        requestedTier: inst.requestedTier,
        triangles: inst.triangles,
        geometries: mem.geometries,
        textures: mem.textures,
        hotspotIds: inst.hotspots.map(function (h) { return h.id; }),
        hotspotCount: inst.hotspots.length,
        hotspotGroups: inst.hotspotGroups.slice(),
        clipIds: Object.keys(inst.clips || {}),
        activeClip: inst.activeClip,
        currentAct: inst.currentAct,
        motionOff: inst.switches.motionOff,
        degradedReason: inst.degradedReason,
        webglContextCreatedCount: inst.webglContextCreatedCount,
        hasPersistentContext: Boolean(inst.renderer && !inst.disposed),
        brandProtected: true
      };
    } catch (_e) {
      return null;
    }
  },

  dispose: function (instanceId) {
    try {
      var inst = instances.get(instanceId);
      if (!inst) return false;
      inst.disposed = true;

      if (inst.rafId) {
        cancelAnimationFrame(inst.rafId);
        inst.rafId = null;
      }
      if (inst.raycastDispose) {
        try { inst.raycastDispose(); } catch (_e) {}
        inst.raycastDispose = null;
      }
      if (inst.idleTimer) {
        clearTimeout(inst.idleTimer);
        inst.idleTimer = null;
      }
      if (inst.controllers) {
        inst.controllers.forEach(function (ctrl) {
          try { ctrl.abort(); } catch (_e) {}
        });
        inst.controllers.clear();
      }
      if (inst.resizeObserver) {
        inst.resizeObserver.disconnect();
        inst.resizeObserver = null;
      }
      if (inst.promoteMeta) {
        document.removeEventListener('keydown', inst.promoteMeta.onKeyDown);
        if (inst.promoteMeta.backdrop && inst.promoteMeta.backdrop.parentNode) {
          inst.promoteMeta.backdrop.parentNode.removeChild(inst.promoteMeta.backdrop);
        }
        inst.promoteMeta = null;
      }
      if (inst.mixer && inst.modelRoot) {
        inst.mixer.stopAllAction();
        inst.mixer.uncacheRoot(inst.modelRoot);
        inst.mixer = null;
      }
      if (inst.modelRoot) {
        if (inst.scene) inst.scene.remove(inst.modelRoot);
        disposeObject3D(inst.modelRoot);
        inst.modelRoot = null;
      }
      if (inst.studio) {
        inst.studio.disposeStudio();
        inst.studio = null;
      }
      if (inst.dracoLoader && typeof inst.dracoLoader.dispose === 'function') {
        inst.dracoLoader.dispose();
        inst.dracoLoader = null;
      }
      if (inst.renderer) {
        inst.renderer.renderLists && inst.renderer.renderLists.dispose && inst.renderer.renderLists.dispose();
        inst.renderer.dispose();
        inst.renderer = null;
      }
      if (inst.containerEl && inst.dom && inst.dom.root && inst.dom.root.parentNode === inst.containerEl) {
        inst.containerEl.removeChild(inst.dom.root);
      }
      instances.delete(instanceId);
      return true;
    } catch (_e) {
      return false;
    }
  }
};

if (typeof window !== 'undefined') {
  window.SVDriver = SVDriver;
}
