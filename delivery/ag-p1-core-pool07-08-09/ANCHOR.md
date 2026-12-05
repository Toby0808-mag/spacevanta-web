# Space Vanta 交接锚点（协议 16 · v1.0）

GOAL: 完成 Space Vanta 全站 `POOL-00 ~ POOL-13`（`L5@v01`）Shopline 实机测试打回项整改、承接 Gemini 对 6 份阶段二 `requests/` 的复核结论，在实机验收与用户明文批准后再执行 PR 合入与最终主题发版。

MERGE_STATUS: **暂不合入（打回）** — PR #124 ~ #129 及 `spacevanta-theme-v1-3-1.zip` 一律保持 OPEN / 暂不合入 `main`，待新对话接收用户实机测试打回问题清单并逐项返修重测。

PROGRESS:
- 已完成底座构建与 Sline 语法修复（均过 `STRICT_HEX=1 check_gates.sh` 与本地 Chromium Playwright，但**实机暂不合入/打回**）：
  - PR #123 `ag/model-driver-lock-v126` (`c4ff139`)：3D 驱动层锁定 + Codex 后端交接包 v4.2
  - PR #124 `ag/pool00-05-06-layout` (`4632e72`)：POOL-00（PALETTE v1.3.0 / SV-Layout v1.0 / V-A）+ POOL-05 Homepage + POOL-06 Bundle 65/35
  - PR #125 `ag/pool01-global-shell` (`ca4f989`)：POOL-01 Header/Footer/Cart Drawer + 统一客服 + Sline 双引号修复
  - PR #126 `ag/p0-commerce-pool02-03-04` (`1fe37c7`)：POOL-02 PDP / POOL-03 Collection / POOL-04 Cart + `slice(0, len = 4)` 修复
  - PR #127 `ag/p2-trust-pool10-11` (`fdcb325`)：POOL-10 Lab Reports + POOL-11 SEO 互联政策页族（`NO_VARIANT`）
  - PR #128 `ag/p3-brand-system-pool12-13` (`229f334`)：POOL-12 About/Journal + POOL-13 Search/Account/404（`NO_VARIANT`）+ `date(format = "%Y-%m-%d")` 修复
  - PR #129 `ag/p1-core-pool07-08-09` (`a200ee6`)：POOL-07 Scene / POOL-08 Custom Studio MTO / POOL-09 Privilege + Sline 双引号修复
- 已产出 Shopline 实机测试合包：`spacevanta-theme-v1-3-1.zip`（Drive ID `1bmfe46u5hSqW92KHWbaAV4ZEmXGY2ACJ`，SHA256 `32ef03850b5f817b1d080f54ebe47b81e0e7672d6fdaac3ed73d0344affdc910`；已清零 26 个 HTML 的 Sline 语法告警，**当前状态：打回待实机整改，暂不合入**）。
- 已统一提交 6 份阶段二专项升级 `requests/` 供 Gemini 复核（未开工）：
  - 总索引 `GEMINI_REVIEW_SUBMISSION_ALL_P0_P1_P2_P3_v02.md`（Drive ID `1L3v_TfKo5_hj7WoCzdmov8028Nsrnqg4`）
  - 汇总包 `SpaceVanta_Requests_ALL_P0_P1_P2_P3_To_Gemini_v02.zip`（Drive ID `19Rcj1ceYU9dnF-eoDAHuBA8pveYP_SVJ`）
  - 含 `pool02`(V1)、`pool03`(P1)、`pool04`(P2)、`p1-core-pool07-08-09`(V1 统一单)、`pool10`(V1)、`pool12`(V1)。
- 进行中：等待用户在新对话中贴出本次实机打回具体问题/截图，及 Gemini 对 6 份 `requests/` 的 `.review.md` 回传。

CONSTRAINTS:
- **暂不合入（打回）**：严禁自动合并 PR #123–#129 至 `main`，严禁未获用户批准自跑任何阶段二 `requests/`。
- **权限与红线**：`ag/` 只写 `web/`、`verify/ag/`、`handoff/`、`delivery/`、`links/`、`requests/`、`code-checklist/`、`learning/`；严禁改 `design/`、`workers/`、`contracts/`、`protected-data.json`、`/checkout*`（`LOCK-Z0`）及 Shopline 原生 `main-*`/`customers-*`。
- **Shopline Sline 硬规则（本次实机踩坑教训）**：① `{{ ... }}` 内字符串**禁单引号**，一律用双引号 `"..."`；② `date` 必写命名参数 `date(format = "%Y-%m-%d")`；③ `limit()` 与 `truncate()` 未注册，数组截断改用 `slice(0, len = N)`。
- **统一客服与合规**：邮箱 `customer_service_center@spacevanta.com`、WhatsApp `+86 13377730863`（`https://wa.me/8613377730863`）；零 `HK$`/`HKD`、零 `Sold by` 香港、零裸 Hex（`STRICT_HEX=1`）；`EXTERNAL_REVIEW_STATUS: PENDING_NON_BLOCKING`。

BRANCH_OR_PATH:
- GitHub 锚点：`delivery/ag-p1-core-pool07-08-09/ANCHOR.md`（基线 `origin/main` = `fe170ea`）
- 活跃分支：PR #124(`4632e72`) / #125(`ca4f989`) / #126(`1fe37c7`) / #127(`fdcb325`) / #128(`229f334`) / #129(`a200ee6`)
- Drive 测试包：`spacevanta-theme-v1-3-1.zip` (`1bmfe46u5hSqW92KHWbaAV4ZEmXGY2ACJ`)
- Drive 送审包：`SpaceVanta_Requests_ALL_P0_P1_P2_P3_To_Gemini_v02.zip` (`19Rcj1ceYU9dnF-eoDAHuBA8pveYP_SVJ`)

NEXT:
1. 新对话开局先读本锚点并复述目标与「暂不合入（打回）」约束；
2. 接收用户在 `spacevanta-theme-v1-3-1.zip` 实机测试中打回的具体问题（视觉/布局/交互/链路/报错），按对应 PR 分支逐项修补、重跑 Playwright + `STRICT_HEX=1 check_gates.sh`，再重打 `v1-3-2.zip` 复测；
3. 同步承接 Gemini 对 v02 6 份 `requests/` 的复核结论，仅在用户明文批准后启动 `web-app-development` + `generative_ui` 阶段二升级。

UPDATED: 2026-12-05T02:23:00Z
