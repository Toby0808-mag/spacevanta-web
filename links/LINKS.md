# 链接登记（见 docs/protocols/12 §5 · U1-mto-R1 正式交付 + Bundle/商品模型路径迁移对齐版）
# 格式：LINK|<id>|<kind: worker|model|page>|<target>|<LINKED|DEFERRED>|<defer_id 或 ->|<说明>
LINK|market-festival|worker|https://space-vanta-market-festival.huzetao.workers.dev|LINKED|-|对应主题设置 sv_endpoint_market（实机探针 HTTP 200）
LINK|shipping-intelligence|worker|https://space-vanta-shipping-intelligence.huzetao.workers.dev|LINKED|-|对应主题设置 sv_endpoint_shipping（实机探针 HTTP 200）
LINK|bundle|worker|https://space-vanta-bundle.huzetao.workers.dev|LINKED|-|对应主题设置 sv_endpoint_bundle（实机探针 HTTP 200）
LINK|mto-status|worker|https://space-vanta-mto-status.huzetao.workers.dev|LINKED|-|对接 MTO-WORKER-014 真实路由（/mto/status, /mto/request, /mto/confirm, /mto/decline, /mto/reopen, /mto/mine, /health）
LINK|promotion|worker|https://space-vanta-promotion.huzetao.workers.dev|LINKED|-|促销计算 Worker
LINK|mto-model|worker|-|DEFERRED|mto-model-worker|延后态（仅保留 deferred/mto-model-worker/PROPOSAL.md，未获 DEFERRED_APPROVAL.md 前禁止在 workers/mto/ 施工）
LINK|catalog|worker|-|DEFERRED|catalog|未开放
LINK|models-base|model|https://assets.spacevanta.com/sv-model/assets/mto|LINKED|-|MTO 生态模型 R2 前缀（协议 12 §3；迁移完成前保留旧 m/）
LINK|bundle-models-base|model|https://assets.spacevanta.com/sv-model/assets/bundle|LINKED|-|Bundle 生态模型 R2 新前缀（协议 12 §3 正式迁移）
LINK|product-models-base|model|https://assets.spacevanta.com/sv-model/product|LINKED|-|商品模型 R2 新前缀（mto-sku-01..05 + sv-mp-sku-01..09）
