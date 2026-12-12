import assert from 'node:assert/strict';
import { test } from 'node:test';
import '../../../web/public/sv-templates/sv-tpl-order-tracking-adapter.js';

const { worker, run } = globalThis.SVOrderTrackingAdapter;
const code = 'SV-RQ01-DEMO';
const order = { orderNumber: '#SV10481', email: 'fixture@example.test', mode: 'mto', market: 'us' };

function mock(status, body, headers = {}) {
  const seen = [];
  const send = async (url, init) => {
    seen.push({ url, init });
    return new Response(body === undefined ? null : JSON.stringify(body), { status, headers });
  };
  return { seen, transport: worker('https://mto.example.test', send) };
}

test('order maps status codes, v2.1 body and CORS options without credentials', async () => {
  for (const [http, expected, payload] of [
    [200, 'OK', { ok: true, code: 'FOUND' }], [202, 'QUEUED_SYNC', { ok: true, code: 'QUEUED_SYNC' }],
    [404, 'NOT_FOUND'], [429, 'RATE_LIMITED'], [400, 'INVALID_REQUEST'], [415, 'UNSUPPORTED_MEDIA'],
    [503, 'UNAVAILABLE'], [202, 'UNAVAILABLE', { ok: true, code: 'FOUND' }],
  ]) {
    const { seen, transport } = mock(http, payload, { 'Retry-After': '45' });
    const result = await run(transport, 'order', { ...order, postalSuffix: '000' }, new AbortController());
    assert.equal(result.code, expected);
    if (http === 429) assert.equal(result.retryAfter, 45);
    const [{ url, init }] = seen;
    assert.equal(url.href, 'https://mto.example.test/api/order-tracking/lookup');
    assert.deepEqual(JSON.parse(init.body), order);
    assert.equal(init.mode, 'cors');
    assert.equal(init.credentials, 'omit');
    assert.equal(init.cache, 'no-store');
    assert.equal(init.referrerPolicy, 'no-referrer');
  }
});

test('request detail and list use the exact GET query and reject invalid or excessive lists', async () => {
  const { seen, transport } = mock(200, { ok: true });
  assert.equal((await run(transport, 'request', { code }, new AbortController())).code, 'OK');
  assert.equal(seen[0].url.pathname, '/mto/status');
  assert.equal(seen[0].url.searchParams.get('code'), code);
  assert.equal(seen[0].init.method, 'GET');
  assert.equal(seen[0].init.body, undefined);
  const codes = [code, 'SV-RQ02-DEMO'];
  await run(transport, 'mine', { codes }, new AbortController());
  assert.equal(seen[1].url.pathname, '/mto/mine');
  assert.equal(seen[1].url.searchParams.get('codes'), codes.join(','));
  assert.equal((await run(transport, 'mine', { codes: new Array(13).fill(code) }, new AbortController())).code, 'INVALID_REQUEST');
  assert.equal((await run(transport, 'request', { code: 'bad' }, new AbortController())).code, 'INVALID_REQUEST');
  assert.equal(seen.length, 2);
});

test('all six public actions POST only their contracted keys and map errors', async () => {
  for (const action of ['confirm', 'ship', 'more', 'cancel', 'decline', 'reopen']) {
    const { transport, seen } = mock(200, { ok: true });
    const input = { action, code, accepted: [1], option: 'sea', note: 'Sample' };
    assert.equal((await run(transport, 'action', input, new AbortController())).code, 'OK');
    const [{ url, init }] = seen;
    assert.equal(url.pathname, '/mto/' + action);
    assert.equal(init.method, 'POST');
    const body = { code };
    const key = { confirm: 'accepted', ship: 'option', more: 'note' }[action];
    if (key) body[key] = input[key];
    assert.deepEqual(JSON.parse(init.body), body);
  }
  for (const [status, expected] of [[400, 'INVALID_REQUEST'], [404, 'NOT_FOUND'], [409, 'CONFLICT'], [429, 'RATE_LIMITED']]) {
    const { transport } = mock(status);
    assert.equal((await run(transport, 'action', { action: 'cancel', code }, new AbortController())).code, expected);
  }
});

test('empty worker base is inert, rejects credentials and query, and cancellation prevents dispatch', async () => {
  for (const invalid of ['', 'http://localhost', 'https://u:p@example.test', 'https://example.test/?token=test', 'https://example.test/status']) {
    assert.equal(worker(invalid), null);
  }
  assert.equal((await run(null, 'order', order, new AbortController())).code, 'UNAVAILABLE');
  const abort = new AbortController();
  abort.abort();
  const { transport, seen } = mock(200, { ok: true, code: 'FOUND' });
  assert.equal((await run(transport, 'order', order, abort)).code, 'ABORTED');
  assert.equal(seen.length, 0);
});

test('3000ms deadline aborts the in-flight request', async () => {
  const controller = new AbortController();
  let captured;
  const start = performance.now();
  const stalled = (_op, _input, signal) => {
    captured = signal;
    return new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true }));
  };
  assert.equal((await run(stalled, 'order', order, controller)).code, 'TIMEOUT');
  assert.ok(performance.now() - start >= 2950);
  assert.equal(captured.aborted, true);
});
