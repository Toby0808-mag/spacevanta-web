# Order Tracking v2 Standalone R2 · 独立验收

目标 `ag/ext-order-tracking-v2` · 封版契约 `6929b260eba460e1a479bd4889aef5aad9e72000` · 本机 Chrome 159.0.8154.59 · DPR 1。

**性能 4/6。** 独立模板覆盖六组订单和四组请求，浏览器只访问 localhost。

| 视口 | CPU | CLS | Event Timing p95 | 样本 | ≥50 ms 非冻结或未归因 | ≥50 ms 冻结 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Desktop 1440×1080](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r2-delivery/trace-1440-1x.json.gz) | 1× | 0.0000 | 24 ms | 23 | 0 | 0 |
| [Desktop 1440×1080](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r2-delivery/trace-1440-4x.json.gz) | 4× | 0.0000 | 40 ms | 23 | 1 | 1 |
| [4K 3840×2160](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r2-delivery/trace-3840-1x.json.gz) | 1× | 0.0000 | 24 ms | 22 | 0 | 0 |
| [4K 3840×2160](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r2-delivery/trace-3840-4x.json.gz) | 4× | 0.0000 | 32 ms | 22 | 1 | 1 |
| [Mobile 375×900](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r2-delivery/trace-375-1x.json.gz) | 1× | 0.0000 | 24 ms | 23 | 0 | 0 |
| [Mobile 375×900](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r2-delivery/trace-375-4x.json.gz) | 4× | 0.0000 | 24 ms | 23 | 0 | 0 |

每格同一会话采集 Event Timing、CLS、Long Task 和 CDP RunTask。已报告的模板交互按交互 ID 去重，以该次最大耗时算最近秩 p95，16 ms 是浏览器观察阈值。冻结抽屉和模板桥接独立标记。验收闸同时要求冻结和非冻结长任务均为零。[原始汇总与调用栈](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r2-delivery/browser-evidence.json)

## 同轮长任务

| 视口/CPU | 路径 | RunTask | 归属 | 脚本栈 |
| --- | --- | ---: | --- | --- |
| 1440/4× | `/` | 101.475 ms | unwaived | syncAscensionRetreat:149 → syncHelpFabClearance:98 |
| 1440/4× | `/` | 138.265 ms | frozen-open | anonymous:839 → openSupport:505 → anonymous:905 → openHelp:427 → openSupport:511 → openSupport:519 → syncAscensionRetreat:149 |
| 3840/4× | `/` | 57.998 ms | unwaived | syncAscensionRetreat:149 → syncHelpFabClearance:98 |
| 3840/4× | `/` | 62.599 ms | frozen-open | anonymous:839 → openSupport:505 → anonymous:905 → openHelp:427 → openSupport:511 → openSupport:519 → syncAscensionRetreat:149 |


两次冻结任务中，实际 `SVCustomerHelp.open()` 调用区间如下，区间以该文档的 Performance 时间原点计。

| 视口/CPU | 页面内调用区间 | 冻结调用耗时 |
| --- | ---: | ---: |
| 1440/4× | 1112.000–1232.900 ms | 120.900 ms |
| 3840/4× | 997.800–1049.900 ms | 52.100 ms |

早期诊断在 4K 4× 记录到一次 63.547 ms 的请求码启动任务，栈含 `activateUrl → fetchRequest → run`。最终版在同步擦除 URL 凭据后将首个查询排入独立任务，并用暖纸色控件消除原生勾选框的纯白像素。第二轮定位到冻结悬浮钮初始化的同步布局，独立预览改用其原生 policy-lite 判定关闭悬浮钮。冻结 Tab 4 的开启、预填、关闭和焦点恢复仍由实际模块验证。查单超时的中止和 DOM 更新分到两个任务。[诊断轮汇总](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r2-evidence/browser-evidence.json) · [第二轮归因](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r2-final/browser-evidence.json) · [隔离后工作树复验](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r2-recheck/browser-evidence.json)

## 双轨断言

- 封版 Draft 2020-12 Schema 使用三个原始 Git Blob 离线验证。通过 6 个订单、4 个请求及可空航线、普通合箱、异常和用户取消变体。未发布节点、付款前合流和终态动作均被拒。[封版校验日志](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r2-schema.log)
- 5 组适配器单测覆盖 Order Lookup HTTP 分支、两个请求 GET、六个动作 POST、CORS/凭据策略、Retry-After、空配置及 3000 ms AbortController。[适配器单测日志](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r2-transport.log)
- 浏览器验证待确认的服务端动作集合、保存航线和确认后刷新、研究公开事件和取消、拒绝终态、已付款合流及 Tab 4 脱敏预填。附加验证多码列表、409 温和刷新、429 Retry-After、脱敏 URL、单轨标题、客服去重及 375px 订单栏 2×2。

## 截图

- [1440 MTO Request 待确认](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r2-delivery/01-request-decision-1440.png) · 1440×1135 · 0 个纯白像素
- [1440 MTO Request 付款合流](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r2-delivery/02-request-linked-1440.png) · 1440×1440 · 0 个纯白像素
- [375 订单栏 2×2](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r2-delivery/03-mobile-375.png) · 375×1747 · 0 个纯白像素

生产端点仍为空。Shopline 宿主、真实 Worker、三处入口及 4K 宿主对齐留到 Step 2B-R1 接入轮。
