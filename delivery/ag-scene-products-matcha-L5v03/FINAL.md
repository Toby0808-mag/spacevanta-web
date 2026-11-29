# FINAL.md · 三端正式交付签发单（`L5@v03` · 方案 A · Batch 3：`prod_scene_matcha_v01` 弱 `r2` + `SVDriver.promote()` 联调 · Scene 三主角全量收官）

ITEM: model-product/scene-products
SCOPE: assets/3d/products/sku_matcha_nut_crisps/
SCOPE: web/public/sv-driver/
SCOPE: links/LINKS.md
SCOPE: deferred/theme-scene/
L4_REF: design/model-product/scene-products/L4/L4_scene_products_评审.md
DRIVE_SYNCED: yes
INCREMENT_ZIP: scene-products-matcha-L5v03-increment.zip
INCREMENT_SHA256: fc80892ff6c27aac0c62ad8a9fd49af17938d8ec4925ad596b41171d4019019a

## 一、三端交付对齐（协议 11 v1.0 & 协议 12 v1.0）
1. **GitHub PR 完整版**：分支 `ag/scene-products-matcha-L5v03`（PR #22，标题注 `L5@v03`），含 `assets/3d/products/sku_matcha_nut_crisps/`（3 级自包含 `.glb` + `MODEL_MANIFEST.json` + `asset.json` + `manifest.json` + `poster1600.png` + `SHA256SUMS`）、联调后的全局驱动层 `web/public/sv-driver/`、`links/LINKS.md`、`deferred/theme-scene/PROPOSAL.md` 与 `verify/ag/VERIFY_scene_products.md`。
2. **Drive 完整备份版**：`model-product/scene-products/antigravity/`（含 `sku_matcha_nut_crisps/` + `textures_2k_backup/` + 更新版 `sv-driver/SVDriver.js` + `renders/matcha_01..08.png` + `VERIFY_scene_products.md` + `delivery/FINAL_ag-scene-products-matcha-L5v03.md` + `delivery/scene-products-matcha-L5v03-increment.zip`）。
3. **对话增量可上传包**：`scene-products-matcha-L5v03-increment.zip`（新增 13 / 替换 1 / 删除 0，内置 `INCREMENT_MANIFEST.md`）。

## 二、作用域 `_trial/` 清理与全量收官说明
- 作用域内 `_trial/` 路径数量 = `0`（已全部清理）。
- L4 复核结论：`L4_RESULT: PASS`（2026-11-30 用户确认通过；待 `design` 分支同步最新 `design/model-product/scene-products/L4/L4_scene_products_评审.md` 至主干过 `scripts/delivery_final.py check` 后，Batch 1 / 2 / 3 全部合入主干）。
- *非阻塞备忘*：背面营养表占位文案 `"1 mini pack (5.5g)"` 留待后续运营通过 `mat_matcha_pack_2k` 替换正式厂印稿时微调为 `"1 bite (5.5g)"`。
