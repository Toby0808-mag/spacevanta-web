# Batch 2 · Wave FX-3 `SFX-4-VISION-JOURNEY-SPACE` & Global Vision FX-3 验收报告

- **目标分支**: `ag/theme-v2-bedrock-deep`
- **基线与冻结提交**: Batch 1 Sealed `5ead491` → Batch 2 Code Freeze **`4c9af75a0b7b533bf3d757d5d15b0c97b18e7182`** (`4c9af75`)
- **协议口径**: Protocol 03 v2.0 (C1-C11 + Z0..Z4) + Protocol 17 §3 (`SFX-1 v2` / `SFX-2-FSP v2` / `SFX-4`) + 双轨 SEO 物理隔离墙 v2.5
- **纯前端增量交付包**: `delivery/ag-theme-v2-bedrock-deep/packages/Batch2_VisionFXSpace_WebIncrement_4c9af75.zip`（区间 `5ead491..4c9af75`，**`新增 1 / 替换 22 / 删除 0`**，SHA-256: `310f74f554c0f349b00c02f0abc8bf4776df83af2038252d5e2088f0b9de3dde`）

---

## 一、Step 1–3 核心指标与门禁总览

| 核验项 | 实测值 | 门限要求 | 结果 |
| :--- | :--- | :--- | :---: |
| **本地专精 Skills 在位** | **6 枚** (`sv-palette-v2-and-softfx`, `sv-perf-4k-cdp`, `sv-visual-oppression-p1`, `sv-tactile-physics-p2`, `sv-vision-optical-fx3`, `sv-narrative-choreography-4k`) | 6 枚就位且 `.git/info/exclude` 隔离 | PASS |
| **FX Gzip 净增量（vs `5ead491`）** | **`12,128 B gz` (`11.84 KB gz`)** | `<= 12,288 B gz` (`<= 12 KB gz`) | PASS |
| **33 项硬零差异锁（vs `5ead491`）** | 全量 `0 bytes diff` | 0 bytes diff | PASS |
| **双端 26 视口 CLS** | Desktop 4K 1×/4× & Mobile DPR3 1×/4× 全路由 `cls === 0` | 26/26 `=== 0` | PASS |
| **4× CPU 节流长任务（`>50ms`）** | Desktop 4K `4x = 0`，Mobile DPR3 `4x = 0`（注：1× 顺序冷跳转偶发首帧 JIT：`D1x: 1 @ /pages/bundles`, `M1x: 2 @ /pages/bundles,/blogs/journal`） | 4× CPU 交互 `=== 0` | PASS |
| **OverflowX / 超 4K 图片请求** | `mobileOverflowXRoutes = []`, `above4kRequestsCount = 0` | 全 0 | PASS |
| **`NB-PDP-HS01`** | `count = 4`, `rawLeak = 0`（零 `HS_0*` 与 `(M-P)`） | `rawLeak === 0` | PASS |
| **SFX-1 v2 双轨开屏校准缝** | `lcpVisibleAt0ms = true`, `lcpDeltaMs = 0 ms`, `durationMs = 880 ms`, `dismissTeardownMs = 0.1 ms` | `lcpDelta <= 50ms`, 销毁 `<= 16ms` | PASS |
| **SFX-2-FSP v2 (Cart 4B `Y1A 1A1`)** | `remoteDualAttr = "true"`, `minDistanceToZ1Px = 82 px`, `waapiAnimationsOnZ1Count = 0` | 距 Z1 `>= 16px`, Z1 `0` 动画 | PASS |
| **SFX-4-OPTICAL-RIM 光学引信** | `opticalOverlayOnProductImgCount = 0`, P-C / `reduced-motion` 下 `data-sv-fx-optical-rim = null` | 零遮挡 4000K 商品实拍图 | PASS |
| **Vision FX-Space 升维与零 WebGL** | 点击前 `0` DOM / `0` WAAPI；点击进入 `STATE_1_TRANSITION_400MS` -> `STATE_2_ASCENDED`；`canvasCount = 0` | 严格轨道 B 正交升维 | PASS |
| **13.0s 四幕与游标卡尺交互** | Act I `"affiliated Dongguan hub"`（无 `SE` 误标）；Act II/III `FUTURE HORIZON · NOT LIVE TODAY` `maxDashedOpacity = 0.255 <= 0.28`（`dashedClickable = false`）；`vernierRailJumpMs = 0.4 ms`；`Skip -> Explore = 0.7 ms`；`Escape = 6.5 ms`；`popstateClosed = true`；Bundle 3D 抢占 `1.9 ms` | 全部 `<= 16ms` 瞬态退出与跳幕 | PASS |
| **停帧锐化与 `SVCustomerHelp` 联动** | Act IV `restingTransformIsNone = true`, `idleFrameTicksAfter500ms = 0` (`idleClockState = "idle-paused"`), `inlineFiveFacetMarkOk = true`, `ctaLinks44pxOk = true`, `aboutUsWarmUnderlinedOk = true`, `customerHelpHidden = true`, `fabRestored = true` | 稳态 `none`, 500ms 停帧 | PASS |
| **`/en-ca/` 非食饮与文案合规** | `caNonFoodHardwareOk = true`（`[data-sv-ca-hardware="non-food-bar-tabletop"]`，零食饮词）；`unwrappedBrandCodes = []`（100% `notranslate`）；`hasInvestTerms = false` | 0 `"Investment"`, 100% `notranslate` | PASS |
| **`prefers-reduced-motion` 静态等价** | `mode = "static"`, `activeWaapiCount = 0`, `staticStepsCount = 3`, `ctaCount = 4`, `hasFutureNote = true` | 0ms 静态图解直出 | PASS |
| **SEO 四态漂移与纯白像素审计** | `seoFourStateDriftPercent = 0.0%`；7/7 实机截图 `pureWhitePixels === 0` (`0` consoleErrors / `0` pageErrors) | 0.0% 漂移 & `0px #FFFFFF` | PASS |

