# L4 复核提审总单 · Bundle 序列 B（`L3r2-B · L5@v02+`）P1 → V1 → P2 串行升级（交 Gemini L4 审裁）

- **提审编号 / 目标节点**：`bundle-B-p1-v1-p2-l4-review`（`sv-models/生态业务模型/bundle/B/V1/L4/对齐事项/`）
- **治理血缘（已并入 `main`）**：
  - `PR #96` (`ag/bundle-B-p1v1p2-requests`)、`PR #97` (`design/bundle-B-p1v1p2-reviews`)、`PR #98` (`gov/bundle-B-p1v1p2-approvals`)
  - **P1 核准单**：`requests/P1/bundle-B-cold2d-realcard-mapping-p1`（`APPROVED_BY: user`，CAP `2,240,000`，正文 SHA-256 `fa3299f72f9a0aaac3e80d72f2e8a55f62f074d888264bf24adacdf4d7693607` / 整文件 `fa1597bb97ebd99f54f06a67e5219caa1599559d6ee889e70272b0a73d53ab91`）
  - **V1 核准单**：`requests/V1/bundle-B-spatial-float-unified-authority-v1`（`APPROVED_BY: user`，CAP `3,360,000`，正文 SHA-256 `192751e2020f39495a726ad0638a6c25cb7f941b023c3271cfad015edfaf4b27` / 整文件 `c464df4b3a5470cdcdb7bfa25dc11b4536ea79264e421cf7f9f7ace3ca1f11e3`）
  - **P2 核准单**：`requests/P2/bundle-B-multidim-interactive-float-p2`（`APPROVED_BY: user`，CAP `3,360,000`，整文件 SHA-256 `054112fc2fc4695497a3a3de8a52010120a18936c1243488ea75e0f95f2a46f5`）
  - **总非叠加封顶**：`8,960,000 CAP`（AB 共享周池列支；详见同目录 `QUOTA_ACTUAL_P1_V1_P2.md`）
- **叠栈沙箱 PR 链（全部保持 `OPEN`，未获 `L4_RESULT: PASS` 前严禁合并或清理 `_trial/`）**：
  - **P1**：`PR #102` · `ag-u/bundle-B-cold2d-realcard-mapping-p1`（base: `main`，commit `2249b72`）
  - **V1**：`PR #106` · `ag-u/bundle-B-spatial-float-unified-authority-v1`（base: P1，commit `8e7ce67`）
  - **P2**：`PR #107` · `ag-u/bundle-B-multidim-interactive-float-p2`（base: V1，含本提审单最新提交）
- **架构总定调核查**：
  - 彻底废除「母模型 / 活跃子模型 / 沉睡子模型」视觉三分化，收口为 **「唯一实体源模型（`Child_Tray_B`）+ 唯一模型的 2D 映射」**；`Bundle_MOTHER.glb` 仅保留 `732 B / 0 tris / 0 mats` 不可见 §0 技术根。
  - 首页融合态（`single_pool`）、`/pages/bundles` 独立页（`cross_pool_plus_scene`）与未来智能模型嵌入态（`ms_embedded`）100% 共享同一套 3D 源模型视觉、4100K 暖棚光影与空间升维悬浮态，仅通过 `permissionScope` 隔离权限边界。
- **沙箱边界与合规核查**：
  - `git diff --name-only main...HEAD` 100% 隔离于 `u-runs/ag/VP/{P1,V1,P2}/.../_trial/` 与 `learning/antigravity/LEARNING_LOG.md`；对主干代码、原 `.request.md`、已冻结 `L5@v01/v02`、`checkout*`、`protected-data.json`、线上 `workers/` 与 `quota/LEDGER.md` **零触碰**。
  - 全部 3 个分支均通过 `STRICT_HEX=1 bash scripts/check_gates.sh`（`requests / model-gate / links / paths / round-gate` 全绿）。

---

## 一、Phase 1 · P1 唯一源模型扩容 + S0 Cold 2D 真实卡片映射验收表

> 详报：`u-runs/ag/VP/P1/bundle-B-cold2d-realcard-mapping-p1/RUN_P1.md`

