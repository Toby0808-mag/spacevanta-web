# 开工前全局资源与驱动层扫描记录（协议 04 §2A · 空间 1 Wave 1A L5@v01）

GLOBAL_SCAN: DONE
FOUND: web/public/sv-dna/, web/public/sv-vendor/, web/components/sv-dna-head.html, web/components/sv-dna-body.html, web/public/sv-driver/, web/public/sv-cart/, web/public/sv-model/
NEW_GLOBAL: none

## 复用与原处扩展说明（零第二套驱动）
- 完全复用既有全局单文件 3D 舞台引擎 `web/public/sv-driver/sv-glb-stage.js`（及 `sv-glb-stage.bundle.js`）与 `web/public/sv-driver/sv-driver-hub.js`，仅原处新增 `"tasting_sachet"` 基底映射、居中 1:1 `MAT_AUTO_LABEL` 留白防畸变合成与 `PRIVILEGE TASTING · 1 PC` 压印兜底铭牌；
- 完全复用既有 `web/public/sv-driver/catalog-adapter/`（`CatalogFeedAdapter.js`、`catalog-bundle-seed.v1.json`、`schema.v1.json`）与 `web/public/sv-routine-fusion/sv-routine-draft.js`，原处升级 `/en-ca/` 单品级 `edible === false && (pool_4 || pool_5)` 精确 16 SKU 门控、对齐 Pool 2 `low-GI coconut sugar` 文案与第 6 格 `tasting_sachet` 契约；
- 6 套基底与 6 款 Hero `.glb` 原处落位 `assets/3d/ecosystem/ag/Child_Tray_B/mproto-base/` 与 `assets/3d/products/bundle_B_mproto/`，7 张同源 `Cold P2` WebP 同步落位 `assets/3d/products/bundle_B_mproto/cold/` 与 `web/public/bundle-mproto-cold/`（非固定全局路径），未创建任何第二套平行驱动目录。
