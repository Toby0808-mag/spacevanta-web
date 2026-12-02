# MTO 生态业务模型独立施工指令（序列 A · L5@v02 修订执行版 PATCH-v02.1）

- **签发日期**：2026-12-02
- **关联立项单**：`requests/PROJECT/mto-A-L5v02-v01.request.md`（包干上限 `2.40%` / `<= 18` 步）
- **唯一施工基准**：`L5_mto_A_v02_手册.md` 叠加本独立补充指令；最终正式产物统一归口 `sv-models/生态业务模型/mto/A/V1/L5@v02/正式交付/`。

---

## 一、 后台可制定 + Worker 数据驱动的 `1+4` 动态槽位架构

### 1.1 三级动态槽位解析器（`SpaceVanta.models.mto.resolveStageSlots(market)`）
严禁在前端脚本或模型配置中写死板块 1 四枚卫星方块的固定 SKU，统一按以下三级优先级实时解析：
1. **Level 1 · 后台主题编辑器人工指定（`T10`）**：
   - 在 MTO 页面主区块 `{{#schema}}` 与多语言 `locale` 文件（对齐 `10` 号协议全流 English，禁硬编码单语）新增 4 个可选覆盖项：
     - `mto_slot_1_sku`、`mto_slot_2_sku`（左翼 Track A · `mto_express` 仓内 48h–7d 轻定制槽位）；
     - `mto_slot_3_sku`、`mto_slot_4_sku`（右翼 Track B · `mto_bespoke` 30–45d 海运高定家具槽位）。
   - 若商家在后台填入 SKU，且该 SKU 在 `CatalogFeedAdapter` 中满足对应轨道类型与当前 `market` 准入合规（未触碰美/加反倾销或食饮门控），则直接锁定上台。
2. **Level 2 · Worker / `CatalogFeedAdapter` 动态权重下发**：
   - 当后台对应槽位留空，或所填 SKU 在当前路由市场被合规门控过滤（例如美区 `/en-us/` 自动屏蔽高反倾销税卧室木柜并回退至合规餐厨边架，加区 `/en-ca/` 屏蔽软体座椅）时，自动调用 `SpaceVanta.catalog.query({ eligible: 'mto_express' | 'mto_bespoke', market })` 按 `mtoFeaturedSlot` 排序权重补齐 2 款 Track A + 2 款 Track B。
3. **Level 3 · 空 Handle 与无专属 GLB 自适应兜底**：
   - 预览环境尚未上传对应 Shopline `product` handle 时，舞台、板块 2 公差检定与板块 3 提单模拟全程正常可交互，零 404；
   - 若后台临时指定了一款尚无独立精雕 `.glb` 的新增 MTO 商品，中心主台自动挂载通用检定样块基底 **`SV_MTO_PROXY_PEDESTAL.glb`**（映射该商品高清实拍/冷图与尺寸标尺锚点），确保板块 `1 -> 2 -> 3` 状态脊线 100% 贯通不断链。

### 1.2 本轮 MTO 入库 `.glb` 资产范围（双候选全备齐 + R2 双键同源）
全部模型主体必须为自包含 `.glb`（`bbox.min.y === 0.0000m` 贴合中心主方块顶面，360° 144 帧采样 `0` 穿底、`0` 悬浮，内置空节点锚点 `["HS_ENGRAVE_ZONE", "HS_FOOTPRINT_DIM", "HS_MATERIAL_PROOF"]`）：
1. **装配母根与 `1+4` 舞台**：`SV_MOTHER_MTO_v01.glb` + `SV_MP_MTO_STAGE_V1C_v02[_lod1|_lod2].glb`（保留合格方块样式，总材质槽 `<= 12`，严守 $\alpha \le 15\%$、$W/C \ge 2.51$、零裸 Hex）+ 同源 4000–4200K 光棚离线烘焙无白边 RGBA WebP 冷态海报。
2. **5 款专属代表作子模型 + 1 款通用样块基底（共 6 套子件入池供后台自由切换）**：
   - Track A 池：`SV_MTO_PROD_P505_v02.glb`（永康无铅陶瓷内胆刻名素杯）、`SV_MTO_PROD_P508_v02.glb`（德化窑变抹茶碗 + 竹筅刻字木盒）、`SV_MTO_PROD_P504_v02.glb`（零石棉硅藻土窄台面铭牌垫）；
   - Track B 池：`SV_MTO_PROD_CABINET_v02.glb`（窄型定制壁龛收纳柜 / 美区合规餐厨架映射）、`SV_MTO_PROD_CONSOLE_v02.glb`（岩板微型咖啡吧台边柜，同步供 `Scene 01` 页底 `mountCornerCard` 调用）；
   - 通用兜底基底：`SV_MTO_PROXY_PEDESTAL.glb`（`<= 10 KB`、水密闭合、含同款三锚点与 `MAT_MTO_SPECIMEN` 牌面槽）。
