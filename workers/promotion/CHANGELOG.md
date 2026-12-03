# CHANGELOG · space-vanta-promotion (`Privilege`)

## promotion-r002 (2026-12-03)
- 核验并替换早期转盘抽奖基线（`2026-10-30.5`）：修复全路由缺失 CORS 预检（原返回 `405`）及 `/api/promotion/proxy/earn/checkin` 强制 App Proxy 签名导致首页留资受阻的问题。
- 按 `L5_worker_promotion_v02.md` 落地三大底层源机制原语与双阶跨境货运特权：
  - 新增 D1 迁移 `0001_init_promotion_v2.sql`（4 表：`privilege_programs`、`privilege_member_wallets`、`privilege_redemption_ledger`、`privilege_email_leads`）及选项 A Day-1 种子 `0002_seed_promotion_v2.sql`（附 `migrations/console/*.console.sql` 单行版）。
  - 落地 `PM-01`（5+1 试吃×3 席升享 10%）、`PM-02`（Level 1 分 Sea/Air 降免运折前门槛 + Level 2 快线自动排序 SV 全额承担 `$0` Co-Pay）、`PM-03`（实付 3 章自动续发 Cycle 2 席位）。
  - 落地 Shopline 顾客 HMAC 验签、`home-privilege-faq` 同邮箱留资自动归并、`orders/paid` 3×防重幂等扣次与快线打标、`orders/cancelled` 未发货退单幂等回滚。
  - 实现内部 Service Binding 接口（`/internal/privilege/seat`、`/internal/privilege/validate-bundle`、`/internal/privilege/deduct`，公网 `403`）并与 `workers/bundle v02`（`PROMOTION_V2_LIVE="true"`）完成三 Worker + 只读 `shipping-intelligence` 全链路 T07 实机沙盒验通。

## promotion-r001 / build 2026-10-30.5 (2026-11-29 baseline)
- 初始基线入库（已保留源实现于 `code-checklist/source-keep/`）。