### 1.1 `Child_Tray_B` 全档资产与原版 Gate A / B / C 实测

| 资产文件（P1 `_trial/model/`） | 档位 | 三角面数（预算） | 体积 B（预算） | PBR 材质（<=12） | SHA-256 | Gate A (`model_gate.py`) | Gate B (Khronos) | Gate C (`GLTFLoader` 热中位 / R3F `useGLTF`) |
|---|---|---:|---:|---:|---|---|---|---|
| `lod0/Child_Tray_B.glb` | `r2`（桌面共用） | **9,533**（8k–15k） | **436,964**（<=2.5 MB） | **11** | `20a3ad113e9d833d1872565f35126d4ce53e7a5c2450f01f021ef5b6a5827e41` | `EXIT=0` | `0E/0W/0I/0H` | **`56.5 ms`** (`<1500ms`) / `198–219 ms` |
| `lod1/Child_Tray_B_lod1.glb` | `r2`（移动 T2-B） | **1,678**（<=4k） | **110,356**（<=800 KB） | **11** | `8bbc601e173a96de0735d9a5c362abe68a86eaa6b19e5732597ffda8bb150735` | `EXIT=0` | `0E/0W/0I/0H` | **`48.3 ms`** / `182–211 ms` |
| `lod2/Child_Tray_B_lod2.glb` | `r1`（弱网降级） | **808**（<=1.5k） | **49,360**（<=300 KB） | **10** | `034c3cf5ccff6778c33c3681a11470955d9701c2f86c088fa721030a54785c1c` | `EXIT=0` | `0E/0W/0I/0H` | **`43.5 ms`** / `187–209 ms` |

- **工艺与物理净空**：45° 外倒角 + 盖身 45° 斜接 V 槽缝、五阶各向异性拉丝枪灰（`KHR_materials_anisotropy 0.55`、`0.38 -> 0.24`）、无底座折纸 `SV Crest`（仅 S-V 断裂缝蓝光）、暖棉纸 `01–06` 0.45 mm 压印；射线法实测 `bay_1..6` 全部 **`80.00 × 86.00 × 28.50 mm`**（`safetyMargin = 2.0 mm`、`bakedDummyMeshes = 0`、`minY = 0`、`0` 动画剪辑）。
- **冻结热点 + M-S 锚点**：完整保留 `HS_BAY_GRID`（`bay_1..6`）、`HS_SV_CREST`、`SVFX_seam_seal`、`lid_hinge`，追加非视觉 `SVFX_ms_dock`（`llmCallsCount = 0`）。

### 1.2 S0 Cold 2D 映射与光学纯净度实测

| 校验项 | 硬门槛 | Desktop `1280×800` / `1600×1200` | Mobile `375×812` / `800×600` | 证据日志 |
|---|---|---|---|---|
| **4000K 空托盘无损 WebP 底座** | `borderAlphaMax = 0` | `105,844 B` (`borderAlphaMax=0`) | `31,910 B` (`borderAlphaMax=0`) | `P1/_trial/gates/optical_metrics.json` |
| **同机位色差 `DeltaE2000`**（Cold 4000K vs S3 4100K） | `<= 2.0` | **`0.0501` mean / `0.4754` p95** | **`0.0496` mean / `0.4754` p95** | `P1/_trial/gates/optical_metrics.json` |
| **暖冷比 `W/C`** | `>= 2.51` | **`7.982` (S3) / `7.983` (Cold)** | **`8.000` (S3) / `8.000` (Cold)** | `P1/_trial/gates/optical_metrics.json` |
| **`pureBlackPct` / `food_zone_blue_bleed`** | `0.00%` / `0.0%` | **`0.00%` / `0.00%`**（`0/175,490 px`） | **`0.00%` / `0.00%`**（`0/25,673 px`） | `P1/_trial/gates/optical_metrics.json` |
| **S0 零开销 & 溢出** | `0 WebGL / 0 GLB / CLS=0` | `0 / 0 / 0`，`scrollW=1280` | `0 / 0 / 0`，`scrollW=375` | `P1/_trial/gates/p1_cold2d_verify.json` |
| **6 槽热区 & 键盘游走** | `>= 44×44 px`、`3×2` 方向键 + `Home/End/Esc` | 最小 `180.1×73.9 px`，6/6 `hitSelf`，`[1,4,3,5,2]` PASS | 最小 `80.8×44.0 px`，6/6 `hitSelf`，`[1,4,3,5,2]` PASS | `P1/_trial/gates/p1_cold2d_verify.json` |
| **`CatalogFeedAdapter` 业务适配** | 45 SKU / 高温换品 / `/en-ca/` / 盲插 / Bay 6 | `45 SKU`、`P3-03->P3-06`、CA 0 食饮、`DYN-99` 热插、`T3-A->T3-B` 全绿 | 同左 | `P1/_trial/gates/p1_cold2d_verify.json` |
| **首页 6 槽修复补丁** | 修复仅绑 4 槽 | `b1..b6`、`data-slot-index="0..5"`、`bundle_product_1..6` 全补齐 | 同左 | `P1/_trial/showcase/home-core-showcase.patch` |

