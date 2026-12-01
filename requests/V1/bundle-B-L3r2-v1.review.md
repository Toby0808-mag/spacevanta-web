# bundle-B-L3r2-v1.review.md（Gemini 复核单 · B 代 V1 四轨放开跑测）

- **REQUEST_ID**: bundle-B-L3r2-v1
- **TYPE**: V1（基础变体 · 受控四轨放开跑测，择优集中落地）
- **REVIEWED_BY**: Gemini
- **REVIEWED_AT**: 2026-12-01
- **REQUEST_SHA256**: f0816e0c0a8d49bdbd90cc59d58abe6fe48dcaa3f07e0c83e63231bbe740eb1d
- **BASE_ASSET_CORRECTED**: B 代单层净空 `Child_Tray_B` 新基座（修正原单 `sv-models/bundle/L5@v02`，严禁在旧双层模型上跑变体）
- **CAP_APPROVED_WITHIN_TOTAL**: 2,520,000（含于总立项 `10,080,000` 封顶内，不得超额挤占 P1/P2）
- **VERDICT**: PASS_WITH_CONSTRAINTS（用户已批准按 V1 四轨受控放开跑测，择优收敛）

## 一、V1 四轨放开跑测范围（均隔离于 `u-runs/ag/VP/V1/bundle-B-L3r2-v1/_trial/`）
1. **V1-T1（必跑 · 2D 精密复刻视角与 84:16 侧栏融合）**：对比「3/4 微俯等轴测 RGBA WebP 精密复刻图（与 S3 主视角一致、升维零跳变）」vs「微倾俯视切角复刻图」，叠加 84:16 深金属侧栏蓝缝光晕权重（`beta = 0.32` vs `0.42`）；验证 `borderAlphaMax = 0`、边缘白边 `0.0%`、同源 `DeltaE2000 <= 2.0` 及 4 大 Scene 批渲染脚本可行性。
2. **V1-T2（活跃子模型降级档位手感平衡）**：对比「`LOD1` + 轻量软阴影 + 45° 亮钢倒角」vs「`LOD1` + 烘焙接触底影无实时 ShadowMap」，以 375px 移动端首帧耗时（ms）与 200% 质感留存率择优。
3. **V1-T3（第 6 格动态增益槽 & 48h 轻定制视觉锚点）**：针对 5 件主力 Scene，对比第 6 格以「暖纸虚线金属框 + `$0 Privilege` 随箱试吃位」vs「凑满 6 件解锁 `10%` + 美区满 `$130` 免空运引导位」的辨识度，并验证 `P5-05 / P5-01 / P5-04` 48h 激光轻定制微标高亮。
4. **V1-T4（信任转化微组件与双态覆标抽屉轻变体）**：在右侧工作区验证 `Nut-Free / Caffeine-Free / 0g Added Sugar / 100% Vegan` 饮食过滤胶囊、`What Arrives at Your Door` 零偏移双态滑出抽屉（左原厂实袋 / 右东莞仓合规覆标）及 G-0 只读质检编号定心条（`llmCallsCount === 0`）在 Desktop 与 375px 端的排版密度。

## 二、硬红线与决胜交付
- 严守 E0 锁定令牌、`W/C >= 1.60`、食物区零蓝光污染、组件零裸 hex、写死交易数值 = `0`、S0 严格 `0 WebGL · 0 GLB`。
- 跑测结束提交四轨同机位 100%/200%、84:16 侧栏合成、375px 实机对比图与量化指标表（ΔE2000、白边占比、375px 首帧耗时、穿模帧数 = 0），由用户择优勾选 1–2 项集中转正，未入选候选项于 L4 PASS 后连同 `_trial/` 彻底清理。
