# DEPLOY & ROLLBACK CHECKLIST · space-vanta-catalog (`catalog-r002`)

> 执行人：**用户**（按协议 14 §1/§4-6；Antigravity 仅交付代码、迁移与清单，严禁操作生产库）。

## 1. 前置审批核对
- `deferred/catalog/DEFERRED_APPROVAL.md` 与 `deferred/catalog-feed/DEFERRED_APPROVAL.md` 已落 `main`（`APPROVED_BY: user`）
- `requests/BACKEND/workers-catalog-and-bundle-v02.approval.md` 与 `requests/BACKEND/catalog-metafield-autosync-v02.approval.md` 已落 `main`
- `requests/CFOPS/catalog-bundle-bindings-v02.approval.md` 已落 `main`

## 2. 本次需创建的 Cloudflare 资源与 API 权限配置
1. **Shopline Admin Custom App API 权限**：
   - 同步模式（纯只读）：`read_products`（含集合与元字段读取）；同时确认后台 `设置 → 自定义数据 → 元字段` 的 `sv_catalog.*` 与 `sv_scene.*` 定义允许自定义应用读取（`access.admin = NONE / PUBLIC_READ`，不可锁死在仅后台 `MERCHANT_READ_WRITE`；若勾选 `write_products` 可调 `POST /catalog/admin/ensure-metafield-definitions {"dryRun":false}` 一键写入开放权限定义）。
   - 调用端点：`GET https://<SHOPLINE_STORE_DOMAIN>/admin/openapi/v20260901/products/{products,custom_collections,smart_collections}.json` 与 `/{resource}/{id}/metafields.json`。
2. **Cloudflare API Token 权限（仅 Wrangler CLI 部署时需要，零 KV 权限）**：
   - `Account -> Workers Scripts: Edit`、`Account -> D1: Edit`（自定义域名另加 `Zone -> Workers Routes: Edit`）。
3. **D1 数据库**：创建 `sv_catalog_db`（记下生产 `database_id` 并填入 `workers/catalog/wrangler.toml`）。
4. **Secrets**（`wrangler secret put` 或控制台设置，零明文入库）：
   - `SHOPLINE_STORE_DOMAIN`、`SHOPLINE_ADMIN_ACCESS_TOKEN`（兼容 `SHOPLINE_ACCESS_TOKEN`）、`SHOPLINE_WEBHOOK_SECRET`（兼容 `SHOPLINE_APP_SECRET`）、`ADMIN_SYNC_TOKEN`（兼容 `ADMIN_KEY`）
5. **环境变量**（已在 `wrangler.toml` `[vars]` 配置）：
   - `WORKER_VERSION="catalog-r002"`、`SCHEMA_VERSION="0003"`、`DEFAULT_MARKET="hk"`、`CA_PHASE1_NONFOOD_ONLY="true"`、`ALLOW_SEED_FALLBACK="true"`、`SHOPLINE_API_VERSION="v20260901"`、`ALLOWED_ORIGINS`
6. **Cron Triggers**：`*/15 * * * *`（增量）、`0 4 * * *`（全量对账）

## 3. 部署顺序（先建库与迁移，再传代码与切流）
1. 执行线上 D1 迁移（二选一）：
   - 控制台单行输入框（推荐无 CLI 时）：依次粘贴 `migrations/console/0001_init_catalog.console.sql`、`migrations/console/0002_seed_catalog_v1.console.sql`、`migrations/console/0003_catalog_discount_metafields.console.sql`（若已在跑 `catalog-r001`，只需追加粘贴 `0003`）
   - CLI：`wrangler d1 migrations apply sv_catalog_db --remote --config workers/catalog/wrangler.toml`
2. 上传并部署 Worker 代码（二选一）：
   - **Cloudflare Dashboard 直接上传**：使用三端交付包中的预编译单文件 `space-vanta-catalog.worker.js`（ES Module，零外部依赖，Compatibility Date ≥ `2025-11-01`），随后在 Settings 绑定 D1 `DB`、变量、Secrets 与 2 条 Cron。
   - **Wrangler CLI**：`wrangler deploy --config workers/catalog/wrangler.toml`
   - 完整操作与逐项配置见 `delivery/ag-workers-catalog-bundle-v02/CLOUDFLARE_UPLOAD_AND_API_GUIDE.md`。
3. 健康与契约自检：
   - `GET https://space-vanta-catalog.<subdomain>.workers.dev/health` -> 预期 `200` 且 `d1Ready: true`
   - `GET .../version` -> 预期 `catalog-r001`
   - `GET .../catalog/bundle-pool?market=hk` -> 预期返回 `45` 款合规 SKU
   - `GET .../catalog/bundle-pool?market=ca` -> 预期 `caNonFoodOnly: true`，`edible` 全为 `false`
   - `POST .../internal/resolve-skus`（公网）-> 预期 `403 Forbidden`
4. 触发首次 Shopline 同步（确认 `POST /catalog/admin/sync-now` 返回 `200` 且已上架商品 `checkoutReady` 翻转为 `true`），并在 Shopline 后台登记 Webhook 指向 `https://space-vanta-catalog.<subdomain>.workers.dev/catalog/webhook/shopline`。
5. （可选切流）全部验通后，再于主题设置填入 `sv_endpoint_catalog` 并在独立分支将 `links/LINKS.md` 中 `catalog` 切换为 `LINKED`。

## 4. 回滚步骤
1. **前台 1 秒回退**：将 Shopline 主题设置 `sv_endpoint_catalog` 清空，前台立即回退 `CatalogFeedAdapter` 本地种子模式。
2. **停止同步**：在 Cloudflare 控制台移除 `space-vanta-catalog` 的两条 Cron Triggers，保留 `sv_catalog_db` 数据只读不删库以便排查。
3. 若需回退 Worker 代码，于 Cloudflare Deployments 回滚上一版本。
