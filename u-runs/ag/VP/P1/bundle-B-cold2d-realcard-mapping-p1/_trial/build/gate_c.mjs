// Gate C · dual-engine runtime check (three.js GLTFLoader + R3F/drei useGLTF) in headless Chrome.
// Writes gates/gate_c_dual_engine.json. Usage: node gate_c.mjs   (from _trial/build)
// NOTE: headless Chrome here renders through SwiftShader (CPU, no GPU) — fps numbers are a floor, not a device claim.
import fs from 'node:fs';
import path from 'node:path';
import { serve, bundle, browser, TRIAL, rel } from './pw.mjs';

const LODS = [
  { tag: 'lod0', file: 'model/lod0/Child_Tray_B.glb', mobile: false, w: 1280, h: 800, parseBudgetMs: 1500 },
  { tag: 'lod1', file: 'model/lod1/Child_Tray_B_lod1.glb', mobile: true, w: 375, h: 308, parseBudgetMs: 1500 },
  { tag: 'lod2', file: 'model/lod2/Child_Tray_B_lod2.glb', mobile: true, w: 375, h: 308, parseBudgetMs: 1500 },
];
const RUNS = 6;
const S = await serve();
const studio = await bundle(path.join(TRIAL, 'build/harness/studio.mjs'), 'studio.js');
const r3f = await bundle(path.join(TRIAL, 'build/harness/r3f.jsx'), 'r3f.js');
const cache = path.join(TRIAL, 'build/.cache');
fs.writeFileSync(path.join(cache, 'studio.html'), `<!doctype html><body style="margin:0"><script src="${studio}"></script></body>`);
fs.writeFileSync(path.join(cache, 'r3f.html'), `<!doctype html><body style="margin:0"><script src="${r3f}"></script></body>`);
const base = `http://127.0.0.1:${S.port}`;

const out = { gate: 'C', date: new Date().toISOString(), env: {}, gltfloader: {}, r3f: {}, verdict: null, notes: [] };
const b = await browser();
out.env.browser = 'Google Chrome ' + b.version() + ' headless, ANGLE SwiftShader (CPU rasteriser, no GPU)';
out.env.three = JSON.parse(fs.readFileSync(path.join(TRIAL, 'build/node_modules/three/package.json'))).version;
out.env.r3f = JSON.parse(fs.readFileSync(path.join(TRIAL, 'build/node_modules/@react-three/fiber/package.json'))).version;
out.env.drei = JSON.parse(fs.readFileSync(path.join(TRIAL, 'build/node_modules/@react-three/drei/package.json'))).version;
let fail = 0;

