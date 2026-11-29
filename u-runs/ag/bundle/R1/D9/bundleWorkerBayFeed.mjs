/**
 * SpaceVanta U1-bundle-R1 · D9 sandbox: bundle Worker → bay_1..bay_6 live feed (read-only).
 *
 * - Product list / SKU mapping / assigned pool / cross pool come ONLY from the bundle Worker response,
 *   addressed through endpoints-key names (bundle.resolve / bundle.rules / bundle.cross_pool /
 *   bundle.assigned_pool / bundle.curated_sets). No SKU, price or pool literal lives in this file.
 * - Transport is the production sv-core helper `SpaceVanta.api.get(key, path, params)` (GET only,
 *   3000 ms abort, never throws, returns null on any failure). bundle.quote is POST and is NOT called here.
 * - Never throws, never blocks first paint: on null / malformed data the stage stays on the V-P5 poster
 *   and every label resolves to '' (zero "undefined", zero dangling "· ·").
 */

export const ENDPOINT_KEYS = ['bundle.resolve', 'bundle.rules', 'bundle.cross_pool', 'bundle.assigned_pool', 'bundle.curated_sets'];

function str(v) {
  return v === undefined || v === null ? '' : String(v).trim();
}

/** Join only non-empty parts so a missing field can never render "· ·" or "undefined". */
export function safeJoin(parts, sep = ' · ') {
  return parts.map(str).filter((s) => s && s !== 'undefined' && s !== 'null').join(sep);
}

/** Normalise one Worker SKU record (contract: { skuId, mProtoId, isMto, glb? }). */
function normSku(rec) {
  if (!rec || typeof rec !== 'object') return null;
  const skuId = str(rec.skuId || rec.sku_id || rec.id);
  const mProtoId = str(rec.mProtoId || rec.m_proto_id || rec.model);
  if (!skuId && !mProtoId) return null;
  return { skuId, mProtoId, isMto: Boolean(rec.isMto || rec.is_mto), glb: str(rec.glb || rec.glbKey || rec.glb_key), name: str(rec.name || rec.title) };
}

/** Build the 6-bay plan strictly from Worker data. Returns null when the payload cannot drive 6 bays. */
export function planBaysFromWorker(pool) {
  if (!pool || typeof pool !== 'object') return null;
  const skus = (Array.isArray(pool.currentPoolSkus) ? pool.currentPoolSkus : Array.isArray(pool.skus) ? pool.skus : []).map(normSku).filter(Boolean);
  if (!skus.length) return null;
  const byId = new Map();
  skus.forEach((s) => { if (s.skuId) byId.set(s.skuId, s); if (s.mProtoId && !byId.has(s.mProtoId)) byId.set(s.mProtoId, s); });
  const order = Array.isArray(pool.curatedDefaultIds) && pool.curatedDefaultIds.length ? pool.curatedDefaultIds.map(str) : skus.map((s) => s.skuId || s.mProtoId);
  const bays = [];
  for (let i = 0; i < 6; i++) {
    const s = byId.get(order[i]);
    bays.push(s ? { bay: 'bay_' + (i + 1), ...s } : { bay: 'bay_' + (i + 1), empty: true });
  }
  if (bays.every((b) => b.empty)) return null;
  const rules = pool.rules && typeof pool.rules === 'object' ? pool.rules : null;
  return {
    poolId: str(pool.poolId || pool.assigned_pool_id || pool.id),
    poolName: str(pool.poolName || pool.assigned_pool_name),
    rules,
    crossPool: Array.isArray(pool.crossPoolSkus) ? pool.crossPoolSkus.map(normSku).filter(Boolean) : [],
    bays,
  };
}

/** Resolve the GLB URL for a bay: explicit Worker glb key wins, else models-base convention products/<mProtoId>/<mProtoId>_v01.glb. */
export function bayGlbUrl(modelsBase, bay) {
  const base = str(modelsBase).replace(/\/+$/, '');
  if (!base || bay.empty) return '';
  if (bay.glb) return /^https:\/\//.test(bay.glb) ? bay.glb : base + '/' + bay.glb.replace(/^\/+/, '');
  const id = bay.mProtoId;
  return id ? `${base}/products/${id}/${id}_v01.glb` : '';
}

/**
 * Run the feed. deps = { api, endpoints, modelsBase, market, loadGlb(url) -> Promise<Object3D|null>, mount(bayName, object3d), onState(state, detail) }
 * Always resolves { state, httpMs, mounted, plan }.
 */
export async function runBundleWorkerFeed(deps) {
  const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
  const now = () => (typeof performance !== 'undefined' ? performance : Date).now() - t0;
  const emit = (s, d) => { try { deps.onState && deps.onState(s, d || {}); } catch (_e) { /* never throw */ } };
  try {
    const ep = deps.endpoints || {};
    const path = ep['bundle.assigned_pool'] || ep['bundle.resolve'];
    if (!deps.api || !path) { emit('degraded_vp5', { reason: 'no_endpoint' }); return { state: 'degraded_vp5', reason: 'no_endpoint', httpMs: 0, mounted: 0 }; }
    emit('fetching');
    const m = deps.market || {};
    const data = await deps.api.get('bundle', path, { locale: m.slug || '', market: m.slug || '', country: m.country || '' }, { ttl: 0 });
    const httpMs = Math.round(now());
    const pool = data && (data.pool || data.bundle || data);
    const plan = planBaysFromWorker(pool);
    if (!plan) { emit('degraded_vp5', { reason: data ? 'payload_unusable' : 'null_or_timeout', httpMs }); return { state: 'degraded_vp5', reason: data ? 'payload_unusable' : 'null_or_timeout', httpMs, mounted: 0 }; }
    emit('plan_ready', { plan, httpMs });
    let mounted = 0;
    const results = await Promise.all(plan.bays.map(async (b) => {
      const url = bayGlbUrl(deps.modelsBase, b);
      if (!url) return { bay: b.bay, ok: false, reason: b.empty ? 'empty' : 'no_url' };
      const obj = await Promise.resolve(deps.loadGlb(url)).catch(() => null);
      if (!obj) return { bay: b.bay, ok: false, reason: 'glb_failed', url };
      deps.mount(b.bay, obj, b); mounted++;
      return { bay: b.bay, ok: true, url, skuId: b.skuId, mProtoId: b.mProtoId };
    }));
    const state = mounted === 6 ? 'live_6_of_6' : mounted ? 'live_partial' : 'degraded_vp5';
    emit(state, { plan, results, httpMs, totalMs: Math.round(now()) });
    return { state, httpMs, totalMs: Math.round(now()), mounted, plan, results };
  } catch (e) {
    emit('degraded_vp5', { reason: 'exception_contained' });
    return { state: 'degraded_vp5', reason: 'exception_contained', httpMs: Math.round(now()), mounted: 0 };
  }
}
