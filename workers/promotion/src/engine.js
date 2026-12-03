/**
 * Core Source-Primitive Engine for workers/promotion (Privilege v02)
 * Aligned with design/workers/promotion/L5/v02/L5_worker_promotion_v02.md.
 *
 * Three Orthogonal Source Primitives (hot-loaded from D1 `privilege_programs`):
 *   - PM-01 (PM_01_SLOT_BOOST)    : 5+1 Tasting Seat x 3 + 10% Full-Box Boost
 *   - PM-02 (PM_02_FREIGHT_TIER)  : Level 1 Sea/Air Threshold Relief + Level 2 Auto Express DDP Lane ($0 Co-Pay, SV Covered)
 *   - PM-03 (PM_03_STAMP_RESERVE) : 3 Verified Paid-Order Stamps -> Automatic Passbook Cycle Renewal + Micro-Buffer Reserve
 *
 * Compliance invariants:
 *   - Zero manufacturing/factory promises (operator: Guangdong Space Cross-Border E-Commerce Logistics Co., Ltd.)
 *   - Zero KV trading keys (100% Cloudflare D1 transactional tables)
 *   - Zero modifications to protected shipping-intelligence / Checkout
 */
import { fetchTastingPoolFromCatalog, fetchShippingBaseline, getMarketMeta, formatMoney } from './ports.js';
import { issuePrivilegeSoftToken } from './auth.js';

const VALID_MARKETS = new Set(['hk', 'us', 'gb', 'ca', 'au', 'sg']);
const OPERATOR_DISCLOSURE = 'Space Vanta is operated exclusively by Guangdong Kongjian Cross-border E-commerce Logistics Co., Ltd. (广东空间跨境电商物流有限公司, Dongguan, China). Payment collection is facilitated via CHINA SHIPPING GROUPS LIMITED (Hong Kong) solely for Stripe payment processing.';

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

/**
 * Hot-load active privilege programs directly from D1 (zero stale cache; V-PR-01).
 */
export async function loadActivePrograms(env, market = null) {
  const rows = (await env.DB.prepare(
    'SELECT * FROM privilege_programs WHERE active = 1 ORDER BY sort_order ASC, program_id ASC'
  ).all()).results || [];
  if (!market) return rows;
  return rows.filter((r) => {
    const mkts = safeJson(r.markets_json, ['us', 'gb', 'ca', 'hk']);
    return mkts.includes(market);
  });
}

/**
 * Ensure member wallet rows exist for all active programs & auto-merge any matching email lead.
 */
export async function ensureMemberWallets(env, customerId, customerEmail = null) {
  const now = new Date().toISOString();
  const programs = await loadActivePrograms(env, null);

  for (const p of programs) {
    await env.DB.prepare(
      `INSERT OR IGNORE INTO privilege_member_wallets
       (customer_id, program_id, customer_email, passbook_cycle, granted_credits, used_credits, verified_stamps, preselected_sku, updated_at)
       VALUES (?, ?, ?, 1, ?, 0, 0, NULL, ?)`
    ).bind(customerId, p.program_id, customerEmail || null, Number(p.initial_grant_credits || 0), now).run();
  }

  let leadMerged = false;
  if (customerEmail) {
    const emailNorm = String(customerEmail).trim().toLowerCase();
    const lead = await env.DB.prepare(
      'SELECT email_normalized, converted_customer_id FROM privilege_email_leads WHERE email_normalized = ?'
    ).bind(emailNorm).first();

    if (lead && !lead.converted_customer_id) {
      await env.DB.prepare(
        'UPDATE privilege_email_leads SET converted_customer_id = ?, updated_at = ? WHERE email_normalized = ?'
      ).bind(customerId, now, emailNorm).run();
      leadMerged = true;
    }

    await env.DB.prepare(
      'UPDATE privilege_member_wallets SET customer_email = COALESCE(customer_email, ?), updated_at = ? WHERE customer_id = ?'
    ).bind(emailNorm, now, customerId).run();
  }

  const walletRows = (await env.DB.prepare(
    'SELECT * FROM privilege_member_wallets WHERE customer_id = ?'
  ).bind(customerId).all()).results || [];

  const walletByProgram = new Map(walletRows.map((w) => [w.program_id, w]));
  return { programs, walletByProgram, leadMerged };
}

function remainingOf(wallet, program) {
  if (!wallet) return Math.max(0, Number(program?.initial_grant_credits || 0));
  const granted = Number(wallet.granted_credits || 0);
  if (granted < 0) return -1; // permanent unlimited
  return Math.max(0, granted - Number(wallet.used_credits || 0));
}

/**
 * Evaluate PM-02 Level 1 (Sea & Air reduced pre-discount thresholds) + Level 2 (Auto Express DDP Lane, SV Covered).
 */
