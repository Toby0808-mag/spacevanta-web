# Antigravity 代码清单：全局/驱动层共用代码

PULLED_SHA: fe170eaa9f015c4d997c20fb01bec66abffdfa97
UPDATED_AT: 2026-12-05 03:50
UPDATED_BY: ag/redo-base-v01

规则：开工前 pull、完工后 submit，随 PR 提交。其他模板要调用本模板内部组件，请先读本清单，并用 `dep` 登记依赖。

## 1. 在途施工锁
<!-- LOCKS -->
LOCK|ag/redo-base-v01|web/components/sv-cart/sv-cart-drawer.html|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/components/sv-dna-body.html|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/components/sv-dna-head.html|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/layout/theme.html|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-bundle/sv-bundle-float-shell.css|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-bundle/sv-bundle-p2-app.css|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-bundle/sv-bundle-p2-app.js|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-bundle/sv-bundle-pool06.css|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-bundle/sv-bundle-pool06.js|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-bundle/sv-bundle-unified-driver.bundle.js|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-bundle/sv-bundle-unified-driver.mjs|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-cart/sv-cart.css|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-cart/sv-cart.js|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-dna/dna.css|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-dna/dna.primitives.css|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-dna/dna.tokens.css|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-dna/sv-core.js|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-driver/catalog-adapter/catalog-bundle-seed.v1.json|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-driver/catalog-adapter/catalog-mto-seed.v1.json|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-driver/fx/REGISTRY.json|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-driver/fx/sv-fx-typo-r3.css|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-driver/layout/sv-layout.css|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-driver/sv-driver-hub.js|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-driver/sv-glb-stage.bundle.js|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-driver/sv-glb-stage.js|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-driver/sv-mto-float.css|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-header/sv-header.css|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-header/sv-header.js|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-header/sv-logo-transparent.svg|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-hero-bridge/sv-hero-bridge.js|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-home-core-showcase/sv-home-core-showcase.css|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-home-core-showcase/sv-home-core-showcase.js|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-home-bridge-lab.webp|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-home-bridge-packing.webp|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-home-bridge-pouches.webp|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-home-editorial.css|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-home-editorial.js|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-home-fusion-coffee.webp|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-home-fusion-morning.webp|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-home-fusion-savory.webp|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-home-hero.webp|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-pool-clean-snacks.webp|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-home/sv-pool-custom-gifts.webp|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-mto-studio/sv-mto-studio.css|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-mto-studio/sv-mto-studio.js|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/public/sv-routine-fusion/sv-fusion-tray.js|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/sections/footer-group.json|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/sections/header-group.json|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/theme.config.json|fe170eaa9f|2026-12-05 03:50|DONE
LOCK|ag/redo-base-v01|web/theme.schema.json|fe170eaa9f|2026-12-05 03:50|DONE
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
FILE|contracts/ENDPOINTS.md|e014d7491779|4427640|REDO-BASE-v01|cx
FILE|web/components/sv-cart/sv-cart-drawer.html|59c88837d9ed|04ca6a2|REDO-BASE-v01|ag
FILE|web/components/sv-dna-body.html|62b0a6ebf377|24aad72|REDO-BASE-v01|ag
FILE|web/components/sv-dna-head.html|75476db548cf|04ca6a2|REDO-BASE-v01|ag
FILE|web/i18n/en.schema.json|0fc636c84028|24aad72|REDO-BASE-v01|ag
FILE|web/i18n/id.schema.json|c97a0562400c|24aad72|REDO-BASE-v01|ag
FILE|web/i18n/ja.schema.json|bbfc17ea436d|24aad72|REDO-BASE-v01|ag
FILE|web/i18n/ms.schema.json|399603ac79f8|24aad72|REDO-BASE-v01|ag
FILE|web/i18n/th.schema.json|9db3d3e59fd7|24aad72|REDO-BASE-v01|ag
FILE|web/i18n/vi.schema.json|848cbf48da33|24aad72|REDO-BASE-v01|ag
FILE|web/i18n/zh-hans-cn.schema.json|97244885cde3|24aad72|REDO-BASE-v01|ag
FILE|web/i18n/zh-hant-tw.schema.json|c2865604c500|24aad72|REDO-BASE-v01|ag
FILE|web/layout/theme.html|839ec62571a3|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-bundle/sv-bundle-float-shell.css|d4395b6ec2b8|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-bundle/sv-bundle-p2-app.css|8902bb4b8ebc|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-bundle/sv-bundle-p2-app.js|0d2ce5bd88f0|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-bundle/sv-bundle-pool06.css|a5ae52d1a3ee|-|REDO-BASE-v01|ag
FILE|web/public/sv-bundle/sv-bundle-pool06.js|fc690c2de6cd|-|REDO-BASE-v01|ag
FILE|web/public/sv-bundle/sv-bundle-unified-driver.bundle.js|e7c7b7a3efbc|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-bundle/sv-bundle-unified-driver.mjs|12629a7afda9|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-cart/sv-cart.css|e22e246f07bb|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-cart/sv-cart.js|6fbdfc47ffd3|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-dna/dna.css|a4c293a7d32c|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-dna/dna.primitives.css|287a5139163d|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-dna/dna.tokens.css|181d608cbfd3|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-dna/sv-core.js|ecf7834da98f|24aad72|REDO-BASE-v01|ag
FILE|web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js|84c5c5bbfc73|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-driver/catalog-adapter/catalog-bundle-seed.v1.json|f4c5c50e31fa|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-driver/catalog-adapter/catalog-mto-seed.v1.json|0bf4ddfab5db|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-driver/fx/REGISTRY.json|d6f5fab43681|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-driver/fx/sv-fx-typo-r3.css|5119cbc3a9e6|-|REDO-BASE-v01|ag
FILE|web/public/sv-driver/layout/sv-layout.css|c4378e3b7ae4|-|REDO-BASE-v01|ag
FILE|web/public/sv-driver/sv-driver-hub.js|4b6f6cbfa385|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-driver/sv-glb-stage.bundle.js|d46a9cccc328|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-driver/sv-glb-stage.js|f473fa40af66|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-driver/sv-mto-float.css|81bd81268184|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-header/sv-header.css|161846c9e97e|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-header/sv-header.js|991d14d26314|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-header/sv-logo-transparent.svg|7a004a6cd6ae|-|REDO-BASE-v01|ag
FILE|web/public/sv-hero-bridge/sv-hero-bridge.js|81702e5b5b16|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-home-core-showcase/sv-home-core-showcase.css|d1fb946dbfdc|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-home-core-showcase/sv-home-core-showcase.js|0bf1b2f2183f|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-home/sv-home-bridge-lab.webp|96275e2a3892|-|REDO-BASE-v01|ag
FILE|web/public/sv-home/sv-home-bridge-packing.webp|9dc977ddcf7f|-|REDO-BASE-v01|ag
FILE|web/public/sv-home/sv-home-bridge-pouches.webp|99f4d6baf96a|-|REDO-BASE-v01|ag
FILE|web/public/sv-home/sv-home-editorial.css|666b72758c06|-|REDO-BASE-v01|ag
FILE|web/public/sv-home/sv-home-editorial.js|351ec98e89fc|-|REDO-BASE-v01|ag
FILE|web/public/sv-home/sv-home-fusion-coffee.webp|798f18a8d697|-|REDO-BASE-v01|ag
FILE|web/public/sv-home/sv-home-fusion-morning.webp|88fdb9b2cf36|-|REDO-BASE-v01|ag
FILE|web/public/sv-home/sv-home-fusion-savory.webp|6a68eca5e777|-|REDO-BASE-v01|ag
FILE|web/public/sv-home/sv-home-hero.webp|819803e4185b|-|REDO-BASE-v01|ag
FILE|web/public/sv-home/sv-pool-clean-snacks.webp|3fee60df1521|-|REDO-BASE-v01|ag
FILE|web/public/sv-home/sv-pool-custom-gifts.webp|24113733f4e7|-|REDO-BASE-v01|ag
FILE|web/public/sv-mto-studio/sv-mto-studio.css|2233b9aac9e2|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-mto-studio/sv-mto-studio.js|7956610e663e|04ca6a2|REDO-BASE-v01|ag
FILE|web/public/sv-routine-fusion/sv-fusion-tray.js|78cebac94de7|04ca6a2|REDO-BASE-v01|ag
FILE|web/sections/footer-group.json|9d30b3ddb86e|04ca6a2|REDO-BASE-v01|ag
FILE|web/sections/header-group.json|007f74a9885e|04ca6a2|REDO-BASE-v01|ag
FILE|web/theme.config.json|3e13dd4d03eb|24aad72|REDO-BASE-v01|ag
FILE|web/theme.schema.json|dd9f2e1c61c7|24aad72|REDO-BASE-v01|ag
FILE|workers/README.md|bf0b4b12515e|24aad72|REDO-BASE-v01|cx
FILE|workers/REGISTRY.md|57ab5428a8c2|24aad72|REDO-BASE-v01|cx
FILE|workers/bundle/src/index.js|c3bbc5cf6f56|24aad72|REDO-BASE-v01|cx
FILE|workers/index.js|5cdca308a2ae|b1a93cc|REDO-BASE-v01|cx
FILE|workers/market-festival/BRIEF.md|4cfa24096200|24aad72|REDO-BASE-v01|cx
FILE|workers/market-festival/src/index.js|eafb48e6490e|24aad72|REDO-BASE-v01|cx
FILE|workers/mto-status/MAINTENANCE.md|74fd9d85e5f1|24aad72|REDO-BASE-v01|cx
FILE|workers/mto-status/src/index.js|e3de1a1fd3dc|24aad72|REDO-BASE-v01|cx
FILE|workers/promotion/BRIEF.md|18ff8297ed62|24aad72|REDO-BASE-v01|cx
FILE|workers/promotion/src/index.js|66bc5e29c89f|24aad72|REDO-BASE-v01|cx
FILE|workers/shipping-intelligence/src/index.js|a4cd4208bfde|24aad72|REDO-BASE-v01|cx
<!-- /FILES -->

## 3. 变更记录
<!-- CHANGES -->
CHG|2026-12-05 03:50|ag/redo-base-v01|REDO-BASE-v01|M:web/components/sv-dna-body.html M:web/public/sv-dna/sv-core.js M:web/theme.config.json M:web/theme.schema.json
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
SRC|20261205-035019_ag-redo-base-v01|ag/redo-base-v01|web/components/sv-dna-body.html|fe170eaa9f|KEPT
SRC|20261205-035019_ag-redo-base-v01|ag/redo-base-v01|web/public/sv-dna/sv-core.js|fe170eaa9f|KEPT
SRC|20261205-035019_ag-redo-base-v01|ag/redo-base-v01|web/theme.config.json|fe170eaa9f|KEPT
SRC|20261205-035019_ag-redo-base-v01|ag/redo-base-v01|web/theme.schema.json|fe170eaa9f|KEPT
<!-- /SOURCES -->

## 7. 异常与人工备注
