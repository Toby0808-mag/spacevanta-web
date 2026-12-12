import { scenarios } from './fixtures.mjs';

const created = '2026-12-10T14:20:00Z';
const updated = '2026-12-11T06:00:00Z';
const reply = '2026-12-13T14:20:00Z';
const hold = '2026-12-13T06:00:00Z';

const proposal = {
  id: 1, title: 'Display cabinet', qty: 1, url: null, images: [], funcs: ['Display and storage'],
  materials: 'Warm oak finish', accepted: false, alt: false, priceMinor: 2800,
};
const options = [
  { id: 'sea', label: 'Sea DDP', priceMinor: 1000, eta: 'Dec 28–Jan 4' },
  { id: 'air', label: 'Air DDP', priceMinor: 1900, eta: 'Dec 16–19' },
];

function sample(code, kind, status, stageGroup, summaryText, public_note, allowedActions, linkedOrder = null) {
  const request = {
    code, kind, status, stageGroup, market: 'us', currency: 'USD', emailMasked: 'f***@example.test',
    summaryText, items: [], shipOptions: [], shipChoice: null, holdUntil: null, payUrl: null, updatedAt: updated,
  };
  return {
    ok: true, code, kind, status, market: 'US', currency: request.currency, email: request.emailMasked,
    summary: summaryText, created_at: created, updated_at: updated, hold_hours: 48, hold_until: null,
    archived_at: null, reopen_until: null, reason: '', items: [], pay_url: '', ship_options: [], ship_choice: '',
    more_left: false, reply_by: reply, order_name: linkedOrder?.order.orderNumber || '', tracking: null,
    request, allowedActions, events: [{ at: updated, status, public_note }], linkedOrder,
  };
}

const { order, parcels, supportContext } = scenarios.sea.payload;
const linkedOrder = {
  order, parcels, supportContext,
  mtoJobs: [{ ...scenarios['track-a'].payload.mtoJobs[0], linkedParcelId: parcels[0].parcelId }],
};
const decision = sample('SV-RQ01-DEMO', 'customize', 'list_sent', 'AWAITING_DECISION', 'Cabinet customization proposal',
  'Your studio proposal is ready to review.', ['confirm', 'ship', 'more', 'cancel']);
decision.hold_until = hold;
decision.more_left = true;
decision.request.holdUntil = hold;
decision.request.items = [proposal];
decision.request.shipOptions = options;
const { priceMinor, url, ...common } = proposal;
decision.items = [{ ...common, url: url || '', image: '', price_minor: priceMinor }];
decision.ship_options = options.map(({ priceMinor: minor, ...item }) => ({ ...item, price_minor: minor }));

export const requestFixtures = {
  decision,
  research: sample('SV-RQ02-DEMO', 'new', 'researching', 'RESEARCHING', 'Wall Niche sourcing request',
    'The studio is reviewing non-food materials and dimensions.', ['cancel']),
  declined: sample('SV-RQ03-DEMO', 'customize', 'declined', 'CLOSED_CANCELLED', 'Custom cabinet request',
    'The studio closed this request.', []),
  linked: sample('SV-RQ04-DEMO', 'customize', 'processing', 'ORDER_PROCESSING', 'Cabinet customization order',
    'Payment has been verified and the order now has published fulfillment data.', [], linkedOrder),
};
