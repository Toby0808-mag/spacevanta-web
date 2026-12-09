# VERIFY_WAVE_FX2_PAGE_3D_FUSION

- **单据版本**: Wave FX-2 `v1.1` + `PATCH-FX2-R1`（页面级 3D × 2D 兜底 × `SV-FX-Source` 融合增强 + `NB-01 ~ NB-03` 前置收口 + `FX2-01 ~ FX2-05` 集中收口）
- **执行分支**: `ag/theme-v2-bedrock-deep`（基于 Stage 4-A `FULL_PASS` 提交 `35972ad` 与 `09d0a5c` 原地收口；不切 `main`，不 `push origin`）
- **协议口径**: Protocol 03 (`SFX-1` / `SFX-4`, `C1 ~ C11`) & Protocol 06 (`KIND: F | W`, `TIER_SCOPE: ALL`, `BASE_ASSET: theme-v2-bedrock-deep@35972ad`)
- **机读报告**: `verify/ag/wave_fx2_report.json`
- **双端 11 张 `0 px #FFFFFF` 截图目录**: `verify/ag/screenshots/wave-fx2/`

---

## 1. 硬红线与只读隔离锁核验（全绿）

| 核验项 | 目标门禁 | 实测结果 | 状态 |
| :--- | :--- | :--- | :---: |
| 18 个 Stage 1 `L5@v02` 冻结文件 Diff | `0 bytes` | `0 bytes` | PASS |
| `web/public/sv-driver/fx/sv-fx-source-core.js` | 只读封顶（`<= 10,752 B` gz） | `0 bytes diff`（`10,738 B` gz） | PASS |
| `web/theme.config.json`（Stage 4-B 锁） | `0 bytes diff` | `0 bytes diff` | PASS |
| `web/sections/sv-page-bundle-v2.html`（`NB-02` 还原） | `0 bytes diff` vs `7b25f17` | **`0 bytes diff`**（已彻底还原） | PASS |
| 现存 Bundle P1/P2 只读资产 Diff | `0 bytes` | `0 bytes` | PASS |
| Wave FX-2 新增插件 JS 总增量 | 建议 `<= 15 KB gz`（硬上限 `30 KB`） | **`9,966 B` gz**（`opening: 2,629 B` + `page: 7,337 B`） | PASS |
| 新增 CSS（仅 `@layer sv.template`） | `0` 裸 Hex / `0 !important` / `0 @layer sv.locks` | **`3,894 B` gz**（`0 / 0 / 0`） | PASS |
| 零额外 WebGL（`maxContexts <= 1`） | `<= 1` | `1`（仅 Bundle 3D 舞台，FX-2 `0` 新增） | PASS |
| Console Errors / Page Errors | `0 / 0` | `0 / 0` | PASS |

---

## 2. 前置非阻断收口闭环（`NB-01 ~ NB-03`）

- **`NB-01`（视觉补拍 & 文档数值对齐）**：
  - 补拍 `01_nb_cart_4b_top_fold_desktop_1440x900.png`：Cart 4B 上折页 2 张 4000K 商品缩略图 `thumbsAllLoaded: true`，`+ Add Piece` 计算色 `rgb(37, 35, 33)`（非蓝 `addPieceNotBlue: true`）。
  - 补拍 `02_nb_customer_care_email_mobile_375x812.png`：移动端客服邮箱独立成行不孤字（`overflowX === 0`）。
  - 同步刷新 `VERIFY_STAGE4A_BATCH1_VISUAL_COPY_SEO.md`（`lcp_ms: 621.4ms`）与 `VERIFY_STAGE4A_BATCH2_INTERACTION_3PROP.md`（`sfx2: 9,019 B`、`stagger: 2,389 B`、`abortTo2dMs: 2.1ms`、`maxLongTaskMs: 0ms`）；核查工作区无重复 `(1).md` 副本。
