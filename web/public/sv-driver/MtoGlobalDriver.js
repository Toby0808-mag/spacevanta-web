/**
 * SpaceVanta Global Driver Layer — MTO Thin-Shell GLB Driver (`web/public/sv-driver/MtoGlobalDriver.js`)
 * Authority: L5@v02 §2.1 & Protocol 12 §4 / Protocol 13 §3
 * - Retires legacy procedural `mto-geometry.js` completely; loads self-contained `.glb` + local Poster V-P5 fallback.
 * - Critical damping zeta=1.0, 3000ms silent timeout, zero uncaught exceptions, zero touch on `public/sv-bundle/`.
 */
export const MTO_MODELS_BASE_DEFAULT = "https://assets.spacevanta.com/sv-model/assets/mto/";
export const MTO_DRIVER_TIMEOUT_MS = 3000;
export const MTO_CLIP_BUDGETS_MS = Object.freeze({
  clip_track_morph: 320,
  clip_sat_arc_swap: 320,
  clip_layer_part: 260,
  clip_folio_unfold: 320,
  clip_submit_in_place_ack: 420
});

export function criticallyDampedStep(tNorm, omega = 6.4) {
  const t = Math.max(0, Math.min(1, Number(tNorm) || 0));
  const x = omega * t;
  return 1 - (1 + x) * Math.exp(-x);
}

export function isReducedMotion() {
  try {
    if (typeof location !== "undefined" && new URLSearchParams(location.search).get("sv_motion") === "off") return true;
    return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (_e) {
    return false;
  }
}

export function resolveModelUrl(modelsBase, key) {
  const base = String(modelsBase || MTO_MODELS_BASE_DEFAULT).replace(/\/+$/, "/");
  if (/r2\.dev/i.test(base)) {
    throw new Error("FORBIDDEN_R2_DEV_URL");
  }
  const cleanKey = String(key || "").replace(/^\/+/, "");
  if (cleanKey.startsWith("sv-model/")) {
    let origin = "https://assets.spacevanta.com";
    try {
      origin = new URL(base).origin;
    } catch (_e) {
      origin = "https://assets.spacevanta.com";
    }
    return origin.replace(/\/+$/, "") + "/" + cleanKey;
  }
  return base + cleanKey.replace(/^(?:m\/mto|sv-model\/assets\/mto)\//, "");
}

export async function loadManifestWithFallback(modelsBase, timeoutMs = MTO_DRIVER_TIMEOUT_MS) {
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const url = resolveModelUrl(modelsBase, "sv-model/assets/mto/MODEL_MANIFEST.json");
    const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
    if (!res.ok) return { ok: false, fallback: "poster", reason: "http_" + res.status };
    const data = await res.json();
    return { ok: true, manifest: data };
  } catch (_err) {
    return { ok: false, fallback: "poster", reason: "timeout_or_offline" };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function disposeSceneSafe(scene, renderer) {
  try {
    if (scene && typeof scene.traverse === "function") {
      scene.traverse((obj) => {
        if (obj.geometry && typeof obj.geometry.dispose === "function") obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => { if (m && typeof m.dispose === "function") m.dispose(); });
        }
      });
    }
    if (renderer && typeof renderer.dispose === "function") renderer.dispose();
  } catch (_e) {
    // Silent non-throwing disposal
  }
}
