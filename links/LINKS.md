# 链接登记（见 docs/protocols/12 §5）
# 格式：LINK|<id>|<worker|model|page>|<target>|<LINKED|DEFERRED>|<defer_id 或 ->|<说明>
# 初始内容取自你上传的主题 theme.config.json 的当前设置（2026-11-29）
LINK|market|worker|https://space-vanta-market-festival.huzetao.workers.dev|LINKED|-|主题设置 sv_endpoint_market
LINK|shipping|worker|https://space-vanta-shipping-intelligence.huzetao.workers.dev|LINKED|-|主题设置 sv_endpoint_shipping
LINK|models-base|model|https://assets.spacevanta.com/m/bundle|LINKED|-|主题设置 sv_models_base
# 待你确认：主题设置里 sv_endpoint_bundle、sv_endpoint_mto 目前为空。若对应 worker 尚未开放，请按 DEFERRED 登记；若已开放，请告诉我地址。
