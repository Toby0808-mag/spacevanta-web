<!-- 落库来源：Google Drive 文档 1lUbhx6qgY_cX8Yky72h-vs6HWace_sI4_f8QCz_Tr_g（txt 导出逐字转存；design/ 分支按用户文字/Drive 交接规则落库，2026-12-01） -->

L5_bundle_v03_手册.md（序列A · Bundle 全生态工程施工对齐手稿 · L5@v03 · 对齐 L3 r2 & 总协议 v3.0）
身份声明（总协议 v3.0 · Gemini 设计协议 v3.0 · 模型与智能模型设计协议 v2.0 · 变体与精细度协议 v1.0 · 交付与对接协议 v2.0 · 模型资产与全局驱动层协议 v1.0 · 路径配置协议 v1.0）：本文件为 序列A（第一代 Bundle 全生态 3D 模型：Mother 母模型 + Hot 活跃子模型 + Cold 沉睡子模型 P2） 在完成 U1-bundle-R1（D1–D9 全量获批）及受控变体/精细度 bundle-child-u1-rerun-v01（VP01：P1 热点精细度 + V1 配色进一步升级 + 细节雕刻升级 + 用户拍板选项 B 外倒角四角斜接闭合）后的最新唯一施工与正式交付依据。施工方（唯一工程施工总方 Antigravity；接管时 Cursor）必须严格照本手稿执行；PR 与 FINAL.md 必须锚定 L5@v03。 不可变版本规则：先前 L5/v01/、L5/v02/ 永久封存保留、永不删除、永不就地修改；本 L5/v03/ 落盘后同样永久不可变，后续变更须走变更单或新申请并新增 L5/v04/。


________________


1. 范围、版本与三端固定树路径
* 手稿版本与资产编号：L5@v03（2026-12-01 签发）· 资产序列编号 序列A（Series A · 第一代 Bundle 模型） · 模型交互与精雕基准 L3 r2。
* 固定交付树路径（对齐 11_交付与对接协议 v2.0 §2）：
   * 模型侧主节点：sv-models/生态业务模型/bundle/A/U2/V1/L5@v03/正式交付/（各层对齐说明落于对应 对齐事项/ 目录；关联 9 款跨品类商品模型按单源血统落位或引用 sv-models/商品模型/）。
   * 网页模版关联侧（用户此前已明文要求随序列A联调的 Bundle 区块）：sv-theme/bundle/ 对应区块与既有专属驱动路径 web/public/sv-bundle/（保持不动），小体积静态模型辅助资源对齐 web/public/sv-model/bundle/（13_路径配置协议 v1.0）。
* 覆盖模块：
   1. Bundle Mother（母模型）：MODULE_ID = sv_flow_bundle_v01，落位于独立 Bundle 页 /{market}/pages/bundles（规则说明 Target 页 /{market}/pages/mechanism-bundles-statement）。
   2. Bundle Child & Promote（活跃/沉睡子模型）：MODULE_ID = sv_flow_child_promote_v01，Hot 活跃子模型仅授权 Direct-Related 模板（首页核心展区 / Scene 页）；Cold 沉睡子模型（方案 P2 无白边 RGBA WebP）授权 Indirect / Discovery 模板（PDP 相关组合 / Hero Bridge / Collection 栅格 / 84:16 深金属侧栏）。
* 市场、币种与语言红线（对齐 10_全局协议 v2.0 & 用户 R4 裁决）：
   * 默认市场锁定 hk（sv_default_market = "hk"，结算币种 HKD），文案、语言内容与后台编辑器 Schema（en.schema.json）统一对齐 English。
   * 严格由 URL 市场前缀 /{market}/ 与 sv_ship_to 驱动，严禁从 Accept-Language 猜市场，严禁写死 /en-us/ 字面量路径；前台仅展示并支付送达市场本地币种，若 Stripe 暂不支持该市场本地币种则禁上线、禁他币替代。
   * 品牌词与业务词保护：遵循 design/BRAND_TERMS.json，所有 SpaceVanta、Space Vanta、Bundle、MTO、Scene（及已确认对外名）在任何语言下均须包裹 translate="no" class="notranslate"，不翻译、不音译、不拆写。
