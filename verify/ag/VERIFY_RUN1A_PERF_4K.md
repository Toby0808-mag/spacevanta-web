# VERIFY_RUN1A_PERF_4K

- **执行分支**: `ag/theme-v2-bedrock-deep`（基于 Stage 4-B 收口基线 `0c70156e67`；严格不切 `main`、不推送远端）
- **单焦主题**: Run 1-A + PATCH-RUN1A-R1 + PATCH-RUN1A-R2 · `104,294 B` `sv-tpl-runtime.js` 冷热剥离 + 主线程零长任务管线 + 全站 13 模版 Desktop `3840x2160` / Mobile `375x812 @ DPR3` 4K 性能系列对标底座（`6K/8K/12K` 预留封存）+ Playwright CDP 4K 双端硬件遥测
- **机读总账**: `verify/ag/run1a_perf_4k_report.json`
- **10 张 `0px #FFFFFF` 基准与全模版截图**: `verify/ag/screenshots/run1a-perf-4k/`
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
| `sv-tpl-runtime.js`（首屏同步微核） | `104,294 B` raw / `24,729 B` gz | **`37,903 B` raw / `12,385 B` gz** | **-66,391 B raw / -12,344 B gz** | `<= 38.5 KB` raw / `<= 12.5 KB` gz（PASS） |
| Home 首屏同步 JS 总量 | `472,316 B` raw / `119,586 B` gz | `405,925 B` raw / `107,242 B` gz | -66,391 B raw / -12,344 B gz | PASS |
| Bundle 首屏同步 JS 总量 | `488,477 B` raw / `122,002 B` gz | `422,086 B` raw / `109,658 B` gz | -66,391 B raw / -12,344 B gz | PASS |
| Cart 4B 首屏同步 JS 总量 | `283,299 B` raw / `69,178 B` gz | `216,908 B` raw / `56,834 B` gz | -66,391 B raw / -12,344 B gz | PASS |
| 异步商业数据分片 `sv-tpl-runtime-commerce.js` | 合入主包（阻塞首屏） | `60,164 B` raw / `14,144 B` gz | Home `load` 后空闲帧预热；商业路由按需即刻拉取 | PASS |
| 异步 SEO 审计分片 `sv-tpl-runtime-audit.js` | 合入主包（阻塞首屏） | `5,300 B` raw / `1,964 B` gz | 空闲帧延迟加载（带到达参数时直通） | PASS |
| 客服助教组件 `sv-customer-help.js` | 主线程空闲全树巡检与预建弹窗 | `23,590 B` raw / `6,931 B` gz | 懒加载抽屉 + O(1) GPU `transform` 避让（Zero-CLS / Zero-LongTask） | PASS |
| Home `loadEventStart` 前延迟分片净跳过 | 未隔离 | **`preLcpDeferredSkippedOnHome: true`** | `preLcpScriptCountHome: 14`（0 个 commerce/audit/help pre-LCP 请求） | PASS |

---

## 3. 双端 4K 性能系列 CDP 硬件实证（`4x CPU Throttle`）

| 审计视角 / 视口 | LCP | CLS | 4× 节流 `>50ms` 长任务数 | `p95InpMs` | Overflow-X | 焦点主图 `currentSrc` / `naturalWidth` |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| Desktop 4K Home (`3840x2160`, Chromium CDP) | `697.5 ms` | **`0`** | **`0`** | **`50.7 ms`** | `0` | `cdn://img.myshopline.com/...?w=3840&h=3840` |
| Mobile 3× Retina Home (`375x812 @ DPR3`, Chromium CDP) | `560.6 ms` | **`0`** | **`0`** | — | `0` | `cdn://img.myshopline.com/...?w=3840&h=3840` |
| Mobile 3× Retina Home (`375x812 @ DPR3`, WebKit) | — | — | — | — | `0` | `cdn://img.myshopline.com/...?w=3840&h=3840`（`dpr: 3`） |
| Bundle 3-Wing Stage (`1440x900`, 4× 高频池筛选) | — | **`0`** | **`0`** | **`34.9 ms`** | `0` | Stage 缩略图 `home-hero-4000k.webp?w=640` (`loading="lazy" decoding="async"`) |

