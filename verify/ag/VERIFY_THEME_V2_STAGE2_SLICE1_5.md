# VERIFY_THEME_V2_STAGE2_SLICE1_5 — Theme v2 Stage 2 切片 1.5 正式收口验真报告

- **分支**：`ag/theme-v2-stage2`（PR `#132`，基线 `origin/main` = `3898a60` / Stage 1 `L5@v02` 已合入并冻结）
- **签发依据**：`SpaceVanta_Stage2_Slice1_Formal_And_Copy_Dictionary_Package.zip`（`SHA256: e17f51d884012b844c825e80d7af468ffd36324c5c0321539531ef9159527fe6`）
  - `Stage2_Slice1_5_正式施工总单_含3D波浪与SEO隔离.md`
  - `STAGE2_SLICE1_5_WAVE_AND_SEO_ISOLATION_SPEC.json`
  - `MOBILE_375_TACTILE_AND_PRESSURE_SPEC.json`
  - `SECTOR_COPY_R_TIER_MATRIX.json`
  - `COPY_DICTIONARY_FIXED_VS_DYNAMIC_v1.0.json`
  - `sv-wave-depth-template-ref.css`
- **执行方**：Antigravity（前端施工总方，仅写模板层与文案字典层）
- **复核状态**：待 Gemini 视觉与架构复核过闸（过闸即解锁切片 2；合入须用户批准）

---

## 1. 冻结地基红线与红线合规（100% PASS）

| 检核项 | 目标 | 实测结果 | 状态 |
| :--- | :--- | :--- | :---: |
| 18 个 `L5@v02` 冻结地基文件 diff | 严格 `0` 字节改动 | `git diff origin/main -- <18 frozen files>` = **0 bytes** | PASS |
| 裸 Hex（`dna.css` 以外） | `0` 处 | `web/public/sv-templates/*`、`web/sections/sv-page-*.html`、`web/components/sv-seo-jsonld.html` 扫描 = **0 处** | PASS |
| CSS 级联层与 `!important` | 100% `@layer sv.template`，`0` 处 `!important` | `sv-tpl-wave.css` 全量包裹 `@layer sv.template`，`rg "!important" web/public/sv-templates/` = **0 处** | PASS |
| Checkout `LOCK-Z0` / 后端目录隔离 | `0` 侵入 | 未触碰 `/checkout*`、`workers/`、`contracts/`、`design/`、`protected-data.json` | PASS |
| 禁止词与合规净化 | `0` 处内部编号或违禁词 | 实机 DOM 扫描 `POOL 1..5`、`T5 Cold-Traffic`、`4+1 Hybrid`、`TRACK A/B`、`MEGA SALE`、`FLASH DEAL`、`Sold by Hong Kong`、`HK$`、`HKD`、`Mechanism` = **0 处** | PASS |

---

## 2. 五大收口事项实机验真（Playwright Chromium 无头实测）

### 2.1 Worker 契约纠偏 + 防抖与会话缓存（零改冻结 `sv-driver-core.js`）
在模板层 [`web/public/sv-templates/sv-tpl-runtime.js`](../../web/public/sv-templates/sv-tpl-runtime.js) 中经由冻结 `SVDriver.fetchWorker()` 实现：
- **Shipping**：切换为 `GET /v2/shipping/quote`（内建 **300ms 防抖** + **15s 会话缓存**）。
  - 实测首屏加载 `GET /mock-shipping/v2/shipping/quote` 请求次数：**`1`**。
  - 连续 5 次突发触发 `fetchShippingV2()`：全部命中 300ms 防抖合并与 15s 会话缓存（`allOk: true`, `allCached: true`），真实网络请求次数仍保持 **`1`**。
- **Catalog**：切换为 `GET /v2/catalog/items?market=<market>&pool=<pool>`，实测调用日志命中 `GET /mock-catalog/v2/catalog/items`。
- **Bundle Quote**：保持显式 `POST /v2/bundle/quote`，实测调用日志命中 `POST /mock-bundle/v2/bundle/quote`。

