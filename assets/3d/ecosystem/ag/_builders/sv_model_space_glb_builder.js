#!/usr/bin/env node
/* ============================================================================
 * Space Vanta — Deterministic Sovereign Model Builder (SV-Model-Space-Source v1.0)
 * Path: assets/3d/ecosystem/ag/_builders/sv_model_space_glb_builder.js
 * Run : node assets/3d/ecosystem/ag/_builders/sv_model_space_glb_builder.js
 *
 * Emits (glTF 2.0 self-contained binary, zero external .bin/.png URIs):
 *   assets/3d/ecosystem/ag/SV_MODEL_BUNDLE_B/lod0/SV_MODEL_BUNDLE_B.glb
 *   assets/3d/ecosystem/ag/SV_MODEL_BUNDLE_B/lod1/SV_MODEL_BUNDLE_B_lod1.glb
 *   assets/3d/ecosystem/ag/SV_MODEL_BUNDLE_B/lod2/SV_MODEL_BUNDLE_B_lod2.glb
 *   assets/3d/ecosystem/ag/SV_3D_CARD_BASE/SV_3D_CARD_BASE.glb
 *   + MODEL_MANIFEST.json per folder, asset.json, SHA256SUMS.txt
 *
 * Policy: NO Mother/Child split (Bundle_MOTHER.glb retired), NO M-Proto children,
 * NO baked glow / hotspot copy / textures. PALETTE v2.0 factors only (linear PBR).
 * Units: metres, +Y up, front = +Z. Bay clearance 80 x 86 x 28.5 mm preserved.
 * ============================================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const MM = 0.001;

/* ---------------------------------------------------------------- colours */
function srgbToLinear(c) {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}
function rgbLin(r, g, b) { return [srgbToLinear(r), srgbToLinear(g), srgbToLinear(b), 1]; }
const r6 = (n) => Math.round(n * 1e6) / 1e6;

/* PALETTE v2.0 references (sRGB integer triplets, no bare hex literals) */
const PAL = {
  paper: [247, 241, 231],          // --sv-paper        (warm oat)
  paperSubtle: [237, 229, 216],    // --sv-paper-subtle (warm linen)
  gunmetal: [49, 53, 64],          // --sv-gunmetal     (brushed)
  gunmetalDeep: [33, 37, 46],      // --sv-gunmetal-deep
  silver: [219, 217, 218],         // bright-silver tail (last 18 %)
  silverAdj: [242, 241, 240],      // adjacent wing highlight
  crestMid: [111, 115, 127],
  crestDark: [75, 79, 90],
  seam: [29, 107, 255],            // single electric blue seam
  seamMuted: [74, 102, 150],       // low-saturation static seam groove
  cardRim: [138, 136, 134]         // warm light gunmetal / warm silver rim
};

const MATERIALS = {
  body_warm_paper: { color: PAL.paper, rough: 0.82, metal: 0.0 },
  bay_liner_subtle: { color: PAL.paperSubtle, rough: 0.84, metal: 0.0 },
  frame_gunmetal: { color: PAL.gunmetal, rough: 0.40, metal: 0.78 },
  frame_gunmetal_deep: { color: PAL.gunmetalDeep, rough: 0.44, metal: 0.82 },
  bevel_silver_tail: { color: PAL.silver, rough: 0.30, metal: 0.80 },
  crest_silver: { color: PAL.silver, rough: 0.24, metal: 0.80 },
  crest_gunmetal: { color: PAL.crestDark, rough: 0.30, metal: 0.78 },
  crest_wing: { color: PAL.silverAdj, rough: 0.22, metal: 0.80 },
  crest_seam_blue: { color: PAL.seam, rough: 0.32, metal: 0.10, emissive: [0.004, 0.03, 0.12] },
  seam_rail_static: { color: PAL.seamMuted, rough: 0.42, metal: 0.12, emissive: [0.002, 0.008, 0.03] },
  card_front_photo_slot: { color: PAL.paper, rough: 0.62, metal: 0.0 },
  card_back_overlabel_slot: { color: PAL.paperSubtle, rough: 0.70, metal: 0.0 },
  card_rim_warm_gunmetal: { color: PAL.cardRim, rough: 0.50, metal: 0.62 }
};

/* ------------------------------------------------------------ vec helpers */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

function boxProjectUv(p, n) {
  const ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]);
  const scale = 1 / 0.28;
  let u, v;
  if (ay >= ax && ay >= az) { u = p[0] * scale + 0.5; v = p[2] * scale + 0.5; }
  else if (ax >= az) { u = p[2] * scale + 0.5; v = p[1] * scale + 0.15; }
  else { u = p[0] * scale + 0.5; v = p[1] * scale + 0.15; }
  return [r6(u), r6(v)];
}

