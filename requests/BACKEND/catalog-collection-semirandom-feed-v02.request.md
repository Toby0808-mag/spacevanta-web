# BACKEND 施工申请：workers/catalog Collection 分组、确定性半随机/定点商品输出与主题自动喂数链路转正

REQUEST_ID: catalog-collection-semirandom-feed-v02
TYPE: BACKEND
KIND: MECHANISM
BUILDER: Antigravity
TARGET: workers/catalog (GET /catalog/collection-feed & collection grouping), contracts/ENDPOINTS.md, links/LINKS.md, web/theme.config.json (sv_endpoint_catalog)
PROTECTED_DATA_TOUCHED: no (workers/shipping-intelligence/* & protected-data.json 100% untouched)
CHECKOUT_TOUCHED: no (0 Checkout edits)
KV_FIVE_BAN_COMPLIANCE: yes (0 KV bindings; all collection mappings & Shopline product image/variant sync stored in D1)
SANDBOX_TOOL: T07 (wrangler dev --local + isolated D1 + mock Shopline Admin OpenAPI v20260901)
REASON:
  响应用户架构演进决策（「既然有了 catalog worker，就不再需要在后台手动上传模版中的商品/collection，直接从 worker 中调用，支持 collection 区分与半随机/特定商品输出」）：
  1) 新增公开只读端点 GET /catalog/collection-feed?market=<mkt>&collection=<handle|auto>&mode=<semi_random|pinned|hybrid>&skus=<csv>&limit=<n>&seed=<bucket>：
     - 支持按 Shopline 同步的真实 Collection（custom_collections / smart_collections 映射表 catalog_collections + catalog_collection_items）或业务池（breakfast / snacks / home / seasonal_nonfood / pool_1..5）区分输出；
     - 当 collection=auto 时，支持按时间桶确定性哈希半随机轮换输出当前市场合规的精选 Collection 及其下商品；当指定某个 collection 时，支持固定置顶特定 SKU（pinned）+ 其余席位按小时桶半随机输出该 Collection 下的真实商品（含真实 Shopline featuredImageUrl、variantId、handle、inStock 与市场合规过滤，/en-ca/ 100% 自动隔离食品池）；
  2) D1 增量迁移（0004_catalog_collections_feed.sql，只增不改）：在 Shopline 同步任务中把商品首图 URL（featured_image_url）与所属 Collection 关系落库 D1，使前端模版（sv-catalog-shelf、sv-seasonal-capsule、sv-global-collection 推荐位等）无需商家在主题编辑器逐个手动绑定商品即可直接展示真实商品图与可加购变体；
  3) 链路转正：将 web/theme.config.json 中 sv_endpoint_catalog 正式填入 https://space-vanta-catalog.huzetao.workers.dev 并在 links/LINKS.md 登记 LINKED。
BENEFITS:
  1) 彻底解放 Shopline 后台主题编辑器重复手动选品工作，上新或调池只需改商品/Collection，全站货架模版自动同步；
  2) 小时级确定性半随机种子兼顾「每次回访有新鲜感」与「同会话刷新不闪烁、CDN SWR 60s 可缓存」；
  3) 统一收口 /en-ca/ 禁食与 5-9 月高温防化规则，杜绝人工选品误挂违规商品。
RISKS:
  1) Shopline Collection 与商品关联拉取需控制子请求数量——复用 catalog-r002 既有滚动游标机制，单次 Cron 子请求严格 <= 38（低于 Cloudflare 50 红线）；
  2) Worker 超时或未同步完成时前端不可空白——前端 CatalogFeedAdapter 已内置本地 45-SKU 种子 + /products/<handle>.js 双重无感兜底（3000ms 超时静默降级）。
ROLLBACK:
  1) 将 sv_endpoint_catalog 清空或回滚 workers/catalog 至 catalog-r002 即刻退回现有种子+手动选品模式，D1 新增表/列向后 100% 兼容。
DRIVE_SYNCED: yes
SHA256: 526e096c73b626c61ff390696f751981defa54e35e0d7dcc9ee61e532464e6db