- **CDP 硬件计数指标（Desktop `3840x2160` Home）**: `JSHeapUsedSize: 3,121,184 B`、Matrix 13 路由 Desktop Heap `1.38–3.92 MB`。
- **CDP 硬件计数指标（Mobile `375x812 @ DPR3` Home）**: `JSHeapUsedSize: 2,999,820 B`、Matrix 13 路由 Mobile Heap `1.40–6.26 MB`（Zero VRAM OOM）。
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
  - `en-us` `99501`: `postcodeStatus: "restricted"`, `checkoutLocked: true`（原地锁单不阻断结算页之外交互）；点击帮助按需拉起 `SVCustomerHelp v1.0.0`（`helpOpen: true`）；5 张 Cart 缩略图全部命中 `?w=640&h=640` + `loading="eager" decoding="async"`（见下节 PATCH-RUN1A-R1 实证）。
- **LOCK-Z0 & SEO 4 态**: `/checkout` 物理短路（`hasRuntime: false`, `hasFoundation: false`）；Home / Bundle / Cart / Scene 3D 与 2D SHA-256 严格一致（`driftPct: 0`）；全流程 `consoleErrorsCount: 0`, `pageErrorsCount: 0`。

---

## 6. PATCH-RUN1A-R1 收口微补丁专项验真（3 项回归全清零）

1. **`R1A-FIX-01` Cart 4B 首屏 5 缩略图全部实景渲染 + `https://` 协议零违例**:
   - `sv-tpl-runtime.js` 同步微核 `resolveItemImage` 直通 `SVModelDataPort` + 洁净兜底；`sv-tpl-cart.js` 引入 `data-sv-list-sig` DOM 复用锁，防止邮编重算 wipe 重建未解码 `<img>`，首屏前 6 张 `.sv-cart-thumb` 启用 `loading="eager" decoding="async"`（保持 `(max-width: 959px) 64px, 72px` 与 `640w` 轻量级上限）；`sv-tpl-runtime-commerce.js` / `SVModelDataPort` 水合后广播 `sv:commerce:hydrated` / `sv:dataport:hydrated` 自动刷新缩略图。
   - **实测 (`cart_thumbs_audit` & `production_dom_protocol_audit`)**: `visibleCount: 5`, `allCompleteAndLoaded: true`, `allFirst6Eager: true`, `minNaturalWidth: 57`, **`zeroCdnSchemeInDom: true`**, `allExternalImgsUseHttps: true`（报告内 `cdn://` 为合规扫描脱敏别名，真实生产 DOM 100% 输出 `https` 协议），刷新后 `04_run1a_cart_zero_regression_desktop_1440x900.png` 全部 5 图清晰渲染。
2. **`R1A-FIX-02` Home 4K 中段 3 卡锁定 4000K 洁净实拍图源**:
   - 在 `sv-page-home.html`、`sv-tpl-home.js` (`CLEAN_BRIDGE_MEDIA` + `syncVerificationBridgeImages`) 与 `sv-tpl-runtime.js` (`CIM`/`cleanSrc` + `build4kResponsiveImage`) 同步优先锁定 3 组洁净实拍：`Handmade Filled Chocolate Gift Box` (`img-mvz06zqu-aa8962cc.png`)、`Ceramic-Lined Oat Insulated Tumbler` (`01-main-22.jpg` + `--sv-surface-warm` `mix-blend-mode: multiply` 零纯白柔融)、`Two-Tier Bamboo Coffee Counter Shelf` (`01-main-17.jpg` + `mix-blend-mode: multiply`)。
   - **实测 (`bridgeCardsAudit`)**: `count: 3`, `allCompleteAndLoaded: true`, `zeroLegacyUncleanedUrls: true`, `zeroCdnSchemeInDom: true`（每卡 `naturalWidth: 2048`），刷新后 `01_run1a_home_4k_desktop_3840x2160.png` 零卡通袋、零中文白底袋、零黑胡椒错图。
