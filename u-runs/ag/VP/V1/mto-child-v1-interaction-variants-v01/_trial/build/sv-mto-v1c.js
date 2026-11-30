/**
 * SpaceVanta MTO V1-C Shopline OS 3.0 Section Runtime (Zero Bare Hex · Zero TS · Zero Pre-Approval Price)
 * Architecture:
 * - Central Hero Stage: Minimalist 5-step brushed deep-metal + blue seam pedestal (`hero_mto_mount`) + Featured MTO 3D Product `.glb`
 * - Surrounding 4 Native Warm-Paper DOM Cards: MTO Product Title + Collection Name (`--sv-paper-subtle` / `--sv-border-warm` / `2px --sv-seam`)
 * - Routing: `/{market}/pages/made-to-order?sku=<sku>&collection=<collection>&zero_reset=1` (default `hk` + `en-US`)
 * - Shopline Lifecycle: Clean load / select / unload disposal across unlimited editor remounts + >3s Worker silent fallback
 */
export const MTO_WORKER_TIMEOUT_MS = 3000;
export const MTO_SWITCH_DURATION_MS = 280;

const instances = new Map();

export function criticallyDamped(tNorm, omega = 6.4) {
  const t = Math.max(0, Math.min(1, Number(tNorm) || 0));
  const x = omega * t;
  return 1 - (1 + x) * Math.exp(-x);
}

