<!-- 落库来源：Google Drive 文档 1pL1WjkuWhtWKuA9b4D5NHdmWbkHzb4O65ak-LO1fx1Q（txt 导出逐字转存；design/ 分支按用户文字/Drive 交接规则落库，2026-12-01） -->

L4_REVIEW_bundle_VP01_P1_V1_sculpt.md（序列A · Bundle 子模型 P1+V1+细节雕刻 VP01 L4 复核报告）
* SERIES_ID: 序列A（第一代 Bundle 全生态 3D 模型 · Series A）
* REQUEST_ID: bundle-child-u1-rerun-v01（P1 热点精细度 + V1 配色进一步升级 + 细节雕刻升级）
* SANDBOX_PATH: u-runs/ag/VP/P1/bundle-child-u1-rerun-v01/
* BASE_LINE: D8 12 槽 Child_Tray（U1-bundle-R1 · L5@v02 · L3 r2）+ SV_CHILD_COLD_P2_v01
* REVIEWED_PACKAGE: bundle-child-u1-rerun-v01_VP01.zip（Drive 实包 4,183,287 B）+ VP_REPORT.md
* REVIEW_DATE: 2026-12-01
* QUOTA_USED: 约 110,000 / 150,000 CAP（合规，未超 CAP，未挪用 POOL_SUBMIT_RESERVE）


L4_RESULT: PASS VP_ADOPTION_STATE: READY_FOR_USER_ADOPTION（技术与视觉实测通过；按 06_变体与精细度协议_v1.0 §3.8，待用户批复「批准采用 VP01」并签发新 L5@v03 后进入协议 11「先清后交」三端正式交付）


________________


一、L4 逐维复核总表（只认证据，独立脚本复算核验）
复核维度
	实测数据与 Python 独立复算结果
	判定
	1. V1 · 配色进一步升级（PALETTE v1.2.1）
	bundle_mto 档位（alpha = 0.16、beta = 0.42、delta = 0.0）：五阶金属相邻 L* 步距由 [8.94, 18.49, 19.67, 15.73] 拉开至 [12.85, 18.82, 19.34, 16.10]（最暗两阶 recess -> gunmetal 阶差提升 +43.7%），L* 单调递增、粗糙度 0.54 -> 0.45 -> 0.37 -> 0.30 -> 0.25 单调递减；暖纸双阶 E0 色值锁死不变（墙/底粗糙度拉开至 0.76 / 0.94）；seam-aura 叠 gunmetal 对比度 11.72:1（AAA）、叠 recess 16.61:1（AAA）；metalRampGuard 相邻 2px 像素 = 0（pewter 对 #DBD9DA DeltaE2000 = 8.3）；完整舞台帧暖冷比 tray_view = 5.20、bay_grid = 3.68（公式复算 W/C = 2.36 >= 1.60）
	PASS
	2. 细节雕刻升级（几何与材质预算）
	新增 5 组 extras.sculpt = true 精雕节点（托盘/盒盖 2.8mm 宽 45° 倒角棱、18mm 腰线深槽、腰线 0.3mm seam-aura 光芯丝线、SV 4 条断裂缝平行折峰高光棱，并自检剔除异物感矩形底框）；LOD0 1,848 tris（+288 tris，128,228 B），LOD1/LOD2 1,560 tris（115,096 B），远低于单文件 300MB 上限；共享 PBR 材质槽严格保持 12 <= 12；Bundle_MOTHER 保持 0 tris / 0 mats / anchor_A,B,C 零触碰
	PASS
	3. Cold P2 沉睡子模型（RGBA 去白边 · 0 WebGL）
	SV_CHILD_COLD_P2_01..06_VP01.webp 由 Child_Tray_VP01.glb 同源 90° 正交渲染：四周边框 borderAlphaMax = 0，外环 3px 高光压回钢色 + 4 邻域 defringe，边缘近白像素占比由 17.7% 降至 0.0%，深金属 84:16 侧栏贴合无白框；同源 DeltaE2000 = 0.0、WebP 编码 DeltaE2000 = 0.259–0.335 <= 2.0；单张 3.4–4.6 KB；375x812@3x 与 1440x900@2x 实测 canvas = 0、getContextCalls = 0、零横滚、6/6 解码成功
	PASS
	4. P1 · 热点精细度（不新增热点体系）
	p1/hotspot_p1.js 严格复用冻结组 HS_BAY_GRID + HS_SV_CREST 与既有 4 条 C1 动效，零新增热点体系、零裸 hex；bay_1..6 运行时包围盒外扩 +4mm 容差，双端触控投影均远大于 44px，射线命中 6/6 正确；3x2 方向键环绕与 Home/End 键盘导航、0°/12° 闭盖触发 HS_BAY_GRID 自动开盖至 72° 防穿模、1.2mm 按压抬升反馈及英文提示词全通
	PASS
	5. 三层技术闸（Gate A / B / C）与安全红线
	Gate A scripts/model_gate.py EXIT=0（MODEL_MANIFEST.json 对齐 sv-model/assets/bundle/ 新前缀，零 r2.dev）；Gate B glTF-Validator 3/3 0 Errors / 0 Warnings；Gate C three r187 GLTFLoader + R3F useGLTF 4/4 加载通过且 4 类异常（404/损坏/503/>3s）100% 静默回退海报零白屏；默认市场 hk + 英文内容对齐，checkout*、KV、protected-data.json 零触碰
	PASS
	

