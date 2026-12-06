# Bundle B · L5v03 首次 P3 精密化加固报告

- 日期：2026-12-06 至 2026-12-07（Asia/Shanghai）
- 基线：`main` 上 Bundle B L5v03；首次 P3；原始工程包、两份 Bundle GLB 上传包为输入
- 分支：`cx-p3/bundle-B-L5v03`（与 `cx/theme-v2-backend` 分离）
- 输出：本目录及 `requests/P3/`、`verify/cx/`、`delivery/cx-p3-bundle-B-L5v03/`
- 状态：首轮实现与局部验证已完成；P3 总目标分未达，禁止应用到正式目录/合并/部署

## 来源与保护

以仓库 `main` 的当前驱动、应用 JS、L5v03 runtime 和基线验收记录作为工程基线；对应 GitHub blob SHA 与基线 commit 见 `delivery/cx-p3-bundle-B-v2-hardening/TOOL_LOG.md`。本地使用隔离临时副本运行。所有代码更改只存在 `P3_PATCH.diff`，4 个优化 GLB 只在本目录 `assets/`。没有写入 `web/`、`assets/3d/`、`MODEL_MANIFEST.json`、18 个 Stage 1 冻结文件、L5、Checkout，也未读取真实业务数据。`Bundle_MOTHER.glb` 未改动，参考包 SHA-256：`d891b578c0bb4dabc382aab979114416700fb8646ee41f245709e7cd7caf24c9`。

## 本轮完成

1. 将 PMREM `fromScene` 移出同步首帧路径，首帧提交后异步初始化；环境强度保持 0.55，未改灯光色温/模型外形。异步 PMREM 本身仍会占用主线程，须继续用冷启动 Long Task 采样确认其影响。
2. 补充移动端场景预算绘制前检查。375×812、DPR 1.5 下，预检 39 draw calls、2,494 tris、最大纹理 256、DPR 1.5，超限时静默回退 2D；页面显示 5/6 槽位、8% routine saving，原槽位和选中状态仍可见。模型本身 2,494 tris 达标，但 draw calls 超过 20。绘制前保守估算为 39，原 runtime `renderer.info` 曾测得实际 32 calls；不能记为 3D 预算通过。
3. 保留已有 on-demand RAF、按交互唤醒与动画稳定后停帧、默认 3,000ms 资源超时。在 Stage A 资料加载、GLB 拉取和解析上新增共享剩余时限，避免两个请求分别消耗 3 秒。尚未用慢网络故障注入证明整段墙钟时限。
4. 性能熔断保留 36/24fps 两级策略，并在主线程长任务后等待稳定窗口；均匀约 30Hz、低抖动且无 Long Task 时不误判成性能退化。36/24fps 熔断阈值本轮未实机验收。
5. 运行前剔除全透明、零 alpha 的隐藏 mesh；应用层增加 driver dispose 与槽位同步竞态保护。5 轮 dispose 泄漏验收仍待做。
6. 4 个 GLB 旁路执行 dedup + prune（保留空叶节点）；位置精度不量化。优化前合计 609,856 B，输出 554,144 B，下降 9.14%。原节点数/命名逐项保留：LOD0 28/28、LOD1 29/29、LOD2 29/29、sachet 3/3；LOD 包围盒相同。validator 均 0 errors、0 warnings。prune 因要保留商品挂点/特效锚点而不删空叶节点，主要体积收益来自 dedup。

## 资源优化边界

未交付先前实验的量化 GLB：量化会改写 `POSITION` 精度，违背本项目保护约束。未转换 KTX2：此 runtime 没有已接入的 KTX2 loader/transcoder，直接交付会造成模型无法加载。原纹理为 512×512，文件约 2.3 KB，压成 KTX2 不足以达到 30% 目标。当前安全旁路输出下降 9.14%，30% 未达标。未做六格槽壁几何倒角：环境中无可用、经模型身份保护验证的 bevel 管线；不能以猜测性的几何改形冒充完成。可在后续具备受控几何编辑器和模型节点抽检后继续。

## 实测记录

- 移动端：Chrome 158，375×812，DPR 1.5，CPU throttle 1×。绘制预算预检超限并触发静默 2D 回退；2D 页面状态保留。截图：`verify/cx/screenshots/mobile-375x812-dpr1.5.png`。
- 桌面交互态：1920×1080、DPR 1、CPU 1×，3 秒 RAF：avg 29.67、p5 29.41、min 14.84 fps。当前浏览器会话表现为稳定约 30Hz 锁帧，rAF 不能作有效性能结论；不把它判成代码退化。GPU renderer 字符串未能从此页面上下文读取，GPU 后端与是否代理/远程会话均记为未知；不声称 CPU 渲染，也不声称已确认 ANGLE Metal。
- 桌面稳态空闲：1280×800、DPR 1、CPU 1×，页面预热后 3 秒 PerformanceObserver：Long Task 0 次、总时长 0ms；同期 CLS 0（0 条 layout-shift）。性能环境字段缺少 GPU 后端与远程会话确认，因此该 Long Task 读数作为诊断记录，协议评分记 0。
- 控制台：未观察到 JS console error；1 条表单字段缺少 id/name 的 issue。故障注入五类未全部复测，不满足完整稳定性计分。
- 网络：Chrome DevTools 网络列表 27 项；全部 `127.0.0.1` 或由该 origin 创建的 blob URL，未发现外部 CDN 请求。
- GPU 口径：ANGLE Metal 是 GPU 后端；本轮上下文没有提供 renderer 字符串，故只记“未知”，不将其描述成 CPU 渲染。

## 视觉与回滚

桌面基线和本轮截图均归档在 `verify/cx/screenshots/`，移动截图证明超限时产品界面仍显示既有槽位与状态。桌面截图肉眼检查未见布局或模型外轮廓变化；尚未运行逐像素差异阈值测试，视觉项不计分。代码不直接写回源工程；审阅 `P3_PATCH.diff` 后，如需撤销，丢弃该补丁和本目录旁路 GLB 即可。

## 未完成门槛

本轮未完成 KTX2、≥30% 体积目标、六格几何倒角、36/24fps 阈值注入、5 轮 dispose 泄漏测试、有效 GPU/会话字段下的性能基线及 Gemini 抽检。分数 35/100，未达 95–120 目标。此包是第一轮 P3 可审阅产物，不是正式应用许可。
