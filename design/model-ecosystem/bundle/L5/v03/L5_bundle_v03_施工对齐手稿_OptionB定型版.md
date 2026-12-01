<!-- 落库来源：Google Drive 文档 1rVqzyRKkbook2AL--DzK9Gc7YhN4DK-voOLxpqJGF7s（txt 导出逐字转存；design/ 分支按用户文字/Drive 交接规则落库，2026-12-01） -->

L5_bundle_v03_施工对齐手稿_OptionB定型版.md（序列A · Bundle 全生态工程施工对齐手稿 · L5@v03 · 选项B四角闭合定型版）
身份声明（SpaceVanta 总协议 v3.0 · Gemini 设计协议 v3.0 · 模型与智能模型设计协议 v2.0 · 变体与精细度协议 v1.0 · 交付与对接协议 v2.0 · 模型资产与全局驱动层协议 v1.0 · 路径配置协议 v1.0）：本文件为 序列A（Series A · 第一代 Bundle 全生态 3D 模型：Mother 母模型 + Hot 活跃子模型 + Cold 沉睡子模型 P2） 在完成 U1-bundle-R1（U3-D1 .. U3-D9 全量批准 & L4_RESULT: PASS）及受控变体/精细度 bundle-child-u1-rerun-v01（VP01：P1 热点精细度 + V1 配色进一步升级 + 细节雕刻升级，L4_RESULT: PASS，且用户正式批复 「走B」采用选项 B 外倒角四角斜接闭合）后的最新唯一施工与转正交付依据。唯一工程施工总方 Antigravity（限额接管时 Cursor）必须严格照本手稿执行；PR 与 FINAL.md 必须锚定 L5@v03。


不可变版本规则：历史目录 L5/v01/、L5/v02/ 永久封存保留、永不删除、永不就地修改；本 L5@v03 落盘后同样永久不可变，后续任何变更须走新申请或变更单并新增 L5@v04。


________________


1. 范围、版本与三端固定交付树路径
* 手稿版本与资产序列：L5@v03（2026-12-01 签发）· 资产序列编号 序列A（Series A · 第一代 Bundle 模型） · 模型交互与精雕基准 L3 r2。
* 三端固定交付树路径（对齐 11_交付与对接协议 v2.0 §2）：
   * 模型侧固定树：sv-models/生态业务模型/bundle/A/U2/V1/L5@v03/正式交付/（同层说明与复核归档于 sv-models/生态业务模型/bundle/A/U2/V1/L5@v03/对齐事项/ 与上层 L4/对齐事项/；关联 9 款跨品类 M-Proto 商品模型按单源血统落位并登记 MODEL_MANIFEST.json）。
   * 网页与驱动关联路径：保留既有专属驱动目录 web/public/sv-bundle/ 固定不动（全站通用模型驱动归 web/public/sv-driver/），Bundle 模板区块位于 web/sections/bundle-mother/ 与 web/sections/bundle-statement/（13_路径配置协议 v1.0）。
* 覆盖模块：
   1. Bundle Mother（母模型）：MODULE_ID = sv_flow_bundle_v01，落位于独立 Bundle 页 /{market}/pages/bundles（规则声明 Target 页 /{market}/pages/mechanism-bundles-statement）。
   2. Bundle Child & Promote（活跃/沉睡子模型）：MODULE_ID = sv_flow_child_promote_v01；Hot 活跃子模型仅授权 Direct-Related 模板（首页核心展区 / Scene 页）；Cold 沉睡子模型（方案 P2 无白边 RGBA WebP）授权 Indirect / Discovery 模板（PDP 相关组合 / Hero Bridge / Collection 栅格 / 84:16 深金属侧栏）。
