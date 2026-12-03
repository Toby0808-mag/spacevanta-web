/**
 * Shopline Metafield Auto-Capture, Cron Sync & HMAC Webhook Pipeline
 * Aligned with design/workers/catalog/L5/v01/L5_worker_catalog_v01.md §2 & §4.
 */
import { evaluateProductCompliance } from './sanitizer.js';

const VALID_POOLS = new Set([
  'pool_1', 'pool_2', 'pool_3', 'pool_4', 'pool_5',
  'mto_bespoke', 'privilege_tasting', 'none'
]);

const VALID_FORM_FACTORS = new Set([
  'pouch', 'stick_box', 'tin_jar', 'craft_box', 'flat_case', 'cup', 'tasting_sachet'
]);

const EXPLICIT_EDIBLE_SKUS = new Set(['P5-02R', 'P5-06']);

const MARKET_CURRENCIES = {
  hk: { currency: 'HKD', fxFromUsd: 7.80 },
  us: { currency: 'USD', fxFromUsd: 1.00 },
  gb: { currency: 'GBP', fxFromUsd: 0.80 },
  ca: { currency: 'CAD', fxFromUsd: 1.38 },
  au: { currency: 'AUD', fxFromUsd: 1.54 },
  sg: { currency: 'SGD', fxFromUsd: 1.35 }
};

function safeJsonParse(raw, fallback) {
  if (raw == null) return fallback;
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(String(raw));
  } catch {
    return fallback;
  }
}

/**
 * Extract metafields of a given namespace into a flat key -> value map.
 * Accepts either array [{namespace, key, value}] or nested object { sv_catalog: { ... } }.
 */
export function extractMetafields(rawMetafields, namespace) {
  const out = {};
  if (!rawMetafields) return out;
  if (Array.isArray(rawMetafields)) {
    for (const mf of rawMetafields) {
      if (mf && mf.namespace === namespace && mf.key) {
        out[mf.key] = mf.value;
      }
    }
    return out;
  }
  if (typeof rawMetafields === 'object') {
    if (rawMetafields[namespace] && typeof rawMetafields[namespace] === 'object') {
      Object.assign(out, rawMetafields[namespace]);
    }
    for (const [k, v] of Object.entries(rawMetafields)) {
      if (k.startsWith(namespace + '.')) {
        out[k.slice(namespace.length + 1)] = v;
      }
    }
  }
  return out;
}

function parseTagPool(tagsRaw) {
  const list = Array.isArray(tagsRaw)
    ? tagsRaw
    : String(tagsRaw || '').split(',');
  for (const t of list) {
    const clean = String(t).trim().toLowerCase();
    if (clean.startsWith('sv_pool:')) {
      const candidate = clean.slice('sv_pool:'.length).trim();
      if (VALID_POOLS.has(candidate)) return candidate;
    }
  }
  return null;
}

function inferEligibleFlags(poolId, rawEligible) {
  const parsed = safeJsonParse(rawEligible, null);
  if (Array.isArray(parsed) && parsed.length > 0) {
    return parsed.map((x) => String(x).trim().toLowerCase()).filter(Boolean);
  }
  if (poolId === 'pool_5') return ['bundle', 'scene', 'mto_express'];
  if (poolId === 'mto_bespoke') return ['mto_bespoke'];
  if (poolId === 'privilege_tasting') return ['privilege'];
  if (/^pool_[1-4]$/.test(poolId)) return ['bundle', 'scene'];
  return [];
}

function inferFormFactor(poolId, rawFormFactor) {
  const norm = String(rawFormFactor || '').trim().toLowerCase().replace(/-/g, '_');
  if (VALID_FORM_FACTORS.has(norm)) return norm;
  if (poolId === 'privilege_tasting') return 'tasting_sachet';
  if (/^pool_[1-3]$/.test(poolId)) return 'pouch';
  return 'craft_box';
}

