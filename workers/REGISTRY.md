# Worker 登记（2026-11-29，v3.5）

来源：你发来的 5 份 worker 源码 + catalog 源码、各 worker 的 Cloudflare 设置截图（变量/绑定/Cron）。**只写名字，不写任何密钥值。** 源码已作为"基线"放入 `workers/<name>/src/index.js`（catalog 在 `deferred/catalog/BASELINE/`）；基线 = 你发来的文件，**与线上是否逐字一致需要核对**（见 §5）。

## 1. 总表（对外名 ↔ Cloudflare 名）
| 对外名 | worker | 状态 | 版本（源码里） | 阶段 | 主题设置键 |
|---|---|---|---|---|---|
| — | shipping-intelligence | LINKED | `001G-R39-FESTIVAL-POOL` | 线上运行；**受保护**（shipping details）| `sv_endpoint_shipping` |
| — | bundle | LINKED | `BUNDLE-WORKER-010K` | 线上运行 | `sv_endpoint_bundle` |
| — | mto-status | LINKED | `MTO-WORKER-014` | 线上运行；与 mto-model 的绑定已建，**开发与测试未开始** | `sv_endpoint_mto` |
| **Privilege** | promotion | LINKED | 构建 `2026-10-30.5` | 抽奖主体已写，**阻塞：无法 open 点击抽奖** | `sv_endpoint_promotion` |
| **Season**（正式名 Festival）| market-festival | LINKED | `001-M8-PRODUCT-MARKS` | **开发阶段（前端+后端）**，施工团队按 TRACK 接手 | `sv_endpoint_market` |
| — | catalog | **DEFERRED** | `CATALOG-WORKER-001`（草稿源码）| 未正式进入开发，施工方接手 | 暂无 |
| — | mto-model | **DEFERRED** | 仅 Hello World | 想法刚起稿，是否有必要待你确认 | 暂无 |

