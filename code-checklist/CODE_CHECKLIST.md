# Antigravity 代码清单：全局/驱动层共用代码

PULLED_SHA: d61b1fc07741637eef7d89fd3a9319b7b4b26c10
UPDATED_AT: 2026-11-29 21:45
UPDATED_BY: ag/home-catalog-shelf-L5v01

规则：开工前 pull、完工后 submit，随 PR 提交。其他模板要调用本模板内部组件，请先读本清单，并用 `dep` 登记依赖。

## 1. 在途施工锁
<!-- LOCKS -->
LOCK|ag/hero-bridge-L5v03|web/public/hero-bridge/|8b15969b7f|2026-11-28 22:53|DONE
LOCK|ag/home-catalog-shelf-L5v01|web/public/sv-catalog-shelf/|d61b1fc077|2026-11-29 06:38|DONE
LOCK|ag/home-catalog-shelf-L5v01|web/public/sv-cart/|d61b1fc077|2026-11-29 06:38|DONE
LOCK|ag/home-catalog-shelf-L5v01|web/components/sv-cart/|d61b1fc077|2026-11-29 06:38|DONE
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
FILE|contracts/ENDPOINTS.md|822ccd211d5f|d61b1fc|L5@v01|ag
FILE|web/components/sv-agent-slot-g0/sv-agent-slot-g0.css|458a4006b52c|35c7726|L5@v01|ag
FILE|web/components/sv-agent-slot-g0/sv-agent-slot-g0.html|0b57150ecaad|35c7726|L5@v01|ag
FILE|web/components/sv-cart/sv-cart-quick-select.html|dba3904c55e0|8b9fe4c|L5@v01|ag
FILE|web/components/sv-dna-body.html|a6756e2a0374|d61b1fc|L5@v01|ag
FILE|web/components/sv-promote-portal/sv-promote-portal.css|110926c1c373|35c7726|L5@v01|ag
FILE|web/components/sv-promote-portal/sv-promote-portal.js|8cd5f631d5ca|35c7726|L5@v01|ag
FILE|web/components/sv-root-portal/sv-root-portal.css|f10dd6dcef05|35c7726|L5@v01|ag
FILE|web/components/sv-root-portal/sv-root-portal.js|8a7d748afe60|35c7726|L5@v01|ag
FILE|web/components/sv-seam/sv-seam.css|b6d0ecf843f0|35c7726|L5@v01|ag
FILE|web/i18n/en.json|be0d71b719b3|35c7726|L5@v01|ag
FILE|web/i18n/en.schema.json|0fc636c84028|d61b1fc|L5@v01|ag
FILE|web/i18n/id.schema.json|c97a0562400c|d61b1fc|L5@v01|ag
FILE|web/i18n/ja.schema.json|bbfc17ea436d|d61b1fc|L5@v01|ag
FILE|web/i18n/ms.schema.json|399603ac79f8|d61b1fc|L5@v01|ag
FILE|web/i18n/th.schema.json|9db3d3e59fd7|d61b1fc|L5@v01|ag
FILE|web/i18n/vi.schema.json|848cbf48da33|d61b1fc|L5@v01|ag
FILE|web/i18n/zh-hans-cn.schema.json|97244885cde3|d61b1fc|L5@v01|ag
FILE|web/i18n/zh-hant-tw.schema.json|c2865604c500|d61b1fc|L5@v01|ag
FILE|web/i18n/zh.json|66391bae333f|35c7726|L5@v01|ag
FILE|web/public/sv-bundle/BundleDriver.js|7ce5d366ef37|35c7726|L5@v01|ag
FILE|web/public/sv-bundle/BundleScene3D.js|1a07e6daf984|35c7726|L5@v01|ag
FILE|web/public/sv-bundle/PromoteController.js|8ecc85d4c382|35c7726|L5@v01|ag
FILE|web/public/sv-bundle/bundle-geometry.js|33d4e40e2b2a|35c7726|L5@v01|ag
FILE|web/public/sv-bundle/glbMount.js|c9e9f98b651f|35c7726|L5@v01|ag
FILE|web/public/sv-bundle/motherRig.js|24cb949622db|35c7726|L5@v01|ag
FILE|web/public/sv-cart/sv-cart.js|27845e5fc589|8b9fe4c|L5@v01|ag
FILE|web/public/sv-dna/dna.css|8cb6933c49a4|35c7726|L5@v01|ag
FILE|web/public/sv-dna/sv-core.js|fa4dd04cab53|d61b1fc|L5@v01|ag
FILE|web/public/sv-header/sv-logo-wordmark.svg|d6dbf130b208|35c7726|L5@v01|ag
FILE|web/public/sv-header/sv-scene-card-thumb.webp|8e2adc8be8af|35c7726|L5@v01|ag
FILE|web/public/sv-header/sv-season-icon.svg|48f4eadf6493|35c7726|L5@v01|ag
FILE|web/public/sv-header/sv-ui-icons.svg|2261c7a72861|35c7726|L5@v01|ag
FILE|web/public/sv-vendor/three/build/three.core.js|613e370f7663|35c7726|L5@v01|ag
FILE|web/public/sv-vendor/three/build/three.module.js|104f56145899|35c7726|L5@v01|ag
FILE|web/public/sv-vendor/three/examples/jsm/loaders/GLTFLoader.js|532ac726e120|35c7726|L5@v01|ag
FILE|web/public/sv-vendor/three/examples/jsm/utils/BufferGeometryUtils.js|7bda2a8ba836|35c7726|L5@v01|ag
FILE|web/public/sv-vendor/three/examples/jsm/utils/SkeletonUtils.js|b1632a703206|35c7726|L5@v01|ag
FILE|web/public/sv-vendor/three/package.json|87f2c99a8718|35c7726|L5@v01|ag
FILE|web/theme.config.json|1419ac9718b8|d61b1fc|L5@v01|ag
FILE|web/theme.schema.json|b948d12edd07|d61b1fc|L5@v01|ag
FILE|workers/README.md|849046099421|d61b1fc|L5@v01|ag
FILE|workers/REGISTRY.md|08f0824cb29f|d61b1fc|L5@v01|ag
FILE|workers/market-festival/BRIEF.md|f7994d1fd6e8|d61b1fc|L5@v01|ag
FILE|workers/mto-status/MAINTENANCE.md|dd03329ee996|d61b1fc|L5@v01|ag
<!-- /FILES -->

