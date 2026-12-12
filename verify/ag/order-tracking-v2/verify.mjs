import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const here = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(process.env.OT_EVIDENCE || resolve(here, 'evidence'));
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const portal = 'http://127.0.0.1:' + (process.env.OT_PORT || 4205);
const server = spawn(process.execPath, [resolve(here, 'preview.mjs')], {
  env: { ...process.env, OT_PORT: new URL(portal).port }, stdio: ['ignore', 'pipe', 'inherit'],
});
const sizes = [
  { name: 'Desktop', width: 1440, height: 1080 },
  { name: '4K', width: 3840, height: 2160 },
  { name: 'Mobile', width: 375, height: 900, mobile: true },
];
const rows = [];
let browser;

function instrument() {
  const id = 'ot-doc-' + Math.random().toString(36).slice(2);
  const start = performance.mark(id).startTime;
  const log = window.__ot = { id, start, shifts: [], events: [], tasks: [], frozen: [] };
  const watch = (type, callback, options = {}) => new PerformanceObserver(list => {
    for (const entry of list.getEntries()) callback(entry);
  }).observe({ type, ...options });
  watch('layout-shift', e => log.shifts.push({ t: e.startTime, score: e.value, recent: e.hadRecentInput }), { buffered: true });
  watch('longtask', e => log.tasks.push({ t: e.startTime, ms: e.duration }), { buffered: true });
  const gestures = [];
  for (const type of ['pointerdown', 'pointerup', 'keydown', 'keyup', 'click']) {
    addEventListener(type, e => {
      if (!e.isTrusted) return;
      const target = e.target.closest('button, summary, a, input');
      if (!target) return;
      gestures.push({ t: e.timeStamp, type, name: target.textContent.trim().slice(0, 50) || target.name, area:
        target.closest('[data-sv-customer-help-drawer]') ? 'frozen' :
          target.matches('[data-ot-action=help], [data-ot-help]') ? 'help-bridge' : 'template' });
    }, { capture: true });
  }
  log.gestures = gestures;
  watch('event', e => {
    if (!e.interactionId) return;
    const g = gestures.find(g => g.type === e.name && Math.abs(g.t - e.startTime) < 1);
    log.events.push({ id: e.interactionId, t: e.startTime, processing: e.processingStart, ms: e.duration, ...g });
  }, { durationThreshold: 16 });
  addEventListener('DOMContentLoaded', () => {
    const api = window.SVCustomerHelp;
    if (!api?.open) return;
    const realOpen = api.open;
    api.open = function measuredFrozenOpen(...args) {
      const begin = performance.mark('ot-frozen-open-start');
      try { return realOpen.apply(this, args); }
      finally {
        const end = performance.mark('ot-frozen-open-end');
        log.frozen.push({ start: begin.startTime, end: end.startTime });
      }
    };
  });
}

function maxSessionCLS(shifts) {
  let max = 0, start = -Infinity, previous = -Infinity, value = 0;
  for (const shift of shifts.filter(item => !item.recent)) {
    if (shift.t - previous >= 1000 || shift.t - start >= 5000) {
      start = shift.t;
      value = 0;
    }
    previous = shift.t;
    value += shift.score;
    max = Math.max(max, value);
  }
  return max;
}

async function endTrace(cdp) {
  const ended = new Promise(resolve => cdp.once('Tracing.tracingComplete', resolve));
  await cdp.send('Tracing.end');
  const { stream } = await ended;
  const chunks = [];
  for (;;) {
    const block = await cdp.send('IO.read', { handle: stream });
    chunks.push(block.data);
    if (block.eof) break;
  }
  await cdp.send('IO.close', { handle: stream });
  return chunks.join('');
}

const round = value => Math.round(value * 1000) / 1000;