### 2.2 页面级 3D 空间波浪 + 桌面按需渲染（500ms 静止停帧）
- **Z-Plane 景深安全红线**：
  - `getComputedStyle(html).perspective` = **`none`**
  - `getComputedStyle(body).perspective` = **`none`**
  - `getComputedStyle(main).perspective` = **`none`**
  - `.sv-wave-scene` 局部景深 = **`1200px`**（仅落在独立 section，绝不破坏 `position: sticky` 与弹窗层叠）
- **文案落定归零**：Hero `h1` 静止落定后 `getComputedStyle(h1).transform` = **`none`**，杜绝子像素发虚。
- **桌面按需渲染（On-Demand RAF）**：
  - Bundle 页激活态：`runningImmediately: true`，`data-sv-raf-state="active-60fps"`。
  - 静止超过 `500ms` 后自动停帧：`runningAfterIdle: false`，`data-sv-raf-state="idle-paused"`（0% 持续 GPU 空转）。

### 2.3 SEO 物理双轨隔离 + `copy-v2.json` 落盘 + 五档 `r` 级矩阵
- **物理双轨 DOM 隔离**：
  - Track A 静态语义壳 `[data-sv-seo-shell="isolated"]` 在 Home 页共 **6** 个隔离区块；
  - Track B 兄弟视觉门户 `[data-sv-spatial-portal="true"]` 应用 `contain: layout paint style`（浏览器计算值 `content`），3D/波浪层不嵌套任何核心语义文本，**CLS = 0**。
- **零 JS（SSR）全量可读**：禁用 JavaScript 加载 Home 页：
  - `h1` = `"Thoughtful daily rituals, packed in one box."`，`opacity: 1`，`overflowX: 0`。
  - 4 个 JSON-LD 块全量就位：`["Organization", "BreadcrumbList", "Product", "FAQPage"]`（FAQ 内已将内部 `"Pool 4 and Pool 5"` 文案净化为面向用户的 `copy-v2.json` 表述）。
- **Anti-Cloaking 同文本核验**：强制切换 `r3` / `r2` / `r1` 后，Track A 语义文本逐字比对 `r3 === r2`（`true`）且 `r3 === r1`（`true`）。
- **固定文案字典落盘**：[`web/public/sv-copy/copy-v2.json`](../../web/public/sv-copy/copy-v2.json) 完整落盘（`schema_version: 1.0.0`），Bundle 页 5 池人类可读标签与 4 枚饮食过滤胶囊 100% 对齐字典：
  - 5 池：`All Essentials`、`Coffee & Tea`、`Quick Breakfasts`、`Clean Snacks`、`Bar & Tabletop`、`Custom Gifts (7-Day)`
  - 4 饮食标签：`Nut-Free`、`Caffeine-Free`、`0g Added Sugar`、`100% Plant-Based`
- **五档 `r` 级渲染绑定**：Home 标注 `data-sv-r-level="Lv.4_STEADY_WAVE"`，Bundle 标注 `data-sv-r-level="Lv.5_PEAK"`。

