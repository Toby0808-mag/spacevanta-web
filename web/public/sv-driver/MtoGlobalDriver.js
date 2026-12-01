/**
 * SpaceVanta Global Driver Layer — Unified MTO Showcase & GLB Driver (`web/public/sv-driver/MtoGlobalDriver.js`)
 * Authority: L5@v02 (V1-C Promoted) · Protocol 12 §4 / Protocol 13 §3
 * - Single global MTO driver: central 5-step brushed deep-metal + blue seam pedestal (`SV_MP_MTO_STAGE_V1C_v01.glb`, `hero_mto_mount`)
 *   + bespoke MTO 3D products (`sv-model/product/mto/SV_MTO_PROD_01..04_v01.glb`) + 4 surrounding native warm-paper DOM cards.
 * - Critical damping zeta=1.0, 3000ms silent timeout, zero uncaught exceptions, zero bare hex, zero touch on `public/sv-bundle/`.
 */
export const MTO_MODELS_BASE_DEFAULT = "https://assets.spacevanta.com/assets/mto/";
export const MTO_DRIVER_TIMEOUT_MS = 3000;
export const MTO_SWITCH_DURATION_MS = 280;
export const MTO_CLIP_BUDGETS_MS = Object.freeze({
  clip_track_morph: 320,
  clip_sat_arc_swap: 320,
  clip_layer_part: 260,
  clip_folio_unfold: 320,
  clip_submit_in_place_ack: 420
});

const instances = new Map();

export function criticallyDampedStep(tNorm, omega = 6.4) {
  const t = Math.max(0, Math.min(1, Number(tNorm) || 0));
  const x = omega * t;
  return 1 - (1 + x) * Math.exp(-x);
}

