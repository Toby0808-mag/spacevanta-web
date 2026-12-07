# Codex 变更审批与留痕协议 v1.0（新增 · v4.3）

版本：v1.0 · 日期：2026-12-06 · 状态：正式 · 适用：Codex 对 **GitHub 仓库**与 **Cloudflare**（Worker、D1、R2、KV、路由、绑定、Access、缓存规则等）的一切变更。
上位依据：00 总协议 §5（红线）、20 Codex 施工协议（v1.1）、11 交付协议 §9–§10、12 §3 CFOPS。

## 1. 权限矩阵（严格约束）

| 动作 | 对象 | 用户批准 | 执行者 | 备注 |
|---|---|---|---|---|
| 读取 | 仓库任意分支；Drive（只读）；Cloudflare 只读（列表、schema、日志、只读查询） | 不需要 | Codex | 不得把客户数据、订单明细、密钥导出到仓库或送审材料；优先读 schema 与聚合 |
| **新增**（Add） | 仓库：仅限 `cx/`、`cx-u/`、`cx-p3/` 工作分支，按三端路径（§8） | 不需要 | Codex | 新增文件须在本分支内，不得直接落在 main |
| **修改**（Modify）已有文件 | 仓库任一分支 | **需要** | Codex（批准后） | 须有 `REPO-MOD` 批准单，逐条列出文件 |
| **删除**（Delete） | 仓库任一内容 | **需要** | Codex（批准后） | 须有 `REPO-DEL` 批准单 |
| **合入**（Merge） | main 或任何受保护分支 | **需要** | 用户合入，或 Codex 在 `MERGE` 批准后合入 | 须有 `MERGE` 批准单 |
| **Cloudflare 变更** | Worker 部署/回滚、D1 写入/迁移/删除、R2 put/delete、KV 写、路由、绑定、Access、缓存规则、域名 | **需要**（每次） | Codex（批准后） | 须有 `CF` 批准单，命令逐条列明 |
| Cloudflare 本地沙盒 | `wrangler dev --local`、`d1 … --local` | 不需要 | Codex | 不连生产 |
| 密钥与凭据 | secret 的值、`wrangler login` | 不适用 | **用户** | Codex 不接触任何密钥值 |

**原则**：Codex 可以自主"添加"，但任何"改、删、合、上线"都需要用户的明文批准。

## 2. 批准单（Approval）

批准单只能由用户经 **gov 分支**提交（gate 会拒绝 cx 分支提交的批准单）。存放路径与类型：

| 类型 | 文件 | 必填字段 |
|---|---|---|
| 修改已有文件 | `approvals/REPO-MOD-<id>.approval.md` | `APPROVED_BY: user`、`SCOPE`、`FILES:`（逐条路径或以 `/` 结尾的目录前缀）、`ROLLBACK` |
| 删除 | `approvals/REPO-DEL-<id>.approval.md` | 同上，并列明删除原因 |
| 合入 | `approvals/MERGE-<分支安全名>.approval.md` | `APPROVED_BY: user`、`BRANCH`、`CHECKS_PASSED: yes` |
| Cloudflare | `approvals/CF-<id>.approval.md` | `APPROVED_BY: user`、`RESOURCES`、`CMDS:`（**逐条完整命令**）、`ROLLBACK`、`EXPIRES`（默认 72 小时） |

Codex 的申请写在 `approvals/<类型>-<id>.request.md`（同样放在 cx 分支，但它**不构成批准**）。申请须含：WHAT（做什么）、WHY、FILES 或 CMDS、RISK、ROLLBACK、VERIFY_PLAN。

## 3. 在线说明与 CHANGE_NOTE（每次修改后强制）

每完成一次修改（仓库或 Cloudflare），Codex 必须依次完成：

1. **在线说明**：在对应的申请/PR 描述里，按 `docs/templates/CHANGE_NOTE_TEMPLATE.md` 的结构写清：变更事项、变更内容（文件或资源清单）、原因、影响范围、验证结果、回滚步骤、未完成项。
2. **CHANGE_NOTE.md 入库**：在本分支写入 `delivery/<分支安全名>/CHANGE_NOTE.md`（分支安全名 = 分支名中的 `/` 换成 `-`，与 11 §9 一致）。文件内容与在线说明一致，并附验证记录。

