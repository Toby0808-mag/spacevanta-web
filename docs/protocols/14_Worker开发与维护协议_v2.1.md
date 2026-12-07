# Worker 开发与维护协议 v2.0

更新：2026-12-06（v4.3）· 替换 v2.0 · 施工方：**Codex**（原 Antigravity 负责的 Cloudflare / Workers 已移交）· Cloudflare 变更须经 25 批准。

适用：Cloudflare Workers 的**开发、维护、更改**。施工归 Codex（20）。Antigravity 只消费端点契约，不改 worker。登记见 `workers/REGISTRY.md`，端点契约见 `contracts/ENDPOINTS.md`（由 Codex 维护）。

## 1. 谁做什么
| 事 | 谁 |
|---|---|
| 写代码、测试、迁移、部署清单、沙盒（含模拟轮）、自检 | **Codex** |
| 方案架构复核（新建 worker / major 变更时，**默认推荐**，非必经） | ChatGPT（19），打回按补丁重作 |
| 前端对接（界面、视觉、功能、调用） | Antigravity（只读契约，不改后端） |
| 批准；Cloudflare 部署/回滚/数据变更的执行（须 CF 批准单，25 §5）；绑定、变量、密钥**值**的设置 | 批准：**用户**；执行：**Codex**（批准后）；密钥值：**用户** |
| 审 Antigravity 涉及 Worker 权限的 diff | Codex（20 §4） |

Gemini 不复核 Worker 申请（沿用 v3.9）。Codex **不审自己写的 worker 代码**：自检结果写入沙盒与自检文件，由用户批准。

## 2. 目录与文件约定
```
workers/<name>/
  src/index.js            入口（单文件也可，现有 worker 多为单文件）
  wrangler.toml           绑定与变量（不含密钥；database_id 等非密钥可写）
  README.md               用途、路由、绑定、变量与密钥的"名字"（不写值）
  CONTRACT.md             公共路由的契约（同步到 contracts/ENDPOINTS.md）
  CHANGELOG.md            版本记录
  migrations/NNNN_<名>.sql        只增不改的表结构变更；另附 .console.sql（单行版，见 §3）
  tests/                  测试
  DEPLOY.md               每次发布的部署与回滚清单
```
**SQL、wrangler.toml、测试、CHANGELOG、DEPLOY 由 Codex 在施工各 worker 时重建**：以仓库基线源码为准——表结构从源码里的 `CREATE TABLE`/`ensureSchema` 与查询语句整理成 `migrations/`；绑定与变量从 `REGISTRY.md` 的名字整理成 `wrangler.toml`（不含密钥）；测试按各 worker 的路由与契约重写。与线上 D1 对账只用**只读**查询（如 `PRAGMA table_info`、`SELECT count(*)`），**不得对线上库跑建表/改表/删数据**，那是 CFOPS 操作，要用户批准。重建出的内容不能改变现有行为；与基线不一致处写进验证报告。

命名：Cloudflare 名 `space-vanta-<name>`，仓库目录 `<name>`。未开放的 worker 在 `deferred/<id>/` 施工，开放后才移入 `workers/`（移入需 BACKEND 批准）。

## 2A. 本地工具（v4.3，24）
agent（Codex）只可用 `wrangler dev --local` 与 `wrangler d1 … --local` 做沙盒。`wrangler login` 与 secret 的值由用户自行设置；`deploy`、远程 D1/KV/R2 写入等须按 25 §5 取得 CF 批准单后由 Codex 执行（24 §3）。

## 3. 写法规范
1. **稳定性与资金第一**（项目文档 08）：任何失败（超时、数据异常、脚本报错）→ 前台回到"常规店"；公共路由对前台只做 3 秒内可返回的事；读失败保留上一份好数据；**不得阻塞结账**。资金路径失败默认**拒绝而非放行**（20 §2）。
2. **公共 API**：GET/POST JSON；金额类字段必须带 `currency`（ISO）；缓存头明确（例如 60 秒，失败降级更短）；限流写明；CORS 只放行我们的站点来源。
3. **必备路由**：`GET /health`（只读、不泄露密钥与数据）、`GET /version`（worker 版本与 schema 版本）。
4. **管理路由**：新的管理路由用**请求头**鉴权，不用 URL 参数（现有 `?k=ADMIN_KEY` 保留到迁 Cloudflare Access 为止）；管理页内嵌 JS 为字符串拼接时：不得出现反引号、`${`、反斜杠，且必须在真实浏览器里执行验证。
5. **数据规则不写死**：运费、门槛、时效、节日窗口一律读 worker / D1（shipping 是时效与运费的单一来源），不在代码里复制一份。
6. **服务绑定优先于公网 URL**（如 `SHIP`、`FESTIVAL`）；绑定方向在 README 写明。
7. **密钥**：只在 Cloudflare 里设；仓库里只出现密钥的名字。
8. **D1**：结构变更写 migrations（只增不改；改/删已有表或列属于"机制变更"，需 BACKEND 批准并先备份）；控制台输入框是单行，需提供单行版 SQL，带 `--` 注释的 SQL 会被整段注释，查询写在一行。
9. **受保护的现有源数据**（`protected-data.json`，如 shipping details）：不得改；只读引用或经批准迁移。

