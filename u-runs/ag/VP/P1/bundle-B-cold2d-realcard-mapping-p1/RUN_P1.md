# RUN_P1 · Bundle 序列 B（L3r2-B · L5@v02+）唯一实体源模型扩容 + S0 Cold 2D 真实商品卡片映射

- **REQUEST_ID:** `bundle-B-cold2d-realcard-mapping-p1`
- **BRANCH:** `ag-u/bundle-B-cold2d-realcard-mapping-p1`
- **SANDBOX:** `u-runs/ag/VP/P1/bundle-B-cold2d-realcard-mapping-p1/_trial/`
- **APPROVAL:** `requests/P1/bundle-B-cold2d-realcard-mapping-p1.approval.md`（`APPROVED_BY: user`，2026-12-03）
- **REQUEST_SHA256 (body / full):** `fa3299f72f9a0aaac3e80d72f2e8a55f62f074d888264bf24adacdf4d7693607` / `fa1597bb…`（详见 `delivery/ag-bundle-B-p1v1p2-requests/HASH_LEDGER.md`）
- **CAP 封顶 / 口径:** `2,240,000 CAP`（AB 共享池非叠加列支；未触碰主干、L5@v01/v02、原 `.request.md`、`checkout*`、`protected-data.json`、线上 `workers/`）
- **STATUS:** `READY_FOR_V1_STACK_AND_L4_REVIEW`（严禁在 `L4_RESULT: PASS` 前清理 `_trial/` 或合入 `main`）

---

## 1. 唯一实体源模型（`Child_Tray_B`）全档实测与哈希

建筑结构：单一实体源模型 `Child_Tray_B` + 唯一模型的 2D 映射；`Bundle_MOTHER.glb` 维持 `732 B / 0 tris / 0 mats` 不可见 §0 技术根不变。全档均由确定性脚本 [`_trial/build/build_child_tray_b.mjs`](_trial/build/build_child_tray_b.mjs) 生成（二次重跑 SHA-256 逐字节一致）。

| 档位 | 文件 | 三角面数（预算） | 体积 B（预算） | PBR 材质槽（<=12） | SHA-256 | 接触底影 |
|---|---|---|---|---:|---|---|
| **LOD0** | `model/lod0/Child_Tray_B.glb` | **9,533**（8k–15k） | **436,964**（<=2,621,440） | **11** | `20a3ad113e9d833d1872565f35126d4ce53e7a5c2450f01f021ef5b6a5827e41` | 运行时 `T2-A`（512² PCF） |
| **LOD1** | `model/lod1/Child_Tray_B_lod1.glb` | **1,678**（<=4k） | **110,356**（<=819,200） | **11** | `8bbc601e173a96de0735d9a5c362abe68a86eaa6b19e5732597ffda8bb150735` | 烘焙 `T2-B`（`shadowMap=false`） |
| **LOD2** | `model/lod2/Child_Tray_B_lod2.glb` | **808**（<=1.5k） | **49,360**（<=307,200） | **10** | `034c3cf5ccff6778c33c3681a11470955d9701c2f86c088fa721030a54785c1c` | 烘焙 `T2-B`（`r1` 降级） |

- **几何与材质要点**：45° 外倒角 + 盖身 45° 斜接 V 槽缝、五阶各向异性拉丝枪灰（`KHR_materials_anisotropy 0.55` + 512²/256² 拉丝法线，`Roughness 0.38 -> 0.24`）、无底座折纸 `SV Crest`（仅 S-V 断裂缝 `KHR_materials_emissive_strength` 内敛蓝光）、暖棉纸内衬与 `01–06` 0.45 mm 压印。
- **物理净空实测**（射线法，见 `_trial/gates/gate_c_dual_engine.json`）：`bay_1..6` 全部实测 `80.00 × 86.00 × 28.50 mm`（`safetyMargin = 2.0 mm`、`safeItemEnvelope = 76×82×26.5 mm`、`bakedDummyMeshes = 0`、`bbox.min.y = 0.0`）。
- **冻结锚点 + M-S 预埋**：`HS_BAY_GRID`（`bay_1..6` + `bay_N_item_mount`）、`HS_SV_CREST`、`SVFX_seam_seal`、`lid_hinge`（0 动画剪辑，SFX-3 严控）；新增非视觉锚点 `SVFX_ms_dock`（`llmCallsCount = 0`）。
- **同步清单与 Profile 沙箱副本**：`_trial/model/lod{0,1,2}/MODEL_MANIFEST.json`、`_trial/model/SHA256SUMS.txt`、`_trial/profile/bundle-tray-b.json`（已同步刷新 `model_sha256`、`lod_sha256` 与统一 `camera_frame`）。

