# Antigravity 代码清单：模板「page」内部代码

PULLED_SHA: 2cf3d5e2a6783474fb10848013fc156a179dfddc
UPDATED_AT: 2026-12-01 13:51
UPDATED_BY: ag/trust-system-L5v01

规则：开工前 pull、完工后 submit，随 PR 提交。其他模板要调用本模板内部组件，请先读本清单，并用 `dep` 登记依赖。

## 1. 在途施工锁
<!-- LOCKS -->
LOCK|ag/bundle-L5v02|web/templates/page.bundles.json|892cacf021|2026-11-28 02:44|DONE
LOCK|ag/bundle-L5v02|web/templates/page.mechanism-bundles-statement.json|892cacf021|2026-11-28 02:44|DONE
LOCK|ag/trust-system-L5v01|web/templates/page.trust.json|2cf3d5e2a6|2026-12-01 13:51|DONE
LOCK|ag/trust-system-L5v01|web/templates/page.customer-care.json|2cf3d5e2a6|2026-12-01 13:51|DONE
LOCK|ag/trust-system-L5v01|web/templates/page.policy-doc.json|2cf3d5e2a6|2026-12-01 13:51|DONE
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
FILE|web/templates/page.FIND-IN-STORE.json|c2fca7d60bd5|98ab58e|L5@v01|ag
FILE|web/templates/page.MemberSystem.json|668d0c1c3099|98ab58e|L5@v01|ag
FILE|web/templates/page.bundles.json|c824ab7b7822|0f7ea8e|L5@v01|ag
FILE|web/templates/page.contact.json|1a83944fb73f|98ab58e|L5@v01|ag
FILE|web/templates/page.customer-care.json|165a9be83f0d|-|L5@v01|ag
FILE|web/templates/page.json|c2fca7d60bd5|98ab58e|L5@v01|ag
FILE|web/templates/page.mechanism-bundles-statement.json|c5018901e517|0f7ea8e|L5@v01|ag
FILE|web/templates/page.mto.json|28a0d8e2778b|98ab58e|L5@v01|ag
FILE|web/templates/page.order_tracking.json|70ec1dc39021|98ab58e|L5@v01|ag
FILE|web/templates/page.policy-doc.json|e9d19e6894c5|-|L5@v01|ag
FILE|web/templates/page.scene.json|28a0d8e2778b|98ab58e|L5@v01|ag
FILE|web/templates/page.trust.json|d99bb95b0da8|-|L5@v01|ag
<!-- /FILES -->

## 3. 变更记录
<!-- CHANGES -->
CHG|2026-11-28 03:30|ag/bundle-L5v02|L5@v02|无文件变动
CHG|2026-12-01 13:51|ag/trust-system-L5v01|L5@v01|A:web/templates/page.customer-care.json A:web/templates/page.policy-doc.json A:web/templates/page.trust.json
<!-- /CHANGES -->

## 4. 拉取记录
<!-- PULLS -->
PULL|ag/bundle-L5v02|892cacf021|2026-11-28 02:44|无重叠
PULL|ag/trust-system-L5v01|2cf3d5e2a6|2026-12-01 13:51|无重叠
<!-- /PULLS -->

## 5. 依赖其他模板内部组件（DEP|被依赖模板|路径|被依赖方基线SHA|时间）
<!-- DEPS -->
<!-- /DEPS -->

## 6. 已保留的源实现（SRC|批次|分支|路径|修改前基线SHA|KEPT/HOLD；仅全局/驱动层）
<!-- SOURCES -->
<!-- /SOURCES -->

## 7. 异常与人工备注
