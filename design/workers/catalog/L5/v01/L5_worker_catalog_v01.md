# L5 正式架构与契约设计规格书：`workers/catalog`（商品池与场景集合 Auto 抓获 Worker · v01）

- **签发日期**：2026-12-02
- **用户指令基准**：已发令「批准执行」——确立 `workers/catalog` 为全站动态商品池与场景集合唯一数据真源（SSOT），实现 Shopline 元字段（`sv_catalog.*` & `sv_scene.*`）自动识别抓获、定时增量同步与合规清洗，向上游 `workers/bundle`、`workers/mto-status`、`workers/promotion` 及前端 `CatalogFeedAdapter` 统一供数。
- **治理与协议锚点**：对齐总协议 `00 v3.0`、工程协议 `04 §6`、全局协议 `10 v2.0`、模型与驱动协议 `12 §3/§5`、后端纪律 `14`、分级与工具协议 `17 v1.0`（强制 `T07` 本地隔离沙盒）及业务规范 `SV-SPEC-01..04-v2.1`。
- **执行角色与红线**：唯一施工总方 **Antigravity**（`TRACK: HANDOVER` 时 **Cursor** 接管）；严守 **KV 五禁**（价格/库存/运费/幂等键/订单绝不进 KV，全落 D1）；零触碰 `protected-data.json` 与 `Checkout`；未经 `DEFERRED_APPROVAL` + `BACKEND` + `CFOPS` 三票齐备严禁写生产环境。

---

## 一、 核心职责边界与数据流拓扑

1. **只管「商品与场景事实（What & Where Legal）」，绝不耦合凑箱折扣算账**：
   - 自动从 Shopline Admin API / Storefront 同步商品、变体、本币售价、库存态、`handle`、`variant_id` 及 `sv_catalog.*` / `sv_scene.*` 元字段；
   - 执行口岸禁限品自动隔离（Compliance Sanitizer）、加拿大 `/en-ca/` 首月食饮隔离与 5–9 月北半球高温季热敏自动换品映射；
   - 对外暴露 1:1 兼容 `web/public/sv-driver/catalog-adapter/schema.v1.json` 的只读边缘接口（前端仅改 1 行 endpoint 即切流），对内暴露 Cloudflare Service Binding（`env.CATALOG`）供 `workers/bundle` 毫秒级批量取数。

---

## 二、 Shopline 元字段字典与智能缺省推断规范

### 2.1 商品级元字段（`namespace: "sv_catalog"`）

