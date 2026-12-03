# T07 本地 4-Worker 隔离沙盒实测报告：Privilege 区三 Worker 全面对齐（`catalog-r002` × `bundle-r004` × `promotion-r003`）

- **施工分支**：`ag/workers-3w-privilege-align-v03`（基于 `ag/bundle-discount-autosync-v01`）
- **日期**：2026-12-03
- **核心依据**：
  - `design/workers/L4/L4_REVIEW_3workers_catalog_bundle_promotion_v02_FINAL.md`（`L4_RESULT: PASS`）
  - `design/workers/promotion/L5/v02/L5_worker_promotion_v02.md`
  - `web/public/sv-privilege-pass/sv-privilege-pass.js`（PR #92 页面契约）
- **实机沙盒拓扑（T07）**：
  - 四座真实本地 `wrangler dev --local` Worker 同步在线互通：`space-vanta-shipping-intelligence`（只读零改动）+ `space-vanta-catalog`（`catalog-r002`）+ `space-vanta-promotion`（`promotion-r003`）+ `space-vanta-bundle`（`bundle-r004`）+ 本地 Mock Shopline OpenAPI `v20260901`。
  - 三套独立隔离本地 D1（`sv_catalog_db` / `sv_bundle_db` / `sv_promotion_db`），**零连生产库、零写生产店、零 KV 绑定**。
- **最终结论**：**37/37 PASS + 9/9 单元测试 PASS**（`V-WK-01..12` 12/12 + `V-PR-01..12` 12/12 + `V-AD-01..08` 8/8 + `V-3W-01..05` 5/5）。

---

## 一、 新增三 Worker 对齐专项验证（`V-3W-01 .. V-3W-05` · `PROMOTION_V2_LIVE="true"`）

| 用例编号 | 测试场景 | 结果 | 耗时 | 实测关键证据 |
| :--- | :--- | :---: | ---: | :--- |
| **V-3W-01** | App Proxy `/apps/privilege/*` 路由与 `sv-privilege-pass` 页面契约 | **PASS** | 113 ms | `GET /apps/privilege/hub?market=us` 与 `?market=ca` 透明路由 `200 OK`；美区与加区试吃样品均输出 `formFactor: "tasting_sachet"`、`labReportId` + `labReportRef`、`checkoutReady: boolean`，加区 100% `edible: false`。 |
| **V-3W-02** | `Privilege` 预选试吃跨页回填 Bundle 评估与购物车事件 | **PASS** | 224 ms | 会员经 `/apps/privilege/preselect` 预选 `PRIV-TASTE-01` 同时拿到一致的 `privToken` 与 `_sv_priv_token`；随后调 `/bundle/evaluate` 与 `/bundle/match-cart` 均由 `promotion_v2_live` 实时供数，自动回填 `preselectedSku: "PRIV-TASTE-01"`、`10%` `SV-ROUTINE-10-PRIV` 及 `PM-02 AUTO_ENROLLED`（`$0` Co-Pay，SV 承担差价）。 |
| **V-3W-03** | `PM-03` 集章防 `\$5` 微单套利守卫（L4 §4 #3） | **PASS** | 122 ms | 向 `/privilege/webhook/orders-paid` 投递 `\$5.00` 单件非套组微单 `ORD-MICRO-001`，返回 `PM03_MICRO_ORDER_BLOCKED` 且 `stampsVerified` 严格保持 `0`；随后投递含 `SV-ROUTINE-5` 的 3 件合格单 `ORD-ROUTINE-002`，正常集章 `0 -> 1`。 |
| **V-3W-04** | 统一 Webhook 扣次与退单回滚在 Bundle 实时可见 | **PASS** | 276 ms | 支付单 `ORD-3W-SYNC-101` 经 `promotion` 扣次 `3 -> 2` 后，`POST /bundle/match-cart` 立即读到 `remainingCredits: 2`（`promotion_v2_live`）；未发货取消退单 `orders/cancelled` 回滚 `2 -> 3` 后，`POST /bundle/match-cart` 立即恢复 `remainingCredits: 3`。 |
| **V-3W-05** | 三 Worker 健康联动与禁区/零 KV 扫描 | **PASS** | 224 ms | 三 Worker `/health` 全部 `200 OK`（`catalog-r002` + `bundle-r004` + `promotion-r003`）；`protected-data.json` / `shipping-intelligence` / `Checkout` 改动 `0` 行；三份 `wrangler.toml` KV 绑定 `0`。 |

---

## 二、 全套回归结果摘要
- **Phase 1（`V-WK-01 .. V-WK-12`，`PROMOTION_V2_LIVE=false`）**：**12/12 PASS**
- **Phase 2（`V-PR-01 .. V-PR-12`，`PROMOTION_V2_LIVE=true`）**：**12/12 PASS**
- **Phase 3（`V-AD-01 .. V-AD-08` + `V-3W-01 .. V-3W-05`，`PROMOTION_V2_LIVE=true`）**：**13/13 PASS**
- **Catalog Sanitizer 单元测试（`catalog_unit.mjs`）**：**PASS（9/9）**
- **Cloudflare 单文件直传预编译校验**：`space-vanta-catalog.worker.js`、`space-vanta-bundle.worker.js`、`space-vanta-promotion.worker.js` 均经 `esbuild --bundle --format=esm --target=es2022` 与 `node --check` 零报错编译。

---

## 三、 编译后单文件直传包增量校准实测（`V-CAL-01 .. V-CAL-04` + 全链路复跑 21/21 PASS）

针对 `promotion-r003` 合入三项专项校准后，直接加载**最终预编译单文件**（`space-vanta-catalog.worker.js`、`space-vanta-bundle.worker.js`、`space-vanta-promotion.worker.js` + 只读 `shipping-intelligence`）于 Node 22 + `node:sqlite` 隔离沙盒复跑全套测试：

| 校验项 | 结果 | 关键证据 |
| :--- | :---: | :--- |
| **V-3W-01..05** | **5/5 PASS** | 预编译单文件三 Worker + `PROMOTION_V2_LIVE=true` 联调全绿。 |
| **V-PR-01..12** | **12/12 PASS** | `PM-01/02/03` 全链路、防重幂等、退单回滚、加区隔离、超时降级、禁区扫描全绿。 |
| **V-CAL-01** | **PASS** | 仅绑定生产原名 `PRIVILEGE_DB`（无 `DB`），`/health` 返回 `d1Binding: "PRIVILEGE_DB"`、`catalogBound: true`、`shippingBound: true`。 |
| **V-CAL-02** | **PASS** | `GET /apps/privilege/hub` 恒返回 `Cache-Control: no-store` 与 `Vary: Origin, X-SV-Customer-Id, X-SV-Customer-Sig`，根治访客→会员登录后 HTTP 缓存串台。 |
| **V-CAL-03** | **PASS** | `operatorDisclosure` 精确锁定 `Guangdong Kongjian Cross-border E-commerce Logistics Co., Ltd.` 与 `CHINA SHIPPING GROUPS LIMITED`（仅 Stripe 代收）。 |
| **V-CAL-04** | **PASS** | `POST /privilege/admin/program { upsert: true }` 零代码热插拔 `PM_03_STAMP_RESERVE` 裂变实例，返回 `201 Created` 并立即在 `/apps/privilege/hub` 输出 `fissionInstance: true`。 |

