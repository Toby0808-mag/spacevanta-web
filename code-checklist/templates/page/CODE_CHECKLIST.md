# Antigravity 代码清单：模板「page」内部代码

PULLED_SHA: 9fa332377ad944303a2d410b74ec473ce53ab943
UPDATED_AT: 2026-12-11 07:30
UPDATED_BY: ag/theme-v2-bedrock-deep

规则：开工前 pull、完工后 submit，随 PR 提交。其他模板要调用本模板内部组件，请先读本清单，并用 `dep` 登记依赖。

## 1. 在途施工锁
<!-- LOCKS -->
LOCK|ag/theme-v2-clean|web/templates/page.bundles.json|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-stage2|web/templates/page.routines.json|3898a60725|2026-12-05 14:46|DONE
LOCK|ag/theme-v2-stage2|web/templates/page.mto.json|3898a60725|2026-12-05 14:46|DONE
LOCK|ag/theme-v2-stage2|web/templates/page.privilege.json|3898a60725|2026-12-05 14:46|DONE
LOCK|ag/theme-v2-stage3|web/templates/page.about.json|3ddb257814|2026-12-06 06:33|DONE
LOCK|ag/theme-v2-stage3|web/templates/page.lab-reports.json|3ddb257814|2026-12-06 06:33|DONE
LOCK|ag/theme-v2-stage3|web/templates/page.trust-policy.json|3ddb257814|2026-12-06 06:33|DONE
LOCK|ag/theme-v2-bedrock-deep|web/templates/page.bundles.json|9fa332377a|2026-12-10 22:34|DONE
LOCK|ag/theme-v2-bedrock-deep|web/templates/page.scene.json|9fa332377a|2026-12-10 22:34|DONE
LOCK|ag/theme-v2-bedrock-deep|web/templates/page.routines.json|9fa332377a|2026-12-10 22:34|DONE
LOCK|ag/theme-v2-bedrock-deep|web/templates/page.mto.json|9fa332377a|2026-12-10 22:34|DONE
LOCK|ag/theme-v2-bedrock-deep|web/templates/page.privilege.json|9fa332377a|2026-12-10 22:34|DONE
LOCK|ag/theme-v2-bedrock-deep|web/templates/page.lab-reports.json|9fa332377a|2026-12-10 22:34|DONE
LOCK|ag/theme-v2-bedrock-deep|web/templates/page.about.json|9fa332377a|2026-12-10 22:34|DONE
LOCK|ag/theme-v2-bedrock-deep|web/templates/page.trust-policy.json|9fa332377a|2026-12-10 22:34|DONE
LOCK|ag/theme-v2-bedrock-deep|web/templates/page.json|9fa332377a|2026-12-10 22:34|DONE
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
FILE|web/templates/page.about.json|32e40d88c2ed|bdca0d2|Bedrock-V11-Production|ag
FILE|web/templates/page.bundles.json|386776fdb65f|f54c0d3|Bedrock-V11-Production|ag
FILE|web/templates/page.contact.json|becebae01cd5|f54c0d3|Bedrock-V11-Production|ag
FILE|web/templates/page.json|a6511cea3344|c562c4c|Bedrock-V11-Production|ag
FILE|web/templates/page.lab-reports.json|6275e5d55d36|bdca0d2|Bedrock-V11-Production|ag
FILE|web/templates/page.mto.json|339ec9121158|f54c0d3|Bedrock-V11-Production|ag
FILE|web/templates/page.privilege.json|1a5978eff45c|e3605c2|Bedrock-V11-Production|ag
FILE|web/templates/page.routines.json|99fe69b57ac3|e3605c2|Bedrock-V11-Production|ag
FILE|web/templates/page.scene.json|3438260161a2|f54c0d3|Bedrock-V11-Production|ag
FILE|web/templates/page.trust-policy.json|e12e1f0f21c7|bdca0d2|Bedrock-V11-Production|ag
<!-- /FILES -->

## 3. 变更记录
<!-- CHANGES -->
CHG|2026-12-11 06:02|ag/theme-v2-bedrock-deep|Phase1-Bedrock-Repair|A:web/templates/page.about.json M:web/templates/page.bundles.json A:web/templates/page.contact.json A:web/templates/page.json M:web/templates/page.lab-reports.json M:web/templates/page.mto.json M:web/templates/page.privilege.json M:web/templates/page.routines.json A:web/templates/page.scene.json M:web/templates/page.trust-policy.json
CHG|2026-12-11 07:14|ag/theme-v2-bedrock-deep|Bedrock-V11-Production|A:web/templates/page.about.json M:web/templates/page.bundles.json A:web/templates/page.contact.json A:web/templates/page.json M:web/templates/page.lab-reports.json M:web/templates/page.mto.json M:web/templates/page.privilege.json M:web/templates/page.routines.json A:web/templates/page.scene.json M:web/templates/page.trust-policy.json
CHG|2026-12-11 07:18|ag/theme-v2-bedrock-deep|Bedrock-V11-Production|A:web/templates/page.about.json M:web/templates/page.bundles.json A:web/templates/page.contact.json A:web/templates/page.json M:web/templates/page.lab-reports.json M:web/templates/page.mto.json M:web/templates/page.privilege.json M:web/templates/page.routines.json A:web/templates/page.scene.json M:web/templates/page.trust-policy.json
CHG|2026-12-11 07:19|ag/theme-v2-bedrock-deep|Bedrock-V11-Production|A:web/templates/page.about.json M:web/templates/page.bundles.json A:web/templates/page.contact.json A:web/templates/page.json M:web/templates/page.lab-reports.json M:web/templates/page.mto.json M:web/templates/page.privilege.json M:web/templates/page.routines.json A:web/templates/page.scene.json M:web/templates/page.trust-policy.json
CHG|2026-12-11 07:30|ag/theme-v2-bedrock-deep|Bedrock-V11-Production|A:web/templates/page.about.json M:web/templates/page.bundles.json A:web/templates/page.contact.json A:web/templates/page.json M:web/templates/page.lab-reports.json M:web/templates/page.mto.json M:web/templates/page.privilege.json M:web/templates/page.routines.json A:web/templates/page.scene.json M:web/templates/page.trust-policy.json
<!-- /CHANGES -->

## 4. 拉取记录
<!-- PULLS -->
PULL|ag/theme-v2-clean|fe170eaa9f|2026-12-05 06:28|无重叠
PULL|ag/theme-v2-stage2|3898a60725|2026-12-05 12:35|重叠1个文件
PULL|ag/theme-v2-stage2|3898a60725|2026-12-05 14:46|重叠3个文件
PULL|ag/theme-v2-stage3|3ddb257814|2026-12-06 06:33|重叠2个文件
PULL|ag/theme-v2-bedrock-deep|9fa332377a|2026-12-10 22:34|重叠6个文件
<!-- /PULLS -->

## 5. 依赖其他模板内部组件（DEP|被依赖模板|路径|被依赖方基线SHA|时间）
<!-- DEPS -->
<!-- /DEPS -->

## 6. 已保留的源实现（SRC|批次|分支|路径|修改前基线SHA|KEPT/HOLD；仅全局/驱动层）
<!-- SOURCES -->
<!-- /SOURCES -->

## 7. 异常与人工备注
