# DEPLOY & ROLLBACK CHECKLIST · space-vanta-promotion (`promotion-r002`)

> 执行人：**用户**（按协议 14 §1/§4-6；涉及折扣与运费权益路径，放量前须先在 US 真实下单测一单）。

## 1. 前置依赖（三 Worker 发布顺序）
1. 先完成 `space-vanta-catalog`（`catalog-r001`）部署、迁移与 `/health` 200 自检。
2. `requests/BACKEND/worker-promotion-privilege-v02.approval.md` 与 `requests/CFOPS/promotion-d1-and-bindings-v02.approval.md` 已落 `main`。
3. 在 `gov/` 分支将 `Privilege`（及 `Season`）更新至 `design/BRAND_TERMS.json` 的 `confirmed` 列表。

## 2. 本次需创建的 Cloudflare 资源与配置
1. **D1 数据库**：创建 `sv_promotion_db`（填入生产 `database_id` 至 `workers/promotion/wrangler.toml`）。
2. **Service Bindings（`space-vanta-promotion`）**：
   - `CATALOG` -> `space-vanta-catalog`
   - `SHIPPING` -> `space-vanta-shipping-intelligence`（只读）
3. **Secrets**（`wrangler secret put` 注入，仓库零明文）：
   - `SHOPLINE_CUSTOMER_HMAC_SECRET`
   - `SHOPLINE_WEBHOOK_SECRET`
   - `PRIV_TOKEN_SIGNING_SECRET`（须与 `space-vanta-bundle` 保持一致）
   - `PROMOTION_TEST_KEY`
4. **Shopline Webhooks**：
   - `orders/paid` -> `https://space-vanta-promotion.<subdomain>.workers.dev/privilege/webhook/orders-paid`
   - `orders/cancelled` -> `https://space-vanta-promotion.<subdomain>.workers.dev/privilege/webhook/orders-cancelled`
   - `customers/create` -> `https://space-vanta-promotion.<subdomain>.workers.dev/privilege/webhook/customers-create`

## 3. 部署与并网顺序
1. 执行 `sv_promotion_db` 线上迁移：
   - CLI：`wrangler d1 migrations apply sv_promotion_db --remote --config workers/promotion/wrangler.toml`
   - 或控制台单行粘贴 `migrations/console/0001_init_promotion_v2.console.sql` 与 `migrations/console/0002_seed_promotion_v2.console.sql`
2. 部署 `space-vanta-promotion`：`wrangler deploy --config workers/promotion/wrangler.toml`
3. 健康与接口自检：
   - `GET .../health` -> 预期 `200` 且 `d1Ready: true, activePrograms: 3, catalogBound: true, shippingBound: true`
   - `GET .../privilege/hub?market=us` -> 预期 `authMode: "PREVIEW_GUEST"` 且返回 3 项机制卡片
   - `GET .../internal/privilege/seat`（公网）-> 预期 `403 Forbidden`
4. 在 `space-vanta-bundle` 启用 Service Binding `PROMOTION -> space-vanta-promotion`，先在 US 试单验证后将 `PROMOTION_V2_LIVE` 切为 `"true"`。

## 4. 回滚步骤
1. **秒级隔离**：将 `space-vanta-bundle` 环境变量 `PROMOTION_V2_LIVE` 切回 `"false"`，Bundle 立即脱离外部 Promotion 绑定退回本地安全态。
2. **代码回滚**：Cloudflare Dashboard -> `space-vanta-promotion` -> Deployments 回滚上一版本；保留 `sv_promotion_db` 只读不删库以便复盘。
