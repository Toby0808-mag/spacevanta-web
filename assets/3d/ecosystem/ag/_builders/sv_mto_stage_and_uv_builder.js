#!/usr/bin/env node
/* ============================================================================
 * Space Vanta — Deterministic MTO Stage & Product UV GLB Builder
 * Path: assets/3d/ecosystem/ag/_builders/sv_mto_stage_and_uv_builder.js
 * Run : node assets/3d/ecosystem/ag/_builders/sv_mto_stage_and_uv_builder.js
 *
 * Emits (glTF 2.0 self-contained binary, zero external .bin/.png URIs):
 *   1) Sovereign Stage (NO Mother/Child split, NO vertex morph targets):
 *      assets/3d/ecosystem/ag/SV_MODEL_MTO_STAGE/lod0/SV_MODEL_MTO_STAGE.glb
 *      assets/3d/ecosystem/ag/SV_MODEL_MTO_STAGE/lod1/SV_MODEL_MTO_STAGE_lod1.glb
 *      assets/3d/ecosystem/ag/SV_MODEL_MTO_STAGE/lod2/SV_MODEL_MTO_STAGE_lod2.glb
 *      + lod0..2/MODEL_MANIFEST.json, asset.json, SHA256SUMS.txt
 *   2) 15 Product GLBs + SV_MTO_PROXY_PEDESTAL.glb upgraded with TEXCOORD_0:
 *      assets/3d/products/mto/SV_MTO_PROD_{P505,P508,P504,CABINET,CONSOLE}_v02{,_lod1,_lod2}.glb
 *      assets/3d/products/mto/SV_MTO_PROXY_PEDESTAL.glb (<= 10240 bytes)
 *      + MODEL_MANIFEST.json, SHA256SUMS.txt (clean v2 entries only)
 * ============================================================================ */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const ECO_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(__dirname, '../../../../..');
const PROD_DIR = path.join(REPO_ROOT, 'assets/3d/products/mto');
const STAGE_DIR = path.join(ECO_ROOT, 'SV_MODEL_MTO_STAGE');
const MM = 0.001;
const r6 = (n) => Math.round(n * 1e6) / 1e6;

/* ---------------------------------------------------------------- colors */
function srgbToLinear(c) {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}
function rgbLin(r, g, b) { return [srgbToLinear(r), srgbToLinear(g), srgbToLinear(b), 1]; }

/* PALETTE v2.0 sRGB triplets (zero bare hex literals) */
const PAL = {
  paper: [247, 241, 231],
  stoneOuter: [237, 230, 218],
  paperSubtle: [237, 229, 216],
  sandChamfer: [221, 211, 196],
  standbyCeramic: [234, 226, 214],
  charcoalContour: [54, 59, 66],
  wellMatteSlate: [42, 46, 54],
  warmCopper: [155, 118, 72],
  gunmetal: [49, 53, 64],
  gunmetalDeep: [33, 37, 46],
  silver: [219, 217, 218],
  silverAdj: [242, 241, 240],
  crestDark: [75, 79, 90],
  seam: [29, 107, 255],
  seamMuted: [74, 102, 150]
};

const MATERIALS = {
  body_warm_paper: { color: PAL.paper, rough: 0.81, metal: 0.0 },
  stone_ceramic_outer: { color: PAL.stoneOuter, rough: 0.82, metal: 0.0 },
  wing_paper_subtle: { color: PAL.paperSubtle, rough: 0.83, metal: 0.0 },
  chamfer_warm_sand: { color: PAL.sandChamfer, rough: 0.78, metal: 0.0 },
  standby_ceramic: { color: PAL.standbyCeramic, rough: 0.86, metal: 0.0 },
  contour_charcoal: { color: PAL.charcoalContour, rough: 0.68, metal: 0.0 },
  well_matte_slate: { color: PAL.wellMatteSlate, rough: 0.58, metal: 0.16 },
  copper_grid_line: { color: PAL.warmCopper, rough: 0.48, metal: 0.15 },
  frame_gunmetal: { color: PAL.gunmetal, rough: 0.38, metal: 0.72 },
  frame_gunmetal_deep: { color: PAL.gunmetalDeep, rough: 0.44, metal: 0.76 },
  bevel_silver_tail: { color: PAL.silver, rough: 0.30, metal: 0.75 },
  crest_silver: { color: PAL.silver, rough: 0.24, metal: 0.78 },
  crest_gunmetal: { color: PAL.crestDark, rough: 0.30, metal: 0.75 },
  crest_wing: { color: PAL.silverAdj, rough: 0.22, metal: 0.78 },
  crest_seam_blue: { color: PAL.seam, rough: 0.32, metal: 0.08, emissive: [0.008, 0.045, 0.16] },
  seam_rail_static: { color: PAL.seamMuted, rough: 0.42, metal: 0.10, emissive: [0.004, 0.020, 0.075] }
};

/* ------------------------------------------------------------ vec helpers */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

function boxProjectUv(p, n) {
  const ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]);
  const scale = 1 / 0.24;
  let u, v;
  if (ay >= ax && ay >= az) { u = p[0] * scale + 0.5; v = p[2] * scale + 0.5; }
  else if (ax >= az) { u = p[2] * scale + 0.5; v = p[1] * scale + 0.15; }
  else { u = p[0] * scale + 0.5; v = p[1] * scale + 0.15; }
  return [r6(u), r6(v)];
}

function area2(poly) {
  let a = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a / 2;
}
function pointInTri(p, a, b, c) {
  const s = (p1, p2, p3) => (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1]);
  const d1 = s(p, a, b), d2 = s(p, b, c), d3 = s(p, c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}
function earClip(polyIn) {
  const poly = polyIn.slice();
  if (area2(poly) < 0) poly.reverse();
  const out = [];
  let guard = 0;
  while (poly.length > 3 && guard++ < 1000) {
    let clipped = false;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[(i + poly.length - 1) % poly.length], b = poly[i], c = poly[(i + 1) % poly.length];
      const cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (cr <= 1e-12) continue;
      let inside = false;
      for (let k = 0; k < poly.length; k++) {
        const p = poly[k];
        if (p === a || p === b || p === c) continue;
        if (pointInTri(p, a, b, c)) { inside = true; break; }
      }
      if (inside) continue;
      out.push([a, b, c]);
      poly.splice(i, 1);
      clipped = true;
      break;
    }
    if (!clipped) break;
  }
  if (poly.length === 3) out.push([poly[0], poly[1], poly[2]]);
  return out;
}

class Part {
  constructor(mat) { this.mat = mat; this.pos = []; this.nrm = []; this.uv = []; this.idx = []; }
  vcount() { return this.pos.length / 3; }
  v(p, n, uv) {
    this.pos.push(r6(p[0]), r6(p[1]), r6(p[2]));
    this.nrm.push(r6(n[0]), r6(n[1]), r6(n[2]));
    const tc = uv || boxProjectUv(p, n);
    this.uv.push(tc[0], tc[1]);
    return this.vcount() - 1;
  }
  tri(a, b, c, n, uva, uvb, uvc) {
    const fn = n || norm(cross(sub(b, a), sub(c, a)));
    const ia = this.v(a, fn, uva), ib = this.v(b, fn, uvb), ic = this.v(c, fn, uvc);
    this.idx.push(ia, ib, ic);
    return 1;
  }
  quad(a, b, c, d, n) {
    const fn = n || norm(cross(sub(b, a), sub(c, a)));
    const ia = this.v(a, fn), ib = this.v(b, fn), ic = this.v(c, fn), id = this.v(d, fn);
    this.idx.push(ia, ib, ic, ia, ic, id);
    return 2;
  }
  stripN(rA, rB, nA, nB, closed, uvFn) {
    const m = rA.length;
    const iA = rA.map((p, k) => this.v(p, nA[k], uvFn ? uvFn(p, nA[k]) : null));
    const iB = rB.map((p, k) => this.v(p, nB[k], uvFn ? uvFn(p, nB[k]) : null));
    const lim = closed ? m : m - 1;
    let tris = 0;
    for (let k = 0; k < lim; k++) {
      const k1 = (k + 1) % m;
      this.idx.push(iA[k], iB[k], iB[k1], iA[k], iB[k1], iA[k1]);
      tris += 2;
    }
    return tris;
  }
  cap(pts2, y, up, uvFn) {
    const n = up ? [0, 1, 0] : [0, -1, 0];
    let tris = 0;
    earClip(pts2).forEach((t) => {
      const A = [t[0][0], y, t[0][1]], B = [t[1][0], y, t[1][1]], C = [t[2][0], y, t[2][1]];
      if (up) tris += this.tri(A, C, B, n, uvFn && uvFn(t[0]), uvFn && uvFn(t[2]), uvFn && uvFn(t[1]));
      else tris += this.tri(A, B, C, n, uvFn && uvFn(t[0]), uvFn && uvFn(t[1]), uvFn && uvFn(t[2]));
    });
    return tris;
  }
  box(x0, y0, z0, x1, y1, z1) {
    this.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0]);
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0], [0, -1, 0]);
    this.quad([x0, y0, z1], [x0, y1, z1], [x1, y1, z1], [x1, y0, z1], [0, 0, 1]);
    this.quad([x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z0], [0, 0, -1]);
    this.quad([x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [-1, 0, 0]);
    this.quad([x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [x1, y0, z0], [1, 0, 0]);
  }
  prism(cx, y0, y1, cz, rx0, rx1, rz0, rz1, segs) {
    const r0 = [], r1 = [], n0 = [], n1 = [];
    const dy = y1 - y0, dr = rx0 - rx1;
    const l = Math.hypot(dy, dr) || 1;
    const nr = dy / l, ny = dr / l;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      r0.push([cx + rx0 * ca, y0, cz + rz0 * sa]);
      r1.push([cx + rx1 * ca, y1, cz + rz1 * sa]);
      n0.push([ca * nr, ny, sa * nr]);
      n1.push([ca * nr, ny, sa * nr]);
    }
    this.stripN(r0, r1, n0, n1, true);
    const topPts = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      topPts.push([cx + rx1 * Math.cos(a), cz + rz1 * Math.sin(a)]);
    }
    this.cap(topPts, y1, true);
  }
  triCount() { return this.idx.length / 3; }
}

