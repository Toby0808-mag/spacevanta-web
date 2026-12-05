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
LINK|L-SCN-01|page|/pages/bundles|LINKED|-|POOL-07 Scene 决策条带已选参数跳转 Bundle 局部换装（crossPoolLimit=2）
LINK|L-SCN-02|page|/pages/quality-lab-reports|LINKED|-|POOL-07 What's Inside 双态覆标抽屉直连公开质检档案库
LINK|L-SCN-03|page|/pages/made-to-order|LINKED|-|POOL-07 底部 Complete the Corner 跨层级导流 POOL-08 Heavy-MTO
LINK|L-MTO-01|page|/pages/bundles|LINKED|-|POOL-08 Track A 7-Day Express Custom 轻定制入常规 Bundle 合箱
LINK|L-MTO-02|page|/pages/mto-status|LINKED|-|POOL-08 Track B Bespoke Space MTO 进度与报价状态查询页
LINK|L-MTO-03|page|/pages/quality-lab-reports|LINKED|-|POOL-08 材质与合规安全报告直连
LINK|L-PRV-01|page|/pages/bundles|LINKED|-|POOL-09 Privilege 预选 $0 试吃小样携带参数直通 Bundle 配箱
LINK|L-PRV-02|page|/pages/routines|LINKED|-|POOL-09 Privilege 底部双出口导流 POOL-07 Scene 套装
