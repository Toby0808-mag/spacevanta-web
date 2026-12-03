/**
 * SpaceVanta Bundle v02 — Unified Three-Mode Pure Rules Engine
 * Aligned with design/workers/bundle/L5/v02/L5_worker_bundle_v02.md.
 *
 * Modes:
 *   - scene_standalone : read-only self-healing scene quote + T0 individualPieces (0% off)
 *   - scene_hybrid     : fixed-count anchorPool swaps + Pool 5 48h engraving + Bay 6 tasting + handoffDraft on cross-pool
 *   - bundle_standalone: 3..6 paid bays, maxPerSku<=2, crossPoolLimit<=2, 4 diet pills + same-pool swap + Bay 6 tasting
 *
 * Zero hardcoded SKUs; zero hardcoded shipping thresholds; zero KV writes.
 */
import { resolveSkusFromCatalog, fetchScenesFromCatalog } from '../ports/catalogPort.js';
import { evaluateShippingContext, formatMoney } from '../ports/shippingPort.js';
import { getPrivilegeSeatStatus, issuePrivilegeSoftToken, validateBundleWithPromotion } from '../ports/promotionPort.ts';
import { loadShoplineDiscountMap, buildDiscountResolution } from './discountSync.js';

const VALID_MODES = new Set(['scene_standalone', 'scene_hybrid', 'bundle_standalone']);
const VALID_MARKETS = new Set(['hk', 'us', 'gb', 'ca', 'au', 'sg']);

const FALLBACK_TIERS = [
  { tier_code: 'T1_5PCT', min_paid_count: 3, max_paid_count: 3, requires_privilege: 0, discount_pct: 5, auto_discount_tag: 'SV-ROUTINE-5' },
  { tier_code: 'T2_8PCT', min_paid_count: 4, max_paid_count: 5, requires_privilege: 0, discount_pct: 8, auto_discount_tag: 'SV-ROUTINE-8' },
  { tier_code: 'T3_10PCT', min_paid_count: 6, max_paid_count: 6, requires_privilege: 0, discount_pct: 10, auto_discount_tag: 'SV-ROUTINE-10' },
  { tier_code: 'T4_PRIV_10PCT', min_paid_count: 5, max_paid_count: 5, requires_privilege: 1, discount_pct: 10, auto_discount_tag: 'SV-ROUTINE-10-PRIV' }
];

export function normalizeMarket(raw, defaultMarket = 'hk') {
  const s = String(raw || '').trim().toLowerCase();
  const code = s.includes('-') ? s.split('-').pop() : s;
  if (code === 'uk') return 'gb';
  return VALID_MARKETS.has(code) ? code : (VALID_MARKETS.has(defaultMarket) ? defaultMarket : 'hk');
}

async function loadTierRules(env) {
  try {
    const rows = (await env.DB.prepare('SELECT * FROM bundle_tier_rules WHERE active = 1').all()).results || [];
    return rows.length > 0 ? rows : FALLBACK_TIERS;
  } catch {
    return FALLBACK_TIERS;
  }
}

function selectTier(rules, paidCount, privilegeClaimedActive) {
  if (privilegeClaimedActive && paidCount === 5) {
    const priv = rules.find((r) => Number(r.requires_privilege) === 1 && paidCount >= r.min_paid_count && paidCount <= r.max_paid_count);
    if (priv) {
      return {
        currentCode: priv.tier_code,
        discountPct: Number(priv.discount_pct),
        autoDiscountTag: priv.auto_discount_tag,
        progressHint: 'Full-box 10% Routine Saving unlocked with your $0 Member Tasting Seat.'
      };
    }
  }
  const regular = rules.find((r) => Number(r.requires_privilege) === 0 && paidCount >= r.min_paid_count && paidCount <= r.max_paid_count);
  if (regular) {
    let progressHint = 'Maximum 10% Routine Saving active.';
    if (paidCount === 3) progressHint = 'Add 1 more item to unlock 8% Routine Saving.';
    else if (paidCount === 4) progressHint = 'Add 1 more item to reach 5 items (unlocks Bay 6 Member Tasting Seat + 10%) or 2 items for regular 10%.';
    else if (paidCount === 5) progressHint = 'Add a 6th full-size item — or claim a free Member Tasting Seat — for 10% Routine Saving.';
    return {
      currentCode: regular.tier_code,
      discountPct: Number(regular.discount_pct),
      autoDiscountTag: regular.auto_discount_tag,
      progressHint
    };
  }
  return {
    currentCode: 'T0_NONE',
    discountPct: 0,
    autoDiscountTag: null,
    progressHint: paidCount < 3 ? `Add ${3 - paidCount} more item(s) to unlock 5% Routine Saving.` : 'Routine Box max 6 full-size items.'
  };
}

async function sha256Short(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('').slice(0, 20);
}

function buildPricing(preDiscountSubtotalCents, discountPct, market) {
  const pre = Math.max(0, Math.round(Number(preDiscountSubtotalCents || 0)));
  const finalTotal = Math.round(pre * (100 - discountPct) / 100);
  const discountAmount = Math.max(0, pre - finalTotal);
  return {
    preDiscountSubtotalCents: pre,
    discountAmountCents: discountAmount,
    finalBundleTotalCents: finalTotal,
    formattedPreDiscount: formatMoney(pre, market),
    formattedFinalTotal: formatMoney(finalTotal, market),
    formattedSaving: formatMoney(discountAmount, market)
  };
}

function buildIndividualPieces(resolvedItems, market) {
  return resolvedItems.map((it) => ({
    skuId: it.skuId,
    title: it.title,
    pool: it.pool,
    currency: it.currency,
    unitPriceCents: it.unitPriceCents,
    formattedUnitPrice: formatMoney(it.unitPriceCents, market),
    discountPct: 0,
    tierCode: 'T0_SINGLE',
    inStock: it.inStock,
    shoplineHandle: it.shoplineHandle,
    variantId: it.variantId,
    checkoutReady: it.checkoutReady,
    swappedFromSku: it.swappedFromSku || null
  }));
}

/**
 * Self-heal scene items: replace any OOS item with an in-stock same-pool candidate.
 */
