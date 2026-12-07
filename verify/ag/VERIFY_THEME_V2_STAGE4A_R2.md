# VERIFY_THEME_V2_STAGE4A_R2 — Stage 4-A R2 对齐版 v1.1 × SV-FX-Source 源特效地基 v1.0 双向验收报告

- **分支 / 基线**: `ag/theme-v2-stage4a`（R1 v1.1 基线 commit `40cc79c` · 主干基线 `origin/main`）
- **施工规范**:
  - 轨道 A：`01_SpaceVanta_Stage4A_R2_Aligned_Construction_Order_v1.1.md`（Priority 0–3）
  - 轨道 B：`02_SpaceVanta_SV_FX_Source_Bedrock_Foundation_Spec_v1.0.md`（SV-Motion-Origin × SV-FX-Source v1.0 × SVElevationArbiter × SVSeoIsolationSentinel × `SFX-4-CANARY-PROBE`）
- **实测数据报告**:
  - [stage4a_r2_report.json](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/stage4a_r2_report.json)
  - [stage4a_fx_source_report.json](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/stage4a_fx_source_report.json)
- **CHECKED_AGAINST**: `sv-fx-source-core.js`、`sv-motion-dna-v2.css`、`REGISTRY_EXT_v2.json`、`sv-spatial-foundation-v2.js`、`sv-tpl-spatial-ascension.css`、`sv-tpl-runtime.js`、`sv-tpl-scene.js`、`sv-page-home.html`、`sv-tpl-home.css`、`sv-tpl-home.js`、`BRAND_MARK_ARCHITECTURE_v1.json` 及各业务分域 sections。

---

## §1 红线与 18 项冻结地基（0 bytes diff）审计

| 检查项 | 实测结果 | 证明依据 |
|---|---|---|
| Stage 1 `L5@v02` 18 个冻结文件（含 `theme.html`、`sv-shell-header.html`、`sv-fx-bedrock-v2.css`、`REGISTRY.json`、`sv-driver-core.js`） | **0 bytes diff** | `git diff 40cc79c -- ...` 为空 |
| 严禁私有特效模版（`web/templates/` 新增文件） | **0 个新增文件**（`zero_private_templates: true`） | `stage4a_fx_source_report.json` |
| 严禁触碰 Stage 4-B 后端配置 / `theme.config.json` / `workers/` / `contracts/` / `design/` / `protected-data.json` | **0 触碰** | `git diff --name-only` 复核 |
| Playwright 双端运行时错误 / Console Error | **`pageErrors: 0`, `consoleErrors: 0`** | `stage4a_r2_report.json` |
| 全站外链字体 / 8K/12K 移动端超限请求 | **`externalFontReqs: []`, `hiRes8k12kReqs: []`** | `stage4a_r2_report.json` |
| 全站双端 19 张截图 `#FFFFFF` 纯白像素 | **`totalPureWhitePx: 0`**（0 / 19 张含纯白） | `stage4a_r2_report.json#pngAudits` |

---

## §2 轨道 A · Priority 0：R1 v1.1 遗留清零

