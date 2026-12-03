# Worker 登记（2026-11-29，v3.5）

来源：你发来的 5 份 worker 源码 + catalog 源码、各 worker 的 Cloudflare 设置截图（变量/绑定/Cron）。**只写名字，不写任何密钥值。** 源码已作为"基线"放入 `workers/<name>/src/index.js`（catalog 在 `deferred/catalog/BASELINE/`）；基线 = 你发来的文件，**与线上是否逐字一致需要核对**（见 §5）。

## 1. 总表（对外名 ↔ Cloudflare 名）
| 对外名 | worker | 状态 | 版本（源码里） | 阶段 | 主题设置键 |
|---|---|---|---|---|---|
| — | shipping-intelligence | LINKED | `001G-R39-FESTIVAL-POOL` | 线上运行；**受保护**（shipping details）| `sv_endpoint_shipping` |
| — | bundle | LINKED | `bundle-r004`（v02 三态 + 自动建码判档 + Promotion PM-01/02 全通）| T07 4-Worker 沙盒 37/37 PASS（`PROMOTION_V2_LIVE=true/false` 双态验通） | `sv_endpoint_bundle` |
| — | mto-status | LINKED | `MTO-WORKER-014` | 线上运行；与 mto-model 的绑定已建，**开发与测试未开始** | `sv_endpoint_mto` |
| **Privilege** | promotion | LINKED | `promotion-r003`（v02 三源原语 + App Proxy + `PRIVILEGE_DB` 兼容 + PM-03 防微单） | T07 4-Worker 沙盒 37/37 PASS，待部署与 `PROMOTION_V2_LIVE` 灰度切换 | `sv_endpoint_promotion` |
| **Season**（正式名 Festival）| market-festival | LINKED | `001-M8-PRODUCT-MARKS` | **开发阶段（前端+后端）**，施工团队按 TRACK 接手 | `sv_endpoint_market` |
| — | catalog | **DEFERRED**（待部署后转 LINKED） | `catalog-r002`（正式 SSOT + 21 项元字段 `access=NONE` + 滚动游标）| T07 4-Worker 沙盒通过，现网元字段权限已解锁，商品入池 NOTIFY 待补传 | `sv_endpoint_catalog` |
| — | mto-model | **DEFERRED** | 仅 Hello World | 想法刚起稿，是否有必要待你确认 | 暂无 |

