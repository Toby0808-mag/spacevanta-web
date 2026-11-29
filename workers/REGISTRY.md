# Worker 登记（2026-11-29）

来源：你的 Cloudflare 控制台截图 + 项目文档 01 / 04 / 04c / 08。**我没有看到各 worker 的源码和 wrangler 配置**，下表只写文档里已确认的事实；标"待核对"的需要你或 Antigravity 在控制台/源码里确认后补全。不写任何密钥值。

## 1. 总表
| worker（Cloudflare 名） | URL | 状态 | 角色 | 主题设置键 |
|---|---|---|---|---|
| space-vanta-market-festival | https://space-vanta-market-festival.huzetao.workers.dev | LINKED（基础模版阶段） | 节日 Market：市场/节日/时间窗/商品池，公告条数据 | `sv_endpoint_market` |
| space-vanta-shipping-intelligence | https://space-vanta-shipping-intelligence.huzetao.workers.dev | LINKED | 运费与时效：Carrier Service、`/quote`、`/deadline` | `sv_endpoint_shipping` |
| space-vanta-bundle | https://space-vanta-bundle.huzetao.workers.dev | LINKED | Bundle 规则与商品分类（`ship_classes`）| `sv_endpoint_bundle` |
| space-vanta-mto-status | https://space-vanta-mto-status.huzetao.workers.dev | LINKED | MTO 请求、清单、进度页、Shopline webhook（文档 01 的 worker-mto-014）| `sv_endpoint_mto` |
| space-vanta-promotion | https://space-vanta-promotion.huzetao.workers.dev | LINKED | 用途待核对（控制台显示无请求）| `sv_endpoint_promotion`（本次新增）|
| space-vanta-mto-model | — | **DEFERRED（未开放）** | 待确认（见 `deferred/mto-model/PROPOSAL.md`）| 暂无 |
| space-vanta-catalog | — | **DEFERRED（未开放）** | 待确认（见 `deferred/catalog/PROPOSAL.md`）| 暂无 |

## 2. 已知绑定与变量（来自项目文档）
| worker | 绑定 | 变量/密钥（只列名字） |
|---|---|---|
| market-festival | D1 `Festival_DB`（库 `space-vanta-market-festival-db`，代码也认 `DB`）；服务绑定 `SHIP` → shipping-intelligence | 密钥 `ADMIN_KEY`、`SHOPLINE_ACCESS_TOKEN`、`SHOPLINE_APP_KEY`、`SHOPLINE_APP_SECRET`；可选 D1 配置 `cutoff_buffer_days` |
| shipping-intelligence | D1 `BUNDLE_DB`（读 `ship_classes`，待核对绑定名）；服务绑定 `FESTIVAL` → market-festival | 变量 `FESTIVAL_POOL_ENABLED=1`（关=回到 R38 行为的一行回滚） |
| bundle | D1 `space-vanta-bundle-db`（`ship_classes`、`mto_catalog`）| 待核对 |
| mto-status | D1 `DB`（MTO 自己）、`BUNDLE_DB`、服务绑定 `SHIP` → shipping-intelligence | 变量 `CHECKOUT_MODE=product`、`MTO_HOST_PRODUCT_ID`、`SITE_ORIGIN`、`STATUS_PATH`、`MAIL_*`；密钥 `ADMIN_KEY`、`POSTMARK_TOKEN`、`SHOPLINE_ACCESS_TOKEN`、`SHOPLINE_APP_KEY`、`SHOPLINE_APP_SECRET`；cron 每小时 |
| promotion / catalog / mto-model | 待核对 | 待核对 |
共用资源：R2 桶 `sv-models`（自定义域 `assets.spacevanta.com`）；KV `MTO_QUOTA_KV`（所属 worker 待核对）。

## 3. 前台 ↔ 后端的链接（本次已配置）
主题设置（`web/theme.config.json` 与 `web/theme.schema.json` 的默认值）：
| 设置键 | 值 | 谁在用 |
|---|---|---|
| `sv_endpoint_market` | market-festival | 节日公告条（生产主题的 `public/sv-market/*`；**当前 Base 里没有，尚未并入**）、`SV.api.get('market', …)` |
| `sv_endpoint_shipping` | shipping-intelligence | hero-bridge 的 duty / leadtime 探针 |
| `sv_endpoint_bundle` | **bundle（本次新增）** | hero-bridge 的 threshold / cta-href 探针；`sv-slot` |
| `sv_endpoint_mto` | **mto-status（本次新增）** | `sv-slot` |
| `sv_endpoint_promotion` | **promotion（本次新增键）** | 暂无区块使用，脚本可 `SV.api.get('promotion', …)` |
| `sv_models_base` | `https://assets.spacevanta.com/m/bundle` | 模型资产（R2 自定义域）|
**注意（行为变化）**：主题规则是"端点为空 = 功能关闭"。bundle 与 mto 原来为空，现在填上后，hero-bridge 的 bundle 探针会开始请求 bundle worker 的 `threshold_path`、`cta_href_path`（取自区块设置）。请求失败或 404 时静默回退，不会影响页面；但上线后请用 hero-bridge 看一眼。

## 4. 待核对清单（Antigravity 施工时补全，并经 BACKEND/CFOPS 申请流程）
1. 各 worker 对公共路由是否允许 `https://spacevanta.com` 跨域（CORS）。
2. `promotion` 的用途、路由、绑定。
3. KV `MTO_QUOTA_KV` 被哪个 worker 使用。
4. shipping 的 `BUNDLE_DB` 绑定名。
5. 各 worker 的 wrangler 配置（不含密钥）放入 `workers/<name>/wrangler.toml`。
