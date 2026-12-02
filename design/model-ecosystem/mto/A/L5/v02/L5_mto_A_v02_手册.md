# L5_mto_A_v02_手册.md（序列 A · MTO 生态业务模型签发手稿、施工内容与关联架构 · L5@v02）

- **签发日期**：2026-12-02
- **治理与协议锚点**：严格对齐 SpaceVanta 总协议 `00 v3.0`、设计协议 `01 v3.0 / 02 v2.0 / 03 v2.0 (SFX-3)`、变体与精细度协议 `06 v1.0`、全局协议 `10 v2.0`、三端交付协议 `11 v2.0`、模型资产与全局驱动层协议 `12 v1.0`、路径配置协议 `13 v1.0`、配额纪律协议 `15 v5.0`、分级与资源工具协议 `17 v1.0` 及业务规范 `SV-SPEC-01..04-v2.1`。
- **不可变版本红线**：MTO 既往锁定的 `L5@v01` / `U1-mto-R1` 历史交付件永久封存保留、严禁就地修改或删除；本轮围绕 **「定制评估请求先审后批门控 + 板块 1 贯通板块 2/3 模型强关联重构 + 双轨合规货盘换装 + SFX-3 特效解耦」** 的全部施工成果统一落位于 **`sv-models/生态业务模型/mto/A/V1/L5@v02/正式交付/`**（协同模版侧 `sv-theme/mto` 与软特效侧 `public/sv-driver/fx/`）。
- **执行角色与分支权限**：唯一工程施工总方 **Antigravity**（算力不足且 `TRACK` 写明 `STATUS: HANDOVER` 时由 **Cursor** 在 `SCOPE` 内接管）；L3/L4/L5 受保护设计件仅由 `design/` 分支落盘；施工方开跑具体 `V1 / P1 / P2`（及超 Standard 时的 `PROJECT` 立项）须先提交 `.request.md`，经用户在 `gov/` 分支落 `.approval.md` 后方可执行。

---

## 一、 业务逻辑铁律与一核三段关联总架构

### 1.1 核心业务定性铁律：「定制评估请求 ≠ 有求必应自动接单」
全站 MTO（Custom Studio）模型热点、交互面板与状态流转必须 100% 锁定为 **「提交定制可行性评估请求（Feasibility & Spec Request）→ 东莞工程与合规团队人工审阅（72h 内）→ 三向裁决」**，严禁出现“填什么都能做、提交即成交扣款”的误导表达：
1. **提交零扣款与待审定性（`POST /mto/request`）**：主操作固定表述为 `Submit Customization Request`（严禁用 `Buy Now / Order Custom`）；生成唯一请求码 `SV-XXXX-XXXX`，初始状态显性标为 **`Pending Feasibility Review`（待工程可执行性评估 · `$0 Charged on Submission`）**。
2. **前置红线预筛（防无效申请）**：模型参数槽仅开放受控安全公差区间；配置层前置灰置/拦截不可执行品类——**100% 清退全部带电小家电**（洗碗机、制冰机、折叠洗衣机、内置锂电标品）；按 `sv_ship_to` / URL 市场前缀自动拦截美区卧室木柜/床垫及加区软体座椅等高反倾销税类目。
3. **三向人工审核结论预期管理（对接已开放 `workers/mto-status`）**：
   - **`Feasible & Quoted`（审核通过·出具含税报价与规格书 `/confirm`）**：客户确认批准后才进入支付与排产（含 `72h` 报价有效期与至多 `1` 次免费方案微调）；
   - **`Adjustment Needed`（需调整参数 `/more` · `/reopen`）**：超出结构承重、海运安全或激光公差，工程师退回修改建议；
   - **`Declined`（不予通过 `/decline`）**：触碰目标国法规禁限、口岸税则红线或工艺不可行，坦诚关闭请求且全程零费用产生。

### 1.2 「一核三段同源主轴（1-to-2-to-3 Model Spine）」关联架构拓扑

