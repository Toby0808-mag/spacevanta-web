# bundle-B-L3r2-p2.review.md（Gemini 复核单 · B 代 P2 阻尼与无缝升维动效精细度）

- **REQUEST_ID**: bundle-B-L3r2-p2
- **TYPE**: P2（动效精细度 · 0°<->72° 临界阻尼、入槽/退场曲线与 2D->3D 无缝升维）
- **REVIEWED_BY**: Gemini
- **REVIEWED_AT**: 2026-12-01
- **REQUEST_SHA256**: 6ef2d01a0eb66663ceb0db73fda86e7c114981b2a63f83e845c71d1e0d44b160
- **BASE_ASSET_CORRECTED**: B 代单层净空 `Child_Tray_B` 新基座 + V1-T1 决胜 Cold 2D 精密复刻图视角（修正原单 `sv-models/bundle/L5@v02`）
- **CAP_APPROVED_WITHIN_TOTAL**: 2,100,000（含于总立项 `10,080,000` 封顶内）
- **VERDICT**: PASS_WITH_CONSTRAINTS

## 一、P2 复核要点与强制约束
1. **不改动效框架（协议 06 §2）**：保持 4 条 C1 触发型内置动画轨（`clip_lid_toggle`、`clip_slot_add`、`clip_slot_swap`、`clip_slot_remove`，不循环、零发光粒子）与 Promote `S0..S5` 状态机，仅做物理曲线与衔接精细度研磨。
2. **核心研磨项**：
   - 盒盖 `0° <-> 12° <-> 72°` 临界阻尼（`zeta = 1.0`）开合曲线，零过冲、零穿模；
   - 选品入槽（`clip_slot_add` / `clip_slot_swap`）轻落微回弹（最低点严格 `y >= 0`，零负向穿底）与拖出至 `Don't want it` 移除退场曲线；
   - Cold 2D 精密复刻映射图（S0）向 Hot 3D 托盘（S3）升维过渡（S1 `<=80ms` -> S2 `240ms`）的构图/色差无缝承接（`DeltaE2000 <= 2.0`，消除视角跳变感）。
3. **无障碍与熔断底线**：`prefers-reduced-motion: reduce` 与 `?sv_motion=off` 下全部动效与升维强制 `0ms` 直切定格；`S4` 按 `Esc` 精准归焦原触发卡；`S5` 60s `dispose()` 几何计数回归基线 `+-2`；沙箱隔离于 `u-runs/ag/VP/P2/bundle-B-L3r2-p2/_trial/`。