function traceAttribution(trace, sample) {
  const mark = trace.find(e => e.name === sample.id && e.cat.includes('blink.user_timing'));
  assert.ok(mark, 'Trace doc clock marker missing');
  const base = mark.ts / 1000 - sample.start;
  const renderer = trace.filter(e => e.pid === mark.pid && e.tid === mark.tid);
  return sample.tasks.map(task => {
    const start = base + task.t;
    const run = renderer
      .filter(e => e.name === 'RunTask' && e.dur && e.ts / 1000 <= start + 3 &&
        (e.ts + e.dur) / 1000 >= start + task.ms - 3)
      .sort((a, b) => a.dur - b.dur)[0];
    const inside = run ? renderer.filter(e => e.ts >= run.ts && e.ts < run.ts + run.dur) : [];
    const stack = inside.flatMap(e => [
      ...(e.args?.data?.stackTrace || []),
      ...(e.name === 'FunctionCall' && e.args?.data?.url ? [e.args.data] : []),
    ]).filter(f => f.url?.includes('/assets/sv-templates/'))
      .map(f => ({ url: f.url, line: f.lineNumber, column: f.columnNumber, function: f.functionName }));
    const frozen = sample.frozen.find(f => f.start >= task.t - 3 &&
      f.end <= task.t + task.ms + 3 && f.end - f.start >= 50);
    const frozenScript = inside.find(e => e.name === 'EvaluateScript' && e.dur >= 50000 &&
      e.args?.data?.url?.endsWith('/sv-customer-help.js') &&
      stack.length && stack.every(frame => frame.url.endsWith('/sv-customer-help.js')));
    const nearest = sample.events.filter(e => e.t <= task.t + task.ms && e.t + e.ms >= task.t)
      .map(e => ({ interactionId: e.id, target: e.name, startMs: round(e.t), durationMs: e.ms, area: e.area }));
    return {
      ...task, url: sample.path, traceStartMs: run ? round(run.ts / 1000) : null,
      traceRunTaskMs: run ? round(run.dur / 1000) : null, nearest,
      owner: frozen && run ? 'frozen-open' : frozenScript ? 'frozen-boot' : 'unwaived',
      frozen: frozen ? { startMs: round(frozen.start), endMs: round(frozen.end), durationMs: round(frozen.end - frozen.start),
        entry: 'sv-customer-help.js openHelp' } : frozenScript ? {
        startMs: round(frozenScript.ts / 1000 - base), endMs: round((frozenScript.ts + frozenScript.dur) / 1000 - base),
        durationMs: round(frozenScript.dur / 1000), entry: 'sv-customer-help.js EvaluateScript',
      } : null,
      scriptStack: [...new Map(stack.map(f => [JSON.stringify(f), f])).values()],
      pipeline: [...new Set(inside.filter(e => ['Layout', 'UpdateLayoutTree', 'Paint', 'PrePaint', 'ParseHTML'].includes(e.name)).map(e => e.name))],
    };
  });
}

function interactionP95(samples) {
  const completed = [];
  for (const sample of samples) {
    const durations = new Map();
    for (const e of sample.events.filter(e => e.area === 'template')) {
      durations.set(e.id, Math.max(durations.get(e.id) || 0, e.ms));
    }
    completed.push(...durations.values());
  }
  completed.sort((a, b) => a - b);
  assert.ok(completed.length >= 10, 'Too few measured template interactions');
  return { count: completed.length, p95: completed[Math.ceil(completed.length * .95) - 1] };
}

async function go(page, path, heading) {
  await page.goto(portal + path);
  await page.getByRole('heading', { name: heading, exact: true }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth), true);
}

