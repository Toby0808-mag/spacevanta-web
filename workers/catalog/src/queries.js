/**
 * Read-Only Query Layer for workers/catalog
 * - 1:1 compatible with web/public/sv-driver/catalog-adapter/schema.v1.json
 * - Strict explicit `market` parameter (default hk; NEVER reads Accept-Language)
 * - /en-ca/ Phase 1 non-food gate: edible = 0 AND anti_dumping_blocked = 0
 * - May-Sep warm-season thermal auto-swap with ?sv_season=off / ?season=off kill switch
 * - Internal Service Binding resolvers for workers/bundle
 */

const VALID_MARKETS = new Set(['hk', 'us', 'gb', 'ca', 'au', 'sg']);

const MARKET_CURRENCY = {
  hk: 'HKD',
  us: 'USD',
  gb: 'GBP',
  ca: 'CAD',
  au: 'AUD',
  sg: 'SGD'
};

const ALL_POOLS = [
  { id: 'pool_1', code: 'Pool 1', label: 'Specialty Coffee & Botanicals', edible: true },
  { id: 'pool_2', code: 'Pool 2', label: 'High-Fiber Morning & Pantry', edible: true },
  { id: 'pool_3', code: 'Pool 3', label: 'Clean Low-GI Snacks & Bites', edible: true },
  { id: 'pool_4', code: 'Pool 4', label: 'Compact Desk & Ritual Vessels', edible: false },
  { id: 'pool_5', code: 'Pool 5', label: '48h Laser Light-MTO Anchors', edible: false, laser48h: true }
];

const PROXY_PEDESTAL_GLB = 'sv-model/product/mto/SV_MTO_PROXY_PEDESTAL.glb';

function safeJson(raw, fallback) {
  if (raw == null) return fallback;
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(String(raw));
  } catch {
    return fallback;
  }
}

export function normalizeMarket(raw, defaultMarket = 'hk') {
  const s = String(raw || '').trim().toLowerCase();
  const code = s.includes('-') ? s.split('-').pop() : s;
  if (code === 'uk') return 'gb';
  return VALID_MARKETS.has(code) ? code : (VALID_MARKETS.has(defaultMarket) ? defaultMarket : 'hk');
}

export function isCaNonFoodGateActive(env, market) {
  return market === 'ca' && String(env.CA_PHASE1_NONFOOD_ONLY || 'true').toLowerCase() !== 'false';
}

/**
 * Determine active season ('warm'|'cool') respecting ?season=off and ?sv_season=off.
 */
export function resolveSeasonState(urlParams, warmMonths = [5, 6, 7, 8, 9]) {
  const svSeason = String(urlParams.get('sv_season') || '').trim().toLowerCase();
  const seasonParam = String(urlParams.get('season') || '').trim().toLowerCase();
  if (svSeason === 'off' || seasonParam === 'off' || seasonParam === 'cool') {
    return { active: 'cool', killed: svSeason === 'off' || seasonParam === 'off', month: null };
  }
  if (seasonParam === 'warm') {
    return { active: 'warm', killed: false, month: 7 };
  }
  const testMonthRaw = urlParams.get('testMonth') || urlParams.get('month');
  const month = testMonthRaw != null && testMonthRaw !== ''
    ? Number(testMonthRaw)
    : (new Date().getUTCMonth() + 1);
  return {
    active: warmMonths.includes(month) ? 'warm' : 'cool',
    killed: false,
    month
  };
}

async function loadActiveSeasonalMap(env, market, seasonState) {
  const rows = (await env.DB.prepare('SELECT * FROM catalog_seasonal_rules WHERE active = 1').all()).results || [];
  const rulesBySource = new Map();
  for (const r of rows) {
    const warmMonths = safeJson(r.warm_months_json, [5, 6, 7, 8, 9]);
    const markets = safeJson(r.markets_json, ['us', 'gb', 'ca']);
    const monthMatch = seasonState.active === 'warm' && (seasonState.month == null || warmMonths.includes(seasonState.month));
    const marketMatch = markets.includes(market);
    rulesBySource.set(r.source_sku, {
      ruleId: r.rule_id,
      sourceSku: r.source_sku,
      replaceWithSku: r.replace_with_sku,
      warmMonths,
      markets,
      warmScenePosterKey: r.warm_scene_poster_key || null,
      appliesNow: !seasonState.killed && monthMatch && marketMatch
    });
  }
  return rulesBySource;
}

