/**
 * SpaceVanta Bundle Mother Rig, Frozen Dimensions, Hotspots, C1 Clips & Camera Presets
 * Authority: L5_bundle_v02_手册.md §6 / §6.1 / §6.2 / §6.3 (L5@v02 · L3 r2 aligned)
 *            + L5@v03 (L5_bundle_v03_施工对齐手稿_OptionB定型版.md) P1 hotspot fineness
 * Zero bare hex values. Zero Rotor on anchor_B. Mother = 0 triangles / 0 materials / 0 shadows.
 */

var MOTHER_ID = "Bundle_MOTHER";
var MOTHER_ANCHORS = ["anchor_A", "anchor_B", "anchor_C"];
var MOUNT_ORDER = ["anchor_A", "anchor_B", "anchor_C", "anchor_A"];

var ALLOWED_SLOTS = {
  anchor_A: ["lid", "base"],
  anchor_B: ["ring"],
  anchor_C: ["lid", "base", "ring"]
};

var ANCHOR_COORDS = {
  anchor_A: [0.0, 0.036, -0.105],
  anchor_B: [-0.124, 0.022, 0.082],
  anchor_C: [0.124, 0.010, 0.082]
};

var ANCHOR_LABELS = {
  anchor_A: "Rear Hinge Pivot + Slate Lid & Bright SV Socket",
  anchor_B: "6-Bay Divider Rim & Warm Paper Liner Collar",
  anchor_C: "Gunmetal Tray Base + Ecosystem Slot Mount"
};

var SNAP = { deg: 6, mm: 3 };

var SEAM_RAIL = {
  id: "seam_rail",
  path: ["anchor_A", "anchor_B", "anchor_C", "anchor_A"],
  maxPx: 2,
  auraRequiredOnDeepMetal: true
};

/* L5@v02 §6.1: Frozen Tray & Plinth-Free 78x72mm SV Crest Geometry Table */
var LID_SV_LOCK = {
  trayOuterW: 0.280,
  trayOuterD: 0.210,
  trayOuterH: 0.036,
  trayInnerW: 0.264,
  trayInnerD: 0.194,
  lidHingePivot: [0.0, 0.036, -0.105],
  lidThickness: 0.0062,
  lidTopLocalY: 0.0062,
  plinth: false,
  svBboxMm: { width: 78, height: 72, aspect: 1.083 },
  sLetterMm: { height: 72, width: 49, bodyThick: 3.6, ridgeThick: 4.0 },
  vLetterMm: { height: 30, width: 32, bodyThick: 2.6 },
  marginsMm: { topBottom: 69, leftRight: 101, minRequired: 36 },
  seamWidthsMm: {
    sFractureGap: 2.5,
    svSeparationGap: 3.2,
    seamBlue: 1.35,
    seamAuraCore: 0.60,
    seamMidHalo: 0.85
  },
  closedDeg: 0,
  peekDeg: 12,
  openDeg: 72
};

/* L5@v02 §6.2: 2 Core Hotspot Groups (ecosystem <=5 desktop / <=3 mobile)
 * L5@v03 P1 fineness (bundle-child-u1-rerun-v01 · VP01 adopted): tuning merged into the SAME two
 * frozen groups (no new hotspot system). Runtime-only padded hit areas, press feedback and hints;
 * focus ring colour resolves from the E0 locked token --sv-seam-aura (zero literal colours). */
var HOTSPOT_GROUPS = [
  {
    id: "HS_BAY_GRID",
    group: "slot_grid",
    cameraPreset: "bay_grid",
    anchorLocal: [0.0, 0.024, 0.010],
    subTargets: ["bay_1", "bay_2", "bay_3", "bay_4", "bay_5", "bay_6"],
    requiredLidDeg: 72,
    labelKey: "bundle.hotspot.bay_grid_title",
    descKey: "bundle.hotspot.bay_grid_desc",
    p1: {
      bayHalfExtentM: [0.040, 0.012, 0.044],
      hitPadM: 0.004,
      minTouchPx: 44,
      pressLiftM: 0.0012,
      pressMs: 120,
      releaseMs: 160,
      reducedMotionMs: 0,
      focusRingToken: "--sv-seam-aura",
      hintKey: "bundle.hotspot.bay_grid_hint",
      hintEn: "Tap a bay to add, swap or remove \u00b7 Arrow keys to move, Enter to select"
    }
  },
  {
    id: "HS_SV_CREST",
    group: "brand_crest",
    cameraPreset: "sv_crest",
    anchorLocal: [0.0, 0.045, 0.000],
    subTargets: [],
    requiredLidDeg: 0,
    labelKey: "bundle.hotspot.sv_crest_title",
    descKey: "bundle.hotspot.sv_crest_desc",
    p1: {
      hitRadiusM: 0.034,
      minTouchPx: 44,
      pressMs: 120,
      reducedMotionMs: 0,
      closeUpDeg: 70,
      focusRingToken: "--sv-seam-aura",
      hintKey: "bundle.hotspot.sv_crest_hint",
      hintEn: "Tap the SpaceVanta crest to view the origami seam"
    }
  }
];

