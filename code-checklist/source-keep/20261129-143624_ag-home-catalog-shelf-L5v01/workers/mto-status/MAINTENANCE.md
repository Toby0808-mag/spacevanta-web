# mto-status（MTO worker）维护任务单
来源：项目文档 01、02。v3.5 起基线源码已入库：`workers/mto-status/src/index.js`（`MTO-WORKER-014`）。

## 维护基线
基础架构完成；US 全链路真实订单验证、SG 币种与运费验证通过。改动 worker 必须跑全部四组测试；改动收款/运费路径必须再测一单真实订单。

## 待验证（文档 01 §6）
CA/UK/AU/HK 各抽一单核对小计=清单价；取消订单/客户 Cancel/Re-customize 路径；`fulfillments/create` → Dispatched + tracking 的真实发货测试；宿主商品不可见但渠道已上架是否出现在搜索/站点地图。

## 1.0 架构候选（文档 01 §9，每项一个 BACKEND 申请）
汇率统一并自动更新（与 shipping 共用）；MTO_FLOWS 与确认窗口时限单一来源；D1 保留策略；`ADMIN_KEY` 轮换并改为 Cloudflare Access；注册用户自动识别请求码；邮件规划（`MAIL_REPLY_TO`、`MAIL_NOTIFY_CC`）。

## 不得做
MTO 不重写运费费率（以 shipping 为准）；变更 shipping/bundle 由你来做，MTO 只读 `ship_classes` 与调用 `/quote`。

## v3.5 补充：与 mto-model 的绑定（你 2026-11-29 确认）
- **绑定已建，开发与测试都还没开始**：控制台里 mto-status 已有服务绑定 `MTO_MODEL` → mto-model、KV `MTO_QUOTA_KV`，以及变量/密钥 `MTO_UPSTREAM=edge_min`、`MTO_UPSTREAM_API_KEY`、`MTO_QUOTA_PEPPER`，但基线源码**没有使用它们**。在开发开始前它们只是预配，**不得当作已生效的功能**；`MTO_QUOTA_KV` 属于 mto-status。
- 基线源码里的 `DRAFT_*`、`MAIL_*`、`KEEP_PRODUCTS` 等变量控制台没设（走默认值）；`SHOPLINE_DRAFT_ORDER_…=false`（名字被截断）。核对线上版本见 `workers/REGISTRY.md` §5-1。
- mto-model 是否有必要，见 `deferred/mto-model/PROPOSAL.md`；你确认并批准前，mto-status 不得调用 `MTO_MODEL`。