保留 **板块 1（`1+4` 独立方块主舞台）** 的合格样式作为全页唯一视觉与状态母体，废除当前脱节孤立的板块 2/3 静态排版，由单一响应式状态源 `SpaceVanta.models.mto.activeSelection`（联动全局 `CatalogFeedAdapter`）贯通驱动三段实时变形：

```text
[唯一货盘真源 · CatalogFeedAdapter] (web/public/sv-driver/catalog-adapter/ · 标 DEFERRED -> catalog)
  动态喂入 MTO 合规候选池（不硬编码死 SKU）：
  ├─ Track A (mto_express · 仓内 48h–7d 轻定制) -> 可并入 Routine Box 走 Ship Together 单箱合发
  └─ Track B (mto_bespoke · 30–45d 海运零关税家具) -> 走 72h 工程可行性人工审核与 DDP 独立报价
        │
        ▼
[板块 1 · 1+4 定制检定主舞台 (样式保留并精修)] ── SV_MP_MTO_STAGE_V1C_v01[_lod1|_lod2].glb
  - 四周 4 块独立卫星方块：左 2 块 = Track A 轻定制代表作 | 右 2 块 = Track B 高定家具代表作
  - 正中 1 块独立主展示方块：挂载当前激活子模型 SV_MTO_PROD_01..04_v02.glb (bbox.min.y === 0)
  - 交互：点卫星块切换中心模型；点中心块展开精简规格卡 + 向下延伸蓝色接缝引导脊线 (Seam Spine)
        │
        │ SpaceVanta.models.mto.activeSelection (切换 <= 120ms 零延迟同步，CLS = 0)
        ▼
[板块 2 · 同源模型工程检定台 (彻底重做 · 100% 继承板块 1 方块模组样式)]
  - 视觉同源：沿用板块 1「五阶拉丝枪灰边框 + 暖纸内衬 + 鼠尾草暖绿检定章」方块语言
  - 模型双向绑定：实时镜像板块 1 当前 .glb 的 3 组真实锚点（点板块 2 参数 -> 板块 1 模型同步高亮标尺/刻印区）：
      ① HS_ENGRAVE_ZONE (可刻印安全区与字符上限)
      ② HS_FOOTPRINT_DIM (可批最小/最大长宽高公差标尺 · cm/inch 双制式)
      ③ HS_MATERIAL_PROOF (Prop 65 无铅镉 / ISO 17025 零石棉 NAD / 食品接触报告编号)
  - 显性边界对照：直列当前器物的「What We Can Approve vs What We Decline」可执行红线表
        │
        │ 携带当前模型 ID + 板块 2 预选公差参数草稿自动注入
        ▼
[板块 3 · 绑定式评估请求与三向审核追踪舱 (彻底重做 · 锁定板块 1+2 上下文)]
  - 左侧：镶嵌板块 1 当前模型的同源 3/4 微俯摘要缩略卡 + 用户在板块 2 勾选的尺寸/刻印草稿回显
  - 右侧双模态自适应舱（L-A 直连 workers/mto-status + 只读连 shipping-intelligence）：
      • 当选 Track A 轻定制：切换为轻量刻字核验舱 + 提供一键写入 sv_routine_draft_v1 并入 Bundle 合发入口
      • 当选 Track B 大件家具：锁定提交「Request 72h Feasibility Review ($0 Now)」+ SV-XXXX-XXXX 审核状态查询舱
```

---

## 二、 模型资产清单、R 档分级与 R2 存放规范（对齐协议 `12` & `17`）

### 2.1 权威模型资产与三态降级表（基准域 `https://assets.spacevanta.com/`）

所有交付主体必须为自包含二进制 `.glb`（严禁外部 `.bin/.png` 引用，严禁生产使用 `r2.dev`）；每个目录必配完整 `MODEL_MANIFEST.json`（含 `models_base`、`file`、`id`、`r_tier`、`store: "R2"`、`key`、`sha256`、`bytes`、`in_repo: true`）：

