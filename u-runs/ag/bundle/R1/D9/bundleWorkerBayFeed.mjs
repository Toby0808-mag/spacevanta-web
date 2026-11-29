/**
 * SpaceVanta U1-bundle-R1 · D9 sandbox: bundle Worker → bay_1..bay_6 live feed (read-only).
 *
 * - Aligned to contracts/ENDPOINTS.md (v3.5) & workers/bundle/src/index.js (BUNDLE-WORKER-010K):
 *   GET bundle/pool?count=6, bundle/offer?count=6, bundle/featured, bundle/set.
 *   No SKU, product title, price or pool literal lives in this file.
 * - Transport is the production sv-core helper `SpaceVanta.api.get(key, path, params)` (GET only,
 *   3000 ms abort, never throws, returns null on any failure). POST routes (evaluate/signal) are NOT called here.
 * - Never throws, never blocks first paint: on null / malformed data the stage stays on the V-P5 poster
 *   and every label resolves to '' (zero "undefined", zero dangling "· ·").
 */

export const ENDPOINT_KEYS = ['bundle.pool', 'bundle.offer', 'bundle.featured', 'bundle.set'];

function str(v) {
  return v === undefined || v === null ? '' : String(v).trim();
}

/** Join only non-empty parts so a missing field can never render "· ·" or "undefined". */
export function safeJoin(parts, sep = ' · ') {
  return parts.map(str).filter((s) => s && s !== 'undefined' && s !== 'null').join(sep);
}

/** Normalise one Worker item record (supports BUNDLE-WORKER-010K live shape & legacy mProto shape). */
function normItem(rec) {
  if (!rec || typeof rec !== 'object') return null;
  const productId = str(rec.id || rec.productId || rec.product_id);
  const variantId = str(rec.variantId || rec.variant_id);
  const skuId = str(rec.skuId || rec.sku_id || variantId || productId);
  const mProtoId = str(rec.mProtoId || rec.m_proto_id || rec.model);
  if (!skuId && !mProtoId) return null;
  return {
    productId,
    variantId,
    skuId,
    mProtoId,
    title: str(rec.title || rec.name),
    image: str(rec.image),
    url: str(rec.url),
    available: rec.available !== false,
    mode: str(rec.mode),
    isMto: Boolean(rec.isMto || rec.is_mto || rec.mode === 'mto'),
    glb: str(rec.glb || rec.glbKey || rec.glb_key),
    variants: Number(rec.variants) || (Array.isArray(rec.options) ? rec.options.length : 0),
  };
}

/**
 * Build the 6-bay plan strictly from live Worker data.
 * Supports:
 *   1. GET /bundle/pool?count=6 -> { ok:true, sets:[{ id, title, handle, link, unlock, items:[...] }] }
 *   2. GET /bundle/featured or /bundle/set -> { ok:true, bundle:{ id, title, handle, link }, items:[...] }
 *   3. Legacy shape -> { currentPoolSkus / skus }
 * Returns null when the payload cannot drive any bay.
 */
export function planBaysFromWorker(payload, setIndex = 0) {
  if (!payload || typeof payload !== 'object') return null;
  if (payload.ok === false) return null;

  let activeSet = null;
  let allSets = [];
  let rawItems = [];

  if (Array.isArray(payload.sets) && payload.sets.length) {
    allSets = payload.sets.filter((s) => s && typeof s === 'object');
    activeSet = allSets[Math.max(0, Math.min(setIndex, allSets.length - 1))] || allSets[0];
    rawItems = Array.isArray(activeSet && activeSet.items) ? activeSet.items : [];
  } else if (Array.isArray(payload.items)) {
    activeSet = payload.bundle && typeof payload.bundle === 'object' ? payload.bundle : payload;
    rawItems = payload.items;
  } else if (Array.isArray(payload.currentPoolSkus) || Array.isArray(payload.skus)) {
    activeSet = payload;
    rawItems = Array.isArray(payload.currentPoolSkus) ? payload.currentPoolSkus : payload.skus;
  }

  const items = rawItems.map(normItem).filter(Boolean);
  if (!items.length) return null;

  const bays = [];
  for (let i = 0; i < 6; i++) {
    const it = items[i];
    bays.push(it ? { bay: 'bay_' + (i + 1), ...it } : { bay: 'bay_' + (i + 1), empty: true });
  }
  if (bays.every((b) => b.empty)) return null;

  return {
    workerVersion: str(payload.v || payload.version),
    setCount: allSets.length || 1,
    setIndex: allSets.length ? Math.max(0, Math.min(setIndex, allSets.length - 1)) : 0,
    poolId: str((activeSet && (activeSet.id || activeSet.poolId || activeSet.assigned_pool_id)) || payload.poolId),
    poolName: str((activeSet && (activeSet.title || activeSet.poolName || activeSet.assigned_pool_name)) || payload.poolName),
    handle: str(activeSet && activeSet.handle),
    link: str(activeSet && activeSet.link),
    unlock: activeSet && activeSet.unlock && typeof activeSet.unlock === 'object' ? activeSet.unlock : null,
    bays,
  };
}

