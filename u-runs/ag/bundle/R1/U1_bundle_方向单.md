# **U1\_bundle\_方向单.md（Bundle 全生态 U1 正式方向单 · R1 · 方案 1 双合体）**

* **轮次与状态**：R1 · APPROVED\_BY\_USER（2026-11-29 用户已批准开跑 U1）  
* **依据协议**：SpaceVanta 总协议 v3.0 · 迭代自动化协议 U1–U3 v2.0（model 档位）· Gemini 模型与智能模型设计协议 v2.0 · PALETTE v1.2.1 · DNA 与全局色调 v1.0  
* **锚定手稿**：L5@v02（Drive sv-model/bundle/L5/v02/L5\_bundle\_v02\_手册.md · 不可变）  
* **优胜母本决策（方案 1 双合体）**：裁定 MV-02（112.6 KB / 1,320 tris / 75 GPU 几何 / 临界阻尼 ω=6.5 无过冲四轨）为架构母本，在 D6 定向嫁接 MV-01 三处精雕件（三段式锡银铰链轴节、腰线暗槽、盖缘亮钢折光棱与五阶粗糙度阶梯），并在 D8 合并 37 个冗余材质槽至 ≤12 个共享 PBR 材质槽。  
* **源版本全量备份**：Drive sv-model/bundle/\_BACKUP\_PRE\_U1\_L5v02/（含 L5@v02 源手稿、bundle-L5v02.zip、bundle-models-L5v02.zip、变体全包与 VERIFY 备份，随时可一键回退）  
* **施工与沙箱权限**：主执行方 Antigravity（分支 ag-u/bundle-U1，只写 u-runs/ag/、学习记录与申请文件，严禁改源码）；若算力不足，按总协议 v3.0 §2 在 TRACK 写 STATUS: HANDOVER 后由 Cursor 在 cu-u/bundle-U1 接管指定 SCOPE（用量计入同一 1M 总额）。成果须经用户逐项「批准 U3-X」后方可由施工分支合入。

# **一、限额与四池机器可读头（供 scripts/u\_quota.py check-sheet 校验）**

```
SHEET_ID: U1-bundle-R1
MODULE: bundle
PROFILE: model
ROUND: R1
STATUS: APPROVED_BY_USER
APPROVED_AT: 2026-11-29
BASE_L5: L5@v02
BASE_VARIANT_WINNER: MV-02 (graft MV-01 micro-relief + D8 material merge)
TOKEN_QUOTA: 1000000
POOL_OVERHEAD: 50000
POOL_DIRECTIONS: 750000
POOL_FOLLOWUP: 150000
POOL_SUBMIT_RESERVE: 50000

DIR|D1|缺陷|ag|S|40000|对齐 Bundle_MOTHER.glb 与 asset.json 显式导出 anchor_A/B/C 节点名（消除 Bundle_MOTHER_1 微瑕）
DIR|D2|缺陷|ag|M|75000|剥离 34KB 前端程序化几何 bundle-geometry.js，收口为 100% 纯 GLB 主体 + V-P5 本地 2D Poster 薄壳
DIR|D3|功能|ag|L|150000|深化 6 格动态挂载扩容机制（任意外部 SV_MP_SKU_*.glb 按 bbox.min.y=0 自动居中贴合与容差自适应）
DIR|D4|功能|ag|M|75000|Cloudflare 多后端存储（Workers Assets / R2 / KV）热切换与超时 V-P5 熔断压测（严守 KV 五禁）
DIR|D5|功能|ag|S|40000|预埋智能模型（伪智能体）G-0 入口槽位与只读事件契约（sv:bundle:focus_bay / focus_sv / toggle_lid，零 LLM 工具调用、零化身、零 fact）
DIR|D6|展示|ag|M|75000|以 MV-02 轻量化临界阻尼为母本，定向嫁接 MV-01 三段锡银铰链轴节、腰线暗槽、盖缘亮钢折光棱与五阶粗糙度阶梯，并补齐高 DPI 真机（非仅 SwiftShader）70° SV 特写无锯齿闪烁验真
DIR|D7|展示|ag|M|75000|优化 Cold P2 90° 俯视 2D 映射卡与 S0→S2→S3 视角倾转同相色差（ΔE≤2）及 375px 首屏 LCP 体积
DIR|D8|优化|ag|M|75000|合并 Child_Tray.glb 中 37 个冗余 PBR 材质槽至 ≤12 个共享标准材质槽（同色阶金属、双阶暖纸、唯一 E2 接缝材质），降低移动端 Shader 编译与 Draw Call 开销
```

预算核算：8 条方向合计 605,000 ≤ POOL\_DIRECTIONS (750,000)，方向池预留 145,000 缓冲；四池合计 50,000 \+ 750,000 \+ 150,000 \+ 50,000 \= 1,000,000；单方向均未超 S(40k) / M(75k) / L(150k) 上限；POOL\_SUBMIT\_RESERVE (50,000) 严禁挪用。

# **二、逐方向假设、E1 边界约束与早停条件**

