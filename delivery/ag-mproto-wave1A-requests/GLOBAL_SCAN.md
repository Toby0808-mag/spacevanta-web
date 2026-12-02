# 开工前全局资源与驱动层扫描记录（协议 04 §2A · 空间 1 Wave 1A 立项前置盘点）

GLOBAL_SCAN: DONE
FOUND: web/public/sv-dna/, web/public/sv-vendor/, web/components/sv-dna-head.html, web/components/sv-dna-body.html, web/public/sv-driver/, web/public/sv-cart/, web/public/sv-model/
NEW_GLOBAL: none

## 复用与后续施工计划边界（待 L5@v01 落盘并获批后在正式施工分支更新 NEW_GLOBAL）
- **完全复用不新建第二套**：
  - 3D 单文件舞台与动态基底渲染复用 `web/public/sv-driver/sv-glb-stage.js`、`sv-glb-stage.bundle.js`、`sv-driver-hub.js` 与 `web/public/sv-bundle/`（`BundleDriver.js`、`BundleScene3D.js`、`motherRig.js`、`glbMount.js`），不新建第二套驱动或舞台；
  - 统一货盘隔离区原处扩展 `web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js`、`catalog-bundle-seed.v1.json`、`schema.v1.json`（补齐单品级 `edible === false` `/en-ca/` 严筛、Pool 2 `low-GI coconut sugar` 副标题校准、`"tasting_sachet"` 枚举与第 6 格 `T3-A` 绑定）；
  - 模型资产原处更新 `assets/3d/ecosystem/ag/Child_Tray_B/mproto-base/`（5 套 `v1.1` + 新增 `SV_MPROTO_BASE_tasting_sachet.glb`）与 `assets/3d/products/bundle_B_mproto/`（6 款重塑 Hero：`P4-06/P4-04/P5-08/P5-04/P2-09/P5-02R`，其中 `P5-08` 同源蒸馏自仓库已有 `assets/3d/products/mto/SV_MTO_PROD_P508_v02.glb`），`Cold P2` WebP 同步落位 `assets/3d/products/bundle_B_mproto/cold/` 与 `web/public/bundle-mproto-cold/`；
  - 严禁触碰 `Child_Tray_B` 母盒几何、序列 B `L5@v02` 设计手稿、`checkout*`、`protected-data.json` 及线上 `workers/`。
- **当前分支变更说明**：本分支仅提交前置施工立项申请（`PROJECT`、`CFOPS`）、配额可视化估算与前置扫描记录，未修改任何 `web/`、`assets/3d/`、`workers/` 或 `design/` 文件。