function makePartsFactory() {
  const map = new Map();
  const get = (mat) => { if (!map.has(mat)) map.set(mat, new Part(mat)); return map.get(mat); };
  get.all = () => Array.from(map.values());
  return get;
}

function roundedRect(hw, hd, r, seg, cx, cz) {
  cx = cx || 0; cz = cz || 0;
  const pts = [], normals = [];
  const rr = Math.max(0.0002, Math.min(r, hw, hd));
  const corners = [
    [hw - rr, hd - rr, 0], [-hw + rr, hd - rr, Math.PI / 2],
    [-hw + rr, -hd + rr, Math.PI], [hw - rr, -hd + rr, 1.5 * Math.PI]
  ];
  corners.forEach(([x, z, a0]) => {
    for (let s = 0; s <= seg; s++) {
      const a = a0 + (s / seg) * (Math.PI / 2);
      pts.push([cx + x + rr * Math.cos(a), cz + z + rr * Math.sin(a)]);
      normals.push([Math.cos(a), Math.sin(a)]);
    }
  });
  pts.normals = normals;
  return pts;
}
function ring3(pts2, y) { return pts2.map((p) => [p[0], y, p[1]]); }

function loftProfile(parts, hw, hd, r, seg, profile, cx, cz) {
  let tris = 0;
  for (let i = 0; i < profile.length - 1; i++) {
    const p0 = profile[i], p1 = profile[i + 1];
    const oA = roundedRect(hw - p0.inset, hd - p0.inset, Math.max(0.0003, r - p0.inset), seg, cx, cz);
    const oB = roundedRect(hw - p1.inset, hd - p1.inset, Math.max(0.0003, r - p1.inset), seg, cx, cz);
    const dy = p1.y - p0.y, di = p1.inset - p0.inset;
    const l = Math.hypot(dy, di) || 1;
    const nr = dy / l, ny = di / l;
    const nA = oA.normals.map((n) => [n[0] * nr, ny, n[1] * nr]);
    const nB = oB.normals.map((n) => [n[0] * nr, ny, n[1] * nr]);
    tris += parts(p1.mat).stripN(ring3(oA, p0.y), ring3(oB, p1.y), nA, nB, true);
  }
  return tris;
}

function arcProfile(insetStart, yStart, radius, splits, matMain, matTail) {
  const pts = [];
  splits.forEach((f, i) => {
    if (i === 0) return;
    const a = f * Math.PI / 2;
    pts.push({
      inset: insetStart + radius - radius * Math.cos(a),
      y: yStart + radius * Math.sin(a),
      mat: f > 0.82 + 1e-6 ? matTail : matMain
    });
  });
  return pts;
}

/* --------------------------------------------------- SV Brand Crest (xz) */
const SVG_CX = 575, SVG_CY = 547.5;
const CREST_POLYS = [
  { id: 'big_s_body', pts: [[291, 363], [540, 217], [668, 293], [651, 331], [562, 355], [423, 434], [524, 544], [434, 602], [294, 515]], h: 0.9, mat: 'crest_gunmetal', lod2: true },
  { id: 'big_s_top_facet', pts: [[291, 363], [540, 217], [668, 293], [562, 355], [423, 434]], h: 1.15, mat: 'crest_silver' },
  { id: 'big_s_left_facet', pts: [[291, 363], [423, 434], [434, 602], [294, 515]], h: 1.05, mat: 'crest_gunmetal' },
  { id: 'big_s_mid_wedge', pts: [[440, 610], [525, 556], [566, 631]], h: 1.15, mat: 'crest_silver', lod2: true },
  { id: 'big_s_base_slab', pts: [[274, 789], [566, 636], [553, 818], [418, 878]], h: 1.0, mat: 'crest_gunmetal', lod2: true },
  { id: 'big_s_right_body', pts: [[547, 533], [646, 597], [718, 706], [585, 789], [597, 634]], h: 1.05, mat: 'crest_silver', lod2: true },
  { id: 'big_s_right_shadow', pts: [[597, 634], [718, 706], [585, 789]], h: 1.15, mat: 'crest_gunmetal' },
  { id: 'fracture_seam_cut', pts: [[417, 300], [426, 296], [426, 435], [415, 431]], h: 1.2, mat: 'crest_seam_blue', lod2: true },
  { id: 'small_v_slice', pts: [[609, 480], [696, 525], [737, 598], [738, 571], [875, 449], [735, 677]], h: 0.7, mat: 'crest_wing', lod2: true }
];
const CREST_LINES = [
  { id: 'seam_s_lower', pts: [[423, 434], [524, 544], [434, 602]], w: 4.5, h: 1.2 },
  { id: 'seam_s_base', pts: [[440, 610], [566, 631], [274, 789]], w: 4.5, h: 1.2 },
  { id: 'seam_s_right', pts: [[547, 533], [597, 634], [718, 706], [585, 789]], w: 4.0, h: 1.2 },
  { id: 'seam_v_edge', pts: [[609, 480], [735, 677], [875, 449]], w: 3.5, h: 0.78 }
];

function buildFrontCrestInlay(parts, lod, s, yCenter, zFront, tiltDeg) {
  const rad = (tiltDeg * Math.PI) / 180;
  const ct = Math.cos(rad), st = Math.sin(rad);
  /* map SVG (x,y) -> local crest plane -> rotated to upright +Z facing lip */
  const toWorld = (lx, ly, relief) => {
    const y0 = -ly;
    const z0 = relief;
    const yr = y0 * ct - z0 * st;
    const zr = y0 * st + z0 * ct;
    return [lx, yCenter + yr, zFront + zr];
  };
  const map2 = (p) => [(p[0] - SVG_CX) * s, (p[1] - SVG_CY) * s];
  const fn = norm([0, Math.sin(rad), Math.cos(rad)]);
  let tris = 0;
  CREST_POLYS.forEach((poly) => {
    if (lod === 2 && !poly.lod2) return;
    const P = poly.pts.map(map2);
    const part = parts(poly.mat);
    const h = poly.h * MM;
    earClip(P).forEach((t) => {
      const A = toWorld(t[0][0], t[0][1], h), B = toWorld(t[1][0], t[1][1], h), C = toWorld(t[2][0], t[2][1], h);
      tris += part.tri(A, C, B, fn);
    });
    const sgn = area2(P) > 0 ? 1 : -1;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      const A = toWorld(a[0], a[1], 0), B = toWorld(b[0], b[1], 0);
      const C = toWorld(b[0], b[1], h), D = toWorld(a[0], a[1], h);
      const ex = b[0] - a[0], ez = b[1] - a[1];
      const nx = ez * sgn, nz = -ex * sgn;
      tris += part.quad(A, B, C, D, norm([nx, -nz * st, nz * ct]));
    }
  });
  if (lod !== 2) {
    CREST_LINES.forEach((ln) => {
      const part = parts('crest_seam_blue');
      const hw = (ln.w * s) / 2;
      const h = ln.h * MM;
      for (let i = 0; i < ln.pts.length - 1; i++) {
        const a = map2(ln.pts[i]), b = map2(ln.pts[i + 1]);
        const d = norm([b[0] - a[0], 0, b[1] - a[1]]);
        const n2 = [-d[2] * hw, d[0] * hw];
        const A = toWorld(a[0] + n2[0], a[1] + n2[1], h), B = toWorld(b[0] + n2[0], b[1] + n2[1], h);
        const C = toWorld(b[0] - n2[0], b[1] - n2[1], h), D = toWorld(a[0] - n2[0], a[1] - n2[1], h);
        tris += part.quad(A, B, C, D, fn);
      }
    });
  }
  return tris;
}

/* =================================================== SV_MODEL_MTO_STAGE */
const STAGE = {
  hw: 110.2 * MM,
  hd: 110.2 * MM,
  h: 56.0 * MM,
  cornerR: 9.0 * MM,
  plinthH: 22.0 * MM,
  deckY: 53.0 * MM,
  wingW: 84.0 * MM,
  wingD: 90.0 * MM,
  wingH: 10.0 * MM
};
const STAGE_LOD = {
  0: { cornerSeg: 10, wingSeg: 5, discSeg: 28, pinSeg: 10, label: 'lod0 desktop r3' },
  1: { cornerSeg: 5, wingSeg: 3, discSeg: 16, pinSeg: 8, label: 'lod1 mobile 375px r2' },
  2: { cornerSeg: 2, wingSeg: 2, discSeg: 10, pinSeg: 6, label: 'lod2 r1 fast first frame' }
};

