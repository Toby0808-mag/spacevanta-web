# 工具使用登记（协议 17 §5 · ag/workers-3w-privilege-align-v03）

BRANCH: ag/workers-3w-privilege-align-v03
TOOLS_USED: T01, T07, T12

## 工具明细
- T01: 仓库闸门脚本（check_gates.sh / request_check.py / links_check.py / paths_check.py / tools_check.py / code_checklist.py / learning_log.py / delivery_manifest.py）
- T07: 4-Worker 本地隔离沙盒（wrangler 4.170.0 `d1 execute --local` + `wrangler dev --local` 四 Worker 真实 Service Binding 联调：`shipping-intelligence` 只读 + `catalog-r002` + `promotion-r003` + `bundle-r004` + 本地 Mock Shopline OpenAPI `v20260901`，完整实跑 37 项用例与单元测试，零触碰生产 D1 / Shopline）
- T12: 三端交付与 Google Drive 归档（GitHub PR + Drive `sv-workers/{catalog,bundle,promotion}/` 预编译单文件与迁移包同步 + 对话三合一可上传压缩包）
