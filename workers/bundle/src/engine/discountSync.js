/**
 * SpaceVanta Bundle r003 — D1-Driven Shopline PriceRule + DiscountCode Auto-Provisioning & Self-Healing Engine
 *
 * - Reads Plan 1-A tier rules from D1 `bundle_tier_rules` (SSOT)
 * - Pulls active, compliant, checkoutReady, discountEligible Shopline product IDs via `env.CATALOG`
 * - Creates / inspects / self-heals Shopline PriceRule + DiscountCode via OpenAPI v20260901:
 *     SV-ROUTINE-5       (min 3 items, 5% off)
 *     SV-ROUTINE-8       (min 4 items, 8% off)
 *     SV-ROUTINE-10      (min 6 items, 10% off)
 *     SV-ROUTINE-10-PRIV (min 5 paid items + member seat, 10% off)
 * - Positive ("5") + negative ("-5") value retry & automatic DELETE rollback on partial code failure
 * - Zero Checkout DOM/code edits; zero KV bindings; dryRun safe preview + retireAll clean rollback
 */
import { fetchDiscountEntitledPoolFromCatalog } from '../ports/catalogPort.js';

const FALLBACK_TIERS = [
  { tier_code: 'T1_5PCT', min_paid_count: 3, max_paid_count: 3, requires_privilege: 0, discount_pct: 5, auto_discount_tag: 'SV-ROUTINE-5' },
  { tier_code: 'T2_8PCT', min_paid_count: 4, max_paid_count: 5, requires_privilege: 0, discount_pct: 8, auto_discount_tag: 'SV-ROUTINE-8' },
  { tier_code: 'T3_10PCT', min_paid_count: 6, max_paid_count: 6, requires_privilege: 0, discount_pct: 10, auto_discount_tag: 'SV-ROUTINE-10' },
  { tier_code: 'T4_PRIV_10PCT', min_paid_count: 5, max_paid_count: 5, requires_privilege: 1, discount_pct: 10, auto_discount_tag: 'SV-ROUTINE-10-PRIV' }
];

export async function ensureDiscountTables(env) {
  if (!env.DB) return;
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS bundle_shopline_discounts (
       tier_code TEXT PRIMARY KEY,
       discount_code TEXT NOT NULL UNIQUE,
       discount_pct INTEGER NOT NULL,
       min_paid_count INTEGER NOT NULL,
       max_paid_count INTEGER NOT NULL,
       requires_privilege INTEGER NOT NULL DEFAULT 0,
       shopline_price_rule_id TEXT,
       shopline_discount_code_id TEXT,
       value_style TEXT NOT NULL DEFAULT 'positive',
       target_selection TEXT NOT NULL DEFAULT 'entitled',
       entitled_product_ids_json TEXT NOT NULL DEFAULT '[]',
       entitled_hash TEXT NOT NULL DEFAULT '',
       status TEXT NOT NULL DEFAULT 'pending',
       last_error TEXT,
       last_synced_at TEXT,
       updated_at TEXT NOT NULL
     )`
  ).run();

  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS bundle_discount_sync_logs (
       log_id INTEGER PRIMARY KEY AUTOINCREMENT,
       trigger_source TEXT NOT NULL,
       dry_run INTEGER NOT NULL DEFAULT 0,
       ok INTEGER NOT NULL DEFAULT 1,
       entitled_count INTEGER NOT NULL DEFAULT 0,
       entitled_hash TEXT NOT NULL DEFAULT '',
       created_count INTEGER NOT NULL DEFAULT 0,
       healed_count INTEGER NOT NULL DEFAULT 0,
       unchanged_count INTEGER NOT NULL DEFAULT 0,
       retired_count INTEGER NOT NULL DEFAULT 0,
       summary_json TEXT,
       created_at TEXT NOT NULL
     )`
  ).run();
}

function getShoplineBundleCreds(env) {
  const token = env.SHOPLINE_ACCESS_TOKEN || env.SHOPLINE_ADMIN_ACCESS_TOKEN || '';
  const domain = env.SHOPLINE_STORE_DOMAIN
    || (env.SHOPLINE_HANDLE ? `${env.SHOPLINE_HANDLE}.myshopline.com` : '')
    || (token ? 'space-206e.myshopline.com' : '');
  const version = env.SHOPLINE_API_VERSION || 'v20260901';
  return { domain, token, version };
}