function inferEdible(poolId, skuId, complianceExt) {
  if (complianceExt && typeof complianceExt.edible === 'boolean') {
    return complianceExt.edible ? 1 : 0;
  }
  if (complianceExt && (complianceExt.edible === 0 || complianceExt.edible === 1)) {
    return Number(complianceExt.edible);
  }
  if (/^pool_[1-3]$/.test(poolId)) return 1;
  if (EXPLICIT_EDIBLE_SKUS.has(skuId.toUpperCase())) return 1;
  return 0;
}

function toCents(val) {
  if (val == null || val === '') return 0;
  if (Number.isInteger(val) && val >= 100 && String(val).indexOf('.') === -1) {
    return val;
  }
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n * 100);
}

/**
 * Verify Shopline webhook HMAC-SHA256 signature (supports hex or base64).
 */
export async function verifyShoplineHmac(rawBody, signatureHeader, secret) {
  if (!secret || !signatureHeader) return false;
  const sig = String(signatureHeader).trim();
  if (!sig) return false;

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const macBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawBody));
  const bytes = new Uint8Array(macBuf);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  const b64 = btoa(bin);

  // Constant-time string compare
  const eq = (a, b) => {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
  };
  return eq(sig.toLowerCase(), hex) || eq(sig, b64);
}

/**
 * Normalize & upsert one Shopline product into D1 (catalog_items + catalog_market_offers + optional lab/seasonal).
 */
