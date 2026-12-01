# FINAL.md · 三端正式交付签发单（Tumbler VP 二轮转正 + Matcha NOTIFY 终止冻结）

ITEM: model-product/scene-products
SCOPE: assets/3d/products/sku_oil_coffee_tumbler/
SCOPE: assets/3d/products/sku_matcha_nut_crisps/
SCOPE: web/public/sv-driver/
SCOPE: links/LINKS.md
SCOPE: deferred/def-scene-slot3-sku-swap/
L4_REF: design/model-product/scene-products/L4/L4_scene_products_评审.md
DRIVE_SYNCED: yes
INCREMENT_ZIP: scene-tumbler-vp-final-and-matcha-notify-increment.zip
INCREMENT_SHA256: a28ef372f270438e89ae8153c5e5e3e5bc7c2fc32bacf964584468b26c581aea

## 一、三端交付对齐（协议 11 v1.0 & 协议 12 v1.0）
1. **GitHub PR 完整版**：分支 `ag/scene-tumbler-vp-final-and-matcha-notify`，含：
   - **新增/更新（Tumbler VP 转正）**：`assets/3d/products/sku_oil_coffee_tumbler/{prod_scene_tumbler_v01.glb,prod_scene_tumbler_v01_lod1.glb,prod_scene_tumbler_v01_lod2.glb,poster1600.png,MODEL_MANIFEST.json}`、`web/public/sv-driver/SVDriver.js`（三部位 Raycaster 触碰 + `HS_TUMB_02` 容量规格载荷 + `sv:scene:tumbler_lanyard_sway`）。
   - **冻结/降级（Matcha NOTIFY_scene_products_matcha_v01.md）**：`assets/3d/products/sku_matcha_nut_crisps/MODEL_MANIFEST.json` 标记 `DEPRECATED_DO_NOT_DEPLOY`（不上云 R2）；`links/LINKS.md` 中 `scene-products-matcha` 改标 `DEFERRED|def-scene-slot3-sku-swap`；新增 `deferred/def-scene-slot3-sku-swap/PROPOSAL.md`；`SVDriver.js` 保留通用底座、仅将 Matcha 预设与事件标为 `DEPRECATED_PENDING_SKU_SWAP`。
2. **Drive 完整备份版**：已同步至 `model-product/scene-products/antigravity/`（`DRIVE_SYNCED: yes`）。
3. **对话增量可上传包**：`scene-tumbler-vp-final-and-matcha-notify-increment.zip`（内置 `INCREMENT_MANIFEST.md` 标明全部增删改）。

## 二、作用域 `_trial/` 清理与门禁说明
- 作用域内 `_trial/` 路径数量 = `0`（已全部清理）。
- Tumbler VP 二轮：`L4_RESULT: PASS`（准予转正三端交付）。
- Matcha VP：`REJECTED_AND_TERMINATED`（按 `NOTIFY_scene_products_matcha_v01.md` NF-SP-01..04 冻结并终止开发，待用户新指令换品）。
