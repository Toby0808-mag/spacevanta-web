#!/usr/bin/env python3
"""bundle-child-u1-rerun-v01 · VP builder (P1 + V1 + sculpt) on D8 12-slot Child_Tray.
Input : u-runs/ag/bundle/R1/D8/D8_Child_Tray_merged{,_lod1,_lod2}.glb
Output: <out>/Child_Tray_VP01{,_lod1,_lod2}.glb + sculpt_nodes.json + palette_v1.json
"""
import json, struct, math, sys, os, hashlib
import numpy as np

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)

def srgb2lin(c):
    c = c / 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def lin2srgb(v):
    v = max(0.0, min(1.0, v))
    s = v * 12.92 if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055
    return round(s * 255)

# ---- V1 palette (bundle_mto tier: metal alpha 12-20%, seam beta 0.3-0.5, delta 0) ----
ALPHA, BETA, DELTA = 0.16, 0.42, 0.0
# five-tier brushed metal ramp: hue kept (delta=0) -> scale the D8 linear RGB uniformly.
# target relative luminance per tier (evenly spaced in L*), gunmetal held <= 0.0362 so
# seam-aura (E5FFFF) over gunmetal keeps >= 11.72:1.
TIERS = {  # name: (target_Y, roughness, metallic)
    'mat_metal_recess':   (0.0105, 0.54, 0.50),
    'mat_metal_gunmetal': (0.0352, 0.45, 0.54),
    'mat_metal_slate':    (0.1180, 0.37, 0.60),
    'mat_metal_steel':    (0.2850, 0.30, 0.64),
    'mat_metal_pewter':   (0.5050, 0.25, 0.66),
}
PAPER = {  # E0 locked colours untouched; only roughness split widened (two-tone interior)
    'mat_paper_warm_wall':  0.76,
    'mat_paper_warm_floor': 0.94,
}

def Y(rgb):
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]

def read_glb(p):
    b = open(p, 'rb').read()
    jl = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + jl])
    o = 20 + jl
    bl = struct.unpack('<I', b[o:o + 4])[0]
    return j, bytearray(b[o + 8:o + 8 + bl])

def write_glb(p, j, bin_):
    while len(bin_) % 4:
        bin_ += b'\x00'
    j['buffers'][0]['byteLength'] = len(bin_)
    js = json.dumps(j, separators=(',', ':')).encode()
    while len(js) % 4:
        js += b' '
    total = 12 + 8 + len(js) + 8 + len(bin_)
    with open(p, 'wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, total))
        f.write(struct.pack('<I4s', len(js), b'JSON')); f.write(js)
        f.write(struct.pack('<I4s', len(bin_), b'BIN\x00')); f.write(bin_)

def rot(axis, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    if axis == 'x': return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
    if axis == 'y': return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])

def box(sx, sy, sz, R=np.eye(3), t=(0, 0, 0)):
    hx, hy, hz = sx / 2, sy / 2, sz / 2
    faces = [((1, 0, 0), [(hx, -hy, -hz), (hx, hy, -hz), (hx, hy, hz), (hx, -hy, hz)]),
             ((-1, 0, 0), [(-hx, -hy, hz), (-hx, hy, hz), (-hx, hy, -hz), (-hx, -hy, -hz)]),
             ((0, 1, 0), [(-hx, hy, -hz), (-hx, hy, hz), (hx, hy, hz), (hx, hy, -hz)]),
             ((0, -1, 0), [(-hx, -hy, hz), (-hx, -hy, -hz), (hx, -hy, -hz), (hx, -hy, hz)]),
             ((0, 0, 1), [(hx, -hy, hz), (hx, hy, hz), (-hx, hy, hz), (-hx, -hy, hz)]),
             ((0, 0, -1), [(-hx, -hy, -hz), (-hx, hy, -hz), (hx, hy, -hz), (hx, -hy, -hz)])]
    P, N, I = [], [], []
    for n, vs in faces:
        base = len(P)
        for v in vs:
            P.append(R @ np.array(v) + np.array(t)); N.append(R @ np.array(n))
        I += [base, base + 1, base + 2, base, base + 2, base + 3]
    return np.array(P, np.float32), np.array(N, np.float32), I

def merge(parts):
    P, N, I = [], [], []
    for p, n, i in parts:
        off = sum(len(x) for x in P)
        P.append(p); N.append(n); I += [k + off for k in i]
    return np.concatenate(P), np.concatenate(N), np.array(I, np.uint16)