export async function upsertShoplineProduct(env, rawProduct) {
  const now = new Date().toISOString();
  const mf = extractMetafields(rawProduct.metafields, 'sv_catalog');
  const poolCandidate = String(mf.pool_id || parseTagPool(rawProduct.tags) || 'none').trim().toLowerCase();
  const poolId = VALID_POOLS.has(poolCandidate) ? poolCandidate : 'none';

  const variants = Array.isArray(rawProduct.variants) ? rawProduct.variants : [];
  const primaryVariant = variants[0] || {};
  const skuRaw = mf.sku_code || primaryVariant.sku || rawProduct.sku_code || rawProduct.handle || rawProduct.id;
  if (!skuRaw) {
    return { action: 'skipped', reason: 'missing_sku_code' };
  }
  const skuId = String(skuRaw).trim().toUpperCase();
  const statusStr = String(rawProduct.status || 'active').trim().toLowerCase();
  const isActiveInput = statusStr === 'active' && poolId !== 'none';

  const complianceExt = safeJsonParse(mf.compliance_ext, {});
  const compliance = evaluateProductCompliance({
    ...rawProduct,
    poolId,
    complianceExt
  });

  // Read existing seed row (if any) so we preserve existing GLB / cold poster / maker / lab ref on partial Shopline payloads
  const existing = await env.DB.prepare('SELECT * FROM catalog_items WHERE sku_id = ?')
    .bind(skuId)
    .first();

  const glbKey = mf.glb_key != null && String(mf.glb_key).trim() !== ''
    ? String(mf.glb_key).trim()
    : (existing ? existing.glb_key : null);

  let renderTier;
  if (glbKey) {
    renderTier = 'hero_3d';
  } else if (poolId === 'mto_bespoke') {
    renderTier = 'proxy_pedestal';
  } else {
    renderTier = 'auto_mproto';
  }

  const formFactor = inferFormFactor(poolId, mf.form_factor || (existing && existing.form_factor));
  const dietTags = safeJsonParse(mf.diet_tags, null) || safeJsonParse(existing && existing.diet_tags, []);
  const edible = inferEdible(poolId, skuId, complianceExt);
  const mfEngrave = mf.engrave_eligible === true || String(mf.engrave_eligible || '').toLowerCase() === 'true';
  const engraveEligible = poolId === 'pool_5' || poolId === 'mto_bespoke' || mfEngrave || Boolean(complianceExt.engrave_eligible) || (existing ? existing.engrave_eligible : 0) ? 1 : 0;

  const isQuarantined = compliance.complianceStatus === 'quarantined';
  const eligibleFlags = isQuarantined ? [] : inferEligibleFlags(poolId, mf.eligible ?? mf.eligible_flags);
  const active = isQuarantined ? 0 : (isActiveInput ? 1 : 0);

  const labReportRef = mf.lab_report_ref || complianceExt.lab_report_ref || (existing && existing.lab_report_ref) || `CNAS-2026-${skuId.replace(/[^A-Z0-9]/g, '')}`;
  const mtoFeaturedSlot = complianceExt.mto_slot != null ? Number(complianceExt.mto_slot) : (existing ? existing.mto_featured_slot : null);
  const textureThumbUrl = rawProduct.featured_media?.src
    || rawProduct.featured_media?.preview_image
    || (Array.isArray(rawProduct.media) && (rawProduct.media[0]?.src || rawProduct.media[0]?.preview_image))
    || rawProduct.image?.src
    || (Array.isArray(rawProduct.images) && rawProduct.images[0]?.src)
    || (existing && existing.texture_thumb_url)
    || null;
  const coldPosterKey = (mf.cold_poster_key != null && String(mf.cold_poster_key).trim() !== '' ? String(mf.cold_poster_key).trim() : null)
    || (existing && existing.cold_poster_key)
    || null;
  const maker = rawProduct.vendor || (existing && existing.maker) || 'Space Vanta Verified Workshop';

  await env.DB.prepare(
    `INSERT INTO catalog_items (
       sku_id, shopline_product_id, pool_id, title, maker, eligible_flags, edible, engrave_eligible,
       diet_tags, render_tier, form_factor, glb_key, cold_poster_key, texture_thumb_url,
       lab_report_ref, mto_featured_slot, source_origin, compliance_status, quarantine_reason, active, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'shopline_sync', ?, ?, ?, ?)
     ON CONFLICT(sku_id) DO UPDATE SET
       shopline_product_id = COALESCE(excluded.shopline_product_id, catalog_items.shopline_product_id),
       pool_id = CASE WHEN excluded.pool_id = 'none' THEN catalog_items.pool_id ELSE excluded.pool_id END,
       title = excluded.title,
       maker = excluded.maker,
       eligible_flags = excluded.eligible_flags,
       edible = excluded.edible,
       engrave_eligible = excluded.engrave_eligible,
       diet_tags = excluded.diet_tags,
       render_tier = excluded.render_tier,
       form_factor = excluded.form_factor,
       glb_key = excluded.glb_key,
       texture_thumb_url = COALESCE(excluded.texture_thumb_url, catalog_items.texture_thumb_url),
       lab_report_ref = COALESCE(excluded.lab_report_ref, catalog_items.lab_report_ref),
       mto_featured_slot = COALESCE(excluded.mto_featured_slot, catalog_items.mto_featured_slot),
       source_origin = 'shopline_sync',
       compliance_status = excluded.compliance_status,
       quarantine_reason = excluded.quarantine_reason,
       active = excluded.active,
       updated_at = excluded.updated_at`
  ).bind(
    skuId,
    rawProduct.id != null ? String(rawProduct.id) : null,
    poolId === 'none' && existing ? existing.pool_id : poolId,
    String(rawProduct.title || (existing && existing.title) || skuId),
    maker,
    JSON.stringify(eligibleFlags),
    edible,
    engraveEligible,
    JSON.stringify(Array.isArray(dietTags) ? dietTags : []),
    renderTier,
    formFactor,
    glbKey,
    coldPosterKey,
    textureThumbUrl,
    labReportRef,
    mtoFeaturedSlot,
    compliance.complianceStatus,
    compliance.quarantineReason,
    active,
    now
  ).run();

  // Market offers upsert + checkout_ready: 0 -> 1 automatic flip when real handle & variant_id present
  const handle = rawProduct.handle ? String(rawProduct.handle).trim() : null;
  const variantId = primaryVariant.id != null ? String(primaryVariant.id).trim() : (rawProduct.variant_id ? String(rawProduct.variant_id).trim() : null);
  const invQty = primaryVariant.inventory_quantity != null ? Number(primaryVariant.inventory_quantity) : 50;
  const inStock = invQty > 0 ? 1 : 0;
  const checkoutReady = (!isQuarantined && active === 1 && Boolean(handle) && Boolean(variantId)) ? 1 : 0;

  const allowedMarkets = Array.isArray(complianceExt.markets) && complianceExt.markets.length
    ? complianceExt.markets.map((m) => String(m).toLowerCase())
    : ['us', 'gb', 'ca', 'hk', 'au', 'sg'];

  const explicitMarketPrices = rawProduct.market_prices || {};
  const baseUsdCents = primaryVariant.price != null ? toCents(primaryVariant.price) : 1200;

  for (const mkt of allowedMarkets) {
    const cfg = MARKET_CURRENCIES[mkt];
    if (!cfg) continue;
    const mktOverride = explicitMarketPrices[mkt];
    const unitPriceCents = mktOverride != null
      ? toCents(mktOverride.price ?? mktOverride)
      : Math.round((baseUsdCents * cfg.fxFromUsd) / 10) * 10;
    const compareAtCents = primaryVariant.compare_at_price != null
      ? Math.round((toCents(primaryVariant.compare_at_price) * cfg.fxFromUsd) / 10) * 10
      : null;

    const ukZeroVat = mkt === 'gb'
      ? (complianceExt.uk_zero_vat != null ? (complianceExt.uk_zero_vat ? 1 : 0) : edible)
      : 0;
    const blockInfo = compliance.marketBlocks[mkt];
    const antiDumpingBlocked = blockInfo ? blockInfo.antiDumpingBlocked : 0;
    const customsRerouteSku = blockInfo
      ? blockInfo.customsRerouteSku
      : (mkt === 'us' && complianceExt.us_reroute_sku ? String(complianceExt.us_reroute_sku).toUpperCase() : null);

    await env.DB.prepare(
      `INSERT INTO catalog_market_offers (
         sku_id, market, currency, unit_price_cents, compare_at_cents, in_stock, inventory_qty,
         shopline_handle, shopline_variant_id, checkout_ready, uk_zero_vat, customs_reroute_sku,
         anti_dumping_blocked, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(sku_id, market) DO UPDATE SET
         currency = excluded.currency,
         unit_price_cents = excluded.unit_price_cents,
         compare_at_cents = excluded.compare_at_cents,
         in_stock = excluded.in_stock,
         inventory_qty = excluded.inventory_qty,
         shopline_handle = COALESCE(excluded.shopline_handle, catalog_market_offers.shopline_handle),
         shopline_variant_id = COALESCE(excluded.shopline_variant_id, catalog_market_offers.shopline_variant_id),
         checkout_ready = excluded.checkout_ready,
         uk_zero_vat = excluded.uk_zero_vat,
         customs_reroute_sku = COALESCE(excluded.customs_reroute_sku, catalog_market_offers.customs_reroute_sku),
         anti_dumping_blocked = excluded.anti_dumping_blocked,
         updated_at = excluded.updated_at`
    ).bind(
      skuId, mkt, cfg.currency, unitPriceCents, compareAtCents, inStock, invQty,
      handle, variantId, checkoutReady, ukZeroVat, customsRerouteSku, antiDumpingBlocked, now
    ).run();
  }

  // Optional seasonal swap rule from compliance_ext.season_swap_sku
  if (!isQuarantined && complianceExt.season_swap_sku) {
    const replSku = String(complianceExt.season_swap_sku).trim().toUpperCase();
    await env.DB.prepare(
      `INSERT OR REPLACE INTO catalog_seasonal_rules
       (rule_id, source_sku, replace_with_sku, warm_months_json, markets_json, warm_scene_poster_key, active)
       VALUES (?, ?, ?, '[5,6,7,8,9]', '["us","gb","ca","hk","au","sg"]', NULL, 1)`
    ).bind(`rule-warm-${skuId.toLowerCase()}-${replSku.toLowerCase()}`, skuId, replSku).run();
  }

  // Optional lab archive update
  if (complianceExt.lab_report_ref) {
    await env.DB.prepare(
      `INSERT OR REPLACE INTO catalog_lab_archives
       (lab_report_ref, sku_id, standard_tag, batch_no, tested_at, pdf_summary_url, raw_pouch_img_key, dg_overlabel_img_key, highlights_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      labReportRef,
      skuId,
      edible ? 'CNAS / FDA 21 CFR Verified' : 'ISO 17025 Material & Prop 65 Clear',
      `SV-${now.slice(0, 10)}-${skuId}`,
      now.slice(0, 10),
      complianceExt.pdf_summary_url || `/pages/quality-lab-reports?ref=${labReportRef}`,
      complianceExt.raw_pouch_img || null,
      complianceExt.overlabel_img || null,
      JSON.stringify(['Shopline Synced Lab Record'])
    ).run();
  }

  return {
    action: isQuarantined ? 'quarantined' : (active ? 'upserted' : 'deactivated'),
    skuId,
    renderTier,
    formFactor,
    checkoutReady: Boolean(checkoutReady),
    complianceStatus: compliance.complianceStatus,
    quarantineReason: compliance.quarantineReason,
    marketBlocks: compliance.marketBlocks
  };
}

/**
 * Normalize & upsert one Shopline Custom Collection with sv_scene.* metafields into catalog_scenes.
 */
export async function upsertShoplineSceneCollection(env, rawCollection) {
  const now = new Date().toISOString();
  const mf = extractMetafields(rawCollection.metafields, 'sv_scene');
  const enabledVal = mf.enabled;
  const isEnabled = enabledVal === true || String(enabledVal).toLowerCase() === 'true' || enabledVal === 1;

  const slug = String(rawCollection.handle || rawCollection.scene_slug || rawCollection.id || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-');
  if (!slug) {
    return { action: 'skipped', reason: 'missing_collection_handle' };
  }

  if (!isEnabled) {
    // Soft-disable if it already existed
    await env.DB.prepare('UPDATE catalog_scenes SET enabled = 0, updated_at = ? WHERE scene_slug = ?')
      .bind(now, slug)
      .run();
    return { action: 'disabled', sceneSlug: slug };
  }

  const anchorPool = VALID_POOLS.has(String(mf.anchor_pool || '').toLowerCase())
    ? String(mf.anchor_pool).toLowerCase()
    : 'pool_4';

  let defaultBays = safeJsonParse(mf.default_bay_skus, null);
  if (!Array.isArray(defaultBays) || defaultBays.length === 0) {
    // Fallback: take top 5-6 compliant SKUs from collection's linked products
    const linked = Array.isArray(rawCollection.products) ? rawCollection.products : [];
    defaultBays = linked
      .map((p) => String(p.sku_code || p.sku || (p.variants && p.variants[0]?.sku) || '').trim().toUpperCase())
      .filter(Boolean)
      .slice(0, 6);
  } else {
    defaultBays = defaultBays.map((s) => String(s).trim().toUpperCase()).filter(Boolean);
  }

  const caNonfood = safeJsonParse(mf.ca_nonfood_bays, null);
  const cornerMto = safeJsonParse(mf.corner_mto, null);
  const marketsAllowed = safeJsonParse(mf.markets_allowed, ['us', 'gb', 'ca', 'hk', 'au', 'sg']);

  await env.DB.prepare(
    `INSERT INTO catalog_scenes (
       scene_slug, shopline_collection_id, shopline_collection_handle, enabled,
       title_en, subtitle_en, pain_point_tag, anchor_pool, default_bay_skus,
       ca_nonfood_bays, hero_poster_key, warm_poster_key, corner_mto_json,
       markets_allowed, sort_order, source_origin, updated_at
     ) VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'shopline_sync', ?)
     ON CONFLICT(scene_slug) DO UPDATE SET
       shopline_collection_id = excluded.shopline_collection_id,
       shopline_collection_handle = excluded.shopline_collection_handle,
       enabled = 1,
       title_en = excluded.title_en,
       subtitle_en = excluded.subtitle_en,
       pain_point_tag = excluded.pain_point_tag,
       anchor_pool = excluded.anchor_pool,
       default_bay_skus = excluded.default_bay_skus,
       ca_nonfood_bays = excluded.ca_nonfood_bays,
       hero_poster_key = COALESCE(excluded.hero_poster_key, catalog_scenes.hero_poster_key),
       warm_poster_key = COALESCE(excluded.warm_poster_key, catalog_scenes.warm_poster_key),
       corner_mto_json = excluded.corner_mto_json,
       markets_allowed = excluded.markets_allowed,
       sort_order = excluded.sort_order,
       source_origin = 'shopline_sync',
       updated_at = excluded.updated_at`
  ).bind(
    slug,
    rawCollection.id != null ? String(rawCollection.id) : null,
    rawCollection.handle ? String(rawCollection.handle) : slug,
    String(rawCollection.title || slug),
    String(rawCollection.body_html || rawCollection.subtitle_en || ''),
    String(mf.pain_point_tag || rawCollection.pain_point_tag || 'Curated Routine'),
    anchorPool,
    JSON.stringify(defaultBays),
    Array.isArray(caNonfood) && caNonfood.length ? JSON.stringify(caNonfood.map((s) => String(s).toUpperCase())) : null,
    mf.hero_poster_key || rawCollection.image?.src || null,
    mf.warm_poster_key || null,
    cornerMto ? JSON.stringify(cornerMto) : null,
    JSON.stringify(Array.isArray(marketsAllowed) ? marketsAllowed : ['us', 'gb', 'ca', 'hk']),
    Number(mf.sort_order || 50),
    now
  ).run();

  return {
    action: 'upserted',
    sceneSlug: slug,
    anchorPool,
    defaultBaySkus: defaultBays
  };
}

/**
 * Resolve Shopline store domain & Admin read-only token (supports both standard & legacy secret names).
 */
function getShoplineCreds(env) {
  const token = env.SHOPLINE_ADMIN_ACCESS_TOKEN || env.SHOPLINE_ACCESS_TOKEN || '';
  const domain = env.SHOPLINE_STORE_DOMAIN
    || (env.SHOPLINE_HANDLE ? `${env.SHOPLINE_HANDLE}.myshopline.com` : '')
    || (token ? 'space-206e.myshopline.com' : '');
  return { domain, token };
}

/**
 * Fetch from Shopline Admin OpenAPI v20260901 (returns { json, link }).
 */
async function fetchFromShoplineAdmin(env, endpoint, params = {}) {
  const { domain, token } = getShoplineCreds(env);
  if (!domain || !token) return null;
  const ver = env.SHOPLINE_API_VERSION || 'v20260901';
  const base = /^https?:\/\//i.test(domain) ? domain.replace(/\/+$/, '') : `https://${domain}`;
  const cleanEndpoint = String(endpoint).replace(/^\/+/, '');
  const u = new URL(`${base}/admin/openapi/${ver}/${cleanEndpoint}`);
  for (const [k, v] of Object.entries(params)) {
    if (v != null && v !== '') u.searchParams.set(k, String(v));
  }
  const resp = await fetch(u.toString(), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json; charset=utf-8',
      Accept: 'application/json'
    }
  });
  if (!resp.ok) {
    throw new Error(`SHOPLINE_API_HTTP_${resp.status}`);
  }
  return {
    json: await resp.json(),
    link: resp.headers.get('link') || ''
  };
}

