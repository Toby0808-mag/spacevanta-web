# 公共端点契约（前台可调用部分，v3.5）
来源：5 个 worker 基线源码的路由表（2026-11-29，`workers/<name>/src/index.js`）。**按源码核对了路由与方法；参数细节与返回形状仍以真实返回为准**，施工时核对并更新本文件。管理类路由（`/admin/*`、`/api/promotion/admin|test|console`、`/carrier-service`、`/shopline/webhook`）**不在此列，前台不得调用**。
**v3.5 修正**：v3.4 里把 shipping 的 `/quote` 写成 GET，源码是 **POST**（正文上限 8192 字节）；mto-status 补上 `/mto/mine`、`/mto/cancel`，bundle 与 promotion 补全。

## shipping-intelligence（受保护）
| 方法 路径 | 说明 |
|---|---|
| POST `/quote` | 购物车运费预估；可带 `productIds`；返回 `festival`（普通/节日车/混合车）；可预览其他市场（带 `previewFromCurrency`、`fxApproximate`）；每组带 `processing`（下单截止 17:00 中国时间）|
| GET `/geo` | 访客所在国家（Cloudflare），用于 PDP "Ship to" 默认值 |
| GET/POST `/deadline` | 各线路最晚下单日（`country`、`event`、`lanes`，可选 `basis=typical`）；返回 `etaText`；festival worker 也通过服务绑定调用 |
| GET `/markets`、`/market` | 市场表与地址所属市场 |
| GET `/festival` | 只读自检（绑定/开关/读到什么/某购物车怎么分类） |
## bundle（v02 · 统一 Scene 独立 / Scene×Bundle 交融 / Bundle 独立与自动判档机制引擎；`bundle-r004`）
- 主题端点配置键：`sv_endpoint_bundle`（`https://space-vanta-bundle.huzetao.workers.dev`）
| 方法 路径 | 说明 |
|---|---|
| GET `/bundle/scenes?market={market}&season={auto\|off}` | `scene_standalone` 枢纽列表、自愈替换（高温/断货/CA 非食饮）与整套折后价 + `individualPieces`（`T0` 0% 拆买表） |
| GET `/bundle/scenes/:slug?market={market}&season={auto\|off}` | 单场景整套报价、`individualPieces`、`cornerMtoMount`、`hybridBootstrap` 与第 6 格试吃席位初始态 |
| POST `/bundle/evaluate` | 统一三态实时评估：`{ market, mode: "scene_standalone"\|"scene_hybrid"\|"bundle_standalone", anchorPool?, sceneSlug?, bays: [{bayIndex:1..6, skuId, engravingText?}], claimPrivilegeTasting?, tastingSku?, dietFilters?, customerToken? }`（向下兼容 `{items:[{variantId,qty}]}`）；返回 `tier`（Plan 1-A：`5%/8%/10%` + `SV-ROUTINE-10-PRIV`）、`discountResolution`（在线自动核销路径 `/discount/{code}?redirect=%2Fcheckout`）、`pricing`、`bay6Privilege`（`PROMOTION_V2_LIVE="true"` 时实时透传 `promotion` 钱包与 `preselectedSku`）、`rules`、`shippingContext`（含 `PM-02` `privilegeFreight`）、`mixedMto`、`cartPlan`（D1 幂等） |
| POST `/bundle/match-cart` | 购物车购买事件实时智能判档：接收 `/cart.js` 行项数组，自动隔离 `discountEligible=false` 与非池商品、执行 `<3` 件清码与 `<5` 件剥离 `$0` 试吃降档防套利；`PROMOTION_V2_LIVE="true"` 时同步返回 `bay6Privilege`（`promotion_v2_live`）与 `shippingContext.privilegeFreight`（`PM-02` L1/L2） |
| GET `/bundle/offer?count=N` | 向下兼容：当前 1-A 阶梯与折扣标签 |
| GET `/bundle/set`、`/bundle/featured`、`/bundle/pool`、`/scene/items` | 向下兼容只读路由：底层代理 `env.CATALOG` 与三态引擎（含 `sv-driver-hub.js` 场景拉取兼容，60s SWR 缓存） |
| POST `/bundle/signal` | 向下兼容：匿名计数（落 D1） |
| GET `/health`、`/version` | 健康检查（D1 / `CATALOG` / `SHIPPING` / `PROMOTION` 绑定只读自检）与版本 |
- 非公开 Webhook / 管理：`POST /bundle/webhook/orders-paid`（强制 `X-Shopline-Hmac-Sha256`；生产开启 `PROMOTION_V2_LIVE="true"` 后建议统一由 `promotion` 承接 `orders/paid`）、`POST /bundle/admin/sync-discounts`、`GET /bundle/admin/discounts-status`（强制请求头 `ADMIN_KEY`）。
## mto-status
| 方法 路径 | 说明 |
|---|---|
| POST `/mto/request` | 提交请求；限流；生成请求码 `SV-XXXX-XXXX` |
| GET `/mto/status`、`/mto/mine` | 进度与清单（按请求码/按当前顾客）|
| POST `/mto/confirm`、`/mto/decline`、`/mto/reopen`、`/mto/more`、`/mto/ship`、`/mto/cancel` | 客户操作 |
| GET `/health` | 健康检查 |
## market-festival（对外名 Season）
| 方法 路径 | 说明 |
|---|---|
| GET `/market/active?market=us`（或 `path=`，可加 `country=`）| 当前节日数据；失败时前台整条不显示 |
| GET `/market/calendar`、`/market/products` | 节日日历、节日商品 |
| GET `/market/pool?country=US` | 节日商品池（**shipping 通过服务绑定读取**，前台不用）|
## promotion（对外名 Privilege · v02 三源原语会员通行证与双阶货运引擎；`promotion-r003`）
- 同时支持 **Shopline App Proxy**（`https://spacevanta.com/apps/privilege/*`）与直连端点（`sv_endpoint_promotion`：`https://space-vanta-promotion.huzetao.workers.dev/privilege/*`），自动兼容生产 D1 绑定 `PRIVILEGE_DB` 或 `DB`。
| 方法 路径 | 说明 |
|---|---|
| GET `/privilege/hub`（及 `/apps/privilege/hub`） | Passbook 总览 + `PM-01/PM-02/PM-03` 三源原语清单 + 合规试吃池（含 `formFactor: "tasting_sachet"`、`labReportId`、`checkoutReady`，`/en-ca/` 强制非食饮）+ `<=3000ms` 静默降级 |
| POST `/privilege/preselect`（及 `/apps/privilege/preselect`） | 会员预选第 6 格试吃样品并签发 HMAC 软令牌（同时返回 `privToken` 与 `_sv_priv_token`），未注册访客强制 `403 onlyPreview: true` |
| POST `/privilege/freight-eval`（及 `/apps/privilege/freight-eval`） | 联合只读 `env.SHIPPING` 输出 `PM-02` Level 1（Sea/Air 折前免运降槛）与 Level 2（美区满 5 件自动快线 `$0` Co-Pay，SV 承担差价） |
| POST `/api/promotion/proxy/earn/checkin` | 向下兼容首页邮箱留资（CORS 放行 + 幂等落 D1 `privilege_email_leads`，注册自动归并） |
| GET `/health`、`/api/promotion/health`、`/version` | 只读健康检查与版本（回显 `d1Binding`、`catalogBound`、`shippingBound`） |
- 内部 Service Binding 专用（公网返回 `403`）：`GET /internal/privilege/seat`、`POST /internal/privilege/validate-bundle`、`POST /internal/privilege/deduct`。
- 非公开 Webhook / 管理：`POST /privilege/webhook/orders-paid`（含 `PM-03` 集章防微单套利守卫）、`POST /privilege/webhook/orders-cancelled`、`POST /privilege/webhook/customers-create`（强制 `X-Shopline-Hmac-Sha256`，兼容 `SHOPLINE_WEBHOOK_SECRET || SHOPLINE_APP_SECRET`）、`POST /privilege/admin/program`（强制请求头 `PROMOTION_TEST_KEY || ADMIN_KEY`）。
## catalog（v01 · 商品池与场景集合 SSOT Worker；`catalog-r002`，待上线切换 `LINKED`）
- 主题端点配置键：`sv_endpoint_catalog`（上线后填入即可由 `CatalogFeedAdapter` 零改码切流为 `worker_catalog_live`）
| 方法 路径 | 说明 |
|---|---|
| GET `/catalog/bundle-pool?market={market}&season={auto\|off}` | 1:1 兼容 `CatalogFeedAdapter` `schema.v1.json`：`{ schemaVersion: "1.0.0", sourceMode: "worker_catalog_live", market, currency, pools, items }`（含 `discountEligible`）；支持 `?sv_kv=off` 与 `?sv_season=off`；`/en-ca/` 首月强制 `edible=0` |
| GET `/catalog/scenes?market={market}&season={auto\|off}` | 场景集合元数据列表（含 `discountMode`，CA 首月自动隐藏纯食饮场景） |
| GET `/catalog/scenes/:slug?market={market}&season={auto\|off}` | 单场景槽位 SKU 清单、`discountMode` 与 `cornerMto` 挂点 |
| GET `/catalog/mto-slots?market={market}&slot1=..&slot4=..` | MTO `1+4` 舞台三级动态槽位解析（美区反倾销改路由 `MTO-CAB-01 -> MTO-PANT-01` 与 `SV_MTO_PROXY_PEDESTAL` 兜底） |
| GET `/catalog/lab-reports?sku={skuId}&pool={poolId}` | 实验室质检编号、标准标签、PDF 摘要 URL 与原袋/东莞仓覆标双图键 |
| GET `/health`、`/version` | 只读健康检查与版本信息 |
- 非公开管理/同步路由：`POST /catalog/webhook/shopline`（`X-Shopline-Hmac-Sha256`）、`POST /catalog/admin/sync-now`、`POST /catalog/admin/ensure-metafield-definitions`（`Authorization: Bearer <ADMIN_SYNC_TOKEN>`）。
- 内部 Service Binding 专用（公网返回 `403`）：`POST /internal/resolve-skus`、`GET /internal/discount-entitled-pool`、`GET /internal/resolve-scene/:slug`、`GET /internal/scenes`。
## mto-model（DEFERRED）
无路由（Hello World）。

## 通用规则
1. 前台只发 **GET/POST + `credentials: omit`**，3 秒超时，失败静默回退（稳定性准则，见 14）。
2. 返回金额的接口必须带 `currency`（ISO）；金额用最小单位或明确小数，不得两种混用。
3. 契约只增不改：新增字段向后兼容，删除/改名是破坏性变更，走 14 的 major 流程。