export async function evaluateFreightPerks(env, {
  market,
  preDiscountSubtotalCents = 0,
  paidItemCount = 0,
  authMode = 'PREVIEW_GUEST',
  expressPassesRemaining = 0,
  freightProgram = null,
  simulateNoExpress = false,
  simulateTimeout = false
}) {
  const meta = getMarketMeta(market);
  const freightCfgAll = safeJson(freightProgram?.freight_config_json, {});
  const mktCfg = freightCfgAll[market] || {
    sea_enabled: false,
    sea_relief_cents: null,
    air_relief_cents: 0,
    express_lane_available: false,
    default_air_copay_cents: 0,
    express_min_paid: 5
  };

  const baseline = await fetchShippingBaseline(env, {
    market,
    preDiscountSubtotalCents,
    paidItemCount,
    simulateTimeout
  });

  if (baseline.degraded) {
    return {
      degraded: true,
      market,
      currency: meta.currency,
      freightLevel: authMode === 'MEMBER_ACTIVE' ? 'L1_THRESHOLD_RELIEF' : 'GUEST_PREVIEW',
      level1: {
        sea: null,
        air: null,
        previewCopy: 'Standard cross-border DDP shipping thresholds apply (live freight telemetry temporarily unavailable).',
        appliedTags: []
      },
      level2: {
        expressQueue: {
          status: 'DEGRADED_FALLBACK',
          extraCostCoveredBySv: false,
          customerCoPayCents: 0,
          waivedCoPayCents: 0,
          note: 'Standard DDP dispatch active while freight telemetry recovers.'
        }
      }
    };
  }

  const isMember = authMode === 'MEMBER_ACTIVE';
  const pre = Math.max(0, Number(preDiscountSubtotalCents || 0));

  // Level 1 Sea track (only emitted when market supports sea AND sea_enabled !== false)
  const hasSea = mktCfg.sea_enabled !== false && baseline.baseSeaThresholdCents !== null && mktCfg.sea_relief_cents != null;
  let sea = null;
  if (hasSea) {
    const relief = Math.max(0, Number(mktCfg.sea_relief_cents || 0));
    const baseThr = Number(baseline.baseSeaThresholdCents);
    const memberThr = Math.max(0, baseThr - relief);
    const activeThr = isMember ? memberThr : baseThr;
    sea = {
      available: true,
      currency: baseline.currency,
      baseSeaThresholdCents: baseThr,
      reliefCents: relief,
      memberSeaThresholdCents: memberThr,
      effectiveThresholdCents: activeThr,
      formattedBaseThreshold: formatMoney(baseThr, market),
      formattedRelief: formatMoney(relief, market),
      formattedMemberThreshold: formatMoney(memberThr, market),
      qualified: pre >= activeThr,
      remainingToFreeCents: Math.max(0, activeThr - pre),
      formattedRemaining: formatMoney(Math.max(0, activeThr - pre), market),
      autoTag: isMember && pre >= memberThr ? 'SV-PRIV-L1-SEA' : null
    };
  }

  // Level 1 Air track
  const hasAir = baseline.baseAirThresholdCents !== null;
  let air = null;
  if (hasAir) {
    const relief = Math.max(0, Number(mktCfg.air_relief_cents || 0));
    const baseThr = Number(baseline.baseAirThresholdCents);
    const memberThr = Math.max(0, baseThr - relief);
    const activeThr = isMember ? memberThr : baseThr;
    air = {
      available: true,
      currency: baseline.currency,
      baseAirThresholdCents: baseThr,
      reliefCents: relief,
      memberAirThresholdCents: memberThr,
      effectiveThresholdCents: activeThr,
      formattedBaseThreshold: formatMoney(baseThr, market),
      formattedRelief: formatMoney(relief, market),
      formattedMemberThreshold: formatMoney(memberThr, market),
      qualified: pre >= activeThr,
      remainingToFreeCents: Math.max(0, activeThr - pre),
      formattedRemaining: formatMoney(Math.max(0, activeThr - pre), market),
      autoTag: isMember && pre >= memberThr ? 'SV-PRIV-L1-AIR' : null
    };
  }

  // Clean preview copy with zero orphan separators or missing Sea half-sentence (V-PR-06)
  let previewCopy;
  if (sea && air) {
    previewCopy = `Privilege Level 1 reduces Free Sea threshold by ${sea.formattedRelief} (to ${sea.formattedMemberThreshold}) and Free Air threshold by ${air.formattedRelief} (to ${air.formattedMemberThreshold}).`;
  } else if (air) {
    previewCopy = `Privilege Level 1 reduces Free Air threshold by ${air.formattedRelief} (to ${air.formattedMemberThreshold}).`;
  } else {
    previewCopy = 'Privilege Level 1 freight threshold relief active on qualifying DDP lanes.';
  }

  const appliedTags = [];
  if (sea && sea.autoTag) appliedTags.push(sea.autoTag);
  if (air && air.autoTag) appliedTags.push(air.autoTag);

  // Level 2 Auto Express DDP Lane (V-PR-07)
  const expressMinPaid = Number(mktCfg.express_min_paid ?? freightProgram?.min_paid_count ?? 5);
  const expressLaneAvailable = Boolean(mktCfg.express_lane_available) && !simulateNoExpress;
  const baseAirCoPayCents = Number(mktCfg.default_air_copay_cents || 0);
  const hasExpressEntitlement = isMember && (expressPassesRemaining === -1 || expressPassesRemaining >= 1);
  const meetsExpressCount = Number(paidItemCount || 0) >= expressMinPaid;

  let expressQueue;
  let freightLevel = isMember ? 'L1_THRESHOLD_RELIEF' : 'GUEST_PREVIEW';

  if (!expressLaneAvailable) {
    expressQueue = {
      status: 'ROUTE_STANDARD_OPTIMAL',
      extraCostCoveredBySv: false,
      customerCoPayCents: 0,
      waivedCoPayCents: 0,
      minPaidRequired: expressMinPaid,
      note: 'Direct optimal DDP lane active (Express auto-applies when available)'
    };
  } else if (hasExpressEntitlement && meetsExpressCount) {
    freightLevel = 'L2_AUTO_EXPRESS';
    expressQueue = {
      status: 'AUTO_ENROLLED',
      extraCostCoveredBySv: true,
      customerCoPayCents: 0,
      waivedCoPayCents: baseAirCoPayCents,
      formattedWaivedCoPay: formatMoney(baseAirCoPayCents, market),
      minPaidRequired: expressMinPaid,
      fulfillmentTag: 'SV_PRIV_L2_EXPRESS_COVERED',
      laneLabel: 'Priority Express DDP Lane (Extra Fee Covered by Space Vanta)',
      badgeLabel: 'Auto-Enrolled in Express DDP Lane · Covered by Space Vanta ($0.00)'
    };
  } else if (hasExpressEntitlement) {
    expressQueue = {
      status: 'ELIGIBLE_ON_MIN_PAID',
      extraCostCoveredBySv: true,
      customerCoPayCents: 0,
      waivedCoPayCents: baseAirCoPayCents,
      minPaidRequired: expressMinPaid,
      unlockGap: Math.max(0, expressMinPaid - Number(paidItemCount || 0)),
      note: `Add ${Math.max(0, expressMinPaid - Number(paidItemCount || 0))} more full-size item(s) to auto-enroll in Priority Express DDP Lane ($0 Co-Pay, covered by Space Vanta).`
    };
  } else {
    expressQueue = {
      status: isMember ? 'EXHAUSTED_PASS' : 'PREVIEW_GUEST',
      extraCostCoveredBySv: false,
      customerCoPayCents: baseAirCoPayCents,
      waivedCoPayCents: 0,
      minPaidRequired: expressMinPaid,
      note: isMember
        ? 'Collect 3 verified paid-order stamps to renew your SV-covered Express DDP Lane pass.'
        : 'Register free to unlock Auto-Enrolled Express DDP Lane with extra cost covered by Space Vanta ($0).'
    };
  }

  return {
    degraded: false,
    shippingVersion: baseline.shippingVersion,
    market,
    currency: baseline.currency,
    evaluatedPreDiscountCents: pre,
    freightLevel,
    level1: {
      sea,
      air,
      previewCopy,
      appliedTags
    },
    level2: {
      expressQueue
    }
  };
}