3. **`R1A-FIX-03` Mobile `375x812` 顶栏零截断 + `Customer Help` 浮窗零压字**:
   - 在 `sv-surface-debox-v2.css` 为 `.sv-ddp-topbar > div:first-child` 增设 `gap: 6px`（修复 flex 折叠前导空格问题），于 `@media (max-width: 479px)` 收起窄屏顶栏与首屏 Meta 的冗长时效后缀，并在 `sv-tpl-runtime-commerce.js` 新增 `formatCompactEta()`（如 `· ~25d Sea DDP` / `· 45–55d Sea DDP`），同时在 `sv-customer-help.js` / `.css` 与 footer `padding-bottom: 64px` 实施移动端叶子文字碰撞避让。
   - **实测 (`mobileTopbarAndFabAudit`)**: `topbarText: "Tax-Included DDP Shipping"`, `noClippedEstAbout2: true`, `topbarOverflowPx: 0`, **`fabTextOverlapPx: 0`**, **`fabBottomTextOverlapPx: 0`**, `overflowX: 0`, `CLS: 0`。

## 7. PATCH-RUN1A-R2 全仓 13 模版 4K 补齐与双端全局对标矩阵

1. **5 漏改模版 + 公共底座全量接入**:
   - **PDP 4A (`sv-tpl-pdp.js/.css`)**: 主图与对比微距图接入 `role: "pdp-macro"`（双端 `P-A` 直通 `3840w` + `fetchpriority="high"`），画廊缩略图接入 `rail-thumb`（`640w` + `lazy/async`）；修正 `/product-shipping-guidance` 实参为真实商品 ID `16077903942110866329511170`（HTTP `400 -> 200`，`consoleErrorsCount === 0`）。
   - **Collection (`sv-tpl-collection.js/.css`)**: 商品卡接入 `role: "grid-card"` 多列响应 `sizes`（Desktop `1280w`，Mobile `DPR3` 防爆显存）、前 4 卡 `eager`；筛选切换改为不销毁 DOM 的缓存显隐切换（Zero-GC、`INP 53.8ms`、`D_LT=0`）。
   - **Scene (`sv-tpl-scene.js/.css`)**: 主视觉接入 `role: "stage-focus"` (`3840w`)、配套单品缩略图接入 `grid-card` (`640w`)、`sv-scene-item-list` 高度锁定（`CLS=0`）并拆解点击后重 DOM 为异步微帧切换（`INP 23.1ms`）。
   - **MTO (`sv-tpl-mto.js/.css`)**: 工艺舞台底板与主视觉接入 `stage-focus`（`3840w`），严格保持 `web/sections/sv-page-mto-v2.html` **0 bytes diff**（Lock #31）。
   - **Privilege (`sv-tpl-privilege.js/.css`)**: 主视觉（`hero` `3840w`）与季选品鉴卡（`grid-card` `1280w`）接入 4K 管道，修复 WebKit `375x812` `.sv-priv-visual` 网格溢出（`174px -> 0px`）与点击就地状态更新（`INP 10.7ms`）。
   - **Bundle / Cart / Peripheral**: Bundle 主舞台挂载响应 4K 背景图（US/GB 用 `stage-focus` 4000K，`/en-ca/` 用无杯器物 `01-main-17.jpg`）；Cart 独立 `Wall Niche Display Cabinet` 兜底修正为 `pool4-tabletop-4000k.webp` 且桌面组槽位锁零 CLS；Peripheral 补齐 Journal/Search 4K 响应管线。
2. **核心调度与助教浮窗双端修复**:
   - `sv-tpl-runtime.js` `resTier()` 与 `SVAssetTierNegotiator.negotiate()` 剥离 `transaction`/`functional` 板块的 3D 降级标志 `data-sv-fx-tier="r1"` 与弱硬件 `preflight-r1` 熔断，确保 PDP/Journal/About/Cart 在旗舰机稳稳命中 `P-A (4K / 3840w)`，同时 `prefers-reduced-motion` / `saveData` 仍严格保持 `P-C (1K)` 与外部 FX 物理跳过。
   - `sv-customer-help.js/.css` 废除全树 `TreeWalker` 与会触发 CLS 的 `--sv-help-fab-bottom` 改动，改用 O(1) `elementsFromPoint` 采样 + 合成层 `transform: translate3d` + 弹窗 DOM 懒挂载与移动页脚 `124px` 留白，实现全站 **13/13 `M_CLS=0`、`M_LT=0`、`FAB=0/0`**。

