/*
============================================================

Space Vanta Shipping Intelligence

Worker:
Carrier Service

Version:
001G-R22-QUOTE-MARKET-PROCESSING

Architecture:
R12 HK Frozen Carrier Core
+
Overseas Country / Area / Zone / Weight / Rate Engine

R22 CHANGES (storefront /quote + new /geo only; Carrier Service,
HMAC, HK/US checkout logic NOT touched):
- /quote: a shopper can preview ANOTHER market. If the request
  currency is not the market's currency (e.g. HK$ page, "Ship to
  United Kingdom"), amounts are converted with a fixed preview FX
  table and the answer is returned in the market's own currency
  (previewFromCurrency + fxApproximate flag). No more
  'currency-mismatch' for previews.
- /quote: every group carries `processing` (order processing time
  and the daily cut-off). HK 0-3 business days (most orders ship the
  next day); US/CA/UK/AU/SG 1-3 business days; Made to order unchanged
  (within 7 days). Cut-off 17:00 China time (Asia/Shanghai): an order
  placed after it starts processing the next day. The storefront
  converts 17:00 China time to the destination's local time.
- GET /geo: returns the visitor's country (Cloudflare) for the
  PDP "Ship to" default. CORS allow-list, no cookies.

R21 CHANGES (storefront /quote + ETA wording only):
- /quote: extra allowed origins via env QUOTE_EXTRA_ORIGINS
  (comma-separated, exact https origins; no wildcards).
- CA Sea ETA: 45-50 days is the TOTAL from the order date;
  about 1 month is the leg after sailing.
- /quote: non-USD thresholds are flagged approximate
  (track.approximate, fxApproximate, fxRateDate).
- Carrier Service, HMAC, HK/US logic: NOT touched.

IMPORTANT:
- HK R12 logic is preserved.
- Preserve verified Carrier Service response contract.
- Preserve empirical HMAC verification.
- Preserve Shop ID / Domain validation.
- No Theme / Checkout manipulation.
- No shipping_discount.
- R18 FX Bridge is preserved unchanged for non-USD overseas eligibility.
- Overseas commercial currency = USD.
- Remote = normal shipping + warning; no automatic remote surcharge.
- Restricted = no normal shipping rate.
- Australia Zone 1 / Zone 2 postcode mapping is verified for R19.
  Remote classification remains a separate engine.
============================================================
*/

const VERSION = '001G-R39-FESTIVAL-POOL';

/*
R39 · WHAT CHANGED (festival shipping chain; Carrier Service contract, HMAC, HK flow, tariffs: NOT touched)
------------------------------------------------------------
Switch: env FESTIVAL_POOL_ENABLED = 1 (missing / 0 = exactly R38).  Binding: FESTIVAL -> space-vanta-market-festival.
1. loadFestivalPool(env, country): GET https://festival.internal/market/pool?country=XX through the FESTIVAL binding. Cached 60 s per country,
   timeout 800 ms. Any failure = "no festival pool" (the order is priced as an ordinary order). The last good answer is kept for at most 10 minutes
   while the festival worker is unreachable, then dropped. Checkout is never blocked by this read.
2. Every overseas cart is classified BEFORE pricing (zero-price lines such as the R33 shipping-choice markers and gifts are ignored):
     normal    no line is in a festival pool            -> R38 logic, not one line changed
     festival  every line is in the SAME festival pool  -> ONE pool, festival rules (below)
     mixed     some lines in the pool, some not (or lines of two festivals) -> NO shipping rate is returned (rates: [])
   Hong Kong, Macau and mainland China never take part (HK keeps its own Pickup Point / Door to Door flow).
3. Festival cart pricing (OVERSEAS_CONFIG itself is not edited; the festival values are read by getCommercialEligibility):
     air free-shipping threshold  = free_air_usd x 100      air included weight = free_air_kg
     sea free-shipping threshold  = free_sea_usd x 100      rows offered        = methods (air / sea)
     every air row x (1 + air_uplift_pct / 100), applied once (not stacked with the air-only +10 %)
     row names: "Holiday · <festival name> · Air" / "Holiday · <festival name> · Sea" (service codes unchanged)
   Air freight only products keep being air only, also inside a festival cart.
4. POST /quote: send the cart's product ids (top level "productIds": [...] or the ids inside groups[*].productIds). The answer gets "festival":
     { active:false }                                                  ordinary cart (or no ids sent)
     { active:true, mixed:false, festival_id, name, rules, groupKey }  festival cart: groups holds ONE group, key "festival"
     { active:true, mixed:true, festival_id, name, pool_count, other_count }  mixed cart: groups {} and rates []
5. GET /festival?country=US[&items=ID,ID]: read-only self-check (binding / switch / what was read / how a basket would be classified).
6. GET /deadline: new optional basis=typical (transit at the middle of the range; default max = unchanged) and etaText on every lane.
7. /quote body limit 4096 -> 8192 bytes (product ids make the body longer).
------------------------------------------------------------
*/

/*
R38 · WHAT CHANGED (three new read-only routes; Carrier Service, rates, thresholds, HMAC: NOT touched)
------------------------------------------------------------
GET /markets                      the store's markets: address prefix, country, currency, languages (one place; checked against the live sitemap)
GET /market?path=/en-au/          which market an address belongs to (also ?country=AU)
GET /deadline?country=US&event=2026-12-25&lanes=air,stock,mto
                                  the LAST day to order so the parcel can still arrive by the event date, per lane, from the same ETA / processing
                                  tables the cart and checkout show. Used by the festival Market worker (service binding) and by the storefront.
Same CORS allow-list as /quote; a call with no Origin header (service binding, curl) is allowed because the answer is public.
------------------------------------------------------------
*/

/*
R37 · WHAT CHANGED (no rate, threshold, HMAC or routing change)
------------------------------------------------------------
Which products are "Air freight only" and which are "Made to order" is no longer written in this file. The Bundle worker keeps both lists in D1
(table ship_classes, read every day from two Shopline collections) and this worker reads them from the same D1 (binding BUNDLE_DB), cached 60 s.
  Regular             = every product that is in neither list (nothing to maintain)
  Made to order       = in the Made to order list
  Air freight only    = in the Air freight only list (air + 10 %, exactly as before)
  in both lists       = Air freight only (Made to order)
The two Set() lists below are only the FALLBACK: used until D1 has answered once, and again if D1 cannot be read. A failed read keeps the last good lists.
Adding / removing / moving a product = change its collection membership in Shopline. No edit here.
------------------------------------------------------------

R36 · WHAT CHANGED (descriptions only; no rate, threshold, HMAC or routing change)
------------------------------------------------------------
The Hong Kong checkout rows carried a Chinese description ("正常运输时效为2-3天"). Every description a shopper can see is now English:
  "Normal transit time is 2-3 business days"  (+ " · Shipping included" when the free-shipping rule is met).
The Chinese strings left in this file ('广东', '廣東') only MATCH the province an address may arrive with; they are never shown.
Shoppers who want another language use the storefront's market / language switch.
------------------------------------------------------------
*/

/*
R35 · WHAT CHANGED
------------------------------------------------------------
1. Air freight only = the market's air rate + 10 % on EVERY billing unit
   (first-weight price and each additional-weight price are both x1.10, then
   rounded to the minor unit). Free-shipping thresholds are unchanged.
   Example: air 1 kg = 10.00, +1 kg = 1.00  ->  air-only 1 kg = 11.00, +1 kg = 1.10.
2. Tariffs of every market (sea / air / HK pickup / HK door) are FINAL.
3. Time: carrier transit is counted in BUSINESS days (some markets do not deliver on
   public holidays); order processing is counted in CALENDAR days.
4. Order processing: HK 0-3 days; US/CA/UK/AU/SG 1-3 days; Made to order ships within
   7 days (direct purchase) after any request step (see MTO_FLOWS).
5. Our own order cut-off is 5:00 PM China time (UTC+8). It is NOT the carrier's sailing
   cut-off (those stay in SHIPPING_ETA). After it, processing starts at the opening of the
   next working period (ORDER_SCHEDULE).
6. Every checkout rate description ends with a short notice that carrier rates can change.
------------------------------------------------------------
*/
const AIR_ONLY_RATE_MULTIPLIER = 1.10;
const TRANSIT_UNIT_DEFAULT = 'business';
const RATE_CHANGE_NOTICE = 'Carrier rates can change (e.g. fuel surcharge)';

let US_SEA_UPGRADES = false;

/*
R33 · SHIPPING CHOICE MARKERS
------------------------------------------------------------
The cart page lets the shopper choose how each section ships. The
choice travels to checkout as zero-price "Shipping choice" products
in the cart (their product_id reaches this callback; line properties
and cart notes do not). They are removed from the order before any
calculation, then steer the result:
  regAir   Regular goes by air          mtoAir  Made to order by air
  combine  Regular + Made to order are priced as ONE shipment
  hd / matson  US sea upgrade: same first kg as Standard, then
               US$0.10 / US$0.15 per extra kg
Air-freight-only items always go by air. If the chosen combination
cannot be priced, the normal list of rows is returned instead.
------------------------------------------------------------
*/
const SHIP_MARKER_PRODUCTS = {
  '16077757929307287092261170': 'regAir',
  '16077757944442684737921170': 'mtoAir',
  '16077757954209037718031170': 'combine',
  '16077757961400088037741170': 'hd',
  '16077757970738622012191170': 'matson'
};
const US_SEA_UPGRADE_PER_KG_MINOR = { hd: 10, matson: 15 };
let shipChoice = { active: false };

/*
R39 · FESTIVAL POOL (see the header)
*/
const FESTIVAL_POOL_URL = 'https://festival.internal/market/pool?country=';
const FESTIVAL_POOL_TIMEOUT_MS = 800;
const FESTIVAL_POOL_TTL_MS = 60000;
const FESTIVAL_POOL_RETRY_MS = 10000;
const FESTIVAL_POOL_STALE_MAX_MS = 600000;

let festivalPoolCache = {};
let festivalPoolNow = null;
let festivalCtx = null;
let festivalLastError = '';
let festivalStats = { festival: 0, mixed: 0, readFail: 0 };

function festivalEnabled(env) {
  const v = String(env?.FESTIVAL_POOL_ENABLED ?? '').trim().toLowerCase();
  return v === '1' || v === 'true' || v === 'on' || v === 'yes';
}

function festivalNum(value, min, max) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const n = Number(value);

  if (!Number.isFinite(n) || n < min || n > max) {
    return NaN;
  }

  return n;
}

/* the festival worker's answer -> a checked, ready-to-use pool (a festival with unusable rules is skipped and logged) */
function normalizeFestivalPool(body, country) {
  if (!body || body.ok !== true || !Array.isArray(body.festivals)) {
    throw new Error('bad-pool-answer');
  }

  const festivals = [];
  const byProduct = new Map();

  for (const f of body.festivals) {
    const id = String(f?.festival_id ?? '').trim();
    const rules = f?.rules || {};

    if (!id || rules.own_flow === true) {
      continue;
    }

    const methods = (Array.isArray(rules.methods) ? rules.methods : [])
      .map(m => String(m).trim().toLowerCase())
      .filter(m => m === 'sea' || m === 'air');

    const uplift = festivalNum(rules.air_uplift_pct, 0, 100);
    const freeAirUsd = festivalNum(rules.free_air_usd, 0, 100000);
    const freeAirKg = festivalNum(rules.free_air_kg, 0, 1000);
    const freeSeaUsd = festivalNum(rules.free_sea_usd, 0, 100000);

    if (!methods.length || [uplift, freeAirUsd, freeAirKg, freeSeaUsd].some(v => Number.isNaN(v))) {
      console.log(JSON.stringify({ version: VERSION, event: 'FESTIVAL_RULES_SKIPPED', festival: id, country }));
      continue;
    }

    const festival = {
      festival_id: id,
      name: String(f?.name || id),
      priority: Number(f?.priority) || 0,
      event_date: f?.event_date || null,
      window_end: f?.window_end || null,
      rules: {
        methods: Array.from(new Set(methods)),
        air_uplift_pct: uplift === null ? 10 : uplift,
        free_air_usd: freeAirUsd,
        free_air_kg: freeAirKg,
        free_sea_usd: freeSeaUsd
      },
      productCount: 0
    };

    for (const pid of (Array.isArray(f?.product_ids) ? f.product_ids : [])) {
      const key = String(pid).trim();

      if (key && !byProduct.has(key)) {
        byProduct.set(key, festival);
        festival.productCount += 1;
      }
    }

    if (festival.productCount > 0) {
      festivals.push(festival);
    }
  }

  return { country, festivals, byProduct };
}

async function loadFestivalPool(env, country) {
  const c = normalizeCountryCode(country);

  if (!festivalEnabled(env) || !env?.FESTIVAL || !c || !Object.prototype.hasOwnProperty.call(OVERSEAS_COUNTRIES, c)) {
    return null;
  }

  const now = Date.now();
  const hit = festivalPoolCache[c];

  if (hit && now - hit.at < FESTIVAL_POOL_TTL_MS) {
    return hit.data;
  }

  let timer;

  try {
    const res = await Promise.race([
      env.FESTIVAL.fetch(FESTIVAL_POOL_URL + encodeURIComponent(c)),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), FESTIVAL_POOL_TIMEOUT_MS); })
    ]);

    clearTimeout(timer);

    if (!res || !res.ok) {
      throw new Error('http-' + (res && res.status));
    }

    const data = normalizeFestivalPool(await res.json(), c);

    festivalPoolCache[c] = { at: now, good: now, data };
    festivalLastError = '';

    return data;
  } catch (error) {
    clearTimeout(timer);

    festivalStats.readFail += 1;
    festivalLastError = String((error && error.message) || error).slice(0, 120);

    console.log(JSON.stringify({ version: VERSION, event: 'FESTIVAL_POOL_LOAD_FAILED', country: c, error: festivalLastError }));

    /* keep the last good answer for a while, then fall back to "no festival pool"; retry soon either way */
    const keep = hit && hit.data && now - (hit.good || 0) < FESTIVAL_POOL_STALE_MAX_MS ? hit.data : null;

    festivalPoolCache[c] = { at: now - FESTIVAL_POOL_TTL_MS + FESTIVAL_POOL_RETRY_MS, good: hit ? hit.good : 0, data: keep };

    return keep;
  }
}

/* normal | festival | mixed, for a list of lines ({ product_id, price? }) against the pool of the current request */
function classifyFestivalCart(items) {
  const pool = festivalPoolNow;

  if (!pool || !pool.festivals.length) {
    return { kind: 'normal' };
  }

  let inPool = 0;
  let outPool = 0;
  const hit = new Map();

  for (const it of (Array.isArray(items) ? items : [])) {
    const pid = String(it?.product_id ?? '');

    if (!pid || SHIP_MARKER_PRODUCTS[pid]) {
      continue;
    }

    /* zero-price lines (gifts, code items) never decide the kind of cart */
    if (it && it.price !== undefined && parseMinor(it.price) <= 0) {
      continue;
    }

    const f = pool.byProduct.get(pid);

    if (f) {
      inPool += 1;
      hit.set(f.festival_id, f);
    } else {
      outPool += 1;
    }
  }

  if (inPool === 0) {
    return { kind: 'normal' };
  }

  const first = hit.values().next().value;

  if (outPool > 0 || hit.size > 1) {
    return { kind: 'mixed', festival: first, poolCount: inPool, otherCount: outPool, reason: hit.size > 1 ? 'multi-festival' : 'pool-and-other' };
  }

  return { kind: 'festival', festival: first, poolCount: inPool, otherCount: 0 };
}

function festivalAllows(capability) {
  return !festivalCtx || festivalCtx.rules.methods.includes(capability);
}

function festivalAirMultiplier() {
  return Number((1 + (festivalCtx?.rules.air_uplift_pct ?? 10) / 100).toFixed(4));
}

function festivalSeaOverride() {
  const usd = festivalCtx?.rules.free_sea_usd;

  return usd === null || usd === undefined ? {} : { commercialThresholdMinor: Math.round(usd * 100) };
}

function festivalAirOverride() {
  const out = {};
  const usd = festivalCtx?.rules.free_air_usd;
  const kg = festivalCtx?.rules.free_air_kg;

  if (usd !== null && usd !== undefined) {
    out.commercialThresholdMinor = Math.round(usd * 100);
  }

  if (kg !== null && kg !== undefined) {
    out.includedWeightKg = kg;
  }

  return out;
}

function festivalServiceName(baseName, capability) {
  return festivalCtx
    ? 'Holiday · ' + festivalCtx.name + ' · ' + (capability === 'air' ? 'Air' : 'Sea')
    : baseName;
}

function festivalPublic(f, extra) {
  return Object.assign({
    festival_id: f.festival_id,
    name: f.name,
    rules: {
      methods: f.rules.methods,
      free_air_usd: f.rules.free_air_usd,
      free_air_kg: f.rules.free_air_kg,
      free_sea_usd: f.rules.free_sea_usd,
      air_uplift_pct: f.rules.air_uplift_pct
    }
  }, extra || {});
}

const SHOP_ID = '1781249818214';
const SHOP_DOMAIN = 'space-206e.myshopline.com';

const CARRIER_PATH = '/carrier-service';

/*
============================================================
HK NORMAL SHIPPING CONFIG
============================================================
*/

const HK_CONFIG = {
  currency: 'HKD',

  services: {
    pickup: {
      capability: 'pickup',
      serviceName: 'Pickup Point',
      serviceCode: 'space-vanta-pickup',
      firstKgMinor: 1420,
      additionalKgMinor: 600,
      freeThresholdMinor: 26000
    },

    door: {
      capability: 'door',
      serviceName: 'Door to Door',
      serviceCode: 'space-vanta-door',
      firstKgMinor: 2450,
      additionalKgMinor: 900,
      freeThresholdMinor: 32000
    }
  }
};

/*
============================================================
MACAU NORMAL SHIPPING CONFIG
============================================================
*/

const MACAU_CONFIG = {
  currency: 'HKD',

  services: {
    door: {
      capability: 'door',
      serviceName: 'Door to Door',
      serviceCode: 'space-vanta-door',
      firstKgMinor: 3460,
      additionalKgMinor: 700,
      freeThresholdMinor: 32000,
      maxBillableKg: 20
    }
  }
};

/*
============================================================
MAINLAND CHINA NORMAL SHIPPING CONFIG
============================================================
*/

const MAINLAND_CONFIG = {
  currency: 'HKD',

  services: {
    guangdong: {
      capability: 'mainland-guangdong',
      serviceName: 'Mainland China Delivery',
      serviceCode: 'space-vanta-mainland-guangdong',
      firstKgMinor: 0,
      additionalKgMinor: 0,
      freeThresholdMinor: 0,
      maxBillableKg: 10
    },

    outsideGuangdong: {
      capability: 'mainland-outside-guangdong',
      serviceName: 'Mainland China Delivery',
      serviceCode: 'space-vanta-mainland-mainland',
      firstKgMinor: 1395,
      additionalKgMinor: 462,
      freeThresholdMinor: 0,
      maxBillableKg: 10
    }
  }
};

/*
============================================================
OVERSEAS COMMERCIAL CONFIG
============================================================
Commercial eligibility is calculated in USD.
SHOPLINE may request / receive another presentment currency.
No FX table is hardcoded here.
============================================================
*/

const OVERSEAS_CONFIG = {
  commercialCurrency: 'USD',

  services: {

    /*
    --------------------------------------------------------
    Sea Freight
    --------------------------------------------------------
    Free shipping threshold:
      US$55
    No Space Vanta weight cap.
    --------------------------------------------------------
    */

    sea: {
      capability: 'sea',
      commercialThresholdMinor: 5500,
      includedWeightKg: null
    },

    /*
    --------------------------------------------------------
    Air Freight
    --------------------------------------------------------
    Free shipping threshold:
      US$120

    Included/free weight:
      5.5kg

    IMPORTANT:
      5.5kg is NOT an eligibility cap.
      If order >= US$120 and weight > 5.5kg,
      only excess weight is chargeable.
    --------------------------------------------------------
    */

    air: {
      capability: 'air',
      commercialThresholdMinor: 12000,
      includedWeightKg: 5.5
    }
  },

  /*
  R26: per-country free-shipping rules for AIR.
  US: order >= US$130 -> the first 2.5 kg (inclusive) of the economy (slow)
  air line is free; weight above 2.5 kg is charged at the
  additional-weight rate. Other markets keep the rule above.
  */
  airOverrides: {
    US: {
      commercialThresholdMinor: 13000,
      includedWeightKg: 2.5
    }
  }
};

/*
============================================================
REMOTE AREA NOTICE (shown on every checkout rate)
============================================================
Remote destinations are not charged automatically.
============================================================
*/

const REMOTE_NOTICE =
  'Remote area: additional delivery charges may apply. ' +
  'Please contact customer_service_center@spacevanta.com before completing payment, ' +
  'or we will check with you after receiving your order.';

/*
============================================================
CNY -> USD (US air line quoted in RMB)
============================================================
One place to change. Rounded to the nearest cent per step.
============================================================
*/

const CNY_TO_USD = 0.1407;

/*
============================================================
AIR-ONLY PRODUCTS (outside HK)
============================================================
Short shelf life: if the cart holds any of these, sea freight
is not offered. HK keeps its own flow.
  Filled Chocolate Gift Box  (16075695105851478577721170)
  Chocolate Crisps Gift Box  (16075694914656815091701170)
Add further product ids here.
============================================================
*/

/* FALLBACK only (see R37): the live lists come from D1 */
const AIR_ONLY_PRODUCT_IDS = new Set([
  '16075695105851478577721170', // Handmade Filled Chocolate Gift Box
  '16075694914656815091701170', // Chocolate Crisps Assortment Box
  '16077723613104452448331170', // Nut & Seed Soft Bars
  '16077605699654477436681170', // Ghana Dark Chocolate 72% & 85%
  '16077605699676623362151170'  // Dark Chocolate Whole Nut Clusters
]);

