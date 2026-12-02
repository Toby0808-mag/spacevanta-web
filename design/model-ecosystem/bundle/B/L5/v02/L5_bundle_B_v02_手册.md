# L5_bundle_B_v02_手册.md（序列 B · Bundle 生态业务模型签发手稿、施工内容与总架构 · L5@v02）

- **签发日期**：2026-12-02
- **治理与协议锚点**：对齐 SpaceVanta 总协议 `00 v3.0`、设计协议 `01 v3.0 / 02 v2.0 / 03 v2.0 (SFX-3)`、变体与精细度协议 `06 v1.0`、全局协议 `10 v2.0`、三端交付协议 `11 v2.0`、模型与全局驱动层协议 `12 v1.0`、路径配置协议 `13 v1.0`、配额纪律协议 `15 v5.0`、分级与资源工具协议 `17 v1.0` 及业务规范 `SV-SPEC-01..04-v2.1`。
- **不可变版本红线**：序列 A `L5@v01..v03` 与序列 B `L5@v01` 原地永久封存、严禁就地修改或删除；本轮批准的原要求收口与五项增量升级统一落盘至 **`sv-models/生态业务模型/bundle/B/V1/L5@v02/正式交付/`**（协同网页侧 `sv-theme/bundle-workspace` 与软特效侧 `public/sv-driver/fx/`）。
- **执行角色与分支权限**：唯一工程施工总方 **Antigravity**（算力不足且 `TRACK` 写明 `STATUS: HANDOVER` 时由 **Cursor** 在 `SCOPE` 内接管）；L3/L4/L5 受保护设计件仅限经用户转交由 `design/` 分支落盘；开跑 `V1 / P1 / P2`（及超 Standard 时的 `PROJECT` 立项）须由用户在 `gov/` 分支落 `.approval.md` 后方可执行。

---

## 一、 全局与双模架构总览（Catalog 货源解耦 × 单引擎双模驱动 × SFX-3 物理分离）

### 1.1 三层数据与驱动解耦拓扑

```text
[唯一货盘真源层 · Catalog SSOT]
  workers/catalog (当前 L-B DEFERRED，待后续独立立项发行)
        │ (未发行过渡期：由前端专开隔离区 1:1 模拟同构只读契约)
        ▼
  web/public/sv-driver/catalog-adapter/ (本轮新建专开过渡区)
  ├─ CatalogFeedAdapter.js   -> 暴露 SpaceVanta.catalog.query({ eligible, market, season })
  ├─ catalog-bundle-seed.v1.json -> 托管洗盘后 45 SKU 标签/准入/忌口/质检单号/轻改标识/GLB 键
  └─ schema.v1.json          -> 锁死字段契约（未来切真实 catalog Worker 仅改 1 行 endpoint）
        │
        ├───────────────────────────────┐
        ▼                               ▼
[纯机制计算层 · Bundle Rules Only]   [单文件 3D 舞台与特效驱动层 · Global Driver]
  workers/bundle (L-A LINKED)         web/public/sv-driver/sv-glb-stage.bundle.js (S0 首屏 0KB 3D)
  - 不再固定死商品池                   + web/public/sv-bundle/BundleDriver.js (跨页草稿总线)
  - 仅校验 6 槽合法性与 crossPool<=2   + web/public/sv-driver/fx/model/profiles/bundle-tray-b.json
  - 仅计算 5%(3件)/8%(4-5件)/10%(6件)   (SFX-3 外置光效/热点说明/C1·C2 过渡，绑 model_sha256)
  - 判定 MixedMtoHintF2 & $0 试吃资格
        │                               │
        └───────────────┬───────────────┘
                        ▼
        ┌───────────────┴───────────────┐
        ▼                               ▼
[模态 A: scene_hybrid 交融态]       [模态 B: bundle_standalone 独立策展工作台]
  落位: /{market}/pages/routines/*    落位: /{market}/pages/bundles
  几何: S0 T1-A 2D -> S3 LOD1 降级源  几何: Child_Tray_B.glb (LOD0 · 1,100 tris)
  定位: T3-T5 冷流破冰 / 一键整套      定位: 无网格策展台面 / 45 SKU 全开 / 磁吸选箱
```

### 1.2 唯一母模型三态派生标准（严守 Law 1 单源几何）