## 3. 变更记录
<!-- CHANGES -->
CHG|2026-11-29 06:44|ag/home-catalog-shelf-L5v01|L5@v01|A:web/components/sv-cart/sv-cart-quick-select.html A:web/public/sv-cart/sv-cart.js
CHG|2026-11-29 06:45|ag/home-catalog-shelf-L5v01|L5@v01|A:web/components/sv-cart/sv-cart-quick-select.html A:web/public/sv-cart/sv-cart.js
CHG|2026-11-29 07:48|ag/home-catalog-shelf-L5v01|L5@v01|A:web/components/sv-cart/sv-cart-quick-select.html A:web/public/sv-cart/sv-cart.js
CHG|2026-11-29 14:36|ag/home-catalog-shelf-L5v01|L5@v01|M:contracts/ENDPOINTS.md A:web/components/sv-cart/sv-cart-quick-select.html A:web/public/sv-cart/sv-cart.js M:workers/README.md M:workers/REGISTRY.md D:workers/bundle/src/index.js M:workers/market-festival/BRIEF.md D:workers/market-festival/src/index.js M:workers/mto-status/MAINTENANCE.md D:workers/mto-status/src/index.js D:workers/promotion/BRIEF.md D:workers/promotion/src/index.js D:workers/shipping-intelligence/src/index.js
CHG|2026-11-29 21:45|ag/home-catalog-shelf-L5v01|L5@v01|M:contracts/ENDPOINTS.md A:web/components/sv-cart/sv-cart-quick-select.html A:web/public/sv-cart/sv-cart.js M:workers/README.md M:workers/REGISTRY.md M:workers/market-festival/BRIEF.md M:workers/mto-status/MAINTENANCE.md
<!-- /CHANGES -->

