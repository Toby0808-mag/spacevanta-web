# VERIFY_THEME_V2_STAGE4A — Stage 4-A 零后端依赖轨全链路实机验收报告

- **执行分支**：`ag/theme-v2-stage4a`（切自已完成纯前端补牢的 `ag/theme-v2-stage3` `bf50dec`，严格 `HOLD GATE`，待 Gemini 复核与用户批准）
- **施工依据**：`SpaceVanta_Stage3_Patch_And_Stage4A_ZeroBackend_Package_v1.0.zip` → `03_stage4a-assets/STAGE4A_ANTIGRAVITY_MASTER_ORDER.md` & `STAGE4A_SPATIAL_FOUNDATION_CONTRACT.json`
- **同步 Skills（本地 `.agent/skills/`）**：
  - `S-03` `sv-3d-ecosystem-ascension/SKILL.md`（SHA256 `3a849de1b7e757d38bc6f9dc5fd4432ac1af659e9b12e975d885f0c0758d2061`）
  - `S-04` `sv-3d-product-r2-and-gates/SKILL.md`（SHA256 `44d628fe9712f6a2f6761c04cd1b4bafc0412a452557855e197f6eac5f4c6627`）
- **机读实测数据**：`verify/ag/stage4a_spatial_report.json`
- **核验路径（`CHECKED_AGAINST`）**：
  - `web/public/sv-dna/sv-palette-v2-ext.css`
  - `web/public/sv-templates/sv-tpl-spatial-ascension.css`
  - `web/public/sv-templates/sv-spatial-foundation-v2.js`
  - `web/sections/sv-page-home.html`、`sv-page-bundle-v2.html`、`sv-page-mto-v2.html`、`sv-page-scene-v2.html`、`sv-page-privilege-v2.html`、`sv-page-pdp-v2.html`、`sv-page-lab-reports-v2.html`、`sv-page-trust-policy-v2.html`、`sv-page-about-v2.html`、`sv-page-journal-v2.html`

---

## 1. 不可破红线与 Stage 4-B 严禁触碰清单核验（100% PASS）

| 核验项 | 目标 | 实测证据 | 判定 |
| :--- | :--- | :--- | :-: |
| **18 个 Stage 1 `L5@v02` 冻结地基文件** | 严格 `0 bytes` diff | `git diff origin/main...HEAD -- <18 frozen files> \| wc -c` = **`0`** | **PASS** |
| **Stage 4-B 暂缓项隔离** | `0` 改动 `web/theme.config.json`、`workers/`、`contracts/`、`design/`、`protected-data.json`、`/checkout*` | 全部受保护路径与 Worker URL 端点保持 `0 bytes` diff | **PASS** |
| **全量 CI 门禁（`STRICT_HEX=1`）** | 12/12 全绿 | `STRICT_HEX=1 bash scripts/check_gates.sh origin/main HEAD ag/theme-v2-stage4a` → **`OK: gates passed (ag)`** | **PASS** |
| **裸 Hex / `!important` / 纯白 `#FFFFFF`** | 全部 `0` | 新增 CSS/JS 裸 Hex = **`0`**、`!important` = **`0`**；12 张双端截图 Pillow 逐像素扫描 `#FFFFFF` 合计 = **`0 px`** | **PASS** |
| **运行时零报错与 `llmCallsCount`** | `0` 报错、`llmCallsCount === 0` | `pageErrors: []`、`consoleErrors: []`、`SVIntentRouter.getLlmCallsCount() === 0` | **PASS** |

---

## 2. Workstream 2 & 3：PALETTE v2.0、正式排版分域锁、9 项品牌词与非后端静态/叙事页终版