| 资产 ID | 正式 R2 键（`sv-models` 桶） | 精度档与几何硬约束 | 承载内容与职责边界 |
| :--- | :--- | :--- | :--- |
| **`SV_MOTHER_MTO_v01.glb`** | `sv-model/assets/mto/SV_MOTHER_MTO_v01.glb` | 冻结装配母根（`0 tris / 0 mats / 0 shadows`） | 全站 MTO 统一挂载坐标系基准根 |
| **`SV_MP_MTO_STAGE_V1C_v02.glb`**<br>(`[_lod1 \| _lod2]`) | `sv-model/assets/mto/SV_MP_MTO_STAGE_V1C_v02[_lod1\|_lod2].glb` | `r1 -> r2 -> r3`（溢光 `<= 舞台 40%`、`<= 视口 20%`；水密闭合；总材质槽 `<= 12`） | **保留 `1+4` 独立方块结构**：正中工坊检定主台 + 四周 4 枚卫星切换方块（哑光枪灰底座配 `#FBF7F0` 暖纸顶托，激活态底沿点亮内敛接缝细线） |
| **`SV_MTO_PROD_01_v02.glb`**<br>*(Track A 代表作 1)* | `sv-model/product/mto/SV_MTO_PROD_01_v02[_lod1\|_lod2].glb` | `LOD0 <= 18k tris` / `LOD2 <= 12k tris`；强制 `bbox.min.y === 0.0000m` | **`P5-05` 永康无铅无 PFAS 陶瓷内胆素杯**（含 `HS_ENGRAVE_ZONE` 48h 激光刻名安全区锚点） |
| **`SV_MTO_PROD_02_v02.glb`**<br>*(Track A 代表作 2)* | `sv-model/product/mto/SV_MTO_PROD_02_v02[_lod1\|_lod2].glb` | 同上，`bbox.min.y === 0.0000m` 贴合主台零穿底 | **`P5-08` 德化窑变抹茶碗 + 竹筅刻字木盒**（或 `P5-04` 零石棉硅藻土铭牌垫；含 Prop 65 / NAD 检定锚点） |
| **`SV_MTO_PROD_03_v02.glb`**<br>*(Track B 代表作 1)* | `sv-model/product/mto/SV_MTO_PROD_03_v02[_lod1\|_lod2].glb` | 同上，`bbox.min.y === 0.0000m`，360° 零穿模 | **窄型定制壁龛收纳柜（Custom Alcove Cabinet）**：英国站享 `0%` 关税主推；美区路由按反倾销门控自动映射为非卧室合规餐厨边架 |
| **`SV_MTO_PROD_04_v02.glb`**<br>*(Track B 代表作 2)* | `sv-model/product/mto/SV_MTO_PROD_04_v02[_lod1\|_lod2].glb` | 同上，`bbox.min.y === 0.0000m`，360° 零穿模 | **岩板微型咖啡吧台（Sintered Stone Micro Coffee Console）**：美英通用零库存高毛利锚点，同步供 `Scene 01` 页底 `Complete the Corner` 调用 |
| **Cold 2D 同源精密复刻海报** | `web/public/sv-model/mto/cold/` | 4000–4200K 同源暖棚光离线烘焙 RGBA WebP（`borderAlphaMax = 0` 零白边，`DeltaE <= 2.0`） | `S0` 首屏 `0 WebGL · 0 GLB` 静态直出（替代搁置的原 `U1` 冷图申请），点击零视角跳变升维至 `S3` |

> **路径与 R2 迁移纪律（`12 §3` & `13 §3`）**：
> 1. 主题内 MTO 静态资源统一收敛至固定路径 `web/public/sv-model/mto/`（迁移旧父目录 `public/sv-model/mto.js` 时必须同步更新首页融合展区与 `/pages/mto` 引用并过 `scripts/paths_check.py` 与 `global_scan.py`）；
> 2. R2 对象从旧 `m/` 迁至 `sv-model/assets/mto/` 与 `sv-model/product/mto/` 前，须先提交 `requests/CFOPS/<id>.request.md` 为新前缀配置同款 `"SV Models R2 Immutable Cache"` 规则，验证无误前保留旧键不断链。

---

