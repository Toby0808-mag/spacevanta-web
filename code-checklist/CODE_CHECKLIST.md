# Antigravity 代码清单：全局/驱动层共用代码

PULLED_SHA: 5254a454ff41a162966c2314a280ceb7058b0263
UPDATED_AT: 2026-12-10
UPDATED_BY: cx/privilege-v2-source-mechanisms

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
LOCK|ag/bundle-B-L5v03-p3-baseline|web/public/sv-driver/|3898a60725|2026-12-06 04:04|DONE
LOCK|cx/privilege-v2-source-mechanisms|workers/promotion/|913775a923|2026-12-10|DONE
LOCK|cx/privilege-v2-source-mechanisms|workers/bundle/|913775a923|2026-12-10|DONE
LOCK|cx/privilege-v2-source-mechanisms|workers/production/promotion/|913775a923|2026-12-10|DONE
LOCK|cx/privilege-v2-source-mechanisms|workers/REGISTRY.md|913775a923|2026-12-10|DONE
LOCK|cx/privilege-v2-source-mechanisms|workers/CHANGE_NOTE.md|913775a923|2026-12-10|DONE
LOCK|cx/privilege-v2-source-mechanisms|contracts/ENDPOINTS.md|913775a923|2026-12-10|DONE
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
FILE|contracts/ENDPOINTS.md|f37cafbeb53d|913775a923|-|cx
FILE|web/components/sv-dna-body.html|91203dc9c5a9|c887ff8|L5@v03|ag
FILE|web/components/sv-dna-head.html|24f3dc5d9a00|c887ff8|L5@v03|ag
FILE|web/components/sv-fulfillment-tag.html|55a4288e5398|b1165a8|L5@v03|ag
FILE|web/i18n/en.schema.json|0fc636c84028|24aad72|L5@v03|ag
FILE|web/i18n/id.schema.json|c97a0562400c|24aad72|L5@v03|ag
FILE|web/i18n/ja.schema.json|bbfc17ea436d|24aad72|L5@v03|ag
FILE|web/i18n/ms.schema.json|399603ac79f8|24aad72|L5@v03|ag
FILE|web/i18n/th.schema.json|9db3d3e59fd7|24aad72|L5@v03|ag
FILE|web/i18n/vi.schema.json|848cbf48da33|24aad72|L5@v03|ag
FILE|web/i18n/zh-hans-cn.schema.json|97244885cde3|24aad72|L5@v03|ag
FILE|web/i18n/zh-hant-tw.schema.json|c2865604c500|24aad72|L5@v03|ag
FILE|web/layout/theme.html|d48132e0526a|c887ff8|L5@v03|ag
FILE|web/public/bundle-child-cold/SV_COLD_B_4000K_empty_tray_6bay_desktop.webp|e149f4614dd1|04ca6a2|L5@v03|ag
FILE|web/public/bundle-child-cold/SV_COLD_B_4000K_empty_tray_6bay_mobile.webp|6338e12e11eb|04ca6a2|L5@v03|ag
FILE|web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_01.webp|afcbfb007e29|04ca6a2|L5@v03|ag
FILE|web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_02.webp|fef4910d347d|04ca6a2|L5@v03|ag
FILE|web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_03.webp|e45895733e73|04ca6a2|L5@v03|ag
FILE|web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_04.webp|0f2f7cfc08a6|04ca6a2|L5@v03|ag
FILE|web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_seasonal_warm.webp|6e41e2ed4703|04ca6a2|L5@v03|ag
FILE|web/public/bundle-child-cold/cold-p2-01.png|2c74bbe4c9a4|04ca6a2|L5@v03|ag
FILE|web/public/bundle-child-cold/cold-p2-02.png|88a73c4fb171|04ca6a2|L5@v03|ag
FILE|web/public/bundle-child-cold/cold-p2-03.png|fff9806769e4|04ca6a2|L5@v03|ag
FILE|web/public/bundle-child-cold/cold-p2-04.png|aef6c0826e12|04ca6a2|L5@v03|ag
FILE|web/public/bundle-child-cold/cold-p2-05.png|8fb768299925|04ca6a2|L5@v03|ag
FILE|web/public/bundle-child-cold/cold-p2-06.png|2b5574ff1a32|04ca6a2|L5@v03|ag
FILE|web/public/sv-bundle-cold2d/bay-projection.desktop.json|e5c5eb5d943f|04ca6a2|L5@v03|ag
FILE|web/public/sv-bundle-cold2d/bay-projection.mobile.json|cd49deb9fdda|04ca6a2|L5@v03|ag
FILE|web/public/sv-bundle-cold2d/sv-bundle-cold2d-map.css|e33e431ac3d7|04ca6a2|L5@v03|ag
FILE|web/public/sv-bundle-cold2d/sv-bundle-cold2d-map.js|c99cee6991b7|04ca6a2|L5@v03|ag
FILE|web/public/sv-bundle/README_P3_BASELINE.md|081db4258a05|-|L5@v03|ag
FILE|web/public/sv-bundle/bundle-l5v03-baseline.html|2346cf9593bb|-|L5@v03|ag
FILE|web/public/sv-bundle/serve-baseline.mjs|d9846b42e4d8|-|L5@v03|ag
FILE|web/public/sv-bundle/sline-ref/home-core-showcase.html|e16e9abb6c40|-|L5@v03|ag
FILE|web/public/sv-bundle/sline-ref/sv-bundle-workspace.html|29a3f7c71787|-|L5@v03|ag
FILE|web/public/sv-bundle/sv-bundle-float-shell.css|7c0bfd70d890|04ca6a2|L5@v03|ag
FILE|web/public/sv-bundle/sv-bundle-float-shell.js|6b063981c464|04ca6a2|L5@v03|ag
FILE|web/public/sv-bundle/sv-bundle-p2-app.css|4c2c7900d085|04ca6a2|L5@v03|ag
FILE|web/public/sv-bundle/sv-bundle-p2-app.js|a86cad5bb145|04ca6a2|L5@v03|ag
FILE|web/public/sv-bundle/sv-bundle-tokens-bridge.css|a96e00b0f94d|-|L5@v03|ag
FILE|web/public/sv-bundle/sv-bundle-unified-driver.bundle.js|938863d56ac0|04ca6a2|L5@v03|ag
FILE|web/public/sv-bundle/sv-bundle-unified-driver.mjs|f9c1e6a7425b|04ca6a2|L5@v03|ag
FILE|web/public/sv-core/sv-bedrock-v2.css|f265e5257fd3|c887ff8|L5@v03|ag
FILE|web/public/sv-core/sv-eco-store.js|e417b457ffd7|c4c88e0|L5@v03|ag
FILE|web/public/sv-core/sv-palette-v1.3.0.css|05416333d351|c887ff8|L5@v03|ag
FILE|web/public/sv-dna/dna.css|9e1a52e67e59|c887ff8|L5@v03|ag
FILE|web/public/sv-dna/sv-core.js|b2b0c7c51bb6|c887ff8|L5@v03|ag
FILE|web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js|e71418e8cca6|04ca6a2|L5@v03|ag
FILE|web/public/sv-driver/catalog-adapter/catalog-bundle-seed.v1.json|1367c8fcecfe|04ca6a2|L5@v03|ag
FILE|web/public/sv-driver/catalog-adapter/schema.v1.json|1ab13eed22a1|04ca6a2|L5@v03|ag
FILE|web/public/sv-driver/fx/REGISTRY.json|4cd7e378364f|b1165a8|L5@v03|ag
FILE|web/public/sv-driver/fx/model/profiles/bundle-tray-b.json|b84ad1b7dd90|04ca6a2|L5@v03|ag
FILE|web/public/sv-driver/fx/model/sv-fx-model.js|71ba088807ce|04ca6a2|L5@v03|ag
FILE|web/public/sv-driver/fx/sv-fx-bedrock-v2.css|de7469d2e865|c887ff8|L5@v03|ag
FILE|web/public/sv-driver/sv-driver-core.js|1cf898fd6d57|c4c88e0|L5@v03|ag
FILE|web/sections/footer-group.json|c955585290b8|b1165a8|L5@v03|ag
FILE|web/sections/header-group.json|f0c34a0536da|b1165a8|L5@v03|ag
FILE|web/theme.config.json|c959ade1a023|c887ff8|L5@v03|ag
FILE|web/theme.schema.json|16f0f2eff8db|c887ff8|L5@v03|ag
FILE|workers/CHANGE_NOTE.md|041f81b71603|-|-|cx
FILE|workers/README.md|bf0b4b12515e|24aad72|L5@v03|cx
FILE|workers/REGISTRY.md|f280dd6f119e|913775a923|-|cx
FILE|workers/bundle/src/index.js|e6dea6aabfd9|913775a923|-|cx
FILE|workers/bundle/src/privilege-claim.js|5d4469ea34c5|-|-|cx
FILE|workers/index.js|5cdca308a2ae|b1a93cc|L5@v03|cx
FILE|workers/market-festival/BRIEF.md|4cfa24096200|24aad72|L5@v03|cx
FILE|workers/market-festival/src/index.js|eafb48e6490e|24aad72|L5@v03|cx
FILE|workers/mto-status/MAINTENANCE.md|74fd9d85e5f1|24aad72|L5@v03|cx
FILE|workers/mto-status/src/index.js|e3de1a1fd3dc|24aad72|L5@v03|cx
FILE|workers/production/promotion/wrangler.toml|e786c242539b|-|-|cx
FILE|workers/promotion/BRIEF.md|18ff8297ed62|24aad72|L5@v03|cx
FILE|workers/promotion/migrations/0001_privilege_v2_source_and_paid_reserve.sql|ad28bf915eae|-|-|cx
FILE|workers/promotion/src/index.js|c9a5dc3eece7|913775a923|-|cx
FILE|workers/promotion/src/privilege-mechanisms.js|e2d09bc76449|-|-|cx
FILE|workers/promotion/src/privilege-policy.js|9e193837ceff|-|-|cx
FILE|workers/shipping-intelligence/src/index.js|a4cd4208bfde|24aad72|L5@v03|cx
FILE|workers/promotion/migrations/0002_seed_mvp_privilege_v2.sql|7ba2503037be|-|-|cx
<!-- /FILES -->

