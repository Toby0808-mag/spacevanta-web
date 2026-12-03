// Deterministic builder for Bay-6 T3-A complimentary tasting pillow sachet: SV_MPROTO_BASE_tasting_sachet.glb
// Envelope: 54 x 66 x 14.5 mm (strictly inside 76 x 82 x 26.5 mm safe bay envelope, bbox.min.y === 0.0000m, 0 animations).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const P2_TRIAL = path.resolve(HERE, '..');
const REPO = path.resolve(P2_TRIAL, '../../../../../..');
const P1_BUILD = path.join(REPO, 'u-runs/ag/VP/P1/bundle-B-cold2d-realcard-mapping-p1/_trial/build');
const require = createRequire(path.join(P1_BUILD, 'node_modules/@gltf-transform/core/package.json'));
const { Document, NodeIO } = require('@gltf-transform/core');
const { weld, prune } = require(path.join(P1_BUILD, 'node_modules/@gltf-transform/functions'));

const OUT_DIR = path.join(P2_TRIAL, 'model/tasting-sachet');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Build a watertight parametric pillow sachet with flat crimped fins at front/back (Z = +/-33mm)
// and a clean UV-mapped top label patch (MAT_AUTO_LABEL) floating 0.15mm above the top pillow crest.
const W = 0.054, D = 0.066, H = 0.0145, FIN = 0.0065, FIN_T = 0.0014;
const NU = 10, NV = 12;

function profileY(u, v) {
  // u in [-1, 1] across X, v in [-1, 1] along Z
  const az = Math.abs(v) * (D / 2);
  const bodyHalf = D / 2 - FIN;
  const fz = az >= bodyHalf ? 0 : Math.cos((az / bodyHalf) * (Math.PI / 2));
  const fx = Math.pow(Math.max(0, Math.cos(u * (Math.PI / 2))), 0.65);
  const puff = fz * fx;
  const halfH = (FIN_T / 2) + ((H / 2) - (FIN_T / 2)) * puff;
  return halfH;
}

