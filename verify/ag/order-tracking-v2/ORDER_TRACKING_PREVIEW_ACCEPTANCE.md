# Order Tracking v2 Standalone R1 · 独立验收

分支 `ag/ext-order-tracking-v2`，基线 `fb8cad73df4dcf46b24fc063b693d746854c1163`。使用本机无头 Chrome 159.0.8154.59、DPR 1、localhost 独立模板。真实 Worker 和 Shopline 宿主验收留待 Step 2B-R1。

**最终矩阵 6/6 过门。** 六组夹具功能断言均已运行，四个模板源文件与独立夹具参与该轮采样。冻结客服有 0 个满足明确归属条件的长任务，0 个长任务保留为非冻结或未证实归属。

| 视口 | CPU | CLS | 模板交互 Event Timing p95 | 样本 | 非冻结或未归属 ≥50ms | 冻结 ≥50ms | 结论 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| [Desktop 1440×1080](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r1-final/trace-1440-1x.json.gz) | 1× | 0.0000 | 48 ms | 14 | 0 | 0 | PASS |
| [Desktop 1440×1080](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r1-final/trace-1440-4x.json.gz) | 4× | 0.0000 | 56 ms | 11 | 0 | 0 | PASS |
| [4K 3840×2160](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r1-final/trace-3840-1x.json.gz) | 1× | 0.0000 | 56 ms | 14 | 0 | 0 | PASS |
| [4K 3840×2160](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r1-final/trace-3840-4x.json.gz) | 4× | 0.0000 | 56 ms | 13 | 0 | 0 | PASS |
| [Mobile 375×900](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r1-final/trace-375-1x.json.gz) | 1× | 0.0000 | 56 ms | 13 | 0 | 0 | PASS |
| [Mobile 375×900](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r1-final/trace-375-4x.json.gz) | 4× | 0.0000 | 56 ms | 14 | 0 | 0 | PASS |

每格在同一 Chrome 会话采集 Event Timing、Long Task、浏览器时间锚点和 CDP RunTask。按互动 ID 取该次已报告事件的最大耗时，再按 16ms 观察阈值下的样本计算最近秩 p95。计入订单控件与折叠；客服桥接和冻结抽屉链路独立留在逐项动作记录。无明确归属证据的长任务没有被豁免。[浏览器汇总与调用栈](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r1-final/browser-evidence.json) · [Chrome Tracing](https://chromedevtools.github.io/devtools-protocol/tot/Tracing/)

## 同轮长任务归属

最终跑次没有达到冻结明确归属阈值的长任务。

最终跑次没有非冻结或未归属长任务。

前一轮 Desktop / 4K / Mobile 的 4× Trace 在首屏测试夹具提交同轮，发现 87.008 / 68.203 / 63.118 ms RunTask，调用链含 `search → lookup → render`。R1 后续改成直接格式化 UTC 日期，避免在首次渲染初始化区域化日期格式器。Native disclosure 和冻结客服分别应用独立布局范围，刷新相同结果保留展开状态。前一轮还识别到 Desktop 4× 冻结脚本启动的 58.508 ms RunTask，内含 58.261 ms 冻结脚本 EvaluateScript。脚本栈为 `syncHelpFabClearance:100:21 → syncAscensionRetreat:188:5 → ensureDomMounted:400:5 → boot:459:5`。[前一轮汇总与追踪文件索引](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r1-evidence/browser-evidence.json)

## 功能与截图

六组覆盖 Sea / Air 单轨满宽、真实拆单、GB Track A、CA Track B 合箱及非食品礼赠、零中间发布节点及异常/排队/超时。验证了运单号发布前隐藏、两个复制入口、刷新/查另一单、44px 触控热区、墨色官网链接、Tab 4 摘要和焦点恢复。验证了 GB 默认 `?mode=mto` 及切换 All Orders 后的重新查询。

- [1440 单轨 Sea](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r1-final/01-sea-1440.png) · 1440×1135 · 0 个纯白像素
- [1440 混搭拆单](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r1-final/02-split-1440.png) · 1440×1182 · 0 个纯白像素
- [3840 4K 架构](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r1-final/03-4k-3840.png) · 3840×2160 · 0 个纯白像素
- [375 Mobile 单列](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r1-final/04-mobile-375.png) · 375×1868 · 0 个纯白像素
- [刚下单、异常和 Tab 4 客服](/Users/huzetao/.codex/visualizations/2026/12/12/01a26852-f9d2-75e1-b10d-2c547dd440b0/r1-final/05-new-order-exception-help.png) · 1440×1135 · 0 个纯白像素
