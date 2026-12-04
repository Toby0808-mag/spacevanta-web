# Antigravity 代码清单：全局/驱动层共用代码

PULLED_SHA: fe170eaa9f015c4d997c20fb01bec66abffdfa97
UPDATED_AT: 2026-12-04 23:32
UPDATED_BY: ag/pool01-global-shell

规则：开工前 pull、完工后 submit，随 PR 提交。其他模板要调用本模板内部组件，请先读本清单，并用 `dep` 登记依赖。

## 1. 在途施工锁
<!-- LOCKS -->
LOCK|ag/pool01-global-shell|web/sections/footer-group.json|fe170eaa9f|2026-12-04 23:32|DONE
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
FILE|contracts/ENDPOINTS.md|e014d7491779|4427640|sv-theme/global-header-footer/A/X/L5@v01|cx
FILE|web/components/sv-cart/sv-cart-drawer.html|59c88837d9ed|80db051|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/components/sv-dna-body.html|a6756e2a0374|24aad72|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/i18n/en.schema.json|0fc636c84028|24aad72|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/i18n/id.schema.json|c97a0562400c|24aad72|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/i18n/ja.schema.json|bbfc17ea436d|24aad72|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/i18n/ms.schema.json|399603ac79f8|24aad72|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/i18n/th.schema.json|9db3d3e59fd7|24aad72|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/i18n/vi.schema.json|848cbf48da33|24aad72|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/i18n/zh-hans-cn.schema.json|97244885cde3|24aad72|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/i18n/zh-hant-tw.schema.json|c2865604c500|24aad72|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/public/sv-cart/sv-cart.css|e22e246f07bb|80db051|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/public/sv-cart/sv-cart.js|6fbdfc47ffd3|80db051|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/public/sv-dna/sv-core.js|fa4dd04cab53|24aad72|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/public/sv-header/sv-header.css|b3c96a30dfcb|80db051|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/public/sv-header/sv-header.js|bd61a0af556a|80db051|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/public/sv-header/sv-logo-transparent.svg|7a004a6cd6ae|80db051|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/sections/footer-group.json|9d30b3ddb86e|80db051|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/sections/header-group.json|007f74a9885e|80db051|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/theme.config.json|1419ac9718b8|24aad72|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|web/theme.schema.json|b948d12edd07|24aad72|sv-theme/global-header-footer/A/X/L5@v01|ag
FILE|workers/README.md|bf0b4b12515e|24aad72|sv-theme/global-header-footer/A/X/L5@v01|cx
FILE|workers/REGISTRY.md|57ab5428a8c2|24aad72|sv-theme/global-header-footer/A/X/L5@v01|cx
FILE|workers/bundle/src/index.js|c3bbc5cf6f56|24aad72|sv-theme/global-header-footer/A/X/L5@v01|cx
FILE|workers/index.js|5cdca308a2ae|b1a93cc|sv-theme/global-header-footer/A/X/L5@v01|cx
FILE|workers/market-festival/BRIEF.md|4cfa24096200|24aad72|sv-theme/global-header-footer/A/X/L5@v01|cx
FILE|workers/market-festival/src/index.js|eafb48e6490e|24aad72|sv-theme/global-header-footer/A/X/L5@v01|cx
FILE|workers/mto-status/MAINTENANCE.md|74fd9d85e5f1|24aad72|sv-theme/global-header-footer/A/X/L5@v01|cx
FILE|workers/mto-status/src/index.js|e3de1a1fd3dc|24aad72|sv-theme/global-header-footer/A/X/L5@v01|cx
FILE|workers/promotion/BRIEF.md|18ff8297ed62|24aad72|sv-theme/global-header-footer/A/X/L5@v01|cx
FILE|workers/promotion/src/index.js|66bc5e29c89f|24aad72|sv-theme/global-header-footer/A/X/L5@v01|cx
FILE|workers/shipping-intelligence/src/index.js|a4cd4208bfde|24aad72|sv-theme/global-header-footer/A/X/L5@v01|cx
<!-- /FILES -->

## 3. 变更记录
<!-- CHANGES -->
CHG|2026-12-04 22:53|ag/pool01-global-shell|sv-theme/global-header-footer/A/X/L5@v01|无文件变动
CHG|2026-12-04 23:32|ag/pool01-global-shell|sv-theme/global-header-footer/A/X/L5@v01|A:web/components/sv-cart/sv-cart-drawer.html A:web/public/sv-cart/sv-cart.css A:web/public/sv-cart/sv-cart.js A:web/public/sv-header/sv-header.css A:web/public/sv-header/sv-header.js A:web/public/sv-header/sv-logo-transparent.svg A:web/sections/footer-group.json A:web/sections/header-group.json
<!-- /CHANGES -->

## 4. 拉取记录
<!-- PULLS -->
PULL|ag/pool01-global-shell|fe170eaa9f|2026-12-04 22:53|无重叠
PULL|ag/pool01-global-shell|fe170eaa9f|2026-12-04 23:32|无重叠
<!-- /PULLS -->

## 5. 依赖其他模板内部组件（DEP|被依赖模板|路径|被依赖方基线SHA|时间）
<!-- DEPS -->
<!-- /DEPS -->

## 6. 已保留的源实现（SRC|批次|分支|路径|修改前基线SHA|KEPT/HOLD；仅全局/驱动层）
<!-- SOURCES -->
<!-- /SOURCES -->

## 7. 异常与人工备注
