#!/usr/bin/env python3
"""P1 optical & purity gate metrics:
- borderAlphaMax (cold 4000K transparent WebP)
- DeltaE2000 (cold 4000K composited over --svd-paper #FBF7F0 vs S3 4100K render, mean + p95 over tray mask)
- W/C warm-to-cool ratio (>= 2.51 on the paper-backed frame; also reports tray-only W/C for honesty)
- pureBlackPct (R=G=B=0 pixels, must be 0.00%)
- food_zone_blue_bleed (blue-hue 200-250 deg, S>0.25 pixels inside the 6 projected bay floor quads, must be 0.0%)
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
from skimage.color import rgb2lab, deltaE_ciede2000

TRIAL = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PAPER = np.array([0xFB, 0xF7, 0xF0], dtype=np.float32)  # --svd-paper

def composite_over_paper(rgba):
    a = rgba[..., 3:4].astype(np.float32) / 255.0
    rgb = rgba[..., :3].astype(np.float32)
    return np.clip(rgb * a + PAPER * (1.0 - a), 0, 255).astype(np.uint8)

def rgb_to_hsv_deg(rgb_u8):
    r, g, b = [rgb_u8[..., i].astype(np.float32) / 255.0 for i in range(3)]
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    d = mx - mn
    h = np.zeros_like(mx)
    m = d > 1e-6
    rm = m & (mx == r)
    gm = m & (mx == g)
    bm = m & (mx == b)
    h[rm] = (60.0 * ((g[rm] - b[rm]) / d[rm])) % 360.0
    h[gm] = (60.0 * ((b[gm] - r[gm]) / d[gm]) + 120.0) % 360.0
    h[bm] = (60.0 * ((r[bm] - g[bm]) / d[bm]) + 240.0) % 360.0
    s = np.where(mx > 1e-6, d / mx, 0.0)
    return h, s, mx

def measure_variant(tag):
    webp_path = os.path.join(TRIAL, 'cold2d', f'SV_COLD_B_4000K_empty_tray_6bay_{tag}.webp')
    s3_path = os.path.join(TRIAL, 'build', '.cache', 'ref', f'{tag}_s3_4100K.png')
    s3a_path = os.path.join(TRIAL, 'build', '.cache', 'ref', f'{tag}_s3_4100K_alpha.png')
    proj_path = os.path.join(TRIAL, 'cold2d', f'bay-projection.{tag}.json')

    cold_rgba = np.array(Image.open(webp_path).convert('RGBA'))
    s3_rgb = np.array(Image.open(s3_path).convert('RGB'))
    s3_alpha = np.array(Image.open(s3a_path).convert('RGBA'))[..., 3]
    proj = json.load(open(proj_path))
    H, W = cold_rgba.shape[:2]

    # 1. borderAlphaMax
    a = cold_rgba[..., 3]
    border_alpha_max = int(max(a[0, :].max(), a[-1, :].max(), a[:, 0].max(), a[:, -1].max()))

    # 2. DeltaE2000 between Cold 4000K (composited on --svd-paper) and S3 4100K render
    cold_comp = composite_over_paper(cold_rgba)
    lab_cold = rgb2lab(cold_comp.astype(np.float32) / 255.0)
    lab_s3 = rgb2lab(s3_rgb.astype(np.float32) / 255.0)
    de = deltaE_ciede2000(lab_cold, lab_s3)
    mask_tray = (a > 16) | (s3_alpha > 16)
    de_tray = de[mask_tray]
    de_all = de.ravel()

    # 3. W/C warm-to-cool ratio (PALETTE v1.2.1):
    #    Warm: warm hue [0..70] or [330..360] with S>=0.015 (paper #FBF7F0 has H=38, S=0.044; ink #252321 has H=30, S=0.108)
    #    Cool: cool hue [180..265] with S>=0.04 (metal #1F222A..#B7BCC4 has H=216..225, S=0.06..0.26; seam #1D6BFF H=219)
    #    Neutral white/grey (S<0.015) excluded from ratio.
    def wc_stats(rgb_u8, submask=None):
        h, s, v = rgb_to_hsv_deg(rgb_u8)
        if submask is not None:
            h, s = h[submask], s[submask]
        warm = ((h <= 70.0) | (h >= 330.0)) & (s >= 0.015)
        cool = (h >= 180.0) & (h <= 265.0) & (s >= 0.04)
        wn, cn = int(warm.sum()), int(cool.sum())
        return {
            'warmPx': wn, 'coolPx': cn,
            'warmPct': round(wn / h.size * 100, 2),
            'coolPct': round(cn / h.size * 100, 2),
            'wcRatio': round(wn / max(cn, 1), 3),
        }

    wc_cold_frame = wc_stats(cold_comp)
    wc_s3_frame = wc_stats(s3_rgb)
    wc_s3_tray = wc_stats(s3_rgb, s3_alpha > 128)

    # 4. pureBlackPct (R==0 & G==0 & B==0)
    black_cold = int(((cold_comp[..., 0] == 0) & (cold_comp[..., 1] == 0) & (cold_comp[..., 2] == 0)).sum())
    black_s3 = int(((s3_rgb[..., 0] == 0) & (s3_rgb[..., 1] == 0) & (s3_rgb[..., 2] == 0)).sum())
    min_luma_s3 = int(s3_rgb.min())

    # 5. food_zone_blue_bleed inside the 6 visible bay openings (warm paper walls + visible floor)
    m_rim = Image.new('L', (W, H), 0)
    m_flr = Image.new('L', (W, H), 0)
    dr = ImageDraw.Draw(m_rim)
    df = ImageDraw.Draw(m_flr)
    for b in proj['bays']:
        dr.polygon([(p[0] * W, p[1] * H) for p in b['rim']], fill=255)
        df.polygon([(p[0] * W, p[1] * H) for p in b['floor']], fill=255)
    rim_mask = np.array(m_rim) > 0
    vis_floor_mask = (np.array(m_flr) > 0) & rim_mask
    h3, s3_sat, _ = rgb_to_hsv_deg(s3_rgb)
    bleed_s3_rim = int(((h3 >= 200.0) & (h3 <= 250.0) & (s3_sat > 0.25) & rim_mask).sum())
    bleed_s3_flr = int(((h3 >= 200.0) & (h3 <= 250.0) & (s3_sat > 0.25) & vis_floor_mask).sum())
    hc, sc_sat, _ = rgb_to_hsv_deg(cold_comp)
    bleed_cold_rim = int(((hc >= 200.0) & (hc <= 250.0) & (sc_sat > 0.25) & rim_mask).sum())
    rim_px = int(rim_mask.sum())
    flr_px = int(vis_floor_mask.sum())

    res = {
        'variant': tag,
        'px': [W, H],
        'webpBytes': os.path.getsize(webp_path),
        'borderAlphaMax': border_alpha_max,
        'deltaE2000_cold4000K_vs_s34100K': {
            'trayMean': round(float(de_tray.mean()), 4),
            'trayP95': round(float(np.percentile(de_tray, 95)), 4),
            'trayMax': round(float(de_tray.max()), 4),
            'fullFrameMean': round(float(de_all.mean()), 4),
            'fullFrameP95': round(float(np.percentile(de_all, 95)), 4),
        },
        'wc_cold_on_paper': wc_cold_frame,
        'wc_s3_frame': wc_s3_frame,
        'wc_s3_tray_only': wc_s3_tray,
        'pureBlackPct': {
            'coldOnPaper': round(black_cold / (W * H) * 100, 4),
            's3Frame': round(black_s3 / (W * H) * 100, 4),
            'minRgbChannelS3': min_luma_s3,
        },
        'food_zone_blue_bleed': {
            'visibleInteriorPixels': rim_px,
            'visibleFloorPixels': flr_px,
            's3InteriorBleedPixels': bleed_s3_rim,
            's3FloorBleedPixels': bleed_s3_flr,
            's3BleedPct': round(bleed_s3_rim / max(rim_px, 1) * 100, 4),
            'coldInteriorBleedPixels': bleed_cold_rim,
            'coldBleedPct': round(bleed_cold_rim / max(rim_px, 1) * 100, 4),
        },
    }
    res['pass'] = (
        border_alpha_max == 0
        and res['deltaE2000_cold4000K_vs_s34100K']['trayMean'] <= 2.0
        and res['deltaE2000_cold4000K_vs_s34100K']['trayP95'] <= 2.0
        and wc_cold_frame['wcRatio'] >= 2.51
        and wc_s3_frame['wcRatio'] >= 2.51
        and res['pureBlackPct']['coldOnPaper'] == 0.0
        and res['pureBlackPct']['s3Frame'] == 0.0
        and res['food_zone_blue_bleed']['s3BleedPct'] == 0.0
        and res['food_zone_blue_bleed']['coldBleedPct'] == 0.0
    )
    return res

def main():
    out = {'gate': 'optical_metrics', 'variants': {}}
    ok = True
    for tag in ('desktop', 'mobile'):
        r = measure_variant(tag)
        out['variants'][tag] = r
        ok = ok and r['pass']
        print(tag, json.dumps({
            'borderAlphaMax': r['borderAlphaMax'],
            'dE_trayMean': r['deltaE2000_cold4000K_vs_s34100K']['trayMean'],
            'dE_trayP95': r['deltaE2000_cold4000K_vs_s34100K']['trayP95'],
            'wc_s3': r['wc_s3_frame']['wcRatio'],
            'wc_cold': r['wc_cold_on_paper']['wcRatio'],
            'black': r['pureBlackPct']['s3Frame'],
            'bleed': r['food_zone_blue_bleed']['s3BleedPct'],
            'pass': r['pass'],
        }))
    out['verdict'] = 'PASS' if ok else 'FAIL'
    dest = os.path.join(TRIAL, 'gates', 'optical_metrics.json')
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with open(dest, 'w') as f:
        json.dump(out, f, indent=2)
        f.write('\n')
    print('Optical verdict:', out['verdict'])
    sys.exit(0 if ok else 1)

if __name__ == '__main__':
    main()