async function callShoplineSalesApi(env, method, path, bodyObj = null) {
  const { domain, token, version } = getShoplineBundleCreds(env);
  if (!domain || !token) {
    return { ok: false, status: 0, error: 'missing_shopline_access_token' };
  }
  const base = /^https?:\/\//i.test(domain) ? domain.replace(/\/+$/, '') : `https://${domain}`;
  const cleanPath = String(path).replace(/^\/+/, '');
  const url = `${base}/admin/openapi/${version}/${cleanPath}`;

  const init = {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json; charset=utf-8',
      Accept: 'application/json'
    }
  };
  if (bodyObj !== null && method !== 'GET' && method !== 'DELETE') {
    init.body = JSON.stringify(bodyObj);
  }

  try {
    const resp = await fetch(url, init);
    const text = await resp.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : {};
    } catch {
      json = null;
    }
    return {
      ok: resp.ok,
      status: resp.status,
      json,
      text: text ? text.slice(0, 240) : ''
    };
  } catch (err) {
    return {
      ok: false,
      status: 599,
      error: String(err?.message || err).slice(0, 200)
    };
  }
}

function buildShoplinePriceRulePayload(tier, shoplineProductIds, startsAtIso) {
  const code = String(tier.auto_discount_tag).trim();
  const pct = Number(tier.discount_pct);
  const minQty = Math.max(1, Number(tier.min_paid_count || 1));
  const hasProducts = Array.isArray(shoplineProductIds) && shoplineProductIds.length > 0;

  const rule = {
    title: code,
    target_type: 'line_item',
    target_selection: hasProducts ? 'entitled' : 'all',
    allocation_method: 'each',
    customer_selection: 'all',
    value_type: 'percentage',
    value: String(pct),
    starts_at: startsAtIso,
    prerequisite_quantity_range: {
      greater_than_or_equal_to: minQty
    }
  };
  if (hasProducts) {
    rule.entitled_product_ids = shoplineProductIds;
  }
  return rule;
}

async function createPriceRuleAndDiscountCode(env, tier, shoplineProductIds) {
  const startsAtIso = new Date(Date.now() - 86400 * 1000).toISOString();
  const code = String(tier.auto_discount_tag).trim();
  const pct = Number(tier.discount_pct);
  const rule = buildShoplinePriceRulePayload(tier, shoplineProductIds, startsAtIso);

  let made = await callShoplineSalesApi(env, 'POST', 'sales/price_rules.json', { price_rule: rule });
  let valueStyle = 'positive';

  if (!made.ok) {
    // Shopline tenant compatibility: retry with negative percentage value ("-5")
    const negRule = { ...rule, value: String(-pct) };
    const retry = await callShoplineSalesApi(env, 'POST', 'sales/price_rules.json', { price_rule: negRule });
    if (retry.ok) {
      made = retry;
      valueStyle = 'negative';
    } else {
      return {
        ok: false,
        step: 'price_rule',
        error: `price_rule_http_${made.status}_${retry.status}`,
        firstAttempt: { status: made.status, detail: made.text },
        secondAttempt: { status: retry.status, detail: retry.text }
      };
    }
  }

  const ruleObj = made.json?.price_rule || made.json?.data?.price_rule || made.json || {};
  const ruleId = ruleObj.id != null ? String(ruleObj.id) : null;
  if (!ruleId) {
    return {
      ok: false,
      step: 'price_rule',
      error: 'missing_price_rule_id_in_response'
    };
  }

  const coded = await callShoplineSalesApi(
    env,
    'POST',
    `sales/price_rules/${encodeURIComponent(ruleId)}/discount_codes.json`,
    { discount_code: { code, price_rule_id: ruleId } }
  );

  if (!coded.ok) {
    // Atomic cleanup: immediately DELETE orphan price_rule so Shopline Admin stays clean
    const del = await callShoplineSalesApi(env, 'DELETE', `sales/price_rules/${encodeURIComponent(ruleId)}.json`);
    const repeatConflict = /repeat|exist|taken|duplicate/i.test(coded.text || '');
    return {
      ok: false,
      step: 'discount_code',
      error: repeatConflict ? 'discount_code_already_exists_in_shopline' : `discount_code_http_${coded.status}`,
      priceRuleId: ruleId,
      rolledBack: Boolean(del.ok),
      detail: coded.text
    };
  }

  const dcObj = coded.json?.discount_code || coded.json?.data?.discount_code || coded.json || {};
  return {
    ok: true,
    priceRuleId: ruleId,
    discountCodeId: dcObj.id != null ? String(dcObj.id) : code,
    valueStyle
  };
}