| 板块 / 项 | 实测项与计算值（Playwright Chromium `getComputedStyle`） | 状态 |
| :--- | :--- | :-: |
| **PALETTE v2.0 纯 sRGB 落盘** | `web/public/sv-dna/sv-palette-v2-ext.css`（0 裸 Hex）：Homepage `coffee-ritual` = `rgb(239, 228, 214)`、`tabletop-object` = `rgb(233, 230, 224)`、`express-custom` = `rgb(243, 233, 220)`；MTO 切换 Bespoke 实时切 `bespoke-mto`；Lab Reports `lab-trust` = `rgb(230, 239, 234)` | **PASS** |
| **正式编辑部大标题分域锁** | Homepage H1 渲染 `"Cormorant Garamond", Georgia, "Times New Roman", serif` 且 `data-sv-lcp="true"` `opacity: 1`；信任组件 `data-sv-trust-component="true"` `trustFontHasSerif: false`；`POOL-11` Trust/Policy `hasPaletteExt: false`、`hasEditorialDisplay: 0`、工具无衬线 | **PASS** |
| **`BRAND_TERMS_v2.0` 9 项 `notranslate`** | 实机核验 9/9 完整覆盖：`SpaceVanta`、`Space Vanta`、`Bundle`、`MTO`、`Scene`、`Privilege`、`Season`、`Routine Saving`、`Lab-Verified`（`missingBrandTerms: []`） | **PASS** |
| **Homepage 75–88 海浪稳波终版** | `html`/`body`/`main` `perspective === "none"`；Glass-Plane 四层景深（`sv-glass-zback`/`zmid`/`zfront`/`zpin`）隔离于局部 `.sv-wave-scene`；Desktop/Mobile `overflowX === 0` | **PASS** |
| **`POOL-11` Trust/Policy 0 容忍终版** | `mainWidth: 760px`、`webglActive: 0`、`h1Anim: "none"`、`hasSpatialJs: false`、`g0Count: 0`、`NO_VARIANT` 手工翻译锁 | **PASS** |
| **`POOL-12` About & Journal 锁 `760px` 终版** | 零 `CR`（`theme.html` 0 改动）；About 与 Journal 内容栏实测宽 **`712px`（≤ 760px）**，双向导流 `/pages/routines` & `/pages/bundles` 均存在且 `0px` 溢出 | **PASS** |
| **`POOL-13` 404 暖燕麦终版** | 背景 `rgb(247, 241, 231)`、`0 px` 纯白、`0%` 金属、3 出口（Routines / Bundles / 12h Support）完备 | **PASS** |

---

## 3. Workstream 4：《文件二 v2.0》3D 垂直升维底座与双端性能实测

### 3.1 四大零 Worker 耦合抽象接口
- **`SVModelDataPort`**：默认消费静态 `metadata-c03-v1.json` + 本地夹具（`spatialCardPoolCount: 33` 池内卡、`5` 款真 R2 主模型），暴露 `registerProvider()` 供 Stage 4-B 一键热插拔 Worker。
- **`SVGlobalSmartShell` & `SVSmartBridge`**：业务页静默挂载隐藏 `G-0` 空槽（`g0Hidden: true`），已注册 `['bundle', 'mto', 'scene']` 三大模块；支持单 WebGL 上下文互斥交接（`maxContexts <= 1`）。
- **`SVIntentRouter`**：纯确定性状态机（`llmCallsCount === 0`）；实测非阻塞跨业务闭环实验 **`MTO 7-Day Express -> Bundle`**（`MOVE_MTO_TO_BUNDLE`）成功将刻字 7 日定制件弹性落槽进活跃盒（`boxCountAfterMtoDrop: 2`）。
- **`SVAssetTierNegotiator`**：Desktop 协商 `L3_SPATIAL_R3_R4_8K_12K`（`allowedLod: "8k"`, `maxTexturePx: 8192`, `allow8k12k: true`, `dprCap: 1.75`, `fovDeg: 40`）；Mobile 钳制 `L2_HOTSPOT_R2`（`allowedLod: "4k"`, `maxTexturePx: 4096`, `allow8k12k: false`, `dprCap: 1.5`, `fovDeg: 36`）；保留只读第 4 层 `L4_AR_ENHANCED_RESERVED_EMPTY`。

