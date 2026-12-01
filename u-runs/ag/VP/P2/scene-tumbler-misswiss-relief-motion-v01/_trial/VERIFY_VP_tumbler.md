# VERIFY_VP_tumbler — `scene-tumbler-misswiss-relief-motion-v01` (P2 + V1 · Round 2 L4 Re-submission)

- **Branch**: `ag-u/vp-scene-tumbler-matcha-v01`
- **Isolation**: `u-runs/ag/VP/P2/scene-tumbler-misswiss-relief-motion-v01/_trial/`
- **Reallocated Cap**: `90,000` total (`74,200` R1 spent + `<= 15,800` R2 budget)
- **Brand & Real-Product Alignment (User Decision 2)**:
  - All-caps **`MISSWISS`** locked on body (`translate="no" class="notranslate"` in DOM/Alt; 5-term `BRAND_TERMS.json` preserved).
  - Outer wall `450–150ml` calibration scale & grooves **completely removed** to match real product's uninterrupted 360° 3D impasto oil painting & gold-foil relief.
  - Capacity & insulation specs moved to hotspot DOM / host info panel (`HS_TUMB_02` updated to `3D Impasto Gold-Foil Relief & Capacity Spec`; `HS_TUMB_01..09` 9 hotspots & 3 touch C1 clips preserved).

## 1. Asset & Gate A / B / C Results (Round 2)

| LOD | `r_tier` | File | Tris | Bytes | Budget | SHA-256 | Gate A | Gate B |
|---|---|---|---:|---:|---:|---|---|---|
| LOD0 | `r3` | `prod_scene_tumbler_v01.glb` | 88,900 | 2,173,676 | 8,388,608 | `168910b8197b3d68018d634e48078512e0169141bdfa20c154b78aabb819ceed` | PASS (self-contained glTF 2.0) | PASS (`errors=0`) |
| LOD1 | `r2` | `prod_scene_tumbler_v01_lod1.glb` | 26,788 | 994,516 | 2,306,867 | `3c803c33f90f3dcb4eb0118030680032d65ced9f5677f50f4d6c235e0c82bd24` | PASS (self-contained glTF 2.0) | PASS (`errors=0`) |
| LOD2 | `r1` | `prod_scene_tumbler_v01_lod2.glb` | 7,764 | 262,540 | 358,400 | `1fe38529117291feca17f09a529367d92b439883f36fcf1d6ae267e6a8939ffd` | PASS (`r3StageAuraPresent: false`) | PASS (`errors=0`) |
| Poster | — | `poster1600.png` | — | 83,924 | 92,160 | — | PASS (82.0 KB <= 90 KB) | — |

### Gate C (Dual-Framework Real WebGL2 Measurement · `consoleErrors = 0`)
- **Three.js `GLTFLoader` + `DRACOLoader`** (optimized 2K JPEG albedo/normal + 1K JPEG ORM/clearcoat):
  - LOD0 `loadMs`: **`366.3 ms`** (`< 2500 ms` target & well below SVDriver `3000 ms` timeout circuit breaker; reduced from `4504.9 ms` in R1)
  - LOD2 `loadMs`: `58.5 ms`, `bbox.min = [-0.0455, 0, -0.0458]`, `bbox.max = [0.0598, 0.1772, 0.0472]` (r3 stage aura stripped)
  - SwiftShader CPU WebGL2 measured FPS: `6.2 fps`
- **React Three Fiber `useGLTF`**:
  - `ok: true`, `loadMs: 699.6 ms`, `nodes: 40`, `0` errors

## 2. Visual, Light-Spill & Physics Audits
- **Full `r3` Stage Light Spill (`r3 - r1` Pixel Diff)**:
  - Resting front viewport spill: **`10.31%`** (target `8%–12%` ✅)
  - Resting stage container spill: **`19.73%`** (target `18%–26% <= 40%` ✅)
  - Side-tilt viewport / container spill: `9.84%` / `20.83%` ✅
  - **`oilBleedPixels = 0`** across resting and tilt views ✅
  - Resting warm/cool ratio **$W/C = 1.71 \ge 1.60$** ✅, **`pureBlackPct = 0.00%`** ✅
- **Surface Roughness & Relief**:
  - `impasto roughness = 0.333` (`0.32–0.42`), `cream roughness = 0.559`, `clearcoatFactor = 0.38 <= 0.45`, `disp_scale_m = 0.00138`, `emissiveFactor = [0, 0, 0]`.
- **3 Touch C1 Clips (`LINEAR`, `0 Errors`)**:
  - `clip_tumbler_lid_open` (520ms, `HS_TUMB_04..06`), `clip_tumbler_relief_pan` (780ms, drag-interruptible), `clip_tumbler_lanyard_sway` (640ms, zero clipping), `?sv_motion=off` `0ms` snap via `_trial/driver_patch/SVDriver.raycast-patch.js`.

## 3. Round 2 Token Ledger (`POOL_FOLLOWUP`)
- **R1 Spent**: `74,200`
- **R2 Budget**: `15,800` | **R2 Spent**: `~12,400` (scale removal + JPEG encoding optimization + `r3` aura calibration + `HS_TUMB_02` & manifest fix + Gate C & compare sheet)
- **Tumbler Cumulative**: `~86,600 / 90,000` (`ZERO overrun`)