function selfHealSceneItems(sceneItems, poolCatalog) {
  const used = new Set(sceneItems.map((i) => i.skuId));
  const healed = [];
  const oosSwaps = [];

  for (const item of sceneItems) {
    if (item.inStock) {
      healed.push(item);
      continue;
    }
    const replacement = poolCatalog.find((c) => c.pool === item.pool && c.inStock && !used.has(c.skuId));
    if (replacement) {
      used.add(replacement.skuId);
      oosSwaps.push({ fromSku: item.skuId, toSku: replacement.skuId, reason: 'out_of_stock_same_pool_heal' });
      healed.push({ ...replacement, swappedFromSku: item.skuId });
    } else {
      healed.push(item);
    }
  }
  return { items: healed, oosSwaps };
}

/**
 * GET /bundle/scenes & GET /bundle/scenes/:slug (scene_standalone + scene_hybrid bootstrap)
 */
export async function evaluateScenesList(env, urlParams, singleSlug = null, assertionHeaders = null) {
  const market = normalizeMarket(urlParams.get('market'), env.DEFAULT_MARKET || 'hk');
  const customerToken = urlParams.get('customerToken') || null;
  const catalogRes = await fetchScenesFromCatalog(env, urlParams, singleSlug);

  if (singleSlug && (!catalogRes || !catalogRes.ok || !catalogRes.scene)) {
    return { ok: false, error: 'scene_not_found', market };
  }

  const tierRules = await loadTierRules(env);
  const rawScenes = singleSlug ? [catalogRes.scene] : (catalogRes.scenes || []);

  // Load market pool catalog + privilege candidates once for OOS self-heal & bay6 bootstrap
  const aux = await resolveSkusFromCatalog(env, {
    market,
    skus: [],
    season: urlParams.get('season'),
    sv_season: urlParams.get('sv_season'),
    testMonth: urlParams.get('testMonth')
  });

  const entitlement = singleSlug ? await getPrivilegeSeatStatus(env, customerToken, market, assertionHeaders) : null;
  const evaluatedScenes = [];

  for (const sc of rawScenes) {
    const { items, oosSwaps } = selfHealSceneItems(sc.items || [], aux.poolCatalog || []);
    const paidCount = items.length;
    const preSubtotal = items.reduce((acc, it) => acc + Number(it.unitPriceCents || 0), 0);
    const tier = selectTier(tierRules, paidCount, false);
    const pricing = buildPricing(preSubtotal, tier.discountPct, market);
    const individualPieces = buildIndividualPieces(items, market);

    const ukZeroCount = items.filter((i) => i.ukZeroVat).length;
    const shippingContext = await evaluateShippingContext(env, {
      market,
      preDiscountSubtotalCents: preSubtotal,
      finalBundleTotalCents: pricing.finalBundleTotalCents,
      paidCount,
      ukZeroVatRatio: paidCount > 0 ? Number((ukZeroCount / paidCount).toFixed(2)) : 0
    });

    const entry = {
      mode: 'scene_standalone',
      sceneSlug: sc.sceneSlug,
      title: sc.title,
      subtitle: sc.subtitle,
      painPointTag: sc.painPointTag,
      anchorPool: sc.anchorPool,
      market,
      currency: sc.currency,
      heroPosterKey: sc.heroPosterKey,
      warmPosterKey: sc.warmPosterKey,
      cornerMtoMount: sc.cornerMto || null,
      swapsApplied: [...(sc.swapsApplied || []), ...oosSwaps],
      baySkus: items.map((i) => i.skuId),
      items,
      tier,
      pricing,
      individualPieces,
      privilegeBadge: paidCount === 5 ? '+ Free Tasting Seat on Registration' : null,
      shippingContext
    };

    if (singleSlug && entitlement) {
      const privCandidate = (aux.privilegeCandidates || [])[0] || null;
      entry.hybridBootstrap = {
        mode: 'scene_hybrid',
        anchorPool: sc.anchorPool,
        lockedSlotCount: paidCount,
        samePoolSwapCandidates: (aux.poolCatalog || [])
          .filter((p) => p.pool === sc.anchorPool)
          .map((p) => ({ skuId: p.skuId, title: p.title, unitPriceCents: p.unitPriceCents, inStock: p.inStock })),
        bay6Privilege: {
          status: entitlement.registered
            ? (entitlement.remainingCredits > 0 ? 'CLAIMABLE_MEMBER' : 'EXHAUSTED_OR_PAID_6TH')
            : 'PREVIEW_GUEST',
          onlyPreview: !entitlement.registered,
          claimable: entitlement.registered && entitlement.remainingCredits > 0 && paidCount === 5 && Boolean(privCandidate),
          remainingCredits: entitlement.remainingCredits,
          totalGranted: entitlement.totalGranted,
          maxPerBundle: 1,
          tastingItem: privCandidate
            ? { skuId: privCandidate.skuId, title: privCandidate.title, formFactor: privCandidate.formFactor || 'tasting_sachet', unitPriceCents: 0, addedShippingCents: 0, currency: privCandidate.currency }
            : null,
          registerAction: !entitlement.registered
            ? { label: 'Register for 3 Free Tasting Seats', totalGrant: 3, preserveDraftKey: 'sv_routine_draft_v1', returnParam: 'claim_tasting=1' }
            : null
        }
      };
    }

    evaluatedScenes.push(entry);
  }

  if (singleSlug) {
    return {
      ok: true,
      market,
      currency: catalogRes.currency,
      seasonActive: catalogRes.seasonActive,
      caNonFoodOnly: catalogRes.caNonFoodOnly,
      scene: evaluatedScenes[0]
    };
  }

  return {
    ok: true,
    market,
    currency: catalogRes.currency,
    seasonActive: catalogRes.seasonActive,
    caNonFoodOnly: catalogRes.caNonFoodOnly,
    scenes: evaluatedScenes
  };
}

/**
 * POST /bundle/evaluate — Unified Three-Mode Evaluator
 */
