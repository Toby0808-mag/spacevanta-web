# MV-02 精细度实跑报告（P2 · 临界阻尼 `ζ=1.0` + 材质减负 `≤ 12` 槽 + 全局驱动收口预览）

- **申请单：** `requests/P2/mto-mv-02.request.md`（Gemini `VERDICT: PASS`，用户 `.approval.md` 同步签发）
- **试验隔离路径：** `u-runs/ag/VP/P2/mto-mv-02/_trial/`（含 `_trial/sv-driver/MtoGlobalDriver.js`，零触碰 `public/sv-bundle/`）
- **CAP 消耗：** `52,600 / 75,000`（`model` 档 `POOL_FOLLOWUP`，与 MV-01 合计 `111,000 ≤ 150,000`）

## 1. 核心改进与实测证据
1. **临界阻尼（`zeta = 1.0`，零过冲抖动）**：`criticallyDampedStep(tNorm, 6.4)` 完整覆盖 `clip_track_morph (320ms)`、`clip_sat_arc_swap (320ms)`、`clip_layer_part (260ms)`、`clip_folio_unfold (320ms)`、`clip_submit_in_place_ack (420ms)`，`?sv_motion=off` 下 `0ms` 直出。
2. **材质槽减负**：全部生态主体 `.glb` 共享 PBR 材质槽严格压减至 **`4` 槽（`≪ 12` 槽上限）**，显著减少着色器变体与首帧编译耗时。
3. **三层闸 A/B/C（9 个 `.glb` 全数通过）**：`pureBlackPct = 0.00%`，`V-P6` 连续 5 轮 `dispose()` 几何体漂移 `0 ≤ ±2`。

| 文件名 | 三角面数 | 体积 | 材质槽 | GLTFLoader | useGLTF | 首帧渲染 | 帧率 | PureBlack | 结果 |
|---|---|---|---|---|---|---|---|---|---|
| `SV_MP_MTO_BLOCK_v01_mv02.glb` | 708 | 37080 B | 4 | 5.9 ms | 46.9 ms | 12.6 ms | 60 fps | 0% | **PASS** |
| `SV_MP_MTO_BLOCK_v01_mv02_lod1.glb` | 452 | 29388 B | 4 | 7.4 ms | 51.3 ms | 13.3 ms | 60 fps | 0% | **PASS** |
| `SV_MP_MTO_BLOCK_v01_mv02_lod2.glb` | 340 | 25948 B | 4 | 15.5 ms | 47.6 ms | 8 ms | 60 fps | 0% | **PASS** |
| `SV_MP_MTO_PRISM_v01_mv02.glb` | 876 | 34188 B | 4 | 7.5 ms | 45.9 ms | 8.8 ms | 60 fps | 0% | **PASS** |
| `SV_MP_MTO_PRISM_v01_mv02_lod1.glb` | 492 | 22652 B | 4 | 6.8 ms | 43.8 ms | 11.2 ms | 60 fps | 0% | **PASS** |
| `SV_MP_MTO_PRISM_v01_mv02_lod2.glb` | 252 | 15588 B | 4 | 4.8 ms | 46.8 ms | 10.2 ms | 60 fps | 0% | **PASS** |
| `SV_MP_MTO_FOLIO_v01_mv02.glb` | 164 | 14412 B | 4 | 5.3 ms | 45.4 ms | 11.1 ms | 60 fps | 0% | **PASS** |
| `SV_MP_MTO_FOLIO_v01_mv02_lod1.glb` | 140 | 13720 B | 4 | 7.5 ms | 45 ms | 11.6 ms | 60 fps | 0% | **PASS** |
| `SV_MP_MTO_FOLIO_v01_mv02_lod2.glb` | 108 | 12760 B | 4 | 6.3 ms | 48.6 ms | 12.4 ms | 60 fps | 0% | **PASS** |
