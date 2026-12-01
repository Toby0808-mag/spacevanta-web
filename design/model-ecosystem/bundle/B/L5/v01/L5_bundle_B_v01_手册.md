# L5_bundle_B_v01_手册.md（序列 B · Bundle 全生态工程施工对齐手稿 · L5@v01 · 唯一母模型三态架构 & 四轨优胜定型版）

**身份声明（SpaceVanta 总协议 v3.0 · Gemini 设计协议 v3.0 · 模型与智能模型设计协议 v2.0 · 变体与精细度协议 v1.0 · 交付与对接协议 v2.0 · 模型资产与全局驱动层协议 v1.0 · 路径配置协议 v1.0 · 业务概览对齐 `SV-SPEC-01..04-v2.1`）**：
本文件为 **序列 B（Series B · 第二代 Bundle 全生态 3D 模型：`Bundle_MOTHER` 装配根 + 唯一实体母模型 `Child_Tray_B` + 降级活跃子模型 + 2D 精密复刻沉睡图）** 在打回 `L3r2-A`、完成 `bundle-B-L3r2-v01`（`P1 / V1 四轨 / P2` 沙箱跑测）并获用户 **2026-12-01 正式确认采用 B 代四轨优胜组合** 后的最新唯一施工与转正交付依据。唯一工程施工总方 **Antigravity**（算力不足经 `TRACK` `STATUS: HANDOVER` 接管时 **Cursor**）必须严格照本手稿执行；PR、VERIFY 与 `FINAL.md` 必须锚定 **`L5@v01`（序列 B）**。

**不可变版本规则**：序列 A 历史目录 `L5/v01/`、`L5/v02/`、`L5/v03/` 永久封存保留、永不删除、永不就地修改；本序列 B **`L5@v01`** 落盘后同样永久不可变，后续任何变更须走新申请或变更单并新增序列 B `L5@v02`。

---

## 1. 范围、版本、四轨优胜锁定与三端固定树路径

- **手稿版本与资产序列**：序列 B **`L5@v01`**（2026-12-01 签发）· 基准代号 **`L3r2-B`** · 项目编号 `bundle-B-L3r2-v01`（总包干 `2.4% / 10,080,000 token / <= 16 步`，已批 `+0.4%` 超 Standard 豁免，严禁叠加计费）。
- **已锁定的 V1 四轨优胜组合（2026-12-01 用户拍板采用）**：
  1. **V1-T1（Cold 2D 精密复刻视角 & 84:16 侧栏蓝缝）**：采用 **`T1-A`**（3/4 微俯等轴测 1:1 锁齐 Hot `S3` 机位 + 84:16 侧栏蓝缝 `beta = 0.32`，实测同源 `CIEDE2000 = 0.05 <= 2.0`、`borderAlphaMax = 0`、白边 `0.0%`、升维零视角跳变；淘汰 `T1-B`）。
  2. **V1-T2（活跃子模型 `LOD1` 降级阴影档）**：采用 **响应式分层**——Desktop `>= 768px` 用 **`T2-A`**（`Child_Tray_B_lod1.glb` + `512x512` 轻量 PCF 软阴影，保留 45° 亮钢斜接立体层次）；Mobile `< 768px` 自动切换 **`T2-B`**（`Child_Tray_B_lod1.glb` + 暖纸烘焙接触底影，`shadowMap = false`，实测省 `44.3%` Draw Calls 与 `48.1%` 三角渲染量）。
  3. **V1-T3（5 件 Scene 下第 6 格动态增益槽）**：采用 **主态 `T3-A` + 交互/市场轻联动 `T3-B`**——5 件主力 Scene 默认呈现 `T3-A`（暖纸虚线金属框 + `+$0 Privilege` 随箱试吃位，`$0` 边际运费）；当用户悬停/点击第 6 格或拖入第 6 件正装品时，原地切换提示 `T3-B`（满 6 格解锁 `10%` Routine Saving；仅美区由 `worker/shipping` 动态注入免空运门槛提示，英/加区自动隐藏美区阈值）。
  4. **V1-T4（`What Arrives at Your Door` 双态覆标抽屉排版密度）**：采用 **响应式组合**——Desktop `>= 768px` 用 **`T4-A`**（左右双栏实袋 vs 东莞仓合规覆标对照），Mobile `<= 767px` 自动切换 **`T4-B`**（纵向紧凑叠排，`scrollWidth = 375px` 零横滚、`CLS = 0.000 px`、`llmCallsCount === 0`）。