/* ------------------------------------------------- per-material mesh part */
class Part {
  constructor(mat) { this.mat = mat; this.pos = []; this.nrm = []; this.uv = []; this.idx = []; }
  vcount() { return this.pos.length / 3; }
  v(p, n, uv) {
    this.pos.push(p[0], p[1], p[2]);
    this.nrm.push(n[0], n[1], n[2]);
    const tc = uv || boxProjectUv(p, n);
    this.uv.push(tc[0], tc[1]);
    return this.vcount() - 1;
  }
  /* flat triangle; winding corrected to match hint normal */
  tri(a, b, c, hint, uvs) {
    let n = cross(sub(b, a), sub(c, a));
    if (len(n) < 1e-14) return 0;
    if (hint && dot(n, hint) < 0) { const t = b; b = c; c = t; if (uvs) { const tu = uvs[1]; uvs = [uvs[0], uvs[2], tu]; } n = [-n[0], -n[1], -n[2]]; }
    n = norm(n);
    const i0 = this.v(a, n, uvs && uvs[0]); const i1 = this.v(b, n, uvs && uvs[1]); const i2 = this.v(c, n, uvs && uvs[2]);
    this.idx.push(i0, i1, i2);
    return 1;
  }
  quad(a, b, c, d, hint, uvs) {
    return this.tri(a, b, c, hint, uvs && [uvs[0], uvs[1], uvs[2]]) + this.tri(a, c, d, hint, uvs && [uvs[0], uvs[2], uvs[3]]);
  }
  /* smooth strip between two rings (shared verts along the strip, crease at strip edges) */
  strip(ringA, ringB, closed, hintFn, uvFn) {
    const n = ringA.length;
    const base = this.vcount();
    const acc = new Array(n * 2).fill(0).map(() => [0, 0, 0]);
    const faces = [];
    const segs = closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % n;
      const a = ringA[i], b = ringA[j], c = ringB[j], d = ringB[i];
      let fn = cross(sub(b, a), sub(d, a));
      if (len(fn) < 1e-14) fn = cross(sub(c, b), sub(a, b));
      const center = [(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4, (a[2] + b[2] + c[2] + d[2]) / 4];
      const hint = hintFn(center);
      let flip = dot(fn, hint) < 0;
      if (flip) fn = [-fn[0], -fn[1], -fn[2]];
      const nn = norm(fn);
      [i, j].forEach((k) => { acc[k] = add(acc[k], nn); acc[n + k] = add(acc[n + k], nn); });
      faces.push({ i, j, flip });
    }
    for (let k = 0; k < n; k++) this.v(ringA[k], norm(acc[k]), uvFn ? uvFn(k, 0) : [k / n, 0]);
    for (let k = 0; k < n; k++) this.v(ringB[k], norm(acc[n + k]), uvFn ? uvFn(k, 1) : [k / n, 1]);
    let tris = 0;
    faces.forEach((f) => {
      const a = base + f.i, b = base + f.j, c = base + n + f.j, d = base + n + f.i;
      if (!f.flip) { this.idx.push(a, b, c, a, c, d); } else { this.idx.push(a, c, b, a, d, c); }
      tris += 2;
    });
    return tris;
  }
  /* strip with explicit (analytic) vertex normals; winding follows the normals */
  stripN(ringA, ringB, nA, nB, closed, uvFn) {
    const n = ringA.length;
    const base = this.vcount();
    for (let k = 0; k < n; k++) this.v(ringA[k], norm(nA[k]), uvFn ? uvFn(k, 0) : [k / n, 0]);
    for (let k = 0; k < n; k++) this.v(ringB[k], norm(nB[k]), uvFn ? uvFn(k, 1) : [k / n, 1]);
    const segs = closed ? n : n - 1;
    let tris = 0;
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % n;
      const a = ringA[i], b = ringA[j], d = ringB[i];
      let fn = cross(sub(b, a), sub(d, a));
      if (len(fn) < 1e-14) fn = cross(sub(ringB[j], b), sub(a, b));
      const avg = add(add(nA[i], nA[j]), add(nB[i], nB[j]));
      const ia = base + i, ib = base + j, ic = base + n + j, id = base + n + i;
      if (dot(fn, avg) >= 0) this.idx.push(ia, ib, ic, ia, ic, id);
      else this.idx.push(ia, ic, ib, ia, id, ic);
      tris += 2;
    }
    return tris;
  }
  /* flat-faceted strip (rectangular rings: crisp walls, no smoothing gradients) */
  stripFlat(ringA, ringB, closed, hintFn) {
    const n = ringA.length;
    const segs = closed ? n : n - 1;
    let tris = 0;
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % n;
      const a = ringA[i], b = ringA[j], c = ringB[j], d = ringB[i];
      const center = [(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4, (a[2] + b[2] + c[2] + d[2]) / 4];
      tris += this.quad(a, b, c, d, hintFn(center));
    }
    return tris;
  }
  /* flat polygon cap (ear-clipped) at constant y */
  cap(pts2, y, up, uvFn) {
    const tris = earClip(pts2);
    const nrm = [0, up ? 1 : -1, 0];
    let count = 0;
    tris.forEach((t) => {
      const P = t.map((p) => [p[0], y, p[1]]);
      count += this.tri(P[0], P[1], P[2], nrm, uvFn ? t.map(uvFn) : null);
    });
    return count;
  }
  triCount() { return this.idx.length / 3; }
}

/* ------------------------------------------------------------ ear clipping */
function area2(poly) { let a = 0; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }
function pointInTri(p, a, b, c) {
  const s = (p1, p2, p3) => (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1]);
  const d1 = s(p, a, b), d2 = s(p, b, c), d3 = s(p, c, a);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0, hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}
