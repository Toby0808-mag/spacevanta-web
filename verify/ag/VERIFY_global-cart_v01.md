# VERIFY_global-cart_v01.md（Antigravity 施工验证报告 · `L5@v01`）

- **模块：** `sv-global-cart`（`sv_cart_page_v01` + `sv_cart_preview_v01` `OV-1B`）
- **分支：** `ag/global-cart-L5v01`
- **依据手册：** `L5_global-cart_v01_手册.md`（`L5@v01`，`SIGNED_IMMUTABLE`）
- **验证日期：** 2026-12-01

---

## 一、全局扫描与 `source-keep/` 留存（协议 04 §2A & 13 §6）
- **全局扫描：** 已于 `delivery/ag-global-cart-L5v01/GLOBAL_SCAN.md` 声明复用 `sv-dna/*`、`sv-dna-{head,body}.html`、`sv-cart-quick-select.html`；在固定全局路径下新增 `web/public/sv-driver/sv-motion.css`（`M-01..M-04`）、`web/public/sv-cart/sv-cart.css`（`OV-1B` 跨页抽屉样式与 `.sv-cart-c3-chip`）及 `web/components/sv-cart/sv-cart-drawer.html`（`OV-1B`），并扩展 `web/public/sv-cart/sv-cart.js`（已由 `code_checklist.py` 自动保留修改前源实现至 `code-checklist/source-keep/`）。
- **变体锁定：** `OV-1B` 抽屉、`window.SVCart`、`sv-cart.css`、`sv-motion.css` 永久锁定 `NO_VARIANT`；独立 Cart 页基线先过闸复核后再进 `V1`（`V-CART`）。

---

## 二、L5 §8 逐条实测验收（Chromium 1440×900 & 375×812）

| 编号 | 实测结果与证据 | 结论 |
|---|---|---|
| **V-01** | `STRICT_HEX=1 scripts/check_gates.sh`、`paths_check.py`、`links_check.py`、`global_scan.py` 全绿；裸 hex = `0`，黑名单状态词 = `0`，Sline 严禁 `{{#comment}}` / `{{else}}` | **PASS** |
| **V-02** | `cart_checkout` 档 `alpha <= 8%`，注入 `sv:season` 激活事件后 `#sv-global-cart` `--sv-seam` 覆写为空（`delta = 0`），`.glb` 请求 = `0` | **PASS** |
| **V-03** | 加购推进至 `100%` 后，`page` / `drawer` / `toast` 三处 `M-02` 进度缝实测宽度均为 **`100%`**；模拟 `sv:data` `timeout: true` 后三处高度均折叠为 **`0px`**，`· ·` 孤点 = `0` | **PASS** |
| **V-04** | `2500ms` 内 3 连点结账钮（`?sv_mock=1`）实测 `dispatched === 1 && blocked === 2` | **PASS** |
| **V-05** | 连续 5 轮打开并以 `Escape` 关闭 `OV-1B`，5 轮均精确归焦至触发钮且关闭态 `display === 'none'`（`[true, true, true, true, true]`） | **PASS** |
| **V-06** | `375×812` 实测 `scrollWidth === 375`（`0px` 横滚），备注 `<textarea>` `fontSize = 16px`，`2A` 底部吸顶栏按钮高 `44px` 且含 `safe-area` 与 `>=164px` 底部净空 | **PASS** |
| **V-07..V-11** | 混合车（`Bundle` + `MTO`）零拦截直通原生 Checkout；`SpaceVanta` / `Space Vanta` / `Bundle` / `MTO` / `Scene` 全锁 `translate="no" class="notranslate"`；`?sv_motion=off` 全局 `0ms`；`G-0` `childNodes.length === 0`；控制台错误 = `0` | **PASS** |
| **V-12** | 增量包不含整文件 `locales/en.json`、不含 `_trial/`；**待用户在 Shopline OS 3.0 实机上传编译确认 0 报错**，随后提请 Gemini L4 工程复核 | **PENDING_SHOPLINE_UPLOAD** |
| **V-13（RED-2 复核）** | 真机 `http(s):`（无 `?sv_mock=1`）首屏自动从 `/cart.js` 水合且 `sv-global-cart.js` 等待 `SVCart.whenReady()`，有初始商品不清空（`state: "cart_idle"`, `count: "2"`, `subtotal: "HK$2560.00"`, `note: "Initial workshop note"`）；`+` 调量调用 `POST /cart/change.js` 刷新真实小计至 `HK$3840.00`；备注失焦调用 `POST /cart/update.js` | **PASS** |
| **V-14（RED-1 复核）** | 真机态点击 `[data-sv-checkout-trigger]` 仅在 `triggerCheckout()` 返回 `false` 或 `?sv_mock=1` 时 `preventDefault()`；首次放行实测 `firstPrevented === false`（原生 `<form action="/cart">` 直交），`2500ms` 内二次点击 `secondPrevented === true` | **PASS** |
| **V-15（AMBER-1/2 复核）** | `.sv-cart-drawer*` 与 `.sv-cart-c3-chip` 已迁至 `public/sv-cart/sv-cart.css` 并于 `components/sv-cart/sv-cart-drawer.html` 加载；独立页（不加载 `sv-global-cart.css`）实测 `width: "400px"`, `position: "fixed"`, `.sv-cart-c3-chip` `borderRadius: "999px"`, 旧类名 `.sv-pdp-c3-chip` / `.sv-cart-pool-chip` = `0` | **PASS** |

---

## 三、L4 复核与三端收口状态
- **L4 工程复核：** **`L4_RESULT: PASS`**（2 项 RED 与 2 项 AMBER 已全部闭环修复并通过 Playwright 零回归复测）。
- **清场核对：** 仓库与 Drive `sv-theme/global-cart/X/X/` 范围内 `_trial/`、`*.bak`、`*.old` = `0`（`L5@v01` 完整保留）。
- **V-12 实机收口：** 待用户将 `global-cart-L5v01-theme.zip`（`SHA-256: 1db8fbfc9424d1313c009a25abca12d8807dc4adf7ff5209ac22362c8d12b457`）上传 Shopline OS 3.0 实机编译确认 0 报错后补记。