/* Made-to-order products (AIR_Freight__MTO.xlsx) */
const MTO_PRODUCT_IDS = new Set([
  '16075695105851478577721170', // Handmade Filled Chocolate Gift Box
  '16077723681600121122001170', // Countertop Dishwasher
  '16077723613104452448331170', // Nut & Seed Soft Bars
  '16077342851613744237041170', // Manual Coffee Grinder
  '16077723695180270878451170', // Folding Mini Turbo Washer
  '16077344662252838026941170', // Compact Countertop Ice Maker
  '16077344781769027162441170', // White Noise Sleep Sound Machine
  '16077723668725788879401170'  // Semi-Automatic Espresso Machine
]);

/* R37: the lists in use. Start as the fallback; replaced by the D1 lists (loadBundlePool) and kept when a later read fails. */
let shipAirIds = AIR_ONLY_PRODUCT_IDS;
let shipMtoIds = MTO_PRODUCT_IDS;

function isAirOnlyItem(it) {
  return shipAirIds.has(String(it?.product_id ?? ''));
}

function isMtoItem(it) {
  return shipMtoIds.has(String(it?.product_id ?? ''));
}

function hasAirOnlyProduct(items) {
  return (Array.isArray(items) ? items : []).some(isAirOnlyItem);
}

function cnyToUsdMinor(cny, roundUp) {
  const v = Number(cny) * CNY_TO_USD * 100;
  return roundUp ? Math.ceil(v - 1e-9) : Math.round(v);
}

/*
============================================================
OVERSEAS COUNTRY REGISTRY
============================================================
This controls supported commercial countries and the rate profiles
owned by this Carrier Service. SHOPLINE decides whether this
Carrier Service is attached to a market/shipping profile.
============================================================
*/

const OVERSEAS_COUNTRIES = {
  US: {
    currency: 'USD',
    services: ['sea', 'air']
  },

  CA: {
    currency: 'CAD',
    services: ['sea', 'air']
  },

  GB: {
    currency: 'GBP',
    services: ['sea', 'air']
  },

  AU: {
    currency: 'AUD',
    services: ['sea', 'air']
  },

  SG: {
    currency: 'SGD',
    services: ['sea', 'air'],
    remoteClassification: false
  }
};

/*
============================================================
AREA CLASSIFICATION
============================================================
MVP:
STANDARD / REMOTE / RESTRICTED

No REMOTE_PENDING.
============================================================
*/

const AREA_STATE = {
  STANDARD: 'STANDARD',
  REMOTE: 'REMOTE',
  RESTRICTED: 'RESTRICTED'
};

/*
============================================================
RESTRICTED POSTCODE CONFIG
============================================================
US island / military areas explicitly restricted.

This is intentionally conservative.
Additional country restrictions can be added later.

Important:
- Hawaii ZIP prefixes: 967 / 968
- Alaska is NOT automatically restricted here.
- US military APO/FPO/DPO patterns are restricted.
============================================================
*/

const RESTRICTED_CONFIG = {
  /*
  R26 (sea and air alike): not deliverable
    Alaska            995-999
    Hawaii            967 968 (also covers American Samoa 96799)
    Guam / N.Mariana  969
    Puerto Rico       006 007 009
    US Virgin Islands 008
    Military          090-099 (AE) 340 (AA) 962-966 (AP)
  Matched by ZIP prefix, and by state / territory code when the
  address carries one.
  */
  US: {
    prefixes: [
      '995', '996', '997', '998', '999',
      '967', '968',
      '969',
      '006', '007', '008', '009',
      '090', '091', '092', '093', '094',
      '095', '096', '097', '098', '099',
      '340',
      '962', '963', '964', '965', '966'
    ],

    provinceCodes: [
      'AK', 'HI', 'GU', 'MP', 'PR', 'VI', 'AS', 'UM',
      'FM', 'MH', 'PW',
      'AA', 'AE', 'AP'
    ],

    patterns: [
      /^(APO|FPO|DPO)\b/i
    ]
  },

  /*
  R27 UK: not deliverable
    BFPO forces mail; Jersey / Guernsey (outside the UK customs and
    VAT area, so "duties & taxes included" cannot be honoured);
    UK overseas-territory single postcodes (Falklands, St Helena,
    Ascension, Tristan, South Georgia, BIOT, Pitcairn, Turks & Caicos,
    BAT, Gibraltar).
  */
  GB: {
    prefixes: [],
    patterns: [
      /^BF\d/i,
      /^BFPO/i,
      /^(JE|GY)\d/i,
      /^(FIQQ|STHL|ASCN|TDCU|SIQQ|BIQQ|PCRN|TKCA|BBND)\s?1ZZ$/i,
      /^GX11\s?1AA$/i
    ]
  },

  /*
  R27 AU: Macquarie Island (7151) is research-supply only.
  */
  AU: {
    prefixes: [],
    ranges: [
      { min: 7151, max: 7151 }
    ],
    exact: [],
    patterns: []
  }
};

/*
============================================================
REMOTE POSTCODE CONFIG
============================================================
Intentionally sparse in R13 basic version.

Do NOT guess country-wide remote postcode data.

Singapore explicitly has no Remote classification.
============================================================
*/

const REMOTE_CONFIG = {
  /*
  ----------------------------------------------------------
  US
  ----------------------------------------------------------
  The supplied reference document describes US Remote only
  qualitatively (mountain / rural / island areas) and does not
  provide verified postcode ranges. Do NOT guess ranges here.
  ----------------------------------------------------------
  */
  US: {
    /* R27, from Remote_Postcode_Master (rural / mountain states).
       Left out on purpose because the table's ZIP ranges would flag
       ordinary cities: ID 832-838 (Boise), NV 890-894 (Las Vegas),
       NM 880-884 (Las Cruces), ME 044-049 (Bangor / Augusta). */
    prefixes: [
      '590', '591', '592', '593', '594', '595', '596', '597', '598', '599',
      '820', '821', '822', '823', '824', '825', '826', '827', '828', '829', '830', '831',
      '580', '581', '582', '583', '584', '585', '586', '587', '588',
      '570', '571', '572', '573', '574', '575', '576', '577',
      '498', '499',
      '816'
    ],
    ranges: [],
    exact: [],
    patterns: []
  },

  /*
  ----------------------------------------------------------
  CANADA
  ----------------------------------------------------------
  Exact FSA prefixes supplied by the user's verified area
  document. Restricted FSA rules remain in RESTRICTED_CONFIG
  and are evaluated before Remote.
  ----------------------------------------------------------
  */
  CA: {
    prefixes: [
      'B0E', 'B0C', 'B0T', 'B0W',
      'C0A', 'C0B',
      'A0N', 'A0P',
      'G0C', 'G0E', 'G0H', 'G0J', 'G0K',
      'J0T', 'J0X', 'J0Y', 'J0Z',
      'K0A', 'K0B', 'K0C', 'K0E', 'K0G', 'K0H', 'K0J', 'K0K', 'K0L', 'K0M',
      'N0A', 'N0B', 'N0C', 'N0E', 'N0G', 'N0H', 'N0J', 'N0K', 'N0L', 'N0M',
      'R0A', 'R0C', 'R0E', 'R0G', 'R0H', 'R0J', 'R0K', 'R0L', 'R0M',
      'S0A', 'S0C', 'S0E', 'S0G', 'S0H', 'S0K', 'S0L', 'S0N', 'S0P', 'S0R',
      'T0A', 'T0B', 'T0C', 'T0E', 'T0G', 'T0J', 'T0L', 'T0M', 'T0N', 'T0P', 'T0T',
      'V0A', 'V0B', 'V0H', 'V0I', 'V0K', 'V0L', 'V0M', 'V0N', 'V0P', 'V0R', 'V0S', 'V0T', 'V0V', 'V0W',
      'Y0A', 'Y0B',
      /* R27: every rural FSA (second character 0) from the master table */
      'A0', 'B0', 'C0', 'E0', 'G0', 'J0', 'K0', 'L0', 'N0', 'P0', 'R0', 'S0', 'T0', 'V0', 'Y0',
      'A1K', 'A1S', 'A1V', 'A1X',
      'P5A', 'P5E', 'P5N', 'P8N', 'P8T', 'P9A',
      /* Nunavut / Northwest Territories */
      'X'
    ],
    ranges: [],
    exact: [],
    patterns: []
  },

  /*
  ----------------------------------------------------------
  UNITED KINGDOM
  ----------------------------------------------------------
  Only the concrete postcode ranges supplied in the document
  are encoded. The document's broad "AB / FK / IV / ..."
  summary line is intentionally NOT encoded as a whole prefix,
  because that would incorrectly classify large normal areas.
  ----------------------------------------------------------
  */
  GB: {
    prefixes: [
      'ZE',
      'HS',
      'KW',
      'BT',
      'IM'
    ],
    ranges: [],
    exact: [],
    patterns: [
      /^(IV(?:1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|30|31|32|36|40|41|42|43|44|45|46|47|48|49|50|51|52|53|54|55|56))/i,
      /^(AB(?:36|37|38|54|55|56))/i,
      /^(FK(?:17|18|19|20|21))/i,
      /^(PA(?:20|21|22|23|24|25|26|27|28|29|30|31|32|33|34|35|36|37|38|39|40|41|42|43|44|45|46|47|48|49|50|51|52|53|54|55|56|57|58|59|60|61|62|63|64|65|66|67|68|69|70|71|72|73|74|75|76|77|78|79|80))/i,
      /^(PH(?:15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31|32|33|34|35|36|37|38|39|40|41|42|43|44|45|46|47|48|49|50))/i,
      /^(KA(?:27|28))/i,
      /^(TR(?:21|22|23|24|25))/i,
      /^(PO(?:30|31|32|33|34|35|36|37|38|39|40|41))/i
    ]
  },

  /*
  ----------------------------------------------------------
  AUSTRALIA
  ----------------------------------------------------------
  Remote Zone 1 and Remote Zone 2 are kept as a separate
  classification layer. They do NOT alter the normal shipping
  rate or free-shipping eligibility.
  ----------------------------------------------------------
  */
  AU: {
    prefixes: [],
    ranges: [
      { min: 2880, max: 2889, remoteZone: 'remote-zone1' },
      { min: 4454, max: 4499, remoteZone: 'remote-zone1' },
      { min: 4694, max: 4802, remoteZone: 'remote-zone1' },
      { min: 4803, max: 4999, remoteZone: 'remote-zone1' },
      { min: 5201, max: 5749, remoteZone: 'remote-zone1' },
      { min: 9961, max: 9998, remoteZone: 'remote-zone1' },
      { min: 6031, max: 6049, remoteZone: 'remote-zone1' },
      { min: 6067, max: 6089, remoteZone: 'remote-zone1' },
      { min: 6121, max: 6214, remoteZone: 'remote-zone1' },
      { min: 6900, max: 6999, remoteZone: 'remote-zone1' },
      { min: 7020, max: 7799, remoteZone: 'remote-zone1' },
      { min: 800, max: 999, remoteZone: 'remote-zone2' },
      { min: 2898, max: 2899, remoteZone: 'remote-zone2' },
      { min: 6798, max: 6799, remoteZone: 'remote-zone2' },
      /* R27: from the master table */
      { min: 6335, max: 6356, remoteZone: 'remote-zone1' },
      { min: 6443, max: 6443, remoteZone: 'remote-zone1' },
      { min: 6700, max: 6797, remoteZone: 'remote-zone1' }
    ],
    exact: [],
    patterns: []
  },

  SG: {
    prefixes: [],
    ranges: [],
    exact: [],
    patterns: []
  }
};

/*
============================================================
AU ZONE CONFIG
============================================================
R19 verified postcode mapping.

Space Vanta Zone 1 = source Zone 1 + source Zone 2
Space Vanta Zone 2 = source Zone 3

Zone selection is separate from Remote classification.
============================================================
*/

const AU_ZONE_CONFIG = {
  /*
  ----------------------------------------------------------
  USER'S AU ZONE MAPPING
  ----------------------------------------------------------
  Source document: 
    Source Zone 1 = 1000-3999
    Source Zone 2 = 4000-4999
    Source Zone 3 = 5000-8999

  Space Vanta mapping is intentionally DIFFERENT:
    Space Vanta Zone 1 = Source Zone 1 + Source Zone 2
    Space Vanta Zone 2 = Source Zone 3

  Remote classification is independent and can overlap these
  postcode zones. Remote does not replace the normal rate zone.
  ----------------------------------------------------------
  */
  zone1: {
    prefixes: [],
    ranges: [
      { min: 1000, max: 3999 },
      { min: 4000, max: 4999 }
    ],
    exact: [],
    patterns: []
  },

  zone2: {
    prefixes: [],
    ranges: [
      { min: 5000, max: 8999 }
    ],
    exact: [],
    patterns: []
  }
};

/*
============================================================
OVERSEAS RATE CONFIG
============================================================
All rates are stored in the destination's native rate
currency because those are the actual SHOPLINE/backend
shipping rates supplied for each market.

Commercial free-shipping eligibility remains USD.

Weight profile:
- unitKg = billing increment
- tiers define applicable rate profile
============================================================
*/

const OVERSEAS_RATE_CONFIG = {

  US: {
    currency: 'USD',

    sea: {
      defaultZone: 'standard',

      zones: {
        standard: {
          weightUnitKg: 1,
          tiers: [
            {
              minKg: 0,
              maxKg: Infinity,
              firstKgMinor: 620,
              additionalKgMinor: 620
            }
          ]
        }
      },

      services: [
        {
          serviceCode: 'space-vanta-us-sea-standard',
          serviceName: 'Standard Sea Shipping',
          descriptionName: 'Economy Service'
        },
        {
          serviceCode: 'space-vanta-us-sea-hd',
          serviceName: 'HD Express Sea Shipping',
          descriptionName: 'Standard Service'
        },
        {
          serviceCode: 'space-vanta-us-sea-matson',
          serviceName: 'Matson Overtime Service',
          descriptionName: 'Premium Sea Shipping'
        }
      ],

      serviceRates: {
        'space-vanta-us-sea-standard': {
          firstKgMinor: 620,
          additionalKgMinor: 620
        },

        'space-vanta-us-sea-hd': {
          firstKgMinor: 630,
          additionalKgMinor: 630
        },

        'space-vanta-us-sea-matson': {
          firstKgMinor: 650,
          additionalKgMinor: 650
        }
      }
    },

    /*
    R26 US air: economy (slow) line only, door to door,
    general cargo. Quoted in RMB per 0.5 kg, partial 0.5 kg
    rounds up:
      under 5 kg : 155 first 0.5 kg, +50 each further 0.5 kg
      5 kg and up: 107 first 0.5 kg, +50 each further 0.5 kg
    The tier is chosen on the BILLABLE weight (4.6 kg bills as 5 kg).
    Liquid / battery / similar surcharges are ours, not the buyer's.
    */
    air: {
      defaultZone: 'standard',

      zones: {
        standard: {
          weightUnitKg: 0.5,
          tierByBillable: true,
          tiers: [
            {
              minKg: 0,
              maxKg: 4.999,
              firstKgMinor: cnyToUsdMinor(155),
              additionalKgMinor: cnyToUsdMinor(50, true)
            },
            {
              minKg: 5,
              maxKg: Infinity,
              firstKgMinor: cnyToUsdMinor(107),
              additionalKgMinor: cnyToUsdMinor(50, true)
            }
          ]
        }
      },

      services: [
        {
          serviceCode: 'space-vanta-us-air',
          serviceName: 'Air Freight',
          descriptionName: 'Air Service'
        }
      ]
    }
  },

  CA: {
    currency: 'CAD',

    sea: {
      defaultZone: 'standard',

      zones: {
        standard: {
          weightUnitKg: 1,
          tiers: [
            {
              minKg: 0,
              maxKg: 10,
              firstKgMinor: 3590,
              additionalKgMinor: 1500
            },
            {
              minKg: 10,
              maxKg: 20,
              firstKgMinor: 699,
              additionalKgMinor: 645
            },
            {
              minKg: 20,
              maxKg: 30,
              firstKgMinor: 655,
              additionalKgMinor: 635
            },
            {
              minKg: 30,
              maxKg: 70,
              firstKgMinor: 619,
              additionalKgMinor: 599
            }
          ]
        }
      },

      services: [
        {
          serviceCode: 'space-vanta-ca-sea',
          serviceName: 'Sea Freight',
          descriptionName: 'Sea Service'
        }
      ]
    },

    air: {
      defaultZone: 'standard',

      zones: {
        standard: {
          weightUnitKg: 0.5,
          tiers: [
            {
              minKg: 0,
              maxKg: 9.5,
              firstKgMinor: 2000,
              additionalKgMinor: 850
            },
            {
              minKg: 9.5,
              maxKg: 20,
              weightUnitKg: 1,
              firstKgMinor: 1780,
              additionalKgMinor: 1780
            },
            {
              minKg: 20,
              maxKg: 30,
              weightUnitKg: 1,
              firstKgMinor: 1660,
              additionalKgMinor: 1660
            }
          ]
        }
      },

      services: [
        {
          serviceCode: 'space-vanta-ca-air',
          serviceName: 'Air Freight',
          descriptionName: 'Air Service'
        }
      ]
    }
  },

  GB: {
    currency: 'GBP',

    sea: {
      defaultZone: 'standard',

      zones: {
        standard: {
          weightUnitKg: 1,
          tiers: [
            {
              minKg: 0,
              maxKg: 15,
              firstKgMinor: 950,
              additionalKgMinor: 290
            },
            {
              minKg: 15,
              maxKg: 20,
              firstKgMinor: 300,
              additionalKgMinor: 288
            },
            {
              minKg: 20,
              maxKg: 30,
              firstKgMinor: 299,
              additionalKgMinor: 286
            },
            {
              minKg: 30,
              maxKg: 70,
              firstKgMinor: 275,
              additionalKgMinor: 265
            }
          ]
        }
      },

      services: [
        {
          serviceCode: 'space-vanta-gb-sea',
          serviceName: 'Sea Freight',
          descriptionName: 'Sea Service'
        }
      ]
    },

    air: {
      defaultZone: 'standard',

      zones: {
        standard: {
          weightUnitKg: 0.5,
          tiers: [
            {
              minKg: 0,
              maxKg: 9.5,
              firstKgMinor: 1100,
              additionalKgMinor: 370
            },
            {
              minKg: 9.5,
              maxKg: 20,
              weightUnitKg: 1,
              firstKgMinor: 720,
              additionalKgMinor: 720
            }
          ]
        }
      },

      services: [
        {
          serviceCode: 'space-vanta-gb-air',
          serviceName: 'Air Freight',
          descriptionName: 'Air Service'
        }
      ]
    }
  },

  AU: {
    currency: 'AUD',

    sea: {
      zones: {
        zone1: {
          weightUnitKg: 1,
          tiers: [
            {
              minKg: 0,
              maxKg: 10,
              firstKgMinor: 1600,
              additionalKgMinor: 330
            }
          ]
        },

        zone2: {
          weightUnitKg: 1,
          tiers: [
            {
              minKg: 0,
              maxKg: 10,
              firstKgMinor: 1620,
              additionalKgMinor: 550
            }
          ]
        }
      },

      services: [
        {
          serviceCode: 'space-vanta-au-sea',
          serviceName: 'Sea Freight',
          descriptionName: 'Sea Service'
        }
      ]
    },

    air: {
      defaultZone: 'standard',

      zones: {
        standard: {
          weightUnitKg: 0.5,
          tiers: [
            {
              minKg: 0,
              maxKg: 9.5,
              firstKgMinor: 2100,
              additionalKgMinor: 620
            },
            {
              minKg: 9.5,
              maxKg: 20,
              weightUnitKg: 1,
              firstKgMinor: 1400,
              additionalKgMinor: 1400
            }
          ]
        }
      },

      services: [
        {
          serviceCode: 'space-vanta-au-air',
          serviceName: 'Air Freight',
          descriptionName: 'Air Service'
        }
      ]
    }
  },

  SG: {
    currency: 'SGD',

    /*
    --------------------------------------------------------
    R20 Sea Freight (new)
    --------------------------------------------------------
    Billing unit 1 kg; anything under 1 kg is billed as 1 kg.

    FINAL (rates, confirmed):
      Supplied tariff: RMB 35 first kg, RMB 10 each additional kg.
      Every rate in this file is stored in the destination's own
      currency (SGD, minor units), so the tariff is entered at
      CNY -> SGD 0.18:
        first kg      RMB 35 -> S$6.30 -> 630
        additional kg RMB 10 -> S$1.80 -> 180
      These are the final SGD tariff numbers.
    --------------------------------------------------------
    */
    sea: {
      defaultZone: 'standard',

      zones: {
        standard: {
          weightUnitKg: 1,
          tiers: [
            {
              minKg: 0,
              maxKg: Infinity,
              firstKgMinor: 630,
              additionalKgMinor: 180
            }
          ]
        }
      },

      services: [
        {
          serviceCode: 'space-vanta-sg-sea',
          serviceName: 'Sea Freight',
          descriptionName: 'Sea Service'
        }
      ]
    },

    air: {
      defaultZone: 'standard',

      zones: {
        standard: {
          weightUnitKg: 0.5,
          tiers: [
            {
              minKg: 0,
              maxKg: Infinity,
              firstKgMinor: 780,
              additionalKgMinor: 400
            }
          ]
        }
      },

      services: [
        {
          serviceCode: 'space-vanta-sg-air',
          serviceName: 'Air Freight',
          descriptionName: 'Air Service'
        }
      ]
    }
  }
};

/*
============================================================
UTILITY
============================================================
*/

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

