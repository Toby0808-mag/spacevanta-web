# VERIFY_STAGE4A_BATCH1_VISUAL_COPY_SEO

- **执行分支**: `ag/theme-v2-bedrock-deep`（基于已验绿三源融合统一地基提交 `7b25f17`，不切 `main`，不 `push origin`）
- **协议口径**: Protocol 06 (`KIND: W | TIER_SCOPE: ALL | BASE_ASSET: theme-v2-unified-bedrock`)
- **机器可读完整数据**: `verify/ag/stage4a_batch1_report.json`
- **双端视觉截图目录**: `verify/ag/screenshots/stage4a-batch1/`（共 10 张，全量实测 `0 px #FFFFFF`）

---

## 1. 硬红线与冻结点核验（全绿）

| 核验项 | 目标门禁 | 实测结果 | 状态 |
| :--- | :--- | :--- | :---: |
| 18 个 Stage 1 `L5@v02` 冻结文件 Diff | `0 bytes` | `0 bytes` | PASS |
| `web/public/sv-driver/fx/sv-fx-source-core.js` | 只读不改（`<= 10,752 B` gz） | `0 bytes diff`（`10,738 B` gz） | PASS |
| `web/theme.config.json` Worker URLs（Stage 4-B 锁） | `0 bytes diff` | `0 bytes diff` | PASS |
| 私有 `web/templates/` 膨胀 | `0` 新增 | `0` 新增 | PASS |
| `LOCK-Z0`（`/checkout*` 0% 侵入） | `SVFxSource / SVSfx2Components / SVSpatialRenderKernel` 全 `undefined` | 全 `true` (`undefined`) | PASS |
| `llmCallsCount` | `=== 0` | `0` | PASS |
| Console Errors / Page Errors | `0 / 0` | `0 / 0` | PASS |

---

## 2. 任务 1 · 视觉地基深化（仅落 `@layer sv.template`）

- **PALETTE v2.0 海浪三阶张力与 6 类目延伸色 AAA 实测**：
  - 在 `web/public/sv-dna/sv-palette-v2-ext.css` 增加 `--sv-wave-breathe: clamp(48px, 7vw, 96px)` 与 `280ms` 平滑换场过渡；Cart 4B 与 `policy-lite` 物理剥离 6 类目延伸色回归纯净暖纸（`rgb(247, 241, 231)`）。
  - 6 组延伸色实测对比度全部远超 `7.92:1` AAA 标准：`coffee-ritual = 11.25:1`、`clean-pantry = 8.34:1`、`tabletop-object = 8.99:1`、`express-custom = 8.37:1`、`bespoke-mto = 11.16:1`、`lab-trust = 8.07:1`（`all_6ctx_aaa_ge_792: true`）；`policy-lite` 实际可见背景色（`document.body` 计算色）为 `rgb(247, 241, 231)`。
- **编辑部排版分域锁与零外链字体**：
  - 开放域（Homepage）：`Cormorant Garamond / Georgia` 衬线，H1 行高比实测 `1.08`（区间 `1.08–1.16`）。
  - 收紧域（PDP 4A / Collection）：锁定无衬线（`system-ui, -apple-system, "Segoe UI", sans-serif`）。
  - 零容忍域（Trust / Policy-Lite / Cart 4B）：锁定无衬线（`Poppins, -apple-system, ...`），禁止装饰衬线。
  - 外链字体 CDN 请求数：`0`（`external_font_cdn_requests === 0`）。
- **透明底规范化 Logo 全站覆盖**：
  - Header（`logo_transparent_header: true`）、Footer（通过 `sv-tpl-runtime.js` 挂载透明 Logo，零改动 `sv-shell-footer.html`，`logo_transparent_footer: true`）、404（`logo_transparent_404: true`）全部加载透明底规范化 Logo，零 `#FBF6F2` 烘焙方框色差。
- **POOL-12 `760px` 窄栏精修**：
  - 不动 `web/layout/theme.html` 前提下，About 窄栏内容区 `712px`（外框 `760px` + `24px` 留白）升级为 5 步单列竖向时间轴；Journal 窄栏升级为 `39/61` 横向图文大卡（加载本地 4000K 样本图，100% 加载成功）。
  - 修复 Policy 表头防断字与 Mobile `375px` 竖排市场卡；5 个 Mobile 路由 `overflowX` 全为 `0px`。

---

## 3. 任务 2 · 全站文案 v2.2 字典化更新

- **去 AI 化与工程黑话清零**：
  - 清理 `sv-tpl-cart.js`、`sv-tpl-bundle.js`、`sv-page-pdp-v2.html`、`sv-page-privilege-v2.html`、`sv-page-trust-policy-v2.html` 中残余的 `R47`、`4000K`、`NO_VARIANT` 可见词，全站 11 路由 Playwright 扫描工程黑话与 AI 套话命中数：`0`。
