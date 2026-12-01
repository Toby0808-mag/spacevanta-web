# DEFERRED: `def-scene-slot3-sku-swap`

- **来源**：`NOTIFY_scene_products_matcha_v01.md`（NF-SP-01 .. NF-SP-04）
- **原因**：`sku_matcha_nut_crisps`（`scene-matcha-rerun-v01`）经 L4 二轮复核正式判为 `REJECTED_AND_TERMINATED`（停止继续开发，等待更换新商品 `PENDING_SKU_REPLACEMENT`）。
- **防死链与过渡方案**：
  1. 原 `assets/3d/products/sku_matcha_nut_crisps/` 标记 `DEPRECATED_DO_NOT_DEPLOY`，不上传至生产 R2 桶 `sv-models`。
  2. `links/LINKS.md` 中 `scene-products-matcha` 由 `LINKED` 降级为 `DEFERRED`（`def-scene-slot3-sku-swap`），杜绝线上 404。
  3. Scene 屏 3 轻食槽位在新商品获批前仅走原生 Cold 2D 实拍静图卡片（S0：0 WebGL / 0 GLB）；Bundle 6 格选品池不挂载 Matcha `LOD2`。
  4. `web/public/sv-driver/SVDriver.js` 保留 `promote() / demote()`、Esc 归焦、60s 空闲 `dispose()`、3000ms 静默回退与 `BRAND_TERMS.json` 5 词保护底座，供后续新替换商品直接复用；未经用户新指令严禁自行挑选替代品建模。