function textResponse(text, status = 200) {
  return new Response(text, {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

function getHeader(request, names) {
  for (const name of names) {
    const value = request.headers.get(name);

    if (value !== null && value !== '') {
      return value;
    }
  }

  return '';
}

function normalizeString(value) {
  if (value === null || value === undefined) {
    return '';
  }

  return String(value).trim();
}

function normalizeUpper(value) {
  return normalizeString(value).toUpperCase();
}

function toNumber(value, fallback = 0) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return fallback;
  }

  return number;
}

function normalizeCountryCode(value) {
  const country = normalizeUpper(value);

  const aliases = {
    USA: 'US',
    UNITEDSTATES: 'US',
    CANADA: 'CA',
    UNITEDKINGDOM: 'GB',
    UK: 'GB',
    GREATBRITAIN: 'GB',
    AUSTRALIA: 'AU',
    SINGAPORE: 'SG',
    MACAU: 'MO',
    CHINA: 'CN',
    CHN: 'CN',
    HONGKONG: 'HK'
  };

  return aliases[country] || country;
}

function normalizePostcode(value) {
  return normalizeString(value)
    .toUpperCase()
    .replace(/\s+/g, ' ');
}

function normalizePostcodeCompact(value) {
  return normalizePostcode(value)
    .replace(/\s+/g, '');
}

/*
============================================================
MINOR UNIT PARSER
============================================================
*/

function parseMinor(value) {
  if (value === null || value === undefined || value === '') {
    return 0;
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    return 0;
  }

  return Math.round(number);
}

/*
============================================================
HMAC
============================================================
Empirically verified Space Vanta mechanism:

HMAC-SHA256(rawBody + timestamp, SHOPLINE_APP_SECRET)

rawBody-only compatibility fallback is preserved.
============================================================
*/

async function hmacSha256Hex(message, secret) {
  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    {
      name: 'HMAC',
      hash: 'SHA-256'
    },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(message)
  );

  const bytes = new Uint8Array(signature);

  let hex = '';

  for (const byte of bytes) {
    hex += byte.toString(16).padStart(2, '0');
  }

  return hex;
}

function timingSafeEqual(a, b) {
  if (!a || !b) {
    return false;
  }

  if (a.length !== b.length) {
    return false;
  }

  let result = 0;

  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return result === 0;
}

async function verifyHmac(request, rawBody, appSecret) {
  const signature = getHeader(request, [
    'X-Shopline-Hmac-Sha256',
    'x-shopline-hmac-sha256'
  ]);

  const timestamp = getHeader(request, [
    'timestamp',
    'Timestamp',
    'X-Shopline-Timestamp',
    'x-shopline-timestamp'
  ]);

  if (!signature) {
    return {
      verified: false,
      reason: 'missing-hmac',
      timestamp
    };
  }

  const signingContent =
    `${rawBody}${timestamp || ''}`;

  const expectedHex =
    await hmacSha256Hex(
      signingContent,
      appSecret
    );

  if (
    timingSafeEqual(
      signature.toLowerCase(),
      expectedHex.toLowerCase()
    )
  ) {
    return {
      verified: true,
      method: 'rawBody+timestamp',
      timestamp
    };
  }

  const rawBodyHex =
    await hmacSha256Hex(
      rawBody,
      appSecret
    );

  if (
    timingSafeEqual(
      signature.toLowerCase(),
      rawBodyHex.toLowerCase()
    )
  ) {
    return {
      verified: true,
      method: 'rawBody',
      timestamp
    };
  }

  return {
    verified: false,
    reason: 'hmac-mismatch',
    timestamp
  };
}

/*
============================================================
SHOP VALIDATION
============================================================
*/

function validateShop(request) {
  const requestShopId = getHeader(request, [
    'X-Shopline-Shop-Id',
    'x-shopline-shop-id'
  ]);

  const requestShopDomain = getHeader(request, [
    'X-Shopline-Shop-Domain',
    'x-shopline-shop-domain'
  ]);

  const shopIdValid =
    normalizeString(requestShopId) === SHOP_ID;

  const domainValid =
    normalizeString(requestShopDomain).toLowerCase() ===
    SHOP_DOMAIN.toLowerCase();

  return {
    valid: shopIdValid && domainValid,
    shopId: requestShopId,
    shopDomain: requestShopDomain,
    shopIdValid,
    domainValid
  };
}

/*
============================================================
DESTINATION
============================================================
*/

function getDestination(payload) {
  const destination =
    payload?.destination || {};

  return {
    country: normalizeCountryCode(
      destination.country ||
      destination.country_code
    ),

    province: normalizeString(
      destination.province ||
      destination.province_name
    ),

    provinceCode: normalizeUpper(
      destination.province_code
    ),

    city: normalizeString(
      destination.city
    ),

    address1: normalizeString(
      destination.address1
    ),

    address2: normalizeString(
      destination.address2
    ),

    postalCode: normalizePostcode(
      destination.postal_code ||
      destination.zip
    )
  };
}

/*
============================================================
MARKET RESOLUTION
============================================================
*/

function resolveMarket(destination) {
  const country =
    normalizeCountryCode(destination.country);

  if (country === 'HK') {
    return 'HK';
  }

  if (country === 'MO') {
    return 'MACAU';
  }

  if (country === 'CN') {
    return 'MAINLAND';
  }

  if (
    Object.prototype.hasOwnProperty.call(
      OVERSEAS_COUNTRIES,
      country
    )
  ) {
    return country;
  }

  return 'UNSUPPORTED';
}

/*
============================================================
GUANGDONG DETECTION
============================================================
*/

function isGuangdong(destination) {
  const province =
    normalizeUpper(destination.province);

  const provinceCode =
    normalizeUpper(destination.provinceCode);

  if (provinceCode === 'GD') {
    return true;
  }

  if (
    province.includes('GUANGDONG') ||
    province.includes('广东') ||
    province.includes('廣東')
  ) {
    return true;
  }

  return false;
}

/*
============================================================
ITEM / ORDER EXTRACTION
============================================================
*/

function extractItems(payload) {
  if (!Array.isArray(payload?.items)) {
    return [];
  }

  return payload.items;
}

/*
R24 · BUNDLE ITEMS ARE JUDGED ON THE PRE-DISCOUNT PRICE
----------------------------------------------------------
Checkout callback fields (verified from the R23 probe):
  item.price                               = price AFTER the bundle code
  item.selling_price.presentment_money     = selling price BEFORE any code
                                             (still the sale price when a
                                             product is sold below its
                                             original price)
  item.discount_applications               = present when a code is applied
Only items that (a) belong to the bundle pool (D1 table pool_items,
binding BUNDLE_DB, or env BUNDLE_POOL_PRODUCT_IDS) and (b) carry a
discount are counted at selling price x quantity. Everything else is
counted exactly as before (R22).
*/
let bundlePoolProductIds = new Set();
let bundleRequestCurrency = '';
let bundlePoolCache = { at: 0, ids: new Set() };
let bundleAddBack = { items: 0, addedMinor: 0 };
let bundleTierPercents = [3, 5, 7];
let bundleTierCache = { at: 0, list: [3, 5, 7] };

/*
R25 · ONLY A REAL BUNDLE TIER ADDS THE PRE-DISCOUNT PRICE BACK
----------------------------------------------------------
The checkout callback does not name the discount code
(discount_applications = [{activity_type:3, benefit_type:2}]), so the
code cannot tell a bundle tier (3 / 5 / 7 %) from the 1 % thank-you
code. The size of the discount can: a line counts at its selling
price only when the discount it carries matches an active bundle tier
percent (D1 tiers of the active cycle; env BUNDLE_TIER_PERCENTS as a
fallback; default 3,5,7). The thank-you discount stays as it is: a
gift, shipping is judged on what the shopper pays.
Each D1 query is separate and logged separately, so a missing table
is named in the log instead of silently emptying the pool.
*/
async function loadBundlePool(env) {
  const now = Date.now();

  if (now - bundlePoolCache.at < 60000) {
    return bundlePoolCache.ids;
  }

  const ids = new Set();

  String(env?.BUNDLE_POOL_PRODUCT_IDS || '')
    .split(',')
    .map(value => value.trim())
    .filter(Boolean)
    .forEach(value => ids.add(value));

  let percents = String(env?.BUNDLE_TIER_PERCENTS || '')
    .split(',')
    .map(value => Number(value.trim()))
    .filter(value => Number.isFinite(value) && value > 0 && value <= 100);

  let poolOk = true;

  if (env?.BUNDLE_DB) {
    try {
      const result =
        await env.BUNDLE_DB
          .prepare('SELECT DISTINCT product_id FROM pool_items WHERE active = 1')
          .all();

      for (const row of (result?.results || [])) {
        ids.add(String(row.product_id));
      }
    } catch (error) {
      poolOk = false;
      console.log(
        JSON.stringify({
          version: VERSION,
          event: 'BUNDLE_POOL_LOAD_FAILED',
          table: 'pool_items',
          error: String(error && error.message || error)
        })
      );
    }

    try {
      const result =
        await env.BUNDLE_DB
          .prepare(
            "SELECT DISTINCT t.percent AS percent FROM tiers t JOIN cycles c ON c.id = t.cycle_id WHERE c.status = 'active'"
          )
          .all();

      for (const row of (result?.results || [])) {
        const value = Number(row.percent);

        if (Number.isFinite(value) && value > 0 && value <= 100) {
          percents.push(value);
        }
      }
    } catch (error) {
      console.log(
        JSON.stringify({
          version: VERSION,
          event: 'BUNDLE_TIER_LOAD_FAILED',
          table: 'tiers/cycles',
          error: String(error && error.message || error)
        })
      );
    }
  }

  /* R37: Air freight only / Made to order lists kept in D1 by the Bundle worker (a failed read keeps the lists already in use) */
  if (env?.BUNDLE_DB) {
    try {
      const result =
        await env.BUNDLE_DB
          .prepare('SELECT klass, product_id FROM ship_classes')
          .all();

      const air = new Set();
      const mto = new Set();

      for (const row of (result?.results || [])) {
        const id = String(row.product_id);

        if (row.klass === 'air') {
          air.add(id);
        } else if (row.klass === 'mto') {
          mto.add(id);
        }
      }

      if (air.size + mto.size > 0) {
        shipAirIds = air;
        shipMtoIds = mto;
      }
    } catch (error) {
      console.log(
        JSON.stringify({
          version: VERSION,
          event: 'SHIP_CLASS_LOAD_FAILED',
          table: 'ship_classes',
          error: String(error && error.message || error)
        })
      );
    }
  }

  if (!percents.length) {
    percents = [3, 5, 7];
  }

  bundleTierPercents = Array.from(new Set(percents));

  // a failed read keeps the last good list and retries soon; checkout shipping is never blocked
  const keep = poolOk ? ids : new Set([...bundlePoolCache.ids, ...ids]);

  bundlePoolCache = {
    at: poolOk ? now : now - 30000,
    ids: keep
  };

  return keep;
}

function bundleDiscountIsTier(unitPre, unitPrice) {
  if (!(unitPre > 0) || !(unitPrice > 0) || unitPrice >= unitPre) {
    return false;
  }

  const pct = ((unitPre - unitPrice) / unitPre) * 100;

  return bundleTierPercents.some(tier => Math.abs(pct - tier) <= 0.45);
}

function bundlePreDiscountLineMinor(item) {
  if (bundlePoolProductIds.size === 0) {
    return null;
  }

  if (!bundlePoolProductIds.has(String(item?.product_id ?? ''))) {
    return null;
  }

  if (
    !Array.isArray(item?.discount_applications) ||
    item.discount_applications.length === 0
  ) {
    return null;
  }

  const selling = getItemSellingPrice(item);
  const presentment = selling?.presentment;

  if (
    !presentment ||
    !bundleRequestCurrency ||
    presentment.currency !== bundleRequestCurrency
  ) {
    return null;
  }

  const quantity = Math.max(
    1,
    Math.round(toNumber(item?.quantity, 1))
  );

  /*
  selling_price amounts arrive already in minor units in the Carrier
  callback (verified: "2300" CAD = $23.00, matching item.price "2231"
  after a 3% code). Plausibility-check against item.price and accept the
  x100 reading only if the plain reading is implausible, so a wrong unit
  can never inflate the amount.
  */
  const priceMinor = parseMinor(item?.price);
  const raw = Number(presentment.amountMajor);

  const plausible = (line) =>
    Number.isFinite(line) && priceMinor > 0 && (
      (line >= priceMinor && line <= priceMinor * 1.6) ||
      (line >= priceMinor * quantity && line <= priceMinor * quantity * 1.6)
    );

  for (const factor of [1, 100]) {
    const line = raw * factor * quantity;

    if (plausible(line)) {
      /* R25: only a bundle-tier discount counts, not the 1 % thank-you */
      if (!bundleDiscountIsTier(raw * factor, priceMinor)) {
        return null;
      }

      return Math.round(line);
    }
  }

  return null;
}

function calculateOrderAmountMinor(items) {
  let total = 0;

  bundleAddBack = { items: 0, addedMinor: 0 };

  for (const item of items) {
    const priceMinor =
      parseMinor(item?.price);

    let counted = priceMinor;

    const preMinor =
      bundlePreDiscountLineMinor(item);

    if (preMinor !== null && preMinor > priceMinor) {
      counted = preMinor;
      bundleAddBack.items += 1;
      (bundleAddBack.productIds = bundleAddBack.productIds || new Set()).add(String(item?.product_id ?? ''));
      bundleAddBack.addedMinor += preMinor - priceMinor;
    }

    total += counted;
  }

  return Math.max(
    0,
    Math.round(total)
  );
}

function calculateWeightGrams(items) {
  let total = 0;

  for (const item of items) {
    const grams =
      toNumber(item?.grams, 0);

    const quantity =
      toNumber(item?.quantity, 0);

    if (
      grams <= 0 ||
      quantity <= 0
    ) {
      continue;
    }

    total +=
      grams * quantity;
  }

  return Math.max(
    0,
    Math.round(total)
  );
}

/*
============================================================
GENERIC WEIGHT HELPERS
============================================================
*/

function roundUpToUnitKg(
  weightKg,
  unitKg
) {
  const weight =
    Math.max(
      0,
      toNumber(weightKg, 0)
    );

  const unit =
    Math.max(
      0.001,
      toNumber(unitKg, 1)
    );

  return (
    Math.ceil(
      (weight - 1e-9) / unit
    ) * unit
  );
}

function calculateBillableWeight(
  weightKg,
  unitKg
) {
  if (weightKg <= 0) {
    return unitKg;
  }

  return Math.max(
    unitKg,
    roundUpToUnitKg(
      weightKg,
      unitKg
    )
  );
}

function calculateBillableKg(
  weightGrams
) {
  return calculateBillableWeight(
    weightGrams / 1000,
    1
  );
}

/*
============================================================
GENERIC TIER RESOLUTION
============================================================
Boundary convention:
- first tier: 0 <= weight <= maxKg
- next tier begins above previous maxKg
This keeps 9.5kg in the 0.5kg tier and >9.5kg in
the 1kg tier where the supplied rates define that split.
============================================================
*/

function resolveTier(
  tiers,
  weightKg
) {
  if (!Array.isArray(tiers)) {
    return null;
  }

  const weight =
    Math.max(
      0,
      toNumber(weightKg, 0)
    );

  for (let i = 0; i < tiers.length; i++) {
    const tier = tiers[i];

    const minKg =
      toNumber(
        tier?.minKg,
        0
      );

    const maxKg =
      tier?.maxKg === Infinity
        ? Infinity
        : toNumber(
            tier?.maxKg,
            Infinity
          );

    if (
      weight >= minKg &&
      weight <= maxKg
    ) {
      return tier;
    }
  }

  return null;
}

function calculateTierRate(
  weightKg,
  profile
) {
  if (!profile) {
    return {
      available: false,
      reason: 'missing-rate-profile'
    };
  }

  const tiers =
    Array.isArray(profile.tiers)
      ? profile.tiers
      : [];

  const defaultUnit =
    Math.max(
      0.001,
      toNumber(
        profile.weightUnitKg,
        1
      )
    );

  let tier =
    resolveTier(
      tiers,
      weightKg
    );

  /* R26: some lines choose the tier on the billable weight */
  if (profile.tierByBillable && tier) {
    const billableForTier =
      calculateBillableWeight(
        weightKg,
        Math.max(
          0.001,
          toNumber(tier.weightUnitKg, defaultUnit)
        )
      );

    tier =
      resolveTier(tiers, billableForTier) || tier;
  }

  if (!tier) {
    return {
      available: false,
      reason: 'no-rate-tier'
    };
  }

  const unit =
    Math.max(
      0.001,
      toNumber(
        tier.weightUnitKg,
        defaultUnit
      )
    );

  const billableWeight =
    calculateBillableWeight(
      weightKg,
      unit
    );

  const first =
    Math.max(
      0,
      parseMinor(
        tier.firstKgMinor
      )
    );

  const additional =
    Math.max(
      0,
      parseMinor(
        tier.additionalKgMinor
      )
    );

  const units =
    Math.max(
      1,
      Math.round(
        billableWeight / unit
      )
    );

  const normalRateMinor =
    first +
    (
      Math.max(
        0,
        units - 1
      ) * additional
    );

  return {
    available: true,
    unitKg: unit,
    billableWeightKg:
      Number(
        billableWeight.toFixed(3)
      ),
    normalRateMinor,
    tier
  };
}

/*
============================================================
POSTCODE MATCHING
============================================================
============================================================
*/

function postcodeMatches(
  postcode,
  ruleSet
) {
  if (!ruleSet) {
    return false;
  }

  const normalized =
    normalizePostcode(postcode);

  const compact =
    normalizePostcodeCompact(postcode);

  const exact =
    Array.isArray(ruleSet.exact)
      ? ruleSet.exact
      : [];

  if (
    exact.some(
      value =>
        normalizePostcode(value) ===
        normalized
    )
  ) {
    return true;
  }

  const prefixes =
    Array.isArray(ruleSet.prefixes)
      ? ruleSet.prefixes
      : [];

  if (
    prefixes.some(
      prefix =>
        compact.startsWith(
          normalizePostcodeCompact(prefix)
        )
    )
  ) {
    return true;
  }

  const ranges =
    Array.isArray(ruleSet.ranges)
      ? ruleSet.ranges
      : [];

  const numeric =
    Number(
      compact.replace(
        /[^0-9]/g,
        ''
      )
    );

  if (
    Number.isFinite(numeric)
  ) {
    for (const range of ranges) {
      const min =
        Number(range?.min);

      const max =
        Number(range?.max);

      if (
        Number.isFinite(min) &&
        Number.isFinite(max) &&
        numeric >= min &&
        numeric <= max
      ) {
        return true;
      }
    }
  }

  const patterns =
    Array.isArray(ruleSet.patterns)
      ? ruleSet.patterns
      : [];

  if (
    patterns.some(
      pattern => {
        try {
          return (
            pattern instanceof RegExp &&
            pattern.test(normalized)
          );
        } catch {
          return false;
        }
      }
    )
  ) {
    return true;
  }

  return false;
}

/*
============================================================
R19 AREA / ZONE ENGINE
============================================================
This engine is deliberately isolated from: 
- HK calculation
- US commercial eligibility
- non-US commercial eligibility / FX bridge
- normal overseas rate profiles

It only answers two geographic questions:
1. Is the destination STANDARD / REMOTE / RESTRICTED?
2. Which independent postcode zone applies to Australia Sea?

Remote and AU rate zone are separate dimensions. A postcode can
therefore be AU Zone 1 + Remote, or AU Zone 2 + Remote.
============================================================
*/

const OVERSEAS_AREA_ZONE_ENGINE = {
  version: 'R19-AREA-ZONE-001',
  remoteClassificationOnly: true,
  auZoneClassificationOnly: true,
  remoteDoesNotChangeNormalRate: true,
  remoteDoesNotChangeEligibility: true
};

function classifyRemoteArea(
  country,
  destination
) {
  const normalizedCountry =
    normalizeCountryCode(country);

  if (normalizedCountry === 'SG') {
    return {
      matched: false,
      remoteZone: null,
      reason: 'remote-classification-disabled'
    };
  }

  const rules =
    REMOTE_CONFIG[normalizedCountry];

  if (!rules) {
    return {
      matched: false,
      remoteZone: null,
      reason: 'remote-rules-not-configured'
    };
  }

  const normalized =
    normalizePostcode(destination?.postalCode);

  const compact =
    normalizePostcodeCompact(destination?.postalCode);

  const exact =
    Array.isArray(rules.exact)
      ? rules.exact
      : [];

  if (exact.some(value =>
    normalizePostcode(value) === normalized
  )) {
    return {
      matched: true,
      remoteZone: null,
      reason: 'remote-exact'
    };
  }

  const prefixes =
    Array.isArray(rules.prefixes)
      ? rules.prefixes
      : [];

  if (prefixes.some(prefix =>
    compact.startsWith(
      normalizePostcodeCompact(prefix)
    )
  )) {
    return {
      matched: true,
      remoteZone: null,
      reason: 'remote-prefix'
    };
  }

  const ranges =
    Array.isArray(rules.ranges)
      ? rules.ranges
      : [];

  const numeric = Number(
    compact.replace(/[^0-9]/g, '')
  );

  if (Number.isFinite(numeric)) {
    for (const range of ranges) {
      const min = Number(range?.min);
      const max = Number(range?.max);

      if (
        Number.isFinite(min) &&
        Number.isFinite(max) &&
        numeric >= min &&
        numeric <= max
      ) {
        return {
          matched: true,
          remoteZone:
            range?.remoteZone || null,
          reason:
            range?.remoteZone
              ? range.remoteZone
              : 'remote-range'
        };
      }
    }
  }

  const patterns =
    Array.isArray(rules.patterns)
      ? rules.patterns
      : [];

  if (patterns.some(pattern => {
    try {
      return pattern instanceof RegExp && pattern.test(normalized);
    } catch {
      return false;
    }
  })) {
    return {
      matched: true,
      remoteZone: null,
      reason: 'remote-pattern'
    };
  }

  return {
    matched: false,
    remoteZone: null,
    reason: 'default-standard'
  };
}

/*
============================================================
AREA CLASSIFICATION
============================================================
Priority:
1. Singapore always STANDARD in MVP.
2. Restricted
3. Remote
4. Standard
============================================================
*/