### 3.2 `SV-Spatial-Source` 四态升维、GPU 实例化立体卡、双端硬标尺
| 实测指标 | 门槛要求 | 实测值 | 状态 |
| :--- | :--- | :--- | :-: |
| SEO 隔离壳 DOM 哈希（升维前 vs 升维后） | 100% 一致（只读不可变） | `034e8019...` === `034e8019...`（`seoHashImmutable: true`），URL 保持 `/pages/bundles` | **PASS** |
| 点击升维首帧响应（INP） | `<= 120 ms` | **`5.6 ms`**（rAF 延迟编译着色器） | **PASS** |
| 立体 3D 商品卡增删/翻转交互（INP） | `<= 100 ms` | **`0.1 ms`** | **PASS** |
| GPU InstancedMesh 38 卡渲染指标 | Draw Calls `<= 40`，Tris `<= 150k` | `usingWebGL2: true`、`instanceCount: 38`、`drawCalls: 1`、`triangles: 304` | **PASS** |
| Desktop 静止 500ms 自动停帧 | `idle-paused` | 静止 650ms 后 `rafState === "idle-paused"`（`rafIdleFrozen: true`） | **PASS** |
| 单 WebGL 上下文池 & 切 2D 中止耗时 | `maxContexts <= 1`，Stage-B 中止 `<= 2 ms` | 升维期 `maxContexts: 1`；切 2D 后 Stage-B 中止 **`0.6 ms`**、`maxContextsAfterRetreat: 0`、`sv_view_pref_v2 === "2d-minimal"` | **PASS** |
| Scene 1+N 阵型 & PDP M-P 微距热点 | 1 主推 + N 立体卡；M-P 禁挂重功能栏 | `data-sv-scene-formation="1-hero-plus-n-cards"`、`STATE_2_ASCENDED`；PDP `heavyRailForbidden: true`、`HS_02` 外部 SFX-3 气泡正常回显 | **PASS** |
| Mobile 375px 视觉压迫/防劫持/显存锁/双级熔断 | `FOV 35°–38°`、`touch-action: pan-y`、`0` 条 8K/12K 请求、L1/L2 通过 | `fovDeg: 36`、`touchAction: "pan-y"`、`maxTexturePx: 4096`、`hiRes8k12kRequests: 0`、`0px` 溢出、Preflight(`SAVE_DATA -> r1`) + L1(`30fps -> DPR 1.0/MSAA off`) + L2(`20fps -> 2D & storePreserved: true`) 全部通过 | **PASS** |

---

## 4. 六项故障注入 + 禁区物理隐身锁实测（S-04 v2.0 必测闸）

| # | 故障注入 / 禁区项 | 实测响应与回退态 | 报错数 | 判定 |
| :-: | :--- | :--- | :-: | :-: |
| `F-1` | 缺失 `HS_<n>` / `SVFX_<name>` 锚点 | `recoveredSilently: true` → `r1-or-2d` (`MISSING_MOUNT`) | `0` | **PASS** |
| `F-2` | `model_sha256` 校验不匹配 | `recoveredSilently: true` → `2d` (`SHA256_MISMATCH`) | `0` | **PASS** |
| `F-3` | FX Profile JSON 语法损坏 | `recoveredSilently: true` → `r1-or-2d` (`MALFORMED_CONFIG`) | `0` | **PASS** |
| `F-4` | Slow 3G 本地 `3300ms` 延迟触发 `3000ms` 硬超时 | `recoveredSilently: true` → `2d` (`TIMEOUT_3000MS`) | `0` | **PASS** |
| `F-5` | 强制 `webglcontextlost` | `recoveredSilently: true` → `2d` (`WEBGL_CONTEXT_LOST`, `storePreserved: true`) | `0` | **PASS** |
| `F-6` | 注入非法 `https://pub-evil123.r2.dev/...` | 白名单拦截 `recoveredSilently: true` → `2d` (`MALFORMED_CONFIG`) | `0` | **PASS** |
| `Z-0` | `/checkout` 原生结账页 | `svCore/svEcoStore/svDriver/svSpatialLoaded` 全为 `false`，`g0Count: 0` | `0` | **PASS** |
| `4B` | `/cart` 结算前哨 | `g0Count: 0`、`webglActive: 0`、`smartShellInitialized: false` | `0` | **PASS** |
| `P-11` | `/pages/trust-policy` 政策页 | `g0Count: 0`、`webglActive: 0`、`hasSpatialJs: false` | `0` | **PASS** |

---

## 5. 12 张双端对比截图清单（Pillow 逐像素审计 `#FFFFFF` 全为 `0 px`）

目录：`verify/ag/screenshots/theme-v2-stage4a/`

