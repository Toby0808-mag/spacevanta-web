# VERIFY_THEME_V2_UNIFIED_BEDROCK — Theme v2.0 统一源地基主线融合验收报告

- **统一源地基主线分支**：`ag/theme-v2-bedrock-deep`（三源融合完成态：`R2.5 去框化 + SV-Spatial-Kernel v2.5 + SV-FX-Source v1.1` × `Wave FX-1 纯 SFX-2 全局组件 L5@v02`）
- **融合来源**：
  - 基底：`ag/theme-v2-bedrock-deep`（`65fbb11`）
  - 合入：`ag/theme-v2-fx-wave1`（`563a55d`）纯 SFX-2 组件资产与 `SFX2_REGISTRY_ENTRIES_ONLY.json` 8 项注册条目
- **回归实测 JSON**：[unified_bedrock_regression.json](file:///Users/huzetao/Downloads/spacevanta-web/.worktrees/bedrock-deep/verify/ag/unified_bedrock_regression.json)
- **生成时间**：`2026-12-08T05:37:02Z`

---

## 一、红线与包体预算核对

| 核对项 | 契约上限 / 红线 | 实测结果 |
| :--- | :--- | :--- |
| Stage 1 `L5@v02` 18 项冻结地基文件 | `0 bytes diff` | **PASS (`0 bytes diff`)** |
| `web/public/sv-driver/fx/sv-fx-source-core.js`（v1.1.0） | 封顶不膨胀（`<= 10,752 B` gz） | **PASS (`10,738 B` gz，`0` 膨胀)** |
| `web/public/sv-driver/fx/component/sv-fx-sfx2-components.js` | `<= 12,288 B` (`12 KB` gz) | **PASS (`7,248 B` gz)** |
| `web/public/sv-driver/fx/REGISTRY_EXT_v2.json` | 合并 8 项纯 SFX-2 条目 | **PASS (`schema_version: 2.3.0`，`8` 项 SFX-2 + `3` 项 SFX-4)** |
| Stage 4-B 后端配置 / `workers/` / `contracts/` / `design/` / `protected-data.json` | 零触碰 | **PASS (`0 bytes diff`)** |
| `/checkout*`（`LOCK-Z0`）物理中止 | 全引擎未定义 | **PASS (`fxUndefined: true`, `sfx2Undefined: true`, `spatialUndefined: true`)** |
| 裸 Hex / CSS `!important` / `web/templates/` 新增私有模版 | `0` / `0` / `0` | **PASS (`0` / `0` / `0`)** |

---

## 二、4 项融合主线闭环联测实测结果

### ① 数值型 Web Vitals 实测（`CLS === 0` / `lcpDeltaMs <= 30ms` / `maxLongTaskMs <= 50ms`）
- **`CLS`**：**`0`**（`clsPass: true`，`clsSources: []`；修复了首页热珠 SSR 初始坐标与边缘锚定坐标偏移，以及冻结页眉 `.sv-brand-wordmark[data-sv-logo-mark]` 零占位绝对挂标与 `padding: 0`）
- **`lcpDeltaMs`**：**`8.2 ms <= 30 ms`**（`baseline_lcp_ms: 139.0 ms` vs `unified_lcp_ms: 147.2 ms`，`lcpDeltaPass: true`）
- **`maxLongTaskMs`**：**`0 ms <= 50 ms`**（`sv-fx-sfx2-components.js` 将载体绑定切分至 `requestAnimationFrame`，`maxLongTaskPass: true`）

### ② `SFX-2-FEEDBACK-DRAWER` 与 `SFX-2-CARD-EMERGENCE` 独立运行断言
- **`SFX-2-FEEDBACK-DRAWER`**（`allPassed: true`）：
  - **3s Undo Toast**：Bundle 工作室触发 `Remove Last` 后 `[data-sv-undo-toast]` 显示且成功绑定 `SFX-2-FEEDBACK-DRAWER`（`toastVisible: true`, `undoBoundSfx2: true`），点击 `Undo` 恢复槽位；
  - **Lab 归档抽屉**：`/pages/quality-lab-reports` 挂载 `[data-sv-fx-carrier="inline:archive-drawer"]`，`archiveBound: true`、`archiveOpenBeforeEsc: true`、`Escape` 键精准关闭（`archiveClosedOnEsc: true`）；
  - **原袋/覆标对比滑块**：`[data-sv-fx-carrier="inline:compare-slider"]` 拖动至 `75` 后同步更新 `data-sv-compare-pct="75"`、`clipPath: inset(0 25.0% 0 0)`、`transform: translate3d(75.0%, 0, 0)`。
- **`SFX-2-CARD-EMERGENCE`**（`allPassed: true`）：
  - Collection 列表页正常绑定（`bound: true`）；
  - PDP 页默认态严格 `I0` 排除（`defaultExcludedI0: true`），显式声明 `data-sv-card-optin="true"` 时按契约放行（`optInBound: true`）。

### ③ 8 项 SFX-2 插件全开 × Bundle / MTO 3D 舞台交互联测
- **Bundle 3D 舞台**：`sfx2RegisteredCount: 8`（`registrationErrors: []`、`sfx2FrameClockUsed: true`）；拖拽舞台期间 `interactionActiveDuringDrag: true`、ambient 订阅者主动让帧 **`yieldedAmbientDelta: 17`**；松手静止 `> 500ms` 自动停帧（`clockStateAfter500msIdle: "idle-paused"`、`rafIdleAttrAfter500ms: "paused"`、`rendererRafStateAfter500ms: "idle-paused"`、`drawCalls: 1`）；Track A SEO 隔离壳 SHA-256 漂移 **`0%`**（`seoHashMatched: true`、`seoTamperHealed0Pct: true`）。
- **MTO 3D 舞台**：`sfx2RegisteredCount: 8`；拖拽舞台期间 `interactionActiveDuringDrag: true`、ambient 让帧 **`yieldedAmbientDelta: 15`**；静止 `> 500ms` 自动 `idle-paused`（`drawCalls: 1`）；Track A SEO 漂移 **`0%`**（`seoHashMatched: true`）。

### ④ 0 报错、0 裸 Hex、0px 纯白 `#FFFFFF` 与 `STRICT_HEX=1` 过闸
- **Console Errors / Page Errors**：`0` / `0`
- **双端统一主线截图（5 张，全部 `0 px #FFFFFF` 纯白）**：
  - `verify/ag/screenshots/theme-v2-unified/01_unified_home_desktop_1440x900.png`（`0 px` 纯白）
  - `verify/ag/screenshots/theme-v2-unified/02_unified_bundle_desktop_1440x900.png`（`0 px` 纯白）
  - `verify/ag/screenshots/theme-v2-unified/03_unified_mto_desktop_1440x900.png`（`0 px` 纯白）
  - `verify/ag/screenshots/theme-v2-unified/04_unified_home_mobile_375x812.png`（`0 px` 纯白）
  - `verify/ag/screenshots/theme-v2-unified/05_unified_bundle_mobile_375x812.png`（`0 px` 纯白）
- **CI Gates**：`STRICT_HEX=1 bash scripts/check_gates.sh main ag/theme-v2-bedrock-deep ag/theme-v2-bedrock-deep` → `OK: gates passed (ag)`。
