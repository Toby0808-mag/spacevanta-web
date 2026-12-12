# Order Tracking v2 Standalone R1 · 移交

目标分支 `ag/ext-order-tracking-v2`，独立评审基线 `fb8cad73df4dcf46b24fc063b693d746854c1163`。

## Step 2B-R1 过审后的入口

| 入口 | 对应宿主 | 接入动作 |
| --- | --- | --- |
| Footer | `web/sections/sv-shell-footer.html` 的 Human Support 区 | 登记市场前缀下的 `/pages/order-tracking` 链接。 |
| Account | `web/sections/sv-page-system-v2.html` 的 `mode == "account"` 分支，由 `web/templates/customers/account.json` 声明 | 加入 Track Order 入口，默认打开 All Orders。 |
| MTO | `web/sections/sv-page-mto-v2.html` 的工坊帮助区 | 已关联店铺订单进入 `/pages/order-tracking?mode=mto`，已有请求码入口继续服务下单前工坊查询。 |

在 Shopline 将 `page.order-tracking` 分配给新订单追踪页，核对默认市场及 `/en-gb/`、`/en-ca/`。在 Step 2B-R1 接入时同 Cart 的 4K 网格一起对齐 2480px 宿主容器。本轮沿用独立预览的既有上限，以免提前改动全局尺度。

## Worker 与发布门控

- 生产端点配置槽为 section 的 `lookup_endpoint`，当前留空。批准配置后发送 HTTPS `POST /api/order-tracking/lookup`，生产只发送 `orderNumber`、`email`、`mode`、`market`。邮编是独立夹具功能。宿主联调须核查精确 Origin 白名单、CSP `connect-src`、防缓存及市场路由。
- 适配器消费 `order.shippingMode` 的 `SEA_ONLY`、`AIR_ONLY`、`COMBINED_SEA`、`COMBINED_AIR`、`SPLIT_MULTI_LANE`。只有明确拆单且实际多包裹时启用多列。旧响应的单包裹可以使用其已知 `lane`。若旧响应给出多个包裹但缺少拆单确认，显示待核实提示。
- `parcel.milestones[]` 为前瞻主字段，允许同形态的 `carrierEvents[]` 作为兼容来源，字段为 `code`、`synced`、可空 `at`、`location`、`detail`。仅消费严格布尔 `true`。时间使用后端值和 UTC，`ARRIVED` 亦需显式发布。传统 `stageCode` 仅用于 `EXCEPTION` 条幅及可空 `exceptionNote`，不会推导节点。发布顺序应由后台以业务顺序输出。运单号和官网链接依赖 `trackingSynced === true`。
- 金额接受 `$`、`£`、`C$`、`CA$`；CA 后端仍须执行非食品过滤，前端兼容显式 `items[].isFood === true` 的抑制，并锁定礼赠名称。前瞻字段在 Worker 草案更新和沙盒双向对齐后再启用真实数据。

## 冻结客服桥接

`SVCustomerHelp.open({ topic: 'orders-lab', market, postalCode, itemsSummary })` 支持 Tab 4 直达。冻结抽屉只会在 Tab 1 原生展示 `itemsSummary`。模板在 Tab 4 临时挂载只读摘要与预填邮件链接，关闭抽屉后移除。首行为 `Order tracking inquiry`，内容为展示单号、用户选择的航线及最新已同步节点。邮编占位固定为 `(withheld)`，避免读取历史会话邮编。

模板同时派发可取消的 `sv:order-tracking:help`，宿主可接管。客服模块缺失时显示页内摘要与邮件链接。Step 2B-R1 过审后确认宿主路由已通过现有机制加载冻结客服模块。

## 本地复现

在独立工作树根目录运行 `node verify/ag/order-tracking-v2/preview.mjs`。默认预览 [Pure Sea DDP](http://127.0.0.1:4197/)。夹具 6 可通过 `?case=new-order&outcome=exception`、`queued`、`timeout` 分别打开异常、同步等待、3000ms 超时。超时账号为 `#SV10486`，合成验证信息为 `fixture@example.test` 或片段 `482`。

运行 `verify.mjs` 采集同一轮 Event Timing、RunTask、脚本栈和截图。通过 `PLAYWRIGHT_PATH`、`OT_CHROME` 指定既有安装，通过 `OT_EVIDENCE` 指定输出目录。预览、 fixture 与验收只在 `verify/ag/`。