- **三端固定交付树路径（对齐 `11_交付协议_三端_v2.0.md` §2）**：
  - 模型侧主节点：`sv-models/生态业务模型/bundle/B/L5@v01/正式交付/`（对应对齐事项落于 `sv-models/生态业务模型/bundle/B/L5@v01/对齐事项/` 与 `L4/对齐事项/`）。
  - 既有专属驱动与主题关联路径：保留 `web/public/sv-bundle/` 固定不动（全站通用驱动归 `web/public/sv-driver/`），Bundle 相关区块位于 `web/sections/bundle-mother/`、`web/sections/bundle-child-hot/`、`web/sections/bundle-child-cold/`、`web/sections/bundle-statement/`（对齐 `13_路径配置协议_v1.0.md`）。
- **业务双轨定位（对齐 `SV-SPEC-01..04-v2.1`）**：
  - **Scene × Bundle 交融展示（`viewMode: "scene_hybrid"`）**：落位 `/{market}/pages/routines/*` 与首页 84:16 融合展区，承接 4 大冷流主力 Scene（`Scene 01` 30cm 极窄咖啡角 5 件、`Scene 02` 14 天零决策晨间箱 5 件、`Scene 03` 反甜腻咸口高纤盒 6 件满箱、`Scene 04` 居家冰抹茶仪式礼盒 5 件）及 5–9 月高温季热敏自动换品（`P3-03` 黑巧自动切为 `P3-06` 低温慢烘腰果）；`P3-01 低 GI 抹茶坚果脆` 保留于 Pool 3 共享池自选与试吃，不作 Scene 主推。
  - **独立 Bundle 展示（`viewMode: "bundle_standalone"`）**：落位 `/{market}/pages/bundles`，承接 **5 大 Pool × 9 款 = 45 SKU** 零压货共享池、6 格单层零穿模编排、跨池微调（`crossPoolLimit = 2`）、饮食筛选胶囊、`What Arrives at Your Door` 双态覆标抽屉与 G-0 只读质检编号条。
- **市场、币种、语言与品牌词红线（对齐 `10_全局协议_v2.0.md`）**：
  - 全站默认市场锁定 **`hk`**（`en-hk` / HKD），全流内容、文案与后台 Schema（`en.schema.json`）统一对齐 **English**。
  - 严格由 URL 市场前缀 `/{market}/`（`en-gb` / `en-us` / `en-ca` / `en-hk` 等）与 `sv_ship_to` 驱动，严禁从 `Accept-Language` 猜市场，严禁写死 `/en-us/` 路径或任何交易数值；前台仅展示并支付送达市场本地币种（Stripe 不支持币种禁上线、禁他币替代）；加拿大站首月按配置仅开放 `Pool 4 + Pool 5` 纯器物与轻定制。
  - 所有 `SpaceVanta`、`Space Vanta`、`Bundle`、`MTO`、`Scene`（及已确认对外名）一律包裹 `translate="no" class="notranslate"`。

---

## 2. 页面/组件树、唯一母模型三态派生与纯 `.glb` 驱动规范

### 2.1 唯一母模型三态派生总表（Law 1 单源几何彻底收敛）