/**
 * GET /privilege/hub?market=<mkt>&season=<auto|off>
 */
export async function buildPrivilegeHub(env, { market, season, sv_season, auth, simulateTimeout = false, simulateNoExpress = false }) {
  const meta = getMarketMeta(market);
  const programs = await loadActivePrograms(env, market);

  let walletByProgram = new Map();
  let leadMerged = false;
  let ledgerHistory = [];

  if (auth.registered && auth.customerId) {
    const res = await ensureMemberWallets(env, auth.customerId, auth.customerEmail);
    walletByProgram = res.walletByProgram;
    leadMerged = res.leadMerged;
    ledgerHistory = (await env.DB.prepare(
      `SELECT ledger_id, shopline_order_id, program_id, action_type, tasting_sku_id,
              freight_level_applied, sv_subsidy_cents, currency, created_at
       FROM privilege_redemption_ledger
       WHERE customer_id = ?
       ORDER BY created_at DESC LIMIT 30`
    ).bind(auth.customerId).all()).results || [];
  }

  const pm01Prog = programs.find((p) => p.primitive_type === 'PM_01_SLOT_BOOST') || null;
  const pm02Prog = programs.find((p) => p.primitive_type === 'PM_02_FREIGHT_TIER') || null;
  const pm03Prog = programs.find((p) => p.primitive_type === 'PM_03_STAMP_RESERVE') || null;

  const pm01Wallet = pm01Prog ? walletByProgram.get(pm01Prog.program_id) : null;
  const pm02Wallet = pm02Prog ? walletByProgram.get(pm02Prog.program_id) : null;
  const pm03Wallet = pm03Prog ? walletByProgram.get(pm03Prog.program_id) : null;

  const tastingRemaining = auth.registered && pm01Prog ? remainingOf(pm01Wallet, pm01Prog) : 0;
  const tastingTotal = pm01Prog ? Number(pm01Prog.initial_grant_credits || 3) : 3;
  const expressRemaining = auth.registered && pm02Prog ? remainingOf(pm02Wallet, pm02Prog) : 0;
  const renewalRule = safeJson(pm03Prog?.renewal_rule_json, { target_stamps: 3, reserve_pool_tag: 'season_e2_nonfood_reserve' });
  const stampsVerified = auth.registered && pm03Wallet ? Number(pm03Wallet.verified_stamps || 0) : 0;
  const cycle = auth.registered && pm03Wallet ? Number(pm03Wallet.passbook_cycle || 1) : 1;

  const [tastingPoolRes, freightRes] = await Promise.all([
    fetchTastingPoolFromCatalog(env, { market, season, sv_season, simulateTimeout }),
    evaluateFreightPerks(env, {
      market,
      preDiscountSubtotalCents: 0,
      paidItemCount: 5,
      authMode: auth.authMode,
      expressPassesRemaining: expressRemaining,
      freightProgram: pm02Prog,
      simulateNoExpress,
      simulateTimeout
    })
  ]);

  const mechanisms = [];
  for (const prog of programs) {
    if (prog.primitive_type === 'PM_01_SLOT_BOOST') {
      mechanisms.push({
        programId: prog.program_id,
        primitive: prog.primitive_type,
        levelCode: prog.level_code,
        title: prog.title_en,
        subtitle: prog.subtitle_en,
        guestPreviewBadge: prog.guest_preview_badge,
        onlyPreview: !auth.registered,
        minPaidCount: Number(prog.min_paid_count || 5),
        boostDiscountPct: Number(prog.boost_discount_pct || 10),
        maxPerOrder: Number(prog.max_per_order || 1),
        remainingCredits: tastingRemaining,
        totalGranted: tastingTotal,
        preselectedSku: pm01Wallet ? pm01Wallet.preselected_sku : null,
        tastingPool: tastingPoolRes.items,
        caNonFoodOnly: market === 'ca'
      });
    } else if (prog.primitive_type === 'PM_02_FREIGHT_TIER') {
      mechanisms.push({
        programId: prog.program_id,
        primitive: prog.primitive_type,
        levelCode: prog.level_code,
        title: prog.title_en,
        subtitle: prog.subtitle_en,
        guestPreviewBadge: prog.guest_preview_badge,
        onlyPreview: !auth.registered,
        expressPassesRemaining: expressRemaining,
        level1: freightRes.level1,
        level2: freightRes.level2
      });
    } else if (prog.primitive_type === 'PM_03_STAMP_RESERVE') {
      const isFission = prog.program_id !== 'pm03_stamp_renewal';
      mechanisms.push({
        programId: prog.program_id,
        primitive: prog.primitive_type,
        levelCode: prog.level_code,
        fissionInstance: isFission,
        codeLabel: isFission ? prog.program_id.toUpperCase() : 'PM-03',
        badge: isFission ? 'Zero-Code D1 Fission' : undefined,
        title: prog.title_en,
        subtitle: prog.subtitle_en,
        guestPreviewBadge: prog.guest_preview_badge,
        onlyPreview: !auth.registered,
        passbookCycle: cycle,
        stampsVerified,
        stampsTargetForRenewal: Number(renewalRule.target_stamps || 3),
        reservePoolTag: renewalRule.reserve_pool_tag || 'season_e2_nonfood_reserve',
        renewGrants: renewalRule.renew_grants || { pm01_5plus1_tasting: 3, pm02_freight_levels: 1 }
      });
    }
  }

  return {
    ok: true,
    market,
    currency: meta.currency,
    authMode: auth.authMode,
    degraded: Boolean(tastingPoolRes.degraded || freightRes.degraded),
    leadMerged,
    passbook: {
      cycle,
      tastingSeatsRemaining: tastingRemaining,
      tastingSeatsTotal: tastingTotal,
      freightLevel: freightRes.freightLevel,
      expressPassesRemaining: expressRemaining,
      stampsVerified,
      stampsTargetForRenewal: Number(renewalRule.target_stamps || 3)
    },
    mechanisms,
    ledgerHistory,
    fairUseFaq: [
      {
        q: 'When is a Privilege tasting seat or express pass deducted?',
        a: 'Credits are deducted strictly upon verified paid order completion (orders/paid). Browsing, preselecting, or adding to cart never consumes a credit.'
      },
      {
        q: 'What happens if paid items in my cart drop below 5?',
        a: 'The $0 tasting piece is automatically removed and routine pricing adjusts transparently to the active paid item count.'
      },
      {
        q: 'What if I cancel an unfulfilled order?',
        a: 'Full unfulfilled cancellations automatically refund any deducted Privilege seat or pass back to your Passbook.'
      }
    ],
    operatorDisclosure: OPERATOR_DISCLOSURE
  };
}

