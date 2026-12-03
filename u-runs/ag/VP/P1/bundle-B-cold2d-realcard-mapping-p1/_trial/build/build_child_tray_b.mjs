// SpaceVanta · Child_Tray_B P1 source-model builder (LOD0 / LOD1 / LOD2).
// Run: node build_child_tray_b.mjs <outDir>
// Unique physical source model for the home fusion state and /pages/bundles (same visuals; permissionScope differs only at runtime).
// SFX-3: no effect curves are baked in. Only clip_lid_toggle is kept so the frozen L5@v02 driver keeps working;
// P2 externalises every curve to bundle-tray-b.json.
import { Document, NodeIO } from '@gltf-transform/core';
import { KHRMaterialsAnisotropy, KHRMaterialsEmissiveStrength, KHRMaterialsUnlit } from '@gltf-transform/extensions';
import { weld, tangents, prune } from '@gltf-transform/functions';
import { generateTangents } from 'mikktspace';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Soup, rrect, loft, cap, prismWall, cylinderX, numeralPolys, prng, MM } from './geom.mjs';

const OUT = process.argv[2] || path.resolve('../model');

// ---------- frozen physical spec (L5@v02 anchors kept 1:1) ----------
const W = 280, D = 210, R = 10, H = 36, FLOOR_Y = 7.5;   // motherRig nominal 280x210x36
const C_TOP = 3.0, C_BOT = 1.2;                 // 45° outer chamfers (bevelSize == bevelThickness)
const CLEAR = { w: 80.0, d: 86.0, h: 28.5 }, SAFETY = 2.0, LINER_T = 0.6;
const HOLE = { w: CLEAR.w + 2 * LINER_T, d: CLEAR.d + 2 * LINER_T, r: 3.0 + LINER_T };
const BAYS = [[-86, -47], [0, -47], [86, -47], [-86, 47], [0, 47], [86, 47]];
const HINGE = { y: H, z: -D / 2, r: 2.6 };            // rear top edge == L5@v02 lid_hinge [0, 0.036, -0.105]
const LID_GAP = 0.2;                                     // closed-pose air gap (no z-fighting with the rim deck)
const LID = { t: 7.0, cBot: 1.5, cTop: 2.5 };

const LODS = {
  0: { tag: 'lod0', file: 'Child_Tray_B.glb', outerSeg: 20, holeSeg: 12, linerSeg: 12, hingeSeg: 48, crestSub: 4,
       numerals: true, cove: true, holeChamfer: 0.8, crestFold: true, normalMap: 512, aniso: true, shadow: 0 },
  1: { tag: 'lod1', file: 'Child_Tray_B_lod1.glb', outerSeg: 5, holeSeg: 3, linerSeg: 3, hingeSeg: 14, crestSub: 1,
       numerals: false, cove: false, holeChamfer: 0.8, crestFold: true, normalMap: 256, aniso: true, shadow: 128 },
  2: { tag: 'lod2', file: 'Child_Tray_B_lod2.glb', outerSeg: 2, holeSeg: 1, linerSeg: 1, hingeSeg: 8, crestSub: 1,
       numerals: false, cove: false, holeChamfer: 0, crestFold: false, normalMap: 0, aniso: false, shadow: 64 },
};

