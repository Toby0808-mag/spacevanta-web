# Antigravity 代码清单：全局/驱动层共用代码

PULLED_SHA: 3ddb257814b1d69a992ea3383be259ce61ad8277
UPDATED_AT: 2026-12-06 04:15
UPDATED_BY: ag/theme-v2-stage2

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
LOCK|ag/theme-v2-stage2|web/public/sv-copy/copy-v2.json|3898a60725|2026-12-05 13:51|DONE
LOCK|ag/theme-v2-stage2|web/public/sv-templates/sv-tpl-wave.css|3898a60725|2026-12-05 13:51|DONE
LOCK|ag/theme-v2-stage2|web/public/sv-templates/sv-tpl-runtime.js|3898a60725|2026-12-05 13:51|DONE
LOCK|ag/theme-v2-stage3|web/public/sv-copy/media-v3.json|3ddb257814|2026-12-06 04:15|ACTIVE
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
FILE|contracts/ENDPOINTS.md|e014d7491779|4427640|L2@stage2-codex-sync|cx
FILE|web/components/sv-dna-body.html|91203dc9c5a9|c887ff8|L2@stage2-codex-sync|ag
FILE|web/components/sv-dna-head.html|24f3dc5d9a00|c887ff8|L2@stage2-codex-sync|ag
FILE|web/components/sv-fulfillment-tag.html|55a4288e5398|b1165a8|L2@stage2-codex-sync|ag
FILE|web/components/sv-seo-head.html|7149ddc7c476|41c7ed3|L2@stage2-codex-sync|ag
FILE|web/components/sv-seo-jsonld.html|f56154a47216|538670c|L2@stage2-codex-sync|ag
FILE|web/i18n/en.schema.json|0fc636c84028|24aad72|L2@stage2-codex-sync|ag
FILE|web/i18n/id.schema.json|c97a0562400c|24aad72|L2@stage2-codex-sync|ag
FILE|web/i18n/ja.schema.json|bbfc17ea436d|24aad72|L2@stage2-codex-sync|ag
FILE|web/i18n/ms.schema.json|399603ac79f8|24aad72|L2@stage2-codex-sync|ag
FILE|web/i18n/th.schema.json|9db3d3e59fd7|24aad72|L2@stage2-codex-sync|ag
FILE|web/i18n/vi.schema.json|848cbf48da33|24aad72|L2@stage2-codex-sync|ag
FILE|web/i18n/zh-hans-cn.schema.json|97244885cde3|24aad72|L2@stage2-codex-sync|ag
FILE|web/i18n/zh-hant-tw.schema.json|c2865604c500|24aad72|L2@stage2-codex-sync|ag
FILE|web/layout/theme.html|d48132e0526a|c887ff8|L2@stage2-codex-sync|ag
FILE|web/public/sv-copy/copy-v2.json|b392a9c25564|538670c|L2@stage2-codex-sync|ag
FILE|web/public/sv-core/sv-bedrock-v2.css|f265e5257fd3|c887ff8|L2@stage2-codex-sync|ag
FILE|web/public/sv-core/sv-eco-store.js|e417b457ffd7|c4c88e0|L2@stage2-codex-sync|ag
FILE|web/public/sv-core/sv-palette-v1.3.0.css|05416333d351|c887ff8|L2@stage2-codex-sync|ag
FILE|web/public/sv-dna/dna.css|9e1a52e67e59|c887ff8|L2@stage2-codex-sync|ag
FILE|web/public/sv-dna/sv-core.js|b2b0c7c51bb6|c887ff8|L2@stage2-codex-sync|ag
FILE|web/public/sv-driver/fx/REGISTRY.json|4cd7e378364f|b1165a8|L2@stage2-codex-sync|ag
FILE|web/public/sv-driver/fx/sv-fx-bedrock-v2.css|de7469d2e865|c887ff8|L2@stage2-codex-sync|ag
FILE|web/public/sv-driver/sv-driver-core.js|1cf898fd6d57|c4c88e0|L2@stage2-codex-sync|ag
FILE|web/public/sv-templates/sv-tpl-bundle.css|f99d88cff4d6|41c7ed3|L2@stage2-codex-sync|ag
FILE|web/public/sv-templates/sv-tpl-bundle.js|ff09868c5a51|538670c|L2@stage2-codex-sync|ag
FILE|web/public/sv-templates/sv-tpl-cart.css|6b2e1815d30c|e3605c2|L2@stage2-codex-sync|ag
FILE|web/public/sv-templates/sv-tpl-cart.js|c7fad558a028|e3605c2|L2@stage2-codex-sync|ag
FILE|web/public/sv-templates/sv-tpl-collection.css|ac4318ed3a3e|e3605c2|L2@stage2-codex-sync|ag
FILE|web/public/sv-templates/sv-tpl-collection.js|c56f9e4202ca|e3605c2|L2@stage2-codex-sync|ag
FILE|web/public/sv-templates/sv-tpl-home.css|5774e8359e1a|41c7ed3|L2@stage2-codex-sync|ag
FILE|web/public/sv-templates/sv-tpl-home.js|4ec6d7270ebe|e3605c2|L2@stage2-codex-sync|ag
FILE|web/public/sv-templates/sv-tpl-mto.css|d39d6f2e488a|e3605c2|L2@stage2-codex-sync|ag
FILE|web/public/sv-templates/sv-tpl-mto.js|9fa52bc6c4f7|e3605c2|L2@stage2-codex-sync|ag
FILE|web/public/sv-templates/sv-tpl-pdp.css|651574072da9|e3605c2|L2@stage2-codex-sync|ag
FILE|web/public/sv-templates/sv-tpl-pdp.js|4e0b9303454c|e3605c2|L2@stage2-codex-sync|ag
FILE|web/public/sv-templates/sv-tpl-privilege.css|c03903b32d7c|e3605c2|L2@stage2-codex-sync|ag
FILE|web/public/sv-templates/sv-tpl-privilege.js|1be42bb7a920|e3605c2|L2@stage2-codex-sync|ag
FILE|web/public/sv-templates/sv-tpl-runtime.js|70b9bced813a|e3605c2|L2@stage2-codex-sync|ag
FILE|web/public/sv-templates/sv-tpl-scene.css|787c6c7971ec|e3605c2|L2@stage2-codex-sync|ag
FILE|web/public/sv-templates/sv-tpl-scene.js|564b37ecaea2|e3605c2|L2@stage2-codex-sync|ag
FILE|web/public/sv-templates/sv-tpl-wave.css|1b47932f9548|538670c|L2@stage2-codex-sync|ag
FILE|web/sections/footer-group.json|c955585290b8|b1165a8|L2@stage2-codex-sync|ag
FILE|web/sections/header-group.json|f0c34a0536da|b1165a8|L2@stage2-codex-sync|ag
FILE|web/theme.config.json|c959ade1a023|c887ff8|L2@stage2-codex-sync|ag
FILE|web/theme.schema.json|16f0f2eff8db|c887ff8|L2@stage2-codex-sync|ag
FILE|workers/README.md|bf0b4b12515e|24aad72|L2@stage2-codex-sync|cx
FILE|workers/REGISTRY.md|57ab5428a8c2|24aad72|L2@stage2-codex-sync|cx
FILE|workers/bundle/src/index.js|c3bbc5cf6f56|24aad72|L2@stage2-codex-sync|cx
FILE|workers/index.js|5cdca308a2ae|b1a93cc|L2@stage2-codex-sync|cx
FILE|workers/market-festival/BRIEF.md|4cfa24096200|24aad72|L2@stage2-codex-sync|cx
FILE|workers/market-festival/src/index.js|eafb48e6490e|24aad72|L2@stage2-codex-sync|cx
FILE|workers/mto-status/MAINTENANCE.md|74fd9d85e5f1|24aad72|L2@stage2-codex-sync|cx
FILE|workers/mto-status/src/index.js|e3de1a1fd3dc|24aad72|L2@stage2-codex-sync|cx
FILE|workers/promotion/BRIEF.md|18ff8297ed62|24aad72|L2@stage2-codex-sync|cx
FILE|workers/promotion/src/index.js|66bc5e29c89f|24aad72|L2@stage2-codex-sync|cx
FILE|workers/shipping-intelligence/src/index.js|a4cd4208bfde|24aad72|L2@stage2-codex-sync|cx
<!-- /FILES -->

