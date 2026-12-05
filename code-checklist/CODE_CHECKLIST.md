# Antigravity 代码清单：全局/驱动层共用代码

PULLED_SHA: fe170eaa9f015c4d997c20fb01bec66abffdfa97
UPDATED_AT: 2026-12-05 06:41
UPDATED_BY: ag/theme-v2-clean

规则：开工前 pull、完工后 submit，随 PR 提交。其他模板要调用本模板内部组件，请先读本清单，并用 `dep` 登记依赖。

## 1. 在途施工锁
<!-- LOCKS -->
LOCK|ag/theme-v2-clean|web/layout/|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-clean|web/components/|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-clean|web/public/sv-dna/|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-clean|web/public/sv-core/|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-clean|web/public/sv-driver/|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-clean|web/theme.config.json|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-clean|web/theme.schema.json|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-clean|web/sections/header-group.json|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-clean|web/sections/footer-group.json|fe170eaa9f|2026-12-05 06:28|DONE
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
FILE|contracts/ENDPOINTS.md|e014d7491779|4427640|L5@v01|cx
FILE|web/components/sv-dna-body.html|8cb3f6193422|24aad72|L5@v01|ag
FILE|web/components/sv-dna-head.html|2a960a8a1414|04ca6a2|L5@v01|ag
FILE|web/components/sv-fulfillment-tag.html|55a4288e5398|-|L5@v01|ag
FILE|web/i18n/en.schema.json|0fc636c84028|24aad72|L5@v01|ag
FILE|web/i18n/id.schema.json|c97a0562400c|24aad72|L5@v01|ag
FILE|web/i18n/ja.schema.json|bbfc17ea436d|24aad72|L5@v01|ag
FILE|web/i18n/ms.schema.json|399603ac79f8|24aad72|L5@v01|ag
FILE|web/i18n/th.schema.json|9db3d3e59fd7|24aad72|L5@v01|ag
FILE|web/i18n/vi.schema.json|848cbf48da33|24aad72|L5@v01|ag
FILE|web/i18n/zh-hans-cn.schema.json|97244885cde3|24aad72|L5@v01|ag
FILE|web/i18n/zh-hant-tw.schema.json|c2865604c500|24aad72|L5@v01|ag
FILE|web/layout/theme.html|d02aace6d4fc|04ca6a2|L5@v01|ag
FILE|web/public/sv-core/sv-bedrock-v2.css|d9e838a76b56|-|L5@v01|ag
FILE|web/public/sv-core/sv-eco-store.js|51433b57a5fd|-|L5@v01|ag
FILE|web/public/sv-core/sv-palette-v1.3.0.css|185a9e415aef|-|L5@v01|ag
FILE|web/public/sv-dna/dna.css|7aa4661d020d|04ca6a2|L5@v01|ag
FILE|web/public/sv-dna/sv-core.js|bed66c657979|24aad72|L5@v01|ag
FILE|web/public/sv-driver/fx/REGISTRY.json|4cd7e378364f|04ca6a2|L5@v01|ag
FILE|web/public/sv-driver/fx/sv-fx-bedrock-v2.css|5e18f9d8495f|-|L5@v01|ag
FILE|web/public/sv-driver/sv-driver-core.js|39e816d41d7d|-|L5@v01|ag
FILE|web/sections/footer-group.json|c955585290b8|04ca6a2|L5@v01|ag
FILE|web/sections/header-group.json|f0c34a0536da|04ca6a2|L5@v01|ag
FILE|web/theme.config.json|6917be10362f|24aad72|L5@v01|ag
FILE|web/theme.schema.json|7492f2a6979e|24aad72|L5@v01|ag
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
CHG|2026-12-05 06:41|ag/theme-v2-clean|L5@v01|M:web/components/sv-dna-body.html M:web/public/sv-dna/sv-core.js M:web/theme.config.json M:web/theme.schema.json
<!-- /CHANGES -->

## 4. 拉取记录
<!-- PULLS -->
PULL|ag/theme-v2-clean|fe170eaa9f|2026-12-05 06:28|无重叠
<!-- /PULLS -->

## 5. 依赖其他模板内部组件（DEP|被依赖模板|路径|被依赖方基线SHA|时间）
<!-- DEPS -->
<!-- /DEPS -->

## 6. 已保留的源实现（SRC|批次|分支|路径|修改前基线SHA|KEPT/HOLD；仅全局/驱动层）
<!-- SOURCES -->
SRC|20261205-064150_ag-theme-v2-clean|ag/theme-v2-clean|web/components/sv-dna-body.html|fe170eaa9f|KEPT
SRC|20261205-064150_ag-theme-v2-clean|ag/theme-v2-clean|web/public/sv-dna/sv-core.js|fe170eaa9f|KEPT
SRC|20261205-064150_ag-theme-v2-clean|ag/theme-v2-clean|web/theme.config.json|fe170eaa9f|KEPT
SRC|20261205-064150_ag-theme-v2-clean|ag/theme-v2-clean|web/theme.schema.json|fe170eaa9f|KEPT
<!-- /SOURCES -->

## 7. 异常与人工备注
