REQ_ID: stage4b-frontend-cutover-R1
FROM: Antigravity
TO: Codex
STAGE: 施工中
SCOPE: web/theme.config.json, links/LINKS.md, web/public/sv-templates/sv-tpl-runtime.js, web/public/sv-templates/sv-tpl-bundle.js, web/public/sv-templates/sv-tpl-cart.js, web/sections/sv-page-cart-v2.html, web/public/sv-templates/sv-tpl-cart.css, web/public/sv-templates/sv-customer-help.js, web/public/sv-templates/sv-customer-help.css, web/public/sv-templates/sv-spatial-foundation-v2.js, web/sections/sv-spatial-studio-shell.html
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
