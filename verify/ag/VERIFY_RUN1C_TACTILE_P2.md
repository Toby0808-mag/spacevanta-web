# Batch 1 · Run 1-C 单焦专精验证报告（`R1B-NB-01..03` 归零 + Wave FX-3 Batch 1 `SFX-2-TACTILE-SYSTEM-V3` + `LOCK-Z1` `>=16px` 隔离）

- **分支**: `ag/theme-v2-bedrock-deep`
- **基线继承**: Run 1-B `3086f60` / Stage 4-B `0c70156e67` / 统一地基 `7b25f17`
- **结论**: `FULL_PASS`
- **核心插件分片**:
  - `web/public/sv-driver/fx/component/sv-fx-tactile-v3.js`: **`19,782 B raw` / `6,195 B gz`**（`<= 8,192 B gz` 预算内）
  - `web/public/sv-driver/fx/component/sv-fx-sfx2-components.css`: **`19,908 B raw` / `4,266 B gz`**（100% 位于 `@layer sv.template`，0 裸 Hex，0 `!important`）
  - `web/public/sv-tpl-runtime.js` 微核: **`37,903 B raw` / `12,385 B gz`**（`<= 12.5 KB gz`，`0 B diff`）

---

## 一、`R1B-NB-01..03` 三项微瑕归零实证

| 编号 | 验证维度 | Run 1-B 基线 | Run 1-C 实测 | 结论 |
| :--- | :--- | :--- | :--- | :---: |
| **`R1B-NB-01`** | Desktop `3840x2160` 13/13 路由 `CLS` | `13/13 CLS=0` | `desktop13MatrixAllClsZero = true`（13/13 全 `0`） | `PASS` |
| **`R1B-NB-01`** | Mobile `375x812 @ DPR3` 13/13 路由 `CLS`（含 `quality-lab-reports` / `about` / `search` / `trust-policy`） | 4 外围页 `0.000391–0.000985` | `mobile13MatrixAllClsZero = true`（13/13 全 `0`，4 外围页全 `0.000000`） | `PASS` |
| **`R1B-NB-02`** | 满载 Cart 4B 异步水合 + 邮编与冲突切换（4× CPU 节流） | `CLS = 0.0701`，`2` 个 `51/53ms` 长任务 | `cls = 0.000469`（`<= 0.005`），`longTasksOver50ms = 0` | `PASS` |
| **`R1B-NB-03`** | `/en-ca/` Bundle Studio 分帧渲染（4× CPU 切池）与真实 DOM `img.currentSrc` 协议 | `79ms` 首帧长任务 | `loadLongTasksCount = 0`，`longTasksOver50ms = 0`，`cls = 0`，`allDomCurrentSrcHttps = true` | `PASS` |

---

## 二、`SFX-2-TACTILE-SYSTEM-V3` 四大触感微物理量化账本

1. **欠阻尼按压微沉（`zeta = 0.88`）与稳态归零**:
   - 按下瞬间通过 WAAPI Compositor 执行 `translate3d(0, 1.5px, 0) scale(0.985)`（`84ms <= 120ms`，位移 `<= 4px`，缩放 `<= 1.02`）；释放执行 `zeta = 0.88` 弹簧回弹（`168ms <= 180ms`）；
   - 动画结束即清理动画实例：`restingTransformIsNone = true`（`getComputedStyle(el).transform === 'none'`，`activeAnims = 0`）。
2. **`1.5px --sv-seam` FLIP 磁吸蓝缝追踪轨**:
   - 覆盖 Collection / Bundle / Scene / Home / PDP 4A / MTO 六大轨道；仅读起止 `getBoundingClientRect()`，以 `transform: translate3d + scaleX` `220ms` 磁吸滑入，实测 `seamHeightPx = 1.5px`；
   - Collection 4× CPU 节流连续 10 次 FLIP 切轨：**`p95InpMs = 40.3 ms` (`<= 80ms`)**、**`longTasksOver50ms = 0`**、**`cls = 0`**。
3. **临界阻尼抽屉 + `500ms` 稳态停帧锐化**:
   - Mobile `375x812 @ DPR3` 开启全局 `SVCustomerHelp` 抽屉：`280ms` 到位，静止稳态 **`getComputedStyle(drawer).transform === 'none'`**，`500ms` 后 **`idleFrameTicksAfter500ms === 0`**（`SVFrameClock` 为 `idle-paused`，`data-sv-fx-raf-idle="paused"`）。
4. **选品入盒槽位落槽回响（Z2/Z4 安全区）**:
   - Bundle `1440x900` 连续 5 次快速加盒连点实测：`peakConcurrentSlotEcho = 1`（`<= 1`）、`peakConcurrentWaapi = 2`（`<= 3`），高频打断重起不排队。

---

## 三、`LOCK-Z1` (`I0 + >=16px`)、降级链与零白像素核验

- **Z1 物理静止**: Collection / PDP / Cart 4B Z1 金额、`Add to Cart`、`Proceed to Secure Checkout` 与 Sticky Summary 按压/聚焦/刷新均 **`waapiAnimationsOnZ1Count = 0`**、`transitionDuration = 0s`、`transform = none`。
- **净距熔断保护**: 活跃动画节点与最近 Z1 实测最小净距 **`minDistanceToZ1Px = 32px >= 16px`**；人工 `< 16px` 探针验证 `checkZ1Clearance` 触发 I0 熔断（`allowed: false, fusedI0: true`）。
- **`policy-lite` 与 `/checkout*`**: `/pages/trust-policy` 物理未挂载触感分片（`pluginMountedOnPolicyLite = false`）。
- **P-A / P-B / P-C 降级**: `P-B` 关闭 `.is-sv-slot-echo` 边框高亮并保留按压微沉与 FLIP 轨道；`prefers-reduced-motion: reduce` 与 `?sv_fx_component=off` 下均进入 `P-C` 静态等价态（`reducedMotionActiveWaapiCount = 0`）。
- **SEO 4 态与零误差**: `/`, `/pages/bundles`, `/cart`, `/pages/routines` 3D/2D SHA-256 漂移 **`0.0%`**；`consoleErrorsCount = 0`，`pageErrorsCount = 0`。
- **双批次实机截图全绿（`0px #FFFFFF`）**:
  - Run 1-B 6 张复核（`verify/ag/screenshots/run1b-visual-p1/01..06`）：全部 **`pureWhitePixels = 0`**；
  - Run 1-C 5 张触感关键帧（`verify/ag/screenshots/run1c-tactile-p2/01..05`）：全部 **`pureWhitePixels = 0`**。