async function waitForPaint(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function saveShot(page, name, fullPage = true) {
  await page.evaluate(() => scrollTo(0, 0));
  await waitForPaint(page);
  await page.screenshot({ path: resolve(output, name + '.png'), fullPage, animations: 'disabled', scale: 'css' });
}

const parcel = page => page.locator('.sv-ot-card--parcel');
const stage = page => page.locator('[data-ot-milestone][aria-current]');
const outlet = page => page.locator('[data-ot-outlet]');
const btn = (scope, name) => scope.getByRole('button', { name, exact: true });

async function checkSplit(page) {
  await go(page, '/?case=split', '#SV10483');
  assert.equal(await parcel(page).count(), 2);
  assert.ok(await page.getByText('Split by checkout shipping choice', { exact: true }).isVisible());
  assert.deepEqual(await stage(page).evaluateAll(nodes => nodes.map(node => node.firstChild.textContent)),
    ['Arrived at Destination Airport', 'Arrived']);
}

async function checkHelp(page, trigger, expected) {
  await waitForPaint(page);
  await trigger.click();
  const drawer = page.locator('[data-sv-customer-help-drawer]');
  assert.equal(await drawer.getByRole('tab', { name: /Orders & Lab-Verified/ }).getAttribute('aria-selected'), 'true');
  const prefill = drawer.locator('[data-ot-inquiry]');
  assert.match(await prefill.innerText(), expected);
  assert.doesNotMatch(await prefill.innerText(), /fixture@example\.test|DEMO-•••482|Unpublished/);
  await page.keyboard.press('Escape');
  assert.equal(await drawer.isVisible(), false);
  assert.equal(await drawer.locator('[data-ot-inquiry]').count(), 0);
  assert.ok(await trigger.evaluate(node => node === document.activeElement));
}

async function workflow(page, measured) {
  const samples = [];
  async function collect() {
    await waitForPaint(page);
    if (measured) samples.push(await page.evaluate(() => ({ ...window.__ot, path: location.pathname + location.search })));
  }

  await go(page, '/', '#SV10481');
  assert.equal(await parcel(page).count(), 1);
  assert.equal(await parcel(page).evaluate(card => card.offsetWidth === card.parentElement.clientWidth), true);
  assert.equal(await parcel(page).getByRole('heading').innerText(), 'Sea DDP Parcel');
  assert.equal(await btn(page, 'Customer care').count(), 1);
  if (page.viewportSize().width === 375) {
    const actions = outlet(page).locator('.sv-ot-summary .sv-ot-actions');
    assert.equal(await actions.evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length), 2);
  }
  assert.equal(await stage(page).getAttribute('data-ot-milestone'), 'DEPARTED_ORIGIN');
  assert.match(await stage(page).innerText(), /Vessel Departed/);
  assert.equal(await page.locator('[data-ot-milestone="DEST_HUB_ARRIVED"]').count(), 0);
  assert.equal(await page.getByText('Unpublished port').count(), 0);
  const carrierLink = parcel(page).getByRole('link', { name: /Track with Example Carrier/ });
  assert.equal(await carrierLink.getAttribute('href'), 'https://carrier.example.test/track/DEMO');
  assert.equal(await carrierLink.evaluate(node => getComputedStyle(node).textDecorationLine), 'underline');
  assert.equal(await carrierLink.evaluate(node => getComputedStyle(node).color), 'rgb(37, 35, 33)');
  const controls = await page.locator('.sv-ot :is(button, input, a, summary)').evaluateAll(nodes => nodes.filter(node => node.getClientRects().length)
    .map(node => [node.getBoundingClientRect().width, node.getBoundingClientRect().height, getComputedStyle(node).transform]));
  assert.ok(controls.every(([w, h, transform]) => w >= 44 && h >= 44 && transform === 'none'));
  await waitForPaint(page);

  const disclosure = parcel(page).getByText('Carrier updates', { exact: true });
  for (let i = 0; i < 6; i++) {
    await disclosure.click();
    assert.equal(await disclosure.evaluate(node => node.parentElement.open), i % 2 === 0);
    await waitForPaint(page);
  }
  await btn(outlet(page), 'Copy order number').click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '#SV10481');
  await btn(parcel(page), 'Copy tracking #').click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'DEMO-•••482');
  await btn(outlet(page), 'Refresh status').click();
  await page.getByRole('heading', { name: '#SV10481' }).waitFor();
  await waitForPaint(page);
  await checkHelp(page, btn(outlet(page), 'Customer care'), /#SV10481\s+Shipping choice: Sea DDP\s+Latest published status: Vessel Departed/);
  await btn(outlet(page), 'Track another order').click();
  assert.equal(await page.getByLabel('Order number', { exact: true }).inputValue(), '');
  await collect();

  await go(page, '/?case=air', '#SV10482');
  assert.equal(await parcel(page).count(), 1);
  assert.equal(await parcel(page).evaluate(card => card.offsetWidth === card.parentElement.clientWidth), true);
  assert.match(await stage(page).innerText(), /Arrived at Destination Airport/);
  assert.match(await page.locator('[data-ot-milestone="DEPARTED_ORIGIN"]').innerText(), /Flight Departed/);
  assert.equal(await page.locator('[data-ot-milestone="CUSTOMS_CLEARED"],[data-ot-milestone="OUT_FOR_DELIVERY"]').count(), 0);
  await collect();

  await checkSplit(page);
  await parcel(page).nth(1).getByText('Parcel contents', { exact: true }).click();
  assert.equal(await page.getByText(/Privilege Companion.*\$0\.00/).isVisible(), true);
  assert.equal(await page.locator('[data-ot-milestone="OUT_FOR_DELIVERY"]').count(), 1);
  await collect();

  await go(page, '/en-gb/?case=track-a&mode=mto', '#SV10484');
  assert.equal(await btn(page, 'MTO Studio').getAttribute('aria-pressed'), 'true');
  assert.match(await outlet(page).innerText(), /GB \/ GBP[\s\S]*7-Day Dispatch[\s\S]*Satin graphite[\s\S]*STUDIO SAMPLE/);
  await btn(page, 'All Orders').click();
  await page.getByRole('heading', { name: '#SV10484' }).waitFor();
  await collect();

  await go(page, '/en-ca/?case=track-b', '#SV10485');
  assert.equal(await parcel(page).evaluate(card => card.offsetWidth === card.parentElement.clientWidth), true);
  await parcel(page).getByText('Parcel contents', { exact: true }).click();
  const canada = await outlet(page).innerText();
  for (const term of ['CA / CAD', 'affiliated Dongguan hub', 'Wall Niche Display Cabinet',
    'Up to 3 business days (72h) Research Processing Days', 'Studio Companion Perk · $0.00', 'C$48.00', 'CA$24.00']) {
    assert.ok(canada.includes(term), term);
  }
  assert.doesNotMatch(canada, /HKD|HK\$|Food-Contact|Unpublished food|7-Day Express|Investment|Privilege Companion/);
  await collect();

  await go(page, '/?case=new-order', '#SV10486');
  assert.deepEqual(await page.locator('[data-ot-milestone]').evaluateAll(nodes => nodes.map(n => n.dataset.otMilestone)), ['ORDER_PLACED']);
  assert.equal(await stage(page).getAttribute('data-ot-milestone'), 'ORDER_PLACED');
  assert.equal(await parcel(page).getByText('Carrier updates').count(), 0);
  assert.equal(await btn(parcel(page), 'Copy tracking #').count(), 0);
  await collect();

  await go(page, '/?case=new-order&outcome=exception', '#SV10486');
  const exception = page.locator('.sv-ot-exception');
  assert.match(await exception.innerText(), /Shipment update/);
  await checkHelp(page, btn(exception, 'Customer care'), /Order Placed \(shipment exception\)/);
  await collect();

  await go(page, '/?case=new-order&outcome=queued', 'Your order is syncing');
  await checkHelp(page, btn(outlet(page), 'Customer care'), /Your order is syncing/);
  await collect();

  await page.goto(portal + '/?case=new-order&outcome=timeout');
  await page.getByLabel('Order number', { exact: true }).fill('#SV10486');
  await page.getByLabel('Email or postal code', { exact: true }).fill('482');
  const start = Date.now();
  await btn(page, 'Find order').click();
  await page.getByRole('heading', { name: 'Tracking took too long to respond' }).waitFor();
  assert.ok(Date.now() - start >= 2900 && Date.now() - start < 4750);
  await checkHelp(page, btn(outlet(page), 'Customer care'), /#SV10486[\s\S]*Tracking took too long to respond/);
  await collect();

  const request = page.locator('[data-ot-request-outlet]');
  await go(page, '/?code=SV-RQ01-DEMO', 'Proposal awaiting your decision');
  assert.equal(new URL(page.url()).searchParams.has('code'), false);
  assert.equal(await btn(page, 'MTO Request').getAttribute('aria-pressed'), 'true');
  assert.deepEqual(await request.locator('[data-request-action]').evaluateAll(nodes => nodes.map(n => n.dataset.requestAction)),
    ['confirm', 'ship', 'more', 'cancel']);
  assert.match(await request.innerText(), /Proposal held until[\s\S]*Display cabinet[\s\S]*Sea DDP/i);
  await request.getByRole('radio', { name: /Air DDP/ }).check();
  await btn(request, 'Save shipping choice').click();
  await page.getByText('Request updated.', { exact: true }).waitFor();
  assert.ok(await request.getByRole('radio', { name: /Air DDP/ }).isChecked());
  await request.getByRole('checkbox', { name: /Display cabinet/ }).check();
  await btn(request, 'Confirm selection').click();
  await request.getByRole('heading', { name: 'Confirmed · payment pending' }).waitFor();
  assert.equal(await request.getByRole('link', { name: 'Continue to payment' }).count(), 1);
  await collect();

  await go(page, '/?code=SV-RQ02-DEMO', 'Research in progress');
  assert.match(await request.innerText(), /Up to 3 business days \(72h\) Research Processing Days/);
  await request.getByText('Request updates', { exact: true }).click();
  assert.ok(await request.getByText(/reviewing non-food materials/).isVisible());
  await btn(request, 'Cancel request').click();
  await request.getByRole('heading', { name: 'Request closed' }).waitFor();
  assert.equal(await request.locator('[data-request-action], [data-ot-payment]').count(), 0);
  await collect();

  await go(page, '/?code=SV-RQ03-DEMO', 'Request closed');
  assert.equal(await request.locator('[data-request-action], [data-ot-payment]').count(), 0);
  await collect();

  await go(page, '/?code=SV-RQ04-DEMO', 'Order processing');
  assert.ok(await request.getByRole('heading', { name: '#SV10481' }).isVisible());
  assert.equal(await request.getByRole('heading', { name: 'No tracking records in this view' }).count(), 0);
  assert.equal(await request.locator('[data-request-action], [data-ot-payment]').count(), 0);
  assert.match(await stage(page).first().innerText(), /Vessel Departed/);
  await checkHelp(page, btn(request, 'Customer care'), /#SV10481\s+Shipping choice: Sea DDP\s+Latest published status: Vessel Departed/);
  await collect();

  await go(page, '/?mode=request', 'Look up a studio request');
  await page.getByLabel('Request code or codes').fill('SV-RQ01-DEMO, SV-RQ03-DEMO');
  await btn(page, 'Find request').click();
  await request.getByRole('heading', { name: 'Matching requests' }).waitFor();
  await btn(request, 'SV-RQ03-DEMO').click();
  await request.getByRole('heading', { name: 'Request closed' }).waitFor();
  await collect();

  await go(page, '/?code=SV-RQ01-DEMO&outcome=conflict', 'Proposal awaiting your decision');
  await btn(request, 'Cancel request').click();
  await page.getByText(/This request has changed/).waitFor();
  assert.equal(await request.locator('[data-request-action]').count(), 4);
  await collect();

  await page.goto(portal + '/?code=SV-RQ01-DEMO&outcome=limited');
  await page.getByText(/45 seconds/).waitFor();
  await collect();
  return samples;
}

async function contextFor(size) {
  return browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: Boolean(size.mobile), hasTouch: Boolean(size.mobile), deviceScaleFactor: 1,
    locale: 'en-US', colorScheme: 'light', permissions: ['clipboard-read', 'clipboard-write'],
  });
}