// Five-stage anisotropic brushed gunmetal 0.38 -> 0.24 (equal 0.035 steps) + crest + paper + seam (+ T2-B shadow on LOD1/2).
const MATS = {
  mat_metal_recess:   { c: [0.030713, 0.035601, 0.051269], m: 0.62, r: 0.380, metal: true },
  mat_metal_gunmetal: { c: [0.052, 0.060, 0.082], m: 0.645, r: 0.345, metal: true },
  mat_metal_slate:    { c: [0.102242, 0.116971, 0.155926], m: 0.67, r: 0.310, metal: true },
  mat_metal_steel:    { c: [0.258183, 0.287441, 0.341914], m: 0.695, r: 0.275, metal: true },
  mat_metal_pewter:   { c: [0.473531, 0.502886, 0.552011], m: 0.72, r: 0.240, metal: true },
  mat_crest_silver:   { c: [0.708376, 0.693872, 0.701102], m: 0.74, r: 0.26 },
  mat_crest_specular: { c: [0.887923, 0.879622, 0.871367], m: 0.76, r: 0.22 },
  mat_inner_paper:    { c: [0.964686, 0.930111, 0.871367], m: 0.0, r: 0.88 },
  mat_inner_paper_subtle: { c: [0.854993, 0.806952, 0.730461], m: 0.0, r: 0.90 },
  mat_seam_mid:       { c: [0.205079, 0.417885, 0.730461], m: 0.10, r: 0.42, e: [0.045117, 0.091935, 0.160701] },
  mat_seam_blue:      { c: [0.012286, 0.147027, 1.0], m: 0.08, r: 0.30, e: [0.005652, 0.067632, 0.46], es: 1.0 },
  mat_contact_shadow: { c: [0.16, 0.14, 0.12], unlit: true, blend: true },
};

// ---------- textures (deterministic) ----------
async function brushedNormal(size) {
  const rnd = prng(0x5f3759df + size);
  const buf = Buffer.alloc(size * size * 3);
  const rows = new Float32Array(size);
  let acc = 0;
  for (let v = 0; v < size; v++) { acc = acc * 0.55 + (rnd() - 0.5); rows[v] = acc; }
  for (let v = 0; v < size; v++) {
    const s = (rows[(v + 1) % size] - rows[(v + size - 1) % size]) * 0.09;
    for (let u = 0; u < size; u++) {
      const band = ((u >> 5) & 1) ? 0.004 : -0.004;           // faint stroke-length variation along the grain
      const nx = band, ny = s, nz = 1;
      const l = Math.hypot(nx, ny, nz);
      const i = (v * size + u) * 3;
      buf[i] = Math.round((nx / l * 0.5 + 0.5) * 255);
      buf[i + 1] = Math.round((ny / l * 0.5 + 0.5) * 255);
      buf[i + 2] = Math.round((nz / l * 0.5 + 0.5) * 255);
    }
  }
  return sharp(buf, { raw: { width: size, height: size, channels: 3 } }).png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer();
}
async function contactShadow(size) {
  // T2-B baked contact AO: rounded-rect falloff, warm (never pure black), alpha carries the occlusion.
  const buf = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (x + 0.5) / size * 2 - 1, v = (y + 0.5) / size * 2 - 1;
    const dx = Math.max(Math.abs(u) - 0.80, 0) / 0.20, dy = Math.max(Math.abs(v) - 0.78, 0) / 0.22;
    const d = Math.min(Math.hypot(dx, dy), 1);
    const a = Math.pow(1 - d, 2.2) * 0.55;
    const i = (y * size + x) * 4;
    buf[i] = 255; buf[i + 1] = 255; buf[i + 2] = 255; buf[i + 3] = Math.round(a * 255);
  }
  return sharp(buf, { raw: { width: size, height: size, channels: 4 } }).png({ compressionLevel: 9 }).toBuffer();
}

