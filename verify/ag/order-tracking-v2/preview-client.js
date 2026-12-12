(() => {
  const host = document.querySelector('[data-ot-preview]');
  const scenario = host.dataset.case;
  const outcome = host.dataset.outcome;
  const orderNumber = host.dataset.order;
  const market = host.dataset.market;
  const normalize = value => value.replace(/^#/, '').toUpperCase();
  window.SVOrderTrackingPreview = {
    market,
    async transport(request, signal) {
      if (
        normalize(request.orderNumber) !== normalize(orderNumber) ||
        (request.email?.toLowerCase() !== 'fixture@example.test' && request.postalSuffix !== '482')
      ) return { ok: false, code: 'NOT_FOUND' };
      if (outcome === 'timeout') {
        return new Promise((resolve, reject) => {
          signal.addEventListener('abort', () => reject(signal.reason), { once: true });
        });
      }
      if (outcome === 'error') throw new Error('Synthetic transport error');
      if (outcome === 'limited') return { ok: false, code: 'RATE_LIMITED' };
      const payload = JSON.parse(document.querySelector('[data-ot-fixture]').textContent);
      if (request.mode === 'mto' && payload.code === 'FOUND') {
        const linked = new Set(payload.mtoJobs.map(job => job.linkedParcelId));
        payload.parcels = payload.parcels.filter(parcel => linked.has(parcel.parcelId));
      }
      return payload;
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
      url.searchParams.delete('outcome');
      url.searchParams.delete('manual');
      location.assign(url);
    });
    if (!new URLSearchParams(location.search).has('manual') && outcome !== 'timeout') {
      const form = host.querySelector('form');
      form.elements.orderNumber.value = orderNumber;
      form.elements.verification.value = 'fixture@example.test';
      setTimeout(() => form.requestSubmit(), 0);
    }
  });
})();
