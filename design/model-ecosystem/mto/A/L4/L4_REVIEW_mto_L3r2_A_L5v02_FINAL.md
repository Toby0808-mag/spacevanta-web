# L4_REVIEW_mto_L3r2_A_L5v02_FINAL.md（MTO 生态业务模型终态 L4 九维复核报告 · 定型代号 L3r2-A）

- **ITEM**: `model-ecosystem/mto/A`
- **BASELINE_DESIGNATION**: **`L3r2-A`**（呈现精度档正式核定锁定为 `L3 r2`：细节基线 `r1` + 三真实锚点热点 `HS_*` + 切换/落印外置动效 `C1/C2/SFX-3`；标准降级链 `r2 -> r1 -> Cold 2D 海报`；守住全站重度 `r3` 仅限 2 款指定商品模型红线）
- **BRANCH**: `ag/mto-A-L5v02`
- **TARGET_TREE_PATH**: `sv-models/生态业务模型/mto/A/V1/L5@v02/正式交付/`
- **L5_REF**: `design/model-ecosystem/mto/A/L5/v02/L5_mto_A_v02_手册.md` + `design/model-ecosystem/mto/A/L5/v02/PATCH_DISPATCH_mto_A_v02_1.md`
- **VERIFY_REF**: `verify/ag/VERIFY_mto_v02.md`
- **REVIEWER**: Gemini
- **REVIEWED_AT**: 2026-12-02
- **L4_RESULT**: PASS

L4_RESULT: PASS

---

## 一、 终审总体裁定（`L4_RESULT: PASS` · 正式定型 `L3r2-A`）

经逐项核验 `ag/mto-A-L5v02` 分支提交的全量实测证据（`gate_b_khronos_gltf_validator.json`、`gate_b_manifold_audit.json`、`gate_c_dual_engine.json`、`gate_cold_and_orbit_audit.json`、`gate_e2e_spine_and_dynamic_slots.json`、`gate_sfx3_5faults.json`、`gate_purity_audit.json`），MTO 序列 A 模型的「`$0` 提单先审后批」风控闭环、板块 `1 -> 2 -> 3` 一核三段毫秒级强关联主轴、后台 `T10` + Worker 三级动态槽位解析、360 度零穿底几何质量与 `SFX-3` 外置容错 **100% 满足 `L5@v02` 与 `PATCH-v02.1` 验收红线**，正式核定模型基准代号为 **`L3r2-A`** 并签发 **`L4_RESULT: PASS`**，准予执行清场并流与三端交付。

---

## 二、 九维门禁（D-01 ~ D-09）与三层技术闸核验明细