function extractNextPageInfo(linkHeader) {
  const m = /<([^>]*page_info=[^>]*)>;\s*rel="next"/i.exec(linkHeader || '');
  if (!m) return null;
  const pi = /[?&]page_info=([^&]+)/.exec(m[1]);
  return pi ? decodeURIComponent(pi[1]) : null;
}

/**
 * Paginate a Shopline Admin list endpoint respecting official max limit=50.
 */
async function fetchAllPaginated(env, endpoint, baseParams, extractArray, maxPages = 10) {
  const items = [];
  let pageInfo = null;
  for (let page = 0; page < maxPages; page++) {
    const params = pageInfo
      ? { limit: 50, page_info: pageInfo }
      : { ...baseParams, limit: 50 };
    const res = await fetchFromShoplineAdmin(env, endpoint, params);
    if (!res) break;
    const batch = extractArray(res.json);
    if (Array.isArray(batch) && batch.length > 0) {
      items.push(...batch);
    }
    pageInfo = extractNextPageInfo(res.link);
    if (!pageInfo || !batch || batch.length === 0) break;
  }
  return items;
}

/**
 * Hydrate resource metafields (Shopline products.json & custom_collections.json omit metafields inline).
 * Non-fatal: returns [] if scope/endpoint unavailable so sv_pool: tag fallback still works.
 */
