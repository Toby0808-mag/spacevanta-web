# SpaceVanta 协议仓库 · v4.3（正式版）

**阅读入口：`docs/protocols/00_总协议_v4.3.md`**，之后按编号阅读分协议。

## 角色（v4.3）
- **Gemini**：网页与 3D 生态业务、商品建模的 L1–L5 全流程，负责 L4 复核（不施工）。
- **Antigravity**：前端施工（视觉、功能、交互全部）。
- **Codex**：后端施工（真实数据、前端接口与契约、Worker、智能体后端、权限/支付/资源签名）与安全/资金兜底；可读取 GitHub、Drive（只读）、Cloudflare（只读）；修改、删除、合入与 Cloudflare 变更须用户批准（25）；第二轮 P3 精密化加固（23）。
- **ChatGPT**：技术逻辑与合规顾问（只审不写）。
- **用户**：唯一批准人；部署与生产写入（Wrangler、D1/KV/R2）由用户执行。
- **Cursor**：暂停，不启动（05）。

## 目录
- `docs/protocols/`：协议（当前版本）。
- `docs/guides/`：本机工具安装明细。
- `design/`：设计件（L3/L4/L5），由 design/ 分支落盘。
- `web/`、`assets/3d/`、`workers/`、`contracts/`、`deferred/`、`links/`：施工产物。
- `p3/`：Codex 精密化加固的补丁输出（23，非破坏性）。
- `requests/`、`review/`、`quota/`：申请、复核与配额台账。
- `approvals/`：用户批准单（仅 gov 分支提交）与模板（25）。
- `tools/TOOL_POLICY.json`：工具白名单与禁止模式（24）。
- `scripts/`：CI 闸门与工具（`check_gates.sh`、`poss_classify.py`、`p3_check.py`、`tool_policy_check.py`、`codex_quota_estimate.py` 等）。
- `.github/workflows/`：`gates.yml`（全部 PR）、`poss-gate.yml`（延伸分支）。
- `AGENTS.md`：所有智能体通用入口。
- `docs/templates/`：CHANGE_NOTE 模板。
- `INCREMENT_MANIFEST.md`：本版相对 v4.2 的新增、替换、删除清单。

## 分支前缀
`ag/`、`ag-u/`、`cx/`、`cx-u/`、`cx-p3/`、`design/`、`gov/`（`cu/`、`cu-u/` 已暂停）。

## 版本记录
- `说明_v4.3.md`：v4.3 正式说明（Codex 权限与审批、网站搭建说明对齐 Gemini）。
- `说明_v4.2.md`：v4.2 正式说明（含 v4.3 补充）。
- 历史说明：`说明_v3.*.md`、`说明_v4.0.md`、`说明_v4.1.md`。
- v4.1 及更早版本已弃用，仅留档于上一级 `_deprecated/`。
