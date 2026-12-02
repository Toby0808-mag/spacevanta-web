REQUEST_ID: mto-A-L5v02-v01
REVIEWER: Gemini
REVIEWED_AT: 2026-12-02 (Rev.2 · Worker/Admin Dynamic Slot Resolver Aligned)
TARGET_L5: sv-models/生态业务模型/mto/A/V1/L5@v02/正式交付/L5_mto_A_v02_手册.md (+ sv-models/生态业务模型/mto/A/V1/L5@v02/对齐事项/PATCH_DISPATCH_mto_A_v02_1.md)
ABSORBED_VP_SCOPE: KIND=M-E (collab W, F/SFX-3) | TIER_SCOPE=ALL | V1 + P1 + P2 (U1 & mto-model frozen)
DECISION: PASS_FOR_APPROVAL

SUMMARY:
1. 业务门控、封存与关联主轴核验（PASS）：
   - 严格锚定不可变手稿 `L5_mto_A_v02_手册.md` 与补充指令 `PATCH_DISPATCH_mto_A_v02_1.md`；永久封存保留既有 `L5@v01 / U1-mto-R1` 历史资产；按 `15 §2` 正式搁置 `mto-cold-child-u1-rerun-v01`，按 `12 §5` 保持 `mto-model` Worker 为 `DEFERRED` 冻结态。
   - 100% 锁死「定制评估请求 ≠ 有求必应自动接单」风控闭环：提交 `$0` 扣款生成 `SV-XXXX-XXXX` 进入 `Pending Feasibility Review`，`L-A LINKED` 直连 `workers/mto-status` 三向人工审核状态轨（`Feasible & Quoted / Adjustment Needed / Declined`）；前置清退全部带电小家电及美/加高反倾销税禁限家具。
   - 保留板块 1（`1+4` 独立方块舞台）合格样式，沿 `Seam Spine` 由统一状态源在 `<=120ms`（`CLS = 0`）内强关联驱动板块 2（同源工程检定台 + 可批/拒批边界对照）与板块 3（同源微俯缩略图 + Track A 合箱 / Track B 询价追踪双模舱）。

2. 配额算数与门禁核验（PASS · 15 v5.0）：
   - `CLASS: PRECISION` · 包干上限 `QUOTA_PCT: 2.40%`（`10,080,000` tokens / `$30.24`，超 `2.0%` Standard 封顶 `+0.40%`）；6 步拆解明细之和精确等于 `2.40%`（误差 `0.00%`），预计 `18` 步 `<= 20` 步上限。
   - 已吸收合并原 `mto-child-v1-interaction-variants` 与 `mto-child-p1-clipping-and-detail` 及 `P2` 动效，不叠加计费；`SFX-3` 模型外置特效归独立 `F` 池（`12%`）。完工后须据实回写 `mto-A-L5v02-v01.actual.md`。

3. 核心工程疑问批复与修订锁死项（施工强制执行）：
   - [批复 1 · 舞台槽位不锁死固定主项，升级为「后台可指定 + Worker 数据驱动」三级动态解析]：废除在代码中硬锁死第 2 槽仅能放单一 SKU 的做法：
     ① 优先级 1（后台可视化制定 · `T10`）：在 MTO 区块 Schema（多语言 `locale` 键合规）新增 `mto_slot_1_sku .. mto_slot_4_sku`（槽 1–2 校验 `Track A: mto_express`，槽 3–4 校验 `Track B: mto_bespoke`），运营填写且符合当前市场合规门控时优先采用；
     ② 优先级 2（Worker 动态下发）：后台留空或当前市场受限时，自动从 `CatalogFeedAdapter`（未来 `workers/catalog` 协同 `mto-status`）按 `mtoFeaturedSlot` 权重动态选取前 2 款 Track A 与前 2 款 Track B 上台；
     ③ 资产池双备齐与通用样块兜底：本轮将 Track A 的 `P5-05`（陶瓷刻名杯）、`P5-08`（德化抹茶碗竹筅刻字木盒）、`P5-04`（零石棉硅藻土铭牌垫）与 Track B 的窄型定制壁龛柜/合规餐边架、岩板微型咖啡吧台共 **5 款专属子模型 `.glb`** 全部制作入池（随时可后台零延迟切换），并同步交付 1 个 **`SV_MTO_PROXY_PEDESTAL.glb`（通用定制检定样块基底）**，确保未来后台指定任意无专属 `.glb` 的新定制 SKU 时自动映射商品图并保持板块 `1 -> 2 -> 3` 全链路不断裂。
   - [批复 2 · 设计区落盘方式]：同意施工方按协议 `11 §1-3 / §1-4` 新建原字未改的独立 `design/mto-A-L5v02` 分支（落入 `L5_mto_A_v02_手册.md`、`PATCH_DISPATCH_mto_A_v02_1.md` 与 `.review.md`，逐字节校验 SHA-256），供用户审核合入 `main` 后再开 `ag/*` 施工分支。
   - [批复 3 · R2 规范键与根映射键双覆盖]：同意 `MODEL_MANIFEST.json` 权威登记规范键 `sv-model/{assets,product}/mto/*`，同时在 R2 桶内双写规范键与现行根映射键 `{assets,product}/mto/*`，并提 `requests/CFOPS/` 配双前缀 Immutable 缓存规则，严禁 `r2.dev`。
   - [批复 4 · `workers/mto-status` 报价保留期口径]：确认保持 `workers/mto-status` 源码零改动（无需另提 `BACKEND` 审批）；提单前静态引导统一写 `72h Feasibility Review & DDP Quote`（对应初审回复期 `reply_by = 72h`），出单后锁单付款保留期 100% 动态读取接口返回的 `hold_hours` 字段渲染（缺值整行 `hidden`）。

4. 放行与终审前置条件：
   - 待用户合入 `design/` 分支并在 `gov/` 分支落 `mto-A-L5v02-v01.approval.md`（含 `APPROVED_BY: user`）后方可启动施工；完工后须提交含动态换槽联动测试、零穿底校验与 `5` 类 `SFX-3` 故障注入实测的 `verify/ag/VERIFY_mto_v02.md`，提请 Gemini 终态 `L4_RESULT: PASS` 复核。