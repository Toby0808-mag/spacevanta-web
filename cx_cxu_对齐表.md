# cx / cx-u / cx-p3 对齐表（v4.2 正式版，含 v4.3 补充）

日期：2026-12-04 · 冲突一律以 v4.2 为准 · 状态标记：**changed** = 本次修改；**added** = 本次新增支持；**unchanged** = 已核对，无需改动（角色无关或不涉及 cx）。
核对方式：逐文件 `py_compile` / `bash -n`，并核对源码中的实际分支与角色分支（见"证据"列）。本表为静态核对加本地用例，真实 CI 结果以仓库 PR 为准。

## 一、分支与角色
| 分支前缀 | 角色 | 用途 | 状态 |
|---|---|---|---|
| `cx/` | Codex 施工 | 后端施工（workers/、contracts/，真实数据经模拟轮） | unchanged（v4.2 已生效） |
| `cx-u/` | Codex 自动跑（UMODE） | U2 自动跑；POSS 延伸草稿（`cx-u/poss-<id>`，EXT=1） | unchanged（22 v1.1） |
| `cx-p3/` | Codex P3 精密化加固 | 只写 `p3/<item>/`，不改原文件（23） | **added（v4.3）** |
| `ag/`、`ag-u/` | Antigravity 前端 | web/、assets/3d/，U 自动跑 | unchanged |
| `cu/`、`cu-u/` | Cursor（暂停） | 历史保留，拒绝新提交 | unchanged |

## 二、脚本逐项对齐
| 文件 | cx | cx-u | cx-p3 | 状态 | 证据（源码位置） |
|---|---|---|---|---|---|
| `scripts/check_gates.sh` | 角色 cx；路径白名单；Worker 沙盒与自检闸 | UMODE；u-runs/cx、learning/codex、requests/POSS；EXT 延伸草稿 | P3=1 分支；allowed() 只放行 p3/、requests/P3/、u-runs/cx/、verify/cx/、learning/codex/、delivery/cx-p3-*；P3 申请闸；工具政策闸 | changed | `cx-p3/*)` 分支行；`allowed(){` 内 P3 块；`p3_check.py`、`tool_policy_check.py` 调用段 |
| POSS 延伸闸（check_gates 内） | 申报 EST 判定 + 实际 diff 夹带核对 | 拦截 HARD 与 deferred | — | unchanged（v4.2） | `poss-` 分支段，调用 `poss_classify.py --base --head` |
| `scripts/poss_classify.py` | 申报判定 + 实际 diff 夹带 | 同左（闸门入口） | — | unchanged（v4.2） | `actual()` 函数（夹带检测） |
| `scripts/p3_check.py` | P3 申请校验 | — | 校验 BASELINE≥80、TARGET 95–120、EST≤35、STATEMENT | **added（v4.3）** | 新文件 |
| `scripts/tool_policy_check.py` | 扫描交付/验证文本与 TOOL_LOG | 同左 | 同左 | **added（v4.3）** | 读 `tools/TOOL_POLICY.json` |
| `scripts/request_check.py` | cx 施工方；BACKEND 与 workers 沙盒 | 角色含 cx-u；`.deferred.md` 命名 | 角色含 cx-p3；P3 类型与必填字段 | changed（v4.3 补 cx-p3 与 P3） | 三处角色元组含 `'cx-p3'`；`REQ['P3']` |
| `scripts/global_scan.py` | cx 不得改 web/、assets/3d | 归为 cx，同样检查 | 归为 cx（只写 p3/，不触前端） | changed（v4.3 角色归一） | `split('-')[0]` 归一化行 |
| `scripts/tools_check.py` | cx 改 workers/ 须 TOOLS.md | 归为 cx（POSS 写 workers 同样须登记） | 归为 cx | changed（v4.3 角色归一） | 实测：`cx-u/poss-P1c` 缺 TOOLS.md 即 FAIL |
| `scripts/delivery_final.py` | 角色无关；FINAL 校验 UPLOAD_SOURCE（11 v2.1 §9） | 不适用（UMODE 不进交付闸） | 路径 `delivery/cx-p3-<id>/FINAL.md` | changed（v4.2，已核对） | `check()` 与 `UPLOAD_SOURCE` 行 |
| `scripts/delivery_manifest.py` | 角色无关，`delivery/<分支安全名>/MANIFEST.md` | 不适用 | 同左 | unchanged | 分支安全名 `replace('/','-')` |
| `scripts/learning_log.py` | 施工方 DIRS 含 cx → codex；基线 B001/B002 | UMODE 不进学习闸 | 按 ROLE=cx 记录 | unchanged（v4.2 已有） | `DIRS = {'ag','cx','cu'}` |
| `scripts/code_checklist.py` | role_of：workers/、contracts/、verify/cx/、learning/codex/ → cx | — | `p3/` → cx（v4.3 补充） | changed（v4.3 补 p3/） | `role_of()` |
| `scripts/chain_check.py` | `--role cx`；Worker 链路归 Codex | 同左 | — | unchanged（v4.2） | `role in ('cu','cx','both')` |
| `scripts/u_quota.py` | DIR owner 允许 cx | 同左 | — | unchanged（v4.2） | `owner in ('ag','cu','cx')` |
| `scripts/codex_quota_estimate.py` | CX 池估量（Plus 口径，含 Usage 快照） | — | P3 批次 ≤35 条 | changed（v4.2） | `--usage-*` 参数 |
| `scripts/quota_estimate.py` | AG 池估量 | — | — | unchanged | AG 池不变 |
| `scripts/links_check.py` | 角色无关 | 同左 | 同左 | unchanged | — |
| `scripts/paths_check.py` | 仅 gov 特殊处理 | 同左 | 同左 | unchanged | — |
| `scripts/model_gate.py` | 角色无关（.glb 技术闸） | 同左 | 同左 | unchanged | — |
| `scripts/gemini_unpack.py` | 角色无关（交付包还原） | 不适用 | 不适用 | unchanged | — |
| `.github/workflows/gates.yml` | 全部 PR 跑 check_gates.sh（含 POSS、P3、工具政策） | 同左 | 同左 | unchanged（闸门已内含新规则） | 见下方"真实 CI"段 |
| `.github/workflows/poss-gate.yml` | `*poss-*` 分支 PR 跑 POSS 判定与夹带核对 | 同左 | — | unchanged（v4.2） | — |