/* L5@v03 P1: keyboard alternative for HS_BAY_GRID (3 x 2 grid, wraps in row/column, Home/End). */
var BAY_ORDER = [["bay_1", "bay_2", "bay_3"], ["bay_4", "bay_5", "bay_6"]];

function getHotspotP1(id) {
  for (var i = 0; i < HOTSPOT_GROUPS.length; i++) {
    if (HOTSPOT_GROUPS[i].id === id) return HOTSPOT_GROUPS[i].p1 || null;
  }
  return null;
}

function nextBay(current, key) {
  var r = 0;
  var c = 0;
  BAY_ORDER.forEach(function (row, ri) {
    row.forEach(function (b, ci) {
      if (b === current) { r = ri; c = ci; }
    });
  });
  if (key === "ArrowRight") c = (c + 1) % 3;
  else if (key === "ArrowLeft") c = (c + 2) % 3;
  else if (key === "ArrowDown" || key === "ArrowUp") r = 1 - r;
  else if (key === "Home") { r = 0; c = 0; }
  else if (key === "End") { r = 1; c = 2; }
  return BAY_ORDER[r][c];
}

/* L5@v03 anti-clipping link: HS_BAY_GRID from closed (0) / peek (12) auto-opens to 72 first;
 * HS_SV_CREST with an open lid auto-closes to 0 first, then eases to the ~70 deg close-up. */
function lidForHotspot(id, lidDeg) {
  if (id === "HS_BAY_GRID" && lidDeg < LID_SV_LOCK.openDeg - 1) {
    return { targetDeg: LID_SV_LOCK.openDeg, autoOpen: true, autoClose: false };
  }
  if (id === "HS_SV_CREST" && lidDeg > LID_SV_LOCK.closedDeg + 0.5) {
    return { targetDeg: LID_SV_LOCK.closedDeg, autoOpen: false, autoClose: true };
  }
  return { targetDeg: lidDeg, autoOpen: false, autoClose: false };
}

/* L5@v02 §6.2: 4 C1 Triggered Clips (non-looping, 0 particles, anti-interpenetration auto-open) */
var C1_CLIPS = {
  clip_lid_toggle: {
    id: "clip_lid_toggle",
    tier: "C1",
    durationMs: 400,
    loop: false,
    reducedMotionMs: 0,
    anglesDeg: [0, 12, 72]
  },
  clip_slot_add: {
    id: "clip_slot_add",
    tier: "C1",
    durationMs: 280,
    loop: false,
    reducedMotionMs: 0,
    requiresOpenLidDeg: 72
  },
  clip_slot_swap: {
    id: "clip_slot_swap",
    tier: "C1",
    durationMs: 320,
    loop: false,
    reducedMotionMs: 0,
    requiresOpenLidDeg: 72
  },
  clip_slot_remove: {
    id: "clip_slot_remove",
    tier: "C1",
    durationMs: 220,
    loop: false,
    reducedMotionMs: 0,
    requiresOpenLidDeg: 72
  }
};

/* L5@v02 §6.3: Frozen Dual-End Camera Coordinates (Origin Bundle_MOTHER [0,0,0]) */
var CAMERA_PRESETS = {
  tray_view: {
    desktop: { position: [0.33, 0.30, 0.37], target: [0.0, 0.026, -0.008], fov: 34 },
    mobile: { position: [0.38, 0.34, 0.43], target: [0.0, 0.026, -0.008], fov: 38 },
    easeMs: 380
  },
  sv_crest: {
    desktop: { position: [0.045, 0.245, 0.085], target: [0.0, 0.043, 0.000], fov: 28 },
    mobile: { position: [0.050, 0.275, 0.095], target: [0.0, 0.043, 0.000], fov: 30 },
    easeMs: 380
  },
  bay_grid: {
    desktop: { position: [0.18, 0.34, 0.24], target: [0.0, 0.018, 0.010], fov: 32 },
    mobile: { position: [0.22, 0.38, 0.28], target: [0.0, 0.018, 0.010], fov: 36 },
    easeMs: 380
  }
};

var BUNDLE_MOTHER_RIG = {
  motherId: MOTHER_ID,
  anchors: MOTHER_ANCHORS,
  anchorCoords: ANCHOR_COORDS,
  mountOrder: MOUNT_ORDER,
  allowedSlots: ALLOWED_SLOTS,
  labels: ANCHOR_LABELS,
  snap: SNAP,
  seamRail: SEAM_RAIL,
  lidSvLock: LID_SV_LOCK,
  hotspotMin: 2,
  hotspots: HOTSPOT_GROUPS,
  clips: C1_CLIPS,
  cameras: CAMERA_PRESETS,
  visible: false,
  motherRootBudget: { triangles: 0, materials: 0, shadows: 0 }
};

function isSlotAllowed(anchor, slot) {
  return Boolean(ALLOWED_SLOTS[anchor] && ALLOWED_SLOTS[anchor].includes(slot));
}

