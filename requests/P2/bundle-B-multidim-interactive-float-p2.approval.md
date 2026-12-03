# bundle-B-multidim-interactive-float-p2.approval.md（用户正式签批单 · P2）

REQUEST_ID: bundle-B-multidim-interactive-float-p2
TYPE: P2 (Multi-Direction & Multi-Dimension User<->Model Interactive Experience + Single-Driver Consolidation + M-S Deterministic Bus)
KIND: M-E
APPROVED_BY: user
APPROVED_AT: 2026-12-03
STATUS: APPROVED
REQUEST_SHA256: 054112fc2fc4695497a3a3de8a52010120a18936c1243488ea75e0f95f2a46f5
CAP_APPROVED: 3360000
BUDGET_POOL: AB_SHARED_WEEKLY_POOL (P1+V1+P2 Combined Hard Cap: 8,960,000 non-stacking)
TIER_SCOPE_APPROVED: ALL
BASE_DEPENDENCY: Must execute on top of P1 upgraded source model & V1 winning Spatial Float unified shell

MANDATORY_CONSTRAINTS:
1. 单驱动彻底收口与 SFX-3 物理分离：合并 `sv-glb-stage.js` 与 `BundleDriver/BundleScene3D.js` 为唯一持久化 WebGL 交互引擎（`Active WebGL <= 1`），动效参数与光棚配置全量外置 `bundle-tray-b.json`（不烘入 `.glb`，同步校验 `model_sha256`）。
2. 四方向物理体验全量落位：
   - Z 轴：`S0->S1(<=80ms)->S2(240ms)->S3` 同机位零跳变升维悬浮；`Esc`/空白 `S4(120ms)` 归位归焦；`S5(60s)` 显式三段 `dispose()`（5 轮几何漂移 `<= ±2`）。
   - Y 轴：桌面拖入悬停槽底磁吸环 + 原品微倾让位预演 + `280ms` 落槽 `1.4mm` 微回弹（`minY >= 0`）+ `180ms` 脉冲；拔出时 **3D 实体随指针抬升前倾 `8°–14°`**，支持跨槽互换与拖出 `220ms` 退场；移动端 `<768px` 单拇指点槽瞬吸 + 槽内横向轻划快换（`>=28px` 防滚屏冲突）+ 轻震反馈（`INP <= 200ms`）。
   - 球面环视与防穿模运镜：`360°` 阻尼环视 + 俯仰围栏（`-18°~+58°`）+ `12px` 防抖死区；点 `HS_BAY_GRID` 闭盖自动先开盖 `72°` 再 `380ms` 推近聚焦微抬并原地联动 `What Arrives` 覆标透视与 `G-0` 质检号；点 `HS_SV_CREST` 开盖自动先合盖 `0°` 再切 `70°` 折纸蓝缝特写。
   - 时间轴：跨页 `240ms` `12°->72°` 开盒迎宾；`Add This Bundle` `0ms` 异步加购 + 3 连点幂等（Z1 零动效），并行演绎 `480ms` 三段封箱演礼（1.0mm 落锁 -> `zeta=1.0, omega=8.5` 零过冲合盖 -> `SVFX_seam_seal` 单次扫光）。
3. 四维业务联动与未来 M-S 确定性指令总线：实现饮食冲突 3D 高亮一键平替、第 6 格 `T3-A`（`tasting_sachet`）↔ `T3-B`（满箱 10%）动态切换、跨池上限阻尼拒收微震及 Pool 5 48h 激光刻字微标；固化 `sv:bundle:cmd` / `sv:bundle:state_snapshot` 标准化确定性接口（`llmCallsCount === 0`）并提交 `SMART_MODEL_REGISTRY.md` 增量草案，确保后续 M-S 与业务扩容免返工 P2。
4. 减动效、故障回退与沙箱：`?sv_motion=off` / `prefers-reduced-motion` `0ms` 直切终态；`5` 类 `SFX-3` + `4` 类网络异常（`<=3000ms`）100% 静默退 `r1` / P1 2D 映射；试验件隔离于 `u-runs/ag/VP/P2/bundle-B-multidim-interactive-float-p2/_trial/`。
