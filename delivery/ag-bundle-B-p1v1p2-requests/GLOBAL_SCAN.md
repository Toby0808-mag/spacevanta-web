# 开工前全局资源与驱动层扫描记录（协议 04 §2A · Bundle 序列 B P1+V1+P2 申请落盘）

GLOBAL_SCAN: DONE
FOUND: web/public/sv-driver/, web/public/sv-bundle/, web/public/sv-dna/, web/public/sv-cart/, web/public/sv-driver/fx/model/profiles/bundle-tray-b.json, web/public/sv-driver/catalog-adapter/, assets/3d/ecosystem/ag/Child_Tray_B/, assets/3d/ecosystem/ag/Bundle_MOTHER/
NEW_GLOBAL: none

## 说明
- 本分支仅落 3 份 `.request.md`（0 业务源码改动）。P1/V1 两份与 PR #95 逐字节一致；P2 为用户 2026-12-03 包内新申请（逐字落盘）。
- 后续 P1 → V1 → P2 施工全部在 `ag-u/` 沙箱分支、`u-runs/ag/VP/<TYPE>/<id>/_trial/` 内进行，复用上列全局驱动层，不新建第二套。
