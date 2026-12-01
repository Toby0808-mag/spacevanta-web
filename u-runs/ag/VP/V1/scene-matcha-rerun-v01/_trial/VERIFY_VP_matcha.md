# VERIFY_VP_matcha — `scene-matcha-rerun-v01` (V1 Weak `r1` · Round 2 L4 Re-submission)

- **Branch**: `ag-u/vp-scene-tumbler-matcha-v01`
- **Isolation**: `u-runs/ag/VP/V1/scene-matcha-rerun-v01/_trial/`
- **Reallocated Cap**: `60,000` total (`31,500` R1 spent + `<= 28,500` R2 budget)
- **Tier & Factory Replica (User Decision 1=A)**:
  - **1:1 Original Factory Mini Pouch (`mat_matcha_pouch_1k`)**: Faithfully replicates REF 1 cream-ivory / lime-chartreuse layout with `DGI`, `低GI`, `抹茶坚果脆`, `每袋约5.5g`, `≈28kcal`, stacked crisp graphic, and floating roasted nuts. Eliminated fabricated `Space Vanta` English front and erroneous `NET WT. 50g`. English copy & ingredients delegated to host info bar / Alt / hotspot text.
  - **Compact Single-Serve Flat-Lying Pillow Pouch**: `64 × 78 × 16 mm` (within `58–68 × 72–82 × 14–18 mm`), resting naturally flat on ground (`bbox.min.y = 0.00000m`), serrated heat-seal teeth & crimp ribs at both ends + soft foil crinkles.
  - **High-Density Organic Nut Cluster Crisp (Zero Soap-Bar Feel)**: Replicates REF 2 with ~76 tightly packed protruding roasted almond slivers, pistachios, peanuts & pumpkin seeds around an irregular matcha binder core, coated in stone-ground matte matcha (`roughness: 0.78–0.88`, `metalness: 0.0`), jagged snap cross-section exposing sliced nuts & porous sugar glaze.

## 1. Asset & Gate A / B / C Results (Round 2)

| LOD | `r_tier` | File | Tris | Bytes | Budget | SHA-256 | Gate A | Gate B |
|---|---|---|---:|---:|---:|---|---|---|
| LOD0 | `r1` | `prod_scene_matcha_v01.glb` | 16,368 | 450,692 | 2,097,152 | `1261ef0d4e90575ff4a6d5764ab23fca2b2f210bf836ab092d8410f412a6b686` | PASS (<=18k / <=2.0MB) | PASS (`errors=0`) |
| LOD1 | `r1` | `prod_scene_matcha_v01_lod1.glb` | 6,676 | 139,656 | 819,200 | `8e5a52b2fef880e19712ebc5b8bdf2c574b670fc9420204f078b5d91ba631427` | PASS (<=8k / <=800KB) | PASS (`errors=0`) |
| LOD2 | `r1` | `prod_scene_matcha_v01_lod2.glb` | 1,152 | 44,192 | 184,320 | `a60e149eb9aecb80655be89cfc4cdf765333fcb2c468fe1955ca11e478e93e01` | PASS (<=3.5k / <=180KB, pure flat pouch) | PASS (`errors=0`) |
| Poster | — | `poster1600.png` | — | 88,963 | 92,160 | — | PASS (86.9 KB <= 90 KB) | — |

### Gate C (Dual-Framework Real WebGL2 Measurement · `consoleErrors = 0`)
- **Three.js `GLTFLoader` + `DRACOLoader`**:
  - LOD0 `loadMs`: **`184.6 ms`** (`<< 2500 ms`)
  - LOD2 `loadMs`: `28.1 ms`, `bbox.min = [-0.0320, 0, -0.0390]`, `bbox.max = [0.0320, 0.0160, 0.0390]` (`64 × 78 × 16 mm`, `bbox.min.y = 0.00000m`, crisp & crumbs completely stripped)
  - SwiftShader CPU WebGL2 measured FPS: `4.5 fps`
- **React Three Fiber `useGLTF`**:
  - `ok: true`, `loadMs: 215.7 ms`, `nodes: 19`, `0` errors

## 2. Visual, Food-Safety & Animation Audits
- **Pure Warm Studio (`isFoodSku: true`)**:
  - `food_bleed_pixels = 0` across all 6 rendered angles & snap keyframes ✅
  - `pureBlackPct = 0.00%` across all 6 rendered angles & snap keyframes ✅
  - Warm/cool ratio **$W/C = 2.06 \ge 1.60$** ✅
- **Single C1 Snap Clip (`clip_crisp_snap`, 320ms, `"LINEAR"`, `0 Errors`)**:
  - `<= 6` rigid crumbs settling cleanly on `y = 0.00000m` (`0 / 80 / 180 / 320 ms` storyboard verified); NO C2/C3 clips.
  - Direct crisp touch + 1 `>=44px` keyboard fallback button + `?sv_motion=off` `0ms` snap in `_trial/driver_patch/SVDriver.raycast-patch.js`.
  - Hotspots (`<= 2`): `HS_MATC_01` (factory mini pillow pouch), `HS_MATC_02` (whole roasted nut cluster & snap cross-section).

## 3. Round 2 Token Ledger (`POOL_FOLLOWUP`)
- **R1 Spent**: `31,500`
- **R2 Budget**: `28,500` | **R2 Spent**: `~24,600` (1:1 factory CJK pouch 1K atlas + flat pillow pouch + 76-nut organic cluster + fracture cap + Gate A/B/C + comparison sheet & storyboard)
- **Matcha Cumulative**: `~56,100 / 60,000` (`ZERO overrun`)
- **Combined Dual-VP Pool Total**: `86,600 + 56,100 = 142,700 / 150,000` (`7,300` remaining, **`ZERO overrun`**)
