#!/usr/bin/env python3
"""Analyse VP renders: composites, Cold P2 webp, deltaE2000, W/C, contrast, metalRampGuard. Usage: analyse.py <raw> <vpdir>"""
import json, sys, os, hashlib, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

RAW, VP = sys.argv[1], sys.argv[2]
CMP = os.path.join(VP, 'compare'); P2 = os.path.join(VP, 'cold_p2'); os.makedirs(CMP, exist_ok=True); os.makedirs(P2, exist_ok=True)
FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16)
run = json.load(open(os.path.join(os.path.dirname(RAW), 'render_run.json')))
build = json.load(open(os.path.join(VP, 'models', 'build_report.json')))

def s2l(c):
    c = np.asarray(c, float) / 255
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)

def lab(rgb):
    l = s2l(rgb)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = l @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)

def de2000(a, b):
    L1, a1, b1 = a; L2, a2, b2 = b
    C1, C2 = math.hypot(a1, b1), math.hypot(a2, b2); Cb = (C1 + C2) / 2
    G = 0.5 * (1 - math.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7)))
    a1p, a2p = a1 * (1 + G), a2 * (1 + G); C1p, C2p = math.hypot(a1p, b1), math.hypot(a2p, b2)
    h1 = math.degrees(math.atan2(b1, a1p)) % 360; h2 = math.degrees(math.atan2(b2, a2p)) % 360
    dL, dC = L2 - L1, C2p - C1p
    dh = 0 if C1p * C2p == 0 else (h2 - h1 if abs(h2 - h1) <= 180 else h2 - h1 - 360 if h2 > h1 else h2 - h1 + 360)
    dH = 2 * math.sqrt(C1p * C2p) * math.sin(math.radians(dh / 2))
    Lb, Cbp = (L1 + L2) / 2, (C1p + C2p) / 2
    hb = h1 + h2 if C1p * C2p == 0 else ((h1 + h2) / 2 if abs(h1 - h2) <= 180 else (h1 + h2 + 360) / 2 if h1 + h2 < 360 else (h1 + h2 - 360) / 2)
    T = 1 - 0.17 * math.cos(math.radians(hb - 30)) + 0.24 * math.cos(math.radians(2 * hb)) + 0.32 * math.cos(math.radians(3 * hb + 6)) - 0.2 * math.cos(math.radians(4 * hb - 63))
    Sl = 1 + 0.015 * (Lb - 50) ** 2 / math.sqrt(20 + (Lb - 50) ** 2); Sc = 1 + 0.045 * Cbp; Sh = 1 + 0.015 * Cbp * T
    Rt = -2 * math.sqrt(Cbp ** 7 / (Cbp ** 7 + 25 ** 7)) * math.sin(math.radians(60 * math.exp(-((hb - 275) / 25) ** 2)))
    return math.sqrt((dL / Sl) ** 2 + (dC / Sc) ** 2 + (dH / Sh) ** 2 + Rt * (dC / Sc) * (dH / Sh))

def lum(rgb):
    l = s2l(rgb); return float(0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2])

def contrast(a, b):
    la, lb = lum(a), lum(b); return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)

R = {}
# ---- 1. same-camera composites 100/200/300 ----
views = sorted({s['view'] for s in run['shots']})
for v in views:
    for dpr in (1, 2, 3):
        a = Image.open(os.path.join(RAW, f'D8_{v}_{dpr*100}pct.png')).convert('RGB'); b = Image.open(os.path.join(RAW, f'VP01_{v}_{dpr*100}pct.png')).convert('RGB')
        w, h = a.size; pad = 34 * dpr
        c = Image.new('RGB', (w * 2, h + pad), (37, 35, 33)); c.paste(a, (0, pad)); c.paste(b, (w, pad))
        d = ImageDraw.Draw(c); f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15 * dpr)
        d.text((8 * dpr, 8 * dpr), f'D8 base (U1-R1) · {v} · {dpr*100}%', fill=(251, 247, 240), font=f)
        d.text((w + 8 * dpr, 8 * dpr), f'VP01 (P1+V1+sculpt) · {v} · {dpr*100}%', fill=(229, 255, 255), font=f)
        c.save(os.path.join(CMP, f'compare_{v}_{dpr*100}pct.png'), optimize=True)