## 3. 变更记录
<!-- CHANGES -->
CHG|2026-12-05 06:41|ag/theme-v2-clean|L5@v01|M:web/components/sv-dna-body.html M:web/public/sv-dna/sv-core.js M:web/theme.config.json M:web/theme.schema.json
CHG|2026-12-05 12:06|ag/theme-v2-clean|L5@v01|M:web/components/sv-dna-body.html A:web/components/sv-dna-head.html A:web/components/sv-fulfillment-tag.html A:web/layout/theme.html A:web/public/sv-core/sv-bedrock-v2.css A:web/public/sv-core/sv-eco-store.js A:web/public/sv-core/sv-palette-v1.3.0.css A:web/public/sv-dna/dna.css M:web/public/sv-dna/sv-core.js A:web/public/sv-driver/fx/REGISTRY.json A:web/public/sv-driver/fx/sv-fx-bedrock-v2.css A:web/public/sv-driver/sv-driver-core.js A:web/sections/footer-group.json A:web/sections/header-group.json M:web/theme.config.json M:web/theme.schema.json
CHG|2026-12-05 12:34|ag/theme-v2-clean|L5@v02|M:web/components/sv-dna-body.html A:web/components/sv-dna-head.html A:web/components/sv-fulfillment-tag.html A:web/layout/theme.html A:web/public/sv-core/sv-bedrock-v2.css A:web/public/sv-core/sv-eco-store.js A:web/public/sv-core/sv-palette-v1.3.0.css A:web/public/sv-dna/dna.css M:web/public/sv-dna/sv-core.js A:web/public/sv-driver/fx/REGISTRY.json A:web/public/sv-driver/fx/sv-fx-bedrock-v2.css A:web/public/sv-driver/sv-driver-core.js A:web/sections/footer-group.json A:web/sections/header-group.json M:web/theme.config.json M:web/theme.schema.json
CHG|2026-12-06 04:04|ag/bundle-B-L5v03-p3-baseline|L5@v03|A:web/public/bundle-child-cold/SV_COLD_B_4000K_empty_tray_6bay_desktop.webp A:web/public/bundle-child-cold/SV_COLD_B_4000K_empty_tray_6bay_mobile.webp A:web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_01.webp A:web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_02.webp A:web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_03.webp A:web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_04.webp A:web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_seasonal_warm.webp A:web/public/bundle-child-cold/cold-p2-01.png A:web/public/bundle-child-cold/cold-p2-02.png A:web/public/bundle-child-cold/cold-p2-03.png A:web/public/bundle-child-cold/cold-p2-04.png A:web/public/bundle-child-cold/cold-p2-05.png A:web/public/bundle-child-cold/cold-p2-06.png A:web/public/sv-bundle-cold2d/bay-projection.desktop.json A:web/public/sv-bundle-cold2d/bay-projection.mobile.json A:web/public/sv-bundle-cold2d/sv-bundle-cold2d-map.css A:web/public/sv-bundle-cold2d/sv-bundle-cold2d-map.js A:web/public/sv-bundle/sv-bundle-float-shell.css A:web/public/sv-bundle/sv-bundle-float-shell.js A:web/public/sv-bundle/sv-bundle-p2-app.css A:web/public/sv-bundle/sv-bundle-p2-app.js A:web/public/sv-bundle/sv-bundle-unified-driver.bundle.js A:web/public/sv-bundle/sv-bundle-unified-driver.mjs A:web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js A:web/public/sv-driver/catalog-adapter/catalog-bundle-seed.v1.json A:web/public/sv-driver/catalog-adapter/schema.v1.json A:web/public/sv-driver/fx/model/profiles/bundle-tray-b.json A:web/public/sv-driver/fx/model/sv-fx-model.js
CHG|2026-12-10|cx/privilege-v2-source-mechanisms|-|Privilege v2 S1/S2/S3、Bundle r004 核销许可、D1 增量结构
<!-- /CHANGES -->

## 4. 拉取记录
<!-- PULLS -->
PULL|ag/theme-v2-clean|fe170eaa9f|2026-12-05 06:28|无重叠
PULL|ag/bundle-B-L5v03-p3-baseline|3898a60725|2026-12-06 04:04|重叠3个文件
PULL|cx/privilege-v2-source-mechanisms|913775a923|2026-12-10|无重叠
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
SRC|20261210_cx-privilege-v2-source-mechanisms|cx/privilege-v2-source-mechanisms|contracts/ENDPOINTS.md|913775a923|KEPT
SRC|20261210_cx-privilege-v2-source-mechanisms|cx/privilege-v2-source-mechanisms|workers/REGISTRY.md|913775a923|KEPT
SRC|20261210_cx-privilege-v2-source-mechanisms|cx/privilege-v2-source-mechanisms|workers/bundle/src/index.js|913775a923|KEPT
SRC|20261210_cx-privilege-v2-source-mechanisms|cx/privilege-v2-source-mechanisms|workers/promotion/src/index.js|913775a923|KEPT
<!-- /SOURCES -->

## 7. 异常与人工备注
