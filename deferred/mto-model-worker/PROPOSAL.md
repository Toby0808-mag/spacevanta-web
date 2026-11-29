# DEFERRED 提案：mto-model-worker（`mto-model` 后端 Worker 延后登记与建设计划）

- **DEFER_ID：** `mto-model-worker`
- **对应链接登记：** `links/LINKS.md` → `LINK|mto-model|worker|-|DEFERRED|mto-model-worker|...`
- **锚定手稿：** `L5_mto_ecosystem_v02_手册.md`（`L5@v02` §5.1 / §5.2）与 `12_模型资产与全局驱动层协议_v1.0.md` §5
- **当前状态：** `DEFERRED`（未开放 · 严禁在 `workers/mto/` 或 `deferred/mto-model-worker/` 编写任何施工代码）

---

## 1. 用途与职责边界
`mto-model` Worker 负责 MTO 全生态的**建单前规则与提交写入链路**（与已放行 `LINKED` 的 `mto-status` 状态追踪/微调/报价解锁 Worker 严格拆分）：
1. **工作日 SLA 与两段式接力（`CHG-W01` / `CHG-W02`）**：计算并下发 `mto.sla_config`（排除周末与送达市场法定节假日，Track 01 两段式接力，超时前端回落无数字保障句）。
2. **轻意图门槛与日限配额（`CHG-W03`）**：校验 Track 03 轻意图字段，结合现有 `MTO_QUOTA_KV` 限流（默认单 IP 24h ≤ 2 条；若需变更 KV 绑定或规则另走 `requests/CFOPS/`），但严格遵守 KV 五禁，不将幂等状态/价格/库存/运费/订单真相写入 KV。
3. **目标市场进口合规只读预检（`CHG-W06`）**：基于路由市场前缀提供 `mto.import_rules` 前置只读拦截提示，零修改 `protected-data.json`。
4. **24h 幂等建单（`CHG-W07`）**：受理 Track 02 / Track 03 建单请求并强制校验 `Idempotency-Key`（D1 持久去重，重复提交返回 `409` 及原 `reqId`），零 PII 埋点。

## 2. 当前延后理由与降级运行方案
- 2026-11-29 Cloudflare 控制台确认 `mto-model` Worker 尚未开放，用户明确裁决：本期仅拆分放行 `mto-status`（`LINKED`），`mto-model` 维持 `DEFERRED`。
- 在 `mto-model` 开放前：
  - 前端 `mto-mother` / `mto-child-hot` 严格遵守 3000ms 超时与静默降级策略，SLA/进口预检走无硬编码数字保障句与本地只读规则提示，Track 02/03 原位停留确认（`clip_submit_in_place_ack`）完整可用且零报错。
  - 状态追踪、Max 1 Revision（`409`）、72h Quote TTL（`410`）与 `approved` 态本地币种解锁由已放行的 `mto-status` Worker 独立承接。

## 3. 开放条件与后续施工流程（严格双闸）
1. **专项区施工前置**：须待用户在 `gov/` 分支签发 `deferred/mto-model-worker/DEFERRED_APPROVAL.md`（含 `APPROVED_BY: user`）后，Antigravity 方可在 `deferred/mto-model-worker/` 专项隔离区编写草案与契约测试。
2. **正式合入生产前置**：`mto-model` Worker 在 Cloudflare 控制台正式开放且通过联调后，须另行提交/获批 `requests/BACKEND/<id>.approval.md`（`04 §6`）方可移入 `workers/mto/`，并在 `links/LINKS.md` 将状态由 `DEFERRED` 更新为 `LINKED`。
3. **红线声明**：全周期严守 `protected-data.json` 与 `checkout*` 零触碰、KV 五禁、零 PII 及 Stripe 本地币种硬红线。