| 元字段键名 | 类型与合法值 | 自动识别与缺省推断逻辑（降低后台录入负担） |
| :--- | :--- | :--- |
| **`sv_catalog.pool_id`** | 单行字符串：`pool_1`..`pool_5` \| `mto_bespoke` \| `privilege_tasting` \| `none` | **主抓获信标**（兼容商品 Tag `sv_pool:<pool_id>`）：Shopline 状态为 `active` 且具合法 `pool_id` 即自动入池；置 `none`、草稿或归档则软摘除（`active = 0`）。 |
| **`sv_catalog.sku_code`** | 单行字符串（如 `P1-05R`、`P5-05`、`MTO-CON-01`） | 留空时自动读取原生 `variant.sku`；与 D1 45-SKU 过渡种子按 `sku_code` 主键合并，一旦抓到真实 `shopline_handle + variant_id`，自动将 `checkout_ready` 由 `0` 翻转为 `1`。 |
| **`sv_catalog.eligible`** | JSON 数组：`["bundle","scene","mto_express","mto_bespoke","privilege"]` | 留空按 `pool_id` 自动推断：`pool_1..4` -> `["bundle","scene"]`；`pool_5` -> `["bundle","scene","mto_express"]`；`mto_bespoke` -> `["mto_bespoke"]`；`privilege_tasting` -> `["privilege"]`。 |
| **`sv_catalog.form_factor`** | 枚举：`pouch` \| `stick_box` \| `tin_jar` \| `craft_box` \| `flat_case` \| `cup` | 无专属 `.glb` 的动态新商品自动按此字段匹配 `L3r2-B` 5 套标准参数化基底 `.glb`；留空按 `pool_1..3 -> pouch`、`pool_4..5 -> craft_box` 兜底。 |
| **`sv_catalog.glb_key`** | 单行字符串（选填，R2 键路径） | 非空则标定 `render_tier = "hero_3d"`；留空则自动标定 `render_tier = "auto_mproto"`（`mto_bespoke` 标 `proxy_pedestal`），以 Shopline 主图映射暖纸牌面。 |
| **`sv_catalog.diet_tags`** | JSON 数组：`nut-free`, `caffeine-free`, `zero-added-sugar`, `plant-based` | 驱动忌口胶囊冲突校验与同池平替；`edible` 默认按 `pool_1..3 = 1`、`pool_4..5 / mto_bespoke = 0` 推断（支持 `compliance_ext.edible` 显式覆盖，如 `P5-02R` 黑巧木盒与 `P5-06` 咖啡豆显式标 `edible = 1`）。 |
| **`sv_catalog.compliance_ext`** | JSON 对象：`{ lab_report_ref, overlabel_img, raw_pouch_img, markets, season_swap_sku, mto_slot, uk_zero_vat, us_reroute_sku }` | 承载 CNAS/ISO17025/PONY 报告号、双态覆标图、允许站点（缺省 `["us","gb","ca","hk"]`）、高温季替补 SKU、MTO 默认槽位权重 `1..4`、英区 `0% VAT` 食饮标识及美区反倾销改路由 SKU。 |

### 2.2 场景集合级元字段（Custom Collection · `namespace: "sv_scene"`）

| 元字段键名 | 类型与示例 | 自动抓获逻辑 |
| :--- | :--- | :--- |
| **`sv_scene.enabled`** | 布尔值：`true` | 标记该 Custom Collection 为活跃 Scene 并同步至 `catalog_scenes` 表。 |
| **`sv_scene.anchor_pool`** | 枚举：`pool_1`..`pool_5` | 锁定 `scene_hybrid` 交融态下的本池快换范围。 |
| **`sv_scene.default_bay_skus`** | JSON 数组：`["P4-06","P4-04","P4-05","P1-02","P5-05"]` | 留空时自动按该 Shopline 集合内关联商品排序取前 5–6 款合规 SKU。 |
| **`sv_scene.ca_nonfood_bays`** | JSON 数组（选填） | `/en-ca/` 首月食饮隔离期的纯器物/轻定制替补槽位；若留空且剔除食饮后有效件数 `< 3`，加站自动隐藏该纯食饮场景。 |
| **`sv_scene.corner_mto`** | JSON：`{"sku":"MTO-CON-01","dim_d":30}` | 绑定场景页底部 `Complete the Corner` 零关税定制大件挂点与空间深度参数。 |

---

## 三、 Cloudflare D1 数据库结构规范（`sv_catalog_db` · `migrations/0001_init_catalog.sql`）