function classifyArea(
  country,
  destination
) {
  const normalizedCountry =
    normalizeCountryCode(country);

  if (normalizedCountry === 'SG') {
    return {
      state: AREA_STATE.STANDARD,
      reason: 'remote-classification-disabled',
      remoteZone: null
    };
  }

  const restrictedRules =
    RESTRICTED_CONFIG[normalizedCountry];

  const provinceCode =
    normalizeUpper(destination.provinceCode || '')
      .replace(/^[A-Z]{2}-/, '');

  const restrictedByProvince =
    !!restrictedRules &&
    Array.isArray(restrictedRules.provinceCodes) &&
    provinceCode !== '' &&
    restrictedRules.provinceCodes.includes(provinceCode);

  if (restrictedByProvince || postcodeMatches(
    destination.postalCode,
    restrictedRules
  )) {
    return {
      state: AREA_STATE.RESTRICTED,
      reason: 'restricted-postcode',
      remoteZone: null
    };
  }

  const remote =
    classifyRemoteArea(
      normalizedCountry,
      destination
    );

  if (remote.matched) {
    return {
      state: AREA_STATE.REMOTE,
      reason: remote.reason,
      remoteZone: remote.remoteZone
    };
  }

  return {
    state: AREA_STATE.STANDARD,
    reason: 'default-standard',
    remoteZone: null
  };
}

/*
============================================================
AU ZONE RESOLUTION
============================================================
No guessed data.
If neither zone matches, return null.

This prevents a false Zone 1 / Zone 2 assignment.
============================================================
*/

function resolveAUZone(
  destination
) {
  if (
    postcodeMatches(
      destination.postalCode,
      AU_ZONE_CONFIG.zone1
    )
  ) {
    return 'zone1';
  }

  if (
    postcodeMatches(
      destination.postalCode,
      AU_ZONE_CONFIG.zone2
    )
  ) {
    return 'zone2';
  }

  return null;
}

/*
============================================================
OVERSEAS RATE PROFILE
============================================================
============================================================
*/

function getOverseasRateProfile(
  country,
  capability,
  destination
) {
  const countryConfig =
    OVERSEAS_RATE_CONFIG[
      country
    ];

  if (!countryConfig) {
    return null;
  }

  const capabilityConfig =
    countryConfig[
      capability
    ];

  if (!capabilityConfig) {
    return null;
  }

  let zone = null;

  if (
    country === 'AU' &&
    capability === 'sea'
  ) {
    zone =
      resolveAUZone(
        destination
      );

    if (!zone) {
      return {
        unavailable: true,
        reason: 'au-zone-postcode-not-configured'
      };
    }
  } else {
    zone =
      capabilityConfig.defaultZone ||
      'standard';
  }

  const profile =
    capabilityConfig.zones?.[zone];

  if (!profile) {
    return {
      unavailable: true,
      reason: 'rate-zone-not-found'
    };
  }

  return {
    zone,
    profile,
    serviceRates:
      capabilityConfig.serviceRates ||
      {},
    currency:
      countryConfig.currency
  };
}

/*
============================================================
OVERSEAS SERVICE LIST
============================================================
============================================================
*/

function getOverseasServices(
  country,
  capability,
  destination
) {
  const countryConfig =
    OVERSEAS_RATE_CONFIG[
      country
    ];

  if (!countryConfig) {
    return [];
  }

  const capabilityConfig =
    countryConfig[
      capability
    ];

  if (!capabilityConfig) {
    return [];
  }

  const profile =
    getOverseasRateProfile(
      country,
      capability,
      destination
    );

  if (
    !profile ||
    profile.unavailable
  ) {
    return [];
  }

  return Array.isArray(
    capabilityConfig.services
  )
    ? capabilityConfig.services
    : [];
}

/*
============================================================
COMMERCIAL ELIGIBILITY
============================================================
============================================================
*/

function getCommercialEligibility(
  orderAmountUsdMinor,
  weightKg,
  country
) {
  /* R39: a festival cart overrides the thresholds / included weight (festivalCtx is empty for every other cart) */
  const sea =
    Object.assign(
      {},
      OVERSEAS_CONFIG.services.sea,
      festivalSeaOverride()
    );

  const air =
    Object.assign(
      {},
      OVERSEAS_CONFIG.services.air,
      (OVERSEAS_CONFIG.airOverrides || {})[
        normalizeCountryCode(country || '')
      ] || {},
      festivalAirOverride()
    );

  const seaUnlocked =
    orderAmountUsdMinor >=
    sea.commercialThresholdMinor;

  const airUnlocked =
    orderAmountUsdMinor >=
    air.commercialThresholdMinor;

  const airIncludedWeightKg =
    air.includedWeightKg;

  const airExcessWeightKg =
    airUnlocked
      ? Math.max(
          0,
          weightKg -
          airIncludedWeightKg
        )
      : 0;

  return {
    sea: {
      thresholdMinor:
        sea.commercialThresholdMinor,
      unlocked:
        seaUnlocked,
      remainingMinor:
        Math.max(
          0,
          sea.commercialThresholdMinor -
          orderAmountUsdMinor
        )
    },

    air: {
      thresholdMinor:
        air.commercialThresholdMinor,
      unlocked:
        airUnlocked,
      includedWeightKg:
        airIncludedWeightKg,
      excessWeightKg:
        Number(
          airExcessWeightKg.toFixed(3)
        ),
      remainingMinor:
        Math.max(
          0,
          air.commercialThresholdMinor -
          orderAmountUsdMinor
        )
    }
  };
}

/*
============================================================
OVERSEAS COMMERCIAL AMOUNT
============================================================
============================================================
*/

function parseMoneyObject(money) {
  if (!money || typeof money !== 'object') {
    return null;
  }

  const amount = Number(money.amount);
  const currency = normalizeUpper(
    money.currency ||
    money.currency_code ||
    ''
  );

  if (!Number.isFinite(amount) || !currency) {
    return null;
  }

  return {
    amountMajor: amount,
    amountMinor: Math.round(amount * 100),
    currency
  };
}

function getItemSellingPrice(item) {
  const sellingPrice =
    item?.selling_price ||
    item?.sellingPrice ||
    item?.price_set ||
    item?.priceSet ||
    null;

  if (!sellingPrice || typeof sellingPrice !== 'object') {
    return null;
  }

  const presentment =
    parseMoneyObject(
      sellingPrice.presentment_money ||
      sellingPrice.presentmentMoney
    );

  const shop =
    parseMoneyObject(
      sellingPrice.shop_money ||
      sellingPrice.shopMoney
    );

  if (!presentment && !shop) {
    return null;
  }

  return {
    presentment,
    shop
  };
}

function calculateCheckoutAmount(items, requestCurrency) {
  let totalMinor = 0;
  let resolved = true;
  let source = 'sum(item.price)';

  for (const item of items) {
    const quantity = Math.max(
      1,
      Math.round(
        toNumber(item?.quantity, 1)
      )
    );

    const selling = getItemSellingPrice(item);
    const presentment = selling?.presentment;

    if (
      presentment &&
      presentment.currency === requestCurrency
    ) {
      totalMinor +=
        presentment.amountMinor * quantity;
      continue;
    }

    /*
    Fallback is intentionally narrow. The Carrier callback
    documentation defines `selling_price.presentment_money`
    as the buyer-side amount. Do not silently mix an unrelated
    shop-currency price into the checkout total.
    */
    resolved = false;
  }

  if (!resolved) {
    return {
      available: false,
      amountMinor: null,
      currency: requestCurrency,
      source: 'presentment-amount-unresolved'
    };
  }

  return {
    available: true,
    amountMinor: Math.max(0, Math.round(totalMinor)),
    currency: requestCurrency,
    source
  };
}

function calculateCommercialUsdAmount(items, requestCurrency) {
  let checkoutMinor = 0;
  let commercialUsdMinor = 0;
  let resolved = true;
  let source = 'selling_price.presentment_money → shop_money';

  for (const item of items) {
    const quantity = Math.max(
      1,
      Math.round(
        toNumber(item?.quantity, 1)
      )
    );

    const selling = getItemSellingPrice(item);
    const presentment = selling?.presentment;
    const shop = selling?.shop;

    if (
      !presentment ||
      !shop ||
      presentment.currency !== requestCurrency ||
      shop.currency !== 'USD'
    ) {
      resolved = false;
      break;
    }

    checkoutMinor +=
      presentment.amountMinor * quantity;

    commercialUsdMinor +=
      shop.amountMinor * quantity;
  }

  if (!resolved) {
    return {
      available: false,
      checkoutAmountMinor: null,
      checkoutCurrency: requestCurrency,
      amountUsdMinor: null,
      source: 'presentment-to-usd-unresolved'
    };
  }

  return {
    available: true,
    checkoutAmountMinor: Math.max(0, Math.round(checkoutMinor)),
    checkoutCurrency: requestCurrency,
    amountUsdMinor: Math.max(0, Math.round(commercialUsdMinor)),
    commercialCurrency: 'USD',
    source
  };
}

/*
============================================================
R18 OVERSEAS FX BRIDGE ENGINE
============================================================

IMPORTANT LOCKS
------------------------------------------------------------
1. HK is NOT changed by this engine.
2. US is NOT changed by this engine.
3. USD checkout is NOT passed through FX.
4. Normal overseas shipping-rate calculation is NOT changed.
5. This engine exists only to produce a reliable commercial
   USD amount for non-USD overseas eligibility.

WHY THIS EXISTS
------------------------------------------------------------
SHOPLINE's Carrier Service callback can expose the buyer's
presentment currency correctly while the paired
selling_price.shop_money representation is not consistently
usable for every overseas market.

R17 correctly protected against false free shipping, but that
also meant UK / CA / AU / SG could remain unresolved.

R18 therefore introduces an isolated conversion layer:

  Non-USD checkout
        |
        v
  R18 FX Bridge
        |
        +--> SHOPLINE paired USD amount, when reliable
        |
        +--> controlled FX fallback, when paired data is absent
        |
        v
  commercialAmountUsdMinor
        |
        v
  existing eligibility engine

The FX fallback is deliberately isolated here so it cannot
change the verified US or HK calculation paths.
============================================================
*/

const OVERSEAS_FX_ENGINE = {
  version: 'R18-FX-BRIDGE-001',

  /*
  ----------------------------------------------------------
  FALLBACK FX SNAPSHOT
  ----------------------------------------------------------
  Rates are USD per 1 unit of the checkout currency.

  These are used ONLY when SHOPLINE's paired USD amount cannot
  be resolved. They are not used for shipping-rate calculation.

  Snapshot date: 2026-09-29
  Source: live FX reference at build time.

  The structure is intentionally isolated so a future live FX
  provider can replace only this engine without touching HK,
  US, or the normal overseas rate engine.
  ----------------------------------------------------------
  */
  ratesToUsd: {
    GBP: 1.323830,
    CAD: 0.704801,
    AUD: 0.701710,
    SGD: 0.781956
  },

  rateDate: '2026-09-29',

  supportedCurrencies: [
    'GBP',
    'CAD',
    'AUD',
    'SGD'
  ]
};

function getOverseasFxRateToUsd(currency) {
  const normalized =
    normalizeUpper(currency || '');

  const rate =
    OVERSEAS_FX_ENGINE
      .ratesToUsd[
        normalized
      ];

  if (
    !Number.isFinite(rate) ||
    rate <= 0
  ) {
    return null;
  }

  return rate;
}

function convertCheckoutMinorToUsdMinor(
  checkoutAmountMinor,
  currency
) {
  const rate =
    getOverseasFxRateToUsd(
      currency
    );

  if (
    !Number.isFinite(
      checkoutAmountMinor
    ) ||
    checkoutAmountMinor < 0 ||
    !rate
  ) {
    return null;
  }

  /*
  Amounts are already minor units.

  Example:
    GBP 47.00 = 4700 minor
    4700 × 1.32383 = 6222.001
    => USD 62.22 = 6222 minor
  */
  return Math.max(
    0,
    Math.round(
      checkoutAmountMinor * rate
    )
  );
}

function resolvePairedUsdAmount(
  items,
  requestCurrency,
  orderAmountMinor
) {
  if (
    !Array.isArray(items) ||
    items.length === 0
  ) {
    return null;
  }

  let checkoutPresentmentMinor = 0;
  let resolved = true;

  for (const item of items) {
    const quantity = Math.max(
      1,
      Math.round(
        toNumber(
          item?.quantity,
          1
        )
      )
    );

    const selling =
      getItemSellingPrice(item);

    const presentment =
      selling?.presentment;

    const shop =
      selling?.shop;

    if (
      !presentment ||
      !shop ||
      presentment.currency !==
        requestCurrency ||
      shop.currency !== 'USD'
    ) {
      resolved = false;
      break;
    }

    checkoutPresentmentMinor +=
      presentment.amountMinor *
      quantity;

    /*
    SHOPLINE's shop_money.amount has appeared in both major-unit
    and already-minor-like representations in the verified
    callback history. Keep both interpretations and resolve them
    against the actual checkout amount.
    */
    const rawShopAmount =
      Number(shop.amountMajor);

    if (
      !Number.isFinite(
        rawShopAmount
      )
    ) {
      resolved = false;
      break;
    }

    const majorMinor =
      Math.round(
        rawShopAmount * 100
      ) * quantity;

    const alreadyMinor =
      Math.round(
        rawShopAmount
      ) * quantity;

  }

  /*
  Do not mutate the callback item objects after the calculation.
  Rebuild the candidates from the same item data instead.
  */
  const candidates = [
    0,
    0
  ];

  if (!resolved) {
    return null;
  }

  for (const item of items) {
    const quantity = Math.max(
      1,
      Math.round(
        toNumber(
          item?.quantity,
          1
        )
      )
    );

    const selling =
      getItemSellingPrice(item);

    const shop =
      selling?.shop;

    const rawShopAmount =
      Number(shop?.amountMajor);

    if (
      !Number.isFinite(
        rawShopAmount
      )
    ) {
      return null;
    }

    candidates[0] +=
      Math.round(
        rawShopAmount * 100
      ) * quantity;

    candidates[1] +=
      Math.round(
        rawShopAmount
      ) * quantity;
  }

  const presentmentMinor =
    Math.max(
      0,
      Math.round(
        checkoutPresentmentMinor
      )
    );

  const orderMatchesPresentment =
    presentmentMinor ===
    Math.max(
      0,
      Math.round(
        orderAmountMinor
      )
    );

  const presentmentMajor =
    presentmentMinor / 100;

  const scored =
    candidates.map(
      (amountUsdMinor, index) => {
        const usdMajor =
          amountUsdMinor / 100;

        let score = 0;

        if (
          presentmentMajor > 0 &&
          usdMajor > 0
        ) {
          const ratio =
            usdMajor /
            presentmentMajor;

          if (
            ratio >= 0.25 &&
            ratio <= 4
          ) {
            score += 100;
          }
        }

        if (
          orderMatchesPresentment
        ) {
          score += 10;
        }

        return {
          amountUsdMinor,
          score,
          source:
            index === 0
              ? 'shopline-paired-usd-major'
              : 'shopline-paired-usd-minor'
        };
      }
    ).sort(
      (a, b) =>
        b.score - a.score
    );

  const selected =
    scored[0];

  if (
    !selected ||
    selected.score <= 0
  ) {
    return null;
  }

  return {
    amountUsdMinor:
      Math.max(
        0,
        Math.round(
          selected.amountUsdMinor
        )
      ),
    source:
      selected.source,
    checkoutAmountMinor:
      orderMatchesPresentment
        ? Math.max(
            0,
            Math.round(
              orderAmountMinor
            )
          )
        : presentmentMinor
  };
}

function getCommercialAmountUsdMinor(
  payload,
  items,
  orderAmountMinor
) {
  const requestCurrency =
    normalizeUpper(
      payload?.currency ||
      ''
    );

  /*
  ==========================================================
  LOCK 1 — USD / US
  ==========================================================
  This branch is intentionally identical in behavior to the
  verified R15/R17 US path.

  Do not run USD through the FX bridge.
  ==========================================================
  */
  if (
    requestCurrency === 'USD'
  ) {
    return {
      available: true,
      checkoutAmountMinor:
        orderAmountMinor,
      checkoutCurrency: 'USD',
      amountUsdMinor:
        orderAmountMinor,
      commercialCurrency: 'USD',
      source:
        'checkout-presentment-usd-direct-r18-locked'
    };
  }

  /*
  ==========================================================
  LOCK 2 — NON-USD OVERSEAS ONLY
  ==========================================================
  HK never enters this function's overseas calculation path.
  The HK engine remains untouched.

  For CA / GB / AU / SG we now use a dedicated bridge.
  ==========================================================
  */

  /*
  ----------------------------------------------------------
  STEP A — SHOPLINE paired USD amount
  ----------------------------------------------------------
  Keep SHOPLINE's own USD pairing as the first source whenever
  it is complete and internally coherent.
  ----------------------------------------------------------
  */
  const paired =
    resolvePairedUsdAmount(
      items,
      requestCurrency,
      orderAmountMinor
    );

  if (paired) {
    return {
      available: true,
      checkoutAmountMinor:
        paired.checkoutAmountMinor,
      checkoutCurrency:
        requestCurrency,
      amountUsdMinor:
        paired.amountUsdMinor,
      commercialCurrency: 'USD',
      source:
        `${paired.source}-r18`
    };
  }

  /*
  ----------------------------------------------------------
  STEP B — R18 FX FALLBACK
  ----------------------------------------------------------
  The actual checkout amount is already known from the Carrier
  callback. Convert only that amount into USD.

  This path is intentionally impossible for USD, so the
  verified US calculation cannot be altered by the fallback.
  ----------------------------------------------------------
  */
  const fallbackRate =
    getOverseasFxRateToUsd(
      requestCurrency
    );

  const fallbackUsdMinor =
    convertCheckoutMinorToUsdMinor(
      orderAmountMinor,
      requestCurrency
    );

  if (
    fallbackRate &&
    Number.isFinite(
      fallbackUsdMinor
    )
  ) {
    return {
      available: true,
      checkoutAmountMinor:
        Math.max(
          0,
          Math.round(
            orderAmountMinor
          )
        ),
      checkoutCurrency:
        requestCurrency,
      amountUsdMinor:
        fallbackUsdMinor,
      commercialCurrency: 'USD',
      source:
        'r18-fx-fallback',
      fxRateToUsd:
        fallbackRate,
      fxRateDate:
        OVERSEAS_FX_ENGINE.rateDate
    };
  }

  /*
  ----------------------------------------------------------
  STEP C — CONSERVATIVE FAILURE
  ----------------------------------------------------------
  Unknown currencies never receive an invented free-shipping
  benefit.
  ----------------------------------------------------------
  */
  return {
    available: false,
    checkoutAmountMinor: null,
    checkoutCurrency:
      requestCurrency,
    amountUsdMinor: null,
    commercialCurrency: 'USD',
    source:
      'r18-fx-unresolved'
  };
}

/*
============================================================
DESCRIPTION
============================================================
============================================================
*/

function buildOverseasDescription({
  capability,
  freeEligible,
  remote
}) {
  let description =
    capability === 'air'
      ? 'Air Freight'
      : 'Sea Freight';

  if (freeEligible) {
    description +=
      ' · Shipping included';
  }

  /* R27: the remote-area notice is added once, at the end (REMOTE_NOTICE) */

  return description;
}

/*
============================================================
OVERSEAS RATE RESPONSE
============================================================
============================================================
*/

function buildOverseasRateResponse({
  service,
  currency,
  finalRateMinor,
  freeEligible,
  remote,
  capability,
  additionalWeightMinor,
  additionalWeightKg,
  includedWeightKg
}) {
  let description =
    buildOverseasDescription({
      capability,
      freeEligible,
      remote
    });

  if (
    capability === 'air' &&
    freeEligible
  ) {
    description +=
      ' · Included up to ' +
      (includedWeightKg || 5.5) + ' kg';

    if (
      additionalWeightKg > 0 &&
      additionalWeightMinor > 0
    ) {
      description +=
        ' · Additional weight charged';
    }
  }

  description +=
    etaSuffix(service.serviceCode);

  return {
    service_name:
      festivalServiceName(service.serviceName, capability),

    service_code:
      service.serviceCode,

    currency,

    total_price:
      String(
        Math.max(
          0,
          Math.round(
            finalRateMinor
          )
        )
      ),

    description,

    phone_required: false
  };
}

/*
============================================================
OVERSEAS NORMAL RATE CALCULATION
============================================================
============================================================
*/

