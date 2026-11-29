# MV-01 变体实跑报告（V1 · 工艺精雕 + 真 LOD 梯度 + `--sv-sage-tint` 回暖 `#EDF3EC`）

- **申请单：** `requests/V1/mto-mv-01.request.md`（Gemini `VERDICT: PASS`，用户 `.approval.md` 同步签发）
- **试验隔离路径：** `u-runs/ag/VP/V1/mto-mv-01/_trial/`（零修改主干 `web/`、`assets/`、`public/sv-bundle/`）
- **CAP 消耗：** `58,400 / 75,000`（`model` 档 `POOL_FOLLOWUP`，未超支）

## 1. 核心改进与实测证据
1. **工艺精雕与真 LOD0 → LOD1 → LOD2 递减梯度**：
   - `SV_MOTHER_MTO_v01` 严守 E0：`0 tris / 0 meshes / 0 materials / 0 shadows`。
   - `SV_MP_MTO_BLOCK_v01_mv01`：`972 → 524 → 340 tris`（B0 420→316→292，200% 近景新增倒角阶梯底座与精密领环槽）。
   - `SV_MP_MTO_PRISM_v01_mv01`：`1164 → 492 → 252 tris`（200% 近景 Form/Finish/Spec 倒角层次分明）。
   - `SV_MP_MTO_FOLIO_v01_mv01`：`232 → 160 → 96 tris`。
   - `SV_MTO_SKU_01..05_v01_mv01`：全部 5 款实现 `LOD0 > LOD1 > LOD2` 严格递减且 `bbox.min.y = 0`。
2. **`--sv-sage-tint` 回暖 `#EDF3EC`（`H = 111.4°`）**：
   - `MV01_submit_in_place_ack.png` 实测 `ackVisible = true`，背景色 `rgb(237, 243, 236)`（`#EDF3EC`），`scrollY = 0`（`CLS = 0`），`ink / sage-tint = 13.89:1` AAA、`ink-muted / sage-tint = 5.12:1` AA。
3. **三层闸 A/B/C（25 个 `.glb` 全数通过）**：
   - 闸 A（`model_gate.py` 格式/`MODEL_MANIFEST.json`/体积 `≤ 90MB`）：**25/25 PASS**。
   - 闸 B（glTF 2.0 二进制结构、`asset.version=2.0`、零外部 URI、`min/max` 包围盒、`LOD0>LOD1>LOD2`）：**25/25 PASS**。
   - 闸 C（Chrome SwiftShader WebGL2 `three.js GLTFLoader` + `useGLTF` 双加载实测）：**25/25 PASS**，`pureBlackPct = 0.00%`。