function getCameraPreset(presetName, isMobile) {
  var entry = CAMERA_PRESETS[presetName] || CAMERA_PRESETS.tray_view;
  return isMobile ? entry.mobile : entry.desktop;
}

/* ---- Series B L5@v01 Adopted Four-Track Constants & P2 Critical Damping ---- */
var SERIES_B_VERSION = "B-L5@v01";

var VIEW_MODES = Object.freeze({
  STANDALONE: "bundle_standalone",
  SCENE_HYBRID: "scene_hybrid"
});

var P2_CRITICAL_DAMPING = Object.freeze({
  zeta: 1.0,
  omega: 8.5,
  overshootDeg: 0.0,
  slotAddBounceMm: 1.4,
  slotMinYMm: 0.0
});

var SHADOW_PROFILES = Object.freeze({
  T2_A: Object.freeze({
    id: "T2-A",
    minViewportPx: 768,
    shadowMapEnabled: true,
    shadowMapSize: 512,
    shadowType: "PCFShadowMap",
    bakedContactAo: false
  }),
  T2_B: Object.freeze({
    id: "T2-B",
    maxViewportPx: 767,
    shadowMapEnabled: false,
    shadowMapSize: 0,
    shadowType: "baked_contact_ao",
    bakedContactAo: true
  })
});

var DIET_FILTER_PILLS = Object.freeze([
  "Nut-Free",
  "Caffeine-Free",
  "0g Added Sugar",
  "100% Vegan"
]);

/**
 * Exact critically damped step response (zeta = 1.0, omega = 8.5) normalized on [0, 1].
 * Strictly monotonic (overshootDeg === 0.000 deg) for 0 <-> 12 <-> 72 deg lid articulation.
 */
function criticalDampingEase(u) {
  var t = Math.max(0, Math.min(1, Number(u) || 0));
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  var w = P2_CRITICAL_DAMPING.omega;
  var raw = 1 - (1 + w * t) * Math.exp(-w * t);
  var norm = 1 - (1 + w) * Math.exp(-w);
  return Math.max(0, Math.min(1, raw / norm));
}

function selectShadowProfile(viewportWidth) {
  var w = typeof viewportWidth === "number" && viewportWidth > 0
    ? viewportWidth
    : (typeof window !== "undefined" ? (window.innerWidth || 1280) : 1280);
  return w >= 768 ? SHADOW_PROFILES.T2_A : SHADOW_PROFILES.T2_B;
}

function selectDrawerDensity(viewportWidth) {
  var w = typeof viewportWidth === "number" && viewportWidth > 0
    ? viewportWidth
    : (typeof window !== "undefined" ? (window.innerWidth || 1280) : 1280);
  return w >= 768 ? "T4-A" : "T4-B";
}

/**
 * V1-T3 Winner: T3-A primary (+0 Privilege tasting slot) + hover/click/6th-item/market-gated T3-B.
 * Zero hardcoded currency or monetary thresholds — consumes Worker-injected labels only.
 */
function evaluateBay6PrivilegeState(opts) {
  var o = opts || {};
  var filledCount = Number(o.filledCount) || 0;
  var interactiveUpgrade = Boolean(o.hovered || o.clicked || filledCount >= 6);
  var market = String(o.market || "en-hk").toLowerCase();
  var isUsMarket = market === "en-us" || market === "us";
  var airHint = isUsMarket && o.workerAirThresholdLabel ? String(o.workerAirThresholdLabel) : "";
  var savingLabel = o.workerFullTraySavingLabel ? String(o.workerFullTraySavingLabel) : "";
  var privilegeLabel = o.workerPrivilegeLabel ? String(o.workerPrivilegeLabel) : "";
  return {
    mode: interactiveUpgrade ? "T3-B" : "T3-A",
    filledCount: filledCount,
    showUsAirHint: Boolean(interactiveUpgrade && airHint),
    usAirHintText: interactiveUpgrade ? airHint : "",
    fullTraySavingText: interactiveUpgrade ? savingLabel : "",
    privilegeTastingText: privilegeLabel
  };
}

export {
  ALLOWED_SLOTS,
  ANCHOR_COORDS,
  ANCHOR_LABELS,
  BAY_ORDER,
  BUNDLE_MOTHER_RIG,
  C1_CLIPS,
  CAMERA_PRESETS,
  DIET_FILTER_PILLS,
  HOTSPOT_GROUPS,
  LID_SV_LOCK,
  MOTHER_ANCHORS,
  MOTHER_ID,
  MOUNT_ORDER,
  P2_CRITICAL_DAMPING,
  SEAM_RAIL,
  SERIES_B_VERSION,
  SHADOW_PROFILES,
  SNAP,
  VIEW_MODES,
  criticalDampingEase,
  evaluateBay6PrivilegeState,
  getCameraPreset,
  getHotspotP1,
  isSlotAllowed,
  lidForHotspot,
  nextBay,
  selectDrawerDensity,
  selectShadowProfile
};
