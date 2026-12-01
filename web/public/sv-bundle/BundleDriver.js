/**
 * SpaceVanta Global Unique BundleDriver Singleton (Series B · L5@v01)
 * - Exports dispatch(state, intent, mode), mountStage(canvas, opts), built-in AssetAdapter,
 *   D3 bayAutoMountAdapter, Series B AGENT_SLOT_BUNDLE_B_G0 deterministic read-only contract
 *   (including sv:bundle:filter_diet & viewMode/skuId/labReportRef snapshot, llmCallsCount === 0),
 *   V1-T2 responsive shadow split (T2-A >=768px / T2-B <768px), V1-T3 6th-bay privilege state,
 *   V1-T4 responsive drawer selector (T4-A >=768px / T4-B <=767px), P2 critical damping,
 *   and D9 SpaceVanta.api.get('bundle', ...) live /bundle/pool & /bundle/offer feed (3000ms V-P5 fallback).
 * - Enforces single persistent active WebGL stage per screen (Active WebGL <= 1; Cold S0 = 0 WebGL).
 * - Zero bare hex values, zero innerHTML, zero hardcoded prices/dates, zero literal Worker URLs, zero r2.dev.
 * - Default market locked to 'en-hk' / 'hk' (English copy).
 */
import { createBundleScene, isReducedMotion, webglAvailable } from "./BundleScene3D.js";
import { BAY_ENVELOPE, autoFitExternalSkuToBay } from "./bayAutoMountAdapter.js";
import { loadGlbBounded, pickHotGlbUrl, resolveGlbUrl } from "./glbMount.js";
import {
  BUNDLE_MOTHER_RIG,
  DIET_FILTER_PILLS,
  LID_SV_LOCK,
  P2_CRITICAL_DAMPING,
  SERIES_B_VERSION,
  SHADOW_PROFILES,
  VIEW_MODES,
  criticalDampingEase,
  evaluateBay6PrivilegeState,
  selectDrawerDensity,
  selectShadowProfile
} from "./motherRig.js";
import { DEFAULT_PROMOTE_TIMING, reducePromote, s2DurationMs, s4DurationMs } from "./PromoteController.js";

var DRAFT_KEY = "sv_bundle_driver_b_v01";
var HANDOFF_KEY = "sv_bundle_handoff_b_v01";

/* ---- Telemetry Emitter (L5@v01 §7 Observable Non-PII Events) ---- */
function emitBundleEvent(eventName, detail) {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent(eventName, { detail: detail || {} }));
  } catch (_e) {}
}

/* ---- Built-In AssetAdapter (L5@v01 §5: logical contract keys, 0 literal Worker URLs, 0 r2.dev) ---- */
var packCache = null;

