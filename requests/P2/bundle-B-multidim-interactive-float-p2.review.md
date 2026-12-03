# bundle-B-multidim-interactive-float-p2.review.md（Gemini 复核单 · P2 多方向与多维度交互体验及 M-S 总线）

REQUEST_ID: bundle-B-multidim-interactive-float-p2
TYPE: P2 (Multi-Direction & Multi-Dimension User<->Model Interactive Experience + Single-Driver Consolidation + M-S Bus)
KIND: M-E
TIER_SCOPE: ALL
REVIEWED_BY: Gemini
REVIEWED_AT: 2026-12-03
BASE_ASSET_VERIFIED: Must branch from P1 (`bundle-B-cold2d-realcard-mapping-p1`) upgraded Child_Tray_B & V1 (`bundle-B-spatial-float-unified-authority-v1`) winning Spatial Float unified shell
REQUEST_SHA256: 054112fc2fc4695497a3a3de8a52010120a18936c1243488ea75e0f95f2a46f5
CAP_REQUESTED: 3360000
VERDICT: PASS_AS_CORE_INTERACTION_BENCHMARK

## 一、架构定调与长期免返工目标
- 独立设立高配额 P2 核心交互精研单（CAP `3,360,000`），与 V1 清晰分工：**V1 定悬浮壳层、权限边界与紧凑布局形态，P2 精研单驱动引擎、四方向 × 四维度用户↔模型双向物理手感与面向未来智能模型（M-S）的确定性指令总线**，确保源模型交互骨架一次定型，后期做智能模型融合与业务机制扩容时不再反复跑动 P2。

## 二、施工强制约束（EXECUTION_CONSTRAINTS）
1. **单一 3D 运行时彻底收口与 SFX-3 物理分离**：
   - 终结 `sv-glb-stage.js` 与 `BundleDriver/BundleScene3D.js` 的双入口手感分裂，全站 Bundle 3D 渲染与交互统一收口至唯一持久化 WebGL 引擎（`Active WebGL <= 1`）。
   - 动效曲线、4100K 光棚 Rig、C1/C2 过渡与热点文案全量外置入 `web/public/sv-driver/fx/model/profiles/bundle-tray-b.json`（同步绑定最新 `model_sha256 / lod_sha256`，严禁烘死进 `.glb`）。
2. **四方向用户↔模型物理交互精研（零循环、零粒子）**：
   - **Z 轴空间升维与归位**：`S0`（2D 映射）→ `S1`（`<=80ms` 微抬 `scale(1.02)` + 左侧 `2px` 蓝缝预备）→ `S2`（`240ms` 同机位等轴测零跳变升维，`DeltaE2000 <= 2.0`）→ `S3`（悬浮台与选品器同步展开）；点击空白 / `Esc` 触发 `S4`（`120ms` 临界阻尼归位并精准归焦原触发元素）；闲置 `60s` 触发 `S5` 显式三段 `dispose()`（5 轮循环几何体漂移 `<= ±2`）。
   - **Y 轴双向装卸实体物理**：桌面端拖曳商品悬停托盘上方时，射线实时锁定目标槽并触发「槽底磁吸预览环 + 槽内原品微倾让位预演」；松手执行 `280ms` 临界阻尼落槽 + `1.4mm` 微回弹（`bbox.min.y >= 0.0000m` 零穿底）+ `180ms` 槽底脉冲；桌面端从槽内拔出商品时 **3D 实体随指针同步抬升并前倾 `8°–14°`**，支持跨槽平滑互换或拖出 `Don't want it` 区 `220ms` 退场；移动端 `<768px` 精研单拇指「点槽锁焦 → 点品 `280ms` 瞬吸」+ 槽内横向轻划快换（`>=28px` 且横向位移 `> 1.4×` 纵向防滚屏冲突）+ `navigator.vibrate?.(8)` 轻震反馈（`INP <= 200ms`）。
   - **球面环视与热点防穿模智能运镜**：自由 `360°` 水平惯性阻尼旋转 + 受限俯仰围栏（`-18° ~ +58°` 防穿底）+ 滚轮/双指缩放 + `12px` 直线防抖死区；点击 `HS_BAY_GRID` 任一槽若闭盖则自动先临界阻尼开盖 `72°` 再 `380ms` 微距推近并微抬焦点单品 `6–9mm`，原地 `CLS = 0` 联动 `What Arrives` 双态覆标抽屉与 `G-0` 只读质检号；点击 `HS_SV_CREST` 若开盖则自动先合盖 `0°` 再切 `70°` 折纸蓝缝微距特写；`Esc` 复位 `tray_view`。
   - **时间轴迎宾与 480ms 封箱演礼**：跨页带草稿进页自动执行 `240ms` `12° -> 72°` 开盒迎宾并轻聚焦第 6 槽；点击 `Add This Bundle` `0ms` 异步派发加购并锁 `>=250ms` 三连点幂等（Z1 按钮与金额 100% 零动效），并行演绎 `480ms` 三段封箱演礼（0–120ms 齐沉 `1.0mm` 落锁 → 120–340ms `zeta=1.0, omega=8.5` 零过冲合盖 `72° -> 0°` → 340–480ms `SVFX_seam_seal` 45° 斜接缝单次蓝缝扫光 + `HS_SV_CREST` 亮银微闪定格）。
3. **四维业务状态联动与未来 M-S 确定性指令总线**：
   - 实时联动：① 饮食胶囊冲突 3D 槽脉动警示 + 一键同池平替动画；② 第 6 格 `T3-A` 试吃小枕袋（`SV_MPROTO_BASE_tasting_sachet.glb`）↔ `T3-B` 满箱 10% 实体落锁动态切换；③ 跨池 `2/2` 上限轻阻尼拒收微震提示；④ Pool 5 48h 激光刻字微标与 `MixedMtoHintF2` 联动。
   - 对外固化版本化确定性指令接口 `sv:bundle:cmd`（支持 `focus_bay / focus_crest / set_lid / preview_swap / highlight_conflicts / set_bay6_mode / set_permission_scope / trigger_seal / promote_float / demote_cold`）与 `sv:bundle:state_snapshot`，严守 `llmCallsCount === 0` 并同步产出 `SMART_MODEL_REGISTRY.md` 增量登记草案。
4. **降级、无障碍与沙箱底线**：
   - `?sv_motion=off` / `prefers-reduced-motion: reduce` 强制全量 `0ms` 直切清晰终态；注入 `5` 类 `SFX-3` 故障与 `4` 类网络/加载异常（`<= 3000ms` 硬超时）100% 静默回退 `r1` / P1 2D 映射底座；试验件隔离于 `u-runs/ag/VP/P2/bundle-B-multidim-interactive-float-p2/_trial/`。
