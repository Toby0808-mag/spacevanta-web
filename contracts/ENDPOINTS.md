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
## bundle
| 方法 路径 | 说明 |
|---|---|
| GET `/bundle/offer?count=N` | 当前周期档位与折扣码 |
| GET `/bundle/set`、`/bundle/featured`、`/bundle/pool?count=N` | 某个 bundle 集合/今日套装/全部有效套装（带 variant、库存、`unlock:{n,percent}`；可缓存 60 秒）|
| GET `/scene/items?collection=ID` | Shoppable Scene 页的商品 |
| POST `/bundle/evaluate` | `{items:[{variantId,qty}]}` → 状态/折扣/折扣码/下一步 |
| POST `/bundle/signal` | 匿名计数（市场由 Cloudflare 判定）|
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
## promotion（对外名 `Privilege` v02 · `promotion-r003`）
- 主题端点配置键：`sv_endpoint_promotion`（`https://space-vanta-promotion.huzetao.workers.dev`）；品牌锁词：`Privilege`（全站不翻译，待用户 `gov/` 写入 `design/BRAND_TERMS.json` `confirmed`）。
| 方法 路径 | 说明 |
|---|---|
| GET `/privilege/hub?market={market}&season={auto\|off}` | 独立页与账户中心主接口（可选 Shopline HMAC 头 `X-SV-Customer-Id/Email/Ts/Sig` 或 `customerToken`；缺签/错签强制 `PREVIEW_GUEST`；`Cache-Control: no-store` + `Vary: Origin, X-SV-Customer-Id, X-SV-Customer-Sig`）；返回 `passbook`、`mechanisms[]`（含 `tasting_sachet`、`labReportId`、`checkoutReady` 及 D1 热插拔 `fissionInstance`）、`ledgerHistory[]`、`fairUseFaq[]`、`operatorDisclosure` |
| POST `/privilege/preselect` | 会员预选试吃小样或激活快线席位（访客返回 `403 onlyPreview: true`），校验市场合规性并签发 `privToken` / `_sv_priv_token` |
| POST `/privilege/freight-eval` | 联合只读 `env.SHIPPING` 实时返回访客原始门槛 vs 会员 Level 1 (`sea`/`air` 降槛) 及 Level 2 (`AUTO_ENROLLED` `$0` Co-Pay / `ROUTE_STANDARD_OPTIMAL`) |
| POST `/api/promotion/proxy/earn/checkin` | 向下兼容首页 `home-privilege-faq` 邮箱留资（已修复 `OPTIONS 204` CORS，写入 `privilege_email_leads`，同邮箱注册自动归并） |
| GET `/health`、`/api/promotion/health`、`/version` | 只读健康检查（D1 / `CATALOG` / `SHIPPING` 绑定）与版本（`promotion-r003` / 契约 `2.1.0`） |
- 内部 Service Binding 专用（公网 `403`）：`GET /internal/privilege/seat?customer_id=<id>&market=<mkt>`、`POST /internal/privilege/validate-bundle`、`POST /internal/privilege/deduct`。
- 非公开 Webhook / 管理：`POST /privilege/webhook/orders-paid`（含 `PM-03` 防刷守卫：付费正装 `>=3` 件或达免海运门槛方计章）、`POST /privilege/webhook/orders-cancelled`、`POST /privilege/webhook/customers-create`（均强制 `X-Shopline-Hmac-Sha256`）、`POST /privilege/admin/program`（请求头 `X-Promotion-Test-Key`，支持 `upsert: true` 零改码 D1 裂变热插拔）。
## catalog（DEFERRED，未开放；草稿源码里的计划路由）
GET `/catalog/product`、`/catalog/products`、`/catalog/mto`、`/catalog/bundle-pool`、`/catalog/classes`（返回 `{air,mto,bundle,mtoCustomizable}`，可直接替代 shipping 现读的 `ship_classes`）。开放前不得被前台或其他 worker 调用。
## mto-model（DEFERRED）
无路由（Hello World）。

## 通用规则
1. 前台只发 **GET/POST + `credentials: omit`**，3 秒超时，失败静默回退（稳定性准则，见 14）。
2. 返回金额的接口必须带 `currency`（ISO）；金额用最小单位或明确小数，不得两种混用。
3. 契约只增不改：新增字段向后兼容，删除/改名是破坏性变更，走 14 的 major 流程。
