# Antigravity 代码清单：全局/驱动层共用代码

PULLED_SHA: fe170eaa9f015c4d997c20fb01bec66abffdfa97
UPDATED_AT: 2026-12-04 14:55
UPDATED_BY: ag/pool00-05-06-layout

规则：开工前 pull、完工后 submit，随 PR 提交。其他模板要调用本模板内部组件，请先读本清单，并用 `dep` 登记依赖。

## 1. 在途施工锁
<!-- LOCKS -->
LOCK|ag/pool00-05-06-layout|web/public/sv-dna/|fe170eaa9f|2026-12-04 14:48|DONE
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
FILE|contracts/ENDPOINTS.md|e014d7491779|4427640|L5@v01|cx
FILE|web/components/sv-dna-body.html|a6756e2a0374|24aad72|L5@v01|ag
FILE|web/components/sv-dna-head.html|fc07d16a9d8f|04ca6a2|L5@v01|ag
FILE|web/i18n/en.schema.json|0fc636c84028|24aad72|L5@v01|ag
FILE|web/i18n/id.schema.json|c97a0562400c|24aad72|L5@v01|ag
FILE|web/i18n/ja.schema.json|bbfc17ea436d|24aad72|L5@v01|ag
FILE|web/i18n/ms.schema.json|399603ac79f8|24aad72|L5@v01|ag
FILE|web/i18n/th.schema.json|9db3d3e59fd7|24aad72|L5@v01|ag
FILE|web/i18n/vi.schema.json|848cbf48da33|24aad72|L5@v01|ag
FILE|web/i18n/zh-hans-cn.schema.json|97244885cde3|24aad72|L5@v01|ag
FILE|web/i18n/zh-hant-tw.schema.json|c2865604c500|24aad72|L5@v01|ag
FILE|web/layout/theme.html|e7ff3bec9f2a|04ca6a2|L5@v01|ag
FILE|web/public/sv-bundle/sv-bundle-pool06.css|937eb1bb3208|-|L5@v01|ag
FILE|web/public/sv-bundle/sv-bundle-pool06.js|e0be697a1e22|-|L5@v01|ag
FILE|web/public/sv-dna/dna.css|a4c293a7d32c|04ca6a2|L5@v01|ag
FILE|web/public/sv-dna/dna.tokens.css|181d608cbfd3|04ca6a2|L5@v01|ag
FILE|web/public/sv-dna/sv-core.js|fa4dd04cab53|24aad72|L5@v01|ag
FILE|web/public/sv-driver/fx/REGISTRY.json|116fc04e0090|04ca6a2|L5@v01|ag
FILE|web/public/sv-driver/layout/sv-layout.css|d397ea466c05|-|L5@v01|ag
FILE|web/public/sv-home/sv-home-bridge-lab.webp|96275e2a3892|-|L5@v01|ag
FILE|web/public/sv-home/sv-home-bridge-packing.webp|9dc977ddcf7f|-|L5@v01|ag
FILE|web/public/sv-home/sv-home-bridge-pouches.webp|99f4d6baf96a|-|L5@v01|ag
FILE|web/public/sv-home/sv-home-editorial.css|50bb86670c11|-|L5@v01|ag
FILE|web/public/sv-home/sv-home-editorial.js|a7fe7e34f4ee|-|L5@v01|ag
FILE|web/public/sv-home/sv-home-fusion-coffee.webp|798f18a8d697|-|L5@v01|ag
FILE|web/public/sv-home/sv-home-fusion-morning.webp|88fdb9b2cf36|-|L5@v01|ag
FILE|web/public/sv-home/sv-home-fusion-savory.webp|6a68eca5e777|-|L5@v01|ag
FILE|web/public/sv-home/sv-home-hero.webp|819803e4185b|-|L5@v01|ag
FILE|web/public/sv-home/sv-pool-clean-snacks.webp|3fee60df1521|-|L5@v01|ag
FILE|web/public/sv-home/sv-pool-custom-gifts.webp|24113733f4e7|-|L5@v01|ag
FILE|web/theme.config.json|81bbea010a38|24aad72|L5@v01|ag
FILE|web/theme.schema.json|fc5127a1fdca|24aad72|L5@v01|ag
FILE|workers/README.md|bf0b4b12515e|24aad72|L5@v01|cx
FILE|workers/REGISTRY.md|57ab5428a8c2|24aad72|L5@v01|cx
FILE|workers/bundle/src/index.js|c3bbc5cf6f56|24aad72|L5@v01|cx
FILE|workers/index.js|5cdca308a2ae|b1a93cc|L5@v01|cx
FILE|workers/market-festival/BRIEF.md|4cfa24096200|24aad72|L5@v01|cx
FILE|workers/market-festival/src/index.js|eafb48e6490e|24aad72|L5@v01|cx
FILE|workers/mto-status/MAINTENANCE.md|74fd9d85e5f1|24aad72|L5@v01|cx
FILE|workers/mto-status/src/index.js|e3de1a1fd3dc|24aad72|L5@v01|cx
FILE|workers/promotion/BRIEF.md|18ff8297ed62|24aad72|L5@v01|cx
FILE|workers/promotion/src/index.js|66bc5e29c89f|24aad72|L5@v01|cx
FILE|workers/shipping-intelligence/src/index.js|a4cd4208bfde|24aad72|L5@v01|cx
<!-- /FILES -->

## 3. 变更记录
<!-- CHANGES -->
CHG|2026-12-04 14:55|ag/pool00-05-06-layout|L5@v01|M:web/theme.config.json M:web/theme.schema.json
<!-- /CHANGES -->

## 4. 拉取记录
<!-- PULLS -->
PULL|ag/pool00-05-06-layout|fe170eaa9f|2026-12-04 14:48|无重叠
<!-- /PULLS -->

## 5. 依赖其他模板内部组件（DEP|被依赖模板|路径|被依赖方基线SHA|时间）
<!-- DEPS -->
<!-- /DEPS -->

## 6. 已保留的源实现（SRC|批次|分支|路径|修改前基线SHA|KEPT/HOLD；仅全局/驱动层）
<!-- SOURCES -->
SRC|20261204-145510_ag-pool00-05-06-layout|ag/pool00-05-06-layout|web/theme.config.json|fe170eaa9f|KEPT
SRC|20261204-145510_ag-pool00-05-06-layout|ag/pool00-05-06-layout|web/theme.schema.json|fe170eaa9f|KEPT
<!-- /SOURCES -->

## 7. 异常与人工备注
