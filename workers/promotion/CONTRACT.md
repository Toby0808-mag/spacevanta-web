# space-vanta-promotion (`Privilege` v02) 公共路由契约（同步至 `contracts/ENDPOINTS.md`）

版本：`promotion-r003` · 契约：`2.1.0`（完全向后兼容 `2.0.0`）

## 1. 公开接口（CORS 仅放行商店白名单，<=3000ms 下游超时静默降级，支持 `?sv_kv=off`）

| 方法 路径 | 鉴权 / 参数 | 响应摘要 |
|---|---|---|
| `GET /privilege/hub?market={market}&season={auto\|off}` | 可选 `X-SV-Customer-Id/Email/Ts/Sig` 或 `customerToken`（缺签/错签强制 `PREVIEW_GUEST`）；响应头固定 `Cache-Control: no-store` + `Vary: Origin, X-SV-Customer-Id, X-SV-Customer-Sig` | `{ ok, market, currency, authMode, degraded, passbook, mechanisms[], ledgerHistory[], fairUseFaq[], operatorDisclosure }`；试吃池每项含 `formFactor`（默认 `tasting_sachet`）、`labReportRef`/`labReportId`、`shoplineHandle`、`checkoutReady`；D1 新增裂变实例自动带 `fissionInstance: true`、`codeLabel` |
| `POST /privilege/preselect` | 必须有效会员身份（访客返回 `403 onlyPreview: true`） | 校验市场合规性并写入 `preselected_sku`，返回 HMAC 签名 `privToken` 与 `_sv_priv_token` 别名 |
| `POST /privilege/freight-eval` | `{ market, preDiscountSubtotalCents, paidItemCount, customerToken? }` | 联合只读 `env.SHIPPING` 输出访客 vs 会员 Level 1 (`sea`/`air` 降槛) 及 Level 2 (`AUTO_ENROLLED` `\$0` Co-Pay / `ROUTE_STANDARD_OPTIMAL`) |
| `POST /api/promotion/proxy/earn/checkin` | `{ email, source, market? }`（向下兼容首页 `home-privilege-faq`，已修复 `OPTIONS 204` CORS） | 幂等写入 `privilege_email_leads`，同邮箱注册后自动归并 |
| `GET /health`、`GET /api/promotion/health`、`GET /version` | 只读公开 | 返回服务版本（`promotion-r003`）、Schema 版本（`0002`）及 D1 / `CATALOG` / `SHIPPING` 绑定态（零密钥泄露） |

## 2. 内部 Service Binding 专用接口（公网访问返回 `403 Forbidden`）
- `GET https://promotion.internal/internal/privilege/seat?customer_id=<id>&market=<mkt>`
- `POST https://promotion.internal/internal/privilege/validate-bundle`
- `POST https://promotion.internal/internal/privilege/deduct`

## 3. Shopline Webhook 与管理接口（非浏览器调用）
- `POST /privilege/webhook/orders-paid`（强制 `X-Shopline-Hmac-Sha256`；原子幂等扣次、快线打标 `SV_PRIV_L2_EXPRESS_COVERED`、**`PM-03` 防刷守卫**校验付费正装 `>=3` 件或达免海运门槛后才累计印章并在满 3 章时自动续席，不达标返回 `stampQualified: false` + `PM03_STAMP_SKIPPED_BELOW_THRESHOLD`）
- `POST /privilege/webhook/orders-cancelled`（强制 `X-Shopline-Hmac-Sha256`；未发货全额取消幂等退回席位与印章）
- `POST /privilege/webhook/customers-create`（强制 `X-Shopline-Hmac-Sha256`；同邮箱留资自动归并并初始化钱包）
- `POST /privilege/admin/program`（请求头 `X-Promotion-Test-Key` 或 `Authorization: Bearer`；热修改既有 D1 `privilege_programs` 参数，或传 `upsert: true` 零改码热插拔新增裂变活动实例）