---

## 二、7 张实机关键帧截图清单（Canvas 逐像素验证均 `0px #FFFFFF`）

1. `verify/ag/screenshots/batch2-vision-fx3/01_batch2_opening_seam_v2_calibration_desktop_1440x900.png` (`1440x900`) — `SFX-1 v2` 双轨校准瞬态，底层 LCP 第 0ms 清晰可见
2. `verify/ag/screenshots/batch2-vision-fx3/02_batch2_home_4k_calm_base_and_portal_beacon_desktop_3840x2160.jpg` (`3840x2160`) — 4K 承载页静默基底、`1px` 光学折射引信、`Explore the SV Journey · 13s` 门户触发器、4000K 商品图零冷偏色
3. `verify/ag/screenshots/batch2-vision-fx3/03_batch2_vision_space_act2_act3_solid_vs_dashed_4k_desktop_3840x2160.jpg` (`3840x2160`) — 4K 升维暗房：实心包裹桌面落定 vs `<=28%` 虚线 `SE/ST/SL/SC` 向内收束 + 右侧 `1.5px` 光学游标卡尺
4. `verify/ag/screenshots/batch2-vision-fx3/04_batch2_vision_space_close_up_mobile_375x812_dpr3.jpg` (`1125x2436`) — 移动端 DPR3 近景构图、顶部 4 段进度轨、客服浮窗自动退隐
5. `verify/ag/screenshots/batch2-vision-fx3/05_batch2_vision_space_act4_explore_ctas_and_about_desktop_1440x900.png` (`1440x900`) — Act IV 稳态：内联 5 切面矢量主标 + 4 大独立页主按钮 (`Bundle Studio` / `MTO Atelier` / `Scene` / `Privilege`) + 下划线 `About Us ->`
6. `verify/ag/screenshots/batch2-vision-fx3/06_batch2_cart_fsp_v2_remote_dual_sweep_desktop_1440x900.png` (`1440x900`) — `/en-ca/cart` `Y1A 1A1` 平面 `SFX-2-FSP v2` 双层提示 + 右侧 Z1 静态隔离
7. `verify/ag/screenshots/batch2-vision-fx3/07_batch2_reduced_motion_static_equivalence_desktop_1440x900.png` (`1440x900`) — `prefers-reduced-motion: reduce` 0ms 直出静态 3 步归家图解与完整导流矩阵
