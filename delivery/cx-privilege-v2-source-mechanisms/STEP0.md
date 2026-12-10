# Step 0 · 只读基线核查

GitHub `main` 为 `913775a92337c1b83c9eb794dbd97221452ec463`。该基线仍跟踪旧 Bundle 与 Shipping 代码，未包含 Stage 4-B Worker 回归。上轮归档 `55e61112174efb39cc8d9a1c59d37b4f1d2c3634` 含用于 32 项测试的 r004、R47.1、Catalog 与合成夹具。候选仅恢复允许修改的 Bundle，保持 Shipping 零 diff。下表保留首轮基线，Option A 的现网复查见 [受控执行回执](LIVE_EXECUTION.md)。Bundle 旧 HK 显示符号统一为 ISO 格式 `HKD `，用于适配当前仓库字符门禁。Privilege 只使用三站市场。

## Cloudflare 元数据

| 资源 | 现网读核 |
|---|---|
| Promotion 活跃版本 | `23edc12f-a770-4495-9e80-7e44bde29ad7`，100%，兼容日期 2026-10-11 |
| Promotion D1 | `PRIVILEGE_DB` → `space-vanta-privilege`，`f3621f75-3c21-40c0-9b96-0eebab87063e` |
| Promotion 服务、Cron | `CATALOG` → space-vanta-catalog；`SHIPPING` → space-vanta-shipping-intelligence；无 Cron |
| Promotion 明文变量键 | `DEFAULT_MARKET`、`DOWNSTREAM_TIMEOUT_MS`、`SCHEMA_VERSION`、`WORKER_VERSION` |
| Promotion Secret 键 | `PRIV_TOKEN_SIGNING_SECRET`、`PROMOTION_TEST_KEY`、`SHOPLINE_ACCESS_TOKEN`、`SHOPLINE_APP_KEY`、`SHOPLINE_APP_SECRET`、`SHOPLINE_PROXY_APP_SECRET`、`SHOPLINE_STOREFRONT_ACCESS_TOKEN` |
| Bundle 现网 | `1275e7c1-7aca-4f6e-abcf-317cf508255d`，100%。`DB` → `space-vanta-bundle-db` `d298d119-7855-47d4-9e7a-88568ec9a656`。服务 `CATALOG`、`SHIPPING`、`PROMOTION`。Cron `15 4 * * *` UTC |
| Shipping 现网 | `451a4cfe-1260-4f60-ac83-5887ee500980`，100%。`BUNDLE_DB` 同上，`CATALOG_DB` → `space-vanta-catalog-db` `4d4ce966-889e-46d7-b693-d09aa81d9d3c`。服务 `FESTIVAL`，无 Cron |

Promotion 可见业务表：`privilege_campaigns`、`privilege_chance_ledger`、`privilege_chances`、`privilege_draws`、`privilege_email_leads`、`privilege_idempotency`、`privilege_member_wallets`、`privilege_members`、`privilege_prizes`、`privilege_programs`、`privilege_redemption_ledger`。只读结构查询从 sqlite_master 取表定义。Catalog 核对 `catalog_products`、`catalog_items`、`catalog_market_offers`，Bundle 核对 `pool_items`、`pool_collections`。没有读取客户记录。

自动审批拒绝重新提取三个线上 Worker 的完整部署源码，原因是可能向会话带入敏感实现。源码调用审查基于已有本地归档和 Git 对象，现网结论仅覆盖可核实的设置与表结构。

## Bundle r004 与 Shipping R47.1 归档审查

- 旧 r004 的 `PROMOTION_V2_LIVE` 和绑定共同控制三条旧路。`GET /internal/privilege/seat` 曾传顾客标识、市场及可选邮箱，读取席位余量。`POST /internal/privilege/validate-bundle` 曾从 Bundle 试算与购物车匹配传付费件数、小计、顾客与旧席位状态，消费旧 `pm02`。`POST /internal/privilege/deduct` 曾从成单网关传订单、顾客、盒组及试饮 SKU，读取扣减结果。本地候选在 v2 配置下退役旧在线席位调用。功能开关关闭时保留 r004 沙盒旧行为。
- `AUTO_DISCOUNT_SYNC_ENABLED` 控制定时任务执行，也影响折扣同步是否默认 dry-run。健康检查公开开关状态。候选保留 Cron 与自动折扣同步函数。
- R47.1 将 `price: 0` 计作实际件数与重量。海运减免另查活动 `pool_items` 和 `pool_collections`，还要求合并海运和现有金额门槛。该版本的减免计件依赖付费池选择与数量输入，不能只凭请求里的标记排除赠品。Promotion 在输出前核实赠品商品不处于活动付费池。Shipping Source 与 main 的 diff 为零，因此无法把归档 R47.1 通过本分支写回 main。

## Quick Edit 交付映射

| Worker | 入口及同级文件 |
|---|---|
| space-vanta-promotion | `workers/promotion/src/index.js`、`privilege-mechanisms.js`、`privilege-policy.js` |
| space-vanta-bundle | `workers/bundle/src/index.js`、`privilege-claim.js` |

生产候选 TOML 与迁移均在仓库，控制台贴代码使用表中的三个 Promotion ES 模块。Option A 已核实 Catalog / Bundle D1 绑定。启用前需检查 Shopline 满赠与 Routine Saving 的组合配置、候选商品结账状态、S2 商品访问策略和历史码限流。增量 SQL 只建表/索引，四档权益在代码中定义，运营表可按档配置，现网槽位、通行码和补贴未填。硬核销的可信成单写路径不属于本轮试算与校验，账本保留给经批准的成单接入。回滚使用上一个已知版本，保留新增表供归档。
