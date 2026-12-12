import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scenarios, outcomePayload } from './fixtures.mjs';
import { requestFixtures } from './request-fixtures.mjs';

const repo = process.env.OT_BASE_ASSETS || fileURLToPath(new URL('../../../', import.meta.url));
const source = fileURLToPath(new URL('../../../', import.meta.url));
const here = fileURLToPath(new URL('.', import.meta.url));
const baseAssets = new Map([
  ['sv-dna/dna.css', 'text/css'],
  ['sv-templates/sv-customer-help.css', 'text/css'],
  ['sv-templates/sv-customer-help.js', 'text/javascript'],
  ['sv-copy/samples/sv-mto-wall-niche-card-1x1.webp', 'image/webp'],
  ['sv-model/space/posters/mto-card-p504-4000k.webp', 'image/webp'],
]);
const templateAssets = new Map([
  ['sv-templates/sv-tpl-order-tracking.css', 'text/css'],
  ['sv-templates/sv-tpl-order-tracking.js', 'text/javascript'],
  ['sv-templates/sv-tpl-order-tracking-adapter.js', 'text/javascript'],
]);
const section = (await readFile(resolve(source, 'web/sections/sv-page-order-tracking-v2.html'), 'utf8'))
  .split('{{#schema}}')[0]
  .replace(/{{ "([a-z0-9./-]+)" \| asset_url\(\) }}/g, '/assets/$1')
  .replace('{{ section.settings.sv_endpoint_mto_status | escape }}', '');

function page(key, outcome) {
  const { market, orderNumber } = scenarios[key];
  const payload = outcomePayload(key, outcome);
  const options = Object.entries(scenarios).map(([id, sample]) =>
    `<option value="${id}" data-market="${sample.market}">${sample.label}</option>`).join('');
  const marketPrefix = market === 'us' ? '/' : '/en-' + market + '/';
  return `<!doctype html>
<html lang="en-${market}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>Order Tracking v2 · Standalone preview</title>
  <link rel="stylesheet" href="/assets/sv-dna/dna.css">
  <link rel="stylesheet" href="/assets/sv-templates/sv-customer-help.css">
  <link rel="stylesheet" href="/preview.css">
  <script src="/preview-client.js" defer></script>
  <script src="/assets/sv-templates/sv-customer-help.js" defer></script>
</head>
<body>
  <aside class="ot-demo" aria-label="Fixture controls">
    <div class="ot-demo-inner">
      <label for="demo-scenario">Local review</label>
      <select id="demo-scenario">${options}</select>
      <a href="${marketPrefix}?case=new-order&amp;outcome=timeout">Timeout</a>
      <a href="${marketPrefix}?case=new-order&amp;outcome=exception">Exception</a>
      <a href="/?code=${requestFixtures.decision.code}">Request proposal</a>
      <a href="/?code=${requestFixtures.linked.code}">Linked request</a>
    </div>
  </aside>
  <main data-ot-preview data-sv-trust-mode="policy-lite" data-case="${key}" data-outcome="${outcome}" data-market="${market}" data-order="${orderNumber}">
    <script type="application/json" data-ot-fixture>${JSON.stringify(payload).replace(/</g, '\\u003c')}</script>
    <script type="application/json" data-ot-request-fixtures>${JSON.stringify(requestFixtures).replace(/</g, '\\u003c')}</script>
    ${outcome === 'timeout' ? '<p class="ot-demo-credentials">Timeout fixture · #SV10486 · fixture@example.test or 482</p>' : ''}
    ${section}
  </main>
</body>
</html>`;
}

function send(response, code, type, body) {
  response.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  response.end(body);
}

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1');
  try {
    if (['/', '/en-us/', '/en-gb/', '/en-ca/'].includes(url.pathname)) {
      const requested = url.searchParams.get('case') || 'sea';
      const key = Object.hasOwn(scenarios, requested) ? requested : 'sea';
      const value = url.searchParams.get('outcome');
      const outcome = ['timeout', 'limited', 'error', 'queued', 'exception', 'conflict'].includes(value) ? value : '';
      return send(response, 200, 'text/html; charset=utf-8', page(key, outcome));
    }
    const asset = url.pathname.slice('/assets/'.length);
    if (url.pathname.startsWith('/assets/') && (baseAssets.has(asset) || templateAssets.has(asset))) {
      const root = baseAssets.has(asset) ? repo : source;
      const body = await readFile(resolve(root, 'web/public', asset));
      return send(response, 200, baseAssets.get(asset) || templateAssets.get(asset), body);
    }
    if (url.pathname === '/preview-client.js' || url.pathname === '/preview.css') {
      const body = await readFile(resolve(here, url.pathname.slice(1)));
      return send(response, 200, url.pathname.endsWith('.js') ? 'text/javascript' : 'text/css', body);
    }
    if (url.pathname === '/favicon.ico') return send(response, 204, 'image/x-icon', '');
    return send(response, 404, 'text/plain', 'Fixture route unavailable');
  } catch {
    return send(response, 500, 'text/plain', 'Local preview asset unavailable');
  }
}).listen(Number(process.env.OT_PORT || 4197), process.env.OT_HOST || '127.0.0.1', () => {
  console.log('Order Tracking preview ready');
});