* 工程分工与智能模型收口（00 v3.0 & 02 v2.0）：
   * Antigravity 为唯一工程施工总方；仅当算力不足并在 TRACK 写明 STATUS: HANDOVER 与 SCOPE 时，由 Cursor 在限额内辅助接管。
   * 现阶段不做正式智能体（严禁任何 LLM 实时工具调用），统一收口为 智能模型（伪智能体），G-0 只读事件契约汇入 design/smart-model/SMART_MODEL_REGISTRY.md（旧 AGENT_ASSET_REGISTRY_bundle.md 保持受保护不删不改）。


________________


2. 页面/组件树、纯 .glb 主体与专属驱动规范
2.1 Mother 页组件树（/{market}/pages/bundles）
BundleMotherPage [data-sv-module="sv_flow_bundle_v01" data-sv-role="mother" data-sv-model-tier="r2"]
├── BundleHeroTrust          (slot: bundle-hero-trust · D-09 Trust 首段单行，缺任一字段整行 hidden，禁露 "· ·")
├── BundleHotZone            (Hot 区：>=46vh，仅 1 个持久化 WebGL 画布；D-09 Motivate 核心区)
│   ├── BundleMasterHotStage (slot: bundle-master-hot-stage · 3/4 机位 · Child_Tray.glb[VP01+选项B闭合] + 6-Bay + L3 r2 热点与 4 条 C1 动效)
│   └── BundleRightWorkspace (slot: bundle-right-workspace · 6 格内联编排 + HTML5 双向拖拽 + 唯一主 CTA)
│       ├── EcosystemSlot    (Space Express 单箱提示；超时整条隐藏)
│       └── MixedMtoHintF2   (条件态：含 >=1 MTO 时浮现轻提示引导去 Cart 页决断；Checkout 禁动)
├── BudgetBoundaryLine       (1px 虚线预算分界线，隔离 Hot 与 Cold)
├── BundleCrossPoolColdGrid  (slot: bundle-crosspool-cold-grid · 6 张跨池冷卡，0 WebGL，单卡 <=10% vw)
├── BundleVitalInfoSeo       (slot: bundle-vital-info-seo · D-09 Remember 收口；Desktop 3 行 H2-H3 SEO + <head> JSON-LD；Mobile 375px 方案 D1 Target 按钮 + <head> JSON-LD)
└── AgentSlotG0              (右下安全区 90px 空心虚线圈，375px 留右安全内边距防裁切，?sv_agent=off 无痕折叠)
2.2 Child 模板组件树（Direct-Related Hot vs. Indirect Cold P2）
BundleChildDirectSection [data-sv-module="sv_flow_child_promote_v01" data-sv-role="hot_child" data-sv-acl="single-pool" data-sv-model-tier="r2"]
├── ChildTrustHeader         (slot: child-trust-header · Trust 50 单行)
├── ChildHotAssignedStage    (slot: child-hot-assigned-stage · 复用全局唯一持久化 Hot Canvas)
└── ChildHotSinglePoolPanel  (slot: child-hot-singlepool-panel · 仅开放 Worker 刷新指派单池定制 + 去母模型跨池无损移交)


BundleChildIndirectGrid [data-sv-module="sv_flow_child_promote_v01" data-sv-role="cold_p2" data-sv-webgl="0"]
└── ColdPlanarCardP2 [xN]    (slot: child-cold-p2-planar-grid · 方案 P2 同源 90° 正交 RGBA 去白边 WebP，0 WebGL，3 热区 >=44px)
    ├── PlanarTrayTrigger    (点击 2D 映射体 -> Promote S0->S3 只读 3D 预览)
    ├── AddCuratedSetBtn     (初始搭配幂等加购)
    └── CustomizeMotherLink  (携带 poolId 直跳母模型独立页)