| 方向 ID | 类别 & 档位 | 核心假设（改什么 → 预期改善） | E1 边界与不可动红线（E0） | 停止条件（低收益早停 / 验收门禁） |
| :---- | :---- | :---- | :---- | :---- |
| D1 | 缺陷 · S (40k) | 显式导出 Bundle\_MOTHER.glb 的 anchor\_A / anchor\_B / anchor\_C 节点名并与 asset.json 对齐 → 消除锚点元数据偏差，确保后续 U2 自动化挂载零歧义 | 严守 Bundle\_MOTHER 0 三角 / 0 材质 / 0 阴影、顺序 A→B→C→A、anchor\_B 无 Rotor | 导出清单与运行时 getMotherInspection() 100% 匹配即停 |
| D2 | 缺陷 · M (75k) | 剥离 34KB 前端程序化几何 bundle-geometry.js → 全站收口为 100% 纯 GLB 主体，后续迭代仅需替换 .glb 文件，Three/React 仅作薄壳展示 | 严守 V-P5 降级（GLB 缺失/超 300MB/解析失败直退本地 2D Poster \+ View Full Poster，零白屏零转圈） | 移除后全量回归 V-01..V-12 与 V-P5 通过即停；若引发降级断链立即早停报告 |
| D3 | 功能 · L (150k) | 标准化 bay\_1..bay\_6 外部 .glb 自动挂载适配器（bbox.min.y=0 贴底居中 \+ 槽位容差自适应）→ 未来跨品类商品（咖啡杯/巧克力/抹茶脆片 LOD2）免改代码直接入盒 | 不改 E0 与 Hot 预算（单屏 ≤1、全站 ≤4）；保持闭盖编辑自动先开盖至 72° 防穿模联动 | 9 款现有 SKU \+ 2 款异形占位 GLB 零穿模挂载与 clip\_slot\_swap 临界阻尼通过即停 |
| D4 | 功能 · M (75k) | 实测 Workers Assets / R2 自定义域（assets.spacevanta.com/m/bundle）/ KV 配置热切换与超时熔断 → 验证切换存储介质零改全局调用层源码 | 严守 KV 五禁（价格/库存/运费/幂等/订单绝不进 KV，全走 D1）与 checkout\* 零触碰 | 三后端切换均达首帧预算且断网走 V-P5 即停 |
| D5 | 功能 · S (40k) | 预埋智能模型（伪智能体）G-0 入口槽位与只读事件契约（focus\_bay / focus\_sv / toggle\_lid）→ 为后续融合生态智能模型铺路 | 严守智能模型协议 v2.0（严禁 LLM 实时工具调用、零化身、零交易 fact，375px 右缘不裁切，?sv\_agent=off 无痕消失） | 事件契约与注册表对齐且 ?sv\_agent=off 实测通过即停 |
| D6 | 展示 · M (75k) | 以 MV-02 轻量化临界阻尼为母本，嫁接 MV-01 三段锡银铰链轴节、腰线暗槽、盖缘亮钢折光棱与五阶粗糙度阶梯 → 合体终版兼得 \~130KB 轻体量、无过冲阻尼与 \+70% 工业精雕锐度 | 严守 PALETTE metal 216–225°、W/C ≥ 1.60、pureBlackPct \= 0.00%、SV 78×72mm 无底座 local Y=+0.0062m 零穿模、r\_target=r2（零 r3 外溢） | 必须提交真实高 DPI 屏（非仅 SwiftShader）70° SV 特写无亮棱锯齿闪烁验证 \+ 16 段圆柱 200% 无折棱验证；若出现高光闪烁或总面数超 1,700 tris 即早停微调 |
| D7 | 展示 · M (75k) | 优化 Cold P2 90° 俯视 2D 映射卡与 S0→S2→S3 视角倾转同相色差与 375px 首屏体积 → 消除升维闪跳并提升移动端快流量承接（D-08b） | S0 严格保持 0 WebGL · 0 GLB · 0 阴影 · 0 旋转；严守 D-09 顺序（Trust → Motivate → Remember） | 实测 ΔE ≤ 2、375px 零横滚且首屏体积净降即停 |
| D8 | 优化 · M (75k) | 将 Child\_Tray.glb 中 37 个独立 PBR 材质槽合并为 ≤12 个共享标准材质槽（五阶金属各 1、双阶暖纸各 1、SV 亮面/银棱、唯一 E2 接缝与锁死光芯）→ 降低移动端 Shader 编译耗时与 Draw Call，且 E2 季节换缝仅改 1 个材质实例 | 合并后五阶明度阶差不得退化（stdLum 不低于 MV-02），E0 锁定令牌不可污染，dispose() 内存回归 ±2 | 材质槽实测 ≤12、Draw Call 显著下降且视觉对比零退化即停 |

# **三、U2 执行与 U3 审批纪律（总协议 v3.0 & U1–U3 v2.0）**

1. **沙箱隔离**：Antigravity 仅在 ag-u/bundle-U1 分支运行，产出仅写入 u-runs/ag/、学习记录与申请文件，严禁修改主干源码与受保护的 L5/v02/ 设计区文件。  
2. **逐项记账**：每个方向产出一条标准运行记录（含 SHEET、DIR\_ID、POOL、TOKENS\_USED、RESULT：有结论·正向 / 有结论·负向 / 无结论）。  
3. **空转红线**：单轮无任何有结论结果即判空转（生成 ALERT\_IDLE\_R1.md，须用户于 gov/ 签发 RESUME\_APPROVED\_R1.md 方可续跑）；连续两轮空转自动退回 Gemini 重做 U1。  
4. **逐项审批（U3）**：U2 完工并提交汇总对比与实机证据后，由用户逐项批复「批准 U3-D1 .. U3-D8」，获批项方由施工分支合入主干；若产生结构性成果，以新增 L5/v03/ 留档，永不覆盖 L5/v02/。

