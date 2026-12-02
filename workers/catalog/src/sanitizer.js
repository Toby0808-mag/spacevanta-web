/**
 * Compliance Sanitizer — Hard Gate on Shopline Sync & Webhook Ingestion
 * Aligned with design/workers/catalog/L5/v01/L5_worker_catalog_v01.md §4-2 & V-WK-04.
 *
 * Scans product title, tags, body/ingredients, category & metafields.
 * Any prohibited item is marked compliance_status='quarantined', eligible_flags='[]'
 * and logged to catalog_sync_logs so it can NEVER enter public pools.
 */

const NATURAL_HONEY_RE = /\b(honey|lychee\s*honey|raw\s*honey|manuka)\b|蜂蜜|荔枝蜜|土蜂蜜/i;
const NOVEL_FOOD_RE = /\b(lion'?s\s*mane|hericium|erinaceus|ashwagandha|cordyceps)\b|猴头菇/i;
const DAIRY_MEAT_SHORT_SHELF_RE = /\b(nama\s*choco|fresh\s*chocolate|ganache\s*truffle|milk\s*chocolate|cream[\s-]*filled\s*choco|whey|beef|pork|poultry|chicken|duck|meat\s*jerky|pork\s*floss|salted\s*egg|egg\s*yolk)\b|生巧|含乳|奶油夹心|肉松|牛肉干|猪肉脯|蛋黄酥/i;
const DAIRY_FREE_SAFE_RE = /\b(dairy[\s-]*free|non[\s-]*dairy|pure\s*cocoa[\s-]*butter|vegan|plant[\s-]*based)\b|无乳|纯可可脂/i;
const LITHIUM_RE = /\b(lithium|li[\s-]*ion|built[\s-]*in\s*battery|rechargeable\s*battery|cordless\s*grinder|electric\s*kettle)\b|内置锂电|锂电池|充电式/i;
const ZERO_LITHIUM_SAFE_RE = /\b(zero[\s-]*lithium|zero[\s-]*battery|no[\s-]*battery|usb[\s-]*c\s*plug[\s-]*in|aaa\s*battery|\(aaa\))\b|无锂电|无内置电池/i;
const POWERED_APPLIANCE_RE = /\b(dishwasher|countertop\s*dishwasher|ice\s*maker|icemaker|folding\s*washer|mini\s*washer|washing\s*machine)\b|洗碗机|制冰机|折叠洗衣机/i;
const US_BEDROOM_WOOD_RE = /\b(bedroom\s*cabinet|wooden\s*bedroom|wood\s*bedroom|bedroom\s*chest|nightstand|wardrobe|mattress)\b|卧室木柜|木质卧室|床垫|衣柜/i;
const CA_UPHOLSTERED_SEAT_RE = /\b(upholstered|sofa|armchair|fabric\s*chair|velvet\s*chair|padded\s*stool)\b|软体座椅|布艺沙发|软包椅/i;

/**
 * Evaluate compliance rules for an incoming Shopline product payload.
 * @param {object} product Normalized product + compliance_ext metadata
 * @returns {{
 *   complianceStatus: 'approved'|'quarantined',
 *   quarantineReason: string|null,
 *   marketBlocks: Record<string, { antiDumpingBlocked: number, customsRerouteSku: string|null, reason: string }>
 * }}
 */
export function evaluateProductCompliance(product) {
  const title = String(product.title || '');
  const body = String(product.body_html || product.description || product.ingredients || '');
  const category = String(product.product_type || product.category || '');
  const tags = Array.isArray(product.tags)
    ? product.tags.join(' ')
    : String(product.tags || '');
  const ext = product.complianceExt || {};
  const haystack = [title, tags, category, body].filter(Boolean).join(' | ');

  // 1. FDA 36-04 natural honey quarantine
  if (NATURAL_HONEY_RE.test(haystack)) {
    return {
      complianceStatus: 'quarantined',
      quarantineReason: 'FDA_HONEY_REDLINE: natural honey prohibited in cross-border pool',
      marketBlocks: {}
    };
  }

  // 2. Novel / supplement food redline (Lion's Mane / Hericium)
  if (NOVEL_FOOD_RE.test(haystack)) {
    return {
      complianceStatus: 'quarantined',
      quarantineReason: 'NOVEL_FOOD_REDLINE: lion\'s mane / hericium supplement blocked',
      marketBlocks: {}
    };
  }

  // 3. Meat / poultry / egg / dairy quarantine or <90d short-shelf fresh chocolate
  const shelfDays = Number(ext.shelf_life_days ?? product.shelf_life_days ?? 180);
  const shortShelfChoco = Number.isFinite(shelfDays) && shelfDays < 90 && /choco|巧|truffle|ganache/i.test(haystack);
  const hasDairyMeatHit = DAIRY_MEAT_SHORT_SHELF_RE.test(haystack);
  const explicitlyDairyFreeOnly =
    DAIRY_FREE_SAFE_RE.test(haystack) &&
    !/\b(beef|pork|poultry|chicken|duck|meat\s*jerky|pork\s*floss|salted\s*egg|egg\s*yolk|nama\s*choco|fresh\s*chocolate|milk\s*chocolate)\b|生巧|含乳|奶油夹心|肉松|牛肉干|猪肉脯|蛋黄酥/i.test(haystack);

  if (shortShelfChoco || (hasDairyMeatHit && !explicitlyDairyFreeOnly)) {
    return {
      complianceStatus: 'quarantined',
      quarantineReason: shortShelfChoco
        ? `SHORT_SHELF_COLD_CHAIN: shelf_life_days=${shelfDays} (<90d)`
        : 'QUARANTINE_ANIMAL_DAIRY_FRESH_CHOCO: meat/egg/dairy or fresh chocolate blocked',
      marketBlocks: {}
    };
  }

  // 4. Built-in lithium battery without full-unit UN38.3 certificate
  const hasUn383 = ext.un38_3_certified === true || String(ext.un38_3_certified || '').toLowerCase() === 'true';
  if (LITHIUM_RE.test(haystack) && !ZERO_LITHIUM_SAFE_RE.test(haystack) && !hasUn383) {
    return {
      complianceStatus: 'quarantined',
      quarantineReason: 'LITHIUM_NO_UN383: built-in lithium battery without UN38.3 certification',
      marketBlocks: {}
    };
  }

  // 5. High-return powered small appliances (dishwasher / ice maker / folding washer)
  if (POWERED_APPLIANCE_RE.test(haystack)) {
    return {
      complianceStatus: 'quarantined',
      quarantineReason: 'HIGH_RETURN_POWERED_APPLIANCE: dishwasher/ice-maker/folding-washer banned',
      marketBlocks: {}
    };
  }

  // 6. Anti-dumping market routing (US wooden bedroom furniture ADD/CVD; CA upholstered seating SIMA)
  const marketBlocks = {};
  if (US_BEDROOM_WOOD_RE.test(haystack)) {
    const rerouteSku = ext.us_reroute_sku || (product.poolId === 'mto_bespoke' ? 'MTO-PANT-01' : null);
    if (!rerouteSku && product.poolId !== 'mto_bespoke') {
      return {
        complianceStatus: 'quarantined',
        quarantineReason: 'US_ANTIDUMPING_WOOD_BEDROOM: wooden bedroom cabinet/mattress blocked without compliant reroute',
        marketBlocks: {
          us: { antiDumpingBlocked: 1, customsRerouteSku: 'MTO-PANT-01', reason: 'US_ADD_CVD_BEDROOM_WOOD' }
        }
      };
    }
    marketBlocks.us = {
      antiDumpingBlocked: 1,
      customsRerouteSku: rerouteSku || 'MTO-PANT-01',
      reason: 'US_ADD_CVD_BEDROOM_WOOD'
    };
  }

  if (CA_UPHOLSTERED_SEAT_RE.test(haystack)) {
    marketBlocks.ca = {
      antiDumpingBlocked: 1,
      customsRerouteSku: ext.ca_reroute_sku || null,
      reason: 'CA_SIMA_UPHOLSTERED_SEATING'
    };
  }

  return {
    complianceStatus: 'approved',
    quarantineReason: null,
    marketBlocks
  };
}