// ---------- parts ----------
function buildBody(L) {
  const s = new Soup();
  const outer = { w: W, d: D, r: R, seg: L.outerSeg };
  const bandMat = ['mat_metal_recess', 'mat_metal_gunmetal', 'mat_metal_steel'];
  loft(s, outer, [{ off: C_BOT, y: 0 }, { off: 0, y: C_BOT }, { off: 0, y: H - C_TOP }, { off: C_TOP, y: H }], 1, (b) => bandMat[b]);
  cap(s, 'mat_metal_recess', rrect(W - 2 * C_BOT, D - 2 * C_BOT, R - C_BOT, L.outerSeg), [], 0, -1);
  const hc = L.holeChamfer;
  const holes = BAYS.map(([x, z]) => rrect(HOLE.w + 2 * hc, HOLE.d + 2 * hc, HOLE.r + hc, L.holeSeg, x, z));
  cap(s, 'mat_metal_slate', rrect(W - 2 * C_TOP, D - 2 * C_TOP, R - C_TOP, L.outerSeg), holes, H, 1);
  for (const [x, z] of BAYS) {
    const prof = hc > 0
      ? [{ off: -hc, y: H }, { off: 0, y: H - hc }, { off: 0, y: FLOOR_Y - LINER_T }]
      : [{ off: 0, y: H }, { off: 0, y: FLOOR_Y - LINER_T }];
    const mats = hc > 0 ? ['mat_metal_pewter', 'mat_metal_gunmetal'] : ['mat_metal_gunmetal'];
    loft(s, { w: HOLE.w, d: HOLE.d, r: HOLE.r, seg: L.holeSeg, cx: x, cz: z }, prof, 1, (b) => mats[b]);
  }
  // body-side hinge knuckles (outer pair)
  cylinderX(s, 'mat_metal_steel', -118, -92.5, HINGE.y, HINGE.z, HINGE.r, L.hingeSeg);
  cylinderX(s, 'mat_metal_steel', 92.5, 118, HINGE.y, HINGE.z, HINGE.r, L.hingeSeg);
  return s;
}

function buildLiner(L, idx) {
  // bay-local: origin = bay centre on the liner floor (world y = FLOOR_Y)
  const s = new Soup();
  const top = CLEAR.h - 0.8; // stops just below the pewter rim chamfer
  const cw = { w: CLEAR.w, d: CLEAR.d, r: 3.0, seg: L.linerSeg };
  let floorContour;
  if (L.cove) {
    loft(s, cw, [{ off: 0, y: top }, { off: 0, y: 1.5 }, { off: 0.1, y: 0.94 }, { off: 0.44, y: 0.44 }, { off: 0.94, y: 0.1 }, { off: 1.5, y: 0 }], 1,
      (b) => (b === 0 ? 'mat_inner_paper' : 'mat_inner_paper_subtle'), 40);
    floorContour = rrect(CLEAR.w - 3, CLEAR.d - 3, 1.5, L.linerSeg);
  } else {
    loft(s, cw, [{ off: 0, y: top }, { off: 0, y: 0 }], 1, () => 'mat_inner_paper', 40);
    floorContour = rrect(CLEAR.w, CLEAR.d, 3.0, L.linerSeg);
  }
  // paper edge ring between liner and metal hole
  cap(s, 'mat_inner_paper', rrect(HOLE.w, HOLE.d, HOLE.r, L.linerSeg), [rrect(CLEAR.w, CLEAR.d, 3.0, L.linerSeg)], top, 1, 40);
  let numerals = [];
  if (L.numerals) {
    const label = String(idx + 1).padStart(2, '0');
    const { polys } = numeralPolys(label, 9, -CLEAR.w / 2 + 6, -CLEAR.d / 2 + 6);   // back-left: visible from tray_view
    numerals = polys;
    for (const p of polys) {
      cap(s, 'mat_inner_paper_subtle', p, [], -0.45, 1, 40);
      prismWall(s, 'mat_inner_paper_subtle', p, -0.45, 0, -1, 40);
    }
  }
  cap(s, 'mat_inner_paper', floorContour, numerals, 0, 1, 40);
  return s;
}

function buildLid(L) {
  // lidPivot-local: origin = tray centre on the body rim plane (closed pose).
  const s = new Soup();
  const shape = { w: W, d: D, r: R, seg: L.outerSeg };
  const mats = ['mat_metal_steel', 'mat_metal_gunmetal', 'mat_metal_steel'];
  loft(s, shape, [{ off: LID.cBot, y: 0 }, { off: 0, y: LID.cBot }, { off: 0, y: LID.t - LID.cTop }, { off: LID.cTop, y: LID.t }], 1, (b) => mats[b]);
  cap(s, 'mat_metal_slate', rrect(W - 2 * LID.cTop, D - 2 * LID.cTop, R - LID.cTop, L.outerSeg), [], LID.t, 1);
  const inner = rrect(W - 16, D - 16, R - 6, L.outerSeg);
  cap(s, 'mat_metal_gunmetal', rrect(W - 2 * LID.cBot, D - 2 * LID.cBot, R - LID.cBot, L.outerSeg), [inner], 0, -1);
  cap(s, 'mat_inner_paper', inner, [], 0, -1, 40);                         // warm cotton-paper lid lining
  cylinderX(s, 'mat_metal_steel', -91.5, 91.5, 0, HINGE.z, HINGE.r, L.hingeSeg); // lid knuckle (local, axis == hinge)
  return s;
}