```sql
-- 1. 商品主档表（零价格硬编码，承载三维形态与合规标签）
CREATE TABLE IF NOT EXISTS catalog_items (
  sku_id TEXT PRIMARY KEY,
  shopline_product_id TEXT,
  pool_id TEXT NOT NULL,
  title TEXT NOT NULL,
  maker TEXT NOT NULL DEFAULT 'Space Vanta Verified Workshop',
  eligible_flags TEXT NOT NULL DEFAULT '["bundle"]',
  edible INTEGER NOT NULL DEFAULT 0,
  engrave_eligible INTEGER NOT NULL DEFAULT 0,
  diet_tags TEXT NOT NULL DEFAULT '[]',
  render_tier TEXT NOT NULL DEFAULT 'auto_mproto',
  form_factor TEXT NOT NULL DEFAULT 'pouch',
  glb_key TEXT,
  cold_poster_key TEXT,
  texture_thumb_url TEXT,
  lab_report_ref TEXT,
  mto_featured_slot INTEGER,
  source_origin TEXT NOT NULL DEFAULT 'seed_v1',
  compliance_status TEXT NOT NULL DEFAULT 'approved',
  quarantine_reason TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

-- 2. 分市场本币报价与库存/Handle 映射表（交易事实严格落 D1，禁入 KV）
CREATE TABLE IF NOT EXISTS catalog_market_offers (
  sku_id TEXT NOT NULL,
  market TEXT NOT NULL,
  currency TEXT NOT NULL,
  unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents >= 0),
  compare_at_cents INTEGER,
  in_stock INTEGER NOT NULL DEFAULT 1,
  inventory_qty INTEGER,
  shopline_handle TEXT,
  shopline_variant_id TEXT,
  checkout_ready INTEGER NOT NULL DEFAULT 0,
  uk_zero_vat INTEGER NOT NULL DEFAULT 0,
  customs_reroute_sku TEXT,
  anti_dumping_blocked INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (sku_id, market),
  FOREIGN KEY (sku_id) REFERENCES catalog_items(sku_id)
);

-- 3. 动态场景集合表（支撑 scene_standalone 与 scene_hybrid）
CREATE TABLE IF NOT EXISTS catalog_scenes (
  scene_slug TEXT PRIMARY KEY,
  shopline_collection_id TEXT,
  shopline_collection_handle TEXT,
  enabled INTEGER NOT NULL DEFAULT 1,
  title_en TEXT NOT NULL,
  subtitle_en TEXT,
  pain_point_tag TEXT,
  anchor_pool TEXT NOT NULL,
  default_bay_skus TEXT NOT NULL,
  ca_nonfood_bays TEXT,
  hero_poster_key TEXT,
  warm_poster_key TEXT,
  corner_mto_json TEXT,
  markets_allowed TEXT NOT NULL DEFAULT '["us","gb","ca","hk"]',
  sort_order INTEGER NOT NULL DEFAULT 100,
  source_origin TEXT NOT NULL DEFAULT 'seed_v1',
  updated_at TEXT NOT NULL
);

-- 4. 季节热敏自动换品规则表（5–9 月高温季防融化门控）
CREATE TABLE IF NOT EXISTS catalog_seasonal_rules (
  rule_id TEXT PRIMARY KEY,
  source_sku TEXT NOT NULL,
  replace_with_sku TEXT NOT NULL,
  warm_months_json TEXT NOT NULL DEFAULT '[5,6,7,8,9]',
  markets_json TEXT NOT NULL DEFAULT '["us","gb","ca"]',
  warm_scene_poster_key TEXT,
  active INTEGER NOT NULL DEFAULT 1
);

-- 5. 实验室质检与双态覆标档案表
CREATE TABLE IF NOT EXISTS catalog_lab_archives (
  lab_report_ref TEXT PRIMARY KEY,
  sku_id TEXT NOT NULL,
  standard_tag TEXT NOT NULL,
  batch_no TEXT NOT NULL,
  tested_at TEXT,
  pdf_summary_url TEXT,
  raw_pouch_img_key TEXT,
  dg_overlabel_img_key TEXT,
  highlights_json TEXT NOT NULL DEFAULT '[]'
);

-- 6. 自动抓获游标与合规审计日志表
CREATE TABLE IF NOT EXISTS catalog_sync_state (
  sync_key TEXT PRIMARY KEY,
  cursor_value TEXT,
  last_run_at TEXT NOT NULL,
  last_status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS catalog_sync_logs (
  log_id INTEGER PRIMARY KEY AUTOINCREMENT,
  run_type TEXT NOT NULL,
  processed_count INTEGER NOT NULL DEFAULT 0,
  quarantined_count INTEGER NOT NULL DEFAULT 0,
  details_json TEXT,
  created_at TEXT NOT NULL
);
```

---

