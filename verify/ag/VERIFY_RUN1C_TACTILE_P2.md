# Batch 1 · Run 1-C & 合流微补丁（`PATCH-BATCH1-FUSION-FINAL`）验证报告

- **分支**: `ag/theme-v2-bedrock-deep`
- **基线继承**: Stage 4-B `0c70156e67` → Run 1-A `3086f60` → Run 1-B `d6d6589` → Run 1-C + `B1-FIX-01..04`
- **结论**: `FULL_PASS`
- **核心资源精准实测（与 `run1c_tactile_p2_report.json` 及 `GATE_AND_DIFF_RECEIPT` 一字不差）**:
  - `web/public/sv-driver/fx/component/sv-fx-tactile-v3.js`: **`20,414 B raw` / `6,323 B gz`**（`<= 8,192 B gz` 预算内）
  - `web/public/sv-driver/fx/component/sv-fx-sfx2-components.css`: **`20,783 B raw` / `4,435 B gz`**（100% `@layer sv.template`，0 裸 Hex，0 `!important`）
  - `web/public/sv-templates/sv-tpl-runtime.js`: **`37,903 B raw` / `12,379 B gz`**（`<= 12,800 B gz`，相对 `3086f60` `0 B diff`）

---

## 一、`R1B-NB-01..03` 归零实证

| 编号 | 验证维度 | Run 1-B 基线 | Batch 1 合流终态实测 | 结论 |
| :--- | :--- | :--- | :--- | :---: |
| **`R1B-NB-01`** | Desktop `3840x2160` 13/13 路由 `CLS` | `13/13 CLS=0` | `desktop13MatrixAllClsZero = true`（13/13 全 `0`） | `PASS` |
| **`R1B-NB-01`** | Mobile `375x812 @ DPR3` 13/13 路由 `CLS`（含 `quality-lab-reports` / `about` / `search` / `trust-policy`） | 4 外围页 `0.000391–0.000985` | `mobile13MatrixAllClsZero = true`（13/13 全 `0`） | `PASS` |
| **`R1B-NB-02`** | 满载 Cart 4B 异步水合 + 邮编与冲突切换（4× CPU 节流） | `CLS = 0.0701`，`51/53ms` 长任务 | `cls = 0.000469`（`<= 0.005`），`longTasksOver50ms = 0` | `PASS` |
| **`R1B-NB-03`** | `/en-ca/` Bundle Studio 分帧渲染（4× CPU 切池）与真实 DOM `img.currentSrc` 协议 | `79ms` 首帧长任务 | `loadLongTasksCount = 0`，`longTasksOver50ms = 0`，`cls = 0`，`allDomCurrentSrcHttps = true` | `PASS` |

---

## 二、`B1-FIX-01..03` 跨批检出闭环实证

1. **`B1-FIX-01`（PDP 4A 同品对比 + 去内部代号 + 顶部 Tabs 磁吸蓝缝）**：
   - 左右滑块与画廊图同源绑定 Tumbler SKU（`img-mwgyoqqf-e44c0619.png`），配合 `object-position: center 88%` 干净裁剪去顶边残字，零黑巧错图：`pdpCompareSameSkuZeroChoco = true`；
   - 切换钮文案净化为 `3D Engraving Studio`，全站可见文本 **`internalJargonMPCount = 0`**；
   - `.sv-pdp-media-tabs` 单激活态与 `1.5px --sv-seam` FLIP 蓝缝就位（`pdpTopTabsSeamMounted = true`），Mobile 截屏 `scrollY=0` 完整呈现顶部蓝缝、未腰斩 H1 标题（`pdp02H1Uncut = true`）与下方 `$28.00` Z1 区。
2. **`B1-FIX-02`（`/en-ca/` 空盒纯器物缩略图 + 落槽回响定格）**：
   - `/en-ca/` `0/6` 空盒初始态 `.sv-bundle-stage-overlay__thumb` 固定指向 `01-main-17.jpg?w=640`，无胡椒瓶/香料碗残留：**`caEmptyTrayThumbPureTabletop = true`**；
   - 点击 `+ Add to Box` 后 `95ms` 窗口精准捕获 `.sv-fx-slot-pill.is-sv-slot-echo`（`bundleSlotEchoFrameCaptured = true`）及 `.sv-hotspot-chip.is-sv-slot-filled` 槽位亮灯同步（`bundleSlotChipsSynced = true`）。
3. **`B1-FIX-03`（全局顶栏 `Cart N` 同步零移位）**：
   - 在 `sv-tpl-runtime-commerce.js`、`sv-tpl-cart.js`、`sv-tpl-bundle.js` 完成顶栏 `[data-sv-cart-count]` 汇总同步（`web/layout/theme.html`、`sv-eco-store.js`、`sv-tpl-runtime.js`、`sv-customer-help.js` 全程 `0 B diff`）；
   - 实测三态严格对齐：**CA 空盒 `"0"` → CA 5/6 Bundle `"5"` → 满载 Cart 4B（3 盒 + 2 独立件）`"5"`**（`cartHeaderBadgeSynced = true`，切换刷新过程 `CLS = 0`）。

---

## 三、`SFX-2-TACTILE-SYSTEM-V3`、`LOCK-Z1` 与零白像素核验

- **欠阻尼按压 + FLIP 磁吸 + 阻尼抽屉 + 落槽回响**：Collection 4× CPU 连续 10 次 FLIP 切轨 **`flipCount = 11`**、**`p95InpMs = 28.6 ms` (`<= 80ms`)**、**`longTasksOver50ms = 0`**、**`cls = 0`**、**`seamHeightPx = 1.5px`**；按压与抽屉稳态 **`restingTransformIsNone = true`**，`500ms` 后 **`idleFrameTicksAfter500ms = 0`**；并发脉冲峰值 `peakConcurrentWaapi = 3 <= 3`、`peakConcurrentSlotEcho = 1 <= 1`。
- **`LOCK-Z1` (`>= 16px`) 与无障碍降级**：`waapiAnimationsOnZ1Count = 0`、**`minDistanceToZ1Px = 63px >= 16px`**（人工 `< 16px` 探针确认熔断 `allowed: false, fusedI0: true`）、`pluginMountedOnPolicyLite = false`、`reducedMotionActiveWaapiCount = 0`、SEO 4 态 SHA-256 漂移 **`0.0%`**、`consoleErrorsCount = 0`、`pageErrorsCount = 0`。
- **双批次实机截图零白核验**：Run 1-B `01..06` 与 Run 1-C `01..05` 共 11/11 张截图全部 **`pureWhitePixels = 0`**（其中受影响的 `04_run1b`、`05_run1b`、`02_run1c`、`03_run1c`、`05_run1c` 已在本轮完成最新重截并复验通过）。