| 形态层级 | 落位载体 | R2 / 仓库权威资产（基准域 `https://assets.spacevanta.com/`） | 几何、材质与阴影边界 |
| :--- | :--- | :--- | :--- |
| **§0 冻结装配根** | 全站底层挂载根 | `sv-model/assets/bundle/Bundle_MOTHER.glb`（`732 B` 显式三锚点正式版，SHA-256 `d891b578c0bb...`） | `0 tris / 0 mats / 0 shadows`，显式节点 `["Bundle_MOTHER","anchor_A","anchor_B","anchor_C"]`，严禁残留旧 `428 B` 版 |
| **唯一实体母模型 (`LOD0`)** | `/pages/bundles` (`bundle_standalone`) | `sv-model/assets/bundle/B/lod0/Child_Tray_B.glb`（`1,100 tris` / `102,008 B`） | 单层净空物理 6 格（`80.0 × 86.0 × 28.5 mm`，`safetyMargin = 2.0 mm`，`bakedDummyMeshes = 0`），45° 水密斜接，12 槽共享 PBR |
| **活跃子模型 (`LOD1` 同源降级)** | `/pages/routines/*` & 首页融合热区 (`scene_hybrid`) | `sv-model/assets/bundle/B/lod1/Child_Tray_B_lod1.glb`（`1,004 tris` / `95,464 B`） | 禁建第二套平行子模型几何；响应式阴影：Desktop `>=768px` 用 `T2-A`（512px PCF 软影），Mobile `<768px` 用 `T2-B`（暖纸烘焙接触底影，`shadowMap=false`） |
| **弱网远距档 (`LOD2`)** | 低算力设备 `P-C` 降级 | `sv-model/assets/bundle/B/lod2/Child_Tray_B_lod2.glb`（`932 tris` / `91,176 B`） | 水密闭合，关闭高开销动态光影 |
| **沉睡子模型 (`T1-A` Cold 2D)** | 首页 84:16 侧栏 / PDP / Collection 首屏 `S0` | `SV_COLD_B_T1A_isometric_3q_scene_01..04.webp` + `scene_seasonal_warm.webp` | `LOD0` 同源 4000–4200K 光棚离线渲染，3/4 微俯等轴测锁齐 `S3` 机位（`DeltaE <= 2.0`，`borderAlphaMax = 0` 零白边），`S0` 严守 `0 WebGL · 0 GLB` |
| **45 SKU 轻量槽位子件 (`M-Proto`)** | 盒内 `bay_1..bay_6` 动态挂载 | `sv-model/product/<sku>/SV_MPROTO_<SKU>_lod2.glb` + 俯视静帧卡 `Cold P2` WebP | 单件 `LOD2 <= 12k tris`、`bbox.min.y === 0.0000m`、360° 零穿模；`1=A` 原袋真实物性还原，英文说明与合规标交宿主 DOM 与抽屉承载 |

---

## 二、 工程施工六大核心模块与验收硬指标

### 模块 0：序列 B `L5@v01` 临门四项转正必修清零（前置必结闸）
1. **母根对齐**：正式路径替换为 `732 B` 显式三锚点 `Bundle_MOTHER.glb`，`asset.json` 与 `MODEL_MANIFEST.json` 校验哈希完全一致。
2. **三层技术闸全过（`T01 / T02 / T03`）**：
   - Gate A：`python3 scripts/model_gate.py check <base> HEAD` 返回 `EXIT=0`；
   - Gate B：Khronos `glTF-Validator` 全量 `.glb` `0 Errors / 0 Warnings`；
   - Gate C：`three.js GLTFLoader` + `useGLTF` 双加载实测，且注入 `404 / 损坏 / 503 / >3000ms` 4 类异常均在 `<=3000ms` 静默回退 `T1-A` 本地海报（零白屏、零未捕获报错）。
3. **清单与 R2 键迁移纪律（`RES-03 / RES-04`）**：全量 `M-Proto` 补齐 `models_base: "https://assets.spacevanta.com/"` 与 `in_repo: true`；旧前缀 `m/bundle/` 切 `sv-model/assets/bundle/` 须先提 `requests/CFOPS/` 配齐 Immutable 缓存规则后再切前台配置，严禁使用 `r2.dev`。
4. **生产前端净化**：全量清除生产目录中的 `innerHTML` 模板拼接与写死金额（`$55/$130/£45`），100% 改为 SSR DOM 骨架 + `element.textContent` + Worker `{{PLACEHOLDER}}`（缺字段整条 `hidden`，零裸 `{{` 或残缺分隔符）。

