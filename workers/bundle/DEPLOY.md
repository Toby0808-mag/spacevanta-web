# DEPLOY & ROLLBACK CHECKLIST · space-vanta-bundle (`bundle-r003`)

> 执行人：**用户**（按协议 14 §1/§4-6；涉及折扣与运费路径改动，放量前须按协议 14 §4-4 先跑 `dryRun: true` 再在 US 真实下单测一单）。

## 1. 前置依赖
1. `space-vanta-catalog`（`catalog-r002`）已先完成部署、`sv_catalog_db` 迁移及 `/health` 200 自检。
2. `requests/BACKEND/workers-catalog-and-bundle-v02.approval.md`、`requests/BACKEND/bundle-discount-autosync-v01.approval.md` 与对应 `CFOPS` 批准单已落 `main`。

## 2. 本次需核对/新增的绑定、变量与密钥
1. **D1 数据库**：绑定 `sv_bundle_db`（或专用 Bundle v02 库）为 `DB`。
2. **Service Bindings**：
   - `CATALOG` -> `space-vanta-catalog`（Production）
   - `SHIPPING` -> `space-vanta-shipping-intelligence`（Production，只读）
   - `PROMOTION` -> **本期暂不绑定（Privilege Worker 已按用户指令 DEFERRED）**，保持 `PROMOTION_V2_LIVE="false"` 即可独立运行。
3. **Secrets**（`wrangler secret put` 或 Dashboard 加密变量注入，仓库零明文）：
   - `ADMIN_KEY`
   - `SHOPLINE_ACCESS_TOKEN`（`Space Vanta Bundle` 自定义应用令牌，具备 `read_products, read_price_rules, write_price_rules, write_discounts` 权限）
   - `SHOPLINE_WEBHOOK_SECRET`（兼容 `SHOPLINE_APP_SECRET`）
   - `PRIV_TOKEN_SIGNING_SECRET`（强随机 64 位 Hex，校验会员令牌 HMAC-SHA256）
4. **Vars**（见 `wrangler.toml`）：`WORKER_VERSION="bundle-r003"`、`SCHEMA_VERSION="0003"`、`PROMOTION_V2_LIVE="false"`、`MIXED_MTO_GATE_ENABLED="true"`、`AUTO_DISCOUNT_SYNC_ENABLED="false"`（先跑 `dryRun: true` 验收后翻转为 `"true"`）、`SHOPLINE_API_VERSION="v20260901"`、`DEFAULT_MARKET="hk"`、`ALLOWED_ORIGINS`。
5. **Cron Triggers**：`15 4 * * *`（每日 UTC 04:15 自动巡检并自愈 Shopline 四档套组折扣规则）。

## 3. 部署顺序
1. 执行线上 `sv_bundle_db` 迁移（二选一）：
   - 控制台单行输入框（推荐无 CLI 时）：依次粘贴 `migrations/console/0001_init_bundle_v02.console.sql`、`migrations/console/0002_seed_bundle_rules_v02.console.sql`、`migrations/console/0003_bundle_discount_autosync.console.sql`（若已在跑 `bundle-r002`，只需追加粘贴 `0003`）
   - CLI：`wrangler d1 migrations apply sv_bundle_db --remote --config workers/bundle/wrangler.toml`
2. 上传并部署 Worker 代码（二选一）：
   - **Cloudflare Dashboard 直接上传**：使用三端交付包中的预编译单文件 `space-vanta-bundle.worker.js`（TS 已预编译为纯 JS ES Module，零外部依赖，Compatibility Date ≥ `2025-11-01`），随后绑定 D1 `DB`、`CATALOG`、`SHIPPING` 及变量/Secrets。
   - **Wrangler CLI**：`wrangler deploy --config workers/bundle/wrangler.toml`
   - 完整操作与逐项配置见 `delivery/ag-workers-catalog-bundle-v02/CLOUDFLARE_UPLOAD_AND_API_GUIDE.md`。
3. 健康与端到端自检：
   - `GET https://space-vanta-bundle.<subdomain>.workers.dev/health` -> 预期 `200` 且 `d1Ready: true, catalogReady: true, shippingBound: true, promotionV2Live: false`
   - `GET .../version` -> 预期 `bundle-r002`
   - `GET .../bundle/scenes?market=us` -> 预期返回 4 个主力场景含 `individualPieces`
   - `POST .../bundle/evaluate`（US 折前 `$56` 场景）-> 验证 `seaFreeQualified: true`、`usAirFreeGapFormatted: "$74.00"`
4. 在 Shopline 后台确认 `orders/paid` Webhook 指向 `.../bundle/webhook/orders-paid`（用于正式扣减会员试吃席位）。
5. **US 真实试单一单**（协议 14 §4-4）：验证 Plan 1-A 阶梯与运费表现无误后正式放开全站流量。

## 4. 回滚步骤
1. **一行/一键回滚**：在 Cloudflare Dashboard -> `space-vanta-bundle` -> Deployments 回滚至上一线上版本 `BUNDLE-WORKER-010K`（新增 D1 表与历史旧表完全隔离，不破坏旧版读写）。
2. 若仅需临时关闭 Promotion 外部联动或混合车合发拦截，可直接将环境变量 `PROMOTION_V2_LIVE="false"` / `MIXED_MTO_GATE_ENABLED="false"`。