function ribbon(s, pts, w, fold, flip) {
  // Origami fold ribbon: ridge along the centre line, two facets, short skirts to the lid (no plinth).
  const hr = fold ? 3.4 : 1.6, he = fold ? 0.9 : 1.6;
  const off = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)];
    const d1 = i > 0 ? norm([p[0] - a[0], p[1] - a[1]]) : norm([b[0] - p[0], b[1] - p[1]]);
    const d2 = i < pts.length - 1 ? norm([b[0] - p[0], b[1] - p[1]]) : d1;
    const t = norm([d1[0] + d2[0], d1[1] + d2[1]]);
    const n = [-t[1], t[0]];
    const miter = 1 / Math.max(n[0] * -d1[1] + n[1] * d1[0], 0.35);
    off.push({ k: p[2] || 0, c: p, l: [p[0] + n[0] * w / 2 * miter, p[1] + n[1] * w / 2 * miter], r: [p[0] - n[0] * w / 2 * miter, p[1] - n[1] * w / 2 * miter] });
  }
  for (let i = 0; i < off.length - 1; i++) {
    const A = off[i], B = off[i + 1];
    const swap = (i + (flip ? 1 : 0)) % 2 === 1;
    const mL = swap ? 'mat_crest_silver' : 'mat_crest_specular', mR = swap ? 'mat_crest_specular' : 'mat_crest_silver';
    const h0 = A.k ? hr * 0.8 : hr, h1 = B.k ? hr * 0.8 : hr;
    const c0 = [A.c[0], h0, A.c[1]], c1 = [B.c[0], h1, B.c[1]];
    const l0 = [A.l[0], he, A.l[1]], l1 = [B.l[0], he, B.l[1]], r0 = [A.r[0], he, A.r[1]], r1 = [B.r[0], he, B.r[1]];
    const fnL = faceN(c0, l0, c1, [0, 1, 0]), fnR = faceN(c0, r0, c1, [0, 1, 0]);
    s.quad(mL, c0, l0, l1, c1, fnL, fnL, fnL, fnL, 30);
    s.quad(mR, c0, c1, r1, r0, fnR, fnR, fnR, fnR, 30);
    // skirts
    const sk = (p, q) => { const nn = faceN([p[0], 0, p[2]], p, [q[0], 0, q[2]], [p[0] - (A.c[0] + B.c[0]) / 2, 0, p[2] - (A.c[1] + B.c[1]) / 2]);
      s.quad('mat_crest_silver', [p[0], 0, p[2]], p, q, [q[0], 0, q[2]], nn, nn, nn, nn, 30); };
    sk(l0, l1); sk(r0, r1);
  }
  // end caps
  for (const E of [off[0], off[off.length - 1]]) {
    const c = [E.c[0], hr, E.c[1]], l = [E.l[0], he, E.l[1]], r = [E.r[0], he, E.r[1]];
    const ref = E === off[0] ? off[1] : off[off.length - 2];
    const out = [E.c[0] - ref.c[0], 0, E.c[1] - ref.c[1]];
    const nn = faceN(l, c, r, out);
    s.tri('mat_crest_silver', l, c, r, nn, nn, nn, 30);
    s.quad('mat_crest_silver', [l[0], 0, l[2]], l, r, [r[0], 0, r[2]], nn, nn, nn, nn, 30);
  }
}
// split each stroke into n folds so the ridge alternates heights (origami crease rhythm)
function subdivide(pts, n) {
  if (n <= 1) return pts.map((p) => [...p, 0]);
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < n; k++) {
    const t = k / n; out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t, k % 2]);
  }
  out.push([...pts[pts.length - 1], 0]);
  return out;
}
const norm = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
function faceN(a, b, c, hint) {
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  let n = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
  if (Math.hypot(...n) < 1e-9) n = hint.slice();            // degenerate (flat LOD2 end cap) -> fall back to the hint
  if (n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2] < 0) n = n.map((x) => -x);
  const l = Math.hypot(...n) || 1; return n.map((x) => x / l);
}

