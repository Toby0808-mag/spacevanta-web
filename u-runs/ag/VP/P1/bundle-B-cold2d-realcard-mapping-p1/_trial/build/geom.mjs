// SpaceVanta · Child_Tray_B P1 builder — geometry kernel (mm in, metres out).
// Deterministic: no Math.random (seeded PRNG only) so every rebuild is byte-identical.
import * as THREE from 'three';

export const MM = 0.001;

/** Seeded PRNG (mulberry32) — keeps the GLB byte-stable across rebuilds. */
export function prng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Triangle soup grouped by material. Every vertex carries an explicit normal;
 * winding is auto-corrected against the intended normal so callers never think about handedness.
 */
export class Soup {
  constructor() { this.groups = new Map(); }
  g(mat) {
    if (!this.groups.has(mat)) this.groups.set(mat, { p: [], n: [], uv: [] });
    return this.groups.get(mat);
  }
  /** a,b,c: [x,y,z] in mm; na,nb,nc: unit normals. uvScale: mm per UV tile. */
  tri(mat, a, b, c, na, nb, nc, uvScale = 60) {
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const cr = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
    const area = Math.hypot(cr[0], cr[1], cr[2]);
    if (area < 1e-6) return; // drop degenerate triangles (validator-clean)
    const ns = [na[0] + nb[0] + nc[0], na[1] + nb[1] + nc[1], na[2] + nb[2] + nc[2]];
    if (cr[0] * ns[0] + cr[1] * ns[1] + cr[2] * ns[2] < 0) { [b, c] = [c, b]; [nb, nc] = [nc, nb]; }
    // triplanar UV by face normal so brushed grain runs along X on every face
    const fn = [cr[0] / area, cr[1] / area, cr[2] / area];
    const ax = Math.abs(fn[0]), ay = Math.abs(fn[1]), az = Math.abs(fn[2]);
    const uvOf = (v) => (ay >= ax && ay >= az) ? [v[0] / uvScale, v[2] / uvScale]
      : (ax >= az ? [v[2] / uvScale, v[1] / uvScale] : [v[0] / uvScale, v[1] / uvScale]);
    const G = this.g(mat);
    for (const [v, n] of [[a, na], [b, nb], [c, nc]]) {
      G.p.push(v[0] * MM, v[1] * MM, v[2] * MM);
      const l = Math.hypot(n[0], n[1], n[2]) || 1;
      G.n.push(n[0] / l, n[1] / l, n[2] / l);
      G.uv.push(...uvOf(v));
    }
  }
  quad(mat, a, b, c, d, na, nb, nc, nd, s) { this.tri(mat, a, b, c, na, nb, nc, s); this.tri(mat, a, c, d, na, nc, nd, s); }
  triCount() { let t = 0; for (const G of this.groups.values()) t += G.p.length / 9; return t; }
  /** Translate every vertex of this soup (mm) — used to express bay-local meshes. */
}

/**
 * Rounded rectangle contour centred at (cx, cz) in the XZ plane.
 * Returns [{x, z, nx, nz}] with outward normals; point count = 4*(seg+1) regardless of inset
 * so lofted rings always correspond 1:1.
 */
export function rrect(w, d, r, seg, cx = 0, cz = 0) {
  r = Math.max(Math.min(r, w / 2 - 1e-3, d / 2 - 1e-3), 0.02);
  const hx = w / 2 - r, hz = d / 2 - r;
  const corners = [[hx, hz, 0], [-hx, hz, Math.PI / 2], [-hx, -hz, Math.PI], [hx, -hz, 1.5 * Math.PI]];
  const pts = [];
  for (const [ox, oz, a0] of corners) {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + (i / seg) * (Math.PI / 2);
      const nx = Math.cos(a), nz = Math.sin(a);
      pts.push({ x: cx + ox + nx * r, z: cz + oz + nz * r, nx, nz });
    }
  }
  return pts;
}

/**
 * Loft a rounded-rect along a profile. profile = [{off, y}] where off>0 insets the contour.
 * facing: +1 = surface faces away from the contour centre (outer wall), -1 = faces the centre (hole wall).
 * matOf(bandIndex) picks the material per band (so chamfers can carry their own roughness stage).
 */
export function loft(soup, { w, d, r, seg, cx = 0, cz = 0 }, profile, facing, matOf, uvScale) {
  const rings = profile.map(({ off, y }) => ({ y, off, pts: rrect(w - 2 * off, d - 2 * off, r - off, seg, cx, cz) }));
  for (let b = 0; b < rings.length - 1; b++) {
    const A = rings[b], B = rings[b + 1];
    const dOff = B.off - A.off, dy = B.y - A.y;
    // surface normal in (radial, y): outward wall rising while insetting tilts up.
    let nr = dy, ny = dOff;
    const L = Math.hypot(nr, ny) || 1; nr /= L; ny /= L;
    if (facing < 0) { nr = -nr; ny = -ny; }
    const mat = matOf(b);
    const n = A.pts.length;
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      const a = A.pts[j], bb = A.pts[k], c = B.pts[k], e = B.pts[j];
      const N = (p) => [p.nx * nr, ny, p.nz * nr];
      soup.quad(mat, [a.x, A.y, a.z], [bb.x, A.y, bb.z], [c.x, B.y, c.z], [e.x, B.y, e.z], N(a), N(bb), N(bb), N(a), uvScale);
    }
  }
  return rings;
}

