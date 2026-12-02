# DEFERRED Proposal · `catalog-feed`（Bundle 货源解耦过渡适配器 · L-B DEFERRED）

- **DEFER_ID**: `catalog-feed`
- **TARGET**: `workers/catalog`（`/catalog/bundle-pool`）
- **STATUS**: `DEFERRED`（未开放；按 `L5_bundle_B_v02_手册.md` 模块 1 与 `PATCH_DISPATCH_bundle_B_v02_1.md §1.1` 先行在前端专开隔离区 1:1 模拟同构只读契约）
- **TRANSITIONAL_ZONE**: `web/public/sv-driver/catalog-adapter/`
  - `CatalogFeedAdapter.js`（暴露 `SpaceVanta.catalog.query({ eligible, market, season })` 与动态热插拔注册接口）
  - `catalog-bundle-seed.v1.json`（托管 `SV-SPEC-04-v2.1` 洗盘后 45 SKU：30 款 `hero_3d` + 15 款 `auto_mproto`，内置 `/en-ca/` 池过滤与 5–9 月 `P3-03 -> P3-06` 映射）
  - `schema.v1.json`（锁死字段契约；未来 `workers/catalog` 正式立项发行后仅需调用 1 行 `SpaceVanta.catalog.setEndpoint(...)` 无缝切流）
- **BOUNDARY**: 本阶段不修改 `workers/bundle` 源码，不调用任何未开放的 `workers/catalog` 线上端点，不触碰生产 D1 与 `protected-data.json`。
