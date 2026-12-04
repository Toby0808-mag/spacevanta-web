# 02 · 前端对后端的数据与接口需求（Antigravity -> Codex，协议 04 §6）

> 前端不修改 `workers/` 与 `contracts/ENDPOINTS.md`。以下为前端（Catalog Shelf / Collection / Home Core Showcase / Bundle Atelier / MTO Studio / Cart / Season / Privilege）所需的接口字段与错误契约，请 Codex 评估、跑通 `SIM_REAL_DATA` 沙盒并写入 `contracts/ENDPOINTS.md` 后通知前端切流。

## 一、核心痛点（为什么当前前台看起来不像真实商品）
1. 当前 `catalog` Worker 处于 `DEFERRED`，前台 `sv-catalog-shelf`、融合 Bundle 与 MTO 退回读取静态种子 JSON + 低清/占位渲染图，缺少真实高清商品主图、实时变体 `variantId`、真实多币种价格与库存态。
2. 新一批 **Bundle Pool 扩容商品** 即将由用户上传；前端 `CatalogFeedAdapter.js` 已预留 `SpaceVanta.catalog.setEndpoint(...)` 与动态热插拔接口，只要 `catalog` 与 `bundle` Worker 返回标准字段，前端 **无需改代码即可实时呈现真实高清商品与 3D 槽位/立体商品卡**。

## 二、`catalog` Worker 接口需求（最高优先级）

### 1. `GET /catalog/products` & `GET /catalog/product?handle=...&market=us`
用于 `sv-catalog-shelf`、`sv-global-collection`、PDP 扩展与搜索补全。
```json
{
  "ok": true,
  "schema_version": "catalog-v1.1",
  "market": "us",
  "currency": "USD",
  "updated_at": "2026-12-04T08:00:00Z",
  "items": [
    {
      "product_id": "160...",
      "handle": "artisan-oil-painting-tumbler",
      "sku": "P4-01",
      "title": "Artisan Oil-Painting Insulated Travel Tumbler",
      "vendor": "SpaceVanta Verified Workshop",
      "url": "/products/artisan-oil-painting-tumbler",
      "image_url": "https://cdn.../highres-1200.webp",
      "image_alt": "...",
      "images": ["https://cdn.../1.webp", "https://cdn.../2.webp"],
      "price": 38.00,
      "compare_at_price": null,
      "currency": "USD",
      "available": true,
      "default_variant_id": "180...",
      "variants": [
        { "id": "180...", "sku": "P4-01", "title": "450ml", "price": 38.00, "available": true }
      ],
      "mode": "regular",
      "air_only": false,
      "bundle_pool": "pool_4",
      "mto_customizable": false,
      "diet_tags": ["plant-based"],
      "lab_report_id": "CNAS-2026-P401",
      "render_tier": "hero_3d",
      "form_factor": "tin_jar",
      "glb_key": "product/p4-01/SV_MPROTO_P4_01_lod2.glb"
    }
  ]
}
```
- **关键要求**：
  - `image_url` 必须返回高清真实商品图（建议宽 `>= 800px` WebP/JPEG，非缩略小图、非 6-Bay 托盘占位图）；
  - 金额字段必须附带 ISO `currency`，全站统一口径（小数或最小单位二选一且在契约写明，不混用）；
  - `Cache-Control: public, max-age=60, stale-while-revalidate=300`；响应时间 P95 `< 800ms`（前端硬超时 `3000ms` 静默回退）。

### 2. `GET /catalog/bundle-pool?market=us&season=cool`
用于融合业务 `home-core-showcase` 与独立页 `/pages/bundles`（`SVBundleP2App` + `CatalogFeedAdapter`）：
- 返回按 `pool_1`..`pool_5` 分组的全部在售 Bundle 池商品，兼容用户新增池商品；
- 必须包含：`sku`, `product_id`, `default_variant_id`, `handle`, `url`, `title`, `image_url`（高清实拍图，供 Cold2D 实时卡片与 3D 槽位贴图使用）, `price`, `currency`, `available`, `pool`, `diet_tags`, `engrave_eligible`, `season_swap_sku`, `lab_report_id`, `render_tier`, `form_factor`, `glb_key`；
- 市场过滤：支持 `market=ca` 自动过滤非合规食品类（Phase 1 仅保留 `pool_4` / `pool_5`）。

### 3. `GET /catalog/mto?market=us`
用于首页 MTO 浮层与 `/pages/mto`（`sv-mto-spine-studio`）：
- 返回支持定制的商品列表，含：`sku`, `product_id`, `handle`, `url`, `title`, `image_url`（高清实拍图，**直接驱动前端 3D 立体商品卡正面高清渲染**）, `mto_track` (`mto_express` | `mto_bespoke`), `dim_spec_cm` (`min/default/max w,d,h`), `engrave_spec` (`enabled/maxChars/zone`), `material_proof` (`reportId/summary/standards`), `has_textured_hero_3d` (`boolean`, 默认 `false` 走 3D 立体商品卡，仅真正具备高清贴图的 Hero 3D 模型置 `true`)。

### 4. `GET /catalog/classes`
用于替换 `shipping-intelligence` 与 `mto-status` 现读的 `bundle.ship_classes`：
- 返回 `{ air: [...], mto: [...], bundle: [...], mtoCustomizable: [...] }`；须先跑通与现网 `ship_classes` 的影子对比并由用户裁定差异。

## 三、`bundle` Worker 对齐需求
1. `GET /bundle/pool` 与 `GET /bundle/featured`：
   - 补齐每个商品的高清 `image`、`url`、`handle`、`variantId`、`sku`、`pool`、`available`、`price`、`currency`；
   - 与用户即将上传的 Bundle Pool 新商品清单及 `catalog` Worker 保持唯一数据源，消除两套池数据漂移；
   - 排查 JP 市场折扣码 `apply_fail=83/100` 根因并修复整数折扣百分比校验。
2. `POST /bundle/evaluate`：维持现有 `{ items: [{ variantId, qty }] }` 契约向后兼容，返回 `currency`、`tier`、`discountPercent`、`code`、`nextStep`。
3. CORS 核对：确认公共只读路由同时放行主站域与 Sline 编辑器预览域，避免编辑器内拉数失败。

## 四、`shipping-intelligence` / `mto-status` / `market-festival` / `promotion` 契约要求
- 全员公共路由遵守：仅 `GET`/`POST` + `credentials: omit`、3 秒内返回、金额带 ISO `currency`、必备 `GET /health` 与 `GET /version`；
- `shipping-intelligence`：受保护，维持 `/quote` (`POST`)、`/geo`、`/deadline`、`/markets` 契约稳定；FSP 免邮门槛与币种换算由前端 `SV.compFx` 实时消费，超时静默隐藏不阻断结账；
- `promotion`：排查并打通 `/apps/privilege/ping` → `member` → `draw` 链路；
- `market-festival`：完成 `/en-sv/` → `/en-au/` + `/en-sg/` 切换并与 `shipping /markets` 对齐。