## 三、 DNA 令牌、配色与可访问性硬标尺（PALETTE v1.2.1 · 零裸 Hex）

1. **授权强度档位（`bundle_mto` 中档校准 · `RES-01`）**：
   - 金属面积占比 $\alpha \le 15\%$（硬上限 $\le 35\%$）、接缝强度 $\beta = 0.40$、视口光晕面积 $\le 2.0\%$（硬上限 $\le 8\%$）、完整舞台帧实算暖冷比 **$W/C \ge 2.51$**（底线 $\ge 1.60$），纯黑像素占比 `0.00%`。
2. **令牌使用白名单（组件、Sline 区块与 FX 配置内 100% 零裸 Hex）**：
   - 主次底色：`var(--sv-paper)` / `var(--sv-paper-subtle)`（承载工坊台面、板块 2 检定盘与板块 3 请求舱主体，严守 `metalRampGuard` 亮银居渐变末 `18%` 且与 `seam-aura` 间隔 `> 2px`）；
   - 结构金属与接缝：`var(--sv-gunmetal)` 叠 `var(--sv-seam)` + 锁定 `var(--sv-seam-aura)`（合成对比度 `>= 11.72:1` AAA；**严禁 `seam` 无光晕单压枪灰面，严禁将 `seam` 用作小号正文或普通链接**）；
   - 普通正文与链接：强制采用 `var(--sv-ink)` + 下划线（对比度 `14.66:1` AAA）；
   - 可执行检定合格底色：采用已验鼠尾草暖绿 `var(--sv-sage-tint)`（对暖墨对比度 `13.89:1` AAA）承载板块 2“可批公差范围”与安全检测编号章；“不予通过/拒批红线”采用克制暖灰墨框线表述，严禁刺眼高饱和红框惊吓弹窗。

---

## 四、 工程施工六大必做模块（含 P1 热点、P2 动效与 SFX-3 物理分离）

### 模块 1：货盘清退与 `CatalogFeedAdapter` 统一接入
1. 复用 Bundle 已建专开隔离区 `web/public/sv-driver/catalog-adapter/`，扩充 `SpaceVanta.catalog.query({ eligible: 'mto_express' | 'mto_bespoke', market })` 只读查询：动态喂入上述 4 款合规 Track A/B 模型及可定制公差元数据（包括字符限制、长宽高上下限、材质检测单号、允许与禁止配送市场）。
2. 当预览环境尚未上传对应 Shopline `product` handle 时，板块 1/2/3 自动进入 **空 Handle 完整演示态**（3D 舞台、板块 2 检定公差与板块 3 请求模拟预览全部正常交互，零 404/零崩页）。

### 模块 2：板块 1 → 板块 2 → 板块 3 跨板块模型强关联重构（核心验收项）
1. **状态总线建立**：在 `SpaceVanta.models.mto` 内实现统一状态发布器 `setActiveProduct(index, draftSpec)`，并由板块 1 的卫星小块点击事件驱动。
2. **板块 1 到板块 2 视觉与锚点贯通**：
   - 板块 1 底部边缘输出一条对齐中心主方块的 `var(--sv-seam)` 纵向引导细线（Seam Spine）直连板块 2 顶部检定头；
   - 板块 2 废除泛化静态文案，重构为继承板块 1 方块模组样式的 **「同源工程检定台（Feasibility Blueprint Deck）」**：实时展示当前激活模型的 `HS_ENGRAVE_ZONE`、`HS_FOOTPRINT_DIM`、`HS_MATERIAL_PROOF` 三张参数检定卡及 **`Approved Scope vs Declined Boundaries`（可批范围 vs 拒批红线）** 清单；
   - **双向联动**：在板块 1 模型上点击任一 3D 热点，板块 2 自动高亮展开对应检定卡；反之在板块 2 切换尺寸公差档位或点击检定项，板块 1 中心模型同步旋转对准该锚点并点亮标尺线（`CLS = 0.000`，响应 `INP <= 200ms`）。