---

## 二、Phase 2 · V1 空间升维悬浮态、同形异权与 Float-A vs Float-B 决胜表

> 详报：`u-runs/ag/VP/V1/bundle-B-spatial-float-unified-authority-v1/RUN_V1.md`；机读数据：`V1/_trial/gates/v1_comparison_report.json`

### 2.1 `V1-Float-A` vs `V1-Float-B` 同机位双端量化对比（选型决胜）

| 评测维度 | `V1-Float-A`（底轨紧凑悬浮坞 · Desktop `1280×800`） | **`V1-Float-B`（侧翼一体化悬浮抽屉 · Desktop `1280×800` · 胜出）** | Mobile `375×812`（双方案统一移动构型） |
|---|---:|---:|---:|
| **3D 托盘无遮挡面积占比** | 23.7%（620×392 px） | **42.3%**（760×570 px，+78% 视野） | 31.0%（上 `38vh` 粘性托盘） |
| **无滚动同屏完整可见 SKU 卡数** | **5 张**（单行横轨） | 4 张（2×2 纵排） | 下 `62vh` 磁吸抽屉（句柄切 `76vh`） |
| **选品器是否需横向滚动** | 是（`true`） | **否（`false`）** | **否（`false`）** |
| **Bay 03 → SKU → Z1 加购指针总行程** | 1,340 px | **605 px**（-54.9%） | 428–429 px |
| **单一真源槽位视图（废除重复 Open Bay）** | `1`（0 重复） | **`1`（0 重复）** | `1`（0 重复） |
| **Z1 零动效首屏 100% 可见 / `scrollWidth`** | 是 / `1280` | **是 / `1280`** | **是 / `375 === 375`** |
| **光学 `W/C` (>=2.51) / `pureBlackPct`** | `25.23 / 0.00%` | **`15.04 / 0.00%`** | `11.44–11.90 / 0.00%` |
| **加权决胜结论** | 3 分（保留为 `layoutVariant: 'float_a'` 随时可切） | **4 分（胜出，作为 P2 默认悬浮形态）** | 平手（同构移动体验） |

### 2.2 同形异权 `permissionScope` 与业务合规实测

| `permissionScope` / 合规项 | 实测结果 | 状态 |
|---|---|:---:|
| `single_pool`（首页融合态） | 仅 1 个主池标签、隐藏忌口/Scene；无损带参跳转 `handoffUrl`（含 `bays` + `scope=cross_pool_plus_scene` + `localStorage sv_routine_draft_v1` Zero Reset） | **PASS** |
| `cross_pool_plus_scene`（独立页） | 跨池上限 `2/2` 拦截；`P4-01` & `P5-02R` 实模经 `bayAutoMountAdapter` 直装（`fitsEnvelope=true`、`finalMinYMm=0.0000`）；4 忌口冲突 `4 -> 0` 一键同池平替；Pool 5 48h 激光刻字 `A. CHEN` | **PASS** |
| `ms_embedded`（未来智能模型嵌入态） | 非模态内联挂载（`aria-modal="false"`、`position: relative`）、隐藏选品与结账、仅留 3D 检视与 G-0 质检条（`llmCallsCount === 0`、`Active WebGL === 1`） | **PASS** |
| `/en-ca/` + 高温防化 + 空 Handle + S0→S3→S4 | CA 仅开 `pool_4/5`；高温 `P3-03 -> P3-06`；空 Handle 结账置灰；S0 `0 WebGL / 0 GLB / CLS=0`，`Esc` S4 归位归焦 | **PASS** |

