# 开工前全局资源与驱动层扫描记录（协议 04 §2A · L5@v02 立项前置盘点）

GLOBAL_SCAN: DONE
FOUND: web/public/sv-dna/, web/public/sv-vendor/, web/components/sv-dna-head.html, web/components/sv-dna-body.html, web/public/sv-driver/, web/public/sv-cart/
NEW_GLOBAL: none

## 复用与后续施工计划边界（待获批后在正式施工分支更新 NEW_GLOBAL）
- **完全复用不新建第二套**：
  - 单文件 3D 舞台引擎复用 `web/public/sv-driver/sv-glb-stage.js` + `sv-glb-stage.bundle.js` 及 `sv-driver-hub.js`（`SpaceVanta.models.bundle`）；
  - 跨页草稿总线复用并扩展 `web/public/sv-bundle/BundleDriver.js` 与 `web/public/sv-routine-fusion/sv-routine-draft.js`（`localStorage['sv_routine_draft_v1']`）；
  - 加购幂等复用 `web/public/sv-cart/sv-cart.js`（`SVCart.addBatch`）；API 并发去重与 SWR 缓存复用 `web/public/sv-dna/sv-core.js`。
- **获批后将在固定全局路径 `web/public/sv-driver/` 下合法新增（届时在施工分支 `GLOBAL_SCAN.md` 逐项列出）**：
  - 模块 1 专开过渡区：`web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js`、`catalog-bundle-seed.v1.json`、`schema.v1.json`；
  - 模块 4 `SFX-3` 全局模型特效：`web/public/sv-driver/fx/REGISTRY.json`、`web/public/sv-driver/fx/model/sv-fx-model.js`、`web/public/sv-driver/fx/model/profiles/bundle-tray-b.json`。
