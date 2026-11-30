# Antigravity 代码清单：全局/驱动层共用代码

<<<<<<< HEAD
PULLED_SHA: 892cacf021247b51f50512022a0e6e13ad1b7625
UPDATED_AT: 2026-11-28 03:34
UPDATED_BY: ag/global-header-L5v01-sline-fix
=======
PULLED_SHA: da6632c1585d5657f027058a28519be991eedc23
UPDATED_AT: 2026-11-29 22:24
UPDATED_BY: ag/home-catalog-shelf-L5v01
>>>>>>> origin/main

规则：开工前 pull、完工后 submit，随 PR 提交。其他模板要调用本模板内部组件，请先读本清单，并用 `dep` 登记依赖。

## 1. 在途施工锁
<!-- LOCKS -->
<<<<<<< HEAD
LOCK|ag/global-header-L5v01-sline-fix|web/public/sv-header/|892cacf021|2026-11-28 02:23|DONE
=======
LOCK|ag/hero-bridge-L5v03|web/public/hero-bridge/|8b15969b7f|2026-11-28 22:53|DONE
LOCK|ag/sv-dna-global-kit-L5v01|web/public/sv-dna/|feaccea420|2026-11-29 13:14|DONE
LOCK|ag/sv-dna-global-kit-L5v01|web/components/|feaccea420|2026-11-29 13:14|DONE
LOCK|ag/home-catalog-shelf-L5v01|web/public/sv-cart/|da6632c158|2026-11-29 22:24|DONE
LOCK|ag/home-catalog-shelf-L5v01|web/components/sv-cart/|da6632c158|2026-11-29 22:24|DONE
>>>>>>> origin/main
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
<<<<<<< HEAD
FILE|web/components/sv-root-portal/sv-root-portal.css|f10dd6dcef05|8e9c7b0|L5@v01|ag
FILE|web/components/sv-root-portal/sv-root-portal.js|8a7d748afe60|8e9c7b0|L5@v01|ag
FILE|web/components/sv-seam/sv-seam.css|117f7198e25e|8e9c7b0|L5@v01|ag
FILE|web/i18n/en.json|1664a26830f8|8e9c7b0|L5@v01|ag
FILE|web/i18n/zh.json|b2264475141e|8e9c7b0|L5@v01|ag
=======
FILE|contracts/ENDPOINTS.md|e014d7491779|feaccea|L5@v01|ag
FILE|web/components/sv-agent-slot-g0/sv-agent-slot-g0.css|458a4006b52c|f5ce0f2|L5@v01|ag
FILE|web/components/sv-agent-slot-g0/sv-agent-slot-g0.html|0b57150ecaad|f5ce0f2|L5@v01|ag
FILE|web/components/sv-cart/sv-cart-quick-select.html|dba3904c55e0|3c320f7|L5@v01|ag
FILE|web/components/sv-dna-body.html|9ca3a58c03b9|d2bee31|L5@v01|ag
FILE|web/components/sv-dna-head.html|7d0f0c299c56|d2bee31|L5@v01|ag
FILE|web/components/sv-promote-portal/sv-promote-portal.css|110926c1c373|f5ce0f2|L5@v01|ag
FILE|web/components/sv-promote-portal/sv-promote-portal.js|8cd5f631d5ca|f5ce0f2|L5@v01|ag
FILE|web/components/sv-root-portal/sv-root-portal.css|f10dd6dcef05|f5ce0f2|L5@v01|ag
FILE|web/components/sv-root-portal/sv-root-portal.js|8a7d748afe60|f5ce0f2|L5@v01|ag
FILE|web/components/sv-seam/sv-seam.css|b6d0ecf843f0|f5ce0f2|L5@v01|ag
FILE|web/i18n/en.json|be0d71b719b3|f5ce0f2|L5@v01|ag
FILE|web/i18n/en.schema.json|0fc636c84028|d61b1fc|L5@v01|ag
FILE|web/i18n/id.schema.json|c97a0562400c|d61b1fc|L5@v01|ag
FILE|web/i18n/ja.schema.json|bbfc17ea436d|d61b1fc|L5@v01|ag
FILE|web/i18n/ms.schema.json|399603ac79f8|d61b1fc|L5@v01|ag
FILE|web/i18n/th.schema.json|9db3d3e59fd7|d61b1fc|L5@v01|ag
FILE|web/i18n/vi.schema.json|848cbf48da33|d61b1fc|L5@v01|ag
FILE|web/i18n/zh-hans-cn.schema.json|97244885cde3|d61b1fc|L5@v01|ag
FILE|web/i18n/zh-hant-tw.schema.json|c2865604c500|d61b1fc|L5@v01|ag
FILE|web/i18n/zh.json|66391bae333f|f5ce0f2|L5@v01|ag
FILE|web/public/sv-bundle/BundleDriver.js|7ce5d366ef37|f5ce0f2|L5@v01|ag
FILE|web/public/sv-bundle/BundleScene3D.js|1a07e6daf984|f5ce0f2|L5@v01|ag
FILE|web/public/sv-bundle/PromoteController.js|8ecc85d4c382|f5ce0f2|L5@v01|ag
FILE|web/public/sv-bundle/bundle-geometry.js|33d4e40e2b2a|f5ce0f2|L5@v01|ag
FILE|web/public/sv-bundle/glbMount.js|c9e9f98b651f|f5ce0f2|L5@v01|ag
FILE|web/public/sv-bundle/motherRig.js|24cb949622db|f5ce0f2|L5@v01|ag
FILE|web/public/sv-cart/sv-cart.js|27845e5fc589|3c320f7|L5@v01|ag
FILE|web/public/sv-dna/dna.css|8cb6933c49a4|f5ce0f2|L5@v01|ag
FILE|web/public/sv-dna/dna.primitives.css|3e000bc0ebb7|833ada5|L5@v01|ag
FILE|web/public/sv-dna/dna.runtime.js|0ba1c1e72dda|d2bee31|L5@v01|ag
FILE|web/public/sv-dna/dna.tokens.css|c026f7b8eca4|d2bee31|L5@v01|ag
FILE|web/public/sv-dna/sv-core.js|fa4dd04cab53|d61b1fc|L5@v01|ag
FILE|web/public/sv-header/sv-logo-wordmark.svg|d6dbf130b208|f5ce0f2|L5@v01|ag
FILE|web/public/sv-header/sv-scene-card-thumb.webp|8e2adc8be8af|f5ce0f2|L5@v01|ag
FILE|web/public/sv-header/sv-season-icon.svg|48f4eadf6493|f5ce0f2|L5@v01|ag
FILE|web/public/sv-header/sv-ui-icons.svg|2261c7a72861|f5ce0f2|L5@v01|ag
FILE|web/public/sv-vendor/three/build/three.core.js|613e370f7663|f5ce0f2|L5@v01|ag
FILE|web/public/sv-vendor/three/build/three.module.js|104f56145899|f5ce0f2|L5@v01|ag
FILE|web/public/sv-vendor/three/examples/jsm/loaders/GLTFLoader.js|532ac726e120|f5ce0f2|L5@v01|ag
FILE|web/public/sv-vendor/three/examples/jsm/utils/BufferGeometryUtils.js|7bda2a8ba836|f5ce0f2|L5@v01|ag
FILE|web/public/sv-vendor/three/examples/jsm/utils/SkeletonUtils.js|b1632a703206|f5ce0f2|L5@v01|ag
FILE|web/public/sv-vendor/three/package.json|87f2c99a8718|f5ce0f2|L5@v01|ag
FILE|web/theme.config.json|1419ac9718b8|d61b1fc|L5@v01|ag
FILE|web/theme.schema.json|b948d12edd07|d61b1fc|L5@v01|ag
FILE|workers/README.md|bf0b4b12515e|feaccea|L5@v01|ag
FILE|workers/REGISTRY.md|4f841c06faad|feaccea|L5@v01|ag
FILE|workers/bundle/src/index.js|c3bbc5cf6f56|feaccea|L5@v01|ag
FILE|workers/market-festival/BRIEF.md|4cfa24096200|feaccea|L5@v01|ag
FILE|workers/market-festival/src/index.js|eafb48e6490e|feaccea|L5@v01|ag
FILE|workers/mto-status/MAINTENANCE.md|74fd9d85e5f1|feaccea|L5@v01|ag
FILE|workers/mto-status/src/index.js|e3de1a1fd3dc|feaccea|L5@v01|ag
FILE|workers/promotion/BRIEF.md|18ff8297ed62|feaccea|L5@v01|ag
FILE|workers/promotion/src/index.js|66bc5e29c89f|feaccea|L5@v01|ag
FILE|workers/shipping-intelligence/src/index.js|a4cd4208bfde|feaccea|L5@v01|ag
>>>>>>> origin/main
<!-- /FILES -->

