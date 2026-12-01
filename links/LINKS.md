# 链接登记（见 docs/protocols/12 §5）
# 格式：LINK|<id>|<worker|model|page>|<target>|<LINKED|DEFERRED>|<defer_id 或 ->|<说明>
# 来源：你的 Cloudflare 控制台（2026-11-29）。主题设置键与此处 id 的对应由 Antigravity 在施工时配置。
LINK|market-festival|worker|https://space-vanta-market-festival.huzetao.workers.dev|LINKED|-|对外名 Season；对应主题设置 sv_endpoint_market；开发阶段
LINK|shipping-intelligence|worker|https://space-vanta-shipping-intelligence.huzetao.workers.dev|LINKED|-|对应主题设置 sv_endpoint_shipping
LINK|bundle|worker|https://space-vanta-bundle.huzetao.workers.dev|LINKED|-|主题设置 sv_endpoint_bundle（v3.4 已配置）
LINK|mto-status|worker|https://space-vanta-mto-status.huzetao.workers.dev|LINKED|-|主题设置 sv_endpoint_mto（v3.4 已配置）；与 mto-model 的服务绑定已建，未开发
LINK|promotion|worker|https://space-vanta-promotion.huzetao.workers.dev|LINKED|-|对外名 Privilege；前台正式入口是 App Proxy /apps/privilege/*；阻塞：无法 open 点击抽奖
LINK|mto-model|worker|-|DEFERRED|mto-model|未开放；mto-status 已预绑 MTO_MODEL，未使用；是否必要待你确认
LINK|catalog|worker|-|DEFERRED|catalog|未开放；有草稿源码；目标=商品识别与归属的单一来源
LINK|models-base|model|https://assets.spacevanta.com/m/bundle|LINKED|-|R2 sv-models 自定义域（旧前缀 m/）；新前缀布局见 12 §3，迁移走 CFOPS
LINK|scene-products-tumbler|model|https://assets.spacevanta.com/m/scene-products/prod_scene_tumbler_v01.glb|LINKED|-|R2 sv-models 自定义域（VP 二轮 L4 PASS 转正 · 满 r3 + MISSWISS + 三部位触碰 + target_r2_key_v35）
LINK|scene-products-choco|model|https://assets.spacevanta.com/m/scene-products/prod_scene_choco_v01.glb|LINKED|-|R2 sv-models 自定义域（L5@v02 Batch 2 弱 r3 + 全局驱动层，已获 L4 PASS）
LINK|scene-products-matcha|model|-|DEFERRED|def-scene-slot3-sku-swap|NOTIFY_scene_products_matcha_v01.md 正式打回终止开发（NF-SP-02）；R2 不上云，Scene 槽位 3 走 Cold 2D 静图兜底，待换新商品
LINK|theme-scene-caller|page|-|DEFERRED|theme-scene|L5@v03 方案 A 仅交付模型资产与全局驱动层，未开放的 theme/scene/ 调用端待后续专项页面模版立项获批后接入