1. **`P0-R1-A` — 08 号图 MTO Bespoke `1200×320mm` 左下角 WebGL2 深度穿插裁切清零**
   - **根因**：R1 着色器 `vTile` 为可插值 `float`，在 `aTile = 12.0` 的左下角三角形片元光栅化时浮点误差落至 `11.999999`，导致 `floor(vTile / 4.0)` 由第 3 行蓝图卡意外跌落第 2 行 `BURR GRINDER` 棕黄区块。
   - **修复**（[sv-spatial-foundation-v2.js](file:///Users/huzetao/Downloads/spacevanta-web/web/public/sv-templates/sv-spatial-foundation-v2.js)）：升级 `#version 300 es` `flat out int vTileId; flat out int vFaceId;`，配合 `CLAMP_TO_EDGE` + `[0.015, 0.985]` UV 内缩、真透视深度 `gl_Position.w = camZ`、`gl.CULL_FACE`（CCW 前向剔除）与蓝图板 `sz = 1.25`。
   - **实测**：`p0_r1_a_mto_bespoke_clip_fixed: true`，`bespokeBg: "rgb(231, 236, 242)"`，左下角棕黄串色 **`tanBleedPx: 0`**，见 [08_mto_ascended_desktop_1440x900.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/theme-v2-stage4a/08_mto_ascended_desktop_1440x900.png) 与 [r2_08_mto_bespoke_p0_fixed_1440x900.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/theme-v2-stage4a-r2/r2_08_mto_bespoke_p0_fixed_1440x900.png)。

2. **`P0-R1-B` — 11 号图 Mobile `<=959px` Slot 1 翻背摘要锁定 2 行省略防底边裁切**
   - **修复**（[sv-tpl-spatial-ascension.css](file:///Users/huzetao/Downloads/spacevanta-web/web/public/sv-templates/sv-tpl-spatial-ascension.css)）：Mobile 媒体查询下 `.sv-instanced-card-overlabel` 显式锁定 `-webkit-line-clamp: 2; line-clamp: 2; max-height: 2.5em; text-overflow: ellipsis;` 并精简槽位冗余内边距。
   - **实测**：`p0_r1_b_mobile_overlabel_2line_no_clip: true`（`overlabelLineClamp: "2"`，`overlabelNoBottomClip: true`），见 [11_bundle_ascended_mobile_375x812.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/theme-v2-stage4a/11_bundle_ascended_mobile_375x812.png) 与 [r2_11_mobile_slot_flipped_p0_fixed_375x812.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/theme-v2-stage4a-r2/r2_11_mobile_slot_flipped_p0_fixed_375x812.png)。

3. **`P0-R1-C` — `clean_override_url` 最高优先级与零历史残词**
   - **修复**（[sv-tpl-runtime.js](file:///Users/huzetao/Downloads/spacevanta-web/web/public/sv-templates/sv-tpl-runtime.js)、[sv-tpl-scene.js](file:///Users/huzetao/Downloads/spacevanta-web/web/public/sv-templates/sv-tpl-scene.js)）：统一以 `clean_override_url > primary_image_url > image > 4000K 本地样本` 作为全站图片解析唯一优先级。
   - **实测**：`p0_r1_c_clean_override_precedence: true`，`hasMisswiss: false`，`bannedHits: 0`，`emDashes: 0`。

---

## §3 轨道 A · Priority 1：Logo 品牌记忆资产研磨（零擅自重绘）

- **母版来源**：[SpaceVanta_logo_主图.jpg](file:///Users/huzetao/Downloads/spacevanta-web/docs/brand/SpaceVanta_logo_主图.jpg)（`1080×1080`），精确提取 5 个金属岛几何外轮廓，完整剥离 `#FBF6F2` 烘焙底色与底部投影，零 `#FFFFFF`（`<= 250` 安全峰值）。
- **落盘资产**（`web/public/sv-brand/`）：
  - [sv-logo-primary-transparent.png](file:///Users/huzetao/Downloads/spacevanta-web/web/public/sv-brand/sv-logo-primary-transparent.png)（`512×512` 透明底 PNG）
  - [sv-logo-primary.svg](file:///Users/huzetao/Downloads/spacevanta-web/web/public/sv-brand/sv-logo-primary.svg)（金属质感渐变 + 单条蓝缝）
  - [sv-logo-mono-ink.svg](file:///Users/huzetao/Downloads/spacevanta-web/web/public/sv-brand/sv-logo-mono-ink.svg)（暖炭单色版，用于 Policy-Lite 信任页签）
  - [sv-logo-reversed-paper.svg](file:///Users/huzetao/Downloads/spacevanta-web/web/public/sv-brand/sv-logo-reversed-paper.svg)（暖燕麦纸白反白版，用于 `--sv-gunmetal` 深钢灰底）
  - [sv-favicon-sv.svg](file:///Users/huzetao/Downloads/spacevanta-web/web/public/sv-brand/sv-favicon-sv.svg)
  - [BRAND_MARK_ARCHITECTURE_v1.json](file:///Users/huzetao/Downloads/spacevanta-web/web/public/sv-brand/BRAND_MARK_ARCHITECTURE_v1.json)（大 `S` Space 母品牌锚点 + 单条电光蓝缝 + 小 `V` Vanta 同源分支架构）
- **零侵入挂载**（[sv-tpl-runtime.js](file:///Users/huzetao/Downloads/spacevanta-web/web/public/sv-templates/sv-tpl-runtime.js)）：不改动冻结 `sv-shell-header.html`（`0 bytes diff`），运行时按域自动切换透明主标与 Policy-Lite 墨黑单色版（`policyHeaderLogoSrc: "/public/sv-brand/sv-logo-mono-ink.svg"`，`policyHeaderFxCarrier: null`），About 首屏挂载 [r2_logo_4variants_audit.png](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/theme-v2-stage4a-r2/r2_logo_4variants_audit.png) 实测透明底无方框白晕。

---

## §4 轨道 A · Priority 2：Wave 2B 双端 3D 表现与触感闭环

### Desktop `1440×900`
| 指标 | 契约要求 | R2 实测 |
|---|---|---|
| 微倒角厚边立体卡面数 | `72–96 tris/card` | **`84 tris/card`**（`38` 实例总计 `3,192` 三角面） |
| 单批 Draw Call | `drawCalls === 1` | **`1`** |
| 各向异性过滤 | `<= 4x` | **`4x`** |
| 冷启动分片长任务 | `Long Task <= 50ms` | **`coldStartMaxLongTaskMs: 0`**（`[]`，图集首帧后移 `rAF` 切片） |
| 升维交互延迟 | `INP <= 80ms` | **`4.7ms`**（MTO `1.7ms`） |
| Stage-B `3500ms` 演练 | 不被 `3000ms` 熔断误杀 | **`ok: true`**, `elapsedMs: 3503`, `killedBy3000ms: false`, `stageBState: "upgraded:8k"` |
| 切回 2D 秒停中止 | `<= 2ms` | **`0.1ms`**（`drillAborted: true`） |
| 闲置 `500ms` 自动停帧 | `idle-paused` | **`idleFreezeState: "idle-paused"`** |
| 浅路由 `popstate` 回退 + `SVElevationArbiter` 交接 | URL 不变、`maxContexts <= 1` | **`sameUrl: true`**, `maxCtxDuring: 0 -> maxCtxAfterRestore: 1` |

### Mobile `375×812`
| 指标 | 契约要求 | R2 实测 |
|---|---|---|
| 镜头视角 / DPR | `FOV 36°` / `<= 1.5` | **`fovDeg: 36`**, `dprCap: 1.5` |
| 首屏主卡占画布宽比 | `75%–85%` | **`subjectWidthRatio: 0.791`**（`79.1%`，零顶底裁切） |
| 移动端高精贴图封顶 | `<= 4K`（零 `8K/12K`） | **`hiRes8k12kReqsCount: 0`** |
| 横向溢出 & 常态纵滑 | `overflowX = 0` / `pan-y` | **`overflowX: 0`**, `ambientTouchAction: "pan-y"` |
| Z1 底栏单行收口 | `62px` | **`z1HeightPx: 62`** |
| 五步触感闭环 | `80ms` 拾取亮边 / `<=32px` 磁吸 / `360ms` 阻尼落槽 / 甩删 `3s Undo` / MTO `50mm` 棘轮 | **`lifted80msAndRimFlash: true`**, `flickUndoToastVisible: true`, `undoRestoredCount: 1`, `mtoRatchetCount: 1` |
| L1 / L2 双级熔断 | L1 降 `DPR 1.0` 无 MSAA / L2 回退 `2D` 并销毁 WebGL | **`l1.dpr: 1`**, `l2.viewMode: "2d"`, `l2.webglActive: 0` |

---

## §5 轨道 A · Priority 3：Homepage Hero 3 热珠 + CA 门控 + 预设载体预埋

- **Homepage Hero**（[sv-page-home.html](file:///Users/huzetao/Downloads/spacevanta-web/web/sections/sv-page-home.html)、[sv-tpl-home.js](file:///Users/huzetao/Downloads/spacevanta-web/web/public/sv-templates/sv-tpl-home.js)）：
  - 移除私有 Hero 滚动/视差动画脚本，保持 `r2` 静态基线可用。
  - 基于 [hero-and-trust-copy-v2.json](file:///Users/huzetao/Downloads/spacevanta-web/web/public/sv-copy/hero-and-trust-copy-v2.json) 渲染 3 枚静态可点热珠（`HP-01` 30cm Coffee Bar / `HP-02` 3–6 Items · Save 5–10% / `HP-03` 48h Custom Engraving）及下方 4 栏生态导航带（`Scene` / `Bundle` / `MTO` / `Privilege`）。
  - `/en-ca/` 加拿大首月非食饮门控实测生效：`pinLabel: "30cm Bar Tools"`, `cardTitle: "Compact tools built for narrow counters."`, `cardHref: "/pages/routines?preset=evening-tabletop&from=home-hero"`。
- **载体与平行门户**：在全站非禁区页面埋设 `data-sv-fx-carrier`（首页实测 `carriersCount: 14`），并在 `[data-sv-seo-shell="isolated"]` 平行兄弟位挂接 `<div data-sv-fx-portal="true" aria-hidden="true" hidden></div>`（`homePortalsCount: 1`, `nestedPortalsCount: 0`；Policy-Lite 与 Cart-4B `portals: 0`）。

---

## §6 轨道 B · SV-FX-Source Bedrock v1.0 审计结果

| 模块 / 检查项 | 实测指标 | 文件出处 |
|---|---|---|
| `sv-motion-dna-v2.css` 零裸 Hex | **`sv_motion_dna_bare_hex: 0`** | [sv-motion-dna-v2.css](file:///Users/huzetao/Downloads/spacevanta-web/web/public/sv-driver/fx/sv-motion-dna-v2.css) |
| `REGISTRY_EXT_v2.json` 注册表扩展 | 成功落盘（一源两套参数基线与载体槽位声明） | [REGISTRY_EXT_v2.json](file:///Users/huzetao/Downloads/spacevanta-web/web/public/sv-driver/fx/REGISTRY_EXT_v2.json) |
| `sv-fx-source-core.js` 包体预算 | `33,976 B` raw / **`9,218 B` gz**（`<= 10,240 B`） | [sv-fx-source-core.js](file:///Users/huzetao/Downloads/spacevanta-web/web/public/sv-driver/fx/sv-fx-source-core.js) |
| `/checkout` LOCK-Z0 物理中止 | `svFxSourceLoaded: false`, `svMotionDnaLoaded: false`, `svElevationArbiterLoaded: false` | `stage4a_fx_source_report.json` |
| `SVMotionDNA` 一源两套校准 | `M-Bundle` (`zeta=0.88`) 通过；`zeta=0.35` 与 `stageGlowPct=65` 被拦截 | `canary_probe_suite` |
| `SVElevationArbiter` 禁区否决 | `checkout: true`, `z1: true`, `policyLite: true`, `cart4b: true`（均强制拒绝） | `canary_probe_suite` |
| `SVSeoIsolationSentinel` SHA-256 隔离墙 v2 | `shellCount: 6`, `hashMatched: true`, **`driftPct: 0`**, 恶意注入被拦截+隔离后自愈 `driftPctAfterHeal: 0` | `stage4a_fx_source_report.json` |
| `SFX-4-CANARY-PROBE` 金丝雀探针 & `?sv_fx=off` | `canaryPlugin: "ACTIVE"`, `degrade_sv_fx_off: true`（静默降至 `r1`） | `stage4a_fx_source_report.json` |

---

## §7 双端截图清单与 `0 px #FFFFFF` 像素审计

### 基线双端 12 图（[verify/ag/screenshots/theme-v2-stage4a/](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/theme-v2-stage4a)）
- `01_home_desktop_1440x900_palette_v2.png` (`2880×1800`, `pureWhitePx: 0`)
- `02_pool11_trust_policy_desktop_1440x900.png` (`2880×1800`, `pureWhitePx: 0`)
- `03_pool12_about_760px_desktop.png` (`2880×1800`, `pureWhitePx: 0`)
- `04_pool12_journal_760px_desktop.png` (`2880×1800`, `pureWhitePx: 0`)
- `05_pool13_404_desktop_1440x900.png` (`2880×1800`, `pureWhitePx: 0`)
- `06_bundle_ascended_desktop_1440x900.png` (`2880×1800`, `pureWhitePx: 0`)
- `07_scene_1plusN_ascended_desktop_1440x900.png` (`2880×1800`, `pureWhitePx: 0`)
- `08_mto_ascended_desktop_1440x900.png` (`2880×1800`, `pureWhitePx: 0`) — **P0-R1-A 已清零**
- `09_home_mobile_375x812_palette_v2.png` (`750×1624`, `pureWhitePx: 0`)
- `10_pool11_trust_policy_mobile_375x812.png` (`750×1624`, `pureWhitePx: 0`)
- `11_bundle_ascended_mobile_375x812.png` (`750×1624`, `pureWhitePx: 0`) — **P0-R1-B 已清零**
- `12_scene_mobile_375x812.png` (`750×1624`, `pureWhitePx: 0`)

### R2 重点对比 7 图（[verify/ag/screenshots/theme-v2-stage4a-r2/](file:///Users/huzetao/Downloads/spacevanta-web/verify/ag/screenshots/theme-v2-stage4a-r2)）
- `r2_01_home_hero_hotspots_desktop_1440x900.png` (`2880×1800`, `pureWhitePx: 0`)
- `r2_logo_4variants_audit.png` (`2880×1800`, `pureWhitePx: 0`)
- `r2_06_bundle_beveled_84tris_desktop_1440x900.png` (`2880×1800`, `pureWhitePx: 0`)
- `r2_08_mto_bespoke_p0_fixed_1440x900.png` (`2880×1800`, `pureWhitePx: 0`)
- `r2_09_home_hotspots_mobile_375x812.png` (`750×1624`, `pureWhitePx: 0`)
- `r2_11_mobile_fov36_proximity_375x812.png` (`750×1624`, `pureWhitePx: 0`)
- `r2_11_mobile_slot_flipped_p0_fixed_375x812.png` (`750×1624`, `pureWhitePx: 0`)

**结论**：轨道 A（Priority 0–3）与轨道 B（`SV-FX-Source` 源特效地基 v1.0）全部验收项实测通过，准予送 Gemini 进行 R2 双向同源复核；PASS 后可立即热插拔推入第一批全局与组件软特效（含 Hero 对齐）。
