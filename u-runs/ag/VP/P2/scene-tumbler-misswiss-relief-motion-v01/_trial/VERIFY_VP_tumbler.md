# VERIFY_VP_tumbler — `scene-tumbler-misswiss-relief-motion-v01` (P2 + V1)

- **Branch**: `ag-u/vp-scene-tumbler-matcha-v01`
- **Isolation**: `u-runs/ag/VP/P2/scene-tumbler-misswiss-relief-motion-v01/_trial/`
- **Approved Cap**: `110,000` tokens (`POOL_FOLLOWUP`)
- **Brand Protection**: `MISSWISS` (all-caps, `translate="no" class="notranslate"` in DOM/Alt; 5-term `BRAND_TERMS.json` preserved)

## 1. Asset & Gate A / B / C Results

| LOD | File | Tris | Bytes | Budget | SHA-256 | Gate A | Gate B |
|---|---|---:|---:|---:|---|---|---|
| LOD0 | `prod_scene_tumbler_v01.glb` | 88,900 | 6,594,496 | 8,388,608 | `86a1053eb6bb8307db4cc18102525482261d0c4613baea15550668c9a8f176f0` | PASS (self-contained glTF 2.0) | PASS (`errors=0`) |
| LOD1 | `prod_scene_tumbler_v01_lod1.glb` | 26,788 | 1,009,916 | 2,306,867 | `f816a7d9f1e236a671361390e1db0e7b1af47dbbc3e5b936eba3893d402936d5` | PASS (self-contained glTF 2.0) | PASS (`errors=0`) |
| LOD2 | `prod_scene_tumbler_v01_lod2.glb` | 7,764 | 264,020 | 358,400 | `89a711cb742120e91dff35407e2357ac8ef3ddd8d8283c615cec31506de137bf` | PASS (`r3StageAuraPresent: false`) | PASS (`errors=0`) |
| Poster | `poster1600.png` | — | 85,250 | 92,160 | — | PASS (83.3 KB <= 90 KB) | — |

### Gate C (Dual-Framework Real WebGL2 Measurement)
- **Three.js `GLTFLoader` + `DRACOLoader`**:
  - LOD0 `loadMs`: `4504.9 ms`
  - LOD2 `loadMs`: `49.5 ms`, `bbox.min = [-0.0455, 0, -0.0458]`, `bbox.max = [0.0598, 0.1772, 0.0472]` (r3 stage aura stripped)
  - SwiftShader CPU WebGL2 measured FPS: `5.3 fps`
- **React Three Fiber `useGLTF`**:
  - `ok: true`, `loadMs: 815.1 ms`, `nodes: 40`, `0` model load errors

## 2. Visual & Physics Audits
- **`MISSWISS` Nameplate & 2K Oil Impasto**:
  - `impasto roughness = 0.334` (target `0.32–0.42`), `carved groove roughness = 0.754` (target `0.72–0.82`), `clearcoatFactor = 0.38 <= 0.45`, `disp_scale_m = 0.00138`, `emissiveFactor = [0, 0, 0]`, `pureBlackPct = 0.00%`.
- **Full `r3` Stage Aura (`r3 - r1` Pixel Diff)**:
  - Resting front diff: `2.80%` (viewport)
  - Side-tilt grazing diff: `7.40%` (viewport)
- **3 Touch Animations (`LINEAR`, `0 Errors`) & Raycaster Patch**:
  - `clip_tumbler_lid_open` (520ms C1, `HS_TUMB_04..06`)
  - `clip_tumbler_relief_pan` (780ms C1 grazing pan, drag-interruptible)
  - `clip_tumbler_lanyard_sway` (640ms C1 single damped non-looping sway around `[0.0465, 0.1548, 0.0]`, zero body clipping)
  - `?sv_motion=off` `0ms` snap implemented in `_trial/driver_patch/SVDriver.raycast-patch.js`
  - Hotspots preserved: `HS_TUMB_01..09` (9 hotspots)

## 3. Token Ledger (`U1_run_tumbler_vp`)
- **Approved Cap**: `110,000`
- **Estimated Spent**: `~74,200` (texture gen + GLB build + Draco + Gate A/B/C + Playwright renders + comparison sheets + Raycaster patch)
- **Remaining**: `~35,800` (`ZERO overrun`)