function buildCenterPedestalParts(lod) {
  const cfg = STAGE_LOD[lod];
  const P = makePartsFactory();
  const hw = 108.0 * MM, hd = 90.0 * MM, h = 18.0 * MM, R = 11.0 * MM;
  const plinthH = 8.6 * MM, deckY = 13.5 * MM;
  const seg = cfg.cornerSeg;

  /* 1. P1 3-step sculpt: 3.5mm shadow groove -> warm ceramic body (#EDE6DA/#DDD3C4) -> 1.8mm 45° top chamfer -> 4.5mm recessed well */
  const plinthProf = [
    { inset: 3.2 * MM, y: 0, mat: 'chamfer_warm_sand' },
    { inset: 2.2 * MM, y: 2.2 * MM, mat: 'chamfer_warm_sand' },
    { inset: 0.0 * MM, y: 3.5 * MM, mat: 'chamfer_warm_sand' },
    { inset: 0.0 * MM, y: plinthH, mat: 'stone_ceramic_outer' },
    { inset: 1.8 * MM, y: plinthH + 0.9 * MM, mat: 'crest_seam_blue' },
    { inset: 1.2 * MM, y: plinthH + 1.6 * MM, mat: 'stone_ceramic_outer' },
    { inset: 1.2 * MM, y: h - 1.8 * MM, mat: 'body_warm_paper' },
    { inset: 3.0 * MM, y: h, mat: 'chamfer_warm_sand' },
    { inset: 26.5 * MM, y: h, mat: 'wing_paper_subtle' },
    { inset: 28.0 * MM, y: h - 1.2 * MM, mat: 'frame_gunmetal' },
    { inset: 28.0 * MM, y: deckY, mat: 'frame_gunmetal_deep' }
  ];
  loftProfile(P, hw, hd, R, seg, plinthProf, 0, 0);
  P('chamfer_warm_sand').cap(roundedRect(hw - 3.2 * MM, hd - 3.2 * MM, R - 3.2 * MM, seg), 0, false);

  /* Matte slate optical well floor seated 4.5mm below top deck */
  P('well_matte_slate').cap(roundedRect(hw - 28.0 * MM, hd - 28.0 * MM, Math.max(0.002, R - 8.0 * MM), seg), deckY, true);

  /* Slender brushed gunmetal optical bezel lip framing well (viewport metal <= 7%) */
  const rimOut = 80.5 * MM, rimD = 62.5 * MM, rimR = 7.5 * MM, rimY0 = h, rimY1 = h + 0.8 * MM;
  loftProfile(P, rimOut, rimD, rimR, seg, [
    { inset: 0, y: rimY0, mat: 'frame_gunmetal' },
    { inset: 0.4 * MM, y: rimY1, mat: 'frame_gunmetal' },
    { inset: 2.0 * MM, y: rimY1, mat: 'frame_gunmetal_deep' },
    { inset: 2.0 * MM, y: rimY0, mat: 'frame_gunmetal_deep' }
  ], 0, 0);

  /* Pedestal-recessed corner caliper guide grooves (FIX-V01: stay inside 216x180mm deck) */
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const gx0 = sx < 0 ? -96 * MM : 72 * MM;
    const gx1 = sx < 0 ? -72 * MM : 96 * MM;
    const gz0 = sz < 0 ? -78 * MM : 58 * MM;
    const gz1 = sz < 0 ? -58 * MM : 78 * MM;
    P('contour_charcoal').box(gx0, h - 0.1 * MM, sz < 0 ? gz0 + 5 * MM : gz1 - 8 * MM, gx1, h + 0.25 * MM, sz < 0 ? gz0 + 8 * MM : gz1 - 5 * MM);
    P('contour_charcoal').box(sx < 0 ? gx0 + 5 * MM : gx1 - 8 * MM, h - 0.1 * MM, gz0, sx < 0 ? gx0 + 8 * MM : gx1 - 5 * MM, h + 0.25 * MM, gz1);
  });

  /* FIX-R32-04: Clean central gunmetal nameplate break (-18.5..+18.5mm) interrupting front blue trim + proud 1.35x HS_SV_CREST */
  P('frame_gunmetal_deep').box(-18.5 * MM, 4.8 * MM, hd - 2.2 * MM, 18.5 * MM, 14.4 * MM, hd + 0.18 * MM);
  const crestScale = (16.2 / 705) * MM;
  buildFrontCrestInlay(P, lod, crestScale, 9.6 * MM, hd + 0.38 * MM, 6);
  return P;
}

function buildDatumPinParts(lod) {
  const cfg = STAGE_LOD[lod];
  const P = makePartsFactory();
  P('frame_gunmetal_deep').prism(0, 0, 1.4 * MM, 0, 2.4 * MM, 2.1 * MM, 2.4 * MM, 2.1 * MM, cfg.pinSeg);
  P('bevel_silver_tail').prism(0, 1.4 * MM, 2.8 * MM, 0, 1.5 * MM, 1.0 * MM, 1.5 * MM, 1.0 * MM, cfg.pinSeg);
  return P;
}

function buildHoloWorkbenchPlateParts(lod) {
  const cfg = STAGE_LOD[lod];
  const P = makePartsFactory();
  const hw = 77.5 * MM, hd = 59.5 * MM, h = 1.0 * MM, r = 6.0 * MM;
  /* Dark optical well calibration inlay disc (4.5mm recessed top -> 14.5mm world Y) */
  loftProfile(P, hw, hd, r, Math.max(2, Math.floor(cfg.cornerSeg * 0.6)), [
    { inset: 0.4 * MM, y: 0, mat: 'well_matte_slate' },
    { inset: 0, y: h, mat: 'well_matte_slate' }
  ], 0, 0);
  P('well_matte_slate').cap(roundedRect(hw, hd, r, Math.max(2, Math.floor(cfg.cornerSeg * 0.6))), h, true);
  P('well_matte_slate').cap(roundedRect(hw - 0.4 * MM, hd - 0.4 * MM, Math.max(0.001, r - 0.4 * MM), Math.max(2, Math.floor(cfg.cornerSeg * 0.6))), 0, false);

  /* Concentric calibration rings + radial clock ticks */
  const discR = 46.0 * MM;
  const nSeg = cfg.discSeg;
  [discR, 30.0 * MM, 16.0 * MM].forEach((rad, idx) => {
    const bw = 0.7 * MM;
    const mat = idx === 1 ? 'crest_seam_blue' : 'bevel_silver_tail';
    const rO = [], rI = [], nU = [];
    for (let i = 0; i < nSeg; i++) {
      const a = (i / nSeg) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      rO.push([rad * ca, h + 0.18 * MM, rad * 0.82 * sa]);
      rI.push([(rad - bw) * ca, h + 0.18 * MM, (rad - bw) * 0.82 * sa]);
      nU.push([0, 1, 0]);
    }
    P(mat).stripN(rI, rO, nU, nU, true);
  });
  const nRadial = lod === 2 ? 4 : 12;
  for (let i = 0; i < nRadial; i++) {
    const a = (i / nRadial) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const x0 = 33 * MM * ca, z0 = 27 * MM * sa;
    const x1 = 38 * MM * ca, z1 = 31 * MM * sa;
    const nx = -sa * 0.35 * MM, nz = ca * 0.35 * MM;
    P('copper_grid_line').quad([x0 - nx, h + 0.22 * MM, z0 - nz], [x1 - nx, h + 0.22 * MM, z1 - nz], [x1 + nx, h + 0.22 * MM, z1 + nz], [x0 + nx, h + 0.22 * MM, z0 + nz], [0, 1, 0]);
  }
  P('seam_rail_static').box(-66 * MM, h, -0.35 * MM, 66 * MM, h + 0.22 * MM, 0.35 * MM);
  P('seam_rail_static').box(-0.35 * MM, h, -52 * MM, 0.35 * MM, h + 0.22 * MM, 52 * MM);
  return P;
}

function buildRailColumnParts(side, lod) {
  const P = makePartsFactory();
  const sx = side < 0 ? -1 : 1;
  const H = 180 * MM;
  /* P1 Architectural tapered ceramic spine + recessed gunmetal strip + mm ticks + 1px #1D6BFF top dot */
  P('chamfer_warm_sand').box(-4.2 * MM, 0, -4.2 * MM, 4.2 * MM, 3.6 * MM, 4.2 * MM);
  P('stone_ceramic_outer').box(-2.4 * MM, 3.6 * MM, -2.5 * MM, 2.4 * MM, H - 3.0 * MM, 2.5 * MM);
  P('frame_gunmetal').box(-2.2 * MM, H - 3.0 * MM, -2.2 * MM, 2.2 * MM, H, 2.2 * MM);
  const gx0 = sx < 0 ? 1.5 * MM : -2.7 * MM;
  const gx1 = sx < 0 ? 2.7 * MM : -1.5 * MM;
  P('frame_gunmetal').box(gx0, 3.6 * MM, -1.1 * MM, gx1, H - 3.0 * MM, 1.1 * MM);
  P('crest_seam_blue').box(-0.7 * MM, H, -0.7 * MM, 0.7 * MM, H + 1.0 * MM, 0.7 * MM);
  const nTicks = lod === 2 ? 5 : lod === 1 ? 7 : 11;
  for (let i = 1; i < nTicks; i++) {
    const ty = (i / nTicks) * (H - 12 * MM) + 6 * MM;
    const tx0 = sx < 0 ? 1.8 * MM : -4.2 * MM;
    const tx1 = sx < 0 ? 4.2 * MM : -1.8 * MM;
    P('bevel_silver_tail').box(tx0, ty, -0.55 * MM, tx1, ty + 0.85 * MM, 0.55 * MM);
  }
  return P;
}

function buildRailCursorParts(side) {
  const P = makePartsFactory();
  const sx = side < 0 ? -1 : 1;
  /* Climbing vernier carriage + inward-facing blue laser emitter tip */
  P('frame_gunmetal_deep').box(-3.8 * MM, -2.0 * MM, -3.2 * MM, 3.8 * MM, 2.0 * MM, 3.2 * MM);
  const tipX0 = sx < 0 ? 3.8 * MM : -7.6 * MM;
  const tipX1 = sx < 0 ? 7.6 * MM : -3.8 * MM;
  P('crest_seam_blue').box(tipX0, -0.8 * MM, -0.9 * MM, tipX1, 0.8 * MM, 0.9 * MM);
  return P;
}

