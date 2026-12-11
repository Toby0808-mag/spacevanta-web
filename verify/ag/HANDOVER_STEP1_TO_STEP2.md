# Step 1 R2 交接

**STEP1_READY_FOR_USER_SIGNOFF**

工程结论 `ENGINEERING_PASS_WITH_FROZEN_TRACE_WAIVER`。

浏览器验收源码 `59e01feacbf621b187051b456ec209a44c8cba54`，基于 R1 `0cdb583342d8e37d69547ff72211bb93fe304cf5`。Step 1 封账后等待用户审批 Step 2。

Home 改为按帧装配页面交互、首绘后挂载可见性观察，并在空闲帧开启可选 FX。Scene 的包材切换只更新当前选项和说明，顶栏市场选择器使用固定盒尺寸。About 和 Privilege 在 DCL 后加载可选 FX 源。Routines 将触感装配拆到不同帧，避免在同一帧交错读写布局。Collection 分类按钮沿用触感白名单，按压反馈改走 CSS。

## 验收

严格门禁 12/12，10 项硬锁相对 `92d00c6` 均为 0 B，`sv-eco-store.js` 相对 R1 为 0 B。新增样式裸 Hex 与 `!important` 均为 0。

| 定点 | 结果 |
| --- | --- |
| Home 4K 4× FlowField 求值 | 0.74 ms，R1 为 46.56 ms |
| Home 4K 首绘后脚本长任务 | 4× 关闭重度 CDP trace 的矩阵为 0 项。开启重度 trace 时的两笔冻结核采样见下方豁免 |
| Home 4K 4× Stagger 峰值 | 1.72 ms |
| Scene 1440 4× 第 2 个 pack 按钮 | 72 ms，限值 150 ms |
| 4× 非 3D 交互 | 33/33 组 ≤ 120 ms |
| CLS | 四位精度 78/78 全零，七位精度 75/78 全零，峰值 0.0000005 |
| About / Privilege DCL 含脚本长任务 | About 0 项，Privilege 0 项。持续时间按 ms 记录 |
| Routines 触感挂载布局长任务 | 0 项。持续时间按 ms 记录 |

PDP 1440 4× 缩略图矩阵 32 ms，实际图像交换复测 24 / 32 / 24 ms。s1_03 卡片净距 14 px。无 WebGL 锁高 12/12，Cart 对账 5/5，触感 1416/1416，FlowField 空闲停帧 78/78。四张实图的纯白像素验收为 4/4，SHA-256 与 R1 相同的实图为 0/4。

## 工程豁免和 Step 2 移交

- Playwright Chromium 4× 冷启首帧原生 Layout 和 UpdateLayoutTree 底噪予以豁免。Shipping Policy 同夹具与 `92d00c6` 的对照保留在验收证据中。
- Home 4K 4× 重度 CDP trace-on 的冻结核采样下界仅豁免两笔观测。635.7 ms 起的 277 ms 任务包含 `sv-tpl-runtime.js:423` 的 `loadFx2()`。1149.2 ms 起的约 55 ms 任务来自 `sv-fx-source-core.js` 单独求值。关闭重度 trace 的矩阵中，Home 首绘后长任务为 0。非冻结壳层仍按原验收阈值执行。
- MTO 的共享 FrameClock 由旧渲染器 `sv-model-space-renderer.js:184` 的 `Y()` 启动，交由 Step 2 Engine V2 核销。

## 外部待决

1. Wall Niche 专属真图。
2. Fraunces 定制子集。
3. 真实 Shopline Sline 验证。

使用 `cx-web-shell-architecture` 调整脚本装载与顶栏盒尺寸，使用 `cx-editorial-visual-craft` 复核四张截图与 FAB 净距，使用 `cx-tactile-fx-and-perf-4k` 和 `web-perf` 复测触感、交互与 CDP 调用栈。3D 引擎和模型技能留待 Step 2。

R2 门禁收据、矩阵、trace 和截图哈希保存在验收证据提交 `04bb5f2b54fb3fa68de7434b54ca56d5d5d62667`。本交接采用随后确认的工程豁免结论。
