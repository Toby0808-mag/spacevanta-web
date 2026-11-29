# MTO 后端接口契约（`contracts/mto.md` · 状态处理段 `mto-status`）

- **锚定手稿：** `L5_mto_ecosystem_v02_手册.md`（`L5@v02` §5）
- **放行范围：** 依据 `mto-worker-v01` 拆分裁决，**本期仅落盘 `mto-status`（`LINKED`）状态处理段**；`mto-model`（建单/SLA/进口预检/幂等）保持 **`DEFERRED`**（`defer_id: mto-model-worker`，提案见 `deferred/mto-model-worker/PROPOSAL.md`，严禁在本期写入 `workers/mto/`）。
- **Worker 标识：** `space-vanta-mto-status`（`https://space-vanta-mto-status.huzetao.workers.dev`，登记于 `links/LINKS.md`）

---

## 1. 已放行端点（`mto-status` · `LINKED`）

### 1.1 `GET /api/mto/:reqId`
- **用途**：供 `/pages/mto-status` 与 Remember 追踪条查询请求当前状态与剩余修改次数。
- **零价格硬红线**：在非过期 `approved` 态之前（`received` / `in_review` / `revision_requested` / `quote_ready` / `quote_expired` / `withdrawn`），响应体**绝对不包含** `localePrice`、`currency`、`quoteTtl` 或任何金额字段。
- **超时自动切态**：若 `quote_expires_at` 已超过 `72h` TTL，查询时同步切入 `quote_expired` 并记零 PII 事件 `mto.expired`。

### 1.2 `POST /api/mto/:reqId/revise`
- **用途**：发起免费微调（`CHG-W04`）。
- **Max 1 Revision 约束**：`revision_count >= max_revisions`（默认 `1`）时必须返回 **`409 REVISION_LIMIT_REACHED`**。
- **旧链即刻作废（`CHG-W05`）**：第 1 次微调成功后，立即清空 `magic_token_hash`、`quote_hkd_minor`、`quote_expires_at`、`approved_at`，旧 Magic Link 永久失效（再次审批返回 `409 MAGIC_LINK_INVALIDATED`）；备注自动脱敏去 email 特征，零 PII。

### 1.3 `POST /api/mto/:reqId/approve`
- **用途**：校验 Magic Link Token（`X-MTO-Magic-Token`）与 `72h` Quote TTL，解锁送达市场本地币种报价（`CHG-W05`）。
- **72h TTL 拦截**：超时必须返回 **`410 QUOTE_EXPIRED`**（无价格字段）并将状态持久化为 `quote_expired`。
- **本地币种与 Stripe 硬红线（`10_全局协议_v2.0` §2）**：
  - 结算币种固定为 `HKD`（自动换算），展示与支付**仅允许送达市场本地币种**（如 `en-us → USD`、`en-gb → GBP`、`en-au → AUD`、`en-ca → CAD`、`en-sg → SGD`、`en-hk → HKD`）。
  - 若送达市场本地币种尚未获 Stripe 确认支持，必须返回 **`422 MARKET_CURRENCY_UNSUPPORTED`** 拦截止步，**严禁上线、严禁以 USD 或其他币种替代**。

---

## 2. 延后端点（`mto-model` · `DEFERRED`）
- `GET /api/mto/config`（`CHG-W01` / `CHG-W02` 工作日 SLA）
- `GET /api/mto/import-check`（`CHG-W06` 进口合规预检）
- `POST /api/mto/request`（`CHG-W03` / `CHG-W07` 轻意图建单与 24h `Idempotency-Key`）
- **状态**：`DEFERRED`（`defer_id: mto-model-worker`），须待用户签发 `deferred/mto-model-worker/DEFERRED_APPROVAL.md` 及对应 `BACKEND` 批准后另行落盘。

---

## 3. 安全、存储与运维红线
- **数据隔离**：`protected-data.json` 与 `checkout*` 全线零触碰；D1 仅读写独立 `mto_requests` / `mto_status_events` 表。
- **KV 五禁**：价格、库存、运费、幂等状态、订单真相五类数据绝不入 KV，全部落 D1。
- **零 PII**：响应与事件表（`mto.revised` / `mto.approved` / `mto.expired`）严禁含明文 email、电话、地址或原始 IP。
- **非默认 CF/KV 配置**：凡需新增/修改 KV 绑定、CORS、Access 或路由规则，必须先走 `requests/CFOPS/<id>.request.md` 获用户批准。