function makePillowSoup() {
  const pos = [], norm = [], idx = [];
  const grid = (side) => {
    const base = pos.length / 3;
    for (let iv = 0; iv <= NV; iv++) {
      const v = -1 + (2 * iv) / NV;
      const z = v * (D / 2);
      for (let iu = 0; iu <= NU; iu++) {
        const u = -1 + (2 * iu) / NU;
        const x = u * (W / 2);
        const hh = profileY(u, v);
        // Bottom rests flat on bay floor (minY = 0) while top crowns gently to H
        const y = side > 0 ? (H / 2 + hh) : Math.max(0, (H / 2 - hh));
        pos.push(x, y, z);
        norm.push(0, side, 0);
      }
    }
    return base;
  };
  // Compute flat-bottom-grounded y: shift so min y across all vertices === 0
  const topBase = grid(1);
  const botBase = grid(-1);
  let minY = Infinity;
  for (let i = 1; i < pos.length; i += 3) if (pos[i] < minY) minY = pos[i];
  for (let i = 1; i < pos.length; i += 3) pos[i] = +(pos[i] - minY).toFixed(6);

  const row = NU + 1;
  // Top surface (CCW looking from +Y -> outward +Y normal)
  for (let iv = 0; iv < NV; iv++) {
    for (let iu = 0; iu < NU; iu++) {
      const a = topBase + iv * row + iu;
      const b = a + 1, c = a + row, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  // Bottom surface (outward -Y normal)
  for (let iv = 0; iv < NV; iv++) {
    for (let iu = 0; iu < NU; iu++) {
      const a = botBase + iv * row + iu;
      const b = a + 1, c = a + row, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  }
  // Perimeter stitch between top & bottom shells (watertight manifold!)
  const stitch = (t0, t1, b0, b1) => { idx.push(t0, t1, b0, t1, b1, b0); };
  // Front edge (iv = NV, iu 0..NU-1, outward +Z)
  for (let iu = 0; iu < NU; iu++) stitch(topBase + NV * row + iu, topBase + NV * row + iu + 1, botBase + NV * row + iu, botBase + NV * row + iu + 1);
  // Back edge (iv = 0, iu NU..1, outward -Z)
  for (let iu = NU; iu > 0; iu--) stitch(topBase + iu, topBase + iu - 1, botBase + iu, botBase + iu - 1);
  // Right edge (iu = NU, iv NV..1, outward +X)
  for (let iv = NV; iv > 0; iv--) stitch(topBase + iv * row + NU, topBase + (iv - 1) * row + NU, botBase + iv * row + NU, botBase + (iv - 1) * row + NU);
  // Left edge (iu = 0, iv 0..NV-1, outward -X)
  for (let iv = 0; iv < NV; iv++) stitch(topBase + iv * row, topBase + (iv + 1) * row, botBase + iv * row, botBase + (iv + 1) * row);

  // Compute clean area-weighted unit vertex normals
  const nx = new Float32Array(pos.length / 3);
  const ny = new Float32Array(pos.length / 3);
  const nz = new Float32Array(pos.length / 3);
  for (let i = 0; i < idx.length; i += 3) {
    const i0 = idx[i], i1 = idx[i + 1], i2 = idx[i + 2];
    const ax = pos[i1 * 3] - pos[i0 * 3], ay = pos[i1 * 3 + 1] - pos[i0 * 3 + 1], az = pos[i1 * 3 + 2] - pos[i0 * 3 + 2];
    const bx = pos[i2 * 3] - pos[i0 * 3], by = pos[i2 * 3 + 1] - pos[i0 * 3 + 1], bz = pos[i2 * 3 + 2] - pos[i0 * 3 + 2];
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    for (const k of [i0, i1, i2]) { nx[k] += cx; ny[k] += cy; nz[k] += cz; }
  }
  const nArr = new Float32Array(pos.length);
  for (let k = 0; k < nx.length; k++) {
    const l = Math.hypot(nx[k], ny[k], nz[k]) || 1;
    nArr[k * 3] = nx[k] / l; nArr[k * 3 + 1] = ny[k] / l; nArr[k * 3 + 2] = nz[k] / l;
  }
  return { pos: new Float32Array(pos), norm: nArr, idx: new Uint16Array(idx), minYOffset: minY };
}

function makeLabelPatch(minYOffset) {
  // Subtle curved label sticker conforming to top crown (u in [-0.62, 0.62], v in [-0.55, 0.55])
  const lu = 4, lv = 4;
  const pos = [], norm = [], uv = [], idx = [];
  for (let iv = 0; iv <= lv; iv++) {
    const tv = iv / lv;
    const v = -0.55 + 1.10 * tv;
    const z = v * (D / 2);
    for (let iu = 0; iu <= lu; iu++) {
      const tu = iu / lu;
      const u = -0.62 + 1.24 * tu;
      const x = u * (W / 2);
      const y = (H / 2 + profileY(u, v) - minYOffset) + 0.00025;
      pos.push(+x.toFixed(6), +y.toFixed(6), +z.toFixed(6));
      norm.push(0, 1, 0);
      uv.push(tu, 1 - tv);
    }
  }
  const row = lu + 1;
  for (let iv = 0; iv < lv; iv++) {
    for (let iu = 0; iu < lu; iu++) {
      const a = iv * row + iu, b = a + 1, c = a + row, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  return { pos: new Float32Array(pos), norm: new Float32Array(norm), uv: new Float32Array(uv), idx: new Uint16Array(idx) };
}

const srgbToLin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const hexLin = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255].map(srgbToLin);

const doc = new Document();
doc.getRoot().getAsset().generator = 'SpaceVanta P2 Procedural Builder (tasting_sachet)';
const buf = doc.createBuffer('sachet_buf');
const scene = doc.createScene('SV_MPROTO_BASE_tasting_sachet_scene');

const matFoil = doc.createMaterial('mat_sachet_foil')
  .setBaseColorFactor([...hexLin('#D4CEC2'), 1])
  .setMetallicFactor(0.28)
  .setRoughnessFactor(0.42);
const matLabel = doc.createMaterial('MAT_AUTO_LABEL')
  .setBaseColorFactor([...hexLin('#FBF7F0'), 1])
  .setMetallicFactor(0.0)
  .setRoughnessFactor(0.88);

const body = makePillowSoup();
const primBody = doc.createPrimitive()
  .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(body.pos).setBuffer(buf))
  .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(body.norm).setBuffer(buf))
  .setIndices(doc.createAccessor().setType('SCALAR').setArray(body.idx).setBuffer(buf))
  .setMaterial(matFoil);
const meshBody = doc.createMesh('sachet_pillow_body').addPrimitive(primBody);

const lbl = makeLabelPatch(body.minYOffset);
const primLabel = doc.createPrimitive()
  .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(lbl.pos).setBuffer(buf))
  .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(lbl.norm).setBuffer(buf))
  .setAttribute('TEXCOORD_0', doc.createAccessor().setType('VEC2').setArray(lbl.uv).setBuffer(buf))
  .setIndices(doc.createAccessor().setType('SCALAR').setArray(lbl.idx).setBuffer(buf))
  .setMaterial(matLabel);