function rowToSchemaItem(row, seasonRule, swappedFromSku = null) {
  const dietTags = safeJson(row.diet_tags, []);
  const eligibleFlags = safeJson(row.eligible_flags, ['bundle']);
  const hasGlb = Boolean(row.glb_key);
  const renderTier = row.render_tier === 'hero_3d' && hasGlb ? 'hero_3d' : (row.pool_id === 'mto_bespoke' && !hasGlb ? 'proxy_pedestal' : 'auto_mproto');
  const item = {
    id: row.sku_id.toLowerCase(),
    skuId: row.sku_id,
    pool: row.pool_id,
    title: row.title,
    maker: row.maker,
    eligible: eligibleFlags.includes('bundle') || eligibleFlags.includes('scene') || eligibleFlags.includes('privilege'),
    eligibleFlags,
    edible: Boolean(row.edible),
    renderTier,
    glbKey: row.glb_key || null,
    formFactor: row.form_factor || 'pouch',
    textureThumbUrl: row.texture_thumb_url || null,
    coldPosterKey: row.cold_poster_key || null,
    dietTags,
    labReportRef: row.lab_report_ref || 'CNAS-PENDING-REF',
    engraveEligible: Boolean(row.engrave_eligible),
    markets: row.market ? [row.market] : ['hk', 'us', 'gb', 'ca', 'au', 'sg'],
    seasonSwap: seasonRule
      ? {
          warmMonths: seasonRule.warmMonths,
          replaceWithSku: seasonRule.replaceWithSku,
          warmColdSceneIndex: 5
        }
      : null,
    shoplineProductId: row.shopline_product_id || null,
    shoplineHandle: row.shopline_handle || null,
    variantId: row.shopline_variant_id || null,
    checkoutReady: Boolean(row.checkout_ready && (row.shopline_handle || row.shopline_variant_id)),
    discountEligible: row.discount_eligible == null ? true : Boolean(row.discount_eligible),
    // Extended live offer fields (additive per Protocol 14 §4-7)
    currency: row.currency || 'HKD',
    unitPriceCents: Number(row.unit_price_cents || 0),
    compareAtCents: row.compare_at_cents != null ? Number(row.compare_at_cents) : null,
    inStock: Boolean(row.in_stock),
    inventoryQty: row.inventory_qty != null ? Number(row.inventory_qty) : null,
    ukZeroVat: Boolean(row.uk_zero_vat),
    antiDumpingBlocked: Boolean(row.anti_dumping_blocked),
    customsRerouteSku: row.customs_reroute_sku || null,
    sourceOrigin: row.source_origin || 'seed_v1'
  };
  if (swappedFromSku) {
    item.swappedFromSku = swappedFromSku;
    item.seasonActive = 'warm';
  }
  return item;
}

async function fetchMarketRows(env, market, { poolIn = null, caNonFood = false, includeBlocked = false } = {}) {
  const clauses = [
    "i.active = 1",
    "i.compliance_status = 'approved'",
    "o.market = ?"
  ];
  const binds = [market];

  if (poolIn && poolIn.length) {
    clauses.push(`i.pool_id IN (${poolIn.map(() => '?').join(',')})`);
    binds.push(...poolIn);
  }
  if (caNonFood) {
    clauses.push('i.edible = 0');
    clauses.push('o.anti_dumping_blocked = 0');
  } else if (!includeBlocked) {
    clauses.push('o.anti_dumping_blocked = 0');
  }

  const sql = `
    SELECT i.*, o.market, o.currency, o.unit_price_cents, o.compare_at_cents,
           o.in_stock, o.inventory_qty, o.shopline_handle, o.shopline_variant_id,
           o.checkout_ready, o.uk_zero_vat, o.customs_reroute_sku, o.anti_dumping_blocked
    FROM catalog_items i
    JOIN catalog_market_offers o ON o.sku_id = i.sku_id
    WHERE ${clauses.join(' AND ')}
    ORDER BY i.pool_id ASC, i.sku_id ASC
  `;
  return (await env.DB.prepare(sql).bind(...binds).all()).results || [];
}