## 2. 绑定、变量、密钥、Cron（控制台截图核对；密钥只列名字）
### shipping-intelligence
- 绑定：D1 `BUNDLE_DB` → `space-vanta-bundle-db`；服务绑定 `FESTIVAL` → market-festival。
- 变量：`FESTIVAL_POOL_ENABLED=1`（关掉 = 回到 R38，一行回滚）。可选 `QUOTE_EXTRA_ORIGINS`（源码支持；控制台未见）。
- 密钥：`SHOPLINE_ACCESS_TOKEN`、`SHOPLINE_APP_SECRET`、`SHOPLINE_CARRIER_SETU…`（名字被截断）。
- Cron：**无**。被 mto-status、market-festival、bundle（v02 只读）、promotion（v02 只读）通过服务绑定调用。
### bundle（v02 · `bundle-r004`）
- 绑定：D1 `DB` → `sv_bundle_db`；服务绑定 `CATALOG` → `space-vanta-catalog`；服务绑定 `SHIPPING` → `space-vanta-shipping-intelligence`（只读）；服务绑定 `PROMOTION` → `space-vanta-promotion`（受 `PROMOTION_V2_LIVE` 开关控制）。
- 变量：`WORKER_VERSION=bundle-r004`、`SCHEMA_VERSION=0003`、`DEFAULT_MARKET=hk`、`PROMOTION_V2_LIVE=false`（3-Worker 对齐验通后切 `true`）、`MIXED_MTO_GATE_ENABLED=true`、`AUTO_DISCOUNT_SYNC_ENABLED=false`、`SHOPLINE_API_VERSION=v20260901`、`ALLOWED_ORIGINS`。
- 密钥（只写名）：`ADMIN_KEY`、`SHOPLINE_ACCESS_TOKEN`、`SHOPLINE_WEBHOOK_SECRET`（兼容 `SHOPLINE_APP_SECRET`）、`PRIV_TOKEN_SIGNING_SECRET`（与 `promotion` 保持逐字一致）。
- Cron：`15 4 * * *`（每日 04:15 UTC 自动巡检自愈 Shopline 阶梯折扣规则，受 `AUTO_DISCOUNT_SYNC_ENABLED` 门控）。
- D1 表（`migrations/0001..0003`）：`bundle_tier_rules`、`bundle_cart_idempotency`、`bundle_privilege_sandbox_ledger`、`bundle_privilege_order_events`、`bundle_signals`、`bundle_shopline_discounts`、`bundle_discount_sync_logs`（零 KV 交易键）。
### mto-status
- 绑定：D1 `DB` → `space-vanta-mto-status-db`；D1 `BUNDLE_DB` → `space-vanta-bundle-db`；服务绑定 `SHIP` → shipping-intelligence；服务绑定 `MTO_MODEL` → mto-model（**已建，源码尚未使用**）；KV `MTO_QUOTA_KV`（**属于 mto-status，源码尚未使用**）。
- 变量：`CHECKOUT_MODE=product`、`MTO_HOST_PRODUCT_ID`、`MTO_UPSTREAM=edge_min`、`SHOPLINE_DRAFT_ORDER_…`=false（名字被截断）。
- 密钥：`ADMIN_KEY`、`MTO_QUOTA_PEPPER`、`MTO_UPSTREAM_API_KEY`、`POSTMARK_TOKEN`、`SHOPLINE_ACCESS_TOKEN`、`SHOPLINE_APP_KEY`、`SHOPLINE_APP_SECRET`。
- 源码另读（控制台未见，用默认值）：`ALLOWED_ORIGINS`、`MAIL_FROM`、`MAIL_REPLY_TO`、`MAIL_NOTIFY_TO`、`MAIL_NOTIFY_CC`、`SITE_ORIGIN`、`STATUS_PATH`、`KEEP_PRODUCTS`、`DRAFT_*`、`FX_JSON`、`SHIP_QUOTE_URL` 等。
- Cron：**每小时**（确认窗口：list_sent → archived → cancelled，一次半程提醒）。
- D1 表：`mto_requests`、`mto_items`、`mto_events`、`mto_hooks`、`mto_rate`、`mto_catalog`。
### promotion（Privilege · `promotion-r003`）
- 绑定：D1 `DB`（自动兼容现网绑定名 `PRIVILEGE_DB` → `space-vanta-privilege`）；服务绑定 `CATALOG` → `space-vanta-catalog`；服务绑定 `SHIPPING` → `space-vanta-shipping-intelligence`（只读）；零 KV 交易键。
- 变量：`WORKER_VERSION=promotion-r003`、`SCHEMA_VERSION=0002`、`DEFAULT_MARKET=hk`、`DOWNSTREAM_TIMEOUT_MS=2800`、`ALLOWED_ORIGINS`。
- 密钥（只写名）：`PROMOTION_TEST_KEY`（兼容 `ADMIN_KEY`）、`SHOPLINE_WEBHOOK_SECRET`（兼容 `SHOPLINE_APP_SECRET`）、`PRIV_TOKEN_SIGNING_SECRET`（与 `bundle` 逐字一致）、`SHOPLINE_CUSTOMER_HMAC_SECRET`（留空回退 `PRIV_TOKEN_SIGNING_SECRET`）。
- 路由兼容：同时支持直连 `/privilege/*` 与 Shopline App Proxy `/apps/privilege/*`。
- Cron：**无**。D1 表（`migrations/0001..0002`）：`privilege_programs`、`privilege_member_wallets`、`privilege_redemption_ledger`、`privilege_email_leads`。
### market-festival（Season）
- 绑定：D1 `Festival_DB` → `space-vanta-market-festival-db`；服务绑定 `SHIP` → shipping-intelligence。
- 密钥：`ADMIN_KEY`、`SHOPLINE_ACCESS_TOKEN`、`SHOPLINE_APP_KEY`、`SHOPLINE_APP_SECRET`。可选变量 `SITE_ORIGIN`（默认 https://spacevanta.com）。
- Cron：**无**。被 shipping-intelligence 通过服务绑定调用（`GET /market/pool`）。
- D1 表：`sv_markets`、`sv_festivals`、`sv_festival_market`、`sv_festival_ship`、`sv_festival_pool`、`sv_festival_products`、`sv_festival_log`、`sv_market_config`。
### catalog（v01 · `catalog-r002`；沙盒已过，商品补传 NOTIFY 后转 LINKED）
- 绑定：D1 `DB` → `sv_catalog_db`（零 KV）。被 `bundle` 与 `promotion` 通过内部 Service Binding `CATALOG` 调用。
- 变量：`WORKER_VERSION=catalog-r002`、`SCHEMA_VERSION=0003`、`DEFAULT_MARKET=hk`、`CA_PHASE1_NONFOOD_ONLY=true`、`ALLOW_SEED_FALLBACK=true`、`SHOPLINE_API_VERSION=v20260901`、`ALLOWED_ORIGINS`。
- 密钥（只写名）：`SHOPLINE_STORE_DOMAIN`、`SHOPLINE_ADMIN_ACCESS_TOKEN`（兼容 `SHOPLINE_ACCESS_TOKEN`）、`SHOPLINE_WEBHOOK_SECRET`（兼容 `SHOPLINE_APP_SECRET`）、`ADMIN_SYNC_TOKEN`（兼容 `ADMIN_KEY`）。
- Cron：`*/15 * * * *`（增量同步）、`0 4 * * *`（每日 04:00 UTC 全量对账）。
- D1 表（`migrations/0001..0003`）：`catalog_items`（含 `discount_eligible`）、`catalog_market_offers`、`catalog_scenes`（含 `discount_mode`）、`catalog_seasonal_rules`、`catalog_lab_archives`、`catalog_sync_state`、`catalog_sync_logs`。
### mto-model（DEFERRED）
- 绑定：无。变量：`MTO_MODEL_MODE=edge_min`、`MTO_MODEL_VERSION=v1`；密钥 `MTO_MODEL_API_KEY`。
### 共用资源
R2 桶 `sv-models`（自定义域 `assets.spacevanta.com`；缓存规则 "SV Models R2 Immutable Cache" 现只匹配 `/m/*`）；KV `MTO_QUOTA_KV`（mto-status）。

