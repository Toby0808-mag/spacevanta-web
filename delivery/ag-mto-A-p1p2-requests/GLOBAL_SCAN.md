# 开工前全局资源与驱动层扫描记录（协议 04 §2A · MTO 序列 A P1+P2 申请落盘）

GLOBAL_SCAN: DONE
FOUND: web/public/sv-driver/, web/public/sv-model/mto/, web/public/sv-dna/, web/components/sv-root-portal/, web/public/sv-driver/fx/model/profiles/mto-stage-v1c.json, web/public/sv-driver/catalog-adapter/, assets/3d/ecosystem/mto/, assets/3d/products/mto/
NEW_GLOBAL: none

## 说明
- 本分支仅落 2 份 `.request.md`（P1 & P2，按用户指令回填实算 64 位 BODY SHA-256；0 业务源码改动）。
- 原 PR #95 内 `requests/V1/mto-A-spatial-float-selector-upgrade-v1.request.md` 保持原位只读不动，经后续 `design/` 复核单与 `gov/` 批复单记为 `SUPERSEDED_BY_P2`（CAP = 0，不叠加计费）。
- 后续严格按 P1 → P2 串行顺序在 `ag-u/` 沙箱分支 `u-runs/ag/VP/<TYPE>/<id>/_trial/` 内施工，复用上列全局驱动层与 `SVRootPortal`，不新建第二套。