/** Flat polygon (with holes) at height y, facing up (+1) or down (-1). Contours: [{x,z}] */
export function cap(soup, mat, contour, holes, y, up, uvScale) {
  const c2 = contour.map((p) => new THREE.Vector2(p.x, p.z));
  const h2 = holes.map((h) => h.map((p) => new THREE.Vector2(p.x, p.z)));
  const all = c2.concat(...h2);
  const faces = THREE.ShapeUtils.triangulateShape(c2, h2);
  const n = [0, up, 0];
  for (const [i, j, k] of faces) {
    soup.tri(mat, [all[i].x, y, all[i].y], [all[j].x, y, all[j].y], [all[k].x, y, all[k].y], n, n, n, uvScale);
  }
}

/** Straight prism wall around an arbitrary closed polygon between y0 and y1 (sharp edges). */
export function prismWall(soup, mat, poly, y0, y1, facing, uvScale) {
  // centroid to decide outward direction per edge
  let cx = 0, cz = 0; for (const p of poly) { cx += p.x; cz += p.z; } cx /= poly.length; cz /= poly.length;
  for (let j = 0; j < poly.length; j++) {
    const a = poly[j], b = poly[(j + 1) % poly.length];
    let nx = b.z - a.z, nz = -(b.x - a.x);
    const L = Math.hypot(nx, nz) || 1; nx /= L; nz /= L;
    const mx = (a.x + b.x) / 2 - cx, mz = (a.z + b.z) / 2 - cz;
    if ((nx * mx + nz * mz) * facing < 0) { nx = -nx; nz = -nz; }
    const N = [nx, 0, nz];
    soup.quad(mat, [a.x, y0, a.z], [b.x, y0, b.z], [b.x, y1, b.z], [a.x, y1, a.z], N, N, N, N, uvScale);
  }
}

/** Cylinder along X (hinge knuckles). */
export function cylinderX(soup, mat, x0, x1, y, z, rad, seg, uvScale) {
  for (let i = 0; i < seg; i++) {
    const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
    const p = (x, a) => [x, y + Math.sin(a) * rad, z + Math.cos(a) * rad];
    const n = (a) => [0, Math.sin(a), Math.cos(a)];
    soup.quad(mat, p(x0, a0), p(x1, a0), p(x1, a1), p(x0, a1), n(a0), n(a0), n(a1), n(a1), uvScale);
    soup.tri(mat, [x0, y, z], p(x0, a1), p(x0, a0), [-1, 0, 0], [-1, 0, 0], [-1, 0, 0], uvScale);
    soup.tri(mat, [x1, y, z], p(x1, a0), p(x1, a1), [1, 0, 0], [1, 0, 0], [1, 0, 0], uvScale);
  }
}

/** Chamfered-bar seven-segment numerals (stencil style, matches the origami crest language). */
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc' };
export function numeralPolys(text, size, ox, oz) {
  const W = size * 0.6, H = size, t = size * 0.13, gap = size * 0.03, adv = W + size * 0.28;
  const polys = [];
  const hbar = (x1, x2, z) => [
    { x: x1, z }, { x: x1 + t / 2, z: z - t / 2 }, { x: x2 - t / 2, z: z - t / 2 },
    { x: x2, z }, { x: x2 - t / 2, z: z + t / 2 }, { x: x1 + t / 2, z: z + t / 2 }];
  const vbar = (x, z1, z2) => [
    { x, z: z1 }, { x: x + t / 2, z: z1 + t / 2 }, { x: x + t / 2, z: z2 - t / 2 },
    { x, z: z2 }, { x: x - t / 2, z: z2 - t / 2 }, { x: x - t / 2, z: z1 + t / 2 }];
  [...text].forEach((ch, i) => {
    const x0 = ox + i * adv, z0 = oz; // z grows toward the viewer = glyph "down"
    const L = x0, R = x0 + W, T = z0, M = z0 + H / 2, B = z0 + H;
    const S = {
      a: hbar(L + gap, R - gap, T), g: hbar(L + gap, R - gap, M), d: hbar(L + gap, R - gap, B),
      f: vbar(L, T + gap, M - gap), b: vbar(R, T + gap, M - gap), e: vbar(L, M + gap, B - gap), c: vbar(R, M + gap, B - gap),
    };
    for (const s of SEG[ch]) polys.push(S[s]);
  });
  return { polys, width: adv * text.length - size * 0.28 };
}
