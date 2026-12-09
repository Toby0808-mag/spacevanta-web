# VERIFY_RUN1A_PERF_4K

- **执行分支**: `ag/theme-v2-bedrock-deep`（基于 Stage 4-B 收口基线 `0c70156e67`；严格不切 `main`、不推送远端）
- **单焦主题**: Run 1-A · `104,294 B` `sv-tpl-runtime.js` 冷热剥离 + 主线程零长任务管线 + Desktop/Mobile 全面 4K 性能系列调度底座（`6K/8K/12K` 预留封存）+ Playwright CDP 4K 双端硬件遥测
- **机读总账**: `verify/ag/run1a_perf_4k_report.json`
- **4 张 `0px #FFFFFF` 基准截图**: `verify/ag/screenshots/run1a-perf-4k/`
- **门禁与零差异回执**: `verify/ag/GATE_AND_DIFF_RECEIPT_RUN1A_PERF_4K.txt`

---

## 1. Skills 与自动化工作流在位状态（`skills_and_automation_preflight`）

- **已激活 Workspace Skills (5)**: `sv-palette-v2-and-softfx`, `sv-perf-4k-cdp`, `sv-tactile-physics-p2`, `sv-vision-optical-fx3`, `sv-visual-oppression-p1`
- **自动化工作流**: `.agent/workflows/sv-precision-autorun.md`（本地 `.git/info/exclude` 隔离生效，不污染 `git status -s`）
- **Tool Policy (`v4.2`) 摘要**: 允许键 `T01`, `T03`, `T04`, `T05`, `T07`, `T08`；本机只读 CLI 探测 `node v22.23.4`, `sips (/usr/bin/sips)`, `gltf-transform 4.5.1`（`TOOLS.md` 仅登记 `T01, T04`）

---

## 2. 冷热剥离前后硬账本（`cold_hot_split_ledger`）

| 资源 / 指标 | 基线（`0c70156e67`） | Run 1-A 收口后 | 净缩减 / 结果 | 目标门禁 |
| :--- | :---: | :---: | :---: | :---: |
| `sv-tpl-runtime.js`（首屏同步微核） | `104,294 B` raw / `24,729 B` gz | **`38,624 B` raw / `12,186 B` gz** | **-65,670 B raw / -12,543 B gz** | `<= 38 KB` raw / `<= 12 KB` gz（PASS） |
| Home 首屏同步 JS 总量 | `469,901 B` raw / `119,018 B` gz | `404,231 B` raw / `106,475 B` gz | -65,670 B raw / -12,543 B gz | PASS |
| Bundle 首屏同步 JS 总量 | `486,877 B` raw / `121,688 B` gz | `421,207 B` raw / `109,145 B` gz | -65,670 B raw / -12,543 B gz | PASS |
| Cart 4B 首屏同步 JS 总量 | `280,953 B` raw / `68,749 B` gz | `215,283 B` raw / `56,206 B` gz | -65,670 B raw / -12,543 B gz | PASS |
| 异步商业数据分片 `sv-tpl-runtime-commerce.js` | 合入主包（阻塞首屏） | `58,796 B` raw / `13,667 B` gz | Home `load` 后空闲帧预热；商业路由按需即刻拉取 | PASS |
| 异步 SEO 审计分片 `sv-tpl-runtime-audit.js` | 合入主包（阻塞首屏） | `5,300 B` raw / `1,964 B` gz | 空闲帧延迟加载（带到达参数时直通） | PASS |
| 客服助教组件 `sv-customer-help.js` | 主线程空闲直接全树巡检 | `21,102 B` raw / `6,226 B` gz | 桩对象按需唤起 + `MutationObserver` 元素级过滤 | PASS |
| Home `loadEventStart` 前延迟分片净跳过 | 未隔离 | **`preLcpDeferredSkippedOnHome: true`** | `preLcpScriptCountHome: 14`（0 个 commerce/audit/help pre-LCP 请求） | PASS |

---

## 3. 双端 4K 性能系列 CDP 硬件实证（`4x CPU Throttle`）

| 审计视角 / 视口 | LCP | CLS | 4× 节流 `>50ms` 长任务数 | `p95InpMs` | Overflow-X | 焦点主图 `currentSrc` / `naturalWidth` |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| Desktop 4K Home (`3840x2160`, Chromium CDP) | `541.8 ms` | **`0`** | **`0`** | **`63.5 ms`** | `0` | `img.myshopline.com/...?w=3840&h=3840`（Hero `2048px` / Scene `2048px`） |
| Mobile 3× Retina Home (`375x812 @ DPR3`, Chromium CDP) | `496.6 ms` | **`0`** | **`0`** | — | `0` | `img.myshopline.com/...?w=3840&h=3840`（Hero `682px` Retina 对等） |
| Mobile 3× Retina Home (`375x812 @ DPR3`, WebKit) | — | — | — | — | `0` | `img.myshopline.com/...?w=3840&h=3840`（`dpr: 3`） |
| Bundle 3-Wing Stage (`1440x900`, 4× 高频池筛选) | — | **`0`** | **`0`** | **`33.9 ms`** | `0` | Stage 缩略图 `home-hero-4000k.webp?w=640` (`loading="lazy" decoding="async"`) |

