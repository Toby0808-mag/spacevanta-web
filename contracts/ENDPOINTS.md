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
## promotion（对外名 Privilege）
前台正式入口是 **Shopline App Proxy**：`https://spacevanta.com/apps/privilege/<后缀>` → worker 的 `/api/promotion/proxy/<后缀>`（由 Shopline 签名并带顾客身份）。
| 方法 后缀 | 说明 |
|---|---|
| GET `member`（或空）| 当前会员与剩余抽奖次数 |
| POST `draw`（或空）| 抽奖（注册用户免费 1 次，必中，概率由奖品权重决定）|
| GET `ping`、`earn`、`rewards`、`campaign/<id>` | 连通检测、获取方式、奖励、活动 |
| POST `reward/claim`、`reward/carted`、`earn/checkin` | 领奖、加购回报、签到 |
**阻塞点：目前无法 open 点击抽奖**（原因待查，见 `workers/promotion/BRIEF.md`）。
## catalog（DEFERRED，未开放；草稿源码里的计划路由）
GET `/catalog/product`、`/catalog/products`、`/catalog/mto`、`/catalog/bundle-pool`、`/catalog/classes`（返回 `{air,mto,bundle,mtoCustomizable}`，可直接替代 shipping 现读的 `ship_classes`）。开放前不得被前台或其他 worker 调用。
## mto-model（DEFERRED）
无路由（Hello World）。

## 通用规则
1. 前台只发 **GET/POST + `credentials: omit`**，3 秒超时，失败静默回退（稳定性准则，见 14）。
2. 返回金额的接口必须带 `currency`（ISO）；金额用最小单位或明确小数，不得两种混用。
3. 契约只增不改：新增字段向后兼容，删除/改名是破坏性变更，走 14 的 major 流程。

## Stage 4-B Privilege v2（本地候选）

| 方法与路径 | 消费方 | 新契约 |
|---|---|---|
| `GET /health`、`GET /version` | Storefront、检查工具 | `ok`、`version`、`schema_version`、市场与本币 |
| `GET /privilege/hub` | Storefront | `market`、`currency`、`caNonFoodOnly`、顶层 `samples[]`、`mechanisms`、`entitlement`。可传 `season`、`boxCount` |
| `POST /privilege/preselect` | Storefront | `market`、`currency`、`sample_id`、`box_eligible_count`、`box_shipping_lane`（`sea` 或 `air`）、`idempotency_key`。返回待门槛/可选状态和 900 秒选择凭证 |
| `GET /privilege/access-drops` | Storefront | 当前市场与权益允许展示的 `drops[]` |
| `POST /privilege/unlock-access` | Storefront / App Proxy | `drop_id`。签名会员、核实的六件 `box_items` 或 `access_code` 解锁。返回 900 秒授予凭证和 `cart_item` |
| `GET /privilege/restock-blueprints` | Storefront / App Proxy | `blueprints[]`。代理会员可取得最近简化快照及同池平替。无历史使用当前市场的官方蓝图 |
| `POST /privilege/freight-eval` | Storefront / App Proxy | `market`、`country`、`currency`、`postalCode`、`box_items`、可选 `companion_sample_id`、`restock_blueprint_id`、`shippingPreferences`。返回件数、同轨门控、附加运费项及配置试算 |
| `POST /internal/privilege/validate-claim` | Bundle 服务绑定 | 时间戳与请求体 HMAC 校验。根据当前商品、池与运输分组复核签名选择，返回 `stacking_mode: "ALONGSIDE_ROUTINE_SAVING"` 和满赠元数据 |
| `POST /api/promotion/proxy/draw` | 旧 App Proxy | 已退役，`410 LOTTERY_RETIRED_V2`，替代 `/privilege/hub` |

市场使用 `us/USD`、`gb/GBP`、`ca/CAD`。CA 须同时确认两项食品标记为 false。HTTP 无凭据 CORS 按精确来源回显。App Proxy 用 `/api/promotion/proxy/<路由末段>`，经原 Shopline 查询签名验签后复用同一逻辑。`/member` 映射 Hub。`/ping` 映射健康检查。

Bundle `POST /bundle/evaluate` 可附加 `sample_id`、`selection_token`、签名代理会员选择对应的 `member_assertion` 及 `shippingPreferences`。服务端从已解析的付费盒位提取商品与数量，重算后返回可选 `companion`。有效 S1 礼遇与现有 5%／8%／10% Routine Saving 同享。礼遇从付费计件和折扣小计剔除。盒内付费不足或缺少 Shopline 满赠映射时，S1 校验拒绝，付费商品仍按正常阶梯计算。

Shipping R47.1 的 `items` 可附加 `quote_companion_item` 计算物理重量。合并海运试算另需既有 `combine`、`groups`、`productIds` 与 `itemQuantities` 语义。仅把付费件放入 `itemQuantities`，且礼遇商品须始终在活跃付费池之外。`freight-eval` 的件数与补贴属于前置试算，最终费率由 Shipping 决定。
