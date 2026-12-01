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
LINK|models-base|model|https://assets.spacevanta.com/assets/bundle|LINKED|-|R2 sv-models 自定义域（2026-11-30 实测 200 OK）；主题设置 sv_models_base
LINK|shelf-wk-season|worker|market-festival|LINKED|-|节日 E2 三令牌与 ?sv_season=off 熔断（3s 超时静默）
LINK|shelf-wk-catalog|worker|catalog|DEFERRED|def-shelf-wk-catalog-01|控制台未开放；开放前由 Shopline 原生集合与实时变体/Cart API 承接
LINK|shelf-pg-routes|page|route.collection_* / route.product_detail|DEFERRED|def-site-routes-01|待全站独立页完工后统一做全局链接配置

LINK|footer-wk-shipping|worker|shipping-intelligence|LINKED|-|市场配送规则与政策上下文（默认 hk，3s 超时静默降级）
LINK|footer-wk-mto-status|worker|mto-status|LINKED|-|MTO Request Status 入口服务对接
LINK|footer-wk-season|worker|market-festival|LINKED|-|可选顶边 1px 细线同步与 ?sv_season=off 熔断
LINK|footer-pg-routes|page|route.* (20条站内导航路由)|DEFERRED|def-site-routes-01|待全站独立页完工后统一做全局链接配置

LINK|hcs-wk-shipping|worker|shipping-intelligence|LINKED|-|已通过 SpaceVanta.api 对接（/markets 实测 200 OK）
LINK|hcs-wk-bundle|worker|bundle|LINKED|-|已通过 SpaceVanta.models.bundle 对接（/bundle/pool & /bundle/featured 实测 200 OK）
LINK|hcs-wk-mto-status|worker|mto-status|LINKED|-|已通过 SpaceVanta.models.mto 对接（实测 200 OK，首页批准前零价格）
LINK|hcs-wk-catalog|worker|catalog|DEFERRED|def-hcs-workers-01|未开放；当前走 Shopline 原生与 Schema 池
LINK|hcs-wk-mto-model|worker|mto-model|DEFERRED|def-hcs-workers-01|未开放且首页不展示 MTO 价格
LINK|hcs-wk-season|worker|market-festival|LINKED|-|已通过 SpaceVanta.api 对接（/market/active?market=hk 实测 200 OK）
LINK|hcs-drv-global|model|web/public/sv-driver/sv-driver-hub.js|LINKED|-|全局驱动总控已收拢 MTO / Bundle / Scene 沉睡与活跃模型直调
LINK|hcs-mdl-scene-props|model|https://assets.spacevanta.com/product/prod_scene_tumbler_v01.glb|LINKED|-|Scene 3 Batch 商品模型实测 200 OK
LINK|hcs-mdl-bundle-cold|model|https://assets.spacevanta.com/assets/bundle/SV_CHILD_COLD_P2/SV_CHILD_COLD_P2_01_v01.png|LINKED|-|Bundle 沉睡子模型 P2（0 WebGL）实测 200 OK
LINK|hcs-mdl-bundle-hot|model|https://assets.spacevanta.com/assets/bundle/child/lod0/Child_Tray.glb|LINKED|-|Bundle 活跃子模型（child/lod0/Child_Tray.glb）实测 200 OK
LINK|hcs-mdl-mto-cold|model|web/public/sv-mto-showcase/SV_CHILD_COLD_MTO_V1C_01.webp|LINKED|-|MTO 沉睡子模型（0 WebGL，Shopline CDN 静态资产）
LINK|hcs-mdl-mto-stage|model|https://assets.spacevanta.com/assets/mto/SV_MP_MTO_STAGE_V1C_v01.glb|LINKED|-|MTO 活跃子模型 V1-C 舞台（含 lod1/lod2 + MODEL_MANIFEST.json）实测 200 OK
LINK|hcs-pg-scene|page|{{ROUTE_SCENE_HUB}}|DEFERRED|def-hcs-routes-01|待全站模版跑完统一绑定路由
LINK|hcs-pg-bundle|page|{{ROUTE_BUNDLE_MASTER}}|DEFERRED|def-hcs-routes-01|待全站模版跑完统一绑定路由
LINK|hcs-pg-mto|page|{{ROUTE_MTO_MOTHER}}|DEFERRED|def-hcs-routes-01|待全站模版跑完统一绑定路由
LINK|hcs-pg-shipping|page|{{ROUTE_SHIPPING_POLICY}}|DEFERRED|def-hcs-routes-01|待全站模版跑完统一绑定路由
LINK|site-routes|page|-|DEFERRED|def-site-routes-01|站内固定路由表待统一开放；未开放前只保留安全占位，不伪造重定向
LINK|sv-seam-field|page|web/public/sv-driver/sv-seam-field.js|LINKED|-|Global SoftFX 1.0 driver (Layer A V-03 + Layer B Tidal Haptics)
