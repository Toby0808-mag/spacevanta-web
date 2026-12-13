# 施工推进指令与治理票据标准模板包：`workers/catalog` + `workers/bundle`（v02）

- **签发日期**：2026-12-02
- **适用分支建议**：
  - 治理放行分支（仅用户操作）：`gov/workers-catalog-bundle-v02-approval`
  - 工程施工分支（Antigravity）：`ag/workers-catalog-bundle-v02`

---

## 一、 治理前置三票模板（施工开跑前必落 `main`，防 CI `check_gates.sh` 拦截）

> **协议红线提醒（`00 §3` · `12 §5` · `14`）**：`APPROVED_BY: user` 仅限用户本人落入 `gov/` 分支；下方提供精确对齐字段的标准草案供用户核对签发及供 Antigravity 提交对应 `.request.md`。

### 票据 1：解锁 `catalog` 未开放专项（用户写入 `gov/` 分支）
- 路径 A：`deferred/catalog/DEFERRED_APPROVAL.md`
- 路径 B：`deferred/catalog-feed/DEFERRED_APPROVAL.md`

```markdown
DEFER_ID: catalog
APPROVED_BY: user
APPROVED_AT: 2026-12-02
SCOPE: workers/catalog/, deferred/catalog/, deferred/catalog-feed/, contracts/ENDPOINTS.md, links/LINKS.md
NOTES: 批准正式启动商品池与场景集合 SSOT Worker（workers/catalog）研发，实现 Shopline sv_catalog.* 与 sv_scene.* 元字段自动抓获、定时同步与合规清洗，并与 workers/bundle 联动。严守 KV 五禁、T07 本地隔离沙盒与 protected-data.json 零触碰。
```

### 票据 2：`BACKEND` 施工申请与批准模板（`requests/BACKEND/workers-catalog-and-bundle-v02.*`）
- 施工方提交路径：`requests/BACKEND/workers-catalog-and-bundle-v02.request.md`（无需 Gemini 复核，直交用户审批 per `00 §4`）
- 用户批准路径：`requests/BACKEND/workers-catalog-and-bundle-v02.approval.md`

```markdown
REQUEST_ID: workers-catalog-and-bundle-v02
TYPE: BACKEND
BUILDER: Antigravity
TARGET_WORKERS: workers/catalog (new formal SSOT), workers/bundle (v02 three-mode pure rules calibration)
CONTRACTS_TOUCHED: contracts/ENDPOINTS.md, workers/REGISTRY.md, links/LINKS.md
PROTECTED_DATA_TOUCHED: no (workers/shipping-intelligence/src/ & protected-data.json 100% untouched)
CHECKOUT_TOUCHED: no
SANDBOX_TOOL: T07 (wrangler dev --local + isolated local D1, zero prod D1 write during dev)
SUMMARY:
1. 正式建设 workers/catalog：D1 sv_catalog_db 七表迁移、45-SKU + 4-Scene + 5-MTO 合规过渡种子灌装、Shopline 元字段（sv_catalog.* / sv_scene.*）Cron 15m 增量抓获 + 每日对账 + HMAC Webhook + Compliance Sanitizer 禁限品自动隔离。
2. 正式校准 workers/bundle（v02）：剥离固定商品池改走 env.CATALOG Service Binding；统一承载 scene_standalone / scene_hybrid / bundle_standalone 三态机制；落地 1-A 阶梯（5%/8%/10%）、折前原价核验免邮（只读调 env.SHIPPING）、未注册 Only Preview + 注册获 3 次试吃席位（满 5 件付费 + 1 件 $0 试吃直享 6 件档 10% 折扣，单次限 1，购物车 <5 件自动降档防套利）及 PromotionEntitlementPort 插件接口。
```

### 票据 3：`CFOPS` 基础设施绑定申请与批准模板（`requests/CFOPS/catalog-bundle-bindings-v02.*`）
- 施工方提交路径：`requests/CFOPS/catalog-bundle-bindings-v02.request.md`
- 用户批准路径：`requests/CFOPS/catalog-bundle-bindings-v02.approval.md`

```markdown
REQUEST_ID: catalog-bundle-bindings-v02
TYPE: CFOPS
TARGET_SERVICES: space-vanta-catalog, space-vanta-bundle, web/theme.{schema,config}.json
RESOURCES_TO_PROVISION:
1. D1 Databases: sv_catalog_db (bind as DB on workers/catalog), sv_bundle_db (bind as DB on workers/bundle if not yet isolated).
2. Cron Triggers on workers/catalog: "*/15 * * * *" (incremental metafield sync), "0 4 * * *" (daily full reconciliation).
3. Service Bindings on workers/bundle: CATALOG -> space-vanta-catalog, SHIPPING -> space-vanta-shipping-intelligence, PROMOTION -> space-vanta-promotion (gated by PROMOTION_V2_LIVE="false" until Promotion branch launches).
4. Secrets (injected by user/wrangler secret put, zero plaintext in repo): SHOPLINE_STORE_DOMAIN, SHOPLINE_ADMIN_ACCESS_TOKEN, SHOPLINE_WEBHOOK_SECRET, ADMIN_SYNC_TOKEN, PRIV_TOKEN_SIGNING_SECRET.
5. Theme Endpoint Setting: add sv_endpoint_catalog in web/theme.schema.json & web/theme.config.json (multi-language locale keys synced).
KV_FIVE_BAN_COMPLIANCE: yes (zero price/stock/shipping/idempotency/order in KV)
```