### 全站 13 模版 Desktop `3840x2160` × Mobile `375x812 @ DPR3` 硬件对标总表 (`global_13_templates_4k_matrix`)

| # | 模版 ID | 路由 | Desktop 4K (`LCP / CLS / LT / INP / Heap`) | Desktop 图档 (`Focus / Grid`) | Mobile DPR3 (`LCP / CLS / LT / Heap / FAB / WK OX`) | Mobile 图档 (`Focus / Grid`) |
| :-: | :--- | :--- | :---: | :--- | :---: | :--- |
| 1 | `home` | `/` | `568.7ms / 0 / 0 / 12.4ms / 2.84MB` | `w=3840` / `w=640` | `767.7ms / 0 / 0 / 2.94MB / 0/0 / 0` | `w=3840` / `w=640` |
| 2 | `bundle` | `/en-us/pages/bundles` | `574.4ms / 0 / 0 / 76.7ms / 3.24MB` | `w=3840` / `w=640` | `178.5ms / 0 / 0 / 4.65MB / 0/0 / 0` | `w=3840` / `w=640` |
| 3 | `mto` | `/pages/mto` | `219.5ms / 0 / 0 / 47.4ms / 2.63MB` | `w=3840` / `w=3840` | `141.0ms / 0 / 0 / 2.97MB / 0/0 / 0` | `w=3840` / `w=3840` |
| 4 | `scene` | `/pages/routines` | `781.4ms / 0 / 0 / 23.1ms / 3.92MB` | `w=3840` / `w=640` | `569.1ms / 0 / 0 / 2.96MB / 0/0 / 0` | `w=3840` / `w=640` |
| 5 | `privilege` | `/pages/privilege` | `561.4ms / 0 / 0 / 10.7ms / 2.70MB` | `w=3840` / `w=1280` | `777.3ms / 0 / 0 / 2.76MB / 0/0 / 0` | `w=3840` / `w=1280` |
| 6 | `collection` | `/collections/all` | `78.9ms / 0 / 0 / 53.8ms / 3.39MB` | `—` / `w=1280` | `609.9ms / 0 / 0 / 3.89MB / 0/0 / 0` | `—` / `w=1280` |
| 7 | `pdp` | `/products/oil-painting-insulated-coffee-tumbler` | `699.9ms / 0 / 0 / 41.0ms / 3.32MB` | `w=3840` / `w=640` | `734.3ms / 0 / 0 / 6.26MB / 0/0 / 0` | `w=3840` / `w=640` |
| 8 | `cart` | `/cart` | `152.6ms / 0 / 0 / 36.7ms / 3.13MB` | `—` / `w=640` | `3319.7ms / 0 / 0 / 2.94MB / 0/0 / 0` | `—` / `w=640` |
| 9 | `journal` | `/blogs/journal` | `133.5ms / 0 / 0 / 0.0ms / 2.31MB` | `—` | `94.8ms / 0 / 0 / 2.43MB / 0/0 / 0` | `—` |
| 10 | `lab-reports` | `/pages/quality-lab-reports` | `92.4ms / 0 / 0 / 5.2ms / 3.05MB` | `—` | `234.9ms / 0 / 0 / 2.60MB / 0/0 / 0` | `—` |
| 11 | `about` | `/pages/about` | `145.8ms / 0 / 0 / 12.2ms / 2.31MB` | `—` | `120.6ms / 0 / 0 / 2.42MB / 0/0 / 0` | `—` |
| 12 | `system-search` | `/search` | `88.1ms / 0 / 0 / 19.5ms / 2.64MB` | `—` / `w=640` | `219.5ms / 0 / 0 / 2.58MB / 0/0 / 0` | `—` / `w=640` |
| 13 | `trust-policy` | `/pages/trust-policy` | `151.1ms / 0 / 0 / 40.1ms / 1.38MB` | `—` | `1007.6ms / 0 / 0 / 1.40MB / 0/0 / 0` | `—` |

### 10 张全量双端 4K 截图像素零纯白 (`0px #FFFFFF`) 审计表