## 3. worker 之间的调用方向
```
前台 ──► shipping-intelligence ◄── mto-status（SHIP）
              ▲  │  ▲
     SHIP ────┘  │  └── SHIP ── market-festival
     (只读)      │FESTIVAL
    bundle ──CATALOG──► catalog（内部 Service Binding，公网 403）
    bundle ──PROMOTION──► promotion（可选，PROMOTION_V2_LIVE="false" 门控）
shipping-intelligence ──BUNDLE_DB──► bundle 历史 D1（读 ship_classes，受保护不改）
mto-status ──BUNDLE_DB──► bundle 历史 D1（mto_catalog、MTO 品类）
mto-status ──MTO_MODEL──► mto-model（已绑，未开发）
前台 ──(Shopline App Proxy: /apps/privilege/*)──► promotion
```
注意 shipping ↔ market-festival **互相绑定**（shipping 读 `/market/pool`，festival 读 `/deadline`），改任一边的契约要两边一起测。

## 4. 前台 ↔ 后端的链接（主题设置，v3.4+ 已配置）
| 设置键 | 值 |
|---|---|
| `sv_endpoint_market` | market-festival |
| `sv_endpoint_shipping` | shipping-intelligence |
| `sv_endpoint_bundle` | bundle |
| `sv_endpoint_mto` | mto-status |
| `sv_endpoint_promotion` | promotion（注意：promotion 前台正式入口是 Shopline App Proxy `https://spacevanta.com/apps/privilege/*`，不是直连 workers.dev；此设置键仅作内部/测试用）|
| `sv_endpoint_catalog` | catalog（默认空串；上线部署并 `/health` 200 后由用户填入 `https://space-vanta-catalog.<subdomain>.workers.dev` 一键切流）|
| `sv_models_base` | `https://assets.spacevanta.com/assets/bundle` |

## 5. 待核对（Antigravity 施工时补全；影响收款/运费的先做）
1. **基线与线上是否一致**：控制台里 mto-status 有 `MTO_MODEL`、`MTO_QUOTA_KV`、`MTO_QUOTA_PEPPER`、`MTO_UPSTREAM*` 但基线源码没用到它们，源码里的 `DRAFT_*`、`MAIL_*` 控制台又没设——说明要么是为后续开发预配，要么线上不是这份源码。请从控制台"编辑代码"导出线上版本对比。
2. **CORS**：R2 桶 `sv-models` 已核对（2026-11-30）：允许 `https://spacevanta.com`、`https://www.spacevanta.com`、`https://space-206e.myshopline.com`，方法 GET/HEAD，无生命周期清理规则（仅 7 天中止未完成分片上传）。各 worker 的公共路由是否放行 `https://spacevanta.com`（源码里 bundle/catalog/mto-status 有 `ALLOWED_ORIGINS`，festival/shipping 有各自白名单）。
3. **bundle 的 Cron：已确认在跑**（2026-11-30，你看了 `/admin/status`：每天 UTC 19:00 起以约 19 分钟间隔连续几次 `daily` 同步，即北京时间 03:00–04:00，最近为 11-29 19:57 UTC）。所以控制台里"每 19 分钟"那条负责的就是这个窗口。仍留意：`signals14d` 里 **JP 市场 apply_fail=83 / apply_ok=17**（折扣码应用失败占多数），`codes` 里有一条已退役的 combo 码曾因 `percent 3.9` 不是整数而失败——前者建议让 Antigravity 排查（JP 是否在售/币种/折扣码规则）。
4. promotion 与 catalog 的 Cron 设置、promotion 的被截断的密钥名全称。
5. SQL 迁移、`wrangler.toml`、测试、CHANGELOG、DEPLOY：由 Antigravity 施工各 worker 时重新配（14 §2，只读对账线上 D1）。