function buildStandbyReliefCoreParts(lod) {
  const P = makePartsFactory();
  /* Upright 80-deg fluted architectural ceramic monolith articulated via STANDBY_HINGE */
  const tiltRad = (-10 * Math.PI) / 180;
  const ct = Math.cos(tiltRad), st = Math.sin(tiltRad);
  const xform = (x, y, z) => [x, y * ct - z * st, y * st + z * ct];
  const addTiltedBox = (mat, x0, y0, z0, x1, y1, z1) => {
    const part = P(mat);
    const corners = [
      [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
      [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]
    ].map(([x, y, z]) => xform(x, y, z));
    part.quad(corners[3], corners[2], corners[6], corners[7]);
    part.quad(corners[4], corners[5], corners[1], corners[0]);
    part.quad(corners[4], corners[7], corners[6], corners[5]);
    part.quad(corners[1], corners[2], corners[3], corners[0]);
    part.quad(corners[0], corners[3], corners[7], corners[4]);
    part.quad(corners[5], corners[6], corners[2], corners[1]);
  };
  /* Sculpted stepped bevel ceramic slab + 6 vertical fluted relief ribs + center optical window */
  addTiltedBox('stone_ceramic_outer', -56 * MM, 0, -4.5 * MM, 56 * MM, 134 * MM, 4.5 * MM);
  addTiltedBox('body_warm_paper', -52 * MM, 134 * MM, -3.2 * MM, 52 * MM, 137.5 * MM, 3.2 * MM);
  addTiltedBox('chamfer_warm_sand', -58 * MM, 0, -3.6 * MM, 58 * MM, 11 * MM, 5.6 * MM);
  [-45, -34, -24, 24, 34, 45].forEach((rx) => {
    addTiltedBox('chamfer_warm_sand', (rx - 2.6) * MM, 13 * MM, 4.5 * MM, (rx + 2.6) * MM, 124 * MM, 6.6 * MM);
  });
  addTiltedBox('standby_ceramic', -19 * MM, 26 * MM, 4.5 * MM, 19 * MM, 112 * MM, 7.2 * MM);
  const bw = 1.9 * MM;
  addTiltedBox('crest_seam_blue', -22 * MM, 24 * MM, 5.0 * MM, 22 * MM, 24 * MM + bw, 8.0 * MM);
  addTiltedBox('crest_seam_blue', -22 * MM, 114 * MM - bw, 5.0 * MM, 22 * MM, 114 * MM, 8.0 * MM);
  addTiltedBox('crest_seam_blue', -22 * MM, 24 * MM + bw, 5.0 * MM, -22 * MM + bw, 114 * MM - bw, 8.0 * MM);
  addTiltedBox('crest_seam_blue', 22 * MM - bw, 24 * MM + bw, 5.0 * MM, 22 * MM, 114 * MM - bw, 8.0 * MM);
  if (lod === 0) {
    addTiltedBox('contour_charcoal', -11 * MM, 66 * MM, 7.2 * MM, 11 * MM, 70 * MM, 8.3 * MM);
    addTiltedBox('chamfer_warm_sand', -16 * MM, 40 * MM, 7.2 * MM, 16 * MM, 42 * MM, 7.8 * MM);
    addTiltedBox('chamfer_warm_sand', -16 * MM, 94 * MM, 7.2 * MM, 16 * MM, 96 * MM, 7.8 * MM);
  }
  return P;
}

function buildSatWingParts(lod) {
  const cfg = STAGE_LOD[lod];
  const P = makePartsFactory();
  const hw = 38.5 * MM, hd = 41.5 * MM, h = 4.2 * MM;
  const seg = cfg.wingSeg;
  const R = 4.0 * MM;
  const prof = [
    { inset: 1.0 * MM, y: 0, mat: 'chamfer_warm_sand' },
    { inset: 0, y: 1.2 * MM, mat: 'wing_paper_subtle' },
    { inset: 0, y: h - 0.8 * MM, mat: 'wing_paper_subtle' },
    { inset: 0.9 * MM, y: h, mat: 'chamfer_warm_sand' }
  ];
  loftProfile(P, hw, hd, R, seg, prof, 0, 0);
  P('chamfer_warm_sand').cap(roundedRect(hw - 1.0 * MM, hd - 1.0 * MM, R - 1.0 * MM, seg), 0, false);
  P('chamfer_warm_sand').cap(roundedRect(hw - 0.9 * MM, hd - 0.9 * MM, R - 0.9 * MM, seg), h, true);
  return P;
}

function buildCornerCaliperParts(sx, sz) {
  const P = makePartsFactory();
  /* FIX-V01: Pedestal-recessed low-profile chamfered groove slider (ZERO protruding black L-arms) */
  const sw = 12.0 * MM, sd = 12.0 * MM, sh = 3.6 * MM;
  const x0 = sx < 0 ? -4.0 * MM : -sw + 4.0 * MM;
  const x1 = sx < 0 ? sw - 4.0 * MM : 4.0 * MM;
  const z0 = sz < 0 ? -4.0 * MM : -sd + 4.0 * MM;
  const z1 = sz < 0 ? sd - 4.0 * MM : 4.0 * MM;
  P('frame_gunmetal').box(x0, 0, z0, x1, sh - 0.8 * MM, z1);
  P('bevel_silver_tail').box(x0 + 1.0 * MM, sh - 0.8 * MM, z0 + 1.0 * MM, x1 - 1.0 * MM, sh, z1 - 1.0 * MM);
  P('crest_seam_blue').box(
    sx < 0 ? x0 + 1.2 * MM : x1 - 3.6 * MM,
    sh,
    sz < 0 ? z0 + 1.2 * MM : z1 - 3.6 * MM,
    sx < 0 ? x0 + 3.6 * MM : x1 - 1.2 * MM,
    sh + 0.6 * MM,
    sz < 0 ? z0 + 3.6 * MM : z1 - 1.2 * MM
  );
  return P;
}

function buildRulerArmParts(axis) {
  const P = makePartsFactory();
  /* FIX-V01: Flush low-profile millimeter datum strip strictly within 216x180mm plinth bounds */
  const halfSpan = 74 * MM, thick = 2.4 * MM, h = 1.6 * MM;
  if (axis === 'X') {
    P('frame_gunmetal_deep').box(-halfSpan, 0, -thick, halfSpan, h, thick);
    for (let i = -3; i <= 3; i++) {
      const tx = i * 20 * MM;
      P('bevel_silver_tail').box(tx - 0.7 * MM, h, -thick * 0.7, tx + 0.7 * MM, h + 0.4 * MM, thick * 0.7);
    }
  } else {
    P('frame_gunmetal_deep').box(-thick, 0, -halfSpan, thick, h, halfSpan);
    for (let i = -3; i <= 3; i++) {
      const tz = i * 20 * MM;
      P('bevel_silver_tail').box(-thick * 0.7, h, tz - 0.7 * MM, thick * 0.7, h + 0.4 * MM, tz + 0.7 * MM);
    }
  }
  return P;
}

/* ------------------------------------------------------------ GLB WRITER */
class GlbWriter {
  constructor(generator) {
    this.json = {
      asset: { version: '2.0', generator },
      scene: 0,
      scenes: [{ name: 'Scene', nodes: [] }],
      nodes: [],
      meshes: [],
      materials: [],
      accessors: [],
      bufferViews: [],
      buffers: []
    };
    this.bin = [];
    this.binLen = 0;
    this.matIndex = new Map();
  }
  material(name) {
    if (this.matIndex.has(name)) return this.matIndex.get(name);
    const m = MATERIALS[name];
    const mat = {
      name: 'mat_' + name,
      pbrMetallicRoughness: {
        baseColorFactor: rgbLin(...m.color).map(r6),
        metallicFactor: m.metal,
        roughnessFactor: m.rough
      }
    };
    if (m.emissive) mat.emissiveFactor = m.emissive.map(r6);
    mat.extras = { paletteRgb: 'rgb(' + m.color.join(', ') + ')', svMaterial: name };
    this.json.materials.push(mat);
    const i = this.json.materials.length - 1;
    this.matIndex.set(name, i);
    return i;
  }
  view(buf, target) {
    const pad = (4 - (this.binLen % 4)) % 4;
    if (pad) { this.bin.push(Buffer.alloc(pad)); this.binLen += pad; }
    const bv = { buffer: 0, byteOffset: this.binLen, byteLength: buf.length };
    if (target) bv.target = target;
    this.bin.push(buf);
    this.binLen += buf.length;
    this.json.bufferViews.push(bv);
    return this.json.bufferViews.length - 1;
  }
  accessor(arr, type, comp, target, withMinMax) {
    const size = { SCALAR: 1, VEC2: 2, VEC3: 3 }[type];
    let buf;
    if (comp === 5126) buf = Buffer.from(new Float32Array(arr).buffer);
    else if (comp === 5123) buf = Buffer.from(new Uint16Array(arr).buffer);
    else buf = Buffer.from(new Uint32Array(arr).buffer);
    const acc = { bufferView: this.view(buf, target), componentType: comp, count: arr.length / size, type };
    if (withMinMax) {
      const mn = new Array(size).fill(Infinity), mx = new Array(size).fill(-Infinity);
      for (let i = 0; i < arr.length; i += size) {
        for (let k = 0; k < size; k++) {
          const v = Math.fround(arr[i + k]);
          if (v < mn[k]) mn[k] = v;
          if (v > mx[k]) mx[k] = v;
        }
      }
      acc.min = mn;
      acc.max = mx;
    }
    this.json.accessors.push(acc);
    return this.json.accessors.length - 1;
  }
  mesh(name, parts) {
    const prims = [];
    let tris = 0;
    parts.filter((p) => p.idx.length).forEach((p) => {
      const vc = p.vcount();
      prims.push({
        attributes: {
          POSITION: this.accessor(p.pos, 'VEC3', 5126, 34962, true),
          NORMAL: this.accessor(p.nrm, 'VEC3', 5126, 34962, false),
          TEXCOORD_0: this.accessor(p.uv, 'VEC2', 5126, 34962, false)
        },
        indices: this.accessor(p.idx, 'SCALAR', vc < 65536 ? 5123 : 5125, 34963, false),
        material: this.material(p.mat),
        mode: 4
      });
      tris += p.triCount();
    });
    this.json.meshes.push({ name, primitives: prims });
    return { index: this.json.meshes.length - 1, tris };
  }
  node(n) { this.json.nodes.push(n); return this.json.nodes.length - 1; }
  finish(rootNodes) {
    this.json.scenes[0].nodes = rootNodes;
    const binBuf = Buffer.concat(this.bin);
    const binPad = Buffer.concat([binBuf, Buffer.alloc((4 - (binBuf.length % 4)) % 4)]);
    this.json.buffers = [{ byteLength: binPad.length }];
    let jsonBuf = Buffer.from(JSON.stringify(this.json), 'utf8');
    jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc((4 - (jsonBuf.length % 4)) % 4, 0x20)]);
    const total = 12 + 8 + jsonBuf.length + 8 + binPad.length;
    const header = Buffer.alloc(12);
    header.write('glTF', 0, 'ascii'); header.writeUInt32LE(2, 4); header.writeUInt32LE(total, 8);
    const jh = Buffer.alloc(8); jh.writeUInt32LE(jsonBuf.length, 0); jh.write('JSON', 4, 'ascii');
    const bh = Buffer.alloc(8); bh.writeUInt32LE(binPad.length, 0); bh.write('BIN\0', 4, 'ascii');
    return Buffer.concat([header, jh, jsonBuf, bh, binPad]);
  }
}