---

## 三、Phase 3 · P2 单驱动收口、四方向×四维度物理交互与 M-S 总线验收表

> 详报：`u-runs/ag/VP/P2/bundle-B-multidim-interactive-float-p2/RUN_P2.md`；驱动收口图：`P2/_trial/DRIVER_CONSOLIDATION_MAP.md`；E2E 机读报告：`P2/_trial/gates/p2_e2e_report.json`

### 3.1 第 6 格 `T3-A` 试吃袋资产（`SV_MPROTO_BASE_tasting_sachet.glb`）原版 Gate A/B/C

| 文件 | 体积 / 面数 / 材质 | 外包络（<=76×82×26.5 mm） | SHA-256 | Gate A | Gate B | Gate C (`GLTFLoader` / R3F) |
|---|---|---|---|---|---|---|
| `P2/_trial/model/tasting-sachet/SV_MPROTO_BASE_tasting_sachet.glb` | `13,176 B` / `600 tris` / `2 mats`（`mat_sachet_foil` + `MAT_AUTO_LABEL`） | `54.0 × 66.0 × 14.75 mm`（`minY = 0.0000`） | `f08a311b61f39e3b4b9017bb2105bd8f5df6f828e2dafbd83ed4f2f7252c3dbf` | **`EXIT=0`** | **`0E/0W/0I/0H`** | **`18.9 ms` / `222.4 ms`** |

### 3.2 单驱动、四方向物理、四维业务与 M-S 总线实测