function calculateOverseasServiceRate({
  country,
  capability,
  service,
  destination,
  weightKg,
  orderAmountUsdMinor,
  areaState,
  rateMultiplier = 1
}) {
  const profile =
    getOverseasRateProfile(
      country,
      capability,
      destination
    );

  if (
    !profile ||
    profile.unavailable
  ) {
    return {
      available: false,
      reason:
        profile?.reason ||
        'missing-profile'
    };
  }

  const serviceRateOverride =
    profile.serviceRates?.[
      service.serviceCode
    ];

  let rateProfile =
    profile.profile;

  if (serviceRateOverride) {
    const baseTier =
      Array.isArray(profile.profile.tiers)
        ? profile.profile.tiers
        : [];

    rateProfile = {
      ...profile.profile,
      tiers: baseTier.map(tier => ({
        ...tier,
        firstKgMinor:
          serviceRateOverride.firstKgMinor ??
          tier.firstKgMinor,
        additionalKgMinor:
          serviceRateOverride.additionalKgMinor ??
          tier.additionalKgMinor
      }))
    };
  }

  /* R35: air freight only = market air + 10 % on every billing unit */
  if (rateMultiplier !== 1 && Array.isArray(rateProfile?.tiers)) {
    rateProfile = {
      ...rateProfile,
      tiers: rateProfile.tiers.map(tier => ({
        ...tier,
        firstKgMinor: Math.round(parseMinor(tier.firstKgMinor) * rateMultiplier),
        additionalKgMinor: Math.round(parseMinor(tier.additionalKgMinor) * rateMultiplier)
      }))
    };
  }

  const tierCalculation =
    calculateTierRate(
      weightKg,
      rateProfile
    );

  if (
    !tierCalculation.available
  ) {
    return tierCalculation;
  }

  let normalRateMinor =
    tierCalculation.normalRateMinor;

  let finalRateMinor =
    normalRateMinor;

  let freeEligible = false;

  let additionalWeightKg = 0;
  let additionalWeightMinor = 0;

  const eligibility =
    getCommercialEligibility(
      orderAmountUsdMinor,
      weightKg,
      country
    );

  if (
    capability === 'sea'
  ) {
    freeEligible =
      eligibility.sea.unlocked;

    if (freeEligible) {
      finalRateMinor = 0;
    }
  }

  if (
    capability === 'air'
  ) {
    freeEligible =
      eligibility.air.unlocked;

    if (freeEligible) {
      additionalWeightKg =
        eligibility.air.excessWeightKg;

      /*
      --------------------------------------------------------
      Air included weight is not the same as rate billing unit.

      Calculate only the excess portion using the applicable
      rate tier's billing unit.

      The first included 5.5kg remains free.
      --------------------------------------------------------
      */

      if (
        additionalWeightKg <= 0
      ) {
        finalRateMinor = 0;
      } else {
        const unitKg =
          tierCalculation.unitKg;

        const excessBillableWeight =
          calculateBillableWeight(
            additionalWeightKg,
            unitKg
          );

        const first =
          Math.max(
            0,
            parseMinor(
              profile.profile.tiers
                .find(
                  tier =>
                    resolveTier(
                      [tier],
                      weightKg
                    ) === tier
                )?.firstKgMinor
            )
          );

        const additional =
          Math.max(
            0,
            parseMinor(
              tierCalculation.tier
                ?.additionalKgMinor
            )
          );

        /*
        ------------------------------------------------------
        Excess-only charge:
        the first excess billing unit is charged using the
        applicable additional-weight rate.

        Do NOT charge the normal first-weight price again.
        ------------------------------------------------------
        */

        void first;

        const excessUnits =
          Math.max(
            1,
            Math.round(
              excessBillableWeight /
              unitKg
            )
          );

        additionalWeightMinor =
          excessUnits *
          additional;

        finalRateMinor =
          additionalWeightMinor;
      }
    }
  }

  return {
    available: true,

    zone:
      profile.zone,

    currency:
      profile.currency,

    unitKg:
      tierCalculation.unitKg,

    billableWeightKg:
      tierCalculation.billableWeightKg,

    normalRateMinor,

    finalRateMinor,

    freeEligible,

    additionalWeightKg,

    additionalWeightMinor,

    areaState,

    service
  };
}

/*
============================================================
OVERSEAS RATE CALCULATION
============================================================
============================================================
*/

function calculateOverseasRates({
  payload,
  destination,
  country,
  items,
  orderAmountMinor,
  weightGrams,
  forceAirOnly
}) {
  const weightKg =
    weightGrams / 1000;

  /* R35: a pool made only of air-only products is priced at air + 10 % */
  /* R39: in a festival cart the festival uplift replaces (never stacks with) the air-only +10 % */
  const airOnlyRateMultiplier =
    festivalCtx
      ? festivalAirMultiplier()
      : (forceAirOnly || (items.length > 0 && items.every(isAirOnlyItem)))
        ? AIR_ONLY_RATE_MULTIPLIER
        : 1;

  const area =
    classifyArea(
      country,
      destination
    );

  /*
  ----------------------------------------------------------
  Restricted
  ----------------------------------------------------------
  No normal rate.
  ----------------------------------------------------------
  */

  if (
    area.state ===
    AREA_STATE.RESTRICTED
  ) {
    return {
      market: country,

      currency:
        OVERSEAS_COUNTRIES[
          country
        ]?.currency ||
        payload?.currency ||
        'USD',

      orderAmountMinor,

      orderAmountMajor:
        orderAmountMinor / 100,

      amountSource:
        'restricted-no-commercial-rate',

      checkoutCurrency:
        payload?.currency || '',

      checkoutAmountMinor:
        null,

      weightGrams,

      weightKg,

      billableKg:
        calculateBillableKg(
          weightGrams
        ),

      areaState:
        area.state,

      areaReason:
        area.reason,

      remoteZone:
        area.remoteZone || null,

      commercialCurrency:
        'USD',

      checkoutCurrency:
        payload?.currency || '',

      checkoutAmountMinor:
        null,

      commercialAmountAvailable:
        false,

      rates: [],

      trace: [
        {
          areaState:
            area.state,

          areaReason:
            area.reason,

          status:
            'restricted',

          requestSolution:
            true
        }
      ]
    };
  }

  const commercial =
    getCommercialAmountUsdMinor(
      payload,
      items,
      orderAmountMinor
    );

  /*
  ----------------------------------------------------------
  If commercial USD amount cannot be determined, we still
  calculate the normal backend rate, but do NOT falsely
  grant free shipping.
  ----------------------------------------------------------
  */

  const commercialEligibility =
    commercial.available
      ? getCommercialEligibility(
          commercial.amountUsdMinor,
          weightKg,
          country
        )
      : null;

  const rates = [];
  const trace = [];

  const countryServices =
    OVERSEAS_COUNTRIES[
      country
    ]?.services || [];

  /*
  ----------------------------------------------------------
  Sea
  ----------------------------------------------------------
  */

  if (
    countryServices.includes('sea') &&
    festivalAllows('sea') &&
    !forceAirOnly &&
    !hasAirOnlyProduct(items)
  ) {
    const services =
      getOverseasServices(
        country,
        'sea',
        destination
      );

    for (const service of services) {
      /* R32 · US sea = Standard only, like the other markets. HD Express and Matson are
         paid upgrades that only appear when US_SEA_UPGRADES is switched on (needs the
         cart-side shipping choice to reach checkout). */
      if (country === 'US' && !US_SEA_UPGRADES && !/standard/i.test(String(service.serviceCode))) {
        continue;
      }

      const result =
        commercial.available
          ? calculateOverseasServiceRate({
              country,
              capability: 'sea',
              service,
              destination,
              weightKg,
              orderAmountUsdMinor:
                commercial.amountUsdMinor,
              areaState:
                area.state
            })
          : calculateOverseasServiceRate({
              country,
              capability: 'sea',
              service,
              destination,
              weightKg,
              orderAmountUsdMinor:
                -1,
              areaState:
                area.state
            });

      if (!result.available) {
        trace.push({
          capability: 'sea',
          serviceCode:
            service.serviceCode,
          status: 'unavailable',
          reason:
            result.reason
        });

        continue;
      }

      rates.push(
        buildOverseasRateResponse({
          service,
          currency:
            result.currency,

          finalRateMinor:
            result.finalRateMinor,

          freeEligible:
            result.freeEligible,

          remote:
            area.state ===
            AREA_STATE.REMOTE,

          capability:
            'sea',

          additionalWeightMinor:
            result.additionalWeightMinor,

          additionalWeightKg:
            result.additionalWeightKg
        })
      );

      trace.push({
        capability: 'sea',

        serviceCode:
          service.serviceCode,

        zone:
          result.zone,

        unitKg:
          result.unitKg,

        billableWeightKg:
          result.billableWeightKg,

        normalRateMinor:
          result.normalRateMinor,

        finalRateMinor:
          result.finalRateMinor,

        freeEligible:
          result.freeEligible,

        thresholdMinor:
          OVERSEAS_CONFIG
            .services
            .sea
            .commercialThresholdMinor,

        remainingMinor:
          commercialEligibility
            ? commercialEligibility
                .sea
                .remainingMinor
            : null,

        areaState:
          area.state,

        remoteZone:
          area.remoteZone || null,

        status:
          'available'
      });
    }
  }

  /*
  ----------------------------------------------------------
  Air
  ----------------------------------------------------------
  */

  if (
    countryServices.includes('air') &&
    festivalAllows('air')
  ) {
    const services =
      getOverseasServices(
        country,
        'air',
        destination
      );

    for (const service of services) {
      const result =
        commercial.available
          ? calculateOverseasServiceRate({
              country,
              capability: 'air',
              rateMultiplier: airOnlyRateMultiplier,
              service,
              destination,
              weightKg,
              orderAmountUsdMinor:
                commercial.amountUsdMinor,
              areaState:
                area.state
            })
          : calculateOverseasServiceRate({
              country,
              capability: 'air',
              rateMultiplier: airOnlyRateMultiplier,
              service,
              destination,
              weightKg,
              orderAmountUsdMinor:
                -1,
              areaState:
                area.state
            });

      if (!result.available) {
        trace.push({
          capability: 'air',
          serviceCode:
            service.serviceCode,
          status: 'unavailable',
          reason:
            result.reason
        });

        continue;
      }

      rates.push(
        buildOverseasRateResponse({
          service,
          currency:
            result.currency,

          finalRateMinor:
            result.finalRateMinor,

          freeEligible:
            result.freeEligible,

          remote:
            area.state ===
            AREA_STATE.REMOTE,

          capability:
            'air',

          additionalWeightMinor:
            result.additionalWeightMinor,

          additionalWeightKg:
            result.additionalWeightKg,

          includedWeightKg:
            commercialEligibility
              ? commercialEligibility.air.includedWeightKg
              : null
        })
      );

      trace.push({
        capability: 'air',

        serviceCode:
          service.serviceCode,

        zone:
          result.zone,

        unitKg:
          result.unitKg,

        billableWeightKg:
          result.billableWeightKg,

        normalRateMinor:
          result.normalRateMinor,

        finalRateMinor:
          result.finalRateMinor,

        freeEligible:
          result.freeEligible,

        thresholdMinor:
          commercialEligibility
            ? commercialEligibility.air.thresholdMinor
            : OVERSEAS_CONFIG.services.air.commercialThresholdMinor,

        includedWeightKg:
          commercialEligibility
            ? commercialEligibility.air.includedWeightKg
            : OVERSEAS_CONFIG.services.air.includedWeightKg,

        excessWeightKg:
          result.additionalWeightKg,

        additionalWeightMinor:
          result.additionalWeightMinor,

        remainingMinor:
          commercialEligibility
            ? commercialEligibility
                .air
                .remainingMinor
            : null,

        areaState:
          area.state,

        remoteZone:
          area.remoteZone || null,

        status:
          'available'
      });
    }
  }

  return {
    market: country,

    currency:
      OVERSEAS_COUNTRIES[
        country
      ]?.currency ||
      payload?.currency ||
      'USD',

    orderAmountMinor,

    orderAmountMajor:
      orderAmountMinor / 100,

    weightGrams,

    weightKg,

    billableKg:
      calculateBillableKg(
        weightGrams
      ),

    areaState:
      area.state,

    areaReason:
      area.reason,

    remoteZone:
      area.remoteZone || null,

    commercialCurrency:
      'USD',

    checkoutCurrency:
      commercial.checkoutCurrency ||
      payload?.currency ||
      '',

    checkoutAmountMinor:
      commercial.checkoutAmountMinor ??
      null,

    commercialAmountAvailable:
      commercial.available,

    commercialAmountUsdMinor:
      commercial.available
        ? commercial.amountUsdMinor
        : null,

    amountSource:
      commercial.source ||
      'presentment-to-usd-unresolved',

    fxRateToUsd:
      commercial.fxRateToUsd ??
      null,

    fxRateDate:
      commercial.fxRateDate ||
      null,

    rates,

    trace
  };
}

/*
============================================================
DISCOVERY
============================================================
============================================================
*/

function isServiceDiscovery(payload) {
  const items =
    extractItems(payload);

  if (
    items.length === 0
  ) {
    return true;
  }

  const hasProductIdentity =
    items.some(
      item =>
        normalizeString(
          item?.product_id
        ) ||
        normalizeString(
          item?.variant_id
        )
    );

  return !hasProductIdentity;
}

function buildDiscoveryRate({
  serviceName,
  serviceCode,
  currency,
  capability
}) {
  const description =
    capability === 'air'
      ? 'Air Freight'
      : 'Sea Freight';

  return {
    service_name:
      serviceName,

    service_code:
      serviceCode,

    currency,

    total_price:
      '0',

    description,

    phone_required:
      false
  };
}

function buildDiscoveryRates(market) {

  if (market === 'HK') {
    return [
      {
        service_name:
          HK_CONFIG.services
            .pickup
            .serviceName,

        service_code:
          HK_CONFIG.services
            .pickup
            .serviceCode,

        currency:
          HK_CONFIG.currency,

        total_price:
          '0',

        description:
          'Normal transit time is 2-3 business days',

        phone_required:
          false
      },

      {
        service_name:
          HK_CONFIG.services
            .door
            .serviceName,

        service_code:
          HK_CONFIG.services
            .door
            .serviceCode,

        currency:
          HK_CONFIG.currency,

        total_price:
          '0',

        description:
          'Normal transit time is 2-3 business days',

        phone_required:
          false
      }
    ];
  }

  if (market === 'MACAU') {
    return [
      {
        service_name:
          MACAU_CONFIG.services
            .door
            .serviceName,

        service_code:
          MACAU_CONFIG.services
            .door
            .serviceCode,

        currency:
          MACAU_CONFIG.currency,

        total_price:
          '0',

        description:
          'Normal transit time is 2-3 business days',

        phone_required:
          false
      }
    ];
  }

  if (market === 'MAINLAND') {
    return [
      {
        service_name:
          MAINLAND_CONFIG
            .services
            .outsideGuangdong
            .serviceName,

        service_code:
          MAINLAND_CONFIG
            .services
            .outsideGuangdong
            .serviceCode,

        currency:
          MAINLAND_CONFIG.currency,

        total_price:
          '0',

        description:
          'Normal transit time is 2-3 business days',

        phone_required:
          false
      }
    ];
  }

  if (
    Object.prototype.hasOwnProperty.call(
      OVERSEAS_COUNTRIES,
      market
    )
  ) {
    const countryConfig =
      OVERSEAS_COUNTRIES[
        market
      ];

    const rates = [];

    const countryRates =
      OVERSEAS_RATE_CONFIG[
        market
      ];

    for (
      const capability
      of countryConfig.services
    ) {
      const capabilityConfig =
        countryRates?.[
          capability
        ];

      if (!capabilityConfig) {
        continue;
      }

      const services =
        Array.isArray(
          capabilityConfig.services
        )
          ? capabilityConfig.services
          : [];

      for (
        const service
        of services
      ) {
        rates.push(
          buildDiscoveryRate({
            serviceName:
              service.serviceName,

            serviceCode:
              service.serviceCode,

            currency:
              countryConfig.currency,

            capability
          })
        );
      }
    }

    return rates;
  }

  return [];
}

/*
============================================================
RATE ENGINE
============================================================
============================================================
*/

function calculateRates(payload) {
  const destination =
    getDestination(payload);

  const market =
    resolveMarket(
      destination
    );

  const items =
    extractItems(payload);

  const orderAmountMinor =
    calculateOrderAmountMinor(
      items
    );

  const weightGrams =
    calculateWeightGrams(
      items
    );

  const billableKg =
    calculateBillableKg(
      weightGrams
    );

  /*
  ----------------------------------------------------------
  Discovery
  ----------------------------------------------------------
  */

  if (
    isServiceDiscovery(payload)
  ) {
    return {
      market,

      currency:
        payload?.currency ||
        'HKD',

      orderAmountMinor,

      orderAmountMajor:
        orderAmountMinor / 100,

      weightGrams,

      weightKg:
        weightGrams / 1000,

      billableKg,

      amountSource:
        'sum(item.price)',

      rates:
        buildDiscoveryRates(
          market
        ),

      trace: []
    };
  }

  /*
  ----------------------------------------------------------
  HK
  ----------------------------------------------------------
  */

  if (
    market === 'HK'
  ) {
    return calculateHK(
      orderAmountMinor,
      billableKg,
      weightGrams
    );
  }

  /*
  ----------------------------------------------------------
  Macau
  ----------------------------------------------------------
  */

  if (
    market === 'MACAU'
  ) {
    return calculateMacau(
      orderAmountMinor,
      billableKg,
      weightGrams
    );
  }

  /*
  ----------------------------------------------------------
  Mainland
  ----------------------------------------------------------
  */

  if (
    market === 'MAINLAND'
  ) {
    return calculateMainland(
      destination,
      orderAmountMinor,
      billableKg,
      weightGrams
    );
  }

  /*
  ----------------------------------------------------------
  Overseas
  ----------------------------------------------------------
  */

  if (
    Object.prototype.hasOwnProperty.call(
      OVERSEAS_COUNTRIES,
      market
    )
  ) {
    /* R39: festival cart / mixed cart / ordinary cart */
    const fc = classifyFestivalCart(items);

    if (fc.kind === 'mixed') {
      festivalStats.mixed += 1;

      return {
        market,
        currency: payload?.currency || OVERSEAS_COUNTRIES[market]?.currency || 'USD',
        orderAmountMinor,
        orderAmountMajor: orderAmountMinor / 100,
        weightGrams,
        weightKg: weightGrams / 1000,
        billableKg,
        amountSource: 'festival-mixed-cart',
        rates: [],
        trace: [{ festival: 'mixed', festival_id: fc.festival.festival_id, reason: fc.reason, poolCount: fc.poolCount, otherCount: fc.otherCount }],
        festival: { kind: 'mixed', festival_id: fc.festival.festival_id, poolCount: fc.poolCount, otherCount: fc.otherCount }
      };
    }

    if (fc.kind === 'festival') {
      festivalStats.festival += 1;
      festivalCtx = fc.festival;

      try {
        const priced = calculateOverseasRates({
          payload,
          destination,
          country: market,
          items,
          orderAmountMinor,
          weightGrams
        });

        return Object.assign({}, priced, {
          festival: { kind: 'festival', festival_id: fc.festival.festival_id, poolCount: fc.poolCount }
        });
      } finally {
        festivalCtx = null;
      }
    }

    return calculateOverseasGrouped({
      payload,
      destination,
      country: market,
      items,
      orderAmountMinor,
      weightGrams
    });
  }

  /*
  ----------------------------------------------------------
  Unsupported
  ----------------------------------------------------------
  */

  return {
    market:
      'UNSUPPORTED',

    currency:
      payload?.currency ||
      'HKD',

    orderAmountMinor,

    orderAmountMajor:
      orderAmountMinor / 100,

    weightGrams,

    weightKg:
      weightGrams / 1000,

    billableKg,

    amountSource:
      'sum(item.price)',

    rates: [],

    trace: []
  };
}

/*
============================================================
R28 · GROUPED CHECKOUT (Regular + Made to order)
============================================================
The cart shows free-shipping progress per section, so the
checkout must judge the same sections. When the order holds
both Regular and Made-to-order items, each part is priced on
its own amount / weight / free-shipping rule and the rate of
every shipping option is the SUM of the parts. If any item is
air-only, the whole order is air (one method per order).
A single-part order is calculated exactly as before.
============================================================
*/

function formatPartMinor(currency, minor) {
  if (!(minor > 0)) {
    return 'Free';
  }

  return currency + ' ' + (minor / 100).toFixed(2);
}

function country_isUS(country) {
  return String(country || '').toUpperCase() === 'US';
}