### 2.4 移动端 375px 近景构图 + 安全区 + 触感微沉 + 双级硬熔断
- **375px 单体近景构图**：Bundle 移动端舞台属性实测 `fov="36"`（34–38°）、`fill="82%"`（78–85%）、`dpr-cap="1.5"`、`overflowX: 0`；Home 移动端 Z0/Z2 波浪平面 `transform: none`、底部 SEO 区块折叠生效（`seoMobileFolded: true`）。
- **安全区避让与触感反馈**：`.sv-mobile-stage-clearance` 采用 `padding-bottom: calc(116px + env(safe-area-inset-bottom, 0px))`；`.sv-tactile-target` 实现按压微沉 `scale(0.955) translate3d(0, 2.5px, 0)`（90ms）、入盒弹簧回弹（360ms）与 `1.5px` 接缝涟漪（320ms），并通过 `SVTemplateRuntime.triggerTactile()` 兼容 Android `navigator.vibrate` 与 iOS 视觉微闪。
- **前置 + 运行期双级硬熔断**：
  - **前置熔断（Preflight）**：模拟 `saveData=true` 立即触发 `{ tripped: true, stage: "preflight", targetTier: "r1", reasons: ["SAVE_DATA"] }`。
  - **运行期 L1 熔断**：连续 `1500ms` 低于 `36fps`（实测注入 `30fps`）→ `action: "THROTTLE_DPR1_NO_MSAA"`, `dpr: 1`, `msaa: false`, `preserveFovAndTactile: true`。
  - **运行期 L2 熔断**：连续 `1500ms` 低于 `24fps`（实测注入 `20fps`）→ `action: "FALLBACK_2D"`, `viewMode: "2d"`, `webglActive: 0`（无报错静默切换至 2D 伴生选择器），且 `SVEcoStore` 内已选盒子状态 100% 保留（`storePreserved: true`）。
- **加拿大 Month-1 门控复验**：切换 `en-ca` 后自动禁用 `Coffee & Tea`、`Quick Breakfasts`、`Clean Snacks`，保留 `Bar & Tabletop` 与 `Custom Gifts (7-Day)`，小计精确显示 `C$50.00`。

---

## 3. 8 张新双端实测截图清单（纯白像素 = 0px）

目录：`verify/ag/screenshots/theme-v2-stage2-slice1-5/`

| # | 文件名 | 视口与场景 | 纯白像素审计 |
| :-: | :--- | :--- | :-: |
| 01 | `01_home_desktop_1440x900_wave.png` | 1440×900 Home 首屏 3D 波浪与 Track A/B 隔离 | `0 px` |
| 02 | `02_home_desktop_1440x900_full.png` | 1440×900 Home 全页（含信任/场景/DDP/MTO/Privilege/SEO/页脚） | `0 px` |
| 03 | `03_home_mobile_375x812_tactile.png` | 375×812 Home 移动端（Z 轴归零 + 触感 CTA + 零重叠） | `0 px` |
| 04 | `04_home_js_disabled_seo_isolated_1440x900.png` | 1440×900 Home 禁用 JS（SSR 100% 可读 + 4 JSON-LD） | `0 px` |
| 05 | `05_bundle_desktop_1440x900_slice1_5.png` | 1440×900 Bundle v2（5 池人类名称 + 4 饮食胶囊 + 按需停帧） | `0 px` |
| 06 | `06_bundle_mobile_375x812_proximity.png` | 375×812 Bundle 移动端近景构图 + 安全区避让 | `0 px` |
| 07 | `07_bundle_mobile_375x812_breaker_l2_2d.png` | 375×812 Bundle 运行期 L2 熔断静默回退 2D 伴生选择器 | `0 px` |
| 08 | `08_bundle_desktop_ca_gate_1440x900.png` | 1440×900 Bundle 加拿大 Month-1 门控（`en-ca` / `C$50.00`） | `0 px` |

---

## 4. 新增与变更文件清单（全量位于冻结地基之外）

- 新增：`web/public/sv-copy/copy-v2.json`
- 新增：`web/public/sv-templates/sv-tpl-wave.css`
- 新增：`web/public/sv-templates/sv-tpl-runtime.js`
- 更新：`web/sections/sv-page-home.html`、`web/public/sv-templates/sv-tpl-home.js`
- 更新：`web/sections/sv-page-bundle-v2.html`、`web/public/sv-templates/sv-tpl-bundle.js`
- 更新：`web/components/sv-seo-jsonld.html`
- 新增：`verify/ag/VERIFY_THEME_V2_STAGE2_SLICE1_5.md` 与 `verify/ag/screenshots/theme-v2-stage2-slice1-5/*.png`（8 张）