## 2. 绑定、变量、密钥、Cron（控制台截图核对；密钥只列名字）
### shipping-intelligence
- 绑定：D1 `BUNDLE_DB` → `space-vanta-bundle-db`；服务绑定 `FESTIVAL` → market-festival。
- 变量：`FESTIVAL_POOL_ENABLED=1`（关掉 = 回到 R38，一行回滚）。可选 `QUOTE_EXTRA_ORIGINS`（源码支持；控制台未见）。
- 密钥：`SHOPLINE_ACCESS_TOKEN`、`SHOPLINE_APP_SECRET`、`SHOPLINE_CARRIER_SETU…`（名字被截断）。
- Cron：**无**。被 mto-status、market-festival 通过服务绑定调用（控制台"其他触发器"也列出这两个）。
### bundle
- 绑定：D1 `DB` → `space-vanta-bundle-db`。
- 变量：无。密钥：`ADMIN_KEY`、`SHOPLINE_ACCESS_TOKEN`、`SHOPLINE_APP_KEY`、`SHOPLINE_APP_SECRET`。源码还读可选变量 `ALLOWED_ORIGINS`、`POOL_SYNC_HOURS`、`POOL_FRESH_MIN`、`SHOPLINE_HANDLE`、`SHOPLINE_API_VERSION`、`SHOPLINE_TIMEOUT_MS`。
- Cron（控制台，时间为 UTC）：4 条——每月 1 日 03:00（限 11、12 月 +1 个月）、**每 19 分钟**、17:00（限月）、11:00（限月）。**与源码头注释不一致**（见 §5-3）。
- D1 表（源码）：`pool_collections`、`pool_items`、`pool_products`、`tiers`、`cycles`、`codes`、`thanks_rules`、`scene_collections`、`scene_items`、`ship_classes`、`signals`、`sync_runs`、`settings`。`mto_catalog` 由 mto-status 通过 `BUNDLE_DB` 在同一个库里读写。
### mto-status
- 绑定：D1 `DB` → `space-vanta-mto-status-db`；D1 `BUNDLE_DB` → `space-vanta-bundle-db`；服务绑定 `SHIP` → shipping-intelligence；服务绑定 `MTO_MODEL` → mto-model（**已建，源码尚未使用**）；KV `MTO_QUOTA_KV`（**属于 mto-status，源码尚未使用**）。
- 变量：`CHECKOUT_MODE=product`、`MTO_HOST_PRODUCT_ID`、`MTO_UPSTREAM=edge_min`、`SHOPLINE_DRAFT_ORDER_…`=false（名字被截断）。
- 密钥：`ADMIN_KEY`、`MTO_QUOTA_PEPPER`、`MTO_UPSTREAM_API_KEY`、`POSTMARK_TOKEN`、`SHOPLINE_ACCESS_TOKEN`、`SHOPLINE_APP_KEY`、`SHOPLINE_APP_SECRET`。
- 源码另读（控制台未见，用默认值）：`ALLOWED_ORIGINS`、`MAIL_FROM`、`MAIL_REPLY_TO`、`MAIL_NOTIFY_TO`、`MAIL_NOTIFY_CC`、`SITE_ORIGIN`、`STATUS_PATH`、`KEEP_PRODUCTS`、`DRAFT_*`、`FX_JSON`、`SHIP_QUOTE_URL` 等。
- Cron：**每小时**（确认窗口：list_sent → archived → cancelled，一次半程提醒）。
- D1 表：`mto_requests`、`mto_items`、`mto_events`、`mto_hooks`、`mto_rate`、`mto_catalog`。
### promotion（Privilege）
- 绑定：D1 `PRIVILEGE_DB` → `space-vanta-privilege`。
- 密钥：`PROMOTION_TEST_KEY`、`SHOPLINE_ACCESS_TOKEN`、`SHOPLINE_APP_KEY`、`SHOPLINE_APP_SECRET`、`SHOPLINE_PROXY_APP_SE…`、`SHOPLINE_STOREFRONT_A…`（名字被截断）。可选变量 `PRIVILEGE_DEBUG_LOG`。
- Cron：未确认。D1 表：`privilege_members`、`privilege_campaigns`、`privilege_prizes`、`privilege_draws`、`privilege_chances`、`privilege_chance_ledger`、`privilege_idempotency` 等。
### market-festival（Season）
- 绑定：D1 `Festival_DB` → `space-vanta-market-festival-db`；服务绑定 `SHIP` → shipping-intelligence。
- 密钥：`ADMIN_KEY`、`SHOPLINE_ACCESS_TOKEN`、`SHOPLINE_APP_KEY`、`SHOPLINE_APP_SECRET`。可选变量 `SITE_ORIGIN`（默认 https://spacevanta.com）。
- Cron：**无**。被 shipping-intelligence 通过服务绑定调用（`GET /market/pool`）。
- D1 表：`sv_markets`、`sv_festivals`、`sv_festival_market`、`sv_festival_ship`、`sv_festival_pool`、`sv_festival_products`、`sv_festival_log`、`sv_market_config`。
### catalog（DEFERRED）
- 绑定：D1 `DB` → `space-vanta-catalog-db`。密钥：`ADMIN_KEY`、`SHOPLINE_ACCESS_TOKEN`、`SHOPLINE_APP_KEY`、`SHOPLINE_APP_SECRET`。Cron：每 30 分钟。
### mto-model（DEFERRED）
- 绑定：无。变量：`MTO_MODEL_MODE=edge_min`、`MTO_MODEL_VERSION=v1`；密钥 `MTO_MODEL_API_KEY`。
### 共用资源
R2 桶 `sv-models`（自定义域 `assets.spacevanta.com`；缓存规则 "SV Models R2 Immutable Cache" 现只匹配 `/m/*`）；KV `MTO_QUOTA_KV`（mto-status）。

## 3. worker 之间的调用方向
```
前台 ──► shipping-intelligence ◄── mto-status（SHIP）
              │  ▲
   FESTIVAL ──┘  └── SHIP ── market-festival
shipping-intelligence ──BUNDLE_DB──► bundle 的 D1（读 ship_classes / pool_items / tiers）
mto-status ──BUNDLE_DB──► bundle 的 D1（mto_catalog、MTO 品类）
mto-status ──MTO_MODEL──► mto-model（已绑，未开发）
前台 ──(Shopline App Proxy: /apps/privilege/*)──► promotion
catalog（未开放）：设计目标是成为"商品识别与归属"的单一来源，让 shipping / mto / bundle 只做机制
```
注意 shipping ↔ market-festival **互相绑定**（shipping 读 `/market/pool`，festival 读 `/deadline`），改任一边的契约要两边一起测。

