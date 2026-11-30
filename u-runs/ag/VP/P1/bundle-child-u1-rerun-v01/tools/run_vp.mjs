// node run_vp.mjs <repo> <outdir>
import { createRequire } from 'node:module';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('/home/antigravity/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const [repo, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const HERE = path.dirname(new URL(import.meta.url).pathname);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const f = u.startsWith('/__h/') ? path.join(HERE, u.slice(5)) : path.join(repo, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
});
await new Promise((r) => srv.listen(0, r)); const base = `http://127.0.0.1:${srv.address().port}`;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
const MODELS = { D8: '/__h/src/D8_Child_Tray_merged.glb', VP01: '/u-runs/ag/VP/P1/bundle-child-u1-rerun-v01/models/Child_Tray_VP01.glb' };
const VIEWS = [
  { name: 'tray_view_open72', preset: 'tray_view', lid: 72 },
  { name: 'bay_grid_open72', preset: 'bay_grid', lid: 72 },
  { name: 'sv_fold_open72', preset: 'sv_fold', lid: 72 },
  { name: 'chamfer_waist_closeup', preset: 'chamfer_waist', lid: 0 },
];
const res = { env: {}, stats: {}, shots: [], p1: [] };
async function page(dpr, w = 800, h = 600) {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`${base}/__h/render.html?w=${w}&h=${h}`); await p.waitForFunction('window.__ready === true', null, { timeout: 30000 });
  p.__errs = errs; return p;
}
const ONLY_P2 = !!process.env.ONLY_P2;
for (const dpr of (ONLY_P2 ? [] : [1, 2, 3])) {
  const p = await page(dpr);
  res.env['dpr' + dpr] = { gpu: await p.evaluate(() => window.__gpu), dpr: await p.evaluate(() => devicePixelRatio) };
  for (const [mk, url] of Object.entries(MODELS)) {
    const st = await p.evaluate((u) => window.load(u), url); res.stats[mk] = st;
    for (const v of VIEWS) {
      const calls = await p.evaluate((o) => window.view(o), v);
      const file = `${mk}_${v.name}_${dpr * 100}pct.png`;
      await p.locator('#c').screenshot({ path: path.join(out, 'raw', file) });
      res.shots.push({ model: mk, view: v.name, dpr, file, drawCalls: calls });
    }
    if (dpr === 1) { // measurement pass: transparent bg for warm/cool ratio
      await p.evaluate(() => window.view({ preset: 'tray_view', lid: 72, transparent: true }));
      await p.locator('#c').screenshot({ path: path.join(out, 'raw', `${mk}_tray_view_open72_alpha.png`), omitBackground: true });
    }
  }
  res.env['dpr' + dpr].pageErrors = p.__errs; await p.close();
}
// Cold P2 2D (S0 0-WebGL consumers): orthographic 90 deg top, transparent, lid hidden, bay N populated
{
  const p = await page(1, 640, 480);
  await p.evaluate((u) => window.load(u), MODELS.VP01);
  for (let i = 1; i <= 6; i++) {
    await p.evaluate((n) => window.view({ preset: 'top', top: true, transparent: true, hideLid: true, lid: 72, focusBay: 'bay_' + n }), i);
    await p.locator('#c').screenshot({ path: path.join(out, 'raw', `cold_p2_0${i}_rgba.png`), omitBackground: true });
  }
  // same-source reference: identical camera, opaque paper background
  await p.evaluate(() => window.view({ preset: 'top', top: true, transparent: false, hideLid: true, lid: 72, focusBay: 'bay_1' }));
  await p.locator('#c').screenshot({ path: path.join(out, 'raw', `cold_p2_ref_opaque.png`) });
  await p.close();
}
for (const [w, h, mobile] of (ONLY_P2 ? [] : [[800, 600, false], [375, 812, true]])) {
  const p = await page(2, w, h); await p.evaluate((u) => window.load(u), MODELS.VP01);
  res.p1.push(await p.evaluate((m) => window.p1check({ mobile: m }), mobile)); await p.close();
}
await browser.close(); srv.close();
if (!ONLY_P2) fs.writeFileSync(path.join(out, 'render_run.json'), JSON.stringify(res, null, 2));
console.log(JSON.stringify({ stats: res.stats, p1: res.p1.map((x) => ({ mobile: x.mobile, pass: x.pass, bays: x.bays.map((b) => `${b.id}:${b.wPx}x${b.hPx}:${b.hit}`) })), env: res.env }, null, 1));
