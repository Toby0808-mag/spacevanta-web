# space-vanta-catalog 公共路由契约（同步至 `contracts/ENDPOINTS.md`）

版本：`catalog-r002` · Schema：`1.0.0`（1:1 兼容 `web/public/sv-driver/catalog-adapter/schema.v1.json`，向下兼容扩展 `discountEligible`、`shoplineProductId` 与 `scene.discountMode`）

## 1. 公共只读接口（CORS 仅放行商店白名单，默认 SWR 60s，`?sv_kv=off` 禁缓存）

| 方法 路径 | 查询参数 | 响应摘要 |
|---|---|---|
| `GET /catalog/bundle-pool` | `market`（默认 `hk`，禁嗅探 `Accept-Language`）、`season=auto\|off`、`sv_season=off` | `{ schemaVersion: "1.0.0", specRef: "SV-SPEC-04-v2.1", sourceMode: "worker_catalog_live", market, currency, seasonActive, caNonFoodOnly, pools, items }`；金额字段均为本币最小单位 `unitPriceCents` + ISO `currency`；含 `discountEligible`。 |
| `GET /catalog/scenes` | `market`、`season=auto\|off`、`sv_season=off` | `{ ok, market, currency, seasonActive, caNonFoodOnly, scenes }`；CA 首月自动隐藏不足 3 件非食饮的纯食饮场景；含 `discountMode`。 |
| `GET /catalog/scenes/:slug` | `market`、`season=auto\|off`、`sv_season=off` | `{ ok, market, currency, scene }`，含槽位商品、`discountMode` 与 `cornerMto`（美区反倾销自动改路由）。 |
| `GET /catalog/mto-slots` | `market`、`slot1`..`slot4` | `{ ok, market, currency, slots }`；美区 `MTO-CAB-01` 自动改路由 `MTO-PANT-01`，无 GLB 自动兜底 `SV_MTO_PROXY_PEDESTAL.glb`。 |
| `GET /catalog/lab-reports` | `sku`、`pool` | `{ ok, reports }`，含 `labReportRef`、`standardTag`、`batchNo`、`pdfSummaryUrl`、`rawPouchImgKey`、`dgOverlabelImgKey`。 |
| `GET /health` | 无 | `{ ok, service: "catalog", version, schemaVersion, d1Ready, seedFallbackActive }`（只读、零密钥泄露）。 |
| `GET /version` | 无 | `{ ok, service: "catalog", version, schemaVersion, contractVersion }`。 |

## 2. 管理与同步接口（非前台调用）
- `POST /catalog/webhook/shopline`：强制校验 `X-Shopline-Hmac-Sha256`（缺签/错签返回 `401`），处理 `products/create|update|delete` 与 `collections/create|update|delete`。
- `POST /catalog/admin/sync-now`：强制校验 `Authorization: Bearer <ADMIN_SYNC_TOKEN>`（不接受 URL 密钥），触发增量/全量滚动游标同步（合并 `custom_collections` + `smart_collections`），支持 `productIds`、`productHandles`、`collectionIds`、`collectionHandles` 定点同步与 `includeDiag: true` 元字段读取权限诊断。
- `POST /catalog/admin/ensure-metafield-definitions`：强制校验 `Authorization: Bearer <ADMIN_SYNC_TOKEN>`，`dryRun: true` 预览全量 21 项 `sv_catalog.*` / `sv_scene.*` 元字段规范定义，`dryRun: false` 通过 OpenAPI 将定义置为 `access.admin = "NONE"`。

## 3. 内部 Service Binding 接口（公网请求返回 `403 Forbidden`）
- `POST https://catalog.internal/internal/resolve-skus`（支持按 `sku`、`variantId`、`shoplineProductId` 解析）
- `GET https://catalog.internal/internal/discount-entitled-pool`（向 `workers/bundle` 输出参折商品池 ID 与确定性 `entitledHash`）
- `GET https://catalog.internal/internal/resolve-scene/:slug`
- `GET https://catalog.internal/internal/scenes`
