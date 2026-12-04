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
LINK|L-PDP-01|worker|shipping-intelligence|LINKED|-|POOL-02 PDP Edge DDP Passport 动态关税与时效查询（3000ms 超时静默隐藏）
LINK|L-PDP-02|page|/pages/quality-lab-reports|LINKED|-|POOL-02 PDP Lab-Verified 质检报告抽屉直连公开档案库
LINK|L-PDP-03|page|/pages/routines|LINKED|-|POOL-02 PDP 底部 Featured in These Routines & Bundles 导流 Scene
LINK|L-PDP-04|page|/pages/bundles|LINKED|-|POOL-02 PDP 静奢 Bundle 引导与底部配组导流
LINK|L-COL-01|page|/pages/bundles|LINKED|-|POOL-03 Collection 顶部 3–6 件组盒阶梯省钱引导条
LINK|L-COL-02|worker|bundle|LINKED|-|POOL-03 Collection 套组档位文案只读同步（3000ms 超时静默兜底）
LINK|L-CART-01|worker|shipping-intelligence|LINKED|-|POOL-04 Cart Page SFX-2-FSP 折前免邮进度与 US Air Co-Pay 实时测算（超时静默隐藏）
LINK|L-CART-02|worker|promotion|LINKED|-|POOL-04 Cart Page $0 Privilege Bonus Tasting Slot 资格校验（超时/CA 静默隐藏）
LINK|L-CART-03|worker|bundle|LINKED|-|POOL-04 Cart Page 套组 5%/8%/10% 阶梯折扣核验与导流
