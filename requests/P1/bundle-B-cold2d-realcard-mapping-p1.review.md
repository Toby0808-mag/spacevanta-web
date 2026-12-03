# bundle-B-cold2d-realcard-mapping-p1.review.md（Gemini 复核单 · P1 唯一源模型扩容与 2D 真实卡片映射）

REQUEST_ID: bundle-B-cold2d-realcard-mapping-p1
TYPE: P1 (Cold 2D Real-Card Isometric Mapping + Unified Source Model Precision Upgrade & Hotspot/Anchor Lock)
KIND: M-E
TIER_SCOPE: ALL
REVIEWED_BY: Gemini
REVIEWED_AT: 2026-12-03
BASE_ASSET_VERIFIED: Child_Tray_B (L3r2-B · L5@v02, sha256: 502be34c54f68e50587c750d1edacc59a6d98d2f3ee36aa3b41fab07d7770aec) + SV_COLD_B_T1A_isometric_3q_scene_01..04.webp + home-core-showcase + sv-bundle-atelier-desk
REQUEST_SHA256: fa3299f72f9a0aaac3e80d72f2e8a55f62f074d888264bf24adacdf4d7693607
CAP_REQUESTED: 2240000
VERDICT: PASS_WITH_UPGRADED_SOURCE_BUDGET

## 一、架构定调与特批对齐
- 正式确认废除「母模型 + 活跃子模型 + 沉睡子模型」视觉三分化，全站彻底收口为 **「唯一实体源模型（Child_Tray_B）+ 唯一模型的 2D 映射」**。
- `Bundle_MOTHER.glb`（`732 B` / `0 tris` / `0 mats` / 显式三锚点）仅作 §0 底层技术装配根保留，不再承担任何视觉与业务分化。
- 按协议 17 §3 明文登记特批口径：本单在既有 P1 热点与冷态映射基础上，同步承接唯一源模型 `LOD0` 几何/材质精度扩容与未来智能模型（M-S）锚点预埋，一次性夯实源模型底座，大幅降低后期做智能模型融合及功能扩容时的 P1 返工成本。

## 二、施工强制约束（EXECUTION_CONSTRAINTS）
1. **唯一源模型性能预算放开与全档降级链**：
   - `Child_Tray_B.glb`（`LOD0` · 桌面端首页升维与独立页共用）：放宽至 `8,000–15,000 tris` / `<= 2,621,440 B`（2.5 MB），拉满 45° 外倒角、五阶各向异性拉丝枪灰（Roughness `0.38 -> 0.24`）、无底座折纸 `SV Crest`（仅 S-V 断裂缝透内敛蓝光）与棉纸暖腔 `01–06` 浅压印；强制 `GLTFLoader` 解析加载耗时 `< 1,500 ms`（严防触发 3000ms 熔断）。
   - `LOD1`（移动端 `<768px`）：`<= 4,000 tris` / `<= 819,200 B`（800 KB），搭配 `T2-B` 烘焙接触底影（`shadowMap = false`）。
   - `LOD2`（`r1` 弱网降级）：`<= 1,500 tris` / `<= 307,200 B`（300 KB）。
   - 共享 PBR 材质槽严守 `<= 12` 槽；单层物理 6 格净空锁定 `80.0 × 86.0 × 28.5 mm`（`safetyMargin = 2.0 mm`、`bakedDummyMeshes = 0`）。
2. **唯一模型的 2D 映射（S0 零 WebGL 底座）**：
   - 升级为「4000K 暖白金属 6 格空托盘高清 WebP 底座 + 6 槽等轴测 CSS/Canvas 真实商品 2D 卡片动态映射层」，实时消费 `CatalogFeedAdapter`（45 SKU + 动态盲插新 SKU + 5–9 月高温防化 `P3-03 -> P3-06` + `/en-ca/` 非食饮隔离 + 第 6 格 `T3-A` 试吃位态），无图时平滑回退暖纸压印铭牌或离线合成海报。
   - 修复 `home-core-showcase.html` 仅绑定 4 槽与真实 6 格托盘脱节的问题，全站冷态 6 槽点击热区坐标与 S3 3D 托盘 3/4 微俯机位 1:1 锁齐（同源色差 `DeltaE2000 <= 2.0`、`borderAlphaMax = 0`、S0 严格 `0 WebGL / 0 GLB / CLS = 0`）。
3. **热点与未来 M-S 语义锚点锁死**：
   - 沿用冻结 2 组热点（`HS_BAY_GRID` 含 `bay_1..6` + `HS_SV_CREST`）与 `SVFX_seam_seal`，不新增冗余热点体系；允许追加 1 个非视觉标准对接节点 `SVFX_ms_dock` 供未来智能模型（M-S）融合挂载。
   - 确保全部 `bay_1..6` 碰撞投影双端 `>= 44×44px` 且支持 `3×2` 键盘方向键游走与 `Home / End / Esc`。
4. **沙箱隔离、纯净度与三层技术闸**：
   - 试验件隔离于 `u-runs/ag/VP/P1/bundle-B-cold2d-realcard-mapping-p1/_trial/`，严禁修改原 `.request.md`、主干、已冻结 L5、`checkout*`、`protected-data.json` 与线上 `workers/`。
   - 严守 `PALETTE v1.2.1`（`W/C >= 2.51`、`pureBlackPct = 0.00%`、`food_zone_blue_bleed = 0.0%`、`STRICT_HEX=1`、零 `innerHTML`、零写死价格/汇率、品牌词 `translate="no" class="notranslate"`）；同步刷新 `MODEL_MANIFEST.json` 与 `bundle-tray-b.json` 的 `sha256 / bytes`，过原版 Gate A/B/C（`scripts/model_gate.py` EXIT=0 + 官方 Khronos `glTF-Validator` 0 Errors/0 Warnings + 真实 `GLTFLoader` & R3F `useGLTF`）。