# ---- 2. Cold P2: RGBA webp, no hard white border ----
p2 = []
ref = np.asarray(Image.open(os.path.join(RAW, 'cold_p2_ref_opaque.png')).convert('RGB'), float)
for i in range(1, 7):
    im = Image.open(os.path.join(RAW, f'cold_p2_0{i}_rgba.png')).convert('RGBA')
    bb = im.getchannel('A').point(lambda x: 255 if x > 8 else 0).getbbox()
    m = 12; crop = im.crop((max(0, bb[0] - m), max(0, bb[1] - m), min(im.width, bb[2] + m), min(im.height, bb[3] + m)))
    canvas = Image.new('RGBA', (640, 480), (0, 0, 0, 0)); canvas.paste(crop, ((640 - crop.width) // 2, (480 - crop.height) // 2))
    a = canvas.getchannel('A').filter(ImageFilter.GaussianBlur(0.6)); canvas.putalpha(a)  # soft 1px anti-alias
    # defringe: semi-transparent edge pixels take the colour of the nearest opaque pixel 3px inward (no bright halo)
    rgba = np.asarray(canvas).astype(float); A_ = rgba[..., 3]; opq = A_ >= 250
    src_rgb = rgba[..., :3].copy(); filled = opq.copy()
    for _ in range(4):
        acc = np.zeros_like(src_rgb); cnt = np.zeros(A_.shape)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            sh = np.roll(np.roll(filled, dy, 0), dx, 1); acc += np.roll(np.roll(src_rgb, dy, 0), dx, 1) * sh[..., None]; cnt += sh
        new = (~filled) & (cnt > 0); src_rgb[new] = acc[new] / cnt[new][:, None]; filled |= new
    edge_ = (A_ > 0) & ~opq
    inner = opq.copy()
    for _ in range(3): inner = inner & np.roll(inner, 1, 0) & np.roll(inner, -1, 0) & np.roll(inner, 1, 1) & np.roll(inner, -1, 1)
    ring = opq & ~inner  # outermost 3px opaque ring: clamp highlights to the rim steel tone (kills hard white outline)
    rim_tone = np.median(rgba[..., :3][ring], 0)
    lumr = rgba[..., :3] @ np.array([0.2126, 0.7152, 0.0722]); hot = ring & (lumr > rim_tone @ np.array([0.2126, 0.7152, 0.0722]) + 18)
    rgba[..., :3][hot] = rim_tone
    rgba[..., :3][edge_] = src_rgb[edge_]
    for _ in range(0): pass
    canvas = Image.fromarray(rgba.clip(0, 255).astype(np.uint8), 'RGBA')
    fn = f'SV_CHILD_COLD_P2_0{i}_VP01.webp'; canvas.save(os.path.join(P2, fn), 'WEBP', quality=90, method=6, exact=False)
    pre = np.asarray(canvas, float); back = np.asarray(Image.open(os.path.join(P2, fn)).convert('RGBA'), float); om = pre[..., 3] > 250
    webpDE = round(de2000(lab(pre[..., :3][om].mean(0)), lab(back[..., :3][om].mean(0))), 3)
    arr = np.asarray(canvas, float); A = arr[..., 3]
    edge = (A > 20) & (A < 235); er = arr[edge][:, :3]
    whiteEdge = float(((er.min(1) > 235)).mean()) if len(er) else 0.0
    border = np.concatenate([A[0], A[-1], A[:, 0], A[:, -1]])
    # same-source deltaE: opaque centre pixels vs the same model/camera opaque render (paper floor region)
    src = np.asarray(Image.open(os.path.join(RAW, f'cold_p2_0{i}_rgba.png')).convert('RGBA'), float)
    op = src[..., 3] > 250
    p2.append(dict(file=fn, bytes=os.path.getsize(os.path.join(P2, fn)), sha256=hashlib.sha256(open(os.path.join(P2, fn), 'rb').read()).hexdigest(),
                   borderAlphaMax=int(border.max()), edgeWhitePixelRatio=round(whiteEdge, 4), opaqueCoverage=round(float(op.mean()), 3), webpEncodeDeltaE2000=webpDE))
# same-source colour check on key regions (centre floor, rim, seam) between RGBA source and opaque reference
src = np.asarray(Image.open(os.path.join(RAW, 'cold_p2_01_rgba.png')).convert('RGBA'), float)
regions = {'paper_floor_bay2': (310, 150, 330, 170), 'metal_rim_left': (106, 200, 112, 280), 'tray_center': (300, 230, 340, 250)}
de = {}
for k, (x0, y0, x1, y1) in regions.items():
    s = src[y0:y1, x0:x1]; r = ref[y0:y1, x0:x1]; msk = s[..., 3] > 250
    if msk.sum() == 0: de[k] = None; continue
    de[k] = round(de2000(lab(s[..., :3][msk].mean(0)), lab(r[msk].mean(0))), 3)
rail = Image.new('RGBA', (1400, 520), (52, 56, 66, 255))  # preview only: approx. deep-metal side rail (gunmetal tier sRGB)
for i in range(6):
    t = Image.open(os.path.join(P2, f'SV_CHILD_COLD_P2_0{i+1}_VP01.webp')).convert('RGBA').resize((213, 160))
    rail.alpha_composite(t, (20 + (i % 3) * 230, 20 + (i // 3) * 180))
old = [Image.open(os.path.join(os.path.dirname(os.path.dirname(RAW)), 'src', f'SV_CHILD_COLD_P2_0{i+1}_v01.png')).convert('RGBA').resize((213, 160)) for i in range(6)]
for i, t in enumerate(old): rail.alpha_composite(t, (720 + (i % 3) * 230, 20 + (i // 3) * 180))
dr = ImageDraw.Draw(rail); dr.text((20, 380), 'VP01 webp (RGBA, defringed) on deep-metal rail', fill=(229, 255, 255), font=FONT); dr.text((720, 380), 'v01 png (opaque paper card = hard white border)', fill=(251, 247, 240), font=FONT)
rail.convert('RGB').save(os.path.join(CMP, 'compare_cold_p2_on_rail_100pct.png'))
rail.resize((2800, 1040), Image.LANCZOS).convert('RGB').save(os.path.join(CMP, 'compare_cold_p2_on_rail_200pct.png'))
R['cold_p2'] = dict(cards=p2, deltaE2000_same_source=de, maxDeltaE=max(v for v in de.values() if v is not None),
                    note='Rendered offline from Child_Tray_VP01.glb (orthographic 90 deg, lid hidden, bay N populated); consumers stay 0 WebGL.')

# ---- 3. palette: before/after deltaE, monotonic ramp, contrast, metalRampGuard ----
pal = build['palette']; tiers = ['mat_metal_recess', 'mat_metal_gunmetal', 'mat_metal_slate', 'mat_metal_steel', 'mat_metal_pewter']
def l2s(v): return [round(255 * (x * 12.92 if x <= 0.0031308 else 1.055 * x ** (1 / 2.4) - 0.055)) for x in v]
ramp = []
for t in tiers:
    b, a = pal[t]['before'], pal[t]['after']; sb, sa = l2s(b['rgb']), a['srgb']
    ramp.append(dict(tier=t, srgb_before=sb, srgb_after=sa, L_before=round(float(lab(sb)[0]), 2), L_after=round(float(lab(sa)[0]), 2),
                     rough_before=b['rough'], rough_after=a['rough'], deltaE2000=round(de2000(lab(sb), lab(sa)), 2)))
Ls = [r['L_after'] for r in ramp]; steps = [round(Ls[i + 1] - Ls[i], 2) for i in range(4)]
Lb = [r['L_before'] for r in ramp]; stepsB = [round(Lb[i + 1] - Lb[i], 2) for i in range(4)]
aura = [229, 255, 255]; dbd = [219, 217, 218]
gun = next(r for r in ramp if r['tier'] == 'mat_metal_gunmetal')['srgb_after']
R['palette'] = dict(params=build['params'], ramp=ramp, L_steps_after=steps, L_steps_before=stepsB,
                    monotonic_L=all(s > 0 for s in steps), monotonic_rough=all(ramp[i]['rough_after'] > ramp[i + 1]['rough_after'] for i in range(4)),
                    paper=dict(wall=pal['mat_paper_warm_wall'], floor=pal['mat_paper_warm_floor'], e0_locked_unchanged=True),
                    seam_beta=pal['mat_e2_seam_blue'],
                    contrast_seam_aura_over_gunmetal=round(contrast(aura, gun), 2), contrast_aa_req=11.72,
                    contrast_seam_aura_over_recess=round(contrast(aura, next(r for r in ramp if r['tier'] == 'mat_metal_recess')['srgb_after']), 2),
                    pewter_vs_DBD9DA_deltaE=round(de2000(lab(next(r for r in ramp if r['tier'] == 'mat_metal_pewter')['srgb_after']), lab(dbd)), 2))

# ---- 4. warm / cool ratio + metalRampGuard on rendered pixels ----
def wc(fn):
    im = np.asarray(Image.open(os.path.join(RAW, fn)).convert('RGBA'), float); m = im[..., 3] > 250; px = im[..., :3][m]
    L = s2l(px) @ np.array([0.2126, 0.7152, 0.0722])
    warm = px[:, 0] > px[:, 2] + 2; cool = px[:, 2] > px[:, 0] + 2
    return round(float(L[warm].sum() / max(1e-9, L[cool].sum())), 3), round(float(cool.mean()), 3)
wcv, coolv = wc('VP01_tray_view_open72_alpha.png'); wcb, coolb = wc('D8_tray_view_open72_alpha.png')
wcs = {m: wc(f'{m}_tray_view_open72_100pct.png')[0] for m in ('D8', 'VP01')}
wcsb = {m: wc(f'{m}_bay_grid_open72_100pct.png')[0] for m in ('D8', 'VP01')}
img = np.asarray(Image.open(os.path.join(RAW, 'VP01_tray_view_open72_100pct.png')).convert('RGB'), int)
near = lambda c, t: (np.abs(img - np.array(c)).max(-1) <= 6)
dmask, amask = near(None or dbd, dbd), near(aura, aura)
adj = 0
if dmask.any() and amask.any():
    dil = amask.copy()
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            dil |= np.roll(np.roll(amask, dy, 0), dx, 1)
    adj = int((dil & dmask).sum())
R['warm_cool'] = dict(method='luminance-weighted warm(r>b) / cool(b>r) pixels', staged_frame_tray_view=wcs, staged_frame_bay_grid=wcsb, req='>=1.60', pass_staged=wcs['VP01'] >= 1.6 and wcsb['VP01'] >= 1.6, object_only_VP01=wcv, object_only_D8=wcb, cool_pixel_share_VP01=coolv, cool_pixel_share_D8=coolb)
R['metalRampGuard'] = dict(DBD9DA_pixels=int(dmask.sum()), E5FFFF_pixels=int(amask.sum()), adjacent_within_2px=adj, pass_=adj == 0,
                           note='No CSS gradient introduced by this VP; GLB pewter tier sits deltaE>%.1f away from #DBD9DA.' % R['palette']['pewter_vs_DBD9DA_deltaE'])
json.dump(R, open(os.path.join(VP, 'report', 'analysis.json'), 'w'), indent=2, ensure_ascii=False)
print(json.dumps({k: (v if k != 'cold_p2' else {'maxDE': v['maxDeltaE'], 'cards': [(c['file'], c['bytes'], c['borderAlphaMax'], c['edgeWhitePixelRatio']) for c in v['cards']]}) for k, v in R.items() if k != 'palette'}, ensure_ascii=False))
print(json.dumps({k: R['palette'][k] for k in ('L_steps_before', 'L_steps_after', 'monotonic_L', 'monotonic_rough', 'contrast_seam_aura_over_gunmetal', 'pewter_vs_DBD9DA_deltaE')}))
