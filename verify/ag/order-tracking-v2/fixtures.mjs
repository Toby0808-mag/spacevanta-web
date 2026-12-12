const placedAt = '2026-12-10T14:20:00Z';
const updatedAt = '2026-12-11T09:00:00Z';
const item = (title, unitDisplay, isPrivilegeCompanion = false) =>
  ({ title, qty: 1, unitDisplay, isPrivilegeCompanion });
const tumbler = item('Insulated Tumbler – 480ml', '$28.00');
const companion = item('Privilege Companion', '$0.00', true);

const node = (code, at, location, synced = true) => ({ code, at, location, synced });
const sea = [
  node('HANDED_TO_CARRIER', '2026-12-11T01:15:00Z', 'affiliated Dongguan hub'),
  node('ORIGIN_HUB_ARRIVED', '2026-12-11T04:40:00Z', 'Origin port'),
  node('DEPARTED_ORIGIN', '2026-12-11T16:35:00Z', 'Origin port'),
  node('DEST_HUB_ARRIVED', '2026-12-23T18:00:00Z', 'Unpublished port', false),
];
const air = [
  node('HANDED_TO_CARRIER', '2026-12-11T02:00:00Z', 'affiliated Dongguan hub'),
  node('ORIGIN_HUB_ARRIVED', '2026-12-11T06:15:00Z', 'Origin airport'),
  node('DEPARTED_ORIGIN', '2026-12-11T11:45:00Z', 'Origin airport'),
  node('DEST_HUB_ARRIVED', '2026-12-11T21:05:00Z', 'Destination airport'),
  node('CUSTOMS_CLEARED', '2026-12-12T02:15:00Z', 'Unpublished customs', false),
  node('OUT_FOR_DELIVERY', null, 'Unpublished delivery', false),
];
const inDelivery = [
  ...sea,
  node('CUSTOMS_CLEARED', '2026-12-12T02:15:00Z', 'Destination customs'),
  node('OUT_FOR_DELIVERY', '2026-12-12T07:00:00Z', null),
  node('ARRIVED', '2026-12-12T10:00:00Z', null),
];

function parcel(lane, overrides = {}) {
  return {
    parcelId: 'PARCEL-A', label: 'Parcel A', lane, dutiesPaid: true, stageCode: null,
    exceptionNote: null, hubLabel: 'affiliated Dongguan hub', carrierName: 'Example Carrier',
    trackingSynced: true, trackingNumber: 'DEMO-•••482', trackingUrl: 'https://example.com/',
    etaWindow: 'Dec 16–19', items: [tumbler], carrierEvents: [],
    milestones: lane === 'DDP_AIR' ? air : sea,
    ...overrides,
  };
}

function job(overrides = {}) {
  return {
    jobId: 'DEMO-MTO-001', track: 'TRACK_A_7DAY', title: 'Studio Counter Mat',
    sku: 'DEMO-COUNTER-MAT-MTO', thumbnailKey: 'mto-card-p504-4000k',
    finish: 'Satin graphite', engravingText: 'STUDIO SAMPLE', stageCode: 'FABRICATION',
    stageLabel: 'Studio Fabrication', dispatchLabel: '7-Day Dispatch', updatedAt, linkedParcelId: null,
    ...overrides,
  };
}

function found(orderNumber, market, shippingMode, parcels, mtoJobs = [], fulfillmentMode = 'STANDARD') {
  return {
    ok: true, code: 'FOUND',
    order: {
      orderNumber, market, currency: { us: 'USD', gb: 'GBP', ca: 'CAD' }[market], placedAt,
      destinationSummary: { us: 'Seattle, WA · 98•••', gb: 'London · SW1•••', ca: 'Vancouver, BC · V6B •••' }[market],
      shippingMode, fulfillmentMode,
      combineNonAirNotice: fulfillmentMode === 'COMBINE_NON_AIR'
        ? 'Standard items reserved at our affiliated Dongguan hub until MTO dispatch.' : null,
    },
    mtoJobs, parcels, supportContext: { orderNumber, summary: null },
  };
}

const newParcel = parcel('DDP_SEA', {
  stageCode: 'INTL_LINEHAUL', etaWindow: null, trackingSynced: false,
  milestones: [...sea, ...air].map(entry => ({ ...entry, synced: false })),
  carrierEvents: [{ code: 'ARRIVED', at: null, location: 'Unpublished delivery', detail: 'Unpublished delivery' }],
});

export const scenarios = {
  sea: {
    label: '1 · Pure Sea DDP', market: 'us', orderNumber: '#SV10481',
    payload: found('#SV10481', 'us', 'SEA_ONLY', [parcel('DDP_SEA')]),
  },
  air: {
    label: '2 · Pure Air DDP', market: 'us', orderNumber: '#SV10482',
    payload: found('#SV10482', 'us', 'AIR_ONLY', [parcel('DDP_AIR')]),
  },
  split: {
    label: '3 · Air + Sea split', market: 'us', orderNumber: '#SV10483',
    payload: found('#SV10483', 'us', 'SPLIT_MULTI_LANE', [
      parcel('DDP_AIR', { label: 'Parcel A · Air-only' }),
      parcel('DDP_SEA', {
        parcelId: 'PARCEL-B', label: 'Parcel B · Sea Bundle', milestones: inDelivery,
        trackingNumber: 'DEMO-•••519', items: [item('Tabletop Object Set', '$48.00'), companion],
      }),
    ], [], 'SPLIT_PARCELS'),
  },
  'track-a': {
    label: '4 · Track A / GB', market: 'gb', orderNumber: '#SV10484',
    payload: found('#SV10484', 'gb', null, [], [job()], 'MTO_ONLY'),
  },
  'track-b': {
    label: '5 · Wall Niche + Combined / CA', market: 'ca', orderNumber: '#SV10485',
    payload: found('#SV10485', 'ca', 'COMBINED_SEA', [parcel('DDP_SEA', {
      label: 'Parcel A · Combined', stageCode: null, trackingSynced: false, milestones: [], etaWindow: null,
      items: [item('Tabletop Object Set', 'C$48.00'), item('Display Tray', 'CA$24.00'), companion,
        { ...item('Unpublished food item', '$12.00'), isFood: true }],
    })], [job({
      jobId: 'DEMO-MTO-002', title: 'Wall Niche Display Cabinet', sku: 'DEMO-WN-BESPOKE',
      track: 'TRACK_B_BESPOKE_72H', thumbnailKey: 'sv-mto-wall-niche-card-1x1',
      finish: 'Matte gunmetal', engravingText: '', stageCode: 'RESEARCH_72H', linkedParcelId: 'PARCEL-A',
      stageLabel: 'Up to 3 business days (72h) Research Processing Days', dispatchLabel: null,
    })], 'COMBINE_NON_AIR'),
  },
  'new-order': {
    label: '6 · Just ordered / US', market: 'us', orderNumber: '#SV10486',
    payload: found('#SV10486', 'us', 'SEA_ONLY', [newParcel]),
  },
};

export function outcomePayload(scenario, outcome) {
  if (outcome === 'queued') return { ok: true, code: 'QUEUED_SYNC' };
  const payload = scenarios[scenario].payload;
  if (outcome !== 'exception' || scenario !== 'new-order') return payload;
  return { ...payload, parcels: [{ ...newParcel, stageCode: 'EXCEPTION', exceptionNote: null }] };
}
