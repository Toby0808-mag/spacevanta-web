# T07 本地隔离双/三 Worker 沙盒实测验证报告：`workers/catalog` (v01) & `workers/bundle` (v02)

- **施工分支**：`ag/workers-catalog-bundle-v02`
- **日期**：2026-12-02
- **规格书依据**：
  - `design/workers/catalog/L5/v01/L5_worker_catalog_v01.md`（SHA256: `a662e36bcdb3b1f62fee0731ed7c70b451303a91374b397c1fbfae9f027ef82d`）
  - `design/workers/bundle/L5/v02/L5_worker_bundle_v02.md`（SHA256: `19f0efaa451979b4ea693b821c3c6dca40d019103dd4f9bb6ae27127bdd41457`）
  - `design/workers/contracts/ENDPOINTS_PATCH_catalog_bundle_v02.md`（SHA256: `1d62f5b8436444ae75f46293dfb0ce751893e4b4c8662a4a8fa58d472fb57cf3`）
- **沙盒工具与环境（T07）**：
  - `wrangler 4.170.0`（`wrangler d1 migrations apply --local` + `wrangler dev --local`）
  - 独立本地持久化目录（`--persist-to <scratch>/t07-state-r2`，**零连生产 D1、零写生产 Shopline**）
  - 三 Worker 实时联调：`space-vanta-catalog`（Port `8788`）、`space-vanta-bundle`（Port `8787`，真实 Cloudflare Service Binding `env.CATALOG` -> `space-vanta-catalog` + `env.SHIPPING` -> 只读挂载未改动的 `workers/shipping-intelligence/src/index.js`）
- **单元测试**：`node workers/catalog/tests/catalog_unit.mjs` -> `PASS: catalog_unit (9 sanitizer cases + metafield extraction)`
- **最终结论**：**12/12 PASS**（`V-WK-01 .. V-WK-12` 全部通过）

---

## 一、 首轮运行发现的未通过项与真实修复记录（如实上报）

1. **D1 迁移扫描重复发现（沙盒初始化预演阶段）**：
   - **现象**：首次将单行控制台版 `*.console.sql` 与标准迁移 `0001_*.sql` 同置于 `migrations/` 顶层目录时，`wrangler d1 migrations apply --local` 扫描所有顶层 `*.sql` 并先后执行了 `.console.sql` 与 `.sql` 两份文件（因建表/种子语句幂等未报错，但对未来 `ALTER TABLE` 存在重复执行隐患）。
   - **修复**：将单行控制台 SQL 迁至 `migrations/console/NNNN_*.console.sql` 子目录；次轮重跑验证 `wrangler d1 migrations apply --local` 仅精确执行 `0001_*.sql` 与 `0002_*.sql` 各一次（`EXIT=0`）。
2. **首轮 `V-WK-12` 用例失败（Round 1：11/12 PASS，1 FAIL）**：
   - **现象**：首轮执行 `sandbox_v_wk_01_12.mjs` 时，`V-WK-01 .. V-WK-11` 全部一次通过，仅 `V-WK-12` 报错 `SpaceVanta.catalog must initialize`。
   - **根因**：`web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js` IIFE 末尾绑定至 `window`（`})(window)`），且 `setEndpoint()` 仅接收 HTTPS URL 并需随后调用 `loadSeed()` 拉数；首轮测试夹具在 Node `vm` 上下文中将 `sandbox.window` 设为了独立子对象而非 `sandbox` 本身，导致未读到 `window.SpaceVanta.catalog`。
   - **修复**：零改动 `CatalogFeedAdapter.js` 源码，仅修正测试夹具 `sandbox.window = sandbox` 并依次校验 `setEndpoint("https://...")` 切态 `worker_catalog_live` 及 `loadSeed(CATALOG_URL + "/catalog/bundle-pool?market=us&season=cool")` 实机拉流；Round 2 全量重跑 **12/12 PASS**。

---

## 二、 Round 2 全量实测结果矩阵（`V-WK-01 .. V-WK-12`）

### `/health` & `/version` 实测快照
```json
// GET http://127.0.0.1:8788/health (space-vanta-catalog)
{"ok":true,"service":"catalog","version":"catalog-r001","schemaVersion":"0002","d1Ready":true,"seedFallbackActive":true}
// GET http://127.0.0.1:8788/version
{"ok":true,"service":"catalog","version":"catalog-r001","schemaVersion":"0002","contractVersion":"1.0.0"}
// GET http://127.0.0.1:8787/health (space-vanta-bundle)
{"ok":true,"service":"space-vanta-bundle","version":"bundle-r002","schemaVersion":"0002","d1Ready":true,"catalogReady":true,"shippingBound":true,"promotionV2Live":false}
// GET http://127.0.0.1:8787/version
{"ok":true,"service":"space-vanta-bundle","version":"bundle-r002","schemaVersion":"0002","contractVersion":"2.0.0"}
```

