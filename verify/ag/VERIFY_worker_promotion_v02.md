# T07 本地四 Worker 联调沙盒实测验证报告：`workers/promotion` (`Privilege` v02) & 三 Worker 机制对齐

- **施工分支**：`ag/worker-promotion-privilege-v02`（联调未合入的 `ag/workers-catalog-bundle-v02` PR #70 + 只读 `workers/shipping-intelligence`）
- **日期**：2026-12-03
- **规格书依据**：
  - `design/workers/promotion/L5/v02/L5_worker_promotion_v02.md`（SHA256: `0feda43edab33750ebf82981b0af6c9c86e963575fd8a477bde0f67ad66289f7`）
  - `design/workers/contracts/ENDPOINTS_PATCH_promotion_privilege_v02.md`（SHA256: `b49de498f1ddfc35d208073d6159c60426fbffd36f37384a0abc98d3332cd856`）
  - `design/workers/dispatch/DISPATCH_AND_GOV_TEMPLATES_promotion_v02.md`（SHA256: `6da584fde3e14c4cd10839fce75e4de122249429730261a68ee903a5f7937ea2`）
- **沙盒环境（T07 · 零接触生产库）**：
  - `wrangler 4.170.0`（`wrangler d1 migrations apply --local` + 三进程四 Worker `wrangler dev --local` 共享隔离 `--persist-to <scratch>/t07-state-3worker-r1`）
  - `space-vanta-catalog`（Port `8788`，`sv_catalog_db`）
  - `space-vanta-promotion`（Port `8789`，`sv_promotion_db`，真实 Service Binding `CATALOG` + 只读 `SHIPPING`）
  - `space-vanta-bundle`（Port `8787`，`sv_bundle_db`，开启 `PROMOTION_V2_LIVE="true"`，真实 Service Binding `CATALOG` + `PROMOTION` + 只读 `SHIPPING`）
  - `space-vanta-shipping-intelligence`（只读挂载未改动保护基线）

---

## 一、 基线 `workers/promotion`（构建 `2026-10-30.5`）核验结论与 Bundle 对齐项

### 1. 基线源码核验发现
1. **CORS 缺失（阻塞首页与独立页调用）**：基线全量路由零 `Access-Control-Allow-Origin` 响应头，且浏览器 `OPTIONS` 预检直接返回 `405 METHOD_NOT_ALLOWED`。
2. **首页留资接口阻塞**：`web/public/sv-privilege-faq/sv-privilege-faq.js` 面向未登录访客 `POST /api/promotion/proxy/earn/checkin` 提交 `{ email, source: 'home-privilege-faq' }`，而基线强制校验 Shopline App Proxy `sign` + `timestamp` + `logged_in_customer_id`，导致访客留资失败。
3. **架构代差**：基线仍为已退役的转盘抽奖模型（`privilege_draws / privilege_prizes / privilege_chances`），缺失 `wrangler.toml`、D1 迁移、标准 `/health` & `/version`、三大源机制原语（`PM-01/02/03`）与内部 Service Binding 接口。

### 2. 与 `workers/bundle` (v02 · PR #70) 机制对齐修补
- 在未合入的 `ag/workers-catalog-bundle-v02`（PR #70，commit `5dd4143`）完成双向契约对齐：
  1. `workers/bundle/src/ports/promotionPort.ts` 对齐 `GET https://promotion.internal/internal/privilege/seat?customer_id=<id>&market=<mkt>`（替代旧 `customerId` 参数名）并新增 `POST https://promotion.internal/internal/privilege/validate-bundle`；
  2. `workers/bundle/src/engine/evaluator.js` 与 `src/index.js` 支持透传 Shopline `X-SV-Customer-*` 验签头、按 `PM-01` 动态 `minPaidCount` 门控第 6 格，并在 `PROMOTION_V2_LIVE="true"` 时把 `PM-02` Level 1/Level 2 货运礼遇挂载至 `shippingContext.privilegeFreight`（美区 Level 2 激活时自动替换 Air Co-Pay 提示为 `$0` SV 承担文案）。

---

## 二、 `V-PR-01 .. V-PR-12` 全量实测结果（12/12 PASS）

### 实时 `/health` 快照（四 Worker 联调拓扑）
```json
// Port 8788 (catalog)
{"ok":true,"service":"catalog","version":"catalog-r001","schemaVersion":"0002","d1Ready":true,"seedFallbackActive":true}
// Port 8789 (promotion)
{"ok":true,"service":"space-vanta-promotion","brand":"Privilege","version":"promotion-r002","schemaVersion":"0002","d1Ready":true,"activePrograms":3,"catalogBound":true,"shippingBound":true}
// Port 8787 (bundle · PROMOTION_V2_LIVE=true)
{"ok":true,"service":"space-vanta-bundle","version":"bundle-r002","schemaVersion":"0002","d1Ready":true,"catalogReady":true,"shippingBound":true,"promotionBound":true,"promotionV2Live":true}
```