* 市场、币种与品牌词红线（对齐 10_全局协议 v2.0 & 用户 R4 裁决）：
   * 默认市场锁定 hk（sv_default_market = "hk"，主店结算币种 HKD）；全流文案、语言内容与后台编辑器 Schema（en.schema.json）统一对齐 English。
   * 严格由 URL 市场前缀 /{market}/ 与 sv_ship_to 驱动，严禁从 Accept-Language 猜市场，严禁写死 /en-us/ 字面量路径；前台仅展示并支付送达市场本地币种，Stripe 暂不支持本地币种的市场禁上线、禁他币替代。
   * 品牌与业务专有名词保护：遵循 design/BRAND_TERMS.json，所有 SpaceVanta、Space Vanta、Bundle、MTO、Scene（及已确认对外名）在任何语言下均须包裹 translate="no" class="notranslate"，覆盖正文、导航、SEO、图片 alt、结构化数据与提示话术。
* 角色分工与智能模型边界（00 v3.0 & 02 v2.0）：
   * Antigravity 为唯一工程施工总方；仅当算力不足并在 TRACK 写明 STATUS: HANDOVER 与 SCOPE: 时，由 Cursor 在同一总额内接管。
   * 现阶段严禁开发 LLM 实时工具调用正式智能体，统一收口为 智能模型（伪智能体），G-0 只读事件契约登记于 design/smart-model/SMART_MODEL_REGISTRY.md（旧 AGENT_ASSET_REGISTRY_bundle.md 保持受保护不删不改）。


________________