function buildCrest(L) {
  // 78 x 72 mm footprint, no plinth: only the S–V fracture seam carries the restrained blue.
  const s = new Soup();
  const S = [[-6, -21], [-6, -30], [-33, -30], [-33, 0], [-6, 0], [-6, 30], [-33, 30], [-33, 21]];   // angular S with terminals
  const V1 = [[4.5, -30], [19.5, 30]], V2 = [[19.5, 30], [34.5, -30]];                               // V = two crossed folds (no spike miter)
  ribbon(s, subdivide(S, L.crestSub), 7, L.crestFold, false);
  ribbon(s, subdivide(V1, L.crestSub), 7, L.crestFold, true);
  ribbon(s, subdivide(V2, L.crestSub), 7, L.crestFold, false);
  // fracture seam: zig-zag slit between S and V, emissive top + seam_mid walls
  const zz = [[-0.6, -35], [0.4, -21], [-0.9, -7], [0.5, 7], [-0.8, 21], [0.2, 35]];
  const half = 0.55;
  const left = zz.map(([x, z]) => ({ x: x - half, z })), right = zz.map(([x, z]) => ({ x: x + half, z })).reverse();
  const poly = left.concat(right);
  cap(s, 'mat_seam_blue', poly, [], 0.18, 1, 20);
  prismWall(s, 'mat_seam_mid', poly, 0, 0.18, 1, 20);
  return s;
}

function buildShadow(L) {
  const s = new Soup();
  const n = [0, 1, 0], y = 0.2, hw = 155, hd = 118;
  // UVs are written explicitly below (0..1), so use a dedicated group
  const G = s.g('mat_contact_shadow');
  const quad = [[-hw, y, -hd, 0, 0], [hw, y, -hd, 1, 0], [hw, y, hd, 1, 1], [-hw, y, -hd, 0, 0], [hw, y, hd, 1, 1], [-hw, y, hd, 0, 1]];
  for (const [x, yy, z, u, v] of quad) { G.p.push(x * MM, yy * MM, z * MM); G.n.push(...n); G.uv.push(u, v); }
  return s;
}