/*
R34 · THREE SHIPPING POOLS
------------------------------------------------------------
Each pool is priced on its own amount / weight / free-shipping rule:
  Regular           Individual + Bundle goods (not air-only, not made to order)
  Made to order     made-to-order goods (not air-only); ships later, on its own
  Air freight only  every air-only product, whether it sits under Regular or Made
                    to order: ONE pool, always air
The pools are never merged into one calculation. "Ship together" does not exist.
Rows returned to checkout:
  - the shopper's cart choice first (when the cart carried one), then
  - Sea (all pools by sea) and Air (all pools by air), cheapest first.
Air-only goods are always air in every row.
US sea upgrades (HD Express, Matson): same first-kg price as Standard, +US$0.10 / +US$0.15
per extra kg; no extra charge at all when the pool already qualifies for free shipping.
------------------------------------------------------------
*/
function calculateOverseasGrouped(args) {
  const { items } = args;
  const c = shipChoice;

  const airItems = items.filter(isAirOnlyItem);
  const mtoItems = items.filter(it => !isAirOnlyItem(it) && isMtoItem(it));
  const regItems = items.filter(it => !isAirOnlyItem(it) && !isMtoItem(it));

  const pools = [
    { key: 'R', label: 'Regular', list: regItems },
    { key: 'M', label: 'Made to order', list: mtoItems }
  ].filter(p => p.list.length > 0);

  if (pools.length === 0) {
    return calculateOverseasRates(
      airItems.length ? Object.assign({}, args, { forceAirOnly: true }) : args
    );
  }

  /* one ordinary pool, nothing air-only, no cart choice: exactly the classic list */
  if (!airItems.length && pools.length === 1 && !c.active) {
    return calculateOverseasRates(args);
  }

  const priceOf = (list, forceAirOnly) =>
    calculateOverseasRates(
      Object.assign({}, args, {
        items: list,
        orderAmountMinor: calculateOrderAmountMinor(list),
        weightGrams: calculateWeightGrams(list),
        forceAirOnly: !!forceAirOnly
      })
    );

  const bad = r => !r || !Array.isArray(r.rates) || r.rates.length === 0;
  const amountOf = r => Math.max(0, parseMinor(r.total_price));
  const isAir = r => /-air/i.test(String(r.service_code));
  const eta = r => (String(r.description || '').match(/Est\.[^·]*/) || [''])[0].trim();
  const whole = calculateOrderAmountMinor(items);
  const us = country_isUS(args.country);

  /* price the pools (upgrade services included so their time estimates are known) */
  const wasUpgrades = US_SEA_UPGRADES;
  US_SEA_UPGRADES = true;

  let airRes = null;
  const priced = [];

  try {
    if (airItems.length) {
      airRes = priceOf(airItems, true);
      if (bad(airRes)) return Object.assign({}, airRes, { orderAmountMinor: whole });
    }

    for (const p of pools) {
      const res = priceOf(p.list, false);
      if (bad(res)) return Object.assign({}, res, { orderAmountMinor: whole });
      priced.push(Object.assign({}, p, { res }));
    }
  } finally {
    US_SEA_UPGRADES = wasUpgrades;
  }

  const first = priced[0].res;
  const currency = first.rates[0].currency || first.currency || '';
  const stdSea = res => res.rates.find(r => !isAir(r) && /standard/i.test(String(r.service_code))) || res.rates.find(r => !isAir(r));
  const airOf = res => res.rates.find(isAir);
  const tierOf = c.matson ? 'matson' : c.hd ? 'hd' : 'standard';

  /* one row for a choice of method per pool */
  const make = (methods, tier) => {
    const parts = [];
    let total = 0;
    let seaRate = null;
    let airRateUsed = null;
    let upgraded = false;

    if (airRes) {
      const ar = airRes.rates.find(isAir) || airRes.rates[0];
      total += amountOf(ar);
      airRateUsed = airRateUsed || ar;
      parts.push({ label: 'Air freight only', price: amountOf(ar), tag: 'Air', eta: eta(ar) });
    }

    for (const p of priced) {
      const method = methods[p.key] === 'air' ? 'air' : 'sea';
      let rate = method === 'air' ? airOf(p.res) : stdSea(p.res);
      if (!rate) return null;

      let price = amountOf(rate);
      let tag = method === 'air' ? 'Air' : 'Sea';
      let when = eta(rate);

      if (method === 'sea') {
        seaRate = seaRate || rate;

        if (us && tier !== 'standard') {
          const up = p.res.rates.find(r => new RegExp(tier, 'i').test(String(r.service_code)));

          if (up) {
            upgraded = true;
            when = eta(up);
            tag = tier === 'hd' ? 'Sea HD Express' : 'Sea Matson';

            /* already free shipping: the upgrade costs nothing; otherwise first kg as Standard, then per extra kg */
            if (price > 0) {
              const kg = Math.max(1, Math.ceil(calculateWeightGrams(p.list) / 1000));
              price += Math.max(0, kg - 1) * US_SEA_UPGRADE_PER_KG_MINOR[tier];
            }
          }
        }
      } else {
        airRateUsed = airRateUsed || rate;
      }

      total += price;
      parts.push({ label: p.label, price, tag, eta: when });
    }

    return { total, parts, seaRate, airRate: airRateUsed, upgraded };
  };

  const describe = (row, withTags) => {
    const etas = Array.from(new Set(row.parts.map(x => x.eta).filter(Boolean)));
    const lead = etas.length === 1 ? etas[0] + ' · ' : '';
    return lead + row.parts
      .map(x => x.label + (withTags ? ' (' + x.tag + ')' : '') + ' ' + formatPartMinor(currency, x.price) + (etas.length > 1 && x.eta ? ' · ' + x.eta : ''))
      .join(' + ');
  };

  const rows = [];

  const allSea = make({ R: 'sea', M: 'sea' }, 'standard');
  const allAir = make({ R: 'air', M: 'air' }, 'standard');

  let chosen = null;

  if (c.active) {
    chosen = make({ R: c.regAir ? 'air' : 'sea', M: c.mtoAir ? 'air' : 'sea' }, tierOf);
  }

  const sameAs = (a, b) => a && b && a.total === b.total && a.parts.map(x => x.tag).join() === b.parts.map(x => x.tag).join();

  if (chosen) {
    const bits = chosen.parts.filter(x => x.label !== 'Air freight only').map(x => x.label + ' ' + x.tag);
    rows.push({
      service_name: 'Your choice · ' + bits.join(' / '),
      service_code: 'sv-cart-choice',
      currency,
      total_price: String(Math.round(chosen.total)),
      description: describe(chosen, true),
      phone_required: false
    });
  }

  const alts = [];

  if (allSea && !sameAs(allSea, chosen)) {
    alts.push({ row: allSea, rate: allSea.seaRate, name: allSea.seaRate ? allSea.seaRate.service_name : 'Sea Freight', code: allSea.seaRate ? allSea.seaRate.service_code : 'sv-sea' });
  }

  if (allAir && !sameAs(allAir, chosen)) {
    alts.push({ row: allAir, rate: allAir.airRate, name: allAir.airRate ? allAir.airRate.service_name : 'Air Freight', code: allAir.airRate ? allAir.airRate.service_code : 'sv-air' });
  }

  alts.sort((a, b) => a.row.total - b.row.total);

  for (const a of alts) {
    rows.push({
      service_name: a.name,
      service_code: a.code,
      currency,
      total_price: String(Math.round(a.row.total)),
      description: describe(a.row, false),
      phone_required: false
    });
  }

  if (rows.length === 0) {
    return first;
  }

  return Object.assign({}, first, {
    orderAmountMinor: whole,
    orderAmountMajor: whole / 100,
    weightGrams: calculateWeightGrams(items),
    rates: rows,
    trace: priced
      .concat(airRes ? [{ label: 'Air freight only', res: airRes }] : [])
      .reduce((acc, p) => acc.concat(((p.res || p.result || {}).trace || []).map(t => Object.assign({ part: p.label }, t))), []),
    amountSource: (first.amountSource || '') + '+pools'
  });
}

/*
============================================================
HK CORE
============================================================
R12 logic preserved.
============================================================
*/

function calculateHKRates(
  orderAmountMinor,
  billableKg
) {
  const rates = [];

  const pickupService =
    HK_CONFIG.services.pickup;

  const pickupCalculation =
    calculateFinalRate({
      orderAmountMinor,
      billableKg,
      service:
        pickupService
    });

  rates.push(
    buildRateResponse({
      service:
        pickupService,

      calculation:
        pickupCalculation,

      currency:
        HK_CONFIG.currency
    })
  );

  const doorService =
    HK_CONFIG.services.door;

  const doorCalculation =
    calculateFinalRate({
      orderAmountMinor,
      billableKg,
      service:
        doorService
    });

  rates.push(
    buildRateResponse({
      service:
        doorService,

      calculation:
        doorCalculation,

      currency:
        HK_CONFIG.currency
    })
  );

  return {
    rates,

    trace: [
      {
        capability:
          pickupService.capability,

        serviceCode:
          pickupService.serviceCode,

        billableKg,

        normalRateMinor:
          pickupCalculation.normalRateMinor,

        thresholdMinor:
          pickupCalculation.freeThresholdMinor,

        remainingMinor:
          Math.max(
            0,
            pickupCalculation
              .freeThresholdMinor -
            orderAmountMinor
          ),

        freeEligible:
          pickupCalculation.freeEligible,

        finalRateMinor:
          pickupCalculation.finalRateMinor,

        status:
          'available'
      },

      {
        capability:
          doorService.capability,

        serviceCode:
          doorService.serviceCode,

        billableKg,

        normalRateMinor:
          doorCalculation.normalRateMinor,

        thresholdMinor:
          doorCalculation.freeThresholdMinor,

        remainingMinor:
          Math.max(
            0,
            doorCalculation
              .freeThresholdMinor -
            orderAmountMinor
          ),

        freeEligible:
          doorCalculation.freeEligible,

        finalRateMinor:
          doorCalculation.finalRateMinor,

        status:
          'available'
      }
    ]
  };
}

/*
============================================================
HK COMPATIBILITY ALIAS
============================================================
R13 source calls calculateHK(), while the frozen HK function
is defined as calculateHKRates(). This alias does not alter
HK calculations; it restores the intended function binding.
============================================================
*/

function calculateHK(
  orderAmountMinor,
  billableKg,
  weightGrams
) {
  return calculateHKRates(
    orderAmountMinor,
    billableKg,
    weightGrams
  );
}

function calculateFinalRate({
  orderAmountMinor,
  billableKg,
  service
}) {
  const normalRateMinor =
    calculateWeightRate(
      billableKg,
      service.firstKgMinor,
      service.additionalKgMinor
    );

  const freeEligible =
    resolveFreeEligibility(
      orderAmountMinor,
      service.freeThresholdMinor
    );

  const finalRateMinor =
    freeEligible
      ? 0
      : normalRateMinor;

  return {
    normalRateMinor,

    freeThresholdMinor:
      service.freeThresholdMinor,

    freeEligible,

    finalRateMinor,

    billableKg
  };
}

function calculateWeightRate(
  billableKg,
  firstKgMinor,
  additionalKgMinor
) {
  const kg =
    Math.max(
      1,
      Math.ceil(
        toNumber(
          billableKg,
          1
        )
      )
    );

  const first =
    Math.max(
      0,
      Math.round(
        firstKgMinor
      )
    );

  const additional =
    Math.max(
      0,
      Math.round(
        additionalKgMinor
      )
    );

  if (
    kg <= 1
  ) {
    return first;
  }

  return (
    first +
    (
      (kg - 1) *
      additional
    )
  );
}

function resolveFreeEligibility(
  orderAmountMinor,
  freeThresholdMinor
) {
  return (
    orderAmountMinor >=
    freeThresholdMinor
  );
}

function buildDescription(
  freeEligible
) {
  if (
    freeEligible
  ) {
    return 'Normal transit time is 2-3 business days · Shipping included';
  }

  return 'Normal transit time is 2-3 business days';
}

function buildRateResponse({
  service,
  calculation,
  currency
}) {
  return {
    service_name:
      service.serviceName,

    service_code:
      service.serviceCode,

    currency,

    total_price:
      String(
        calculation.finalRateMinor
      ),

    description:
      buildDescription(
        calculation.freeEligible
      ),

    phone_required:
      false
  };
}

/*
============================================================
MACAU CORE
============================================================
============================================================
*/

function calculateMacau(
  orderAmountMinor,
  billableKg,
  weightGrams
) {
  const service =
    MACAU_CONFIG.services.door;

  if (
    service.maxBillableKg &&
    billableKg >
      service.maxBillableKg
  ) {
    return {
      market:
        'MACAU',

      currency:
        MACAU_CONFIG.currency,

      orderAmountMinor,

      orderAmountMajor:
        orderAmountMinor / 100,

      weightGrams,

      weightKg:
        weightGrams / 1000,

      billableKg,

      amountSource:
        'sum(item.price)',

      rates: [],

      trace: [
        {
          capability:
            service.capability,

          serviceCode:
            service.serviceCode,

          billableKg,

          status:
            'unavailable',

          reason:
            'max-weight-exceeded'
        }
      ]
    };
  }

  const calculation =
    calculateFinalRate({
      orderAmountMinor,
      billableKg,
      service
    });

  return {
    market:
      'MACAU',

    currency:
      MACAU_CONFIG.currency,

    orderAmountMinor,

    orderAmountMajor:
      orderAmountMinor / 100,

    weightGrams,

    weightKg:
      weightGrams / 1000,

    billableKg,

    amountSource:
      'sum(item.price)',

    rates: [
      buildRateResponse({
        service,
        calculation,
        currency:
          MACAU_CONFIG.currency
      })
    ],

    trace: [
      {
        capability:
          service.capability,

        serviceCode:
          service.serviceCode,

        billableKg,

        normalRateMinor:
          calculation.normalRateMinor,

        thresholdMinor:
          calculation.freeThresholdMinor,

        remainingMinor:
          Math.max(
            0,
            calculation
              .freeThresholdMinor -
            orderAmountMinor
          ),

        freeEligible:
          calculation.freeEligible,

        finalRateMinor:
          calculation.finalRateMinor,

        status:
          'available'
      }
    ]
  };
}

/*
============================================================
MAINLAND CORE
============================================================
============================================================
*/

function calculateMainland(
  destination,
  orderAmountMinor,
  billableKg,
  weightGrams
) {
  const guangdong =
    isGuangdong(
      destination
    );

  const service =
    guangdong
      ? MAINLAND_CONFIG
          .services
          .guangdong
      : MAINLAND_CONFIG
          .services
          .outsideGuangdong;

  if (
    service.maxBillableKg &&
    billableKg >
      service.maxBillableKg
  ) {
    return {
      market:
        'MAINLAND',

      currency:
        MAINLAND_CONFIG.currency,

      orderAmountMinor,

      orderAmountMajor:
        orderAmountMinor / 100,

      weightGrams,

      weightKg:
        weightGrams / 1000,

      billableKg,

      amountSource:
        'sum(item.price)',

      rates: [],

      trace: [
        {
          capability:
            service.capability,

          serviceCode:
            service.serviceCode,

          billableKg,

          status:
            'unavailable',

          reason:
            'max-weight-exceeded'
        }
      ]
    };
  }

  const calculation =
    calculateFinalRate({
      orderAmountMinor,
      billableKg,
      service
    });

  return {
    market:
      'MAINLAND',

    currency:
      MAINLAND_CONFIG.currency,

    orderAmountMinor,

    orderAmountMajor:
      orderAmountMinor / 100,

    weightGrams,

    weightKg:
      weightGrams / 1000,

    billableKg,

    amountSource:
      'sum(item.price)',

    rates: [
      buildRateResponse({
        service,
        calculation,
        currency:
          MAINLAND_CONFIG.currency
      })
    ],

    trace: [
      {
        capability:
          service.capability,

        serviceCode:
          service.serviceCode,

        billableKg,

        normalRateMinor:
          calculation.normalRateMinor,

        thresholdMinor:
          calculation.freeThresholdMinor,

        remainingMinor:
          Math.max(
            0,
            calculation
              .freeThresholdMinor -
            orderAmountMinor
          ),

        freeEligible:
          calculation.freeEligible,

        finalRateMinor:
          calculation.finalRateMinor,

        status:
          'available'
      }
    ]
  };
}

/*
============================================================
R20 · SHIPPING ETA TABLE
============================================================
One entry per carrier-service code.

basis:
  'door'       the range is door-to-door
  'departure'  the range is counted from the vessel's departure;
               the order first waits for the weekly cut-off

totalRange (R21):
  true         the minDays-maxDays range is the TOTAL counted from
               the order date (it already includes the wait for
               the weekly sailing). afterSailing / afterSailingShort
               describe the leg after the vessel departs.

unit:
  default 'days' (calendar). 'business' = working days.

These figures are shown to shoppers (checkout description and
the storefront quote). Change them here only.
============================================================
*/

const SHIPPING_ETA = {
  'space-vanta-us-sea-standard': {
    basis: 'departure',
    minDays: 25,
    maxDays: 25,
    approx: true,
    cutoff: 'Wed',
    departs: 'Wed of the following week'
  },
  'space-vanta-us-sea-hd': {
    basis: 'departure',
    minDays: 16,
    maxDays: 20,
    cutoff: 'Wed',
    departs: 'Wed of the following week'
  },
  'space-vanta-us-sea-matson': {
    basis: 'departure',
    minDays: 16,
    maxDays: 18,
    cutoff: 'Wed',
    departs: 'Thu of the following week'
  },

  /* R21: 45-50 days is the TOTAL from the order date;
     about 1 month is the leg after sailing. */
  'space-vanta-ca-sea': {
    basis: 'departure',
    minDays: 45,
    maxDays: 50,
    totalRange: true,
    cutoff: 'Tue',
    departs: 'Thu of the following week',
    afterSailing:
      'about 1 month after sailing (East coast about 1 month, West coast about 5 weeks)',
    afterSailingShort: 'about 1 month after sailing'
  },
  'space-vanta-ca-air': {
    basis: 'door',
    minDays: 10,
    maxDays: 18
  },
  /* R28: US air (economy line) 7-15 days */
  'space-vanta-us-air': {
    basis: 'door',
    minDays: 7,
    maxDays: 15
  },

  'space-vanta-gb-sea': {
    basis: 'departure',
    minDays: 45,
    maxDays: 50,
    cutoff: 'Mon',
    departs: 'Tue of the following week',
    overall: 'About 60 days overall'
  },
  'space-vanta-gb-air': {
    basis: 'door',
    minDays: 9,
    maxDays: 15,
    typicalDays: 12
  },

  'space-vanta-au-sea': {
    basis: 'door',
    minDays: 30,
    maxDays: 45
  },
  'space-vanta-au-air': {
    basis: 'door',
    minDays: 10,
    maxDays: 16
  },

  'space-vanta-sg-sea': {
    basis: 'door',
    unit: 'business',
    minDays: 10,
    maxDays: 16
  },
  'space-vanta-sg-air': {
    basis: 'door',
    minDays: 3,
    maxDays: 6
  },

  'space-vanta-pickup': {
    basis: 'door',
    minDays: 2,
    maxDays: 3
  },
  'space-vanta-door': {
    basis: 'door',
    minDays: 2,
    maxDays: 3
  }
};

/*
============================================================
MADE-TO-ORDER (On-Demand)
============================================================
Same transit as Regular. The order is processed first and
ships within 7 days.
============================================================
*/

const PROCESSING_DAYS = {
  regular: 0,
  special: 0,
  onDemand: 7
};

function describeEta(serviceCode, processingDays = 0) {
  const eta =
    SHIPPING_ETA[serviceCode];

  if (!eta) {
    return null;
  }

  const transitUnit = eta.unit || TRANSIT_UNIT_DEFAULT;
  const unitWord =
    transitUnit === 'business'
      ? 'business days'
      : 'days';

  const range =
    eta.minDays === eta.maxDays
      ? `about ${eta.minDays}`
      : `${eta.minDays}–${eta.maxDays}`;

  /* totalRange: the range counts from the order date, so it
     already includes the wait for the weekly sailing. */
  const total =
    eta.totalRange === true;

  let label;

  if (total) {
    label = `${range} ${unitWord} in total`;
  } else if (eta.basis === 'departure') {
    label = `${range} ${unitWord} after sailing`;
  } else {
    label = `${range} ${unitWord}`;
  }

  let detail = label;

  if (eta.basis === 'departure') {
    detail =
      `Cut-off ${eta.cutoff} · sails ${eta.departs} · ${label}`;
  }

  if (total && eta.afterSailing) {
    detail += ` · ${eta.afterSailing}`;
  }

  if (eta.overall) {
    detail += ` · ${eta.overall}`;
  }

  if (eta.typicalDays) {
    detail += ` · usually ${eta.typicalDays} ${unitWord}`;
  }

  if (processingDays > 0) {
    if (total && eta.afterSailing) {
      /* The total already counts from the order date, so it does
         not apply once made-to-order processing comes first. */
      label =
        `Ships within ${processingDays} days · then ${eta.afterSailingShort}`;

      detail =
        `Processed and shipped within ${processingDays} days, then ` +
        `cut-off ${eta.cutoff} · sails ${eta.departs} · ${eta.afterSailing}`;
    } else {
      label =
        `Ships within ${processingDays} days · then ${label}`;

      detail =
        `Processed and shipped within ${processingDays} days, then ${detail}`;
    }
  }

  return {
    label,
    detail,
    basis: eta.basis,
    unit: transitUnit,
    minDays: eta.minDays,
    maxDays: eta.maxDays,
    cutoff: eta.cutoff || null,
    departs: eta.departs || null,
    processingDays
  };
}

/* Short text for the checkout description */
function etaSuffix(serviceCode) {
  const eta =
    describeEta(serviceCode, 0);

  if (!eta) {
    return '';
  }

  return ` · Est. ${eta.label}`;
}

/*
============================================================
R20 · STOREFRONT QUOTE (read-only)
============================================================
POST /quote

The storefront (cart preview / cart page) asks, per commerce
group, how close the cart is to free shipping and what the
shipping would be. Regular and On-Demand are measured
separately with the same commercial rules.

This route never touches checkout. The carrier service above
remains the source of truth for what the shopper is charged.

Request
{
  "country": "US",
  "postalCode": "",              optional
  "currency": "USD",             presentment currency of the amounts
  "groups": {
    "regular":  { "amountMinor": 3600, "grams": 900,  "count": 2 },
    "onDemand": { "amountMinor": 6200, "grams": 1200, "count": 1 }
  }
}

Security
- CORS: allow-list of storefront origins only
  (+ optional exact https origins from env QUOTE_EXTRA_ORIGINS)
- No cookies / credentials accepted
- Light per-isolate rate limit (add a Cloudflare rate-limiting
  rule on /quote for a global limit)
============================================================
*/

const QUOTE_PATH = '/quote';
const GEO_PATH = '/geo';

/*
R22: order processing shown on the storefront (read-only; the
Carrier Service does not use it).
  minDays/maxDays  business days after the cut-off logic below
  cutoff           orders placed after this time (China time)
                   start processing the next day
*/
const ORDER_CUTOFF = {
  time: '17:00',
  timeZone: 'Asia/Shanghai',
  label: '5:00 PM China time (UTC+8)'
};

/*
R35 · OUR working periods (China time). The order cut-off above is OURS and is not the
carrier's sailing cut-off. An order placed after the cut-off starts processing when the
next day's working period opens. Days: 0 = Sunday ... 6 = Saturday.
The storefront turns these into the shopper's local time.
*/
const ORDER_SCHEDULE = {
  timeZone: 'Asia/Shanghai',
  days: {
    0: { open: '09:00', close: '19:30' },
    1: { open: '09:00', close: '19:30' },
    2: { open: '09:00', close: '19:30' },
    3: { open: '09:00', close: '19:30' },
    4: { open: '09:00', close: '19:30' },
    5: { open: '10:30', close: '15:45' },
    6: { open: '10:30', close: '15:45' }
  }
};