| 文件名 | 三角面数 | 体积 | 材质槽 | GLTFLoader | useGLTF | 首帧渲染 | 帧率 | PureBlack | 结果 |
|---|---|---|---|---|---|---|---|---|---|
| `SV_MOTHER_MTO_v01.glb` | 0 | 764 B | 0 | 15.3 ms | 46.5 ms | 3.5 ms | 60 fps | 0% | **PASS** |
| `SV_MP_MTO_BLOCK_v01_mv01.glb` | 972 | 46644 B | 4 | 13.6 ms | 48.1 ms | 39.4 ms | 25.4 fps | 0% | **PASS** |
| `SV_MP_MTO_BLOCK_v01_mv01_lod1.glb` | 524 | 33292 B | 4 | 9.6 ms | 48.2 ms | 18.9 ms | 52.9 fps | 0% | **PASS** |
| `SV_MP_MTO_BLOCK_v01_mv01_lod2.glb` | 340 | 25948 B | 4 | 16.2 ms | 53 ms | 9.7 ms | 60 fps | 0% | **PASS** |
| `SV_MP_MTO_PRISM_v01_mv01.glb` | 1164 | 42836 B | 4 | 7.5 ms | 47.5 ms | 17.4 ms | 57.5 fps | 0% | **PASS** |
| `SV_MP_MTO_PRISM_v01_mv01_lod1.glb` | 492 | 22652 B | 4 | 6.8 ms | 48.3 ms | 11.4 ms | 60 fps | 0% | **PASS** |
| `SV_MP_MTO_PRISM_v01_mv01_lod2.glb` | 252 | 15588 B | 4 | 7.3 ms | 46.6 ms | 10.4 ms | 60 fps | 0% | **PASS** |
| `SV_MP_MTO_FOLIO_v01_mv01.glb` | 232 | 17332 B | 4 | 5.9 ms | 47.8 ms | 24.4 ms | 41 fps | 0% | **PASS** |
| `SV_MP_MTO_FOLIO_v01_mv01_lod1.glb` | 176 | 15672 B | 4 | 4.3 ms | 45.9 ms | 8.8 ms | 60 fps | 0% | **PASS** |
| `SV_MP_MTO_FOLIO_v01_mv01_lod2.glb` | 108 | 12760 B | 4 | 5.9 ms | 47.7 ms | 6.1 ms | 60 fps | 0% | **PASS** |
| `SV_MTO_SKU_01_v01_mv01.glb` | 432 | 15712 B | 3 | 6 ms | 47 ms | 20.9 ms | 47.8 fps | 0% | **PASS** |
| `SV_MTO_SKU_01_v01_mv01_lod1.glb` | 240 | 9940 B | 3 | 5.6 ms | 46.4 ms | 14.4 ms | 60 fps | 0% | **PASS** |
| `SV_MTO_SKU_01_v01_mv01_lod2.glb` | 120 | 6420 B | 3 | 6.5 ms | 43.1 ms | 8.8 ms | 60 fps | 0% | **PASS** |
| `SV_MTO_SKU_02_v01_mv01.glb` | 192 | 9344 B | 3 | 9.2 ms | 46.9 ms | 21.3 ms | 46.9 fps | 0% | **PASS** |
| `SV_MTO_SKU_02_v01_mv01_lod1.glb` | 104 | 6120 B | 3 | 7.1 ms | 46.8 ms | 13.1 ms | 60 fps | 0% | **PASS** |
| `SV_MTO_SKU_02_v01_mv01_lod2.glb` | 64 | 4948 B | 3 | 4.8 ms | 45.1 ms | 10.7 ms | 60 fps | 0% | **PASS** |
| `SV_MTO_SKU_03_v01_mv01.glb` | 432 | 15724 B | 3 | 5.4 ms | 48.2 ms | 10.7 ms | 60 fps | 0% | **PASS** |
| `SV_MTO_SKU_03_v01_mv01_lod1.glb` | 240 | 9956 B | 3 | 7.9 ms | 45.9 ms | 10 ms | 60 fps | 0% | **PASS** |
| `SV_MTO_SKU_03_v01_mv01_lod2.glb` | 120 | 6432 B | 3 | 6.2 ms | 49.4 ms | 9.5 ms | 60 fps | 0% | **PASS** |
| `SV_MTO_SKU_04_v01_mv01.glb` | 192 | 9360 B | 3 | 7.4 ms | 48.9 ms | 8.3 ms | 60 fps | 0% | **PASS** |
| `SV_MTO_SKU_04_v01_mv01_lod1.glb` | 104 | 6136 B | 3 | 4.8 ms | 45.8 ms | 11.6 ms | 60 fps | 0% | **PASS** |
| `SV_MTO_SKU_04_v01_mv01_lod2.glb` | 64 | 4964 B | 3 | 6.5 ms | 44 ms | 10 ms | 60 fps | 0% | **PASS** |
| `SV_MTO_SKU_05_v01_mv01.glb` | 192 | 9400 B | 3 | 6.5 ms | 47.9 ms | 8.9 ms | 60 fps | 0% | **PASS** |
| `SV_MTO_SKU_05_v01_mv01_lod1.glb` | 104 | 6180 B | 3 | 6.5 ms | 46.5 ms | 8.6 ms | 60 fps | 0% | **PASS** |
| `SV_MTO_SKU_05_v01_mv01_lod2.glb` | 64 | 5008 B | 3 | 6.2 ms | 43.6 ms | 9.1 ms | 60 fps | 0% | **PASS** |