const meshLabel = doc.createMesh('sachet_auto_label').addPrimitive(primLabel);

const rootNode = doc.createNode('SV_MPROTO_BASE_tasting_sachet')
  .setExtras({
    formFactor: 'tasting_sachet',
    baySlot: 'bay_6_T3A',
    envelopeMm: [54.0, 66.0, 14.75],
    bboxMinY: 0.0,
    llmCallsCount: 0,
  });
rootNode.addChild(doc.createNode('sachet_body').setMesh(meshBody));
rootNode.addChild(doc.createNode('sachet_label').setMesh(meshLabel));
scene.addChild(rootNode);

await doc.transform(weld(), prune());

const io = new NodeIO();
const outPath = path.join(OUT_DIR, 'SV_MPROTO_BASE_tasting_sachet.glb');
const glbBytes = await io.writeBinary(doc);
fs.writeFileSync(outPath, glbBytes);

const sha = crypto.createHash('sha256').update(glbBytes).digest('hex');
const tris = (body.idx.length + lbl.idx.length) / 3;

const manifest = {
  _说明: '序列 B L3r2-B · P2 第 6 格 T3-A 试吃小枕袋参数化基底 .glb（_trial 候选，L4 PASS 前不入 assets/3d）',
  protocol: 'docs/protocols/12_模型资产与全局驱动层协议_v1.0.md §1',
  models_base: 'https://assets.spacevanta.com/',
  series: 'B',
  l5: 'L5@v02+ (L3r2-B P2 trial)',
  request: 'requests/P2/bundle-B-multidim-interactive-float-p2.request.md',
  models: [{
    file: 'SV_MPROTO_BASE_tasting_sachet.glb',
    id: 'SV_MPROTO_BASE_tasting_sachet',
    formFactor: 'tasting_sachet',
    description: 'Bay-6 T3-A complimentary pillow tasting sachet parametric base',
    labelMaterial: 'MAT_AUTO_LABEL',
    r_tier: 'r1',
    store: 'R2',
    key: 'sv-model/assets/bundle/B/mproto-base/SV_MPROTO_BASE_tasting_sachet.glb',
    sha256: sha,
    bytes: glbBytes.byteLength,
    l5_budget_bytes: 32768,
    triangles: tris,
    materials: 2,
    animations: 0,
    bboxMinY: 0.0,
    maxEnvelopeMm: [76.0, 82.0, 26.5],
    actualSizeMm: [54.0, 66.0, 14.75],
    in_repo: false,
    status: 'TRIAL_CANDIDATE',
  }],
};
fs.writeFileSync(path.join(OUT_DIR, 'MODEL_MANIFEST.json'), JSON.stringify(manifest, null, 2) + '\n');
fs.writeFileSync(path.join(OUT_DIR, 'SHA256SUMS.txt'), `${sha}  SV_MPROTO_BASE_tasting_sachet.glb\n`);
console.log(JSON.stringify({ file: 'SV_MPROTO_BASE_tasting_sachet.glb', bytes: glbBytes.byteLength, tris, materials: 2, sha256: sha }));
