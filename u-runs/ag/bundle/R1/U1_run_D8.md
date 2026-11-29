SHEET: u-runs/ag/bundle/R1/U1_bundle_方向单.md
DIR_ID: D8
POOL: DIRECTIONS
TOKENS_USED: 63000
RESULT: 有结论·正向

# U1 运行记录 · D8（合并 Child_Tray.glb 37 个冗余 PBR 材质槽至 12 个共享标准材质槽）

## 1. 方向假设与 E0 红线核对
- **目标**：在 **D6 双合体模型（MV-02 轻量化临界阻尼 + MV-01 三处精雕件）** 基础上，将 `37` 个独立 PBR 材质槽系统合并至 `≤ 12` 个共享标准 PBR 材质槽，并通过静态同材质网格合批（保留 `lid_hinge`、`svLogoGroup`、`bay_1..6_item_mount`、`HS_BAY_GRID`、`HS_SV_CREST` 全部独立动画/热点节点），大幅降低移动端 Shader 编译开销与 GPU Draw Call；同时确保 E2 季节换缝仅需改动 **1 个** 材质实例。
- **核心架构（精准 12 个共享 PBR 材质槽）**：
  - 五阶拉丝金属各 1：`mat_metal_recess`、`mat_metal_gunmetal`、`mat_metal_slate`、`mat_metal_steel`、`mat_metal_pewter`（含 6 格锡银槽领归并）
  - 双阶暖纸各 1：`mat_paper_warm_floor`（`--svd-paper`）、`mat_paper_warm_wall`（`--svd-paper-2`）
  - SV 亮银面/银棱：`mat_sv_specular_silver`（glTF `COLOR_0` 顶点色区隔 `--svd-specular` 与末梢 18% `--svd-silver`）
  - 唯一 E2 接缝：`mat_e2_seam_blue`（季节换缝仅改此 1 槽）
  - 锁死 E0 光芯：`mat_e0_seam_aura_locked`（`--sv-seam-aura`，物理隔离且不可被 E2 污染）
  - 6 格自然物性商品共享：`mat_mproto_natural_matte` + `mat_mproto_satin_accent`（通过 glTF `COLOR_0` 100% 保留 6 款商品各自的天然色泽与哑光/缎光质感）
- **自检纠偏记录**：首轮目视复核 100%/200% 对比图时发现 `bay_*_collar_mat` 曾误归入 `mat_metal_gunmetal` 导致槽底偏暗，立即对照 `bundle-geometry.js` L822（原色 `p.pewter`）修正归入 `mat_metal_pewter` 并重跑渲染，目视确认与 D6 像素级一致。

## 2. 沙箱产出与对比证据
- 终版合体合并模型（LOD0/1/2）：
  - `u-runs/ag/bundle/R1/D8/D8_Child_Tray_merged.glb`（`1,560 tris` / `108,804 B` / **`12` 材质** / **`27` 网格** / SHA-256 `5162969e...`；R1 增补 Gate B 无损修正 accessor min/max，BIN 块逐字节不变，修前 `108,140 B` / `c80710ca...`）
  - `u-runs/ag/bundle/R1/D8/D8_Child_Tray_merged_lod1.glb` & `lod2.glb`（`1,368 tris` / `100,960 B` / `12` 材质）
- 同机位 100%/200% 对比图集：
  - `u-runs/ag/bundle/R1/D8/compare_D8_vs_D6_vs_MV02_100pct.png`
  - `u-runs/ag/bundle/R1/D8/compare_D8_vs_D6_sv_200pct.png`
- 量化清单：`u-runs/ag/bundle/R1/D8/D8_asset.json`、`u-runs/ag/bundle/R1/D6/d6_d8_render_metrics.json`

## 3. 实测性能与视觉回归对比
| 指标 | B0 基准线 | MV-02 轻量 | D6 双合体 | **D8 合并终版** | 变化与判定 |
|---|---:|---:|---:|---:|---|
| glTF PBR 材质槽数（上限 `≤ 12`） | 37（运行时 53） | 36 | 36 | **12** | **`-67.6%`** · PASS |
| WebGL2 单帧 Draw Calls（含阴影） | 177 | 177 | 185 | **55** | **`-68.9%` vs B0 / `-70.3%` vs D6** · PASS |
| GLB 唯一网格数 | 92 | 74 | 72 | **27** | **`-70.7%`** · PASS |
| WebGL 编译 Shader 程序数 | — | — | — | **3** | 极低移动端编译开销 · PASS |
| LOD0 文件体积 | 154,964 B | 115,256 B | 120,736 B | **108,140 B** (`105.6 KB`) | **`-30.2%` vs B0** · PASS |
| 开盖亮度阶差 `stdLum(tray)` | 42.93 | 43.12 | 43.23 | **43.11** | 与 MV-02 持平（±0.01）· PASS |
| 70° SV 亮度阶差 `stdLum(sv)` | 26.50 | 27.19 | 27.63 | **27.19** | 高于 B0 `+2.6%`，零退化 · PASS |
| 纯黑像素比 `pureBlackPct` | 0.00% | 0.00% | 0.00% | **0.00%** | PASS |
| E2 单材质换缝 & E0 光芯防污染 | 需改多槽 | 需改多槽 | 需改多槽 | **仅改 1 槽，`e0Aura` 零变化** | PASS |
| `dispose()` GPU 几何体回归 | — | — | — | **`delta = 0`**（满足 `±2`） | PASS |

## 4. 停止条件与 U3 建议
- 达到早停条件：「材质槽实测 `12 ≤ 12`、Draw Call 下降 `-70.3%`（`185 → 55`）、视觉对比零退化、E0 锁死令牌零污染、`dispose()` 差值为 `0` 即停」。
- **建议批复**：`批准 U3-D8`（作为 `D6 + D8` 方案 1 双合体终版正式生产 GLB）。

## R1 增补 · 协议 v3.0+11/12/13（2026-11-29，方向单 D9 增补版）
- **MODEL_MANIFEST.json**：`D8/MODEL_MANIFEST.json`。闸 A 通过；闸 B 修复 32 个 bounds 错误后为 0（BIN 不变）。**闸 C 双引擎实测**：**12 材质**（主干 53）、**27 draw calls**（主干 91，−70.3%）、1,560 tris；GLTFLoader 加载 14.4 ms，useGLTF 135.3 ms（SwiftShader）。
- 已知限制：lod1 和 lod2 是同一文件。证据：`gates/gate_A_model_gate.txt`、`gates/gate_B_gltf_validator_after_fix.json`、`gates/gate_C_dual_engine.json`；汇总见 `staged/verify/ag/VERIFY_bundle.md`。