/**
 * Resolve the GLB URL for a bay:
 *   1. Explicit Worker glb field wins;
 *   2. Explicit Worker mProtoId -> <modelsBase>/products/<mProtoId>/<mProtoId>_v01.glb;
 *   3. Optional caller-supplied resolver (e.g. manifest catalog) when Worker payload has no glb/mProtoId yet.
 */
export function bayGlbUrl(modelsBase, bay, bayIndex = 0, resolveModel = null) {
  const base = str(modelsBase).replace(/\/+$/, '');
  if (!base || bay.empty) return '';
  if (bay.glb) return /^https:\/\//.test(bay.glb) ? bay.glb : base + '/' + bay.glb.replace(/^\/+/, '');
  if (bay.mProtoId) return `${base}/products/${bay.mProtoId}/${bay.mProtoId}_v01.glb`;
  if (typeof resolveModel === 'function') {
    const rel = str(resolveModel(bay, bayIndex));
    if (rel) return /^https:\/\//.test(rel) ? rel : base + '/' + rel.replace(/^\/+/, '');
  }
  return '';
}

/**
 * Run the feed.
 * deps = { api, endpoints, modelsBase, setIndex?, resolveModel?, loadGlb(url), mount(bay, obj, meta), onState(s, d) }
 * Always resolves { state, httpMs, mounted, plan, offer, results }.
 */
export async function runBundleWorkerFeed(deps) {
  const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
  const now = () => (typeof performance !== 'undefined' ? performance : Date).now() - t0;
  const emit = (s, d) => { try { deps.onState && deps.onState(s, d || {}); } catch (_e) { /* never throw */ } };
  try {
    const ep = deps.endpoints || {};
    const poolPath = ep['bundle.pool'] || ep['bundle.featured'] || ep['bundle.set'];
    if (!deps.api || !poolPath) {
      emit('degraded_vp5', { reason: 'no_endpoint' });
      return { state: 'degraded_vp5', reason: 'no_endpoint', httpMs: 0, mounted: 0 };
    }
    emit('fetching');
    const data = await deps.api.get('bundle', poolPath, { count: 6 }, { ttl: 0 });
    const httpMs = Math.round(now());
    const plan = planBaysFromWorker(data, deps.setIndex || 0);
    if (!plan) {
      emit('degraded_vp5', { reason: data ? 'payload_unusable' : 'null_or_timeout', httpMs });
      return { state: 'degraded_vp5', reason: data ? 'payload_unusable' : 'null_or_timeout', httpMs, mounted: 0 };
    }
    let offer = null;
    if (ep['bundle.offer']) {
      offer = await deps.api.get('bundle', ep['bundle.offer'], { count: 6 }, { ttl: 0 });
    }
    emit('plan_ready', { plan, offer, httpMs });
    let mounted = 0;
    const results = await Promise.all(plan.bays.map(async (b, idx) => {
      const url = bayGlbUrl(deps.modelsBase, b, idx, deps.resolveModel);
      if (!url) return { bay: b.bay, ok: false, reason: b.empty ? 'empty' : 'no_url', productId: b.productId, title: b.title };
      const obj = await Promise.resolve(deps.loadGlb(url)).catch(() => null);
      if (!obj) return { bay: b.bay, ok: false, reason: 'glb_failed', url, productId: b.productId, title: b.title };
      deps.mount(b.bay, obj, b);
      mounted++;
      return { bay: b.bay, ok: true, url, productId: b.productId, variantId: b.variantId, title: b.title, available: b.available, glbSource: b.glb || b.mProtoId ? 'worker' : 'manifest_fallback' };
    }));
    const state = mounted === 6 ? 'live_6_of_6' : mounted ? 'live_partial' : 'degraded_vp5';
    emit(state, { plan, offer, results, httpMs, totalMs: Math.round(now()) });
    return { state, httpMs, totalMs: Math.round(now()), mounted, plan, offer, results };
  } catch (_e) {
    emit('degraded_vp5', { reason: 'exception_contained' });
    return { state: 'degraded_vp5', reason: 'exception_contained', httpMs: Math.round(now()), mounted: 0 };
  }
}