/**
 * GET /catalog/bundle-pool?market=<mkt>&season=<auto|off>
 * 1:1 schema.v1.json compatible for zero-code CatalogFeedAdapter switchover.
 */
export async function queryBundlePool(env, urlParams) {
  const market = normalizeMarket(urlParams.get('market'), env.DEFAULT_MARKET || 'hk');
  const caNonFood = isCaNonFoodGateActive(env, market);
  const seasonState = resolveSeasonState(urlParams);
  const seasonalMap = await loadActiveSeasonalMap(env, market, seasonState);

  const rows = await fetchMarketRows(env, market, {
    poolIn: ['pool_1', 'pool_2', 'pool_3', 'pool_4', 'pool_5'],
    caNonFood
  });

  const bySku = new Map(rows.map((r) => [r.sku_id, r]));
  const items = [];
  const emitted = new Set();

  for (const row of rows) {
    const rule = seasonalMap.get(row.sku_id) || null;
    if (rule && rule.appliesNow && bySku.has(rule.replaceWithSku)) {
      const replRow = bySku.get(rule.replaceWithSku);
      if (!emitted.has(replRow.sku_id)) {
        emitted.add(replRow.sku_id);
        items.push(rowToSchemaItem(replRow, null, row.sku_id));
      }
      continue;
    }
    if (!emitted.has(row.sku_id)) {
      emitted.add(row.sku_id);
      items.push(rowToSchemaItem(row, rule, null));
    }
  }

  const pools = caNonFood
    ? ALL_POOLS.filter((p) => !p.edible)
    : ALL_POOLS.slice();

  return {
    schemaVersion: '1.0.0',
    specRef: 'SV-SPEC-04-v2.1',
    sourceMode: 'worker_catalog_live',
    market,
    currency: MARKET_CURRENCY[market] || 'HKD',
    seasonActive: seasonState.active,
    caNonFoodOnly: caNonFood,
    pools,
    items
  };
}

/**
 * Resolve one scene row with CA non-food filtering & warm-season thermal swaps.
 */
function buildResolvedScene(sceneRow, itemBySku, seasonalMap, market, caNonFood, seasonState) {
  const marketsAllowed = safeJson(sceneRow.markets_allowed, ['us', 'gb', 'ca', 'hk', 'au', 'sg']);
  if (!marketsAllowed.includes(market)) return null;

  const rawDefault = safeJson(sceneRow.default_bay_skus, []);
  const rawCa = safeJson(sceneRow.ca_nonfood_bays, null);
  const sourceSkus = (caNonFood && Array.isArray(rawCa) && rawCa.length > 0) ? rawCa : rawDefault;

  const resolvedItems = [];
  const swapsApplied = [];

  for (const rawSku of sourceSkus) {
    const sku = String(rawSku).toUpperCase();
    const rule = seasonalMap.get(sku);
    let targetSku = sku;
    let swappedFrom = null;

    if (rule && rule.appliesNow && itemBySku.has(rule.replaceWithSku)) {
      targetSku = rule.replaceWithSku;
      swappedFrom = sku;
    }

    const row = itemBySku.get(targetSku);
    if (!row) continue;
    if (caNonFood && (row.edible === 1 || row.anti_dumping_blocked === 1)) continue;
    if (row.anti_dumping_blocked === 1) continue;

    if (swappedFrom) {
      swapsApplied.push({ fromSku: swappedFrom, toSku: targetSku, reason: 'warm_season_thermal_guard' });
    }
    resolvedItems.push(rowToSchemaItem(row, seasonalMap.get(targetSku) || null, swappedFrom));
  }

  // Pure food scenes in CA fall below 3 compliant SKUs -> auto-hide
  if (caNonFood && resolvedItems.length < 3) {
    return null;
  }

  // Resolve cornerMto with US anti-dumping reroute if applicable
  let cornerMto = safeJson(sceneRow.corner_mto_json, null);
  if (cornerMto && cornerMto.sku) {
    const mtoRow = itemBySku.get(String(cornerMto.sku).toUpperCase());
    if (mtoRow && mtoRow.anti_dumping_blocked === 1 && mtoRow.customs_reroute_sku) {
      cornerMto = {
        ...cornerMto,
        reroutedFromSku: cornerMto.sku,
        sku: mtoRow.customs_reroute_sku
      };
    }
  }

  const warmActive = seasonState.active === 'warm' && swapsApplied.length > 0;
  return {
    sceneSlug: sceneRow.scene_slug,
    title: sceneRow.title_en,
    subtitle: sceneRow.subtitle_en || '',
    painPointTag: sceneRow.pain_point_tag || '',
    anchorPool: sceneRow.anchor_pool,
    discountMode: sceneRow.discount_mode || 'tier_routine',
    market,
    currency: MARKET_CURRENCY[market] || 'HKD',
    baySkus: resolvedItems.map((i) => i.skuId),
    items: resolvedItems,
    swapsApplied,
    heroPosterKey: warmActive && sceneRow.warm_poster_key ? sceneRow.warm_poster_key : sceneRow.hero_poster_key,
    warmPosterKey: sceneRow.warm_poster_key || null,
    cornerMto,
    sourceOrigin: sceneRow.source_origin || 'seed_v1',
    sortOrder: Number(sceneRow.sort_order || 100)
  };
}

