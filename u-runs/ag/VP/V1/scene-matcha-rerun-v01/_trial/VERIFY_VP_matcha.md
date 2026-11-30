# VERIFY_VP_matcha — `scene-matcha-rerun-v01` (V1 Commercial Downgrade to Weak `r1`)

- **Branch**: `ag-u/vp-scene-tumbler-matcha-v01`
- **Isolation**: `u-runs/ag/VP/V1/scene-matcha-rerun-v01/_trial/`
- **Approved Cap**: `40,000` tokens (`POOL_FOLLOWUP`)
- **Tier**: Weak `r1` (`isFoodSku: true`, pure warm studio, 450g stand-up pouch cancelled; 1x 50g mini pillow pouch + 1x organic non-blocky crisp only)

## 1. Asset & Gate A / B / C Results

| LOD | File | Tris | Bytes | Budget | SHA-256 | Gate A | Gate B |
|---|---|---:|---:|---:|---|---|---|
| LOD0 | `prod_scene_matcha_v01.glb` | 9,724 | 1,405,808 | 2,097,152 | `1da241377bdb0af3d226d082907484bc7e0752006d6189ab74e5622a794a35fb` | PASS (<=18k / <=2.0MB) | PASS (`errors=0`) |
| LOD1 | `prod_scene_matcha_v01_lod1.glb` | 4,540 | 261,440 | 819,200 | `0e42c3480e25dd668c9d506a32c8fe7bae0820e8b46896a232550bf14efb8ea7` | PASS (<=8k / <=800KB) | PASS (`errors=0`) |
| LOD2 | `prod_scene_matcha_v01_lod2.glb` | 776 | 51,808 | 184,320 | `791e9ea51b3228976a7d8d59f4e0f392b499b1d67010eb58baaafb96a84cf05e` | PASS (<=3.5k / <=180KB, pure 50g pouch only) | PASS (`errors=0`) |
| Poster | `poster1600.png` | — | 67,977 | 92,160 | — | PASS (66.4 KB <= 90 KB) | — |

### Gate C (Dual-Framework Real WebGL2 Measurement)
- **Three.js `GLTFLoader` + `DRACOLoader`**:
  - LOD0 `loadMs`: `345.3 ms`
  - LOD2 `loadMs`: `52.2 ms`, `bbox.min = [-0.0340, 0, -0.0090]`, `bbox.max = [0.0340, 0.1060, 0.0090]` (`bbox.min.y = 0`, crisp & crumbs stripped)
  - SwiftShader CPU WebGL2 measured FPS: `4.0 fps`
- **React Three Fiber `useGLTF`**:
  - `ok: true`, `loadMs: 417.6 ms`, `nodes: 27`, `0` model load errors

## 2. Visual & Physics Audits
- **Pure Warm Studio & Food Safety**:
  - `food_bleed_pixels = 0` across all 6 rendered angles & keyframes
  - `pureBlackPct = 0.00%` across all 6 rendered angles & keyframes
  - `metalness = 0`, organic crisp `roughness: 0.78–0.88` with embedded roasted almonds/pistachios/peanuts
- **Single C1 Snap Animation (`clip_crisp_snap`, 320ms, `LINEAR`, `0 Errors`)**:
  - `<= 6` rigid crumbs settling cleanly on ground (`0 / 80 / 180 / 320 ms` storyboard verified)
  - No C2/C3 clips
  - Direct crisp touch + 1 `>=44px` keyboard fallback button + `?sv_motion=off` `0ms` snap in `_trial/driver_patch/SVDriver.raycast-patch.js`
  - Hotspots: `HS_MATC_01` (50g mini pouch), `HS_MATC_02` (crisp snap cross-section)

## 3. Token Ledger (`U1_run_matcha_vp`)
- **Approved Cap**: `40,000`
- **Estimated Spent**: `~31,500` (1K pouch tex + organic crisp GLB + Draco + Gate A/B/C + Playwright renders + snap storyboard + Raycaster patch)
- **Remaining**: `~8,500` (`ZERO overrun`)
