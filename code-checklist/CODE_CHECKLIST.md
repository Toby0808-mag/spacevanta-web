# Antigravity 代码清单：全局/驱动层共用代码

PULLED_SHA: f9f35068c2f4fb50ceeaa4c5e3bcdcdc82ef1ff7
UPDATED_AT: 2026-11-29 03:41
UPDATED_BY: ag/scene-products-choco-L5v02

规则：开工前 pull、完工后 submit，随 PR 提交。其他模板要调用本模板内部组件，请先读本清单，并用 `dep` 登记依赖。

## 1. 在途施工锁
<!-- LOCKS -->
LOCK|ag/hero-bridge-L5v03|web/public/hero-bridge/|8b15969b7f|2026-11-28 22:53|DONE
LOCK|ag/scene-products-choco-L5v02|web/public/sv-driver/|f9f35068c2|2026-11-29 03:12|DONE
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
FILE|web/components/sv-agent-slot-g0/sv-agent-slot-g0.css|458a4006b52c|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/components/sv-agent-slot-g0/sv-agent-slot-g0.html|0b57150ecaad|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/components/sv-promote-portal/sv-promote-portal.css|110926c1c373|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/components/sv-promote-portal/sv-promote-portal.js|8cd5f631d5ca|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/components/sv-root-portal/sv-root-portal.css|f10dd6dcef05|8e9c7b0|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/components/sv-root-portal/sv-root-portal.js|8a7d748afe60|8e9c7b0|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/components/sv-seam/sv-seam.css|b6d0ecf843f0|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/i18n/en.json|be0d71b719b3|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/i18n/zh.json|66391bae333f|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-bundle/BundleDriver.js|7ce5d366ef37|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-bundle/BundleScene3D.js|1a07e6daf984|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-bundle/PromoteController.js|8ecc85d4c382|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-bundle/bundle-geometry.js|33d4e40e2b2a|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-bundle/glbMount.js|c9e9f98b651f|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-bundle/motherRig.js|24cb949622db|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-dna/dna.css|8cb6933c49a4|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-dna/sv-core.js|92625907bd1f|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-driver/SVDriver.js|57cb026f7ecf|-|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-driver/sv-driver-studio.js|ea18a42dbc5f|-|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-driver/sv-driver.css|993ecb63ee79|-|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-header/sv-logo-wordmark.svg|d6dbf130b208|8e9c7b0|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-header/sv-scene-card-thumb.webp|8e2adc8be8af|8e9c7b0|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-header/sv-season-icon.svg|48f4eadf6493|8e9c7b0|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-header/sv-ui-icons.svg|2261c7a72861|8e9c7b0|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-vendor/three/build/three.core.js|613e370f7663|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-vendor/three/build/three.module.js|104f56145899|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-vendor/three/examples/jsm/loaders/GLTFLoader.js|532ac726e120|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-vendor/three/examples/jsm/utils/BufferGeometryUtils.js|7bda2a8ba836|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-vendor/three/examples/jsm/utils/SkeletonUtils.js|b1632a703206|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
FILE|web/public/sv-vendor/three/package.json|87f2c99a8718|0f7ea8e|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|ag
<!-- /FILES -->

## 3. 变更记录
<!-- CHANGES -->
CHG|2026-11-28 22:57|ag/hero-bridge-L5v03|L5@v03|无文件变动
CHG|2026-11-29 03:41|ag/scene-products-choco-L5v02|L5@v02 Batch 2 global SVDriver (web/public/sv-driver/)|无文件变动
<!-- /CHANGES -->

## 4. 拉取记录
<!-- PULLS -->
PULL|ag/hero-bridge-L5v03|8b15969b7f|2026-11-28 22:53|无重叠
PULL|ag/scene-products-choco-L5v02|f9f35068c2|2026-11-29 03:12|无重叠
<!-- /PULLS -->

## 5. 依赖其他模板内部组件（DEP|被依赖模板|路径|被依赖方基线SHA|时间）
<!-- DEPS -->
<!-- /DEPS -->

## 6. 已保留的源实现（SRC|批次|分支|路径|修改前基线SHA|KEPT/HOLD；仅全局/驱动层）
<!-- SOURCES -->
<!-- /SOURCES -->

## 7. 异常与人工备注