/*
R35 · Made to order has three entry points. All days are calendar days.
  direct       a listed made-to-order product bought directly: order processing starts
               at once, ships within 7 days (handover to the carrier)
  customizeSku customize an existing SKU: request processing 1-2 days (we research and
               confirm), then the shopper confirms, then order processing (ships within 7 days)
  customizeNew a brand-new request outside our pool (e.g. sports goods): request processing
               up to 3 days, the shopper confirms, then order processing (ships within 7 days)
*/
const MTO_FLOWS = {
  direct: {
    label: 'Buy a listed item',
    steps: [
      { key: 'order', label: 'Order processing', minDays: 0, maxDays: 7, unit: 'calendar', note: 'Ships within 7 days' }
    ]
  },
  customizeSku: {
    label: 'Customize an existing item',
    steps: [
      { key: 'request', label: 'Request processing', minDays: 1, maxDays: 2, unit: 'calendar', note: 'We research and confirm' },
      { key: 'confirm', label: 'You confirm', minDays: 0, maxDays: 0, unit: 'calendar', note: 'Order processing starts after you confirm' },
      { key: 'order', label: 'Order processing', minDays: 0, maxDays: 7, unit: 'calendar', note: 'Ships within 7 days' }
    ]
  },
  customizeNew: {
    label: 'A brand-new request',
    steps: [
      { key: 'request', label: 'Request processing', minDays: 0, maxDays: 3, unit: 'calendar', note: 'Up to 3 days (inclusive)' },
      { key: 'confirm', label: 'You confirm', minDays: 0, maxDays: 0, unit: 'calendar', note: 'Order processing starts after you confirm' },
      { key: 'order', label: 'Order processing', minDays: 0, maxDays: 7, unit: 'calendar', note: 'Ships within 7 days' }
    ]
  }
};

const QUOTE_PROCESSING = {
  regular: {
    HK: {
      minDays: 0,
      maxDays: 3,
      unit: 'calendar',
      note: 'Most orders ship the next day'
    },
    DEFAULT: {
      minDays: 1,
      maxDays: 3,
      unit: 'calendar',
      note: ''
    }
  },
  onDemand: {
    DEFAULT: {
      minDays: 0,
      maxDays: 7,
      unit: 'calendar',
      note: 'Made for you, ships within 7 days'
    }
  }
};

function quoteProcessingFor(key, country) {
  const table =
    QUOTE_PROCESSING[key] || QUOTE_PROCESSING.regular;


  const rule =
    table[country] || table.DEFAULT;

  return {
    minDays: rule.minDays,
    maxDays: rule.maxDays,
    unit: rule.unit,
    note: rule.note,
    cutoff: { ...ORDER_CUTOFF },
    schedule: ORDER_SCHEDULE,
    flows: key === 'onDemand' ? MTO_FLOWS : null
  };
}

/*
R22: fixed FX used ONLY to preview another market on the
storefront. USD per 1 unit. HKD is pegged (about 7.8 per USD).
Never used for the Carrier Service / checkout.
*/
const QUOTE_PREVIEW_RATES_TO_USD = {
  USD: 1,
  HKD: 0.12821,
  ...OVERSEAS_FX_ENGINE.ratesToUsd
};

function convertPreviewMinor(minor, from, to) {
  const rateFrom = QUOTE_PREVIEW_RATES_TO_USD[from];
  const rateTo = QUOTE_PREVIEW_RATES_TO_USD[to];

  if (!rateFrom || !rateTo || !Number.isFinite(minor)) {
    return null;
  }

  return Math.max(0, Math.round((minor * rateFrom) / rateTo));
}

const QUOTE_ALLOWED_ORIGINS = [
  'https://spacevanta.com',
  'https://www.spacevanta.com',
  `https://${SHOP_DOMAIN}`
];

const QUOTE_LIMITS = {
  maxAmountMinor: 100000000,
  maxGrams: 2000000,
  maxCount: 999,
  windowMs: 60000,
  maxRequestsPerWindow: 60,
  maxBodyBytes: 8192
};

const QUOTE_COUNTRIES = {
  HK: { currency: 'HKD' },
  US: { currency: 'USD' },
  CA: { currency: 'CAD' },
  GB: { currency: 'GBP' },
  AU: { currency: 'AUD' },
  SG: { currency: 'SGD' }
};

/*
R21: extra allowed origins (theme-editor preview etc.).
Set the Cloudflare variable QUOTE_EXTRA_ORIGINS to a
comma-separated list of exact origins, e.g.
  https://preview.example.com,https://another.example.com
Only exact https origins are accepted; no wildcards.
*/
let quoteExtraOrigins = [];

function isQuoteOriginAllowed(origin) {
  return (
    QUOTE_ALLOWED_ORIGINS.includes(origin) ||
    quoteExtraOrigins.includes(origin)
  );
}

const quoteHits = new Map();

function quoteRateLimited(request) {
  const ip =
    getHeader(request, ['CF-Connecting-IP']) || 'unknown';

  const now = Date.now();

  const entry =
    quoteHits.get(ip);

  if (
    !entry ||
    now - entry.start > QUOTE_LIMITS.windowMs
  ) {
    quoteHits.set(ip, { start: now, count: 1 });

    if (quoteHits.size > 5000) {
      quoteHits.clear();
    }

    return false;
  }

  entry.count += 1;

  return entry.count > QUOTE_LIMITS.maxRequestsPerWindow;
}

function quoteCorsHeaders(origin) {
  const allowed =
    isQuoteOriginAllowed(origin);

  const headers = {
    'Vary': 'Origin'
  };

  if (allowed) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
    headers['Access-Control-Max-Age'] = '7200';
  }

  return headers;
}

function quoteResponse(data, status, origin) {
  return new Response(
    JSON.stringify(data),
    {
      status,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        ...quoteCorsHeaders(origin)
      }
    }
  );
}

function sanitizeQuoteGroup(raw) {
  if (
    !raw ||
    typeof raw !== 'object'
  ) {
    return null;
  }

  const amountMinor =
    Math.round(toNumber(raw.amountMinor, NaN));

  const grams =
    Math.round(toNumber(raw.grams, 0));

  const count =
    Math.round(toNumber(raw.count, 0));

  if (
    !Number.isFinite(amountMinor) ||
    amountMinor < 0 ||
    amountMinor > QUOTE_LIMITS.maxAmountMinor
  ) {
    return null;
  }

  if (
    grams < 0 ||
    grams > QUOTE_LIMITS.maxGrams ||
    count < 0 ||
    count > QUOTE_LIMITS.maxCount
  ) {
    return null;
  }

  const ids = Array.isArray(raw.productIds) ? raw.productIds.slice(0, 60) : [];

  const airOnly =
    raw.airOnly === true ||
    ids.some(id => shipAirIds.has(String(id)));

  return { amountMinor, grams, count, airOnly };
}

function usdMinorToLocalMinor(usdMinor, currency) {
  if (currency === 'USD') {
    return usdMinor;
  }

  const rate =
    getOverseasFxRateToUsd(currency);

  if (!rate) {
    return null;
  }

  return Math.ceil(usdMinor / rate);
}

function quoteOverseasGroup({
  country,
  currency,
  destination,
  areaState,
  group,
  processingDays
}) {
  const usdMinor =
    currency === 'USD'
      ? group.amountMinor
      : convertCheckoutMinorToUsdMinor(
          group.amountMinor,
          currency
        );

  if (usdMinor === null) {
    return {
      available: false,
      reason: 'amount-not-convertible'
    };
  }

  const weightKg =
    Math.max(0, group.grams / 1000);

  const eligibility =
    getCommercialEligibility(usdMinor, weightKg, country);

  const tracks = [];
  const services = [];

  const countryServices =
    (OVERSEAS_COUNTRIES[country]?.services || [])
      .filter(c => !(group.airOnly && c === 'sea') && festivalAllows(c));

  for (const capability of countryServices) {
    const cap = eligibility[capability];

    if (!cap) {
      continue;
    }

    tracks.push({
      capability,
      thresholdUsdMinor: cap.thresholdMinor,
      thresholdLocalMinor:
        usdMinorToLocalMinor(cap.thresholdMinor, currency),
      remainingUsdMinor: cap.remainingMinor,
      remainingLocalMinor:
        usdMinorToLocalMinor(cap.remainingMinor, currency),
      unlocked: cap.unlocked,
      approximate: currency !== 'USD',
      progress:
        cap.thresholdMinor > 0
          ? Math.min(1, usdMinor / cap.thresholdMinor)
          : 0,
      includedWeightKg:
        capability === 'air'
          ? cap.includedWeightKg
          : null,
      excessWeightKg:
        capability === 'air'
          ? cap.excessWeightKg
          : null
    });

    const list =
      getOverseasServices(country, capability, destination);

    for (const service of list) {
      const result =
        calculateOverseasServiceRate({
          country,
          capability,
          service,
          destination,
          weightKg,
          orderAmountUsdMinor: usdMinor,
          areaState,
          rateMultiplier:
            festivalCtx
              ? (capability === 'air' ? festivalAirMultiplier() : 1)
              : (group.airOnly && capability === 'air') ? AIR_ONLY_RATE_MULTIPLIER : 1
        });

      if (!result.available) {
        continue;
      }

      services.push({
        serviceCode: service.serviceCode,
        serviceName: festivalServiceName(service.serviceName, capability),
        capability,
        currency: result.currency,
        finalRateMinor: result.finalRateMinor,
        normalRateMinor: result.normalRateMinor,
        free: result.freeEligible === true,
        billableWeightKg: result.billableWeightKg,
        eta: describeEta(service.serviceCode, processingDays)
      });
    }
  }

  return {
    available: true,
    count: group.count,
    amountMinor: group.amountMinor,
    commercialUsdMinor: usdMinor,
    processingDays,
    tracks,
    services
  };
}

function quoteHKGroup({
  group,
  processingDays
}) {
  const billableKg =
    calculateBillableKg(group.grams);

  const tracks = [];
  const services = [];

  for (const key of ['pickup', 'door']) {
    const service =
      HK_CONFIG.services[key];

    const calc =
      calculateFinalRate({
        orderAmountMinor: group.amountMinor,
        billableKg,
        service
      });

    tracks.push({
      capability: service.capability,
      thresholdLocalMinor: service.freeThresholdMinor,
      remainingLocalMinor:
        Math.max(0, service.freeThresholdMinor - group.amountMinor),
      unlocked: calc.freeEligible,
      progress:
        Math.min(1, group.amountMinor / service.freeThresholdMinor)
    });

    services.push({
      serviceCode: service.serviceCode,
      serviceName: service.serviceName,
      capability: service.capability,
      currency: HK_CONFIG.currency,
      finalRateMinor: calc.finalRateMinor,
      normalRateMinor: calc.normalRateMinor,
      free: calc.freeEligible,
      billableWeightKg: billableKg,
      eta: describeEta(service.serviceCode, processingDays)
    });
  }

  return {
    available: true,
    count: group.count,
    amountMinor: group.amountMinor,
    processingDays,
    tracks,
    services
  };
}

function buildQuote(input) {
  const country =
    normalizeCountryCode(input?.country);

  const config =
    QUOTE_COUNTRIES[country];

  if (!config) {
    return {
      ok: true,
      available: false,
      reason: 'market-not-quoted',
      country
    };
  }

  const requestCurrency =
    normalizeUpper(input?.currency || config.currency);

  /* R22: preview another market. Amounts arrive in the page
     currency and are converted into the market's own currency. */
  const converted =
    requestCurrency !== config.currency;

  if (
    converted &&
    !QUOTE_PREVIEW_RATES_TO_USD[requestCurrency]
  ) {
    return {
      ok: false,
      error: 'currency-not-supported'
    };
  }

  const currency = config.currency;

  /* R22: a preview has no postcode. Australia Sea needs a rate
     zone, so a Sydney postcode (Zone 1, not Remote) stands in. */
  const destination = {
    country,
    postalCode:
      normalizePostcode(input?.postalCode) ||
      (country === 'AU' ? '2000' : '')
  };

  let areaState = AREA_STATE.STANDARD;
  let areaReason = 'default-standard';

  if (country !== 'HK') {
    const area =
      classifyArea(country, destination);

    areaState = area.state;
    areaReason = area.reason;

    if (area.state === AREA_STATE.RESTRICTED) {
      return {
        ok: true,
        available: false,
        reason: 'restricted-area',
        country,
        area: { state: area.state, reason: area.reason }
      };
    }
  }

  const groups = {};

  /* R39: festival cart / mixed cart (needs the cart's product ids; without them the cart is judged as ordinary) */
  let fc = { kind: 'normal' };

  if (country !== 'HK') {
    const ids = [];

    for (const id of (Array.isArray(input?.productIds) ? input.productIds : [])) ids.push(String(id));

    for (const key of ['regular', 'special', 'onDemand']) {
      for (const id of (Array.isArray(input?.groups?.[key]?.productIds) ? input.groups[key].productIds : [])) ids.push(String(id));
    }

    fc = classifyFestivalCart(Array.from(new Set(ids)).slice(0, 120).map(id => ({ product_id: id })));
  }

  if (fc.kind === 'mixed') {
    return {
      ok: true,
      available: true,
      version: VERSION,
      country,
      currency,
      commercialCurrency: 'USD',
      dutiesTaxesIncluded: true,
      previewFromCurrency: converted ? requestCurrency : null,
      area: { state: areaState, reason: areaReason },
      groups: {},
      rates: [],
      festival: {
        active: true,
        mixed: true,
        festival_id: fc.festival.festival_id,
        name: fc.festival.name,
        pool_count: fc.poolCount,
        other_count: fc.otherCount
      },
      notices: { rateChange: RATE_CHANGE_NOTICE }
    };
  }

  const merged = { amountMinor: 0, grams: 0, count: 0, airOnly: false };

  for (const key of ['regular', 'special', 'onDemand']) {
    const group =
      sanitizeQuoteGroup(input?.groups?.[key]);

    /* R27: the cart's air-only section is always air */
    if (group && key === 'special') {
      group.airOnly = true;
    }

    if (!group || group.count === 0) {
      continue;
    }

    if (converted) {
      const local =
        convertPreviewMinor(
          group.amountMinor,
          requestCurrency,
          currency
        );

      if (local === null) {
        continue;
      }

      group.amountMinor = local;
    }

    /* R39: a festival cart is ONE pool; the sections are added up */
    if (fc.kind === 'festival') {
      merged.amountMinor += group.amountMinor;
      merged.grams += group.grams;
      merged.count += group.count;
      merged.airOnly = merged.airOnly || group.airOnly === true;
      continue;
    }

    const processingDays =
      PROCESSING_DAYS[key];

    groups[key] =
      country === 'HK'
        ? quoteHKGroup({ group, processingDays })
        : quoteOverseasGroup({
            country,
            currency,
            destination,
            areaState,
            group,
            processingDays
          });

    groups[key].processing =
      quoteProcessingFor(key, country);
    /* R35: every group also carries both rules, so a cart with only air-only lines (either parent) can still describe itself */
    groups[key].processing.table = {
      regular: quoteProcessingFor('regular', country),
      onDemand: quoteProcessingFor('onDemand', country)
    };
  }

  if (fc.kind === 'festival' && merged.count > 0) {
    festivalCtx = fc.festival;

    try {
      groups.festival =
        quoteOverseasGroup({
          country,
          currency,
          destination,
          areaState,
          group: merged,
          processingDays: PROCESSING_DAYS.regular
        });

      groups.festival.processing =
        quoteProcessingFor('regular', country);
      groups.festival.processing.table = {
        regular: quoteProcessingFor('regular', country),
        onDemand: quoteProcessingFor('onDemand', country)
      };
    } finally {
      festivalCtx = null;
    }
  }

  return {
    ok: true,
    available: true,
    version: VERSION,
    country,
    currency,
    festival:
      fc.kind === 'festival'
        ? festivalPublic(fc.festival, { active: true, mixed: false, groupKey: 'festival' })
        : { active: false },
    commercialCurrency:
      country === 'HK' ? 'HKD' : 'USD',
    dutiesTaxesIncluded: true,
    previewFromCurrency:
      converted ? requestCurrency : null,
    fxApproximate:
      converted ||
      (country !== 'HK' && currency !== 'USD'),
    fxRateDate:
      converted ||
      (country !== 'HK' && currency !== 'USD')
        ? OVERSEAS_FX_ENGINE.rateDate
        : null,
    area: {
      state: areaState,
      reason: areaReason
    },
    groups,
    /* R35: both processing rules at the root, so the cart can describe air-only lines of either parent */
    processingTable: {
      regular: quoteProcessingFor('regular', country),
      onDemand: quoteProcessingFor('onDemand', country)
    },
    notices: { rateChange: RATE_CHANGE_NOTICE }
  };
}

async function handleQuote(request, env) {
  quoteExtraOrigins =
    String(env?.QUOTE_EXTRA_ORIGINS || '')
      .split(',')
      .map(value => value.trim())
      .filter(value => /^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(value));

  const origin =
    request.headers.get('Origin') || '';

  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: quoteCorsHeaders(origin)
    });
  }

  if (request.method !== 'POST') {
    return quoteResponse({ ok: false, error: 'method-not-allowed' }, 405, origin);
  }

  if (!isQuoteOriginAllowed(origin)) {
    return quoteResponse({ ok: false, error: 'origin-not-allowed' }, 403, origin);
  }

  if (quoteRateLimited(request)) {
    return quoteResponse({ ok: false, error: 'rate-limited' }, 429, origin);
  }

  /* R37: same product lists as checkout (cached 60 s; never blocks the quote) */
  try {
    await loadBundlePool(env);
  } catch (error) {
    /* the fallback lists stay */
  }

  const raw =
    await request.text();

  if (raw.length > QUOTE_LIMITS.maxBodyBytes) {
    return quoteResponse({ ok: false, error: 'body-too-large' }, 413, origin);
  }

  let input;

  try {
    input = JSON.parse(raw);
  } catch {
    return quoteResponse({ ok: false, error: 'invalid-json' }, 400, origin);
  }

  /* R39: the festival pool decides festival / mixed carts (never blocks the quote) */
  const quotePool =
    await loadFestivalPool(env, input?.country);

  let quote;

  festivalPoolNow = quotePool;

  try {
    quote =
      buildQuote(input);
  } finally {
    festivalPoolNow = null;
    festivalCtx = null;
  }

  return quoteResponse(
    quote,
    quote.ok === false ? 400 : 200,
    origin
  );
}

/*
R22 · GET /geo
Returns the visitor's country as seen by Cloudflare, for the
product page's "Ship to" default. Allow-listed origins only.
*/
function handleGeo(request, env) {
  quoteExtraOrigins =
    String(env?.QUOTE_EXTRA_ORIGINS || '')
      .split(',')
      .map(value => value.trim())
      .filter(value => /^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(value));

  const origin =
    request.headers.get('Origin') || '';

  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: quoteCorsHeaders(origin)
    });
  }

  const country =
    normalizeCountryCode(
      request.cf?.country ||
      getHeader(request, ['CF-IPCountry'])
    );

  return quoteResponse(
    {
      ok: true,
      country: /^[A-Z]{2}$/.test(country) ? country : ''
    },
    200,
    origin
  );
}

/*
============================================================
WORKER
============================================================
============================================================
*/

/*
R23 · ITEM PROBE (log only, no effect on rates)
Writes the field NAMES and any price / discount-like values of the
first items of each Carrier callback into the CARRIER_QUOTE_R19 log
line, so the pre-discount price field can be identified from one real
checkout with a bundle code applied. No customer data is logged.
*/
function probeItems(payload) {
  try {
    const out = {
      topKeys: Object.keys(payload || {}).filter(k => k !== 'destination' && k !== 'origin'),
      topDiscountLike: {},
      items: []
    };
    for (const k of Object.keys(payload || {})) {
      if (/discount|promo|coupon|code|subtotal|total/i.test(k)) {
        out.topDiscountLike[k] = JSON.stringify(payload[k]).slice(0, 200);
      }
    }
    const items = Array.isArray(payload?.items) ? payload.items.slice(0, 6) : [];
    for (const item of items) {
      const row = { keys: Object.keys(item || {}), values: {} };
      for (const k of Object.keys(item || {})) {
        if (/price|discount|compare|origin|amount|total|tax|promo|quantity|variant_id|product_id/i.test(k)) {
          row.values[k] = JSON.stringify(item[k]).slice(0, 240);
        }
      }
      out.items.push(row);
    }
    return out;
  } catch (e) {
    return { error: String(e && e.message || e) };
  }
}


/*
============================================================
R38 · MARKETS + ORDER-BY DATE (read-only)
============================================================
MARKETS is the one list of the store's Shopline markets. Paths and currencies were checked on the live store (sitemap + one page per market,
2026-11-17): no prefix = Hong Kong (HKD); /en-us/ USD; /en-ca/ CAD; /en-gb/ GBP; /en-au/ AUD; /en-sg/ SGD; /en-cn/ CNY (mainland China: a market of
the store, answered by the checkout's mainland rules, not by /quote). Other languages of a market sit under the same country suffix
(/fr-ca/, /es-us/, /ms-sg/, /zh-hans-cn-sg/ ...). The market is the LAST part of the first path segment.
front = the short code the theme's header uses (it says UK where Shopline and this worker say GB).
============================================================
*/
const MARKETS = {
  HK: { key: 'hk', front: 'HK', path: '/',        country: 'HK', currency: 'HKD', quoted: true,  languagePaths: ['/es/', '/zh-hant-tw/'] },
  US: { key: 'us', front: 'US', path: '/en-us/',  country: 'US', currency: 'USD', quoted: true,  languagePaths: ['/ar-us/', '/es-us/', '/zh-hant-tw-us/'] },
  CA: { key: 'ca', front: 'CA', path: '/en-ca/',  country: 'CA', currency: 'CAD', quoted: true,  languagePaths: ['/ar-ca/', '/fr-ca/', '/zh-hans-cn-ca/', '/zh-hant-tw-ca/'] },
  GB: { key: 'gb', front: 'UK', path: '/en-gb/',  country: 'GB', currency: 'GBP', quoted: true,  languagePaths: ['/pl-gb/'] },
  AU: { key: 'au', front: 'AU', path: '/en-au/',  country: 'AU', currency: 'AUD', quoted: true,  languagePaths: ['/ar-au/', '/zh-hant-tw-au/'] },
  SG: { key: 'sg', front: 'SG', path: '/en-sg/',  country: 'SG', currency: 'SGD', quoted: true,  languagePaths: ['/ms-sg/', '/vi-sg/', '/zh-hans-cn-sg/', '/zh-hant-tw-sg/'] },
  CN: { key: 'cn', front: 'CN', path: '/en-cn/',  country: 'CN', currency: 'CNY', quoted: false, languagePaths: ['/zh-hans-cn-cn/', '/zh-hant-tw-cn/'] }
};

