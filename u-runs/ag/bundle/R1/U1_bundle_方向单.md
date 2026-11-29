U1_bundle_方向单.md（Bundle 全生态 U1 正式方向单 · R1 · 方案 1 双合体 · 总协议 v3.0 + 11/12/13 对齐版）
* 轮次与状态：R1 · APPROVED_BY_USER（2026-11-29 协议全量对齐完成，准予启动 U2）
* 依据协议：SpaceVanta 总协议 v3.0（00–13 全套）· 迭代自动化协议 U1–U3 v2.0（07 · model 档位）· 全局协议 v2.0（10）· 交付协议（三端）v1.0（11）· 模型资产与全局驱动层协议 v1.0（12）· 路径配置协议（13）· DNA 与全局色调 v1.1 · PALETTE v1.2.1
* 锚定手稿：L5@v02（Drive sv-model/bundle/L5/v02/L5_bundle_v02_手册.md · 不可变）
* 优胜母本决策（方案 1 双合体）：裁定 MV-02（112.6 KB / 1,320 tris / 75 GPU 几何 / 临界阻尼 ω=6.5 无过冲四轨）为架构母本，在 D6 定向嫁接 MV-01 三处精雕件（三段式锡银铰链轴节、腰线暗槽、盖缘亮钢折光棱与五阶粗糙度阶梯），并在 D8 合并 37 个冗余材质槽至 ≤12 个共享 PBR 材质槽。
* 源版本全量备份：Drive sv-model/bundle/_BACKUP_PRE_U1_L5v02/（含 L5@v02 源手稿、bundle-L5v02.zip、bundle-models-L5v02.zip、变体全包与 VERIFY 备份，随时可一键回退）
* 施工与沙箱权限：唯一工程施工总方 Antigravity（分支 ag-u/bundle-U1，只写 u-runs/ag/、学习记录与申请文件，严禁改主干源码）；若算力不足，按总协议 v3.0 §2 在 TRACK 写 STATUS: HANDOVER 后由 Cursor 在 cu-u/bundle-U1 接管指定 SCOPE（用量计入同一 1M 总额）。成果须经用户逐项「批准 U3-X」并过 L4 复核（L4_RESULT: PASS）后清理 _trial/，按协议 11 三端交付。
一、限额与四池机器可读头（供 scripts/u_quota.py check-sheet 校验）


SHEET_ID: U1-bundle-R1
MODULE: bundle
PROFILE: model
ROUND: R1
PROTOCOL_ALIGN: v3.0+11+12+13
STATUS: APPROVED_BY_USER
APPROVED_AT: 2026-11-29
BASE_L5: L5@v02
BASE_VARIANT_WINNER: MV-02 (graft MV-01 micro-relief + D8 material merge)
TOKEN_QUOTA: 1000000
POOL_OVERHEAD: 50000
POOL_DIRECTIONS: 750000
POOL_FOLLOWUP: 150000
POOL_SUBMIT_RESERVE: 50000