---

## 2. 三层技术闸（Gate A / B / C）实证

| 技术闸 | 工具 / 口径 | 实测结果 | 证据文件 |
|---|---|---|---|
| **Gate A** | 原版未改 `scripts/model_gate.py`（临时本地镜像 worktree，跑完即删不推送） | **`OK: model-gate passed` · `EXIT=0`** | `_trial/gates/gate_a_model_gate.txt` |
| **Gate B** | 官方 Khronos `gltf-validator 2.0.0-dev.3.10` | **LOD0/1/2 全档 `0 Errors / 0 Warnings / 0 Infos / 0 Hints`** | `_trial/gates/gate_b_validator.json` |
| **Gate C (three.js)** | `three@0.187` `GLTFLoader`（6 次新上下文实测） | LOD0 首载 `67.3 ms` / 热中位 `56.5 ms` / max parse `40.3 ms`（**< 1,500 ms**）；LOD1 `48.3 ms`；LOD2 `43.5 ms`；全部锚点/净空/`minY>=0` PASS | `_trial/gates/gate_c_dual_engine.json` |
| **Gate C (R3F)** | `@react-three/fiber@8` + `@react-three/drei@9` `useGLTF`（每档 3 次） | LOD0 `198–219 ms` / LOD1 `182–211 ms` / LOD2 `187–209 ms`；三角面数与锚点 100% 对齐 | `_trial/gates/gate_c_dual_engine.json` |

---

## 3. 光学纯净度与 S0 Cold 2D 真实商品卡片映射实证

- **4000K 空托盘无损 WebP 底座**（同源 `tray_view` + `headroom 0.2` -> `4:3`）：
  - Desktop `1600×1200`：`105,844 B`（`_trial/cold2d/SV_COLD_B_4000K_empty_tray_6bay_desktop.webp`）
  - Mobile `800×600`：`31,910 B`（`_trial/cold2d/SV_COLD_B_4000K_empty_tray_6bay_mobile.webp`）
- **光学硬门槛实测**（`_trial/gates/optical_metrics.json`）：

| 端 | `borderAlphaMax` | `DeltaE2000` (trayMean / trayP95, <=2.0) | `W/C` (>=2.51) | `pureBlackPct` (=0%) | `food_zone_blue_bleed` (=0%) | 结论 |
|---|---:|---|---:|---:|---:|---|
| Desktop 1600×1200 | **0** | **0.0501 / 0.4754** | **7.982 (S3) / 7.983 (Cold)** | **0.00%** | **0.00%**（0 / 175,490 px） | **PASS** |
| Mobile 800×600 | **0** | **0.0496 / 0.4754** | **8.000 (S3) / 8.000 (Cold)** | **0.00%** | **0.00%**（0 / 25,673 px） | **PASS** |

