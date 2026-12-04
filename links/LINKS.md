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
LINK|L-SHELL-01|worker|shipping-intelligence|LINKED|-|Cart Drawer SFX-2-FSP 免邮门槛与分市场 DDP 时效动态注入（超时或空值整行静默隐藏）
LINK|L-SHELL-02|worker|market-festival|LINKED|-|E2 季节皮肤色板读取（受 ?sv_season=off 与后台总闸控制）
LINK|L-SHELL-03|worker|promotion|LINKED|-|Cart Drawer $0 Privilege Bonus Tasting Slot 随箱试吃资格校验