async function verifyRemotePriceRuleMatches(env, existingRow, tier, shoplineProductIds, expectedHash) {
  if (!existingRow || existingRow.status !== 'live' || !existingRow.shopline_price_rule_id) {
    return { matches: false, reason: 'not_yet_provisioned' };
  }
  if (existingRow.entitled_hash !== expectedHash) {
    return { matches: false, reason: `entitled_pool_changed (${existingRow.entitled_hash || 'empty'} -> ${expectedHash})` };
  }
  if (Number(existingRow.discount_pct) !== Number(tier.discount_pct) || Number(existingRow.min_paid_count) !== Number(tier.min_paid_count)) {
    return { matches: false, reason: 'd1_tier_rule_changed' };
  }

  const remote = await callShoplineSalesApi(
    env,
    'GET',
    `sales/price_rules/${encodeURIComponent(existingRow.shopline_price_rule_id)}.json`
  );
  if (remote.status === 404) {
    return { matches: false, reason: 'remote_price_rule_deleted_404' };
  }
  if (!remote.ok) {
    return { matches: false, reason: `remote_check_http_${remote.status}` };
  }

  const pr = remote.json?.price_rule || remote.json?.data?.price_rule || remote.json || {};
  if (pr.value != null && Math.abs(Number(pr.value)) !== Number(tier.discount_pct)) {
    return { matches: false, reason: `remote_pct_drift (${pr.value} vs ${tier.discount_pct})` };
  }
  const remoteMin = pr.prerequisite_quantity_range?.greater_than_or_equal_to;
  if (remoteMin != null && Number(remoteMin) !== Number(tier.min_paid_count)) {
    return { matches: false, reason: `remote_min_qty_drift (${remoteMin} vs ${tier.min_paid_count})` };
  }
  if (Array.isArray(pr.entitled_product_ids) && shoplineProductIds.length > 0) {
    const remoteSorted = pr.entitled_product_ids.map(String).sort();
    const wantSorted = shoplineProductIds.map(String).sort();
    if (JSON.stringify(remoteSorted) !== JSON.stringify(wantSorted)) {
      return { matches: false, reason: 'remote_entitled_products_drift' };
    }
  }
  return { matches: true, reason: 'in_sync' };
}

/**
 * Load current D1 discount ledger mapped by tier_code.
 */
export async function loadShoplineDiscountMap(env) {
  const map = new Map();
  if (!env.DB) return map;
  try {
    const rows = (await env.DB.prepare('SELECT * FROM bundle_shopline_discounts').all()).results || [];
    for (const r of rows) {
      map.set(r.tier_code, r);
    }
  } catch {
    // Table may not exist yet before 0003 migration; degrade gracefully
  }
  return map;
}

/**
 * Build shopper-facing discount resolution payload for evaluate / match-cart.
 */
export function buildDiscountResolution(tier, discountMap, {
  checkoutReady = false,
  paidCount = 0,
  mode = 'bundle_standalone',
  sceneDiscountMode = 'tier_routine',
  guardrailBlocked = false
} = {}) {
  if (
    !tier ||
    !tier.autoDiscountTag ||
    tier.discountPct <= 0 ||
    paidCount < 3 ||
    guardrailBlocked ||
    sceneDiscountMode === 'none' ||
    (mode === 'scene_standalone' && sceneDiscountMode === 'scene_standalone_only')
  ) {
    return {
      matched: false,
      state: 'locked',
      tierCode: tier?.currentCode || 'T0_NONE',
      discountPct: 0,
      discountCode: null,
      shoplineRuleLive: false,
      shoplinePriceRuleId: null,
      autoApplyReady: false,
      autoApplyDiscountCode: null,
      clearDiscountCode: true,
      checkoutRedirectPath: '/checkout',
      cartApplyPath: '/cart'
    };
  }

  const code = String(tier.autoDiscountTag).trim();
  const ledgerRow = discountMap ? discountMap.get(tier.currentCode) : null;
  const shoplineRuleLive = Boolean(ledgerRow && ledgerRow.status === 'live' && ledgerRow.shopline_price_rule_id);
  const autoApplyReady = Boolean(shoplineRuleLive && checkoutReady);
  const encodedCode = encodeURIComponent(code);

  return {
    matched: true,
    state: 'unlocked',
    tierCode: tier.currentCode,
    discountPct: Number(tier.discountPct),
    discountCode: code,
    shoplineRuleLive,
    shoplinePriceRuleId: ledgerRow?.shopline_price_rule_id || null,
    entitledHash: ledgerRow?.entitled_hash || null,
    autoApplyReady,
    autoApplyDiscountCode: shoplineRuleLive ? code : null,
    fallbackStaticCode: code,
    clearDiscountCode: false,
    checkoutRedirectPath: shoplineRuleLive
      ? `/discount/${encodedCode}?redirect=%2Fcheckout`
      : '/checkout',
    cartApplyPath: shoplineRuleLive
      ? `/discount/${encodedCode}?redirect=%2Fcart`
      : '/cart'
  };
}