/**
 * POST /privilege/preselect — Member-only preselection & HMAC soft token issuance (V-PR-02).
 */
export async function handlePreselect(env, body, auth) {
  if (!auth.registered || !auth.customerId) {
    return {
      status: 403,
      body: {
        ok: false,
        authMode: 'PREVIEW_GUEST',
        onlyPreview: true,
        error: 'registration_required',
        registerAction: {
          label: 'Create Free Account to Unlock Passbook',
          preserveDraftKey: 'sv_routine_draft_v1'
        }
      }
    };
  }

  const market = normalizeMarket(body.market, env.DEFAULT_MARKET || 'hk');
  const requestedSku = body.tastingSku ? String(body.tastingSku).trim().toUpperCase() : null;
  const activateExpress = body.activateExpress === true;

  const { programs, walletByProgram } = await ensureMemberWallets(env, auth.customerId, auth.customerEmail);
  const pm01 = programs.find((p) => p.primitive_type === 'PM_01_SLOT_BOOST');
  const pm02 = programs.find((p) => p.primitive_type === 'PM_02_FREIGHT_TIER');

  if (requestedSku) {
    const pool = await fetchTastingPoolFromCatalog(env, { market });
    const match = pool.items.find((i) => i.skuId === requestedSku);
    if (!match) {
      return {
        status: 400,
        body: { ok: false, error: 'tasting_sku_not_compliant_for_market', market, requestedSku }
      };
    }
    const rem = pm01 ? remainingOf(walletByProgram.get(pm01.program_id), pm01) : 0;
    if (rem <= 0) {
      return { status: 409, body: { ok: false, error: 'tasting_seats_exhausted', remainingCredits: 0 } };
    }
    if (pm01) {
      await env.DB.prepare(
        'UPDATE privilege_member_wallets SET preselected_sku = ?, updated_at = ? WHERE customer_id = ? AND program_id = ?'
      ).bind(requestedSku, new Date().toISOString(), auth.customerId, pm01.program_id).run();
    }
  }

  const expressRem = pm02 ? remainingOf(walletByProgram.get(pm02.program_id), pm02) : 0;
  const token = await issuePrivilegeSoftToken(env, {
    cid: auth.customerId,
    market,
    sku: requestedSku,
    express: activateExpress && (expressRem === -1 || expressRem > 0)
  });

  return {
    status: 200,
    body: {
      ok: true,
      authMode: 'MEMBER_ACTIVE',
      market,
      preselectedSku: requestedSku,
      expressActivated: activateExpress && (expressRem === -1 || expressRem > 0),
      privToken: token,
      _sv_priv_token: token
    }
  };
}

/**
 * INTERNAL Service Binding: GET /internal/privilege/seat?customer_id=<id>&market=<mkt>
 */
