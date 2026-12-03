# CHANGELOG · space-vanta-promotion (`Privilege`)

## promotion-r003 (2026-12-03)
- **PR #79 清关单 3 项跨线微校准全部落地**：
  1. **`PM-03` 集章防刷守卫**：`/privilege/webhook/orders-paid` 仅对满足有效套组（付费正装件数 `>= 3`，由 D1 `renewal_rule_json.min_stamp_paid_count` 参数化控制）、或折前金额达目标市场免海运/直发门槛、或核销 `PM-01`/`PM-02 L2` 的实付订单累加 `verified_stamps`；极低价单品拆单返回 `PM03_STAMP_SKIPPED_BELOW_THRESHOLD`（`stampQualified: false`），杜绝拆单刷章。
  2. **Wave 1A 第 6 基底与 `sv-theme/privilege-pass` (PR #92) 全字段对齐**：`ports.js` 默认 `formFactor: "tasting_sachet"`，向后兼容增发 `labReportId`、`checkoutReady`（原生驱动前端 Spike 2 空 Handle 置灰）与 `/privilege/preselect` 响应 `_sv_priv_token` 别名；`OPERATOR_DISCLOSURE` 与 `L5_privilege-pass_v01` 唯一运营主体及香港实体仅作 Stripe 收款措辞 100% 一致。
  3. **零改码 D1 裂变热插拔 & Guest→Member 缓存穿透修复**：
     - `POST /privilege/admin/program` 支持 `upsert: true` 动态新增热插拔机制实例（如 `pm03b_microbatch`），`/privilege/hub` 自动输出 `fissionInstance: true` 与 `codeLabel`，零改代码在独立页即时渲染第 4 张机制卡。
     - 修复实机前后端联调（`V-PR-15`）发现的 Guest→Member 浏览器缓存碰撞问题：`GET /privilege/hub` 统一返回 `Cache-Control: no-store` 与 `Vary: Origin, X-SV-Customer-Id, X-SV-Customer-Sig`，确保新注册会员回跳独立页 0ms 即时解锁 `3/3` 席位并实时呈现 D1 热插拔变更。
- **沙盒实测（R3）**：新增独立 Node 22 `node:sqlite` 本地隔离沙盒 `tests/sandbox_local_r03.mjs`，实跑 **`V-PR-01 .. V-PR-14` 14/14 PASS** 及 Playwright 真实前后端直连 **`V-PR-15` PASS**（零 Mock 接口）。

## promotion-r002 (2026-12-03)
- 核验并替换早期转盘抽奖基线（`2026-10-30.5`）：修复全路由缺失 CORS 预检（原返回 `405`）及 `/api/promotion/proxy/earn/checkin` 强制 App Proxy 签名导致首页留资受阻的问题。
- 按 `L5_worker_promotion_v02.md` 落地三大底层源机制原语与双阶跨境货运特权：
  - 新增 D1 迁移 `0001_init_promotion_v2.sql`（4 表：`privilege_programs`、`privilege_member_wallets`、`privilege_redemption_ledger`、`privilege_email_leads`）及选项 A Day-1 种子 `0002_seed_promotion_v2.sql`（附 `migrations/console/*.console.sql` 单行版）。
  - 落地 `PM-01`（5+1 试吃×3 席升享 10%）、`PM-02`（Level 1 分 Sea/Air 降免运折前门槛 + Level 2 快线自动排序 SV 全额承担 `$0` Co-Pay）、`PM-03`（实付 3 章自动续发 Cycle 2 席位）。
  - 落地 Shopline 顾客 HMAC 验签、`home-privilege-faq` 同邮箱留资自动归并、`orders/paid` 3×防重幂等扣次与快线打标、`orders/cancelled` 未发货退单幂等回滚。
  - 实现内部 Service Binding 接口（`/internal/privilege/seat`、`/internal/privilege/validate-bundle`、`/internal/privilege/deduct`，公网 `403`）并与 `workers/bundle v02`（`PROMOTION_V2_LIVE="true"`）完成三 Worker + 只读 `shipping-intelligence` 全链路 T07 实机沙盒验通。

## promotion-r001 / build 2026-10-30.5 (2026-11-29 baseline)
- 初始基线入库（已保留源实现于 `code-checklist/source-keep/`）。
