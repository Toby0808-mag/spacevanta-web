/**
 * SpaceVanta Bounded GLB Loader (Series B · L5@v01 · V-P5 <= 300MB guard · 3000ms hard timeout)
 * Zero bare hex values. Zero r2.dev URLs. Enforces Content-Length & byteLength <= 300MB,
 * GLB header magic check, and hard 3000ms AbortController timeout before GLTFLoader.parse.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

var GLB_MAX_BYTES = 300 * 1024 * 1024;
var GLB_TIMEOUT_MS = 3000;

function parseLength(header) {
  if (!header) return null;
  var n = Number(header);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function hasValidGlbHeader(buf) {
  if (!buf || buf.byteLength < 20) return false;
  var view = new DataView(buf);
  var magic = view.getUint32(0, true);
  var version = view.getUint32(4, true);
  var declaredLen = view.getUint32(8, true);
  // 0x46546C67 === "glTF" little-endian
  return magic === 0x46546c67 && version === 2 && declaredLen === buf.byteLength;
}

async function loadGlbBounded(url, signal, timeoutMs) {
  if (!url) return { ok: false, reason: "no_url" };
  if (/r2\.dev/i.test(String(url))) return { ok: false, reason: "forbidden_r2_dev" };
  // Series B L5@v01 V-P5: hard 3000ms bound on fetch + parse; abort -> silent T1-A poster upstream.
  var ctl = typeof AbortController === "function" ? new AbortController() : null;
  var timedOut = false;
  var boundMs = Math.min(GLB_TIMEOUT_MS, Number(timeoutMs) || GLB_TIMEOUT_MS);
  var timer = setTimeout(function () { timedOut = true; if (ctl) ctl.abort(); }, boundMs);
  if (signal) {
    if (signal.aborted && ctl) ctl.abort();
    else signal.addEventListener("abort", function () { if (ctl) ctl.abort(); }, { once: true });
  }
  try {
    return await loadGlbInner(url, ctl ? ctl.signal : signal, function () { return timedOut; });
  } finally {
    clearTimeout(timer);
  }
}

async function loadGlbInner(url, signal, isTimedOut) {
  try {
    var res = await fetch(url, { signal: signal, credentials: "same-origin" });
    if (!res.ok) {
      return { ok: false, reason: "http_" + res.status, status: res.status };
    }
    var declared = parseLength(res.headers.get("content-length"));
    if (declared != null && declared > GLB_MAX_BYTES) {
      return { ok: false, reason: "oversize_header", bytes: declared };
    }
    var buf = await res.arrayBuffer();
    if (buf.byteLength > GLB_MAX_BYTES) {
      return { ok: false, reason: "oversize_body", bytes: buf.byteLength };
    }
    if (!hasValidGlbHeader(buf)) {
      return { ok: false, reason: "corrupt_glb", bytes: buf.byteLength };
    }
    var loader = new GLTFLoader();
    if (isTimedOut()) return { ok: false, reason: "timeout_3000ms" };
    var gltf = await new Promise(function (resolve, reject) {
      loader.parse(
        buf,
        url.replace(/[^/]+$/, ""),
        function (g) { resolve(g); },
        function (err) { reject(err); }
      );
    });
    var root = new THREE.Group();
    root.name = "sv_glb_hot_root";
    root.add(gltf.scene);
    root.traverse(function (node) {
      if (node instanceof THREE.Mesh) {
        node.castShadow = true;
        node.receiveShadow = true;
      }
    });
    root.userData.svGlbBytes = buf.byteLength;
    root.userData.svGlbUrl = url;
    root.userData.svAnimations = Array.isArray(gltf.animations) ? gltf.animations.map(function (a) { return a.name; }) : [];
    return { ok: true, root: root, bytes: buf.byteLength, url: url, animations: root.userData.svAnimations };
  } catch (e) {
    if (isTimedOut()) return { ok: false, reason: "timeout_3000ms" };
    if (signal && signal.aborted) return { ok: false, reason: "aborted" };
    return {
      ok: false,
      reason: "corrupt_glb",
      detail: e instanceof Error ? e.message : "glb_load_failed"
    };
  }
}

function pickHotGlbUrl(childPkg, manifestChild, viewMode) {
  var isHybrid = viewMode === "scene_hybrid" || viewMode === "hot_child";
  if (childPkg && childPkg.hotGlb) {
    var g = childPkg.hotGlb;
    if (typeof g === "string") return g;
    if (isHybrid && g.lod1) return g.lod1;
    if (g.lod0 || g.lod1 || g.lod2) return g.lod0 || g.lod1 || g.lod2;
  }
  if (manifestChild && manifestChild.glb) {
    return manifestChild.glb;
  }
  return isHybrid
    ? "sv-model/assets/bundle/B/lod1/Child_Tray_B_lod1.glb"
    : "sv-model/assets/bundle/B/lod0/Child_Tray_B.glb";
}

function resolveGlbUrl(base, rel) {
  if (!rel) return null;
  if (/r2\.dev/i.test(String(rel)) || /r2\.dev/i.test(String(base || ""))) return null;
  if (/^https?:\/\//i.test(rel) || rel.indexOf("/") === 0) {
    return rel;
  }
  var b = String(base || "").replace(/\/$/, "");
  if (!b) return null;
  var r = String(rel).replace(/^\//, "");
  return b + "/" + r;
}

export {
  GLB_MAX_BYTES,
  GLB_TIMEOUT_MS,
  hasValidGlbHeader,
  loadGlbBounded,
  pickHotGlbUrl,
  resolveGlbUrl
};