| # | 文件名 | 分辨率（@2x） | 核验态 | 纯白 `#FFFFFF` 像素 |
| :-: | :--- | :-: | :--- | :-: |
| 01 | `01_home_desktop_1440x900_palette_v2.png` | 2880×1800 | Desktop Homepage PALETTE v2.0 + 正式编辑部大标题 + Glass-Plane | `0 px` |
| 02 | `02_pool11_trust_policy_desktop_1440x900.png` | 2880×1800 | Desktop `POOL-11` Trust/Policy（0 容忍 760px 静默） | `0 px` |
| 03 | `03_pool12_about_760px_desktop.png` | 2880×1800 | Desktop `POOL-12` About（锁 `760px` 零 CR 终版） | `0 px` |
| 04 | `04_pool12_journal_760px_desktop.png` | 2880×1800 | Desktop `POOL-12` Journal（锁 `760px` 零 CR 终版） | `0 px` |
| 05 | `05_pool13_404_desktop_1440x900.png` | 2880×1800 | Desktop `POOL-13` 404（暖燕麦 0% 金属三出口终版） | `0 px` |
| 06 | `06_bundle_ascended_desktop_1440x900.png` | 2880×1800 | Desktop Bundle 四向环绕升维工坊（WebGL2 38 卡实例化 + 左 Info + 右机制 + MTO 实验） | `0 px` |
| 07 | `07_scene_1plusN_ascended_desktop_1440x900.png` | 2880×1800 | Desktop Scene 1+N 阵型升维工坊 | `0 px` |
| 08 | `08_mto_ascended_desktop_1440x900.png` | 2880×1800 | Desktop MTO 工艺台升维工坊（`bespoke-mto` 切场） | `0 px` |
| 09 | `09_home_mobile_375x812_palette_v2.png` | 750×1624 | Mobile 375px Homepage PALETTE v2.0（`0px` 溢出） | `0 px` |
| 10 | `10_pool11_trust_policy_mobile_375x812.png` | 750×1624 | Mobile 375px Trust/Policy（`0px` 溢出） | `0 px` |
| 11 | `11_bundle_ascended_mobile_375x812.png` | 750×1624 | Mobile 375px Bundle 三层分离升维工坊（`FOV 36°` + 3×2 触感槽 + 底部手势坞 + 62px Z1） | `0 px` |
| 12 | `12_scene_mobile_375x812.png` | 750×1624 | Mobile 375px Scene 样板间（`0px` 溢出） | `0 px` |

---

## 6. Stage 4-A R1 统一「点对点」精修验收（Phase 1 闭环 · 严格未开 Phase 2）

- **施工单**：`01_phase1-r1-polish/STAGE4A_R1_POINT_TO_POINT_POLISH_ORDER.md` & `STAGE4A_R1_ISSUE_TRACKER.json`
- **机读全量 R1 报告**：[`verify/ag/stage4a_r1_polish_report.json`](stage4a_r1_polish_report.json)
- **阶段闸门纪律**：本轮严格完成 **Phase 1（R1 点对点清零）** 并刷新 12 张截图，**零提前开发 `02_phase2-post-polish/`（Wave 2A / 2B）**。