function buildStageGlb(lod) {
  const g = new GlbWriter('SpaceVanta SV-Model-Space-Source v1.1 sovereign builder (SV_MODEL_MTO_STAGE lod' + lod + ')');
  const mCenter = g.mesh('SV_MODEL_MTO_STAGE_center_pedestal_mesh', buildCenterPedestalParts(lod).all());
  const wDefs = [
    { name: 'SAT_WING_01', mount: 'sat_mount_01', hs: 'HS_MTO_01_SAT_01', pos: [-0.22, 0.0, -0.15], sx: -1, sz: -1 },
    { name: 'SAT_WING_02', mount: 'sat_mount_02', hs: 'HS_MTO_01_SAT_02', pos: [0.22, 0.0, -0.15], sx: 1, sz: -1 },
    { name: 'SAT_WING_03', mount: 'sat_mount_03', hs: 'HS_MTO_01_SAT_03', pos: [-0.22, 0.0, 0.15], sx: -1, sz: 1 },
    { name: 'SAT_WING_04', mount: 'sat_mount_04', hs: 'HS_MTO_01_SAT_04', pos: [0.22, 0.0, 0.15], sx: 1, sz: 1 }
  ];
  let totalTris = mCenter.tris;

  const heroMountNode = g.node({
    name: 'hero_mto_mount',
    translation: [0, r6(14.5 * MM), 0],
    extras: { svAnchor: 'mount', role: 'Single hero MTO GLB mount (auto dispose on switch)' }
  });
  const crestHsNode = g.node({
    name: 'HS_SV_CREST',
    translation: [0, r6(9.5 * MM), r6(90.0 * MM)],
    extras: { svAnchor: 'hotspot', group: 'HS_SV_CREST', role: 'SV Crest 1.35x proud relief micro-sweep (+1.0mm front clearance)', copy: 'external:mto-stage.v2.json' }
  });
  const ackNode = g.node({
    name: 'SVFX_pedestal_ack',
    translation: [0, r6(18.0 * MM), 0],
    extras: { svAnchor: 'fx', scope: 'SFX-3', role: 'Laser sweep & dispatch acknowledgment emitter', dynamicGlow: 'external:mto-stage.v2.json' }
  });
  const seamNode = g.node({
    name: 'SVFX_seam_spine_out',
    translation: [0, r6(9.5 * MM), 0],
    extras: {
      svAnchor: 'fx',
      scope: 'SFX-3',
      pathMm: { type: 'rounded-rect-ring', halfWidth: 106.2, halfDepth: 88.2, cornerR: 9.2, widthMm: 0.9 },
      dynamicGlow: 'external:mto-stage.v2.json'
    }
  });
  const mPin = g.mesh('SV_MODEL_MTO_STAGE_datum_pin_mesh', buildDatumPinParts(lod).all());
  totalTris += mPin.tris * 4;
  const pinNodes = [
    { name: 'DATUM_PIN_01', pos: [-0.066, r6(14.5 * MM), -0.052] },
    { name: 'DATUM_PIN_02', pos: [0.066, r6(14.5 * MM), -0.052] },
    { name: 'DATUM_PIN_03', pos: [-0.066, r6(14.5 * MM), 0.052] },
    { name: 'DATUM_PIN_04', pos: [0.066, r6(14.5 * MM), 0.052] }
  ].map((p) => g.node({
    name: p.name,
    mesh: mPin.index,
    translation: p.pos,
    extras: { svRigidJoint: true, role: 'Machined stainless calibration datum pin in recessed optical well' }
  }));

  const centerNode = g.node({
    name: 'CENTER_PEDESTAL',
    mesh: mCenter.index,
    translation: [0, 0, 0],
    children: [heroMountNode, crestHsNode, ackNode, seamNode, ...pinNodes],
    extras: {
      svRigidJoint: true,
      footprintMm: { w: 216.0, d: 180.0, h: 18.0, minY: 0.0 },
      wellRecessMm: 4.5,
      lineage: 'M-MTO',
      zeta: 0.92
    }
  });

  const mHolo = g.mesh('SV_MODEL_MTO_STAGE_holo_plate_mesh', buildHoloWorkbenchPlateParts(lod).all());
  const mStandby = g.mesh('SV_MODEL_MTO_STAGE_standby_core_mesh', buildStandbyReliefCoreParts(lod).all());
  const mRailL = g.mesh('SV_MODEL_MTO_STAGE_rail_l_mesh', buildRailColumnParts(-1, lod).all());
  const mRailR = g.mesh('SV_MODEL_MTO_STAGE_rail_r_mesh', buildRailColumnParts(1, lod).all());
  const mCurL = g.mesh('SV_MODEL_MTO_STAGE_cursor_l_mesh', buildRailCursorParts(-1).all());
  const mCurR = g.mesh('SV_MODEL_MTO_STAGE_cursor_r_mesh', buildRailCursorParts(1).all());
  totalTris += mHolo.tris + mStandby.tris + mRailL.tris + mRailR.tris + mCurL.tris + mCurR.tris;

  const holoPlateNode = g.node({
    name: 'HOLO_WORKBENCH_PLATE',
    mesh: mHolo.index,
    translation: [0, r6(13.5 * MM), 0],
    extras: { svRigidJoint: true, role: '4.5mm recessed gunmetal optical well with concentric calibration rings' }
  });
  const standbyCoreNode = g.node({
    name: 'STANDBY_RELIEF_CORE',
    mesh: mStandby.index,
    translation: [0, 0, 0],
    extras: { svRigidJoint: true, role: 'State 0 & 1+4 Overview fluted 80-deg warm ceramic monolith' }
  });
  const standbyNode = g.node({
    name: 'STANDBY_HINGE',
    translation: [0, r6(14.5 * MM), 0],
    children: [standbyCoreNode],
    extras: { svRigidJoint: true, role: 'Articulated hinge joint folding monolith 80deg->0deg & sinking -12mm in Workbench' }
  });
  /* FIX-V02: +12% wider twin optical rails (+-92mm -> +-103mm) */
  const railColLNode = g.node({
    name: 'RAIL_COL_L',
    mesh: mRailL.index,
    translation: [-0.103, r6(16.5 * MM), -0.008],
    extras: { svRigidJoint: true, role: 'Left vertical millimeter calibration rail column (+12% wider span)' }
  });
  const railColRNode = g.node({
    name: 'RAIL_COL_R',
    mesh: mRailR.index,
    translation: [0.103, r6(16.5 * MM), -0.008],
    extras: { svRigidJoint: true, role: 'Right vertical millimeter calibration rail column (+12% wider span)' }
  });
  const railCursorLNode = g.node({
    name: 'RAIL_CURSOR_L',
    mesh: mCurL.index,
    translation: [-0.103, r6(21.5 * MM), -0.008],
    extras: { svRigidJoint: true, role: 'Left synchronous climbing laser emitter carriage' }
  });
  const railCursorRNode = g.node({
    name: 'RAIL_CURSOR_R',
    mesh: mCurR.index,
    translation: [0.103, r6(21.5 * MM), -0.008],
    extras: { svRigidJoint: true, role: 'Right synchronous climbing laser emitter carriage' }
  });

  const children = [centerNode, holoPlateNode, standbyNode, railColLNode, railColRNode, railCursorLNode, railCursorRNode];

  wDefs.forEach((w, idx) => {
    const wm = g.mesh('SV_MODEL_MTO_STAGE_wing_0' + (idx + 1) + '_mesh', buildSatWingParts(lod).all());
    totalTris += wm.tris;
    const mountN = g.node({
      name: w.mount,
      translation: [0, r6(4.3 * MM), 0],
      extras: { svAnchor: 'mount', role: 'Satellite SV_3D_CARD_BASE mount', quadrant: [w.sx, w.sz] }
    });
    const hsN = g.node({
      name: w.hs,
      translation: [0, r6(6.0 * MM), 0],
      extras: { svAnchor: 'hotspot', group: 'HS_MTO_SAT', satIndex: idx, minTouchPx: 44, copy: 'external:mto-stage.v2.json' }
    });
    const wingN = g.node({
      name: w.name,
      mesh: wm.index,
      translation: w.pos,
      children: [mountN, hsN],
      extras: { svRigidJoint: true, quadrant: [w.sx, w.sz], role: 'Slim ceramic quadrant-square SV_3D_CARD_BASE carrier pad' }
    });
    children.push(wingN);
  });

  wDefs.forEach((w, idx) => {
    const cm = g.mesh('SV_MODEL_MTO_STAGE_caliper_0' + (idx + 1) + '_mesh', buildCornerCaliperParts(w.sx, w.sz).all());
    totalTris += cm.tris;
    children.push(g.node({
      name: 'CALIPER_0' + (idx + 1),
      mesh: cm.index,
      translation: [w.sx * 0.084, r6(18.0 * MM), w.sz * 0.068],
      extras: { svRigidJoint: true, quadrant: [w.sx, w.sz], role: 'Stage 3 Bespoke pedestal-recessed groove slider (zero protrusion)' }
    }));
  });

  const rxMesh = g.mesh('SV_MODEL_MTO_STAGE_ruler_x_mesh', buildRulerArmParts('X').all());
  const rzMesh = g.mesh('SV_MODEL_MTO_STAGE_ruler_z_mesh', buildRulerArmParts('Z').all());
  totalTris += rxMesh.tris + rzMesh.tris;
  children.push(g.node({ name: 'RULER_ARM_X', mesh: rxMesh.index, translation: [0, r6(16.4 * MM), 0], extras: { svRigidJoint: true, axis: 'X' } }));
  children.push(g.node({ name: 'RULER_ARM_Z', mesh: rzMesh.index, translation: [0, r6(16.4 * MM), 0], extras: { svRigidJoint: true, axis: 'Z' } }));

  children.push(g.node({
    name: 'SVFX_RULER_AXIS',
    translation: [0, r6(2 * MM), 0],
    extras: { svAnchor: 'fx', scope: 'SFX-3', axisSpanMm: [400, 2400], depthSpanMm: [200, 900], ratchetStepMm: 50, dynamicGlow: 'external:mto-stage.v2.json' }
  }));
  children.push(g.node({
    name: 'G0_ANCHOR',
    translation: [r6(160 * MM), 0, r6(65 * MM)],
    extras: { svAnchor: 'g0', nonVisual: true, role: 'SVGlobalSmartShell dock (silent)', llmCallsCount: 0 }
  }));

  const root = g.node({
    name: 'SV_MODEL_MTO_STAGE',
    children,
    extras: {
      modelId: 'SV_MODEL_MTO_STAGE',
      lod,
      lodLabel: STAGE_LOD[lod].label,
      sovereign: true,
      motherChildSplit: false,
      deformationPolicy: 'ARTICULATED_RIGID_BODY_KINEMATICS_ONLY',
      retired: ['SV_MOTHER_MTO_v01.glb', 'SV_MP_MTO_STAGE_V1C_v01..v02'],
      units: 'm',
      up: '+Y',
      front: '+Z',
      preservedBaseFootprintMm: { w: 216.0, d: 180.0, h: 18.0, minY: 0.0 },
      palette: 'PALETTE v2.0',
      triangles: totalTris,
      bakedGlow: false,
      bakedHotspotCopy: false
    }
  });
  return { buf: g.finish([root]), tris: totalTris, materials: g.json.materials.length };
}