export async function queryScenes(env, urlParams, singleSlug = null) {
  const market = normalizeMarket(urlParams.get('market'), env.DEFAULT_MARKET || 'hk');
  const caNonFood = isCaNonFoodGateActive(env, market);
  const seasonState = resolveSeasonState(urlParams);
  const seasonalMap = await loadActiveSeasonalMap(env, market, seasonState);

  // Fetch bundle + mto rows (includeBlocked=true so we can detect cornerMto reroutes cleanly)
  const rows = await fetchMarketRows(env, market, {
    poolIn: ['pool_1', 'pool_2', 'pool_3', 'pool_4', 'pool_5', 'mto_bespoke'],
    caNonFood: false,
    includeBlocked: true
  });
  const itemBySku = new Map(rows.map((r) => [r.sku_id, r]));

  const sceneRows = singleSlug
    ? (await env.DB.prepare('SELECT * FROM catalog_scenes WHERE enabled = 1 AND scene_slug = ?').bind(singleSlug).all()).results || []
    : (await env.DB.prepare('SELECT * FROM catalog_scenes WHERE enabled = 1 ORDER BY sort_order ASC, scene_slug ASC').all()).results || [];

  const scenes = [];
  for (const sr of sceneRows) {
    const resolved = buildResolvedScene(sr, itemBySku, seasonalMap, market, caNonFood, seasonState);
    if (resolved) scenes.push(resolved);
  }

  if (singleSlug) {
    return {
      ok: scenes.length > 0,
      market,
      currency: MARKET_CURRENCY[market] || 'HKD',
      seasonActive: seasonState.active,
      caNonFoodOnly: caNonFood,
      scene: scenes[0] || null
    };
  }

  return {
    ok: true,
    market,
    currency: MARKET_CURRENCY[market] || 'HKD',
    seasonActive: seasonState.active,
    caNonFoodOnly: caNonFood,
    scenes
  };
}

/**
 * GET /catalog/mto-slots?market=<mkt>&slot1=..&slot4=..
 */
export async function queryMtoSlots(env, urlParams) {
  const market = normalizeMarket(urlParams.get('market'), env.DEFAULT_MARKET || 'hk');
  const rows = await fetchMarketRows(env, market, {
    poolIn: ['pool_5', 'mto_bespoke'],
    caNonFood: false,
    includeBlocked: true
  });
  const bySku = new Map(rows.map((r) => [r.sku_id, r]));

  const requestedSlots = [
    urlParams.get('slot1'),
    urlParams.get('slot2'),
    urlParams.get('slot3'),
    urlParams.get('slot4')
  ].map((s) => (s ? String(s).trim().toUpperCase() : null));

  const defaults = ['P5-05', 'P5-08', 'P5-04', 'MTO-CON-01'];
  const slots = [];

  for (let i = 0; i < 4; i++) {
    const reqSku = requestedSlots[i] || defaults[i];
    let row = bySku.get(reqSku) || null;
    let reroutedFrom = null;

    if (row && row.anti_dumping_blocked === 1 && row.customs_reroute_sku && bySku.has(row.customs_reroute_sku)) {
      reroutedFrom = row.sku_id;
      row = bySku.get(row.customs_reroute_sku);
    }

    if (!row) {
      slots.push({
        slotIndex: i + 1,
        skuId: reqSku,
        found: false,
        renderTier: 'proxy_pedestal',
        glbKey: PROXY_PEDESTAL_GLB
      });
      continue;
    }

    const hasGlb = Boolean(row.glb_key);
    slots.push({
      slotIndex: i + 1,
      skuId: row.sku_id,
      found: true,
      title: row.title,
      track: row.pool_id === 'mto_bespoke' ? 'mto_bespoke' : 'mto_express',
      reroutedFromSku: reroutedFrom,
      renderTier: hasGlb ? 'hero_3d' : 'proxy_pedestal',
      glbKey: hasGlb ? row.glb_key : PROXY_PEDESTAL_GLB,
      proxyFallback: !hasGlb,
      labReportRef: row.lab_report_ref,
      shoplineHandle: row.shopline_handle,
      checkoutReady: Boolean(row.checkout_ready)
    });
  }

  return {
    ok: true,
    market,
    currency: MARKET_CURRENCY[market] || 'HKD',
    slots
  };
}