- **`NB-02`（消除 `sv-page-bundle-v2.html` 单行合流隐患）**：
  - 因通用外壳 `sv-spatial-studio-shell.html` 已内置唯一 `<h1 data-sv-lcp="true">Bundle Spatial Box Studio</h1>`，已将 `web/sections/sv-page-bundle-v2.html` 完整还原至 `7b25f17`（**`0 bytes diff`**），彻底消除任何合并上下文隐患。
- **`NB-03` & `FX2-05`（`SFX-4-EDITORIAL-STAGGER` 真实滚屏验真 + 终态 `transform: none` 锁定）**：
  - 显式滚屏至非首屏章节 `Real Verification Bridge`，实测由 `IntersectionObserver` 真实命中揭幕：`observedCount: 1`、`settledCount: 3`、`unobservedCount: 1`、`settledNodeCount: 3`、**`failsafeTriggeredCount: 0`**；揭幕完成后移除动画态并锁定 `transform: none`（实测 **`endTransformsNone: true`**，且改用 `data-sv-fx-stagger-*` 兼容 `SVSeoIsolationSentinel` 零自愈干扰）。

---

## 3. Wave FX-2 五大外部插件融合实测

全部 5 项能力均落盘于 `web/public/sv-driver/fx/opening/` 与 `web/public/sv-driver/fx/page/`，经 `SVFxSource.registerPlugin()` 注册、接入 `SVFrameClock`（`priority: 'ambient'`），并完整登记 `REGISTRY_EXT_v2.json`（`schema_version: 2.5.0`，`status: "ACTIVE"`，含完整 `C11` 元数据）与 `GLOBAL_SCAN.md`。

1. **`SFX-1-OPENING-SEAM`**（`sv-fx-opening-seam.js`，`2,629 B` gz）：
   - 首次访问实测 `played: true`、`durationMs: 760ms`（Desktop `<= 900ms`）；同会话二次访问实测 `played: false`、`skipped: true`、`skipReason: "ALREADY_SEEN_IN_SESSION"`；`prefers-reduced-motion` 下 `openingSkipped: true`；`/checkout*` 与 `policy-lite` 物理短路（`openingUndefined: true`）。
2. **`SFX-4-HERO-GLASS`（含 `FX2-03` 移动端层叠与视差护栏收口）**（`sv-fx-page-spatial-v2.js` + `.css`）：
   - Desktop 四层光学景深激活：`active: true`（`lastRx: 1.03°`, `lastRy: -0.39°`，严格 `<= 2.5°`），静止 460ms 自动 `idlePaused: true`（`lastRx: 1.13°`, `lastRy: -0.36°`）；Home 首屏 `CLS === 0`、**`lcpMs: 80.9ms`**（`80.8999999910593`）、`maxLongTaskMs: 0ms`。
   - Mobile `375px` 实测 `touchAction: "pan-y"`、**`overflowX === 0`**；已解除 `--sv-fx-warm-sheen` 命名冲突并显式锁定 `Z-Front (z-index: 6) > Z-Mid (z-index: 2) > Z-Back (z-index: 1)` 与照片容器 `overflow: hidden` + 纵向视差上移钳制，彻底杜绝照片底缘压覆暖纸卡 `SPACEVANTA` 眉标。
3. **`SFX-4-SPATIAL-CARD-PLANE`**：
   - Desktop 绑定 7 张非交易卡片（`boundCount: 7`, `excludedCount: 0`, `activeTiltCount: 1`），指针离开 `240ms` 归零 `transform: none`（`resetTransformNone: true`）；PDP 4A（`spatialCardsOnPdp: 0`）、Cart 4B、信任声明组件与 `policy-lite` 100% 物理排除。
