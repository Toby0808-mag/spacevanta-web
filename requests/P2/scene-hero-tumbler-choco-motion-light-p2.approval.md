# scene-hero-tumbler-choco-motion-light-p2.approval.md（用户签批单 · P2 悬浮补光与临界阻尼精修）

REQUEST_ID: scene-hero-tumbler-choco-motion-light-p2
TYPE: P2 (Motion Damping Polish + Dual-Entry Floating Studio Stage 4100K Lighting Calibration)
KIND: M-P
APPROVED_BY: user
APPROVED_AT: 2026-12-03
STATUS: APPROVED
REQUEST_SHA256: 8a3b4630d7b3603eebafc04985347fb5eebe619a08fb8f65a84f368b6e881fe3
CAP_APPROVED: 1680000
BUDGET_POOL: AB_SHARED_WEEKLY_POOL (Combined P1+P2 hard cap: 4,480,000 non-stacking)
TIER_SCOPE_APPROVED: ALL (r3/r2/r1 + Cold fallback verification)
BASE_DEPENDENCY: Must strictly execute AFTER P1 (`scene-hero-tumbler-choco-photoreal-p1`) passes visual DeltaE <= 2.0 & Gate A/B/C self-check

MANDATORY_CONSTRAINTS:
1. 强制串行依赖：严禁在现行低模上提前调光或调曲线，必须基于 P1 产出的高细分重建 `.glb` 开展 P2 精修。
2. 双渲染入口同步校准：必须同时核验并校准首页点击升维悬浮态 (`sv-driver-hub.js` `promoteModal` -> `SVGlbStage`) 与标准舞台 (`SVDriver.js` -> `sv-driver-studio.js`) 的 4100K 暖白双侧 Rim & Fill 轮廓补光与环境反射权重，彻底消除深色金属杯盖/杯底与黑巧表面的「死黑吞光」。
3. 光学红线锁死：全工况 `pureBlackPct = 0.00%`、静息暖冷比 `W/C >= 1.60`；Tumbler 油画区 `oilBleedPixels = 0`（满 r3 溢光 <= 舞台 40% / 视口 20%，文字 0 覆盖）；Choco 食物本体与切面 `food_zone_blue_bleed_pct = 0.0%`（弱 r3 溢光仅限外缘/托台 <= 舞台 20% / 视口 10%）。
4. 临界阻尼与天地盖开盒适配：
   - 精修 `tumbler_lid_toggle` / `tumbler_relief_inspect`（可被拖拽随时打断）/ `tumbler_lanyard_sway`（单次阻尼微摆不循环）与 `choco_story_act_1..4` / `choco_cutaway_toggle` 临界阻尼曲线（`0.000°` 超调、`<= 420ms` 平滑落位）。
   - 同步适配 `sv-fx-model.js` `createSinglePieceElevation` 中对 `choco_box_lid` 的硬编码侧滑位移（`lid.position.x = 0.172`），改为匹配米白烫金天地盖礼盒的垂直掀启/平稳落位路径，防止开盒穿模。
   - `?sv_motion=off` 与 `prefers-reduced-motion` 下全动作强制 `0ms` 瞬时切至清晰静态终态。
5. SFX-3 绑定、健壮性与沙箱红线：同步刷新所有关联 SFX-3 Profile JSON 的 `model_sha256` / `lod_sha256`，实测零 `sha256_mismatch` 误降级；保持单一持久 WebGL 上下文切档（`webglContextCreatedCount = 1`）、`dispose()` 5 轮几何漂移 `<= ±2`、4 类 V-P5 故障静默回退 2D 海报及零裸 hex (`STRICT_HEX=1`)；所有补丁隔离在 `u-runs/ag/VP/P2/scene-hero-tumbler-choco-motion-light-p2/_trial/`，严禁直改主干、`web/public/sv-bundle/`、`checkout*`、`protected-data.json` 与 `workers/`。