DIR|D1|缺陷|ag|S|40000|对齐 Bundle_MOTHER.glb 与 MODEL_MANIFEST.json 显式导出 anchor_A/B/C 节点名，同步巡检 10_全局协议品牌词 translate="no" 与 sv-core.js 默认市场 us
DIR|D2|缺陷|ag|M|75000|剥离前端冗余程序化几何 bundle-geometry.js，收口为 100% 纯 .glb 主体 + V-P5 本地 2D Poster 薄壳（保留既有专属驱动路径 public/sv-bundle/ 不动，满足 3s 超时静默回退）
DIR|D3|功能|ag|L|150000|深化 6 格动态挂载扩容机制（任意外部 SV_MP_SKU_*.glb 按 bbox.min.y=0 自动居中贴合与容差自适应，全量补齐 MODEL_MANIFEST.json 与技术闸 A/B/C 实测）
DIR|D4|功能|ag|M|75000|对齐协议 12 §3/§5：默认 R2 桶 sv-models（assets.spacevanta.com/m/bundle/*.glb，禁 r2.dev）热切换压测，登记 links/LINKS.md，默认外配置走 requests/CFOPS/（严守 KV 五禁）
DIR|D5|功能|ag|S|40000|预埋智能模型（伪智能体）G-0 入口槽位与只读事件契约，升级汇入 design/smart-model/SMART_MODEL_REGISTRY.md（保留旧 AGENT_ASSET_REGISTRY 受保护，零 LLM 实时工具调用、零化身、零 fact）
DIR|D6|展示|ag|M|75000|以 MV-02 轻量化临界阻尼为母本，定向嫁接 MV-01 三段锡银铰链轴节、腰线暗槽、盖缘亮钢折光棱与五阶粗糙度阶梯，并补齐高 DPI 真机（非仅 SwiftShader）70° SV 特写无锯齿闪烁验真
DIR|D7|展示|ag|M|75000|优化 Cold P2 90° 俯视 2D 映射卡与 S0→S2→S3 视角倾转同相色差（ΔE≤2）及 375px 首屏 LCP 体积（S0 保持 0 WebGL / 0 GLB，严守 D-09 顺序）
DIR|D8|优化|ag|M|75000|合并 Child_Tray.glb 中 37 个冗余 PBR 材质槽至 ≤12 个共享标准材质槽（同色阶金属、双阶暖纸、唯一 E2 接缝材质），通过技术闸 C（GLTFLoader + useGLTF 双实测）降低移动端 Shader 编译与 Draw Call 开销
DIR|D9|功能|ag|M|75000|U2实机实测 worker - bundle 连接配置：Bundle 3D模型（Mother/Hot/Cold）商品数据全量从已开放 bundle Worker 实时拉取并驱动 bay_1..6 挂载，登记 links/LINKS.md，实测连通耗时与 3s 超时静默降级写入 verify/ag/VERIFY_bundle.md

预算核算：9 条方向合计 680,000 ≤ POOL_DIRECTIONS (750,000)，方向池预留 70,000 缓冲；四池合计 50,000 + 750,000 + 150,000 + 50,000 = 1,000,000；单方向均未超 S(40k) / M(75k) / L(150k) 上限；POOL_SUBMIT_RESERVE (50,000) 严禁挪用。
二、逐方向假设、E1 边界约束与早停条件




方向 ID
	类别 & 档位
	核心假设（改什么 → 预期改善）
	E1 边界与不可动红线（E0 + 10/11/12/13）
	停止条件（低收益早停 / 验收门禁）
	D1
	缺陷 · S (40k)
	显式导出 Bundle_MOTHER.glb 的 anchor_A / anchor_B / anchor_C 节点名并登记入 MODEL_MANIFEST.json；巡检 BRAND_TERMS.json 品牌词属性与默认市场 us → 消除锚点元数据偏差并满足全局合规
	严守 Bundle_MOTHER 0 三角 / 0 材质 / 0 阴影、顺序 A→B→C→A、anchor_B 无 Rotor；SpaceVanta / Space Vanta 必带 translate="no" class="notranslate"
	导出清单与运行时 getMotherInspection() 100% 匹配、品牌词与默认市场校验全绿即停
	D2
	缺陷 · M (75k)
	剥离 34KB 前端程序化几何 bundle-geometry.js，收口为 100% 纯 glTF 2.0 .glb 主体 + V-P5 本地 2D Poster 薄壳 → 符合协议 12 §1/§4，后续迭代仅换 .glb
	既有 public/sv-bundle/ 专属驱动路径保持不动（协议 12 §4 & 13）；驱动层永不抛错、不阻塞首屏、3 秒超时静默回退；严守 V-P5 降级
	移除后全量回归 V-01..V-12 与 V-P5 通过即停；若引发降级断链立即早停报告
	D3
	功能 · L (150k)
	标准化 bay_1..bay_6 外部 .glb 自动挂载适配器（bbox.min.y=0 贴底居中 + 槽位容差自适应）并全量补齐 MODEL_MANIFEST.json 与技术闸 A/B/C → 跨品类商品（咖啡杯/巧克力/抹茶脆片 LOD2）免改代码直入
	不改 E0 与 Hot 预算（单屏 ≤1、全站 ≤4）；保持闭盖编辑自动先开盖至 72° 防穿模联动；技术闸 A（model_gate.py）与 C（GLTFLoader + useGLTF 双测）必过
	9 款现有 SKU + 2 款异形占位 GLB 零穿模挂载、MODEL_MANIFEST.json 与双引擎实测通过即停
	D4
	功能 · M (75k)
	实测默认 R2 桶 sv-models（https://assets.spacevanta.com/m/bundle/*.glb）及多后端超时熔断，登记 links/LINKS.md → 验证零改驱动层源码切换存储并补齐全站连接台账
	生产严禁 r2.dev；默认外配置必走 requests/CFOPS/ 经用户批准；严守 KV 五禁与 protected-data.json / checkout* 零触碰；动 Worker 必走 requests/BACKEND/
	links/LINKS.md 过 scripts/links_check.py、默认 R2 路由与断网 V-P5 实测通过即停
	D5
	功能 · S (40k)
	预埋智能模型（伪智能体）G-0 入口槽位与只读事件契约（focus_bay / focus_sv / toggle_lid），汇入 design/smart-model/SMART_MODEL_REGISTRY.md → 对齐协议 02 v2.0
	严禁 LLM 实时工具调用、零化身、零交易 fact；保留旧 AGENT_ASSET_REGISTRY_bundle.md 受保护不动；375px 右缘不裁切，?sv_agent=off 无痕消失
	事件契约与 SMART_MODEL_REGISTRY 对齐且 ?sv_agent=off 实测通过即停
	D6
	展示 · M (75k)
	以 MV-02 轻量化临界阻尼为母本，嫁接 MV-01 三段锡银铰链轴节、腰线暗槽、盖缘亮钢折光棱与五阶粗糙度阶梯 → 兼得 ~130KB 轻体量、无过冲阻尼与 +70% 精雕锐度
	严守 PALETTE metal 216–225°、W/C ≥ 1.60、pureBlackPct = 0.00%、SV 78×72mm 无底座 local Y=+0.0062m 零穿模、r_target=r2（零 r3 外溢）
	必须提交真实高 DPI 屏（非仅 SwiftShader）70° SV 特写无亮棱锯齿闪烁验证 + 16 段圆柱 200% 无折棱验证；超 1,700 tris 或出现闪烁即早停微调
	D7
	展示 · M (75k)
	优化 Cold P2 90° 俯视 2D 映射卡与 S0→S2→S3 视角倾转同相色差与 375px 首屏体积 → 消除升维闪跳并提升移动端快流量承接（D-08b）
	S0 严格保持 0 WebGL · 0 GLB · 0 阴影 · 0 旋转；严守 D-09 顺序（Trust → Motivate → Remember）与币种/Stripe 仅本地币种红线
	实测 ΔE ≤ 2、375px 零横滚且首屏体积净降即停
	D8
	优化 · M (75k)
	将 Child_Tray.glb 中 37 个独立 PBR 材质槽合并为 ≤12 个共享标准材质槽（五阶金属各 1、双阶暖纸各 1、SV 亮面/银棱、唯一 E2 接缝与锁死光芯）→ 降 Shader 编译与 Draw Call，E2 换缝仅改单实例
	合并后五阶明度阶差不得退化（stdLum 不低于 MV-02），E0 锁定令牌不可污染，dispose() 内存回归 ±2；必过技术闸 C（GLTFLoader + useGLTF 帧率/耗时双实测）
	材质槽实测 ≤12、Draw Call 下降、双引擎实测通过且视觉零退化即停
	D9
	功能 · M (75k)
	实机接入并验证已开放的 bundle Worker（经 endpoints.json 键名 bundle.resolve / quote / rules / cross_pool / assigned_pool / curated_sets）→ Bundle 3D 模型内 6 格商品清单、SKU 映射、指派单池与跨池数据 100% 由 bundle Worker 动态下发，消除本地写死商品列表与假数据
	按协议 12 §5 在 links/LINKS.md 登记 LINK|bundle-worker-data|worker|bundle|LINKED|-|...；严守驱动层永不抛错、不阻塞首屏、3s 超时静默回退；零硬编码价格/SKU；严守 protected-data.json 与 checkout* 零触碰、KV 五禁；只读调用不私改 Worker 代码（改动必走 requests/BACKEND/）
	在 verify/ag/VERIFY_bundle.md 如实记录实机连通状态、HTTP 耗时(ms)、Worker 返回 SKU 动态驱动 bay_1..bay_6 挂载成功及模拟 >3s 超时/5xx 静默降级无白屏（零 undefined / 零残缺 · ·），且 scripts/links_check.py 全绿即停
	三、总协议 v3.0（10/11/12/13）U2 执行与 U3 交付硬规
1. 沙箱与试验隔离（协议 07 & 11）：Antigravity 仅在 ag-u/bundle-U1 分支运行，试验产物写入 u-runs/ag/ 与 _trial/，严禁修改主干源码、L5/v02/、protected-data.json 及 checkout*。
2. 三层技术闸与清单（协议 12）：每目录配 MODEL_MANIFEST.json（登记 file/id/r_tier/store/key/sha256/bytes，>90MB 标 in_repo:false）；跑通闸 A（scripts/model_gate.py）、闸 B（glTF-Validator）及闸 C（three.js GLTFLoader + react-three-fiber useGLTF 双引擎实测并写入 verify/ag/VERIFY_bundle.md，含 D9 实测 worker - bundle 实时连通与 3s 超时静默降级日志）；同步登记 links/LINKS.md。
3. 逐项记账与空转红线（协议 07）：每方向一条运行记录（SHEET/DIR_ID/POOL/TOKENS_USED/RESULT）；单轮空转生 ALERT_IDLE_R1.md（需用户于 gov/ 签发 RESUME_APPROVED_R1.md）；连续两轮空转自动退回 Gemini 重做 U1。
4. 先复核后清理与三端交付（协议 11）：U2 完工提交汇总与实机证据 → 用户逐项批复「批准 U3-D1 .. U3-D9」→ Gemini L4 复核记入 L4_RESULT: PASS → 清理全部 _trial/ 并写 delivery/<分支>/FINAL.md 过 scripts/delivery_final.py check → GitHub 完整版 PR + Drive 备份（DRIVE_SYNCED: yes）+ 对话增量包三端同发。若产生结构性成果，以新增 L5/v03/ 留档，永不覆盖 L5/v02/。