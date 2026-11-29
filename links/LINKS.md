# 链接登记（见 docs/protocols/12 §5）
# 格式：LINK|<id>|<worker|model|page>|<target>|<LINKED|DEFERRED>|<defer_id 或 ->|<说明>
# 来源：你的 Cloudflare 控制台（2026-11-29）。主题设置键与此处 id 的对应由 Antigravity 在施工时配置。
LINK|market-festival|worker|https://space-vanta-market-festival.huzetao.workers.dev|LINKED|-|对应主题设置 sv_endpoint_market
LINK|shipping-intelligence|worker|https://space-vanta-shipping-intelligence.huzetao.workers.dev|LINKED|-|对应主题设置 sv_endpoint_shipping
LINK|bundle|worker|https://space-vanta-bundle.huzetao.workers.dev|LINKED|-|主题设置 sv_endpoint_bundle 目前为空，需配置
LINK|mto-status|worker|https://space-vanta-mto-status.huzetao.workers.dev|LINKED|-|主题设置 sv_endpoint_mto 目前为空；是否指向 mto-status 待你确认
LINK|promotion|worker|https://space-vanta-promotion.huzetao.workers.dev|LINKED|-|主题设置里暂无对应键，需新增
LINK|mto-model|worker|-|DEFERRED|mto-model|未开放
LINK|catalog|worker|-|DEFERRED|catalog|未开放
LINK|models-base|model|https://assets.spacevanta.com/m/bundle|LINKED|-|R2 sv-models 自定义域；主题设置 sv_models_base
LINK|scene-products-tumbler|model|https://assets.spacevanta.com/m/scene-products/prod_scene_tumbler_v01.glb|LINKED|-|R2 sv-models 自定义域（L5@v02 Batch 1 满 r3，含 LOD0/1/2，详见 assets/3d/products/sku_oil_coffee_tumbler/MODEL_MANIFEST.json）
LINK|scene-products-choco|model|https://assets.spacevanta.com/m/scene-products/prod_scene_choco_v01.glb|LINKED|-|R2 sv-models 自定义域（L5@v02 Batch 2 弱 r3 + 全局驱动层 web/public/sv-driver/，含 LOD0/1/2，详见 assets/3d/products/sku_handmade_filled_choco/MODEL_MANIFEST.json）
LINK|theme-scene-caller|page|-|DEFERRED|theme-scene|L5@v02 方案 A 仅交付模型资产与全局驱动层，未开放的 theme/scene/ 调用端待后续专项页面模版立项获批后接入