## 3. 变更记录
<!-- CHANGES -->
CHG|2026-12-05 12:34|ag/theme-v2-clean|L5@v02|M:web/components/sv-dna-body.html A:web/components/sv-dna-head.html A:web/components/sv-fulfillment-tag.html A:web/layout/theme.html A:web/public/sv-core/sv-bedrock-v2.css A:web/public/sv-core/sv-eco-store.js A:web/public/sv-core/sv-palette-v1.3.0.css A:web/public/sv-dna/dna.css M:web/public/sv-dna/sv-core.js A:web/public/sv-driver/fx/REGISTRY.json A:web/public/sv-driver/fx/sv-fx-bedrock-v2.css A:web/public/sv-driver/sv-driver-core.js A:web/sections/footer-group.json A:web/sections/header-group.json M:web/theme.config.json M:web/theme.schema.json
CHG|2026-12-05 12:43|ag/theme-v2-stage2|L1@stage2-slice1|无文件变动
CHG|2026-12-05 13:51|ag/theme-v2-stage2|L2@stage2-slice1-5|A:web/components/sv-seo-head.html A:web/components/sv-seo-jsonld.html A:web/public/sv-templates/sv-tpl-bundle.css A:web/public/sv-templates/sv-tpl-bundle.js A:web/public/sv-templates/sv-tpl-home.css A:web/public/sv-templates/sv-tpl-home.js
CHG|2026-12-05 14:46|ag/theme-v2-stage2|L2@stage2-slice2|A:web/components/sv-seo-head.html A:web/components/sv-seo-jsonld.html A:web/public/sv-copy/copy-v2.json A:web/public/sv-templates/sv-tpl-bundle.css A:web/public/sv-templates/sv-tpl-bundle.js A:web/public/sv-templates/sv-tpl-home.css A:web/public/sv-templates/sv-tpl-home.js A:web/public/sv-templates/sv-tpl-runtime.js A:web/public/sv-templates/sv-tpl-wave.css
CHG|2026-12-06 02:37|ag/theme-v2-stage2|L2@stage2-codex-sync|A:web/components/sv-seo-head.html A:web/components/sv-seo-jsonld.html A:web/public/sv-copy/copy-v2.json A:web/public/sv-templates/sv-tpl-bundle.css A:web/public/sv-templates/sv-tpl-bundle.js A:web/public/sv-templates/sv-tpl-cart.css A:web/public/sv-templates/sv-tpl-cart.js A:web/public/sv-templates/sv-tpl-collection.css A:web/public/sv-templates/sv-tpl-collection.js A:web/public/sv-templates/sv-tpl-home.css A:web/public/sv-templates/sv-tpl-home.js A:web/public/sv-templates/sv-tpl-mto.css A:web/public/sv-templates/sv-tpl-mto.js A:web/public/sv-templates/sv-tpl-pdp.css A:web/public/sv-templates/sv-tpl-pdp.js A:web/public/sv-templates/sv-tpl-privilege.css A:web/public/sv-templates/sv-tpl-privilege.js A:web/public/sv-templates/sv-tpl-runtime.js A:web/public/sv-templates/sv-tpl-scene.css A:web/public/sv-templates/sv-tpl-scene.js A:web/public/sv-templates/sv-tpl-wave.css
<!-- /CHANGES -->