function earClip(polyIn) {
  let poly = polyIn.slice();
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

/* --------------------------------------------------- outline / loft utils */
/* rounded rectangle outline in XZ (centre cx,cz), seg = arc segments per corner.
 * Returns [x,z] points with analytic outward 2D normals attached as pts.normals. */
function roundedRect(hw, hd, r, seg, cx, cz) {
  cx = cx || 0; cz = cz || 0;
  const pts = [];
  const normals = [];
  const rr = Math.max(0.0001, Math.min(r, hw, hd));
  const corners = [
    [hw - rr, hd - rr, 0], [-hw + rr, hd - rr, Math.PI / 2], [-hw + rr, -hd + rr, Math.PI], [hw - rr, -hd + rr, 1.5 * Math.PI]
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
function outwardHint(cx, cz) { return (c) => norm([c[0] - cx, 0, c[2] - cz]); }

/* loft a rounded-rect profile: profile = [{inset, y, mat}] (mat for the segment ending at this point).
 * Profile normal in (radial, y) space = (dy, dInset) => analytic smooth vertex normals. */
function loftProfile(parts, hw, hd, r, seg, profile, cx, cz, uvFn) {
  let tris = 0;
  for (let i = 0; i < profile.length - 1; i++) {
    const p0 = profile[i], p1 = profile[i + 1];
    const oA = roundedRect(hw - p0.inset, hd - p0.inset, Math.max(0.0005, r - p0.inset), seg, cx, cz);
    const oB = roundedRect(hw - p1.inset, hd - p1.inset, Math.max(0.0005, r - p1.inset), seg, cx, cz);
    const dy = p1.y - p0.y, di = p1.inset - p0.inset;
    const l = Math.hypot(dy, di) || 1;
    const nr = dy / l, ny = di / l;
    const nA = oA.normals.map((n) => [n[0] * nr, ny, n[1] * nr]);
    const nB = oB.normals.map((n) => [n[0] * nr, ny, n[1] * nr]);
    tris += parts(p1.mat).stripN(ring3(oA, p0.y), ring3(oB, p1.y), nA, nB, true, uvFn);
  }
  return tris;
}

function arcProfile(insetStart, yStart, radius, steps, splits, matMain, matTail) {
  /* quarter fillet from vertical wall (inset=insetStart, y=yStart) to horizontal top (inset+radius, y+radius) */
  const pts = [];
  const fr = splits || Array.from({ length: steps + 1 }, (_, i) => i / steps);
  fr.forEach((f, i) => {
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

/* -------------------------------------------------------- crest (logo) */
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

function buildCrest(parts, lod, s, baseY, cz) {
  /* s: metres per SVG unit; crest centred at (0, baseY, cz) */
  const map = (p) => [(p[0] - SVG_CX) * s, cz + (p[1] - SVG_CY) * s];
  let tris = 0;
  CREST_POLYS.forEach((poly) => {
    if (lod === 2 && !poly.lod2) return;
    const P = poly.pts.map(map);
    const top = baseY + poly.h * MM;
    const part = parts(poly.mat);
    tris += part.cap(P, top, true);
    const cx = P.reduce((a, p) => a + p[0], 0) / P.length, cz2 = P.reduce((a, p) => a + p[1], 0) / P.length;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      const A = [a[0], baseY, a[1]], B = [b[0], baseY, b[1]], C = [b[0], top, b[1]], D = [a[0], top, a[1]];
      /* outward = perpendicular of edge pointing away from polygon interior */
      const ex = b[0] - a[0], ez = b[1] - a[1];
      let nx = ez, nz = -ex;
      const mx = (a[0] + b[0]) / 2 - cx, mz = (a[1] + b[1]) / 2 - cz2;
      const sgn = area2(P) > 0 ? 1 : -1;
      nx *= sgn; nz *= sgn;
      if (Math.abs(nx) + Math.abs(nz) < 1e-12) { nx = mx; nz = mz; }
      tris += part.quad(A, B, C, D, norm([nx, 0, nz]));
    }
  });
  if (lod !== 2) {
    CREST_LINES.forEach((ln) => {
      const part = parts('crest_seam_blue');
      const hw = (ln.w * s) / 2;
      const top = baseY + ln.h * MM;
      for (let i = 0; i < ln.pts.length - 1; i++) {
        const a = map(ln.pts[i]), b = map(ln.pts[i + 1]);
        const d = norm([b[0] - a[0], 0, b[1] - a[1]]);
        const n = [-d[2] * hw, 0, d[0] * hw];
        const A = [a[0] + n[0], top, a[1] + n[2]], B = [b[0] + n[0], top, b[1] + n[2]];
        const C = [b[0] - n[0], top, b[1] - n[2]], D = [a[0] - n[0], top, a[1] - n[2]];
        tris += part.quad(A, B, C, D, [0, 1, 0]);
        /* low side skirts so the seam reads as an inlaid groove, not a decal */
        const A0 = [A[0], baseY, A[2]], B0 = [B[0], baseY, B[2]], C0 = [C[0], baseY, C[2]], D0 = [D[0], baseY, D[2]];
        tris += part.quad(A0, B0, B, A, norm(n));
        tris += part.quad(C0, D0, D, C, norm([-n[0], 0, -n[2]]));
      }
    });
  }
  return tris;
}

/* ---------------------------------------------------------- cylinder (X) */
function cylinderX(part, x0, x1, y, z, r, seg) {
  const ringA = [], ringB = [];
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    ringA.push([x0, y + r * Math.sin(a), z + r * Math.cos(a)]);
    ringB.push([x1, y + r * Math.sin(a), z + r * Math.cos(a)]);
  }
  const nrm = ringA.map((p) => norm([0, p[1] - y, p[2] - z]));
  let tris = part.stripN(ringA, ringB, nrm, nrm, true);
  const capPts = ringA.map((p) => [p[1], p[2]]);
  earClip(capPts).forEach((t) => {
    tris += part.tri([x0, t[0][0], t[0][1]], [x0, t[1][0], t[1][1]], [x0, t[2][0], t[2][1]], [-1, 0, 0]);
    tris += part.tri([x1, t[0][0], t[0][1]], [x1, t[1][0], t[1][1]], [x1, t[2][0], t[2][1]], [1, 0, 0]);
  });
  return tris;
}

/* ======================================================= TRAY GEOMETRY */
const TRAY = {
  hw: 140 * MM, hd: 105 * MM, cornerR: 10 * MM,
  bodyTop: 36 * MM, deckY: 35.4 * MM, floorY: 7.5 * MM,
  bayW: 80 * MM, bayD: 86 * MM, bayDepth: 28.5 * MM,
  bayCx: [-86 * MM, 0, 86 * MM], bayCz: [-47 * MM, 47 * MM],
  lidT: 7 * MM, lidPanelInset: 10 * MM, lidPanelY: 6.6 * MM,
  hingeZ: -105 * MM, seamInset: 5.5 * MM, seamW: 0.9 * MM, bayLip: 1.2 * MM
};
const LOD_CFG = {
  0: { cornerSeg: 6, filletSplits: [0, 0.2, 0.4, 0.6, 0.82, 1.0], cylSeg: 20, bayFloorChamfer: true, label: 'lod0 desktop r3' },
  1: { cornerSeg: 3, filletSplits: [0, 0.5, 0.82, 1.0], cylSeg: 12, bayFloorChamfer: true, label: 'lod1 mobile 375px r2' },
  2: { cornerSeg: 2, filletSplits: [0, 0.82, 1.0], cylSeg: 6, bayFloorChamfer: false, label: 'lod2 r1 fast first frame' }
};

function makePartsFactory() {
  const map = new Map();
  const get = (mat) => { if (!map.has(mat)) map.set(mat, new Part(mat)); return map.get(mat); };
  get.all = () => Array.from(map.values());
  return get;
}

function bayRects() {
  const out = [];
  let idx = 0;
  TRAY.bayCz.forEach((cz) => TRAY.bayCx.forEach((cx) => { out.push({ idx: idx++, cx, cz }); }));
  return out;
}

function buildTrayBody(lod) {
  const cfg = LOD_CFG[lod];
  const P = makePartsFactory();
  const { hw, hd, cornerR: R } = TRAY;
  const seg = cfg.cornerSeg;
  /* outer body loft: bottom chamfer -> wall -> 18 %-silver-tail fillet -> top frame band */
  const fr = 3 * MM;
  const profile = [
    { inset: 1.5 * MM, y: 0, mat: 'frame_gunmetal' },
    { inset: 0, y: 1.5 * MM, mat: 'frame_gunmetal' },
    { inset: 0, y: TRAY.bodyTop - fr, mat: 'frame_gunmetal' }
  ].concat(arcProfile(0, TRAY.bodyTop - fr, fr, 0, cfg.filletSplits, 'frame_gunmetal', 'bevel_silver_tail'));
  profile.push({ inset: 8 * MM, y: TRAY.bodyTop, mat: 'frame_gunmetal_deep' });
  profile.push({ inset: 8 * MM, y: TRAY.deckY, mat: 'frame_gunmetal_deep' });
  loftProfile(P, hw, hd, R, seg, profile, 0, 0);
  /* bottom cap */
  P('frame_gunmetal_deep').cap(roundedRect(hw - 1.5 * MM, hd - 1.5 * MM, R - 1.5 * MM, seg), 0, false);

  /* warm-paper deck with 6 lipped bay openings (cell decomposition) */
  const lip = TRAY.bayLip;
  const holes = bayRects().map((b) => ({ x0: b.cx - TRAY.bayW / 2 - lip, x1: b.cx + TRAY.bayW / 2 + lip, z0: b.cz - TRAY.bayD / 2 - lip, z1: b.cz + TRAY.bayD / 2 + lip }));
  const di = 8 * MM;
  const xs = [-hw + di, hw - di]; const zs = [-hd + di, hd - di];
  holes.forEach((h) => { xs.push(h.x0, h.x1); zs.push(h.z0, h.z1); });
  const ux = Array.from(new Set(xs.map(r6))).sort((a, b) => a - b);
  const uz = Array.from(new Set(zs.map(r6))).sort((a, b) => a - b);
  for (let i = 0; i < ux.length - 1; i++) {
    for (let j = 0; j < uz.length - 1; j++) {
      const mx = (ux[i] + ux[i + 1]) / 2, mz = (uz[j] + uz[j + 1]) / 2;
      if (holes.some((h) => mx > h.x0 && mx < h.x1 && mz > h.z0 && mz < h.z1)) continue;
      const y = TRAY.deckY;
      P('body_warm_paper').quad([ux[i], y, uz[j]], [ux[i + 1], y, uz[j]], [ux[i + 1], y, uz[j + 1]], [ux[i], y, uz[j + 1]], [0, 1, 0]);
    }
  }
  /* bay cavities: lip chamfer (warm paper) + liner walls & floor (warm linen, zero blue) */
  bayRects().forEach((b) => {
    const w2 = TRAY.bayW / 2, d2 = TRAY.bayD / 2;
    const rectRing = (ex, y) => [[b.cx - w2 - ex, y, b.cz - d2 - ex], [b.cx + w2 + ex, y, b.cz - d2 - ex], [b.cx + w2 + ex, y, b.cz + d2 + ex], [b.cx - w2 - ex, y, b.cz + d2 + ex]];
    /* wall-facing direction toward bay interior (axis-aligned so each wall is a crisp facet) */
    const inward = (c) => {
      const dx = (c[0] - b.cx) / w2, dz = (c[2] - b.cz) / d2;
      return Math.abs(dx) > Math.abs(dz) ? [-Math.sign(dx), 0, 0] : [0, 0, -Math.sign(dz)];
    };
    const lipTop = rectRing(lip, TRAY.deckY), lipBot = rectRing(0, TRAY.deckY - lip);
    P('body_warm_paper').stripFlat(lipTop, lipBot, true, (c) => norm(add(inward(c), [0, 1, 0])));
    const fch = cfg.bayFloorChamfer ? 1.0 * MM : 0;
    const wallBot = rectRing(0, TRAY.floorY + fch);
    P('bay_liner_subtle').stripFlat(lipBot, wallBot, true, inward);
    if (fch) {
      const fl = rectRing(-fch, TRAY.floorY);
      P('bay_liner_subtle').stripFlat(wallBot, fl, true, (c) => norm(add(inward(c), [0, 1, 0])));
      P('bay_liner_subtle').quad(fl[0], fl[1], fl[2], fl[3], [0, 1, 0]);
    } else {
      P('bay_liner_subtle').quad(wallBot[0], wallBot[1], wallBot[2], wallBot[3], [0, 1, 0]);
    }
  });
  /* static blue seam groove (SVFX_SEAM_RAIL path) embedded in the top frame band */
  {
    const yS = TRAY.bodyTop + 0.03 * MM;
    const a = ring3(roundedRect(hw - TRAY.seamInset + TRAY.seamW / 2, hd - TRAY.seamInset + TRAY.seamW / 2, R - TRAY.seamInset, seg), yS);
    const bR = ring3(roundedRect(hw - TRAY.seamInset - TRAY.seamW / 2, hd - TRAY.seamInset - TRAY.seamW / 2, R - TRAY.seamInset, seg), yS);
    P('seam_rail_static').stripN(a, bR, a.map(() => [0, 1, 0]), bR.map(() => [0, 1, 0]), true);
  }
  /* body hinge knuckles (gunmetal) */
  const hz = TRAY.hingeZ - 1.0 * MM, hy = TRAY.bodyTop;
  cylinderX(P('frame_gunmetal'), -112 * MM, -78 * MM, hy, hz, 3 * MM, cfg.cylSeg);
  cylinderX(P('frame_gunmetal'), 78 * MM, 112 * MM, hy, hz, 3 * MM, cfg.cylSeg);
  return P;
}

function buildTrayLid(lod) {
  /* lid local frame: hinge pivot at origin, lid extends toward +Z (closed pose) */
  const cfg = LOD_CFG[lod];
  const P = makePartsFactory();
  const { hw, hd, cornerR: R } = TRAY;
  const cz = hd; // centre of lid in pivot space
  const seg = cfg.cornerSeg;
  const fr = 1.6 * MM;
  const profile = [
    { inset: 1.2 * MM, y: 0, mat: 'frame_gunmetal' },
    { inset: 0, y: 1.2 * MM, mat: 'frame_gunmetal' },
    { inset: 0, y: TRAY.lidT - fr, mat: 'frame_gunmetal' }
  ].concat(arcProfile(0, TRAY.lidT - fr, fr, 0, cfg.filletSplits, 'frame_gunmetal', 'bevel_silver_tail'));
  profile.push({ inset: TRAY.lidPanelInset, y: TRAY.lidT, mat: 'frame_gunmetal' });
  profile.push({ inset: TRAY.lidPanelInset, y: TRAY.lidPanelY, mat: 'frame_gunmetal_deep' });
  loftProfile(P, hw, hd, R, seg, profile, 0, cz);
  P('frame_gunmetal_deep').cap(roundedRect(hw - TRAY.lidPanelInset, hd - TRAY.lidPanelInset, Math.max(0.0005, R - TRAY.lidPanelInset), seg, 0, cz), TRAY.lidPanelY, true);
  /* inner face: warm paper liner (seen when lid is open 72 deg) */
  P('body_warm_paper').cap(roundedRect(hw - 1.2 * MM, hd - 1.2 * MM, R - 1.2 * MM, seg, 0, cz), 0, false);
  /* lid hinge knuckle */
  cylinderX(P('frame_gunmetal'), -76 * MM, 76 * MM, 0, -1.0 * MM, 3 * MM, cfg.cylSeg);
  return P;
}

function buildCrestParts(lod) {
  const P = makePartsFactory();
  const s = (72 / 705) * MM; // 72 mm tall crest (66.4 x 72 mm), uniform scale, zero stretch
  buildCrest(P, lod, s, TRAY.lidPanelY, TRAY.hd);
  return P;
}

/* ======================================================= CARD GEOMETRY */
const CARD = { w: 72 * MM, l: 78 * MM, t: 6 * MM, bevel: 1.2 * MM, cornerR: 3 * MM, cornerSeg: 2 };
function buildCard() {
  const P = makePartsFactory();
  const hw = CARD.w / 2, hd = CARD.l / 2, b = CARD.bevel, R = CARD.cornerR, seg = CARD.cornerSeg;
  const outer = roundedRect(hw, hd, R, seg);
  const inner = roundedRect(hw - b, hd - b, R - b, seg);
  const uvFront = (p) => [(p[0] + hw) / (2 * hw), (p[1] + hd) / (2 * hd)];
  const uvBack = (p) => [1 - (p[0] + hw) / (2 * hw), (p[1] + hd) / (2 * hd)];
  /* front (faceId 0): photo slot, back (faceId 1): over-label slot, rim (faceId 2) */
  P('card_front_photo_slot').cap(inner, CARD.t, true, uvFront);
  P('card_back_overlabel_slot').cap(inner, 0, false, uvBack);
  void outer;
  loftProfile(P, hw, hd, R, seg, [
    { inset: b, y: 0, mat: 'card_rim_warm_gunmetal' },
    { inset: 0, y: b, mat: 'card_rim_warm_gunmetal' },
    { inset: 0, y: CARD.t - b, mat: 'card_rim_warm_gunmetal' },
    { inset: b, y: CARD.t, mat: 'card_rim_warm_gunmetal' }
  ], 0, 0);
  return P;
}

/* ============================================================ GLB WRITER */
class GlbWriter {
  constructor(generator) {
    this.json = { asset: { version: '2.0', generator }, scene: 0, scenes: [{ name: 'Scene', nodes: [] }], nodes: [], meshes: [], materials: [], accessors: [], bufferViews: [], buffers: [] };
    this.bin = [];
    this.binLen = 0;
    this.matIndex = new Map();
  }
  material(name) {
    if (this.matIndex.has(name)) return this.matIndex.get(name);
    const m = MATERIALS[name];
    const mat = { name: 'mat_' + name, pbrMetallicRoughness: { baseColorFactor: rgbLin(...m.color).map(r6), metallicFactor: m.metal, roughnessFactor: m.rough } };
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
    this.bin.push(buf); this.binLen += buf.length;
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
      for (let i = 0; i < arr.length; i += size) for (let k = 0; k < size; k++) { const v = Math.fround(arr[i + k]); if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v; }
      acc.min = mn; acc.max = mx;
    }
    this.json.accessors.push(acc);
    return this.json.accessors.length - 1;
  }
  mesh(name, parts, withUv) {
    const prims = [];
    let tris = 0;
    parts.filter((p) => p.idx.length).forEach((p) => {
      const vc = p.vcount();
      const prim = {
        attributes: {
          POSITION: this.accessor(p.pos, 'VEC3', 5126, 34962, true),
          NORMAL: this.accessor(p.nrm, 'VEC3', 5126, 34962, false)
        },
        indices: this.accessor(p.idx, 'SCALAR', vc < 65536 ? 5123 : 5125, 34963, false),
        material: this.material(p.mat),
        mode: 4
      };
      if (withUv) prim.attributes.TEXCOORD_0 = this.accessor(p.uv, 'VEC2', 5126, 34962, false);
      prims.push(prim);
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

/* ============================================================ TRAY GLB */
function trayGlb(lod) {
  const g = new GlbWriter('SpaceVanta SV-Model-Space-Source v1.0 sovereign builder (SV_MODEL_BUNDLE_B lod' + lod + ')');
  const body = g.mesh('SV_MODEL_BUNDLE_B_body_mesh', buildTrayBody(lod).all(), true);
  const lid = g.mesh('SV_MODEL_BUNDLE_B_lid_mesh', buildTrayLid(lod).all(), true);
  const crest = g.mesh('SV_MODEL_BUNDLE_B_sv_crest_inlay_mesh', buildCrestParts(lod).all(), true);
  const tris = body.tris + lid.tris + crest.tris;
  const children = [];
  children.push(g.node({ name: 'tray_body', mesh: body.index }));
  bayRects().forEach((b) => {
    const k = String(b.idx + 1).padStart(2, '0');
    children.push(g.node({
      name: 'SLOT_' + k,
      translation: [r6(b.cx), r6(TRAY.floorY), r6(b.cz)],
      extras: { svAnchor: 'slot', bayIndex: b.idx, row: b.cz < 0 ? 0 : 1, col: TRAY.bayCx.indexOf(b.cx), clearanceMm: [80, 86, 28.5], minYMm: 0, cardEnvelopeMm: [72, 78, 6], sideGapMm: 4, flipLiftGuardMm: 46, numeral: k }
    }));
  });
  bayRects().forEach((b) => {
    const k = String(b.idx + 1).padStart(2, '0');
    children.push(g.node({
      name: 'HS_BAY_' + k,
      translation: [r6(b.cx), r6(TRAY.bodyTop), r6(b.cz)],
      extras: { svAnchor: 'hotspot', group: 'HS_BAY', bayIndex: b.idx, minTouchPx: 44, hitBoundsMm: [88, 94], copy: 'external:bundle-tray-b.v2.json' }
    }));
  });
  children.push(g.node({ name: 'HS_LID_SEAM', translation: [0, r6(TRAY.bodyTop), r6(TRAY.hd)], extras: { svAnchor: 'hotspot', group: 'HS_LID_SEAM', role: 'lid open/close hit zone', copy: 'external:bundle-tray-b.v2.json' } }));
  const perim = 2 * ((2 * TRAY.hw - 2 * TRAY.seamInset) + (2 * TRAY.hd - 2 * TRAY.seamInset)) - (8 - 2 * Math.PI) * (TRAY.cornerR - TRAY.seamInset);
  children.push(g.node({ name: 'SVFX_SEAM_RAIL', translation: [0, r6(TRAY.bodyTop), 0], extras: { svAnchor: 'fx', scope: 'SFX-3', pathMm: { type: 'rounded-rect-ring', halfWidth: (TRAY.hw - TRAY.seamInset) / MM, halfDepth: (TRAY.hd - TRAY.seamInset) / MM, cornerR: (TRAY.cornerR - TRAY.seamInset) / MM, widthMm: TRAY.seamW / MM, perimeterMm: Math.round(perim / MM * 10) / 10 }, staticMaterial: 'low-saturation groove only', dynamicGlow: 'external:bundle-tray-b.v2.json' } }));
  children.push(g.node({ name: 'SVFX_SEAL_AURA', translation: [0, r6(TRAY.bodyTop), 0], extras: { svAnchor: 'fx', scope: 'SFX-3', bounds: { maxStagePct: 40, maxViewportPct: 20 }, ceremonyMs: 600, milestones: [3, 4, 6], dynamicGlow: 'external:bundle-tray-b.v2.json' } }));
  children.push(g.node({ name: 'G0_ANCHOR', translation: [r6(160 * MM), 0, r6(65 * MM)], extras: { svAnchor: 'g0', nonVisual: true, role: 'SVGlobalSmartShell dock (silent)', llmCallsCount: 0 } }));
  const lidMeshNode = g.node({ name: 'tray_lid_panel', mesh: lid.index });
  const crestNode = g.node({ name: 'sv_crest_inlay', mesh: crest.index, extras: { source: 'web/public/sv-brand/sv-logo-primary.svg', sizeMm: [66.4, 72], relief: 'low-relief metallic inlay 0.7-1.2 mm', bakedBackground: false, fakeShadow: false, uniformScale: true } });
  const crestHs = g.node({ name: 'HS_SV_CREST', translation: [0, r6(TRAY.lidPanelY + 1.2 * MM), r6(TRAY.hd)], extras: { svAnchor: 'hotspot', group: 'HS_SV_CREST', role: 'logo seam micro-sweep trigger', copy: 'external:bundle-tray-b.v2.json' } });
  const hinge = g.node({ name: 'LID_HINGE', translation: [0, r6(TRAY.bodyTop), r6(TRAY.hingeZ)], children: [lidMeshNode, crestNode, crestHs], extras: { axis: '+X', openSign: -1, closedDeg: 0, state0AmbientAjarDeg: 12, state2AscendedOpenDeg: 72, lineage: 'M-Bundle', zeta: 0.88 } });
  children.push(hinge);
  const root = g.node({
    name: 'SV_MODEL_BUNDLE_B',
    children,
    extras: {
      modelId: 'SV_MODEL_BUNDLE_B', lod, lodLabel: LOD_CFG[lod].label, sovereign: true, motherChildSplit: false,
      retired: ['Bundle_MOTHER.glb', 'Child_Tray_B lod0-2', '29x SV_MPROTO_P*_lod2.glb', '5x mproto-base generic shapes'],
      units: 'm', up: '+Y', front: '+Z', outerMm: [280, 210, 43], bayClearanceMm: [80, 86, 28.5], bayCount: 6,
      foodZoneBlueBleedPct: 0, palette: 'PALETTE v2.0', triangles: tris, bakedGlow: false, bakedHotspotCopy: false
    }
  });
  return { buf: g.finish([root]), tris, materials: g.json.materials.length };
}

/* ============================================================ CARD GLB */
function cardGlb() {
  const g = new GlbWriter('SpaceVanta SV-Model-Space-Source v1.0 sovereign builder (SV_3D_CARD_BASE)');
  const parts = buildCard();
  /* deterministic primitive order: front(0) / back(1) / rim(2) */
  const order = ['card_front_photo_slot', 'card_back_overlabel_slot', 'card_rim_warm_gunmetal'];
  const ps = order.map((n) => parts.all().find((p) => p.mat === n));
  const m = g.mesh('SV_3D_CARD_BASE_mesh', ps, true);
  const root = g.node({
    name: 'SV_3D_CARD_BASE', mesh: m.index,
    extras: {
      modelId: 'SV_3D_CARD_BASE', units: 'm', origin: 'bottom-centre (minY = 0)', dimensionsMm: { width: 72, length: 78, thickness: 6, edgeBevel: 1.2 },
      clearanceInsideBayMm: { sideGapEach: 4, endGapEach: 4, minYFloor: 0 }, flipCollisionGuard: { minLiftHeightMmBefore180Flip: 42, axis: 'local Z (long axis)', zeroWallClipping: true },
      faceIds: { 0: 'front: 100% pure 4000K product close-up photo slot (zero text / zero price)', 1: 'back: Dongguan English Over-Label & CNAS/PONY batch seal slot', 2: 'bevel rim: warm matte gunmetal/silver, Schlick Fresnel grazing' },
      triangles: m.tris, rendering: 'GPU InstancedMesh (1 drawCall)', textures: 'runtime same-origin atlas (none embedded)'
    }
  });
  return { buf: g.finish([root]), tris: m.tris, materials: g.json.materials.length };
}

/* ============================================================ EMIT */
function sha(b) { return crypto.createHash('sha256').update(b).digest('hex'); }
function writeJson(p, o) { fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n'); }

function main() {
  const trayDir = path.join(ROOT, 'SV_MODEL_BUNDLE_B');
  const cardDir = path.join(ROOT, 'SV_3D_CARD_BASE');
  const lods = [
    { lod: 0, dir: 'lod0', file: 'SV_MODEL_BUNDLE_B.glb', tier: 'r3', budget: 2621440 },
    { lod: 1, dir: 'lod1', file: 'SV_MODEL_BUNDLE_B_lod1.glb', tier: 'r2', budget: 1048576 },
    { lod: 2, dir: 'lod2', file: 'SV_MODEL_BUNDLE_B_lod2.glb', tier: 'r1', budget: 524288 }
  ];
  const sums = [];
  const lodRecords = {};
  lods.forEach((L) => {
    const out = trayGlb(L.lod);
    const d = path.join(trayDir, L.dir);
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, L.file), out.buf);
    const rec = {
      file: L.file, id: 'SV_MODEL_BUNDLE_B' + (L.lod ? '_lod' + L.lod : ''), r_tier: L.tier, store: 'R2',
      key: 'sv-model/assets/bundle/B/v2/' + L.dir + '/' + L.file, sha256: sha(out.buf), bytes: out.buf.length,
      l5_budget_bytes: L.budget, triangles: out.tris, materials: out.materials, in_repo: true,
      anchors: ['SLOT_01', 'SLOT_02', 'SLOT_03', 'SLOT_04', 'SLOT_05', 'SLOT_06', 'HS_BAY_01', 'HS_BAY_02', 'HS_BAY_03', 'HS_BAY_04', 'HS_BAY_05', 'HS_BAY_06', 'HS_SV_CREST', 'HS_LID_SEAM', 'SVFX_SEAM_RAIL', 'SVFX_SEAL_AURA', 'G0_ANCHOR'],
      generator: 'assets/3d/ecosystem/ag/_builders/sv_model_space_glb_builder.js', status: 'AG_P1P2_BASELINE'
    };
    writeJson(path.join(d, 'MODEL_MANIFEST.json'), {
      _说明: 'SV_MODEL_BUNDLE_B ' + L.dir + ' — 单一自包含主权模型（废除母子拆分），PALETTE v2.0 配色 + 新 Logo 低浮雕镶嵌，零烘焙光晕/热点文案/贴图',
      models_base: 'https://assets.spacevanta.com/', series: 'B', version: 'v2-P1P2', models: [rec]
    });
    lodRecords[L.dir] = rec;
    sums.push(rec.sha256 + '  ' + L.dir + '/' + L.file);
  });
  fs.writeFileSync(path.join(trayDir, 'SHA256SUMS.txt'), sums.join('\n') + '\n');
  writeJson(path.join(trayDir, 'asset.json'), {
    id: 'SV_MODEL_BUNDLE_B', schema: 'SV-Model-Space-Source v1.0', sovereignModelPolicy: 'NO_MOTHER_CHILD_SPLIT', owner: 'Antigravity', stage: 'P1/P2 baseline (Codex P3 hardening next)',
    retiredLegacyAssets: ['assets/3d/ecosystem/ag/Bundle_MOTHER/Bundle_MOTHER.glb (retired from active runtime; archive kept on main)', 'assets/3d/ecosystem/ag/Child_Tray_B/lod0..lod2 (superseded by SV_MODEL_BUNDLE_B)', '29x assets/3d/products/bundle_B_mproto/SV_MPROTO_P*_lod2.glb (retired)', '5x Child_Tray_B/mproto-base generic shapes (retired; SV_MPROTO_BASE_tasting_sachet.glb optional Privilege $0 slot)'],
    preservedDimensionsMm: { bayInnerW: 80, bayInnerL: 86, bayInnerD: 28.5, bayCount: 6, outer: [280, 210, 43], bayFloorY: 7.5, bodyTop: 36, lidThickness: 7 },
    lidAnglesDeg: { closed: 0, state0AmbientAjar: 12, state2AscendedOpen: 72 },
    paletteV2: Object.fromEntries(Object.entries(MATERIALS).map(([k, m]) => [k, { rgb: 'rgb(' + m.color.join(', ') + ')', roughness: m.rough, metalness: m.metal }])),
    foodZoneBlueBleedPct: 0, lods: lodRecords, fxProfile: 'web/public/sv-driver/fx/model/profiles/bundle-tray-b.v2.json', cardModel: 'assets/3d/ecosystem/ag/SV_3D_CARD_BASE/SV_3D_CARD_BASE.glb'
  });
  const card = cardGlb();
  fs.mkdirSync(cardDir, { recursive: true });
  fs.writeFileSync(path.join(cardDir, 'SV_3D_CARD_BASE.glb'), card.buf);
  const cardRec = { file: 'SV_3D_CARD_BASE.glb', id: 'SV_3D_CARD_BASE', r_tier: 'r1', store: 'R2', key: 'sv-model/assets/bundle/card/SV_3D_CARD_BASE.glb', sha256: sha(card.buf), bytes: card.buf.length, l5_budget_bytes: 65536, triangles: card.tris, materials: card.materials, in_repo: true, generator: 'assets/3d/ecosystem/ag/_builders/sv_model_space_glb_builder.js', status: 'AG_P1P2_BASELINE' };
  writeJson(path.join(cardDir, 'MODEL_MANIFEST.json'), { _说明: 'SV_3D_CARD_BASE — 72x78x6mm + 1.2mm 微倒角立体商品卡主体（GPU InstancedMesh 单 Draw Call，退役 29 款 M-Proto）', models_base: 'https://assets.spacevanta.com/', models: [cardRec] });
  fs.writeFileSync(path.join(cardDir, 'SHA256SUMS.txt'), cardRec.sha256 + '  SV_3D_CARD_BASE.glb\n');
  /* keep the external FX profile SHA-256 pins in lock-step with the emitted binaries */
  const profilePath = path.resolve(ROOT, '../../../../web/public/sv-driver/fx/model/profiles/bundle-tray-b.v2.json');
  if (fs.existsSync(profilePath)) {
    const prof = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    prof.model_sha256 = lodRecords.lod0.sha256;
    prof.lod_sha256 = { lod0: lodRecords.lod0.sha256, lod1: lodRecords.lod1.sha256, lod2: lodRecords.lod2.sha256 };
    prof.card_model_sha256 = cardRec.sha256;
    fs.writeFileSync(profilePath, JSON.stringify(prof, null, 2) + '\n');
  }
  const summary = { tray: Object.fromEntries(Object.entries(lodRecords).map(([k, r]) => [k, { bytes: r.bytes, triangles: r.triangles, sha256: r.sha256 }])), card: { bytes: cardRec.bytes, triangles: cardRec.triangles, sha256: cardRec.sha256 } };
  console.log(JSON.stringify(summary, null, 2));
}

if (require.main === module) main();
module.exports = { TRAY, CARD, earClip };