export async function handleInternalSeat(env, urlParams) {
  const customerId = String(urlParams.get('customer_id') || urlParams.get('customerId') || '').trim();
  const customerEmail = urlParams.get('customer_email') || null;
  const market = normalizeMarket(urlParams.get('market'), env.DEFAULT_MARKET || 'hk');

  if (!customerId) {
    return { ok: true, status: 'PREVIEW_GUEST', registered: false, totalGranted: 3, remainingCredits: 0, maxPerBundle: 1, minPaidCount: 5, boostDiscountPct: 10 };
  }

  const { programs, walletByProgram } = await ensureMemberWallets(env, customerId, customerEmail);
  const pm01 = programs.find((p) => p.primitive_type === 'PM_01_SLOT_BOOST');
  const pm02 = programs.find((p) => p.primitive_type === 'PM_02_FREIGHT_TIER');

  const pm01Wallet = pm01 ? walletByProgram.get(pm01.program_id) : null;
  const pm02Wallet = pm02 ? walletByProgram.get(pm02.program_id) : null;
  const rem = pm01 ? remainingOf(pm01Wallet, pm01) : 0;
  const total = pm01 ? Number(pm01.initial_grant_credits || 3) : 3;

  return {
    ok: true,
    market,
    status: rem > 0 ? 'MEMBER_ACTIVE' : 'MEMBER_EXHAUSTED',
    registered: true,
    customerId,
    totalGranted: total,
    remainingCredits: rem,
    maxPerBundle: pm01 ? Number(pm01.max_per_order || 1) : 1,
    minPaidCount: pm01 ? Number(pm01.min_paid_count || 5) : 5,
    boostDiscountPct: pm01 ? Number(pm01.boost_discount_pct || 10) : 10,
    preselectedSku: pm01Wallet ? pm01Wallet.preselected_sku : null,
    expressPassesRemaining: pm02 ? remainingOf(pm02Wallet, pm02) : 0
  };
}

/**
 * INTERNAL Service Binding: POST /internal/privilege/validate-bundle
 */
export async function handleInternalValidateBundle(env, body) {
  const customerId = body.customerId ? String(body.customerId).trim() : null;
  const market = normalizeMarket(body.market, env.DEFAULT_MARKET || 'hk');
  const paidCount = Number(body.paidCount || 0);
  const preDiscountSubtotalCents = Number(body.preDiscountSubtotalCents || 0);
  const claimPrivilegeTasting = body.claimPrivilegeTasting === true;

  const programs = await loadActivePrograms(env, market);
  const pm01 = programs.find((p) => p.primitive_type === 'PM_01_SLOT_BOOST') || null;
  const pm02 = programs.find((p) => p.primitive_type === 'PM_02_FREIGHT_TIER') || null;

  let authMode = 'PREVIEW_GUEST';
  let pm01Rem = 0;
  let pm02Rem = 0;
  let preselectedSku = null;
  if (customerId) {
    authMode = 'MEMBER_ACTIVE';
    const { walletByProgram } = await ensureMemberWallets(env, customerId, null);
    const w1 = pm01 ? walletByProgram.get(pm01.program_id) : null;
    pm01Rem = pm01 ? remainingOf(w1, pm01) : 0;
    preselectedSku = w1 ? w1.preselected_sku : null;
    pm02Rem = pm02 ? remainingOf(walletByProgram.get(pm02.program_id), pm02) : 0;
  }

  const minPaid = pm01 ? Number(pm01.min_paid_count || 5) : 5;
  const boostPct = pm01 ? Number(pm01.boost_discount_pct || 10) : 10;
  const pm01Eligible = authMode === 'MEMBER_ACTIVE' && pm01Rem > 0 && paidCount === minPaid;

  const freightEval = await evaluateFreightPerks(env, {
    market,
    preDiscountSubtotalCents,
    paidItemCount: paidCount,
    authMode,
    expressPassesRemaining: pm02Rem,
    freightProgram: pm02
  });

  return {
    ok: true,
    market,
    authMode,
    pm01: {
      programId: pm01 ? pm01.program_id : 'pm01_5plus1_tasting',
      eligible: pm01Eligible,
      claimedActive: pm01Eligible && claimPrivilegeTasting,
      discountCode: pm01Eligible && claimPrivilegeTasting ? 'SV-ROUTINE-10-PRIV' : null,
      minPaidCount: minPaid,
      boostDiscountPct: boostPct,
      remainingCredits: pm01Rem,
      totalGranted: pm01 ? Number(pm01.initial_grant_credits || 3) : 3,
      maxPerBundle: pm01 ? Number(pm01.max_per_order || 1) : 1,
      preselectedSku
    },
    pm02: freightEval
  };
}

function getLineProperty(lineItem, key) {
  const props = lineItem && lineItem.properties;
  if (!props) return null;
  if (Array.isArray(props)) {
    const found = props.find((p) => p && p.name === key);
    return found ? String(found.value) : null;
  }
  return props[key] != null ? String(props[key]) : null;
}

function parseOrderTotalMinor(payload) {
  if (payload.total_price_minor != null && Number.isFinite(Number(payload.total_price_minor))) {
    return Math.round(Number(payload.total_price_minor));
  }
  const raw = payload.subtotal_price ?? payload.total_price ?? payload.current_subtotal_price;
  if (raw != null && raw !== '') {
    const n = Number(raw);
    if (Number.isFinite(n)) return Math.round(n * 100);
  }
  return null;
}

