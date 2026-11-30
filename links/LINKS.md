# 链接登记（见 docs/protocols/12 §5）
# 格式：LINK|<id>|<worker|model|page>|<target>|<LINKED|DEFERRED>|<defer_id 或 ->|<说明>
# 来源：你的 Cloudflare 控制台（2026-11-29）。主题设置键与此处 id 的对应由 Antigravity 在施工时配置。
LINK|market-festival|worker|https://space-vanta-market-festival.huzetao.workers.dev|LINKED|-|对外名 Season；对应主题设置 sv_endpoint_market；开发阶段
LINK|shipping-intelligence|worker|https://space-vanta-shipping-intelligence.huzetao.workers.dev|LINKED|-|对应主题设置 sv_endpoint_shipping
LINK|bundle|worker|https://space-vanta-bundle.huzetao.workers.dev|LINKED|-|主题设置 sv_endpoint_bundle 目前为空，需配置
LINK|mto-status|worker|https://space-vanta-mto-status.huzetao.workers.dev|LINKED|-|主题设置 sv_endpoint_mto 目前为空；是否指向 mto-status 待你确认
LINK|promotion|worker|https://space-vanta-promotion.huzetao.workers.dev|LINKED|-|主题设置里暂无对应键，需新增
LINK|mto-model|worker|-|DEFERRED|mto-model|未开放
LINK|catalog|worker|-|DEFERRED|catalog|未开放
LINK|models-base|model|https://assets.spacevanta.com/m/bundle|LINKED|-|R2 sv-models 自定义域；主题设置 sv_models_base
LINK|shelf-wk-season|worker|market-festival|LINKED|-|节日 E2 三令牌与 ?sv_season=off 熔断（3s 超时静默）
LINK|shelf-wk-catalog|worker|catalog|DEFERRED|def-shelf-wk-catalog-01|控制台未开放；开放前由 Shopline 原生集合与实时变体/Cart API 承接
LINK|shelf-pg-routes|page|route.collection_* / route.product_detail|DEFERRED|def-site-routes-01|待全站独立页完工后统一做全局链接配置

LINK|footer-wk-shipping|worker|shipping-intelligence|LINKED|-|市场配送规则与政策上下文（默认 hk，3s 超时静默降级）
LINK|footer-wk-mto-status|worker|mto-status|LINKED|-|MTO Request Status 入口服务对接
LINK|footer-wk-season|worker|market-festival|LINKED|-|可选顶边 1px 细线同步与 ?sv_season=off 熔断
LINK|footer-pg-routes|page|route.* (20条站内导航路由)|DEFERRED|def-site-routes-01|待全站独立页完工后统一做全局链接配置

