# Deferred Proposal · `def-bundle-wk-ext-fields-01`

- **ID**: `def-bundle-wk-ext-fields-01`
- **Link ID**: `bundle-wk-ext-fields`
- **L5 Reference**: `design/model-ecosystem/bundle/B/L5/v01/L5_bundle_B_v01_手册.md` §5
- **Status**: `DEFERRED`（严守后端零私改红线，新增字段须先提交 `requests/BACKEND/` 并获用户批准）

## 延后说明与当前承接方案
1. 后续若需在 `workers/bundle/` 返回结构中扩展 `labReportId`、`dietTags`、`engraveEligible`、`seasonSwapSku`、`glbKey` 等字段，必须另行提交 `requests/BACKEND/<id>.request.md` 经 Gemini 复核与用户批准后再施工，本轮绝对零触碰 `workers/`。
2. 开放前全部只读模型映射与非商业元数据由 `assets/3d/products/bundle_B_mproto/MODEL_MANIFEST.json` 与前端配置表无缝承接；价格/折扣/运费门槛始终由现有 `bundle` / `shipping-intelligence` Worker 实时注入。
