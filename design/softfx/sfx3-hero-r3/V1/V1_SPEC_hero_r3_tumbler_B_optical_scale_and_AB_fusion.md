# V1 基础变体跑测与 A/B 双方向融合设计对齐手册 · 空间 1 Wave 1B（`prod_scene_tumbler_v01`）

- **协议通道（`06_变更与变体协议`）**：**`V1` 基础变体跑测 -> 通过后合入签发 A/B 双方向融合正式模型（`L5@v02`）**
- **不可变封存保护**：原已封板的 `sv-models/商品模型/hero-r3-wave1B/X/X/L5@v01/` 与 `sv-softfx/sfx3-hero-r3/X/X/L5@v01/` 永久封存不修改；本轮所有 V1 跑测文档落位 `X/V1/`，待 V1 实机跑测验收通过后，正式合入签发 `X/V1/L5@v02/`。
- **作用范围精准隔离**：
  - **仅升级 `prod_scene_tumbler_v01`（油画保温随行杯 · `P4-01` · `r3` · `hotspot_min >= 6`）** 及其外置 `SFX-3` 配置；
  - **`prod_scene_choco_v01`（巧礼盒 · `P5-02R/P5-02`）100% 零改动**（6 份 `.glb` 及外置 Profile `SHA-256` 逐字节零漂移）；
  - **`scene_bundle_hero_r3`（`RESERVED_SLOT_3`）继续维持 `auto_download: false` 预留态**，待本轮 Wave 1B V1 跑测通过并合出 A/B 融合正式模型后再单独推进。
- **配额预算与单次封顶（`15 v5.0`）**：
  - 模型侧（`ASSET: B-r3` · `CLASS: PRECISION` · `V1`）：预估 **`<= 1.15% / <= 12 步`**（远低于 `2.00% / 20 步` Standard 封顶，`OVER_STANDARD: 否`，AB 共享周池当前余量 `>= 21.25%`）；
  - 软特效侧（`ASSET: F-softfx` · `CLASS: PRECISION` · `V1`）：预估 **`<= 0.85% / <= 10 步`**（远低于 Standard 封顶，`OVER_STANDARD: 否`，F 独立周池当前余量 `> 9.15%`）。

---

## 一、 核心设计架构：如何无冲突融合「A 方向自然光高光流线」与「B 方向三维光学内胆水位标尺」？

### 1.1 坚守双红线，彻底避免视觉打架
- **红线 1（保留 A 方向外壁纯净）**：杯身外壁 100% 保持 `1=A` 实品浮雕油画笔触肌理与 `4800K` 自然窗景侧逆掠射高光（`natural-daylight-grazing-4800k.json`），**外壁严禁出现任何假印刷刻度线或捏造贴标（`exteriorScaleLinesForbidden: true`）**。
- **红线 2（保留 `.glb` 纯净边界 · `SFX-3 3-a`）**：三维光学剖切面、半透液面弯月面（Meniscus）与刻度高亮响应全部交由唯一运行时 `sv-fx-model.js`（轻量升级至 `v1.3.0`，严禁新建第二套驱动）外置驱动；`.glb` 本体仅新增**水密内胆结构、内壁微雕实体刻度环与光学锚点**，零内置灯光与硬编码文案。

### 1.2 A/B 双方向融合三态切换机制（仅限 `ZONE: Z3` 展示舞台）

| 融合检视态 | 触发入口 | 视觉与光学层次表现 | 降级与合规约束 |
| :--- | :--- | :--- | :--- |
| **State A · 自然光外壁流线态**（默认首屏升维态） | 进入舞台默认呈现 | 100% 保留已过审的 Wave 1B 基线：`4800K` 自然窗景掠射高光沿 `1=A` 油画浮雕笔触流动，杯壁纯净无任何外印刻度，`clip_lid_peek` 可微开盖检视硅胶防漏圈 | `P-A -> r3`（含 `SVFX_tumbler_rim_aura` 有界溢光）、`P-B -> r2`、`P-C -> r1` |
| **State B · 三维光学内胆刻度态**（V1 新增核心跑测项） | 点击非 `Z1` 视角钮 `Optical Inner Gauge` 或点选 `HS_TUMBLER_01` / `HS_TUMBLER_05` 展开内视 | 外壳经 Three.js 局部平滑光学剖切面（`localClippingEnabled` 或外置半透窗口着色器）平滑退让，露出内胆真实 **316L/陶瓷感内壁立体微雕水位环**（双制式精准标尺：**`150 ml / 5 oz`** 浓缩澳白、**`250 ml / 8.5 oz`** 手冲黑咖、**`350 ml / 12 oz`** 冰宇治抹茶拿铁、**`450 ml / 15 oz`** 满杯冷萃），配合三维悬浮光学液面弯月面与容量读数浮签 | 仅 `P-A (r3)` 启用光学弯月面柔光环（严格 `<= 16%` 舞台 / `<= 2.5%` 视口，饮品液面区 **`0.0%` 冷蓝光污染**，采用 `4000K` 琥珀茶/拿铁暖调 + 外圈极细 `var(--svd-seam)` 空间刻度导引线）；`P-B (r2)` 呈清晰实体刻度无光晕；`P-C (r1)` / 减动效 `0ms` 静态剖面直切 |
| **State A+B · 半剖双方向融合态**（正式合入后的招牌态） | 点击 `A+B Split Fusion`（或水平拖拽融合滑杆 `0% -> 100%`） | **同一视野同时呈现 A 与 B 的美学与工程力**：左侧/前侧保留完整 `4800K` 自然窗光掠射油画浮雕外壁（展现艺术器物之美），右侧垂直光学剖切平滑过渡揭示双层抽真空断热层与内壁三维水位标尺（展现真空锁温与日常定量冲调实用性），剖切沿边带 `1.5 px` 极克制 `var(--svd-seam)` 光学工程切缝线 | 严格零穿模；与 `Z1` 成交区（`Pack P4-01 into Routine Box`）保持 `>= 20 px` 物理间距且 `Z1` 锁死 `I0` 零动效；五类 `SFX-3` 故障注入（F1–F5）100% 静默回退至纯 A 方向 `r1` 基线 |

