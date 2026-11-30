# VERIFY_sv-dna-global-kit_fix_v01.md（全局资源层隔离修复实测报告 · L5@v01）

- **模块：** `sv-dna-global-kit` 全局资源层联动修复（`sv-dna` + `sv-cart` + `sv-root-portal`）
- **施工分支：** `ag/sv-dna-global-kit-fix`
- **隔离原则：** **0 改动任何现有源文件**（所有修复候选隔离存放于对应固定路径下的 `_trial/` 目录，确保其他业务模版继续沿用初始版本跑测不受任何影响；最终交付时按 [`REPLACEMENT_PLAN.md`](../../delivery/ag-sv-dna-global-kit-fix/REPLACEMENT_PLAN.md) 执行统一链路替换）
- **验证日期：** 2026-11-30
- **验证环境：** Chromium (Playwright 1.65.2) `1440×900` Desktop & `375×812` Mobile + `STRICT_HEX=1 bash scripts/check_gates.sh`

---

## 一、4 处已复现 P0/P1 漏洞修复前后对比

| 编号 | 级别 | 问题摘要 | 修复前（`main` 初始版实测） | 修复后（`_trial/*.fix.*` 实测） | 结论 |
|---|---|---|---|---|---|
| **#1** | **P0** | `SVRootPortal.create({ onOpen, onClose })` 回调被 `dna.runtime.js` 静默丢弃 | `onOpenCalled: false`, `onCloseCalled: false` | `onOpenCalled: true`, Esc 后 `activeAfterEsc: "trig-qs"` | **PASS** |
| **#2** | **P0** | `sv-cart.js` 与 `dna.runtime.js` 断层（预览 SKU 发真实 POST 501、缺 `credentials`、payload 不一致、`SV.cart` 未桥接） | `cartResPreview.ok: false`, `501 Error`, `hasSVCartBridge: false`, `badge: "0"` | `cartResPreview: { ok: true, simulated: true }`, `hasSVCartBridge: true`, `badge: "0" → "1" → "2"`, `cartUpdatedEvents: 2`, `consoleErrors: []` | **PASS** |
| **#3** | **P1** | `sv-cart-quick-select.html` 内联 `style="display: none;"` 阻断通用 Portal 打开 + 步进器未对齐 | `qsVisibleWhenOpenedViaPortalOnly: false` | `qsVisibleWhenOpenedViaPortalOnly: true`, `qsQtyAfterStep: "2"`（`.sv-stepper__btn` + `data-sv-step` 生效） | **PASS** |
| **#4** | **P1** | 旧版 `sv-root-portal.js` 与 `dna.runtime.js` 同页并存时双闭包割裂 | 双实例各管状态，跨 API 打开不互斥 | `unifiedPortal: true`, `visibleSlotsCount: 1`（跨 API 严格单实例互斥） | **PASS** |

---

## 二、视口与门禁实测

- **Desktop `1440×900`**：`scrollWidth = 1440`（`overflowX = 0`），OV-1A 右滑抽屉 `width = 400px, right = 1440, height = 900`，控制台报错 `0`。
- **Mobile `375×812`**：`scrollWidth = 375`（`overflowX = 0`），OV-1A 贴底半屏 Sheet `width = 375, bottom = 812`，控制台报错 `0`。
- **源保护核验**：`git diff --name-status main...HEAD` 对现有源文件的 `M`/`D`/`R` 数量严格为 **`0`**；新增的 3 个隔离修复候选均位于 `web-paths.json` 固定路径内并登记于 `delivery/ag-sv-dna-global-kit-fix/GLOBAL_SCAN.md`。
- **门禁**：`STRICT_HEX=1 bash scripts/check_gates.sh main HEAD ag/sv-dna-global-kit-fix` 全项通过（含 `global_scan.py`、`paths_check.py`、`code_checklist.py`、`delivery_manifest.py`、`learning_log.py`）。
