# VERIFY_STAGE4A_BATCH2_INTERACTION_3PROP

- **执行分支**: `ag/theme-v2-bedrock-deep`（直接叠加于 Batch 1 `ffa5a73` 之上；不切 `main`、不 `push origin`）
- **协议口径**: Protocol 06 (`KIND: W | F | TIER_SCOPE: ALL | BASE_ASSET: theme-v2-unified-bedrock-batch1`)
- **机器可读完整数据**: `verify/ag/stage4a_batch2_report.json`
- **双端视觉截图目录**: `verify/ag/screenshots/stage4a-batch2/`（共 10 张，全量实测 `0 px #FFFFFF`）

---

## 1. 硬红线与双隔离锁核验（全绿）

| 核验项 | 目标门禁 | 实测结果 | 状态 |
| :--- | :--- | :--- | :---: |
| 18 个 Stage 1 `L5@v02` 冻结文件 Diff | `0 bytes` | `0 bytes` | PASS |
| `web/public/sv-driver/fx/sv-fx-source-core.js` | 只读不改（`10,738 B` gz） | `0 bytes diff`（`10,738 B` gz） | PASS |
| `web/theme.config.json`（Stage 4-B 锁） | `0 bytes diff` | `0 bytes diff` | PASS |
| 现存 Bundle P1/P2 只读压测靶机文件 Diff | `0 bytes` | `0 bytes` | PASS |
| 新增插件轻量化（零第三方库/零 CDN） | `sv-fx-sfx2-components.js` + `sv-fx-editorial-stagger.js` | `9,019 B` gz + `2,389 B` gz | PASS |
| Console Errors / Page Errors | `0 / 0` | `0 / 0` | PASS |

---

## 2. 任务 1 · P1 热点与高频触点精细度研磨

- **Homepage Hero 3 枚呼吸热珠（`HP-01/02/03`）**：
  - Desktop `1440x900`：`12px` 边界避让实测 `minInsetPx: 16px`（`data-sv-hotspot-clamped="12px"`），微卡完整落于主图内零裁切；悬停防划过迟滞 `120ms` 生效。
  - Mobile `375x812`：隐形热区实测 `minHitPx: 44px`（`>= 44x44px`），点击在主图底缘单一槽位平推展开（`expandedCount === 1`，`clampedMode: "mobile-bottom-slot"`，互斥无重叠，`overflowX === 0`）。
- **Cart Preview / Cart 4B / Customer Care 指导书签（`SFX-2-GUIDE-BOOKMARK`）**：
  - V-B 2px 暖浮 + V-A 1.5px 左侧蓝缝定位线；Cart 4B 实测 `found: true`、`z1GapPx: 875`（`>= 16px`）、`thumbsOk: true`、`addPieceColorNotBlue: true`、`activeAfterClick: true`、`escClosed: true`（键盘 `Tab / Enter / Space / Esc` 全闭环并回焦）。
- **跨页透传与视图记忆**：
  - `/en-us/pages/mto?track=express&from=home-hero` 到达页顶部胶囊轻回显实测 `"From Home Hero · Track: express"`（`CLS === 0`，Canonical 洁净无参 `canonicalClean: true`）。
  - `sv_view_pref_v2` 跨页切 2D 实测持久同步（`svViewPrefV2: "2d-minimal"`、`viewModeAttr: "2d"`、`toggleAriaPressed: "true"`、`toggleText: "Return to 3D Stage"`、`engageBtnHiddenIn2d: true`）。

---

## 3. 任务 2 · P2 动效曲线、时长梯队与降级链研磨

- **曲线与时长审计**：全站非冻结 CSS 扫描 `transition: all` 与 `linear` 残余命中数：`0`；严格对齐 `--sv-ease-origin` / `--sv-ease-tactile` / `--sv-ease-breath` 与 `140/240/340/420ms` 梯队；文字揭幕终态强制回归 `transform: none`。
- **非首屏微动效（`r3` 专属，零阻塞首屏）**：
  - `SFX-2-TYPO-SEAM` 锁定 `240ms`（`<= 320ms`）1.5px 蓝缝底线。
  - 新增轻量化插件 `web/public/sv-driver/fx/component/sv-fx-editorial-stagger.js` 经 `SVFxSource.registerPlugin('SFX-4-EDITORIAL-STAGGER', ...)` 注册并登记 `REGISTRY_EXT_v2.json`（`schema_version: 2.4.0`），按需加载由 `sv-tpl-runtime.js` 承接保持 `sv-fx-sfx2-components.js` 纯 `SFX-2`；滚屏实测 `observedCount: 1`、`settledCount: 3`、`unobservedCount: 1`（`60ms` 步进、单区块 `<= 550ms`、`1200ms` 防隐形兜底）。
