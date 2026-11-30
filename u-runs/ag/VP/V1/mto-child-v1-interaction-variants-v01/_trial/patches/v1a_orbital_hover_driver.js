/**
 * V1-A Orbital Ring Hover & 12-Deg Micro-Tilt Driver Patch (Sandbox Trial)
 * Request: mto-child-v1-interaction-variants-v01 (branched from P1 zero-clipping sat_01..04_card_mount)
 * Constraints:
 * - Preserves HS_MTO_01_SAT_01..04 (>=44px hit target + keyboard accessible)
 * - 12-deg rest tilt -> forefront slide-lift (zeta=1.0, 320ms; 0ms under ?sv_motion=off / prefers-reduced-motion)
 * - Zero price pre-approval; zero embedded form on Homepage Hot Child (Zero-Reset parameterized deep link to Mother)
 */
export const V1A_ORBIT_RADIUS_M = 0.245;
export const V1A_REST_ANGLES_DEG = Object.freeze([-135, -45, 135, 45]);
export const V1A_HERO_ANGLE_DEG = 90;
export const V1A_REST_Y_M = 0.014;
export const V1A_HERO_LIFT_Y_M = 0.038;
export const V1A_REST_TILT_DEG = 12;
export const V1A_HERO_TILT_DEG = 4;
export const V1A_DURATION_MS = 320;

export function criticallyDamped(tNorm, omega = 6.4) {
  const t = Math.max(0, Math.min(1, Number(tNorm) || 0));
  const x = omega * t;
  return 1 - (1 + x) * Math.exp(-x);
}

export function shouldSnapZeroMs(searchStr = "") {
  try {
    const q = searchStr || (typeof location !== "undefined" ? location.search : "");
    if (new URLSearchParams(q).get("sv_motion") === "off") return true;
    return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (_e) {
    return false;
  }
}

export function computeOrbitalPose(satIndex, progress, isSelected) {
  const baseDeg = V1A_REST_ANGLES_DEG[satIndex] ?? 45;
  const k = criticallyDamped(progress);
  if (!isSelected) {
    const rad = (baseDeg * Math.PI) / 180;
    return {
      x: V1A_ORBIT_RADIUS_M * Math.cos(rad),
      y: V1A_REST_Y_M,
      z: V1A_ORBIT_RADIUS_M * Math.sin(rad),
      tiltDeg: V1A_REST_TILT_DEG,
      cardMountAnchor: `sat_0${satIndex + 1}_card_mount`
    };
  }
  let delta = V1A_HERO_ANGLE_DEG - baseDeg;
  while (delta > 180) delta -= 360;
  while (delta < -180) delta += 360;
  const curDeg = baseDeg + delta * k;
  const rad = (curDeg * Math.PI) / 180;
  return {
    x: V1A_ORBIT_RADIUS_M * Math.cos(rad),
    y: V1A_REST_Y_M + (V1A_HERO_LIFT_Y_M - V1A_REST_Y_M) * k,
    z: V1A_ORBIT_RADIUS_M * Math.sin(rad),
    tiltDeg: V1A_REST_TILT_DEG + (V1A_HERO_TILT_DEG - V1A_REST_TILT_DEG) * k,
    cardMountAnchor: `sat_0${satIndex + 1}_card_mount`
  };
}

export function sanitizeWorkerCardPayload(rawItem = {}) {
  // Enforce L5 zero-price rule before custom quote approval & strip any accidental price fields
  return {
    skuId: String(rawItem.skuId || "mto-sku-01"),
    title: String(rawItem.title || "Brushed Anodized Vessel 01"),
    craftTag: String(rawItem.craftTag || "45° Chamfer · 5-Step Brushed"),
    priceDisplay: null,
    deepLinkUrl: `/pages/mto?track=02&sku=${encodeURIComponent(String(rawItem.skuId || "mto-sku-01"))}&zero_reset=1`
  };
}