| 用例编号 | 必测场景 | 结果 | 耗时 | 实测证据 |
| :--- | :--- | :---: | ---: | :--- |
| **V-PR-01** | D1 迁移与三源机制参数化热加载 | **PASS** | 344 ms | `sv_promotion_db` 四表建表与三原语种子 `EXIT=0`；公网调用 `/internal/privilege/seat` 返回 `403`；通过 D1 热改 `pm01_5plus1_tasting.min_paid_count` `5 -> 4 -> 5`，零改代码即时生效。 |
| **V-PR-02** | 未注册访客 `Only Preview` 硬隔离 | **PASS** | 135 ms | 无签名及伪造 HMAC 签名请求 `/privilege/hub` 均锁死 `PREVIEW_GUEST`（`onlyPreview: true`）；`/privilege/preselect` 返回 `403`，零签发凭证。 |
| **V-PR-03** | Shopline 首页留资 -> 注册同邮箱自动归并 | **PASS** | 184 ms | `OPTIONS /api/promotion/proxy/earn/checkin` 返回 `204` + 商店源 CORS；提交邮箱后以同邮箱登录访问 `/privilege/hub` 自动归并 `leadMerged: true`，初始化 3 试吃席 + 1 快线席，`/privilege/preselect` 签发 HMAC 令牌。 |
| **V-PR-04** | `PM-01` 满 5 件选 `$0` 试吃升享 `10%` 联调 `workers/bundle` | **PASS** | 264 ms | `bundle` 开启 `PROMOTION_V2_LIVE="true"` 真实穿透 `bundle -> promotion -> catalog -> shipping` 四 Worker：`4` 件禁领（`unlockGap: 1, 8%`）；`5` 件付费 + `1` 件 `$0` 试吃直出 `SV-ROUTINE-10-PRIV (10%)`、`entitlementSource: "promotion_v2_live"` 并附带 `PM-02 AUTO_ENROLLED`。 |
| **V-PR-05** | `/en-ca/` 加拿大首月试吃食饮隔离 | **PASS** | 98 ms | `market=ca` 下 `tastingPool` 仅返回 `PRIV-TASTE-CA-01`（`edible: false` 100% 过滤食饮）；强行预选食饮 `PRIV-TASTE-01` 返回 `400`。 |
| **V-PR-06** | `PM-02 Level 1` 分 `Sea` & `Air` 免运门槛降低计算 | **PASS** | 96 ms | `market=us` 直连真实 `shipping-intelligence`：Sea `$55 -> $45`（`$46` 折前即达标 `SV-PRIV-L1-SEA`）、Air `$130 -> $105`；`market=gb` `sea: null` 仅输出 Air 降槛（`£90.65 -> £83.65`），文案零残缺、零孤点。 |
| **V-PR-07** | `PM-02 Level 2` 快线自动排序 + 额外费用 SV 承担 | **PASS** | 81 ms | `market=us` 折前 `$75`（5 件）返回 `AUTO_ENROLLED`、`extraCostCoveredBySv: true`、`customerCoPayCents: 0`、`waivedCoPayCents: 690 ($6.90)`、`fulfillmentTag: "SV_PRIV_L2_EXPRESS_COVERED"`；`market=hk` 如实返回 `ROUTE_STANDARD_OPTIMAL`。 |
| **V-PR-08** | `orders/paid` 原子扣次、快线履约打标与 3×防重幂等 | **PASS** | 211 ms | 错签 Webhook 返回 `401`；同一 `ORD-PR-9001` 重复投递 3 次仅扣减 1 次（`tasting 3->2`、`express 1->0`、`stamps 0->1`、`svCoveredExpress: 1`、`SV_PRIV_L2_EXPRESS_COVERED`）。 |
| **V-PR-09** | `orders/cancelled` 未发货全额退单幂等回滚 | **PASS** | 78 ms | 未发货取消 `ORD-PR-9001` 精准返还席位与印章（`tasting 2->3`、`express 0->1`、`stamps 1->0`）；重复投递取消 Webhook 幂等不超退。 |
| **V-PR-10** | `PM-03` 集满 3 章自动续发新一轮 Passbook | **PASS** | 233 ms | 连续 3 笔实付单（`ORD-PR-C1/C2/C3`）触发 `renewedCycle: 2`，`passbook.cycle` 由 `1 -> 2`，`tastingSeatsRemaining` 自动续满 `3`、`expressPassesRemaining` 续为 `1`、`stampsVerified` 归 `0`。 |
| **V-PR-11** | `3000ms` 超时与 `?sv_kv=off` 静默降级 | **PASS** | 39 ms | 模拟下游超时 + `?sv_kv=off` 下 `/privilege/hub` 与 `/privilege/freight-eval` 均返回 HTTP `200`、`degraded: true`、`Cache-Control: no-store`，三项 D1 机制卡壳与规则完好零崩页。 |
| **V-PR-12** | 禁区与合规词全仓扫描 | **PASS** | 104 ms | `protected-data.json`、`workers/shipping-intelligence/*`、`checkout*` 改动为 `0`；KV 绑定为 `0`；源码零违规承运商词、零 `Sold by`、零自有制造承诺词；完整披露唯一运营主体（广东空间跨境电商物流有限公司）。 |

