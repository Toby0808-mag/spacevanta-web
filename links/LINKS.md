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
LINK|hcs-mdl-bundle-cold|model|web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_01.webp|LINKED|-|序列 B L5@v01 T1-A 3/4 等轴测沉睡子模型（0 WebGL / 0 GLB，CIEDE2000=0.05，Shopline CDN 静态资产）
LINK|hcs-mdl-bundle-hot|model|https://assets.spacevanta.com/assets/bundle/B/lod1/Child_Tray_B_lod1.glb|LINKED|-|序列 B L5@v01 活跃子模型（LOD1 降级档，与母模型 LOD0 同源单层零穿模，28/28 Khronos 0 Errors）
LINK|hcs-mdl-mto-cold|model|web/public/sv-model/mto/cold/SV_MTO_COLD_STAGE_v02.webp|LINKED|-|定型基准 L3r2-A (L5@v02) 同源 4000–4200K 沉睡子模型 RGBA WebP（0 WebGL / 0 GLB，保留 v01 历史封存件）
LINK|hcs-mdl-mto-stage|model|https://assets.spacevanta.com/sv-model/assets/mto/SV_MP_MTO_STAGE_V1C_v02.glb|LINKED|-|定型基准 L3r2-A (L5@v02) 活跃 1+4 独立方块主舞台（LOD0/1 r2 + LOD2 r1 -> Cold 2D 降级链，R2 双前缀兼容）
LINK|hcs-pg-scene|page|{{ROUTE_SCENE_HUB}}|DEFERRED|def-hcs-routes-01|待全站模版跑完统一绑定路由
LINK|hcs-pg-bundle|page|{{ROUTE_BUNDLE_MASTER}}|DEFERRED|def-hcs-routes-01|待全站模版跑完统一绑定路由
LINK|hcs-pg-mto|page|{{ROUTE_MTO_MOTHER}}|DEFERRED|def-hcs-routes-01|待全站模版跑完统一绑定路由
LINK|hcs-pg-shipping|page|{{ROUTE_SHIPPING_POLICY}}|DEFERRED|def-hcs-routes-01|待全站模版跑完统一绑定路由
LINK|site-routes|page|-|DEFERRED|def-site-routes-01|站内固定路由表待统一开放；未开放前只保留安全占位，不伪造重定向
LINK|sv-seam-field|page|web/public/sv-driver/sv-seam-field.js|LINKED|-|Global SoftFX 1.0 driver (Layer A V-03 + Layer B Tidal Haptics · 10 sections wired)
LINK|sc-wk-season|worker|market-festival|LINKED|-|Seasonal Capsule E2 令牌与 ?sv_season=off 熔断
LINK|pf-wk-shipping|worker|shipping-intelligence|LINKED|-|Privilege & FAQ 履约规则同步（3s 静默降级）
LINK|pdp-tpl-default|page|web/templates/product.json|LINKED|-|默认商品详情页模版 sv-global-pdp（旧占位已移除）
LINK|col-tpl-default|page|web/templates/collection.json|LINKED|-|默认商品集合页模版 sv-global-collection（旧占位已移除）
LINK|col-all-redirect|page|/collections/all|LINKED|-|collections_all.json (sv-collections-redirect) 禁用 /collections 总表并重定向至 /collections/all
LINK|cart-tpl-default|page|web/templates/cart.json|LINKED|-|默认购物车模版 sv-global-cart（零触碰 Checkout）
LINK|bundle-B-mother|model|https://assets.spacevanta.com/assets/bundle/Bundle_MOTHER.glb|LINKED|-|序列 B L5@v01 732 B 显式三锚点装配根（0 tris / 0 mats / 0 shadows）
LINK|bundle-B-tray-lod0|model|https://assets.spacevanta.com/assets/bundle/B/lod0/Child_Tray_B.glb|LINKED|-|序列 B L5@v01 唯一实体母模型（LOD0 1100 tris / 12 PBR / 0 烘焙假块）
LINK|bundle-B-mproto-24|model|https://assets.spacevanta.com/product/p1-01/SV_MPROTO_P1_01_lod2.glb|LINKED|-|序列 B L5@v01 24 款 1:1 轻量 M-Proto（MODEL_MANIFEST.json 全量登记，28/28 Khronos 0 Errors）
LINK|bundle-pg-routines|page|/{market}/pages/routines/*|DEFERRED|def-bundle-pg-routines-01|L5@v01 §5：Scene 交融独立路由待全站页面开放后统一绑定
LINK|bundle-pg-lab-reports|page|/{market}/pages/quality-lab-reports|DEFERRED|def-bundle-pg-lab-reports-01|L5@v01 §5：CNAS/ISO 17025 质检报告独立页待开放，当前由 G-0 只读条与抽屉承接
LINK|bundle-pg-privilege-bonus|page|/{market}/pages/privilege-bonus|DEFERRED|def-bundle-pg-privilege-bonus-01|L5@v01 §5：Privilege 试吃增益说明页待开放，当前由第 6 格 T3-A/T3-B 动态槽承接
LINK|bundle-wk-ext-fields|worker|bundle|DEFERRED|def-bundle-wk-ext-fields-01|L5@v01 §5：若需在 workers/bundle/ 新增 labReportId/dietTags/engraveEligible/seasonSwapSku/glbKey 须先走 requests/BACKEND/ 批准；开放前由前端配置与 MODEL_MANIFEST.json 承接
LINK|trust-wk-shipping|worker|shipping-intelligence|LINKED|-|Trust Hub & Policy Care Doc 市场 DDP/免运门槛只读注入（3s 超时静默）
LINK|trust-wk-bundle|worker|bundle|LINKED|-|只读注入合箱免运门槛与阶梯口径 {{THRESHOLD}}，严禁写死金额
LINK|trust-wk-mto-status|worker|mto-status|LINKED|-|只读链接 MTO 进度与批准报价前零扣款口径
LINK|trust-pg-routes|page|route.home / route.collection_all / route.trust_hub / route.shipping_policy / route.shipping_by_market / route.return_policy / route.order_tracking / route.payment_security / route.customer_care / route.mto_status / route.bundle / route.privacy_policy / route.terms_of_service|DEFERRED|def-site-routes-01|待全站独立页上线统一绑定真实路由表，未绑期走 2.5s 幂等轻回执
LINK|trust-doc-reports|page|lab-reports-manifest|DEFERRED|def-trust-reports-01|CNAS/PONY 正式扫描件就绪前走离线结构化占位抽屉（含编号、英文参考说明与 Message us 索取原件）
LINK|trust-social-media|page|social-cold-2d-stills|DEFERRED|def-trust-social-01|4 格自托管 Cold 2D 包材/覆标实拍图源就绪前走标准化离线占位图，0 第三方社媒 SDK
LINK|fusion-md-l3r2b|model|https://assets.spacevanta.com/assets/bundle/B/lod0/Child_Tray_B.glb|LINKED|-|sv-fusion-tray 已对齐序列 B L5@v01（Cold 默认 T1-A WebP；Hot 直调 SpaceVanta.models.bundle.mountHot -> Child_Tray_B.glb，3s 自动回退 Cold）
LINK|fusion-wk-shipping|worker|shipping-intelligence|LINKED|-|只读注入 Edge DDP Passport，3000ms 超时静默折叠
LINK|fusion-wk-bundle|worker|bundle|LINKED|-|只读校验 5 Pool 45 SKU、T1..T4 阶梯与 crossPoolLimit=2
LINK|fusion-wk-catalog|worker|catalog|DEFERRED|def-fusion-wk-catalog-01|动态价格与库存开放前由 Shopline Storefront 原生对象与 public/sv-cart/ 承接
LINK|fusion-pg-routes|page|route.routines / route.bundles / route.quality_lab_reports / route.mto / route.cart|DEFERRED|def-site-routes-01|全站路由表统一绑定前保持参数化透传 /{market}/
LINK|catalog-feed-adapter|worker|catalog|DEFERRED|catalog-feed|L3r2-B & L3r2-A 统一过渡货盘隔离区 web/public/sv-driver/catalog-adapter/（Bundle 45 SKU 动态盲插 + MTO 双轨三级换槽与反倾销门控），提案见 deferred/catalog-feed/PROPOSAL.md
LINK|bundle-B-v02-tray|model|https://assets.spacevanta.com/assets/bundle/B/lod0/Child_Tray_B.glb|LINKED|-|定型基准 L3r2-B (L5@v02) 唯一母模型（LOD0/1 r2 + LOD2 r1，五阶拉丝+折纸徽标+01-06压印+SVFX_seam_seal，39/39 Khronos 0 Errors）
LINK|bundle-B-v02-mproto-30|model|https://assets.spacevanta.com/product/p1-05r/SV_MPROTO_P1_05R_lod2.glb|LINKED|-|定型基准 L3r2-B (L5@v02) Tier-1 主推精雕轨 30 款 Hero 3D M-Proto（r1，含 6 款合规汰换/引流主推款）
LINK|bundle-B-v02-auto-base-5|model|https://assets.spacevanta.com/assets/bundle/B/mproto-base/SV_MPROTO_BASE_pouch.glb|LINKED|-|定型基准 L3r2-B (L5@v02) Tier-2 自动生成轨 5 款参数化基底 .glb（r1，pouch/stick_box/tin_jar/craft_box/flat_case，<=8KB/<=120tris/MAT_AUTO_LABEL）
LINK|bundle-B-v02-sfx3-profile|model|web/public/sv-driver/fx/model/profiles/bundle-tray-b.json|LINKED|-|定型基准 L3r2-B (L5@v02) SFX-3 外置特效配置与总注册表 web/public/sv-driver/fx/REGISTRY.json（r2，绑 LOD0/1/2 SHA256 与 C2 六开关）
LINK|mto-A-mother|model|https://assets.spacevanta.com/sv-model/assets/mto/SV_MOTHER_MTO_v01.glb|LINKED|-|定型基准 L3r2-A (L5@v02) 冻结装配母根（r1，0 tris / 0 mats / 0 shadows，R2 规范键与根映射键双写）
LINK|mto-A-stage-v02|model|https://assets.spacevanta.com/sv-model/assets/mto/SV_MP_MTO_STAGE_V1C_v02.glb|LINKED|-|定型基准 L3r2-A (L5@v02) 1+4 主舞台（LOD0/1 r2 + LOD2 r1，20/20 Khronos 0 Errors）
LINK|mto-A-prod-pool-v02|model|https://assets.spacevanta.com/sv-model/product/mto/SV_MTO_PROD_P505_v02.glb|LINKED|-|定型基准 L3r2-A (L5@v02) 5 款专属代表作子模型池（LOD0/1 r2 + LOD2 r1，P505/P508/P504/CABINET/CONSOLE，bbox.min.y === 0.0000m）
LINK|mto-A-proxy-pedestal|model|https://assets.spacevanta.com/sv-model/product/mto/SV_MTO_PROXY_PEDESTAL.glb|LINKED|-|定型基准 L3r2-A (L5@v02) 通用检定样块兜底基底（r1，7.46 KB <= 10 KB，MAT_MTO_SPECIMEN + 三锚点）
LINK|mto-A-cold-v02|model|web/public/sv-model/mto/cold/SV_MTO_COLD_STAGE_v02.webp|LINKED|-|定型基准 L3r2-A (L5@v02) 全套 7 张 4000–4200K 离线烘焙无白边 RGBA WebP（borderAlphaMax=0, DeltaE<=0.13）
LINK|mto-A-sfx3-profile|model|web/public/sv-driver/fx/model/profiles/mto-stage-v1c.json|LINKED|-|定型基准 L3r2-A (L5@v02) SFX-3 外置特效配置（svfx-mto-stage-v1c · r2，归一至唯一主运行时 sv-fx-model.js，登记入 fx/REGISTRY.json）
LINK|mto-A-wk-mto-status|worker|mto-status|LINKED|-|L3r2-A 全生命周期端点直连（/request /status /mine /confirm /more /reopen /decline /cancel；workers/mto-status 零改动；hold_hours 动态渲染）
LINK|mto-A-wk-shipping|worker|shipping-intelligence|LINKED|-|L3r2-A 只读市场配送规则与 DDP 税则上下文（3s 超时静默）
LINK|mto-A-wk-catalog|worker|catalog|DEFERRED|catalog|L3r2-A 过渡由统一 web/public/sv-driver/catalog-adapter/（SpaceVanta.catalog.query）承接，后续开放 catalog Worker 后一键换源
LINK|mto-A-wk-mto-model|worker|mto-model|DEFERRED|mto-model|保持 deferred/mto-model/PROPOSAL.md 冻结原状，未经用户 DEFERRED_APPROVAL.md 严禁调用或施工
LINK|mto-A-tpl-studio|page|web/templates/page.mto.json|LINKED|-|L3r2-A 一核三段主轴模版（sv-mto-studio：板块 1->2->3 强关联、三级动态槽位、Z1 零阻断提单）
LINK|mto-A-scene01-corner|page|web/sections/sv-scene-routine/sv-scene-routine.html|LINKED|-|L3r2-A Scene 01 底部 Complete the Corner 冷态 2D 嵌入卡（SpaceVanta.models.mto.mountCornerCard，0 WebGL 直达 /pages/mto）
LINK|hero-r3-tumbler-v01|model|https://assets.spacevanta.com/sv-model/product/p4-01/prod_scene_tumbler_v01.glb|LINKED|-|Wave 1B (L5@v01) 重度 r3 门面随行杯（P4-01，1=A 油画浮雕法线+清漆，零假刻度，clip_lid_peek，HS_TUMBLER_01..06，S0 冷图 web/public/sv-model/posters/prod_scene_tumbler_v01_s0.webp）
LINK|hero-r3-choco-v01|model|https://assets.spacevanta.com/sv-model/product/p5-02r/prod_scene_choco_v01.glb|LINKED|-|Wave 1B (L5@v01) 重度 r3 门面巧礼盒（P5-02R/P5-02，12 颗独立水密 mesh_choco_01..12，clip_box_slide，HS_CHOCO_01..16，食物区 0.0% 蓝光，S0 冷图 web/public/sv-model/posters/prod_scene_choco_v01_s0.webp）
LINK|hero-r3-sfx3-profiles|model|web/public/sv-driver/fx/model/profiles/prod-scene-choco-v01.json|LINKED|-|Wave 1B (L5@v01) SFX-3 外置光棚预设与配置（sv-fx-model.js v1.2.0 唯一主驱 + 4800K/4000K 预设 + 预留第 3 槽位 scene-bundle-hero-r3.slot.json，登记入 fx/REGISTRY.json）
LINK|hero-r3-tumbler-v1-optical|model|web/public/sv-driver/fx/model/presets/optical-inner-gauge-ab-fusion.json|LINKED|-|Wave 1B V1 随行杯 A/B 双方向融合光学内胆刻度预设（sv-fx-model.js v1.3.0 createOpticalScaleFusion + 150/250/350/450 ml 内壁微雕刻度环，4800K 外壁 + 4000K 内胆 0.0% 蓝光）




