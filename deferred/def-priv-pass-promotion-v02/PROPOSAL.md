# DEFERRED 提案 · `def-priv-pass-promotion-v02`

- **关联模版**：`sv-theme/privilege-pass`（`/{market}/pages/privilege` · `L5@v01`）
- **关联后端**：`workers/promotion` v02（对外名 `Privilege`，PR #78 `ag/worker-promotion-privilege-v02`，L4 终审 PR #79 已签 `L4_RESULT: PASS`）
- **当前状态**：`DEFERRED`（`L-B` 兼容回退态）
- **延期原因**：
  `workers/promotion` v02 尚待用户 `gov/` 审批票合入 `main` 并完成 Cloudflare 生产切流（D1 `sv_promotion_db` + `CATALOG`/`SHIPPING` Service Bindings）。在此之前，独立页 `sv-privilege-pass` 按 `L5_privilege-pass_v01_手册.md §4.1` 以 `L-B (DEFERRED)` 模式运行：尝试对接 `GET /privilege/hub` 与 `POST /privilege/preselect`（3000ms `AbortController` 硬超时），未返回 v02 schema 或超时即静默回退至本地内置静态 Charter 与市场只读配置，绝不阻塞 Bundle / Scene / Cart。
- **转正条件（切换为 `LINKED`）**：
  1. `workers/catalog` v01、`workers/bundle` v02、`workers/promotion` v02 经 `gov/` 批准合入 `main` 并上线 Cloudflare；
  2. Shopline 主题设置 `sv_endpoint_promotion` 指向线上 `space-vanta-promotion` v02，完成 US/GB/CA/HK 实机联调；
  3. 更新 `links/LINKS.md` 中 `priv-pass-wk-promotion-v02` 为 `LINKED`。
