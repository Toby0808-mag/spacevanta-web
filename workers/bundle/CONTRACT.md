# space-vanta-bundle v02 公共路由契约（同步至 `contracts/ENDPOINTS.md`）

版本：`bundle-r002` · 契约：`2.0.0`（完整保留 v1 只读路由向下兼容）

## 1. 正式三态核心端点

| 方法 路径 | 说明 |
|---|---|
| `GET /bundle/scenes?market={market}&season={auto\|off}` | `scene_standalone` 场景枢纽列表、自愈替换（断货/高温/CA 非食饮）与折前/折后一口价 + `individualPieces`（`T0` 0% 拆买表）。 |
| `GET /bundle/scenes/:slug?market={market}&season={auto\|off}` | 单场景整套报价、`individualPieces`、`cornerMtoMount`、`hybridBootstrap` 与第 6 格试吃席位初始态。 |
| `POST /bundle/evaluate` | 统一三态实时评估：`{ market, mode: "scene_standalone"\|"scene_hybrid"\|"bundle_standalone", anchorPool?, sceneSlug?, bays: [{bayIndex:1..6, skuId, engravingText?}], claimPrivilegeTasting?, dietFilters?, customerToken? }`（亦兼容历史 `{ items: [{variantId, qty}] }`）。响应含 `tier`、`pricing`（全部以最小单位 `cents` + ISO `currency` 返回）、`bay6Privilege`、`rules`、`shippingContext`、`mixedMto`、`cartPlan`。 |

## 2. 向下兼容只读与运维端点
- `GET /bundle/pool`（代理 `env.CATALOG` `/catalog/bundle-pool`）
- `GET /bundle/featured`、`GET /bundle/set`、`GET /bundle/offer`、`GET /scene/items`（兼容 `sv-driver-hub.js`）、`POST /bundle/signal`
- `GET /health`（只读自检 D1 / `CATALOG` / `SHIPPING` 绑定态，零密钥泄露）
- `GET /version`（返回 `bundle-r002` 与 `schemaVersion: "0002"`）

## 3. Webhook（非浏览器调用）
- `POST /bundle/webhook/orders-paid`：强制校验 `X-Shopline-Hmac-Sha256`，仅在订单含 `_sv_priv_seat_claim="1"` 时按 `order_id` 幂等扣减 1 次会员试吃席位。
