# VERIFY_global-pdp_v01.md（Antigravity 施工验证报告 · `L5@v01`）

- **模块：** `sv-global-pdp`（`sv_pdp_global_v01`）
- **分支：** `ag/global-pdp-L5v01`
- **依据手册：** `L5_global-pdp_v01_手册.md`（`L5@v01`，`SIGNED_IMMUTABLE`）
- **验证日期：** 2026-12-01（L4 `CONDITIONAL_HOLD` 整改复提版）

---

## 一、L4 整改闭环（4 项 AMBER + 2 处 Sline 防踩坑）
1. **`sv-global-pdp.html`（2 处 Sline 实机防踩坑）：**
   - 价格输出改为 Shopline OS 3.0 Sline 原生过滤器 `{{ product.price | money() }}`。
   - `{{#for rel in section.settings.related_collection.products limit:4}}` 已替换为 Sline 原生兼容写法 `{{#for rel in section.settings.related_collection.products}}{{#if forloop.index > 4}}{{#break /}}{{/if}}`（静态扫描 `limit:` = `0`）。
2. **`sv-global-pdp.js`（3 项 AMBER）：**
   - `sv.pdp.route_handoff` 补齐 `from_sku` 与 `sv_ship_to`；当 `html[data-sv-3d="off"]` 时不附带 `wake_submodel`（置 `null`）并将状态置为 `submodel_static_locked`。
   - 新增 `sv:overlay:close` 监听：通过 `SV.kit.portal` 关闭 `ov-2a` / `ov-2c` 后自动将 `data-sv-state` 复位至 `pdp_idle`。
   - 移除顶部第 4 行注释中的四项黑名单状态原词字面量（仅保留浏览器原生 `error` 事件与 `document.readyState === 'loading'`）。
3. **`sv-global-pdp.css`（1 项 AMBER）：**
   - `.sv-pdp-c3-chip` 改为 `border-radius: 999px`（对齐全局 `C3` 不可点信息胶囊规范，Playwright 实测 `c3_radius: "999px"`）。

---

## 二、CI 全闸与静态 Grep 凭证

### 1. CI 门禁
- `STRICT_HEX=1 bash scripts/check_gates.sh origin/main HEAD ag/global-pdp-L5v01`：`requests`、`model-gate`、`links`、`paths`、`round-gate`、`learning-log`、`delivery-manifest`、`global-scan`、`code-checklist` 全绿（`OK: gates passed (ag)`）；裸 hex = `0`，业务状态词黑名单 = `0`。

### 2. HTML 静态 Grep（`web/sections/sv-global-pdp/sv-global-pdp.html`）
```text
=== H1 (唯一纯净 <h1>) ===
84:        <h1 class="sv-pdp-title" data-sv-slot="product_title">

=== JSON-LD (严格分离 brand 与 offers.seller) ===
347:  "@type": "Product",
349:  "brand": {
356:    "seller": {

=== BRAND NOTRANSLATE ===
80:            Selected by&nbsp;<span translate="no" class="notranslate">Space Vanta</span>&nbsp;· Ready to Ship
136:            Out of stock for this configuration. Choose an available finish above or request custom fabrication via <span translate="no" class="notranslate">MTO</span> below.
241:            <span class="sv-pdp-c3-chip" translate="no" class="notranslate">Bundle</span>
258:            <span class="sv-pdp-c3-chip" translate="no" class="notranslate">Scene</span>
273:            <span class="sv-pdp-c3-chip" translate="no" class="notranslate">MTO</span>

=== LIMIT:4 CHECK ===
0 limit:4
```

---

## 三、Chromium Playwright 双端实测凭证（`1440×900` & `375×812`）

| 检项 | 实测结果 | 结论 |
|---|---|---|
| **Mobile `375×812` 横滚与热区** | `sw: 375`（`0px` 横滚），`C2` 胶囊高 `44px`，`A1` 主钮高 `48px`，`C3` 胶囊 `borderRadius: "999px"` | **PASS** |
| **2.5s 三连点幂等锁** | `lock_res: {"dispatched": 1, "blocked": 2}` | **PASS** |
| **Portal 5 轮开关归焦 & 状态复位** | 连续 5 轮 `OV-2A` 打开 → `Escape` → 归焦 + `data-sv-state === "pdp_idle"`：`[true, true, true, true, true]` | **PASS** |
| **V-P5 Zero-Reset（零重置）** | 切选规格 2 + 数量调至 `3` → `OV-2C` → `Escape` 后 `{"var2Checked": "true", "qty": "3", "state": "pdp_idle"}` | **PASS** |
| **沉睡子模型移交 & `data-sv-3d="off"`** | 常态 `{"market": "hk", "sv_ship_to": "HK", "from_sku": "sv-var-02", "routeKey": "route.bundle", "wake_submodel": "bundle_tray_cold"}` (`deferred_route_handoff`)；`data-sv-3d="off"` 时 `wake_submodel: null` + `submodel_static_locked` | **PASS** |
| **TS-3 孤点防护 & 超时** | 省略 `leadtime` 实测 `{"hidden": false, "hasOrphanDot": false}`（`0` 个 `· ·`） | **PASS** |
| **G-0 空插槽 & 6 大总闸 & 0 GLB** | `[data-sv-agent-slot="g0"].childNodes.length === 0`；`#sv_motion=off&sv_season=off`、`?sv_kv=off` 生效；`errs: []`；`glb_reqs: []` | **PASS** |
| **Shopline OS 3.0 实机编译** | 已改为 `| money()` 与 Sline 原生 `forloop.index + break`；**待用户上传新增量包至 Shopline OS 3.0 主题编辑器确认 0 报错** | **PENDING_SHOPLINE_UPLOAD** |