### 模块 1：商品池与机制解耦——专开 `CatalogFeedAdapter` 隔离区（`L-B DEFERRED` 机制）
1. **专开区域**：新建 `web/public/sv-driver/catalog-adapter/`，在 `links/LINKS.md` 将 `catalog` 标为 `DEFERRED` 并附 `deferred/catalog-feed/PROPOSAL.md`。
2. **动态标签驱动替代硬编码池**：
   - 商品池归口 `CatalogFeedAdapter` 统一喂数（对齐 `SV-SPEC-04` 45 SKU，清退荔枝蜜/猴头菇/肉蛋乳苏打饼/短保含乳巧/无证锂电，实装 `P1-05R / P2-04R / P2-08R / P3-09R / P5-02R / P5-03R`）；
   - **三站与季节自动门控**：路由匹配 `/en-ca/` 时首月自动过滤 Pool 1–3 食饮，仅输出 `Pool 4 + Pool 5` 器物与轻定制；5–9 月高温季自动将 `P3-03` 黑巧映射为 `P3-06` 低温慢烘腰果；
   - **空 Handle 安全容错**：预览环境尚未上传对应 Shopline `product` handle 时，槽位正常渲染 3D 子件、营养规格与覆标抽屉，仅置灰结账映射，绝不报 404；
   - **`bundle` Worker 纯机制化**：前台仅将槽位槽号与单品标识交 `workers/bundle` 执行 `crossPoolLimit <= 2` 校验与 `5% / 8% / 10% Routine Saving` 阶梯计价（现阶段不动线上 Worker 源码，后续清理后端旧固定池另走 `BACKEND` 审批）。

### 模块 2：独立空间去 2D 化升级——「无网格策展工作台（Spatial Atelier Desk）」
1. **去 2D 网格舞台布局（协同 `KIND: W`, `TIER_SCOPE: ALL`）**：废除呆板左右 50/50 卡片网格；`Child_Tray_B.glb`（`LOD0`）居中悬浮于 `#FBF7F0` 全幅暖纸策展台面，底层叠 4000K 暖棚柔光斑与 `80×86mm` 档案刻度基准线（严禁建造高面数全景 3D 房间，守住全站重 `r3 <= 2` 铁律）。
2. **标本抽屉轨与景深呼吸**：5 大共享池重构为环绕舞台下缘/侧翼的半透明暖纸标本抽屉轨（Floating Specimen Trays）+ 顶部 4 枚忌口快筛胶囊（`Nut-Free / Caffeine-Free / 0g Added Sugar / 100% Plant-Based`）；点击胶囊在 3D 盒内即时高亮冲突格并给出同池平替建议；点选槽位触发相机 `4°` 微距呼吸推近（`SFX-3 C2`），`CLS = 0.000`。
3. **跨页开盒迎宾衔接**：由 `/routines/*` 经 `localStorage['sv_routine_draft_v1']` 带参进入 `/bundles` 时，模型从 `T1-A` 同机位无缝执行 `240ms` `12° → 72°` 开盒迎宾，并轻聚焦第 6 动态增益槽（`T3-A` `+$0 Privilege` 随箱试吃位 ↔ 悬停/满格切 `T3-B` 解锁 `10%` 提示）。

### 模块 3：移动端单拇指磁吸交互与触感研磨（`< 768px` · `P1`）
1. **上下粘性分屏**：移动端锁定「上屏 38% 粘性微俯 3D 托盘（`T2-B` 烘焙底影）+ 下屏 62% 磁吸风琴选品抽屉（Bottom Sheet）」，375px 视口 `scrollWidth === 375px` 零横向溢出。
2. **点按瞬吸（Tap-to-Snap）**：废除易误触滚屏的跨屏长拖拽，主交互改为「点槽锁焦 → 点品 `280ms` 瞬吸入槽（带 `1.4mm` 物理微回弹，`y >= 0.0000m` 零穿底）」及盒内左右轻划快换；保留 `12px` 直线死区防选中变误转，双端碰撞投影强制 `>= 44px × 44px`。
3. **触感反馈闭环**：子件落锁瞬间触发槽底 `180ms` 鼠尾草暖绿/蓝缝定心微脉冲（`SFX-3`）+ 支持设备轻触觉震动 `navigator.vibrate?.(8)`（iOS/桌面走视觉弹簧阻尼等价反馈），实测点选 `INP <= 200ms`。

### 模块 4：全局 `Add This Bundle` 480ms 合盖蓝缝封印动效（`P2 + SFX-3`）
1. **成交零阻塞红线（`03 v2.0 SFX-2 2-d/2-e`）**：点击 `Add This Bundle` 的 `0ms` 瞬间异步发出加购请求并锁 3 次连点幂等；**成交按钮本体（`Z1`）与价格/折扣数字 100% 零动效、零滚动延迟**。
2. **托盘封箱演礼序列（`<= 480ms`）**：
   - `0–120ms`：6 格内已选子件齐整微沉 `1.0mm` 落锁；
   - `120–340ms`：盒盖沿临界阻尼（$\zeta = 1.0, \omega = 8.5$，`overshootDeg = 0.000°`）从 `72°` 利落闭合至 `0°`；
   - `340–480ms`：四角 45° 斜接缝沿框线单次扫过 `var(--svd-seam)` 叠 `var(--svd-seam-aura)` 品控封箱光（挂点 `SVFX_seam_seal`），盒顶 `HS_SV_CREST` 亮银微闪定格；`prefers-reduced-motion: reduce` 或 `?sv_motion=off` 下强制 `0ms` 直切闭合徽章态。