| 核验维度 | 协议与 `L5@v02` 硬标准 | 实机与自动化实测数据 | 复核结论 |
| :--- | :--- | :--- | :--- |
| **D-01 信任与主体合规（一票否决闸）** | 首屏 3s 显露 `$0 Charged on Submission`、`72h Feasibility Review & DDP Quote`；唯一运营主体为广东空间跨境，香港仅作 Stripe 收款（`Sold by = 0`、`HK$ = 0`） | 桌面与移动首屏全显；页脚锁定 `Operated by 广东空间跨境电商物流有限公司` + 香港实体 `acts solely for Stripe payment processing`；全仓 `web/` 扫描 `Sold by = 0`、MTO/Footer `HK$ = 0`、裸 `{{ = 0`；无 `hold_hours` 字段时自动 `hidden = true` | **PASS** |
| **D-02 三级动态槽位与风控预筛 (`PATCH-v02.1`)** | 支持 Level 1 后台 `mto_slot_1..4_sku` 覆盖 -> Level 2 `CatalogFeedAdapter` 权重 -> Level 3 `SV_MTO_PROXY_PEDESTAL.glb` 兜底；清退带电家电；拦截反倾销家具 | `5/5` 动态换槽用例全部通过（`P5-08` `1.3 ms`、`P5-04` `1.6 ms`、留空默认 `1.2 ms`、未建模新 SKU `MTO-NEW-TEST-99` 自动挂 `7.46 KB` `SV_MTO_PROXY_PEDESTAL.glb` `1.2 ms`、美区 `/en-us/` 将 `MTO-CAB-01` 自动改路由至合规 `MTO-PANT-01` `0.9 ms`）；`dishwasher` 前置阻断 `0 POST` | **PASS** |
| **D-03 三板块同源主轴强关联 (`1 -> 2 -> 3`)** | 切换卫星块驱动板块 `1 -> 2 -> 3` 同步 $\le 120\text{ ms}$、`CLS = 0`；3D 热点与板块 2 检定卡双向联动；Track A 进草稿总线 / Track B 走三向审核 | 连续切换 4 枚卫星实测耗时 **`0.5`–`0.9 ms`** $\ll 120\text{ ms}$，双端 `CLS = 0.000`；点击 3D 热区反向点亮板块 2 公差卡，`cm/inch` 切换实时同步板块 3；Track A 正常写入 `sv_routine_draft_v1`；状态查询完整验证 `Feasible & Quoted`（动态读 `hold_hours = 32h`）、`Adjustment Needed`、`Declined`（`$0 Charged`），`workers/mto-status` 源码 `0` 改动 | **PASS** |
| **D-04 & D-05 模型三闸、零穿底与热点无障碍** | `20/20` `.glb` 过 Gate A/B/C；水密闭合 `bbox.min.y === 0.0000m`；$360^\circ$ 环绕 144 帧零穿底/零悬浮；3 组锚点投影 $\ge 44 \times 44\text{ px}$ | Gate A `EXIT=0`；Khronos `20/20` `0 Errors / 0 Warnings / 0 Hints`，非流形/边界半边 `0`，`maxAbsBboxMinY = 0.0000m`；`7` $\times$ `144 = 1,008` 帧采样 `0 clipFrames / 0 floatFrames`；修复并发 `GLTFLoader` 竞态后首槽即刻投射 3 枚 `44` $\times$ `44 px` 热点；Gate C 双引擎 `20/20` + `4/4` 网络/超时（`3000.8 ms`）静默回退 `cold_2d` | **PASS** |
| **D-06 冷态同源暖棚光与 DNA 标尺 (`RES-01`)** | 7 张 4000–4200K RGBA WebP `borderAlphaMax = 0`、纯黑 `0.00%`、$W/C \ge 2.51$、$\alpha \le 15\%$、光晕 $\le 2.0\%$、$\Delta E_{2000} \le 2.0$；零裸 Hex | `7/7` 冷图实测 `borderAlphaMax = 0`、`pureBlackPct = 0.0%`、$W/C = 21.65\text{--}37.95$、$\alpha = 2.03\%\text{--}4.54\%$、视口光晕 `0.21%`–`0.34%`、$\Delta E_{2000} = 0.0713\text{--}0.1299$；全仓 `bareHex = 0` | **PASS** |
| **D-07 ~ D-09 `SFX-3`、场景联动与纯净度** | `Z1` 提单区零阻断 + 3 连点幂等；外置 `mto-stage-v1c.json` 过 5 故障注入；`S0` 首屏 `0 WebGL`；`Scene 01` 冷态嵌入卡带参落位；零 `innerHTML` / `r2.dev` / 写死价格 | `Z1` 点击派发 `2.0 ms`（3 连点仅 `1 POST`），减动效 `0 ms`；`5/5` `SFX-3` 故障注入静默退 `r1 / cold_2d`；首屏 `S0 active3DCanvases = 0`，移动 `375px` `scrollWidth = 375`；`Scene 01` 页底 `0 WebGL` 卡片跳转自动锁 `MTO-CON-01`（`dCm = 30`）；`innerHTML = 0 / hardcodedPrice = 0 / r2.dev = 0 / slineErrors = 0` | **PASS** |

> **清场元数据校准注记（不涉 `.glb` 二进制重编）**：按用户定型指令 **`L3r2-A`** 与协议 `17 §2 r-2`，清场出最终版前将 `assets/3d/{ecosystem,products}/mto/MODEL_MANIFEST.json` 与 `fx/REGISTRY.json` 中 MTO `v02` 主档的 `r_tier` 字段由 `"r3"` 统一归正登记为 **`"r2"`**（`_lod1` 为 `"r2"`，`_lod2` 与 `PROXY` 为 `"r1"`，`.glb` 文件本体与 `SHA-256` 保持零变动）。

---

## 三、 关联旧资产与挂起项四向裁决（必答项）

1. **既往 `v01 / U1-mto-R1` 模型与历史 `L5@v01` 手稿** → **封存保留（Archive & Freeze）**：字节级零改动保留于库内与 R2 旧键作平滑降级兜底；`public/sv-model/mto.js` 保留轻量转发兼容壳层不断链。
2. **序列 A `1+4` 舞台及一核三段同源关联体系** → **正式定型晋升（Promote as `L3r2-A` / `L5@v02`）**：作为 `/pages/mto`、首页融合区与 `Scene 01` 底部 `Complete the Corner` 唯一权威生产基准。
3. **挂起申请 `mto-cold-child-u1-rerun-v01.request.md`** → **搁置封存（Hold per `15 §2`）**：U 系本阶段停用，冷态海报已由本轮 `7` 张同源离线烘焙 WebP 完整替代。
4. **未开放后端提案 `deferred/mto-model/PROPOSAL.md`** → **维持冻结（Keep `DEFERRED`）**：未经用户签发 `DEFERRED_APPROVAL.md` 严禁开启施工。