## 4. 拉取记录
<!-- PULLS -->
PULL|ag/theme-v2-clean|fe170eaa9f|2026-12-05 06:28|无重叠
PULL|ag/theme-v2-stage2|3898a60725|2026-12-05 12:35|重叠3个文件
PULL|ag/theme-v2-stage2|3898a60725|2026-12-05 13:51|无重叠
PULL|ag/theme-v2-stage3|3ddb257814|2026-12-06 04:15|无重叠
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
SRC|20261205-120658_ag-theme-v2-clean|ag/theme-v2-clean|web/components/sv-dna-body.html|fe170eaa9f|KEPT
SRC|20261205-120658_ag-theme-v2-clean|ag/theme-v2-clean|web/public/sv-dna/sv-core.js|fe170eaa9f|KEPT
SRC|20261205-120658_ag-theme-v2-clean|ag/theme-v2-clean|web/theme.config.json|fe170eaa9f|KEPT
SRC|20261205-120658_ag-theme-v2-clean|ag/theme-v2-clean|web/theme.schema.json|fe170eaa9f|KEPT
SRC|20261205-123433_ag-theme-v2-clean|ag/theme-v2-clean|web/components/sv-dna-body.html|fe170eaa9f|KEPT
SRC|20261205-123433_ag-theme-v2-clean|ag/theme-v2-clean|web/public/sv-dna/sv-core.js|fe170eaa9f|KEPT
SRC|20261205-123433_ag-theme-v2-clean|ag/theme-v2-clean|web/theme.config.json|fe170eaa9f|KEPT
SRC|20261205-123433_ag-theme-v2-clean|ag/theme-v2-clean|web/theme.schema.json|fe170eaa9f|KEPT
<!-- /SOURCES -->

## 7. 异常与人工备注