- **Homepage Hero 极简克制与三市场分流**：
  - 首屏唯一微声信任行：`Duties-Paid · Direct from Dongguan`；首屏检测徽章数：`0`。
  - 英国 `/en-gb/pages/trust-policy`：`<= £135` 免关税口径核验通过（`uk_duty_free_135_present: true`）。
  - 加拿大 `/en-ca/`：SSR 与客户端双端同步切换为首月 Pool 4+5 纯吧台器具/定制文案，Hero 引语与 SSR Meta Description 咖啡豆与食品词命中数：`0`（`ca_month1_hero_zero_coffee_or_food: true`）。
- **9 品牌词 `notranslate` 保护与唯一主体声明**：
  - `copy-v2.json`（`schema_version: 2.2.0`）与 `hero-and-trust-copy-v2.json`（`schema_version: 2.2.0`）收录全部 9 项品牌词；11 路由可见 DOM 实测 `118 / 118 = 100.00%` 包裹 `translate="no" class="notranslate"`（`unwrapped_samples: []`）。
  - 唯一运营主体 `Guangdong Kongjian Cross-border E-commerce Logistics Co., Ltd.` 与 `USCC: 91441900MAD1567G0A` 在场，`Sold by Hong Kong` 命中数：`0`，`HK$/HKD` 命中数：`0`。

---

## 4. 任务 3 · SEO 隔离墙 v2.5 强化（只读 `sv-fx-source-core.js`）

- **4 态（`r3` / `r2` / `r1` / `javaScriptEnabled: false`）Track A 一致性与 Anti-Cloaking**：
  - 4 态 Track A 文本 SHA-256 完全一致：`dcd1ed1a14593f6df71e1f87222571759f8b1747b6029094c902a743ec6f96d5`（`2425` 字符，漂移 `0.0%`）。
  - `window.SVSeoSentinelV25.auditComputedAntiCloaking()` 4 态违规数：`0`（`anti_cloaking_total_violations === 0`）。
- **4 类结构化数据 JSON-LD 完备性**：
  - `Organization`、`BreadcrumbList`（覆盖 `home/bundle/mto/pdp/scene/about/journal/trust-policy/lab-reports`）、`Product` + `AggregateOffer` + `OfferShippingDetails`（按 `en-US/en-GB/en-CA` 输出 `USD/GBP/CAD`，零虚构划价、零 `HKD`）、`FAQPage`（与 `/pages/trust-policy` 页面 3 组 `<details>` FAQ 逐字 100% 一致，`faq_jsonld_dom_parity: true`）。
- **Canonical 免疫与 `hreflang` 闭环**：
  - 带参路由 `?from=home-hero` 与 Bundle `history.pushState` 切换后，`<link rel="canonical">` 始终锁定洁净无参 URL（`canonical_query_immunity: true`、`canonical_pushstate_immunity: true`）。
  - SSR 输出 `en-US` / `en-GB` / `en-CA` / `x-default` 闭环 `hreflang`。
- **CWV 与 LCP 护栏**：
  - `CLS === 0`，唯一 `<h1 data-sv-lcp="true">` 首屏立即可见（`unique_h1_with_lcp_attr: true`），首屏 `lcp_ms: 551.9ms`。

---

## 5. 双端 10 张截图与 `0 px #FFFFFF` 纯白核验清单

| # | 文件名 | 视口 | 纯白 `#FFFFFF` 像素数 | 状态 |
| :-: | :--- | :---: | :---: | :---: |
| 01 | `01_home_en_us_desktop_1440x900.png` | Desktop `1440x900` | `0` | PASS |
| 02 | `02_home_en_ca_desktop_1440x900.png` | Desktop `1440x900` | `0` | PASS |
| 03 | `03_trust_policy_desktop_1440x900.png` | Desktop `1440x900` | `0` | PASS |
| 04 | `04_about_760px_desktop_1440x900.png` | Desktop `1440x900` | `0` | PASS |
| 05 | `05_journal_760px_desktop_1440x900.png` | Desktop `1440x900` | `0` | PASS |
| 06 | `06_home_en_us_mobile_375x812.png` | Mobile `375x812` | `0` | PASS |
| 07 | `07_home_en_ca_mobile_375x812.png` | Mobile `375x812` | `0` | PASS |
| 08 | `08_trust_policy_mobile_375x812.png` | Mobile `375x812` | `0` | PASS |
| 09 | `09_about_mobile_375x812.png` | Mobile `375x812` | `0` | PASS |
| 10 | `10_404_mobile_375x812.png` | Mobile `375x812` | `0` | PASS |
