# 开工前全局资源扫描登记（协议 04 §2A · ag/workers-catalog-bundle-v02）

GLOBAL_SCAN: DONE
FOUND: web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js, web/public/sv-driver/catalog-adapter/schema.v1.json, web/public/sv-driver/sv-driver-hub.js, web/public/sv-dna/sv-core.js, web/components/sv-dna-body.html, web/theme.schema.json, web/theme.config.json
NEW_GLOBAL: none

## 说明
- 本分支未在任何固定全局路径下新增新文件，仅在现有主题设置文件（`web/theme.schema.json`、`web/theme.config.json`、`web/components/sv-dna-body.html`、`web/i18n/*.schema.json`）中追加 `sv_endpoint_catalog` 占位配置（默认空串）；
- `CatalogFeedAdapter.js` 与 `schema.v1.json` 保持零改动，并通过 `V-WK-12` 验证与 `workers/catalog` 1:1 兼容切流。