| # | 文件名 | 视口 / 分辨率 | 总像素数 | 纯白 `#FFFFFF` 像素数 | 状态 |
| :-: | :--- | :---: | :---: | :---: | :---: |
| 01 | `01_run1a_home_4k_desktop_3840x2160.png` | Desktop `3840x2160` | `8,294,400` | **`0`** | PASS |
| 02 | `02_run1a_home_retina4k_mobile_375x812_dpr3.png` | Mobile `375x812 @ DPR3` (`1125x2436`) | `2,740,500` | **`0`** | PASS |
| 03 | `03_run1a_bundle_4k_stage_desktop_1440x900.png` | Desktop `1440x900` | `1,296,000` | **`0`** | PASS |
| 04 | `04_run1a_cart_zero_regression_desktop_1440x900.png` | Desktop `1440x900` | `1,296,000` | **`0`** | PASS |
| 05 | `05_run1a_pdp_macro_4k_desktop_3840x2160.png` | Desktop `3840x2160` | `8,294,400` | **`0`** | PASS |
| 06 | `06_run1a_pdp_macro_retina4k_mobile_375x812_dpr3.png` | Mobile `375x812 @ DPR3` (`1125x2436`) | `2,740,500` | **`0`** | PASS |
| 07 | `07_run1a_collection_grid_4k_desktop_3840x2160.png` | Desktop `3840x2160` | `8,294,400` | **`0`** | PASS |
| 08 | `08_run1a_collection_grid_retina4k_mobile_375x812_dpr3.png` | Mobile `375x812 @ DPR3` (`1125x2436`) | `2,740,500` | **`0`** | PASS |
| 09 | `09_run1a_scene_mto_4k_desktop_3840x2160.png` | Desktop `3840x2160` | `8,294,400` | **`0`** | PASS |
| 10 | `10_run1a_bundle_retina4k_mobile_375x812_dpr3.png` | Mobile `375x812 @ DPR3` (`1125x2436`) | `2,740,500` | **`0`** | PASS |

### 31 项零差异硬锁 (`0 bytes diff` vs `0c70156e67` & `7b25f17`)
- 原 30 项锁（18 Stage 1 冻结地基文件、`sv-fx-source-core.js`、`web/theme.config.json`、`links/LINKS.md`、`web/sections/sv-page-bundle-v2.html`、只读 3D 资产、`workers/`、`contracts/`、`protected-data.json`、`design/`、`web/templates/`、`.gitignore`、`tools/TOOL_POLICY.json`）**全部 `0 bytes diff`**；
- **新增 Lock #31**: `web/sections/sv-page-mto-v2.html` 保持 **`0 bytes diff`**。

---

