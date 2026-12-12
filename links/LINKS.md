# 链接登记（见 docs/protocols/12 §5）
# 格式：LINK|<id>|<worker|model|page>|<target>|<LINKED|DEFERRED>|<defer_id 或 ->|<说明>
# 来源：Cloudflare 控制台与 Stage 4-B 实网切流配置单（2026-12-09）。
LINK|bundle|worker|https://space-vanta-bundle.huzetao.workers.dev|LINKED|-|Stage 4-B Bundle pool/offer/ship-classes live endpoint (bundle-r004)；对应主题设置 sv_endpoint_bundle
LINK|shipping-intelligence|worker|https://space-vanta-shipping-intelligence.huzetao.workers.dev|LINKED|-|Stage 4-B Shipping quote live endpoint (001H-R47.1-AIR-ONLY-GUIDANCE-PRIORITY)；对应主题设置 sv_endpoint_shipping
LINK|market-festival|worker|https://space-vanta-market-festival.huzetao.workers.dev|LINKED|-|对外名 Season；白名单已预开放，Stage 4-B sv_endpoint_market 暂置空待专项联调
LINK|mto-status|worker|https://space-vanta-mto-status.huzetao.workers.dev|LINKED|-|Order Tracking v2.1 · sv_endpoint_mto_status · POST /api/order-tracking/lookup and GET /mto/status · preview slot empty until v2 cutover
LINK|promotion|worker|https://space-vanta-promotion.huzetao.workers.dev|LINKED|-|Stage 4-B Privilege v2 3-source mechanisms live endpoint (promotion-r200-privilege-v2; legacy /api/promotion/proxy/draw retired HTTP 410 LOTTERY_RETIRED_V2)
LINK|mto-model|worker|-|DEFERRED|mto-model|未开放；保持 DEFERRED 空槽占位
LINK|catalog|worker|-|DEFERRED|catalog|内部服务绑定（由 bundle 经 CATALOG 绑定直读 D1），非前台浏览器直连；sv_endpoint_catalog 保持空值
LINK|models-base|model|https://assets.spacevanta.com/m/bundle|LINKED|-|R2 sv-models 自定义域；Stage 4-B 3D 模型继续保持本地占位不切远端 R2 glb
