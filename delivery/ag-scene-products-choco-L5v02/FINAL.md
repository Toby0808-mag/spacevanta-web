# FINAL.md · 三端正式交付签发单（`L5@v02` · 方案 A · Batch 2：`prod_scene_choco_v01` 弱 `r3` + 全局驱动层 `web/public/sv-driver/`）

ITEM: model-product/scene-products
SCOPE: assets/3d/products/sku_handmade_filled_choco/
SCOPE: web/public/sv-driver/
SCOPE: links/LINKS.md
SCOPE: deferred/theme-scene/
L4_REF: design/model-product/scene-products/L4/L4_scene_products_评审.md
DRIVE_SYNCED: yes
INCREMENT_ZIP: scene-products-choco-L5v02-increment.zip
INCREMENT_SHA256: f32ed9b5c5d36d542f0b68c3809a2ae791c7ab55baa4830329eb242b5cbb77b4

## 一、三端交付对齐（协议 11 v1.0 & 协议 12 v1.0）
1. **GitHub PR 完整版**：分支 `ag/scene-products-choco-L5v02`（PR #16，标题含 `L5@v02`），含 `assets/3d/products/sku_handmade_filled_choco/`（3 级自包含 `.glb` + `MODEL_MANIFEST.json` + `asset.json` + `manifest.json` + `poster1600.png` + `SHA256SUMS`）、全局驱动层 `web/public/sv-driver/`、`links/LINKS.md`、`deferred/theme-scene/PROPOSAL.md` 与 `verify/ag/VERIFY_scene_products.md`。
2. **Drive 完整备份版**：`model-product/scene-products/antigravity/`（含 `sku_handmade_filled_choco/` + `textures_2k_backup/` + `sv-driver/` + `renders/choco_01..08.png` + `VERIFY_scene_products.md` + `delivery/FINAL_ag-scene-products-choco-L5v02.md` + `delivery/scene-products-choco-L5v02-increment.zip`）。
3. **对话增量可上传包**：`scene-products-choco-L5v02-increment.zip`（新增 13 / 替换 1 / 删除 0，内置 `INCREMENT_MANIFEST.md`）。

## 二、作用域 `_trial/` 清理与 L4 门禁说明
- 作用域内 `_trial/` 路径数量 = `0`（已全部清理）。
- L4 复核结论：`L4_RESULT: PASS`（2026-11-29 用户确认通过；待 `design` 分支同步最新 `design/model-product/scene-products/L4/L4_scene_products_评审.md` 至主干后，`scripts/delivery_final.py check` 即全绿合入）。
