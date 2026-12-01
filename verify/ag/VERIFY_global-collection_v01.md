# VERIFY_global-collection_v01.md（Antigravity 施工验证报告 · `L5@v01`）

- **模块：** `sv-global-collection`（`sv_collection_global_v01`）
- **分支：** `ag/global-collection-L5v01`
- **依据手册：** `L5_global-collection_v01_手册.md`（`L5@v01`，`SIGNED_IMMUTABLE`）
- **验证日期：** 2026-12-01

---

## 一、全局扫描与复用声明（协议 04 §2A & 13 §6）
- 已于 `delivery/ag-global-collection-L5v01/GLOBAL_SCAN.md` 声明 100% 复用 `sv-dna/*`、`sv-dna-{head,body}.html`、`web/public/sv-cart/sv-cart.js`、`web/components/sv-cart/sv-cart-quick-select.html`（`OV-1A`）。
- 模版私有源码严格落 `web/sections/sv-global-collection/sv-global-collection.html` 与 `web/public/sv-global-collection/sv-global-collection.{css,js}`，未修改任何固定全局层文件，未触碰 Shopline Checkout。
- 预留受控 `V1` 变体槽：`V-COL-GRID`（`desktop_columns`: `4` vs `3`）与 `V-COL-BIZ`（`show_biz_strip`: `true` vs `false`），本次交付为基准线复核版。

---

## 二、L5 §8 逐条实测验收（Chromium 1440×900 & 375×812）

| 编号 | 实测结果与证据 | 结论 |
|---|---|---|
| **V-01（静态门禁）** | `STRICT_HEX=1 bash scripts/check_gates.sh origin/main HEAD ag/global-collection-L5v01` 全绿；裸 hex = `0`，黑名单状态词 = `0`，Sline 严禁 `{{#comment}}` / `{{else}}`，`SpaceVanta` / `Space Vanta` / `Bundle` / `MTO` / `Scene` 全处锁 `translate="no" class="notranslate"`，唯一 `<h1>` | **PASS** |
| **V-02（刺 1 · 食品/非食品季节隔离 & Zero-Reset）** | Season E2 开启时实测食品卡 `PC-2` = **`0`**（`foodPc2: 0, foodTagsVisible: 0`），非食品 `Home Essentials` 合格卡 `PC-2` = `2`；`#sv_season=off` 后 `PC-2` 清零（`0`）；切换 `#sv_3d=off` 实测 `0 WebGL / 0 GLB` 且 `sortVal: "price-asc"`, `inStockChecked: true`, `visibleCount: 3` 保持 Zero-Reset | **PASS** |
| **V-03（刺 2 · 幂等锁 & OV-1A 归焦 & G-0）** | 单规 `[+]` 3 连点实测 `dispatched === 1 && blocked === 2`；多规 `[+]` 5 轮打开并以 `Escape` 关闭 `OV-1A` 归焦实测 `[true, true, true, true, true]`；`#sv-g0-orb` `childNodes.length === 0` | **PASS** |
| **V-04（双端布局 & FB-1 超时）** | `375×812` 实测 `scrollWidth === 375`（`0px` 横滚），`<select>` `fontSize: 16px` / `height: 44px`，`[+]` 热区 `50×44px`；`sv:data` `timeout: true` 后价格行静默折叠（`state: "col_price_timeout_hidden"`, `hiddenPrices: 4`, `titlesVisible: 4`）；控制台错误 = `0`，`.glb` 请求 = `0` | **PASS** |
| **V-12（实机编译）** | 增量包不含整文件 `locales/en.json`、不含 `_trial/`；**待用户在 Shopline OS 3.0 实机上传编译确认 0 报错**，随后提请 Gemini L4 工程复核 | **PENDING_SHOPLINE_UPLOAD** |
