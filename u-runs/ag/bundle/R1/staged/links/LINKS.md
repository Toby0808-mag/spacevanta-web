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
LINK|bundle-worker-data|worker|bundle|LINKED|-|U1-bundle-R1 D9：endpoints 键 bundle → https://space-vanta-bundle.huzetao.workers.dev（GET / 200，p50≈44ms）；Bundle Mother/Hot/Cold 6 格商品经 SpaceVanta.api.get('bundle', …) 只读拉取驱动 bay_1..6；业务路由（pool/assigned-pool/cold-cards）实测 404，待正式 endpoints.json（CR-bundle-U1R1-D9-endpoints）；3s 超时/5xx/畸形响应静默回退 V-P5；CORS 仅放行 https://spacevanta.com
LINK|bundle-models-child-tray|model|https://assets.spacevanta.com/m/bundle/child/lod0/Child_Tray.glb|LINKED|-|U1-bundle-R1 D4：R2 sv-models 自定义域实测 200，但内容为旧版（46,416B，sha 833cbc4d…）≠ 主干 L5@v02（154,996B）；lod1/lod2、9 款 SKU 与 Bundle_MOTHER 共 30 个键 404，待用户按 MODEL_MANIFEST.json 上传（协议 11 §6）；禁 r2.dev