| 验收项 | 强制指标 | P2 沙箱实测结果 | 状态 |
|---|---|---|:---:|
| **单驱动收口 & SFX-3 分离** | 合并 `sv-glb-stage` & `BundleDriver/BundleScene3D`，`Active WebGL <= 1`，配置全外置 `bundle-tray-b.json` | `SVBundleUnifiedDriver` + `BundleDriver.__unified=true` + `SVGlbStage.__unified=true`，`Active WebGL <= 1`，`bundle-tray-b.json`（`sha256: 5c7ff117…`）绑定全部新哈希 | **PASS** |
| **Z 轴 & 5 轮 S5 `dispose()`** | S0→S1(<=80ms)→S2(240ms)→S3→S4(120ms)；5 轮 S5 几何漂移 `<= ±2` | 5 轮活体几何体 `[54, 54, 54, 54, 54]`（**漂移 `0`**），每轮回收后残留 **`0`**、Active WebGL **`0`** | **PASS** |
| **Y 轴桌面双向装卸** | 磁吸预览环 + 原品让位 + `280ms` 落槽 `1.4mm` 回弹（`minY>=0`）+ `180ms` 脉冲；拔出抬升前倾 `8°–14°` + 跨槽互换 + `Don't want it` `220ms` 退场 | `hover_yield_tilt = 10°`、`drop minY = 0.0000 m`、拔出抬升 `22 mm` 前倾 `11° / 12.8°`、跨槽互换 & `remove` `220ms` 退场全通过 | **PASS** |
| **Y 轴移动 `<768px`** | 点槽瞬吸 + 横向轻划（`>=28px` 且 `>1.4×` 纵向防冲突）+ `vibrate(8)` + `INP <= 200ms` + `scrollWidth === 375` | **`scrollWidth = 375`**、**INP `17.9 ms` / `142.5 ms`**、纵向滑屏 `0` 误触发、横向轻划 `1` 次成功 + `vibrate(8)` | **PASS** |
| **球面环视 & 热点防穿模运镜** | `360°` 阻尼 + 俯仰 `[-18°,+58°]` + `12px` 死区；点 `HS_BAY_GRID` 闭盖先开盖 `72°` 再 `380ms` 推近微抬 `6–9mm` + CLS=0 `What Arrives`；点 `HS_SV_CREST` 先合盖 `0°` 再 `70°` 特写；`Esc` 复位 | `8px` 抖动 `0` 偏移；俯仰严格钳位 `[-18°, +58°]`；Bay 01 自动开盖 `72°` + 微抬 `7.5mm` + `What Arrives` **`CLS = 0`**；SV Crest 自动合盖 `0°` + `70°` 特写；`Esc` 复位 `tray_view` | **PASS** |
| **时间轴演礼 & 三连点幂等** | 跨页 `240ms` `12°->72°` 迎宾；`Add This Bundle` `0ms` 异步加购 + `>=250ms` 三连点幂等（Z1 零动效）+ `<=480ms` 三段封箱（`zeta=1.0, omega=8.5` 零过冲） | 迎宾聚焦 Bay 6；加购派发延迟 **`0.1 ms`**、三连点仅派发 **`1`** 次、Z1 零动效 `true`；三段封箱 **`440.5 ms`（`<=480 ms`、`maxOvershootDeg = 0.0`、`lidDeg = 0`）** | **PASS** |
| **四维业务联动** | 饮食冲突高亮平替 + Bay 6 `T3-A`↔`T3-B` + 跨池 `2/2` 拒收微震 + Pool 5 48h 激光微标 & `MixedMtoHintF2` | 4 项全验绿（Bay 6 实模 `SV_TASTING_SACHET_T3A` ↔ `P1-04`、Pool 5 3D 刻字牌 `A. CHEN` + `MixedMtoHintF2` 可见） | **PASS** |
| **M-S 确定性指令总线** | `sv:bundle:cmd` 10 条指令 + `sv:bundle:state_snapshot`（`llmCallsCount === 0`）+ 登记草案 | **10/10** 指令验绿（26 帧快照全部 `llmCallsCount === 0`）；草案存 `P2/_trial/docs/ms_bus_registry_draft.md`（规避 `check_gates.sh:70` 文件名保护） | **PASS** |
| **减动效 `?sv_motion=off`** | 全量 `0ms` 直切终态 | CSS `transitionDuration = 0s`，封箱耗时 **`0 ms`**，`lidDeg = 0` | **PASS** |
| **光学 & 静态纯净度** | `W/C >= 2.51`、`pureBlack = 0%`、`STRICT_HEX=1`、`innerHTML=0`、写死价格 `0`、品牌词 `notranslate` | Desktop `W/C = 12.79`、Mobile `W/C = 9.88`、`pureBlackPct = 0.00%`、静检全 `0` 违规 | **PASS** |

### 3.3 5 类 SFX-3 + 4 类网络异常（`<= 3000ms`）静默降级日志（9/9 PASS）

> 机读日志：`u-runs/ag/VP/P2/bundle-B-multidim-interactive-float-p2/_trial/gates/p2_fault_fallback_log.json`

| 分组 | 注入用例 | 实测 `degradeReason` | 回退 `r1` / P1 2D 可见 | 恢复耗时 (ms) | `pageErrors` | 状态 |
|---|---|---|---|---:|---:|:---:|
| SFX-3 #1 | 缺必需锚点（移除 `SVFX_seam_seal`） | `missing_anchor` | 是 | 684.2 | 0 | **PASS** |
| SFX-3 #2 | 模型哈希错配（`badSha=1`） | `sha256_mismatch` | 是 | 657.8 | 0 | **PASS** |
| SFX-3 #3 | Profile JSON 损坏（`{corrupt-json`） | `corrupt_profile` | 是 | 352.1 | 0 | **PASS** |
| SFX-3 #4 | Profile 请求挂起超时 | `resource_timeout` | 是 | 1400.2 | 0 | **PASS** |
| SFX-3 #5 | WebGL 上下文丢失（`WEBGL_lose_context`） | `webgl_context_lost` | 是 | 1116.3 | 0 | **PASS** |
| Network #1 | GLB HTTP 404 | `glb_network_error` | 是 | 431.3 | 0 | **PASS** |
| Network #2 | GLB HTTP 500 | `glb_network_error` | 是 | 453.0 | 0 | **PASS** |
| Network #3 | GLB 请求挂起超时（硬中断） | `resource_timeout` | 是 | 1332.3 | 0 | **PASS** |
| Network #4 | GLB 二进制头损坏（`glTF-corrupt`） | `glb_corrupt` | 是 | 370.3 | 0 | **PASS** |

