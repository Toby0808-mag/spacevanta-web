# VERIFY_RUN1B_VISUAL_P1

- **执行分支**: `ag/theme-v2-bedrock-deep`（基于已对齐的 Run 1-A `FULL_PASS @ 99e80f55df` / 锚点 `3086f60`）
- **单焦主题**: Batch 1 · Run 1-B · Mobile `375px`（`@ DPR 3`）全出血 `78%–86%` 器物迫近与 `14–18px` 暖纸负向咬合 + Desktop `1440px+` 至 `3840x2160` 4K 宽屏建筑级尺度扩张与 `--sv-gunmetal-deep` 暗房对比 + `/en-ca/` 加拿大站 Bundle 纯器物 4K 舞台封账 + 全站 P1 核心转化热区（`>= 44x44px`、`INP <= 100ms`、`:focus-visible` 100% 可见、`LOCK-Z1` 零动效隔离）
- **机读总账**: `verify/ag/run1b_visual_p1_report.json`
- **6 张 `0px #FFFFFF` 实机核验截图**: `verify/ag/screenshots/run1b-visual-p1/`
- **门禁与零差异回执**: `verify/ag/GATE_AND_DIFF_RECEIPT_RUN1B_VISUAL_P1.txt`

---

## 1. 任务 1 · Mobile `375x812 @ DPR 3` 全出血迫近与暖纸负向咬合

| 模板路由 | 全出血媒体宽度 | 焦点主体横向占比 | Z-Front 负向咬合量 | Z-Front vs Z-Mid 层叠 | 滚屏 `0/120/240` 眉标遮挡 | `touch-action` / `overflowX` | 首屏露全（Eyebrow + H1 + CTA） |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Home (`/`) — Chromium CDP | **`375 px`** | **`78.8%`**（`78%–86%` 达标） | **`16 px`** | `zIndex: 10 > 1` | **`0 px`** | `pan-y` / **`0`** | **`true`**（`ctaFabOverlapAreaPx: 0`） |
| Home (`/`) — WebKit DPR3 | **`375 px`** | 同源居中对齐 | **`16 px`** | `zFront > zMid: true` | **`0 px`** | `pan-y` / **`0`** | PASS |
| Scene (`/pages/routines`) | **`375 px`** | 全出血 4:3 近景 | **`16 px`** | `zIndex: 10 > 1` | **`0 px`** | `pan-y` / **`0`** | — |
| PDP 4A (`/products/...`) | **`375 px`** | 全出血 4:3 近景 | **`16 px`** | `zIndex: 10 > 1`（`translateZ: 16px > 0`） | **`0 px`** | `pan-y` / **`0`** | 双行定高 96px Tab + Slider + H1 + `$28.00` |

---

## 2. 任务 2 · Desktop `3840x2160` 4K 宽屏建筑尺度与深岩枪灰对比度

| 指标 | Run 1-A 基线（`3840x2160`） | Run 1-B 扩张后（`3840x2160`） | 验证结果 |
| :--- | :---: | :---: | :--- |
| Home 主容器宽 / 占屏比 | `1400 px` (`36.46%`) | **`2400 px` (`62.5%`)** | 消除两侧空旷留白，左下 `Morning Pour-Over Desk` 100% 饱满出图（`loading="eager"`, `naturalWidth > 0`） |
| Collection 主容器宽 / 占屏比 | `1320 px` (`34.38%`) | **`2560 px` (`66.67%` · 5 列矩阵 · 39 款)** | 彻底解决 `07` 窄列问题，`Open Bundle Studio` 保持 `--sv-ink` (`rgb(37, 35, 33)`) 下划线且字距正常 |
| POOL-12 `About` / `Journal` & `policy-lite` 阅读栏 | `760 px` | **`760 px`** | 严守 POOL-12 窄栏阅读锁不动 |
| `--sv-gunmetal-deep` 暗房对比带 | `--sv-gunmetal` | **`rgb(33, 37, 46)`**（`.sv-home-gunmetal` 与质检 Craft Archive 入口带，金属占比 `7.28% <= 14%`） | `--sv-paper` 对比度 **`13.66:1` (AAA)**；`--sv-silver` 对比度 **`10.92:1` (AAA)**；等宽工艺尺 `"DONGGUAN QC ARCHIVE · 0.2MM TOLERANCE · BATCH-VERIFIED LAYERS"` |

---

## 3. 任务 3 · `/en-ca/` Bundle 纯器物 4K 初始舞台封账

- **路由实测（Desktop `1440x900` + Mobile `375x812 @ DPR3` WebKit）**：
  - 舞台背景移除原 `sv-surface-debox-v2.css` 内硬编码 `home-hero-4000k.webp` CSS 底图（实测 `cssBackgroundImage: "none"`），杜绝 `/en-ca/` 首帧露冷咖杯底图；
  - `<img data-sv-bundle-stage-backdrop>` 实测加载纯非食饮木质双层台面置物架（`cdn://img.myshopline.com/.../01-main-17.jpg?w=2048&h=2048`，fallback 锁至 `/public/sv-copy/samples/pool4-tabletop-4000k.webp`），`backdropIsPureTabletop === true`、`dietaryPillsCount === 0`、`catalogCount === 14`、`overflowX === 0`。

---

## 4. 任务 4 · 全站地基 P1 核心转化热区（`>= 44x44px`）与隔离门禁

