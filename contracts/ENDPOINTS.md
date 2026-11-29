# 公共端点契约（前台可调用部分）
来源：项目文档 01、04、04c（路由与返回形状）。**未在真实环境逐条核对**，施工时以真实返回为准并更新本文件。管理类路由（`/admin/*`）不在此列，不得被前台调用。

| worker | 方法 路径 | 参数 | 说明 |
|---|---|---|---|
| market-festival | GET `/market/active` | market, country | 当前节日数据；按 market+country 缓存 5 分钟，降级 60 秒；失败前台整条不显示 |
| market-festival | GET `/market/pool` | country | 节日商品池（shipping 通过服务绑定读取）|
| shipping-intelligence | GET `/deadline` | country, event, lanes[, today] | 各线路 orderBy、时效、`etaText`；限流 60 次/分钟/IP |
| shipping-intelligence | GET `/quote` | 购物车内容 | 运费预估；返回 `festival` 字段（节日车/混合车/普通车）|
| shipping-intelligence | GET `/markets`、`/market` | — | 市场表 |
| mto-status | POST `/mto/request` | 表单 | 提交请求；限流 6 次/10 分钟/IP；生成请求码 SV-XXXX-XXXX |
| mto-status | GET `/mto/status` | code | 进度与清单 |
| mto-status | POST `/mto/confirm`、`/mto/decline`、`/mto/more`、`/mto/ship`、`/mto/reopen` | code 等 | 客户操作 |
| bundle | — | — | 待核对（hero-bridge 的 threshold_path / cta_href_path 指向其路由）|
| promotion / catalog / mto-model | — | — | 待核对 |

## 通用规则
1. 前台只发 **GET/POST + `credentials: omit`**，3 秒超时，失败静默回退（稳定性准则，见 14）。
2. 返回金额的接口必须带 `currency`（ISO）；金额用最小单位或明确小数，不得两种混用。
3. 契约只增不改：新增字段向后兼容，删除/改名是破坏性变更，走 14 的 major 流程。
