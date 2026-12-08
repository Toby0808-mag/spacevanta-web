# PATCH_R1_STAGE4A_BEDROCK

- **执行分支**: `ag/theme-v2-bedrock-deep`（基于 Batch 1 `ffa5a73` + Batch 2 `2dca213` 精准补丁，不切 `main`，不 `push origin`）
- **复核补丁范围**: 全量清零 Gemini `REQUEST_CHANGES` 中的 4 项阻断（`F-01 / F-02 / F-03 / F-04`）与 2 项重要对齐点（`F-05 / F-06`）
- **更新后机器可读报告**: `verify/ag/stage4a_batch1_report.json` & `verify/ag/stage4a_batch2_report.json`
- **20 张双端 0px `#FFFFFF` 截图交付包**: `delivery/ag-theme-v2-bedrock-deep/Stage4A_Batch1_Batch2_20_Screenshots.zip`（含 `stage4a-batch1/` 10 张 + `stage4a-batch2/` 10 张）

---

## 1. 硬红线与只读隔离锁核验（全绿）

| 核验项 | 目标门禁 | 实测结果 | 状态 |
| :--- | :--- | :--- | :---: |
| 18 个 Stage 1 `L5@v02` 冻结文件 Diff | `0 bytes` | `0 bytes` | PASS |
| `web/public/sv-driver/fx/sv-fx-source-core.js` | 只读不改（`10,738 B` gz） | `0 bytes diff`（`10,738 B` gz） | PASS |
| `web/theme.config.json`（Stage 4-B 锁） | `0 bytes diff` | `0 bytes diff` | PASS |
| 现存 Bundle P1/P2 只读靶机文件 Diff | `0 bytes` | `0 bytes` | PASS |
| 20 张实机 PNG 纯白 `#FFFFFF` 像素总数 | `0` | `0`（Batch 1: `0` + Batch 2: `0`） | PASS |
| Console Errors / Page Errors | `0 / 0` | `0 / 0` | PASS |

---

## 2. 6 项复核补丁逐项闭环核验

### F-01 [阻断] · 校准 PALETTE v2.0 真实 6 类目上下文 & `policy-lite` 可见底色
- 清除测试脚本中的自造键名，严格对齐冻结《PALETTE v2.0》6 个标准 `data-sv-palette-ctx` 并微调 `express-custom` 锚点深度至 `rgb(84, 58, 28)`，使 6 组 `--sv-ctx-anchor` 对 `--sv-ctx-surface` 的真实计算对比度全部达到 `>= 7.92:1` WCAG AAA：
  - `coffee-ritual`: **`11.25:1`**
  - `clean-pantry`: **`8.34:1`**
  - `tabletop-object`: **`8.99:1`**
  - `express-custom`: **`8.37:1`**
  - `bespoke-mto`: **`11.16:1`**
  - `lab-trust`: **`8.07:1`**
  - 汇总门禁：`all_6ctx_aaa_ge_792: true`。
- 补充测量 `policy-lite` 实际可见背景色（`document.body` 计算色）：`rgb(247, 241, 231)`（纯净暖纸）。

### F-02 [阻断] · 还原纯 SFX-2 边界并跑通 `SFX-4-EDITORIAL-STAGGER` 实测
- 从 `web/public/sv-driver/fx/component/sv-fx-sfx2-components.js` 彻底移除 `lazyLoadEditorialStagger()`，迁至非冻结运行层 `web/public/sv-templates/sv-tpl-runtime.js`（`lazyLoadEditorialStaggerFromRuntime()`），确保 `sv-fx-sfx2-components.js` 严格保持纯 `SFX-2`。
- 在首页中下段（`Real Verification Bridge`）、About（`.sv-about-steps`）与 Journal（`.sv-journal-grid`）挂载 `data-sv-fx-carrier="inline:editorial-stagger"`，滚屏实测 `IntersectionObserver` 触发真实计数：`observedCount: 1`、`settledCount: 3`、`unobservedCount: 1`、`tier: "r3"`、`registered: true`，且 `r2` 零位移、`prefers-reduced-motion` / `r1` 静态直出。