export async function evaluateBundleRequest(env, rawBody, assertionHeaders = null) {
  const body = rawBody && typeof rawBody === 'object' ? rawBody : {};
  const market = normalizeMarket(body.market, env.DEFAULT_MARKET || 'hk');
  const mode = VALID_MODES.has(body.mode) ? body.mode : 'bundle_standalone';
  const sceneSlug = body.sceneSlug ? String(body.sceneSlug).trim() : null;
  const dietFilters = Array.isArray(body.dietFilters)
    ? body.dietFilters.map((d) => String(d).trim().toLowerCase()).filter(Boolean)
    : [];
  const wantPrivilegeTasting = body.claimPrivilegeTasting === true;

  // Support both new `bays: [{bayIndex, skuId, engravingText?}]` and legacy `{items: [{variantId, qty}]}`
  let inputBays = [];
  if (Array.isArray(body.bays)) {
    inputBays = body.bays
      .filter((b) => b && (b.skuId || b.sku || b.id))
      .map((b, idx) => ({
        bayIndex: Number(b.bayIndex || idx + 1),
        skuId: String(b.skuId || b.sku || b.id).trim().toUpperCase(),
        engravingText: b.engravingText ? String(b.engravingText).trim().slice(0, 24) : null
      }));
  } else if (Array.isArray(body.items)) {
    let idx = 1;
    for (const it of body.items) {
      const qty = Math.max(1, Math.min(6, Number(it.qty || 1)));
      const sku = String(it.skuId || it.variantId || it.id || '').trim().toUpperCase();
      for (let q = 0; q < qty && idx <= 6; q++) {
        inputBays.push({ bayIndex: idx++, skuId: sku, engravingText: null });
      }
    }
  }

  // If scene_standalone or scene_hybrid with empty bays, hydrate from sceneSlug
  let sceneSpec = null;
  if (sceneSlug && (mode === 'scene_standalone' || mode === 'scene_hybrid')) {
    const sp = new URLSearchParams({ market });
    if (body.season) sp.set('season', String(body.season));
    if (body.sv_season) sp.set('sv_season', String(body.sv_season));
    if (body.testMonth != null) sp.set('testMonth', String(body.testMonth));
    const scRes = await fetchScenesFromCatalog(env, sp, sceneSlug);
    if (scRes && scRes.ok && scRes.scene) {
      sceneSpec = scRes.scene;
      if (inputBays.length === 0) {
        inputBays = (sceneSpec.baySkus || []).map((sku, idx) => ({
          bayIndex: idx + 1,
          skuId: sku,
          engravingText: null
        }));
      }
    }
  }

  // Resolve all requested SKUs through env.CATALOG Service Binding
  const catalogData = await resolveSkusFromCatalog(env, {
    market,
    skus: inputBays.map((b) => b.skuId),
    season: body.season,
    sv_season: body.sv_season,
    testMonth: body.testMonth
  });

  const resolvedMap = catalogData.resolved || {};
  const poolCatalog = catalogData.poolCatalog || [];
  const privilegeCandidates = catalogData.privilegeCandidates || [];

  // Separate paid full-size items vs any pre-attached privilege_tasting line (anti-arbitrage!)
  const paidBays = [];
  let hadAttachedTastingLine = false;
  const unresolvedSkus = [];

  for (const bay of inputBays) {
    const item = resolvedMap[bay.skuId];
    if (!item) {
      unresolvedSkus.push(bay.skuId);
      continue;
    }
    if (item.pool === 'privilege_tasting') {
      hadAttachedTastingLine = true;
      continue;
    }
    paidBays.push({
      bayIndex: bay.bayIndex,
      requestedSku: bay.skuId,
      engravingText: item.engraveEligible ? bay.engravingText : null,
      item
    });
  }

  const paidCount = paidBays.length;

  // Enforce maxPerSku <= 2 & crossPoolLimit <= 2
  const skuCounts = new Map();
  for (const b of paidBays) {
    skuCounts.set(b.item.skuId, (skuCounts.get(b.item.skuId) || 0) + 1);
  }
  const maxPerSkuViolations = [...skuCounts.entries()]
    .filter(([, cnt]) => cnt > 2)
    .map(([skuId, count]) => ({ skuId, count, maxAllowed: 2 }));

  const anchorPool = String(
    body.anchorPool ||
    (sceneSpec && sceneSpec.anchorPool) ||
    (paidBays[0] && paidBays[0].item.pool) ||
    'pool_4'
  ).toLowerCase();

  let crossPoolUsed = 0;
  for (const b of paidBays) {
    if (b.item.pool !== anchorPool) crossPoolUsed += 1;
  }
  const crossPoolLimit = 2;
  const crossPoolRemaining = Math.max(0, crossPoolLimit - crossPoolUsed);
  const crossPoolExceeded = mode === 'bundle_standalone' && crossPoolUsed > crossPoolLimit;

  // Mode-specific permission locks (V-WK-07)
  let handoffRequired = false;
  let handoffReason = null;
  let handoffDraft = null;

  if (mode === 'scene_hybrid' && sceneSpec) {
    const lockedCount = (sceneSpec.baySkus || []).length;
    const origSkus = new Set(sceneSpec.baySkus || []);
    const foreignSwap = paidBays.find((b) => !origSkus.has(b.item.skuId) && b.item.pool !== sceneSpec.anchorPool);
    if (paidCount !== lockedCount) {
      handoffRequired = true;
      handoffReason = `slot_count_changed (${lockedCount} -> ${paidCount})`;
    } else if (foreignSwap) {
      handoffRequired = true;
      handoffReason = `cross_pool_swap_outside_anchor (${foreignSwap.item.skuId} in ${foreignSwap.item.pool}, anchor=${sceneSpec.anchorPool})`;
    }
    if (handoffRequired) {
      handoffDraft = {
        targetPath: '/pages/bundles',
        mode: 'bundle_standalone',
        preserveDraftKey: 'sv_routine_draft_v1',
        sourceScene: sceneSpec.sceneSlug,
        anchorPool: sceneSpec.anchorPool,
        bays: paidBays.map((b) => ({ bayIndex: b.bayIndex, skuId: b.item.skuId, engravingText: b.engravingText }))
      };
    }
  }

  // Dietary conflict analysis + same-pool swap recommendations
  const dietConflicts = [];
  if (dietFilters.length > 0) {
    const usedSkus = new Set(paidBays.map((b) => b.item.skuId));
    for (const b of paidBays) {
      const itemTags = Array.isArray(b.item.dietTags) ? b.item.dietTags : [];
      const missingTags = dietFilters.filter((t) => !itemTags.includes(t));
      if (missingTags.length > 0) {
        const swap = poolCatalog.find((cand) =>
          cand.pool === b.item.pool &&
          cand.skuId !== b.item.skuId &&
          !usedSkus.has(cand.skuId) &&
          dietFilters.every((t) => (cand.dietTags || []).includes(t))
        ) || poolCatalog.find((cand) =>
          cand.pool === b.item.pool &&
          cand.skuId !== b.item.skuId &&
          dietFilters.every((t) => (cand.dietTags || []).includes(t))
        );
        dietConflicts.push({
          bayIndex: b.bayIndex,
          skuId: b.item.skuId,
          pool: b.item.pool,
          reason: `Does not match dietary filter(s): ${missingTags.join(', ')}`,
          missingTags,
          suggestedSwapSku: swap ? swap.skuId : null,
          suggestedSwapTitle: swap ? swap.title : null
        });
      }
    }
  }

  // Bay 6 Privilege Tasting Seat Engine (L5 §3.1 + V-WK-08/09/10 + Promotion v02 PM-01)
  const entitlement = await getPrivilegeSeatStatus(env, body.customerToken || null, market, assertionHeaders);
  const minPaidRequired = Number(entitlement.minPaidCount || 5);
  const preferredTastingSku = (body.tastingSku || entitlement.preselectedSku || '').toString().trim().toUpperCase();
  const compliantTasting =
    (preferredTastingSku ? privilegeCandidates.find((c) => c.skuId === preferredTastingSku) : null) ||
    privilegeCandidates[0] ||
    null;
  let privilegeClaimedActive = false;
  let tastingStripped = false;
  let bay6Privilege;

  if (mode === 'scene_standalone') {
    bay6Privilege = {
      status: entitlement.registered ? 'CLAIMABLE_MEMBER' : 'PREVIEW_GUEST',
      onlyPreview: true,
      claimable: false,
      remainingCredits: entitlement.remainingCredits,
      totalGranted: entitlement.totalGranted,
      maxPerBundle: 1,
      staticBadge: paidCount === 5 ? '+ Free Tasting Seat on Registration' : null,
      tastingItem: null,
      registerAction: !entitlement.registered
        ? { label: 'Register for 3 Free Tasting Seats', totalGrant: 3, preserveDraftKey: 'sv_routine_draft_v1', returnParam: 'claim_tasting=1' }
        : null,
      upgradePreviewT3B: null
    };
  } else if (!entitlement.registered) {
    // Unregistered Guest -> strictly PREVIEW_GUEST (ignores claimPrivilegeTasting: true)
    tastingStripped = hadAttachedTastingLine;
    bay6Privilege = {
      status: 'PREVIEW_GUEST',
      onlyPreview: true,
      claimable: false,
      remainingCredits: 0,
      totalGranted: entitlement.totalGranted,
      maxPerBundle: 1,
      unlockGap: Math.max(0, 5 - paidCount),
      tastingStripped,
      tastingItem: null,
      registerAction: {
        label: 'Register for 3 Free Tasting Seats',
        totalGrant: 3,
        preserveDraftKey: 'sv_routine_draft_v1',
        returnParam: 'claim_tasting=1'
      },
      upgradePreviewT3B: null
    };
  } else if (paidCount >= 6 || entitlement.remainingCredits <= 0) {
    // Exhausted seats OR already 6 paid items -> EXHAUSTED_OR_PAID_6TH
    tastingStripped = hadAttachedTastingLine;
    bay6Privilege = {
      status: 'EXHAUSTED_OR_PAID_6TH',
      onlyPreview: false,
      claimable: false,
      remainingCredits: entitlement.remainingCredits,
      totalGranted: entitlement.totalGranted,
      maxPerBundle: 1,
      tastingStripped,
      tastingItem: null,
      registerAction: null,
      upgradePreviewT3B: paidCount === 5 && entitlement.remainingCredits <= 0
        ? {
            label: '0/3 Tasting Seats Remaining — Add a 6th full-size item for 10% Routine Saving',
            targetDiscountPct: 10,
            targetTag: 'SV-ROUTINE-10'
          }
        : null
    };
  } else if (paidCount < minPaidRequired) {
    // Registered with credits, but paidCount < minPaidRequired -> forbidden to claim; strip any pre-attached tasting line
    tastingStripped = hadAttachedTastingLine || wantPrivilegeTasting;
    bay6Privilege = {
      status: 'CLAIMABLE_MEMBER',
      onlyPreview: false,
      claimable: false,
      remainingCredits: entitlement.remainingCredits,
      totalGranted: entitlement.totalGranted,
      maxPerBundle: 1,
      unlockGap: minPaidRequired - paidCount,
      tastingStripped,
      tastingItem: null,
      registerAction: null,
      upgradePreviewT3B: null
    };
  } else {
    // Registered active member with remainingCredits >= 1 AND paidCount === 5
    if (!compliantTasting) {
      // Safe fallback to T3-B if market has no compliant non-food tasting item available
      bay6Privilege = {
        status: 'EXHAUSTED_OR_PAID_6TH',
        onlyPreview: false,
        claimable: false,
        remainingCredits: entitlement.remainingCredits,
        totalGranted: entitlement.totalGranted,
        maxPerBundle: 1,
        tastingItem: null,
        registerAction: null,
        upgradePreviewT3B: {
          label: 'No market-compliant tasting sample available — Add a 6th full-size item for 10% Routine Saving',
          targetDiscountPct: 10,
          targetTag: 'SV-ROUTINE-10'
        }
      };
    } else if (wantPrivilegeTasting) {
      privilegeClaimedActive = true;
      bay6Privilege = {
        status: 'CLAIMED_ACTIVE',
        onlyPreview: false,
        claimable: true,
        remainingCredits: entitlement.remainingCredits, // Add-to-cart NEVER deducts!
        totalGranted: entitlement.totalGranted,
        maxPerBundle: 1,
        unlockGap: 0,
        tastingItem: {
          skuId: compliantTasting.skuId,
          title: compliantTasting.title,
          formFactor: compliantTasting.formFactor || 'tasting_sachet',
          unitPriceCents: 0,
          addedShippingCents: 0,
          currency: compliantTasting.currency,
          shoplineHandle: compliantTasting.shoplineHandle,
          variantId: compliantTasting.variantId
        },
        registerAction: null,
        upgradePreviewT3B: null
      };
    } else {
      bay6Privilege = {
        status: 'CLAIMABLE_MEMBER',
        onlyPreview: false,
        claimable: true,
        remainingCredits: entitlement.remainingCredits,
        totalGranted: entitlement.totalGranted,
        maxPerBundle: 1,
        unlockGap: 0,
        tastingItem: {
          skuId: compliantTasting.skuId,
          title: compliantTasting.title,
          formFactor: compliantTasting.formFactor || 'tasting_sachet',
          unitPriceCents: 0,
          addedShippingCents: 0,
          currency: compliantTasting.currency,
          shoplineHandle: compliantTasting.shoplineHandle,
          variantId: compliantTasting.variantId
        },
        registerAction: null,
        upgradePreviewT3B: null
      };
    }
  }

  // Compute Plan 1-A tier & pricing strictly on discount-eligible paid items
  const tierRules = await loadTierRules(env);
  const eligiblePaidBays = paidBays.filter((b) => b.item.discountEligible !== false);
  const eligiblePaidCount = eligiblePaidBays.length;
  const sceneDiscountMode = sceneSpec?.discountMode || 'tier_routine';
  const rawTier = selectTier(tierRules, eligiblePaidCount, privilegeClaimedActive && eligiblePaidCount === 5);
  const tier = (sceneDiscountMode === 'none' || (mode === 'scene_standalone' && sceneDiscountMode === 'scene_standalone_only'))
    ? {
        currentCode: 'T0_NONE',
        discountPct: 0,
        autoDiscountTag: null,
        progressHint: 'Standalone scene pricing active (no routine tier coupon stacked).'
      }
    : rawTier;
  const eligiblePreSubtotalCents = eligiblePaidBays.reduce((sum, b) => sum + Number(b.item.unitPriceCents || 0), 0);
  const nonEligibleSubtotalCents = paidBays
    .filter((b) => b.item.discountEligible === false)
    .reduce((sum, b) => sum + Number(b.item.unitPriceCents || 0), 0);
  const preDiscountSubtotalCents = eligiblePreSubtotalCents + nonEligibleSubtotalCents;
  const eligiblePricing = buildPricing(eligiblePreSubtotalCents, tier.discountPct, market);
  const finalTotalCents = eligiblePricing.finalBundleTotalCents + nonEligibleSubtotalCents;
  const pricing = {
    preDiscountSubtotalCents,
    discountAmountCents: eligiblePricing.discountAmountCents,
    finalBundleTotalCents: finalTotalCents,
    formattedPreDiscount: formatMoney(preDiscountSubtotalCents, market),
    formattedFinalTotal: formatMoney(finalTotalCents, market),
    formattedSaving: formatMoney(eligiblePricing.discountAmountCents, market)
  };

  // Pre-discount shipping check via read-only env.SHIPPING Service Binding (L5 §4)
  const ukZeroCount = paidBays.filter((b) => b.item.ukZeroVat).length;
  const ukZeroVatRatio = paidCount > 0 ? Number((ukZeroCount / paidCount).toFixed(2)) : 0;
  const shippingContext = await evaluateShippingContext(env, {
    market,
    preDiscountSubtotalCents,
    finalBundleTotalCents: pricing.finalBundleTotalCents,
    paidCount,
    ukZeroVatRatio
  });

  // Optional Promotion v02 live validation & PM-02 double-level freight perks (when PROMOTION_V2_LIVE="true")
  const promoValidation = await validateBundleWithPromotion(env, {
    customerId: entitlement.customerId,
    market,
    paidCount,
    preDiscountSubtotalCents,
    claimPrivilegeTasting: privilegeClaimedActive
  });
  if (promoValidation && promoValidation.ok) {
    bay6Privilege.entitlementSource = entitlement.source || 'promotion_v2_live';
    if (promoValidation.pm02) {
      shippingContext.privilegeFreight = promoValidation.pm02;
      if (promoValidation.pm02.level2?.expressQueue?.status === 'AUTO_ENROLLED') {
        shippingContext.usAirUpgradeHint = market === 'us'
          ? 'Auto-Enrolled in Express DDP Lane · Extra Fee Covered by Space Vanta ($0.00)'
          : null;
      }
    }
  } else {
    bay6Privilege.entitlementSource = entitlement.source || 'bundle_sandbox_ledger';
  }

  // Pool 5 Light-MTO Consolidation & 3-Branch Direct Bypass (L5 §4-4)
  const expressSkus = paidBays.filter((b) => b.item.engraveEligible || b.item.pool === 'pool_5').map((b) => b.item.skuId);
  const mixedActive = expressSkus.length > 0;
  const bypassDirect =
    market === 'hk' ||
    String(env.MIXED_MTO_GATE_ENABLED || 'true').toLowerCase() === 'false' ||
    poolCatalog.length === 0;
  const mixedMto = {
    active: mixedActive,
    expressSkus,
    defaultPreference: 'ship_together',
    defaultShipMode: 'ship_together',
    bypassDirect
  };

  // Build idempotent cartPlan persisted in D1 (strictly zero KV!)
  const signatureSource = JSON.stringify({
    market,
    mode,
    sceneSlug,
    bays: paidBays.map((b) => [b.bayIndex, b.item.skuId, b.engravingText || '']),
    priv: privilegeClaimedActive ? bay6Privilege.tastingItem?.skuId : null,
    cid: entitlement.customerId || 'guest'
  });
  const payloadHash = await sha256Short(signatureSource);
  const idempotencyKey = body.idempotencyKey
    ? String(body.idempotencyKey).trim().slice(0, 64)
    : `svb_${market}_${payloadHash}`;
  const bundleGroupId = `svg_${payloadHash.slice(0, 12)}`;

  let privSoftToken = null;
  if (privilegeClaimedActive && entitlement.customerId && bay6Privilege.tastingItem) {
    privSoftToken = await issuePrivilegeSoftToken(env, {
      customerId: entitlement.customerId,
      bundleGroupId,
      tastingSku: bay6Privilege.tastingItem.skuId
    });
  }

  const lines = paidBays.map((b) => {
    const props = {
      _sv_bundle_group_id: bundleGroupId,
      _sv_bundle_mode: mode,
      _sv_tier_tag: tier.autoDiscountTag || 'T0_NONE'
    };
    if (privilegeClaimedActive) {
      props._sv_min_paid_for_priv = '5';
    }
    if (b.engravingText) {
      props._sv_engraving_text = b.engravingText;
    }
    if (mixedActive) {
      props._sv_ship_pref = 'ship_together';
    }
    return {
      bayIndex: b.bayIndex,
      skuId: b.item.skuId,
      title: b.item.title,
      quantity: 1,
      unitPriceCents: b.item.unitPriceCents,
      currency: b.item.currency,
      shoplineHandle: b.item.shoplineHandle,
      variantId: b.item.variantId,
      checkoutReady: b.item.checkoutReady,
      isPrivilegeTasting: false,
      properties: props
    };
  });

  if (privilegeClaimedActive && bay6Privilege.tastingItem) {
    lines.push({
      bayIndex: 6,
      skuId: bay6Privilege.tastingItem.skuId,
      title: bay6Privilege.tastingItem.title,
      quantity: 1,
      unitPriceCents: 0,
      currency: bay6Privilege.tastingItem.currency,
      shoplineHandle: bay6Privilege.tastingItem.shoplineHandle,
      variantId: bay6Privilege.tastingItem.variantId,
      checkoutReady: true,
      isPrivilegeTasting: true,
      properties: {
        _sv_bundle_group_id: bundleGroupId,
        _sv_min_paid_for_priv: '5',
        _sv_priv_token: privSoftToken,
        _sv_priv_seat_claim: '1'
      }
    });
  }

  const unmappedSkus = [
    ...unresolvedSkus,
    ...paidBays.filter((b) => !b.item.checkoutReady).map((b) => b.item.skuId)
  ];

  const checkoutReadyPlan = unmappedSkus.length === 0 && paidCount > 0 && !handoffRequired && !crossPoolExceeded && maxPerSkuViolations.length === 0;
  const discountMap = await loadShoplineDiscountMap(env);
  const discountResolution = buildDiscountResolution(tier, discountMap, {
    checkoutReady: checkoutReadyPlan,
    paidCount: eligiblePaidCount,
    mode,
    sceneDiscountMode,
    guardrailBlocked: handoffRequired || crossPoolExceeded || maxPerSkuViolations.length > 0
  });

  const cartPlan = {
    checkoutReady: checkoutReadyPlan,
    unmappedSkus,
    idempotencyKey,
    bundleGroupId,
    autoApplyDiscountCode: discountResolution.autoApplyDiscountCode,
    clearDiscountCode: discountResolution.clearDiscountCode,
    checkoutRedirectPath: discountResolution.checkoutRedirectPath,
    discountResolution,
    lines
  };

  // Persist short-lived cart idempotency in D1 (never KV)
  if (env.DB) {
    const nowIso = new Date().toISOString();
    const expIso = new Date(Date.now() + 3600 * 1000).toISOString();
    try {
      await env.DB.prepare(
        `INSERT OR REPLACE INTO bundle_cart_idempotency
         (idempotency_key, bundle_group_id, market, mode, payload_hash, cart_plan_json, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(idempotencyKey, bundleGroupId, market, mode, payloadHash, JSON.stringify(cartPlan), expIso, nowIso).run();
    } catch {
      // Never block evaluation on idempotency telemetry write error
    }
  }

  const response = {
    ok: true,
    mode,
    market,
    currency: catalogData.currency || 'HKD',
    seasonActive: catalogData.seasonActive || 'cool',
    caNonFoodOnly: Boolean(catalogData.caNonFoodOnly),
    sceneSlug,
    anchorPool,
    paidCount,
    eligiblePaidCount,
    totalItemCount: paidCount + (privilegeClaimedActive ? 1 : 0),
    handoffRequired,
    handoffReason,
    handoffDraft,
    tier,
    discountResolution,
    pricing,
    bay6Privilege,
    rules: {
      minSkus: 3,
      maxQty: 6,
      maxPerSku: 2,
      maxPerSkuViolations,
      crossPoolLimit,
      crossPoolUsed,
      crossPoolRemaining,
      crossPoolExceeded,
      dietConflicts
    },
    shippingContext,
    mixedMto,
    cartPlan
  };

  if (mode === 'scene_standalone') {
    response.individualPieces = buildIndividualPieces(paidBays.map((b) => b.item), market);
  }

  return response;
}

function readLineProp(props, key) {
  if (!props) return null;
  if (Array.isArray(props)) {
    const hit = props.find((p) => p && p.name === key);
    return hit ? String(hit.value ?? '') : null;
  }
  if (typeof props === 'object' && key in props) {
    return props[key] != null ? String(props[key]) : null;
  }
  return null;
}

/**
 * POST /bundle/match-cart — Real-Time Purchase Event Smart Tier-Matching Engine
 * Evaluates live Shopline Storefront cart lines (`/cart.js` or custom cart events),
 * enforces anti-arbitrage (strips $0 privilege tasting when paid count < 5, clears discount < 3),
 * and matches the exact live D1 + Shopline discount rule (`SV-ROUTINE-5/8/10/10-PRIV`).
 */
export async function matchCartPurchaseEvent(env, rawBody, assertionHeaders = null) {
  const body = rawBody && typeof rawBody === 'object' ? rawBody : {};
  const market = normalizeMarket(body.market, env.DEFAULT_MARKET || 'hk');
  const mode = VALID_MODES.has(body.mode) ? body.mode : 'bundle_standalone';
  const sceneSlug = body.sceneSlug ? String(body.sceneSlug).trim() : null;
  const rawItems = Array.isArray(body.items) ? body.items : [];

  // Collect every identifier (sku, variant_id, product_id) for single-hop Catalog resolution
  const identifiers = [];
  for (const li of rawItems) {
    if (!li) continue;
    if (li.sku || li.skuId) identifiers.push(String(li.sku || li.skuId).trim());
    if (li.variant_id || li.variantId || li.id) identifiers.push(String(li.variant_id || li.variantId || li.id).trim());
    if (li.product_id || li.productId) identifiers.push(String(li.product_id || li.productId).trim());
  }

  let sceneDiscountMode = 'tier_routine';
  let sceneAnchorPool = null;
  if (sceneSlug) {
    const sp = new URLSearchParams({ market });
    const scRes = await fetchScenesFromCatalog(env, sp, sceneSlug);
    if (scRes?.ok && scRes.scene) {
      sceneDiscountMode = scRes.scene.discountMode || 'tier_routine';
      sceneAnchorPool = scRes.scene.anchorPool || null;
    }
  }

  const catalogData = await resolveSkusFromCatalog(env, {
    market,
    skus: identifiers,
    season: body.season,
    sv_season: body.sv_season,
    testMonth: body.testMonth
  });
  const resolved = catalogData.resolved || {};
  const privilegeCandidates = catalogData.privilegeCandidates || [];

  const eligibleRoutineLines = [];
  const excludedPaidLines = [];
  const tastingLines = [];

  for (const li of rawItems) {
    if (!li) continue;
    const qty = Math.max(0, parseInt(li.quantity ?? li.qty ?? 1, 10) || 0);
    if (qty <= 0) continue;

    const skuCand = String(li.sku || li.skuId || '').trim();
    const varCand = String(li.variant_id || li.variantId || li.id || '').trim();
    const prodCand = String(li.product_id || li.productId || '').trim();
    const lineKey = String(li.key || varCand || skuCand || '');
    const isPrivProp = readLineProp(li.properties, '_sv_priv_seat_claim') === '1';

    const item = (skuCand && resolved[skuCand.toUpperCase()])
      || (varCand && resolved[varCand])
      || (prodCand && resolved[prodCand])
      || null;

    if (isPrivProp || (item && item.pool === 'privilege_tasting')) {
      tastingLines.push({
        lineKey,
        variantId: varCand || item?.variantId || null,
        skuId: item?.skuId || skuCand || 'PRIV-TASTING',
        quantity: qty,
        item
      });
      continue;
    }

    if (!item || item.pool === 'mto_bespoke' || item.discountEligible === false) {
      const unitCents = item ? Number(item.unitPriceCents || 0) : Math.max(0, Math.round(Number(li.price || 0)));
      excludedPaidLines.push({
        lineKey,
        skuId: item?.skuId || skuCand || varCand,
        pool: item?.pool || 'external',
        discountEligible: false,
        quantity: qty,
        unitPriceCents: unitCents,
        lineSubtotalCents: unitCents * qty
      });
      continue;
    }

    eligibleRoutineLines.push({
      lineKey,
      skuId: item.skuId,
      title: item.title,
      pool: item.pool,
      variantId: item.variantId || varCand || null,
      shoplineProductId: item.shoplineProductId || prodCand || null,
      checkoutReady: item.checkoutReady,
      ukZeroVat: item.ukZeroVat,
      quantity: qty,
      unitPriceCents: Number(item.unitPriceCents || 0),
      lineSubtotalCents: Number(item.unitPriceCents || 0) * qty
    });
  }

  const eligiblePaidUnits = eligibleRoutineLines.reduce((sum, l) => sum + l.quantity, 0);
  const excludedPaidUnits = excludedPaidLines.reduce((sum, l) => sum + l.quantity, 0);
  const tastingUnitsInCart = tastingLines.reduce((sum, l) => sum + l.quantity, 0);

  // Guardrails: maxPerSku <= 2 & optional crossPoolLimit <= 2
  const skuCounts = new Map();
  for (const l of eligibleRoutineLines) {
    skuCounts.set(l.skuId, (skuCounts.get(l.skuId) || 0) + l.quantity);
  }
  const maxPerSkuViolations = [...skuCounts.entries()]
    .filter(([, cnt]) => cnt > 2)
    .map(([skuId, count]) => ({ skuId, count, maxAllowed: 2 }));

  const anchorPool = String(
    body.anchorPool ||
    sceneAnchorPool ||
    (eligibleRoutineLines[0] && eligibleRoutineLines[0].pool) ||
    'pool_4'
  ).toLowerCase();

  let crossPoolUsed = 0;
  for (const l of eligibleRoutineLines) {
    if (l.pool !== anchorPool) crossPoolUsed += l.quantity;
  }
  const enforceCrossPool = body.enforceCrossPool === true;
  const crossPoolExceeded = enforceCrossPool && crossPoolUsed > 2;
  const enforceMaxPerSku = body.enforceMaxPerSku !== false;
  const guardrailBlocked = crossPoolExceeded || (enforceMaxPerSku && maxPerSkuViolations.length > 0);

  // Member Bay 6 Tasting Seat & Anti-Arbitrage Validation
  const entitlement = await getPrivilegeSeatStatus(env, body.customerToken || null, market, assertionHeaders);
  const minPaidForPriv = Number(entitlement.minPaidCount || 5);
  const memberCanHoldTasting = entitlement.registered && entitlement.remainingCredits > 0 && eligiblePaidUnits === minPaidForPriv;

  let privilegeClaimedActive = false;
  const cartMutations = {
    stripTastingRequired: false,
    clampTastingQtyToOne: false,
    stripLineKeys: [],
    stripVariantIds: [],
    reason: null
  };

  if (tastingUnitsInCart > 0) {
    if (!memberCanHoldTasting) {
      cartMutations.stripTastingRequired = true;
      cartMutations.stripLineKeys = tastingLines.map((t) => t.lineKey).filter(Boolean);
      cartMutations.stripVariantIds = tastingLines.map((t) => t.variantId).filter(Boolean);
      cartMutations.reason = !entitlement.registered
        ? 'guest_cannot_claim_tasting_seat'
        : (entitlement.remainingCredits <= 0
            ? 'member_tasting_seats_exhausted'
            : `paid_units_below_threshold (${eligiblePaidUnits} < ${minPaidForPriv})`);
    } else {
      privilegeClaimedActive = true;
      if (tastingUnitsInCart > 1) {
        cartMutations.clampTastingQtyToOne = true;
        cartMutations.reason = 'max_one_tasting_seat_per_bundle';
      }
    }
  } else if (body.claimPrivilegeTasting === true && memberCanHoldTasting && privilegeCandidates.length > 0) {
    privilegeClaimedActive = true;
  }

  const preferredTastingSku = (body.tastingSku || entitlement.preselectedSku || '').toString().trim().toUpperCase();
  const compliantTasting =
    (preferredTastingSku ? privilegeCandidates.find((c) => c.skuId === preferredTastingSku) : null) ||
    privilegeCandidates[0] ||
    null;
  const claimableTastingOffer = (!privilegeClaimedActive && memberCanHoldTasting && compliantTasting)
    ? {
        skuId: compliantTasting.skuId,
        title: compliantTasting.title,
        formFactor: compliantTasting.formFactor || 'tasting_sachet',
        variantId: compliantTasting.variantId,
        shoplineHandle: compliantTasting.shoplineHandle,
        unitPriceCents: 0,
        unlocksTierCode: 'SV-ROUTINE-10-PRIV',
        unlocksDiscountPct: 10
      }
    : null;

  // Match tier against D1 bundle_tier_rules (6+ eligible units match the 6-piece 10% tier in cart context)
  const tierRules = await loadTierRules(env);
  const effectiveTierCount = eligiblePaidUnits > 6 ? 6 : eligiblePaidUnits;
  const rawTier = selectTier(tierRules, effectiveTierCount, privilegeClaimedActive);
  const tier = (guardrailBlocked || sceneDiscountMode === 'none' || (mode === 'scene_standalone' && sceneDiscountMode === 'scene_standalone_only'))
    ? {
        currentCode: 'T0_NONE',
        discountPct: 0,
        autoDiscountTag: null,
        progressHint: guardrailBlocked
          ? 'Adjust duplicate SKU quantity (max 2 per SKU) to unlock Routine Saving.'
          : rawTier.progressHint
      }
    : rawTier;

  const eligiblePreSubtotalCents = eligibleRoutineLines.reduce((sum, l) => sum + l.lineSubtotalCents, 0);
  const excludedSubtotalCents = excludedPaidLines.reduce((sum, l) => sum + l.lineSubtotalCents, 0);
  const preDiscountSubtotalCents = eligiblePreSubtotalCents + excludedSubtotalCents;
  const eligiblePricing = buildPricing(eligiblePreSubtotalCents, tier.discountPct, market);
  const finalCartTotalCents = eligiblePricing.finalBundleTotalCents + excludedSubtotalCents;
  const pricing = {
    eligiblePreSubtotalCents,
    excludedSubtotalCents,
    preDiscountSubtotalCents,
    discountAmountCents: eligiblePricing.discountAmountCents,
    finalBundleTotalCents: finalCartTotalCents,
    formattedPreDiscount: formatMoney(preDiscountSubtotalCents, market),
    formattedFinalTotal: formatMoney(finalCartTotalCents, market),
    formattedSaving: formatMoney(eligiblePricing.discountAmountCents, market)
  };

  const ukZeroUnits = eligibleRoutineLines.reduce((sum, l) => sum + (l.ukZeroVat ? l.quantity : 0), 0);
  const totalPaidUnits = eligiblePaidUnits + excludedPaidUnits;
  const shippingContext = await evaluateShippingContext(env, {
    market,
    preDiscountSubtotalCents,
    finalBundleTotalCents: finalCartTotalCents,
    paidCount: totalPaidUnits,
    ukZeroVatRatio: eligiblePaidUnits > 0 ? Number((ukZeroUnits / eligiblePaidUnits).toFixed(2)) : 0
  });

  // Optional Promotion v02 live validation & PM-02 double-level freight perks (when PROMOTION_V2_LIVE="true")
  const promoValidation = await validateBundleWithPromotion(env, {
    customerId: entitlement.customerId,
    market,
    paidCount: eligiblePaidUnits,
    preDiscountSubtotalCents,
    claimPrivilegeTasting: privilegeClaimedActive
  });
  if (promoValidation && promoValidation.ok && promoValidation.pm02) {
    shippingContext.privilegeFreight = promoValidation.pm02;
    if (promoValidation.pm02.level2?.expressQueue?.status === 'AUTO_ENROLLED') {
      shippingContext.usAirUpgradeHint = market === 'us'
        ? 'Auto-Enrolled in Express DDP Lane · Extra Fee Covered by Space Vanta ($0.00)'
        : null;
    }
  }

  const bay6Privilege = {
    status: !entitlement.registered
      ? 'PREVIEW_GUEST'
      : (privilegeClaimedActive
          ? 'CLAIMED_ACTIVE'
          : (entitlement.remainingCredits > 0 ? 'CLAIMABLE_MEMBER' : 'EXHAUSTED_OR_PAID_6TH')),
    registered: entitlement.registered,
    remainingCredits: entitlement.remainingCredits,
    totalGranted: entitlement.totalGranted,
    minPaidRequired: minPaidForPriv,
    preselectedSku: entitlement.preselectedSku || null,
    entitlementSource: entitlement.source || 'bundle_sandbox_ledger',
    tastingStripped: cartMutations.stripTastingRequired
  };

  const allRoutineCheckoutReady = eligibleRoutineLines.length > 0 && eligibleRoutineLines.every((l) => l.checkoutReady);
  const discountMap = await loadShoplineDiscountMap(env);
  const discountResolution = buildDiscountResolution(tier, discountMap, {
    checkoutReady: allRoutineCheckoutReady || eligiblePaidUnits >= 3,
    paidCount: eligiblePaidUnits,
    mode,
    sceneDiscountMode,
    guardrailBlocked
  });

  return {
    ok: true,
    eventType: 'cart_tier_match',
    market,
    currency: catalogData.currency || 'HKD',
    mode,
    sceneSlug,
    sceneDiscountMode,
    counts: {
      eligiblePaidUnits,
      excludedPaidUnits,
      totalPaidUnits,
      tastingUnitsInCart,
      effectiveTastingUnits: privilegeClaimedActive ? 1 : 0
    },
    tier,
    discountResolution,
    pricing,
    shippingContext,
    bay6Privilege,
    cartMutations,
    claimableTastingOffer,
    rules: {
      maxPerSku: 2,
      maxPerSkuViolations,
      crossPoolUsed,
      crossPoolExceeded,
      guardrailBlocked
    },
    lines: {
      eligibleRoutine: eligibleRoutineLines,
      excludedPaid: excludedPaidLines,
      privilegeTasting: tastingLines
    }
  };
}