3. **R2 存放与路径兼容**：`MODEL_MANIFEST.json` 权威登记规范键 `sv-model/{assets,product}/mto/*`，R2 桶内同时写入规范键与根映射键 `{assets,product}/mto/*`（提 `requests/CFOPS/` 配双前缀 Immutable 缓存）；主题内路径收敛至 `web/public/sv-model/mto/`，同时在旧 `public/sv-model/mto.js` 保留轻量兼容转发壳防止历史引用断链。

---

## 二、 先审后批风控口径、三板块强关联与 `SFX-3` 施工硬指标

1. **「先审后批 · 报价保留期动态化」铁律**：
   - `workers/mto-status` 保持源码 **零改动**，通过 `L-A LINKED` 直连 `/request`、`/status`、`/mine`、`/confirm`、`/more`、`/reopen`、`/decline`、`/cancel` 及只读调 `shipping-intelligence`；
   - 全程严禁 `Buy Now / Instant Custom Order` 表述：提单前统一标明 **`Submit Customization Request ($0 Charged Now · 72h Feasibility Review & DDP Quote)`**（对应初审回复期 `reply_by = 72h`），明确告知须经工程师人工复核可执行性（可能批准报价、要求调参或因法规/公差拒批 `Declined`）；
   - 审核通过出具报价后，锁单付款有效时长 **100% 动态读取接口返回的 `hold_hours` 字段渲染**（现行按市场 24h/32h/48h，缺值整行 `hidden`，零硬编码数字）。
2. **板块 1 → 板块 2 → 板块 3 跨板块 `<=120ms` 强关联主轴**：
   - **板块 1 → 2**：板块 1 底部沿 `var(--sv-seam)` 输出纵向引导脊线（Seam Spine）直通板块 2；板块 2 100% 继承板块 1 的拉丝枪灰边框 + 暖纸内衬 + `var(--sv-sage-tint)` 鼠尾草暖绿检定章方块模组语言，双向实时绑定当前激活模型的三大锚点与 **`Approved Scope vs Declined Boundaries`（可批范围 vs 拒批红线）** 对照清单；
   - **板块 2 → 3**：板块 3 左侧固定回显当前模型的同源 3/4 微俯摘要缩略卡与板块 2 已选规格草稿；选中 Track A 时开放一键 **`Add to Routine Box (Ships Together in 1 DDP Parcel)`** 写入 `localStorage['sv_routine_draft_v1']` 跳 `/bundles`；选中 Track B 时锁定 `$0` 评估提单舱 + `SV-XXXX-XXXX` 状态查询舱。
3. **`P2 + SFX-3` 外置动效与五类故障回退**：
   - 板块 3 提交按钮区（`Z1`）严守零动效零阻塞（`0ms` 请求先行 + 3 次连点幂等锁）；
   - 卫星切换过渡（`140ms` 微沉淡出 + `220ms` 临界阻尼微升）与返回 `SV-XXXX-XXXX` 时的 `<=420ms` 底座脊线落印微光（`SVFX_pedestal_ack`）及热点说明全部外置写入 **`web/public/sv-driver/fx/model/profiles/mto-stage-v1c.json`**（绑定 `model_sha256`）并登记 `fx/REGISTRY.json`；`prefers-reduced-motion` / `?sv_motion=off` 下 `0ms` 直切静态回执。

---

## 三、 设计分支代推与 `VERIFY_mto_v02.md` 终审必交证据
1. **设计受保护件独立落盘**：施工前先建独立原字未改分支 `design/mto-A-L5v02`，将 `L5_mto_A_v02_手册.md`、本指令 `PATCH_DISPATCH_mto_A_v02_1.md` 及 `mto-A-L5v02-v01.review.md` 落盘合入 `main`（`ag/*` 施工分支禁碰 `design/*`）。
2. **终审验证必交项**：全量 `.glb` 过 Gate A/B/C 与 360° 零穿底采样记录；**后台动态换槽实测**（在槽位 2 依次指定 `P5-08`、`P5-04`、留空走默认权重、以及填入无专属 GLB 的模拟新定制 SKU，验证 `1 -> 2 -> 3` 三板块在 `<=120ms` 内同步刷新、`CLS = 0`、`INP <= 200ms`）；`5` 类 `SFX-3` 故障注入静默回退 `r1` 实测；`STRICT_HEX=1 scripts/check_gates.sh`、`links_check.py` 与 `delivery/<分支>/TOOLS.md` 全绿输出。