## 四、 同步管道与 Compliance Sanitizer 合规硬拦截器

1. **三通道自动同步机制**：
   - **Cron 增量轮询（`*/15 * * * *`）**：按 `catalog_sync_state` 的 `updated_at_min` 游标拉取变更商品与集合，幂等 `UPSERT` 至 D1；
   - **Cron 每日全量对账（`0 4 * * *`）**：核对活跃句柄，将 Shopline 已删除/归档商品置 `active = 0`（保留 `seed_v1` 仅在 `allow_seed_fallback = true` 过渡期兜底）；
   - **Webhook 实时通道（`POST /catalog/webhook/shopline`）**：校验 `X-Shopline-Hmac-Sha256` 签名，秒级响应 `products/create|update|delete` 与 `collections/create|update|delete`；
   - **人工强刷通道（`POST /catalog/admin/sync-now`）**：校验 `Authorization: Bearer <ADMIN_SYNC_TOKEN>`，供上新后一键同步并将匹配种子的 `checkout_ready` 翻转为 `1`。
2. **入库禁限品自动熔断（Compliance Sanitizer）**：
   - 扫描标题、标签、配料与类目，凡命中以下高风险特征立即置 `compliance_status = 'quarantined'`、`eligible_flags = '[]'` 并写告警日志：
     - FDA 36-04 严查天然蜂蜜（`honey / 蜂蜜 / 荔枝蜜`）；
     - 新资源/补充食品红线（`lion's mane / hericium / 猴头菇`）；
     - 含肉禽蛋乳检疫成分或 `< 90` 天短保冷链生巧/奶油夹心巧（跨境 `us/gb/ca` 强制屏蔽）；
     - 无整机 UN38.3 证书的内置锂电池商品；
     - 高退换带电小家电（`dishwasher / ice maker / folding washer / 洗碗机 / 制冰机 / 折叠洗衣机`）；
     - 美区卧室木柜/床垫反倾销类目（`us` 市场强制改路由至合规 `customs_reroute_sku`）、加区软体座椅反倾销类目（`ca` 市场置 `anti_dumping_blocked = 1`）。
3. **查询层市场与季节门控**：
   - 默认市场 `hk`（`HKD`），严格按请求显式 `market` 参数过滤，**严禁读取 `Accept-Language` 猜市场**；
   - 当 `market === 'ca'` 且 `CA_PHASE1_NONFOOD_ONLY !== 'false'` 时，SQL 强制过滤 `edible = 0 AND anti_dumping_blocked = 0`（包含 `P5-02R` 黑巧与 `P5-06` 咖啡豆等 `Pool 5` 食饮子项一并精准拦截，仅放行纯器物与轻定制家居）。

---

## 五、 标准接口清单

1. `GET /catalog/bundle-pool?market=<mkt>&season=<auto|off>`：输出 100% 兼容 `CatalogFeedAdapter` `schema.v1.json` 的池与商品数组（含 `renderTier`、`formFactor`、`dietTags`、`labReportRef`、`checkoutReady`）。
2. `GET /catalog/scenes?market=<mkt>&season=<auto|off>` & `GET /catalog/scenes/:slug?market=<mkt>`：输出场景元数据与默认槽位引用。
3. `GET /catalog/mto-slots?market=<mkt>&slot1=..&slot4=..`：服务 MTO `L3r2-A` 舞台三级动态槽位解析。
4. `GET /catalog/lab-reports?sku=<id>&pool=<pool_id>`：输出实验室检测编号、PDF 摘要链接与双态覆标图片键。
5. `POST /internal/resolve-skus` & `GET /internal/resolve-scene/:slug`（**仅限内部 Cloudflare Service Binding 调用**）：向 `workers/bundle` 批量返回目标市场精确单价（分）、库存、池归属、食饮/零税属性、可领 `$0` 试吃品池及场景原始配方。
6. `GET /health`：返回 `{ ok: true, service: "catalog", d1Ready: true, seedFallbackActive: true }`。
