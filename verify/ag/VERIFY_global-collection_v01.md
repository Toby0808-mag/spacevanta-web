# VERIFY_global-collection_v01.md（Antigravity 施工验证报告 · `L5@v01`）

- **模块：** `sv-global-collection`（`sv_collection_global_v01`）
- **分支：** `ag/global-collection-L5v01`
- **依据手册：** `L5_global-collection_v01_手册.md`（`L5@v01`，`SIGNED_IMMUTABLE`）
- **验证日期：** 2026-12-01（L4 HOLD 整改复提版）

---

## 一、L4 HOLD 整改闭环（2 项 RED + 3 项 AMBER）
- **RED-1（去硬编码价格 & 恢复 `FB-3` 空态）：** 已彻底删除 `web/sections/sv-global-collection/sv-global-collection.html` 中的 4 组硬编码模拟商品与 `HK$` 假价格（静态扫描 `HK\$|\$[0-9]` = `0`）；空集合直出 `FB-3` 虚线空态引导壳（实测 `state: "col_empty_filtered"`, `cards: 0`, `emptyVisible: true`, `gridHidden: true`）。
- **RED-2（食品零季标红线）：** 已清除模拟块中的食品季标，并在真实商品循环中限定仅 `collection.handle == "home-essentials"` 渲染默认 `hidden` 的季标节点，食品类目与食品商品永不渲染 `PC-2`。
- **AMBER-1（`C3` 季标胶囊圆角）：** `.sv-col-card__season-tag` 改为 `border-radius: 999px`（Playwright 实测 `pillRadius: "999px"`）。
- **AMBER-2（`sv_mock` 总闸 & 防重复 Toast）：** `parseGates()` 已补齐 `sv_mock`（`1`/`on`/`off`）`search+hash` 双通道解析；单规 `[+]` 检测统一 `SVCart.setShippingProgress` 存在时不重复弹 `toastMsg()`，确保单一回执与 `M-02` 三点进度缝呼应。
- **AMBER-3（Shopline OS 3.0 Sline 分页语法）：** 对照 Shopline 官方 Sline 文档（`developer.shopline.com/docs/sline/filter/get-product-pagination/`），Sline 无 `{{#paginate}}` 标签而采用 `{{#var paginate = collection | get_product_pagination(16) /}}` 过滤器并遍历 `paginate.list` 与 `paginate.parts`；价格统一用 `{{ product.price | money() }}`。

---

## 二、静态门禁与源码 Grep 凭证

### 1. CI 全闸输出
- `STRICT_HEX=1 bash scripts/check_gates.sh origin/main HEAD ag/global-collection-L5v01`：`requests`、`model-gate`、`links`、`paths`、`round-gate`、`learning-log`、`delivery-manifest`、`global-scan`、`code-checklist` 全绿（`OK: gates passed (ag)`）；裸 hex = `0`，黑名单状态词 = `0`。

### 2. 静态 Grep 核验（`web/sections/sv-global-collection/sv-global-collection.html`）
```text
=== H1 COUNT (唯一 <h1> = 1) ===
24:      <h1 class="sv-col-title">{{#if collection.title}}{{collection.title}}{{#else /}}{{ section.settings.fallback_title | default("All Products") }}{{/if}}</h1>

=== WHITELIST TABS (上限 4 项) ===
35:          data-sv-col-tab="all"
41:          data-sv-col-tab="breakfast-drinks"
47:          data-sv-col-tab="snacks-treats"
53:          data-sv-col-tab="home-essentials"

=== BRAND NOTRANSLATE (正文全处锁 translate="no" class="notranslate") ===
26:        {{#if collection.description}}{{collection.description}}{{#else /}}Calibrated pantry and home objects selected by <span translate="no" class="notranslate">Space Vanta</span> for daily precision.{{/if}}
144:          <a class="sv-col-a3-link" href="#tbd" data-sv-route-key="route.bundle" data-sv-deferred="true"><span translate="no" class="notranslate">Bundle</span> Kits →</a>
145:          <a class="sv-col-a3-link" href="#tbd" data-sv-route-key="route.scene" data-sv-deferred="true"><span translate="no" class="notranslate">Scene</span> Systems →</a>
146:          <a class="sv-col-a3-link" href="#tbd" data-sv-route-key="route.mto" data-sv-deferred="true"><span translate="no" class="notranslate">MTO</span> Studio →</a>

=== HARDCODED PRICES CHECK ===
0 hardcoded prices
```

---

## 三、Chromium Playwright 双端实测凭证（`1440×900` & `375×812`）

| 编号 | 实测结果与证据 | 结论 |
|---|---|---|
| **V-01（空集合 FB-3）** | `empty_res: {"state": "col_empty_filtered", "cards": 0, "emptyVisible": true, "gridHidden": true}` | **PASS** |
| **V-02（刺 1 · 食品/非食品隔离 & Zero-Reset）** | `season_check: {"foodPc2": 0, "nonFoodPc2": 2, "foodTagsVisible": 0}`；`gates_and_pill: {"svMock": "1", "svKv": "off", "pillRadius": "999px"}`；`#sv_season=off` 后 `season_off_pc2: 0`；`#sv_3d=off&sv_motion=off` 后 `zero_reset: {"sortVal": "price-asc", "inStockChecked": true, "sv3d": "off", "svMotion": "off", "visibleCount": 3}` | **PASS** |
| **V-03（刺 2 · 幂等锁 & OV-1A 归焦 & G-0）** | 单规 `[+]` 3 连点 `lock_res: {"dispatched": 1, "blocked": 2}`；多规 `[+]` 5 轮 `OV-1A` 开关归焦 `focus_ok: [true, true, true, true, true]`；`G-0` `g0Children: 0`；`#sv_agent=off` 后 `g0_removed: true` | **PASS** |
| **V-04（375px 双端布局 & FB-1 超时）** | `mobile: {"sw": 375, "selFs": 16, "selH": 44, "addH": 44, "addW": 50, "g0Children": 0}`；`FB-1` 超时 `fb1: {"state": "col_price_timeout_hidden", "hiddenPrices": 4, "titlesVisible": 4}`；`errs: []`；`glb_reqs: []` | **PASS** |
| **V-12（Shopline OS 3.0 实机编译）** | 增量包不含整文件 `locales/en.json`、不含 `_trial/`、0 模板注释外露；已切换为 Shopline 官方 `get_product_pagination(16)` 与 `money()` 过滤器；**待用户上传新增量包至 Shopline OS 3.0 主题环境确认 0 报错** | **PENDING_SHOPLINE_UPLOAD** |