## 4. 变更分级与流程
| 级 | 含义 | 例子 | 流程 |
|---|---|---|---|
| patch | 修 bug，不改契约 | 修正计算错误 | BACKEND 申请（KIND: MECHANISM）→ 用户批准 |
| minor | 向后兼容的新增 | 新增字段/路由/表 | 同上；更新 CONTRACT.md |
| major | 破坏性：删改字段/路由、改表结构、改绑定 | 改名字段、废除 worker | 同上，且必须写迁移与回滚、给前台留兼容期 |
| new / abolish | 新增 / 废除 worker | NEW_WORKER / ABOLISH_WORKER | 同上；废除前确认无调用方 |

共同要求：
0. **沙盒（每轮必做，Codex 自行完成）**：Codex 每轮自行跑沙盒并提交 `verify/cx/WORKER_SANDBOX_R<n>.md`。**涉及真实数据的改动**：先在**模拟轮**（只读快照，见 20 §3A）拉取数据、跑通全部测试，才可提交交付；模拟轮结果同样写入该文件。字段：`ROUND`、`WORKER`、`SANDBOX: PASS|PARTIAL|FAIL`；逐项 `TEST|<名称>|PASS` 或 `TEST|<名称>|FAIL`；**每个 FAIL 必须有一行 `UNRESOLVED: <名称>: <原因与处理建议>`**。沙盒默认用本地工具与本地数据（17 的 T07）；真实数据只能经模拟轮的只读快照读取，不得直接连生产库写入。没有该文件，CI 拒绝该轮 worker 改动合入。用户批准后方可合入。
1. **申请**：`requests/BACKEND/<id>.request.md`（KIND、TARGET、REASON、BENEFITS、RISKS、ROLLBACK）；**无需 Gemini 复核**；用户批准（`.approval.md`，含 `APPROVED_BY: user`）；施工分支写 `delivery/<分支安全名>/BACKEND_APPROVAL.txt`（`REQUEST: <id>`；分支安全名：`cx/x` → `cx-x`）。
2. **版本**：每个 worker 一条递增版本号 `<name>-rNNN`，写进 CHANGELOG 与 `/version`。
3. **测试**：全部既有测试 + 新增；worker 之间用契约测试（如节日 worker ↔ shipping 的端到端）。
4. **影响收款/运费**的改动：**先真实下单测一单**（US 先行）再放开；先"只读/试运行"，再开放。
5. **部署顺序**：先文件、后数据；每一步可回滚（开关变量，如 `FESTIVAL_POOL_ENABLED`）。
6. **DEPLOY.md** 必须列出：本次要改的绑定/变量/密钥/迁移、顺序、验证（`/health`）、回滚步骤。Cloudflare 里**默认之外**的配置（KV、CORS、Access、新绑定等）先登记 CFOPS 明细（12 §3），批准后按 25 §5 执行并写 CHANGE_NOTE（25 §3）。
7. **契约只增不改**：删改要走 major，并给前台至少一个版本的兼容期。
8. **中途交接**：若 Codex 算力或额度中断，写 `STATUS: HANDOVER` 与 `SCOPE:`（只能是后端路径），**Cursor 接管需用户明确批准**（见说明，默认不接管）。

## 5. 维护
- 每个 worker 的 CHANGELOG 与 REGISTRY 同步更新；绑定/变量变化当次更新 REGISTRY。
- 监控：`/health`、Cloudflare 观测（Observability）；读失败/超时计数建议记录。
- 汇率、时限等跨 worker 的数据只保留一份来源（见各 worker 任务单）。

## 6. 任务单
- market-festival：`workers/market-festival/BRIEF.md`（从基础模版到 1.0 候选）。
- mto-status：`workers/mto-status/MAINTENANCE.md`。
- catalog、mto-model：`deferred/<id>/PROPOSAL.md`（未开放；批准前只登记提案）。
- 新增任务单放对应 worker 目录，写明"已知事实 / 推测 / 待你回答"，不编造用途。

## 7. CI 能检查与不能检查
能：改 `workers/`、`contracts/` 必须有已批准的 BACKEND 申请；受保护数据不可改；未批准不得在 `deferred/` 施工；`cx/` 分支沙盒文件存在；固定路径、模型体积等。
不能：代码是否符合写法规范、测试是否真的跑过、部署是否按清单执行、前台链接是否真的连通——靠 Codex 的验证报告（`verify/cx/`）、Codex 自检与用户抽查。