def add_mesh(j, bin_, name, mat, P, N, I):
    def view(data, target):
        while len(bin_) % 4: bin_.append(0)
        off = len(bin_); bin_.extend(data)
        j['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': len(data), 'target': target})
        return len(j['bufferViews']) - 1
    vp = view(P.astype('<f4').tobytes(), 34962)
    vn = view(N.astype('<f4').tobytes(), 34962)
    vi = view(I.astype('<u2').tobytes(), 34963)
    acc = j['accessors']
    acc.append({'bufferView': vp, 'componentType': 5126, 'count': len(P), 'type': 'VEC3',
                'min': [float(x) for x in P.min(0)], 'max': [float(x) for x in P.max(0)]})
    acc.append({'bufferView': vn, 'componentType': 5126, 'count': len(N), 'type': 'VEC3'})
    acc.append({'bufferView': vi, 'componentType': 5123, 'count': len(I), 'type': 'SCALAR'})
    a = len(acc)
    j['meshes'].append({'name': name + '_mesh', 'primitives': [{'attributes': {'POSITION': a - 3, 'NORMAL': a - 2}, 'indices': a - 1, 'material': mat}]})
    j['nodes'].append({'name': name, 'mesh': len(j['meshes']) - 1,
                       'extras': {'sv_vp': 'bundle-child-u1-rerun-v01', 'sculpt': True}})
    return len(j['nodes']) - 1

# ---------------- sculpt definitions (metres, Child_Tray local) ----------------
TX, TZ, TY = 0.1404, 0.1056, 0.036       # tray outer half-extents / rim height
LX, LZ0, LZ1, LY = 0.14, 0.0, 0.21, 0.0062  # lid (lidPivot local)
CW, CT = 0.0028, 0.0006                     # chamfer face width / thickness (45 deg)
WY, WH, WD = 0.018, 0.0016, 0.0005          # waist seam centre / height / proud depth

def sculpt_parts(level):
    S = {}
    cy = TY - CW / 2 * math.sin(math.radians(45))
    off = CW / 2 * math.cos(math.radians(45))
    M = 2 * off  # mitre trim at each corner so the four 45-deg faces meet without interpenetration spikes
    S['sculpt_chamfer45_tray'] = ('mat_metal_pewter', 'Child_Tray', [
        box(2 * (TX - M), CT, CW, rot('x', 45), (0, cy, TZ - off)),
        box(2 * (TX - M), CT, CW, rot('x', -45), (0, cy, -TZ + off)),
        box(CW, CT, 2 * (TZ - M), rot('z', -45), (TX - off, cy, 0)),
        box(CW, CT, 2 * (TZ - M), rot('z', 45), (-TX + off, cy, 0))])
    ly = LY - CW / 2 * math.sin(math.radians(45))
    S['sculpt_chamfer45_lid'] = ('mat_metal_pewter', 'lidPivot', [
        box(2 * (LX - M), CT, CW, rot('x', 45), (0, ly, LZ1 - off)),
        box(2 * (LX - M), CT, CW, rot('x', -45), (0, ly, LZ0 + off)),
        box(CW, CT, LZ1 - LZ0 - 2 * M, rot('z', -45), (LX - off, ly, (LZ0 + LZ1) / 2)),
        box(CW, CT, LZ1 - LZ0 - 2 * M, rot('z', 45), (-LX + off, ly, (LZ0 + LZ1) / 2))])
    S['sculpt_waist_seam_groove'] = ('mat_metal_recess', 'Child_Tray', [
        box(2 * (TX + WD), WH, WD, t=(0, WY, TZ + WD / 2)), box(2 * (TX + WD), WH, WD, t=(0, WY, -TZ - WD / 2)),
        box(WD, WH, 2 * TZ, t=(TX + WD / 2, WY, 0)), box(WD, WH, 2 * TZ, t=(-TX - WD / 2, WY, 0))])
    a = 0.0003
    S['sculpt_waist_seam_aura'] = ('mat_e0_seam_aura_locked', 'Child_Tray', [
        box(2 * TX - 0.004, a, a, t=(0, WY, TZ + WD + a / 2)), box(2 * TX - 0.004, a, a, t=(0, WY, -TZ - WD - a / 2)),
        box(a, a, 2 * TZ - 0.004, t=(TX + WD + a / 2, WY, 0)), box(a, a, 2 * TZ - 0.004, t=(-TX - WD - a / 2, WY, 0))])
    if level == 0:
        # SV origami fold (78 x 72 mm, no plinth: all y >= 0)
        hx, hz, rw, rh = 0.039, 0.036, 0.0012, 0.0008
        S['sculpt_sv_fold_rim_layer'] = ('mat_metal_recess', 'svLogoGroup', [
            box(2 * hx, rh, rw, t=(0, rh / 2, hz - rw / 2)), box(2 * hx, rh, rw, t=(0, rh / 2, -hz + rw / 2)),
            box(rw, rh, 2 * hz - 2 * rw, t=(hx - rw / 2, rh / 2, 0)), box(rw, rh, 2 * hz - 2 * rw, t=(-hx + rw / 2, rh / 2, 0))])
        seams = [((-0.01625, -0.01735), 0.0), ((-0.01365, 0.0162), 70.69), ((-0.00335, 0.0185), 4.42), ((0.00995, 0.01275), 22.94)]
        ridges = []
        for (x, z), yaw in seams:  # fold-crest highlight either side of each seam core
            for side in (-1, 1):
                R = rot('y', yaw)
                ridges.append(box(0.018, 0.0005, 0.0006, R, tuple(np.array([x, 0.00425, z]) + R @ np.array([0, 0, side * 0.0011]))))
        S['sculpt_sv_fold_ridge_layer'] = ('mat_metal_pewter', 'svLogoGroup', ridges)
    return S