- **S0 交互与业务适配实测**（Playwright，`_trial/gates/p1_cold2d_verify.json`）：
  - **S0 零开销**：Desktop `1280×800` 与 Mobile `375×812` 均实测 `WebGL = 0`、`.glb 请求 = 0`、`CLS = 0`、`scrollWidth === innerWidth`（`1280` / `375`）、`pageErrors = 0`、`llmCallsCount === 0`。
  - **热区与无障碍**：6 槽 `getBoundingClientRect()` 双端全部 `>= 44×44 px`（Desktop 最小 `180.1×73.9 px`，Mobile 最小 `80.8×44.0 px`），全部 6 槽中心 `elementFromPoint()` 100% 命中对应槽位；`3×2` 方向键 + `Home / End / Enter / Escape` 实测 `[1, 4, 3, 5, 2]` + Bay 3 激活 + `sv:cold2d:escape` 全部通过。
  - **CatalogFeedAdapter 实时消费**：45 SKU 种子载入；5–9 月高温防化 `P3-03 -> P3-06` 自动替换（`swappedFromSku: "P3-03"`）；`/en-ca/` 市场隔离（`pool_1..3` 计数 `0`，仅保留 `pool_4/5`）；动态盲插 `registerDynamicItems([DYN-99])` 零发版实时上屏；Bay 6 `T3-A -> T3-B` 交互态切换通过。
  - **首页 6 槽修复沙箱补丁**：`_trial/showcase/home-core-showcase.html` + `home-core-showcase.patch` 补齐 `b1..b6`、`data-slot-index="0..5"`、`bundle_product_1..6` schema 及 Cold 2D 挂载点（静检 `innerHTML = 0`、`STRICT_HEX` 0 违规、写死价格 `0`、品牌词 `translate="no" class="notranslate"`）。

---

## 4. 视觉证据清单（`_trial/evidence/`）

- `p1_s0_desktop_1280x800.png` — Desktop S0 Cold 2D 真实商品卡片透视映射
- `p1_s0_mobile_375x812.png` — Mobile 375×812 S0 Cold 2D 实测
- `p1_cold4000K_vs_s34100K_compare.png` — Cold 4000K 底座（叠暖纸）vs S3 4100K 3D 同机位并排对比
- `p1_s0_warm_season_swap.png` — 5–9 月高温期 `P3-03 -> P3-06` 自动替换实测
- `p1_s0_en_ca_isolated.png` — `/en-ca/` 非食饮隔离实测
- `p1_lod0_crest_closeup.png` / `p1_lod0_closed_tray.png` — LOD0 45° 倒角、五阶拉丝枪灰与折纸 SV Crest 蓝缝特写

---

## 5. 失败与异常诚实记录（Honest Caveat Ledger）

1. **Gate C 初跑 SwiftShader GPU 队列污染**：初版 harness 在创建 `WebGLRenderer + PMREMGenerator` 之后才计时 `fetch()`，导致 SwiftShader 软件编译阻塞主进程出现 3,080–4,832 ms 偶发卡顿；独立网络诊断确认本地取数实为 5–11 ms，调整为先计时 `fetch + GLTFLoader.parse` 再建 WebGL 并单列 `firstFrameMs` 后全档稳定 `38–67 ms`（历史污染说明已保留在 `gate_c_dual_engine.json`）。
2. **无头 SwiftShader 帧率下限**：云端容器无硬件 GPU，SwiftShader 软件光栅化下 2 秒旋转压测为 LOD0 `2.4 fps` / LOD1 `20.6 fps` / LOD2 `26.6 fps`，仅作软件下限记录，不宣称真机帧率。
3. **移动端 `tray_view` 构图统一**：原 `motherRig` 移动预设 `[0.38,0.34,0.43] fov 38` 在 375px 下托盘仅占 48% 宽度；统一采用与桌面一致的 `[0.33,0.30,0.37] fov 34`（保留 LOD1 + `T2-B` `shadowMap=false`）并配合 `.sv-c2d__cell` `min-width/height: 44px`，同步写入 `profile/bundle-tray-b.json` 的 `camera_frame`，保证双端 44px 触控且 Cold 2D ↔ S3 1:1 对齐。
4. **`food_zone_blue_bleed` 掩码修正**：初版脚本直接取 `floor` 四边形掩码，把 3/4 视角下遮挡在槽底前缘的金属前壁算入导致误报 10.5%；修正为可见槽口 `rim_mask` 与 `floor_mask & rim_mask` 后实测 `0 / 175,490 px`（Desktop）与 `0 / 25,673 px`（Mobile）。
5. **WebP 编码选择**：有损 `q90` 因 YUV 4:2:0 采样导致 `DeltaE2000` p95 升至 `2.11–2.88`；切换无损 WebP 后 `DeltaE2000` 降至 `0.05 / 0.48`，体积仅 `105.8 KB`（桌面）/ `31.9 KB`（移动）。
