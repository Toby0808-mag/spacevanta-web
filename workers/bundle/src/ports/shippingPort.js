/**
 * ShippingPort — Read-Only Service Binding Client for workers/shipping-intelligence (env.SHIPPING)
 * Aligned with L5_worker_bundle_v02.md §4:
 *  - ALWAYS passes pre-discount paid subtotal (S_pre) to /quote (NEVER post-discount S_final).
 *  - ZERO hardcoded shipping thresholds ($55 / $130 / £45) inside workers/bundle.
 *  - US-only Air Co-Pay & free-air gap isolation (strictly null in gb/ca/hk).
 *  - UK > £135 (13500 pence post-discount) gentle non-blocking customs warning.
 */

const MARKET_TO_COUNTRY = {
  hk: { country: 'HK', currency: 'HKD', symbol: 'HK$' },
  us: { country: 'US', currency: 'USD', symbol: '$' },
  gb: { country: 'GB', currency: 'GBP', symbol: '£' },
  ca: { country: 'CA', currency: 'CAD', symbol: 'CA$' },
  au: { country: 'AU', currency: 'AUD', symbol: 'A$' },
  sg: { country: 'SG', currency: 'SGD', symbol: 'S$' }
};

export function formatMoney(cents, market) {
  const info = MARKET_TO_COUNTRY[market] || MARKET_TO_COUNTRY.hk;
  const amount = (Number(cents || 0) / 100).toFixed(2);
  return `${info.symbol}${amount}`;
}

/**
 * Query read-only shipping eligibility from protected shipping-intelligence worker.
 */
export async function evaluateShippingContext(env, {
  market,
  preDiscountSubtotalCents,
  finalBundleTotalCents,
  paidCount,
  estimatedGrams,
  ukZeroVatRatio
}) {
  const info = MARKET_TO_COUNTRY[market] || MARKET_TO_COUNTRY.hk;
  const ukCustomsOver135Warning =
    market === 'gb' && Number(finalBundleTotalCents) > 13500
      ? 'Gentle customs note: your discounted routine box exceeds £135. Splitting into two smaller boxes keeps 0% UK import customs duty.'
      : null;

  const fallback = {
    source: 'degraded_fallback',
    currency: info.currency,
    evaluatedPreDiscountCents: preDiscountSubtotalCents,
    seaFreeQualified: false,
    airFreeQualified: false,
    usAirFreeGapFormatted: null,
    usAirUpgradeHint: null,
    oneParcelNote: 'Consolidated DDP Parcel · duties & taxes verified at checkout.',
    ukCustomsOver135Warning,
    ukZeroVatRatio: market === 'gb' ? ukZeroVatRatio : null
  };

  if (!env.SHIPPING || typeof env.SHIPPING.fetch !== 'function' || paidCount <= 0) {
    return fallback;
  }

  try {
    const resp = await env.SHIPPING.fetch('https://shipping.internal/quote', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Origin: 'https://spacevanta.com'
      },
      body: JSON.stringify({
        country: info.country,
        currency: info.currency,
        groups: {
          regular: {
            amountMinor: Number(preDiscountSubtotalCents),
            grams: Math.max(250, Number(estimatedGrams || paidCount * 300)),
            count: Number(paidCount)
          }
        }
      })
    });

    if (!resp.ok) return fallback;
    const data = await resp.json();
    const reg = data && data.groups && data.groups.regular;
    const tracks = Array.isArray(reg && reg.tracks) ? reg.tracks : [];

    let seaFreeQualified = false;
    let airFreeQualified = false;
    let usAirFreeGapFormatted = null;
    let usAirUpgradeHint = null;

    if (market === 'hk') {
      const door = tracks.find((t) => t.capability === 'door');
      const pickup = tracks.find((t) => t.capability === 'pickup');
      seaFreeQualified = Boolean((door && door.unlocked) || (pickup && pickup.unlocked));
      airFreeQualified = Boolean(door && door.unlocked);
    } else {
      const seaTrack = tracks.find((t) => t.capability === 'sea');
      const airTrack = tracks.find((t) => t.capability === 'air');
      seaFreeQualified = Boolean(seaTrack && seaTrack.unlocked);
      airFreeQualified = Boolean(airTrack && airTrack.unlocked);

      // Strict US-only Air Co-Pay isolation (gb / ca / hk strictly null)
      if (market === 'us' && airTrack) {
        if (!airTrack.unlocked && Number(airTrack.remainingLocalMinor) > 0) {
          usAirFreeGapFormatted = formatMoney(airTrack.remainingLocalMinor, 'us');
          usAirUpgradeHint = `Add ${usAirFreeGapFormatted} (pre-discount) to unlock complimentary US Air (first ${airTrack.includedWeightKg || 2.5} kg included).`;
        } else if (airTrack.unlocked) {
          usAirFreeGapFormatted = '$0.00';
          usAirUpgradeHint = 'US Air complimentary threshold unlocked.';
        }
      }
    }

    const oneParcelNote = data.dutiesTaxesIncluded
      ? `Consolidated DDP Parcel (${info.country}) · pre-discount subtotal ${formatMoney(preDiscountSubtotalCents, market)} evaluated for shipping thresholds.`
      : `Consolidated DDP Parcel dispatch to ${info.country}.`;

    return {
      source: 'shipping_intelligence_live',
      shippingVersion: data.version || null,
      currency: data.currency || info.currency,
      evaluatedPreDiscountCents: Number(preDiscountSubtotalCents),
      seaFreeQualified,
      airFreeQualified,
      usAirFreeGapFormatted: market === 'us' ? usAirFreeGapFormatted : null,
      usAirUpgradeHint: market === 'us' ? usAirUpgradeHint : null,
      oneParcelNote,
      ukCustomsOver135Warning,
      ukZeroVatRatio: market === 'gb' ? ukZeroVatRatio : null
    };
  } catch {
    return fallback;
  }
}
