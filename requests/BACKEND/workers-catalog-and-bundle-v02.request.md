# BACKEND 施工申请：workers/catalog (v01) 正式建设与 workers/bundle (v02) 三态合一机制校准

REQUEST_ID: workers-catalog-and-bundle-v02
TYPE: BACKEND
KIND: NEW_WORKER
BUILDER: Antigravity
TARGET: workers/catalog (new formal SSOT), workers/bundle (v02 three-mode pure rules calibration), contracts/ENDPOINTS.md, workers/REGISTRY.md
TARGET_WORKERS: workers/catalog (new formal SSOT), workers/bundle (v02 three-mode pure rules calibration)
CONTRACTS_TOUCHED: contracts/ENDPOINTS.md, workers/REGISTRY.md, links/LINKS.md
PROTECTED_DATA_TOUCHED: no (workers/shipping-intelligence/src/ & protected-data.json 100% untouched)
CHECKOUT_TOUCHED: no
SANDBOX_TOOL: T07 (wrangler dev --local + isolated local D1, zero prod D1 write during dev)
REASON:
  严格对齐 L5_worker_catalog_v01.md（SHA256: a662e36bcdb3b1f62fee0731ed7c70b451303a91374b397c1fbfae9f027ef82d）、L5_worker_bundle_v02.md（SHA256: 19f0efaa451979b4ea693b821c3c6dca40d019103dd4f9bb6ae27127bdd41457）及 ENDPOINTS_PATCH_catalog_bundle_v02.md：
  1) 正式建设 workers/catalog 作为全站动态商品池与场景集合 SSOT：落地 sv_catalog_db 七表迁移与 45-SKU + 4-Scene + 5-MTO + 试吃样品合规过渡种子灌装；实现 Shopline sv_catalog.*（商品）与 sv_scene.*（集合）元字段自动识别抓获（Cron 15m 增量 + 04:00 UTC 全量对账 + HMAC Webhook + Bearer 手动强刷）、checkout_ready 0->1 自动翻转、Compliance Sanitizer 禁限品自动隔离、/en-ca/ 首月非食饮门控与 5-9 月高温热敏自动换品；对外 1:1 兼容 CatalogFeedAdapter schema.v1.json，对内暴露 env.CATALOG Service Binding。
  2) 正式校准 workers/bundle (v02)：彻底剥离静态固定商品池，改走 env.CATALOG Service Binding 与只读 env.SHIPPING；通过 mode="scene_standalone"|"scene_hybrid"|"bundle_standalone" 统一承载 Scene 独立、Scene×Bundle 交融与 Bundle 独立工作台；落地 1-A 阶梯（5%/8%/10%）、折前原价核验免邮、第 6 格未注册 PREVIEW_GUEST 预览锁 + 已注册 3 次试吃席位（满 5 件付费加 1 件 $0 试吃直享 6 件档 10% SV-ROUTINE-10-PRIV，单次限 1，车内付费 <5 自动剥离降档，orders/paid 幂等扣次）及 PromotionEntitlementPort 插件化接口。
BENEFITS:
  1) 商品池与场景集合统一收口至单一 D1 真源，消除静态硬编码与跨 Worker 分类口径漂移，Shopline 上新可自动入池并匹配参数化 3D 基底；
  2) Bundle 引擎聚焦纯规则编排，统一 Scene 独立拆买/整套、交融平替与自由凑箱三态算价，并提前实现防拆单套利与 Promotion 分支零改码切换接口；
  3) 全程遵守 KV 五禁（价格/库存/运费/幂等/订单零入 KV）、protected-data.json 零修改、Checkout 零触碰，且所有变更在 T07 本地隔离双 Worker 沙盒跑通 V-WK-01..12。
RISKS:
  1) workers/bundle v02 引入新三态评估结构，若破坏历史 /bundle/pool、/bundle/featured、/bundle/offer、/bundle/set、/bundle/evaluate({items}) 兼容接口可能影响现网页面——通过完整保留向下兼容代理路由与回归测试规避；
  2) /en-ca/ 非食饮门控需精确拦截 Pool 5 下的食饮子项（P5-02R、P5-06），已通过商品级 edible=1 字段显式隔离并通过 V-WK-05 专项验证；
  3) 线上部署需用户按 DEPLOY.md 顺序执行 D1 迁移与 Service Binding 配置，开发期严禁接触生产 D1。
ROLLBACK:
  1) workers/catalog：未部署前不影响现网；上线后若异常，前端主题设置 sv_endpoint_catalog 置空即可 1 秒回退 CatalogFeedAdapter 本地种子模式；
  2) workers/bundle：通过 Cloudflare Versions / Rollback 一键回退至上一线上版本 BUNDLE-WORKER-010K，D1 新表与旧表互不破坏；PROMOTION_V2_LIVE="false" 可随时隔离外部 Promotion 绑定。
DRIVE_SYNCED: yes
SHA256: a662e36bcdb3b1f62fee0731ed7c70b451303a91374b397c1fbfae9f027ef82d
