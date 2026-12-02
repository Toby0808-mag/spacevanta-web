# DEPLOY & ROLLBACK CHECKLIST · space-vanta-bundle (`bundle-r002`)

> 执行人：**用户**（按协议 14 §1/§4-6；涉及折扣与运费路径改动，放量前须按协议 14 §4-4 先在 US 真实下单测一单）。

## 1. 前置依赖
1. `space-vanta-catalog`（`catalog-r001`）已先完成部署、`sv_catalog_db` 迁移及 `/health` 200 自检。
2. `requests/BACKEND/workers-catalog-and-bundle-v02.approval.md` 与 `requests/CFOPS/catalog-bundle-bindings-v02.approval.md` 已落 `main`。

## 2. 本次需核对/新增的绑定、变量与密钥
1. **D1 数据库**：绑定 `DB` -> `sv_bundle_db`（填入生产 `database_id`）。
2. **Service Bindings**：
   - `CATALOG` -> `space-vanta-catalog`
   - `SHIPPING` -> `space-vanta-shipping-intelligence`（只读）
   - `PROMOTION` -> 暂不启用（保持 `PROMOTION_V2_LIVE="false"`，待 Promotion v2 上线后再绑）
3. **Secrets**（`wrangler secret put` 注入，仓库零明文）：
   - `ADMIN_KEY`
   - `SHOPLINE_WEBHOOK_SECRET`
   - `PRIV_TOKEN_SIGNING_SECRET`（与签发会员令牌端共享的 HMAC-SHA256 密钥）
4. **Vars**（见 `wrangler.toml`）：`PROMOTION_V2_LIVE="false"`、`MIXED_MTO_GATE_ENABLED="true"`、`DEFAULT_MARKET="hk"`。

## 3. 部署顺序
1. 执行线上 `sv_bundle_db` 迁移（二选一）：
   - CLI：`wrangler d1 migrations apply sv_bundle_db --remote --config workers/bundle/wrangler.toml`
   - 控制台单行输入框：依次粘贴 `migrations/console/0001_init_bundle_v02.console.sql` 与 `migrations/console/0002_seed_bundle_rules_v02.console.sql`
2. 部署 Worker 代码：`wrangler deploy --config workers/bundle/wrangler.toml`
3. 健康与端到端自检：
   - `GET https://space-vanta-bundle.<subdomain>.workers.dev/health` -> 预期 `200` 且 `d1Ready: true, catalogReady: true, shippingBound: true`
   - `GET .../version` -> 预期 `bundle-r002`
   - `GET .../bundle/scenes?market=us` -> 预期返回 4 个主力场景含 `individualPieces`
   - `POST .../bundle/evaluate`（US 折前 `$56` 场景）-> 验证 `seaFreeQualified: true`、`usAirFreeGapFormatted: "$74.00"`
4. 在 Shopline 后台确认 `orders/paid` Webhook 指向 `.../bundle/webhook/orders-paid`（用于正式扣减会员试吃席位）。
5. **US 真实试单一单**（协议 14 §4-4）：验证 Plan 1-A 阶梯与运费表现无误后正式放开全站流量。

## 4. 回滚步骤
1. **一行/一键回滚**：在 Cloudflare Dashboard -> `space-vanta-bundle` -> Deployments 回滚至上一线上版本 `BUNDLE-WORKER-010K`（新增 D1 表与历史旧表完全隔离，不破坏旧版读写）。
2. 若仅需临时关闭 Promotion 外部联动或混合车合发拦截，可直接将环境变量 `PROMOTION_V2_LIVE="false"` / `MIXED_MTO_GATE_ENABLED="false"`。