| 形态角色 | 落位载体 | 几何与资产真源 | 权限与降级边界 |
| :--- | :--- | :--- | :--- |
| **§0 冻结装配根** | 全站底层挂载根 | **`Bundle_MOTHER.glb`（`732 B` 显式三锚点正式版，SHA-256 `d891b578c0bb...`）** | 严格 `0 tris / 0 mats / 0 shadows`，显式导出 `["Bundle_MOTHER", "anchor_A", "anchor_B", "anchor_C"]`，顺序 `A->B->C->A`，`anchorBRotor: false`（**转正必修 #1：严禁使用旧 `428 B` 隐式版**） |
| **唯一实体母模型** | 独立 Bundle 页 `/bundles` | **`Child_Tray_B.glb`（`LOD0` · `1,100 tris` / `102,008 B`）** | 单层净空物理 6 格（`80.0 × 86.0 × 28.5 mm`，`safetyMargin = 2.0 mm`，`bakedDummyMeshes = 0`）；真 45° 水密斜接外倒角（`nonManifoldHalfEdges = 0`）；`12` 槽共享 PBR；全功能跨池工作台（`bundle_standalone`） |
| **活跃子模型（母模型降级）** | Scene 交融页 `/routines/*` · 首页热区 | **同一资产降级档 `Child_Tray_B_lod1.glb`（`1,004 tris` / `95,464 B`）** + `BundleDriver` `viewMode: "scene_hybrid"` | 严禁新建第二套子模型几何；不降材质 DNA 与单层零穿模标准；采用 V1-T2 响应式阴影（Desktop `>=768px` `T2-A` 512px PCF 软阴影，Mobile `<768px` `T2-B` 烘焙接触底影）；锁定单池微调 + 一键 `Take This Set` + 48h 轻定制锚点高亮 + 带参无损跳母页 |
| **沉睡子模型（2D 精密复刻图）** | 首页 84:16 侧栏 / PDP / Collection | **由 `Child_Tray_B.glb`（`LOD0`）同源 4000–4200K 光棚离线批渲染的 `T1-A` 3/4 微俯等轴测 RGBA WebP** | 覆盖 4 大主力 Scene + 高温季换品共 5 组同源复刻图（`34.2–35.9 KB`）；`borderAlphaMax = 0`、白边 `0.0%`、`DeltaE2000 = 0.05 <= 2.0`；`S0` 严守 `0 WebGL · 0 GLB` |

### 2.2 双轨视图组件树与前端代码纯净度（转正必修 #4）

- **唯一全局驱动**：保留 `web/public/sv-bundle/BundleDriver.js` 固定路径，新增 `viewMode: "scene_hybrid" | "bundle_standalone"` 路由开关与响应式阴影档位选择器（`>=768px -> T2-A`, `<768px -> T2-B`）；彻底杜绝 `bundle-geometry.js` 或第二套平行驱动。
- **沙箱演练代码禁止直搬进生产（转正必修 #4）**：沙箱 `bundle_b_trial_stage.js` 中的 `innerHTML` 模板拼接与 `mock_worker_payloads.json` 中的写死金额（`$55` / `$130` / `£45` / `+$4.90–$8.90`）严禁进入生产代码。生产 Shopline OS 3.0 Sline 区块与 `web/public/sv-bundle/` 必须：
  1. 全部采用同步 SSR DOM 骨架 + `element.textContent` 安全写入（零 `innerHTML` 拼接）；
  2. 全部价格、包邮门槛、Air Co-Pay 差价、时效与折扣比例 100% 改为 `{{PLACEHOLDER}}` 由 Worker 实时注入（缺数据整条 `hidden`，零 `· ·` 残缺分隔符）；
  3. 采用 Shopline OS 3.0 双引号 Sline 语法与 `{{#schema}}`（零 Liquid `| default:` 过滤器），所有 `[data-action] *` 强制 `pointer-events: none` 保证 100% 点击响应率。

---

## 3. 令牌、DNA 强度档与「实验室级严选封印」配色体系（PALETTE v1.2.1 · 零裸色值）