def build(src, dst, level):
    j, bin_ = read_glb(src)
    mats = {m['name']: i for i, m in enumerate(j['materials'])}
    pal = {}
    for name, (ty, r, me) in TIERS.items():
        m = j['materials'][mats[name]]['pbrMetallicRoughness']
        c = m['baseColorFactor'][:3]; k = ty / Y(c)
        nc = [round(min(1.0, x * k), 5) for x in c]
        before = dict(rgb=c, rough=m['roughnessFactor'], metal=m['metallicFactor'])
        m['baseColorFactor'] = nc + [1]; m['roughnessFactor'] = r; m['metallicFactor'] = me
        pal[name] = dict(before=before, after=dict(rgb=nc, rough=r, metal=me, Y=round(Y(nc), 5),
                         srgb=[lin2srgb(x) for x in nc]))
    for name, r in PAPER.items():
        m = j['materials'][mats[name]]['pbrMetallicRoughness']
        pal[name] = dict(before=dict(rough=m['roughnessFactor']), after=dict(rough=r, rgb_locked=m['baseColorFactor'][:3]))
        m['roughnessFactor'] = r
    e2 = j['materials'][mats['mat_e2_seam_blue']]
    bc = e2['pbrMetallicRoughness']['baseColorFactor']
    pal['mat_e2_seam_blue'] = dict(before=dict(emissive=e2['emissiveFactor']), after=dict(emissive=[round(x * BETA, 5) for x in bc[:3]], beta=BETA))
    e2['emissiveFactor'] = pal['mat_e2_seam_blue']['after']['emissive']
    nodes = {n.get('name'): i for i, n in enumerate(j['nodes'])}
    rec = []
    for name, (mat, parent, parts) in sculpt_parts(level).items():
        P, N, I = merge(parts)
        ni = add_mesh(j, bin_, name, mats[mat], P, N, I)
        j['nodes'][nodes[parent]].setdefault('children', []).append(ni)
        rec.append(dict(node=name, parent=parent, material=mat, strips=len(parts), triangles=len(I) // 3,
                        bbox_min=[round(float(x), 5) for x in P.min(0)], bbox_max=[round(float(x), 5) for x in P.max(0)]))
    j['asset']['generator'] = 'SpaceVanta-VP-bundle-child-u1-rerun-v01'
    j['asset']['copyright'] = 'SpaceVanta VP sandbox (Antigravity) · base D8 12-slot · L5@v02'
    write_glb(dst, j, bin_)
    return pal, rec, len(j['materials'])

if __name__ == '__main__':
    report = {}
    for lvl, suf in ((0, ''), (1, '_lod1'), (2, '_lod2')):
        src = os.path.join(SRC, 'D8_Child_Tray_merged%s.glb' % suf)
        dst = os.path.join(OUT, 'Child_Tray_VP01%s.glb' % suf)
        pal, rec, nm = build(src, dst, lvl if lvl < 2 else 9)
        report['lod%d' % lvl] = dict(sculpt=rec, materials=nm)
    report['palette'] = pal
    report['params'] = dict(tier='bundle_mto', alpha=ALPHA, beta=BETA, delta=DELTA)
    json.dump(report, open(os.path.join(OUT, 'build_report.json'), 'w'), indent=2, ensure_ascii=False)
    print(json.dumps({k: v['materials'] for k, v in report.items() if k.startswith('lod')}))
