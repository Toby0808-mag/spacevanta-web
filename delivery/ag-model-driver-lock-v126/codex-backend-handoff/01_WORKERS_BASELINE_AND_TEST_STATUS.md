# 01 · 全量 Worker 基线状态、已跑测内容与待查阻塞点

来源：仓库基线源码（`workers/*/src/index.js`、`deferred/catalog/BASELINE/catalog-worker-001.js`）、`workers/REGISTRY.md` 及各任务单（`BRIEF.md` / `MAINTENANCE.md` / `PROPOSAL.md`）。**本文件只列环境变量与密钥名称，不含任何密钥值与真实客户数据。**

## 一、7 个 Worker 总览
| Worker | 对外名 | 状态 | 源码基线版本 | D1 / KV / Service Bindings | Cron | 跑测状态与核心阻塞点 |
|---|---|---|---|---|---|---|
| `shipping-intelligence` | — | **LINKED（受保护）** | `001G-R39-FESTIVAL-POOL` | D1 `BUNDLE_DB` (`space-vanta-bundle-db`)；Service `FESTIVAL -> market-festival` | 无 | 线上运行中；被 `mto-status` 与 `market-festival` 服务绑定调用。任何改动属受保护源数据敏感路径，须 US 真实下单首测 + `FESTIVAL_POOL_ENABLED` 回滚开关 |
| `bundle` | Bundle | **LINKED** | `BUNDLE-WORKER-010K` | D1 `DB` (`space-vanta-bundle-db`) | 4 条 UTC Cron（含每 19 分钟同步窗口） | 线上同步已确认运行；**阻塞/待修**：① `signals14d` 显示 JP 市场 `apply_fail=83 / apply_ok=17`；② 旧退役 combo 码因 `percent 3.9` 非整数失败；③ 需承接用户新上传 Bundle Pool 扩容并与 `catalog` 对齐；④ 需核对 `ALLOWED_ORIGINS` 放行预览域与主域 |
| `mto-status` | MTO | **LINKED** | `MTO-WORKER-014` | D1 `DB` (`space-vanta-mto-status-db`)；D1 `BUNDLE_DB`；Service `SHIP`、`MTO_MODEL`（未用）；KV `MTO_QUOTA_KV`（未用） | 每小时 | US 全链路真实下单 + SG 币种运费验证通过；**待测**：① CA/UK/AU/HK 各抽一单核对小计=清单价；② Cancel / Re-customize 路径；③ `fulfillments/create` 真实发货追踪；④ 源码与线上控制台预配变量差异核对 |
| `promotion` | **Privilege** | **LINKED** | `2026-10-30.5` | D1 `PRIVILEGE_DB` (`space-vanta-privilege`) | 待确认 | 抽奖主体已写；**核心阻塞：前台无法 open 点击抽奖**。需分层排查：① App Proxy 签名与 `ping -> member -> draw`；② `logged_in_customer_id` 登录态传递；③ 前台点击绑定 vs 后端拒签；④ 平台限制核对 |
| `market-festival` | **Season** | **LINKED（开发中）** | `001-M8-PRODUCT-MARKS` | D1 `Festival_DB` (`space-vanta-market-festival-db`)；Service `SHIP -> shipping-intelligence` | 无 | 后端 109 项模拟测试通过，公告条初版交付；**待验/待改**：① 未在真实 `SHIP /deadline` 与真实主题环境完整验通；② `/en-sv/` 需改为 `/en-au/` + `/en-sg/`；③ 市场表与 `shipping /markets` 统一单一来源；④ LNY 2027 自动隐藏三档（默认只读）与管理页去 URL 鉴权 |
| `catalog` | — | **DEFERRED（草稿）** | `CATALOG-WORKER-001` | D1 `DB` (`space-vanta-catalog-db`) | 每 30 分钟 | **未正式开发，本次重点转交 Codex 推进**。草稿存在 4 大硬伤：① metafield 仅刷前 35 商品；② 集合仅扫前 25 个；③ webhook 无签名头时直接放行（安全漏洞）；④ 管理路由用 URL 参数传密钥 |
| `mto-model` | — | **DEFERRED（占位）** | Hello World | 无绑定（预配 `MTO_MODEL_MODE=edge_min`） | 待确认 | 仅起稿，需用户确认定价输入/输出形态后决定独立 Worker 或合入 `mto-status` |

## 二、调用拓扑（当前 vs 目标）
- **当前拓扑**：
  - `Storefront -> shipping-intelligence` (`POST /quote`, `GET /geo`, `GET/POST /deadline`, `GET /markets`)
  - `shipping-intelligence <-> market-festival`（双向服务绑定：`/market/pool` 与 `/deadline`）
  - `shipping-intelligence` 与 `mto-status` 直接读 `bundle` 的 D1 (`ship_classes`, `mto_catalog`)
  - `Storefront -> App Proxy (/apps/privilege/*) -> promotion`
- **目标拓扑（引入 `catalog` 单一来源后）**：
  - `catalog` 定时 + Webhook 同步店铺全量商品、变体、高分辨率主图、实时价格/库存、metafield 与集合归属进 `space-vanta-catalog-db`；
  - `shipping-intelligence` / `bundle` / `mto-status` / 前端统一消费 `catalog` 的只读归属与商品真数据，各业务 Worker 只管机制（运费、满减、MTO 状态机、节日窗口、抽奖）。