- **核心视觉叙事锚点（`SV-SPEC-01-v2.1`）**：
  - **暖纸（`var(--svd-paper)` / `var(--sv-paper)`）**：坦诚承载源头工坊原装实袋（1:1 轻量 `M-Proto`），4000–4200K 五面柔光箱 `PMREMGenerator` 纯暖棚 IBL，**食物区零蓝光污染**，`pureBlackPct = 0.00%`。
  - **五阶拉丝深金属 + 蓝色接缝（`var(--svd-gunmetal)` + `var(--svd-seam)` 叠锁死 `var(--svd-seam-aura)`）**：代表东莞自营集货仓二次品控封印（CNAS / ISO 17025 核验 + 英文/双语合规覆标 + 一箱 DDP 封箱），合成对比度 `>= 11.72:1`（AAA）。
  - **检定合格印记底色**：复用已验鼠尾草暖绿 `var(--svd-sage-tint)` / `var(--sv-sage-tint)`（仅于令牌定义文件解析，组件内零裸 hex）承载 G-0 质检定心条与 `Ship Together` 轻提示。
- **授权 DNA 档位与四数红线**：
  - **母模型 & 活跃子模型（`bundle_mto` 档）**：`alpha = 15%–16%`（上限 `<= 35%`），`beta = 0.40`（`T1-A` 84:16 侧栏收敛至 `0.32`），`gamma = 0.35`，`delta = 0`，完整舞台帧暖冷比 `W/C = 2.51–2.52 >= 1.60`，冷相光晕面积 `<= 2.0%`（上限 `<= 8%`）。
  - **12 槽共享 PBR 材质标准**：`Child_Tray_B.glb`（`LOD0 / LOD1 / LOD2`）总材质槽严格锁定 `12 <= 12`（五阶拉丝金属 + 双阶暖纸 + 亮银折纸 SV + 接缝双槽 + 轻定制/增益微标），严守 `metalRampGuard`（亮银倒角与 `seam-aura` 2px 内零相邻像素）。
  - **Cold 2D 精密复刻防白晕工艺**：离线渲染透明通道必须使用深金属清除底色 + `0.0` Alpha（防预乘白边），四周边框 `borderAlphaMax = 0`，边缘近白像素占比 = `0.0%`。

---

## 4. 状态机、P2 临界阻尼动效与 3 秒静默降级链

- **完整状态机**：沿用 Mother 9 态 + Child/Promote 12 态（含 `S0_COLD_IDLE -> S1_PROMOTE_ARM (<=80ms) -> S2_CROSSFADE (240ms) -> S3_HOT_LIVE_PREVIEW -> S4_DEMOTE (120ms, Esc 精准归焦原触发卡) -> S5_COLD_PARK (60s dispose(), 几何计数回归基线 +-2)`），无死胡同、每步可退、连点 3 次幂等防重。
- **P2 动效精细度冻结参数（不改动效框架）**：
  - 4 条 C1 触发型内置轨（不循环、零发光粒子）：`clip_lid_toggle`（`0° <-> 12° <-> 72°` 临界阻尼 `zeta = 1.0`、`omega = 8.5`，`overshootDeg = 0.000°`）、`clip_slot_add`（`280ms`，入槽轻落 + `1.4mm` 微回弹，最低点严格 `y >= 0.0000mm` 零穿底）、`clip_slot_swap`（`320ms`，错峰零穿模，`y >= 0.0000mm`）、`clip_slot_remove`（`220ms`，拖出至 `Don't want it` 平滑抬升退场）。
  - **闭盖防穿模强联动**：盒盖处于 `0°` 或 `12°` 时触发任意入槽/替换/移除或 `HS_BAY_GRID`，强制先执行临界阻尼开盖至 `72°` 再操作。
  - **无障碍熔断**：`prefers-reduced-motion: reduce` 与 `?sv_motion=off` 下全部开合、入槽与升维叠化强制 `0ms` 直切定格。
- **六级降级链（`L0 -> L5`）与六大总闸**：
  - Worker 请求或 `.glb` 加载遭遇 `404 / 损坏 / 503 / >300MB / >3000ms` 超时，一律在 `<= 3000ms` 中止并静默回退 `L1_VP5` 本地 `T1-A` 2D 精密复刻海报 + `View Full Poster`（零白屏、零转圈、零控制台报错）。
  - 六大总闸全生效：`?sv_kv=off` · `?sv_season=off` · `?sv_3d=off` · `?sv_motion=off` · `?sv_agent=off` · `?sv_mock=1`（生产剥离）。

