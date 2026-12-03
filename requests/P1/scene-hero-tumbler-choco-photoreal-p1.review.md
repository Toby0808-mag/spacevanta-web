# scene-hero-tumbler-choco-photoreal-p1.review.md（Gemini 复核单 · 3D 商品 P1 真实几何与 2K PBR 重建）

REQUEST_ID: scene-hero-tumbler-choco-photoreal-p1
TYPE: P1 (Special Exception: Full-LOD Photoreal Geometry & 2K PBR Rebuild under P1 Track)
KIND: M-P
TIER_SCOPE_REQUESTED: r3
TIER_SCOPE_REQUIRED: ALL (r3/lod0 -> r2/lod1 -> r1/lod2 + Bundle M-Proto lod2 sync)
REVIEWED_BY: Gemini
REVIEWED_AT: 2026-12-03
BASE_ASSET_VERIFIED: prod_scene_tumbler_v01 (SV_MPROTO_P4_01) + prod_scene_choco_v01 (SV_MPROTO_P5_02R)
REQUEST_SHA256: 07f834606603a44f9eff5df325e3a20e50fc249c46dc960a1805b0ec9d9ef661
CAP_REQUESTED: 2800000
VERDICT: PASS_WITH_CONSTRAINTS

## 一、复核意见与协议特批登记
1. **退化根因确认**：基于 `model-advancement-pack-1-3d-products.zip` 全量清单与 2026-12-03 实机截屏交叉审计，线上 `prod_scene_tumbler_v01`（`P4-01`）已被压缩至 `4,804 tris / 480 KB`、`prod_scene_choco_v01`（`P5-02R`）仅 `1,560 tris / 94 KB`，直接导致 Tumbler 纹理拉伸/杯盖死黑、Choco 盒体变形与巧克力方块化。施工方提出的高细分流形重建与 2K PBR 烘焙方向准确。
2. **协议定性特批（协议 06 / 17）**：按协议标准口径 P1 原仅承接热点层研磨；为快速止血首页首屏两款核心标杆商品，明文登记特批在 P1 轨道下承接全档真实几何与 2K PBR 材质重建，不改变协议既定分类口径。
3. **用户拍板落地项（2026-12-03）**：
   - 核准按原报 `CAP: 2,800,000` 执行（与 P2 `1,680,000` 合计 `4,480,000` 总封顶不叠加）。
   - Tumbler `lod0` 体积红线由 `4.0 MB` 回调至 `8.0 MB`（目标 `6.0–7.5 MB`），同步挂接 `< 2,500 ms` 真实加载耗时熔断闸，严守移动端 `lod1 <= 2.2 MB` 与 Bundle `lod2 <= 350 KB`。
   - 全部 5 项工程约束纳入强制执行条款。

## 二、强制施工约束（EXECUTION_CONSTRAINTS）
1. **全档降级链与三路 R2 同步**：`TIER_SCOPE` 由 `r3` 扩为 `ALL`，必须同步产出 `lod0` (r3)、`lod1` (r2 · 1K 贴图)、`lod2` (r1 · 512px 且彻底剥离 r3 舞台光环 `r3_stage_aura_present: false`、`bboxMinY = 0.0`)；三路同步更新 R2 规范键 (`sv-model/product/<sku>/...`)、根目录兼容键 (`product/prod_scene_*`) 及 Bundle 复用件 (`SV_MPROTO_P4_01_lod2.glb` / `SV_MPROTO_P5_02R_lod2.glb`，严守 `<= 350 KB`)。
2. **体积与加载耗时双闸**：
   - Tumbler (`P4-01`)：`l5_budget_bytes` 更新为 `lod0 <= 8388608` (8.0 MB，目标 6.0–7.5 MB)、`lod1 <= 2306867` (2.2 MB)、`lod2 <= 358400` (350 KB)。
   - Choco (`P5-02R`)：`lod0 <= 6291456` (6.0 MB)、`lod1 <= 2306867` (2.2 MB)、`lod2 <= 358400` (350 KB)。
   - 两款 `lod0` 须经 Draco 压缩与高效内嵌贴图编码，确保在真实 `GLTFLoader` 下加载解析耗时 `< 2,500 ms`（防触发 `SVDriver` 3,000 ms 超时回退）；未确认双引擎已装载 `KTX2Loader` 前严禁盲用 `KHR_texture_basisu`；散装 2K 源贴图仅归档 Drive 不入 GitHub 仓库。
3. **Tumbler 结构、铭牌与光学剖切契约锁死**：
   - 1:1 对照 `tumbler-poster.png` 重建高细分流形杯体、拉丝/哑光金属杯领、防滑硅胶底垫、挂绳及杯底全大写 `MISSWISS` 铭牌（DOM/Alt 锁 `translate="no" class="notranslate"`）。
   - 外壁油画层严守 `exteriorScaleLinesForbidden: true`（外壁零刻度数字/刻度槽），拉满 360° 立体厚涂笔触（凹谷 roughness 0.72–0.82，凸起 0.32–0.42 + clearcoat <= 0.45，`oilBleedPixels = 0`）。
   - 完整保留 V1 A/B Fusion 内部光学剖切 7 个子网格 (`mesh_tumbler_outer_shell`, `mesh_tumbler_vacuum_gap`, `mesh_tumbler_inner_liner`, `mesh_tumbler_scale_150..450`)、`SVFX_tumbler_optical_gauge` 与 10 热点；补齐标准内嵌动画轨 `clip_tumbler_lid_open` / `clip_tumbler_relief_pan` / `clip_tumbler_lanyard_sway`（可留 `clip_lid_peek` 向后兼容）。
4. **Choco 天地盖与食品隔离契约锁死**：
   - 1:1 对照 `choco-poster.png` / `prod_scene_choco_v01_s0.webp` 重建米白烫金精装天地盖礼盒、金色内衬托槽与 12 颗高细分圆润丝滑手工夹心巧克力（含三层夹心剖面与可可脂半光泽 PBR）。
   - 完整保留 `mesh_choco_01..12`、`choco_box_lid`、`HS_CHOCO_01..16` 与 `SVFX_*` 锚点；补齐标准内嵌动画轨 `clip_choco_lid_open` / `clip_choco_cutaway` / `clip_choco_stage_aura`（动画采样器统一标准字符串 `"LINEAR"`）。
   - 严守食品零冷光：`food_zone_blue_bleed_pct = 0.0%`，`pureBlackPct = 0.00%`，弱 r3 溢光仅限外缘/托台（舞台 <= 20% / 视口 <= 10%）。
5. **沙箱与三层技术闸**：所有试验产物仅写 `u-runs/ag/VP/P1/scene-hero-tumbler-choco-photoreal-p1/_trial/`，严禁修改原 `.request.md`、主干、冻结 L5、`web/public/sv-bundle/`、`checkout*`、`protected-data.json` 与 `workers/`；同步刷新 `MODEL_MANIFEST.json` 与 SFX-3 Profile `sha256 / bytes`，提交 3D 首帧 vs 2D 海报同机位对比图（实测 `DeltaE <= 2.0`）、100%/200% 微距图及原版三层技术闸 A/B/C（`scripts/model_gate.py EXIT=0` + 官方 Khronos `glTF-Validator` 0 Errors / 0 Warnings + 真实 `GLTFLoader` & `useGLTF`）全绿报告。
