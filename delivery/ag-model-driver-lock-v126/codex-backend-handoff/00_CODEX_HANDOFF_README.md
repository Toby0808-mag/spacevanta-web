# SpaceVanta 后端数据与 Worker 施工交接总册（移交 Codex 团队 · 协议 v4.2）

- **生成时间**：`2026-12-04T09:26:58Z`
- **生成方**：Antigravity（前端施工总方，按协议 `04 §6` 与 `20 §6` 输出接口需求、现网基线与扩容方向）
- **接手方**：Codex（后端施工与安全兜底，分支 `cx/*`、`cx-u/*`、`cx-p3/*`）
- **遵循协议**：`docs/protocols/00_总协议_v4.2.md`、`14_Worker开发与维护协议_v2.0.md`、`20_Codex后端施工与安全协议_v1.0.md`、`22_自动跑与可能性延伸协议_v1.1.md`、`23_精密化加固P3协议_v1.0.md`、`24_工具调用规则_v1.0.md`

## 一、核心分工与红线
1. **后端归 Codex**：`workers/`、`contracts/ENDPOINTS.md`、真实数据读取与对齐、D1 迁移、资金/订单/资源签名/权限安全兜底。
2. **前端归 Antigravity**：`web/`、`assets/3d/`、全局模型驱动层（`public/sv-driver/`）与页面交互。双方只通过 `contracts/ENDPOINTS.md` 契约衔接，前端不碰 `workers/`，后端不改前端视觉层。
3. **工具与生产红线（协议 24）**：
   - 本地沙盒严格使用白名单工具（本地模式 `--local`）；
   - 任何生产环境发布、密钥设置、生产 D1 / KV / R2 写入均由 **用户执行**，Codex 只交付代码、迁移 SQL、验证报告与 `DEPLOY.md`；
   - `protected-data.json` 所列受保护源数据（如 shipping 费率明细）禁止改动；
   - 涉及真实数据的改动必须先跑通只读快照模拟轮（`verify/cx/WORKER_SANDBOX_R<n>.md`，标注 `MODE: SIM_REAL_DATA`）与安全自检（`verify/cx/SECURITY_SELF_CHECK_R<n>.md`），经用户明文批准后合入。

## 二、本交接包目录说明
| 文件 | 内容 |
|---|---|
| `00_CODEX_HANDOFF_README.md` | 本总册与协议边界 |
| `01_WORKERS_BASELINE_AND_TEST_STATUS.md` | 7 个 Worker 基线版本、绑定/D1/KV/Cron/密钥名、已跑测内容与现存阻塞点 |
| `02_FRONTEND_API_CONTRACT_REQUIREMENTS.md` | 前端（Catalog / Collection / Bundle / MTO / Scene / Cart / Season / Privilege）对后端的精确接口与字段需求 |
| `03_MECHANISMS_AND_EXPANSION_ROADMAP.md` | 现有机制拆解、Bundle Pool 扩容与 Catalog 单一来源迁流路线图（Phase A–D） |
| `04_R2_CDN_ASSET_AUDIT_AND_CFOPS.md` | 2026-12-04 R2 自定义域（`assets.spacevanta.com`）全量实测状态、缺失键清单与 CFOPS 缓存规则扩容清单 |
| `baseline_snapshot/` | 7 个 Worker 基线源码、`contracts/ENDPOINTS.md`、历史 `deferred/def-*-wk-*/PROPOSAL.md`、`protected-data.json` 与 `tools/TOOL_POLICY.json` 只读快照 |
| `交付元数据/UPLOAD_SOURCE.md` | 协议 11 v2.1 §9 上传人登记 |
| `交付元数据/SHA256SUMS.txt` | 全包文件 SHA-256 校验表 |