---

## 5. 数据契约、双轨连接台账与交易禁区（对齐 `contracts/ENDPOINTS.md` & 协议 12 §5）

- **真实只读链路（`links/LINKS.md` 必过 `scripts/links_check.py`）**：
  - `LINKED`：`bundle` / `bundle-worker-data`（经 `SpaceVanta.api.get('bundle', ...)` 只读调用 `GET /bundle/pool`、`/offer`、`/featured`、`/set`、`scene/items` 驱动 45 SKU 与 4 大 Scene）、`shipping-intelligence`（注入 Trust 50 口岸通关护照、`Space Express · One DDP Parcel` 与美区 Air Co-Pay 提示）、`market-festival`（E2 季节接缝与 `?sv_season=off`）、`mto-status`（48h 轻定制与 Heavy-MTO 状态入口）、`models-base`（R2 `sv-models` `https://assets.spacevanta.com/`）。
  - `DEFERRED`：`bundle-pg-routines`（`/{market}/pages/routines/*`）、`bundle-pg-lab-reports`（`/{market}/pages/quality-lab-reports`）、`bundle-pg-privilege-bonus`、`bundle-wk-ext-fields`（后续若需在 `workers/bundle/` 新增 `labReportId` / `dietTags` / `engraveEligible` / `seasonSwapSku` / `glbKey` 字段，须先走 `requests/BACKEND/` 经用户批准；开放前由前端配置 JSON + `MODEL_MANIFEST.json` 无缝承接）。
- **交易与源数据禁区**：全仓写死交易数值 = `0`；`checkout*`、`protected-data.json`、现有 `shipping details` 与未批准 `workers/` 绝对零触碰；严守 KV 五禁（价格/库存/运费/幂等键/订单绝不进 KV）；48h 轻定制触发 `MixedMtoHintF2` 仅引导至 Cart 页默认勾选 `Ship Together` 合发。

---

## 6. ASSET_MAP、24 款 1:1 轻量 M-Proto 清单规范与 P1 热点契约

### 6.1 序列 B 核心模型与 `MODEL_MANIFEST.json` 硬规范（转正必修 #1 & #3）

每个模型目录必配完整 `MODEL_MANIFEST.json`，强制包含 `protocol`、`models_base: "https://assets.spacevanta.com/"` 及每条模型的 `file`、`id`、`r_tier`、`store: "R2"`、`key`、`sha256`、`bytes`、`in_repo: true`（**转正必修 #3：24 款 `M-Proto` 必须补齐 `in_repo` 与 `models_base` 字段并通过 `scripts/model_gate.py`**；严禁 `r2.dev`；切换期兼容保留旧 `m/bundle/` 键不断链）：

