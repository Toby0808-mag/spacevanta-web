# VERIFY_WAVE_FX1_SFX2_COMPONENTS — Wave FX-1 纯全局组件软特效（`SFX-2` ONLY · `L5@v02`）验收报告

- **分支 / 基线**：`ag/theme-v2-fx-wave1`（切自已验绿的 `ag/theme-v2-stage4a` commit `59a207e`）
- **施工依据**：`L5_v02_Wave_FX1_纯全局组件SFX2施工对齐稿.md`、`SFX2_GLOBAL_COMPONENTS_PLUGIN_CONTRACT_v02.json`、`SFX2_COMPONENT_ACCEPTANCE_GATES.json`
- **实测报告**：[wave_fx1_sfx2_report.json](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/wave_fx1_sfx2_report.json)
- **核心交付文件**（纯 `SFX-2` 组件层，仅 2 个 `web/` 新增文件）：
  - [sv-fx-sfx2-components.css](file:///Users/huzetao/Downloads/spacevanta-web/web/public/sv-driver/fx/component/sv-fx-sfx2-components.css)
  - [sv-fx-sfx2-components.js](file:///Users/huzetao/Downloads/spacevanta-web/web/public/sv-driver/fx/component/sv-fx-sfx2-components.js)
  - 待合流注册条目：[SFX2_REGISTRY_ENTRIES_ONLY.json](file:///Users/huzetao/Downloads/spacevanta-web/delivery/ag-theme-v2-fx-wave1/SFX2_REGISTRY_ENTRIES_ONLY.json)（待 `ag/theme-v2-bedrock-deep` 晋升主线后合入 `REGISTRY_EXT_v2.json`）

---

## §1 绝对边界隔离审计（`hard_scope_isolation_checks`）

| 隔离检查项 | 实测结果 |
|---|---|
| Stage 1 `L5@v02` 18 项冻结地基（含 `theme.html`、`sv-shell-header.html`、`sv-shell-cart-drawer.html`、`sv-driver-core.js`、`REGISTRY.json`） | **0 bytes diff** |
| 上游全局特效地基（`sv-fx-source-core.js`、`sv-motion-dna-v2.css`、`REGISTRY_EXT_v2.json`） | **0 bytes diff**（只读消费） |
| `web/templates/` 新增私有模版文件 | **`0`** |
| `sv-fx-sfx2-components.js` 中 `SFX-1 / SFX-3 / SFX-4` 插件数 | **`0`**（纯 `SFX-2` 8 项） |
| `/checkout*`（`LOCK-Z0`）物理中止 | **`checkoutAborted: true`** |

---

## §2 预算与编码红线实测

| 指标 | 契约上限 | 实测值 |
|---|---|---|
| `sv-fx-sfx2-components.js` 包体（gzip） | `<= 12,288 B` (`12 KB`) | **`7,174 B`**（raw `27,828 B`） |
| CSS / JS 裸 Hex 数量 | `0` | **`0` / `0`** |
| CSS `!important` 数量 | `0` | **`0`** |
| 外链 CDN 数量 | `0` | **`0`** |
| Playwright 双端 `pageErrors` / `consoleErrors` | `0` / `0` | **`0` / `0`** |
| 双端 5 张截图 `#FFFFFF` 纯白像素 | `0 px` | **`0 px`** |
| 上游 `SVSeoIsolationSentinel` Track A SHA-256 漂移 | `0.0%` | **`0%`**（`seoHashMatched: true`） |

---

## §3 8 项纯 `SFX-2` 全局组件插件验收矩阵

全部 8 项插件通过上游只读 API `SVFxSource.registerPlugin()` 完成注册（`registeredCount: 8`、`registrationErrors: []`），消费 `SVMotionDNA.getOrigin()`（`originConsumed: true`）并订阅 `SVFrameClock.subscribe(..., { priority: 'low' })`（`frameClockUsed: true`）：

1. **`SFX-2-BRAND-LOGO-SEAM`**（`inline:brand-logo-seam`）：大 `S` 稳重静止，首次进视口/悬停 `420ms` 蓝缝柔光掠过 + 小 `V` `1.5px` 轻响应；`r1 / reduced-motion / policy-lite / cart-4b` 静态隔离。
2. **`SFX-2-HEADER-SHEEN`**（`inline:header-sheen`）：零改动 `sv-shell-header.html` 运行时挂载，滚距 `> 20px` 触发 `.is-sv-scrolled`（实测 `headerScrolled: true`），导航 `1.5px` 蓝缝底线，**`[data-sv-cart-count]` 永久 `I0` 静态**（`cartCountStaticI0: true`）。
3. **`SFX-2-CART-DRAWER` & `SFX-2-FSP`**（`inline:cart-drawer`）：零改动 `sv-shell-cart-drawer.html` 运行时挂载原生 `<dialog>`；`SFX-2-FSP` 解锁时单次 `<= 560ms` 蓝缝扫光（`fspUnlockRes.res.swept: true`），Z1 金额/件数静态（`z1PriceStaticI0: true`），Worker 超时静默隐藏（`fspTimeoutRes.hidden: true`）。
4. **`SFX-2-GUIDE-BOOKMARK`**（`inline:guide-cart-drawer` / `inline:guide-cart-flow` / `inline:guide-care`）：**V-B `2px` 暖纸微浮**（实测 `transform: matrix(1, 0, 0, 1, 0, -2)`）+ **V-A `1.5px` 左侧亮澈蓝缝**（实测 `::before` `width: 1.5px`, `opacity: 1`）+ 非激活卡柔退（`opacity: 0.84`），距 Z1 实测 **`34px >= 16px`**；**Policy-Lite 法律区块 100% 永久 `I0` 静止**（`policyLiteStaticI0: true`）。
5. **`SFX-2-CONTROL-TACTILE`**（`inline:control-tactile`）：非 Z1 按钮/筛选胶囊 `140ms` 微沉与悬停轻边，自动跳过 Z1 与 Policy-Lite。
6. **`SFX-2-FEEDBACK-DRAWER`**（`inline:undo-toast` / `inline:archive-drawer` / `inline:compare-slider`）：支持 `3s Undo` 暖珍珠微条、Lab 归档抽屉与原袋/覆标对比滑块，数字批次 `I0` 静态。
7. **`SFX-2-CARD-EMERGENCE`**（`inline:card-surface`）：仅 `@media (hover: hover)` 桌面态 `2px` 轻浮，自动排除 PDP 默认态、Policy-Lite 与 Cart 4B。
8. **`SFX-2-HERO-HOTSPOTS` & `SFX-2-TYPO-SEAM`**（`inline:hero-hotspots` / `inline:hero-ecosystem-funnel` / `inline:typo-seam`）：`/en-ca/` 首月门控实测生效（`caPinLabel: "30cm Bar Tools"`），Mobile `375px` 3 枚热珠热区全部 **`44×44px >= 44px`**（`allPinsAtLeast44: true`），生态带自动联动蓝缝底线（`funnelActive: 1`）。

---

## §4 降级与无障碍验证
- **三级降级（`r3 -> r2 -> r1`）**：`tierAudit: { t2: "r2", t1: "r1", r1StaticTransform: true }`。
- **系统减弱动态（`prefers-reduced-motion: reduce`）**：自动锁定 `tier: "r1"`、`animNone: true`、`CLS === 0`。

---

## §5 双端截图清单（全部 `0 px #FFFFFF` 纯白）
- [01_sfx2_home_desktop_1440x900.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/wave-fx1-sfx2/01_sfx2_home_desktop_1440x900.png)（`2880×1800`, `0 px` 纯白）
- [02_sfx2_guide_bookmark_cart4b_care_desktop_1440x900.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/wave-fx1-sfx2/02_sfx2_guide_bookmark_cart4b_care_desktop_1440x900.png)（`2880×1800`, `0 px` 纯白）
- [03_sfx2_cart_drawer_fsp_desktop_1440x900.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/wave-fx1-sfx2/03_sfx2_cart_drawer_fsp_desktop_1440x900.png)（`2880×1800`, `0 px` 纯白）
- [04_sfx2_home_hotspots_mobile_375x812.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/wave-fx1-sfx2/04_sfx2_home_hotspots_mobile_375x812.png)（`750×1624`, `0 px` 纯白）
- [05_sfx2_guide_bookmark_mobile_375x812.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/wave-fx1-sfx2/05_sfx2_guide_bookmark_mobile_375x812.png)（`750×1624`, `0 px` 纯白）

**合流说明**：本分支 `ag/theme-v2-fx-wave1` 已完全就绪且与主题深度地基零文件冲突；待 `ag/theme-v2-bedrock-deep` 复核晋升新主线后，直接 Rebase/Merge 合入并将 `SFX2_REGISTRY_ENTRIES_ONLY.json` 合并写入 `web/public/sv-driver/fx/REGISTRY_EXT_v2.json` 即可全站热插拔生效。

---

## §6 视觉终审 3 项微观修复复验记录（仅刷新 `02` / `04` / `05`）

| 编号 | 修复项 | 实测指标 | 复验截图 |
| :-: | :--- | :--- | :--- |
| **P0** | 375px 页眉防碰撞（仅改 `sv-fx-sfx2-components.css`，不动冻结 `sv-shell-header.html`） | `headerBrandToMarketGapPx: 51px >= 8px`（`SPACE VANTA` 与 `US · USD` 清晰留白） | [04_sfx2_home_hotspots_mobile_375x812.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/wave-fx1-sfx2/04_sfx2_home_hotspots_mobile_375x812.png) |
| **P1** | 375px 热珠微卡不遮挡主图、不贴压下方 Hero 卡片 | 主图 `100%` 可视无遮挡，微卡自然展开于主图下方 `12px`（`hotspotBelowMediaGapPx: 12`），距下方 Hero 卡片净空 **`21px >= 12px`**（`hotspotToHeroCardGapPx: 21`） | [04_sfx2_home_hotspots_mobile_375x812.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/wave-fx1-sfx2/04_sfx2_home_hotspots_mobile_375x812.png) |
| **P2** | 指导书签展开/收起符号与 `aria-expanded` 同步 | 展开态显示 `−` 且 `aria-expanded="true"`（`activeIconMinus: true`），收起态恢复 `+` 且 `aria-expanded="false"`（`inactiveIconPlus: true`） | [02_sfx2_guide_bookmark_cart4b_care_desktop_1440x900.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/wave-fx1-sfx2/02_sfx2_guide_bookmark_cart4b_care_desktop_1440x900.png)、[05_sfx2_guide_bookmark_mobile_375x812.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/wave-fx1-sfx2/05_sfx2_guide_bookmark_mobile_375x812.png) |

---

## §7 Hero 热点静奢微珠与边缘锚定终修复验（刷新 `01` / `04`）

| 终修项 | 实测指标 | 复验截图 |
| :--- | :--- | :--- |
| 1. `44×44px` 透明热区与可见微珠物理分离 + 绝对居中 | `allPinsAtLeast44: true`（3 枚均 `44×44px`）、`btnTransparent: true`（`rgba(0,0,0,0)` / `box-shadow: none`）、`pearlCentered: true`（`cx/cy` 偏心 `<= 1px`） | [01_sfx2_home_desktop_1440x900.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/wave-fx1-sfx2/01_sfx2_home_desktop_1440x900.png)、[04_sfx2_home_hotspots_mobile_375x812.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/wave-fx1-sfx2/04_sfx2_home_hotspots_mobile_375x812.png) |
| 2. 静奢克制微珠尺度（未选 `13px` / 选中 `18px` + `<=0.30` 呼吸波纹） | 未选 `HP-02`/`HP-03` 直径 **`13px`**（`6px` 墨点 + `rgba(250,245,236,0.72)` 细环）；选中 `HP-01` 直径 **`18px`**（`7px` `--sv-seam` 蓝点 + 峰值 `0.30` 慢呼吸环，`r1/reduced-motion` 静态直出） | 同上 |
| 3. 避让商品核心区（边缘锚定） | `HP-01 (16%, 52%)`、`HP-02 (36%, 26%)`、`HP-03 (81%, 50%)`，双端实机均完全避让咖啡液面、金属刻度与碳纹机身 | 同上 |
