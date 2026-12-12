(() => {
  const host = document.querySelector('[data-ot-preview]');
  const { case: scenario, outcome, order: orderNumber, market } = host.dataset;
  const startedInRequest = new URLSearchParams(location.search).has('code') ||
    new URLSearchParams(location.search).get('mode') === 'request';
  const normalize = value => value.replace(/^#/, '').toUpperCase();
  let requests;

  function openRequests() {
    if (!requests) {
      const fixtures = JSON.parse(document.querySelector('[data-ot-request-fixtures]').textContent);
      requests = new Map(Object.values(fixtures).map(fixture => [fixture.code, fixture]));
    }
    return requests;
  }

  function mutate(model, input) {
    const { request } = model;
    const { action, accepted, option } = input;
    const effective = action === 'decline' ? 'cancel' : action;
    if (!model.allowedActions.includes(effective) || outcome === 'conflict') return { code: 'CONFLICT' };
    const payUrl = 'https://payment.example.test/studio/demo-only';
    if (action === 'confirm') {
      const selected = new Set(accepted);
      if (!request.items.some(item => !item.alt && selected.has(item.id))) return { code: 'INVALID_REQUEST' };
      request.items.forEach(item => { item.accepted = !item.alt && selected.has(item.id); });
      model.items.forEach(item => { item.accepted = !item.alt && selected.has(item.id); });
      request.stageGroup = 'CONFIRMED_UNPAID';
      model.status = request.status = 'confirmed';
      model.allowedActions = ['ship', 'cancel'];
      model.pay_url = request.payUrl = payUrl;
    } else if (action === 'ship') {
      if (!request.shipOptions.some(ship => ship.id === option)) return { code: 'INVALID_REQUEST' };
      model.ship_choice = request.shipChoice = option;
    } else if (action === 'more' || action === 'reopen') {
      request.stageGroup = 'RESEARCHING';
      model.status = request.status = 'researching';
      model.allowedActions = ['cancel'];
      model.more_left = false;
      model.pay_url = '';
      request.payUrl = null;
    } else {
      request.stageGroup = 'CLOSED_CANCELLED';
      model.status = request.status = 'declined_by_user';
      model.allowedActions = [];
      model.pay_url = '';
      request.payUrl = null;
    }
    return { code: 'OK', payload: { ok: true, status: model.status, pay_url: model.pay_url } };
  }

  window.SVOrderTrackingPreview = {
    market,
    async transport(operation, input, signal) {
      if (outcome === 'timeout') {
        return new Promise((resolve, reject) => {
          signal.addEventListener('abort', () => reject(signal.reason), { once: true });
        });
      }
      if (outcome === 'error') throw new Error('Synthetic transport error');
      if (outcome === 'limited') return { code: 'RATE_LIMITED', retryAfter: 45 };
      if (operation === 'order') {
        if (normalize(input.orderNumber) !== normalize(orderNumber) ||
            (input.email?.toLowerCase() !== 'fixture@example.test' && input.postalSuffix !== '482')) return { code: 'NOT_FOUND' };
        const payload = JSON.parse(document.querySelector('[data-ot-fixture]').textContent);
        if (payload.code === 'QUEUED_SYNC') return { code: payload.code };
        if (input.mode === 'mto') {
          const linked = new Set(payload.mtoJobs.map(job => job.linkedParcelId));
          payload.parcels = payload.parcels.filter(parcel => linked.has(parcel.parcelId));
        }
        return { code: 'OK', payload };
      }
      if (operation === 'mine') {
        const found = [...openRequests().values()].filter(fixture => input.codes.includes(fixture.code));
        return { code: 'OK', payload: { ok: true, requests: found.map(fixture => ({
          code: fixture.code, kind: fixture.kind, status: fixture.status, label: fixture.summary, created_at: fixture.created_at,
        })) } };
      }
      const model = openRequests().get(input.code);
      if (!model) return { code: 'NOT_FOUND' };
      return operation === 'action' ? mutate(model, input) : { code: 'OK', payload: structuredClone(model) };
    },
  };

  document.addEventListener('DOMContentLoaded', () => {
    const selector = document.querySelector('#demo-scenario');
    selector.value = scenario;
    if (scenario === 'track-a' && !new URLSearchParams(location.search).has('mode')) {
      const url = new URL(location.href);
      url.searchParams.set('mode', 'mto');
      location.replace(url);
      return;
    }
    selector.addEventListener('change', () => {
      const option = selector.selectedOptions[0];
      const url = new URL(location.href);
      url.pathname = option.dataset.market === 'us' ? '/' : '/en-' + option.dataset.market + '/';
      url.searchParams.set('case', selector.value);
      if (selector.value === 'track-a') url.searchParams.set('mode', 'mto');
      else url.searchParams.delete('mode');
      for (const key of ['outcome', 'manual', 'code']) url.searchParams.delete(key);
      location.assign(url);
    });
    if (!startedInRequest && !new URLSearchParams(location.search).has('manual') && outcome !== 'timeout') {
      const form = host.querySelector('[data-ot-order-form]');
      form.elements.orderNumber.value = orderNumber;
      form.elements.verification.value = 'fixture@example.test';
      setTimeout(() => form.requestSubmit(), 0);
    }
  });
})();
