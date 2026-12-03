// Renders the S0 cold bases (4000K, transparent, lid 72deg) + S3 4100K reference frames from the SAME
// frozen tray_view camera, and exports the bay projection (rim/floor/card quads) for the 2D mapping layer.
// Usage: node render_cold.mjs   (from _trial/build)
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { serve, bundle, browser, TRIAL, rel } from './pw.mjs';

const OUT = path.join(TRIAL, 'cold2d');
const REF = path.join(TRIAL, 'build/.cache/ref');
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(REF, { recursive: true });
const VARIANTS = [
  { tag: 'desktop', mobile: false, w: 1600, fullH: 1000, lod: 'model/lod0/Child_Tray_B.glb' },
  { tag: 'mobile', mobile: true, w: 800, fullH: 500, lod: 'model/lod1/Child_Tray_B_lod1.glb' },
];
const HEADROOM = 0.2;
const S = await serve();
const js = await bundle(path.join(TRIAL, 'build/harness/studio.mjs'), 'studio.js');
const html = path.join(TRIAL, 'build/.cache/studio.html');
fs.writeFileSync(html, `<!doctype html><body style="margin:0"><script src="${js}"></script></body>`);
const b = await browser();
const summary = {};
for (const V of VARIANTS) {
  const H = Math.round(V.fullH * (1 + HEADROOM));
  const shots = {};
  for (const [name, o] of [['cold_4000K', { kelvin: 4000, transparent: true }], ['s3_4100K', { kelvin: 4100, transparent: false }], ['s3_4100K_alpha', { kelvin: 4100, transparent: true }]]) {
    const ctx = await b.newContext({ viewport: { width: V.w, height: H } });
    const p = await ctx.newPage();
    await p.goto(`http://127.0.0.1:${S.port}${rel(html)}`);
    await p.evaluate(async (a) => window.SVStudio.init(a), { url: rel(path.join(TRIAL, V.lod)), preset: 'tray_view', mobile: V.mobile, lidDeg: 72, w: V.w, h: V.fullH, headroom: HEADROOM, ...o });
    const png = Buffer.from((await p.evaluate(() => window.SVStudio.render())).split(',')[1], 'base64');
    fs.writeFileSync(path.join(REF, `${V.tag}_${name}.png`), png);
    shots[name] = png;
    if (name === 'cold_4000K') {
      const proj = await p.evaluate(() => window.SVStudio.projectBays());
      const norm = (pt) => [+(pt[0] / proj.viewport[0]).toFixed(5), +(pt[1] / proj.viewport[1]).toFixed(5)];
      const out = {
        schema: 'sv-bundle-cold2d-projection/1', model: 'Child_Tray_B', lod: V.lod.split('/')[1], camera_preset: 'tray_view', variant: V.tag,
        kelvin_cold: 4000, kelvin_s3: 4100, lid_deg: 72, headroom: HEADROOM, viewport_px: proj.viewport, aspect: '4:3', camera: proj.camera,
        quad_order: { rim: 'opening at rim height: back-left, back-right, front-right, front-left', floor: 'same order at floor', card: 'leaning postcard TL, TR, BR, BL' },
        grid: { rows: 2, cols: 3, order: 'row 0 = back (bays 1-3), row 1 = front (bays 4-6), cols left->right' },
        bays: proj.bays.map((bb) => ({ bay: bb.bay, index: bb.index, row: bb.row, col: bb.col, bonusEligible: bb.bonusEligible,
          rim: bb.rim.map(norm), floor: bb.floor.map(norm), card: bb.card.map(norm), tile: bb.tile.map(norm), center: norm(bb.center), floorCenter: norm(bb.floorCenter) })),
        anchors: { HS_SV_CREST: norm(proj.HS_SV_CREST), SVFX_ms_dock: norm(proj.SVFX_ms_dock), SVFX_seam_seal: norm(proj.SVFX_seam_seal) },
      };
      fs.writeFileSync(path.join(OUT, `bay-projection.${V.tag}.json`), JSON.stringify(out, null, 1) + '\n');
    }
    await ctx.close();
  }
  const webp = path.join(OUT, `SV_COLD_B_4000K_empty_tray_6bay_${V.tag}.webp`);
  await sharp(shots.cold_4000K).webp({ lossless: true, effort: 6 }).toFile(webp);
  summary[V.tag] = { webp: path.basename(webp), bytes: fs.statSync(webp).size, px: [V.w, H] };
  console.log(V.tag, summary[V.tag]);
}
await b.close(); S.close();
fs.writeFileSync(path.join(OUT, 'cold-bases.json'), JSON.stringify(summary, null, 2) + '\n');