async function hydrateResourceMetafields(env, resource, ownerId, namespace) {
  if (!ownerId) return [];
  const { token } = getShoplineCreds(env);
  if (!token) return [];
  try {
    const res = await fetchFromShoplineAdmin(
      env,
      `${resource}/${encodeURIComponent(String(ownerId))}/metafields.json`,
      { namespace, limit: 50 }
    );
    const list = res?.json?.metafields || res?.json?.data?.metafields || [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/**
 * Execute a sync batch (from Admin API or explicit sandbox payload).
 */
export async function runSyncBatch(env, { runType = 'manual', products = null, collections = null, reconcileFull = false } = {}) {
  const now = new Date().toISOString();
  const stateRow = await env.DB.prepare('SELECT cursor_value FROM catalog_sync_state WHERE sync_key = ?')
    .bind('products_incremental')
    .first();
  const cursor = stateRow ? stateRow.cursor_value : null;

  let productList = Array.isArray(products) ? products : null;
  let collectionList = Array.isArray(collections) ? collections : null;
  const fromLiveApi = productList === null || collectionList === null;

  if (productList === null) {
    productList = await fetchAllPaginated(
      env,
      'products/products.json',
      reconcileFull ? {} : { updated_at_min: cursor },
      (j) => j?.products || j?.data?.products || []
    );
  }

  if (collectionList === null) {
    try {
      collectionList = await fetchAllPaginated(
        env,
        'products/custom_collections.json',
        {},
        (j) => j?.custom_collections || j?.collections || j?.data?.collections || [],
        4
      );
    } catch {
      collectionList = [];
    }
  }

  const productResults = [];
  let quarantinedCount = 0;
  const seenShoplineIds = new Set();
  // Cap per-run metafield subrequests to stay safely inside Cloudflare Workers subrequest limits
  let mfFetchBudget = fromLiveApi ? 30 : 0;

  for (const p of productList) {
    if (p && p.id != null) seenShoplineIds.add(String(p.id));
    let enriched = p;
    if (fromLiveApi && p && !p.metafields && p.id != null && mfFetchBudget > 0) {
      mfFetchBudget -= 1;
      const mfs = await hydrateResourceMetafields(env, 'products', p.id, 'sv_catalog');
      if (mfs.length > 0) enriched = { ...p, metafields: mfs };
    }
    const r = await upsertShoplineProduct(env, enriched);
    if (r.action === 'quarantined') quarantinedCount += 1;
    productResults.push(r);
  }

  const sceneResults = [];
  for (const c of collectionList) {
    let enriched = c;
    if (fromLiveApi && c && !c.metafields && c.id != null && mfFetchBudget > 0) {
      mfFetchBudget -= 1;
      const mfs = await hydrateResourceMetafields(env, 'collections', c.id, 'sv_scene');
      if (mfs.length > 0) enriched = { ...c, metafields: mfs };
    }
    const r = await upsertShoplineSceneCollection(env, enriched);
    sceneResults.push(r);
  }

  // Daily full reconciliation: deactivate shopline_sync items no longer present in active Shopline list
  // Respects ALLOW_SEED_FALLBACK so transitional seed_v1 rows stay available until cutover completes.
  let deactivatedStale = 0;
  if (reconcileFull && productList.length > 0) {
    const syncedRows = (await env.DB.prepare(
      "SELECT sku_id, shopline_product_id FROM catalog_items WHERE source_origin = 'shopline_sync' AND active = 1"
    ).all()).results || [];
    for (const row of syncedRows) {
      if (row.shopline_product_id && !seenShoplineIds.has(String(row.shopline_product_id))) {
        await env.DB.prepare('UPDATE catalog_items SET active = 0, updated_at = ? WHERE sku_id = ?')
          .bind(now, row.sku_id)
          .run();
        deactivatedStale += 1;
      }
    }
    if (String(env.ALLOW_SEED_FALLBACK || 'true').toLowerCase() === 'false') {
      await env.DB.prepare("UPDATE catalog_items SET active = 0, updated_at = ? WHERE source_origin = 'seed_v1'")
        .bind(now)
        .run();
    }
  }

  await env.DB.prepare(
    `INSERT OR REPLACE INTO catalog_sync_state (sync_key, cursor_value, last_run_at, last_status)
     VALUES ('products_incremental', ?, ?, 'ok')`
  ).bind(now, now).run();

  const processedCount = productResults.length + sceneResults.length;
  await env.DB.prepare(
    `INSERT INTO catalog_sync_logs (run_type, processed_count, quarantined_count, details_json, created_at)
     VALUES (?, ?, ?, ?, ?)`
  ).bind(
    runType,
    processedCount,
    quarantinedCount,
    JSON.stringify({ products: productResults, scenes: sceneResults, deactivatedStale }),
    now
  ).run();

  return {
    ok: true,
    runType,
    processedCount,
    quarantinedCount,
    deactivatedStale,
    products: productResults,
    scenes: sceneResults,
    syncedAt: now
  };
}

/**
 * Handle verified Shopline webhook events (products/* & collections/*).
 */
export async function handleShoplineWebhookEvent(env, topic, payload) {
  const now = new Date().toISOString();
  const normTopic = String(topic || '').trim().toLowerCase();

  if (normTopic === 'products/delete') {
    const pid = payload && payload.id != null ? String(payload.id) : null;
    if (pid) {
      await env.DB.prepare('UPDATE catalog_items SET active = 0, updated_at = ? WHERE shopline_product_id = ?')
        .bind(now, pid)
        .run();
    }
    await env.DB.prepare(
      `INSERT INTO catalog_sync_logs (run_type, processed_count, quarantined_count, details_json, created_at)
       VALUES ('webhook:products/delete', 1, 0, ?, ?)`
    ).bind(JSON.stringify({ shopline_product_id: pid }), now).run();
    return { ok: true, topic: normTopic, action: 'deactivated', shoplineProductId: pid };
  }

  if (normTopic === 'products/create' || normTopic === 'products/update') {
    let enriched = payload;
    if (payload && !payload.metafields && payload.id != null) {
      const mfs = await hydrateResourceMetafields(env, 'products', payload.id, 'sv_catalog');
      if (mfs.length > 0) enriched = { ...payload, metafields: mfs };
    }
    const res = await upsertShoplineProduct(env, enriched);
    await env.DB.prepare(
      `INSERT INTO catalog_sync_logs (run_type, processed_count, quarantined_count, details_json, created_at)
       VALUES (?, 1, ?, ?, ?)`
    ).bind(`webhook:${normTopic}`, res.action === 'quarantined' ? 1 : 0, JSON.stringify(res), now).run();
    return { ok: true, topic: normTopic, result: res };
  }

  if (normTopic === 'collections/delete') {
    const cid = payload && payload.id != null ? String(payload.id) : null;
    if (cid) {
      await env.DB.prepare('UPDATE catalog_scenes SET enabled = 0, updated_at = ? WHERE shopline_collection_id = ?')
        .bind(now, cid)
        .run();
    }
    return { ok: true, topic: normTopic, action: 'disabled', shoplineCollectionId: cid };
  }

  if (normTopic === 'collections/create' || normTopic === 'collections/update') {
    let enriched = payload;
    if (payload && !payload.metafields && payload.id != null) {
      const mfs = await hydrateResourceMetafields(env, 'collections', payload.id, 'sv_scene');
      if (mfs.length > 0) enriched = { ...payload, metafields: mfs };
    }
    const res = await upsertShoplineSceneCollection(env, enriched);
    await env.DB.prepare(
      `INSERT INTO catalog_sync_logs (run_type, processed_count, quarantined_count, details_json, created_at)
       VALUES (?, 1, 0, ?, ?)`
    ).bind(`webhook:${normTopic}`, JSON.stringify(res), now).run();
    return { ok: true, topic: normTopic, result: res };
  }

  return { ok: true, topic: normTopic, action: 'ignored' };
}
