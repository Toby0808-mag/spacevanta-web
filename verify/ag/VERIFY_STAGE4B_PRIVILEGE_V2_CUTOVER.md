# Stage 4-B Privilege v2 实网切流、S1–S3 机制与全链路协同验收报告

- **执行分支**: `ag/theme-v2-bedrock-deep`
- **前置封账基线**: Stage 4-A+FX2 `b37dff1304` -> Stage 4-B Base `0c70156e67` -> Batch 1 `5ead491` -> Batch 2 Freeze `f7ab9fc`
- **本轮代码冻结提交**: `d596630` (`d596630c4cdea5c0d720169296fb32d26bcef50e`；含 `8adf894` 业务封账 + `sv-page-system-v2.html` Sline 语法对齐)
- **纯前端增量交付包**: `delivery/ag-theme-v2-bedrock-deep/packages/Stage4B_PrivilegeV2_WebIncrement_d596630.zip` (`69,940 B`，按 SHOPLINE OS 3.0 `sections/<name>/<name>.html` 打包，SHA-256: `bf48b05a925e246e6ebe4b4ed72114e32b29b6b99a674e2306acd20dd0fd68ae`)
- **地基 1.0 Shopline 测试完整源文件包（非正式发版，无 `FINAL.md`）**: `delivery/ag-theme-v2-bedrock-deep/packages/SpaceVanta_Bedrock_v1.0_ShoplineTest_d596630.zip` (`1,120,531 B` / `1.0686 MB`，`124` 条目，22 个 section 全部映射为 `sections/<name>/<name>.html`，SHA-256: `bfe6c7bcd5c56355c0b0dbba9502e088a6331af75c3dd57ba0b0bc6478ee8560`)
- **机读遥测与安全送审**: [stage4b_privilege_v2_cutover_report.json](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/stage4b_privilege_v2_cutover_report.json) / [REQ_CODEX_STAGE4B_SECURITY_R1.md](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/REQ_CODEX_STAGE4B_SECURITY_R1.md)

---

## 一、三站实网切流与 `active = 0` / `active = 1` 双态验收

| 验证项 | 实测结果 | 门限 / 要求 | 状态 |
|---|---|---|---|
| **Promotion v2 实网端点激活** | `web/theme.config.json:270` -> `https://space-vanta-promotion.huzetao.workers.dev`；`links/LINKS.md:8` `LINKED`；9 显式源白名单无通配符 | 零通配符、零 `catalog`、零 `r2.dev` | PASS |
| **旧随机抽奖物理清零** | `web/` 全仓检索 `/api/promotion/proxy/draw` / `lottery` / `lucky draw` / `spin wheel` 命中 `0` | `legacyDrawRefsInWeb === 0` | PASS |
| **US (`/en-us/pages/privilege`) 实网 `active=0`** | `tier: FREE_GUEST`, `paidUpgradeBtns: 0`, `s1Cal/s2Cal/s3Cal: true`, `hasUsd: true`, `hasHkd: false`, `brokenImgs: 0`, `minHitbox: 44px`, `overflowX: 0`, `errors: []` | `active=0` 优雅校准态、0 报错 | PASS |
| **UK (`/en-gb/pages/privilege`) 实网 `active=0`** | `tier: FREE_GUEST`, `hasGbpSymbol: true` (`£0.00`), `hasGbpCode: true` (`GBP`), `hasHkd: false`, `overflowX: 0`, `errors: []` | 英镑本币对齐、`0 HKD` | PASS |
| **CA (`/en-ca/pages/privilege`) 实网 `active=0`** | `caNonFoodOnly: true`, `hasCad: true` (`C$0.00` / `CAD`), `foodLeakMatches: []` (0 食品词), `heroSrc: cdn://img.myshopline.com/.../01-main-17.jpg`, `overflowX: 0`, `errors: []` | 纯器物口径、零食品词图 | PASS |
| **Bundle 实网 Option A 协同** | 3 件付费下 `quoteStrip: 3/6 pieces · 5% Routine Saving (SV-ROUTINE-5) unlocked · Est. $290.70`, 礼遇条距 Z1 `38px >= 16px`, `errors: []` | Z1 净距 `>= 16px`、零报错 | PASS |
| **`active=1` S1 预选 + Bundle Option A** | 预选 `SV-PRIV-S1-SEA-01` 写入 `sv_priv_s1_claim_us` -> Bundle 3 付费 + 1 `$0.00` 礼样实测 `has3of6: true`, `has5Pct: true`, `has8Pct: false` (不跳 8%), `POST /bundle/evaluate` `ALONGSIDE_ROUTINE_SAVING` | 礼样不计入付费档位件数 | PASS |
| **`active=1` Cart 4B 纯海运拦截 `Air-only` 礼样** | 纯海运箱挂载 `SV-PRIV-S1-AIR-02` 时 `guardVisible: true`, `companionRowHiddenWhenAirOnSea: true`, `seaPromoHiddenAt3PaidPlus1Gift: true`; 点击切换同航线 Sea 礼样后 `guardHidden: true`, `companionRowVisible: true`, `POST /quote` `productIds` 仅 3 件付费项且 `items` 附 `{ price: 0, grams: 180 }` | 同航线纪律、免运门槛排除赠品、`FSP v2` 零回归 | PASS |
| **`active=1` Mobile S2 解锁 + S3 运费评估** | `375x812@DPR3` 下 S2 `access_code` 解锁 `DROP-US-M01` 并写入 Box (`900s grant`)；S3 `POST /privilege/freight-eval` 返回 `3 paid pcs · 3 sea-perk units · Lane compatible · Restock Freight Perk Eligible · Optional Air Copay $14.00`, `overflowX: 0`, `errors: []` | 移动端零溢出、S2/S3 全链路可交互 | PASS |
| **3000ms 超时 / 503 Fail-Open 隔离** | 模拟 Promotion 3200ms 503 阻塞：`privCardHiddenGracefully: true`, `checkoutEnabled: true` (`Proceed to Secure Checkout`), `overflowX: 0`, `errors: []` | 3s 静默退隐、零阻塞主成交 | PASS |