export function isMotionReduced(searchOverride) {
  try {
    const q = searchOverride !== undefined ? searchOverride : (typeof location !== "undefined" ? location.search : "");
    if (new URLSearchParams(q).get("sv_motion") === "off") return true;
    return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (_e) {
    return false;
  }
}

export function normalizeMarketCode(raw) {
  const m = String(raw || "hk").trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
  return m || "hk";
}

export function buildMadeToOrderUrl(market, sku, collection) {
  const mkt = normalizeMarketCode(market);
  const params = new URLSearchParams({
    sku: String(sku || "mto-caddy-01"),
    collection: String(collection || "bespoke-tea-architecture"),
    zero_reset: "1"
  });
  return `/${mkt}/pages/made-to-order?${params.toString()}`;
}

export async function fetchWithSilentTimeout(url, timeoutMs = MTO_WORKER_TIMEOUT_MS) {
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

function disposeObject3D(obj) {
  if (!obj) return;
  obj.traverse((node) => {
    if (node.geometry && typeof node.geometry.dispose === "function") {
      node.geometry.dispose();
    }
    if (node.material) {
      const mats = Array.isArray(node.material) ? node.material : [node.material];
      mats.forEach((m) => {
        if (m && typeof m.dispose === "function") m.dispose();
      });
    }
  });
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
  const mode = (options.mode || root.getAttribute("data-sv-mode") || schema.mode || "hot").toLowerCase();
  const modelsBase = String(options.modelsBase || root.getAttribute("data-sv-models-base") || schema.modelsBase || "./models/").replace(/\/+$/, "/");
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
    pedestalRoot: null,
    mountAnchor: null,
    activeProductObj: null,
    gltfCache: new Map(),
    listeners: [],
    workerSyncResult: null,
    switchCount: 0,
    baselineGeometries: 0
  };

  function updateDomSelection(idx) {
    const item = state.items[idx] || state.items[0] || {
      sku: "mto-caddy-01",
      collectionSlug: "bespoke-tea-architecture",
      title: "Architectural Tea Caddy",
      coldImage: "./cold_01map/SV_CHILD_COLD_MTO_V1C_01.webp"
    };
    state.activeIndex = idx;
    cards.forEach((btn, i) => {
      const sel = i === idx;
      btn.setAttribute("aria-selected", sel ? "true" : "false");
    });
    if (ctaEl) {
      ctaEl.setAttribute("href", buildMadeToOrderUrl(state.market, item.sku, item.collectionSlug));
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
    if (!item || !item.glbFile) return;

    const url = modelsBase + item.glbFile;
    try {
      let gltf = state.gltfCache.get(url);
      if (!gltf) {
        gltf = await state.loader.loadAsync(url);
        if (state.destroyed) return;
        state.gltfCache.set(url, gltf);
      }
      if (state.activeProductObj) {
        state.mountAnchor.remove(state.activeProductObj);
        disposeObject3D(state.activeProductObj);
        state.activeProductObj = null;
      }
      const clone = gltf.scene.clone(true);
      // Clone geometries/materials per active mount so disposal is deterministic and isolated
      clone.traverse((n) => {
        if (n.isMesh) {
          n.geometry = n.geometry.clone();
          n.material = Array.isArray(n.material) ? n.material.map((m) => m.clone()) : n.material.clone();
        }
      });
      state.mountAnchor.add(clone);
      state.activeProductObj = clone;
      state.animStart = performance.now();
      state.animInstant = instant || isMotionReduced();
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
      // V-P5 silent fallback to 4100K poster
      if (posterEl) posterEl.hidden = false;
      if (state.canvas) state.canvas.style.display = "none";
    }
  }

  cards.forEach((btn, idx) => {
    const onClick = async () => {
      if (state.destroyed) return;
      state.switchCount += 1;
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

  // Dynamic endpoints.json + MTO-WORKER-014 probe with >3s silent fallback
  const endpointsUrl = options.endpointsUrl || root.getAttribute("data-sv-endpoints") || schema.endpointsUrl || "";
  if (endpointsUrl) {
    fetchWithSilentTimeout(endpointsUrl, MTO_WORKER_TIMEOUT_MS).then(async (epRes) => {
      if (state.destroyed) return;
      if (epRes.ok && epRes.data && epRes.data.mtoStatusWorker) {
        const probeUrl = options.workerProbeOverride || `${String(epRes.data.mtoStatusWorker).replace(/\/+$/, "")}/health`;
        state.workerSyncResult = await fetchWithSilentTimeout(probeUrl, MTO_WORKER_TIMEOUT_MS);
      } else {
        state.workerSyncResult = epRes;
      }
    });
  }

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

      // 4100K Studio Lighting (RGB decimal values — zero bare hex)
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

      const shadowGeo = new THREE.CircleGeometry(0.18, 40);
      shadowGeo.rotateX(-Math.PI / 2);
      const shadowMat = new THREE.MeshBasicMaterial({ color: "rgb(223, 216, 203)", transparent: true, opacity: 0.42 });
      const contactDisc = new THREE.Mesh(shadowGeo, shadowMat);
      contactDisc.position.y = -0.0005;
      scene.add(contactDisc);

      state.loader = new GLTFLoader();
      const stageGltf = await state.loader.loadAsync(modelsBase + (schema.stageGlb || "SV_MP_MTO_STAGE_V1C_v01.glb"));
      if (state.destroyed) return state;

      const pedestalRoot = stageGltf.scene.clone(true);
      pedestalRoot.traverse((n) => {
        if (n.isMesh) {
          n.geometry = n.geometry.clone();
          n.material = Array.isArray(n.material) ? n.material.map((m) => m.clone()) : n.material.clone();
        }
      });
      scene.add(pedestalRoot);
      state.pedestalRoot = pedestalRoot;
      state.mountAnchor = pedestalRoot.getObjectByName("hero_mto_mount") || pedestalRoot;
      state.baselineGeometries = renderer.info.memory.geometries;

      await switch3DProduct(0, true);
      state.baselineGeometries = renderer.info.memory.geometries;

      const renderLoop = (now) => {
        if (state.destroyed) return;
        if (state.activeProductObj) {
          if (!state.animInstant && state.animStart) {
            const p = Math.min(1, (now - state.animStart) / MTO_SWITCH_DURATION_MS);
            const k = criticallyDamped(p);
            state.activeProductObj.position.y = 0.014 * (1 - k);
            state.activeProductObj.rotation.y = -0.18 + 0.53 * k;
            if (p >= 1) state.animStart = 0;
          } else if (!isMotionReduced()) {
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
  if (!state) return null;
  state.destroyed = true;
  if (state.rafId) cancelAnimationFrame(state.rafId);
  state.listeners.forEach((fn) => {
    try { fn(); } catch (_e) {}
  });
  state.listeners.length = 0;

  let remainingGeometries = 0;
  if (state.scene) {
    disposeObject3D(state.scene);
  }
  if (state.renderer) {
    remainingGeometries = state.renderer.info.memory.geometries;
    try {
      state.renderer.dispose();
      if (typeof state.renderer.forceContextLoss === "function") {
        state.renderer.forceContextLoss();
      }
    } catch (_e) {}
  }
  if (state.canvas && state.canvas.parentNode) {
    state.canvas.parentNode.removeChild(state.canvas);
  }
  if (state.root) {
    const posterEl = state.root.querySelector("img.sv-mto-v1c__poster");
    if (posterEl) posterEl.hidden = false;
  }
  state.gltfCache.clear();
  instances.delete(sectionId);
  return { sectionId, remainingGeometries };
}

export function getActiveInstance(sectionId) {
  return instances.get(sectionId) || null;
}

export function bindShoplineLifecycle(options = {}) {
  const onLoad = (e) => {
    const sid = e && e.detail && e.detail.sectionId;
    const target = sid ? document.querySelector(`[data-section-id="${sid}"]`) : document.querySelector(".shopline-section");
    if (target) mountMtoSection(target, options);
  };
  const onSelect = (e) => {
    const sid = e && e.detail && e.detail.sectionId;
    const inst = sid ? instances.get(sid) : Array.from(instances.values())[0];
    if (inst && inst.root) inst.root.setAttribute("data-shopline-selected", "true");
  };
  const onUnload = (e) => {
    const sid = e && e.detail && e.detail.sectionId;
    if (sid) unmountMtoSection(sid);
  };
  document.addEventListener("shopline:section:load", onLoad);
  document.addEventListener("shopline:section:select", onSelect);
  document.addEventListener("shopline:section:unload", onUnload);
  return () => {
    document.removeEventListener("shopline:section:load", onLoad);
    document.removeEventListener("shopline:section:select", onSelect);
    document.removeEventListener("shopline:section:unload", onUnload);
  };
}