| 资产 ID | 正式 R2 键前缀（`sv-models` 桶） | 几何与材质预算 | 热点与动效归属 |
| :--- | :--- | :--- | :--- |
| **`Bundle_MOTHER.glb`** | `sv-model/assets/bundle/Bundle_MOTHER.glb` | **`732 B` 显式三锚点正式版**（`0 tris / 0 mats / 0 shadows`，`anchor_A/B/C`） | 不可见装配根 |
| **`Child_Tray_B.glb`（`lod0`）** | `sv-model/assets/bundle/B/lod0/Child_Tray_B.glb` | `1,100 tris`（`102,008 B <= 300MB`），`bakedDummyMeshes = 0`，`12` 槽共享 PBR，45° 水密闭合 | `HS_BAY_GRID`（`bay_1..6`）+ `HS_SV_CREST` + 4 条 C1 轨 |
| **`Child_Tray_B_lod1.glb`** | `sv-model/assets/bundle/B/lod1/Child_Tray_B_lod1.glb` | `1,004 tris`（`95,464 B`），活跃子模型唯一降级几何源，水密闭合，`12` 槽 | 复用 `HS_BAY_GRID` + `HS_SV_CREST`（`scene_hybrid` 裁剪权限） |
| **`Child_Tray_B_lod2.glb`** | `sv-model/assets/bundle/B/lod2/Child_Tray_B_lod2.glb` | `932 tris`（`91,176 B`），弱网/远距降级档，水密闭合，`12` 槽 | 轻量静态/基础交互 |
| **24 款 1:1 轻量 `M-Proto`（`LOD2`）** | `sv-model/product/<sku>/SV_MPROTO_<SKU>_lod2.glb`（兼容 `sv-model/assets/bundle/B/mproto/` 过渡映射） | 单件 `44–192 tris <= 12k tris`（`4.9–15.3 KB`），`bbox.min.y === 0.0000m`，自动适配 `80×86×28.5mm` 净空槽，360° 144 帧 0 穿模 | 随 `bay_1..6` 挂载、饮食筛选高亮、48h 轻定制微标与 G-0 只读质检播报 |
| **5 张 `T1-A` Cold 2D 精密复刻图** | 仓库 `assets/3d/ecosystem/ag/SV_CHILD_COLD_B/` + `web/public/bundle-child-cold/` | `SV_COLD_B_T1A_isometric_3q_scene_01..04.webp` + `scene_seasonal_warm.webp`（`34.2–35.9 KB`，RGBA 无白边，`DeltaE = 0.05`） | `S0` `0 WebGL · 0 GLB`，点图无跳变升维至 `S3` |

### 6.2 P1 热点与只读信任联动契约（不新增热点体系）

- 严格冻结 2 组核心热点 `["HS_BAY_GRID", "HS_SV_CREST"]`；`bay_1..bay_6` 挂 `88.0 × 94.0 mm`（每侧 `+4mm`）射线碰撞体，双端屏幕投影强制 `>= 44px × 44px`（375px 实测最小 `61.5px`）。
- 完整支持任意槽位拖出至 `Don't want it` 投放区触发 `clip_slot_remove`，以及 `3×2` 方向键环绕、`Home`、`End`、`Esc` 归焦。
- 点击槽位以 `CLS = 0.000 px` 原地联动 **`What Arrives at Your Door` 双态覆标抽屉（Desktop `T4-A` 双栏 / Mobile `T4-B` 纵向紧凑）** 与 **G-0 只读质检定心条（`llmCallsCount === 0`，登记入 `design/smart-model/SMART_MODEL_REGISTRY.md`）**。

---

## 7. FLOWCONTRACT（固定八节摘要）

完整继承序列 A `L5@v03` §7 八节闭环并叠加序列 B 专属流转：
1. **入口**：`/{market}/pages/bundles`（`bundle_standalone`）、`/{market}/pages/routines/*`（`scene_hybrid`）、首页 84:16 融合侧栏（`T1-A` Cold 2D）。
2. **前置**：URL 市场前缀解析 + `BundleDriver` 单例初始化 + `T2-A/T2-B` 与 `T4-A/T4-B` 断点判定完成；首屏 DOM 同步挂载永不阻塞。
3. **主流程**：首页 84:16 侧栏 `T1-A` 2D 精密复刻图 → 点击无跳变升维（`DeltaE = 0.05`）或直入 `/routines/*` `LOD1` 活跃子模型 → 检视 48h 轻定制锚点与第 6 格 `T3-A` 试吃位 / `T3-B` 满箱升级提示 → 一键 `Take This Set` 或带参零重置移交 `/bundles` `LOD0` 母工作台跨池微调并幂等加购。
4. **分支**：严守 `D-09: Trust -> Motivate -> Remember`；饮食胶囊筛选提示单格平替；含 48h 轻定制锚点触发 F2 `Ship Together` 轻提示；5–9 月高温季自动切换热敏安全组合；加拿大站首月仅呈现 `Pool 4 + Pool 5`。
5. **失败 / 降级 / 退出 / 遥测**：`>3000ms` 超时直退 `V-P5` 本地海报；`Esc` 归焦原卡、`60s` 显式 `dispose()` 几何增量 `= 0`；遥测仅采非 PII 性能与交互事件（`geoSource: "pure_glb_thin_shell"`、`viewMode`、`shadowProfile`、`llmCallsCount: 0`）。