function evaluateStampEligibility(payload, lineItems, { privTastingLine, hasExpressLine, rule }) {
  // Always qualify verified Routine Bundle or Privilege tasting/express orders
  if (privTastingLine || hasExpressLine) return { eligible: true, reason: 'privilege_or_express_order' };
  const hasBundleGroup = lineItems.some((li) => Boolean(getLineProperty(li, '_sv_bundle_group_id')));
  if (hasBundleGroup) return { eligible: true, reason: 'routine_bundle_group' };

  const discountCodes = Array.isArray(payload.discount_codes)
    ? payload.discount_codes.map((d) => String(d?.code || d || '').toUpperCase())
    : [];
  if (discountCodes.some((c) => c.startsWith('SV-ROUTINE-'))) {
    return { eligible: true, reason: 'routine_discount_code' };
  }

  // Anti-micro-order guard (L4_REVIEW §4 #3): block low-value 1-item micro-orders from farming stamps
  const minPaidUnits = Number(rule.min_stamp_paid_units || 3);
  const minOrderMinor = Number(rule.min_stamp_order_minor || 3000);
  const paidUnits = lineItems.reduce((sum, li) => sum + Math.max(0, Number(li?.quantity ?? 1)), 0);
  const totalMinor = parseOrderTotalMinor(payload);

  if (paidUnits >= minPaidUnits) return { eligible: true, reason: 'min_paid_units_met' };
  if (totalMinor !== null && totalMinor >= minOrderMinor) return { eligible: true, reason: 'min_order_value_met' };

  return {
    eligible: false,
    reason: `micro_order_blocked(units=${paidUnits}<${minPaidUnits}, totalMinor=${totalMinor ?? 'unknown'}<${minOrderMinor})`
  };
}

/**
 * Webhook: POST /privilege/webhook/orders-paid
 * Idempotent by UNIQUE(shopline_order_id, program_id, action_type) in privilege_redemption_ledger.
 * Deducts PM-01 tasting seat, deducts PM-02 Level 2 express pass (+ tags SV_PRIV_L2_EXPRESS_COVERED),
 * increments PM-03 verified stamp (guarded against micro-order arbitrage), and auto-renews passbook cycle at target_stamps (3).
 */
