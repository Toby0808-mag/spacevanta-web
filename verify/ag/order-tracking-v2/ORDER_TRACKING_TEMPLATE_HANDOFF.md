# Order Tracking v2 Standalone R2 · 移交

分支 `ag/ext-order-tracking-v2`，在 R1 `88242f57b4b69406e2cfdef1777aa6eadfb47d31` 上迭代。硬锁以 `fb8cad73df4dcf46b24fc063b693d746854c1163` 核对。合同来自 `MTO_MODEL_GOV_R2.1` 的 Git 对象 `6929b260eba460e1a479bd4889aef5aad9e72000`。

## Step 2B-R1 过审后的三个非冻结入口

| 入口 | 宿主位置 | 参数与行为 |
| --- | --- | --- |
| Footer | `web/sections/sv-shell-footer.html` 的 Human Support 区 | 市场前缀下的 `/pages/order-tracking`，默认 All Orders。 |
| Account | `web/sections/sv-page-system-v2.html` 的账号分支，由 `web/templates/customers/account.json` 声明 | 订单入口还是 All Orders。请求列表入口可指向 `?mode=request`，在板块内输入一个或多个请求码。 |
| MTO | `web/sections/sv-page-mto-v2.html` 的工坊帮助区 | 订单号和邮箱走 `?mode=mto`。持有请求码的现有入口可使用 `?code=SV-XXXX-XXXX` 自动进入 MTO Request。模板读取请求码后从地址栏清除，并保留 `?mode=request`。 |

Shopline 将新页面关联 `page.order-tracking`，核对 US 默认、`/en-gb/` 与 `/en-ca/` 路由。Step 2B-R1 合入时在 **≥2560px** 同步核对 Cart 和本模板的 **2480px** 宿主容器、**1.15×–1.25×** 信息层比例、侧边距和 4K 双列元信息对齐。R2 的独立预览沿用 R1 宽屏尺度。

## Worker 配置和双轨边界

- 新 section 设置 `sv_endpoint_mto_status` 渲染到根节点 `data-sv-worker-base`。目前默认空字符串。Step 2B-R1 后，待 Worker 沙盒与宿主批准接线，再将未来 `web/theme.config.json` 中的同名值注入该属性。值为经批准的 HTTPS Origin，不含路径、查询参数或凭据。空槽仅启用独立预览注入的模拟适配器，真实主题空槽时显示通用不可用提示。
- 公共 Order Lookup 使用 `POST /api/order-tracking/lookup`。生产只发送订单号、邮箱、视图和市场，邮编留在夹具内。公共请求使用 CORS、`credentials: omit`、`no-store`、无 Referer 和 3000 ms 中止。宿主联调检查精确 Origin、`connect-src` 和 `Access-Control-Expose-Headers: Retry-After`。
- 请求码主轨使用 `GET /mto/status?code=…`，多码列表使用 `GET /mto/mine?codes=…`，最多 12 码。六个顾客 POST 保持封版路径，发送各动作的最小 JSON。按钮依服务端 `allowedActions`。封版向浏览器暴露 `cancel`，`decline` 保留为传输层兼容别名。成功或 409 后仅重查当前请求以刷新允许动作。对超时或结果不明的提交查询最新状态，避免自动重发动作。
- 已核验的非空 `linkedOrder` 直接复用订单与工坊组件。已付款但服务端尚未授权订单投影时保留请求摘要；客户可通过订单加邮箱重新验证。前端不会用旧 `order_name` 或旧支付字段推断授权。
- `milestones[]` 是进度轨唯一来源，包括 `ORDER_PLACED` 与 `ARRIVED`。已发布 `HANDED_TO_CARRIER` 后方可展示当前投影中的运单号和官网链接。`null` 航线、普通合箱的 `null` 留仓提示及 `EXCEPTION` 的可空说明均保留原意。

## 客服

调用冻结 `SVCustomerHelp.open({ topic: 'orders-lab', … })` 可直达 Tab 4。模板仅在打开期间挂载只读脱敏订单摘要与预填邮件链接。请求码、邮箱和邮编均不会写入该帮助摘要。板块派发 `sv:order-tracking:help`，宿主可取消并接管。独立预览通过冻结模块既有的 policy-lite 判定位关闭其悬浮钮，保留抽屉。接入时核查冻结模块仍由宿主既有机制加载，以及宿主悬浮钮与板块客服入口的归并。

## 复现

在独立工作树运行 `node verify/ag/order-tracking-v2/preview.mjs`，默认查看 Pure Sea。MTO Request 夹具以 `SV-RQ01-DEMO` 到 `SV-RQ04-DEMO` 选择。两个常用状态已经加入本地预览工具栏。[独立预览](http://127.0.0.1:4197/)

```sh
node --test verify/ag/order-tracking-v2/contract-test.mjs
python3 verify/ag/order-tracking-v2/schema-test.py <持有封版Git对象的工作树>
node verify/ag/order-tracking-v2/verify.mjs
```

Schema 校验需要可用的 `jsonschema` 和 `referencing`。浏览器脚本支持 `PLAYWRIGHT_PATH`、`OT_CHROME` 和 `OT_EVIDENCE`。一切预览与测试代码位于 `verify/ag/`。
