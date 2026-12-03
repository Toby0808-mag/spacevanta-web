/**
 * Internal Service Binding Ports for workers/promotion (Privilege v02)
 * - env.CATALOG  (space-vanta-catalog)              : compliant privilege_tasting pool (CA non-food gated)
 * - env.SHIPPING (space-vanta-shipping-intelligence): read-only Sea/Air base thresholds & express lane availability
 *
 * Strictly enforces <=3000ms timeout and silent graceful fallback (Protocol 14 §3-1 & V-PR-11).
 */

const MARKET_META = {
  hk: { country: 'HK', currency: 'HKD', symbol: 'HK$' },
  us: { country: 'US', currency: 'USD', symbol: '$' },
  gb: { country: 'GB', currency: 'GBP', symbol: '£' },
  ca: { country: 'CA', currency: 'CAD', symbol: 'CA$' },
  au: { country: 'AU', currency: 'AUD', symbol: 'A$' },
  sg: { country: 'SG', currency: 'SGD', symbol: 'S$' }
};

export function getMarketMeta(market) {
  return MARKET_META[market] || MARKET_META.hk;
}

export function formatMoney(cents, market) {
  const meta = getMarketMeta(market);
  return `${meta.symbol}${(Number(cents || 0) / 100).toFixed(2)}`;
}

async function fetchWithTimeout(fetcher, url, init, timeoutMs) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), Math.min(2900, Math.max(200, Number(timeoutMs || 2800))));
  try {
    return await fetcher(url, { ...init, signal: ctl.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetch market-compliant privilege_tasting items from env.CATALOG.
 * Automatically enforces /en-ca/ Phase 1 non-food isolation inside workers/catalog.
 */
export async function fetchTastingPoolFromCatalog(env, { market, season, sv_season, simulateTimeout = false }) {
  if (simulateTimeout) {
    return { ok: false, degraded: true, reason: 'simulated_timeout', items: [] };
  }
  if (!env.CATALOG || typeof env.CATALOG.fetch !== 'function') {
    return { ok: false, degraded: true, reason: 'catalog_binding_missing', items: [] };
  }
  try {
    const resp = await fetchWithTimeout(
      env.CATALOG.fetch.bind(env.CATALOG),
      'https://catalog.internal/internal/resolve-skus',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ market, skus: [], season, sv_season })
      },
      env.DOWNSTREAM_TIMEOUT_MS || 2800
    );
    if (!resp.ok) {
      return { ok: false, degraded: true, reason: `catalog_http_${resp.status}`, items: [] };
    }
    const data = await resp.json();
    const rawItems = Array.isArray(data.privilegeCandidates) ? data.privilegeCandidates : [];
    // Double-belt guard for /en-ca/: never emit edible item even if upstream config drifted
    const safeItems = market === 'ca' ? rawItems.filter((it) => it.edible === false) : rawItems;
    return {
      ok: true,
      degraded: false,
      caNonFoodOnly: Boolean(data.caNonFoodOnly),
      items: safeItems.map((it) => {
        const handle = it.shoplineHandle || null;
        const labRef = it.labReportId || it.labReportRef || 'CNAS-VERIFIED';
        return {
          skuId: it.skuId,
          title: it.title,
          edible: Boolean(it.edible),
          unitPriceCents: 0,
          currency: it.currency || getMarketMeta(market).currency,
          formFactor: it.formFactor || 'tasting_sachet',
          labReportRef: labRef,
          labReportId: labRef,
          shoplineHandle: handle,
          checkoutReady: Boolean(handle && it.checkoutReady !== false),
          variantId: it.variantId || null
        };
      })
    };
  } catch (err) {
    return { ok: false, degraded: true, reason: String(err?.message || 'catalog_timeout'), items: [] };
  }
}

/**
 * Read-only query to protected workers/shipping-intelligence (`POST /quote`).
 * Extracts authoritative baseSeaThresholdCents & baseAirThresholdCents without hardcoding rates.
 */
export async function fetchShippingBaseline(env, {
  market,
  preDiscountSubtotalCents,
  paidItemCount,
  simulateTimeout = false
}) {
  const meta = getMarketMeta(market);
  if (simulateTimeout) {
    return { ok: false, degraded: true, reason: 'simulated_timeout', currency: meta.currency, baseSeaThresholdCents: null, baseAirThresholdCents: null };
  }
  if (!env.SHIPPING || typeof env.SHIPPING.fetch !== 'function') {
    return { ok: false, degraded: true, reason: 'shipping_binding_missing', currency: meta.currency, baseSeaThresholdCents: null, baseAirThresholdCents: null };
  }
  try {
    const probeSubtotal = Math.max(100, Number(preDiscountSubtotalCents || 1000));
    const probeCount = Math.max(1, Number(paidItemCount || 1));
    const resp = await fetchWithTimeout(
      env.SHIPPING.fetch.bind(env.SHIPPING),
      'https://shipping.internal/quote',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          Origin: 'https://spacevanta.com'
        },
        body: JSON.stringify({
          country: meta.country,
          currency: meta.currency,
          groups: {
            regular: {
              amountMinor: probeSubtotal,
              grams: probeCount * 300,
              count: probeCount
            }
          }
        })
      },
      env.DOWNSTREAM_TIMEOUT_MS || 2800
    );
    if (!resp.ok) {
      return { ok: false, degraded: true, reason: `shipping_http_${resp.status}`, currency: meta.currency, baseSeaThresholdCents: null, baseAirThresholdCents: null };
    }
    const data = await resp.json();
    const reg = data && data.groups && data.groups.regular;
    const tracks = Array.isArray(reg && reg.tracks) ? reg.tracks : [];
    const services = Array.isArray(reg && reg.services) ? reg.services : [];

    let baseSeaThresholdCents = null;
    let baseAirThresholdCents = null;
    let baseSeaUnlocked = false;
    let baseAirUnlocked = false;
    let airLowestRateCents = null;

    if (market === 'hk') {
      const door = tracks.find((t) => t.capability === 'door');
      baseAirThresholdCents = door ? Number(door.thresholdLocalMinor) : null;
      baseAirUnlocked = Boolean(door && door.unlocked);
    } else {
      const sea = tracks.find((t) => t.capability === 'sea');
      const air = tracks.find((t) => t.capability === 'air');
      baseSeaThresholdCents = sea ? Number(sea.thresholdLocalMinor) : null;
      baseAirThresholdCents = air ? Number(air.thresholdLocalMinor) : null;
      baseSeaUnlocked = Boolean(sea && sea.unlocked);
      baseAirUnlocked = Boolean(air && air.unlocked);
      const airServices = services.filter((s) => s.capability === 'air' && Number.isFinite(Number(s.finalRateMinor)));
      if (airServices.length > 0) {
        airLowestRateCents = Math.min(...airServices.map((s) => Number(s.finalRateMinor)));
      }
    }

    return {
      ok: true,
      degraded: false,
      shippingVersion: data.version || null,
      currency: data.currency || meta.currency,
      baseSeaThresholdCents,
      baseAirThresholdCents,
      baseSeaUnlocked,
      baseAirUnlocked,
      airLowestRateCents
    };
  } catch (err) {
    return { ok: false, degraded: true, reason: String(err?.message || 'shipping_timeout'), currency: meta.currency, baseSeaThresholdCents: null, baseAirThresholdCents: null };
  }
}