// ---------- glTF assembly ----------
async function build(lod) {
  const L = LODS[lod];
  const doc = new Document();
  doc.getRoot().getAsset().generator = 'SpaceVanta-P1-ChildTrayB-Builder (bundle-B-cold2d-realcard-mapping-p1)';
  const buffer = doc.createBuffer();
  const aniso = L.aniso ? doc.createExtension(KHRMaterialsAnisotropy) : null;
  const emis = doc.createExtension(KHRMaterialsEmissiveStrength);
  const unlit = L.shadow ? doc.createExtension(KHRMaterialsUnlit) : null;

  const normalTex = L.normalMap ? doc.createTexture('tex_brushed_normal').setImage(await brushedNormal(L.normalMap)).setMimeType('image/png') : null;
  const shadowTex = L.shadow ? doc.createTexture('tex_contact_shadow_t2b').setImage(await contactShadow(L.shadow)).setMimeType('image/png') : null;

  const mats = {};
  const getMat = (name) => {
    if (mats[name]) return mats[name];
    const M = MATS[name];
    const m = doc.createMaterial(name).setBaseColorFactor([...M.c, 1]);
    if (M.unlit) {
      m.setExtension('KHR_materials_unlit', unlit.createUnlit()).setAlphaMode('BLEND').setBaseColorTexture(shadowTex)
        .setMetallicFactor(0).setRoughnessFactor(1);
    } else {
      m.setMetallicFactor(M.m).setRoughnessFactor(M.r);
      if (M.e) m.setEmissiveFactor(M.e);
      if (M.es) m.setExtension('KHR_materials_emissive_strength', emis.createEmissiveStrength().setEmissiveStrength(M.es));
      if (M.metal && normalTex) { m.setNormalTexture(normalTex); m.getNormalTextureInfo().setTexCoord(0); m.setNormalScale(0.35); }
      if (M.metal && aniso) m.setExtension('KHR_materials_anisotropy', aniso.createAnisotropy().setAnisotropyStrength(0.55).setAnisotropyRotation(0));
    }
    mats[name] = m; return m;
  };
  const meshFrom = (name, soup) => {
    const mesh = doc.createMesh(name);
    for (const [mat, G] of soup.groups) {
      if (!G.p.length) continue;
      const prim = doc.createPrimitive()
        .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(G.p)).setBuffer(buffer))
        .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(new Float32Array(G.n)).setBuffer(buffer))
        .setAttribute('TEXCOORD_0', doc.createAccessor().setType('VEC2').setArray(new Float32Array(G.uv)).setBuffer(buffer))
        .setMaterial(getMat(mat));
      mesh.addPrimitive(prim);
    }
    return mesh;
  };
  const tris = { body: 0, liners: 0, lid: 0, crest: 0, shadow: 0 };
  const m3 = (v) => v.map((x) => x * MM);

  const root = doc.createNode('Child_Tray_B');
  const body = buildBody(L); tris.body = body.triCount();
  root.addChild(doc.createNode('tray_metal_shell').setMesh(meshFrom('Child_Tray_B_shell_mesh', body)));
  if (L.shadow) { const sh = buildShadow(L); tris.shadow = sh.triCount(); root.addChild(doc.createNode('tray_contact_shadow_t2b').setMesh(meshFrom('Child_Tray_B_contact_shadow_mesh', sh))); }

  const grid = doc.createNode('HS_BAY_GRID').setExtras({ hotspotGroup: 'HS_BAY_GRID', layout: '3x2', keyboard: ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'Escape'], minTouchPx: 44 });
  root.addChild(grid);
  BAYS.forEach(([x, z], i) => {
    const n = i + 1;
    const bay = doc.createNode(`bay_${n}`).setTranslation(m3([x, FLOOR_Y, z])).setExtras({ hotspotGroup: 'HS_BAY_GRID', bayIndex: i, row: i < 3 ? 0 : 1, col: i % 3 });
    const liner = buildLiner(L, i); tris.liners += liner.triCount();
    bay.addChild(doc.createNode(`bay_${n}_collar`).setMesh(meshFrom(`bay_${n}_liner_mesh`, liner)));
    bay.addChild(doc.createNode(`bay_${n}_item_mount`).setExtras({
      clearanceMm: [CLEAR.w, CLEAR.d, CLEAR.h], safetyMarginMm: SAFETY,
      safeItemEnvelopeMm: [CLEAR.w - 2 * SAFETY, CLEAR.d - 2 * SAFETY, CLEAR.h - SAFETY],
      touchToleranceMm: 4.0, hitBoundsMm: [88.0, 94.0], bonusEligible: n === 6, embossedNumeral: String(n).padStart(2, '0'),
      minYMm: 0.0,
    }));
    grid.addChild(bay);
  });

  root.addChild(doc.createNode('SVFX_seam_seal').setTranslation(m3([0, H, 0])).setExtras({
    sfxScope: 'SFX-3', profileId: 'svfx-bundle-tray-b', outerWidthM: W * MM, outerDepthM: D * MM, miterAngleDeg: 45,
    seamGeometry: 'body 3.0mm 45deg chamfer x lid 1.5mm 45deg chamfer (V-groove)', sweepMs: 140 }));
  root.addChild(doc.createNode('SVFX_ms_dock').setTranslation(m3([W / 2 + 20, 0, D / 2 - 40])).setExtras({
    nonVisual: true, role: 'M-S dock (future smart-model mount point)', bus: ['sv:bundle:cmd', 'sv:bundle:state_snapshot'],
    busVersion: 1, llmCallsCount: 0, facing: '+x' }));

  const hinge = doc.createNode('lid_hinge').setTranslation(m3([0, HINGE.y, HINGE.z])).setRotation([0, 0, 0, 1])
    .setExtras({ axis: '+X', closedDeg: 0, openDeg: 72, crestCloseupDeg: 70, welcomeFromDeg: 12, openSign: -1 });
  const pivot = doc.createNode('lidPivot').setTranslation(m3([0, LID_GAP, -HINGE.z]));
  const lid = buildLid(L); tris.lid = lid.triCount();
  const lidCorr = doc.createNode('lid_panel').setMesh(meshFrom('Child_Tray_B_lid_mesh', lid));
  const crest = buildCrest(L); tris.crest = crest.triCount();
  const logo = doc.createNode('svLogoGroup').setTranslation(m3([0, LID.t, 0])).setMesh(meshFrom('sv_origami_crest_78x72_mesh', crest))
    .setExtras({ widthMm: 78.0, heightMm: 72.0, plinthPresent: false, localBboxMinYMm: 0.0, glow: 'S-V fracture seam only' });
  logo.addChild(doc.createNode('HS_SV_CREST').setTranslation(m3([0, 3.4, 0])).setExtras({ hotspotGroup: 'HS_SV_CREST', closeupLidDeg: 0, closeupCamDeg: 70 }));
  pivot.addChild(lidCorr); pivot.addChild(logo); hinge.addChild(pivot); root.addChild(hinge);

  const total = Object.values(tris).reduce((a, b) => a + b, 0);
  root.setExtras({
    series: 'B', baseline: 'L3r2-B', l5Version: 'L5@v02', run: 'P1 bundle-B-cold2d-realcard-mapping-p1', lod: lod,
    architecture: 'SINGLE_UNIFIED_SOURCE_MODEL + 2D_PRECISION_MAPPING', permissionScopes: ['single_pool', 'cross_pool_plus_scene', 'ms_embedded'],
    bakedDummyMeshes: 0, sharedMaterialCount: Object.keys(mats).length, bayClearanceMm: [CLEAR.w, CLEAR.d, CLEAR.h], safetyMarginMm: SAFETY,
    sfxAnchors: ['SVFX_seam_seal', 'HS_SV_CREST', 'HS_BAY_GRID'], msAnchors: ['SVFX_ms_dock'], units: 'm', up: '+Y', triangles: total,
  });
  doc.createScene('Scene').addChild(root);

  // SFX-3: no animation clips are baked. Both live drivers already tween lid_hinge.rotation.x in code
  // (sv-glb-stage.js L1323-1330, BundleScene3D.js playClip); curves live in bundle-tray-b.json.

  await doc.transform(...(L.normalMap ? [tangents({ generateTangents, overwrite: true })] : []), weld());
  // validator hygiene: drop attributes no material consumes (0 infos target), then prune orphans
  for (const mesh of doc.getRoot().listMeshes()) for (const prim of mesh.listPrimitives()) {
    const mat = prim.getMaterial();
    if (!mat.getNormalTexture()) prim.setAttribute('TANGENT', null);
    if (!mat.getNormalTexture() && !mat.getBaseColorTexture()) prim.setAttribute('TEXCOORD_0', null);
  }
  await doc.transform(prune({ keepExtras: true }));
  const io = new NodeIO().registerExtensions([KHRMaterialsAnisotropy, KHRMaterialsEmissiveStrength, KHRMaterialsUnlit]);
  const bin = await io.writeBinary(doc);
  const dir = path.join(OUT, L.tag); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, L.file), bin);
  return { lod, tag: L.tag, file: L.file, bytes: bin.length, sha256: crypto.createHash('sha256').update(bin).digest('hex'), tris, triangles: total, materials: Object.keys(mats).length };
}

const results = [];
for (const lod of [0, 1, 2]) results.push(await build(lod));
fs.writeFileSync(path.join(OUT, 'build_report.json'), JSON.stringify(results, null, 2) + '\n');
console.log(JSON.stringify(results.map(({ tag, bytes, triangles, materials, tris }) => ({ tag, bytes, triangles, materials, tris }))));