3. **板块 2 到板块 3 草稿锁死与双轨分流**：
   - 板块 3 左侧固定渲染当前板块 1 选中模型的同源 3/4 微俯摘要卡及板块 2 已选规格回显（严禁出现板块 1 看柜子、板块 3 却是空白通用表单的脱节现象）；
   - **Track A 分流**：选中左翼轻定制件时，支持填入刻印字符（前置校验字符合法性），既可提交轻定制请求，也可点 **`Add to Routine Box (Ships Together in 1 DDP Parcel)`** 写入 `localStorage['sv_routine_draft_v1']` 无损跳 `/bundles`；
   - **Track B 分流**：选中右翼定制家具时，表单自动带入板块 2 选定的长宽高区间，主按钮固定为 **`Submit Customization Request ($0 Now · 72h Engineer Review)`**，下方并列 `Check Request Status`（输入 `SV-XXXX-XXXX` 实时调 `GET /mto/status` 呈现 `Pending Review / Feasible & Quoted / Adjustment Needed / Declined` 真实状态轨）。

### 模块 3：P1 零穿模校准与热点交互研磨（`KIND: M-E` · `P1`）
1. **零穿底硬验收**：全量校准 `SV_MTO_PROD_01..04_v02.glb` 原点与包围盒，确保落位中心主方块顶面时 `bbox.min.y === 0.0000m`，360° 环绕 144 帧采样 `0` 穿底、`0` 悬浮。
2. **热点命中与无障碍**：`.glb` 本体仅保留空节点锚点 `["HS_ENGRAVE_ZONE", "HS_FOOTPRINT_DIM", "HS_MATERIAL_PROOF"]`（`hotspot_min = 3`）；双端屏幕投影点击热区强制 `>= 44px × 44px`，完整支持键盘 `Tab / Enter / Esc` 聚焦与归焦；保留四周小块切商品、中心主块弹精简检视卡及 `12px` 拖拽死区防误触。

### 模块 4：P2 切换曲线与请求提交「蓝图落印」动效（`KIND: M-E / F` · `P2 + SFX-3`）
1. **成交/提单区零阻塞铁律（`03 v2.0 SFX-2 2-d`）**：板块 3 的 `Submit Customization Request` 按钮区（`Z1`）严禁花哨动效与延迟；点击 `0ms` 瞬间异步发出 `POST /mto/request` 请求并锁 3 次连点幂等。
2. **舞台切换与落印反馈**：
   - **卫星切换过渡（`C2` · `ZONE: Z3, INTENSITY: I2`）**：点击卫星小块时，中心旧模型 `140ms` 微沉淡出，新模型沿临界阻尼（$\zeta = 1.0$，零穿底过冲）`220ms` 微升落位；
   - **请求码生成反馈（`SFX-3` · `<= 420ms`）**：后端返回 `SV-XXXX-XXXX` 瞬间，板块 1 中心主方块底座接缝与连接板块 2/3 的引导脊线同步扫过一次鼠尾草暖绿与蓝缝交织的微光脉冲（挂点 `SVFX_pedestal_ack`）；`prefers-reduced-motion: reduce` 或 `?sv_motion=off` 下强制 `0ms` 直切静态回执徽章。
3. **SFX-3 彻底解耦与五类故障注入实测（`RES-08`）**：`.glb` 严禁烘入辉光、动态光扫、环境光 rig 与热点文案；全部外置至 **`web/public/sv-driver/fx/model/profiles/mto-stage-v1c.json`**（严格记录 `model_sha256` 与 `schema_version`）并登记入 `public/sv-driver/fx/REGISTRY.json`；实测注入“缺挂点 / SHA256 不匹配 / 配置损坏 / 3000ms 超时 / WebGL 丢失”五种故障，100% 静默回退 `r1` 或 Cold 2D 海报，零白屏、零未捕获异常。

### 模块 5：下游 Scene 场景页联动挂点（`Complete the Corner`）
- 在 `SpaceVanta.models.mto` 暴露轻量场景嵌入接口 `mountCornerCard(el, { productIndex: 3 | 4, sceneContext })`，供 `Scene 01`（30cm 极窄咖啡角）底部模块以 `S0` Cold 2D 零 WebGL 开销渲染壁龛柜/岩板吧台预览卡，点击携带场景尺寸预设直达 `/pages/mto` 对应卫星槽位并自动同步展开板块 2/3。