### 12 项必测用例逐项记录

| 用例编号 | 测试场景 | 结果 | 耗时 | 实测关键证据 |
| :--- | :--- | :---: | ---: | :--- |
| **V-WK-01** | D1 建表与种子灌装及健康自检 | **PASS** | 332 ms | `sv_catalog_db`（7 表、45 Bundle SKU、4 主力 Scene、MTO 含美区改路由 `MTO-CAB-01->MTO-PANT-01`、2 试吃样品、300 条多市场报价、48 条质检档案）与 `sv_bundle_db`（5 表、4 条 1-A 阶梯规则）迁移 `EXIT=0`；公网调用 `/internal/resolve-skus` 返回 `403`；双 Worker `/health` 均为 `200`。 |
| **V-WK-02** | Shopline 元字段 Auto 识别与 `checkout_ready` 翻转 | **PASS** | 246 ms | 未授权 `/catalog/admin/sync-now` 返回 `401`；携带 Bearer 令牌同步 `P1-05R`（带 `sv_catalog.pool_id="pool_1"` 与真实 handle/variant）后 `checkoutReady` 由 `false -> true`；新商品 `P1-NEW-01`（无 GLB）自动识别为 `renderTier: "auto_mproto"`、`formFactor: "tin_jar"` 并入池。 |
| **V-WK-03** | `sv_scene.*` 集合自动抓获与即时算价 | **PASS** | 160 ms | 错签 Webhook 返回 `401`；合法 `X-Shopline-Hmac-Sha256` 投递 `collections/create`（`evening-caffeine-free-calm-tray`）自动生成第 5 个场景，且 `GET /bundle/scenes?market=us` 即时返回折前 `$91.00` -> 折后 `$83.72`（`8%`）及 5 条 `individualPieces`。 |
| **V-WK-04** | Compliance Sanitizer 禁限品拦截 | **PASS** | 453 ms | 模拟同步 `Lychee Honey`、`Lion's Mane`、含乳短保生巧（30 天）、内置锂电磨豆机、`Dishwasher` 及美区卧室木柜 `BAD-USCAB-01`：前 5 类 100% 标记 `quarantined` 且公网池零泄漏（`0` 条）；美区卧室木柜自动标 `antiDumpingBlocked=1` 并在 `/catalog/mto-slots?market=us` 改路由至 `MTO-PANT-01`。 |
| **V-WK-05** | `/en-ca/` 首月食饮隔离门控 | **PASS** | 102 ms | `market=ca` 下 `/catalog/bundle-pool` 返回 `caNonFoodOnly: true`、严格 16 款纯非食饮器物/轻定制（`pool_1..3` 与 `P5-02R`、`P5-06` 100% 拦截，`edible` 全为 `false`）；`/bundle/scenes?market=ca` 自动隐藏 `14-day-zero-decision-morning-box` 与 `savory-high-fiber-pantry-set` 两套纯食饮场景。 |
| **V-WK-06** | 5–9 月高温季热敏自动换品与 `?sv_season=off` | **PASS** | 40 ms | `testMonth=7` 下 `P3-03` 自动替换为 `P3-06` 并带 `swappedFromSku: "P3-03"`；附加 `?sv_season=off` 后 `seasonActive: "cool"` 且原品 `P3-03` 恢复。 |
| **V-WK-07** | 三态权限锁（`scene_standalone` / `scene_hybrid` / `bundle_standalone`） | **PASS** | 203 ms | `scene_standalone` 同时返回整套 `8%` 折后价、`individualPieces`（5 件 `T0_SINGLE` `0%`）与静态试吃引导徽章；`scene_hybrid` 越池替换为 `P3-08` 返回 `handoffRequired: true` + `handoffDraft(/pages/bundles)`；`bundle_standalone` 拦截 `crossPoolUsed=3 > 2` 并对 `caffeine-free` 冲突槽 `P1-01` 推荐同池平替 `P1-05R`。 |
| **V-WK-08** | 第 6 格未注册访客态（`PREVIEW_GUEST`） | **PASS** | 72 ms | 无会员凭证且满 5 件付费品传入 `claimPrivilegeTasting: true` 时强制返回 `PREVIEW_GUEST`、`onlyPreview: true`、`claimable: false`、`discountPct: 8%`（`SV-ROUTINE-8`）及带 `preserveDraftKey: "sv_routine_draft_v1"` 的 `registerAction`。 |
| **V-WK-09** | 第 6 格已注册会员满 5 件享 `$0` 试吃 + `10%` 满箱折扣 | **PASS** | 158 ms | 有效会员（3 次席位）：4 件付费品禁领（`unlockGap: 1`、`8%`）；满 5 件勾选试吃后返回 `CLAIMED_ACTIVE`、第 6 格 `$0.00`（`addedShippingCents: 0`、`maxPerBundle: 1`），5 件付费总额由 `$57.00` 直享 `10%`（`SV-ROUTINE-10-PRIV`）折后 `$51.30`，并签发 `_sv_priv_token`。 |
| **V-WK-10** | 防套利删品降档与 `orders/paid` 扣次隔离 | **PASS** | 295 ms | 评估/加购阶段 `remainingCredits` 保持 `3` 不扣减；`POST /bundle/webhook/orders-paid` 扣减 `3 -> 2`，重复投递同一 `ORD-T07-1001` 幂等返回 `alreadyProcessed: true`（仍为 `2`）；删品至 4 件付费品自动剥离试吃行（`tastingStripped: true`）并降回 `8%`；继续扣至 `0/3` 后退回 `EXHAUSTED_OR_PAID_6TH` + `upgradePreviewT3B`。 |
| **V-WK-11** | 折前免邮核算、美区 Air Co-Pay 隔离与英区 `>£135` 预警 | **PASS** | 160 ms | 美区折前 `$56.00`（8% 折后 `$51.52`）直连本地真实 `shipping-intelligence`（`source: "shipping_intelligence_live"`）仍判 `seaFreeQualified: true`、`usAirFreeGapFormatted: "$74.00"`；英区折后 `£151.92 > £135` 触发 `ukCustomsOver135Warning` 且 `usAirFreeGapFormatted / usAirUpgradeHint` 为 `null`；加区 `usAir*` 严格为 `null`。 |
| **V-WK-12** | 前端 `CatalogFeedAdapter` 一键切流与禁区扫描 | **PASS** | 62 ms | 零改动 `web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js` 在 VM 中执行 `setEndpoint()` 切态 `worker_catalog_live` 并通过 `loadSeed()` 实机从本地 `workers/catalog` 拉回 46 款活跃 SKU；全仓扫描 `protected-data.json`、`workers/shipping-intelligence/*`、`checkout*` 改动均为 `0`，KV 绑定为 `0`。 |