4. **`SFX-4-CRAFT-LAYERS-PORTAL`（含 `FX2-04` 移动端完整视口收口）**（零 WebGL CSS 3D 三层光学爆炸升维窗）：
   - 未点击零 DOM 渲染；点击 *Inspect Packaging Layers* 经 `SVElevationArbiter` 获锁（`arbiterGranted: true`），压入 `#craft-layers` 浅路由保持 `location.pathname` 与 `<link rel="canonical">` 零变动（`canonicalIntact: true`）；`Esc` 瞬退无损还原滚位（`scrollRestored: true`，`savedScrollY: 1182.5`）。
   - `/en-us/` 展示 `Original Sealed Pack → Dongguan English Compliance Over-Label → CNAS / PONY Lot Seal`；`/en-ca/` 严守非食饮隔离展示 `Shock-Tested Vessel Pack → Dongguan Craft & Food-Contact Label → CNAS / PONY Lot Seal`（`zeroFoodWords: true`, `hasVesselPack: true`）。
   - Mobile `375px` 已收紧卡片间距并施加 `max-height: calc(100dvh - 24px); overflow-y: auto` 与底部安全留白，3 层卡与底部 3 枚切换胶囊完整入镜零腰斩，关闭按钮文案简化为 **`Close`**。
5. **`SFX-4-WORKBENCH-2D-DEPTH`（含 `FX2-01` 溢出清零 & `FX2-02` 单行滑轨对齐）**（挂载于通用壳 `sv-spatial-studio-shell.html` `[data-sv-2d-workbench]`）：
   - 正常端（`P-A / P-B` · `r2 / r3`）实测 `mode: "depth-25d"`（`activeSlotIdx: 1`, `popCount: 1`, `transitionCount: 1`）；Mobile `375px` 2D 兜底页横向溢出由 `345px` 收敛至 **`overflowX === 0`**；3 枚槽位胶囊改为单行横向可滚条（`flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none`），并以激活胶囊真实 `offsetLeft / offsetWidth`（扣减 `scrollLeft`）驱动 `1.5px --sv-seam` 蓝缝滑轨精准落于激活按钮正下方；与最近平面 Z1 节点物理间距实测 **`z1GapPx: 221px`**（`>= 16px`）。
   - 弱端 / 无障碍（`prefers-reduced-motion` / `r1` / `P-C` / `saveData` / `<24fps` 熔断）物理回退至 **`mode: "static-i0"`**（`popCount: 0`, `transitionCount: 0`）。

---

## 4. 禁区、SEO 4 态与 11 张 `0 px #FFFFFF` 截图清单

- **SEO 4 态零漂移**：`r3 / r2 / r1 / jsDisabled` 四态 Track A SHA-256 严格一致（`dcd1ed1a14593f6df71e1f87222571759f8b1747b6029094c902a743ec6f96d5`，漂移 **`0.0%`**）。
- **禁区物理短路**：`/checkout*`（`LOCK-Z0`）与 `policy-lite` 上 `SVFxOpeningSeam` / `SVFxPageSpatialV2` 均为 `undefined`。

| # | 文件名 | 视口 | 纯白 `#FFFFFF` 像素数 | 状态 |
| :-: | :--- | :---: | :---: | :---: |
| 01 | `01_nb_cart_4b_top_fold_desktop_1440x900.png` | Desktop `1440x900` | `0` | PASS |
| 02 | `02_nb_customer_care_email_mobile_375x812.png` | Mobile `375x812` | `0` | PASS |
| 03 | `03_fx2_opening_seam_desktop.png` | Desktop `1440x900` | `0` | PASS |
| 04 | `04_fx2_hero_glass_depth_desktop.png` | Desktop `1440x900` | `0` | PASS |
| 05 | `05_fx2_spatial_card_tilt_desktop.png` | Desktop `1440x900` | `0` | PASS |
| 06 | `06_fx2_craft_portal_3d_us_desktop.png` | Desktop `1440x900` | `0` | PASS |
| 07 | `07_fx2_craft_portal_ca_desktop.png` | Desktop `1440x900` | `0` | PASS |
| 08 | `08_fx2_hero_depth_mobile_375x812.png` | Mobile `375x812` | `0` | PASS |
| 09 | `09_fx2_craft_portal_mobile_375x812.png` | Mobile `375x812` | `0` | PASS |
| 10 | `10_fx2_reduced_motion_and_bundle_yield_desktop.png` | Desktop `1440x900` | `0` | PASS |
| 11 | `11_fx2_workbench_2d_depth_mobile_375x812.png` | Mobile `375x812` | `0` | PASS |
