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
LINK|L-HOME-01|worker|shipping-intelligence|LINKED|-|首页首屏 Trust Strip 与免邮门槛动态注入（缺字段整行 hidden 隐藏）
LINK|L-HOME-02|worker|market-festival|LINKED|-|首页 E2 季节皮肤接缝/图标色板读取（受 ?sv_season=off 控制）
LINK|L-HOME-03|page|routines|LINKED|-|首页 home-hero 主 CTA 与 home-fusion 场景切换跳转至 /pages/routines/*
LINK|L-HOME-04|page|bundles|LINKED|-|首页 home-hero 次 CTA 与 home-fusion 换装按钮跳转至 /pages/bundles
LINK|L-BUNDLE-01|worker|bundle|LINKED|-|Bundle 5 池 45 SKU 选品与 5%/8%/10% Routine Saving 阶梯校验
LINK|L-BUNDLE-02|worker|shipping-intelligence|LINKED|-|右侧粘性托盘 SFX-2-FSP 免邮门槛与分市场 DDP 时效动态注入（超时整块 hidden 隐藏）
LINK|L-BUNDLE-03|model|sv-bundle|LINKED|-|复用既有 public/sv-bundle/ 3D 托盘驱动，按需切换加载并绑定 3000ms 硬超时静默回退静态暖纸海报
