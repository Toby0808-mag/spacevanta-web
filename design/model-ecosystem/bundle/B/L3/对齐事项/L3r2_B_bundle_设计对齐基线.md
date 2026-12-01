# L3r2_B_bundle_设计对齐基线.md（Bundle B 代 · 唯一母模型三态架构 & 双轨业务展示设计基线）

- **SERIES_ID**: 序列 B（第二代 Bundle 全生态 3D 模型 · L3r2-B）
- **PROJECT_ID**: bundle-B-L3r2-v01（打回 L3r2-A · 立项进 L3r2-B & V1 / P1 / P2）
- **APPROVAL_STATUS**: APPROVED_BY_USER（2026-12-01 · 批准按「唯一母模型三态架构 + V1 四轨跑测」执行，POSS 单列备查待 V1/P1/P2 完结后接手）
- **BUSINESS_SPEC_REF**: Drive `业务模式/业务概览对齐`（`SV-SPEC-01-v2.1` .. `SV-SPEC-04-v2.1`）
- **TARGET_DELIVERY_TREE**: `sv-models/生态业务模型/bundle/B/L5@v01/正式交付/`（协议 11 v2.0）
- **TOTAL_CAP**: `2.4%`（`10,080,000 token` / `$30.24` / `<= 16 步`；总包干含 V1 `2.52M` + P1 `3.36M` + P2 `2.10M`，严禁叠加）

---

## 一、核心架构定型：唯一母模型三态派生（Law 1 单源几何彻底收敛）

彻底终结 A 代多套半独立资产维护导致的双层烘焙穿模与白边割裂，B 代全站只打造 **一套极致单层净空实体母盒**，其余两态均由其派生：

| 形态角色 | 落位载体 | 资产与几何真源 | 能力与降级规则 |
| :--- | :--- | :--- | :--- |
| **§0 装配根（冻结）** | 全站底层挂载根 | `Bundle_MOTHER.glb`（`732 B` 显式三锚点） | 严守 `0 tris / 0 mats / 0 shadows`，`anchor_A/B/C`，顺序 `A->B->C->A`，`anchorBRotor: false` |
| **唯一实体母模型** | 独立 Bundle 页 `/{market}/pages/bundles` | **`Child_Tray_B.glb`（`LOD0` 全精雕单层净空 6 格）** | 100% 剥离内部烘焙假块与双层重叠内衬；物理净空 6 格 `80x86x28.5mm`（`safetyMargin = 2.0mm`）；45° 外倒角四角斜接闭合；共享 PBR 材质槽 `<= 12`；单文件 `<= 300MB`；全功能跨池工作台（`viewMode: "bundle_standalone"`） |
| **活跃子模型（母模型降级）** | Scene 交融页 `/{market}/pages/routines/*` & 首页核心展区 | **同一 `Child_Tray_B` 的 `LOD1` 轻量化档** + `BundleDriver` `viewMode: "scene_hybrid"` | **视觉 DNA 与单层零穿模 100% 同源不降级**；仅降网格面数/阴影开销并裁剪为「一键整套购 + 单池轻换装 + 48h 轻定制锚点高亮 + 带参无损移交母模型」，严禁另建独立子模型几何 |
| **沉睡子模型（2D 精密复刻映射图）** | 首页 84:16 深金属侧栏 / PDP / Collection | **由 `Child_Tray_B` `LOD0` 同源 4000–4200K 光棚离线批渲染的 RGBA WebP 精密复刻图** | 精密复刻五阶拉丝金属光影、闭合倒角与对应 Scene 真实预搭商品；`borderAlphaMax = 0`、边缘白边 `0.0%`、同源 `DeltaE2000 <= 2.0`；按 4 大 Scene 与热敏换季批渲染防图文不符；S0 严守 `0 WebGL · 0 GLB` |

---

## 二、商业模式双轨展示能力（对齐 `SV-SPEC-01..04-v2.1`）

### 1. 视觉叙事总锚：「实验室级严选封印（Lab-Verified Curation）」
- **暖纸（`--sv-paper #FBF7F0`）**：坦诚承载源头工坊原装实袋（1:1 轻量 `M-Proto`，`LOD2 <= 12k tris`，`bbox.min.y === 0`），绝不伪装贴牌；4000–4200K 纯暖棚 IBL 保护食饮食欲，食物区零蓝光污染。
- **五阶拉丝深金属 + 蓝色接缝（`#313540` + `#1D6BFF` 叠 `#E5FFFF`）**：代表东莞自营集货仓二次品控封印（CNAS / ISO 17025 核验 + 目标国法定英文/双语合规覆标 + 一箱包税 DDP 封箱），严守 `W/C = 2.51–2.52 >= 1.60`、`pureBlackPct = 0.00%`、`D-09: Trust -> Motivate -> Remember`。

