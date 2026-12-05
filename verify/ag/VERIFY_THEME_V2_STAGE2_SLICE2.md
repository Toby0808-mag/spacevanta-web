# VERIFY_THEME_V2_STAGE2_SLICE2 — Theme v2 Stage 2 切片 2 全站六页铺开验真报告

- **分支**：`ag/theme-v2-stage2`（PR `#132`，基线 `origin/main` = `3898a60` / Stage 1 `L5@v02` 已合入并冻结）
- **签发依据**：`SpaceVanta_Stage2_Slice1_5_Review_And_Slice2_SixPages_Order.zip`（`SHA256: 2abdb18426b4ecca5809b139441c84030875abe4bcc7803f371067a06b0ef435`）
  - `review/gemini/theme-v2-stage2/R1_SLICE1_5.md`（`PASS_EXTENSIBILITY_AND_SCALABILITY · UNLOCK_STAGE2_SLICE2`）
  - `STAGE2_SLICE2_SIX_PAGES_CONSTRUCTION_ORDER.md`
  - `STAGE2_SLICE2_SIX_PAGES_SPEC.json`
- **执行方**：Antigravity（前端施工总方，仅写模板层与模板配置，与 Codex `cx/theme-v2-backend` 并行推进）
- **复核状态**：待 Gemini 复核过闸（过闸即宣告 Stage 2 全站 8 大核心页面架构 100% 完工，解锁 Stage 3；合入须用户批准）

---

## 0. 切片 1.5 微小偏差顺手修复（PASS）

- **问题**：`stage2_slice1_5_report.json` 中 `home_desktop.rLevel` 为 `null`。
- **修复**：在 [`web/public/sv-templates/sv-tpl-home.js`](../../web/public/sv-templates/sv-tpl-home.js) `bootHomeTemplate()` 同步挂载 `document.documentElement.setAttribute('data-sv-r-level', 'Lv.4_STEADY_WAVE')`（与 `sv-page-home.html` 根容器保持一致）。
- **实测结果**：`carryover_home_rLevel === "Lv.4_STEADY_WAVE"`（PASS）。

---

## 1. 冻结地基与全局红线核验（100% PASS）

| 检核项 | 目标 | 实测结果 | 状态 |
| :--- | :--- | :--- | :---: |
| 18 个 `L5@v02` 冻结地基文件 diff | 严格 `0` 字节改动 | `git diff origin/main -- <18 frozen files>` = **0 bytes** | PASS |
| 裸 Hex（`dna.css` 以外） | `0` 处 | 全部 `web/public/sv-templates/*` 与 `web/sections/sv-page-*.html` 扫描 = **0 处** | PASS |
| CSS 级联层与 `!important` | 100% `@layer sv.template`，`0` 处 `!important` | 全六页 CSS 均在 `@layer sv.template` 且统一使用 `dna.css` 官方 `--sv-*` 令牌，`0` 处 `!important` | PASS |
| 纯白 `#FFFFFF` 像素审计 | 全 15 张截图 `0 px` | `01`–`15` 全部 15 张 PNG 实测纯白像素均为 **`0 px`** | PASS |
| 横向溢出与运行时报错 | `overflowX === 0`、`pageErrors === []`、`http404s === []` | 6 页 × 2 端（1440×900 & 375×812）全部 **`0`** | PASS |
| 禁用 JS SSR + 4 类 JSON-LD | 6 页全部可读且 4 类 Schema 合法 | 6 页均输出 `Organization`、`BreadcrumbList`、`Product`、`FAQPage` 且 `h1` 与 `[data-sv-seo-shell="isolated"]` 100% 可读 | PASS |
| 禁止词与合规净化 | `0` 处黑话 / `HK$` / `Sold by Hong Kong` | 全 6 页实机文本扫描 `forbiddenFound = []` | PASS |
| `html`/`body`/`main` 景深红线 | 严禁加 `perspective` | 全 6 页三者 `perspective` 均为 **`none`** | PASS |

---

## 2. 六大页面架构与 Worker 契约实机验真

