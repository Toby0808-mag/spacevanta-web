# VERIFY_mto_status.md（`mto-status` 后端拆分放行验证报告 · L5@v02）

- **模块与范围：** `workers/mto-status/` + `contracts/mto.md` 状态处理段（仅放行 `mto-status` `LINKED`；`mto-model` 严格维持 `DEFERRED`，`workers/mto/` 变更文件数 = `0`）
- **依据手稿与审批指针：** `L5_mto_ecosystem_v02_手册.md`（`L5@v02` §5）、`requests/BACKEND/mto-worker-v01.review.md` §四、`delivery/ag-mto-status-L5v02/BACKEND_APPROVAL.txt`（`REQUEST: mto-worker-v01`）
- **分支：** `ag/mto-status-L5v02`
- **日期：** 2026-11-29

---

## 一、契约单测结果（`node --test workers/mto-status/test/mto-status.test.mjs`）

| 编号 | 验证项 | 预期与硬红线 | 实测结果 |
|---|---|---|---|
| **T-01** | 审批前零价格泄露 | `GET /api/mto/:reqId` 在 `quote_ready`（未 `approved`）态下不得返回 `localePrice` / `currency` / `quoteTtl` / `quote_hkd_minor` | **PASS**（4 字段全未输出） |
| **T-02** | Max 1 Revision & 旧链作废 | 第 1 次 `POST /revise` 成功（`revisionCount = 1`），备注自动脱敏去 email，立即清空旧 `magic_token_hash`（旧 Magic Link 审批返回 `409 MAGIC_LINK_INVALIDATED`）；第 2 次 `POST /revise` 返回 **`409 REVISION_LIMIT_REACHED`** | **PASS** |
| **T-03** | 72h Quote TTL & 本地币种解锁 | 有效期内 `POST /approve` 返回 `200` 并解锁送达市场本地币种（`en-gb → GBP 151.80`，结算币种 `HKD`，`71h window`）；超 72h 返回 **`410 QUOTE_EXPIRED`**（无价格字段且状态落库 `quote_expired`） | **PASS** |
| **T-04** | Stripe 不支持币种禁上线/禁替代 | 未在 Stripe 确认支持清单内的市场（如 `en-xx`）返回 **`422 MARKET_CURRENCY_UNSUPPORTED`**，严禁回退 USD 或其他币种替代 | **PASS** |

- 总计：**4/4 PASS · 0 FAIL**。

---

## 二、安全、合规与门禁说明

- **`protected-data.json` 与 `checkout*`：** `0` 触碰。
- **`workers/mto/`（`mto-model` DEFERRED）：** `0` 文件写入。
- **KV 五禁与零 PII：** 本 Worker 仅使用 Cloudflare D1 独立表（`mto_requests` / `mto_status_events`），未写入任何 KV 命名空间，未新增任何非默认 CF/KV 配置（若后续需变更 CF/KV 绑定另走 `requests/CFOPS/`）；备注与事件表零明文 email/PII。
- **CI 批准链前置说明：** 本分支已落盘 `delivery/ag-mto-status-L5v02/BACKEND_APPROVAL.txt`（`REQUEST: mto-worker-v01`），其余全部门禁（`learning-log`、`delivery-manifest`、`code-checklist`、`links`、`paths`、`model-gate`、`STRICT_HEX=1`）均已全绿；待用户侧 `gov/` 分支将 `requests/BACKEND/mto-worker-v01.approval.md`（含 `APPROVED_BY: user`）合入 `main` 后，`scripts/request_check.py` 将自动全绿放行合入。
