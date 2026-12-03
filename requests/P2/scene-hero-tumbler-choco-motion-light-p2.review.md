# scene-hero-tumbler-choco-motion-light-p2.review.md（Gemini 复核单 · 3D 商品 P2 悬浮补光与临界阻尼精修）

REQUEST_ID: scene-hero-tumbler-choco-motion-light-p2
TYPE: P2 (Motion Damping Polish + Dual-Entry Floating Studio Stage 4100K Rim/Fill Lighting Calibration)
KIND: M-P
TIER_SCOPE_REQUESTED: r3
TIER_SCOPE_REQUIRED: ALL (r3/r2/r1 + Cold fallback verification)
REVIEWED_BY: Gemini
REVIEWED_AT: 2026-12-03
BASE_ASSET_VERIFIED: Must branch strictly from P1 (`scene-hero-tumbler-choco-photoreal-p1`) rebuilt high-subdiv GLBs
REQUEST_SHA256: 8a3b4630d7b3603eebafc04985347fb5eebe619a08fb8f65a84f368b6e881fe3
CAP_REQUESTED: 1680000
VERDICT: PASS_WITH_CONSTRAINTS

## 一、复核意见与串行依赖确认
1. **目标价值成立**：P1 重修高细分几何与 2K PBR 后，若缺乏点击升维悬浮态的 4100K 双侧 Rim/Fill 暗部补光与环境反射校准，深色金属杯盖与黑巧在 ACES Filmic 色调映射下仍易产生死黑吞光；P1 → P2 协同推进可一次性封板两款首页主力 3D 单品。
2. **双渲染入口与开盒契约修复**：代码审计发现首页点击升维走 `sv-driver-hub.js` `promoteModal` -> `SVGlbStage`，标准舞台走 `SVDriver.js` -> `sv-driver-studio.js`；且 `sv-fx-model.js` 的 `createSinglePieceElevation` 硬编码了 `lid.position.x = 0.172` 横向推盖，必须同步适配 P1 新建的米白烫金天地盖礼盒。
3. **用户拍板落地项（2026-12-03）**：核准按原报 `CAP: 1,680,000` 执行（与 P1 合计 `4,480,000` 总封顶不叠加），全量纳入下述 5 项强制约束。

## 二、强制施工约束（EXECUTION_CONSTRAINTS）
1. **强制串行依赖**：必须在 P1 重建模型通过同机位 `DeltaE <= 2.0` 与三层技术闸自检后方可开展 P2 补光与阻尼精修，严禁在旧低模上提前调光或调曲线。
2. **双渲染入口同步校准**：必须同时校准首页点击升维悬浮态 (`sv-driver-hub.js` `promoteModal` -> `SVGlbStage`) 与标准舞台 (`SVDriver.js` -> `sv-driver-studio.js`) 的 4100K 暖白双侧 Rim & Fill 轮廓补光及环境反射权重，彻底消除杯盖/杯底/黑巧表面「死黑吞光」。
3. **光学与食品隔离铁律**：全工况 `pureBlackPct = 0.00%`、静息暖冷比 `W/C >= 1.60`；Tumbler 油画区 `oilBleedPixels = 0`（满 r3 溢光 <= 舞台 40% / 视口 20%，文字 0 覆盖）；Choco 食物本体与切面 `food_zone_blue_bleed_pct = 0.0%`（弱 r3 溢光仅限外缘/托台 <= 舞台 20% / 视口 10%）。
4. **临界阻尼与天地盖开盒适配**：
   - 精修 `tumbler_lid_toggle` / `tumbler_relief_inspect`（可被拖拽随时打断）/ `tumbler_lanyard_sway`（单次阻尼微摆不循环）与 `choco_story_act_1..4` / `choco_cutaway_toggle` 临界阻尼曲线（`0.000°` 超调、`<= 420 ms` 平滑落位）。
   - 同步适配 `sv-fx-model.js` `createSinglePieceElevation` 对 `choco_box_lid` 的硬编码侧滑位移，改为匹配天地盖礼盒的垂直掀启/平稳落位路径，防止开盒穿模。
   - `?sv_motion=off` 与 `prefers-reduced-motion` 下强制 `0 ms` 瞬时切换至清晰静态终态。
5. **SFX-3 绑定、健壮性与沙箱隔离**：全量刷新关联 SFX-3 Profile JSON 的 `model_sha256` / `lod_sha256`，实测零 `sha256_mismatch` 误降级；保持单一持久 WebGL 上下文切档（`webglContextCreatedCount = 1`）、`dispose()` 5 轮几何漂移 `<= ±2`、4 类 V-P5 故障静默回退 2D 海报及零裸 hex (`STRICT_HEX=1`)；所有补丁仅写 `u-runs/ag/VP/P2/scene-hero-tumbler-choco-motion-light-p2/_trial/`，严禁触碰主干、`web/public/sv-bundle/`、`checkout*`、`protected-data.json` 与 `workers/`。