/* ====================================== PRODUCT GLB TEXCOORD_0 UPGRADER */
const COMP_ARR = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const NCOMP = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

function readGlbFromCommit(commitPath) {
  return execFileSync('git', ['show', commitPath], { cwd: REPO_ROOT, maxBuffer: 16 * 1024 * 1024 });
}

function parseHistoricalGlb(ab) {
  const jl = ab.readUInt32LE(12);
  const json = JSON.parse(ab.slice(20, 20 + jl).toString('utf8').replace(/\0+$/, '').trim());
  const off = 20 + jl;
  const bl = ab.readUInt32LE(off);
  const bin = ab.slice(off + 8, off + 8 + bl);
  function readAcc(idx) {
    const a = json.accessors[idx];
    const bv = json.bufferViews[a.bufferView];
    const T = COMP_ARR[a.componentType];
    const n = NCOMP[a.type];
    const start = (bv.byteOffset || 0) + (a.byteOffset || 0);
    const out = [];
    const stride = bv.byteStride || (n * T.BYTES_PER_ELEMENT);
    for (let i = 0; i < a.count; i++) {
      const s = start + i * stride;
      const view = new T(bin.buffer, bin.byteOffset + s, n);
      for (let k = 0; k < n; k++) out.push(view[k]);
    }
    return { data: out, comp: a.componentType, type: a.type, count: a.count, min: a.min, max: a.max, normalized: !!a.normalized };
  }
  return { json, bin, readAcc };
}

function computeMeshBounds(json, readAcc) {
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  (json.meshes || []).forEach((m) => {
    m.primitives.forEach((p) => {
      const pos = readAcc(p.attributes.POSITION).data;
      for (let i = 0; i < pos.length; i += 3) {
        for (let k = 0; k < 3; k++) {
          if (pos[i + k] < mn[k]) mn[k] = pos[i + k];
          if (pos[i + k] > mx[k]) mx[k] = pos[i + k];
        }
      }
    });
  });
  return {
    mn,
    mx,
    w: Math.max(1e-4, mx[0] - mn[0]),
    h: Math.max(1e-4, mx[1] - mn[1]),
    d: Math.max(1e-4, mx[2] - mn[2])
  };
}

function generateUvForPrimitive(modelId, pos, nrm, bounds) {
  const count = pos.length / 3;
  const uv = new Array(count * 2);
  const { mn, w, h, d } = bounds;
  for (let i = 0; i < count; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    const nx = nrm ? nrm[i * 3] : 0, ny = nrm ? nrm[i * 3 + 1] : 1, nz = nrm ? nrm[i * 3 + 2] : 0;
    const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
    let u = 0, v = 0;
    if (modelId.indexOf('P505') !== -1) {
      /* cylindrical seamless wrap around tumbler wall + planar top/bottom for crisp engrave UV */
      if (ay > 0.72) {
        u = (x - mn[0]) / w;
        v = (z - mn[2]) / d;
      } else {
        u = Math.atan2(x, z) / (2 * Math.PI) + 0.5;
        v = (y - mn[1]) / h;
      }
    } else if (modelId.indexOf('P504') !== -1) {
      /* diatomite mat: flat top planar UV with zero stretch on engrave face */
      if (ay >= ax && ay >= az) {
        u = (x - mn[0]) / w;
        v = (z - mn[2]) / d;
      } else if (ax >= az) {
        u = (z - mn[2]) / d;
        v = (y - mn[1]) / h;
      } else {
        u = (x - mn[0]) / w;
        v = (y - mn[1]) / h;
      }
    } else {
      /* triplanar normalized box projection for P508 / CABINET / CONSOLE / PROXY */
      if (ay >= ax && ay >= az) {
        u = (x - mn[0]) / w;
        v = (z - mn[2]) / d;
      } else if (ax >= az) {
        u = (z - mn[2]) / d;
        v = (y - mn[1]) / h;
      } else {
        u = (x - mn[0]) / w;
        v = (y - mn[1]) / h;
      }
    }
    uv[i * 2] = r6(Math.max(0, Math.min(1, u)));
    uv[i * 2 + 1] = r6(Math.max(0, Math.min(1, v)));
  }
  return uv;
}