function marketOfCountry(country) {
  return MARKETS[normalizeCountryCode(country)] || null;
}

/* "/fr-ca/cart" -> CA market. "/zh-hans-cn/" and "/zh-hant-tw/" are languages of the default (HK) market. No prefix = HK. */
function marketOfPath(pathname) {
  const seg = String(pathname || '').split('?')[0].split('#')[0].split('/')[1] || '';
  const s = seg.toLowerCase();

  if (!s || s.indexOf('-') < 0) {
    return { market: MARKETS.HK, matched: false };
  }

  const parts = s.split('-');
  const last = parts.pop();
  const rest = parts.join('-');
  const hit = Object.values(MARKETS).find(m => m.key === last && m.key !== 'hk');

  if (!hit || !/^[a-z]{2}(-[a-z]{4})?(-[a-z]{2})?$/.test(rest) || (last === 'cn' && rest === 'zh-hans')) {
    return { market: MARKETS.HK, matched: false };
  }

  return { market: hit, matched: true, language: rest };
}

function marketPublic(m) {
  return {
    market: m.key,
    front: m.front,
    path: m.path,
    country: m.country,
    currency: m.currency,
    quoted: m.quoted,
    languagePaths: m.languagePaths
  };
}

/* ---------- dates (UTC calendar days, written YYYY-MM-DD; "today" is the China calendar day) ---------- */
function parseYmd(text) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(text || ''));
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== text ? null : d;
}

function toYmd(d) {
  return d.toISOString().slice(0, 10);
}

function addCalendarDays(d, n) {
  const x = new Date(d.getTime());
  x.setUTCDate(x.getUTCDate() + n);
  return x;
}

function addBusinessDays(d, n) {
  let x = new Date(d.getTime());
  let left = n;

  while (left > 0) {
    x = addCalendarDays(x, 1);
    const w = x.getUTCDay();
    if (w !== 0 && w !== 6) left -= 1;
  }

  return x;
}

function addEtaDays(d, n, unit) {
  return unit === 'business' ? addBusinessDays(d, n) : addCalendarDays(d, n);
}

function mondayOf(d) {
  return addCalendarDays(d, -((d.getUTCDay() + 6) % 7));
}

const WEEKDAY_INDEX = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };

function chinaNow(nowMs) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: ORDER_CUTOFF.timeZone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date(nowMs));
  const get = type => parts.find(p => p.type === type)?.value || '00';
  return { ymd: `${get('year')}-${get('month')}-${get('day')}`, hhmm: `${get('hour')}:${get('minute')}` };
}

/* Which service answers a lane, per country. air = the air line (HK: door to door), stock = the regular sea line (HK: door to door),
   mto = made to order, then by air. US stock uses the slow Standard sea line, the one the cart quotes first. */
const DEADLINE_SERVICES = {
  HK: { air: 'space-vanta-door', stock: 'space-vanta-door', mto: 'space-vanta-door' },
  US: { air: 'space-vanta-us-air', stock: 'space-vanta-us-sea-standard', mto: 'space-vanta-us-air' },
  CA: { air: 'space-vanta-ca-air', stock: 'space-vanta-ca-sea', mto: 'space-vanta-ca-air' },
  GB: { air: 'space-vanta-gb-air', stock: 'space-vanta-gb-sea', mto: 'space-vanta-gb-air' },
  AU: { air: 'space-vanta-au-air', stock: 'space-vanta-au-sea', mto: 'space-vanta-au-air' },
  SG: { air: 'space-vanta-sg-air', stock: 'space-vanta-sg-sea', mto: 'space-vanta-sg-air' }
};

/* The day (China calendar) the parcel reaches the door for an order placed on that day, before 17:00 China time.
   processing counts in calendar days; transit in the unit the ETA table says (business days unless stated). */
function arrivalFor(orderDay, eta, processingMaxDays) {
  const unit = eta.unit || TRANSIT_UNIT_DEFAULT;
  const ready = addCalendarDays(orderDay, processingMaxDays);

  if (eta.basis !== 'departure') {
    return addEtaDays(ready, eta.maxDays, unit);
  }

  /* weekly sailing: ready by the cut-off weekday of a week -> sails on the named weekday of the FOLLOWING week */
  const cutIdx = WEEKDAY_INDEX[eta.cutoff];
  const sailIdx = WEEKDAY_INDEX[String(eta.departs || '').slice(0, 3)];

  if (eta.totalRange === true) {
    /* the range already counts from the order date (CA sea) */
    return addEtaDays(orderDay, eta.maxDays, unit);
  }

  let week = mondayOf(ready);
  if (ready.getTime() > addCalendarDays(week, cutIdx).getTime()) week = addCalendarDays(week, 7);

  const sails = addCalendarDays(week, 7 + sailIdx);
  return addEtaDays(sails, eta.maxDays, unit);
}

function buildDeadline(input, nowMs) {
  const country = normalizeCountryCode(input?.country || (input?.market ? MARKETS[normalizeCountryCode(input.market)]?.country : '') || '');
  const market = MARKETS[country];
  const table = DEADLINE_SERVICES[country];

  if (!market || !table) {
    return { ok: false, error: 'unsupported-country', country, supported: Object.keys(DEADLINE_SERVICES) };
  }

  const eventDay = parseYmd(String(input?.event || ''));
  if (!eventDay) {
    return { ok: false, error: 'bad-event-date', hint: 'event=YYYY-MM-DD' };
  }

  const now = chinaNow(nowMs);
  const today = parseYmd(parseYmd(String(input?.today || '')) ? input.today : now.ymd);
  const afterCutoff = now.hhmm >= ORDER_CUTOFF.time;

  const wanted = String(input?.lanes || 'air,stock,mto')
    .split(',').map(x => x.trim().toLowerCase()).filter(x => table[x]);

  const lanes = {};
  const typical = String(input?.basis || 'max').toLowerCase() === 'typical';

  for (const lane of (wanted.length ? wanted : ['air', 'stock', 'mto'])) {
    const serviceCode = table[lane];
    const etaTable = SHIPPING_ETA[serviceCode];
    if (!etaTable) continue;

    /* R39: basis=typical counts the transit at the middle of its range (default max, as before) */
    const eta = typical
      ? Object.assign({}, etaTable, { maxDays: Math.ceil((toNumber(etaTable.minDays, etaTable.maxDays) + etaTable.maxDays) / 2) })
      : etaTable;

    const processing = lane === 'mto'
      ? PROCESSING_DAYS.onDemand
      : quoteProcessingFor('regular', country).maxDays;

    /* latest order day: walk back from the event until the parcel would arrive on or before it */
    let orderBy = null;
    for (let back = 0; back <= 200; back += 1) {
      const day = addCalendarDays(eventDay, -back);
      if (arrivalFor(day, eta, processing).getTime() <= eventDay.getTime()) { orderBy = day; break; }
    }

    const startDay = afterCutoff && toYmd(today) === now.ymd ? addCalendarDays(today, 1) : today;
    const earliest = arrivalFor(startDay, eta, processing);
    const open = orderBy ? orderBy.getTime() >= startDay.getTime() : false;

    lanes[lane] = {
      service: serviceCode,
      basis: eta.basis,
      transit: { minDays: etaTable.minDays, maxDays: etaTable.maxDays, unit: etaTable.unit || TRANSIT_UNIT_DEFAULT, totalFromOrder: etaTable.totalRange === true },
      etaText: etaTable.minDays === etaTable.maxDays
        ? etaTable.maxDays + (etaTable.unit === 'calendar' ? ' days' : ' business days') + (etaTable.totalRange === true ? ' from order' : '')
        : etaTable.minDays + '-' + etaTable.maxDays + (etaTable.unit === 'calendar' ? ' days' : ' business days') + (etaTable.totalRange === true ? ' from order' : ''),
      basisUsed: typical ? 'typical' : 'max',
      processing: { maxDays: processing, unit: 'calendar' },
      orderBy: orderBy ? toYmd(orderBy) : null,
      orderByInstant: orderBy ? `${toYmd(orderBy)}T${ORDER_CUTOFF.time}:00+08:00` : null,
      daysLeft: orderBy ? Math.round((orderBy.getTime() - today.getTime()) / 86400000) : null,
      open,
      earliestArrivalIfOrderedNow: toYmd(earliest),
      arrivesInTime: earliest.getTime() <= eventDay.getTime()
    };
  }

  return {
    ok: true,
    version: VERSION,
    country,
    market: marketPublic(market),
    event: toYmd(eventDay),
    today: toYmd(today),
    cutoff: { ...ORDER_CUTOFF },
    lanes,
    assumptions: [
      'orderBy is a China calendar day: the order must be placed by the cut-off time on that day',
      'processing uses its maximum (calendar days); transit uses its maximum, in the unit shown (business days skip weekends only, not public holidays)',
      'weekly sailings (US, GB sea) follow the cut-off weekday and sailing weekday in the ETA table',
      'mto = made to order (ships within 7 days) then air; stock = the regular sea line (HK: door to door)'
    ]
  };
}

function marketApiOrigin(request, env) {
  quoteExtraOrigins = String(env?.QUOTE_EXTRA_ORIGINS || '')
    .split(',').map(value => value.trim()).filter(value => /^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(value));
  return request.headers.get('Origin') || '';
}

/* GET /markets · GET /market · GET|POST /deadline */
async function handleMarketApi(request, env, url) {
  const origin = marketApiOrigin(request, env);

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { ...quoteCorsHeaders(origin), 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' } });
  }

  /* browsers must come from the store; a call with no Origin header (service binding, curl) is fine: the answer is public */
  if (origin && !isQuoteOriginAllowed(origin)) {
    return quoteResponse({ ok: false, error: 'origin-not-allowed' }, 403, origin);
  }

  if (quoteRateLimited(request)) {
    return quoteResponse({ ok: false, error: 'rate-limited' }, 429, origin);
  }

  if (url.pathname === '/markets' && request.method === 'GET') {
    return quoteResponse({ ok: true, version: VERSION, markets: Object.values(MARKETS).map(marketPublic) }, 200, origin);
  }

  if (url.pathname === '/market' && request.method === 'GET') {
    const byCountry = marketOfCountry(url.searchParams.get('country'));
    const found = byCountry ? { market: byCountry, matched: true } : marketOfPath(url.searchParams.get('path') || '/');
    return quoteResponse({ ok: true, version: VERSION, matched: found.matched, language: found.language || null, ...marketPublic(found.market) }, 200, origin);
  }

  /* R39 · read-only self-check of the festival chain */
  if (url.pathname === '/festival' && request.method === 'GET') {
    const country = normalizeCountryCode(url.searchParams.get('country') || 'US');
    const pool = await loadFestivalPool(env, country);
    const cached = festivalPoolCache[country];
    const body = {
      ok: true,
      version: VERSION,
      switch: festivalEnabled(env),
      binding: !!env?.FESTIVAL,
      country,
      read: !!pool,
      ageSeconds: cached && cached.good ? Math.round((Date.now() - cached.good) / 1000) : null,
      lastError: festivalLastError || null,
      festivals: pool ? pool.festivals.map(f => festivalPublic(f, { priority: f.priority, event_date: f.event_date, window_end: f.window_end, productCount: f.productCount })) : [],
      counters: festivalStats
    };
    const ids = String(url.searchParams.get('items') || '').split(',').map(x => x.trim()).filter(Boolean).slice(0, 60);

    if (ids.length) {
      festivalPoolNow = pool;
      try {
        const fc = classifyFestivalCart(ids.map(id => ({ product_id: id })));
        body.classify = { kind: fc.kind, festival_id: fc.festival ? fc.festival.festival_id : null, poolCount: fc.poolCount || 0, otherCount: fc.otherCount || 0, reason: fc.reason || null };
      } finally {
        festivalPoolNow = null;
      }
    }

    return quoteResponse(body, 200, origin);
  }

  if (url.pathname === '/deadline' && (request.method === 'GET' || request.method === 'POST')) {
    let input = Object.fromEntries(url.searchParams.entries());

    if (request.method === 'POST') {
      const raw = await request.text();
      if (raw.length > QUOTE_LIMITS.maxBodyBytes) return quoteResponse({ ok: false, error: 'body-too-large' }, 413, origin);
      try { input = { ...input, ...JSON.parse(raw || '{}') }; } catch { return quoteResponse({ ok: false, error: 'invalid-json' }, 400, origin); }
      if (Array.isArray(input.lanes)) input.lanes = input.lanes.join(',');
    }

    if (!input.country && input.path) {
      input.country = marketOfPath(input.path).market.country;
    }

    const answer = buildDeadline(input, Date.now());
    return quoteResponse(answer, answer.ok ? 200 : 400, origin);
  }

  return quoteResponse({ ok: false, error: 'method-not-allowed' }, 405, origin);
}

export default {
  async fetch(
    request,
    env
  ) {
    const url =
      new URL(
        request.url
      );

    /*
    --------------------------------------------------------
    Health
    --------------------------------------------------------
    */

    if (
      request.method === 'GET' &&
      url.pathname === '/'
    ) {
      return jsonResponse({
        ok: true,

        service:
          'Space Vanta Shipping Intelligence',

        version:
          VERSION,

        festival: {
          switch: festivalEnabled(env),
          binding: !!env?.FESTIVAL
        }
      });
    }

    /*
    --------------------------------------------------------
    Carrier Service
    --------------------------------------------------------
    */

    /*
    --------------------------------------------------------
    Storefront quote (read-only, CORS allow-list)
    --------------------------------------------------------
    */

    if (
      url.pathname ===
      QUOTE_PATH
    ) {
      return handleQuote(
        request,
        env
      );
    }

    if (
      url.pathname ===
      GEO_PATH
    ) {
      return handleGeo(
        request,
        env
      );
    }

    /* R38: markets + order-by date (read-only) */
    if (
      url.pathname === '/markets' ||
      url.pathname === '/market' ||
      url.pathname === '/deadline' ||
      url.pathname === '/festival'
    ) {
      return handleMarketApi(request, env, url);
    }

    if (
      url.pathname !==
      CARRIER_PATH
    ) {
      return textResponse(
        'Not Found',
        404
      );
    }

    if (
      request.method !==
      'POST'
    ) {
      return textResponse(
        'Method Not Allowed',
        405
      );
    }

    /*
    --------------------------------------------------------
    Raw body
    --------------------------------------------------------
    */

    const rawBody =
      await request.text();

    /*
    --------------------------------------------------------
    Shop validation
    --------------------------------------------------------
    */

    const shopValidation =
      validateShop(
        request
      );

    if (
      !shopValidation.valid
    ) {
      console.log(
        JSON.stringify({
          version:
            VERSION,

          event:
            'CARRIER_SHOP_VALIDATION_FAILED',

          shopId:
            shopValidation.shopId,

          shopDomain:
            shopValidation.shopDomain,

          shopIdValid:
            shopValidation.shopIdValid,

          domainValid:
            shopValidation.domainValid
        })
      );

      return jsonResponse(
        {
          rates: []
        },
        401
      );
    }

    /*
    --------------------------------------------------------
    HMAC
    --------------------------------------------------------
    */

    const hmacResult =
      await verifyHmac(
        request,
        rawBody,
        env.SHOPLINE_APP_SECRET
      );

    if (
      !hmacResult.verified
    ) {
      console.log(
        JSON.stringify({
          version:
            VERSION,

          event:
            'CARRIER_HMAC_FAILED',

          reason:
            hmacResult.reason,

          timestamp:
            hmacResult.timestamp ||
            ''
        })
      );

      return jsonResponse(
        {
          rates: []
        },
        401
      );
    }

    /*
    --------------------------------------------------------
    Parse payload
    --------------------------------------------------------
    */

    let payload;

    try {
      payload =
        JSON.parse(
          rawBody
        );
    } catch (
      error
    ) {
      console.log(
        JSON.stringify({
          version:
            VERSION,

          event:
            'CARRIER_PAYLOAD_PARSE_FAILED'
        })
      );

      return jsonResponse(
        {
          rates: []
        },
        400
      );
    }

    /*
    --------------------------------------------------------
    Calculate
    --------------------------------------------------------
    */

    /* R33 · pull the shipping-choice markers out of the order */
    shipChoice = { active: false };

    if (Array.isArray(payload?.items)) {
      const kept = [];

      for (const it of payload.items) {
        const kind = SHIP_MARKER_PRODUCTS[String(it?.product_id ?? '')];

        if (kind) {
          shipChoice[kind] = true;
          shipChoice.active = true;
        } else {
          kept.push(it);
        }
      }

      payload.items = kept;
    }

    /* R31 PROBE · which fields reach us that could carry a cart-side shipping choice (keys only + short values) */
    try {
      const short = v => (v === undefined ? null : JSON.stringify(v).slice(0, 300));
      console.log(JSON.stringify({
        version: VERSION,
        event: 'CARRIER_PROBE_R31',
        topKeys: Object.keys(payload || {}),
        itemKeys: Array.isArray(payload?.items) && payload.items[0] ? Object.keys(payload.items[0]) : [],
        propertyInfoList: short(payload?.propertyInfoList),
        itemProps: (Array.isArray(payload?.items) ? payload.items : []).slice(0, 6).map(it => short(it?.propertyInfoList || it?.properties || it?.property_info_list)),
        note: short(payload?.note),
        attributes: short(payload?.attributes || payload?.cart_attributes)
      }));
    } catch (e) { /* diagnostics only */ }

    /* R39: read the festival pool first, then set every per-request value without another await before calculating */
    const festivalPoolForRequest =
      await loadFestivalPool(
        env,
        payload?.destination?.country || payload?.destination?.country_code
      );

    bundlePoolProductIds =
      await loadBundlePool(env);

    festivalPoolNow = festivalPoolForRequest;

    bundleRequestCurrency =
      normalizeUpper(
        payload?.currency || ''
      );

    let calculation;

    try {
      calculation =
        calculateRates(
          payload
        );
    } finally {
      festivalPoolNow = null;
      festivalCtx = null;
    }

    /*
    --------------------------------------------------------
    FINAL RESPONSE
    --------------------------------------------------------
    IMPORTANT:
    Keep exact R9-B / R12 response contract.
    --------------------------------------------------------
    */

    /*
    R26: tell the shopper which part of the order is a Bundle.
    Only when a bundle discount really applied (add-back > 0);
    text only, the rate contract is unchanged.
    */
    let groupNote = '';

    const isRemote =
      calculation && calculation.areaState === AREA_STATE.REMOTE;

    try {
      if (bundleAddBack.items > 0) {
        let bun = 0;
        let ind = 0;

        for (const it of (Array.isArray(payload?.items) ? payload.items : [])) {
          const q = Math.max(1, Math.round(toNumber(it?.quantity, 1)));
          if (bundleAddBack.productIds && bundleAddBack.productIds.has(String(it?.product_id ?? ''))) bun += q;
          else ind += q;
        }

        groupNote =
          ' · ' + (ind > 0 ? 'Individual ' + ind + ' · ' : '') + 'Bundle ' + bun;
      }
    } catch (e) {
      groupNote = '';
    }

    if (isRemote) {
      groupNote += ' · ' + REMOTE_NOTICE;
    }

    /* R35: rates are not fixed */
    groupNote += ' · ' + RATE_CHANGE_NOTICE;

    const responseBody = {
      rates:
        Array.isArray(calculation.rates) && groupNote
          ? calculation.rates.map(r =>
              r && typeof r.description === 'string'
                ? Object.assign({}, r, { description: r.description + groupNote })
                : r
            )
          : calculation.rates
    };

    /*
    --------------------------------------------------------
    Diagnostic
    --------------------------------------------------------
    */

    console.log(
      JSON.stringify({
        version:
          VERSION,

        event:
          'CARRIER_QUOTE_R19',

        market:
          calculation.market,

        currency:
          calculation.currency,

        locale:
          payload?.locale ||
          '',

        itemCount:
          Array.isArray(
            payload?.items
          )
            ? payload.items.length
            : 0,

        weightGrams:
          calculation.weightGrams,

        weightKg:
          calculation.weightKg,

        billableKg:
          calculation.billableKg,

        orderAmountMinor:
          calculation.orderAmountMinor,

        orderAmountMajor:
          calculation.orderAmountMajor,

        amountSource:
          calculation.amountSource ||
          'sum(item.price)',

        areaState:
          calculation.areaState ||
          '',

        areaReason:
          calculation.areaReason ||
          '',

        commercialCurrency:
          calculation.commercialCurrency ||
          '',

        commercialAmountAvailable:
          calculation
            .commercialAmountAvailable ??
          null,

        commercialAmountUsdMinor:
          calculation
            .commercialAmountUsdMinor ??
          null,

        checkoutCurrency:
          calculation.checkoutCurrency ||
          payload?.currency ||
          '',

        checkoutAmountMinor:
          calculation.checkoutAmountMinor ??
          null,

        hmacMethod:
          hmacResult.method,

        responseRateCount:
          responseBody.rates.length,

        responseRates:
          responseBody.rates,

        responseBodyLength:
          JSON.stringify(
            responseBody
          ).length,

        serviceTrace:
          calculation.trace,

        itemProbe:
          probeItems(payload),

        bundleAddBack: {
          items: bundleAddBack.items,
          addedMinor: bundleAddBack.addedMinor
        },

        bundlePoolSize:
          bundlePoolProductIds.size,

        festival:
          calculation.festival || null
      })
    );

    /*
    --------------------------------------------------------
    Return exact SHOPLINE contract
    --------------------------------------------------------
    */

    return jsonResponse(
      responseBody,
      200
    );
  }
};
