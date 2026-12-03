# CHANGELOG · space-vanta-catalog

## catalog-r002 (2026-12-03)
- 补齐增量折扣元字段、滚动游标分批元字段拉取与智能分类并集机制（`catalog-metafield-autosync-v02`）：
  - 新增只增迁移 `0003_catalog_discount_metafields.sql`（`catalog_items.discount_eligible`、`catalog_scenes.discount_mode`，查询与写入层内置列存在性自适应兼容）。
  - 规范化全量 21 项元字段字典（商品 10 项 `sv_catalog.*` 含 `discount_eligible`/`cold_poster_key`/`engrave_eligible`；分类 11 项 `sv_scene.*` 含 `discount_mode`/`pain_point_tag`/`hero_poster_key`/`warm_poster_key`/`markets_allowed`/`sort_order`），兼容商品 Tag `sv_discount:off` 与分类描述 `<!-- sv_scene:... -->` 零元字段兜底，并提供 `POST /catalog/admin/ensure-metafield-definitions` 辅助查看或解锁 `access.admin = "NONE"`。
  - 同步管道合并 `products/custom_collections.json` 与 `products/smart_collections.json`，新增 `metafield_cursor_products` / `metafield_cursor_collections` 滚动游标（单轮元字段子请求严格 `<=32`，跨轮回绕覆盖任意规模商品与分类且未命中窗口保持既有入池状态不误摘除），并支持 `includeDiag: true` 与按 ID/Handle 定点同步。
  - 新增内部 Service Binding 只读端点 `GET /internal/discount-entitled-pool` 并在 `POST /internal/resolve-skus` 支持按 `variantId` / `shoplineProductId` 解析购物车事件。

## catalog-r001 (2026-12-02)
- 首次正式建设 `workers/catalog`（严格对齐 `L5_worker_catalog_v01.md`）：
  - 落地 `sv_catalog_db` 七表结构迁移 `0001_init_catalog.sql` 与 45 Bundle SKU + 4 主力 Scene + MTO 5 代表作/美区合规替补 + 试吃样品种子 `0002_seed_catalog_v1.sql`（附 `migrations/console/*.console.sql` 单行版）。
  - 实现 Shopline `sv_catalog.*` 与 `sv_scene.*` 元字段自动抓获、Tag 兼容、`checkout_ready: 0->1` 自动翻转、Cron 15m 增量 + 04:00 UTC 全量对账、强制 HMAC Webhook 与 Bearer 手动强刷。
  - 实现 Compliance Sanitizer 六大禁限品硬熔断、`/en-ca/` 首月非食饮门控（精确拦截 `P5-02R`、`P5-06`）及 5–9 月高温季热敏换品（`P3-03 -> P3-06`、`?sv_season=off` 熔断）。
  - 公开接口 1:1 兼容 `CatalogFeedAdapter` `schema.v1.json`，内部暴露 `env.CATALOG` Service Binding（公网访问 `/internal/*` 返回 `403`）。
  - 对齐 L4 终审与 Wave 1A 第 6 基底：`VALID_FORM_FACTORS` 纳入 `tasting_sachet`，`PRIV-TASTE-01` / `PRIV-TASTE-CA-01` 种子统一标定 `form_factor='tasting_sachet'`。
  - 通过 T07 本地隔离沙盒 `V-WK-01 .. V-WK-06`、`V-WK-12`（含 L4 对齐复测与 Cloudflare Dashboard 单文件预编译直传验通）。
