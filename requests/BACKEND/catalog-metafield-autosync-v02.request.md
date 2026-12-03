# BACKEND 施工申请：workers/catalog (r001 -> r002) 增量折扣元字段、滚动游标全量拉取与权限诊断机制

REQUEST_ID: catalog-metafield-autosync-v02
TYPE: BACKEND
KIND: MECHANISM
BUILDER: Antigravity
TARGET: workers/catalog (catalog-r002: incremental discount metafields, rolling cursor metafield hydration, smart_collections union & metafield permission diagnostics), contracts/ENDPOINTS.md, workers/REGISTRY.md
PROTECTED_DATA_TOUCHED: no (workers/shipping-intelligence/* & protected-data.json 100% untouched)
CHECKOUT_TOUCHED: no (0 Checkout edits)
KV_FIVE_BAN_COMPLIANCE: yes (0 KV bindings; all sync cursors & item flags stored in D1)
SANDBOX_TOOL: T07 (wrangler dev --local + isolated local D1 + mock Shopline Admin OpenAPI v20260901 server)
REASON:
  基于现网实机同步（82 商品 + 37 分类）与用户批准补齐增量元字段，升级 workers/catalog 至 catalog-r002，与 bundle-r003 自动建码体系无缝联动：
  1) 增量元字段识别与向内透出（0003_catalog_discount_metafields.sql，只增不改）：
     - 商品侧新增 sv_catalog.discount_eligible（布尔，缺省 true；支持商家在后台单品关闭阶梯凑箱折扣叠加，向 env.CATALOG /internal/resolve-skus 及 /internal/discount-entitled-pool 精确透出 discountEligible 标记）以及显式规范化 sv_catalog.cold_poster_key、sv_catalog.engrave_eligible；
     - 场景分类侧新增 sv_scene.discount_mode（枚举 tier_routine / scene_standalone_only / none，缺省 tier_routine）及显式规范化 sv_scene.pain_point_tag、sv_scene.hero_poster_key、sv_scene.warm_poster_key、sv_scene.markets_allowed、sv_scene.sort_order，并新增零元字段兜底（支持商品 Tag sv_discount:off 与集合描述注释/Tag 兜底）。
  2) 滚动游标分批元字段拉取 + 手动/智能分类并集：
     - 同时拉取 products/custom_collections.json 与 products/smart_collections.json 去重合并；
     - 在 catalog_sync_state 维护 metafield_cursor_products 与 metafield_cursor_collections 滚动游标，在 Cloudflare 单次调用 50 子请求红线内分批轮巡并自动回绕，彻底消除 >30 商品或 >30 分类被截断问题；
     - POST /catalog/admin/sync-now 支持传入 productIds / collectionHandles 定点即时同步及 includeDiag:true 返回元字段原始 HTTP 状态与读取诊断（精准识别 Shopline 自定义数据 MERCHANT_READ_WRITE 权限拦截）。
  3) 对内新增只读 Service Binding 端点 GET /internal/discount-entitled-pool：向 workers/bundle 一次性返回全部 active=1、compliance_status='approved'、checkout_ready=1 且 discount_eligible=1 的真实 Shopline 商品 ID 与变体 ID 集合及确定性 entitledHash，驱动后台自动建码与漂移对账。
BENEFITS:
  1) 彻底解决百级商品与多分类下元字段单轮子请求限额截断及智能分类漏扫问题；
  2) 商家无需改码即可在 Shopline 后台通过 sv_catalog.discount_eligible 与 sv_scene.discount_mode 精细控制单品/场景是否参与自动阶梯折扣；
  3) includeDiag 诊断字段让后台自定义数据权限（NONE vs MERCHANT_READ_WRITE）问题 1 秒可见。
RISKS:
  1) 同时拉取 custom_collections 与 smart_collections 会多消耗 1 次列表子请求——已纳入单轮总子请求预算守卫（总子请求严格 <= 36，远低于 Cloudflare 50 上限）；
  2) 新增列 discount_eligible / discount_mode 若未跑迁移可能导致旧库报错——查询与写入层增加列存在性自适应兼容（未跑 0003 迁移时自动平滑退回缺省值 true / tier_routine，零中断）。
ROLLBACK:
  1) 代码内置自适应兼容，Cloudflare Deployments 一键回退至 catalog-r001 即刻恢复原同步逻辑，D1 新增列保留默认不影响旧版读写。
DRIVE_SYNCED: yes
SHA256: fa28594c397274197947c1f8a6e1b4c59ad437e93559db3e7c8fd0c2c71cae08