## 三、协议文本对齐
| 文件 | 修正 | 状态 |
|---|---|---|
| 00 总协议 | 更名 `00_总协议_v4.2.md`；加入 23、24；分支表含 cx-p3 | changed（v4.3） |
| 03 软特效 | 版本/日期对齐 v4.3；P3 不得改变已批准 ZONE/INTENSITY 与 L5 效果 | changed（版本与边界） |
| 09 施工记录 | 版本/日期对齐；新增 6A（P3 与工具记录路径） | changed |
| 10 全局协议 | 版本/日期/交叉引用对齐 v4.3（内容无变更） | changed（版本） |
| 12 模型资产 | 版本/日期对齐；P3 不改 MODEL_MANIFEST 与 assets/3d 原文件；Cloudflare 侧归 Codex、批准归用户（已对齐） | changed（版本与边界） |
| 14 Worker | 新增 §2A 本地工具（仅 --local） | changed |
| 17 工具 | 版本/日期对齐；新增 tool-4；T07 注明禁用项 | changed |
| 20 Codex | 新增 §0A（P3）、§1 职责含 P3 | changed |
| 23 P3 | 新增 | added |
| 24 工具规则 | 新增 | added |
| `.agent/rules/ownership.md`、`AGENTS.md` | cx-p3、P3、工具白名单 | changed |

## 四、真实 CI 与本地用例
- **真实 CI workflow**：`.github/workflows/gates.yml`（所有 PR 执行 `scripts/check_gates.sh`，内含 POSS 闸、P3 闸、工具政策闸、cx 沙盒与自检闸）；`.github/workflows/poss-gate.yml`（`*poss-*` 分支额外执行 POSS 判定与夹带核对）。
- **本地三用例（POSS 延伸闸门）**：

| 用例 | 分支 | 申报 | 实际 diff | 结果 |
|---|---|---|---|---|
| A 纯 EASY | `cx-u/poss-P1` | backend | 只改 u-runs/ | **exit 0**，EASY，放行 |
| B 申报 HARD | `cx-u/poss-P2` | security | 只改 u-runs/ | **exit 1**，HARD，拦截 |
| C EASY 夹带 HARD | `cx-u/poss-P1c` | backend（EASY） | workers/ 新增"签名"内容 | **exit 1**，实际判 HARD（夹带 security），拦截 |

- **本地 P3 用例**：合规 `cx-p3/t1` exit 0；越界改 docs/README.md exit 1；基线 70 exit 1；单批 50 条 exit 1。
- **本地工具政策用例**：`wrangler dev --local` 与 `npx playwright test` 通过；`wrangler deploy --env production` 与 `npm install -g` 拦截。

注意：以上为本地临时仓库的验证，不等于 GitHub 上的 CI 已运行。