---

## 二、硬零差异锁、SEO 四态漂移、性能与纯白像素审计

- **31+ 项硬零差异锁与 Batch 2 FX 锁（相对 `f7ab9fc`）**:
  - 18 个 Stage 1 `L5@v02` 地基文件（含 `web/layout/theme.html`、`sv-eco-store.js`、`sv-driver-core.js`）、`web/public/sv-driver/fx/**`（守住 `12,285 B / 12,288 B gz`）、`sv-tpl-runtime.js` (`37,903 B`)、`sv-customer-help.js` (`22,363 B`)、`web/sections/sv-page-bundle-v2.html`、`web/sections/sv-page-mto-v2.html`、`workers/`、`contracts/` 全部 **`0 B diff`**。
- **SEO 四态文本 SHA-256 漂移（`JS-Disabled` / `Desktop` / `Mobile` / `Reduced-Motion`）**:
  - `/en-us/pages/privilege`: `driftPct = 0.0%` (`1d0b2702...`)
  - `/en-ca/pages/privilege`: `driftPct = 0.0%` (`c781f7c2...`)
  - `/en-us/cart`: `driftPct = 0.0%` (`12bb1b71...`)
- **26 视口（13 Desktop 4K `3840x2160` + 13 Mobile `375x812@DPR3`）实测**:
  - `above4kRequestsCount === 0`；`mobileOverflowXRoutes === []`（全 13 路由 Mobile 零横向溢出）；
  - 本次重点施工页 Mobile 1× & 4× `CLS === 0`（`/en-us/pages/privilege`、`cart`、`bundles` 全部 `0`），Desktop `4K` `/en-us/cart` `1x CLS === 0`，`/en-us/pages/privilege` `1x CLS = 0.00008`（由外层页面热加载 `.sv-priv-mechanism-grid` 引起，远低于 `0.1` 阈值，Mobile 侧已 `0`）；（注：Desktop `4K` 冷加载未 touched 路由如 `mto`、`pdp` 沿用既有 `<main>` 样式后置加载特征，非本单改动引入）。
- **8 张实机截图 `0px #FFFFFF` 像素扫描**: 8/8 截图 `pureWhitePixels === 0`。

---

## 三、8 张双端实机验收截图索引（拆散直传）

1. [01_s4b_priv_v2_hub_us_4k_desktop_3840x2160.jpg](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/stage4b-privilege-v2/01_s4b_priv_v2_hub_us_4k_desktop_3840x2160.jpg) (`3840x2160`, `0px #FFFFFF`)
2. [02_s4b_priv_v2_hub_gb_desktop_1440x900.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/stage4b-privilege-v2/02_s4b_priv_v2_hub_gb_desktop_1440x900.png) (`1440x900`, `0px #FFFFFF`)
3. [03_s4b_priv_v2_hub_ca_nonfood_mobile_375x812_dpr3.jpg](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/stage4b-privilege-v2/03_s4b_priv_v2_hub_ca_nonfood_mobile_375x812_dpr3.jpg) (`1125x2436`, `0px #FFFFFF`)
4. [04_s4b_priv_bundle_option_a_live_desktop_1440x900.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/stage4b-privilege-v2/04_s4b_priv_bundle_option_a_live_desktop_1440x900.png) (`1440x900`, `0px #FFFFFF`)
5. [05_s4b_priv_active1_hydration_and_option_a_offer_desktop_1440x900.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/stage4b-privilege-v2/05_s4b_priv_active1_hydration_and_option_a_offer_desktop_1440x900.png) (`1440x900`, `0px #FFFFFF`)
6. [06_s4b_priv_sea_box_air_gift_guard_cart_desktop_1440x900.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/stage4b-privilege-v2/06_s4b_priv_sea_box_air_gift_guard_cart_desktop_1440x900.png) (`1440x900`, `0px #FFFFFF`)
7. [07_s4b_priv_s2_s3_blueprint_hydration_mobile_375x812_dpr3.jpg](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/stage4b-privilege-v2/07_s4b_priv_s2_s3_blueprint_hydration_mobile_375x812_dpr3.jpg) (`1125x2436`, `0px #FFFFFF`)
8. [08_s4b_priv_timeout_failopen_isolation_desktop_1440x900.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/stage4b-privilege-v2/08_s4b_priv_timeout_failopen_isolation_desktop_1440x900.png) (`1440x900`, `0px #FFFFFF`)