---

## 8. B 代 `L5@v01` 转正与终审验收清单（4 项转正必修闸门 + 协议 11 v2.0 先清后交）

施工方在转正分支完成收口后，必须将以下 4 项必修闭环证据写入 `verify/ag/VERIFY_bundle_B.md` 并提审 **工程终态 `L4_RESULT: PASS`**，获批后方可清理全部 `_trial/` 并签发 `FINAL.md`：

1. **必修 #1 · 母模型对齐**：替换正式目录中的 `Bundle_MOTHER.glb` 为 `732 B` 显式三锚点版本（SHA-256 `d891b578c0bb4dabc382aab979114416700fb8646ee41f245709e7cd7caf24c9`），`asset.json` 与 `MODEL_MANIFEST.json` 100% 对齐。
2. **必修 #2 · 真实官方三层技术闸 A / B / C**：
   - **Gate A**：仓库原版 `python3 scripts/model_gate.py check <base> HEAD` 对全量 `28` 个 `.glb` 与 `MODEL_MANIFEST.json` 返回 `OK: model-gate passed (EXIT=0)`；
   - **Gate B**：官方 Khronos `glTF-Validator` 对 `28 / 28` 个 `.glb` 返回 **`0 Errors / 0 Warnings`**（保留水密二流形验证记录）；
   - **Gate C**：真实 `three.js GLTFLoader` + 真实 `react-three-fiber / drei useGLTF` 双引擎加载 `28 / 28` 通过，并实测 `404` / 损坏文件 / `503` / `>3000ms` 超时 4 类异常 100% 静默回退 `T1-A` 本地海报、零白屏、零页面异常。
3. **必修 #3 · 清单与键前缀合规**：补齐 24 款 `M-Proto` `MODEL_MANIFEST.json` 的 `models_base` 与 `in_repo: true` 字段，全量键名走 `https://assets.spacevanta.com/sv-model/...`（禁 `r2.dev`、禁 `_trial/` 临时键），与 `SHA256SUMS.txt` 逐字节一致。
4. **必修 #4 · 生产前端纯净度与四轨固化**：全量清除生产路径中的 `innerHTML` 拼接与硬编码交易金额（全改 `textContent` + Worker `{{PLACEHOLDER}}`），固化 `T1-A` + `T2-A/B` 响应式 + `T3-A/T3-B` 联动 + `T4-A/B` 响应式，`STRICT_HEX=1 scripts/check_gates.sh` 与 `scripts/links_check.py` 全绿；删除全部 `_trial/`、落选变体（`T1-B` 5 张图等）与临时沙箱脚本（永久保留序列 A `L5@v01..v03` 与本序列 B `L5@v01`），签发含 `TREE_PATH: sv-models/生态业务模型/bundle/B/L5@v01/正式交付/` 的 `FINAL.md` 并过 `scripts/delivery_final.py check`，执行三端一致交付。

---

## 9. 禁止项、POSS 隔离边界与变更规则

- **绝对禁止项**：严禁触碰 `checkout*`、`protected-data.json`、现有 `shipping details` 与未获批 `workers/`；严禁恢复双层烘焙假块或新建平行活跃子模型几何；严禁使用 `r2.dev` 或违背 KV 五禁；严禁任何 LLM 实时工具调用或化身；严禁就地修改序列 A `L5@v01..v03` 或本序列 B `L5@v01`。
- **POSS 严格隔离（`08_可能性请求协议_v1.0.md`）**：`requests/POSS/poss-bundle-nextgen-v01.draft.md` 继续保持 `STANDBY_AFTER_B_VP_COMPLETE`，严禁按 V1 变体偷跑；待本 `L5@v01` 完成工程终审 `L4_RESULT: PASS`、三端交付上线并取得英美冷流首轮数据后，再单选 1 个方向（优先推荐方向 3 耗材补货盘或方向 2 AR 30cm 验尺）走正式 POSS 立项与独立 `L1 -> L5`。