---

## 三、 L4 终审对齐收口与 Cloudflare 单文件直传版复测（2026-12-03 · 12/12 PASS）

对照 `design/workers/L4/L4_REVIEW_3workers_catalog_bundle_promotion_v02_FINAL.md`（`L4_RESULT: PASS`）与 `MERGE_AND_CUTOVER_CLEARANCE_3workers_v02.md`，在 `ag/workers-catalog-bundle-v02` 完成三项收口校准后，使用 `wrangler deploy --dry-run --outdir` 预编译生成可直接上传 Cloudflare Dashboard 的单文件 ES Module（`space-vanta-catalog.worker.js` 53.82 KiB / gzip 14.25 KiB；`space-vanta-bundle.worker.js` 53.82 KiB / gzip 13.32 KiB，含预编译 TS `promotionPort.ts`），并在独立持久化目录（`--persist-to` 隔离 SQLite + 独立 `--inspector-port`）**直接挂载预编译单文件**复跑全量 `V-WK-01 .. V-WK-12`：

1. **Wave 1A 第 6 基底对齐（PASS）**：`workers/catalog/src/shoplineSync.js` `VALID_FORM_FACTORS` 纳入 `"tasting_sachet"`、`0002_seed_catalog_v1.sql`（及 `migrations/console/` 单行版）中 `PRIV-TASTE-01` / `PRIV-TASTE-CA-01` 统一标定 `form_factor='tasting_sachet'`，并经 `workers/bundle/src/engine/evaluator.js` 透传至 `bay6Privilege.tastingItem.formFactor`；`V-WK-12` 实机验证美区与加区均端到端返回 `"tasting_sachet"`。
2. **全站禁词清零与 `Consolidated DDP Parcel` 对齐（PASS）**：`workers/bundle/src/ports/shippingPort.js` 的 `oneParcelNote` 统一采用 `Consolidated DDP Parcel` 措辞，`V-WK-11` 正则全量扫描响应体 `Space Express|squeeze honey|Sold by` 命中为 `0`。
3. **现网 `sv-driver-hub.js` 向下兼容路由补齐（PASS）**：`workers/bundle/src/index.js` 补齐 `GET /scene/items`（支持无参全量与 `?collection=<slug>` 单场景），`V-WK-11` 实机返回 `200 OK`。
4. **单文件直传版实机复测结论（`12/12 PASS`）**：`PROMOTION_V2_LIVE="false"`（按用户指令 `Privilege` Worker 与独立页本期保持 **DEFERRED**）下，`space-vanta-catalog.worker.js` + `space-vanta-bundle.worker.js` + 只读 `shipping-intelligence` 全链路 `V-WK-01 .. V-WK-12` **12/12 PASS**（`EXIT=0`）。

