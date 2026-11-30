// node s0_check.mjs <repo> <out.json>  — Cold P2 S0: 0 canvas, 0 getContext, 375px no h-scroll, images decoded
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('/home/antigravity/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const [repo, out] = process.argv.slice(2);
const T = { '.html': 'text/html', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const f = path.join(repo, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise((r) => srv.listen(0, r));
const url = `http://127.0.0.1:${srv.address().port}/u-runs/ag/VP/P1/bundle-child-u1-rerun-v01/cold_p2/s0_zero_webgl_test.html`;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const res = [];
for (const [w, h, dpr] of [[375, 812, 3], [1440, 900, 2]]) {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
  await p.addInitScript(() => { window.__ctx = 0; const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (...a) { window.__ctx++; return o.apply(this, a); }; });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(url); await p.waitForLoadState('networkidle');
  const r = await p.evaluate(() => ({ canvas: document.querySelectorAll('canvas').length, getContextCalls: window.__ctx,
    imgs: [...document.images].map((i) => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth === 640 })),
    scrollWidth: document.documentElement.scrollWidth, text: document.body.innerText, lang: document.documentElement.lang }));
  await p.screenshot({ path: path.join(path.dirname(out), `s0_cold_p2_${w}x${h}_dpr${dpr}.png`) });
  res.push({ viewport: `${w}x${h}@${dpr}x`, ...r, noUndefined: !/undefined|·\s*·/.test(r.text), zeroWebGL: r.canvas === 0 && r.getContextCalls === 0,
    noHScroll: r.scrollWidth <= w, allDecoded: r.imgs.every((i) => i.ok), pageErrors: errs });
  await p.close();
}
await browser.close(); srv.close();
const summary = { pass: res.every((x) => x.zeroWebGL && x.noHScroll && x.allDecoded && x.noUndefined && !x.pageErrors.length), res };
fs.writeFileSync(out, JSON.stringify(summary, null, 2)); console.log(JSON.stringify({ pass: summary.pass, rows: res.map((x) => [x.viewport, x.canvas, x.getContextCalls, x.scrollWidth, x.allDecoded]) }));