/**
 * Main D1 -> Shopline PriceRule + DiscountCode Synchronization & Drift Self-Healing Engine.
 */
export async function syncBundleDiscountsWithShopline(env, {
  triggerSource = 'admin_manual',
  dryRun = null,
  apply = false,
  forceRebuild = false,
  retireAll = false,
  allowStorewideFallback = false
} = {}) {
  await ensureDiscountTables(env);
  const now = new Date().toISOString();
  const autoEnabled = String(env.AUTO_DISCOUNT_SYNC_ENABLED || 'false').toLowerCase() === 'true';
  const effectiveDryRun = dryRun !== null ? Boolean(dryRun) : (!autoEnabled && !apply && !retireAll);

  const tierRows = env.DB
    ? ((await env.DB.prepare('SELECT * FROM bundle_tier_rules WHERE active = 1 ORDER BY min_paid_count ASC, requires_privilege ASC').all()).results || [])
    : FALLBACK_TIERS;
  const activeTiers = tierRows.length > 0 ? tierRows : FALLBACK_TIERS;
  const activeTierCodes = new Set(activeTiers.map((t) => t.tier_code));

  const entitledPool = await fetchDiscountEntitledPoolFromCatalog(env);
  const shoplineProductIds = Array.isArray(entitledPool.shoplineProductIds) ? entitledPool.shoplineProductIds : [];
  const entitledHash = String(entitledPool.entitledHash || '');

  const existingMap = await loadShoplineDiscountMap(env);
  const actions = [];
  let createdCount = 0;
  let healedCount = 0;
  let unchangedCount = 0;
  let retiredCount = 0;
  let allOk = true;

  // 1. Optional retireAll rollback: delete every tracked automatic price rule cleanly
  if (retireAll) {
    for (const [tierCode, row] of existingMap.entries()) {
      if (effectiveDryRun) {
        actions.push({ tierCode, discountCode: row.discount_code, action: 'would_retire', priceRuleId: row.shopline_price_rule_id });
        retiredCount += 1;
        continue;
      }
      if (row.shopline_price_rule_id) {
        await callShoplineSalesApi(env, 'DELETE', `sales/price_rules/${encodeURIComponent(row.shopline_price_rule_id)}.json`);
      }
      await env.DB.prepare(
        `UPDATE bundle_shopline_discounts
         SET status = 'retired', shopline_price_rule_id = NULL, shopline_discount_code_id = NULL, updated_at = ?
         WHERE tier_code = ?`
      ).bind(now, tierCode).run();
      retiredCount += 1;
      actions.push({ tierCode, discountCode: row.discount_code, action: 'retired' });
    }

    await env.DB.prepare(
      `INSERT INTO bundle_discount_sync_logs
       (trigger_source, dry_run, ok, entitled_count, entitled_hash, created_count, healed_count, unchanged_count, retired_count, summary_json, created_at)
       VALUES (?, ?, 1, ?, ?, 0, 0, 0, ?, ?, ?)`
    ).bind(triggerSource, effectiveDryRun ? 1 : 0, shoplineProductIds.length, entitledHash, retiredCount, JSON.stringify({ actions }), now).run();

    return {
      ok: true,
      dryRun: effectiveDryRun,
      retireAll: true,
      retiredCount,
      actions,
      syncedAt: now
    };
  }

  // 2. Safety guard when 0 real Shopline checkoutReady products exist in pool_1..5
  if (shoplineProductIds.length === 0 && !allowStorewideFallback) {
    for (const tier of activeTiers) {
      const plannedRule = buildShoplinePriceRulePayload(tier, ['<PENDING_REAL_SHOPLINE_PRODUCT_IDS>'], now);
      if (!effectiveDryRun) {
        await env.DB.prepare(
          `INSERT INTO bundle_shopline_discounts
           (tier_code, discount_code, discount_pct, min_paid_count, max_paid_count, requires_privilege,
            target_selection, entitled_product_ids_json, entitled_hash, status, last_error, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, 'entitled', '[]', ?, 'awaiting_entitled_products', ?, ?)
           ON CONFLICT(tier_code) DO UPDATE SET
             status = CASE WHEN bundle_shopline_discounts.status = 'live' THEN 'live' ELSE 'awaiting_entitled_products' END,
             last_error = excluded.last_error,
             updated_at = excluded.updated_at`
        ).bind(
          tier.tier_code,
          tier.auto_discount_tag,
          tier.discount_pct,
          tier.min_paid_count,
          tier.max_paid_count,
          tier.requires_privilege || 0,
          entitledHash,
          'No active checkoutReady Shopline products in pool_1..5 yet; skipped storewide creation to protect MTO items.',
          now
        ).run();
      }
      actions.push({
        tierCode: tier.tier_code,
        discountCode: tier.auto_discount_tag,
        discountPct: Number(tier.discount_pct),
        minPaidCount: Number(tier.min_paid_count),
        action: effectiveDryRun ? 'dry_run_awaiting_entitled_products' : 'skipped_awaiting_entitled_products',
        plannedPriceRule: plannedRule
      });
    }

    await env.DB.prepare(
      `INSERT INTO bundle_discount_sync_logs
       (trigger_source, dry_run, ok, entitled_count, entitled_hash, created_count, healed_count, unchanged_count, retired_count, summary_json, created_at)
       VALUES (?, ?, 1, 0, ?, 0, 0, 0, 0, ?, ?)`
    ).bind(triggerSource, effectiveDryRun ? 1 : 0, entitledHash, JSON.stringify({ actions }), now).run();

    return {
      ok: true,
      dryRun: effectiveDryRun,
      status: 'awaiting_entitled_products',
      entitledProductCount: 0,
      entitledHash,
      note: 'Zero checkoutReady Shopline products synced into pool_1..5 yet; skipped storewide rule creation to protect non-bundle MTO items.',
      actions,
      syncedAt: now
    };
  }

  // 3. Reconcile each active D1 tier rule against Shopline Admin
  for (const tier of activeTiers) {
    const existing = existingMap.get(tier.tier_code) || null;
    const plannedRule = buildShoplinePriceRulePayload(tier, shoplineProductIds, now);

    if (effectiveDryRun) {
      const needsSync = !existing || existing.status !== 'live' || existing.entitled_hash !== entitledHash || forceRebuild;
      actions.push({
        tierCode: tier.tier_code,
        discountCode: tier.auto_discount_tag,
        discountPct: Number(tier.discount_pct),
        minPaidCount: Number(tier.min_paid_count),
        action: !existing || existing.status !== 'live'
          ? 'would_create'
          : (needsSync ? 'would_heal_rebuild' : 'unchanged'),
        entitledProductCount: shoplineProductIds.length,
        plannedPriceRule: plannedRule
      });
      if (!existing || existing.status !== 'live') createdCount += 1;
      else if (needsSync) healedCount += 1;
      else unchangedCount += 1;
      continue;
    }

    let check = { matches: false, reason: 'force_rebuild' };
    if (!forceRebuild) {
      check = await verifyRemotePriceRuleMatches(env, existing, tier, shoplineProductIds, entitledHash);
    }

    if (check.matches) {
      unchangedCount += 1;
      await env.DB.prepare(
        'UPDATE bundle_shopline_discounts SET last_synced_at = ?, updated_at = ?, last_error = NULL WHERE tier_code = ?'
      ).bind(now, now, tier.tier_code).run();
      actions.push({
        tierCode: tier.tier_code,
        discountCode: tier.auto_discount_tag,
        action: 'unchanged',
        priceRuleId: existing.shopline_price_rule_id
      });
      continue;
    }

    // Delete previous stale price rule (if any) before re-creating so discount code name is released
    const wasExistingLive = Boolean(existing && existing.shopline_price_rule_id);
    if (wasExistingLive) {
      await callShoplineSalesApi(env, 'DELETE', `sales/price_rules/${encodeURIComponent(existing.shopline_price_rule_id)}.json`);
    }

    const created = await createPriceRuleAndDiscountCode(env, tier, shoplineProductIds);
    if (!created.ok) {
      allOk = false;
      await env.DB.prepare(
        `INSERT INTO bundle_shopline_discounts
         (tier_code, discount_code, discount_pct, min_paid_count, max_paid_count, requires_privilege,
          shopline_price_rule_id, shopline_discount_code_id, target_selection, entitled_product_ids_json,
          entitled_hash, status, last_error, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, 'entitled', ?, ?, 'failed', ?, ?)
         ON CONFLICT(tier_code) DO UPDATE SET
           status = 'failed',
           shopline_price_rule_id = NULL,
           shopline_discount_code_id = NULL,
           last_error = excluded.last_error,
           updated_at = excluded.updated_at`
      ).bind(
        tier.tier_code,
        tier.auto_discount_tag,
        tier.discount_pct,
        tier.min_paid_count,
        tier.max_paid_count,
        tier.requires_privilege || 0,
        JSON.stringify(shoplineProductIds),
        entitledHash,
        created.error || 'provision_failed',
        now
      ).run();

      actions.push({
        tierCode: tier.tier_code,
        discountCode: tier.auto_discount_tag,
        action: 'failed',
        reason: check.reason,
        error: created.error,
        rolledBack: created.rolledBack ?? null
      });
      continue;
    }

    if (wasExistingLive) healedCount += 1;
    else createdCount += 1;

    await env.DB.prepare(
      `INSERT INTO bundle_shopline_discounts
       (tier_code, discount_code, discount_pct, min_paid_count, max_paid_count, requires_privilege,
        shopline_price_rule_id, shopline_discount_code_id, value_style, target_selection,
        entitled_product_ids_json, entitled_hash, status, last_error, last_synced_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'live', NULL, ?, ?)
       ON CONFLICT(tier_code) DO UPDATE SET
         discount_code = excluded.discount_code,
         discount_pct = excluded.discount_pct,
         min_paid_count = excluded.min_paid_count,
         max_paid_count = excluded.max_paid_count,
         requires_privilege = excluded.requires_privilege,
         shopline_price_rule_id = excluded.shopline_price_rule_id,
         shopline_discount_code_id = excluded.shopline_discount_code_id,
         value_style = excluded.value_style,
         target_selection = excluded.target_selection,
         entitled_product_ids_json = excluded.entitled_product_ids_json,
         entitled_hash = excluded.entitled_hash,
         status = 'live',
         last_error = NULL,
         last_synced_at = excluded.last_synced_at,
         updated_at = excluded.updated_at`
    ).bind(
      tier.tier_code,
      tier.auto_discount_tag,
      tier.discount_pct,
      tier.min_paid_count,
      tier.max_paid_count,
      tier.requires_privilege || 0,
      created.priceRuleId,
      created.discountCodeId,
      created.valueStyle,
      shoplineProductIds.length > 0 ? 'entitled' : 'all',
      JSON.stringify(shoplineProductIds),
      entitledHash,
      now,
      now
    ).run();

    actions.push({
      tierCode: tier.tier_code,
      discountCode: tier.auto_discount_tag,
      action: wasExistingLive ? 'healed' : 'created',
      reason: check.reason,
      priceRuleId: created.priceRuleId,
      discountCodeId: created.discountCodeId,
      valueStyle: created.valueStyle,
      entitledProductCount: shoplineProductIds.length
    });
  }

  // 4. Retire any stale discount rows whose D1 tier rule was deactivated
  for (const [tierCode, row] of existingMap.entries()) {
    if (!activeTierCodes.has(tierCode) && row.status === 'live') {
      if (effectiveDryRun) {
        retiredCount += 1;
        actions.push({ tierCode, discountCode: row.discount_code, action: 'would_retire_deactivated_tier' });
      } else {
        if (row.shopline_price_rule_id) {
          await callShoplineSalesApi(env, 'DELETE', `sales/price_rules/${encodeURIComponent(row.shopline_price_rule_id)}.json`);
        }
        await env.DB.prepare(
          "UPDATE bundle_shopline_discounts SET status = 'retired', shopline_price_rule_id = NULL, updated_at = ? WHERE tier_code = ?"
        ).bind(now, tierCode).run();
        retiredCount += 1;
        actions.push({ tierCode, discountCode: row.discount_code, action: 'retired_deactivated_tier' });
      }
    }
  }

  await env.DB.prepare(
    `INSERT INTO bundle_discount_sync_logs
     (trigger_source, dry_run, ok, entitled_count, entitled_hash, created_count, healed_count, unchanged_count, retired_count, summary_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    triggerSource,
    effectiveDryRun ? 1 : 0,
    allOk ? 1 : 0,
    shoplineProductIds.length,
    entitledHash,
    createdCount,
    healedCount,
    unchangedCount,
    retiredCount,
    JSON.stringify({ actions }),
    now
  ).run();

  return {
    ok: allOk,
    dryRun: effectiveDryRun,
    autoSyncEnabled: autoEnabled,
    entitledProductCount: shoplineProductIds.length,
    entitledHash,
    summary: {
      created: createdCount,
      healed: healedCount,
      unchanged: unchangedCount,
      retired: retiredCount
    },
    actions,
    syncedAt: now
  };
}

/**
 * Read-only Admin Diagnostics: GET /bundle/admin/discounts-status
 */
export async function getDiscountsAdminStatus(env) {
  await ensureDiscountTables(env);
  const autoSyncEnabled = String(env.AUTO_DISCOUNT_SYNC_ENABLED || 'false').toLowerCase() === 'true';
  const { domain, token, version } = getShoplineBundleCreds(env);
  const tierRules = env.DB
    ? ((await env.DB.prepare('SELECT * FROM bundle_tier_rules ORDER BY min_paid_count ASC, requires_privilege ASC').all()).results || [])
    : [];
  const discounts = env.DB
    ? ((await env.DB.prepare('SELECT * FROM bundle_shopline_discounts ORDER BY min_paid_count ASC, requires_privilege ASC').all()).results || [])
    : [];
  const latestLog = env.DB
    ? await env.DB.prepare('SELECT * FROM bundle_discount_sync_logs ORDER BY log_id DESC LIMIT 1').first()
    : null;
  let entitledPool = null;
  try {
    entitledPool = await fetchDiscountEntitledPoolFromCatalog(env);
  } catch (err) {
    entitledPool = { ok: false, error: String(err?.message || err).slice(0, 120) };
  }

  return {
    ok: true,
    version: env.WORKER_VERSION || 'bundle-r003',
    autoSyncEnabled,
    shoplineConfig: {
      storeDomain: domain || null,
      apiVersion: version,
      tokenBound: Boolean(token)
    },
    entitledPool: entitledPool
      ? {
          ok: entitledPool.ok,
          totalEntitledProducts: entitledPool.totalEntitledProducts || 0,
          entitledHash: entitledPool.entitledHash || ''
        }
      : null,
    tierRules,
    discounts: discounts.map((d) => ({
      tierCode: d.tier_code,
      discountCode: d.discount_code,
      discountPct: d.discount_pct,
      minPaidCount: d.min_paid_count,
      maxPaidCount: d.max_paid_count,
      requiresPrivilege: Boolean(d.requires_privilege),
      status: d.status,
      shoplinePriceRuleId: d.shopline_price_rule_id,
      shoplineDiscountCodeId: d.shopline_discount_code_id,
      valueStyle: d.value_style,
      entitledHash: d.entitled_hash,
      inSyncWithCatalog: Boolean(entitledPool?.entitledHash && d.entitled_hash === entitledPool.entitledHash && d.status === 'live'),
      lastError: d.last_error,
      lastSyncedAt: d.last_synced_at
    })),
    latestSyncLog: latestLog
      ? {
          logId: latestLog.log_id,
          triggerSource: latestLog.trigger_source,
          dryRun: Boolean(latestLog.dry_run),
          ok: Boolean(latestLog.ok),
          entitledCount: latestLog.entitled_count,
          entitledHash: latestLog.entitled_hash,
          createdCount: latestLog.created_count,
          healedCount: latestLog.healed_count,
          unchangedCount: latestLog.unchanged_count,
          retiredCount: latestLog.retired_count,
          createdAt: latestLog.created_at
        }
      : null
  };
}