### 2. 双轨视图契约（`BundleDriver` 唯一驱动，零平行驱动）
- **能力 A · Scene x Bundle 交融（`viewMode: "scene_hybrid"`）**：
  - 承接 4 大主力冷流交融 Scene：`Scene 01` 30cm 极窄咖啡角（5 件）、`Scene 02` 14 天零决策晨间箱（5 件）、`Scene 03` 反甜腻咸口高纤盒（6 件满箱）、`Scene 04` 居家冰抹茶与仪式礼盒（5 件）。
  - 高亮标出 **1 件东莞仓 48h 激光轻定制锚点**（`P5-05` 刻名陶瓷内胆杯 / `P5-01` 刻字手摇磨 / `P5-04` 硅藻土垫），联动 F2 引导去 Cart 页默认勾选 `Ship Together` 合发（`checkout*` 零触碰）。
  - **第 6 格动态增益槽（Bonus / Upgrade Bay）**：5 件 Scene 态下，第 6 格不留死白空洞，以暖纸虚线金属框呈现「`+$0 Privilege` 随箱新品试吃槽（0 边际运费）」或「加第 6 件解锁 `10%` 满箱礼遇 + 美区折前满 `$130` 免空运」引导态。
- **能力 B · 独立 Bundle（`viewMode: "bundle_standalone"`）**：
  - 承接 **5 大 Pool x 9 = 45 SKU** 零压货共享池，支持 6 格双向拖拽、拖出至 `Don't want it` 投放区移除、`crossPoolLimit = 2` 跨池混搭及 `3件5% / 4–5件8% / 6件10%` Routine Saving。
  - 集成信任增强微件：`Nut-Free / Caffeine-Free / 0g Added Sugar / 100% Vegan` 饮食筛选胶囊、`What Arrives at Your Door` 零偏移双态透视抽屉（左原厂实袋 / 右东莞仓合规覆标）、G-0 只读质检定心条（`llmCallsCount === 0`，播报 `CNAS L2215` / `PONY GI=28` 等）与常驻 `EcosystemSlot`（`Space Express · One DDP Parcel`）。
  - 适配热敏换季（5–9 月高温季黑巧自动平替为坚果脆）与分市场上线节奏（英站 `/en-gb/` 首推 `£45` 免空运、`<= £135` 免税；美站 `/en-us/` `$55` 免海运 / `$130` 免空运 + Air Co-Pay；加站 `/en-ca/` 首月仅开放 `Pool 4+5` 器物与轻定制）。

---

## 三、V1 四轨放开跑测与连接配置矩阵

- **V1 四轨跑测（隔离于 `u-runs/ag/VP/V1/bundle-B-L3r2-v1/_trial/`，封顶 `2.52M`）**：并行验证 `V1-T1`（2D 精密复刻视角与 84:16 侧栏蓝缝权重）、`V1-T2`（活跃子 `LOD1` 降级阴影方案与 375px 帧率）、`V1-T3`（第 6 格动态增益槽与 48h 轻定制微标）、`V1-T4`（饮食筛选胶囊与 `What Arrives` 双态抽屉密度），输出实测量化表由用户择优收敛。
- **连接登记（对齐协议 12 §5 `links/LINKS.md`）**：
  - `LINKED`：`bundle` / `bundle-worker-data`（`GET /bundle/pool`、`/offer`、`/featured`、`/set`、`scene/items`，`>3000ms` 硬超时静默降级 V-P5）、`shipping-intelligence`（Trust 50 与 Air Co-Pay）、`market-festival`（E2 季节与 `?sv_season=off`）、`mto-status`（轻定制/Heavy-MTO 状态入口）、`models-base`（R2 `sv-models` `https://assets.spacevanta.com/sv-model/assets/bundle/`，禁 `r2.dev`）。
  - `DEFERRED`：`bundle-pg-routines`（`/{market}/pages/routines/*`）、`bundle-pg-lab-reports`（`/{market}/pages/quality-lab-reports`）、`bundle-pg-privilege-bonus`、`bundle-wk-ext-fields`（若扩展 Worker 字段须先走 `requests/BACKEND/`，未开放前由前端 JSON + `MODEL_MANIFEST.json` 无缝承接）。
