# 三 Worker 合入主干与生产无抖动切流指令单（`MERGE_AND_CUTOVER_CLEARANCE_3workers_v02.md`）

- **签发日期**：2026-12-03
- **前置依据**：`L4_REVIEW_3workers_catalog_bundle_promotion_v02_FINAL.md`（`L4_RESULT: PASS`）
- **涉及分支**：
  - 治理放行分支（用户 `gov/`）：签发 `deferred/{catalog,catalog-feed}/DEFERRED_APPROVAL.md`、`workers-catalog-and-bundle-v02.approval.md`、`catalog-bundle-bindings-v02.approval.md`、`worker-promotion-privilege-v02.approval.md`、`promotion-d1-and-bindings-v02.approval.md`
  - 工程分支 1：`ag/workers-catalog-bundle-v02`（PR #70）
  - 工程分支 2：`ag/worker-promotion-privilege-v02`

---

## 一、 代码仓变基合流四步曲（防跨分支文件覆盖）

1. **Step 1 · 治理票据与设计规格书先行入 `main`**：
   - 确认 `design/workers/{catalog,bundle,promotion}/**` 规格书、本 `L4_REVIEW` 报告及上述 `gov/` 审批票已合入 `main`（满足 `check_gates.sh` 对 `DEFERRED` 解锁、`BACKEND` 与 `CFOPS` 批准件的强制检查）。
2. **Step 2 · 先行合入 PR #70（`ag/workers-catalog-bundle-v02`）**：
   - 将包含完整 `workers/catalog/` 与 `workers/bundle/` v02 基础引擎的 PR #70 合入 `main`。
3. **Step 3 · `ag/worker-promotion-privilege-v02` 变基并完成 3 处微校准**：
   - 在 `ag/worker-promotion-privilege-v02` 上执行 `git rebase main`，保留该分支对 `workers/bundle/src/ports/promotionPort.ts`、`evaluator.js`、`index.js` 的跨 Worker 联调补丁，无损合并 `contracts/ENDPOINTS.md`、`workers/REGISTRY.md` 与 `links/LINKS.md`；
   - **顺手核验 3 个跨线微对齐点**：
     1) **Wave 1A 第 6 基底对齐**：`workers/catalog` 的 `form_factor` 校验白名单包含 `"tasting_sachet"`，种子中 `P3-01-TASTE` / `PRIV-TASTE-*` 的 `form_factor` 设为 `"tasting_sachet"`；
     2) **全站禁词清零对齐**：`workers/bundle` 与 `workers/promotion` 返回给前端的履约说明文案统一采用 `Consolidated DDP Parcel` / `Priority Express DDP Lane`（零 `Space Express` 外部承运商字面量、零 `squeeze honey`、零 `Sold by`）；
     3) **`PM-03` 集章防刷守卫**：确认 `/privilege/webhook/orders-paid` 仅对满足有效套组（如付费件数 `>= 3`）或折前达免海运门槛的实付订单累加 `verified_stamps`，防止极低价单品拆单刷章。
4. **Step 4 · 同树终检合入**：
   - 在合流后的完整工作树复跑一次 `V-WK-12`、`V-PR-04` 与 `STRICT_HEX=1 bash scripts/check_gates.sh`，确认 `EXIT=0` 且零 `_trial/` 或 `.persist` 本地沙盒状态目录残留后合入 `main`。

---

## 二、 Cloudflare 生产环境四步无中断上线序列（由用户或授权运维按 `CFOPS` 执行）

1. **阶段 1 · 上线 `space-vanta-catalog`（不影响现网前台）**：
   - 创建生产 D1 `sv_catalog_db`，执行 `migrations/0001_*.sql` 与 `0002_*.sql`（注意仅执行顶层迁移，不重复跑 `console/` 子目录）；
   - 注入 `SHOPLINE_STORE_DOMAIN`、`SHOPLINE_ADMIN_ACCESS_TOKEN`、`SHOPLINE_WEBHOOK_SECRET`、`ADMIN_SYNC_TOKEN`；
   - 部署 `workers/catalog` 并配置 Cron（`*/15 * * * *` 与 `0 4 * * *`），访问 `/health` 与 `/catalog/bundle-pool?market=us` 验通 `200 OK`（确认 `/en-ca/` 返回 16 款非食饮）。
2. **阶段 2 · 上线 `space-vanta-promotion`（修复现网首页留资 CORS 并就绪三源原语）**：
   - 创建生产 D1 `sv_promotion_db` 并执行迁移，绑定 Service Bindings `CATALOG -> space-vanta-catalog`、`SHIPPING -> space-vanta-shipping-intelligence`；
   - 注入 `SHOPLINE_CUSTOMER_HMAC_SECRET`、`SHOPLINE_WEBHOOK_SECRET` 与 `PRIV_TOKEN_SIGNING_SECRET`；
   - 部署 `workers/promotion`，验证 `OPTIONS /api/promotion/proxy/earn/checkin` 返回 `204` + 商店源 CORS，`/privilege/hub?market=us` 返回 `PREVIEW_GUEST` 三原语卡片。
3. **阶段 3 · 上线 `space-vanta-bundle` 并切换 `PROMOTION_V2_LIVE`**：
   - 绑定 `sv_bundle_db` 及 Service Bindings `CATALOG`、`SHIPPING`、`PROMOTION`，注入**与 `space-vanta-promotion` 完全一致**的 `PRIV_TOKEN_SIGNING_SECRET`；
   - 先以 `PROMOTION_V2_LIVE="false"` 部署验通 `/bundle/scenes` 与 `/bundle/evaluate`，再将 `PROMOTION_V2_LIVE` 翻转为 `"true"`，核验 `/health` 返回 `"promotionBound": true, "promotionV2Live": true`；
   - 在 Shopline 后台将 `orders/paid`、`orders/cancelled`、`customers/create` Webhooks 指向 `space-vanta-promotion` 对应端点（商品/集合变更 Webhook 指向 `space-vanta-catalog`）。
4. **阶段 4 · 前端主题切流与 `LINKS.md` 转正**：
   - 在 Shopline 主题配置填入 `sv_endpoint_catalog = "https://space-vanta-catalog.<域>"`（异常时清空该项即可 1 秒无感退回本地种子）；
   - 经用户确认线上 US/GB/CA 试单验通后，将 `links/LINKS.md` 中 `catalog` 相关条目正式由 `DEFERRED` 更新为 `LINKED`。
