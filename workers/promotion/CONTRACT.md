# space-vanta-promotion (`Privilege` v02) 公共路由契约（同步至 `contracts/ENDPOINTS.md`）

版本：`promotion-r002` · 契约：`2.0.0`

## 1. 公开接口（CORS 仅放行商店白名单，<=3000ms 下游超时静默降级，支持 `?sv_kv=off`）

| 方法 路径 | 鉴权 / 参数 | 响应摘要 |
|---|---|---|
| `GET /privilege/hub?market={market}&season={auto\|off}` | 可选 `X-SV-Customer-Id/Email/Ts/Sig` 或 `customerToken`（缺签/错签强制 `PREVIEW_GUEST`） | `{ ok, market, currency, authMode, degraded, passbook, mechanisms[], ledgerHistory[], fairUseFaq[], operatorDisclosure }` |
| `POST /privilege/preselect` | 必须有效会员身份（访客返回 `403 onlyPreview: true`） | 校验市场合规性并写入 `preselected_sku`，返回签名 `_sv_priv_token` |
| `POST /privilege/freight-eval` | `{ market, preDiscountSubtotalCents, paidItemCount, customerToken? }` | 联合只读 `env.SHIPPING` 输出访客 vs 会员 Level 1 (`sea`/`air` 降槛) 及 Level 2 (`AUTO_ENROLLED` `$0` Co-Pay / `ROUTE_STANDARD_OPTIMAL`) |
| `POST /api/promotion/proxy/earn/checkin` | `{ email, source, market? }`（向下兼容首页 `home-privilege-faq`，已修复 CORS） | 幂等写入 `privilege_email_leads`，同邮箱注册后自动归并 |
| `GET /health`、`GET /api/promotion/health`、`GET /version` | 只读公开 | 返回服务版本、Schema 版本及 D1 / `CATALOG` / `SHIPPING` 绑定态（零密钥泄露） |

## 2. 内部 Service Binding 专用接口（公网访问返回 `403 Forbidden`）
- `GET https://promotion.internal/internal/privilege/seat?customer_id=<id>&market=<mkt>`
- `POST https://promotion.internal/internal/privilege/validate-bundle`
- `POST https://promotion.internal/internal/privilege/deduct`

## 3. Shopline Webhook 与管理接口（非浏览器调用）
- `POST /privilege/webhook/orders-paid`（强制 `X-Shopline-Hmac-Sha256`；原子幂等扣次、快线打标 `SV_PRIV_L2_EXPRESS_COVERED`、满 3 章自动续席）
- `POST /privilege/webhook/orders-cancelled`（强制 `X-Shopline-Hmac-Sha256`；未发货全额取消幂等退回席位与印章）
- `POST /privilege/webhook/customers-create`（强制 `X-Shopline-Hmac-Sha256`；同邮箱留资自动归并并初始化钱包）
- `POST /privilege/admin/program`（请求头 `X-Promotion-Test-Key` 或 `Authorization: Bearer`；热修改 D1 `privilege_programs` 参数）
