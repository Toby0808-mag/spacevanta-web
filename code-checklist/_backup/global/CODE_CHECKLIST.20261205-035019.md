# Antigravity 代码清单：全局/驱动层共用代码

PULLED_SHA: fe170eaa9f015c4d997c20fb01bec66abffdfa97
UPDATED_AT: 2026-12-05 03:50
UPDATED_BY:

规则：开工前 pull、完工后 submit，随 PR 提交。其他模板要调用本模板内部组件，请先读本清单，并用 `dep` 登记依赖。

## 1. 在途施工锁
<!-- LOCKS -->
LOCK|ag/redo-base-v01|web/components/sv-cart/sv-cart-drawer.html|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/components/sv-dna-body.html|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/components/sv-dna-head.html|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/layout/theme.html|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-bundle/sv-bundle-float-shell.css|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-bundle/sv-bundle-p2-app.css|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-bundle/sv-bundle-p2-app.js|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-bundle/sv-bundle-pool06.css|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-bundle/sv-bundle-pool06.js|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-bundle/sv-bundle-unified-driver.bundle.js|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-bundle/sv-bundle-unified-driver.mjs|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-cart/sv-cart.css|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-cart/sv-cart.js|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-dna/dna.css|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-dna/dna.primitives.css|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-dna/dna.tokens.css|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-dna/sv-core.js|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-driver/catalog-adapter/catalog-bundle-seed.v1.json|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-driver/catalog-adapter/catalog-mto-seed.v1.json|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-driver/fx/REGISTRY.json|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-driver/fx/sv-fx-typo-r3.css|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-driver/layout/sv-layout.css|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-driver/sv-driver-hub.js|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-driver/sv-glb-stage.bundle.js|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-driver/sv-glb-stage.js|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-driver/sv-mto-float.css|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-header/sv-header.css|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-header/sv-header.js|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-header/sv-logo-transparent.svg|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-hero-bridge/sv-hero-bridge.js|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-home-core-showcase/sv-home-core-showcase.css|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-home-core-showcase/sv-home-core-showcase.js|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-home-bridge-lab.webp|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-home-bridge-packing.webp|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-home-bridge-pouches.webp|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-home-editorial.css|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-home-editorial.js|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-home-fusion-coffee.webp|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-home-fusion-morning.webp|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-home-fusion-savory.webp|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-home-hero.webp|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-pool-clean-snacks.webp|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-pool-custom-gifts.webp|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-mto-studio/sv-mto-studio.css|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-mto-studio/sv-mto-studio.js|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/public/sv-routine-fusion/sv-fusion-tray.js|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/sections/footer-group.json|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/sections/header-group.json|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/theme.config.json|fe170eaa9f|2026-12-05 03:50|ACTIVE
LOCK|ag/redo-base-v01|web/theme.schema.json|fe170eaa9f|2026-12-05 03:50|ACTIVE
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
<!-- /FILES -->

## 3. 变更记录
<!-- CHANGES -->
<!-- /CHANGES -->

## 4. 拉取记录
<!-- PULLS -->
PULL|ag/redo-base-v01|fe170eaa9f|2026-12-05 03:50|无重叠
<!-- /PULLS -->

## 5. 依赖其他模板内部组件（DEP|被依赖模板|路径|被依赖方基线SHA|时间）
<!-- DEPS -->
<!-- /DEPS -->

## 6. 已保留的源实现（SRC|批次|分支|路径|修改前基线SHA|KEPT/HOLD；仅全局/驱动层）
<!-- SOURCES -->
<!-- /SOURCES -->

## 7. 异常与人工备注