| 顺位 | 页面 (`POOL`) | 模板与 `r` 级 | 关键实测项与门控验证 | 状态 |
| :-: | :--- | :--- | :--- | :-: |
| **1** | **Scene 样板间** (`POOL-07`) | `page.routines.json` · `Lv.5_PEAK` | 16:9 样板间大片 + 3 热点 + 原袋/东莞英文覆标切换（`overlabelOk: true`）+ 三出口 Z1 决策条 + 去重 SKU 跳 `/pages/bundles?scene=...&preset=...&from=scene` + 底部枪灰 MTO 导流；UK `<= £135` / CA Pool 4+5 门控就位。 | PASS |
| **2** | **MTO 工艺空间** (`POOL-08`) | `page.mto.json` · `Lv.5_PEAK` · `M-E r3` | 复用冻结 `sv-spatial-studio-shell` 三翼 + 3 步 `$0` 预扣状态条 + 双轨配置栏（7-Day Express vs Bespoke 30–45d）；桌面按需 RAF 激活 `true` 且静止 500ms 自动停帧 `true`；US/CA 高关税品类自动拦截（`tariffBlockedUS: true`，按钮禁用）；UK 0% 关税壁龛柜高亮（`ukZeroDutyHighlight: true`）；显式 **`POST /v2/mto/quote-check`** 实测通过（返回 `MTO-2026-088`）；`GET /v2/mto-model/manifest` 返回 503 `DEFERRED` 时静默降级无报错。 | PASS |
| **3** | **Privilege 特权页** (`POOL-09`) | `page.privilege.json` · `Lv.5_PEAK` | 无订阅静奢首屏 + 亮澈蓝缝三段特权轴（60ms 错峰）+ 当季 3 款 `$0.00` 试吃墙；`Privilege` 强制 `notranslate`（实测 6 处）；`GET /v2/privilege/samples` 跑通并同步选中试吃样至 Bundle/Cart（`sampleSyncOk: true`）。 | PASS |
| **4** | **PDP 单品页 4A** (`POOL-02`) | `product.json` · `Lv.2_RESTRAINED` | 补实左侧 55% 画布（4000K 原袋/覆标交互对比滑块 + R2 `M-P` 3D 雕刻检视台 `HS_01`–`HS_04`）；**严格 `bundle_eligible` 精准门控**：`true` 时显示入盒按钮与底部 Scene 反哺（`bundleEligibleTrueVisible: true`），`false` 时彻底隐藏（`bundleEligibleFalseHidden: true`）；挂载 `sv-fulfillment-tag` 与可折叠批次检验抽屉。 | PASS |
| **5** | **Collection 单品馆** (`POOL-03`) | `collection.json` · `Lv.3_LIGHT` | 高速纯净 2D 货盘 + 4 枚饮食快筛胶囊 + 单卡按需单实例懒载 `3D Inspect` `<dialog>`（绝不批量开 WebGL）；US 展示 6 款全品，切至 `en-ca` 立即触发 CA 首月硬锁仅展示 Pool 4+5（`caMonth1Cards: 3`）；无大图认证贴纸，每卡挂载 `sv-fulfillment-tag`。 | PASS |
| **6** | **Cart 结算前哨 4B** (`POOL-04`) | `cart.json` · `Lv.0_ABSOLUTE_STILL` | **严守 0% 3D / 0% 金属 / 0% 光晕 / 0 波浪铁律**（`webglBudget: "0"`, `metalPct: "0"`, `webglContexts: 0`, `waveCssLoaded: false`）；按箱分组（`Box #1` 6 格迷你槽位 + 仅 `bundle_eligible` 盒展示 `Edit in 3D Box` 与 Z4 差 1 件凑满微坞；Bespoke MTO 归独立履约组）；DDP 合发/分发时间线 + UK `£135` 安全尺（`uk135RulerVisible: true`）+ `$0 Privilege` 3 款快选墙 + 原生 `/checkout`（`LOCK-Z0` 零侵入）。 | PASS |

---

## 3. 15 张双端实测截图清单（纯白像素 = 0px）

目录：`verify/ag/screenshots/theme-v2-stage2-slice2/`

| # | 文件名 | 视口与核验态 | 纯白像素 |
| :-: | :--- | :--- | :-: |
| 01 | `01_scene_desktop_1440x900.png` | 1440×900 Scene 样板间（原袋/覆标切换 + 3 热点） | `0 px` |
| 02 | `02_scene_mobile_375x812.png` | 375×812 Scene 移动端 `P2` 布局 | `0 px` |
| 03 | `03_mto_desktop_1440x900.png` | 1440×900 MTO 工艺空间（7-Day Express + 3 步 `$0` 预扣） | `0 px` |
| 04 | `04_mto_desktop_tariff_blocked_1440x900.png` | 1440×900 MTO 美加高关税品类自动拦截态 | `0 px` |
| 05 | `05_mto_mobile_375x812.png` | 375×812 MTO 移动端 `P1` 布局（0px 溢出） | `0 px` |
| 06 | `06_privilege_desktop_1440x900.png` | 1440×900 Privilege 静奢特权与 `$0` 试吃墙 | `0 px` |
| 07 | `07_privilege_mobile_375x812.png` | 375×812 Privilege 移动端轻 2.5D 单列流 | `0 px` |
| 08 | `08_pdp_desktop_eligible_1440x900.png` | 1440×900 PDP 4A（`bundle_eligible=true` + 对比滑块） | `0 px` |
| 09 | `09_pdp_desktop_ineligible_gate_1440x900.png` | 1440×900 PDP 4A（`bundle_eligible=false` 精准隐藏入盒与反哺） | `0 px` |
| 10 | `10_pdp_mobile_375x812.png` | 375×812 PDP 4A 移动端 `P3` 布局 | `0 px` |
| 11 | `11_collection_desktop_1440x900.png` | 1440×900 Collection 纯净 2D 货盘 + 4 饮食胶囊 | `0 px` |
| 12 | `12_collection_mobile_375x812.png` | 375×812 Collection 移动端单列极速货盘 | `0 px` |
| 13 | `13_cart_desktop_1440x900.png` | 1440×900 Cart 4B（0% 3D / 0% 金属 + 按箱分组） | `0 px` |
| 14 | `14_cart_desktop_uk_135_ruler_1440x900.png` | 1440×900 Cart 4B UK `£135` 零关税安全尺态 | `0 px` |
| 15 | `15_cart_mobile_375x812.png` | 375×812 Cart 4B 移动端单栏零动效核价 | `0 px` |
