# Global Scan · `ag/v1-models-and-catalog-requests`（模型精修升级与 Catalog 自动喂数专项施工申请前全局扫描）

GLOBAL_SCAN: DONE
FOUND: web/public/sv-dna/, web/public/sv-vendor/, web/components/sv-dna-head.html, web/components/sv-dna-body.html, web/public/sv-driver/, web/public/sv-cart/, web/public/sv-model/
NEW_GLOBAL: none

## 开工前全局资源与驱动层盘点结论（对齐协议 04 §2A / 12 / 14 / 17）
1. **已有全局驱动层底座（严禁新建平行驱动或拆分母子模型视觉）**：
   - `web/public/sv-driver/sv-driver-hub.js` + `SVDriver.js` + `BundleDriver.js` + `MtoGlobalDriver.js` + `sv-glb-stage.bundle.js` + `CatalogFeedAdapter.js`：统一承载 Scene（Tumbler / Choco）、Bundle（Series B `L3r2-B · L5@v02`）与 MTO（Series A `L3r2-A · L5@v02.1`）模型及冷态 2D 映射。
   - 后续获批施工时：
     - Tumbler / Choco P1+P2 直接原位重修对应 `.glb` 资产与悬浮补光参数，零改动外部挂载接口；
     - Bundle P1（冷态 2D 真实商品卡片映射）与 Bundle / MTO V1（统一空间升维悬浮态 + 权限分级 `single_pool` vs `cross_pool_plus_scene`）直接在既有 `sv-driver-hub.js` / `BundleDriver.js` / `MtoGlobalDriver.js` 与对应页面选择器层升级，100% 保持首页与独立页模型视觉和动效一致，仅区分开放权限；
     - `workers/catalog` Collection 半随机/定点商品输出与 `sv_endpoint_catalog` 转正严格待 `BACKEND` 与 `CFOPS` 获用户批准后按沙盒门禁施工（100% 不触碰 `workers/shipping-intelligence/*`、`protected-data.json` 与平台 Checkout）。