---

## 二、 工程施工强制验收矩阵（`T07` 本地双 Worker 联调沙盒 `V-WK-01 .. V-WK-12`）

按协议 `14` 与 `17 §5 T07`，施工方必须在本地隔离沙盒（双 `wrangler dev --local` 进程模拟 Service Binding 互通，严禁写生产 D1）跑通以下 **12 项必测用例**，并在 `verify/ag/VERIFY_workers_catalog_bundle_v02.md` 中如实记录实测输出及**任何首轮未通过项与修复说明**：

| 用例编号 | 必测场景 | 通过硬判据 |
| :--- | :--- | :--- |
| **V-WK-01** | D1 建表与种子灌装 | `sv_catalog_db` 与 `sv_bundle_db` 本地迁移 `EXIT=0`；45 款合规 Bundle SKU + 4 大主力 Scene + 5 款 MTO 代表作 + 试吃样品零报错入库。 |
| **V-WK-02** | Shopline 元字段 Auto 识别与 `checkout_ready` 翻转 | 模拟 Shopline API 返回带 `sv_catalog.pool_id="pool_1"` 的已有种子 `P1-05R`（自动将 `checkout_ready: 0 -> 1`）及 1 款无专属 GLB 的全新商品（自动识别为 `renderTier: "auto_mproto"` 并匹配 `formFactor`）。 |
| **V-WK-03** | `sv_scene.*` 集合自动抓获 | 模拟 Shopline Custom Collection 带 `sv_scene.enabled=true` 自动生成第 5 个新 Scene，并通过 `GET /bundle/scenes` 即时算价输出。 |
| **V-WK-04** | Compliance Sanitizer 禁限品拦截 | 模拟同步含 `Lychee Honey`、`Lion's Mane`、含乳短保生巧、内置锂电标品、`Dishwasher` 及美区卧室木柜，验证 100% 自动隔离（`quarantined`）或改路由，绝不混入公开池。 |
| **V-WK-05** | `/en-ca/` 首月食饮隔离门控 | 请求 `market=ca` 下 `/catalog/bundle-pool` 与 `/bundle/scenes`，验证 100% 仅返回非食饮器物/轻定制（`edible=0`，连同 `P5-02R / P5-06` 一并拦截），纯食饮 Scene 自动隐藏。 |
| **V-WK-06** | 5–9 月高温季热敏自动换品与 `?sv_season=off` | 模拟 7 月请求，`P3-03` 自动替换为 `P3-06` 且携带 `swappedFromSku: "P3-03"`；附加 `?sv_season=off` 时恢复原品。 |
| **V-WK-07** | 三态权限锁（`scene_standalone` / `scene_hybrid` / `bundle_standalone`） | 验证 `scene_standalone` 同时返回整套折后价与 `individualPieces`（`T0` 0% 原价）；`scene_hybrid` 越池替换返回 `handoffRequired: true`；`bundle_standalone` 严格执行 `crossPoolLimit <= 2` 与忌口冲突同池平替推荐。 |
| **V-WK-08** | 第 6 格未注册访客态（`PREVIEW_GUEST`） | 无登录凭证且选满 5 件付费品时，即使请求体传 `claimPrivilegeTasting: true`，仍强制返回 `onlyPreview: true, discountPct: 8%` 及带草稿保留参数的 `registerAction`。 |
| **V-WK-09** | 第 6 格已注册会员满 5 件享 `$0` 试吃 + `10%` 满箱折扣 | 携带有效会员身份（剩余 `3` 次席位）：① 仅 4 件付费品时禁止勾选试吃（`unlockGap: 1, discountPct: 8%`）；② 满 5 件付费品勾选试吃后，第 6 格 `$0`、单次限 1 件，且 **5 件付费总额立即按 `10%`（`SV-ROUTINE-10-PRIV`）计价**！ |
| **V-WK-10** | 防套利删品降档与 `orders/paid` 扣次隔离 | 验证加购本身不扣减 `remainingCredits`（仍为 `3`）；模拟 `orders/paid` 幂等扣减为 `2`（重复投递同一订单号不二次扣减）；模拟席位归 `0` 后自动退回 `T3-B` 常规模式；模拟车内付费件数删至 `4` 件时试吃失效并降回 `8%`。 |
| **V-WK-11** | 折前免邮核算、美区 Air Co-Pay 隔离与英区 `>£135` 预警 | 验证折前 `$56`（折后 `$51.52`）在美区仍判定免海运达标；`gb/ca` 严格不返回美区空运差额；`gb` 折后超 `£135` 触发免关税拆箱温和提示。 |
| **V-WK-12** | 前端 `CatalogFeedAdapter` 一键切流与禁区扫描 | 验证前端 `CatalogFeedAdapter` 指向本地 `workers/catalog` 零改码跑通；扫描全仓 `protected-data.json`、`checkout*` 改动为 `0`，KV 交易键写入为 `0`。 |