3. **SFX-3 外置与五项故障注入必测**：光扫、暖棚 IBL rig、入场 `C1`、悬停 `C2` 与热点文案全部外置入 `web/public/sv-driver/fx/model/profiles/bundle-tray-b.json`（校验 `model_sha256` 与 `schema_version`）并登记 `public/sv-driver/fx/REGISTRY.json`；注入“缺挂点 / SHA256 不匹配 / 配置损坏 / 3s 超时 / WebGL 丢失”五类故障均须静默回退 `r1`。

### 模块 5：`SV Crest` 折纸细节、五阶拉丝金属与暖纸内衬精修（`V1` · 零裸 Hex）
1. **DNA 定量护栏（`RES-01`）**：严守 `bundle_mto` 档位（金属占比 $\alpha = 15\%–16\% \le 35\%$，接缝 $\beta = 0.40$，视口光晕 $\le 2.0\%$，完整舞台帧暖冷比 $W/C \ge 2.51$，纯黑像素 `0.00%`）；组件与配置内严禁裸写 Hex，仅引用 `--sv-* / --svd-*` 语义令牌。
2. **四项材质与徽标精雕（维持 12 槽共享 PBR 上限）**：
   - **五阶拉丝枪灰外壁**：赋予纵向各向异性拉丝粗糙度阶差（`0.38 → 0.24`），严守 `metalRampGuard`（亮银 `#DBD9DA` 仅居渐变末 `18%` 且与 `#E5FFFF` 物理间隔 `> 2px`）；
   - **盒盖 `HS_SV_CREST` 折纸徽标**：精准还原左上斜切立体块 **S** 与分离薄片 **V**，**仅在 S-V 断裂窄缝处透出内敛接缝蓝光**，顶面哑光银严禁泛滥外发光；
   - **内腔原浆暖纸隔板**：6 格 `#FBF7F0` 隔板增加无涂布棉纸微纤维法线（Roughness `0.88`）与槽底 `01–06` 暖墨浅压印编号，4000–4200K 纯暖棚光确保食物原袋零蓝光污染；
   - **轻定制蚀刻微标与只读质检联动**：放入 Pool 5 仓内 48h 激光刻字/裁切子件时点亮专属角标并触发 `MixedMtoHintF2`（引导 Cart 默认勾选 `Ship Together`）；点击任一槽位 `CLS = 0` 原地联动 `What Arrives at Your Door` 双态覆标抽屉（`T4-A/B`）与 `G-0` 只读检测单号播报（`llmCallsCount === 0`）。

---

## 三、 禁止项、工具配额纪律与交付清单要求
1. **绝对禁区**：100% 禁触碰 `checkout*` 源码/功能/布局、禁改 `protected-data.json` 与线上生产 D1、禁写死汇率/运费/价格、禁将 `seam` 蓝用于小号正文链接（普通链接强制 `ink + 下划线` 14.66:1）、品牌词（`SpaceVanta / Space Vanta / Bundle / MTO / Scene / Privilege / Season`）一律锁 `translate="no" class="notranslate"`。
2. **申请与配额闸门（`06 / 15 / 17`）**：施工方开跑前须提交带 `BASE_ASSET: Child_Tray_B`、`KIND`、`TIER_SCOPE: ALL`、`DRIVE_SYNCED: yes`、`SHA256` 的申请单；单次预估若超 Standard 封顶（`VARIANT 0.8%` / `PRECISION 2.0%`），同步提交 `requests/PROJECT/<id>.request.md` 与 `.estimate.html`；改动目录必写 `delivery/<分支>/TOOLS.md`（仅限引用 `T01–T10, T12` 与 `RES-01..10`）。
3. **三端终态交付（`11 §4–§5`）**：经 Gemini 出具 `L4_RESULT: PASS` 后，彻底清理 `SCOPE` 内全部 `_trial/`、落选变体与临时脚本，签发 `TREE_PATH: sv-models/生态业务模型/bundle/B/V1/L5@v02/正式交付/` 的 `FINAL.md`，同步 GitHub、Drive 与对话框增量包。