| 页面 / 组件区间 | 检查热区数 | 最小实测命中尺寸（`W × H`） | 达标率 | 说明 |
| :--- | :---: | :---: | :---: | :--- |
| Home Desktop 4K (`HP-01..03`, Close/CTA, CTAs, Craft, Scene Tabs, Funnel) | `15` | `44 × 44 px` | **100%** | 3 枚热珠点击展开 `overlapAreaPx === 0`、`clipped === false` |
| Home Mobile 375px | `9` | `44 × 44 px` | **100%** | 与底部 `Customer Help` 零重叠（`ctaFabOverlapAreaPx: 0`） |
| Collection Desktop 4K (`Open Bundle Studio`, Pool/Diet, Quick View, `+ Box`) | `89` | `55 × 44 px` | **100%** | `--sv-ink` 下划线链接与双操作钮全部达标 |
| PDP 4A Mobile 375px（3 Tabs, 原包对比开关/滑块, CTA, Lab Summary） | `8` | `167.5 × 44 px` | **100%** | 原装袋 vs 东莞英文覆标对比图同步加载、`:focus-visible` 清晰 |
| Bundle CA Desktop（Pool Chips, `+ Add to Box`, Stage Hotspots/Tabs） | `27` | `55.3 × 44 px` | **100%** | `sv-page-bundle-v2.html` `0 bytes diff` |
| Scene Desktop（Tabs, Hotspots, Pack Toggle, Z1 Actions, Funnel） | `11` | `44 × 44 px` | **100%** | `sv-scene-hotspot` 从 `34px` 升至 `44x44px` |
| MTO Desktop（Hotspots, Mode Tabs, Primary CTA, Inputs/Selects） | `6` | `58.4 × 44 px` | **100%** | `sv-page-mto-v2.html` `0 bytes diff` |
| Cart 4B Desktop（ZIP Input/Check, 4 偏好行, Carrier Select, Mode 3 双对齐按钮, Edit 3D, Checkout） | `12` | `76 × 44 px` | **100%** | `Align Both to Sea DDP` (`139.9x44`) & `Align Both to Air DDP` (`135.3x44`) 达标；右侧 sticky `sv-cart-summary` 与左侧偏好区水平扫读对齐（`horizontalScanlineAligned: true`） |

- **全局硬门禁与 Run 1-A 继承护栏**:
  - **Cart 4B & `policy-lite` 类目色剥离**: `categoryTintsFound === 0`（`--sv-ctx-surface: rgb(247, 241, 231)`）；
  - **`:focus-visible` 键盘焦点环**: Home Darkroom CTA（`2px solid rgb(247, 241, 231)`）、PDP Compare Toggle（`2px solid rgb(37, 35, 33)`）、Cart Check CTA（`2px solid rgb(37, 35, 33)`）100% 可见；
  - **`LOCK-Z1` 静态零动效**: 全站 Z1 元素 `z1_zero_motion_violations === 0`；
  - **4× CPU 节流 P1 响应**: `p95InpMs4xThrottle = 70.2 ms`（`<= 100 ms`）；
  - **Run 1-A 微核与 13 模版基线**: `sv-tpl-runtime.js` `37,903 B raw / 12,385 B gz`（`0 B diff`）；`above4kRequestsCount === 0`；Desktop 13 模版 4K 矩阵 `13/13 CLS === 0`、`>50ms` Long Tasks `=== 0`、`overflowX === 0`；Mobile 13 模版 `9/13 CLS === 0`（其余 4 组外围页顶栏仅 `<= 0.000985` 微小偏移，其中 Home/Bundle/Scene/PDP/Cart/Collection/MTO/Privilege 全部 `0`）、`13/13 overflowX === 0`、13 模版 `deterministicDockPass === true`；SEO 4 态 SHA-256 漂移 `0.0%`；`consoleErrorsCount === 0`、`pageErrorsCount === 0`。

---

## 5. 6 张实机核验截图与 `0px #FFFFFF` 像素审计

| 截图文件 | 原生分辨率 | 总像素数 | `#FFFFFF` 纯白像素 | 核心验证画面 |
| :--- | :---: | :---: | :---: | :--- |
| `01_run1b_home_4k_architectural_desktop_3840x2160.jpg` | `3840×2160` | `8,294,400` | **`0`** | 4K 首页建筑扩张（`62.5%`）、`HP-01` 展开零遮 H1、`--sv-gunmetal-deep` 工艺带、左下 Scene 出图 |
| `02_run1b_home_fullbleed_overlap_mobile_375x812_dpr3.jpg` | `1125×2436` | `2,740,500` | **`0`** | Mobile `375px` 全出血 `78.8%` 器物迫近、`-16px` 暖纸咬合零压眉标、首屏 CTA 避开 `Customer Help` |
| `03_run1b_collection_4k_widescreen_desktop_3840x2160.jpg` | `3840×2160` | `8,294,400` | **`0`** | 4K 5 列建筑网格（`66.67%` 占屏比）、`Open Bundle Studio` `--sv-ink` 下划线且字距规范 |
| `04_run1b_bundle_ca_pure_tabletop_desktop_1440x900.png` | `1440×900` | `1,296,000` | **`0`** | `/en-ca/` `Bundle Spatial Box Studio` 完整纯器物双层木架舞台底图、0 忌口胶囊 |
| `05_run1b_pdp_collection_p1_hotspots_mobile_375x812_dpr3.jpg` | `1125×2436` | `2,740,500` | **`0`** | Mobile PDP 4A 定高双行 Tab + `:focus-visible` + 原装袋对比滑块 + `-16px` 暖卡咬合与价目 |
| `06_run1b_cart_4b_p1_scanline_desktop_1440x900.png` | `1440×900` | `1,296,000` | **`0`** | Cart 4B 邮编/`48px` 偏好选项/Mode 3 双对齐按钮 与 右侧 Sticky Z1 Summary 水平扫读对齐 |