## 4. 前台 ↔ 后端的链接（主题设置，v3.4 已配置）
| 设置键 | 值 |
|---|---|
| `sv_endpoint_market` | market-festival |
| `sv_endpoint_shipping` | shipping-intelligence |
| `sv_endpoint_bundle` | bundle |
| `sv_endpoint_mto` | mto-status |
| `sv_endpoint_promotion` | promotion（注意：promotion 前台正式入口是 Shopline App Proxy `https://spacevanta.com/apps/privilege/*`，不是直连 workers.dev；此设置键仅作内部/测试用，需 Antigravity 确认）|
| `sv_models_base` | `https://assets.spacevanta.com/m/bundle`（旧前缀；迁移见 12 §3）|

## 5. 待核对（Antigravity 施工时补全；影响收款/运费的先做）
1. **基线与线上是否一致**：控制台里 mto-status 有 `MTO_MODEL`、`MTO_QUOTA_KV`、`MTO_QUOTA_PEPPER`、`MTO_UPSTREAM*` 但基线源码没用到它们，源码里的 `DRAFT_*`、`MAIL_*` 控制台又没设——说明要么是为后续开发预配，要么线上不是这份源码。请从控制台"编辑代码"导出线上版本对比。
2. **CORS**：R2 桶 `sv-models` 已核对（2026-11-30）：允许 `https://spacevanta.com`、`https://www.spacevanta.com`、`https://space-206e.myshopline.com`，方法 GET/HEAD，无生命周期清理规则（仅 7 天中止未完成分片上传）。各 worker 的公共路由是否放行 `https://spacevanta.com`（源码里 bundle/catalog/mto-status 有 `ALLOWED_ORIGINS`，festival/shipping 有各自白名单）。
3. **bundle 的 Cron：已确认在跑**（2026-11-30，你看了 `/admin/status`：每天 UTC 19:00 起以约 19 分钟间隔连续几次 `daily` 同步，即北京时间 03:00–04:00，最近为 11-29 19:57 UTC）。所以控制台里"每 19 分钟"那条负责的就是这个窗口。仍留意：`signals14d` 里 **JP 市场 apply_fail=83 / apply_ok=17**（折扣码应用失败占多数），`codes` 里有一条已退役的 combo 码曾因 `percent 3.9` 不是整数而失败——前者建议让 Antigravity 排查（JP 是否在售/币种/折扣码规则）。
4. promotion 与 catalog 的 Cron 设置、promotion 的被截断的密钥名全称。
5. SQL 迁移、`wrangler.toml`、测试、CHANGELOG、DEPLOY：由 Antigravity 施工各 worker 时重新配（14 §2，只读对账线上 D1）。

## Stage 4-B Privilege v2 · 2026-12-10 本地候选

- Promotion 候选 `promotion-r200-privilege-v2` 提供 S1 随箱礼遇、S2 工坊首发、S3 补仓与运费试算。旧代理抽奖返回 `410 LOTTERY_RETIRED_V2`。线上版本与本节候选分别记录。
- Promotion 现网 D1 绑定名 `PRIVILEGE_DB` 指向 `space-vanta-privilege`（`f3621f75-3c21-40c0-9b96-0eebab87063e`）。候选源码和归档配置均使用 `PRIVILEGE_DB`。
- 现网 Promotion 服务绑定为 `CATALOG`、`SHIPPING`，无 Cron。已只读确认 `CATALOG_DB`、`BUNDLE_DB` 现网绑定。S2 历史码通道在限频绑定未配置时关闭。
- Bundle 使用既有 `PROMOTION` 服务绑定。仅在 `PROMOTION_V2_LIVE=true` 下发起新核销许可校验。保留 `AUTO_DISCOUNT_SYNC_ENABLED` 与 04:15 UTC Cron 分支。Option A 保留原折扣并额外返回 S1 许可。Catalog 仍为内部资源。
- [只读核对、Quick Edit 文件与发布依赖](../delivery/cx-privilege-v2-source-mechanisms/STEP0.md)