for (const L of LODS) {
  const runs = [];
  let detail = null;
  for (let i = 0; i < RUNS; i++) {
    const ctx = await b.newContext({ viewport: { width: L.w, height: Math.round(L.h * 1.2) } });
    const p = await ctx.newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto(`${base}${rel(path.join(cache, 'studio.html'))}`);
    const t = await p.evaluate(async (o) => window.SVStudio.init(o), { url: rel(path.join(TRIAL, L.file)), mobile: L.mobile, w: L.w, h: L.h, headroom: 0.2, kelvin: 4100 });
    runs.push({ run: i + 1, fetchMs: t.fetchMs, parseMs: t.parseMs, loadParseMs: t.loadParseMs, firstFrameMs: t.firstFrameMs });
    if (i === RUNS - 1) {
      const minY = await p.evaluate(() => window.SVStudio.minY());
      const bays = await p.evaluate(() => window.SVStudio.measureBays());
      const fps = await p.evaluate(() => window.SVStudio.fpsProbe(2000));
      const ctxCount = await p.evaluate(() => document.querySelectorAll('canvas').length);
      detail = { tris: t.tris, meshes: t.meshes, materialCount: t.materialCount, materials: t.materials, nodes: t.nodes, renderer: t.renderer,
        minY, bayClearanceAudit: bays, swiftshaderFps2s: fps, canvases: ctxCount, pageErrors: errs };
    }
    await ctx.close();
  }
  const lp = runs.map((r) => r.loadParseMs);
  const warm = lp.slice(1).sort((a, b) => a - b);
  const req = ['Child_Tray_B', 'HS_BAY_GRID', 'bay_1', 'bay_2', 'bay_3', 'bay_4', 'bay_5', 'bay_6', 'HS_SV_CREST', 'SVFX_seam_seal', 'SVFX_ms_dock', 'lid_hinge'];
  const missing = req.filter((n) => !detail.nodes.includes(n));
  const clearOk = detail.bayClearanceAudit.every((x) => x.innerWidthMm >= 80 - 0.05 && x.innerDepthMm >= 86 - 0.05 && x.heightToRimMm >= 28.5 - 0.05);
  const res = {
    runs, firstRunLoadParseMs: lp[0], warmMedianLoadParseMs: warm[Math.floor(warm.length / 2)], warmMaxLoadParseMs: warm[warm.length - 1],
    maxParseMs: Math.max(...runs.map((r) => r.parseMs)), budgetMs: L.parseBudgetMs, missingAnchors: missing, clearanceOk: clearOk,
    minYOk: detail.minY.min[1] >= -1e-6, ...detail,
  };
  res.pass = res.maxParseMs < L.parseBudgetMs && res.warmMaxLoadParseMs < L.parseBudgetMs && !missing.length && clearOk && res.minYOk && !detail.pageErrors.length;
  if (!res.pass) fail++;
  out.gltfloader[L.tag] = res;
  console.log(L.tag, 'GLTFLoader', JSON.stringify({ first: lp[0], warmMed: res.warmMedianLoadParseMs, parseMax: res.maxParseMs, fps: detail.swiftshaderFps2s, clearOk, minY: detail.minY.min[1], pass: res.pass }));

  // R3F / useGLTF
  const rr = [];
  for (let i = 0; i < 3; i++) {
    const ctx = await b.newContext({ viewport: { width: 640, height: 400 } });
    const p = await ctx.newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto(`${base}${rel(path.join(cache, 'r3f.html'))}`);
    const r = await p.evaluate((u) => Promise.race([window.runR3F(u), new Promise((_, ko) => setTimeout(() => ko('timeout 15s'), 15000))]), rel(path.join(TRIAL, L.file))).catch((e) => ({ error: String(e) }));
    rr.push({ ...r, pageErrors: errs });
    await ctx.close();
  }
  const ok = rr.every((r) => !r.error && !r.missingAnchors?.length && r.tris === detail.tris && !r.pageErrors.length);
  if (!ok) fail++;
  out.r3f[L.tag] = { runs: rr, pass: ok };
  console.log(L.tag, 'R3F', JSON.stringify(rr.map((r) => r.error || r.mountToReadyMs)), ok);
}
await b.close(); S.close();
out.notes.push('loadParseMs = fetch(no-store, local static server) + GLTFLoader.parse; shader compile / first draw excluded and reported separately as R3F firstFramesMs.');
out.notes.push('Run 1 of each LOD includes headless browser cold start effects; warm figures are runs 2..6 in fresh contexts.');
out.notes.push('History: an earlier run timed fetch AFTER renderer+PMREM creation and saw sporadic 3080-4832 ms fetch stalls caused by the SwiftShader GPU-process backlog (resource timing on an idle page showed 5-11 ms). The harness now measures load+parse before any WebGL work; firstFrameMs (compile+render+readPixels sync) is reported separately.');
out.notes.push('SwiftShader fps is a CPU-rasteriser floor and is NOT used as a pass criterion.');
out.verdict = fail ? `FAIL (${fail} sub-checks)` : 'PASS';
fs.writeFileSync(path.join(TRIAL, 'gates/gate_c_dual_engine.json'), JSON.stringify(out, null, 2) + '\n');
console.log('Gate C', out.verdict);
process.exit(fail ? 1 : 0);
