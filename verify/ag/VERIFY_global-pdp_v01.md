# VERIFY_global-pdp_v01.md（Antigravity 施工验证报告 · `L5@v01`）

- **模块：** `sv-global-pdp`（`sv_pdp_global_v01`）
- **分支：** `ag/global-pdp-L5v01`
- **依据手册：** `L5_global-pdp_v01_手册.md`（`L5@v01`，`SIGNED_IMMUTABLE`）
- **验证日期：** 2026-11-30

---

## 一、全局复用与边界核验（协议 04 §2A & 13 §6）
- **全局扫描：** 已于 `delivery/ag-global-pdp-L5v01/GLOBAL_SCAN.md` 声明复用 `web/public/sv-dna/*`、`web/components/sv-dna-{head,body}.html`、`web/public/sv-cart/sv-cart.js`、`web/components/sv-cart/sv-cart-quick-select.html`、`links/LINKS.md` 与 `web-paths.json`，`NEW_GLOBAL: none`，零第二套按钮/步进器/Portal/Toast/G-0。
- **圆角与令牌：** 全模版圆角统一对齐 `2px` 微切角；`STRICT_HEX=1` 零裸 hex；`public/sv-global-pdp/` 仅含 `.css` 与 `.js`（0 `.svg`/`.webp`/`.png`）；不包含整文件 `locales/en.json`；未触碰 Shopline Checkout。
- **L3-2A 与品牌词保护：** `<h1>` 纯净 `{{PRODUCT_TITLE}}`（`h1HasPrefix: false`）；左眉栏 `Maker: {{PRODUCT_VENDOR}}`，右眉栏 `C3` `Selected by Space Vanta · Ready to Ship`；SSR `Product` JSON-LD 严格分离 `brand.name` 与 `offers.seller.name: "Space Vanta"`；`SpaceVanta`/`Space Vanta`/`Bundle`/`MTO`/`Scene` 均包裹 `translate="no" class="notranslate"`。

---

## 二、Chromium Playwright 双端实测证据（1440×900 & 375×812）

| 检项 | 实测结果 | 结论 |
|---|---|---|
| **Mobile 375×812 横滚与热区** | `scrollWidth = 375`（`0px` 横滚），`C2` 胶囊最小高 `44px`，`A1` 主钮高 `48px` | **PASS** |
| **2.5s 三连点幂等锁** | `dispatched === 1 && blocked === 2` | **PASS** |
| **Portal 5 轮开关归焦** | 连续 5 轮 `OV-2A` 打开 → `Escape` → `activeElement` 精确归还原触发钮 `[true, true, true, true, true]` | **PASS** |
| **Zero-Reset（零重置）** | 切选规格 2 + 数量调至 `3` → 检视 `OV-2C` → `Escape` 后 `var2Checked = "true"`、`qty = "3"` | **PASS** |
| **TS-3 孤点防护** | 省略 `leadtime` 仅传 `duty` + `threshold`：CSS 相邻选择器自动连接，`hasOrphanDot = false`（`0` 个 `· ·`） | **PASS** |
| **G-0 空插槽** | `[data-sv-agent-slot="g0"].childNodes.length === 0` | **PASS** |
| **3D / GLB 预算** | `.glb` 网络请求 = `0`（次级三卡 `16:9` 沉睡子模型 `role="COLD"`、`Hot = 0`） | **PASS** |
| **Shopline OS 3.0 实机编译** | 静态 Sline 语法全检 `0` `{{!-- --}}`、`0` `{{else}}`、`0` Liquid `| default:`；**待用户在 Shopline 后台上传增量包并复核实机编辑器 0 报错** | **PENDING_SHOPLINE_UPLOAD** |

---

## 三、CI 全闸结果（`STRICT_HEX=1 scripts/check_gates.sh`）
- `requests` / `model-gate` / `links` / `paths` / `round-gate` / `learning-log` / `delivery-manifest` / `global-scan` / `code-checklist` 全绿（`OK: gates passed (ag)`）。
- 正式交付前 `V1` 变体申请（`requests/V1/global-pdp-L5v01-v1.request.md`）随本批或下一批按 06 协议提交；获 Gemini `L4_RESULT: PASS` 后清理 `_trial/` 再签发 `FINAL.md`。