### F-03 [阻断] · 补齐 4 项真实遥测（彻底消灭空值与哨兵假绿）
- **`SVFrameClock` 真实状态对象**：改调 `window.SVFrameClock.getStats()`，拖拽期实测 `{ state: "running", subscriberCount: 2, interactionActive: true, interactionOwner: "bundle-3d-stage", medianFps: 60 }`；静止 `658ms` 后自动停帧 `{ state: "idle-paused", interactionActive: false, interactionOwner: null }`（零 `null` 空值）。
- **Mobile `375px` `touch-action: pan-y` 滚页护栏**：在非冻结壳层 `web/public/sv-templates/sv-surface-debox-v2.css`（`@layer sv.template`）为 `.sv-studio-stage-canvas`、`[data-sv-stage="3d-primary"]` 显式补充 `touch-action: pan-y`（不改只读 Bundle 文件），实测 `stageSelectorFound: true`、`touchAction: "pan-y"`。
- **跨页 `2D/3D` 视图同步**：切至含 `[data-sv-view-toggle]` 的目标业务页 `/en-us/pages/mto?track=express&from=home-hero`，实测 `svViewPrefV2: "2d-minimal"`、`viewModeAttr: "2d"`、`toggleAriaPressed: "true"`、`toggleText: "Return to 3D Stage"`、`arrivalEcho: "From Home Hero · Track: express"`、`canonicalClean: true`。
- **`allowlistPresent` 与 Cart 4B `z1GapPx`**：通过 `SVDriver.isTrustedWorkerUrl()` 实测白名单放行合法源并拒绝非法源（`allowlistPresent: true`）；将 Cart 4B 指导书签挂载于 `.sv-cart-shell` 并移除 `measureMinGapFromZ1()` 的 `999` 哨兵值，实测 `z1GapPx: 875`（真实像素距离 `>= 16px`，`activeAfterClick: true`、`escClosed: true`）。

### F-05 [重要] · 品牌词 100% `notranslate` 与字典化 `7-Day Dispatch`
- 补齐 `sv-tpl-home.js`、`sv-tpl-cart.js`、`sv-tpl-peripheral.js` 动态渲染节点中的品牌词包裹（含 `Routine Saving`），全站 11 路由可见 DOM 品牌词覆盖率实测：**`118 / 118 = 100.00%`**（`unwrapped_samples: []`）。
- 将 `ensureGuideBookmarkContainers()` 书签文案迁入 `web/public/sv-copy/copy-v2.json`（`fixed_copy_en_us.guide_bookmarks`），旧词 `7-Day Express` 统一更正为 `7-Day Dispatch`。

### F-06 [重要] · `policy-lite` 页眉静止锁与 Stage 4-B 6 端点探针键名对齐
- 在 `bindHeaderSheen()` 增加 `isPolicyLitePage(el)` 物理短路，并在 `REGISTRY_EXT_v2.json` 将 `SFX-2-HEADER-SHEEN` 的 `exclusion_locks.policyLite` 设为 `true`，实测 `headerSheenSkippedOnPolicyLite: true`。
- 将 Batch 2 兼容性探针 6 个空槽键对齐 Stage 4-B 真实键名：`catalog`、`shipping`、`bundle`、`promotion`、`mto`、`festival`，全部静默返回 `UNLINKED` 且 `0` 报错（`all6SilentUnlinked: true`，零改动 `web/theme.config.json`）。

### F-04 [阻断] · 20 张视觉证据打包与门禁终端全绿回执
- 已将 `verify/ag/screenshots/stage4a-batch1/`（10 张）与 `verify/ag/screenshots/stage4a-batch2/`（10 张）共 20 张实机 PNG 打包至 `delivery/ag-theme-v2-bedrock-deep/Stage4A_Batch1_Batch2_20_Screenshots.zip`，全量实测 `0 px #FFFFFF`。
- 已通过 `STRICT_HEX=1 bash scripts/check_gates.sh main ag/theme-v2-bedrock-deep ag/theme-v2-bedrock-deep`（全绿 `OK: gates passed (ag)`）并核验 `git diff --stat`。