/**
 * GET /catalog/lab-reports?sku=<id>&pool=<pool_id>
 */
export async function queryLabReports(env, urlParams) {
  const sku = urlParams.get('sku') ? String(urlParams.get('sku')).trim().toUpperCase() : null;
  const pool = urlParams.get('pool') ? String(urlParams.get('pool')).trim().toLowerCase() : null;

  let sql = `
    SELECT l.*, i.pool_id, i.title
    FROM catalog_lab_archives l
    LEFT JOIN catalog_items i ON i.sku_id = l.sku_id
    WHERE 1=1
  `;
  const binds = [];
  if (sku) {
    sql += ' AND l.sku_id = ?';
    binds.push(sku);
  }
  if (pool) {
    sql += ' AND i.pool_id = ?';
    binds.push(pool);
  }
  sql += ' ORDER BY l.sku_id ASC LIMIT 100';

  const rows = (await env.DB.prepare(sql).bind(...binds).all()).results || [];
  return {
    ok: true,
    reports: rows.map((r) => ({
      labReportRef: r.lab_report_ref,
      skuId: r.sku_id,
      poolId: r.pool_id || null,
      title: r.title || null,
      standardTag: r.standard_tag,
      batchNo: r.batch_no,
      testedAt: r.tested_at,
      pdfSummaryUrl: r.pdf_summary_url,
      rawPouchImgKey: r.raw_pouch_img_key,
      dgOverlabelImgKey: r.dg_overlabel_img_key,
      highlights: safeJson(r.highlights_json, [])
    }))
  };
}

/**
 * INTERNAL Service Binding: POST /internal/resolve-skus
 * Returns exact market pricing, stock, pool, diet, thermal swaps, same-pool candidates & privilege tasting items.
 */
