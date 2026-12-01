# Global Scan · `ag/bundle-B-L5v01`

GLOBAL_SCAN: DONE
FOUND: web/public/sv-dna/, web/public/sv-vendor/, web/components/sv-dna-head.html, web/components/sv-dna-body.html, web/public/sv-driver/, web/public/sv-cart/, web/public/sv-model/
NEW_GLOBAL: none

## 说明
- 开工前已扫描全站固定全局路径与 `web/public/sv-driver/sv-driver-hub.js`、`web/public/sv-bundle/` 既有驱动层。
- 复用既有 `web/public/sv-bundle/BundleDriver.js` 唯一单例驱动并删除 `bundle-geometry.js`（彻底收敛纯 `.glb` 薄壳，不新建第二套驱动或全局目录）。
- 仅在既有 `web/components/sv-dna-body.html` 与 `web/public/sv-driver/sv-driver-hub.js` 上原位升级序列 B `L5@v01` 路径并清零 `innerHTML`；固定全局路径下无新增文件（`NEW_GLOBAL: none`）。