| 点位 | 核心问题清零 | 实机核验结果 | 判定 |
| :-: | :--- | :--- | :-: |
| **`R1-01`** | Homepage (`01`/`09`) 黑圆占位 + Hero 信任堆砌 + `4000K` | 落盘 9 份本地 4000K 实拍 `.webp`（`web/public/sv-copy/samples/`）作为自动兜底（断网实测 `heroFallbackLoaded: true`）；实网图 `heroImgNaturalWidth: 2048`；清除全页 `4000K`（`contains4000K: false`）；Hero 精简为衬线 H1 + 短主张 + 双生态 CTA + 1 行极简锚点，信任分级自然沉入下游板块；9/9 `BRAND_TERMS_v2.0` `notranslate` | **PASS** |
| **`R1-02`** | `POOL-11` Trust/Policy (`02`/`10`) 黑话胶囊 + 表格劈裂 | 清零 `NO_VARIANT`/`POLICY-LITE`/`(R47)`/`760px Silent Column` 可见字样（DOM `data-sv-translation-lock="NO_VARIANT"` 保留）；Desktop `Market`/`Currency` 单行不折断（`45px`）；Mobile `<=767px` 自动切换 3 张竖排市场档案卡（`marketCardsCount: 3`, `overflowX: 0`） | **PASS** |
| **`R1-03`** | `POOL-12` About (`03`) 蓝字 WCAG + 五列挤压 | `STEP 01–05` 改高对比胶囊徽标 `rgb(37, 35, 33)`（`13.94:1` AAA，清零浅纸底小号蓝字）；改为单列纵向时间轴（`stepsColumnCount: 1`, `colWidth: 712px <= 760px`） | **PASS** |
| **`R1-04`** | `POOL-12` Journal (`04`) 三列折行 + `DESKTOP` 眉标 | 改为单列横向文章卡（`journalColumnCount: 1`, `colWidth: 712px`）；眉标更新为 `Space Vanta JOURNAL · COMPACT LIVING & DAILY RITUALS`（无 `DESKTOP` / `4000K`） | **PASS** |
| **`R1-05`** | `POOL-13` 404 (`05`) | 回归实测 PASS（`overflowX: 0`, `bgColor: rgb(247, 241, 231)`, `exitLinksCount: 3`） | **PASS** |
| **`R1-06`** | Bundle (`06`/`11`) 调试黑话 + 左 Info 碰撞 + 原生灰按钮 + Mobile 溢出 & 3D 灰片 | 全部遥测胶囊严格隔离至 `?sv_debug=1`（默认态 `debugHudHiddenByDefault: true`, `buyerUiCleanOfDebugJargon: true`）；Mobile 关闭键为 `Close`（禁现 `Esc`）；左 Info 与 Slot 槽位保留 **`211 px` 净空（无遮挡）**；`.sv-ascension-layer` 补挂 `data-sv-sector="business"` 与 `.sv-btn--solid`（Desktop/Mobile CTA 均为 `rgb(37, 35, 33)`）；Mobile Z1 HUD 锁死单行 **`62 px`**，槽位操作入便捷栏零溢框，Dock 配齐 6 个过滤标签与 12 张实拍缩略图；修复 WebGL2 `-r.z` 深度与同源 4000K 纹理图集，消除“灰平片”并正显实拍卡片与背面英文覆标 | **PASS** |
| **`R1-07`** | Scene (`07`/`12`) 克隆 Bundle 6 格壳 + Mobile 黑圆 & 工程文案 | 彻底独立重构为 **1 主推 3D 商品模型 + 周边热点 (`HS_01–HS_03`) + 环绕配套 3D 卡 + 底部含图单品 Strip + 右栏原袋/英文覆标切换与 3 出口（含合箱说明）**；Mobile `12` 配真实生活照（`heroImgLoaded: true`），文案净洗为 `Explore Routine in 3D` | **PASS** |
| **`R1-08`** | MTO (`08`) 克隆 Bundle 6 格壳 + 缺双轨切场 | 彻底独立重构为 **MTO 双轨升维工坊**：`7-Day Express Custom` (`express-custom` `rgb(243, 233, 220)`) 实时激光刻字输入并同步回显 3D 表面牌照 + 入盒闭环；`Bespoke Space MTO` (`bespoke-mto` `rgb(231, 236, 242)` blueprint grid) 毫米级滑块（`1200 x 320 mm`）实时缩放 3D 模型与 `$0 Deposit · 72h Engineering Quote` 预审回显 | **PASS** |
| **`T-1~T-4`** | 翻面、返回键退回、Delete/Undo、互斥交接、LCP/CLS、字体零外链 | `T-1` `slot0Flipped: true`（持久化过重渲染）；`T-2` `popstate` 触发从 `STATE_2_ASCENDED` 退回 `STATE_0_AMBIENT`（`sameRoute: true`）；`T-3` `removeLast -> Undo`（`2 -> 1 -> 2` 恢复）、`SVGlobalSmartShell.pauseAndHandover`（`maxContexts <= 1` 且成功恢复原舞台）、首页 `lcpMs: 1088`（`<= 2500ms`）与 `clsScore: 0`；`T-4` `externalFontCdnCount: 0`；12 张刷新截图 Pillow 扫描 `#FFFFFF` = **`0 px`** | **PASS** |

> **HOLD GATE**：本分支 `ag/theme-v2-stage4a` 严格遵守 Stage 4-A / 4-B 双轨解耦及 R1/R2 分拍纪律，未改动任何后端配置、`02_phase2-post-polish/` 与 18 个冻结地基；待 Gemini 对刷新后 12 张 R1 截图复核 PASS 后，再按指令开启 Phase 2 或合入。

