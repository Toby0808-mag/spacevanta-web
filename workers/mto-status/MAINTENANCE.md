# mto-status（MTO worker）维护任务单
来源：项目文档 01、02。生产代码在你的交接包 `worker-mto-014.js`（尚未入库）。

## 维护基线
基础架构完成；US 全链路真实订单验证、SG 币种与运费验证通过。改动 worker 必须跑全部四组测试；改动收款/运费路径必须再测一单真实订单。

## 待验证（文档 01 §6）
CA/UK/AU/HK 各抽一单核对小计=清单价；取消订单/客户 Cancel/Re-customize 路径；`fulfillments/create` → Dispatched + tracking 的真实发货测试；宿主商品不可见但渠道已上架是否出现在搜索/站点地图。

## 1.0 架构候选（文档 01 §9，每项一个 BACKEND 申请）
汇率统一并自动更新（与 shipping 共用）；MTO_FLOWS 与确认窗口时限单一来源；D1 保留策略；`ADMIN_KEY` 轮换并改为 Cloudflare Access；注册用户自动识别请求码；邮件规划（`MAIL_REPLY_TO`、`MAIL_NOTIFY_CC`）。

## 不得做
MTO 不重写运费费率（以 shipping 为准）；变更 shipping/bundle 由你来做，MTO 只读 `ship_classes` 与调用 `/quote`。