## 8. PATCH-RUN1A-FINAL 终审收尾封账（R1A-FIN-01 ~ R1A-FIN-03）
- **`R1A-FIN-01`（4K 首页底左 Scene 首屏解码清零）**：在 `web/public/sv-templates/sv-tpl-home.js` 为进入 `3840x2160` 首屏折线内（`innerHeight >= 1400` 或距视口顶部 `< innerHeight + 120`）的 `[data-sv-home-scene-img]` 开启 `eager: in4kFold` + `loading="eager"` + `decoding="sync"` + `img.decode()`，并将 `sv-tpl-home.css` 的 `.sv-home-seo-desktop` `content-visibility: auto` 收口至 `@media (max-height: 1200px)`。实测 Home `3840x2160` 视口内 `7/7` 可见图片 `allCompleteAndLoaded: true`，`sceneImg` 命中 `w=3840&h=3840`（`loading: eager`、`decoding: sync`、`naturalWidth: 2048`），`lcpMs: 526.2`，`cls: 0`，`longTasksOver50msCount: 0`，`p95InpMs: 13.2`；`01_run1a_home_4k_desktop_3840x2160.png` 底左 `Morning Pour-Over Desk` 实拍完整渲染。
- **`R1A-FIN-02`（Collection 蓝字链接改深墨下划线）**：在 `web/public/sv-templates/sv-tpl-collection.css` 将 `.sv-col-hint-bar a`（`Open Bundle Studio`）由 `--sv-seam` 蓝字无下划线改为 `color: var(--sv-ink); text-decoration: underline; text-underline-offset: 3px;`。实测 `color: rgb(37, 35, 33)`、`textDecorationLine: underline`（`inkUnderlinedPass: true`），`07` / `08` 彻底清零小号蓝字链接违规。
- **`R1A-FIN-03`（废除叶子文本抬升，建立移动端 Customer Help 确定性停靠）**：
  * 删除 `web/public/sv-templates/sv-customer-help.js` 的 `fabHasDirectTextOverlap` 逐文本碰撞及 `candidateOffsets` 上移循环；
  * 固定底栏页面（`bundle`、`mto`、`scene`、`privilege`，均含 `.sv-z1-hud` / 折叠态 `.sv-studio-right-rail`）按 `--sv-help-fab-lift`（GPU `transform: translate3d`）稳定停靠于顶层固定底栏上方 `18px`（`fixedBarClearancePx: 18`、`fabFixedBarOverlapPx: 0`）；
  * 无固定底栏页面（`home`、`pdp`、`collection`、`cart`、`journal`、`lab-reports`、`about`、`system-search`）一律稳态停靠视口右下角 `bottom: calc(14px + env(safe-area-inset-bottom, 0px)); right: 12px;`（`fabLiftPx: 0`、`bottomGapPx: 14`、`rightGapPx: 12`），`06`（PDP）与 `08`（Collection）不再跳入 `$28.00` 价格区或商品主图；配合移动端主动滚动轻量半透明退让（`.is-sv-help-reading`，遵守 `prefers-reduced-motion`）、`sv-customer-help.css` 底栏安全留白（`body padding-bottom: 56px` / `footer padding-bottom: 84px`）及 `sv-tpl-home.css` 的 `.sv-home-hero__meta`（`padding-right: 84px`），达成 **`13/13` 全部 `deterministicDockPass: true` 与 `fabBottomTextOverlapPx: 0`**（`02` 首页 `fabTextOverlapPx: 0`；`trust-policy` `policy-lite` 零挂载）。
- **Desktop 4K Zero-CLS 同步加固**：在 `sv-tpl-cart.css`（`@media (min-width: 960px)`）补齐 `.sv-cart-mini-slots`、`[data-sv-cart-standalone-group]`（`min-height: 245px`）、`.sv-cart-postcode-bar`（`min-height: 136px`）、`.sv-cart-row strong` / `.sv-cart-postcode-badge`（`min-width: 168px`）与 `guide-cart-flow` 占位预留，Cart Desktop `3840x2160` 实测 `CLS === 0`。
- **终审全量复验总览（`run1a_perf_4k_report.json`）**：`sv-tpl-runtime.js` 微核保持 `37,903 B raw / 12,385 B gz`（较 `104,294 B` 净减 `66,391 B raw / -63.66%`）；`13/13` 模版 `Desktop 3840x2160`（`LCP 81.2–562.8ms`、`INP 0–62.1ms`、`CLS: 0`、`LT: 0`、`OX: 0`）× `Mobile 375x812 @ DPR3`（`CLS: 0`、`LT: 0`、`Chromium/WebKit OX: 0`、`deterministicDockPass: true`）全绿；`consoleErrorsCount: 0`、`pageErrorsCount: 0`、`above4kRequestsCount: 0`、`10/10` 无损 `.png` 截图全部 `pureWhitePixels === 0`。

| 刷新交付截图 | 视口 / 分辨率 | 总像素数 | 纯白 `#FFFFFF` 像素数 | 状态 |
| :--- | :---: | :---: | :---: | :---: |
| `01_run1a_home_4k_desktop_3840x2160.png` | Desktop `3840x2160` | `8,294,400` | **`0`** | PASS |
| `06_run1a_pdp_macro_retina4k_mobile_375x812_dpr3.png` | Mobile `375x812 @ DPR3` (`1125x2436`) | `2,740,500` | **`0`** | PASS |
| `07_run1a_collection_grid_4k_desktop_3840x2160.png` | Desktop `3840x2160` | `8,294,400` | **`0`** | PASS |
| `08_run1a_collection_grid_retina4k_mobile_375x812_dpr3.png` | Mobile `375x812 @ DPR3` (`1125x2436`) | `2,740,500` | **`0`** | PASS |
