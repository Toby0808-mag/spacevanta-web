# 链接登记（见 docs/protocols/12 §5 · U1-mto-R1 D4-R 对齐版）
# 格式：LINK|<id>|<kind: worker|model|page>|<target>|<LINKED|DEFERRED>|<defer_id 或 ->|<说明>
LINK|market-festival|worker|https://space-vanta-market-festival.huzetao.workers.dev|LINKED|-|对应主题设置 sv_endpoint_market（实机探针 HTTP 200）
LINK|shipping-intelligence|worker|https://space-vanta-shipping-intelligence.huzetao.workers.dev|LINKED|-|对应主题设置 sv_endpoint_shipping（实机探针 HTTP 200）
LINK|bundle|worker|https://space-vanta-bundle.huzetao.workers.dev|LINKED|-|对应主题设置 sv_endpoint_bundle（实机探针 HTTP 200）
LINK|mto-status|worker|https://space-vanta-mto-status.huzetao.workers.dev|LINKED|-|对接 MTO-WORKER-014 真实路由（/mto/status, /mto/request, /mto/confirm, /mto/decline, /mto/reopen, /mto/mine, /health）
LINK|promotion|worker|https://space-vanta-promotion.huzetao.workers.dev|LINKED|-|促销计算 Worker
LINK|mto-model|worker|-|DEFERRED|mto-model-worker|延后态（仅保留 PROPOSAL.md，未获 DEFERRED_APPROVAL.md 前禁止在 workers/mto/ 施工）
LINK|catalog|worker|-|DEFERRED|catalog|未开放
LINK|models-base|model|https://assets.spacevanta.com/sv-model/assets/mto|LINKED|-|R2 自定义域（协议 12 §3 生态前缀 sv-model/assets/mto/ + 商品前缀 sv-model/product/<商品>/；迁移完成前保留旧 m/）