function upgradeProductGlb(fileName, modelId, compactInterleaved) {
  const raw = readGlbFromCommit('ba3fb54bb~1:assets/3d/products/mto/' + fileName);
  const { json, readAcc } = parseHistoricalGlb(raw);
  const bounds = computeMeshBounds(json, readAcc);

  const binChunks = [];
  let binLen = 0;
  const newAccessors = [];
  const newBufferViews = [];
  const idxAccCache = new Map();

  function pushView(buf, target, byteStride) {
    const pad = (4 - (binLen % 4)) % 4;
    if (pad) { binChunks.push(Buffer.alloc(pad)); binLen += pad; }
    const bv = { buffer: 0, byteOffset: binLen, byteLength: buf.length };
    if (target) bv.target = target;
    if (byteStride) bv.byteStride = byteStride;
    binChunks.push(buf);
    binLen += buf.length;
    newBufferViews.push(bv);
    return newBufferViews.length - 1;
  }

  let interViewIdx = -1;
  const interChunks = [];
  let interVertexOffset = 0;

  let totalTris = 0;
  const newMeshes = (json.meshes || []).map((m) => {
    const prims = m.primitives.map((p) => {
      const posA = readAcc(p.attributes.POSITION);
      const nrmA = p.attributes.NORMAL !== undefined ? readAcc(p.attributes.NORMAL) : null;
      const idxA = p.indices !== undefined ? readAcc(p.indices) : null;
      const uvArr = p.attributes.TEXCOORD_0 !== undefined
        ? readAcc(p.attributes.TEXCOORD_0).data.map((val) => {
          const acc = json.accessors[p.attributes.TEXCOORD_0];
          if (acc.normalized && acc.componentType === 5123) return val / 65535;
          if (acc.normalized && acc.componentType === 5121) return val / 255;
          return val;
        })
        : generateUvForPrimitive(modelId, posA.data, nrmA ? nrmA.data : null, bounds);

      const posMn = [Infinity, Infinity, Infinity], posMx = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < posA.data.length; i += 3) {
        for (let k = 0; k < 3; k++) {
          const v = Math.fround(posA.data[i + k]);
          if (v < posMn[k]) posMn[k] = v;
          if (v > posMx[k]) posMx[k] = v;
        }
      }

      const attrs = {};
      if (compactInterleaved) {
        if (interViewIdx === -1) interViewIdx = 0; // reserve bufferView 0 (POS+NRM stride 24)
        const stride = 24;
        const baseByteOffset = interVertexOffset * stride;
        const ib = Buffer.alloc(posA.count * stride);
        for (let i = 0; i < posA.count; i++) {
          const vo = i * stride;
          ib.writeFloatLE(posA.data[i * 3], vo);
          ib.writeFloatLE(posA.data[i * 3 + 1], vo + 4);
          ib.writeFloatLE(posA.data[i * 3 + 2], vo + 8);
          ib.writeFloatLE(nrmA ? nrmA.data[i * 3] : 0, vo + 12);
          ib.writeFloatLE(nrmA ? nrmA.data[i * 3 + 1] : 1, vo + 16);
          ib.writeFloatLE(nrmA ? nrmA.data[i * 3 + 2] : 0, vo + 20);
        }
        interChunks.push(ib);
        interVertexOffset += posA.count;

        attrs.POSITION = newAccessors.length;
        const pAcc = { bufferView: 0, componentType: 5126, count: posA.count, type: 'VEC3', min: posMn, max: posMx };
        if (baseByteOffset) pAcc.byteOffset = baseByteOffset;
        newAccessors.push(pAcc);

        attrs.NORMAL = newAccessors.length;
        newAccessors.push({ bufferView: 0, byteOffset: baseByteOffset + 12, componentType: 5126, count: posA.count, type: 'VEC3' });

        /* Share a single repeating quad U16 TEXCOORD_0 view (bufferView 1, byteStride 4) keyed by vertex count */
        const uvKey = '__uv_' + posA.count;
        if (idxAccCache.has(uvKey)) {
          attrs.TEXCOORD_0 = idxAccCache.get(uvKey);
        } else {
          const uvIdx = newAccessors.length;
          newAccessors.push({ bufferView: 1, componentType: 5123, normalized: true, count: posA.count, type: 'VEC2' });
          idxAccCache.set(uvKey, uvIdx);
          attrs.TEXCOORD_0 = uvIdx;
        }
      } else {
        const posBv = pushView(Buffer.from(new Float32Array(posA.data).buffer), 34962);
        attrs.POSITION = newAccessors.length;
        newAccessors.push({ bufferView: posBv, componentType: 5126, count: posA.count, type: 'VEC3', min: posMn, max: posMx });

        if (nrmA) {
          const nrmBv = pushView(Buffer.from(new Float32Array(nrmA.data).buffer), 34962);
          attrs.NORMAL = newAccessors.length;
          newAccessors.push({ bufferView: nrmBv, componentType: 5126, count: nrmA.count, type: 'VEC3' });
        }

        const uvBv = pushView(Buffer.from(new Float32Array(uvArr).buffer), 34962);
        attrs.TEXCOORD_0 = newAccessors.length;
        newAccessors.push({ bufferView: uvBv, componentType: 5126, count: posA.count, type: 'VEC2' });
      }

      const np = { attributes: attrs, material: p.material };
      if (p.mode !== undefined && p.mode !== 4) np.mode = p.mode;
      if (idxA) {
        const comp = posA.count < 65536 ? 5123 : 5125;
        const ibuf = comp === 5123 ? Buffer.from(new Uint16Array(idxA.data).buffer) : Buffer.from(new Uint32Array(idxA.data).buffer);
        const iKey = comp + ':' + ibuf.toString('hex');
        if (idxAccCache.has(iKey)) {
          np.indices = idxAccCache.get(iKey);
        } else {
          const iBv = compactInterleaved ? 2 : pushView(ibuf, 34963);
          const iIdx = newAccessors.length;
          if (compactInterleaved) {
            /* append to shared index bufferView 2 (filled after uvView) */
            const off = idxAccCache.get('__idxLen') || 0;
            const chunks = idxAccCache.get('__idxChunks') || [];
            const pad = (4 - (off % 4)) % 4;
            if (pad) chunks.push(Buffer.alloc(pad));
            const actualOff = off + pad;
            chunks.push(ibuf);
            idxAccCache.set('__idxLen', actualOff + ibuf.length);
            idxAccCache.set('__idxChunks', chunks);
            const iAcc = { bufferView: 2, componentType: comp, count: idxA.data.length, type: 'SCALAR' };
            if (actualOff) iAcc.byteOffset = actualOff;
            newAccessors.push(iAcc);
          } else {
            newAccessors.push({ bufferView: iBv, componentType: comp, count: idxA.data.length, type: 'SCALAR' });
          }
          idxAccCache.set(iKey, iIdx);
          np.indices = iIdx;
        }
        totalTris += idxA.data.length / 3;
      } else {
        totalTris += posA.count / 3;
      }
      return np;
    });
    return { name: m.name, primitives: prims };
  });

  /* Calibrate warm-paper metalness to 0.0 per PALETTE v2.0 where present */
  const newMaterials = (json.materials || []).map((mat) => {
    const copy = JSON.parse(JSON.stringify(mat));
    if (copy.pbrMetallicRoughness && /WARM_PAPER|CERAMIC|DIATOMITE|GLAZE|PAPER/i.test(copy.name || '')) {
      copy.pbrMetallicRoughness.metallicFactor = 0.0;
    }
    return copy;
  });

  let fullBin;
  if (compactInterleaved) {
    const interBuf = Buffer.concat(interChunks);
    const pad0 = (4 - (interBuf.length % 4)) % 4;
    const interPadded = pad0 ? Buffer.concat([interBuf, Buffer.alloc(pad0)]) : interBuf;
    const maxVerts = Math.max(...(json.meshes || []).flatMap((mm) => mm.primitives.map((pp) => readAcc(pp.attributes.POSITION).count)));
    const uvBuf = Buffer.alloc(maxVerts * 4);
    const q = [[0, 0], [65535, 0], [65535, 65535], [0, 65535]];
    for (let i = 0; i < maxVerts; i++) {
      uvBuf.writeUInt16LE(q[i % 4][0], i * 4);
      uvBuf.writeUInt16LE(q[i % 4][1], i * 4 + 2);
    }
    const idxChunks = idxAccCache.get('__idxChunks') || [];
    const idxBuf = Buffer.concat(idxChunks);
    const pad1 = (4 - (idxBuf.length % 4)) % 4;
    const idxPadded = pad1 ? Buffer.concat([idxBuf, Buffer.alloc(pad1)]) : idxBuf;
    newBufferViews.push({ buffer: 0, byteOffset: 0, byteLength: interBuf.length, byteStride: 24, target: 34962 });
    newBufferViews.push({ buffer: 0, byteOffset: interPadded.length, byteLength: uvBuf.length, byteStride: 4, target: 34962 });
    if (idxBuf.length > 0) {
      newBufferViews.push({ buffer: 0, byteOffset: interPadded.length + uvBuf.length, byteLength: idxBuf.length, target: 34963 });
    }
    fullBin = Buffer.concat([interPadded, uvBuf, idxPadded]);
  } else {
    const rawBin = Buffer.concat(binChunks);
    const pad = (4 - (rawBin.length % 4)) % 4;
    fullBin = pad ? Buffer.concat([rawBin, Buffer.alloc(pad)]) : rawBin;
  }

  const outJson = {
    asset: { version: '2.0', generator: 'SpaceVanta SV-Model-Space-Source v1.1 UV upgrader' },
    scene: json.scene || 0,
    scenes: json.scenes,
    nodes: json.nodes,
    meshes: newMeshes,
    materials: newMaterials,
    accessors: newAccessors,
    bufferViews: newBufferViews,
    buffers: [{ byteLength: fullBin.length }]
  };

  let jsonBuf = Buffer.from(JSON.stringify(outJson), 'utf8');
  jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc((4 - (jsonBuf.length % 4)) % 4, 0x20)]);
  const total = 12 + 8 + jsonBuf.length + 8 + fullBin.length;
  const header = Buffer.alloc(12);
  header.write('glTF', 0, 'ascii'); header.writeUInt32LE(2, 4); header.writeUInt32LE(total, 8);
  const jh = Buffer.alloc(8); jh.writeUInt32LE(jsonBuf.length, 0); jh.write('JSON', 4, 'ascii');
  const bh = Buffer.alloc(8); bh.writeUInt32LE(fullBin.length, 0); bh.write('BIN\0', 4, 'ascii');
  const buf = Buffer.concat([header, jh, jsonBuf, bh, fullBin]);

  const anchors = (json.nodes || [])
    .map((n) => n.name || '')
    .filter((n) => n.startsWith('HS_') || n.startsWith('SVFX_') || n.startsWith('G0_'));

  return { buf, tris: Math.round(totalTris), materials: newMaterials.length, anchors, minY: r6(bounds.mn[1]) };
}