export async function handleOrdersPaidWebhook(env, payload) {
  const orderId = String(payload.id || payload.order_id || payload.order_number || '').trim();
  const customerId = String(payload.customer?.id || payload.customer_id || '').trim();
  const customerEmail = payload.customer?.email || payload.email || null;
  const currency = String(payload.currency || 'USD').toUpperCase();
  if (!orderId || !customerId) {
    return { ok: false, error: 'missing_order_or_customer_id' };
  }

  const now = new Date().toISOString();
  const { programs, walletByProgram } = await ensureMemberWallets(env, customerId, customerEmail);
  const pm01 = programs.find((p) => p.primitive_type === 'PM_01_SLOT_BOOST');
  const pm02 = programs.find((p) => p.primitive_type === 'PM_02_FREIGHT_TIER');
  const pm03 = programs.find((p) => p.primitive_type === 'PM_03_STAMP_RESERVE');

  const lineItems = Array.isArray(payload.line_items) ? payload.line_items : [];
  const privTastingLine = lineItems.find((li) => getLineProperty(li, '_sv_priv_seat_claim') === '1');
  const hasExpressLine = Boolean(
    payload.sv_priv_l2_express === true ||
    String(payload.tags || '').includes('SV_PRIV_L2_EXPRESS_COVERED') ||
    lineItems.some((li) => getLineProperty(li, '_sv_priv_l2_express') === '1')
  );

  const actions = [];
  let orderFulfillmentTag = null;
  let svCoveredExpress = 0;

  // 1) PM-01 tasting seat deduction (idempotent)
  if (pm01 && privTastingLine) {
    const dup = await env.DB.prepare(
      "SELECT ledger_id FROM privilege_redemption_ledger WHERE shopline_order_id = ? AND program_id = ? AND action_type = 'PAID_REDEEM'"
    ).bind(orderId, pm01.program_id).first();
    if (!dup) {
      const rem = remainingOf(walletByProgram.get(pm01.program_id), pm01);
      if (rem > 0) {
        const ledgerId = `led_${orderId}_${pm01.program_id}_paid`;
        await env.DB.batch([
          env.DB.prepare(
            `INSERT INTO privilege_redemption_ledger
             (ledger_id, shopline_order_id, customer_id, program_id, action_type, tasting_sku_id, freight_level_applied, sv_subsidy_cents, currency, created_at)
             VALUES (?, ?, ?, ?, 'PAID_REDEEM', ?, NULL, 0, ?, ?)`
          ).bind(ledgerId, orderId, customerId, pm01.program_id, privTastingLine.sku || 'PRIV-TASTE-01', currency, now),
          env.DB.prepare(
            'UPDATE privilege_member_wallets SET used_credits = used_credits + 1, updated_at = ? WHERE customer_id = ? AND program_id = ?'
          ).bind(now, customerId, pm01.program_id)
        ]);
        actions.push('PM01_DEDUCTED');
      }
    } else {
      actions.push('PM01_IDEMPOTENT_SKIP');
    }
  }

  // 2) PM-02 Level 2 Express Lane deduction & SV_PRIV_L2_EXPRESS_COVERED tagging (idempotent)
  if (pm02 && hasExpressLine) {
    const dup = await env.DB.prepare(
      "SELECT ledger_id FROM privilege_redemption_ledger WHERE shopline_order_id = ? AND program_id = ? AND action_type = 'PAID_REDEEM'"
    ).bind(orderId, pm02.program_id).first();
    svCoveredExpress = 1;
    orderFulfillmentTag = 'SV_PRIV_L2_EXPRESS_COVERED';
    if (!dup) {
      const rem = remainingOf(walletByProgram.get(pm02.program_id), pm02);
      const subsidyCents = Number(payload.sv_express_subsidy_cents || 690);
      if (rem > 0 || rem === -1) {
        const ledgerId = `led_${orderId}_${pm02.program_id}_paid`;
        const stmts = [
          env.DB.prepare(
            `INSERT INTO privilege_redemption_ledger
             (ledger_id, shopline_order_id, customer_id, program_id, action_type, tasting_sku_id, freight_level_applied, sv_subsidy_cents, currency, created_at)
             VALUES (?, ?, ?, ?, 'PAID_REDEEM', NULL, 'L2_EXPRESS_SV_COVERED', ?, ?, ?)`
          ).bind(ledgerId, orderId, customerId, pm02.program_id, subsidyCents, currency, now)
        ];
        if (rem > 0) {
          stmts.push(
            env.DB.prepare(
              'UPDATE privilege_member_wallets SET used_credits = used_credits + 1, updated_at = ? WHERE customer_id = ? AND program_id = ?'
            ).bind(now, customerId, pm02.program_id)
          );
        }
        await env.DB.batch(stmts);
        actions.push('PM02_L2_EXPRESS_DEDUCTED');
      }
    } else {
      actions.push('PM02_IDEMPOTENT_SKIP');
    }
  }

  // 3) PM-03 Verified Paid-Order Stamp & Auto Cycle Renewal at target_stamps (3)
  let renewedCycle = null;
  if (pm03) {
    const dupStamp = await env.DB.prepare(
      "SELECT ledger_id FROM privilege_redemption_ledger WHERE shopline_order_id = ? AND program_id = ? AND action_type = 'STAMP_EARN'"
    ).bind(orderId, pm03.program_id).first();

    if (!dupStamp) {
      const rule = safeJson(pm03.renewal_rule_json, {
        target_stamps: 3,
        min_stamp_paid_units: 3,
        min_stamp_order_minor: 3000,
        renew_grants: { pm01_5plus1_tasting: 3, pm02_freight_levels: 1 }
      });
      const stampCheck = evaluateStampEligibility(payload, lineItems, { privTastingLine, hasExpressLine, rule });
      if (!stampCheck.eligible) {
        actions.push('PM03_MICRO_ORDER_BLOCKED');
      } else {
        const targetStamps = Number(rule.target_stamps || 3);
        const w3 = walletByProgram.get(pm03.program_id);
        const nextStamps = Number(w3?.verified_stamps || 0) + 1;
        const curCycle = Number(w3?.passbook_cycle || 1);

        await env.DB.batch([
          env.DB.prepare(
            `INSERT INTO privilege_redemption_ledger
             (ledger_id, shopline_order_id, customer_id, program_id, action_type, tasting_sku_id, freight_level_applied, sv_subsidy_cents, currency, created_at)
             VALUES (?, ?, ?, ?, 'STAMP_EARN', NULL, NULL, 0, ?, ?)`
          ).bind(`led_${orderId}_${pm03.program_id}_stamp`, orderId, customerId, pm03.program_id, currency, now),
          env.DB.prepare(
            'UPDATE privilege_member_wallets SET verified_stamps = ?, updated_at = ? WHERE customer_id = ? AND program_id = ?'
          ).bind(nextStamps, now, customerId, pm03.program_id)
        ]);
        actions.push('PM03_STAMP_EARNED');

        if (nextStamps >= targetStamps) {
          const newCycle = curCycle + 1;
          renewedCycle = newCycle;
          const renewGrants = rule.renew_grants || { pm01_5plus1_tasting: 3, pm02_freight_levels: 1 };
          const renewStmts = [
            env.DB.prepare(
              `INSERT INTO privilege_redemption_ledger
               (ledger_id, shopline_order_id, customer_id, program_id, action_type, tasting_sku_id, freight_level_applied, sv_subsidy_cents, currency, created_at)
               VALUES (?, ?, ?, ?, 'CYCLE_RENEW', NULL, NULL, 0, ?, ?)`
            ).bind(`led_${orderId}_${pm03.program_id}_renew`, orderId, customerId, pm03.program_id, currency, now),
            env.DB.prepare(
              'UPDATE privilege_member_wallets SET passbook_cycle = ?, verified_stamps = 0, updated_at = ? WHERE customer_id = ? AND program_id = ?'
            ).bind(newCycle, now, customerId, pm03.program_id)
          ];
          for (const [pid, addGrant] of Object.entries(renewGrants)) {
            const gVal = Number(addGrant || 0);
            if (gVal > 0) {
              renewStmts.push(
                env.DB.prepare(
                  'UPDATE privilege_member_wallets SET passbook_cycle = ?, granted_credits = ?, used_credits = 0, updated_at = ? WHERE customer_id = ? AND program_id = ?'
                ).bind(newCycle, gVal, now, customerId, pid)
              );
            }
          }
          await env.DB.batch(renewStmts);
          actions.push(`PM03_CYCLE_RENEWED_TO_${newCycle}`);
        }
      }
    } else {
      actions.push('PM03_IDEMPOTENT_SKIP');
    }
  }

  // Return refreshed passbook snapshot
  const refreshed = await ensureMemberWallets(env, customerId, customerEmail);
  const rPm01 = pm01 ? remainingOf(refreshed.walletByProgram.get(pm01.program_id), pm01) : 0;
  const rPm02 = pm02 ? remainingOf(refreshed.walletByProgram.get(pm02.program_id), pm02) : 0;
  const w3After = pm03 ? refreshed.walletByProgram.get(pm03.program_id) : null;

  return {
    ok: true,
    orderId,
    customerId,
    actions,
    svCoveredExpress,
    orderFulfillmentTag,
    renewedCycle,
    passbook: {
      cycle: w3After ? Number(w3After.passbook_cycle) : 1,
      tastingSeatsRemaining: rPm01,
      expressPassesRemaining: rPm02,
      stampsVerified: w3After ? Number(w3After.verified_stamps) : 0
    }
  };
}

