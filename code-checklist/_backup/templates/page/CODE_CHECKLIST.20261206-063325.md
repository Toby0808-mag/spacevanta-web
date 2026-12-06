# Antigravity 代码清单：模板「page」内部代码

PULLED_SHA: 3ddb257814b1d69a992ea3383be259ce61ad8277
UPDATED_AT: 2026-12-06 06:33
UPDATED_BY: ag/theme-v2-stage2

规则：开工前 pull、完工后 submit，随 PR 提交。其他模板要调用本模板内部组件，请先读本清单，并用 `dep` 登记依赖。

## 1. 在途施工锁
<!-- LOCKS -->
LOCK|ag/theme-v2-clean|web/templates/page.bundles.json|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-stage2|web/templates/page.routines.json|3898a60725|2026-12-05 14:46|DONE
LOCK|ag/theme-v2-stage2|web/templates/page.mto.json|3898a60725|2026-12-05 14:46|DONE
LOCK|ag/theme-v2-stage2|web/templates/page.privilege.json|3898a60725|2026-12-05 14:46|DONE
LOCK|ag/theme-v2-stage3|web/templates/page.about.json|3ddb257814|2026-12-06 06:33|ACTIVE
LOCK|ag/theme-v2-stage3|web/templates/page.lab-reports.json|3ddb257814|2026-12-06 06:33|ACTIVE
LOCK|ag/theme-v2-stage3|web/templates/page.trust-policy.json|3ddb257814|2026-12-06 06:33|ACTIVE
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
FILE|web/templates/page.bundles.json|f61f9f7044fd|41c7ed3|L2@stage2-codex-sync|ag
FILE|web/templates/page.lab-reports.json|57fba871ae18|b1165a8|L2@stage2-codex-sync|ag
FILE|web/templates/page.mto.json|33ad49fe65c1|e3605c2|L2@stage2-codex-sync|ag
FILE|web/templates/page.privilege.json|1a5978eff45c|e3605c2|L2@stage2-codex-sync|ag
FILE|web/templates/page.routines.json|99fe69b57ac3|e3605c2|L2@stage2-codex-sync|ag
FILE|web/templates/page.trust-policy.json|52b6131d5f67|b1165a8|L2@stage2-codex-sync|ag
<!-- /FILES -->

## 3. 变更记录
<!-- CHANGES -->
CHG|2026-12-05 12:34|ag/theme-v2-clean|L5@v02|A:web/templates/page.bundles.json A:web/templates/page.lab-reports.json A:web/templates/page.mto.json A:web/templates/page.privilege.json A:web/templates/page.routines.json A:web/templates/page.trust-policy.json
CHG|2026-12-05 12:43|ag/theme-v2-stage2|L1@stage2-slice1|M:web/templates/page.bundles.json
CHG|2026-12-05 13:51|ag/theme-v2-stage2|L2@stage2-slice1-5|M:web/templates/page.bundles.json
CHG|2026-12-05 14:46|ag/theme-v2-stage2|L2@stage2-slice2|M:web/templates/page.bundles.json M:web/templates/page.mto.json M:web/templates/page.privilege.json M:web/templates/page.routines.json
CHG|2026-12-06 02:37|ag/theme-v2-stage2|L2@stage2-codex-sync|M:web/templates/page.bundles.json M:web/templates/page.mto.json M:web/templates/page.privilege.json M:web/templates/page.routines.json
<!-- /CHANGES -->

## 4. 拉取记录
<!-- PULLS -->
PULL|ag/theme-v2-clean|fe170eaa9f|2026-12-05 06:28|无重叠
PULL|ag/theme-v2-stage2|3898a60725|2026-12-05 12:35|重叠1个文件
PULL|ag/theme-v2-stage2|3898a60725|2026-12-05 14:46|重叠3个文件
PULL|ag/theme-v2-stage3|3ddb257814|2026-12-06 06:33|重叠2个文件
<!-- /PULLS -->

## 5. 依赖其他模板内部组件（DEP|被依赖模板|路径|被依赖方基线SHA|时间）
<!-- DEPS -->
<!-- /DEPS -->

## 6. 已保留的源实现（SRC|批次|分支|路径|修改前基线SHA|KEPT/HOLD；仅全局/驱动层）
<!-- SOURCES -->
<!-- /SOURCES -->

## 7. 异常与人工备注
