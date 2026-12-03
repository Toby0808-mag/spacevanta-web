# space-vanta-bundle v02 公共路由契约（同步至 `contracts/ENDPOINTS.md`）

版本：`bundle-r003` · 契约：`2.1.0`（完整保留 v1/v02 路由向下兼容，新增 D1 驱动自动建码与购买事件智能判档）

## 1. 正式三态与购买事件判档核心端点

| 方法 路径 | 说明 |
|---|---|
| `GET /bundle/scenes?market={market}&season={auto\|off}` | `scene_standalone` 场景枢纽列表、自愈替换（断货/高温/CA 非食饮）与折前/折后一口价 + `individualPieces`（`T0` 0% 拆买表）。 |
| `GET /bundle/scenes/:slug?market={market}&season={auto\|off}` | 单场景整套报价、`individualPieces`、`cornerMtoMount`、`hybridBootstrap` 与第 6 格试吃席位初始态。 |
| `POST /bundle/evaluate` | 统一三态实时评估：`{ market, mode: "scene_standalone"\|"scene_hybrid"\|"bundle_standalone", anchorPool?, sceneSlug?, bays: [{bayIndex:1..6, skuId, engravingText?}], claimPrivilegeTasting?, dietFilters?, customerToken? }`（亦兼容历史 `{ items: [{variantId, qty}] }`）。响应含 `tier`、`discountResolution`（在线核实的 `autoApplyDiscountCode` 与 `/discount/{code}?redirect=%2Fcheckout`）、`pricing`（最小单位 `cents` + ISO `currency`）、`bay6Privilege`、`rules`、`shippingContext`、`mixedMto`、`cartPlan`。 |
| `POST /bundle/match-cart` | 实时购买事件智能判档：接收 Storefront `/cart.js` 或购物车行数组 `{ market, mode?, sceneSlug?, customerToken?, items: [{key?, variant_id?, product_id?, sku?, quantity, properties?}] }`，自动隔离 `discountEligible=false` / MTO 商品、校验 `maxPerSku<=2` 与第 6 格资格（`<3` 件清码、`<5` 件输出 `cartMutations.stripTastingRequired=true` 防套利降档），返回唯一命中在线折扣 `discountResolution`。 |

## 2. 向下兼容只读与运维端点
- `GET /bundle/pool`（代理 `env.CATALOG` `/catalog/bundle-pool`）
- `GET /bundle/featured`、`GET /bundle/set`、`GET /bundle/offer`、`GET /scene/items`（兼容 `sv-driver-hub.js`）、`POST /bundle/signal`
- `GET /health`（只读自检 D1 / `CATALOG` / `SHIPPING` 绑定态与 `autoDiscountSyncEnabled`，零密钥泄露）
- `GET /version`（返回 `bundle-r003` 与 `schemaVersion: "0003"`）

## 3. Webhook 与后台折扣自动同步管理端点（非浏览器调用）
- `POST /bundle/webhook/orders-paid`：强制校验 `X-Shopline-Hmac-Sha256`，仅在订单含 `_sv_priv_seat_claim="1"` 时按 `order_id` 幂等扣减 1 次会员试吃席位。
- `POST /bundle/admin/sync-discounts`：强制请求头 `Authorization: Bearer <ADMIN_KEY>`（或 `x-sv-admin`），支持 `{ dryRun: true }` 只读预演、`{ dryRun: false, apply: true }` 自动在 Shopline Admin 创建/巡检自愈四档 `PriceRule + DiscountCode` 及 `{ retireAll: true }` 一键撤回回滚。
- `GET /bundle/admin/discounts-status`：强制请求头鉴权，只读查看 D1 `bundle_shopline_discounts` 对账状态与最近同步日志。
