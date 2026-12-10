# Batch 2 · Wave FX-3 `SFX-4-VISION-JOURNEY-SPACE` & Global Vision FX-3 验收报告（含 `PATCH-BATCH2-R1` 精修）

- **目标分支**: `ag/theme-v2-bedrock-deep`
- **基线与冻结提交**: Batch 1 Sealed `5ead491` → Batch 2 `4c9af75` → **Batch 2 `PATCH-BATCH2-R1` Code Freeze `f7ab9fc7ec126e4ac62945fe61d343af3610c382`** (`f7ab9fc`)
- **协议口径**: Protocol 03 v2.0 (C1-C11 + Z0..Z4) + Protocol 17 §3 (`SFX-1 v2` / `SFX-2-FSP v2` / `SFX-4`) + 双轨 SEO 物理隔离墙 v2.5
- **纯前端增量交付包**: `delivery/ag-theme-v2-bedrock-deep/packages/Batch2_VisionFXSpace_WebIncrement_f7ab9fc.zip`（区间 `5ead491..f7ab9fc`，**`新增 1 / 替换 22 / 删除 0`**，SHA-256: `80c69f7e354fa0797d88cb3d26e48040b27a96ac5c9b40fcd0490553ee0abf4c`）

---

## 一、`PATCH-BATCH2-R1` 核心指标与门禁总览

| 核验项 | 实测值 | 门限要求 | 结果 |
| :--- | :--- | :--- | :---: |
| **本地专精 Skills 在位** | **6 枚** (`sv-palette-v2-and-softfx`, `sv-perf-4k-cdp`, `sv-visual-oppression-p1`, `sv-tactile-physics-p2`, `sv-vision-optical-fx3`, `sv-narrative-choreography-4k`) | 6 枚就位且 `.git/info/exclude` 隔离 | PASS |
| **FX Gzip 净增量（vs `5ead491`）** | **`12,285 B gz` (`12.00 KB gz`)** | `<= 12,288 B gz` (`<= 12 KB gz`) | PASS |
| **33 项硬零差异锁（vs `5ead491`）** | 全量 `0 bytes diff` | 0 bytes diff | PASS |
| **双端 26 视口 1× & 4× CPU CLS** | Desktop 4K 1×/4× & Mobile DPR3 1×/4× 全路由 `cls === 0` | 26/26 1× & 4× `=== 0` | PASS |
| **双端 26 视口 1× & 4× CPU 长任务（`>50ms`）** | `desk1x = 0`, `desk4x = 0`, `mob1x = 0`, `mob4x = 0`（`mobileOverflowXRoutes = []`, `above4kRequestsCount = 0`） | 1× & 4× 全部 `=== 0` | PASS |
| **`4× CPU` 节流连续动画帧率** | **`fpsUnder4xCpuThrottle = 61 fps`**（移除暗房按钮 `backdrop-filter`、SVG 独立 HTML 图层提升、`rail-bead` 像素位移、`1.7s` 盒盖收敛释放） | `>= 55 fps` | PASS |
| **文案精简与零双重渲染 (`PATCH-BATCH2-R1`)** | `maxActWordCount = 9`（Act 1..4 词数 `8 / 9 / 7 / 7`）；`reducedMotionDuplicateAct4Count = 0` | `<= 14` 词/幕 & `0` 重复 | PASS |
| **Mobile DPR3 主体占比与 `NB-PDP-HS01`** | `parcelPolygonToStageHeightPct = 80.3%`, `overflowX = false`; `nbPdpHs01`: `count = 4, rawLeak = 0` | Mobile `>= 75%`, 零 `HS_0*`/`(M-P)` | PASS |
| **可交互控帧擦洗 & 3D 指针视差** | `timelineScrubInteractiveOk = true` (`scrubCount = 5`); `pointerParallax3dOk = true` (`vpRyDeg = 1.13deg <= 3.5deg`) | 实时控帧 + 3D 视差有效 | PASS |
| **SFX-1 v2 双轨开屏校准缝** | `31vh` 取景校准双轨锋面微闪，`lcpVisibleAt0ms = true`, `durationMs = 960 ms`, `abortedByUser = true`, `dismissTeardownMs = 0.2 ms` | `lcpDelta <= 50ms`, 销毁 `<= 16ms` | PASS |
| **SFX-2-FSP v2 (Cart 4B `Y1A 1A1`)** | `remoteDualAttr = "true"`, 实图明确展示 `Base DDP Free Unlocked · Remote Area Surcharge itemized separately` + `#E5FFFF` 锋面扫光；`minDistanceToZ1Px = 82 px`, `waapiAnimationsOnZ1Count = 0` | 距 Z1 `>= 16px`, Z1 `0` 动画 | PASS |
| **SFX-4-OPTICAL-RIM 光学引信** | `opticalOverlayOnProductImgCount = 0`, P-C / `reduced-motion` 下 `data-sv-fx-optical-rim = null` | 零遮挡 4000K 商品实拍图 | PASS |
| **Vision FX-Space 升维、四幕与即时退场** | 点击前 `0` DOM / `0` WAAPI；`STATE_1_TRANSITION_400MS -> STATE_2_ASCENDED` (`canvasCount = 0`)；Act I `"affiliated Dongguan hub"`（无 `SE` 误标）；Act II/III `FUTURE HORIZON · NOT LIVE TODAY` 虚线透明度 `0.242 <= 0.28`（`dashedClickable = false`）；`Skip -> Explore = 0.7 ms`；`Escape = 10.1 ms`；`popstateClosed = true`；Bundle 3D 抢占 `15.2 ms` | 全部 `<= 16ms` 瞬态退出 | PASS |
| **停帧锐化与 `SVCustomerHelp` 联动** | Act IV `restingTransformIsNone = true`, `idleFrameTicksAfter500ms = 0` (`idleClockState = "idle-paused"`), `inlineFiveFacetMarkOk = true`, `ctaLinks44pxOk = true`, `aboutUsWarmUnderlinedOk = true`, `customerHelpHidden = true`, `fabRestored = true` | 稳态 `none`, 500ms 停帧 | PASS |
| **`/en-ca/` 非食饮与 `reduced-motion`** | `caNonFoodHardwareOk = true`（零食品词）；`unwrappedBrandCodes = []`（100% `notranslate`）；`hasInvestTerms = false`；`reducedMotionStatic`: `mode = "static"`, `activeWaapiCount = 0`, `staticStepsCount = 3`, `ctaCount = 4` | 0 `"Investment"`, 100% 合规 | PASS |
| **SEO 四态漂移与纯白像素审计** | `seoFourStateDriftPercent = 0.0%`；7/7 实机截图 `pureWhitePixels === 0`（`0` consoleErrors / `0` pageErrors） | 0.0% 漂移 & `0px #FFFFFF` | PASS |

