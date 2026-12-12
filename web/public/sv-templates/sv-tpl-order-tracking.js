(() => {
  'use strict';

  const adapter = globalThis.SVOrderTrackingAdapter;
  const requestStages = {
    SUBMITTED: 'Request received', RESEARCHING: 'Research in progress',
    AWAITING_DECISION: 'Proposal awaiting your decision', CONFIRMED_UNPAID: 'Confirmed · payment pending',
    ORDER_PROCESSING: 'Order processing', CLOSED_CANCELLED: 'Request closed',
  };
  const terminalRequests = new Set(['declined', 'declined_by_user', 'cancelled', 'closed', 'paid', 'processing', 'dispatched']);
  const actionLabels = {
    confirm: 'Confirm selection', ship: 'Save shipping choice', more: 'Request more options',
    cancel: 'Cancel request', decline: 'Decline request', reopen: 'Reopen request',
  };
  const routes = { us: 'en-us', gb: 'en-gb', ca: 'en-ca' };
  const currencies = { us: 'USD', gb: 'GBP', ca: 'CAD' };
  const orderPattern = /^#?[a-z0-9][a-z0-9-]{0,63}$/i;
  const brand = /\b(Space Vanta|SpaceVanta|Routine Saving|Lab-Verified|Privilege|Bundle|Season|Scene|MTO)\b/g;
  const searchStatus = {
    QUEUED_SYNC: ['Your order is syncing', 'Your order was recently placed. Tracking will appear once the first fulfillment updates are available.'],
    TIMEOUT: ['Tracking took too long to respond', 'Try again, or share a prefilled status summary with customer care.'],
    NOT_FOUND: ['We couldn’t verify this order', 'Check the order number and verification detail from checkout, then try again.'],
    RATE_LIMITED: ['Please wait before trying again', 'Tracking has received too many requests. Try again later or contact customer care.'],
    UNAVAILABLE: ['Tracking is temporarily unavailable', 'Try again or contact customer care for an update.'],
    INVALID_REQUEST: ['Check your lookup details', 'Review the details and try again.'],
    UNSUPPORTED_MEDIA: ['Tracking could not complete the lookup', 'Try again later or contact customer care.'],
    CONFLICT: ['This request has changed', 'Review the refreshed request before choosing another action.'],
    INVALID_CODE: ['Check the request code', 'Enter up to 12 comma-separated codes in the format SV-XXXX-XXXX.'],
    REQUEST_MISSING: ['We couldn’t find this request', 'Check the request code and try again.'],
    ACTION_REFRESH: ['Update received', 'Reload the request to check its current status before submitting another action.'],
  };
  const shippingModes = {
    SEA_ONLY: 'Sea DDP', AIR_ONLY: 'Air DDP', COMBINED_SEA: 'Combined Sea DDP',
    COMBINED_AIR: 'Combined Air DDP', SPLIT_MULTI_LANE: 'Split Air + Sea DDP',
  };
  const orderLanes = {
    SEA_ONLY: 'DDP_SEA', AIR_ONLY: 'DDP_AIR', COMBINED_SEA: 'DDP_SEA', COMBINED_AIR: 'DDP_AIR',
  };
  const commonMilestones = {
    ORDER_PLACED: 'Order Placed', HANDED_TO_CARRIER: 'Handed to Carrier', CUSTOMS_CLEARED: 'Customs Cleared',
    OUT_FOR_DELIVERY: 'Out for Delivery', ARRIVED: 'Arrived',
  };
  const routeMilestones = {
    DDP_AIR: {
      ORIGIN_HUB_ARRIVED: 'Arrived at Origin Airport', DEPARTED_ORIGIN: 'Flight Departed',
      DEST_HUB_ARRIVED: 'Arrived at Destination Airport',
    },
    DDP_SEA: {
      ORIGIN_HUB_ARRIVED: 'Arrived at Origin Port', DEPARTED_ORIGIN: 'Vessel Departed',
      DEST_HUB_ARRIVED: 'Arrived at Destination Port',
    },
  };
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const studioStages = [
    ['RESEARCH_72H', 'Track B 72h Research'],
    ['QUEUED_CALIBRATION', 'Queued & Material Calibration'],
    ['FABRICATION', 'Studio Fabrication'],
    ['TOLERANCE_QC', 'Tolerance QC'],
    ['DISPATCH_HANDOVER', '7-Day Dispatch Handover'],
  ];

  const nextTask = () => new Promise(resolve => setTimeout(resolve, 0));

  function text(value, fallback = '') {
    return typeof value === 'string' && value.length ? value : fallback;
  }

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (!value) return node;
    const parts = String(value).split(brand);
    parts.forEach((part, index) => {
      if (index % 2 === 0) {
        node.append(part);
        return;
      }
      const lock = document.createElement('span');
      lock.className = 'notranslate';
      lock.translate = false;
      lock.textContent = part;
      node.append(lock);
    });
    return node;
  }

  function formatDate(value, market, exact = false) {
    const date = new Date(value || NaN);
    if (Number.isNaN(date.getTime())) return '';
    const day = date.getUTCDate();
    const month = months[date.getUTCMonth()];
    const year = date.getUTCFullYear();
    const dateLabel = market === 'gb' ? day + ' ' + month + ' ' + year : month + ' ' + day + ', ' + year;
    if (!exact) return dateLabel;
    const hour = String(date.getUTCHours()).padStart(2, '0');
    const minute = String(date.getUTCMinutes()).padStart(2, '0');
    return dateLabel + ' · ' + hour + ':' + minute + ' UTC';
  }

  function shipping(parcels, mode) {
    const selectedLane = orderLanes[mode];
    const split = mode === 'SPLIT_MULTI_LANE' && parcels.length > 1;
    const inconsistent = parcels.length > 1 && !split ||
      !!selectedLane && parcels.some(parcel => parcel.lane && parcel.lane !== selectedLane);
    return { split, inconsistent, parcels: inconsistent ? [] : parcels, selectedLane };
  }

  function publishedMilestones(parcel, lane) {
    const labels = { ...commonMilestones, ...routeMilestones[lane] };
    const published = new Map();
    for (const entry of parcel.milestones || []) {
      if (entry.synced !== true || !Object.hasOwn(labels, entry.code)) continue;
      published.set(entry.code, { ...entry, label: labels[entry.code] });
    }
    return Array.from(published.values());
  }

  function shippingTrack(steps, market) {
    const track = element('ol', 'sv-ot-track sv-ot-track--shipment');
    track.setAttribute('aria-label', 'Published shipment milestones');
    const current = steps.length - 1;
    for (const [index, entry] of steps.entries()) {
      const step = element('li', index < current ? 'is-complete' : 'is-current', entry.label);
      step.dataset.otMilestone = entry.code;
      if (index === current) step.setAttribute('aria-current', 'step');
      const meta = [formatDate(entry.at, market, true), text(entry.location)].filter(Boolean);
      if (meta.length) step.append(element('small', 'sv-ot-node-meta', meta.join(' · ')));
      track.append(step);
    }
    return track;
  }

  function metadata(entries, className = '') {
    const list = element('dl', 'sv-ot-meta ' + className);
    for (const [label, value] of entries) {
      if (!value) continue;
      const pair = element('div');
      pair.append(element('dt', '', label), element('dd', '', value));
      list.append(pair);
    }
    return list;
  }

  function button(label, action) {
    const node = element('button', '', label);
    node.type = 'button';
    node.dataset.otAction = action;
    return node;
  }

  function message(title, note) {
    const node = element('div', 'sv-ot-message');
    node.append(element('h2', '', title), element('p', '', note));
    return node;
  }

  function timeline(stages, code, title, skipResearch = false) {
    const list = element('ol', 'sv-ot-track');
    list.setAttribute('aria-label', title);
    const stageIndex = stages.findIndex(([key]) => key === code);
    for (const [index, [key, label]] of stages.entries()) {
      const step = element('li', '', label);
      if (skipResearch && key === 'RESEARCH_72H') {
        step.className = 'is-optional';
        step.setAttribute('aria-label', label + ', Track B only');
      } else if (index === stageIndex && code !== 'DELIVERED') {
        step.className = 'is-current';
        step.setAttribute('aria-current', 'step');
      } else if (index < stageIndex || code === 'DELIVERED') {
        step.className = 'is-complete';
        step.setAttribute('aria-label', label + ', complete');
      }
      list.append(step);
    }
    return list;
  }

  function details(label, contents) {
    const node = element('details', 'sv-ot-details');
    const reveal = element('div');
    reveal.append(contents);
    node.append(element('summary', '', label), reveal);
    return node;
  }

  function cardHeading(kicker, heading, thumb) {
    const head = element('header', 'sv-ot-card-head');
    const product = element('div', 'sv-ot-studio-product');
    const title = element('div');
    title.append(element('p', 'sv-ot-kicker', kicker), element('h3', '', heading));
    if (thumb) {
      const image = element('img', 'sv-ot-thumb');
      image.src = thumb;
      image.alt = '';
      image.width = image.height = 58;
      product.append(image);
    }
    product.append(title);
    head.append(product);
    return head;
  }

  function parcelCard(parcel, order, selectedLane, split) {
    const card = element('article', 'sv-ot-card sv-ot-card--parcel');
    const { market } = order;
    const lane = selectedLane || parcel.lane;
    const milestones = publishedMilestones(parcel, lane);
    const status = milestones.at(-1)?.label || 'Awaiting a published update';
    const exception = parcel.stageCode === 'EXCEPTION';
    const handedOver = milestones.some(entry => entry.code === 'HANDED_TO_CARRIER');
    const trackingNumber = handedOver ? text(parcel.trackingNumber) : '';
    const trackingUrl = trackingNumber && text(parcel.trackingUrl);
    const laneLabel = { DDP_AIR: 'Air DDP', DDP_SEA: 'Sea DDP' }[lane] || 'DDP shipment';
    card.append(cardHeading(split ? laneLabel : 'Shipment', split ? text(parcel.label, parcel.parcelId) : laneLabel + ' Parcel'));
    if (milestones.length) card.append(shippingTrack(milestones, market));
    card.append(
      metadata([
        ['Status', status], ['Estimated delivery', parcel.etaWindow], ['Carrier', parcel.carrierName],
        ['Tracking reference', trackingNumber], ['Duties', parcel.dutiesPaid === true ? 'Paid' : ''],
        ['Fulfillment hub', parcel.hubLabel === 'affiliated Dongguan hub' ? parcel.hubLabel : ''],
      ], 'sv-ot-card-meta sv-ot-parcel-meta')
    );

    if (exception) {
      const notice = element('div', 'sv-ot-exception');
      notice.append(element('p', '', 'Shipment update · ' +
        text(parcel.exceptionNote, 'This shipment needs a review. Contact customer care if you need an update.')),
      button('Customer care', 'help'));
      card.append(notice);
    }
    if (trackingNumber) {
      const controls = element('div', 'sv-ot-actions');
      const copy = button('Copy tracking #', 'copy-tracking');
      copy.dataset.trackingNumber = trackingNumber;
      controls.append(copy);
      if (/^https:\/\//i.test(trackingUrl)) {
        const link = element('a', 'sv-ot-carrier', 'Track with ' + text(parcel.carrierName, 'carrier') + ' ↗');
        link.href = trackingUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        controls.append(link);
      }
      card.append(controls);
    }
    const events = element('ol', 'sv-ot-events');
    for (const event of [...milestones, ...parcel.carrierEvents]) {
      const line = element('li');
      line.append(element('strong', '', event.label || text(event.detail)));
      const context = [formatDate(event.at, market, true), text(event.location), event.label && text(event.detail)].filter(Boolean);
      if (context.length) line.append(element('p', '', context.join(' · ')));
      events.append(line);
    }
    const items = element('ul', 'sv-ot-items');
    for (const item of parcel.items || []) {
      if (market === 'ca' && !item.isPrivilegeCompanion && item.isFood === true) continue;
      const title = item.isPrivilegeCompanion ?
        (market === 'ca' ? 'Studio Companion Perk' : 'Privilege Companion') : item.title;
      const amount = /^(?:CA?\$|[\$£])[0-9]+(?:,[0-9]{3})*\.[0-9]{2}$/.test(item.unitDisplay) ? item.unitDisplay : '';
      items.append(element('li', '', [item.qty + ' × ' + title, amount].filter(Boolean).join(' · ')));
    }
    if (events.children.length && (handedOver || parcel.carrierEvents.length)) card.append(details('Carrier updates', events));
    if (items.children.length) card.append(details('Parcel contents', items));
    return card;
  }

  function studioCard(job, market, images) {
    const card = element('article', 'sv-ot-card sv-ot-card--studio');
    const trackA = job.track === 'TRACK_A_7DAY';
    const trackB = job.track === 'TRACK_B_BESPOKE_72H';
    const status = job.stageCode === 'RESEARCH_72H' ?
      'Up to 3 business days (72h) Research Processing Days' :
      studioStages.find(([key]) => key === job.stageCode)?.[1] || 'Awaiting studio update';
    const thumb = images.get(job.thumbnailKey);
    card.append(
      cardHeading(trackB ? 'MTO Studio / Track B' : trackA ? 'MTO Studio / Track A' : 'MTO Studio', text(job.title, job.jobId), thumb),
      timeline(trackB ? studioStages.map(stage => stage[0] === 'DISPATCH_HANDOVER'
        ? [stage[0], 'Dispatch Handover'] : stage) : studioStages,
      job.stageCode, 'MTO studio milestones', trackA),
      metadata([
        ['Status', status], ['Dispatch', trackA && job.dispatchLabel === '7-Day Dispatch' ? job.dispatchLabel : ''],
        ['Research deposit', trackB ? (market === 'gb' ? '£0.00' : '$0.00') : ''],
        ['Finish', job.finish], ['Engraving', Array.from(text(job.engravingText)).slice(0, 24).join('')],
        ['Updated (UTC)', formatDate(job.updatedAt, market)], ['Linked parcel', job.linkedParcelId],
      ], 'sv-ot-card-meta')
    );
    return card;
  }

  function orderResult(payload, images) {
    const wrap = element('div');
    const { order, parcels, mtoJobs } = payload;
    const summary = element('header', 'sv-ot-summary');
    const market = order.market;
    const title = element('div');
    title.append(element('p', 'sv-ot-kicker', 'Order record'), element('h2', '', order.orderNumber));
    const { split, inconsistent, parcels: displayedParcels, selectedLane } = shipping(parcels, order.shippingMode);
    const controls = element('div', 'sv-ot-actions');
    controls.append(button('Copy order number', 'copy'), button('Refresh status', 'refresh'),
      button('Track another order', 'reset'), button('Customer care', 'help'));
    summary.append(title, metadata([
      ['Placed (UTC)', formatDate(order.placedAt, market)], ['Destination', order.destinationSummary],
      ['Market', market.toUpperCase() + ' / ' + order.currency], ['Shipping choice', shippingModes[order.shippingMode]],
    ]), controls);
    wrap.append(summary);
    if (order.combineNonAirNotice && ['COMBINED_SEA', 'COMBINED_AIR'].includes(order.shippingMode)) {
      wrap.append(element('p', 'sv-ot-notice', order.combineNonAirNotice));
    }
    if (split) {
      const reasons = [...new Set(displayedParcels.map(parcel => text(parcel.splitReason)).filter(Boolean))];
      wrap.append(element('p', 'sv-ot-notice sv-ot-split', reasons.join(' · ') || 'Split by checkout shipping choice'));
    }
    if (inconsistent) wrap.append(element('p', 'sv-ot-notice', 'The shipping choice is awaiting confirmation. Refresh status or contact customer care.'));
    const cards = element('div', split ? 'sv-ot-cards sv-ot-cards--split' : 'sv-ot-cards');
    for (const parcel of displayedParcels) cards.append(parcelCard(parcel, order, selectedLane, split));
    for (const job of mtoJobs) cards.append(studioCard(job, market, images));
    const empty = message('No tracking records in this view',
      'Tracking will appear when the first fulfillment update is available.');
    empty.hidden = cards.children.length > 0;
    cards.hidden = !empty.hidden;
    wrap.append(cards, empty);
    return { wrap, cards, empty, parcels: Array.from(cards.children).slice(0, displayedParcels.length) };
  }

  function records(value, nested = []) {
    return Array.isArray(value) && value.every(record => record && typeof record === 'object' &&
      nested.every(field => records(record[field])));
  }

  function orderProjection(payload) {
    const order = payload?.order;
    return Object.hasOwn(currencies, order?.market) &&
      order.currency === currencies[order.market] && orderPattern.test(text(order.orderNumber)) &&
      records(payload.parcels, ['items', 'carrierEvents', 'milestones']) &&
      records(payload.mtoJobs);
  }

  function requestProjection(payload, expectedCode) {
    const model = payload?.request;
    return model?.code === expectedCode && model.code === payload.code &&
      model.status === payload.status && Object.hasOwn(requestStages, model.stageGroup) &&
      Object.hasOwn(currencies, model.market) && model.currency === currencies[model.market] &&
      records(model.items) && records(model.shipOptions) && records(payload.events) &&
      Array.isArray(payload.allowedActions) &&
      (payload.linkedOrder === null || (['paid', 'processing', 'dispatched', 'closed'].includes(model.status) &&
        orderProjection(payload.linkedOrder)));
  }

  function lookupNote(state) {
    const [title, note] = searchStatus[state.code] || searchStatus.UNAVAILABLE;
    if (state.code !== 'RATE_LIMITED' || !state.retryAfter) return [title, note];
    const value = state.retryAfter;
    return [title, value < 60 ? 'Please try again in about ' + value + ' seconds.' :
      'Please try again in about ' + Math.ceil(value / 60) + ' minutes.'];
  }

  function money(minor, currency) {
    if (!Number.isSafeInteger(minor) || minor < 0) return '';
    return ({ USD: '$', GBP: '£', CAD: 'CA$' })[currency] + (minor / 100).toFixed(2);
  }

  function httpsLink(label, value, className = 'sv-ot-carrier') {
    if (!value) return null;
    try {
      const url = new URL(value);
      if (url.protocol !== 'https:' || url.username || url.password) return null;
      const link = element('a', className, label);
      link.href = url.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      return link;
    } catch {
      return null;
    }
  }

  function requestCard(payload) {
    const model = payload.request;
    const actions = terminalRequests.has(model.status) ? [] :
      [...new Set(payload.allowedActions)].filter(action => adapter.actionNames.has(action));
    const card = element('article', 'sv-ot-card sv-ot-request');
    card.append(element('p', 'sv-ot-kicker', 'MTO Request'),
      element('h2', '', requestStages[model.stageGroup]));
    if (model.summaryText) card.append(element('p', 'sv-ot-request-summary', model.summaryText));
    if (model.kind === 'new' && model.stageGroup === 'RESEARCHING') {
      card.append(element('p', 'sv-ot-request-summary', 'Up to 3 business days (72h) Research Processing Days'));
    }
    card.append(metadata([
      ['Market', model.market.toUpperCase() + ' / ' + model.currency],
      ['Contact', /^[^@\s]\*{3}@[^@\s]+$/.test(model.emailMasked) ? model.emailMasked : ''], ['Proposal held until', formatDate(model.holdUntil, model.market, true)],
      ['Reply by', formatDate(payload.reply_by, model.market, true)],
      ['Updated', formatDate(model.updatedAt, model.market, true)],
    ], 'sv-ot-card-meta'));

    if (model.items.length) {
      const group = element('fieldset', 'sv-ot-request-fields');
      group.append(element('legend', '', 'Proposed items'));
      for (const item of model.items) {
        const row = element('div', 'sv-ot-proposal');
        const label = element('label');
        if (actions.includes('confirm') && !item.alt) {
          const check = element('input');
          check.type = 'checkbox';
          check.name = 'accepted';
          check.value = item.id;
          check.checked = item.accepted === true;
          label.append(check);
        }
        label.append(element('span', '', item.qty + ' × ' + item.title));
        row.append(label, element('span', '', money(item.priceMinor, model.currency)));
        if (item.alt) row.append(element('span', 'sv-ot-node-meta', 'Alternative'));
        const notes = [item.materials, ...(Array.isArray(item.funcs) ? item.funcs : [])].filter(Boolean);
        if (notes.length) row.append(element('span', 'sv-ot-node-meta', notes.join(' · ')));
        const link = httpsLink('View item', item.url);
        if (link) row.append(link);
        for (const [index, value] of (Array.isArray(item.images) ? item.images : []).entries()) {
          const photo = httpsLink('Item photo ' + (index + 1), value);
          if (photo) row.append(photo);
        }
        group.append(row);
      }
      card.append(group);
    }

    if (model.shipOptions.length) {
      const group = element('fieldset', 'sv-ot-request-fields');
      group.append(element('legend', '', 'Shipping options'));
      for (const shipping of model.shipOptions) {
        const option = element('label', 'sv-ot-proposal');
        if (actions.includes('ship')) {
          const radio = element('input');
          radio.type = 'radio';
          radio.name = 'shipChoice';
          radio.value = shipping.id;
          radio.checked = shipping.id === model.shipChoice;
          option.append(radio);
        }
        option.append(element('span', '', [shipping.label, money(shipping.priceMinor, model.currency), shipping.eta]
          .filter(Boolean).join(' · ')));
        group.append(option);
      }
      card.append(group);
    }
    if (actions.includes('more')) {
      const label = element('label', 'sv-ot-request-note', 'Note for the studio (optional)');
      const note = element('textarea');
      note.name = 'note';
      note.maxLength = 800;
      label.append(note);
      card.append(label);
    }

    const controls = element('div', 'sv-ot-actions');
    for (const action of actions) {
      const control = button(actionLabels[action], 'request-action');
      control.dataset.requestAction = action;
      controls.append(control);
    }
    if (!terminalRequests.has(model.status)) {
      const pay = httpsLink('Continue to payment', model.payUrl, 'sv-ot-carrier');
      if (pay) {
        pay.dataset.otPayment = '';
        controls.append(pay);
      }
    }
    if (controls.children.length) card.append(controls);

    if (payload.events.length) {
      const history = element('ol', 'sv-ot-events');
      for (const event of payload.events) {
        const entry = element('li');
        entry.append(element('strong', '', formatDate(event.at, model.market, true)),
          element('p', '', text(event.public_note)));
        history.append(entry);
      }
      card.append(details('Request updates', history));
    }
    return card;
  }

  function supportContext(payload, code, orderNumber) {
    if (!payload) return { orderNumber, shippingMode: '', summary: searchStatus[code]?.[0] || 'Tracking inquiry' };
    const { order, parcels } = payload;
    const choice = shipping(parcels, order.shippingMode);
    const details = choice.parcels.map(parcel => {
      const milestones = publishedMilestones(parcel, choice.selectedLane || parcel.lane);
      const label = milestones.at(-1)?.label || 'No published shipment milestone';
      return label + (parcel.stageCode === 'EXCEPTION' ? ' (shipment exception)' : '');
    });
    return {
      orderNumber: order.orderNumber,
      shippingMode: shippingModes[order.shippingMode] || '',
      summary: details.join(' / ') || 'No published shipment milestone',
    };
  }

  function setSupportSummary(panel, inquiry, emailHref) {
    const summary = panel.querySelector('p');
    summary.textContent = inquiry;
    panel.querySelector('a').href = emailHref;
  }

  function openSupport(root, market, details) {
    const context = Object.freeze({ market: routes[market], ...details });
    const event = new CustomEvent('sv:order-tracking:help', { bubbles: true, cancelable: true, detail: context });
    if (!root.dispatchEvent(event)) return;
    const inquiry = ['Order tracking inquiry', 'Order: ' + (details.orderNumber || '(not entered)'),
      'Shipping choice: ' + (details.shippingMode || '(not confirmed)'), 'Latest published status: ' + details.summary].join('\n');
    const href = 'mailto:customer_service_center@spacevanta.com?subject=' +
      encodeURIComponent('Order tracking inquiry') + '&body=' + encodeURIComponent(inquiry);
    if (typeof window.SVCustomerHelp?.open === 'function') {
      window.SVCustomerHelp.open({ topic: 'orders-lab', market: routes[market], postalCode: '(withheld)', itemsSummary: inquiry });
      const section = document.querySelector('[data-sv-customer-help-drawer] [data-sv-help-panel="orders-lab"]');
      if (section) {
        const panel = element('div', 'sv-ot-drawer-summary');
        panel.dataset.otInquiry = '';
        panel.append(element('p'), element('a', '', 'Email this tracking summary'));
        setSupportSummary(panel, inquiry, href);
        section.querySelector('[data-ot-inquiry]')?.remove();
        section.append(panel);
        const backdrop = section.closest('[data-sv-customer-help-backdrop]');
        const observer = new MutationObserver(() => {
          if (!backdrop.hidden) return;
          panel.remove();
          observer.disconnect();
        });
        observer.observe(backdrop, { attributes: true, attributeFilter: ['hidden'] });
        return;
      }
    }
    const fallback = root.querySelector('[data-ot-help-fallback]');
    fallback.hidden = false;
    setSupportSummary(fallback, inquiry, href);
    fallback.focus({ preventScroll: true });
  }

  function mount(root) {
    const form = root.querySelector('[data-ot-order-form]');
    const requestForm = root.querySelector('[data-ot-request-form]');
    const requestField = requestForm.elements.requestCodes;
    const requestOutlet = root.querySelector('[data-ot-request-outlet]');
    const requestFeedback = root.querySelector('[data-ot-request-feedback]');
    const mainHelp = root.querySelector('[data-ot-help]');
    const submit = form.querySelector('button[type=submit]');
    const factor = form.elements.verification;
    const outlet = root.querySelector('[data-ot-outlet]');
    const announcement = root.querySelector('[data-ot-announcement]');
    const demo = root.closest('[data-ot-preview]') ? window.SVOrderTrackingPreview : null;
    const workerBase = (root.dataset.svWorkerBase || '').trim();
    const transport = workerBase ? (workerBase === 'https://space-vanta-mto-status.huzetao.workers.dev' ? adapter.worker(workerBase) : null) : demo?.transport;
    const postalEnabled = !workerBase && Boolean(demo);
    const marketPath = location.pathname.match(/^\/en-(us|gb|ca)(?:\/|$)/)?.[1] || 'us';
    const market = demo?.market || marketPath;
    const images = new Map([
      ['sv-mto-wall-niche-card-1x1', root.dataset.thumbNiche],
      ['mto-card-p504-4000k', root.dataset.thumbCounterMat],
    ]);
    const modeFromUrl = () => {
      const query = new URLSearchParams(location.search);
      if (query.has('code') || query.get('mode') === 'request') return 'request';
      return query.get('mode') === 'mto' ? 'mto' : 'all';
    };
    let mode = modeFromUrl();
    let state = { code: 'IDLE' };
    let submittedNumber = '';
    let activeLookup;
    let lookupMode;
    let renderedOrder;
    let requestPayload;
    let requestController;
    let requestBusy = false;
    if (!postalEnabled) {
      root.querySelector('[data-ot-factor-label]').textContent = 'Email';
      factor.type = 'email';
      factor.autocomplete = 'email';
    }

    function viewVisibility() {
      const requestMode = mode === 'request';
      const hide = (node, hidden) => { if (node.hidden !== hidden) node.hidden = hidden; };
      hide(form, requestMode);
      hide(outlet, requestMode);
      hide(requestForm, !requestMode);
      hide(requestOutlet, !requestMode);
      hide(requestFeedback, !requestMode);
      for (const toggle of root.querySelectorAll('[data-ot-mode]')) {
        const pressed = String(toggle.dataset.otMode === mode);
        if (toggle.getAttribute('aria-pressed') !== pressed) toggle.setAttribute('aria-pressed', pressed);
      }
      hide(mainHelp, requestMode ? Boolean(requestPayload?.linkedOrder) : !['IDLE', 'LOADING'].includes(state.code));
    }

    function requestNotice(code, retryAfter) {
      const [title, note] = lookupNote({ code: code === 'NOT_FOUND' ? 'REQUEST_MISSING' : code, retryAfter });
      requestFeedback.textContent = title + ' · ' + note;
    }

    function updateRequest(payload, focus = false) {
      requestPayload = payload;
      const card = requestCard(payload);
      const linked = payload.linkedOrder ? orderResult(payload.linkedOrder, images).wrap : null;
      requestOutlet.replaceChildren(card, ...(linked ? [linked] : []));
      if (focus) {
        const heading = card.querySelector('h2');
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
      viewVisibility();
    }

    function setRequestBusy(value) {
      requestBusy = value;
      requestOutlet.setAttribute('aria-busy', String(value));
      for (const control of root.querySelectorAll('[data-ot-request-form] button, [data-ot-request-outlet] button')) {
        control.disabled = value;
      }
    }

    async function fetchRequest(raw, preserve = false) {
      const codes = [...new Set(raw.split(',').map(code => code.trim().toUpperCase()))];
      if (codes.length > 12 || codes.some(code => !adapter.requestCode.test(code))) {
        requestNotice('INVALID_CODE');
        return;
      }
      requestController?.abort();
      const controller = new AbortController();
      requestController = controller;
      if (!preserve) {
        requestPayload = undefined;
        requestOutlet.replaceChildren(message('Looking up your request', 'Checking for the latest studio update.'));
      }
      viewVisibility();
      setRequestBusy(true);
      requestFeedback.textContent = '';
      const isList = codes.length > 1;
      const result = await adapter.run(transport, isList ? 'mine' : 'request',
        isList ? { codes } : { code: codes[0] }, controller);
      if (requestController !== controller || mode !== 'request') return;
      setRequestBusy(false);
      if (result.code === 'OK' && !isList && requestProjection(result.payload, codes[0])) {
        updateRequest(result.payload);
        return;
      }
      if (result.code === 'OK' && isList && records(result.payload?.requests)) {
        const list = element('ul', 'sv-ot-request-list');
        for (const item of result.payload.requests) {
          if (!codes.includes(item.code)) continue;
          const row = element('li');
          const open = button(item.code, 'open-request');
          open.dataset.requestCode = item.code;
          row.append(open, element('span', '', [text(item.label), formatDate(item.created_at, market)].filter(Boolean).join(' · ')));
          list.append(row);
        }
        if (list.children.length) {
          const card = message('Matching requests', 'Choose a request to view its details.');
          card.append(list);
          requestOutlet.replaceChildren(card);
          return;
        }
      }
      if (!preserve || result.code === 'NOT_FOUND') {
        requestPayload = undefined;
        requestOutlet.replaceChildren(message('Look up a studio request', 'The request code appears in your studio confirmation.'));
        viewVisibility();
      }
      requestNotice(result.code === 'OK' ? (isList ? 'NOT_FOUND' : 'UNAVAILABLE') : result.code, result.retryAfter);
    }

    async function submitRequestAction(action, card) {
      if (requestBusy || !requestPayload?.allowedActions.includes(action) || terminalRequests.has(requestPayload.request.status)) return;
      const code = requestPayload.request.code;
      const parameters = { action, code };
      if (action === 'confirm') {
        parameters.accepted = [...card.querySelectorAll('input[name=accepted]:checked')].map(node => Number(node.value));
        if (!parameters.accepted.length) {
          requestFeedback.textContent = 'Choose at least one proposed item to confirm.';
          return;
        }
      }
      if (action === 'ship') {
        parameters.option = card.querySelector('input[name=shipChoice]:checked')?.value;
        if (parameters.option === undefined) {
          requestFeedback.textContent = 'Choose a shipping option first.';
          return;
        }
      }
      if (action === 'more') parameters.note = card.querySelector('textarea')?.value.trim();
      const controller = new AbortController();
      requestController = controller;
      setRequestBusy(true);
      requestFeedback.textContent = '';
      const result = await adapter.run(transport, 'action', parameters, controller);
      if (requestController !== controller || mode !== 'request') return;
      if (['OK', 'CONFLICT', 'TIMEOUT', 'NOT_FOUND', 'UNAVAILABLE'].includes(result.code)) {
        const reconciliation = controller.signal.aborted ? new AbortController() : controller;
        requestController = reconciliation;
        const fresh = await adapter.run(transport, 'request', { code }, reconciliation);
        if (requestController !== reconciliation || mode !== 'request') return;
        setRequestBusy(false);
        if (fresh.code === 'OK' && requestProjection(fresh.payload, code)) {
          updateRequest(fresh.payload, true);
          if (result.code === 'OK') requestFeedback.textContent = 'Request updated.';
          else requestNotice(result.code, result.retryAfter);
        } else {
          requestPayload = undefined;
          requestOutlet.replaceChildren(message('Reload your studio request', 'Use Find request to check its latest status.'));
          viewVisibility();
          requestNotice(result.code === 'OK' ? 'ACTION_REFRESH' : result.code, result.retryAfter);
        }
        return;
      }
      setRequestBusy(false);
      requestNotice(result.code, result.retryAfter);
    }

    function render() {
      viewVisibility();
      if (mode === 'request') return;
      outlet.setAttribute('aria-busy', String(state.code === 'LOADING'));
      submit.disabled = state.code === 'LOADING';
      if (state.code === 'IDLE') {
        outlet.replaceChildren(message('Look up your order', 'Enter the details used at checkout to see your latest order status.'));
        return;
      }
      if (state.code === 'FOUND') {
        if (!renderedOrder) {
          renderedOrder = orderResult(state.payload, images);
          outlet.replaceChildren(renderedOrder.wrap);
        }
        const { cards, empty, parcels } = renderedOrder;
        const mtoOnly = mode === 'mto';
        for (const parcel of parcels) parcel.hidden = mtoOnly;
        empty.hidden = cards.children.length > (mtoOnly ? parcels.length : 0);
        cards.hidden = !empty.hidden;
        if (!empty.hidden) {
          empty.querySelector('p').textContent = mtoOnly ?
            'Select All Orders to check for parcel updates.' : 'Tracking will appear when the first fulfillment update is available.';
        }
        return;
      }
      if (state.code === 'LOADING' && renderedOrder) return;
      const loading = state.code === 'LOADING';
      const [title, note] = loading ? ['Looking up your order', 'Checking for the latest fulfillment update.'] : lookupNote(state);
      const panel = message(title, note);
      if (!loading) {
        if (state.code !== 'RATE_LIMITED') panel.append(button('Try again', 'retry'));
        panel.append(button('Customer care', 'help'));
      }
      outlet.replaceChildren(panel);
    }

    function changeMode(next) {
      if (mode === next) return;
      if (mode === 'request') {
        requestController?.abort();
        requestController = undefined;
        setRequestBusy(false);
        if (!requestPayload) requestOutlet.replaceChildren(message('Look up a studio request', 'Enter the code from your studio confirmation.'));
      }
      mode = next;
      render();
      announcement.textContent = mode === 'request' ? 'MTO Request view' : mode === 'mto' ? 'MTO Studio view' : 'All Orders view';
      if (mode === 'all' && lookupMode === 'mto' && ['LOADING', 'FOUND'].includes(state.code)) {
        void search();
      }
    }

    async function search(initiator, refresh = false) {
      if (!initiator?.matches('[type=submit]') && !form.reportValidity()) return;
      const previous = state.payload;
      const orderNumber = form.elements.orderNumber.value.trim();
      const verification = factor.value.trim();
      if (!orderPattern.test(orderNumber)) return;
      const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(verification);
      const postalSuffix = verification.replace(/\s+/g, '').toUpperCase();
      if (!email && (!postalEnabled || verification.includes('@') || !/^[A-Z0-9-]{2,12}$/.test(postalSuffix))) {
        factor.setCustomValidity(postalEnabled ? 'Enter a valid email or postal code.' : 'Enter a valid email.');
        factor.reportValidity();
        return;
      }
      activeLookup?.abort();
      const controller = new AbortController();
      activeLookup = controller;
      submittedNumber = orderNumber;
      if (!refresh) renderedOrder = undefined;
      state = { code: 'LOADING' };
      render();
      if (initiator?.dataset.otAction === 'retry') form.elements.orderNumber.focus({ preventScroll: true });
      announcement.textContent = 'Looking up your order.';
      const auth = email ? { email: verification } : { postalSuffix };
      lookupMode = mode;
      const response = await adapter.run(transport, 'order', { orderNumber, ...auth, mode: lookupMode, market }, controller);
      if (response.code === 'TIMEOUT') await nextTask();
      if (activeLookup !== controller) return;
      const result = response.code === 'OK' ?
        (orderProjection(response.payload) ? { code: 'FOUND', payload: response.payload } : { code: 'UNAVAILABLE' }) : response;
      state = result;
      if (!refresh || !previous || result.code !== 'FOUND' ||
          JSON.stringify(previous) !== JSON.stringify(result.payload)) renderedOrder = undefined;
      render();
      announcement.textContent = state.code === 'FOUND' ? 'Order tracking loaded.' : lookupNote(state)[0];
    }

    form.addEventListener('submit', event => {
      event.preventDefault();
      void search(event.submitter);
    });
    requestForm.addEventListener('submit', event => {
      event.preventDefault();
      void fetchRequest(requestField.value);
    });
    factor.addEventListener('input', () => factor.setCustomValidity(''));

    function selectView(next, replace = false) {
      const url = new URL(location.href);
      url.searchParams.delete('code');
      if (next === 'all') url.searchParams.delete('mode');
      else url.searchParams.set('mode', next);
      if (url.href !== location.href) history[replace ? 'replaceState' : 'pushState'](null, '', url);
      changeMode(next);
    }

    function activateUrl() {
      const url = new URL(location.href);
      const code = url.searchParams.get('code');
      if (code === null) {
        changeMode(modeFromUrl());
        return;
      }
      selectView('request', true);
      const normalized = code.trim().toUpperCase();
      requestField.value = normalized;
      // Clear the query credential before starting the separate lookup task.
      setTimeout(() => {
        if (mode === 'request' && requestField.value === normalized && !requestBusy) void fetchRequest(normalized);
      }, 0);
    }

    window.addEventListener('popstate', activateUrl);
    root.addEventListener('click', async event => {
      const toggle = event.target.closest('[data-ot-mode]');
      if (toggle) {
        selectView(toggle.dataset.otMode);
        return;
      }
      const link = event.target.closest('a');
      if (demo && link?.hostname.endsWith('.example.test')) {
        event.preventDefault();
        const note = link.hasAttribute('data-ot-payment') ? 'Payment is disabled for this local fixture.' :
          'External navigation is disabled for this local fixture.';
        if (mode === 'request') requestFeedback.textContent = note;
        else announcement.textContent = note;
        return;
      }
      const target = event.target.closest('[data-ot-action], [data-ot-help]');
      if (!target) return;
      const action = target.dataset.otAction;
      if (action === 'open-request') {
        requestField.value = target.dataset.requestCode;
        void fetchRequest(requestField.value);
        return;
      }
      if (action === 'request-action') {
        void submitRequestAction(target.dataset.requestAction, target.closest('.sv-ot-request'));
        return;
      }
      const linkedOrder = mode === 'request' ? requestPayload?.linkedOrder : null;
      if (action === 'refresh' && mode === 'request') {
        void fetchRequest(requestPayload.request.code, true);
        return;
      }
      if (action === 'retry' || action === 'refresh') {
        void search(target, action === 'refresh');
        return;
      }
      if (action === 'reset') {
        if (mode === 'request') selectView('all');
        activeLookup?.abort();
        activeLookup = undefined;
        renderedOrder = undefined;
        submittedNumber = '';
        form.reset();
        factor.setCustomValidity('');
        root.querySelector('[data-ot-help-fallback]').hidden = true;
        state = { code: 'IDLE' };
        render();
        form.elements.orderNumber.focus({ preventScroll: true });
        return;
      }
      if (action === 'copy' || action === 'copy-tracking') {
        const value = action === 'copy' ? (linkedOrder || state.payload)?.order.orderNumber : target.dataset.trackingNumber;
        if (!value) return;
        try {
          await navigator.clipboard.writeText(value);
          announcement.textContent = action === 'copy' ? 'Order number copied.' : 'Tracking number copied.';
        } catch {
          announcement.textContent = 'Copy unavailable. Select the number to copy it.';
        }
        return;
      }
      const number = submittedNumber || form.elements.orderNumber.value.trim();
      const payload = mode === 'request' ? linkedOrder : state.payload;
      const details = mode === 'request' && !linkedOrder ?
        { orderNumber: '', shippingMode: '', summary: requestStages[requestPayload?.request.stageGroup] || 'Studio request inquiry' } :
        supportContext(payload, state.code, orderPattern.test(number) ? number : '');
      openSupport(root, payload?.order.market || requestPayload?.request.market || market, details);
    });
    requestOutlet.replaceChildren(message('Look up a studio request', 'Enter the code from your studio confirmation.'));
    render();
    submit.disabled = false;
    activateUrl();
  }

  for (const root of document.querySelectorAll('[data-sv-order-tracking]')) mount(root);
})();