---

## 二、 模型本体（`M-P`）与唯一特效驱动（`SFX-3`）增量清单

### 2.1 `.glb` 几何增量（严格守 `l5_budget_bytes <= 4,194,304 B`，目标 `<= 480 KB`）
- 保持既有外轮廓、`clip_lid_peek` 机械轨、`HS_TUMBLER_01..06`、`SVFX_tumbler_rim_aura`、`SVFX_stage_pedestal` **100% 向下兼容**；
- 新增独立水密内胆子网格群：
  - `mesh_tumbler_outer_shell`（外壁油画浮雕层，供外置驱动绑定平滑局部剖切面 `localClippingPlanes`）；
  - `mesh_tumbler_vacuum_gap`（双层真空断热夹层断面，剖开时直观实证 `6h` 保热 / `12h` 保冷物理结构）；
  - `mesh_tumbler_inner_liner`（316L/陶瓷感食品接触内胆水密网格）；
  - `mesh_tumbler_scale_150` / `mesh_tumbler_scale_250` / `mesh_tumbler_scale_350` / `mesh_tumbler_scale_450`（4 道贴合内壁弧面的实体微雕刻度环，绝不悬空、绝不穿透外壁）；
- 新增空节点挂点：`SVFX_tumbler_optical_gauge`（内胆液面中心光环挂点）与 `HS_TUMBLER_SCALE_01..04`（对应 150/250/350/450 ml 锚点）；
- 同步产出 `lod0 (r3)`、`lod1 (r2)`、`lod2 (r1)` 三级 LOD，全员水密二流形、`bbox.min.y === 0.0000 m`、Khronos `glTF-Validator` `0 Err / 0 Warn / 0 Hint`。

### 2.2 `SFX-3` 唯一驱动增量（`sv-fx-model.js` `v1.2.0 -> v1.3.0`，零第二套驱动）
- 在 `web/public/sv-driver/fx/model/sv-fx-model.js` 新增纯外置控制器 `createOpticalScaleFusion(sceneRoot, presetCfg)`：
  - 支持 `setFusionMode('A' | 'B' | 'AB_SPLIT', splitRatio)` 与 `setBrewLevel(150 | 250 | 350 | 450)`；
  - 严格遵守 `prefers-reduced-motion` / `?sv_motion=off` / `P-C` 档 `0ms` 瞬态直切；
  - 新增共享光学预设 `web/public/sv-driver/fx/model/presets/optical-inner-gauge-ab-fusion.json`（组合 `4800K` 外壁窗光掠射 + `4000K` 内胆饮品暖光 + 局部裁剪面参数，严控 `foodZoneBlueBleedPct === 0.0%`）；
  - 增量更新 `profiles/prod-scene-tumbler-v01.json` 绑定新 `model_sha256`、`lod_sha256` 与 `optical_scale_levels`（新增 JS + JSON 压缩增量 `<= 3.5 KB gz`，整类 `SFX-3` 总重仍 `<= 14.0 KB gz << 30 KB gz`）。

---

## 三、 V1 跑测过闸与「通过后合入正式 A/B 融合模型」两步闭环

1. **Step 1 · V1 隔离跑测（本轮先验）**：
   - 用户先双击体验本包内置的离线预演工作台 `V1_preview_tumbler_AB_fusion_v01.html`，确认 A/B/A+B 三态融合的视觉克制度、刻度档位与剖切手感；
   - 确认后在 `gov/` 分支签发 `requests/V1/hero-r3-wave1B-tumbler-v1.approval.md`（`APPROVED_BY: user`），Antigravity 在 `ag/hero-r3-wave1B-tumbler-v1` 执行 V1 实机跑测并提交 `verify/ag/VERIFY_hero_r3_tumbler_V1.md`（含 Gate A/B/C、A/B/A+B 三态零穿模、`foodZoneBlueBleedPct === 0.0%`、F1–F5 故障退纯 A 基线、`prod_scene_choco_v01` 零漂移实证）。
2. **Step 2 · V1 通过后正式合入出 A/B 融合定型模型（`L5@v02`）**：
   - 只要 V1 实测报告 100% 达标，Gemini 签发 `V1` 验收通过 + 不可变融合定型手册 **`L5_hero_r3_wave1B_v02_AB融合手册.md`**（保留 `L5@v01` 不可变），由施工方合入主干覆盖 R2 双前缀并执行 Cloudflare Custom Purge，正式升级线上 `prod_scene_tumbler_v01` 为 A/B 双方向融合终版！