PromoteOverlayPortal         (强制挂载于 document.body 根级独立节点，严禁置于 clip-path / 3D transform 祖先内)
2.3 100% 纯 .glb 主体与专属驱动层收口（固化 D2 & P1）
* 淘汰程序化几何拼模：彻底剥离并移除前端程序化几何模块 bundle-geometry.js（34 KB），模型主体 100% 封装于自包含 glTF 2.0 二进制 .glb 内；Three.js / R3F 仅作固定薄壳辅助展示（加载 .glb、提供 4000–4200K 暖棚 IBL、切换相机预设、读取空节点绑定热点/播放内置 Clip、动态挂载 6 格商品 .glb）。
* 既有驱动路径与 P1 并入：保留既有专属驱动目录 web/public/sv-bundle/BundleDriver.js 不动（全站通用模型驱动归 web/public/sv-driver/），将 VP01 的 P1 热点命中容差与按压反馈参数直接并入 web/public/sv-bundle/ 既有驱动模块内，严禁新建第二套平行驱动文件。
* Shopline OS 3.0 Sline 规范：主题模板统一采用双引号 Sline 语法与完整 {{#schema}}，零 Liquid | default: 过滤器，动态文本一律采用 textContent 更新（禁 innerHTML），所有 [data-action] * 强制 pointer-events: none 确保点击响应率 100%。


________________


3. 令牌、DNA 强度档与 V1 升级配色体系（引用 PALETTE v1.2.1，本节零裸色值）
所有色彩值以 PALETTE.json v1.2.1 为唯一真源，Web/CSS 仅引用 var(--svd-*) / var(--sv-*) 变量，缺失时严禁回退纯黑。
3.1 授权 DNA 强度档与 V1 定型参数
页面 / 载体
	PALETTE 强度档
	金属面积 (alpha)
	接缝强度 (beta)
	暖度补偿 (gamma)
	自由色 (delta)
	3D Hot 上限
	季节皮肤范围
	Bundle 母模型 / Hot 活跃子模型
	中档 (bundle_mto)
	0.16（授权 0.12–0.20，上限 <=0.35）
	0.42（授权 0.30–0.50）
	0.35（4000–4200K 暖棚 IBL）
	0
	单屏 <=1（全站 <=4）
	E2 仅单实例 mat_e2_seam_blue / accent / icon
	Cold 沉睡子模型（方案 P2 RGBA）
	低档 (pdp_collection)
	单卡 <=8%（上限 <=12%）
	0.20（授权 0.15–0.30）
	0.35
	0
	0（S0 下 0 WebGL / 0 GLB）
	E2 仅 icon
	3.2 令牌映射、E0 不可动红线与 12 槽共享 PBR 标准（固化 D8 & V1）
* E0 锁定令牌（任何模板、变体与季节皮肤不可动）：
   * var(--svd-paper) / var(--sv-paper)：全局唯一暖纸画布、WebGL 场景背景与雾效基色。
   * var(--svd-paper-2) / var(--sv-paper-subtle)：托盘内腔底面、地面圆盘、卡片次底面。
   * var(--svd-ink) / var(--sv-ink)：全局正文与主操作按钮实底色（对比度 AAA）。
   * var(--svd-seam-aura) / var(--sv-seam-aura)：锁定 1px 内光芯，深金属父级（gunmetal / recess）必叠 aura="true"，合成对比度 >= 11.72:1（AAA）。
* 12 槽共享标准 PBR 材质上限（固化 D8）：Child_Tray.glb（含全部精雕与角块闭合节点）共享 PBR 材质槽总数严格锁死为 12 <= 12：
   1. 五阶拉丝金属槽（mat_metal_recess、mat_metal_gunmetal、mat_metal_slate、mat_metal_steel、mat_metal_pewter）：严格保持 PALETTE 金属色相带（216°–225°，色相偏移 delta = 0），按 VP01 V1 定型参数实现相邻 L* 步距 [12.85, 18.82, 19.34, 16.10] 单调递增、粗糙度 0.54 -> 0.45 -> 0.37 -> 0.30 -> 0.25 单调递减，金属度 0.50 -> 0.54 -> 0.60 -> 0.64 -> 0.66（注：低明度 mat_metal_recess 在 GLB 线性浮点下精确保持 223.66° 色相；若同步导出任何 8-bit 整数 CSS/2D 色表，须防整数舍入越带，确保色相稳落 216°–225° 内）。
   2. 暖纸双阶内腔槽（mat_paper_warm_wall、mat_paper_warm_floor）：锁死 E0 暖纸原色不变，仅将粗糙度拉阶为墙面 0.76、底面 0.94（metalness = 0），强化 4100K 光棚下盒壁与底垫的纸感层次。
   3. 顶盖 SV 亮金属与自然物性槽（mat_sv_specular_silver、mat_mproto_natural_matte、mat_mproto_satin_accent）：严守 metalRampGuard（高光亮银末段与 seam-aura 2px 内相邻像素 = 0，pewter 与亮银末段色差 DeltaE2000 >= 8.0）。
   4. 接缝双槽（mat_e2_seam_blue、mat_e0_seam_aura_locked）：mat_e2_seam_blue 按 beta = 0.42 驱动，季节切换仅改此单实例材质；mat_e0_seam_aura_locked 永久锁死不随季节变动。
* 暖冷配平硬指标：完整舞台帧实测暖冷比 W/C >= 1.60（VP01 实测 tray_view = 5.20、bay_grid = 3.68，公式核验 2.36 >= 1.60），pureBlackPct = 0.00%。
3.3 Cold P2 沉睡子模型无白边 RGBA 同源规范（固化 D7 & VP01）
* 6 张沉睡映射图（SV_CHILD_COLD_P2_01..06）统一由转正终版 Child_Tray.glb 在同源 4000–4200K 光棚下按 90° 正交俯视（隐藏盒盖、对应第 N 格挂载商品、透明背景）离线渲染输出为 RGBA WebP：
   * 四周边框像素 borderAlphaMax = 0；半透明边缘执行 4 邻域 defringe 去亮边，外环 3px 高光压回外沿钢色，边缘近白像素占比 = 0.0%，确保在暖纸画布与 84:16 深金属侧栏上均零生硬白边。
   * 同源区域色差 DeltaE2000 <= 2.0（WebP 编码色差 <= 0.5），单张体积建议 <= 15 KB（上限 <= 90 KB）；S0 态严格保持 canvas = 0、getContextCalls = 0、0 GLB 请求。


________________


4. 状态机与纯 .glb 静默降级链
4.1 Mother（9 态）与 Child/Promote（12 态，含 S0..S5）
* 完整继承 L5@v02 §4.1–§4.2 全部确定性状态名与无死胡同回退路径（master_intro_peek、master_ready、aux_editing、mobile_flip_compare、boundary_nudge、mixed_mto_hint、submitting_cart、added_to_cart、timeout_fallback；以及 S0_COLD_IDLE -> S1_PROMOTE_ARM (<=80ms) -> S2_CROSSFADE (240ms) -> S3_HOT_LIVE_PREVIEW -> S4_DEMOTE (120ms, Esc 归还原触发卡) -> S5_COLD_PARK (60s dispose 三件套，几何计数回归基线 +-2)）。
4.2 六级页面降级链（L0→L5 · 3 秒超时 V-P5 直退本地海报）
级
	触发条件
	可用终态（已剥离 bundle-geometry.js）
	L0
	全绿
	Hot 3D（纯 .glb 主路径 + 实时 bundle Worker 挂载）+ Trust 50 + Ecosystem Slot
	L1
	单 Worker >3s 超时 / 5xx / 畸形 / CORS，或 .glb 404 / 损坏 / 超 300MB / >3s 超时（V-P5）
	超时数据区块静默隐藏；3D 舞台在 <=3000ms 中止并直接静默回退至本地 2D Poster + View Full Poster（零程序化 JS 几何、零转圈、零白屏、零报错）
	L2
	跨池或指派单池数据缺席
	Mother 隐藏底部跨池区保留当前池；Hot Child 隐藏单池微调区
	L3
	shipping-intelligence Worker 不可达
	整条 Trust 50 与 Ecosystem Slot hidden（零 · · 残缺分隔符），装盒与加购照常可用
	L4
	?sv_3d=off / Cold-Only / WebGL 不可用
	0 Active WebGL，降级同源静态暖纸平面托盘与 Cold P2 RGBA WebP 卡阵
	L5
	JS 禁用 / noscript
	裸 HTML 预搭配清单 + 原生 <a> 链接直达购物袋与规则声明页
	

* 六大运行总闸：?sv_kv=off · ?sv_season=off · ?sv_3d=off · ?sv_motion=off · ?sv_agent=off · ?sv_mock=1（生产构建期剔除）。


________________


5. 真实数据契约与连接登记（对齐 contracts/ENDPOINTS.md v3.5 & 协议 12 §5）
5.1 已闭合真实 Worker 路由（固化 D9 · 只读调用）
* 前端统一通过主题设置 sv_endpoint_bundle -> [data-sv-dna] data-endpoint-bundle -> SpaceVanta.api.get('bundle', ...) 只读消费已开放的 bundle Worker（BUNDLE-WORKER-010K），彻底清零写死商品列表与假交易值：
   * GET /bundle/pool?count=6：拉取实时有效套装与商品池（含 variantId / available / options / unlock），按 MODEL_MANIFEST.json 动态映射挂载至 bay_1..bay_6（R5 确认：Worker 暂不含 glb/mProtoId 字段期间由 MODEL_MANIFEST.json 权威映射；驱动层兼容从 [data-sv-dna] 回读 data-models-base）。
   * GET /bundle/offer?count=6：拉取当前周期档位与实时折扣码。
   * GET /bundle/featured 与 GET /bundle/set?collection=...&count=6：拉取今日推荐套装与指定集合商品。
* 连接台账登记（links/LINKS.md）：bundle、shipping-intelligence、market-festival、mto-status、promotion、models-base、bundle-worker-data、bundle-models-child-tray 均按真实状态登记 LINKED（未开放的 mto-model、catalog 维持 DEFERRED），必须通过 scripts/links_check.py 校验。
* 受保护数据禁区（10_全局协议 §6）：protected-data.json、现有 shipping details、D1 机制设置与 checkout* 严禁施工方触碰；需要改动后端或默认外 Cloudflare 配置必须先走 requests/BACKEND/ 或 requests/CFOPS/ 经用户批准。


________________


6. ASSET_MAP、VP01 细节雕刻（含选项 B 四角闭合）与 P1 热点规约
6.1 序列A 核心资产与 MODEL_MANIFEST.json 权威表（唯一施工方 Antigravity）
每个模型目录必须配备 MODEL_MANIFEST.json（登记 file、id、r_tier、store: "R2"、key、sha256、bytes、in_repo），单文件硬上限 <= 300MB（入 GitHub 仓库 <= 90MB）；R2 存储桶 sv-models 统一走 https://assets.spacevanta.com/（严禁 r2.dev），正式键前缀对齐 sv-model/assets/bundle/ 与 sv-model/product/<商品>/（CFOPS 缓存规则切换完成前兼容保留旧 m/bundle/ 键不断链）：


资产 ID
	类别
	r_target
	几何、材质与节点刚性规格
	热点与动效契约
	降级与技术闸要求
	Bundle_MOTHER.glb
	生态不可见装配根
	r1（Mother 根）
	固化 D1：显式导出节点 ["Bundle_MOTHER", "anchor_A", "anchor_B", "anchor_C"]；严格 0 tris / 0 mats / 0 shadows；坐标 A[0, 0.036, -0.105]、B[-0.124, 0.022, 0.082]、C[0.124, 0.010, 0.082]，顺序 A->B->C->A，anchorBRotor: false
	生产态 hotspot_min = 0
	闸 A/B/C 全通
	Child_Tray.glb（含 lod1/lod2）
	生态 Hot 托盘 + 铰链盖 + SV + 精雕闭合
	r2（主舞台基准）
	固化 D6+D8+VP01+选项B：MV-02 临界阻尼底座 + MV-01 三处精雕 + VP01 5 组雕刻节点 + 选项 B 外倒角四角斜接完全闭合；共享 PBR 材质槽 12 <= 12；LOD0 面数压控 <= 1,920 tris（单文件远小于 300MB）
	2 组冻结热点（HS_BAY_GRID + HS_SV_CREST，含 P1 精修）+ 4 条 C1 内置动画轨 + 闭盖操作自动开盖至 72°
	r2 -> r1 -> 本地 Poster (V-P5 <=3s)；S5 60s dispose() 零漂移；闸 A/B/C 全通
	SV_MP_SKU_01..09_v01（各含 lod0..2）
	M-Proto 跨品类商品原型
	r1–r2 槽位件
	固化 D3：经 bayAutoMountAdapter 按 BAY_ENVELOPE（80 x 86 x 28.5 mm，safetyMargin = 2.0mm）自动居中 X/Z、严格贴底 bbox.min.y === 0.0000m、仅超尺寸等比缩入，修复全部 accessor bounds 精度
	随 bay_1..bay_6 聚焦与按压抬升 1.2mm
	闸 A/B/C 27/27 0 Errors
	SV_CHILD_COLD_P2_01..06
	Cold P2 90° 正交 RGBA 2D 映射图
	r1 静态态（S0）
	固化 D7+VP01：基于选项 B 闭合后的终版 Child_Tray.glb 同源离线烘焙 RGBA WebP；borderAlphaMax = 0，边缘白边占比 0.0%，DeltaE2000 <= 2.0
	卡内 3 热区 >= 44px；点映射体触发 S0->S3
	S0 下 0 WebGL / 0 GLB
	AGENT_SLOT_BUNDLE_G0
	智能模型（伪智能体）G-0 槽位
	G-0 只读契约
	固化 D5：右下安全区 90px 空心虚线圈（375px 零裁切）；登记于 design/smart-model/SMART_MODEL_REGISTRY.md
	入站 focus_bay / focus_sv / toggle_lid；出站 state_snapshot；llmCallsCount === 0，商业键 100% 拦截
	?sv_agent=off display:none 无痕折叠
	6.2 细节雕刻节点与「选项 B · 外倒角四角斜接完全闭合」硬规（VP01 转正必达）
转正正式版 Child_Tray.glb（lod0 / lod1 / lod2）必须完整包含以下 5 组 extras.sculpt = true 精雕结构，并执行 选项 B 四角闭合：


1. sculpt_chamfer45_tray（托盘外沿 45° 倒角高光棱 · 强制四角闭合）：父节点 Child_Tray，复用材质 mat_metal_pewter，宽 2.8mm。选项 B 强制修正：取消沙箱版四角留隙缺口，将四边倒角条带按精确 45° 角平分线共顶点梯形斜接焊接闭合，或在四角补齐 4 枚同材质（mat_metal_pewter）精确 45° 斜接微型角块（严禁交叉穿插或共面重叠引发 Z-fighting；100% / 200% / 300% chamfer_waist_closeup 下四角必须严丝合缝、零三角缺口）。
2. sculpt_chamfer45_lid（盒盖外沿 45° 倒角高光棱 · 强制四角闭合）：父节点 lidPivot（随盒盖 0°/12°/72° 刚性同步开合），复用材质 mat_metal_pewter，宽 2.8mm。选项 B 强制修正：同样在盒盖四角执行精确 45° 共顶点梯形斜接闭合或补齐 4 枚同材质微型斜接角块，开合全程与托盘零穿模、四角零缺口（同步重烘 SV_CHILD_COLD_P2_01..06 确保俯视外框四角同步闭合）。
3. sculpt_waist_seam_groove（盒身腰线暗槽）：父节点 Child_Tray，复用材质 mat_metal_recess，位于 y = 18mm、高 1.6mm、外凸 0.5mm，四角连续闭合。
4. sculpt_waist_seam_aura（深金属腰线锁死光芯丝线）：父节点 Child_Tray，复用材质 mat_e0_seam_aura_locked，宽 0.3mm 嵌于腰线中心，确保深金属父级 AAA 对比度。
5. sculpt_sv_fold_ridge_layer（无底座 78×72mm SV 断裂接缝平行折峰棱 · 仅 lod0）：父节点 svLogoGroup，复用材质 mat_metal_pewter，8 条微棱平行紧贴 4 条接缝两侧（偏转角 0° / 70.69° / 4.42° / 22.94°），所有顶点局部 y >= 0.004m、bbox.min.y = 0 无底座；严禁加回任何矩形外底框。
6.3 P1 热点精细度、4 条 C1 动效与冻结双端相机（L3 r2）
* P1 热点精细度参数（并入 web/public/sv-bundle/）：
   * 严格锁定既有 2 组热点 ID ["HS_BAY_GRID", "HS_SV_CREST"]，零新增热点体系、零颜色字面量（焦点环运行时解析 --sv-seam-aura）。
   * HS_BAY_GRID：bayHalfExtentM = [0.040, 0.012, 0.044]，运行时射线包围盒每侧外扩 hitPadM = +0.004m（+4mm 容差），双端屏幕触控尺寸强制 >= 44px；点击/选中触发 pressLiftM = +0.0012m（按下 120ms / 释放 160ms，?sv_motion=off 或 prefers-reduced-motion 下 0ms）；支持 3×2 网格方向键（ArrowLeft/Right/Up/Down）环绕与 Home/End 键盘导航；英文引导语 "Tap a bay to add, swap or remove · Arrow keys to move, Enter to select"；闭盖（0°）或微开（12°）触发时强制先自动开盖至 72° 防穿模。
   * HS_SV_CREST：hitRadiusM = 0.034m，触控 >= 44px，触发时若开盖先自动闭盖至 0° 并缓动切至约 70° 斜俯角特写；英文引导语 "Tap the SpaceVanta crest to view the origami seam"（SpaceVanta 包裹不翻译属性）。
* 4 条内置 C1 动效轨与双端三机位坐标：完全保持 L5@v02 §6.2–§6.3 冻结坐标与临界阻尼无过冲轨迹（clip_lid_toggle 380–400ms、clip_slot_add 260–280ms、clip_slot_swap 300–320ms 最低点 >0m 零穿底、clip_slot_remove 210–220ms）。


________________


7. FLOWCONTRACT（固定八节 · 对齐真实链路与三态权限）
完整沿用 L5@v02 §7.1–§7.8 八节闭环结构，并叠加本版两项固化规则：


1. 真实数据首屏非阻塞：BundleDriver 通过 SpaceVanta.api.get('bundle', ...) 发起请求设 3000ms 硬超时中止器；正常返回（p50 约 38ms–1008ms）实时驱动 6 格挂载与档位显示，超时/异常立即静默降级 degraded_vp5，首屏 DOM 骨架永不因网络或 WebGL 阻塞。
2. 可观测非 PII 遥测对齐：sv_bundle_stage_ready 的 geoSource 固定为 "pure_glb_thin_shell"（降级态为 "vp5_poster" 或 "svg_planar"），零 PII 采集。


________________


8. 验收清单与三层技术闸（转正交付必检 · 写入 VERIFY_bundle.md）
1. 三层技术闸全绿（协议 12 §2）：
   * 闸 A：python3 scripts/model_gate.py check <base> HEAD 对正式路径下全部 .glb 与 MODEL_MANIFEST.json 返回 OK: model-gate passed (EXIT=0)（严禁残留 _candidates/VP/ 临时键或 r2.dev）。
   * 闸 B：glTF-Validator 对四角闭合后的 Child_Tray.glb（lod0/1/2）、Bundle_MOTHER.glb 及 27 个 SKU .glb 返回 0 Errors / 0 Warnings。
   * 闸 C：在 three.js GLTFLoader 与 react-three-fiber useGLTF 双引擎下全部实测加载成功，并验证 404 / 损坏 / 503 / >3s 超时 4 类场景 100% 静默回退本地海报、零白屏。
2. 选项 B 四角闭合与 V1/P1 专项核验：
   * 附上 chamfer_waist_closeup 100% / 200% / 300% 实测渲染图，确认托盘与盒盖外沿 45° 倒角四角完全闭合无缝隙、零穿插、零 Z-fighting；材质槽 = 12 <= 12，LOD0 <= 1,920 tris。
   * 确认 6 张 SV_CHILD_COLD_P2_01..06 RGBA WebP 已基于四角闭合终版重烘（borderAlphaMax = 0、边缘白边 0.0%、DeltaE2000 <= 2.0、S0 下 0 WebGL / 0 GLB）。
   * 确认 p1/hotspot_p1.js 已并入 web/public/sv-bundle/ 既有驱动，双端 6 格命中、键盘环绕与闭盖自动开 72° 实测全通。
3. 全局合规与先清后交闸（协议 10 v2.0 & 11 v2.0）：
   * 默认市场 hk + 英文内容对齐；SpaceVanta / Space Vanta / Bundle / MTO / Scene 全量带 translate="no" class="notranslate"；STRICT_HEX=1 scripts/check_gates.sh 零裸 hex；scripts/links_check.py 通过。
   * 作用域内全部 _trial/、沙箱失败节点、临时脚本与旧残留文件已 100% 清理（所有 L5@v01、L5@v02、L5@v03 永久保留不清理）；delivery/<分支>/FINAL.md 含合法 TREE_PATH 并通过 scripts/delivery_final.py check。


________________


9. 禁止项、申请制变体（06/08）与变更边界
* 绝对禁止项：严禁触碰 checkout*、protected-data.json、现有 shipping details 与未批准 workers/；严禁使用 r2.dev；严禁违反 KV 五禁；严禁发起任何 LLM 实时工具调用或绘制智能体化身；严禁重新引入 bundle-geometry.js 程序化拼模或修改 L5@v01 / L5@v02 / L5@v03 历史文件。
* 后续变体、精细度与可能性通道（06 v1.0 & 08 v1.0）：本 L5@v03 正式交付合入后，任何后续参数变体（V1）、独立衍生模型（V2）、热点/动效研磨（P1/P2）或底层架构探索（POSS），一律须先提交双端同步 .request.md（含 DRIVE_SYNCED: yes 与 SHA256）-> Gemini .review.md -> 用户 .approval.md 后方可执行。