---

## 二、7 张 `0px #FFFFFF` 实机关键帧截图清单

1. `verify/ag/screenshots/batch2-vision-fx3/01_batch2_opening_seam_v2_calibration_desktop_1440x900.png` (`1440x900`) — `SFX-1 v2` `31vh` 非遮挡双轨取景校准 `#E5FFFF` 锋面微闪峰值帧，底层 LCP 第 0ms 清晰可见
2. `verify/ag/screenshots/batch2-vision-fx3/02_batch2_home_4k_calm_base_and_portal_beacon_desktop_3840x2160.jpg` (`3840x2160`) — 4K 承载页极简静默基底、`1px` 光学折射引信、`Explore the SV Journey · 13s` 光学取景门户触发胶囊、4000K 商品图零冷偏色
3. `verify/ag/screenshots/batch2-vision-fx3/03_batch2_vision_space_act2_act3_solid_vs_dashed_4k_desktop_3840x2160.jpg` (`3840x2160`) — 4K 全幅深岩枪灰光学暗房：多阶拉丝金属礼盒 + 双轨海空 DDP 流光 + 4000K 家居桌面器物地平线 + `<=28%` 虚线 `SE/ST/SL/SC` 向内汇聚光粒 + 右侧 `1.5px` 光学游标卡尺（`04 SV`）
4. `verify/ag/screenshots/batch2-vision-fx3/04_batch2_vision_space_close_up_mobile_375x812_dpr3.jpg` (`1125x2436`) — 移动端 DPR3 `80.3%` 近景闭合金属礼盒压迫构图 + 单行精简文案（8 词）+ 顶部 4 段蓝缝轨 + 客服浮窗退隐
5. `verify/ag/screenshots/batch2-vision-fx3/05_batch2_vision_space_act4_explore_ctas_and_about_desktop_1440x900.png` (`1440x900`) — Act IV 稳态：独居居中 5 切面拉丝金属矢量主标 + 4 枚暖银微半透光学胶囊 (`Bundle Studio` / `MTO Atelier` / `Scene` / `Privilege`) + 下划线 `About Us ->` + `Replay 13s`（右侧游标珠稳态落底）
6. `verify/ag/screenshots/batch2-vision-fx3/06_batch2_cart_fsp_v2_remote_dual_sweep_desktop_1440x900.png` (`1440x900`) — `/en-ca/cart` `Y1A 1A1` 平面 `SFX-2-FSP v2` `#E5FFFF` 亮锋扫轨 + `Base DDP Free Unlocked · Remote Area Surcharge itemized separately` + 右侧 Z1 静态隔离
7. `verify/ag/screenshots/batch2-vision-fx3/07_batch2_reduced_motion_static_equivalence_desktop_1440x900.png` (`1440x900`) — `prefers-reduced-motion: reduce` 0ms 直出零重复 3 步横向归家卡片图解与完整导流胶囊矩阵
