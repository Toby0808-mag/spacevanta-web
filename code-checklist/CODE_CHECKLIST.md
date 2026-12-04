# Antigravity 代码清单：全局/驱动层共用代码

PULLED_SHA: fe170eaa9f015c4d997c20fb01bec66abffdfa97
UPDATED_AT: 2026-12-04 13:46
UPDATED_BY: ag/model-driver-lock-v126

规则：开工前 pull、完工后 submit，随 PR 提交。其他模板要调用本模板内部组件，请先读本清单，并用 `dep` 登记依赖。

## 1. 在途施工锁
<!-- LOCKS -->
LOCK|ag/model-driver-lock-v126|web/public/sv-driver/sv-driver-hub.js|24aad72824|2026-12-04 11:01|DONE
LOCK|ag/model-driver-lock-v126|web/public/sv-bundle/sv-bundle-unified-driver.mjs|24aad72824|2026-12-04 11:01|DONE
LOCK|ag/model-driver-lock-v126|web/public/sv-bundle/sv-bundle-unified-driver.bundle.js|24aad72824|2026-12-04 11:01|DONE
LOCK|ag/model-driver-lock-v126|web/public/sv-bundle/sv-bundle-p2-app.js|24aad72824|2026-12-04 11:01|DONE
LOCK|ag/model-driver-lock-v126|web/public/sv-bundle/sv-bundle-p2-app.css|24aad72824|2026-12-04 11:01|DONE
LOCK|ag/model-driver-lock-v126|web/public/sv-home-core-showcase/sv-home-core-showcase.js|24aad72824|2026-12-04 11:01|DONE
LOCK|ag/model-driver-lock-v126|web/public/sv-home-core-showcase/sv-home-core-showcase.css|24aad72824|2026-12-04 11:01|DONE
LOCK|ag/model-driver-lock-v126|web/public/sv-hero-bridge/sv-hero-bridge.js|24aad72824|2026-12-04 11:01|DONE
LOCK|ag/model-driver-lock-v126|web/public/sv-mto-studio/sv-mto-studio.js|24aad72824|2026-12-04 11:01|DONE
LOCK|ag|web/public/sv-bundle/|fe170eaa9f|2026-12-04 13:46|ACTIVE
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
FILE|contracts/ENDPOINTS.md|e014d7491779|4427640|--summary|cx
FILE|web/components/sv-dna-body.html|a6756e2a0374|24aad72|--summary|ag
FILE|web/components/sv-dna-head.html|48c64e7f03c3|708fc25|--summary|ag
FILE|web/i18n/en.schema.json|0fc636c84028|24aad72|--summary|ag
FILE|web/i18n/id.schema.json|c97a0562400c|24aad72|--summary|ag
FILE|web/i18n/ja.schema.json|bbfc17ea436d|24aad72|--summary|ag
FILE|web/i18n/ms.schema.json|399603ac79f8|24aad72|--summary|ag
FILE|web/i18n/th.schema.json|9db3d3e59fd7|24aad72|--summary|ag
FILE|web/i18n/vi.schema.json|848cbf48da33|24aad72|--summary|ag
FILE|web/i18n/zh-hans-cn.schema.json|97244885cde3|24aad72|--summary|ag
FILE|web/i18n/zh-hant-tw.schema.json|c2865604c500|24aad72|--summary|ag
FILE|web/public/sv-bundle/sv-bundle-float-shell.css|d4395b6ec2b8|7a88261|--summary|ag
FILE|web/public/sv-bundle/sv-bundle-p2-app.css|8902bb4b8ebc|7a88261|--summary|ag
FILE|web/public/sv-bundle/sv-bundle-p2-app.js|7ca4fefbf8f4|7a88261|--summary|ag
FILE|web/public/sv-bundle/sv-bundle-unified-driver.bundle.js|e7c7b7a3efbc|7a88261|--summary|ag
FILE|web/public/sv-bundle/sv-bundle-unified-driver.mjs|12629a7afda9|7a88261|--summary|ag
FILE|web/public/sv-dna/sv-core.js|fa4dd04cab53|24aad72|--summary|ag
FILE|web/public/sv-driver/sv-driver-hub.js|a21298fb23b7|6399421|--summary|ag
FILE|web/public/sv-driver/sv-glb-stage.bundle.js|d46a9cccc328|7a88261|--summary|ag
FILE|web/public/sv-driver/sv-glb-stage.js|f473fa40af66|7a88261|--summary|ag
FILE|web/public/sv-driver/sv-mto-float.css|81bd81268184|708fc25|--summary|ag
FILE|web/public/sv-hero-bridge/sv-hero-bridge.js|e5082bcb6151|6399421|--summary|ag
FILE|web/public/sv-home-core-showcase/sv-home-core-showcase.css|d1fb946dbfdc|6399421|--summary|ag
FILE|web/public/sv-home-core-showcase/sv-home-core-showcase.js|0bf1b2f2183f|6399421|--summary|ag
FILE|web/public/sv-mto-studio/sv-mto-studio.js|7956610e663e|6399421|--summary|ag
FILE|web/public/sv-routine-fusion/sv-fusion-tray.js|78cebac94de7|708fc25|--summary|ag
FILE|web/theme.config.json|1419ac9718b8|24aad72|--summary|ag
FILE|web/theme.schema.json|b948d12edd07|24aad72|--summary|ag
FILE|workers/README.md|bf0b4b12515e|24aad72|--summary|cx
FILE|workers/REGISTRY.md|57ab5428a8c2|24aad72|--summary|cx
FILE|workers/bundle/src/index.js|c3bbc5cf6f56|24aad72|--summary|cx
FILE|workers/market-festival/BRIEF.md|4cfa24096200|24aad72|--summary|cx
FILE|workers/market-festival/src/index.js|eafb48e6490e|24aad72|--summary|cx
FILE|workers/mto-status/MAINTENANCE.md|74fd9d85e5f1|24aad72|--summary|cx
FILE|workers/mto-status/src/index.js|e3de1a1fd3dc|24aad72|--summary|cx
FILE|workers/promotion/BRIEF.md|18ff8297ed62|24aad72|--summary|cx
FILE|workers/promotion/src/index.js|66bc5e29c89f|24aad72|--summary|cx
FILE|workers/shipping-intelligence/src/index.js|a4cd4208bfde|24aad72|--summary|cx
<!-- /FILES -->