---

## 三、 三 Worker 联调附加回归（`V-WK-01 .. V-WK-12` @ `PROMOTION_V2_LIVE="true"`）与关键机制边界发现

在 `PROMOTION_V2_LIVE="true"` 四 Worker 同跑状态下顺带执行了 `V-WK-01 .. V-WK-12` 回归，如实记录以下 **2 项重要实测发现**：
1. **`V-WK-01 .. V-WK-09`、`V-WK-11`（10/10）在实时四 Worker 联调下全部 PASS**，证明 `catalog`、`bundle`、`promotion`、`shipping-intelligence` 之间零回归。
2. **`V-WK-10` 联调边界现象（设计内跨机制联动，非故障）**：
   - 单独运行 `workers/bundle`（`PROMOTION_V2_LIVE="false"`）时，3 笔 `orders/paid` 会将试吃席位扣至 `0` 并触发 `EXHAUSTED_OR_PAID_6TH`（PR #70 实测 12/12 PASS）；
   - 当开启 `PROMOTION_V2_LIVE="true"` 并网 `workers/promotion` 后，因为 `PM-01` 初始授信 `3` 席且 `PM-03` 设 `target_stamps = 3`，第 3 笔实付单（`ORD-T07-1003`）同时满足第 3 枚实付章，**触发了 `PM-03` Cycle 1 -> Cycle 2 自动续席，将可用席位立即恢复为 `3`**（与 `V-PR-10` 行为 100% 一致）。
   - **生产运维提示**：正式上线切流 `PROMOTION_V2_LIVE="true"` 后，Shopline `orders/paid` Webhook 统一指向 `workers/promotion/privilege/webhook/orders-paid` 即可（即便同时投递，两端共享 `privilege_redemption_ledger` 唯一索引亦保证零重复扣减）；若业务希望用户在用完 3 席后短暂进入 `0/3` 耗尽态，只需在 D1 `privilege_programs` 将 `PM-03` 的 `target_stamps` 调为 `>3` 即可，零改代码。
3. **`V-WK-12` 路径隔离说明**：在当前未合入 PR #70 的 `ag/worker-promotion-privilege-v02` 分支工作树内尚无 `workers/catalog/wrangler.toml` 文件（待三 Worker 批审合入 `main` 后即同树具备）。

---

## 四、 R3 专项校准与实机前后端直连验收（`promotion-r003` · `V-PR-01 .. V-PR-15` 15/15 PASS）

围绕 PR #79 切流清关单 Step 3 三项跨线校准与 `sv-theme/privilege-pass`（PR #92）独立页联调，本轮（R3）在本地 Node 22 `node:sqlite` 隔离 D1 沙盒（`workers/promotion/tests/sandbox_local_r03.mjs`）及真实 Playwright Chromium 浏览器中完成了 **15/15** 全量验证：

| 用例编号 | R3 专项新增/校准场景 | 结果 | 实测证据 |
| :--- | :--- | :---: | :--- |
| **V-PR-13** | `PM-03` 集章防刷守卫（PR #79 Step 3-3） | **PASS** | 单件 `$9.90` 拆单实付触发 `PM03_STAMP_SKIPPED_BELOW_THRESHOLD`（`stampQualified: false, stampsVerified: 0`）；3 件有效套组实付得第 1 章；单件 `$60.00`（达美区海运门槛 `$55`）实付得第 2 章。 |
| **V-PR-14** | 零改码 D1 裂变热插拔 Upsert | **PASS** | `POST /privilege/admin/program`（`upsert: true`, `pm03b_microbatch`）返回 `201 created: true`，`/privilege/hub` 即时输出 4 张机制卡（含 `fissionInstance: true, codeLabel: "PM03B_MICROBATCH"`），停用后回退 3 张。 |
| **V-PR-15** | **`sv-theme/privilege-pass` (PR #92) ↔ 真实 `promotion-r003` HTTP 全栈直连 E2E** | **PASS** | 零 Mock 接口：真实浏览器直连 `promotion-r003` 捕获并修复了 Guest→Member 切换的浏览器 HTTP 缓存碰撞问题（`GET /privilege/hub` 改为 `Cache-Control: no-store` + `Vary: Origin, X-SV-Customer-Id, X-SV-Customer-Sig`）；修后实测 Guest `0/3` → Member HMAC 立即解锁 `3/3`、美区 `$55.00 -> $45.00` & `$130.00 -> $105.00`、`PRIV-TASTE-SYNCING` (`checkoutReady: false`) 真实触发 Spike 2 置灰、点击预装实时签发 HMAC `_sv_priv_token` 落 `sv_routine_draft_v1`、加区 `edible=0`（`0` 食饮 / `1` 非食饮）、D1 热插拔直出 `4` 卡、`pageErrors = 0`。 |