gate 检查：本分支只要改动了 `workers/`、`contracts/`、`web/`、`assets/`、`design/`、`scripts/`、`docs/protocols/` 或任何 Cloudflare 相关登记（`workers/REGISTRY.md`、`web-paths.json`），就必须存在 CHANGE_NOTE.md。

## 4. 验证、合入与 .md 清理（只保留成功节点）

1. 验证未通过：**不得**合入。CHANGE_NOTE.md 保留，记录失败现象与处理；不得以"删除 CHANGE_NOTE"掩盖失败。
2. 验证通过且用户给出 `MERGE` 批准后：合入提交中**删除** `delivery/<分支安全名>/CHANGE_NOTE.md`（`git rm`）。
3. 合入后，main 的历史只保留**成功节点**（合入提交本身，提交信息写明分支名、批准单编号与验证结论）。CHANGE_NOTE 的内容不再保留在 main 的文件树中。
4. 不得强推（force push）、改写历史或删除提交来"清理"记录。

## 5. Cloudflare 变更流程

1. Codex 写 `approvals/CF-<id>.request.md`，列出逐条命令与资源 ID、回滚命令、验证方式（如 `/health`、只读查询）。
2. 用户在 gov 分支提交 `approvals/CF-<id>.approval.md`（`CMDS:` 与申请逐字一致）。未批准或批准单过期（`EXPIRES`）即**停止**。
3. 执行时，每条命令在 `delivery/<分支安全名>/TOOL_LOG.md` 中写一行 `CMD: <命令>  APPROVAL: CF-<id>`，命令须与批准单逐字一致（tool_policy_check 校验）。
4. 执行后验证，并按 §3 写在线说明与 CHANGE_NOTE。
5. 若验证失败：按批准单中的 ROLLBACK 回滚（回滚命令已在批准单内即可直接执行；超出批准单的回滚须另行申请）。
6. 批准单的 `STATUS` 由用户在完成后改为 `DONE`。

D1/R2/KV 的**删除**与**不可逆写入**，须在批准单中注明"不可逆"并附备份或导出确认；未注明则不得执行。

## 6. 禁止事项

1. 自我批准：Codex 不得创建、修改或补写任何 `*.approval.md`，也不得在 cx 分支提交批准单。
2. 批准单之外的变更：超出 `FILES` 或 `CMDS` 的任何改动，即使"顺手"，也是违规。
3. 绕过闸门：不得使用 `--no-verify`、删除或修改 `.github/workflows/`、`scripts/check_gates.sh` 等闸门文件来通过检查（这些文件的修改本身需要 REPO-MOD 批准）。
4. 导出数据：不得把生产数据（客户、订单、支付）写入仓库、日志或送审材料。
5. 接触密钥值：不得读取、生成、打印或提交 secret 值。
6. 无批准的生产写入：包括"清理""修复数据""临时开关"等理由，一律须先申请。

## 7. 违规处置

若发生未经批准的变更：Codex 须**立即停止**后续变更，在在线说明中如实披露（文件、资源、时间、影响），并写 CHANGE_NOTE。是否回滚由用户决定。不得再通过新的未批准变更"修正"前一次违规。

## 8. 三端交付路径（Codex 的变更如何进入各端）

| 端 | 本协议下的路径 | 谁写 |
|---|---|---|
| GitHub | 按 11 §2、§10：`delivery/<分支安全名>/`（MANIFEST、CHANGE_NOTE、TOOL_LOG）；代码与契约在对应目录；申请与批准在 `requests/`、`approvals/` | Codex（新增）；用户（批准与合入） |
| Drive | 仅用于给 Gemini 的文档与设计资料（`sv-*` 根），Codex **只读** | 用户替换 |
| Cloudflare | Worker、D1、R2、KV、路由等资源，按 12 §3 CFOPS 登记与 §5 流程执行 | Codex（批准后）；凭据由用户 |

## 9. 与其他协议的关系

- 20 Codex 施工协议 v1.1：职责与自检；本协议为其**审批与留痕**部分。
- 14 Worker 协议 v2.1：部署与回滚清单；Cloudflare 执行须经本协议 §5。
- 24 工具规则 v1.1：`TOOL_POLICY.json` 中 approval-gated 的命令必须带 `APPROVAL: CF-<id>`。
- 11 交付协议 v2.2：三端路径与上传人登记。
- 12 模型资产与驱动层 v1.1：CFOPS 明细格式与执行方式。