2. 页面/组件树、100% 纯 .glb 主体与驱动层规范
2.1 Mother 页组件树（/{market}/pages/bundles）
BundleMotherPage [data-sv-module="sv_flow_bundle_v01" data-sv-role="mother" data-sv-model-tier="r2"]
├── BundleHeroTrust          (slot: bundle-hero-trust · D-09 Trust 首段单行，缺任一字段整行 hidden，零 "· ·")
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
2.3 纯 .glb 薄壳架构与专属驱动收口（固化 D2 & P1）
* 剥离程序化拼模：彻底删除前端程序化几何文件 web/public/sv-bundle/bundle-geometry.js（34 KB），几何、材质槽、空节点锚点与 4 条动画轨 100% 封装于 .glb 内；Three.js / R3F 仅作固定薄壳辅助展示。
* 专属驱动合并收口：保留 web/public/sv-bundle/BundleDriver.js 路径不动，将 VP01 的 p1/hotspot_p1.js（+4mm 槽位射线容差、1.2mm 按压反馈、3×2 键盘环绕与防穿模联动）直接并入 web/public/sv-bundle/ 既有驱动模块，严禁遗留独立沙箱脚本或新建平行驱动。
* Shopline OS 3.0 Sline 纯净度：统一双引号 Sline 语法与 {{#schema}}（清零 Liquid | default: 过滤器），动态数据仅用 textContent 更新，[data-action] * { pointer-events: none; } 保障点击响应率 100%。


________________


3. 令牌、DNA 强度档与 V1 升级配色体系（引用 PALETTE v1.2.1，本节零裸色值）
所有色彩以 PALETTE.json v1.2.1 为唯一真源，组件样式仅引用 var(--svd-*) / var(--sv-*) 双兼容变量，缺失时严禁回退纯黑。
3.1 授权 DNA 强度档与 VP01 V1 定型参数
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
	3.2 E0 不可动红线与 12 槽共享 PBR 材质标准（固化 D8 & V1）
* E0 锁定令牌：var(--svd-paper) / var(--sv-paper)（全局唯一暖纸画布）、var(--svd-paper-2) / var(--sv-paper-subtle)（托盘底面与次底面）、var(--svd-ink) / var(--sv-ink)（正文与主按钮实底）、var(--svd-seam-aura) / var(--sv-seam-aura)（深金属父级强制叠加锁死内光芯，对比度 >= 11.72:1 AAA）。
* 12 槽共享标准 PBR 材质上限：Child_Tray.glb（含全部雕刻与选项 B 四角闭合结构）总材质槽严格锁死为 12 <= 12：
   1. 五阶拉丝金属（5 槽）：mat_metal_recess、mat_metal_gunmetal、mat_metal_slate、mat_metal_steel、mat_metal_pewter；保持色相偏移 delta = 0（稳处金属色相带 216°–225°），目标相对亮度 Y 依次为 0.0105 -> 0.0352 -> 0.1180 -> 0.2850 -> 0.5050（相邻 L* 步距 [12.85, 18.82, 19.34, 16.10] 单调递增），粗糙度依次为 0.54 -> 0.45 -> 0.37 -> 0.30 -> 0.25 单调递减，金属度 0.50 -> 0.54 -> 0.60 -> 0.64 -> 0.66。（注：mat_metal_recess 在 GLB 线性浮点下色相为 223.66° 合规；若同步导出任何 8-bit 整数 CSS/2D 色表，须防整数舍入越带，取色相落在 216°–225° 内的整数对映值）。
   2. 暖纸双阶内腔（2 槽）：mat_paper_warm_wall（roughness = 0.76）、mat_paper_warm_floor（roughness = 0.94），metalness = 0，E0 暖纸基色分毫不改。
   3. 亮银折纸 SV 与物性商品基色（3 槽）：mat_sv_specular_silver、mat_mproto_natural_matte、mat_mproto_satin_accent；严守 metalRampGuard（亮银末段与锁死光芯 2px 内相邻像素 = 0，pewter 与亮银末段色差 DeltaE2000 >= 8.0）。
   4. 接缝双槽（2 槽）：mat_e2_seam_blue（beta = 0.42，季节切换仅改此单实例材质）、mat_e0_seam_aura_locked（锁死光芯，永不随季节改变）。
* 暖冷比与光学防黑：4000–4200K 五面柔光箱 PMREMGenerator IBL + ACESFilmicToneMapping，完整舞台帧实测暖冷比 W/C >= 1.60（实测 tray_view = 5.20、bay_grid = 3.68），pureBlackPct = 0.00%。
3.3 Cold P2 无白边 RGBA 同源渲染规范（固化 D7 & VP01 & 选项 B）
* 6 张沉睡图 SV_CHILD_COLD_P2_01..06.webp 必须由 已完成选项 B 四角闭合的终版 Child_Tray.glb 在同源 4000–4200K 光棚下按 90° 正交俯视（隐藏盒盖、第 N 格放置对应商品、透明底）离线重烘生成：
   * 四周边框 borderAlphaMax = 0；半透明边缘执行 4 邻域 defringe，外环 3px 高光压回外沿钢色，边缘近白像素占比 = 0.0%，俯视外倒角四角完全闭合无缝，贴合暖纸面与 84:16 深金属侧栏均无白框。
   * 同源区域 DeltaE2000 <= 2.0（WebP 编码色差 <= 0.5），单张体积建议 <= 15 KB（硬上限 <= 90 KB）；S0 初始态严格保持 0 WebGL · 0 GLB（canvas = 0，getContextCalls = 0）。


________________


4. 状态机与 3 秒静默降级链
* Mother（9 态）与 Child/Promote（12 态，含 S0..S5）：完整继承 L5@v02 §4.1–§4.2 状态名与无死胡同回退契约（S4 按 Esc 精准归还焦点至原触发冷卡，S5 60s 执行 dispose() 几何回归基线 ±2）。
* 六级页面降级链（L0 -> L5 · 纯 .glb 直退海报）：
   * L0：纯 .glb 主路径 + bundle Worker 实时数据驱动 bay_1..bay_6 挂载。
   * L1（V-P5）：Worker 请求 >3000ms 超时 / 5xx / 畸形 / CORS 拦截，或 .glb 404 / 损坏 / 超 300MB / >3000ms 超时，一律在 <=3000ms 中止并静默回退本地 2D Poster + View Full Poster（零程序化 JS 几何、零转圈、零白屏、零报错）。
   * L2：跨池或指派池缺席时隐藏对应扩展区；L3：shipping-intelligence 缺席时整条隐藏 Trust 50 与 Ecosystem Slot（零 · ·）；L4：?sv_3d=off 或无 WebGL 时降级同源静态平面托盘与 Cold P2；L5：noscript 退回原生 HTML 清单与真 <a> 链接。
* 六大运行总闸：?sv_kv=off · ?sv_season=off · ?sv_3d=off · ?sv_motion=off · ?sv_agent=off · ?sv_mock=1（生产构建期剔除）。


________________


5. 真实数据契约与全站连接台账（固化 D9 · 对齐 ENDPOINTS v3.5）
* 真实 bundle Worker 只读链路：通过主题设置 sv_endpoint_bundle -> [data-sv-dna] data-endpoint-bundle -> SpaceVanta.api.get('bundle', ...) 只读消费线上公共路由（无 /api 前缀）：
   * GET /bundle/pool?count=6（实时套装与商品池，驱动 bay_1..bay_6 挂载；R5 确认：在 Worker 暂未返回 glb/mProtoId 期间，按 MODEL_MANIFEST.json 动态映射，驱动兼容从 [data-sv-dna] 回读 data-models-base）。
   * GET /bundle/offer?count=6（实时周期档位与折扣码）、GET /bundle/featured、GET /bundle/set?collection=...&count=6。
* 连接登记（links/LINKS.md）：bundle、bundle-worker-data、models-base、bundle-models-child-tray、shipping-intelligence、market-festival、mto-status、promotion 标 LINKED；未开放 mto-model、catalog 标 DEFERRED，必过 scripts/links_check.py。
* 受保护数据零触碰：严禁修改 protected-data.json、现有 shipping details、D1 机制设置与 checkout*；改后端走 requests/BACKEND/，改默认外 Cloudflare 配置（如 R2 对象 Content-Type: model/gltf-binary 批量规则）走 requests/CFOPS/。


________________


6. ASSET_MAP、VP01 细节雕刻（强制选项 B 四角闭合）与 P1 热点规约
6.1 核心模型资产与 MODEL_MANIFEST.json 规约（唯一施工方 Antigravity）
每个模型目录必配 MODEL_MANIFEST.json（含 file、id、r_tier、store: "R2"、key、sha256、bytes、in_repo）；R2 桶 sv-models 走自定义域 https://assets.spacevanta.com/（严禁 r2.dev），转正后正式键前缀统一为 sv-model/assets/bundle/ 与 sv-model/product/<商品>/（严禁残留 _candidates/VP/ 沙箱键；切换期兼容保留旧 m/bundle/ 键不断链）：


资产 ID
	类别
	r_target
	刚性几何、材质与节点规格
	热点与动效契约
	降级与三层闸要求
	Bundle_MOTHER.glb
	生态不可见装配根
	r1
	固化 D1：显式导出 ["Bundle_MOTHER", "anchor_A", "anchor_B", "anchor_C"]；0 tris / 0 mats / 0 shadows；坐标 A[0,0.036,-0.105]、B[-0.124,0.022,0.082]、C[0.124,0.010,0.082]，顺序 A->B->C->A，anchorBRotor: false
	生产态 hotspot_min = 0
	Gate A/B/C 全通
	Child_Tray.glb（lod0/1/2）
	生态 Hot 托盘 + 铰链盖 + SV + 精雕闭合
	r2
	固化 D6+D8+VP01+选项B：MV-02 临界阻尼底座 + MV-01 三处精雕 + VP01 5 组雕刻 + 选项 B 外倒角四角斜接闭合；共享材质槽 12 <= 12；LOD0 <= 1,920 tris、LOD1/LOD2 <= 1,640 tris（单文件 <= 300MB）
	HS_BAY_GRID + HS_SV_CREST（含 P1 精修）+ 4 条 C1 内置动画轨 + 闭盖操作自动开盖至 72°
	r2 -> r1 -> Poster (<=3s)；Gate A/B/C 0 Errors
	SV_MP_SKU_01..09_v01（lod0..2）
	M-Proto 商品原型（9×3=27 件）
	r1–r2
	固化 D3：bayAutoMountAdapter 按 80×86×28.5mm（safetyMargin = 2.0mm）自动居中 X/Z、贴底 bbox.min.y === 0、仅超尺寸等比缩入；accessor bounds 无损校准
	随 bay_1..6 聚焦与按压抬升 1.2mm
	Gate A/B/C 27/27 0 Errors
	SV_CHILD_COLD_P2_01..06.webp
	Cold P2 90° 正交 RGBA 映射图
	r1（S0）
	固化 D7+VP01+选项B：基于选项 B 四角闭合终版 Child_Tray.glb 同源重烘；borderAlphaMax = 0、边缘白边 0.0%、DeltaE2000 <= 2.0
	卡内 3 热区 >=44px；点映射体触发 S0->S3
	S0 下 0 WebGL / 0 GLB
	AGENT_SLOT_BUNDLE_G0
	智能模型（伪智能体）G-0 槽位
	G-0
	固化 D5：右下安全区 90px 空心虚线圈（375px 零裁切）；登记入 design/smart-model/SMART_MODEL_REGISTRY.md
	只读入站 focus_bay / focus_sv / toggle_lid，出站 state_snapshot；llmCallsCount === 0
	?sv_agent=off display:none 无痕折叠
	6.2 细节雕刻节点与「选项 B · 外倒角四角斜接闭合」硬性规格
正式版 Child_Tray.glb（lod0 / lod1 / lod2）必须包含 5 组 extras.sculpt = true 雕刻节点，并严格落实用户拍板的 选项 B（转正补四角闭合）：


1. sculpt_chamfer45_tray（托盘外沿 45° 倒角高光棱 · 强制四角闭合）：挂载于 Child_Tray，复用材质 mat_metal_pewter，宽 2.8mm。选项 B 执行标准：消除沙箱版四角斜接三角缺口——将四边倒角条带两端按精确 45° 角平分线共顶点梯形斜接闭合（+0 tris），或在四角并入 4 枚同材质（mat_metal_pewter）精确 45° 非重叠微型斜接角块并合并入同一 Mesh buffer（+24~32 tris，零新增 Draw Call、零新增材质槽）。严禁相邻条带直接穿插产生共面 Z-fighting；在 100% / 200% / 300% chamfer_waist_closeup 特写下四角必须完全闭合、零缺口、零闪烁。
2. sculpt_chamfer45_lid（盒盖外沿 45° 倒角高光棱 · 强制四角闭合）：挂载于 lidPivot（随盒盖 0°/12°/72° 刚性旋转），复用材质 mat_metal_pewter，宽 2.8mm。选项 B 执行标准：与托盘一致执行四角精确 45° 斜接共顶点闭合或并入 4 枚同材质微型斜接角块，开合全程零穿模、四角零缺口。
3. sculpt_waist_seam_groove（盒身腰线暗槽）：挂载于 Child_Tray，复用材质 mat_metal_recess，位于 y = 18mm、高 1.6mm、外凸 0.5mm，四角连续闭合。
4. sculpt_waist_seam_aura（深金属腰线锁死光芯丝线）：挂载于 Child_Tray，复用材质 mat_e0_seam_aura_locked，宽 0.3mm 居中嵌于腰线，保障深金属父级 AAA 对比度。
5. sculpt_sv_fold_ridge_layer（无底座 78×72mm SV 断裂缝平行折峰高光棱 · lod0）：挂载于 svLogoGroup，复用材质 mat_metal_pewter，8 条微棱平行紧贴 4 条断裂缝两侧（偏转角 0° / 70.69° / 4.42° / 22.94°），所有顶点 y >= 0.004m、bbox.min.y = 0 无底座；严禁加回任何矩形底缘外框。
6.3 P1 热点精细度、4 条 C1 动效与双端相机冻结参数（L3 r2）
* P1 热点精修（并入 web/public/sv-bundle/）：
   * 冻结热点组 ["HS_BAY_GRID", "HS_SV_CREST"]，零新增热点、零裸色值（焦点环读取 --sv-seam-aura）。
   * HS_BAY_GRID：bayHalfExtentM = [0.040, 0.012, 0.044]，每侧外扩 hitPadM = +0.004m（+4mm 容差），双端屏幕投影强制 >= 44px；按压反馈 pressLiftM = +0.0012m（按下 120ms / 释放 160ms，减动效 0ms）；支持 3×2 网格方向键环绕与 Home/End 导航；英文提示 "Tap a bay to add, swap or remove · Arrow keys to move, Enter to select"；0° 或 12° 触发时强制自动先开盖至 72°。
   * HS_SV_CREST：hitRadiusM = 0.034m，触控 >= 44px，开盖态触发自动先闭盖至 0° 并缓动切至约 70° 斜俯角特写；英文提示 "Tap the SpaceVanta crest to view the origami seam"（SpaceVanta 带不翻译属性）。
* 4 条内置 C1 动效与三组双端相机坐标：严格保持 L5@v02 §6.2–§6.3 冻结坐标与临界阻尼无过冲曲线（?sv_motion=off 全为 0ms 直切）。


________________


7. FLOWCONTRACT（固定八节）
完整继承 L5@v02 §7.1–§7.8 入口、前置、主流程、分支（严守 D-09 Trust -> Motivate -> Remember 顺序与 Mobile 375px 方案 D1 + F2 混搭 MTO 轻提示 + 混合车三直通分支）、失败、降级、退出与非 PII 遥测（geoSource: "pure_glb_thin_shell"），线上 bundle Worker 请求统一带 3000ms 硬超时静默降级器。


________________


8. 转正交付验收清单（施工方更新 verify/ag/VERIFY_bundle.md）
1. 治理前置门禁：确认 requests/P1/bundle-child-u1-rerun-v01.review.md、.approval.md、L4 复核记录及本 L5@v03 已先经 design/ 与 gov/ 分支落入 main（原 .request.md 零改动），request_check.py 通过。
2. 选项 B 四角闭合与重烘验真：提交闭合后的 chamfer_waist_closeup 100% / 200% / 300% 对比图确认托盘与盒盖四角零缺口、零 Z-fighting；提交重烘后的 6 张 SV_CHILD_COLD_P2_01..06.webp 核验报告（borderAlphaMax = 0、白边 0.0%、DeltaE2000 <= 2.0、S0 0 WebGL）。
3. 三层技术闸全绿：正式路径下全量 .glb 与 MODEL_MANIFEST.json 跑通 Gate A（model_gate.py EXIT=0）、Gate B（glTF-Validator 0 Errors / 0 Warnings）、Gate C（GLTFLoader + useGLTF 双引擎加载与 4 类异常海报降级全通）。
4. 协议 11 v2.0 先清后交：100% 删除范围内全部 _trial/、沙箱临时脚本与旧候选残留（保留 L5@v01..v03 不动）；签发含合法 TREE_PATH（sv-models/生态业务模型/bundle/A/U2/V1/L5@v03/正式交付/）的 delivery/<分支>/FINAL.md 与 MANIFEST.md（记 GEMINI_DRIVE_UPLOAD: ACTIVE），通过 scripts/delivery_final.py check，三端一致交付。


________________


9. 禁止项与后续演进规则
* 绝对禁止项：禁触碰 checkout*、protected-data.json、现有 shipping details 与未获批 workers/；禁 r2.dev；禁违背 KV 五禁；禁 LLM 实时工具调用或化身；禁恢复 bundle-geometry.js；禁就地修改 L5@v01 / L5@v02 / L5@v03。
* 后续演进（协议 06 / 07 / 08）：L5@v03 三端合入后，后续第二代（序列 B）或新增 V1/V2/P1/P2/POSS 探索，一律严格走「申请（双端同步 + SHA256）-> Gemini 复核 -> 用户批准」链条后方可执行。