## 3. 变更记录
<!-- CHANGES -->
CHG|2026-12-04 09:52|ag/model-driver-lock-v126|v1-2-6|无文件变动
CHG|2026-12-04 11:02|ag/model-driver-lock-v126|v1-2-7|A:web/components/sv-dna-head.html A:web/public/sv-bundle/sv-bundle-p2-app.js A:web/public/sv-bundle/sv-bundle-unified-driver.bundle.js A:web/public/sv-bundle/sv-bundle-unified-driver.mjs A:web/public/sv-driver/sv-driver-hub.js A:web/public/sv-driver/sv-glb-stage.bundle.js A:web/public/sv-driver/sv-glb-stage.js A:web/public/sv-driver/sv-mto-float.css A:web/public/sv-home-core-showcase/sv-home-core-showcase.css A:web/public/sv-home-core-showcase/sv-home-core-showcase.js A:web/public/sv-routine-fusion/sv-fusion-tray.js
CHG|2026-12-04 13:46|ag/model-driver-lock-v126|--summary|A:web/components/sv-dna-head.html A:web/public/sv-bundle/sv-bundle-float-shell.css A:web/public/sv-bundle/sv-bundle-p2-app.css A:web/public/sv-bundle/sv-bundle-p2-app.js A:web/public/sv-bundle/sv-bundle-unified-driver.bundle.js A:web/public/sv-bundle/sv-bundle-unified-driver.mjs A:web/public/sv-driver/sv-driver-hub.js A:web/public/sv-driver/sv-glb-stage.bundle.js A:web/public/sv-driver/sv-glb-stage.js A:web/public/sv-driver/sv-mto-float.css A:web/public/sv-hero-bridge/sv-hero-bridge.js A:web/public/sv-home-core-showcase/sv-home-core-showcase.css A:web/public/sv-home-core-showcase/sv-home-core-showcase.js A:web/public/sv-mto-studio/sv-mto-studio.js A:web/public/sv-routine-fusion/sv-fusion-tray.js D:workers/index.js
<!-- /CHANGES -->

## 4. 拉取记录
<!-- PULLS -->
PULL|ag/model-driver-lock-v126|24aad72824|2026-12-04 09:50|无重叠
PULL|ag/model-driver-lock-v126|24aad72824|2026-12-04 11:01|无重叠
PULL|ag|fe170eaa9f|2026-12-04 13:46|无重叠
<!-- /PULLS -->

## 5. 依赖其他模板内部组件（DEP|被依赖模板|路径|被依赖方基线SHA|时间）
<!-- DEPS -->
<!-- /DEPS -->

## 6. 已保留的源实现（SRC|批次|分支|路径|修改前基线SHA|KEPT/HOLD；仅全局/驱动层）
<!-- SOURCES -->
SRC|20261204-134638_ag-model-driver-lock-v126|ag/model-driver-lock-v126|workers/index.js|fe170eaa9f|KEPT
<!-- /SOURCES -->

## 7. 异常与人工备注
