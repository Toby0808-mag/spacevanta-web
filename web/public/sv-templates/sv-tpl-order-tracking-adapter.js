(() => {
  'use strict';

  const requestCode = /^SV-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
  const actionNames = new Set(['confirm', 'ship', 'more', 'cancel', 'decline', 'reopen']);
  const statuses = {
    400: 'INVALID_REQUEST', 404: 'NOT_FOUND', 409: 'CONFLICT',
    415: 'UNSUPPORTED_MEDIA', 429: 'RATE_LIMITED', 503: 'UNAVAILABLE',
  };

  function retryAfter(value, now = Date.now()) {
    if (!value) return null;
    const seconds = /^\d+$/.test(value) ? Number(value) : Math.ceil((Date.parse(value) - now) / 1000);
    return Number.isSafeInteger(seconds) && seconds >= 0 ? seconds : null;
  }

  function worker(base, send = globalThis.fetch) {
    let origin;
    try {
      const url = new URL(base);
      if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) return null;
      origin = url.origin;
    } catch {
      return null;
    }

    return async (operation, input, signal) => {
      let route, query, body;
      if (operation === 'order') {
        route = '/api/order-tracking/lookup';
        const { orderNumber, email, mode, market } = input;
        body = { orderNumber, email, mode, market };
      } else if (operation === 'request') {
        if (!requestCode.test(input.code)) return { code: 'INVALID_REQUEST' };
        route = '/mto/status';
        query = { code: input.code };
      } else if (operation === 'mine') {
        const { codes } = input;
        if (!Array.isArray(codes) || !codes.length || codes.length > 12 || codes.some(code => !requestCode.test(code))) {
          return { code: 'INVALID_REQUEST' };
        }
        route = '/mto/mine';
        query = { codes: codes.join(',') };
      } else if (operation === 'action') {
        const { action, code, accepted, option, note } = input;
        if (!actionNames.has(action) || !requestCode.test(code)) return { code: 'INVALID_REQUEST' };
        route = '/mto/' + action;
        body = { code };
        if (action === 'confirm') body.accepted = accepted;
        if (action === 'ship') body.option = option;
        if (action === 'more' && note) body.note = note;
      } else {
        return { code: 'INVALID_REQUEST' };
      }

      const url = new URL(route, origin);
      if (query) url.search = new URLSearchParams(query).toString();
      const headers = { Accept: 'application/json' };
      if (body) headers['Content-Type'] = 'application/json';
      const response = await send(url, {
        method: body ? 'POST' : 'GET',
        mode: 'cors', credentials: 'omit', headers, cache: 'no-store',
        redirect: 'error', referrerPolicy: 'no-referrer',
        ...(body && { body: JSON.stringify(body) }),
        signal,
      });

      if (response.status === 429) {
        return { code: 'RATE_LIMITED', retryAfter: retryAfter(response.headers.get('Retry-After')) };
      }
      if (Object.hasOwn(statuses, response.status)) return { code: statuses[response.status] };
      if (response.status === 202 && operation === 'order') {
        const payload = await response.json();
        if (payload?.ok === true && payload.code === 'QUEUED_SYNC') return { code: payload.code };
      }
      if (response.status === 200) {
        const payload = await response.json();
        if (payload?.ok === true && (operation !== 'order' || payload.code === 'FOUND')) return { code: 'OK', payload };
      }
      return { code: 'UNAVAILABLE' };
    };
  }

  async function run(transport, operation, input, controller) {
    if (!transport) return { code: 'UNAVAILABLE' };
    const { signal } = controller;
    let timer;
    let abort;
    try {
      const stopped = new Promise(resolve => {
        abort = () => resolve({ code: 'ABORTED' });
        if (signal.aborted) abort();
        else signal.addEventListener('abort', abort, { once: true });
        timer = setTimeout(() => {
          resolve({ code: 'TIMEOUT' });
          controller.abort();
        }, 3000);
      });
      const pending = Promise.resolve().then(() =>
        signal.aborted ? { code: 'ABORTED' } : transport(operation, input, signal)
      ).catch(() => ({ code: 'UNAVAILABLE' }));
      return await Promise.race([stopped, pending]);
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
    }
  }

  globalThis.SVOrderTrackingAdapter = Object.freeze({ worker, run, requestCode, actionNames });
})();
