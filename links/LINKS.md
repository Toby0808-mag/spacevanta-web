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
LINK|L-CATALOG-01|worker|-|DEFERRED|catalog|Wave 1 占位接入（主题设置 sv_endpoint_catalog 预留，真实线上地址由 Codex 配置）；未链接或超时>3000ms 时静默降级至独立 SKU 占位图/4000K 冷态图（严禁假卡复图与白屏）
LINK|L-HANDOFF-01|page|/pages/bundles|LINKED|-|Home Fusion 与 Scene 页携带 ?scene=&preset=&from=home 参数直传 Bundle 工作台预填六格槽位
LINK|L-HANDOFF-02|page|/pages/routines|LINKED|-|Home 场景预告卡直链对应 Scene 独立页沉浸样板间
LINK|L-HANDOFF-03|page|/pages/made-to-order|LINKED|-|Home Custom Entry 带 ?track=express|bespoke 参数跳转 MTO 工艺工作室
LINK|models-base|model|https://assets.spacevanta.com/m/bundle|LINKED|-|R2 sv-models 自定义域（旧前缀 m/）；新前缀布局见 12 §3，迁移走 CFOPS