- **CDP 硬件计数指标（Desktop `3840x2160`）**: `JSHeapUsedSize: 2,444,448 B`、`JSHeapTotalSize: 5,029,888 B`、`LayoutDuration: 0.100605 s`、`RecalcStyleDuration: 0.068791 s`、`ScriptDuration: 0.078904 s`、`TaskDuration: 0.8105 s`。
- **CDP 硬件计数指标（Mobile `375x812 @ DPR3`）**: `JSHeapUsedSize: 2,429,000 B`、`JSHeapTotalSize: 5,029,888 B`、`LayoutDuration: 0.066891 s`、`RecalcStyleDuration: 0.084025 s`、`ScriptDuration: 0.040608 s`、`TaskDuration: 0.311501 s`。
- **长页面 `content-visibility: auto` 下滑全绿**: `/pages/routines` (`CLS: 0`)、`/pages/about` (`CLS: 0`)、`/blogs/journal` (`CLS: 0`)、`/pages/quality-lab-reports` (`CLS: 0`)。
- **关键主线程长任务清零根因收口**:
  1. 修复 `sv-customer-help.js` `MutationObserver` 对普通 `childList` 文本更新误触发全页 `[data-sv-zone="Z1"]` `getBoundingClientRect()` 重排问题；
  2. 在 `sv-tpl-home.css` 为 `.sv-home-hero__media` 与 `.sv-home-hotspots` 施加 `contain: layout style`，并改用零布局读取的微任务合并同步（消除 4K 下全树 415 节点重排）；
  3. 在 `sv-fx-sfx2-components.css` 将 `.sv-hotspot-core` 的 `width/height` 过渡改为 GPU `transform: scale(...)` 合成过渡。

---

## 4. `SVAssetTierNegotiator` 4K 系列四档与 L1 熔断矩阵（`negotiator_4k_series_proof`）

- **协议锁定**: `activePerformanceSeries: "4k"`、`reservedFutureSeries: ["6k", "8k", "12k"]`、`allowAbove4k: false`、全站实测 **`above4kRequestsCount === 0`**。
- **Desktop P-A (`3840px`)**: `allowedLod: "4k"`、`maxTexturePx: 4096`、`dprCap: 2`、`adaptiveWebglDprRange: [1, 2]`、`skipExternalFxScripts: false`。
- **Mobile P-A (`375px @ DPR3`)**: `allowedLod: "4k"`、`maxTexturePx: 4096`、`cssRetinaNativeDpr: 3`、`dprCap: 2`、`adaptiveWebglDprRange: [1.5, 2]`、`effectiveWebglDpr: 2`、`l1StepDownDpr: 1`。
- **Mobile P-A `L1-throttled` 联动**: 触发 `L1` 时瞬降为 **`effectiveWebglDpr: 1`**（保留 4K 2D 基础呈现与触感交互）。
- **P-B 档**: `allowedLod: "2k"`、`maxTexturePx: 2048`、`dprCap: 1.5`。
- **P-C 档 (`r1` / `prefers-reduced-motion`)**: `allowedLod: "1k"`、`maxTexturePx: 1024`、`dprCap: 1`、`skipExternalFxScripts: true`、`domAttr: "p-c-tier"`、`skippedExternalFxScripts: true`（物理跳过 `sv-fx-opening-seam.js` 与 `sv-fx-page-spatial-v2.js/.css` 注入，Hero `srcset` 最高 `1280w`，`heroHasAbove1280InSrcset: false`）。

---

## 5. Stage 4-B 实网交互零回归与 4 张 `0px #FFFFFF` 截图清单

- **三站 `/bundle/pool` 与 `/bundle/offer` 实网验真**:
  - `en-us`: **39** 款 / 4 Dietary pills，`3/6` 触发 `5% Routine Saving (SV-ROUTINE-5)`，Z1 `$135.85`；
  - `en-gb`: **39** 款 / 4 Dietary pills，`3/6` 触发 `5% Routine Saving (SV-ROUTINE-5)`，Z1 **`£108.68`**；
  - `en-ca`: **14** 款非食饮隔离 / 0 Dietary pills / `hasCocoa: false` / `hasHkd: false`。
- **Cart 4B 邮编四态与按需 `SVCustomerHelp`**:
  - `en-us` `10001`: `postcodeStatus: "standard"`, `checkoutLocked: false`, `allBaseFree: true`；
  - `en-ca` `Y1A 1A1`: `postcodeStatus: "remote"`, `areaState: "REMOTE"`, `remoteSurchargeMinor: 10000` (`C$100.00` = Regular Sea `5000` + MTO 7-Day `5000`)；
  - `en-us` `99501`: `postcodeStatus: "restricted"`, `checkoutLocked: true`（原地锁单不阻断结算页之外交互）；点击帮助按需拉起 `SVCustomerHelp v1.0.0`（`helpOpen: true`）；5 张 Cart 缩略图全部命中 `?w=640&h=640` + `loading="lazy" decoding="async"`。
- **LOCK-Z0 & SEO 4 态**: `/checkout` 物理短路（`hasRuntime: false`, `hasFoundation: false`）；Home / Bundle / Cart / Scene 3D 与 2D SHA-256 严格一致（`driftPct: 0`）；全流程 `consoleErrorsCount: 0`, `pageErrorsCount: 0`。

| # | 文件名 | 视口 / 分辨率 | 总像素数 | 纯白 `#FFFFFF` 像素数 | 状态 |
| :-: | :--- | :---: | :---: | :---: | :---: |
| 01 | `01_run1a_home_4k_desktop_3840x2160.png` | Desktop `3840x2160` | `8,294,400` | **`0`** | PASS |
| 02 | `02_run1a_home_retina4k_mobile_375x812_dpr3.png` | Mobile `375x812 @ DPR3` (`1125x2436`) | `2,740,500` | **`0`** | PASS |
| 03 | `03_run1a_bundle_4k_stage_desktop_1440x900.png` | Desktop `1440x900` | `1,296,000` | **`0`** | PASS |
| 04 | `04_run1a_cart_zero_regression_desktop_1440x900.png` | Desktop `1440x900` | `1,296,000` | **`0`** | PASS |