try {
  await new Promise((ready, fail) => {
    server.stdout.once('data', ready);
    server.once('error', fail);
    server.once('exit', code => fail(new Error('Preview server exited ' + code)));
  });
  await mkdir(output, { recursive: true });
  browser = await chromium.launch({
    executablePath: process.env.OT_CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
  });
  for (const size of sizes) {
    for (const cpu of [1, 4]) {
      const context = await contextFor(size);
      await context.addInitScript(instrument);
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      const errors = [], external = [];
      page.on('pageerror', error => errors.push(String(error)));
      page.on('request', request => { if (!request.url().startsWith(portal + '/')) external.push(request.url()); });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
      await cdp.send('Tracing.start', {
        categories: 'devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.stack,blink.user_timing',
        transferMode: 'ReturnAsStream',
      });
      const samples = await workflow(page, true);
      const raw = await endTrace(cdp);
      const trace = JSON.parse(raw).traceEvents;
      const traceFile = `trace-${size.width}-${cpu}x.json.gz`;
      await writeFile(resolve(output, traceFile), gzipSync(raw));
      const longTasks = samples.flatMap(sample => traceAttribution(trace, sample));
      const { count, p95 } = interactionP95(samples);
      const summary = {
        viewport: size.name, width: size.width, height: size.height, cpu, cls: Math.max(...samples.map(sample => maxSessionCLS(sample.shifts))),
        p95, count, unwaived: longTasks.filter(task => task.owner === 'unwaived').length,
        frozen: longTasks.filter(task => task.owner.startsWith('frozen-')).length, longTasks, traceFile,
      };
      await writeFile(resolve(output, `actions-${size.width}-${cpu}x.json`), JSON.stringify(samples, null, 2));
      console.log(JSON.stringify({ ...summary, longTasks: undefined }));
      assert.deepEqual(errors, []);
      assert.deepEqual(external, []);
      rows.push(summary);
      await context.close();
    }
  }

  const shots = [
    [sizes[0], '/?code=SV-RQ01-DEMO', 'Proposal awaiting your decision', '01-request-decision-1440'],
    [sizes[0], '/?code=SV-RQ04-DEMO', 'Order processing', '02-request-linked-1440'],
    [sizes[2], '/?case=air', '#SV10482', '03-mobile-375'],
  ];
  const pixels = [];
  for (const [size, path, heading, name] of shots) {
    const context = await contextFor(size);
    const page = await context.newPage();
    await go(page, path, heading);
    await saveShot(page, name, size.width !== 3840);
    const png = await readFile(resolve(output, name + '.png'));
    const counts = await page.evaluate(async base64 => {
      const image = new Image();
      image.src = 'data:image/png;base64,' + base64;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);
      const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let white = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] === 255 && data[i + 1] === 255 && data[i + 2] === 255 && data[i + 3] === 255) white++;
      }
      return { width: canvas.width, height: canvas.height, white };
    }, png.toString('base64'));
    pixels.push({ name: name + '.png', ...counts });
    await context.close();
  }
  await writeFile(resolve(output, 'browser-evidence.json'), JSON.stringify({ browser: browser.version(), rows, pixels }, null, 2) + '\n');
  assert.ok(pixels.every(shot => shot.white === 0), JSON.stringify(pixels));
  assert.ok(rows.every(row => row.cls === 0 && row.p95 <= 65 && row.unwaived === 0 && row.frozen === 0), 'R2 performance matrix did not pass');
} finally {
  await browser?.close();
  server.kill();
}