## 4. 拉取记录
<!-- PULLS -->
PULL|ag/hero-bridge-L5v03|8b15969b7f|2026-11-28 22:53|无重叠
PULL|ag/home-catalog-shelf-L5v01|d61b1fc077|2026-11-29 06:38|无重叠
<!-- /PULLS -->

## 5. 依赖其他模板内部组件（DEP|被依赖模板|路径|被依赖方基线SHA|时间）
<!-- DEPS -->
<!-- /DEPS -->

## 6. 已保留的源实现（SRC|批次|分支|路径|修改前基线SHA|KEPT/HOLD；仅全局/驱动层）
<!-- SOURCES -->
SRC|20261129-143624_ag-home-catalog-shelf-L5v01|ag/home-catalog-shelf-L5v01|contracts/ENDPOINTS.md|feaccea420|HOLD
SRC|20261129-143624_ag-home-catalog-shelf-L5v01|ag/home-catalog-shelf-L5v01|workers/README.md|feaccea420|HOLD
SRC|20261129-143624_ag-home-catalog-shelf-L5v01|ag/home-catalog-shelf-L5v01|workers/REGISTRY.md|feaccea420|HOLD
SRC|20261129-143624_ag-home-catalog-shelf-L5v01|ag/home-catalog-shelf-L5v01|workers/bundle/src/index.js|feaccea420|HOLD
SRC|20261129-143624_ag-home-catalog-shelf-L5v01|ag/home-catalog-shelf-L5v01|workers/market-festival/BRIEF.md|feaccea420|HOLD
SRC|20261129-143624_ag-home-catalog-shelf-L5v01|ag/home-catalog-shelf-L5v01|workers/market-festival/src/index.js|feaccea420|HOLD
SRC|20261129-143624_ag-home-catalog-shelf-L5v01|ag/home-catalog-shelf-L5v01|workers/mto-status/MAINTENANCE.md|feaccea420|HOLD
SRC|20261129-143624_ag-home-catalog-shelf-L5v01|ag/home-catalog-shelf-L5v01|workers/mto-status/src/index.js|feaccea420|HOLD
SRC|20261129-143624_ag-home-catalog-shelf-L5v01|ag/home-catalog-shelf-L5v01|workers/promotion/BRIEF.md|feaccea420|HOLD
SRC|20261129-143624_ag-home-catalog-shelf-L5v01|ag/home-catalog-shelf-L5v01|workers/promotion/src/index.js|feaccea420|HOLD
SRC|20261129-143624_ag-home-catalog-shelf-L5v01|ag/home-catalog-shelf-L5v01|workers/shipping-intelligence/src/index.js|feaccea420|HOLD
SRC|20261129-214550_ag-home-catalog-shelf-L5v01|ag/home-catalog-shelf-L5v01|contracts/ENDPOINTS.md|feaccea420|HOLD
SRC|20261129-214550_ag-home-catalog-shelf-L5v01|ag/home-catalog-shelf-L5v01|workers/README.md|feaccea420|HOLD
SRC|20261129-214550_ag-home-catalog-shelf-L5v01|ag/home-catalog-shelf-L5v01|workers/REGISTRY.md|feaccea420|HOLD
SRC|20261129-214550_ag-home-catalog-shelf-L5v01|ag/home-catalog-shelf-L5v01|workers/market-festival/BRIEF.md|feaccea420|HOLD
SRC|20261129-214550_ag-home-catalog-shelf-L5v01|ag/home-catalog-shelf-L5v01|workers/mto-status/MAINTENANCE.md|feaccea420|HOLD
<!-- /SOURCES -->

## 7. 异常与人工备注
