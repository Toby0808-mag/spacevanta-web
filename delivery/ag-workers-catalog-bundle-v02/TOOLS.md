# 工具使用登记（协议 17 §5 · ag/workers-catalog-bundle-v02）

BRANCH: ag/workers-catalog-bundle-v02
TOOLS_USED: T01, T07, T10, T12

## 工具明细
- T01: 仓库闸门脚本（check_gates.sh / request_check.py / links_check.py / paths_check.py / global_scan.py / tools_check.py / code_checklist.py / learning_log.py / delivery_manifest.py）
- T07: Worker 本地沙盒（wrangler 4.170.0 `d1 migrations apply --local` + `wrangler dev --local` 本地隔离 D1 联调 `space-vanta-catalog`、`space-vanta-bundle` 及只读 `space-vanta-shipping-intelligence`，跑通 `V-WK-01 .. V-WK-12`，零接触生产库）
- T10: Shopline 主题设置 Schema 与多语言词表（新增 `sv_endpoint_catalog` 占位配置，默认空串零影响现网）
- T12: 三端交付与 Drive 同步（GitHub PR + Google Drive `sv-workers/` 与 `requests/` 归档）
