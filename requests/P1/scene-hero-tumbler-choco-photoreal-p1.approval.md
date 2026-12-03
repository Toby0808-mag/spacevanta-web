# scene-hero-tumbler-choco-photoreal-p1.approval.md（用户签批单 · P1 真实商品高模与 2K PBR 重建）

REQUEST_ID: scene-hero-tumbler-choco-photoreal-p1
TYPE: P1 (Special Exception Approved: Full-LOD Photoreal Geometry & 2K PBR Rebuild)
KIND: M-P
APPROVED_BY: user
APPROVED_AT: 2026-12-03
STATUS: APPROVED
REQUEST_SHA256: 07f834606603a44f9eff5df325e3a20e50fc249c46dc960a1805b0ec9d9ef661
CAP_APPROVED: 2800000
BUDGET_POOL: AB_SHARED_WEEKLY_POOL (Combined P1+P2 hard cap: 4,480,000 non-stacking)
TIER_SCOPE_APPROVED: ALL (r3/lod0 -> r2/lod1 -> r1/lod2 + Bundle M-Proto lod2 sync)

MANDATORY_CONSTRAINTS:
1. 全档降级链与三路 R2 同步：必须同步重建并交付 `lod0` (r3)、`lod1` (r2 · 1K 贴图)、`lod2` (r1 · 512px 且彻底剥离 r3 舞台光环 `r3_stage_aura_present: false`、`bboxMinY = 0.0`)；三路同步更新 R2 规范键 (`sv-model/product/<sku>/...`)、根目录兼容键 (`product/prod_scene_*`) 及 Bundle 复用件 (`SV_MPROTO_P4_01_lod2.glb` / `SV_MPROTO_P5_02R_lod2.glb`)。
2. 体积预算与加载耗时熔断：
   - Tumbler (`P4-01`)：`l5_budget_bytes` 回调为 `lod0 <= 8388608` (8.0 MB，目标 6.0–7.5 MB)、`lod1 <= 2306867` (2.2 MB)、`lod2 <= 358400` (350 KB)。
   - Choco (`P5-02R`)：保持 `lod0 <= 6291456` (6.0 MB)、`lod1 <= 2306867` (2.2 MB)、`lod2 <= 358400` (350 KB)。
   - 加载耗时硬闸：通过 Draco 压缩与高效内嵌贴图编码，确保 `lod0` 在真实 `GLTFLoader` 下的加载解析耗时 `< 2500 ms`（严防触发 `SVDriver` 3000 ms 超时回退）；未确认双引擎装载 `KTX2Loader` 前严禁盲目启用 `KHR_texture_basisu`。
3. Tumbler 结构、铭牌与光学剖切契约锁死：
   - 严格对照 `tumbler-poster.png` 重建高细分流形杯体、拉丝/哑光金属杯领、防滑硅胶底垫、挂绳及杯底全大写 `MISSWISS` 铭牌（DOM/Alt 强制 `translate="no" class="notranslate"`）。
   - 外壁油画层严格守住 `exteriorScaleLinesForbidden: true`（外壁零刻度数字/刻度槽，保持 360° 纯粹立体厚涂笔触：凹谷 roughness 0.72–0.82，凸起 0.32–0.42 + clearcoat <= 0.45，`oilBleedPixels = 0`）。
   - 必须完整保留 V1 A/B Fusion 内部光学剖切 7 个子网格 (`mesh_tumbler_outer_shell`, `mesh_tumbler_vacuum_gap`, `mesh_tumbler_inner_liner`, `mesh_tumbler_scale_150..450`)、`SVFX_tumbler_optical_gauge` 与 10 热点；补齐标准内嵌动画轨 `clip_tumbler_lid_open` / `clip_tumbler_relief_pan` / `clip_tumbler_lanyard_sway`（可保留 `clip_lid_peek` 兼容）。
4. Choco 天地盖与食品隔离契约锁死：
   - 严格对照 `choco-poster.png` / `prod_scene_choco_v01_s0.webp` 重建米白烫金精装天地盖礼盒、金色内衬托槽与 12 颗高细分圆润丝滑手工夹心巧克力（含三层夹心剖面与可可脂半光泽 PBR）；保留 `mesh_choco_01..12`、`choco_box_lid`、`HS_CHOCO_01..16` 与 `SVFX_*` 锚点；补齐标准动画轨 `clip_choco_lid_open` / `clip_choco_cutaway` / `clip_choco_stage_aura`。
   - 严守食品零冷光：`food_zone_blue_bleed_pct = 0.0%`，`pureBlackPct = 0.00%`，弱 r3 溢光仅限外缘/托台（舞台 <= 20% / 视口 <= 10%）。
5. 沙箱、校验与交付底线：所有试验件仅写入 `u-runs/ag/VP/P1/scene-hero-tumbler-choco-photoreal-p1/_trial/`，严禁修改原 `.request.md`、主干、冻结 L5、`web/public/sv-bundle/`、`checkout*`、`protected-data.json` 与 `workers/`；动画采样器一律 `"LINEAR"`；散装 2K 源贴图仅归档 Drive 不入 GitHub 仓库；同步刷新 `MODEL_MANIFEST.json` 与 SFX-3 SHA-256，提交 3D 首帧 vs 2D 海报同机位对比图（实测 `DeltaE <= 2.0`）、100%/200% 微距图及原版三层技术闸 A/B/C（`scripts/model_gate.py` EXIT=0 + 官方 Khronos `glTF-Validator` 0 Errors / 0 Warnings + 真实 `GLTFLoader` & `useGLTF`）全绿报告。