LINK|hcs-wk-shipping|worker|shipping-intelligence|DEFERRED|def-hcs-workers-01|延至首页全模版跑完后统一连接（默认市场 hk，3s 超时静默）
LINK|hcs-wk-bundle|worker|bundle|DEFERRED|def-hcs-workers-01|延至首页全模版跑完后统一连接（独立指派池）
LINK|hcs-wk-mto-status|worker|mto-status|DEFERRED|def-hcs-workers-01|延至首页全模版跑完后统一连接（首页批准前零价格）
LINK|hcs-wk-catalog|worker|catalog|DEFERRED|def-hcs-workers-01|未开放；延至全局配置，当前走 Schema 静态时刻池
LINK|hcs-wk-mto-model|worker|mto-model|DEFERRED|def-hcs-workers-01|未开放且首页不展示 MTO 价格
LINK|hcs-wk-season|worker|market-festival|DEFERRED|def-hcs-season-01|Season 连接延至首页全模版跑完后统一配置，常规态 delta=0
LINK|hcs-drv-global|model|web/public/sv-driver/|DEFERRED|def-hcs-models-sim-01|全局驱动层调用先在 deferred 沙箱跑模拟轮，不动既有 public/sv-bundle/
LINK|hcs-mdl-scene-props|model|m/scene/props-placeholder.glb|DEFERRED|def-hcs-models-sim-01|Scene 商品 3D 占位先跑模拟轮，正式模型到位后切 LINKED
LINK|hcs-mdl-bundle-cold|model|m/bundle/bundle-child-cold-p2|DEFERRED|def-hcs-models-sim-01|Bundle 沉睡子模型 P2（0 WebGL）模拟轮接入
LINK|hcs-mdl-bundle-hot|model|m/bundle/bundle-child-hot.glb|DEFERRED|def-hcs-models-sim-01|Bundle 活跃子模型（6-Bay + 亮色 SV 顶盖）模拟轮接入
LINK|hcs-mdl-mto-cold|model|m/mto/mto-child-cold-01map|DEFERRED|def-hcs-models-sim-01|MTO 沉睡子模型 01map（0 WebGL）模拟轮接入
LINK|hcs-mdl-mto-block|model|m/mto/mto-child-block.glb|DEFERRED|def-hcs-models-sim-01|MTO 活跃子模型 Mode A1（碎块方体 + 4 卫星）模拟轮接入
LINK|hcs-mdl-mto-prism|model|m/mto/mto-child-prism.glb|DEFERRED|def-hcs-models-sim-01|MTO 活跃子模型 Mode A2（三层拆解棱体）模拟轮接入
LINK|hcs-pg-scene|page|{{ROUTE_SCENE_HUB}}|DEFERRED|def-hcs-routes-01|待全站模版跑完统一绑定路由
LINK|hcs-pg-bundle|page|{{ROUTE_BUNDLE_MASTER}}|DEFERRED|def-hcs-routes-01|待全站模版跑完统一绑定路由
LINK|hcs-pg-mto|page|{{ROUTE_MTO_MOTHER}}|DEFERRED|def-hcs-routes-01|待全站模版跑完统一绑定路由
LINK|hcs-pg-shipping|page|{{ROUTE_SHIPPING_POLICY}}|DEFERRED|def-hcs-routes-01|待全站模版跑完统一绑定路由
LINK|site-routes|page|-|DEFERRED|def-site-routes-01|站内固定路由表待统一开放；未开放前只保留安全占位，不伪造重定向

# global-pdp (L5@v01 · 2026-11-30)
LINK|pdp-wk-shipping|worker|shipping-intelligence|LINKED|-|只读注入 TS-3 {{DUTY}} / {{LEADTIME}} / {{CURRENCY_SETTLE_NOTE}}，默认市场 hk，3-4s 超时折叠动态行
LINK|pdp-wk-bundle|worker|bundle|LINKED|-|只读注入 TS-3 {{THRESHOLD}} 与次级入口 Bundle 轻卡 {{BUNDLE_TIER_TAG}}
LINK|pdp-wk-season|worker|market-festival|LINKED|-|只读注入 {{SEASON_TAG}} / {{ORDER_BY}} 与 E2 三令牌（兼容标准 6 位色值与 rgb），受 ?sv_season=off 熔断，严禁节日食物
LINK|pdp-wk-mto-status|worker|mto-status|LINKED|-|只读辅助次级入口 MTO 零预扣承诺态（批准报价前零价格）
LINK|pdp-md-submodels|model|sv-model/bundle|DEFERRED|def-pdp-submodels-01|PDP 内恒锁 COLD 16:9 沉睡线框槽位(0 GLB / Hot=0)，点击透传 wake_submodel 交目标业务页唤醒
LINK|pdp-wk-catalog|worker|catalog|DEFERRED|def-pdp-wk-catalog-01|未开放；开放前单品价格/原厂/变体与快选由 Shopline Storefront 原生对象与 public/sv-cart/ 实时接口承接
LINK|pdp-pg-routes|page|route.*|DEFERRED|def-site-routes-01|待全站独立页模版完工后统一绑定真实路由表
