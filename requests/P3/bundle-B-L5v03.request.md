# 首次 Bundle B L5v03 P3 申请

REQUEST_ID: p3-bundle-B-L5v03-hardening-r1
BRANCH: cx-p3/bundle-B-L5v03
OUTPUT_DIR: p3/bundle-B-L5v03/
TARGET: Bundle B L5v03 driver/runtime + 4 个 GLB 的旁路候选
BASELINE_SCORE: 95/100（基线报告 `verify/ag/VERIFY_bundle_B_L5v03.md`）
TARGET_SCORE: 95-120
EST_MSGS_CODEX: 35
DRIVE_SYNCED: yes (review-only package uploaded to L5v03/Codex_P3_R1_REVIEW_ONLY; metadata in delivery/cx-p3-bundle-B-v2-hardening/交付元数据/UPLOAD_SOURCE.md)
SHA256: 78e474aa5dc60f930fa6a23d1abd7ceaaabb2f5ece164a56d436178c30b96b8c
STATEMENT: 本提交不改 L5，不改原文件，不写正式目录；仅在 p3/、requests/P3/、verify/cx/ 和 delivery/cx-p3-bundle-B-v2-hardening/ 输出补丁、模型旁路候选与验收资料。

首轮施工范围：延迟 PMREM；Mobile 预算预检/静默 2D 回退；Stage A 共享 3 秒时限；稳定帧与长任务感知双级熔断；透明零 alpha mesh 剔除与 dispose/异步同步竞态保护；GLB 去重与保留模型锚点的剪裁。

首轮评分为 35/100，未达目标。未实测项按 0 分；不申请正式应用、合并或部署。KTX2、≥30% 体积压缩、六格几何倒角、熔断完整实机注入、5 轮 dispose 泄漏及完整性能环境字段待后续继续。