## 3. 变更记录
<!-- CHANGES -->
<<<<<<< HEAD
CHG|2026-11-28 01:55|ag/global-header-L5v01-sline-fix|L5@v01|D:web/public/sv-header/sv-logo-wordmark.svg D:web/public/sv-header/sv-scene-card-thumb.webp D:web/public/sv-header/sv-season-icon.svg D:web/public/sv-header/sv-ui-icons.svg
CHG|2026-11-28 02:23|ag/global-header-L5v01-sline-fix|L5@v01|无文件变动
CHG|2026-11-28 02:28|ag/global-header-L5v01-sline-fix|L5@v01|无文件变动
CHG|2026-11-28 03:34|ag/global-header-L5v01-sline-fix|L5@v01|无文件变动
=======
CHG|2026-11-28 22:57|ag/hero-bridge-L5v03|L5@v03|无文件变动
CHG|2026-11-29 13:20|ag/sv-dna-global-kit-L5v01|L5@v01|M:web/components/sv-dna-body.html
CHG|2026-11-29 21:44|ag/sv-dna-global-kit-L5v01|L5@v01|M:web/components/sv-dna-body.html A:web/components/sv-dna-head.html A:web/public/sv-dna/dna.primitives.css A:web/public/sv-dna/dna.runtime.js A:web/public/sv-dna/dna.tokens.css
CHG|2026-11-29 22:24|ag/home-catalog-shelf-L5v01|L5@v01|A:web/components/sv-cart/sv-cart-quick-select.html A:web/public/sv-cart/sv-cart.js
>>>>>>> origin/main
<!-- /CHANGES -->

