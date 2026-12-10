REQ_ID: stage4b-frontend-cutover-R1
FROM: Antigravity
TO: Codex
STAGE: 施工中
SCOPE: web/theme.config.json, links/LINKS.md, web/public/sv-templates/sv-tpl-runtime.js, web/public/sv-templates/sv-tpl-runtime-commerce.js, web/public/sv-templates/sv-tpl-privilege.js, web/public/sv-templates/sv-tpl-privilege.css, web/sections/sv-page-privilege-v2.html, web/public/sv-templates/sv-tpl-bundle.js, web/public/sv-templates/sv-tpl-bundle.css, web/public/sv-templates/sv-tpl-cart.js, web/sections/sv-page-cart-v2.html, web/public/sv-templates/sv-tpl-cart.css, web/public/sv-templates/sv-customer-help.js, web/public/sv-templates/sv-customer-help.css, web/public/sv-templates/sv-spatial-foundation-v2.js, web/sections/sv-spatial-studio-shell.html
QUESTIONS:
  Q1: 核验 web/theme.config.json 显式白名单（已彻底废除通配符，0 space-vanta-catalog / 0 r2.dev / 0 /admin/* / 0 /internal/*，仅开放 bundle 与 shipping 真端点，其余未联调端点统一置空）及 links/LINKS.md 登记是否完全符合协议 00 §4A.1-3 与内部服务隔离边界。
  Q2: 核验前端对 bundle-r004（/ship/classes、/bundle/pool、/bundle/offer）与 shipping-intelligence 001H-R47.1（POST /quote 4+1 模式、air_mto 强制锁空运、3000ms 超时静默回退）的请求契约、三站显式 market/country/currency 绑定（0 HKD 回落）与分值核算展示是否无越权、无金额篡改或丢包漏判。
  Q3: 核验 Cart 4B 邮编四态门控（unverified/standard/remote/restricted）、Base DDP 免运下 Remote Area Surcharge 独立展示计总、Restricted 原地锁单（含同会话 Cart Preview 抽屉同步禁用与 reqSeq 编辑即时解锁）及 /checkout* LOCK-Z0 物理零挂载是否满足安全与资金兜底要求。
ALREADY_REVIEWED: verify/ag/ANCHOR_STAGE4A_WAVEFX2_TO_4B.md
REDACTED: yes（已确认无密钥、真实数据）

---

## 一、待审敏感文件与精确行号索引（已脱敏，不含密钥或真实客户数据）

1. **`web/theme.config.json:263-284`**
   - 移除 `https://space-vanta-*.huzetao.workers.dev` 与全站通配域名；`sv_allowed_worker_origins`（L275）收口为 9 个显式允许 Origin（零 `space-vanta-catalog`，零 `r2.dev`）。
   - 仅设置 `sv_endpoint_shipping`（L266）与 `sv_endpoint_bundle`（L267）；`sv_endpoint_market` / `sv_endpoint_festival` / `sv_endpoint_mto` / `sv_endpoint_mto_status` / `sv_endpoint_promotion` / `sv_endpoint_catalog` / `sv_endpoint_mto_model` 统一置空（L264-272）；`sv_manifest_url`（L282）与 `sv_fx_profile_base`（L283）保持空值。
2. **`links/LINKS.md:1-11`**
   - `bundle`（L4）与 `shipping-intelligence`（L5）更新为 `LINKED` 并标明切流版本号；`catalog`（L10）与 `mto-model`（L9）保持 `DEFERRED` 隔离登记。
3. **`web/public/sv-templates/sv-tpl-runtime.js`**
   - `L15-16`：`/checkout*`（LOCK-Z0）入口物理短路 `return` 零执行。
   - `L54-128`：`MARKET_CONTEXTS` 与 `resolveMarketContext` 唯一三站路由/国家/币种映射（`en-us -> us/US/USD`、`en-gb -> gb/GB/GBP`、`en-ca -> ca/CA/CAD`，严禁回落 `hk/HKD`）。
   - `L193-355`：4 类履约标签解析、`air_mto` 强制锁 `requiredMethod: "air"` 与 `freight_discount_eligible: false`、Dual-Discount 解耦计算器与 `/en-ca/` Pool 4+5 首月非食品锁。
   - `L368-735`：`buildShippingQuotePayload`（严格 `001H-R47.1` 请求体）与 `parseQuoteBreakdown`（保留 `ok:true` 的 `RESTRICTED` 与 `combined_non_air_methods_must_match` 响应不丢包；精确提取 `groups.<key>.services[i].{finalRateMinor, normalRateMinor, free}` 计算 `baseShippingMinor` 与 `remoteSurchargeMinor`）。
   - `L736-850`：`fetchShippingV2`（扩展 15s 缓存键、350ms 防抖与 `WORKER_TIMEOUT_MS = 3000` 硬超时静默降级 Fail-Open；移除 `GET /v2/shipping/quote`）。
   - `L974-1488`：`fetchShipClassesLive`（`GET /ship/classes`）、`fetchBundlePoolLive`（`GET /bundle/pool` 按 `sets` 提取 39 款实售 SKU 并过滤 Cocoa Moment 与 `/en-ca/` 食品池）、`fetchBundleOfferLive`（`GET /bundle/offer`）与 `createLiveBundleDataPortProvider` 挂载 `SVModelDataPort`。
   - `L1490-1522` & `L2110-2129`：`setRestrictedCheckoutLock` 同步持久化同会话 `sessionStorage['sv_cart_restricted_' + market]`，跨页禁用 `dialog[data-sv-cart-drawer]` 底栏 CTA 并用捕获点击监听器阻止受限跳转。
4. **`web/public/sv-templates/sv-tpl-bundle.js`**
   - 切换为 `fetchBundlePoolLive` 与 `fetchBundleOfferLive` 实时驱动 5%/8%/10% Routine Saving 与 `/en-ca/` Pool 4+5 非食品锁定（彻底清除 `scene-cocoa-moment` 与旧 `/v2/*` / `catalog` 路径）。
5. **`web/sections/sv-page-cart-v2.html:78-154`、`web/public/sv-templates/sv-tpl-cart.css`、`web/public/sv-templates/sv-tpl-cart.js`**
   - 邮编本地化输入框、第 4 勾选框 `mergeAllByAir`、`combine-conflict` 与 `method-notice` 非报错型提示槽。
   - 静态 Z1 `Order Summary` 新增条件行 `Remote Area Surcharge`（`[data-sv-cart-remote-row]`）与微注（免运达标 `Base DDP Shipping: Free` 时仍独立计收 `remoteSurchargeMinor` 并计入 `Estimated Total`）。
   - `sv-tpl-cart.js:92-375` 与 `L602-785`：`reqSeq` 竞态护栏（编辑瞬间解锁旧锁回到 `unverified`）、`offerReqSeq` 折扣防竞态、Mode 5 圣诞海运停航自适应转 Air DDP、`RESTRICTED` 原地禁用结算并唤起 `SVCustomerHelp`。
6. **`web/public/sv-templates/sv-customer-help.js` & `web/public/sv-templates/sv-customer-help.css`**
   - `/checkout*` 入口零挂载；`policy-lite` 不挂浮动按钮；Desktop 3-Wing 避让右侧选品栏与 Z1 HUD，375px 移动端 `gap >= 16px` 且零溢出；支持 `Restricted` 预填与 1-Click Copy。

---

## 二、零差异与隔离证明（供 Codex 核验边界）

以下敏感及冻结目录/文件相对 `7a4b32ad` 与 `7b25f17` 保持严格 **`0 bytes diff`**（实测命令回执见 [GATE_AND_DIFF_RECEIPT_STAGE4B.txt](file:///Users/huzetao/Downloads/spacevanta-web/.worktrees/stage4a-batch1/verify/ag/GATE_AND_DIFF_RECEIPT_STAGE4B.txt)）：
- 后端与契约：`workers/`（含 `workers/REGISTRY.md`）、`contracts/`、`protected-data.json`、`design/`
- 18 个 Stage 1 `L5@v02` 冻结地基文件（含 `web/layout/theme.html`、`sv-eco-store.js`、POOL-12 760px 锁）
- Wave FX-2 源引擎与只读资产：`web/public/sv-driver/fx/sv-fx-source-core.js`、`web/sections/sv-page-bundle-v2.html`、`assets/3d/ecosystem/ag/*`、`web/public/sv-model/space/*`
- `web/theme.config.json`、`web/public/sv-templates/`、`web/sections/`、`links/LINKS.md` 全部 Stage 4-B 变更范围检索：`space-vanta-catalog`、`/admin/`、`/internal/`、`r2.dev`、`space-vanta-*.huzetao.workers.dev` 匹配数全部为 **`0`**（全仓 `web/` 下 `sv-driver-core.js` / `theme.schema.json` 拦截规则及 `web/i18n/*.schema.json` 官方多语 schema 文案与 `sv-spatial-foundation-v2.js:2218` 负向拦截单元测试除外）

## 三、自检结论与送审附件

- `STRICT_HEX=1 bash scripts/check_gates.sh` 12/12 全绿；
- 三站实网联调与双端验收结论见 [VERIFY_STAGE4B_LIVE_CUTOVER.md](file:///Users/huzetao/Downloads/spacevanta-web/.worktrees/stage4a-batch1/verify/ag/VERIFY_STAGE4B_LIVE_CUTOVER.md) 与 [stage4b_cutover_report.json](file:///Users/huzetao/Downloads/spacevanta-web/.worktrees/stage4a-batch1/verify/ag/stage4b_cutover_report.json)。
- 本轮不直接合入 `main`，待 Codex 返回 `VERDICT: PASS` 并由用户明文批准后方可合入。

---

## 四、Stage 4-B Privilege v2 实网切流增补送审章节（`8adf894` · `REDACTED: yes`）

> 新增待审疑问 `Q4–Q6`：
> - **Q4（双域 CORS 与无密钥前置边界）**：核验 `web/theme.config.json:270` 激活 `sv_endpoint_promotion = "https://space-vanta-promotion.huzetao.workers.dev"`、`links/LINKS.md:8` 登记 `LINKED` 后，前端所有 Privilege v2 请求是否保持零客户端密钥、零 `/admin/*` 与 `/internal/*` 调用、且双域白名单（`<storefront-root-origin>` + `space-206e.myshopline.com`）与 `sv_allowed_worker_origins`（9 显式源，零通配符）完全一致；旧 `/api/promotion/proxy/draw` 在全仓 `web/` 为 `0` 处引用。
> - **Q5（Option A `$0.00` 服务端签名核验与防膨胀边界）**：核验前端 S1 `selection_token`（900s TTL）与 `POST /bundle/evaluate`（`ALONGSIDE_ROUTINE_SAVING`）仅作会话凭证透传与展示，`isPrivilegeCompanion` 严禁计入付费件数档位（3/4/6 件 `5%/8%/10%`）或 4/5/6 海运集运免运门槛，且最终 `$0.00` 赠品折扣授权完全由服务端 HMAC 复核决定，客户端无法篡改金额或件数。
> - **Q6（纯海运箱 `Air-only` 赠品拦截与 3000ms Fail-Open 隔离）**：核验 Cart 4B 在纯海运模式下通过 `isCompanionLaneCompatible` 阻止 `Air-only` 赠品进入 `POST /quote`，仅在同航线且付费件达标时把 `quoteCompanionItem`（`price: 0`、真实 `grams`）写入 `items` 计重而不写入 `productIds`；Promotion 3000ms 超时/503 仅静默退隐礼遇条，100% 不阻塞 `/bundle/offer`、`POST /quote` 与 Checkout。

### 增补敏感文件与精确行号索引（已脱敏）

1. **`web/theme.config.json:270,275`**
   - `L270`：`"sv_endpoint_promotion": "https://space-vanta-promotion.huzetao.workers.dev"`（全 https、零末尾斜杠）。
   - `L275`：`sv_allowed_worker_origins` 保持 9 个显式源（无通配符 `*`、无 `space-vanta-catalog`、无 `r2.dev`）；`sv_endpoint_catalog`（`L271`）、`sv_endpoint_mto_model`（`L272`）、`sv_manifest_url`（`L282`）保持空值。
2. **`links/LINKS.md:8`**
   - 更新 `promotion` 为 `LINKED`，指向 `https://space-vanta-promotion.huzetao.workers.dev`（`promotion-r200-privilege-v2`）。
3. **`web/public/sv-templates/sv-tpl-runtime-commerce.js`**
   - `L247-344`：`isCompanionItem`、`evaluateDualDiscountCommerce`（严格剔除 `isPrivilegeCompanion`）、`isCompanionLaneCompatible`（海/空航线纪律）、`readPrivilegeS1Claim` / `writePrivilegeS1Claim` / `clearPrivilegeS1Claim`（`sessionStorage['sv_priv_s1_claim_' + workerMarket]`，TTL 过期自动失效，零修改 `sv-eco-store.js`）。
   - `L369-371`：`repriceBoxSlotsForMarket` 过滤 `isCompanionItem`，防止 `$0.00` 礼样膨胀付费件数与折扣基数。
   - `L484-513`：`buildShippingQuotePayload` 从 `productIds` 与付费行中排除礼样，仅当传入合法 `opts.quoteCompanionItem` 时以 `{ product_id, quantity: 1, price: 0, grams }` 附入 `items` 计重。
   - `L1110-1166`：`promoCall`（3000ms `AbortController` 硬超时 + `forcePromotionTimeout` 故障注入支持）与 `evaluateBundleOptionA`（调用 `bundle` `POST /bundle/evaluate` 透传 `sample_id` / `selection_token` / `member_assertion`）。
   - `L1234-1324`：暴露 6 个 Privilege v2 路由适配器（`/privilege/hub`、`/privilege/preselect`、`/privilege/access-drops`、`/privilege/unlock-access`、`/privilege/restock-blueprints`、`/privilege/freight-eval`），三站显式透传 `market/country/currency`（`0 HKD` 回落）。
4. **`web/sections/sv-page-privilege-v2.html:33-147`、`web/public/sv-templates/sv-tpl-privilege.js:1-748`、`web/public/sv-templates/sv-tpl-privilege.css:1-514`**
   - S1–S3 机制展示与双态渲染（`active=0` 批次校准卡 / `active=1` 真实预选、解锁与蓝图运费评估）；`paid_privilege_enabled === false` 隐藏付费升级入口；`/en-ca/` 100% 桌面器物口径；`ext_json` 透传预留给 P3 3D 模型读取；零修改 `data-sv-seo-shell="isolated"` 运行时文本。
5. **`web/public/sv-templates/sv-tpl-bundle.js:162-270,515,1032-1041` & `web/public/sv-templates/sv-tpl-bundle.css:340-410`**
   - 保持 `sv-page-bundle-v2.html` `0 B diff`，动态挂载 `[data-sv-bundle-priv-bar]`（距 `Z1` 实测 `38px >= 16px`），联动 Option A 与 `POST /bundle/evaluate`。
6. **`web/sections/sv-page-cart-v2.html:129-145`、`web/public/sv-templates/sv-tpl-cart.js:147-191,523-568,743-948` & `web/public/sv-templates/sv-tpl-cart.css:819-955`**
   - Z1 新增条件静态行 `[data-sv-cart-companion-row]`（`LOCK-Z1 I0` 无动效；`Air-only` 拦截及 Promotion 故障时 `hidden`）；纯海运箱 `Air-only` 礼样拦截引导（`[data-sv-cart-priv-lane-guard]`）；`4/5/6` 海运免运门槛严格排除礼样；Promotion 3000ms 超时静默退隐不阻塞 `/quote` 与 Checkout。

### 增补零差异锁验证（相对 `f7ab9fc`）
- `sv-tpl-runtime.js`（37,903 B）、`sv-customer-help.js`（22,363 B）、`sv-eco-store.js`、`sv-driver-core.js`、`sv-fx-source-core.js`、`web/public/sv-driver/fx/**`、`web/sections/sv-page-bundle-v2.html`、`web/sections/sv-page-mto-v2.html`、`web/layout/theme.html`、`workers/`、`contracts/` 全部保持 **`0 B diff`**。
- 实测验收结论与机读遥测见 [VERIFY_STAGE4B_PRIVILEGE_V2_CUTOVER.md](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/VERIFY_STAGE4B_PRIVILEGE_V2_CUTOVER.md) 与 [stage4b_privilege_v2_cutover_report.json](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/stage4b_privilege_v2_cutover_report.json)。


---

## 追加（Bedrock v1.1 · c562c4c）
REDACTED: yes

新增审查点（均不含密钥或真实数据）：
1. `web/public/sv-model/space/sv-model-space-source-v1.js`：`K()` 新增放行"主题 CDN 资源 URL"（仅当 URL 与 `#sv-cdn-asset-map` 中由平台 `asset_url` 渲染的值逐字相等）；`q()` 优先解析主题 CDN，R2 仅在主题 CDN 请求失败（非 SHA256_MISMATCH）后作为回退。模型字节仍做 SHA-256 强校验，校验失败不回退。
2. Privilege v2：`sv_endpoint_promotion` 保持既有值；本轮未改 worker、契约与签名逻辑。请求仍为 3000ms 超时静默退隐，`/api/promotion/proxy/draw` 前端零引用。
3. `components/sv-cdn-asset-map.html`：新增 `__svIsCdnAssetUrl`；脚本内不含字面 Sline 括号。
