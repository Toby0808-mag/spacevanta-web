# GLOBAL_SCAN · ag/mproto-wave1C-v01（开工前全局资源与驱动层扫描 · 04 §2A）

GLOBAL_SCAN: DONE
FOUND: web/public/sv-dna/, web/public/sv-vendor/, web/components/sv-dna-head.html, web/components/sv-dna-body.html, web/public/sv-driver/, web/public/sv-cart/, web/public/sv-model/
NEW_GLOBAL: none

## 复用与零新增驱动说明
- 100% 复用宿主 `Child_Tray_B`（`L3r2-B · L5@v02`，零改动本体）与既有全局单文件 3D 舞台驱动 `web/public/sv-driver/sv-glb-stage.js`（及 `sv-glb-stage.bundle.js`），仅原处补齐 `hero_3d` 含 `MAT_AUTO_LABEL` 材质（`P5-06` / `P3-04`）的 1:1 盲插与 404 暖纸浅压印铭牌回退；
- 仅在 `web/public/sv-driver/catalog-adapter/catalog-bundle-seed.v1.json` 原处将 6 款 Wave 1C SKU（`P1-07 / P5-06 / P3-04 / P4-03 / P4-09 / P5-09`）升级为 `renderTier: "hero_3d"` 并绑定各自 `.glb` 与 `Cold P2` 键，严守 `/en-ca/` 16 款门控零漂移；
- 零新增 `SFX` ID、零改动 `web/public/sv-driver/fx/`、零触碰 `scene_bundle_hero_r3`（`RESERVED_SLOT_3`）、零触碰 `checkout*`（`Z0`）与 `protected-data.json`；6 张同源 `Cold P2` WebP 同步落位 `assets/3d/products/bundle_B_mproto/cold/` 与 `web/public/bundle-mproto-cold/`（非固定全局路径）。