var AssetAdapter = {
  resolveModelsBases: function () {
    var bases = [];
    function addBase(raw) {
      var clean = String(raw || "").trim().replace(/\/$/, "");
      if (!clean || /r2\.dev/i.test(clean)) return;
      if (bases.indexOf(clean) === -1) bases.push(clean);
    }
    if (typeof document !== "undefined") {
      var dna = document.querySelector("[data-sv-dna]");
      if (dna && dna.dataset) {
        addBase(dna.dataset.modelsR2Root);
        addBase(dna.dataset.modelsBase);
      }
      var domOverride = document.querySelector("[data-sv-models-base]");
      if (domOverride && domOverride.dataset) {
        addBase(domOverride.dataset.svModelsBase);
      }
    }
    if (typeof window !== "undefined" && window.SpaceVanta && window.SpaceVanta.config) {
      var c = window.SpaceVanta.config;
      addBase(c.modelsBase);
      addBase(c.modelsCdnBase);
    }
    addBase("https://assets.spacevanta.com");
    return bases;
  },

  fetchJsonBounded: async function (url, signal, timeoutMs) {
    var ctl = typeof AbortController === "function" ? new AbortController() : null;
    var ms = timeoutMs || 3000;
    var timer = setTimeout(function () {
      if (ctl) ctl.abort();
    }, ms);
    if (signal) {
      signal.addEventListener("abort", function () {
        if (ctl) ctl.abort();
      }, { once: true });
    }
    try {
      var kvOff = typeof window !== "undefined" && window.SpaceVanta && window.SpaceVanta.flags
        ? window.SpaceVanta.flags.isKvOff()
        : false;
      var targetUrl = kvOff ? (url + (url.indexOf("?") === -1 ? "?sv_kv=off" : "&sv_kv=off")) : url;
      var res = await fetch(targetUrl, {
        signal: ctl ? ctl.signal : undefined,
        credentials: "same-origin"
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error("asset_http_" + res.status);
      return await res.json();
    } catch (err) {
      clearTimeout(timer);
      throw err;
    }
  },

  loadModelsPack: async function (signal) {
    if (packCache) return packCache;
    var bases = AssetAdapter.resolveModelsBases();
    var lastErr = null;
    for (var i = 0; i < bases.length; i++) {
      var base = bases[i];
      try {
        var manifest = await AssetAdapter.fetchJsonBounded(base + "/manifest.json", signal, 2500);
        var motherPath = (manifest && manifest.packages && manifest.packages.mother && manifest.packages.mother.config) || "mother/config.json";
        var childPath = (manifest && manifest.packages && manifest.packages.child && manifest.packages.child.config) || "child/config.json";
        var pair = await Promise.all([
          AssetAdapter.fetchJsonBounded(base + "/" + motherPath, signal, 2500),
          AssetAdapter.fetchJsonBounded(base + "/" + childPath, signal, 2500)
        ]);
        packCache = {
          manifest: manifest,
          mother: pair[0],
          child: pair[1],
          base: base
        };
        return packCache;
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error("models_pack_unreachable");
  },

  invalidate: function () {
    packCache = null;
  }
};

/* ---- Series B L5@v01 Bay item loader (24 M-Proto official R2 keys + legacy compat) ---- */
var PRODUCT_KEY_PREFIXES = ["sv-model/product/", "m/bundle/products/"];
var itemCache = new Map();

function productKeysFor(skuId) {
  var sku = String(skuId || "").trim();
  // Series B 24 M-Proto SKUs: P1-01..P5-08 / P2-04R (or SV_MPROTO_P1_01_lod2)
  var mB = /^P([1-5])[-_]([0-9]{2}R?)$/i.exec(sku) || /^SV_MPROTO_P([1-5])_([0-9]{2}R?)(?:_lod2)?$/i.exec(sku);
  if (mB) {
    var codeUpper = "P" + mB[1] + "_" + mB[2].toUpperCase();
    var slugLower = "p" + mB[1] + "-" + mB[2].toLowerCase();
    return [
      "sv-model/product/" + slugLower + "/SV_MPROTO_" + codeUpper + "_lod2.glb",
      "sv-model/assets/bundle/B/mproto/SV_MPROTO_" + codeUpper + "_lod2.glb"
    ];
  }
  if (!/^SV_MP_SKU_\d{2}_v\d{2}$/.test(sku)) return [];
  var group = sku.replace(/_v\d{2}$/, "");
  return PRODUCT_KEY_PREFIXES.map(function (pre) { return pre + group + "/" + sku + ".glb"; });
}

async function loadBayItem(skuId, base, signal) {
  var keys = productKeysFor(skuId);
  if (!keys.length || !base) return null;
  if (!itemCache.has(skuId)) {
    itemCache.set(skuId, (async function () {
      for (var i = 0; i < keys.length; i++) {
        var r = await loadGlbBounded(resolveGlbUrl(base, keys[i]), signal);
        if (r.ok) return r.root;
      }
      return null;
    })());
  }
  var tpl = await itemCache.get(skuId);
  return tpl ? tpl.clone(true) : null;
}

/* ---- Series B L5@v01 D5: Smart Model (Pseudo-Agent) G-0 Deterministic Read-Only Event Contract ---- */
var SMART_MODEL_G0_CONTRACT = Object.freeze({
  slotId: "AGENT_SLOT_BUNDLE_B_G0",
  legacySlotId: "AGENT_SLOT_BUNDLE_G0",
  registryRef: "design/smart-model/SMART_MODEL_REGISTRY.md",
  protocolVersion: "02_Gemini模型与智能模型设计协议_v2.0",
  l5Version: "B-L5@v01",
  mode: "pseudo_agent_deterministic_readonly",
  llmToolCallingAllowed: false,
  avatarAllowed: false,
  commercialFactAllowed: false,
  allowedInboundEvents: Object.freeze([
    "sv:bundle:focus_bay",
    "sv:bundle:focus_sv",
    "sv:bundle:toggle_lid",
    "sv:bundle:filter_diet"
  ]),
  outboundEvent: "sv:bundle:state_snapshot",
  forbiddenPayloadKeys: Object.freeze([
    "price", "currency", "inventory", "stock", "eta", "checkout", "prompt", "llm", "tool_call"
  ])
});

function checkAgentOffFlag(opts) {
  if (opts && opts.agentOff) return true;
  if (typeof document !== "undefined" && document.documentElement) {
    if (document.documentElement.getAttribute("data-sv-agent") === "off") return true;
  }
  if (typeof window !== "undefined") {
    if (window.SpaceVanta && window.SpaceVanta.flags && typeof window.SpaceVanta.flags.isAgentOff === "function" && window.SpaceVanta.flags.isAgentOff()) {
      return true;
    }
    try {
      var loc = window.location;
      var qs = ((loc && loc.search) || "") + "&" + (((loc && loc.hash) || "").replace(/^#(\?)?/, ""));
      if (/(?:^|[?&])sv_agent=off(?:&|$)/i.test(qs)) return true;
    } catch (_e) {}
  }
  return false;
}

function syncAgentSlotG0Dom(opts) {
  if (typeof document === "undefined") return false;
  var off = checkAgentOffFlag(opts);
  if (off && document.documentElement && document.documentElement.getAttribute("data-sv-agent") !== "off") {
    document.documentElement.setAttribute("data-sv-agent", "off");
  }
  var slots = document.querySelectorAll('[data-sv-agent-slot="g0"], [data-sv-asset-id="AGENT_SLOT_BUNDLE_B_G0"], [data-sv-asset-id="AGENT_SLOT_BUNDLE_G0"]');
  for (var i = 0; i < slots.length; i++) {
    if (off) {
      slots[i].style.display = "none";
      slots[i].setAttribute("hidden", "");
    } else {
      slots[i].style.display = "";
      slots[i].removeAttribute("hidden");
    }
  }
  return off;
}

function hasForbiddenG0Key(obj) {
  if (!obj || typeof obj !== "object") return null;
  var keys = Object.keys(obj);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    var kl = k.toLowerCase();
    for (var j = 0; j < SMART_MODEL_G0_CONTRACT.forbiddenPayloadKeys.length; j++) {
      if (kl.indexOf(SMART_MODEL_G0_CONTRACT.forbiddenPayloadKeys[j]) !== -1) {
        return k;
      }
    }
    if (obj[k] && typeof obj[k] === "object") {
      var nested = hasForbiddenG0Key(obj[k]);
      if (nested) return nested;
    }
  }
  return null;
}

function validateContractPayload(eventName, detail) {
  if (SMART_MODEL_G0_CONTRACT.allowedInboundEvents.indexOf(eventName) === -1) {
    return { valid: false, reason: "disallowed_event_name" };
  }
  var badKey = hasForbiddenG0Key(detail || {});
  if (badKey) {
    return { valid: false, reason: "forbidden_key:" + badKey };
  }
  var d = detail || {};
  if (eventName === "sv:bundle:focus_bay") {
    var idx = Number(d.bayIndex);
    if (!Number.isInteger(idx) || idx < 1 || idx > 6) {
      return { valid: false, reason: "invalid_bay_index" };
    }
  }
  if (eventName === "sv:bundle:toggle_lid" && d.targetDeg !== undefined) {
    if ([0, 12, 72].indexOf(Number(d.targetDeg)) === -1) {
      return { valid: false, reason: "invalid_lid_angle" };
    }
  }
  if (eventName === "sv:bundle:filter_diet") {
    var tag = d.dietTag || d.tag || "";
    if (tag && DIET_FILTER_PILLS.indexOf(String(tag)) === -1 && tag !== "all") {
      return { valid: false, reason: "invalid_diet_tag" };
    }
  }
  return { valid: true };
}

function attachSmartModelG0Bridge(targetBus, stageController, opts) {
  var bus = targetBus || (typeof window !== "undefined" ? window : null);
  var cfg = opts || {};
  syncAgentSlotG0Dom(cfg);
  var viewMode = cfg.viewMode || VIEW_MODES.STANDALONE;
  var activeDietFilter = cfg.activeDietFilter || "all";
  var activeSkuId = cfg.skuId || null;
  var activeLabReportRef = cfg.labReportRef || null;

  if (!bus || typeof bus.addEventListener !== "function") {
    return {
      contract: SMART_MODEL_G0_CONTRACT,
      getState: function () {
        return {
          lidDeg: 0,
          activeHotspot: null,
          focusedBay: null,
          viewMode: viewMode,
          skuId: activeSkuId,
          labReportRef: activeLabReportRef,
          activeDietFilter: activeDietFilter,
          motionOff: isReducedMotion(),
          agentOff: true,
          smartModelBound: false,
          llmCallsCount: 0
        };
      },
      detach: function () {}
    };
  }

  var activeHotspot = null;
  var focusedBay = null;
  var lidDeg = (stageController && typeof stageController.getLidOpenDeg === "function")
    ? Number(stageController.getLidOpenDeg())
    : (typeof cfg.initialLidDeg === "number" ? cfg.initialLidDeg : LID_SV_LOCK.openDeg);

  function emitSnapshot(sourceEvent) {
    var off = checkAgentOffFlag(cfg);
    var snapshot = {
      slotId: SMART_MODEL_G0_CONTRACT.slotId,
      sourceEvent: sourceEvent,
      viewMode: viewMode,
      lidDeg: lidDeg,
      activeHotspot: activeHotspot,
      focusedBay: focusedBay,
      skuId: activeSkuId,
      labReportRef: activeLabReportRef,
      activeDietFilter: activeDietFilter,
      motionOff: isReducedMotion(),
      smartModelBound: !off,
      llmCallsCount: 0
    };
    try {
      bus.dispatchEvent(new CustomEvent(SMART_MODEL_G0_CONTRACT.outboundEvent, { detail: snapshot }));
    } catch (_e) {}
    return snapshot;
  }

  var listeners = [];
  function bind(evtName, handler) {
    var fn = function (e) {
      if (syncAgentSlotG0Dom(cfg)) return; // Silent no-op under ?sv_agent=off
      var detail = (e && e.detail) || {};
      var check = validateContractPayload(evtName, detail);
      if (!check.valid) return;
      handler(detail);
      emitSnapshot(evtName);
    };
    bus.addEventListener(evtName, fn);
    listeners.push([evtName, fn]);
  }

  bind("sv:bundle:focus_bay", function (detail) {
    var bayNum = Number(detail.bayIndex);
    if (stageController && typeof stageController.getLidOpenDeg === "function") {
      lidDeg = Number(stageController.getLidOpenDeg());
    }
    if (lidDeg < LID_SV_LOCK.openDeg) {
      lidDeg = LID_SV_LOCK.openDeg;
      if (stageController && typeof stageController.setLidDeg === "function") {
        stageController.setLidDeg(LID_SV_LOCK.openDeg);
      }
    }
    activeHotspot = "HS_BAY_GRID";
    focusedBay = bayNum;
    if (detail.skuId) activeSkuId = String(detail.skuId);
    if (detail.labReportRef) activeLabReportRef = String(detail.labReportRef);
    if (stageController && typeof stageController.focusHotspot === "function") {
      stageController.focusHotspot("HS_BAY_GRID", bayNum - 1);
      lidDeg = LID_SV_LOCK.openDeg;
    } else if (stageController && typeof stageController.setCameraPreset === "function") {
      stageController.setCameraPreset("bay_grid");
    }
    if (typeof cfg.onBayFocus === "function") {
      cfg.onBayFocus(bayNum - 1);
    }
  });

  bind("sv:bundle:focus_sv", function () {
    lidDeg = LID_SV_LOCK.closedDeg;
    activeHotspot = "HS_SV_CREST";
    focusedBay = null;
    if (stageController && typeof stageController.focusHotspot === "function") {
      stageController.focusHotspot("HS_SV_CREST");
    } else {
      if (stageController && typeof stageController.setLidDeg === "function") {
        stageController.setLidDeg(0);
      }
      if (stageController && typeof stageController.setCameraPreset === "function") {
        stageController.setCameraPreset("sv_crest");
      }
    }
    if (typeof cfg.onCrestFocus === "function") {
      cfg.onCrestFocus();
    }
  });

  bind("sv:bundle:toggle_lid", function (detail) {
    if (stageController && typeof stageController.getLidOpenDeg === "function") {
      lidDeg = Number(stageController.getLidOpenDeg());
    }
    var nextDeg = detail.targetDeg !== undefined
      ? Number(detail.targetDeg)
      : (lidDeg >= LID_SV_LOCK.openDeg ? LID_SV_LOCK.closedDeg : LID_SV_LOCK.openDeg);
    lidDeg = nextDeg;
    if (stageController && typeof stageController.playClip === "function") {
      stageController.playClip("clip_lid_toggle", { targetDeg: nextDeg });
    } else if (stageController && typeof stageController.setLidOpenDeg === "function") {
      stageController.setLidOpenDeg(nextDeg, !isReducedMotion());
    } else if (stageController && typeof stageController.setLidDeg === "function") {
      stageController.setLidDeg(nextDeg);
    }
  });

  bind("sv:bundle:filter_diet", function (detail) {
    activeDietFilter = String(detail.dietTag || detail.tag || "all");
    if (typeof cfg.onDietFilter === "function") {
      cfg.onDietFilter(activeDietFilter);
    }
  });

  return {
    contract: SMART_MODEL_G0_CONTRACT,
    getState: function () {
      return {
        viewMode: viewMode,
        lidDeg: lidDeg,
        activeHotspot: activeHotspot,
        focusedBay: focusedBay,
        skuId: activeSkuId,
        labReportRef: activeLabReportRef,
        activeDietFilter: activeDietFilter,
        motionOff: isReducedMotion(),
        agentOff: checkAgentOffFlag(cfg),
        smartModelBound: !checkAgentOffFlag(cfg),
        llmCallsCount: 0
      };
    },
    detach: function () {
      for (var i = 0; i < listeners.length; i++) {
        bus.removeEventListener(listeners[i][0], listeners[i][1]);
      }
      listeners.length = 0;
    }
  };
}

/* ---- L5@v03 D9: Live bundle Worker Read-Only Feed (SpaceVanta.api.get('bundle', ...), 3000ms V-P5 fallback) ---- */
var BUNDLE_WORKER_TIMEOUT_MS = 3000;
var BUNDLE_ENDPOINTS = Object.freeze({
  "bundle.pool": "bundle/pool",
  "bundle.offer": "bundle/offer",
  "bundle.featured": "bundle/featured",
  "bundle.set": "bundle/set",
  "bundle.scene": "scene/items"
});
var MANIFEST_DEFAULT_SKUS = [
  "SV_MP_SKU_01_v01",
  "SV_MP_SKU_02_v01",
  "SV_MP_SKU_03_v01",
  "SV_MP_SKU_04_v01",
  "SV_MP_SKU_05_v01",
  "SV_MP_SKU_06_v01"
];

function cleanStr(v) {
  if (v === null || v === undefined) return "";
  var s = String(v).trim();
  return s === "undefined" || s === "null" ? "" : s;
}

function safeJoin(parts, sep) {
  var glue = sep === undefined ? " · " : sep;
  return (parts || []).map(cleanStr).filter(Boolean).join(glue);
}

function normWorkerItem(rec) {
  if (!rec || typeof rec !== "object") return null;
  var productId = cleanStr(rec.id || rec.productId || rec.product_id);
  var variantId = cleanStr(rec.variantId || rec.variant_id);
  var skuId = cleanStr(rec.skuId || rec.sku_id || variantId || productId);
  var mProtoId = cleanStr(rec.mProtoId || rec.m_proto_id || rec.model);
  if (!skuId && !mProtoId) return null;
  return {
    productId: productId,
    variantId: variantId,
    skuId: skuId,
    mProtoId: mProtoId,
    title: cleanStr(rec.title || rec.name),
    image: cleanStr(rec.image),
    url: cleanStr(rec.url),
    available: rec.available !== false,
    mode: cleanStr(rec.mode),
    isMto: Boolean(rec.isMto || rec.is_mto || rec.mode === "mto"),
    glb: cleanStr(rec.glb || rec.glbKey || rec.glb_key),
    variants: Number(rec.variants) || (Array.isArray(rec.options) ? rec.options.length : 0)
  };
}

function planBaysFromWorker(payload, setIndex) {
  var idx = setIndex || 0;
  if (!payload || typeof payload !== "object") return null;
  if (payload.ok === false) return null;

  var activeSet = null;
  var allSets = [];
  var rawItems = [];

  if (Array.isArray(payload.sets) && payload.sets.length) {
    allSets = payload.sets.filter(function (s) { return s && typeof s === "object"; });
    activeSet = allSets[Math.max(0, Math.min(idx, allSets.length - 1))] || allSets[0];
    rawItems = Array.isArray(activeSet && activeSet.items) ? activeSet.items : [];
  } else if (Array.isArray(payload.items)) {
    activeSet = payload.bundle && typeof payload.bundle === "object" ? payload.bundle : payload;
    rawItems = payload.items;
  } else if (Array.isArray(payload.currentPoolSkus) || Array.isArray(payload.skus)) {
    activeSet = payload;
    rawItems = Array.isArray(payload.currentPoolSkus) ? payload.currentPoolSkus : payload.skus;
  }

  var items = rawItems.map(normWorkerItem).filter(Boolean);
  if (!items.length) return null;

  var bays = [];
  for (var i = 0; i < 6; i++) {
    var it = items[i];
    bays.push(it ? Object.assign({ bay: "bay_" + (i + 1) }, it) : { bay: "bay_" + (i + 1), empty: true });
  }
  if (bays.every(function (b) { return b.empty; })) return null;

  return {
    workerVersion: cleanStr(payload.v || payload.version),
    setCount: allSets.length || 1,
    setIndex: allSets.length ? Math.max(0, Math.min(idx, allSets.length - 1)) : 0,
    poolId: cleanStr((activeSet && (activeSet.id || activeSet.poolId || activeSet.assigned_pool_id)) || payload.poolId),
    poolName: cleanStr((activeSet && (activeSet.title || activeSet.poolName || activeSet.assigned_pool_name)) || payload.poolName),
    handle: cleanStr(activeSet && activeSet.handle),
    link: cleanStr(activeSet && activeSet.link),
    unlock: activeSet && activeSet.unlock && typeof activeSet.unlock === "object" ? activeSet.unlock : null,
    bays: bays
  };
}

function defaultManifestModelResolver(bay, bayIndex) {
  var mp = cleanStr(bay && bay.mProtoId) || MANIFEST_DEFAULT_SKUS[bayIndex % MANIFEST_DEFAULT_SKUS.length];
  var keys = productKeysFor(mp);
  return keys.length ? keys[0] : "";
}

function bayGlbUrl(modelsBase, bay, bayIndex, resolveModel) {
  var rawBase = cleanStr(modelsBase);
  if (!rawBase || !bay || bay.empty) return "";
  var base = rawBase === "/" ? "" : rawBase.replace(/\/+$/, "");
  if (bay.glb) {
    return /^https:\/\//i.test(bay.glb) ? bay.glb : base + "/" + bay.glb.replace(/^\/+/, "");
  }
  if (bay.mProtoId) {
    var mpKeys = productKeysFor(bay.mProtoId);
    var relMp = mpKeys.length ? mpKeys[0] : ("sv-model/product/" + bay.mProtoId.replace(/_v\d{2}$/, "") + "/" + bay.mProtoId + ".glb");
    return base + "/" + relMp.replace(/^\/+/, "");
  }
  var resolver = typeof resolveModel === "function" ? resolveModel : defaultManifestModelResolver;
  var rel = cleanStr(resolver(bay, bayIndex || 0));
  if (!rel) return "";
  return /^https:\/\//i.test(rel) ? rel : base + "/" + rel.replace(/^\/+/, "");
}

function formatOfferFromWorker(offer, unlock) {
  var src = offer && typeof offer === "object" && offer.ok !== false ? offer : null;
  var active = (src && (src.activeTier || src.tier || src.offer)) || null;
  if (!active && src && Array.isArray(src.tiers) && src.tiers.length) {
    active = src.tiers[src.tiers.length - 1];
  }
  var code = cleanStr((active && (active.code || active.discountCode)) || (src && (src.code || src.discountCode)));
  var pct = Number((active && (active.percent || active.offPercent || active.discountPercent)) ||
    (src && (src.percent || src.offPercent)) ||
    (unlock && unlock.percent) || 0);
  var minCount = Number((active && (active.count || active.n || active.minItems)) || (unlock && unlock.n) || 6);
  var cycle = cleanStr(src && src.cycle);
  var summary = safeJoin([
    minCount > 0 ? (minCount + "-Bay Set") : "",
    cycle ? ("Cycle " + cycle) : "",
    code ? ("Code " + code) : ""
  ]);
  var saving = pct > 0 ? (pct + "% Bundle Tier") : "";
  if (!summary && !saving) return null;
  return { summary: summary, saving: saving, code: code, percent: pct };
}

function syncBundleEndpointFromDom() {
  if (typeof window === "undefined" || typeof document === "undefined") return "";
  var dna = document.querySelector("[data-sv-dna]");
  var fromDna = dna && dna.dataset && dna.dataset.endpointBundle ? dna.dataset.endpointBundle.trim() : "";
  if (fromDna && window.SpaceVanta && window.SpaceVanta.config && window.SpaceVanta.config.endpoints && !window.SpaceVanta.config.endpoints.bundle) {
    window.SpaceVanta.config.endpoints.bundle = fromDna;
  }
  var api = window.SpaceVanta && window.SpaceVanta.api;
  if (api && typeof api.url === "function") {
    return cleanStr(api.url("bundle", BUNDLE_ENDPOINTS["bundle.pool"]));
  }
  return /^https:\/\//i.test(fromDna) ? fromDna : "";
}

function hasConfiguredBundleWorker() {
  return Boolean(syncBundleEndpointFromDom());
}

function apiGetBounded(api, key, path, params, timeoutMs) {
  var limit = timeoutMs || BUNDLE_WORKER_TIMEOUT_MS;
  return new Promise(function (resolve) {
    var settled = false;
    var timer = setTimeout(function () {
      if (!settled) {
        settled = true;
        resolve({ timedOut: true, data: null });
      }
    }, limit);
    try {
      Promise.resolve(api.get(key, path, params, { ttl: 0, timeout: limit }))
        .then(function (d) {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            resolve({ timedOut: false, data: d || null });
          }
        })
        .catch(function () {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            resolve({ timedOut: false, data: null });
          }
        });
    } catch (_e) {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve({ timedOut: false, data: null });
      }
    }
  });
}

async function runBundleWorkerFeed(deps) {
  var d = deps || {};
  var clock = typeof performance !== "undefined" && performance.now ? performance : Date;
  var t0 = clock.now();
  var elapsed = function () { return Math.round(clock.now() - t0); };
  var emit = function (s, payload) {
    try { if (typeof d.onState === "function") d.onState(s, payload || {}); } catch (_e) {}
  };
  try {
    var ep = d.endpoints || BUNDLE_ENDPOINTS;
    var poolPath = d.collection && ep["bundle.set"]
      ? ep["bundle.set"]
      : (ep["bundle.pool"] || ep["bundle.featured"] || ep["bundle.set"]);
    if (!d.api || typeof d.api.get !== "function" || !poolPath) {
      emit("degraded_vp5", { reason: "no_endpoint" });
      return { state: "degraded_vp5", reason: "no_endpoint", httpMs: 0, mounted: 0 };
    }
    emit("fetching", { path: poolPath });
    var poolQuery = d.collection ? { collection: d.collection, count: 6 } : { count: 6 };
    var poolRes = await apiGetBounded(d.api, "bundle", poolPath, poolQuery, d.timeoutMs || BUNDLE_WORKER_TIMEOUT_MS);
    var httpMs = elapsed();
    var plan = planBaysFromWorker(poolRes.data, d.setIndex || 0);
    if (!plan) {
      var reason = poolRes.timedOut ? "timeout_3000ms" : (poolRes.data ? "payload_unusable" : "null_or_timeout");
      emit("degraded_vp5", { reason: reason, httpMs: httpMs });
      return { state: "degraded_vp5", reason: reason, httpMs: httpMs, mounted: 0 };
    }

    var offer = null;
    if (ep["bundle.offer"]) {
      var offerQuery = d.collection ? { collection: d.collection, count: 6 } : { count: 6 };
      var offerRes = await apiGetBounded(d.api, "bundle", ep["bundle.offer"], offerQuery, d.timeoutMs || BUNDLE_WORKER_TIMEOUT_MS);
      offer = offerRes.data;
    }
    var formattedTiers = formatOfferFromWorker(offer, plan.unlock);
    emit("plan_ready", { plan: plan, offer: offer, tiers: formattedTiers, httpMs: httpMs });

    var mounted = 0;
    var results = await Promise.all(plan.bays.map(async function (b, idx) {
      var mappedSku = cleanStr(b.mProtoId) || MANIFEST_DEFAULT_SKUS[idx % MANIFEST_DEFAULT_SKUS.length];
      var url = bayGlbUrl(d.modelsBase, b, idx, d.resolveModel);
      var obj = null;
      if (typeof d.loadGlb === "function" && url) {
        obj = await Promise.resolve(d.loadGlb(url, mappedSku, idx)).catch(function () { return null; });
      }
      if (!obj && typeof d.loadFallbackSku === "function") {
        obj = await Promise.resolve(d.loadFallbackSku(mappedSku, idx)).catch(function () { return null; });
      }
      if (!obj) {
        return {
          bay: b.bay,
          ok: false,
          reason: b.empty ? "empty" : (url ? "glb_failed" : "no_url"),
          url: url,
          productId: b.productId,
          title: b.title
        };
      }
      var fitMeta = null;
      if (typeof d.mount === "function") {
        fitMeta = d.mount(b.bay, obj, Object.assign({ mappedSkuId: mappedSku }, b));
      }
      mounted += 1;
      return {
        bay: b.bay,
        ok: true,
        url: url,
        mappedSkuId: mappedSku,
        productId: b.productId,
        variantId: b.variantId,
        title: b.title,
        available: b.available,
        isMto: b.isMto,
        fit: fitMeta || null,
        glbSource: b.glb || b.mProtoId ? "worker" : "manifest_fallback"
      };
    }));
    var state = mounted === 6 ? "live_6_of_6" : (mounted > 0 ? "live_partial" : "degraded_vp5");
    var totalMs = elapsed();
    emit(state, { plan: plan, offer: offer, tiers: formattedTiers, results: results, httpMs: httpMs, totalMs: totalMs });
    return { state: state, httpMs: httpMs, totalMs: totalMs, mounted: mounted, plan: plan, offer: offer, tiers: formattedTiers, results: results };
  } catch (_err) {
    emit("degraded_vp5", { reason: "exception_contained" });
    return { state: "degraded_vp5", reason: "exception_contained", httpMs: elapsed(), mounted: 0 };
  }
}

async function fetchLiveBundleFeed(options) {
  var opts = options || {};
  syncBundleEndpointFromDom();
  var api = opts.api || (typeof window !== "undefined" && window.SpaceVanta ? window.SpaceVanta.api : null);
  var handle = opts.handle || (opts.canvas ? stageMounts.get(opts.canvas) : null);
  var modelsBase = cleanStr(opts.modelsBase) || AssetAdapter.resolveModelsBases()[0] || "";

  var res = await runBundleWorkerFeed({
    api: api,
    endpoints: opts.endpoints || BUNDLE_ENDPOINTS,
    modelsBase: modelsBase,
    setIndex: opts.setIndex || 0,
    collection: opts.collection || "",
    timeoutMs: opts.timeoutMs || BUNDLE_WORKER_TIMEOUT_MS,
    resolveModel: opts.resolveModel || defaultManifestModelResolver,
    loadGlb: async function (url, mappedSku) {
      if (mappedSku && modelsBase) {
        var viaManifest = await loadBayItem(mappedSku, modelsBase, opts.signal);
        if (viaManifest) return viaManifest;
      }
      if (!url) return null;
      var loaded = await loadGlbBounded(url, opts.signal);
      return loaded.ok ? loaded.root : null;
    },
    loadFallbackSku: async function (mappedSku) {
      if (!modelsBase) return null;
      return loadBayItem(mappedSku, modelsBase, opts.signal);
    },
    mount: function (bayName, obj, meta) {
      if (handle && typeof handle.mountExternalBayObject === "function") {
        return handle.mountExternalBayObject(bayName, obj, {
          skuId: meta.mappedSkuId || meta.skuId,
          productId: meta.productId,
          variantId: meta.variantId,
          title: meta.title,
          isMto: meta.isMto,
          productUrl: meta.url
        });
      }
      return null;
    },
    onState: function (st, detail) {
      emitBundleEvent("sv_bundle_worker_feed", Object.assign({ state: st }, detail || {}));
      if (typeof opts.onState === "function") opts.onState(st, detail);
    }
  });
  return res;
}

/* ---- Persistent Single-Instance WebGL Stage Registry (Active WebGL <= 1) ---- */
var stageMounts = new Map();
var stageG0Bridges = new Map();

function getActiveStageCount() {
  return stageMounts.size;
}

function validateSlotBindings(slots) {
  if (!Array.isArray(slots) || slots.length === 0) {
    return { boundCount: 0, unboundCount: 0, slots: [] };
  }
  var boundCount = 0;
  var unboundCount = 0;
  var normalized = slots.slice(0, 6).map(function (s, idx) {
    if (!s || !s.skuId) {
      return null;
    }
    var productUrl = typeof s.productUrl === "string" ? s.productUrl.trim() : "";
    var skuId = String(s.skuId).trim();
    var bound = Boolean(skuId);
    if (bound) boundCount += 1;
    else unboundCount += 1;
    return {
      slotId: s.slotId || ("bay_" + (idx + 1)),
      skuId: skuId,
      productUrl: productUrl,
      variantId: s.variantId || "",
      title: s.title || "",
      isMto: Boolean(s.isMto),
      fromCrossPool: Boolean(s.fromCrossPool),
      qty: s.qty || 1,
      bound: bound
    };
  });
  return { boundCount: boundCount, unboundCount: unboundCount, slots: normalized };
}

async function mountStage(canvas, options, signal) {
  var opts = options || {};
  syncAgentSlotG0Dom(opts);
  var threeDOff = Boolean(opts.threeDOff) || (
    typeof window !== "undefined" &&
    window.SpaceVanta &&
    window.SpaceVanta.flags &&
    window.SpaceVanta.flags.is3DOff()
  );

  // Cold P2 S0 strictly forbids WebGL creation (V-06 / V-P4)
  if (opts.role === "cold_p2" || opts.role === "cold_preview") {
    return { ok: false, level: "L4", reason: "cold_p2_zero_webgl", activeWebGL: getActiveStageCount() };
  }
  if (threeDOff) {
    unmountStage(canvas);
    return { ok: false, level: "L4", reason: "sv_3d_off", activeWebGL: getActiveStageCount() };
  }
  if (!webglAvailable()) {
    return { ok: false, level: "L4", reason: "webgl_unavailable", activeWebGL: getActiveStageCount() };
  }

  // Enforce single persistent active WebGL canvas per screen: dispose any other canvas before mounting
  Array.from(stageMounts.keys()).forEach(function (existingCanvas) {
    if (existingCanvas !== canvas) {
      unmountStage(existingCanvas, "single_hot_budget_reclaim");
    }
  });
  unmountStage(canvas, "remount");

  var pack = null;
  if (!opts.skipRemotePack) {
    try {
      pack = await AssetAdapter.loadModelsPack(signal);
    } catch (_e) {
      pack = null;
    }
  }

  var viewMode = opts.viewMode || (opts.role === "hot_child" ? VIEW_MODES.SCENE_HYBRID : VIEW_MODES.STANDALONE);
  var shadowProfile = opts.shadowProfile || selectShadowProfile(opts.viewportWidth);

  var glbRoot = null;
  var glbStatus = "none";
  var glbUrl = opts.glbUrl || null;

  if (!glbUrl && pack && pack.base) {
    var rel = pickHotGlbUrl(pack.child, pack.manifest && pack.manifest.packages && pack.manifest.packages.child, viewMode);
    glbUrl = resolveGlbUrl(pack.base, rel);
  }
  if (!glbUrl && !opts.skipDefaultR2Glb) {
    var bases = AssetAdapter.resolveModelsBases();
    if (bases.length > 0) {
      glbUrl = resolveGlbUrl(bases[0], pickHotGlbUrl(null, null, viewMode));
    }
  }

  if (glbUrl && !opts.forcePoster && !opts.simulateVp5Fail) {
    var loaded = await loadGlbBounded(glbUrl, signal, opts.timeoutMs);
    if (loaded.ok) {
      glbRoot = loaded.root;
      glbStatus = "glb:" + loaded.bytes;
    } else {
      glbStatus = "vp5_fallback:" + loaded.reason;
    }
  }
  // Series B L5@v01: zero procedural fallback -> any GLB miss/404/503/corrupt/>3000ms silently falls back to T1-A poster.
  if (!glbRoot) {
    var why = opts.simulateVp5Fail ? "simulated_lod_fail" : (glbUrl ? glbStatus.replace("vp5_fallback:", "") : "no_glb_url");
    emitBundleEvent("sv_bundle_promote_fallback_vp5", {
      poolId: opts.poolId || "",
      viewMode: viewMode,
      reason: why
    });
    return {
      ok: false,
      level: "L1_VP5",
      reason: why,
      viewMode: viewMode,
      shadowProfile: shadowProfile.id,
      geoSource: "vp5_poster_t1a",
      poster: opts.posterUrl || (pack && pack.manifest && pack.manifest.fallback && pack.manifest.fallback.poster) || ""
    };
  }
  var binding = validateSlotBindings(opts.slots);
  var defaultBaySkus = binding.slots.length > 0
    ? binding.slots.map(function (s) { return s ? s.skuId : null; })
    : [
        "P1-01",
        "P4-02",
        "P4-04",
        "P5-01",
        "P3-02",
        null
      ];

  try {
    var handle = createBundleScene(
      canvas,
      {
        bayCount: 6,
        cols: 3,
        rows: 2,
        defaultBaySkus: defaultBaySkus
      },
      opts.cameraPreset || "tray_view",
      {
        glbRoot: glbRoot,
        viewMode: viewMode,
        shadowProfile: shadowProfile,
        viewportWidth: opts.viewportWidth,
        loadItem: function (skuId) {
          var b = (pack && pack.base) || AssetAdapter.resolveModelsBases()[0] || "";
          return loadBayItem(skuId, b, signal);
        },
        onSlotSelect: opts.onSlotSelect,
        onTelemetry: emitBundleEvent
      }
    );

    handle.setMotherRigVisible(Boolean(opts.motherRigOn));
    var initialLidDeg = opts.lidOpenDeg != null ? opts.lidOpenDeg : LID_SV_LOCK.openDeg;
    handle.setLidOpenDeg(initialLidDeg, Boolean(opts.animateInitialLid));
    if (binding.slots.length > 0) {
      handle.setSlots(binding.slots, opts.activeSlotIndex != null ? opts.activeSlotIndex : -1);
    }

    stageMounts.set(canvas, handle);
    if (opts.enableG0Bridge !== false && typeof window !== "undefined") {
      var g0 = attachSmartModelG0Bridge(window, handle, {
        viewMode: viewMode,
        initialLidDeg: initialLidDeg,
        onDietFilter: opts.onDietFilter,
        onBayFocus: function (bIdx) {
          if (typeof opts.onSlotSelect === "function") {
            opts.onSlotSelect({ bayIndex: bIdx, slotId: "bay_" + (bIdx + 1), source: "g0" });
          }
        }
      });
      stageG0Bridges.set(canvas, g0);
    }

    canvas.dataset.sv3d = "webgl";
    canvas.dataset.svSeries = "B";
    canvas.dataset.svL5 = "L5@v01";
    canvas.dataset.svViewMode = viewMode;
    canvas.dataset.svShadowProfile = shadowProfile.id;
    canvas.dataset.svModel = viewMode === VIEW_MODES.SCENE_HYBRID ? "Child_Tray_B_lod1" : "Child_Tray_B";
    canvas.dataset.svModelTier = "r2";
    canvas.dataset.svGeoSource = handle.geoSource;
    canvas.dataset.svGlb = glbStatus;
    canvas.dataset.svMotherMeshes = String(handle.motherMeshCount);
    canvas.dataset.svGeo = String(handle.memoryGeometries());

    return {
      ok: true,
      level: "L0",
      handle: handle,
      viewMode: viewMode,
      shadowProfile: shadowProfile.id,
      geoSource: handle.geoSource,
      glbStatus: glbStatus,
      bindingCheck: binding
    };
  } catch (err) {
    return {
      ok: false,
      level: "L4",
      reason: err instanceof Error ? err.message : "stage_mount_failed"
    };
  }
}

function updateStage(canvas, patch) {
  var handle = stageMounts.get(canvas);
  if (!handle || !patch) return null;
  if (patch.refreshTokens) handle.refreshTokens();
  if (patch.cameraPreset) handle.setCameraPreset(patch.cameraPreset, patch.easeMs);
  if (patch.hotspotId !== undefined) handle.focusHotspot(patch.hotspotId, patch.bayIndex);
  if (patch.clipId) handle.playClip(patch.clipId, patch);
  else if (patch.lidOpenDeg != null) handle.setLidOpenDeg(patch.lidOpenDeg, Boolean(patch.animateLid));
  if (patch.slots) handle.setSlots(patch.slots, patch.activeSlotIndex != null ? patch.activeSlotIndex : -1, patch.clipHint);
  if (patch.motherRigOn != null) handle.setMotherRigVisible(patch.motherRigOn);
  if (patch.paused === true) handle.pause();
  if (patch.paused === false) handle.resume();
  canvas.dataset.svGeo = String(handle.memoryGeometries());
  return handle.getCameraState();
}

function getStageHandle(canvas) {
  return stageMounts.get(canvas) || null;
}

function unmountStage(canvas, reason) {
  var g0 = stageG0Bridges.get(canvas);
  if (g0) {
    g0.detach();
    stageG0Bridges.delete(canvas);
  }
  var handle = stageMounts.get(canvas);
  if (!handle) return null;
  var mem = handle.dispose();
  stageMounts.delete(canvas);
  if (canvas && canvas.dataset) {
    canvas.dataset.sv3d = "disposed";
    canvas.dataset.svGeo = String(mem.geometriesAfter);
  }
  emitBundleEvent("sv_bundle_demote_dispose", {
    reason: reason || "unmount",
    geometriesAfter: mem.geometriesAfter,
    baselineDelta: mem.baselineDelta
  });
  return mem;
}

function resizeAllStages() {
  stageMounts.forEach(function (handle) {
    handle.resize();
  });
}

/* ---- State Reducer (L5@v02 §4.1 Mother 9 States & §4.2 Child 12 States) ---- */
function padSixSlots(items) {
  var out = [null, null, null, null, null, null];
  if (!Array.isArray(items)) return out;
  for (var i = 0; i < 6; i++) {
    out[i] = items[i] ? Object.assign({}, items[i]) : null;
  }
  return out;
}

function countFilledSlots(slots) {
  return slots.filter(function (s) { return Boolean(s && s.skuId); }).length;
}

function countUniqueSkus(slots) {
  var set = new Set();
  slots.forEach(function (s) {
    if (s && s.skuId) set.add(s.skuId);
  });
  return set.size;
}

function countSkuOccurrences(slots, skuId) {
  return slots.filter(function (s) { return Boolean(s && s.skuId === skuId); }).length;
}

function recountCross(slots, limit) {
  var used = slots.filter(function (s) { return Boolean(s && s.fromCrossPool); }).length;
  return Math.max(0, (limit || 0) - used);
}

function detectDirectPassBranch(state) {
  // L5@v02 §7.4 & V-10: HK market / empty seasonal pool / switch off -> direct pass without blocking
  var mkt = String(state.market || "").toLowerCase();
  if (mkt === "en-hk" || mkt === "hk") return "hk_market_direct_pass";
  if (state.f2SwitchOff) return "switch_off_direct_pass";
  if (state.seasonPoolEmpty) return "season_pool_empty_direct_pass";
  return null;
}

function hasMtoInSlots(slots) {
  return slots.some(function (s) { return Boolean(s && s.isMto); });
}

function createInitialState(role) {
  return {
    role: role || "mother",
    flow: role === "hot_child" ? "hot_child_ready" : (role === "cold_p2" ? "S0_COLD_IDLE" : "master_ready"),
    mode: "master",
    market: "en-hk",
    poolId: "",
    poolName: "",
    curatedSlots: [null, null, null, null, null, null],
    slots: [null, null, null, null, null, null],
    rules: { minSkus: 2, maxQty: 6, maxPerSku: 2 },
    crossLimit: 2,
    crossLeft: 2,
    quote: null,
    tiers: null,
    trust: null,
    parcelNote: null,
    mtoSla: null,
    mtoCartHint: null,
    seasonPoolEmpty: false,
    f2SwitchOff: false,
    directPassBranch: "hk_market_direct_pass",
    boundaryCode: null,
    commitLockedUntil: 0,
    lastIdempotencyKey: null,
    commitCount: 0,
    duplicateBlockedCount: 0,
    toast: null,
    srMessage: null,
    activeHotspot: null,
    activeBayIndex: 0
  };
}

function computePostEditFlow(baseRole, nextSlots, state) {
  if (baseRole === "hot_child") return "hot_child_pool_edit";
  var directPass = detectDirectPassBranch(state);
  if (hasMtoInSlots(nextSlots) && !directPass) {
    return "mixed_mto_hint";
  }
  return "aux_editing";
}

function reduceBundle(state, intent) {
  var type = intent && intent.type;
  switch (type) {
    case "SET_MARKET": {
      var rawM = String(intent.market || "en-hk").toLowerCase();
      var m = rawM === "hk" ? "en-hk" : rawM;
      var nextDirect = detectDirectPassBranch(Object.assign({}, state, { market: m }));
      var nextFlow = state.flow;
      if (state.flow === "mixed_mto_hint" && nextDirect) {
        nextFlow = state.mode === "aux" ? "aux_editing" : "master_ready";
      } else if (hasMtoInSlots(state.slots) && !nextDirect && state.role === "mother" && (state.flow === "master_ready" || state.flow === "aux_editing")) {
        nextFlow = "mixed_mto_hint";
      }
      return Object.assign({}, state, {
        market: m,
        directPassBranch: nextDirect,
        flow: nextFlow
      });
    }

    case "HYDRATE_POOL": {
      var curated = padSixSlots(intent.curated || []);
      var initialSlots = padSixSlots(intent.restoredSlots || intent.curated || []);
      var rules = Object.assign({ minSkus: 2, maxQty: 6, maxPerSku: 2 }, intent.rules || {});
      var cLimit = intent.crossLimit != null ? intent.crossLimit : state.crossLimit;
      var nextMode = intent.restoredSlots ? "aux" : "master";
      var nextStateBase = Object.assign({}, state, {
        poolId: intent.poolId || state.poolId,
        poolName: intent.poolName || state.poolName,
        curatedSlots: curated,
        slots: initialSlots,
        rules: rules,
        crossLimit: cLimit,
        crossLeft: recountCross(initialSlots, cLimit),
        seasonPoolEmpty: Boolean(intent.seasonPoolEmpty),
        f2SwitchOff: Boolean(intent.f2SwitchOff),
        mode: nextMode
      });
      nextStateBase.directPassBranch = detectDirectPassBranch(nextStateBase);
      if (state.role === "hot_child") {
        nextStateBase.flow = "hot_child_ready";
      } else if (intent.introPeek) {
        nextStateBase.flow = "master_intro_peek";
      } else if (hasMtoInSlots(initialSlots) && !nextStateBase.directPassBranch) {
        nextStateBase.flow = "mixed_mto_hint";
      } else {
        nextStateBase.flow = nextMode === "aux" ? "aux_editing" : "master_ready";
      }
      return nextStateBase;
    }

    case "HYDRATE_TRUST":
      return Object.assign({}, state, {
        trust: intent.duty && intent.leadtime && intent.threshold
          ? { duty: intent.duty, leadtime: intent.leadtime, threshold: intent.threshold }
          : null
      });

    case "HYDRATE_ECO":
      return Object.assign({}, state, {
        parcelNote: intent.parcelNote || null,
        mtoSla: intent.mtoSla || null,
        mtoCartHint: intent.mtoCartHint || null
      });

    case "SET_QUOTE": {
      var nextQ = intent.quote || null;
      var nextT = intent.tiers !== undefined ? intent.tiers : state.tiers;
      var dp = detectDirectPassBranch(state);
      var mtoActive = (Boolean(nextQ && nextQ.hasMto) || hasMtoInSlots(state.slots)) && !dp;
      var qFlow = state.flow;
      if (state.role === "mother" && mtoActive && (state.flow === "master_ready" || state.flow === "aux_editing")) {
        qFlow = "mixed_mto_hint";
      }
      return Object.assign({}, state, {
        quote: nextQ,
        tiers: nextT,
        directPassBranch: dp,
        flow: qFlow
      });
    }

    case "DISMISS_INTRO_PEEK":
      if (state.flow !== "master_intro_peek") return state;
      return Object.assign({}, state, {
        flow: hasMtoInSlots(state.slots) && !detectDirectPassBranch(state) ? "mixed_mto_hint" : "master_ready"
      });

    case "TOGGLE_MOBILE_FLIP": {
      if (state.flow === "mobile_flip_compare") {
        var backMode = intent.selectMode || state.mode;
        return Object.assign({}, state, {
          mode: backMode,
          slots: backMode === "master" ? padSixSlots(state.curatedSlots) : state.slots,
          flow: backMode === "aux" ? "aux_editing" : "master_ready"
        });
      }
      return Object.assign({}, state, {
        flow: "mobile_flip_compare"
      });
    }

    case "ADD_SLOT": {
      var targetIdx = typeof intent.index === "number"
        ? intent.index
        : state.slots.findIndex(function (s) { return !s || !s.skuId; });

      if (targetIdx < 0 || targetIdx >= 6 || countFilledSlots(state.slots) >= (state.rules.maxQty || 6)) {
        return Object.assign({}, state, {
          boundaryCode: "MAX_QTY",
          flow: "boundary_nudge"
        });
      }
      if (intent.fromCrossPool && state.role === "hot_child") {
        // Hot Child strictly locks single pool — cross-pool redirects to Mother
        return Object.assign({}, state, { flow: "handoff_to_mother" });
      }
      if (intent.fromCrossPool && state.crossLeft <= 0) {
        return Object.assign({}, state, {
          boundaryCode: "CROSS_POOL_CAP",
          flow: "boundary_nudge"
        });
      }
      if (countSkuOccurrences(state.slots, intent.skuId) >= (state.rules.maxPerSku || 2)) {
        return Object.assign({}, state, {
          boundaryCode: "MAX_PER_SKU",
          flow: "boundary_nudge"
        });
      }

      var addedSlots = state.slots.slice();
      addedSlots[targetIdx] = {
        slotId: "bay_" + (targetIdx + 1),
        skuId: intent.skuId,
        title: intent.title || intent.skuId,
        qty: 1,
        isMto: Boolean(intent.isMto),
        fromCrossPool: Boolean(intent.fromCrossPool),
        productUrl: intent.productUrl || ""
      };
      return Object.assign({}, state, {
        slots: addedSlots,
        mode: "aux",
        boundaryCode: null,
        activeBayIndex: targetIdx,
        crossLeft: recountCross(addedSlots, state.crossLimit),
        directPassBranch: detectDirectPassBranch(state),
        flow: computePostEditFlow(state.role, addedSlots, state)
      });
    }

    case "SWAP_SLOT": {
      var sIdx = intent.index;
      if (sIdx == null || sIdx < 0 || sIdx >= 6) return state;
      if (intent.fromCrossPool && state.role === "hot_child") {
        return Object.assign({}, state, { flow: "handoff_to_mother" });
      }
      var curSlot = state.slots[sIdx];
      var extraCross = Boolean(intent.fromCrossPool) && !(curSlot && curSlot.fromCrossPool);
      if (extraCross && state.crossLeft <= 0) {
        return Object.assign({}, state, {
          boundaryCode: "CROSS_POOL_CAP",
          flow: "boundary_nudge"
        });
      }
      var otherSlots = state.slots.filter(function (_, idx) { return idx !== sIdx; });
      if (countSkuOccurrences(otherSlots, intent.skuId) >= (state.rules.maxPerSku || 2)) {
        return Object.assign({}, state, {
          boundaryCode: "MAX_PER_SKU",
          flow: "boundary_nudge"
        });
      }

      var swappedSlots = state.slots.slice();
      swappedSlots[sIdx] = {
        slotId: "bay_" + (sIdx + 1),
        skuId: intent.skuId,
        title: intent.title || intent.skuId,
        qty: 1,
        isMto: Boolean(intent.isMto),
        fromCrossPool: Boolean(intent.fromCrossPool),
        productUrl: intent.productUrl || ""
      };
      return Object.assign({}, state, {
        slots: swappedSlots,
        mode: "aux",
        boundaryCode: null,
        activeBayIndex: sIdx,
        crossLeft: recountCross(swappedSlots, state.crossLimit),
        directPassBranch: detectDirectPassBranch(state),
        flow: computePostEditFlow(state.role, swappedSlots, state)
      });
    }

    case "REMOVE_SLOT": {
      var rIdx = intent.index;
      if (rIdx == null || rIdx < 0 || rIdx >= 6 || !state.slots[rIdx]) return state;
      var candidate = state.slots.slice();
      candidate[rIdx] = null;
      if (countUniqueSkus(candidate) < (state.rules.minSkus || 2)) {
        return Object.assign({}, state, {
          boundaryCode: "MIN_SKUS",
          flow: "boundary_nudge"
        });
      }
      return Object.assign({}, state, {
        slots: candidate,
        mode: "aux",
        boundaryCode: null,
        activeBayIndex: rIdx,
        crossLeft: recountCross(candidate, state.crossLimit),
        directPassBranch: detectDirectPassBranch(state),
        flow: computePostEditFlow(state.role, candidate, state)
      });
    }

    case "REORDER_SLOTS": {
      var fromIdx = intent.from;
      var toIdx = intent.to;
      if (fromIdx == null || toIdx == null || fromIdx === toIdx || fromIdx < 0 || fromIdx >= 6 || toIdx < 0 || toIdx >= 6) {
        return state;
      }
      var reordered = state.slots.slice();
      var temp = reordered[fromIdx];
      reordered[fromIdx] = reordered[toIdx];
      reordered[toIdx] = temp;
      return Object.assign({}, state, {
        slots: reordered,
        mode: "aux",
        activeBayIndex: toIdx,
        flow: computePostEditFlow(state.role, reordered, state),
        srMessage: "Moved bay " + (fromIdx + 1) + " to bay " + (toIdx + 1)
      });
    }

    case "RESET_CURATED": {
      var resetSlots = padSixSlots(state.curatedSlots);
      return Object.assign({}, state, {
        slots: resetSlots,
        mode: "master",
        boundaryCode: null,
        crossLeft: recountCross(resetSlots, state.crossLimit),
        flow: state.role === "hot_child" ? "hot_child_ready" : "master_ready"
      });
    }

    case "CLEAR_BOUNDARY":
      if (state.flow !== "boundary_nudge") return state;
      return Object.assign({}, state, {
        boundaryCode: null,
        flow: computePostEditFlow(state.role, state.slots, state)
      });

    case "HANDOFF_MOTHER":
      return Object.assign({}, state, {
        flow: "handoff_to_mother"
      });

    case "ATTEMPT_COMMIT": {
      var now = Date.now();
      var key = idempotencyKey(state.market, state.poolId, state.mode, state.slots);
      if (now < state.commitLockedUntil || (state.lastIdempotencyKey === key && state.flow === "submitting_cart")) {
        emitBundleEvent("sv_bundle_cart_commit", {
          idempotencyKey: key,
          mode: state.mode,
          blockedDuplicate: true,
          slotCount: countFilledSlots(state.slots),
          hasMto: hasMtoInSlots(state.slots),
          directPassBranch: detectDirectPassBranch(state)
        });
        return Object.assign({}, state, {
          duplicateBlockedCount: state.duplicateBlockedCount + 1,
          toast: intent.duplicateMessage || "Set already queued — duplicate click ignored."
        });
      }
      emitBundleEvent("sv_bundle_cart_commit", {
        idempotencyKey: key,
        mode: state.mode,
        blockedDuplicate: false,
        slotCount: countFilledSlots(state.slots),
        hasMto: hasMtoInSlots(state.slots),
        directPassBranch: detectDirectPassBranch(state)
      });
      return Object.assign({}, state, {
        flow: "submitting_cart",
        lastIdempotencyKey: key,
        commitCount: state.commitCount + 1,
        commitLockedUntil: now + (intent.lockMs || 2500),
        toast: null
      });
    }

    case "CANCEL_COMMIT":
      if (state.flow !== "submitting_cart") return state;
      return Object.assign({}, state, {
        commitLockedUntil: 0,
        flow: state.mode === "aux"
          ? computePostEditFlow(state.role, state.slots, state)
          : (state.role === "hot_child" ? "hot_child_ready" : "master_ready")
      });

    case "COMMIT_OK":
      return Object.assign({}, state, {
        flow: "added_to_cart",
        commitLockedUntil: Date.now() + 1800,
        toast: null
      });

    case "TIMEOUT_FALLBACK":
      return Object.assign({}, state, {
        flow: "timeout_fallback",
        commitLockedUntil: 0,
        toast: intent.message || "Request timed out. Your selected items are preserved."
      });

    case "RETRY_FROM_TIMEOUT":
      return Object.assign({}, state, {
        toast: null,
        flow: state.mode === "aux"
          ? computePostEditFlow(state.role, state.slots, state)
          : (state.role === "hot_child" ? "hot_child_ready" : "master_ready")
      });

    default:
      return state;
  }
}

function persistDraft(state) {
  if (!state || !state.poolId) return;
  try {
    if (typeof sessionStorage === "undefined") return;
    sessionStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({
        poolId: state.poolId,
        slots: state.slots,
        mode: state.mode
      })
    );
  } catch (_e) {}
}

function loadDraftSlots(poolId) {
  try {
    if (typeof sessionStorage === "undefined") return null;
    var raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    var parsed = JSON.parse(raw);
    if (poolId && parsed.poolId && parsed.poolId !== poolId) return null;
    return Array.isArray(parsed.slots) ? parsed.slots : null;
  } catch (_e) {
    return null;
  }
}

function saveMotherHandoff(poolId, slots) {
  var skus = (slots || []).map(function (s) { return s && s.skuId ? s.skuId : ""; });
  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({ poolId: poolId, activeSlotSkus: skus, ts: Date.now() }));
    }
  } catch (_e) {}
  return skus;
}

