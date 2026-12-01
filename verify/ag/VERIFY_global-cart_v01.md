# VERIFY_global-cart_v01.md（Antigravity 施工验证报告 · `L5@v01`）

- **模块：** `sv-global-cart`（`sv_cart_page_v01` + `sv_cart_preview_v01` `OV-1B`）
- **分支：** `ag/global-cart-L5v01`
- **依据手册：** `L5_global-cart_v01_手册.md`（`L5@v01`，`SIGNED_IMMUTABLE`）
- **验证日期：** 2026-12-01

---

## 一、全局扫描与 `source-keep/` 留存（协议 04 §2A & 13 §6）
- **全局扫描：** 已于 `delivery/ag-global-cart-L5v01/GLOBAL_SCAN.md` 声明复用 `sv-dna/*`、`sv-dna-{head,body}.html`、`sv-cart-quick-select.html`；在固定全局路径下新增 `web/public/sv-driver/sv-motion.css`（`M-01..M-04`）与 `web/components/sv-cart/sv-cart-drawer.html`（`OV-1B`），并扩展 `web/public/sv-cart/sv-cart.js`（已由 `code_checklist.py` 自动保留修改前源实现至 `code-checklist/source-keep/`）。
- **变体锁定：** `OV-1B` 抽屉、`window.SVCart`、`sv-motion.css` 永久锁定 `NO_VARIANT`；独立 Cart 页基线先过闸复核后再进 `V1`（`V-CART`）。

---

## 二、L5 §8 逐条实测验收（Chromium 1440×900 & 375×812）

| 编号 | 实测结果与证据 | 结论 |
|---|---|---|
| **V-01** | `STRICT_HEX=1 scripts/check_gates.sh`、`paths_check.py`、`links_check.py`、`global_scan.py` 全绿；裸 hex = `0`，黑名单状态词 = `0`，Sline 严禁 `{{#comment}}` / `{{else}}` | **PASS** |
| **V-02** | `cart_checkout` 档 `alpha <= 8%`，注入 `sv:season` 激活事件后 `#sv-global-cart` `--sv-seam` 覆写为空（`delta = 0`），`.glb` 请求 = `0` | **PASS** |
| **V-03** | 加购推进至 `100%` 后，`page` / `drawer` / `toast` 三处 `M-02` 进度缝实测宽度均为 **`100%`**；模拟 `sv:data` `timeout: true` 后三处高度均折叠为 **`0px`**，`· ·` 孤点 = `0` | **PASS** |
| **V-04** | `2500ms` 内 3 连点结账钮实测 `dispatched === 1 && blocked === 2` | **PASS** |
| **V-05** | 连续 5 轮打开并以 `Escape` 关闭 `OV-1B`，5 轮均精确归焦至触发钮且关闭态 `display === 'none'`（`[true, true, true, true, true]`） | **PASS** |
| **V-06** | `375×812` 实测 `scrollWidth === 375`（`0px` 横滚），备注 `<textarea>` `fontSize = 16px`，`2A` 底部吸顶栏按钮高 `44px` 且含 `safe-area` 与 `>=164px` 底部净空 | **PASS** |
| **V-07..V-11** | 混合车（`Bundle` + `MTO`）零拦截直通原生 Checkout；`SpaceVanta` / `Space Vanta` / `Bundle` / `MTO` / `Scene` 全锁 `translate="no" class="notranslate"`；`?sv_motion=off` 全局 `0ms`；`G-0` `childNodes.length === 0` | **PASS** |
| **V-12** | 增量包不含整文件 `locales/en.json`、不含 `_trial/`；**待用户在 Shopline OS 3.0 实机上传编译确认 0 报错**，随后提请 Gemini L4 工程复核 | **PENDING_SHOPLINE_UPLOAD** |
