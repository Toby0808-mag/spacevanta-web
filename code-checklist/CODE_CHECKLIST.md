# Antigravity 代码清单：全局/驱动层共用代码

PULLED_SHA: feaccea420d3328fe96a4dcc3615211c888ca4a5
UPDATED_AT: 2026-11-29 22:20
UPDATED_BY: ag/scene-products-matcha-L5v03

规则：开工前 pull、完工后 submit，随 PR 提交。其他模板要调用本模板内部组件，请先读本清单，并用 `dep` 登记依赖。

## 1. 在途施工锁
<!-- LOCKS -->
LOCK|ag/hero-bridge-L5v03|web/public/hero-bridge/|8b15969b7f|2026-11-28 22:53|DONE
LOCK|ag/scene-products-matcha-L5v03|web/public/sv-driver/|feaccea420|2026-11-29 21:59|DONE
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
FILE|contracts/ENDPOINTS.md|e014d7491779|feaccea|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/components/sv-agent-slot-g0/sv-agent-slot-g0.css|458a4006b52c|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/components/sv-agent-slot-g0/sv-agent-slot-g0.html|0b57150ecaad|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/components/sv-dna-body.html|a6756e2a0374|d61b1fc|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/components/sv-promote-portal/sv-promote-portal.css|110926c1c373|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/components/sv-promote-portal/sv-promote-portal.js|8cd5f631d5ca|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/components/sv-root-portal/sv-root-portal.css|f10dd6dcef05|8e9c7b0|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/components/sv-root-portal/sv-root-portal.js|8a7d748afe60|8e9c7b0|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/components/sv-seam/sv-seam.css|b6d0ecf843f0|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/i18n/en.json|be0d71b719b3|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/i18n/en.schema.json|0fc636c84028|d61b1fc|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/i18n/id.schema.json|c97a0562400c|d61b1fc|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/i18n/ja.schema.json|bbfc17ea436d|d61b1fc|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/i18n/ms.schema.json|399603ac79f8|d61b1fc|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/i18n/th.schema.json|9db3d3e59fd7|d61b1fc|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/i18n/vi.schema.json|848cbf48da33|d61b1fc|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/i18n/zh-hans-cn.schema.json|97244885cde3|d61b1fc|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/i18n/zh-hant-tw.schema.json|c2865604c500|d61b1fc|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/i18n/zh.json|66391bae333f|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-bundle/BundleDriver.js|7ce5d366ef37|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-bundle/BundleScene3D.js|1a07e6daf984|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-bundle/PromoteController.js|8ecc85d4c382|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-bundle/bundle-geometry.js|33d4e40e2b2a|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-bundle/glbMount.js|c9e9f98b651f|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-bundle/motherRig.js|24cb949622db|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-dna/dna.css|8cb6933c49a4|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-dna/sv-core.js|fa4dd04cab53|d61b1fc|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-driver/SVDriver.js|6a9135ee9659|-|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-driver/sv-driver-studio.js|ea18a42dbc5f|-|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-driver/sv-driver.css|993ecb63ee79|-|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-header/sv-logo-wordmark.svg|d6dbf130b208|8e9c7b0|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-header/sv-scene-card-thumb.webp|8e2adc8be8af|8e9c7b0|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-header/sv-season-icon.svg|48f4eadf6493|8e9c7b0|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-header/sv-ui-icons.svg|2261c7a72861|8e9c7b0|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-vendor/three/build/three.core.js|613e370f7663|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-vendor/three/build/three.module.js|104f56145899|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-vendor/three/examples/jsm/loaders/GLTFLoader.js|532ac726e120|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-vendor/three/examples/jsm/utils/BufferGeometryUtils.js|7bda2a8ba836|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-vendor/three/examples/jsm/utils/SkeletonUtils.js|b1632a703206|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/public/sv-vendor/three/package.json|87f2c99a8718|0f7ea8e|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/theme.config.json|1419ac9718b8|d61b1fc|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|web/theme.schema.json|b948d12edd07|d61b1fc|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|workers/README.md|bf0b4b12515e|feaccea|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|workers/REGISTRY.md|4f841c06faad|feaccea|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|workers/bundle/src/index.js|c3bbc5cf6f56|feaccea|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|workers/market-festival/BRIEF.md|4cfa24096200|feaccea|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|workers/market-festival/src/index.js|eafb48e6490e|feaccea|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|workers/mto-status/MAINTENANCE.md|74fd9d85e5f1|feaccea|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|workers/mto-status/src/index.js|e3de1a1fd3dc|feaccea|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|workers/promotion/BRIEF.md|18ff8297ed62|feaccea|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|workers/promotion/src/index.js|66bc5e29c89f|feaccea|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
FILE|workers/shipping-intelligence/src/index.js|a4cd4208bfde|feaccea|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|ag
<!-- /FILES -->

## 3. 变更记录
<!-- CHANGES -->
CHG|2026-11-28 22:57|ag/hero-bridge-L5v03|L5@v03|无文件变动
CHG|2026-11-29 22:20|ag/scene-products-matcha-L5v03|L5@v03 Batch 3 Matcha Nut Crisps SVDriver presets, matcha events & 5-term BRAND_TERMS protection|A:web/public/sv-driver/SVDriver.js A:web/public/sv-driver/sv-driver-studio.js A:web/public/sv-driver/sv-driver.css
<!-- /CHANGES -->

## 4. 拉取记录
<!-- PULLS -->
PULL|ag/hero-bridge-L5v03|8b15969b7f|2026-11-28 22:53|无重叠
PULL|ag/scene-products-matcha-L5v03|feaccea420|2026-11-29 21:59|无重叠
<!-- /PULLS -->

## 5. 依赖其他模板内部组件（DEP|被依赖模板|路径|被依赖方基线SHA|时间）
<!-- DEPS -->
<!-- /DEPS -->

## 6. 已保留的源实现（SRC|批次|分支|路径|修改前基线SHA|KEPT/HOLD；仅全局/驱动层）
<!-- SOURCES -->
<!-- /SOURCES -->

## 7. 异常与人工备注
