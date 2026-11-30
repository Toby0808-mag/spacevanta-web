/**
 * V1-B Stepped Amphitheater Depth & 3-Layer Vertical Explode Driver Patch (Sandbox Trial)
 * Request: mto-child-v1-interaction-variants-v01 (branched from P1 zero-clipping sat_01..04_card_mount)
 * Constraints:
 * - Stepped depth layout + 3-layer vertical explode on MtoCenterShowcase (Form / Finish / Spec light preview)
 * - Strictly NO embedded submission form on Homepage Hot Child; outputs Zero-Reset parameterized deep link to Mother
 * - Zero price pre-approval; Track 3 strictly zero 3D; 0ms snap under ?sv_motion=off / prefers-reduced-motion
 */
export const V1B_EXPLODE_DURATION_MS = 260;
export const V1B_TIERS_REST_Y = Object.freeze({
  HS_MTO_02_FORM: 0.017,
  HS_MTO_02_FINISH: 0.052,
  HS_MTO_02_SPEC: 0.086
});
export const V1B_TIERS_EXPLODED_Y = Object.freeze({
  HS_MTO_02_FORM: 0.017,
  HS_MTO_02_FINISH: 0.084,
  HS_MTO_02_SPEC: 0.148
});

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

export function computeSteppedExplodeState(progress) {
  const k = criticallyDamped(progress);
  return {
    HS_MTO_02_FORM: V1B_TIERS_REST_Y.HS_MTO_02_FORM + (V1B_TIERS_EXPLODED_Y.HS_MTO_02_FORM - V1B_TIERS_REST_Y.HS_MTO_02_FORM) * k,
    HS_MTO_02_FINISH: V1B_TIERS_REST_Y.HS_MTO_02_FINISH + (V1B_TIERS_EXPLODED_Y.HS_MTO_02_FINISH - V1B_TIERS_REST_Y.HS_MTO_02_FINISH) * k,
    HS_MTO_02_SPEC: V1B_TIERS_REST_Y.HS_MTO_02_SPEC + (V1B_TIERS_EXPLODED_Y.HS_MTO_02_SPEC - V1B_TIERS_REST_Y.HS_MTO_02_SPEC) * k,
    lightPreviewVisible: k > 0.35
  };
}

export function buildZeroResetLightPreview(selection = {}) {
  const form = String(selection.form || "cylindrical-vessel");
  const finish = String(selection.finish || "5-step-brushed-gunmetal");
  const spec = String(selection.spec || "45deg-chamfer-seam-core");
  const params = new URLSearchParams({
    track: "02",
    form,
    finish,
    spec,
    zero_reset: "1"
  });
  return {
    mode: "LIGHT_PREVIEW_ONLY",
    embeddedFormAllowed: false,
    priceDisplayed: null,
    layers: [
      { id: "FORM", label: "01 · Form", summary: "Micro-recessed cradle & modular vessel silhouette" },
      { id: "FINISH", label: "02 · Finish", summary: "5-step brushed gunmetal + 45° pewter chamfer" },
      { id: "SPEC", label: "03 · Spec", summary: "Dual-layer seam light core & custom engraving slot" }
    ],
    motherHandoffUrl: `/pages/mto?${params.toString()}`
  };
}