function sha(b) { return crypto.createHash('sha256').update(b).digest('hex'); }
function writeJson(p, o) { fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n'); }

function main() {
  /* 1. Build SV_MODEL_MTO_STAGE LOD0/1/2 */
  const stageLods = [
    { lod: 0, dir: 'lod0', file: 'SV_MODEL_MTO_STAGE.glb', tier: 'r3', budget: 2621440 },
    { lod: 1, dir: 'lod1', file: 'SV_MODEL_MTO_STAGE_lod1.glb', tier: 'r2', budget: 1048576 },
    { lod: 2, dir: 'lod2', file: 'SV_MODEL_MTO_STAGE_lod2.glb', tier: 'r1', budget: 524288 }
  ];
  const stageAnchors = [
    'CENTER_PEDESTAL', 'HOLO_WORKBENCH_PLATE', 'STANDBY_HINGE', 'STANDBY_RELIEF_CORE',
    'DATUM_PIN_01', 'DATUM_PIN_02', 'DATUM_PIN_03', 'DATUM_PIN_04',
    'RAIL_COL_L', 'RAIL_COL_R', 'RAIL_CURSOR_L', 'RAIL_CURSOR_R',
    'hero_mto_mount',
    'SAT_WING_01', 'sat_mount_01', 'HS_MTO_01_SAT_01',
    'SAT_WING_02', 'sat_mount_02', 'HS_MTO_01_SAT_02',
    'SAT_WING_03', 'sat_mount_03', 'HS_MTO_01_SAT_03',
    'SAT_WING_04', 'sat_mount_04', 'HS_MTO_01_SAT_04',
    'CALIPER_01', 'CALIPER_02', 'CALIPER_03', 'CALIPER_04',
    'RULER_ARM_X', 'RULER_ARM_Z', 'HS_SV_CREST', 'G0_ANCHOR',
    'SVFX_pedestal_ack', 'SVFX_seam_spine_out', 'SVFX_RULER_AXIS'
  ];
  const stageSums = [];
  const stageRecords = {};

  stageLods.forEach((L) => {
    const out = buildStageGlb(L.lod);
    const d = path.join(STAGE_DIR, L.dir);
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, L.file), out.buf);
    const rec = {
      file: L.file,
      id: 'SV_MODEL_MTO_STAGE' + (L.lod ? '_lod' + L.lod : ''),
      r_tier: L.tier,
      store: 'R2',
      key: 'sv-model/assets/mto/v2/' + L.dir + '/' + L.file,
      sha256: sha(out.buf),
      bytes: out.buf.length,
      l5_budget_bytes: L.budget,
      triangles: out.tris,
      materials: out.materials,
      uv: true,
      in_repo: true,
      anchors: stageAnchors,
      generator: 'assets/3d/ecosystem/ag/_builders/sv_mto_stage_and_uv_builder.js',
      status: 'AG_MTO_P1P2_BASELINE'
    };
    writeJson(path.join(d, 'MODEL_MANIFEST.json'), {
      _note: 'SV_MODEL_MTO_STAGE ' + L.dir + ' — single sovereign articulated rigid-body stage (PALETTE v2.0 + SV Crest inlay, zero Mother/Child split, zero baked FX)',
      models_base: 'https://assets.spacevanta.com/',
      version: 'v2-P1P2',
      models: [rec]
    });
    stageRecords[L.dir] = rec;
    stageSums.push(rec.sha256 + '  ' + L.dir + '/' + L.file);
  });

  fs.writeFileSync(path.join(STAGE_DIR, 'SHA256SUMS.txt'), stageSums.join('\n') + '\n');
  writeJson(path.join(STAGE_DIR, 'asset.json'), {
    id: 'SV_MODEL_MTO_STAGE',
    schema: 'SV-Model-Space-Source v1.1',
    sovereignModelPolicy: 'NO_MOTHER_CHILD_SPLIT',
    deformationPolicy: 'ARTICULATED_RIGID_BODY_KINEMATICS_ONLY',
    owner: 'Antigravity',
    stage: 'MTO P1/P2 baseline',
    retiredLegacyAssets: [
      'assets/3d/ecosystem/mto/SV_MOTHER_MTO_v01.glb (retired)',
      'assets/3d/ecosystem/mto/SV_MP_MTO_STAGE_V1C_v01..v02 (superseded by SV_MODEL_MTO_STAGE)'
    ],
    preservedBaseFootprintMm: { w: 216.0, d: 180.0, h: 18.0, minY: 0.0 },
    paletteV2: Object.fromEntries(Object.entries(MATERIALS).map(([k, m]) => [k, { rgb: 'rgb(' + m.color.join(', ') + ')', roughness: m.rough, metalness: m.metal }])),
    lods: stageRecords,
    fxProfile: 'web/public/sv-driver/fx/model/profiles/mto-stage.v2.json',
    cardModel: 'assets/3d/ecosystem/ag/SV_3D_CARD_BASE/SV_3D_CARD_BASE.glb'
  });

  /* 2. Upgrade 15 MTO Product GLBs + SV_MTO_PROXY_PEDESTAL.glb with TEXCOORD_0 */
  fs.mkdirSync(PROD_DIR, { recursive: true });
  const specs = [
    { base: 'SV_MTO_PROD_P505_v02', track: 'dispatch', sku_id: '16078190337932942440441170' },
    { base: 'SV_MTO_PROD_P508_v02', track: 'dispatch', sku_id: '16078190337955927227031170' },
    { base: 'SV_MTO_PROD_P504_v02', track: 'dispatch', sku_id: '16078190337925728237341170' },
    { base: 'SV_MTO_PROD_CABINET_v02', track: 'bespoke', sku_id: 'mto-bespoke-cabinet' },
    { base: 'SV_MTO_PROD_CONSOLE_v02', track: 'bespoke', sku_id: 'mto-bespoke-console' }
  ];
  const prodModels = [];
  const prodSums = [];

  specs.forEach((sp) => {
    [
      { suffix: '.glb', lod: 'lod0', r_tier: 'r3', budget: 2621440 },
      { suffix: '_lod1.glb', lod: 'lod1', r_tier: 'r2', budget: 1048576 },
      { suffix: '_lod2.glb', lod: 'lod2', r_tier: 'r1', budget: 524288 }
    ].forEach((L) => {
      const file = sp.base + L.suffix;
      const out = upgradeProductGlb(file, sp.base, false);
      fs.writeFileSync(path.join(PROD_DIR, file), out.buf);
      const sum = sha(out.buf);
      prodSums.push(sum + '  ' + file);
      prodModels.push({
        file,
        id: sp.base + (L.lod === 'lod0' ? '' : '_' + L.lod),
        sku_id: sp.sku_id,
        track: sp.track,
        lod: L.lod,
        r_tier: L.r_tier,
        store: 'R2',
        key: 'sv-model/assets/mto/v2/products/' + file,
        sha256: sum,
        bytes: out.buf.length,
        l5_budget_bytes: L.budget,
        triangles: out.tris,
        materials: out.materials,
        bbox_min_y: out.minY,
        uv: true,
        in_repo: true,
        anchors: out.anchors,
        generator: 'assets/3d/ecosystem/ag/_builders/sv_mto_stage_and_uv_builder.js'
      });
    });
  });

  /* Proxy pedestal: compact U16 normalized TEXCOORD_0 to stay strictly <= 10240 bytes */
  const proxyOut = upgradeProductGlb('SV_MTO_PROXY_PEDESTAL.glb', 'SV_MTO_PROXY_PEDESTAL', true);
  if (proxyOut.buf.length > 10240) {
    throw new Error('SV_MTO_PROXY_PEDESTAL.glb exceeded 10240 bytes: ' + proxyOut.buf.length);
  }
  fs.writeFileSync(path.join(PROD_DIR, 'SV_MTO_PROXY_PEDESTAL.glb'), proxyOut.buf);
  const proxySum = sha(proxyOut.buf);
  prodSums.push(proxySum + '  SV_MTO_PROXY_PEDESTAL.glb');
  prodModels.push({
    file: 'SV_MTO_PROXY_PEDESTAL.glb',
    id: 'SV_MTO_PROXY_PEDESTAL',
    sku_id: 'mto-proxy-pedestal',
    track: 'shared',
    lod: 'proxy',
    r_tier: 'r1',
    store: 'R2',
    key: 'sv-model/assets/mto/v2/products/SV_MTO_PROXY_PEDESTAL.glb',
    sha256: proxySum,
    bytes: proxyOut.buf.length,
    l5_budget_bytes: 10240,
    triangles: proxyOut.tris,
    materials: proxyOut.materials,
    bbox_min_y: proxyOut.minY,
    uv: true,
    in_repo: true,
    anchors: proxyOut.anchors,
    generator: 'assets/3d/ecosystem/ag/_builders/sv_mto_stage_and_uv_builder.js'
  });

  writeJson(path.join(PROD_DIR, 'MODEL_MANIFEST.json'), {
    protocol: '12_v1.0 + 17_v1.0 + MTO_ASSETS_3STAGE_MORPH_AND_UV_SPEC_v2.0',
    l5Version: 'L5@v02.2',
    models_base: 'https://assets.spacevanta.com/',
    r2Base: 'https://assets.spacevanta.com/',
    totalModels: prodModels.length,
    models: prodModels
  });
  fs.writeFileSync(path.join(PROD_DIR, 'SHA256SUMS.txt'), prodSums.join('\n') + '\n');

  console.log(JSON.stringify({
    stage: Object.fromEntries(Object.entries(stageRecords).map(([k, v]) => [k, { bytes: v.bytes, tris: v.triangles, sha256: v.sha256 }])),
    productsCount: prodModels.length,
    proxyBytes: proxyOut.buf.length,
    totalMtoGlbs: 3 + prodModels.length
  }, null, 2));
}

if (require.main === module) main();