## 4. 拉取记录
<!-- PULLS -->
<<<<<<< HEAD
PULL|ag/global-header-L5v01-sline-fix|892cacf021|2026-11-28 01:52|无重叠
PULL|ag/global-header-L5v01-sline-fix|892cacf021|2026-11-28 02:23|无重叠
=======
PULL|ag/hero-bridge-L5v03|8b15969b7f|2026-11-28 22:53|无重叠
PULL|ag/sv-dna-global-kit-L5v01|feaccea420|2026-11-29 13:14|重叠2个文件
PULL|ag/home-catalog-shelf-L5v01|da6632c158|2026-11-29 22:24|无重叠
>>>>>>> origin/main
<!-- /PULLS -->

## 5. 依赖其他模板内部组件（DEP|被依赖模板|路径|被依赖方基线SHA|时间）
<!-- DEPS -->
<!-- /DEPS -->

## 6. 已保留的源实现（SRC|批次|分支|路径|修改前基线SHA|KEPT/HOLD；仅全局/驱动层）
<!-- SOURCES -->
<<<<<<< HEAD
SRC|20261128-015507_ag-global-header-L5v01-sline-fix|ag/global-header-L5v01-sline-fix|web/public/sv-header/sv-logo-wordmark.svg|892cacf021|KEPT
SRC|20261128-015507_ag-global-header-L5v01-sline-fix|ag/global-header-L5v01-sline-fix|web/public/sv-header/sv-scene-card-thumb.webp|892cacf021|KEPT
SRC|20261128-015507_ag-global-header-L5v01-sline-fix|ag/global-header-L5v01-sline-fix|web/public/sv-header/sv-season-icon.svg|892cacf021|KEPT
SRC|20261128-015507_ag-global-header-L5v01-sline-fix|ag/global-header-L5v01-sline-fix|web/public/sv-header/sv-ui-icons.svg|892cacf021|KEPT
=======
SRC|20261129-132006_ag-sv-dna-global-kit-L5v01|ag/sv-dna-global-kit-L5v01|web/components/sv-dna-body.html|feaccea420|KEPT
SRC|20261129-214446_ag-sv-dna-global-kit-L5v01|ag/sv-dna-global-kit-L5v01|web/components/sv-dna-body.html|feaccea420|KEPT
>>>>>>> origin/main
<!-- /SOURCES -->

## 7. 异常与人工备注
