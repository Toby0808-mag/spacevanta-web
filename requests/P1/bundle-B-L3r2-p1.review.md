# bundle-B-L3r2-p1.review.md（Gemini 复核单 · B 代 P1 热点与单层零穿模精细度）

- **REQUEST_ID**: bundle-B-L3r2-p1
- **TYPE**: P1（热点精细度与 6 格单层净空零穿模腔体研磨）
- **REVIEWED_BY**: Gemini
- **REVIEWED_AT**: 2026-12-01
- **REQUEST_SHA256**: 7de0deecc8fa918c34a44fbceb023813c198da1040a0f8ddda57de60057ad465
- **BASE_ASSET_CORRECTED**: B 代单层净空 `Child_Tray_B` 新基座（修正原单 `sv-models/bundle/L5@v02`）
- **CAP_APPROVED_WITHIN_TOTAL**: 3,360,000（含于总立项 `10,080,000` 封顶内）
- **VERDICT**: PASS_WITH_CONSTRAINTS

## 一、P1 复核要点与强制约束
1. **根治双层穿模**：彻底清除 A 代 `Child_Tray.glb` 内部合批烘焙假块与双层内衬重叠面，重建 `bay_1..bay_6` 单层净空物理凹槽（`80 x 86 x 28.5 mm`，`safetyMargin = 2.0 mm`，`bbox.min.y === 0`），确保 1:1 轻量 `M-Proto`（`LOD2 <= 12k tris`）在 360° 任意旋转倾角下均为干净单层实体包装，穿模帧数 = `0`。
2. **不新增热点体系（协议 06 §2）**：严格沿用冻结的 2 组核心热点 `HS_BAY_GRID`（含 `bay_1..bay_6` 子焦点）与 `HS_SV_CREST`，零新增热点体系；精修 `bay_1..bay_6` 独立碰撞体（每侧 `+4mm` 触控容差、双端投影 `>= 44px`）、拖出至 `Don't want it` 投放区的射线命中反馈、第 6 格动态增益槽子状态及 48h 轻定制锚点微标聚焦。
3. **信任与只读事件联动**：点击任一槽位热点时，零偏移（`CLS = 0`）联动右侧/下方 `What Arrives at Your Door` 双态透视与 G-0 只读质检定心条（如 `CNAS L2215`、`PONY GI=28`，严守 `llmCallsCount === 0`）；完整保留 3x2 键盘方向键环绕、`Home/End`、`Esc` 归焦及闭盖（`0°/12°`）触发自动先开盖至 `72°` 防穿模联动。
4. **沙箱与技术闸**：所有试验件隔离于 `u-runs/ag/VP/P1/bundle-B-L3r2-p1/_trial/`，保持共享 PBR 材质槽 `<= 12`、`Bundle_MOTHER.glb` 零触碰，跑通 Gate A/B/C。
