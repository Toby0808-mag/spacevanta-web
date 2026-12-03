# CHANGELOG · space-vanta-promotion (`Privilege`)

## promotion-r003 (2026-12-03)
- 完成 Privilege 区三 Worker（`catalog-r002` × `bundle-r004` × `promotion-r003`）与 `sv-privilege-pass` 页面全链路对齐：
  - **生产控制台绑定零改名兼容**：自动支持 `env.DB || env.PRIVILEGE_DB`（直接兼容生产绑定 `PRIVILEGE_DB -> space-vanta-privilege`）、`SHOPLINE_WEBHOOK_SECRET || SHOPLINE_APP_SECRET` 与 `PROMOTION_TEST_KEY || ADMIN_KEY`。
  - **Shopline App Proxy 原生路由**：`/apps/privilege/*` 自动透明映射至 `/privilege/*`，支持商店原生代理域名与直连域名双通。
  - **Wave 1A & `sv-privilege-pass` 契约对齐**：`ports.js` 试吃样品默认 `formFactor: "tasting_sachet"` 并透出 `labReportId`、`labReportRef`、`checkoutReady`；`POST /privilege/preselect` 同时返回 `privToken` 与 `_sv_priv_token`。
  - **L4 §4 #3 防微单刷章守卫**：`handleOrdersPaidWebhook` 的 `PM-03` 集章强制校验有效套组/Privilege 标记、满 3 件或满足最低实付门槛，拦截 `$5` 单件微单套利（`PM03_MICRO_ORDER_BLOCKED`）。
  - 通过 4-Worker 本地隔离 T07 全量沙盒 **37/37 PASS**（`V-WK-01..12` + `V-PR-01..12` + `V-AD-01..08` + `V-3W-01..05`）。

## promotion-r002 (2026-12-03)
- 核验并替换早期转盘抽奖基线（`2026-10-30.5`）：修复全路由缺失 CORS 预检（原返回 `405`）及 `/api/promotion/proxy/earn/checkin` 强制 App Proxy 签名导致首页留资受阻的问题。
- 按 `L5_worker_promotion_v02.md` 落地三大底层源机制原语与双阶跨境货运特权：
  - 新增 D1 迁移 `0001_init_promotion_v2.sql`（4 表：`privilege_programs`、`privilege_member_wallets`、`privilege_redemption_ledger`、`privilege_email_leads`）及选项 A Day-1 种子 `0002_seed_promotion_v2.sql`（附 `migrations/console/*.console.sql` 单行版）。
  - 落地 `PM-01`（5+1 试吃×3 席升享 10%）、`PM-02`（Level 1 分 Sea/Air 降免运折前门槛 + Level 2 快线自动排序 SV 全额承担 `$0` Co-Pay）、`PM-03`（实付 3 章自动续发 Cycle 2 席位）。
  - 落地 Shopline 顾客 HMAC 验签、`home-privilege-faq` 同邮箱留资自动归并、`orders/paid` 3×防重幂等扣次与快线打标、`orders/cancelled` 未发货退单幂等回滚。
  - 实现内部 Service Binding 接口（`/internal/privilege/seat`、`/internal/privilege/validate-bundle`、`/internal/privilege/deduct`，公网 `403`）并与 `workers/bundle v02`（`PROMOTION_V2_LIVE="true"`）完成三 Worker + 只读 `shipping-intelligence` 全链路 T07 实机沙盒验通。

## promotion-r001 / build 2026-10-30.5 (2026-11-29 baseline)
- 初始基线入库（已保留源实现于 `code-checklist/source-keep/`）。
