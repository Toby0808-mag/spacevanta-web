# space-vanta-catalog (`workers/catalog`)

全站动态商品池与场景集合唯一数据真源（SSOT），对齐 `design/workers/catalog/L5/v01/L5_worker_catalog_v01.md` 与协议 `14`。

## 用途与边界
- 同步 Shopline 商品、变体、本币售价、库存、`handle`、`variant_id` 以及商品元字段 `sv_catalog.*`、集合元字段 `sv_scene.*` 至 D1（`sv_catalog_db`）。
- 严格执行 **Compliance Sanitizer**（蜂蜜、猴头菇、肉蛋乳/短保生巧、无 UN38.3 锂电、洗碗机/制冰机/折叠洗衣机、美区卧室木柜反倾销改路由、加区软体座椅反倾销拦截）。
- 执行 `/en-ca/` 首月食饮隔离门控（`edible = 0 AND anti_dumping_blocked = 0`）与 5–9 月热敏自动换品（`P3-03 -> P3-06`，支持 `?sv_season=off` 熔断）。
- **只管商品与场景事实，不耦合凑箱折扣算账**；严守 KV 五禁（零 KV 绑定）。

## 路由总览
- 公共只读：`GET /catalog/bundle-pool`、`GET /catalog/scenes`、`GET /catalog/scenes/:slug`、`GET /catalog/mto-slots`、`GET /catalog/lab-reports`
- 运维必备：`GET /health`、`GET /version`
- 管理与同步（非浏览器公开调用）：`POST /catalog/webhook/shopline`（强制 `X-Shopline-Hmac-Sha256` 验签）、`POST /catalog/admin/sync-now`（`Authorization: Bearer <ADMIN_SYNC_TOKEN>`）
- 内部 Service Binding 专用（公网访问返回 `403`）：`POST /internal/resolve-skus`、`GET /internal/resolve-scene/:slug`、`GET /internal/scenes`

## 绑定、变量与密钥名（严禁在仓库写密钥值）
- **D1 绑定**：`DB` -> `sv_catalog_db`
- **被调用方向**：`space-vanta-bundle` 通过 Service Binding `env.CATALOG` 调用本 Worker
- **非密钥变量（`wrangler.toml`）**：`WORKER_VERSION`、`SCHEMA_VERSION`、`DEFAULT_MARKET`、`CA_PHASE1_NONFOOD_ONLY`、`ALLOW_SEED_FALLBACK`、`SHOPLINE_API_VERSION`、`ALLOWED_ORIGINS`
- **密钥（仅在 Cloudflare 控制台或 `wrangler secret put` 设置）**：
  - `SHOPLINE_STORE_DOMAIN`
  - `SHOPLINE_ADMIN_ACCESS_TOKEN`
  - `SHOPLINE_WEBHOOK_SECRET`
  - `ADMIN_SYNC_TOKEN`
- **Cron Triggers**：`*/15 * * * *`（增量同步）、`0 4 * * *`（每日 04:00 UTC 全量对账）
