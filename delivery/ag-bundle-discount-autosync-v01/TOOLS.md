# 工具使用登记（协议 17 §5 · ag/bundle-discount-autosync-v01）

BRANCH: ag/bundle-discount-autosync-v01
TOOLS_USED: T01, T07, T12

## 工具明细
- T01: 仓库闸门脚本（check_gates.sh / request_check.py / links_check.py / paths_check.py / global_scan.py / tools_check.py / code_checklist.py / learning_log.py / delivery_manifest.py）
- T07: Worker 本地隔离沙盒（wrangler 4.170.0 `d1 execute --local` + `wrangler dev --local` 本地隔离 D1 + 本地 Mock Shopline OpenAPI v20260901 服务，完整实跑 `V-WK-01 .. V-WK-12` 回归 12 项与 `V-AD-01 .. V-AD-08` 自动建码/漂移自愈/购买事件判档 8 项共 20 项用例，零接触生产 D1 / 生产 Shopline）
- T12: 三端交付与 Google Drive 归档（GitHub PR + Drive `sv-workers/` 预编译单文件与迁移包同步 + 对话增量交付包）