/**
 * Webhook: POST /privilege/webhook/orders-cancelled
 * Idempotently refunds deducted PM-01 / PM-02 credits and rolls back PM-03 stamp on unfulfilled cancellation.
 */
export async function handleOrdersCancelledWebhook(env, payload) {
  const orderId = String(payload.id || payload.order_id || payload.order_number || '').trim();
  const customerId = String(payload.customer?.id || payload.customer_id || '').trim();
  const fulfilled = String(payload.fulfillment_status || '').toLowerCase() === 'fulfilled';
  if (!orderId || !customerId) {
    return { ok: false, error: 'missing_order_or_customer_id' };
  }
  if (fulfilled) {
    return { ok: true, orderId, refunded: false, reason: 'already_fulfilled' };
  }

  const now = new Date().toISOString();
  const paidRows = (await env.DB.prepare(
    "SELECT * FROM privilege_redemption_ledger WHERE shopline_order_id = ? AND customer_id = ? AND action_type IN ('PAID_REDEEM', 'STAMP_EARN')"
  ).bind(orderId, customerId).all()).results || [];

  const refundedPrograms = [];
  for (const row of paidRows) {
    const dupRefund = await env.DB.prepare(
      "SELECT ledger_id FROM privilege_redemption_ledger WHERE shopline_order_id = ? AND program_id = ? AND action_type = 'CANCEL_REFUND'"
    ).bind(orderId, row.program_id).first();
    if (dupRefund) continue;

    const ledgerId = `led_${orderId}_${row.program_id}_refund`;
    const stmts = [
      env.DB.prepare(
        `INSERT INTO privilege_redemption_ledger
         (ledger_id, shopline_order_id, customer_id, program_id, action_type, tasting_sku_id, freight_level_applied, sv_subsidy_cents, currency, created_at)
         VALUES (?, ?, ?, ?, 'CANCEL_REFUND', ?, ?, 0, ?, ?)`
      ).bind(ledgerId, orderId, customerId, row.program_id, row.tasting_sku_id, row.freight_level_applied, row.currency || 'USD', now)
    ];

    if (row.action_type === 'PAID_REDEEM') {
      stmts.push(
        env.DB.prepare(
          'UPDATE privilege_member_wallets SET used_credits = MAX(0, used_credits - 1), updated_at = ? WHERE customer_id = ? AND program_id = ?'
        ).bind(now, customerId, row.program_id)
      );
    } else if (row.action_type === 'STAMP_EARN') {
      stmts.push(
        env.DB.prepare(
          'UPDATE privilege_member_wallets SET verified_stamps = MAX(0, verified_stamps - 1), updated_at = ? WHERE customer_id = ? AND program_id = ?'
        ).bind(now, customerId, row.program_id)
      );
    }

    await env.DB.batch(stmts);
    refundedPrograms.push(row.program_id);
  }

  const { programs, walletByProgram } = await ensureMemberWallets(env, customerId, null);
  const pm01 = programs.find((p) => p.primitive_type === 'PM_01_SLOT_BOOST');
  const pm02 = programs.find((p) => p.primitive_type === 'PM_02_FREIGHT_TIER');
  const pm03 = programs.find((p) => p.primitive_type === 'PM_03_STAMP_RESERVE');

  return {
    ok: true,
    orderId,
    customerId,
    refundedPrograms,
    passbook: {
      tastingSeatsRemaining: pm01 ? remainingOf(walletByProgram.get(pm01.program_id), pm01) : 0,
      expressPassesRemaining: pm02 ? remainingOf(walletByProgram.get(pm02.program_id), pm02) : 0,
      stampsVerified: pm03 ? Number(walletByProgram.get(pm03.program_id)?.verified_stamps || 0) : 0
    }
  };
}

/**
 * Webhook: POST /privilege/webhook/customers-create
 * Auto-merges matching privilege_email_leads row and initializes full Passbook wallet.
 */
export async function handleCustomersCreateWebhook(env, payload) {
  const customerId = String(payload.id || payload.customer_id || '').trim();
  const email = String(payload.email || '').trim().toLowerCase();
  if (!customerId) return { ok: false, error: 'missing_customer_id' };
  const res = await ensureMemberWallets(env, customerId, email || null);
  return {
    ok: true,
    customerId,
    email: email || null,
    leadMerged: res.leadMerged,
    programsInitialized: res.programs.length
  };
}

/**
 * Legacy Home Bridge: POST /api/promotion/proxy/earn/checkin (home-privilege-faq email capture).
 */
export async function handleLegacyEmailCheckin(env, body) {
  const email = String(body.email || '').trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: 400, body: { ok: false, error: 'invalid_email' } };
  }
  const source = String(body.source || 'home-privilege-faq').trim().slice(0, 64);
  const market = normalizeMarket(body.market, env.DEFAULT_MARKET || 'hk');
  const now = new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO privilege_email_leads (email_normalized, source_section, market, converted_customer_id, created_at, updated_at)
     VALUES (?, ?, ?, NULL, ?, ?)
     ON CONFLICT(email_normalized) DO UPDATE SET
       source_section = excluded.source_section,
       market = excluded.market,
       updated_at = excluded.updated_at`
  ).bind(email, source, market, now, now).run();

  return {
    status: 200,
    body: {
      ok: true,
      recorded: true,
      email,
      market,
      nextAction: `/${market === 'hk' ? '' : 'en-' + market + '/'}pages/privilege`
    }
  };
}