### 模块 6：数据链路登记与历史挂起单封存（对齐协议 `12 §5` & `15 §2`）
1. **`links/LINKS.md` 强制对齐**：
   - `LINKED`（`L-A` 免申请必配）：`mto-status`（全生命周期端点）、`shipping-intelligence`（只读 `ship_classes` 与 `POST /quote`，绝不重写运费源数据）、`models-base`（R2 `https://assets.spacevanta.com/`）；
   - `DEFERRED`（`L-B` 未开放冻结）：`mto-model`（保持 `deferred/mto-model/PROPOSAL.md` 原状，未经用户 `DEFERRED_APPROVAL.md` 严禁调用或施工）、`catalog`（由 `CatalogFeedAdapter` 过渡承接）。
2. **挂起申请单明确处置**：
   - `mto-cold-child-u1-rerun-v01.request.md`：**正式搁置不跑**（遵循 `15 §2` U 系本阶段暂停纪律；冷态海报刷新由本 `L5@v02` 模块 2/4 同源离线烘焙一并完成）；
   - 原 `mto-child-v1-interaction-variants-v01` 与 `mto-child-p1-clipping-and-detail-v01`：吸收合并入本 `L5@v02` 施工范围，按 v3.9 补齐 `KIND` 与 `TIER_SCOPE` 执行。

---

## 五、 九维门禁（D-01 ~ D-09）与三层技术闸终审清单

施工方提报 `L4` 复核请求前，必须在 `verify/ag/VERIFY_mto_v02.md` 如实逐项写出实测数据（禁只写“更好看”）：
1. **D-01 信任与主体一票否决闸**：首屏 3 秒可见 DDP 含税口径、批准前 `$0` 扣款与 72h 人工可行性审核说明、本币标价及真人客服；页脚唯一运营方锁定 **广东空间跨境电商物流有限公司**，香港实体仅限表述为 `solely for Stripe payment processing`（全局检索 `Sold by`、`HK$` 混排、裸 `{{` 均为 `0`）；空字段整行 `hidden`。
2. **Gate A / B / C 模型技术三闸（`T01 / T02 / T03`）**：`scripts/model_gate.py` 返回 `EXIT=0`；`glTF-Validator` 全量 `.glb` `0 Errors / 0 Warnings`；`GLTFLoader + useGLTF` 实机双加载通过，且 3000ms 硬超时中止器静默回退静态暖纸海报生效。
3. **跨板块关联度实测**：在桌面 `1440×900` 与移动 `375×812`（`scrollWidth === 375px` 零横滚）视口下，连续切换板块 1 的 4 枚卫星方块，验证板块 2 工程检定参数/拒批红线与板块 3 缩略卡/表单模式在 `<= 120ms` 内 100% 同步刷新、`INP <= 200ms`、`CLS = 0.000`。
4. **纯净度与品牌词护栏**：全仓生产代码零 `innerHTML` 模板拼接、零硬编码价格/运费、零裸 Hex（`STRICT_HEX=1 scripts/check_gates.sh` 全绿）；`SpaceVanta / Space Vanta / Bundle / MTO / Scene / Privilege / Season` 100% 包裹 `translate="no" class="notranslate"`；`checkout*`、`protected-data.json` 与线上生产 D1 绝对零触碰。
5. **先复核、后清理、三端一致交付（`11 §4–§5`）**：获 Gemini 文字签发 `L4_RESULT: PASS` 后，清除 `SCOPE` 内全部 `_trial/`、落选测试件与临时脚本（永久保留历史 `L5@v01` 与本 `L5@v02`），登记 `delivery/<分支>/TOOLS.md` 与 `quota/LEDGER.md`，签发 `TREE_PATH: sv-models/生态业务模型/mto/A/V1/L5@v02/正式交付/` 的 `FINAL.md` 并执行 GitHub、Drive 与对话框增量包三端同步。