function consumeMotherHandoff() {
  try {
    if (typeof sessionStorage === "undefined") return null;
    var raw = sessionStorage.getItem(HANDOFF_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(HANDOFF_KEY);
    return JSON.parse(raw);
  } catch (_e) {
    return null;
  }
}

function buildMotherHandoffUrl(poolId, slots, overrideBaseUrl) {
  var skus = saveMotherHandoff(poolId, slots);
  var basePath = overrideBaseUrl || "";
  if (!basePath) {
    if (typeof window !== "undefined" && window.SpaceVanta && window.SpaceVanta.market && window.SpaceVanta.market.buildPath) {
      basePath = window.SpaceVanta.market.buildPath("pages/bundles");
    } else if (typeof window !== "undefined" && window.SpaceVanta && window.SpaceVanta.market && window.SpaceVanta.market.get) {
      var mk = window.SpaceVanta.market.get();
      var slug = (mk && mk.slug) ? String(mk.slug).toLowerCase() : ((mk && mk.key) ? ("en-" + String(mk.key).toLowerCase()) : "en-hk");
      basePath = "/" + slug + "/pages/bundles";
    } else {
      var m = (typeof location !== "undefined" && /^\/(en-(?:us|gb|au|ca|sg|hk))(?=\/|$)/i.exec(location.pathname));
      var prefix = m ? ("/" + m[1].toLowerCase()) : "/en-hk";
      basePath = prefix + "/pages/bundles";
    }
  }
  var sep = basePath.indexOf("?") === -1 ? "?" : "&";
  var url = basePath + sep + "poolId=" + encodeURIComponent(poolId || "") +
    "&activeSlotSkus=" + encodeURIComponent(skus.filter(Boolean).join(","));
  emitBundleEvent("sv_bundle_handoff_mother", {
    poolId: poolId || "",
    activeSlotSkus: skus.filter(Boolean),
    targetPath: url
  });
  return url;
}

function idempotencyKey(market, poolId, mode, slots) {
  var sig = (slots || [])
    .map(function (s, idx) { return s && s.skuId ? (idx + ":" + s.skuId + ":" + (s.qty || 1)) : (idx + ":_"); })
    .join("|");
  var bucket = Math.floor(Date.now() / 60000);
  var raw = [market || "en-hk", poolId || "default", mode || "master", sig, bucket].join("|");
  var h = 0;
  for (var i = 0; i < raw.length; i++) {
    h = ((h * 31) + raw.charCodeAt(i)) | 0;
  }
  return "bdl_" + Math.abs(h).toString(16) + "_" + bucket;
}

function dispatch(state, intent, mode) {
  var next = reduceBundle(state, intent);
  if (mode !== "ephemeral") {
    persistDraft(next);
  }
  return next;
}

var BundleDriver = {
  version: SERIES_B_VERSION,
  series: "B",
  l5Version: "L5@v01",
  VIEW_MODES: VIEW_MODES,
  SHADOW_PROFILES: SHADOW_PROFILES,
  P2_CRITICAL_DAMPING: P2_CRITICAL_DAMPING,
  DIET_FILTER_PILLS: DIET_FILTER_PILLS,
  selectShadowProfile: selectShadowProfile,
  selectDrawerDensity: selectDrawerDensity,
  evaluateBay6PrivilegeState: evaluateBay6PrivilegeState,
  criticalDampingEase: criticalDampingEase,
  AssetAdapter: AssetAdapter,
  BAY_ENVELOPE: BAY_ENVELOPE,
  autoFitExternalSkuToBay: autoFitExternalSkuToBay,
  SMART_MODEL_G0_CONTRACT: SMART_MODEL_G0_CONTRACT,
  validateContractPayload: validateContractPayload,
  attachSmartModelG0Bridge: attachSmartModelG0Bridge,
  syncAgentSlotG0Dom: syncAgentSlotG0Dom,
  BUNDLE_ENDPOINTS: BUNDLE_ENDPOINTS,
  hasConfiguredBundleWorker: hasConfiguredBundleWorker,
  planBaysFromWorker: planBaysFromWorker,
  bayGlbUrl: bayGlbUrl,
  formatOfferFromWorker: formatOfferFromWorker,
  safeJoin: safeJoin,
  runBundleWorkerFeed: runBundleWorkerFeed,
  fetchLiveBundleFeed: fetchLiveBundleFeed,
  rig: BUNDLE_MOTHER_RIG,
  promoteTiming: DEFAULT_PROMOTE_TIMING,
  createInitialState: createInitialState,
  dispatch: dispatch,
  reduceBundle: reduceBundle,
  reducePromote: reducePromote,
  s2DurationMs: s2DurationMs,
  s4DurationMs: s4DurationMs,
  mountStage: mountStage,
  updateStage: updateStage,
  getStageHandle: getStageHandle,
  unmountStage: unmountStage,
  resizeAllStages: resizeAllStages,
  getActiveStageCount: getActiveStageCount,
  idempotencyKey: idempotencyKey,
  persistDraft: persistDraft,
  loadDraftSlots: loadDraftSlots,
  saveMotherHandoff: saveMotherHandoff,
  consumeMotherHandoff: consumeMotherHandoff,
  buildMotherHandoffUrl: buildMotherHandoffUrl,
  isReducedMotion: isReducedMotion,
  emitEvent: emitBundleEvent
};

if (typeof window !== "undefined") {
  window.BundleDriver = BundleDriver;
  window.addEventListener("resize", function () {
    resizeAllStages();
  }, { passive: true });
}

export {
  AssetAdapter,
  BAY_ENVELOPE,
  BUNDLE_ENDPOINTS,
  BundleDriver,
  DIET_FILTER_PILLS,
  P2_CRITICAL_DAMPING,
  SERIES_B_VERSION,
  SHADOW_PROFILES,
  SMART_MODEL_G0_CONTRACT,
  VIEW_MODES,
  attachSmartModelG0Bridge,
  autoFitExternalSkuToBay,
  bayGlbUrl,
  buildMotherHandoffUrl,
  consumeMotherHandoff,
  createInitialState,
  criticalDampingEase,
  dispatch,
  emitBundleEvent,
  evaluateBay6PrivilegeState,
  fetchLiveBundleFeed,
  formatOfferFromWorker,
  getActiveStageCount,
  getStageHandle,
  hasConfiguredBundleWorker,
  idempotencyKey,
  loadDraftSlots,
  mountStage,
  persistDraft,
  planBaysFromWorker,
  reduceBundle,
  reducePromote,
  resizeAllStages,
  runBundleWorkerFeed,
  safeJoin,
  saveMotherHandoff,
  selectDrawerDensity,
  selectShadowProfile,
  syncAgentSlotG0Dom,
  unmountStage,
  updateStage,
  validateContractPayload,
  validateSlotBindings
};
export default BundleDriver;