________________


二、复核揪出的 4 项工程细节与治理卡点（转正合入主干前处置规约）
1. 治理闸门卡点（必办，解除 request_check.py 阻断）
* 补齐库内 .review.md 与前置合入顺序：已同步签发 bundle-child-u1-rerun-v01.review.md。按 06_变体与精细度协议_v1.0 §3.4–§3.5，须先由 design/ 与 gov/ 分支将 requests/P1/bundle-child-u1-rerun-v01.review.md 与 .approval.md 合入 main 基线，再合入 VP 运行产物与正式转正分支。
* 申请单 SHA-256 双锚定说明（严禁改动原 .request.md）：原件文件整体实测 SHA-256 为 89164ff6b5b18bc4722f89f93ff87055a1a2b7b8db762a9f9a79efd615166835（Drive 与库逐字节一致），文内自声明字段 038366641a7d442a2e1ff15afb51d976f3c98a572f9f6d78c91efae3219cdbef 为嵌入该行前的正文哈希。按协议不得修改已提交 .request.md，已在 .review.md 中双锚定备查；若 request_check.py 强校验该字段，由 gov 分支在审批侧对齐校验规则。
* 采用升版 L5@v03（协议 06 §3.8 & 协议 11）：变体成果不原地修改 L5@v02；用户批复「批准采用 VP01」后，新增不可变 L5@v03 落位（正式交付树路径对齐 sv-models/生态业务模型/bundle/A/.../L5@v03/正式交付/）。
2. 模型与代码转正收口细节（可选优化 / 转正必对）
* 外倒角四角细微斜接缝（可选微修）：sculpt_chamfer45_tray 与 sculpt_chamfer45_lid 为防穿插留有斜接间隙，100%/200%/300% 近景四角可见微小三角缝；若用户要求完全闭合，转正时补 4 枚同材质（mat_metal_pewter）微型角块（+24~32 tris，材质槽仍为 12）。
* p1/hotspot_p1.js 收口入既有专属驱动：转正落盘时须将 hotspot_p1.js 的命中盒与反馈参数并入 web/public/sv-bundle/ 既有驱动模块，不新增第二套平行驱动，并将 MODEL_MANIFEST.json 中 _candidates/VP/ 临时键切换为正式键 sv-model/assets/bundle/。
* 低明度 8-bit 整数色相量化提醒：mat_metal_recess 在 GLB 线性浮点下对应浮点 sRGB [23.73, 26.24, 32.95]，色相 223.66° 严格处于 216°–225° 带内；但四舍五入为整数 rgb(24, 26, 33) 时色相为 226.67°。GLB 无需重导，但若同步写入任何 2D/CSS 整数色表，须取 rgb(24, 27, 33)（H=220.00°）防量化越带。
* 真机物理 GPU 高 DPI 验真与 LOD2 独立减面留痕：当前 DPR 1/2/3 渲染均跑在云端 SwiftShader 软光栅（且 dpr1 含 1 条静态测试服缺 favicon.ico 的无害 404 记录），物理 GPU 真机防闪烁验证与 lod2 进一步独立减面维持既有非阻塞跟进项。