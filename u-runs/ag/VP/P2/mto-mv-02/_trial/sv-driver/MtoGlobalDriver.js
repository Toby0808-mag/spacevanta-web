/**
 * MV-02 Trial Global Driver (web/public/sv-driver/ target preview)
 * Critical damping zeta=1.0, max 12 shared PBR material slots, 3000ms silent fallback.
 */
export function criticallyDampedStep(tNorm, omega = 6.4) {
  const t = Math.max(0, Math.min(1, tNorm));
  const x = omega * t;
  return 1 - (1 + x) * Math.exp(-x);
}
export const MV02_CLIP_BUDGETS_MS = {
  clip_track_morph: 320,
  clip_sat_arc_swap: 320,
  clip_layer_part: 260,
  clip_folio_unfold: 320,
  clip_submit_in_place_ack: 420
};