export function isReducedMotion(searchOverride) {
  try {
    const q = searchOverride !== undefined ? searchOverride : (typeof location !== "undefined" ? location.search : "");
    if (new URLSearchParams(q).get("sv_motion") === "off") return true;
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
    return origin.replace(/\/+$/, "") + "/" + cleanKey.replace(/^sv-model\//, "");
  }
  return base + cleanKey.replace(/^(?:m\/mto|sv-model\/assets\/mto|assets\/mto)\//, "");
}

export function normalizeMarketCode(raw) {
  const m = String(raw || "hk").trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
  return m || "hk";
}

export function buildMadeToOrderUrl(market, sku, collection, track = "02") {
  const mkt = normalizeMarketCode(market);
  const params = new URLSearchParams({
    track: String(track || "02"),
    sku: String(sku || "mto-caddy-01"),
    collection: String(collection || "bespoke-tea-architecture"),
    zero_reset: "1"
  });
  return `/${mkt}/pages/made-to-order?${params.toString()}`;
}

export async function fetchWithSilentTimeout(url, timeoutMs = MTO_DRIVER_TIMEOUT_MS) {
  if (!url) return { ok: false, degraded: true, reason: "empty_url" };
  const ctrl = typeof AbortController === "function" ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  const t0 = performance.now();
  try {
    const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
    if (!res.ok) {
      return { ok: false, degraded: true, reason: `http_${res.status}`, elapsedMs: +(performance.now() - t0).toFixed(1) };
    }
    const data = await res.json();
    return { ok: true, degraded: false, data, elapsedMs: +(performance.now() - t0).toFixed(1) };
  } catch (err) {
    const reason = err && err.name === "AbortError" ? "timeout_gt_3s" : "network_offline";
    return { ok: false, degraded: true, reason, elapsedMs: +(performance.now() - t0).toFixed(1) };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function loadManifestWithFallback(modelsBase, timeoutMs = MTO_DRIVER_TIMEOUT_MS) {
  const url = resolveModelUrl(modelsBase, "sv-model/assets/mto/MODEL_MANIFEST.json");
  const res = await fetchWithSilentTimeout(url, timeoutMs);
  if (!res.ok) return { ok: false, fallback: "poster", reason: res.reason };
  return { ok: true, manifest: res.data };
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

function readPaperRgb() {
  try {
    const probe = document.createElement("div");
    probe.style.color = "var(--sv-paper)";
    probe.style.display = "none";
    document.body.appendChild(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c || "rgb(251, 247, 240)";
  } catch (_e) {
    return "rgb(251, 247, 240)";
  }
}

function parseSchemaConfig(sectionEl) {
  const scriptEl = sectionEl.querySelector("script[data-sv-mto-schema]");
  if (!scriptEl) return null;
  try {
    return JSON.parse(scriptEl.textContent || "{}");
  } catch (_e) {
    return null;
  }
}

export async function mountMtoSection(sectionEl, options = {}) {
  if (!sectionEl) return null;
  const sectionId = sectionEl.getAttribute("data-section-id") || sectionEl.id || "default";
  if (instances.has(sectionId)) {
    unmountMtoSection(sectionId);
  }

  const root = sectionEl.querySelector("[data-sv-mto-v1c]");
  if (!root) return null;

  const schema = parseSchemaConfig(sectionEl) || {};
  const market = normalizeMarketCode(root.getAttribute("data-sv-market") || schema.market || "hk");
  const mode = (options.mode || root.getAttribute("data-sv-mode") || schema.mode || "cold").toLowerCase();
  const modelsBase = String(options.modelsBase || root.getAttribute("data-sv-models-base") || schema.modelsBase || MTO_MODELS_BASE_DEFAULT).replace(/\/+$/, "/");
  const items = Array.isArray(schema.items) ? schema.items : [];

  const cards = Array.from(root.querySelectorAll("button.sv-mto-v1c__card"));
  const ctaEl = root.querySelector("a.sv-mto-v1c__cta");
  const stageEl = root.querySelector(".sv-mto-v1c__stage");
  const posterEl = root.querySelector("img.sv-mto-v1c__poster");
  const captionNameEl = root.querySelector("[data-sv-stage-name]");

  const state = {
    sectionId,
    sectionEl,
    root,
    market,
    mode,
    items,
    activeIndex: 0,
    destroyed: false,
    rafId: 0,
    renderer: null,
    scene: null,
    camera: null,
    mountAnchor: null,
    activeProductObj: null,
    gltfCache: new Map(),
    listeners: []
  };

  function updateDomSelection(idx) {
    const item = state.items[idx] || state.items[0] || {
      sku: "mto-caddy-01",
      collectionSlug: "bespoke-tea-architecture",
      title: "Architectural Tea Caddy",
      coldImage: ""
    };
    state.activeIndex = idx;
    cards.forEach((btn, i) => btn.setAttribute("aria-selected", i === idx ? "true" : "false"));
    if (ctaEl) {
      ctaEl.setAttribute("href", buildMadeToOrderUrl(state.market, item.sku, item.collectionSlug, "02"));
    }
    if (captionNameEl) {
      captionNameEl.textContent = item.title;
    }
    if (posterEl && item.coldImage && (state.mode === "cold" || !posterEl.hidden)) {
      posterEl.src = item.coldImage;
      posterEl.alt = `${item.title} — ${item.collectionLabel || item.collectionSlug}`;
    }
  }

  async function switch3DProduct(idx, instant = false) {
    if (state.mode !== "hot" || !state.mountAnchor || !state.loader || state.destroyed) return;
    const item = state.items[idx];
    if (!item || !item.r2Key) return;

    const url = resolveModelUrl(modelsBase, item.r2Key);
    try {
      let gltf = state.gltfCache.get(url);
      if (!gltf) {
        gltf = await state.loader.loadAsync(url);
        if (state.destroyed) return;
        state.gltfCache.set(url, gltf);
      }
      if (state.activeProductObj) {
        state.mountAnchor.remove(state.activeProductObj);
        disposeSceneSafe(state.activeProductObj, null);
        state.activeProductObj = null;
      }
      const clone = gltf.scene.clone(true);
      clone.traverse((n) => {
        if (n.isMesh) {
          n.geometry = n.geometry.clone();
          n.material = Array.isArray(n.material) ? n.material.map((m) => m.clone()) : n.material.clone();
        }
      });
      state.mountAnchor.add(clone);
      state.activeProductObj = clone;
      state.animStart = performance.now();
      state.animInstant = instant || isReducedMotion();
      if (state.animInstant) {
        clone.position.y = 0;
        clone.rotation.y = 0.35;
      } else {
        clone.position.y = 0.014;
        clone.rotation.y = -0.18;
      }
      if (state.renderer && state.scene && state.camera) {
        state.renderer.render(state.scene, state.camera);
      }
    } catch (_err) {
      if (posterEl) posterEl.hidden = false;
      if (state.canvas) state.canvas.style.display = "none";
    }
  }

  cards.forEach((btn, idx) => {
    const onClick = async () => {
      if (state.destroyed) return;
      updateDomSelection(idx);
      await switch3DProduct(idx, false);
    };
    btn.addEventListener("click", onClick);
    state.listeners.push(() => btn.removeEventListener("click", onClick));
  });

  const onKeyDown = (e) => {
    if (e.key === "Escape" && cards[state.activeIndex]) {
      cards[state.activeIndex].focus();
    }
  };
  root.addEventListener("keydown", onKeyDown);
  state.listeners.push(() => root.removeEventListener("keydown", onKeyDown));

  updateDomSelection(0);

  if (state.mode === "hot" && stageEl) {
    try {
      const THREE = await import("three");
      const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
      if (state.destroyed) return state;

      const canvas = document.createElement("canvas");
      canvas.className = "sv-mto-v1c__canvas";
      canvas.setAttribute("aria-label", "SpaceVanta Bespoke Made-to-Order 3D Showcase");
      stageEl.insertBefore(canvas, stageEl.firstChild);
      if (posterEl) posterEl.hidden = true;
      state.canvas = canvas;

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
      const rect = stageEl.getBoundingClientRect();
      const w = Math.max(240, Math.round(rect.width || 420));
      const h = Math.max(240, Math.round(rect.height || 420));
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      state.renderer = renderer;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(readPaperRgb());
      state.scene = scene;

      const camera = new THREE.PerspectiveCamera(32, w / h, 0.01, 10);
      camera.position.set(0.28, 0.20, 0.36);
      camera.lookAt(0, 0.072, 0);
      state.camera = camera;

      const keyLight = new THREE.DirectionalLight("rgb(255, 246, 230)", 1.62);
      keyLight.position.set(0.38, 0.68, 0.44);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight("rgb(255, 241, 220)", 0.88);
      fillLight.position.set(-0.42, 0.36, 0.28);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight("rgb(238, 244, 255)", 0.46);
      rimLight.position.set(0.0, 0.45, -0.55);
      scene.add(rimLight);

      scene.add(new THREE.AmbientLight("rgb(255, 248, 238)", 0.85));
      scene.add(new THREE.HemisphereLight("rgb(255, 253, 248)", "rgb(223, 217, 204)", 0.95));

      state.loader = new GLTFLoader();
      const stageUrl = resolveModelUrl(modelsBase, schema.stageKey || "sv-model/assets/mto/SV_MP_MTO_STAGE_V1C_v01.glb");
      const stageGltf = await state.loader.loadAsync(stageUrl);
      if (state.destroyed) return state;

      const pedestalRoot = stageGltf.scene.clone(true);
      pedestalRoot.traverse((n) => {
        if (n.isMesh) {
          n.geometry = n.geometry.clone();
          n.material = Array.isArray(n.material) ? n.material.map((m) => m.clone()) : n.material.clone();
        }
      });
      scene.add(pedestalRoot);
      state.mountAnchor = pedestalRoot.getObjectByName("hero_mto_mount") || pedestalRoot;

      await switch3DProduct(0, true);

      const renderLoop = (now) => {
        if (state.destroyed) return;
        if (state.activeProductObj) {
          if (!state.animInstant && state.animStart) {
            const p = Math.min(1, (now - state.animStart) / MTO_SWITCH_DURATION_MS);
            const k = criticallyDampedStep(p);
            state.activeProductObj.position.y = 0.014 * (1 - k);
            state.activeProductObj.rotation.y = -0.18 + 0.53 * k;
            if (p >= 1) state.animStart = 0;
          } else if (!isReducedMotion()) {
            state.activeProductObj.rotation.y += 0.0025;
          }
        }
        renderer.render(scene, camera);
        state.rafId = requestAnimationFrame(renderLoop);
      };
      state.rafId = requestAnimationFrame(renderLoop);
    } catch (_e) {
      if (posterEl) posterEl.hidden = false;
    }
  }

  instances.set(sectionId, state);
  return state;
}

export function unmountMtoSection(sectionId) {
  const state = instances.get(sectionId);
  if (!state) return;
  state.destroyed = true;
  if (state.rafId) cancelAnimationFrame(state.rafId);
  state.listeners.forEach((fn) => { try { fn(); } catch (_e) {} });
  state.listeners.length = 0;
  disposeSceneSafe(state.scene, state.renderer);
  if (state.renderer && typeof state.renderer.forceContextLoss === "function") {
    try { state.renderer.forceContextLoss(); } catch (_e) {}
  }
  if (state.canvas && state.canvas.parentNode) {
    state.canvas.parentNode.removeChild(state.canvas);
  }
  state.gltfCache.clear();
  instances.delete(sectionId);
}

export function bindShoplineLifecycle(options = {}) {
  const boot = () => {
    document.querySelectorAll(".shopline-section [data-sv-mto-v1c]").forEach((el) => {
      const sec = el.closest(".shopline-section");
      if (sec) mountMtoSection(sec, options);
    });
  };
  document.addEventListener("shopline:section:load", (e) => {
    const sid = e && e.detail && e.detail.sectionId;
    const target = sid ? document.querySelector(`[data-section-id="${sid}"]`) : null;
    if (target) mountMtoSection(target, options);
  });
  document.addEventListener("shopline:section:unload", (e) => {
    const sid = e && e.detail && e.detail.sectionId;
    if (sid) unmountMtoSection(sid);
  });
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", boot);
    } else {
      boot();
    }
  }
}