export async function internalResolveSkus(env, body) {
  const market = normalizeMarket(body.market, env.DEFAULT_MARKET || 'hk');
  const caNonFood = isCaNonFoodGateActive(env, market);
  const urlParams = new URLSearchParams();
  if (body.season) urlParams.set('season', String(body.season));
  if (body.sv_season) urlParams.set('sv_season', String(body.sv_season));
  if (body.testMonth != null) urlParams.set('testMonth', String(body.testMonth));
  const seasonState = resolveSeasonState(urlParams);
  const seasonalMap = await loadActiveSeasonalMap(env, market, seasonState);

  const allRows = await fetchMarketRows(env, market, {
    poolIn: ['pool_1', 'pool_2', 'pool_3', 'pool_4', 'pool_5', 'privilege_tasting', 'mto_bespoke'],
    caNonFood
  });
  const bySku = new Map(allRows.map((r) => [r.sku_id, r]));
  const byVariantId = new Map();
  const byProductId = new Map();
  for (const r of allRows) {
    if (r.shopline_variant_id) byVariantId.set(String(r.shopline_variant_id), r);
    if (r.shopline_product_id) byProductId.set(String(r.shopline_product_id), r);
  }

  const requested = Array.isArray(body.skus) ? body.skus.map((s) => String(s).trim()).filter(Boolean) : [];
  const resolved = {};
  const missing = [];

  for (const rawIdentifier of requested) {
    const upper = rawIdentifier.toUpperCase();
    const rule = seasonalMap.get(upper);
    let targetSku = upper;
    let swappedFrom = null;
    if (rule && rule.appliesNow && bySku.has(rule.replaceWithSku)) {
      targetSku = rule.replaceWithSku;
      swappedFrom = upper;
    }
    const row = bySku.get(targetSku) || byVariantId.get(rawIdentifier) || byProductId.get(rawIdentifier) || null;
    if (!row) {
      missing.push(rawIdentifier);
      continue;
    }
    const schemaItem = rowToSchemaItem(row, seasonalMap.get(row.sku_id) || null, swappedFrom);
    resolved[upper] = schemaItem;
    resolved[schemaItem.skuId] = schemaItem;
    if (row.shopline_variant_id) resolved[String(row.shopline_variant_id)] = schemaItem;
    if (row.shopline_product_id) resolved[String(row.shopline_product_id)] = schemaItem;
  }

  const privilegeCandidates = allRows
    .filter((r) => r.pool_id === 'privilege_tasting' && r.in_stock === 1)
    .map((r) => rowToSchemaItem(r, null, null));

  const poolCatalog = allRows
    .filter((r) => r.pool_id !== 'privilege_tasting' && r.pool_id !== 'mto_bespoke' && r.in_stock === 1)
    .map((r) => rowToSchemaItem(r, seasonalMap.get(r.sku_id) || null, null));

  return {
    ok: true,
    market,
    currency: MARKET_CURRENCY[market] || 'HKD',
    seasonActive: seasonState.active,
    caNonFoodOnly: caNonFood,
    resolved,
    missing,
    privilegeCandidates,
    poolCatalog
  };
}

/**
 * INTERNAL Service Binding: GET /internal/discount-entitled-pool
 * Supplies workers/bundle auto-discount sync with the exact deduplicated list of real Shopline product IDs
 * in pool_1..pool_5 that are active, approved, checkout_ready=1, and discount_eligible=1.
 */
export async function internalDiscountEntitledPool(env) {
  let hasDiscCol = false;
  try {
    const info = (await env.DB.prepare('PRAGMA table_info(catalog_items)').all()).results || [];
    hasDiscCol = info.some((c) => c.name === 'discount_eligible');
  } catch {
    hasDiscCol = false;
  }

  const sql = `
    SELECT DISTINCT i.sku_id, i.shopline_product_id, i.pool_id, i.title,
           ${hasDiscCol ? 'i.discount_eligible' : '1 AS discount_eligible'},
           o.shopline_variant_id, o.shopline_handle
    FROM catalog_items i
    JOIN catalog_market_offers o ON o.sku_id = i.sku_id
    WHERE i.active = 1
      AND i.compliance_status = 'approved'
      AND i.pool_id IN ('pool_1','pool_2','pool_3','pool_4','pool_5')
      ${hasDiscCol ? 'AND i.discount_eligible = 1' : ''}
      AND o.checkout_ready = 1
      AND i.shopline_product_id IS NOT NULL
      AND i.shopline_product_id <> ''
    ORDER BY i.shopline_product_id ASC, i.sku_id ASC
  `;

  const rows = (await env.DB.prepare(sql).all()).results || [];
  const pidSet = new Set();
  const skuSummaries = [];
  const seenSkus = new Set();

  for (const r of rows) {
    const pid = String(r.shopline_product_id || '').trim();
    if (pid) pidSet.add(pid);
    if (!seenSkus.has(r.sku_id)) {
      seenSkus.add(r.sku_id);
      skuSummaries.push({
        skuId: r.sku_id,
        shoplineProductId: pid,
        variantId: r.shopline_variant_id || null,
        handle: r.shopline_handle || null,
        pool: r.pool_id,
        title: r.title
      });
    }
  }

  const shoplineProductIds = [...pidSet].sort();
  const hashBuf = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(JSON.stringify(shoplineProductIds))
  );
  const entitledHash = Array.from(new Uint8Array(hashBuf), (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 16);

  return {
    ok: true,
    totalEntitledProducts: shoplineProductIds.length,
    shoplineProductIds,
    entitledHash,
    items: skuSummaries
  };
}