- **完整降级链与禁区短路**：
  - `r2` 剥离位移改 `200ms` 纯 `opacity`；`prefers-reduced-motion: reduce` 下 `sfx2Tier === "r1"` 且 `staggerTier === "r1"`；`saveData` 同步降级 `r1`；`policy-lite` 页眉跳过 sheen（`headerSheenSkippedOnPolicyLite: true`）。
  - `/checkout*`（`LOCK-Z0`）物理短路：`SVFxSource / SVFxSfx2Components / SVFxEditorialStagger` 全为 `undefined`。

---

## 4. 任务 3 · 全站「三性」加固与现存 Bundle P1/P2 只读靶机并发压测

- **兼容性（Stage 4-B 跑道预铺，不改 `theme.config.json`）**：
  - `SVModelDataPort` 就绪（`dataPortReady: true`），`SVDriver.isTrustedWorkerUrl()` 白名单自检通过（`allowlistPresent: true`）；`catalog / shipping / bundle / promotion / mto / festival` 6 条 Stage 4-B 未配置端点均静默返回 `UNLINKED` 且零报错（`all6SilentUnlinked: true`）。
- **扩容性（现存 Bundle P1/P2 舞台 + 8 项 SFX-2 + Batch 1/2 并发压测）**：
  - Desktop：8 项 SFX-2 全开（`sfx2Count: 8`），升维拖拽期 `SVFrameClock.getStats()` 实测 `state: "running"` / `interactionActive: true`，静止 `>500ms` 自动 `state: "idle-paused"`（`frameClockIdlePaused: true`）；`maxContexts: 1`（`<= 1`）、`abortTo2dMs: 2.1ms`、`maxLongTaskMs: 0ms`、`ascendCls: 0`。
  - Mobile `375px`：舞台容器实测 `stageSelectorFound: true`、`touchAction: "pan-y"`；`<36fps` 触发 `L1` (`THROTTLE_DPR1_NO_MSAA`)、`<24fps` 触发 `L2` (`FALLBACK_2D`, `viewMode: "2d"`)、`overflowX === 0`。
- **延伸性（三方仲裁 + 命名空间保护 + SEO 零漂移）**：
  - Bundle 活跃态运行 `SVElevationArbiter`（`elevated-fx-carrier` 探针）+ `SVGlobalSmartShell` G-0 交接探针，原舞台与滚位无损恢复（`arbiterHandoverRestoreOk: true`、`smartShellG0Ready: true`）。
  - `SVEcoStore.registerSlice()` 核心命名空间防覆盖通过（`ecoStoreCoreNamespaceProtected: true`）；三禁区 `EXCLUSION_ZONE_LOCKED` 拦截通过（`exclusionZoneLockedOk: true`）。
  - 压测全程 SEO 隔离壳 Track A SHA-256 漂移：`0.0%`（前后哈希严格一致：`68ff2eed4020f19eb7623e78ede06ce73c3cb316a7acc2b97b6c5be76d7b029e`）。

---

## 5. 双端 10 张截图与 `0 px #FFFFFF` 纯白核验清单

| # | 文件名 | 视口 | 纯白 `#FFFFFF` 像素数 | 状态 |
| :-: | :--- | :---: | :---: | :---: |
| 01 | `01_hero_hotspot_expanded_desktop_1440x900.png` | Desktop `1440x900` | `0` | PASS |
| 02 | `02_cart_4b_guide_bookmark_desktop_1440x900.png` | Desktop `1440x900` | `0` | PASS |
| 03 | `03_bundle_3d_sfx2_coexist_desktop_1440x900.png` | Desktop `1440x900` | `0` | PASS |
| 04 | `04_reduced_motion_still_desktop_1440x900.png` | Desktop `1440x900` | `0` | PASS |
| 05 | `05_lab_drawer_undo_desktop_1440x900.png` | Desktop `1440x900` | `0` | PASS |
| 06 | `06_hero_hotspot_bottom_slot_mobile_375x812.png` | Mobile `375x812` | `0` | PASS |
| 07 | `07_cart_preview_drawer_bookmark_mobile_375x812.png` | Mobile `375x812` | `0` | PASS |
| 08 | `08_bundle_3d_375px_fov36_mobile_375x812.png` | Mobile `375x812` | `0` | PASS |
| 09 | `09_2d_fallback_arrival_echo_mobile_375x812.png` | Mobile `375x812` | `0` | PASS |
| 10 | `10_customer_care_bookmark_mobile_375x812.png` | Mobile `375x812` | `0` | PASS |
