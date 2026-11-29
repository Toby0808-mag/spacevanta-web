SHEET: u-runs/ag/bundle/R1/U1_bundle_方向单.md
DIR_ID: D6
POOL: DIRECTIONS
TOKENS_USED: 64000
RESULT: 有结论·正向

# U1 运行记录 · D6（方案 1 双合体：MV-02 轻量化临界阻尼母本 + MV-01 三处精雕嫁接）

## 1. 方向假设与 E0 红线核对
- **母本与嫁接方案**：严格以优胜母本 `MV-02`（索引顶点压缩、glTF 网格去重、16 段轻量化圆柱、$\omega=6.5$ 临界阻尼零过冲四轨 `380/260/300/210ms`）为骨架，定向嫁接 `MV-01` 三处工业精雕件与五阶粗糙度阶梯：
  1. 后轴 **三段式锡银铰链轴节**（`[-0.088, 0, +0.088]`，16 段平滑圆柱，200% 微距零折棱）；
  2. 盒身前缘 **腰线暗槽**（`--sv-metal-recess`，`y = 0.0318m`）；
  3. 盒盖三侧 **亮钢折光棱**（`y = 0.00575m < 0.0062m` SV 标志底面，物理零穿模；粗糙度微调至 `0.35`、宽度 `3.0mm` 以抑制 70° 掠射锯齿闪烁）。
- **E0 红线守卫**：`PALETTE metal 216–225°`、`W/C ≥ 1.60`、`pureBlackPct = 0.00%`、无底座 `SV 78.0 × 72.0 × 4.00 mm`（`logoLocalY = +0.0062m`, `localBboxMinY = 0`, `hasPlinth = false`）、`r_target = r2`（零 r3 溢光）、总三角面数 `1,560 ≤ 1,700`。

## 2. 沙箱产出与同机位对比证据
- 合体模型（LOD0/1/2）：
  - `u-runs/ag/bundle/R1/D6/D6_Child_Tray_hybrid.glb`（`1,560 tris` / `122,004 B` / SHA-256 `0d694000...`；R1 增补 Gate B 无损修正 accessor min/max，BIN 块逐字节不变，修前 `120,736 B` / `f5f951d3...`）
  - `u-runs/ag/bundle/R1/D6/D6_Child_Tray_hybrid_lod1.glb` & `lod2.glb`（`1,368 tris` / `114,740 B`）
- 对比图集：
  - `u-runs/ag/bundle/R1/D6/compare_D6_tray_100pct.png`（B0 vs MV-01 vs MV-02 vs D6 100% 开盖 72°）
  - `u-runs/ag/bundle/R1/D6/compare_D6_sv_70deg_200pct.png`（70° SV 特写 200% 微距对比）
  - `u-runs/ag/bundle/R1/D6/compare_D6_hinge_16seg_200pct.png`（16 段圆柱铰链轴节 200% 微距无折棱验证）
- 实机高 DPI 验真工具：`u-runs/ag/bundle/R1/D6/hidpi_real_device_verify.html`（内置 `UNMASKED_RENDERER_WEBGL` 物理 GPU 识别 + 8 帧微摆防闪烁量化计 + 一键导出 PNG）
- 量化日志：`u-runs/ag/bundle/R1/D6/D6_asset.json`、`u-runs/ag/bundle/R1/D6/d6_d8_render_metrics.json`

## 3. 核心量化对比（DPR 2x 1600×1200 & DPR 3x 2400×1800）
| 指标 | B0 基准线 | MV-01 精雕 | MV-02 轻量 | **D6 双合体** | 门禁判定 |
|---|---:|---:|---:|---:|---|
| LOD0 三角面数（上限 `≤ 1,700`） | 1,680 | 2,004 | 1,320 | **1,560** | PASS |
| LOD0 GLB 体积 | 154,964 B | 169,672 B | 115,256 B | **120,736 B** (`-22.1%` vs B0) | PASS |
| 开盖五阶亮度分离 `stdLum(tray)` | 42.93 | 43.22 | 43.12 | **43.23** | PASS |
| 70° SV 特写亮度分离 `stdLum(sv)` | 26.50 | 27.86 | 27.19 | **27.63** (`+4.3%` vs B0) | PASS |
| 纯黑像素比 `pureBlackPct` | 0.00% | 0.00% | 0.00% | **0.00%** | PASS |
| 70° SV 8 帧微摆尖峰闪烁（DPR 2x MSAA） | 0.1019% | 0.1019% | 0.1020% | **0.1019%** (`< 0.25%`) | PASS（软渲染 MSAA） |
| 70° SV 8 帧微摆尖峰闪烁（DPR 3x 2400×1800） | — | — | — | **0.1187%** (`< 0.25%`) | PASS（软渲染 MSAA） |
| 16 段圆柱铰链 200% 微距 | 24 段 | 20 段 | 16 段 | **16 段平滑无折棱** | PASS |

## 4. 硬件边界如实声明（高 DPI 真机物理 GPU 复核项）
- **如实披露**：当前 Antigravity 云端 Linux 沙箱无物理显卡设备（`/dev/dri` 缺失），上述 DPR 2x（1600×1200）与 DPR 3x（2400×1800）WebGL2 MSAA 8 帧微摆验真均运行于 `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))`，**非物理硬件 GPU 真机屏幕**。
- **闭环补齐路径（双轨可选）**：
  1. **用户一键自测**：直接在 Retina / HiDPI 本地浏览器打开 `u-runs/ag/bundle/R1/D6/hidpi_real_device_verify.html`，点击 `Run 8-Frame Anti-Flicker Micro-Orbit` 即可实时核验 `isHardwareGpu: true`；
  2. **Cursor 真机接管**：已按总协议 v3.0 写入窄范围 `track/TRACK_bundle_U1_R1_D6_hidpi.md`（`STATUS: HANDOVER`，仅限 `u-runs/cu/bundle/R1/D6_hidpi_gpu/`，上限 `20k` 走 `POOL_FOLLOWUP`），可供本地硬件 GPU 环境补拍真机截图。

## 5. U3 建议
- **建议批复**：`批准 U3-D6（合体几何与阻尼架构）`，并与 `U3-D8` 合并材质终版联合在真实物理高 DPI 屏完成最终目视签收后合入。

## R1 增补 · 协议 v3.0+11/12/13（2026-11-29，方向单 D9 增补版）
- **MODEL_MANIFEST.json**：`D6/MODEL_MANIFEST.json`。闸 A 通过；闸 B 修复 42 个 accessor bounds 错误后为 0；闸 C 双引擎运行时 **1,560 tris / 36 材质 / 92 draw calls**。
- 已知限制：lod1 和 lod2 是同一文件（未单独减面）。
- **高 DPI 真机 70° SV 无闪烁验证：仍未完成。** 云端只有 SwiftShader，结论待真机签收（`D6/hidpi_real_device_verify.html` + `track/TRACK_bundle_U1_R1_D6_hidpi.md` HANDOVER）。U3 建议附带条件批复。证据：`gates/gate_A_model_gate.txt`、`gates/gate_B_gltf_validator_after_fix.json`、`gates/gate_C_dual_engine.json`；汇总见 `staged/verify/ag/VERIFY_bundle.md`。
