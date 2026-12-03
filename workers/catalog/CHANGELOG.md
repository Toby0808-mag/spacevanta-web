# CHANGELOG · space-vanta-catalog

## catalog-r001 (2026-12-02)
- 首次正式建设 `workers/catalog`（严格对齐 `L5_worker_catalog_v01.md`）：
  - 落地 `sv_catalog_db` 七表结构迁移 `0001_init_catalog.sql` 与 45 Bundle SKU + 4 主力 Scene + MTO 5 代表作/美区合规替补 + 试吃样品种子 `0002_seed_catalog_v1.sql`（附 `migrations/console/*.console.sql` 单行版）。
  - 实现 Shopline `sv_catalog.*` 与 `sv_scene.*` 元字段自动抓获、Tag 兼容、`checkout_ready: 0->1` 自动翻转、Cron 15m 增量 + 04:00 UTC 全量对账、强制 HMAC Webhook 与 Bearer 手动强刷。
  - 实现 Compliance Sanitizer 六大禁限品硬熔断、`/en-ca/` 首月非食饮门控（精确拦截 `P5-02R`、`P5-06`）及 5–9 月高温季热敏换品（`P3-03 -> P3-06`、`?sv_season=off` 熔断）。
  - 公开接口 1:1 兼容 `CatalogFeedAdapter` `schema.v1.json`，内部暴露 `env.CATALOG` Service Binding（公网访问 `/internal/*` 返回 `403`）。
  - 对齐 L4 终审与 Wave 1A 第 6 基底：`VALID_FORM_FACTORS` 纳入 `tasting_sachet`，`PRIV-TASTE-01` / `PRIV-TASTE-CA-01` 种子统一标定 `form_factor='tasting_sachet'`。
  - 通过 T07 本地隔离沙盒 `V-WK-01 .. V-WK-06`、`V-WK-12`（含 L4 对齐复测与 Cloudflare Dashboard 单文件预编译直传验通）。