---

## 四、全量视觉、录屏与机读证据索引（GitHub `_trial/` & Drive `P1V1P2_VP_TRIAL/` 双端同步）

- **P1 证据（`u-runs/ag/VP/P1/bundle-B-cold2d-realcard-mapping-p1/_trial/`）**：
  - `evidence/p1_s0_desktop_1280x800.png`、`p1_s0_mobile_375x812.png`、`p1_cold4000K_vs_s34100K_compare.png`、`p1_s0_warm_season_swap.png`、`p1_s0_en_ca_isolated.png`、`p1_lod0_crest_closeup.png`、`p1_lod0_closed_tray.png`
  - `gates/gate_a_model_gate.txt`、`gate_b_validator.json`、`gate_c_dual_engine.json`、`optical_metrics.json`、`p1_cold2d_verify.json`
- **V1 证据（`u-runs/ag/VP/V1/bundle-B-spatial-float-unified-authority-v1/_trial/`）**：
  - `evidence/v1_compare_desktop_A_vs_B.png`、`v1_compare_mobile_A_vs_B.png`、`v1_scope_single_pool.png`、`v1_scope_ms_embedded.png`
  - `gates/v1_comparison_report.json`
- **P2 证据（`u-runs/ag/VP/P2/bundle-B-multidim-interactive-float-p2/_trial/`）**：
  - `evidence/p2_desktop_interaction.webm`（Desktop 录屏）、`evidence/p2_mobile_interaction.webm`（Mobile 录屏）
  - `evidence/p2_storyboard_desktop.png`、`p2_crest_vs_bay_focus.png`、`p2_seal_ceremony_strip.png`、`p2_storyboard_mobile.png`
  - `gates/gate_a_tasting_sachet.txt`、`gate_b_tasting_sachet.json`、`gate_c_tasting_sachet.json`、`p2_e2e_report.json`、`p2_fault_fallback_log.json`
  - `docs/ms_bus_registry_draft.md`、`QUOTA_ACTUAL_P1_V1_P2.md`、`DRIVER_CONSOLIDATION_MAP.md`、`SHA256SUMS_P1_V1_P2.txt`

---

## 五、诚实局限记录与提请 L4 审裁事项

1. **云端 SwiftShader 帧率下限**：容器无硬件 GPU，软件光栅化下 LOD0 2 秒压测为 `2.4 fps`（LOD1 `20.6 fps` / LOD2 `26.6 fps`）；因此 P2 封箱演礼附加了壁钟硬截止定时器，确保无 GPU 环境下仍严守 `<= 480 ms`（实测 `440.5 ms`），上线前须在真机 GPU 复核 60fps 观感。
2. **`SMART_MODEL_REGISTRY` 文件名合入方式**：依 `scripts/check_gates.sh:70`，`ag` 不得直接提交 `SMART_MODEL_REGISTRY*`，增量条目已写入 `P2/_trial/docs/ms_bus_registry_draft.md`，请 Gemini 复核并在 L4 PASS 后合入 `design/` 台账。
3. **请求 Gemini L4 复核与用户批复**：
   - 请 Gemini 复核上述 P1 / V1 / P2 全部实证与配额对账表，签发 `L4_RESULT: PASS`（或指明修改项）；
   - 请用户确认采用 **`V1-Float-B`（侧翼一体化悬浮抽屉）为默认形态**（或指令切换至已保留的 `V1-Float-A`）；
   - 获 `L4_RESULT: PASS` 与用户采用批复后，Antigravity 将按协议 11 §4 执行：**① 正式晋升主干并刷新 `MODEL_MANIFEST.json` / `bundle-tray-b.json` → ② 彻底清理全部 `_trial/` → ③ 签发 `FINAL.md` 并完成 GitHub + Google Drive + 对话/R2 增量包三端同步交付**。
