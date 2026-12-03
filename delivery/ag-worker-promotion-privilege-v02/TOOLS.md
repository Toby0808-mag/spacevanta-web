# 工具使用登记（协议 17 §5 · ag/worker-promotion-privilege-v02）

BRANCH: ag/worker-promotion-privilege-v02
TOOLS_USED: T01, T07, T12

## 工具明细
- T01: 仓库闸门脚本（check_gates.sh / request_check.py / links_check.py / paths_check.py / tools_check.py / code_checklist.py / learning_log.py / delivery_manifest.py）
- T07: Worker 本地沙盒（wrangler 4.170.0 `d1 migrations apply --local` + 四 Worker `wrangler dev --local` 本地隔离 D1 联调 `space-vanta-promotion`、`space-vanta-bundle` [PROMOTION_V2_LIVE=true]、`space-vanta-catalog` 及只读 `space-vanta-shipping-intelligence`，跑通 `V-PR-01 .. V-PR-12` 全部 12 项，零接触生产库）
- T12: 三端交付与 Google Drive 同步（GitHub PR + Drive `sv-workers/promotion/L5@v02/`、`sv-theme/privilege-pass/`、`requests/` 归档）
