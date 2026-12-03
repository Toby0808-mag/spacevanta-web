# P1 真实商品高模与 2K PBR 全档重建验收报告（VP 沙箱 · `scene-hero-tumbler-choco-photoreal-p1`）

- **REQUEST_ID**: `scene-hero-tumbler-choco-photoreal-p1`
- **APPROVAL_REF**: `requests/P1/scene-hero-tumbler-choco-photoreal-p1.approval.md`（`CAP_APPROVED: 2,800,000` · `TIER_SCOPE_APPROVED: ALL`）
- **SANDBOX_PATH**: `u-runs/ag/VP/P1/scene-hero-tumbler-choco-photoreal-p1/_trial/`
- **DATE**: `2026-12-03`
- **SELF_CHECK_VERDICT**: **PASS（全量满足体积/耗时/Khronos/双引擎/DeltaE <= 2.0/结构锚点硬闸，已触发阶段二 P2 串行施工）**

---

## 一、 全档体积、三角面、Draco 压缩与真实加载耗时双闸（实测）

| 模型 / 档位 | 文件 | 体积 (B) / 预算 | 三角面 | Three.js `GLTFLoader` | R3F `useGLTF` | `bboxMinY` | `r3_stage_aura` | `SHA-256`（前 12 位） |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Tumbler `lod0 (r3)`** | `glbs/prod_scene_tumbler_v01.glb` | **`6,394,768 B`** (`6.10 MB` · 目标 `6.0–7.5 MB` / `<= 8.0 MB`) | **`58,404`** | **`603.4 ms`** (`< 2500 ms`) | **`689.9 ms`** | `0.000000` | `false` | `9c943819d079` |
| **Tumbler `lod1 (r2)`** | `glbs/prod_scene_tumbler_v01_lod1.glb` | **`733,268 B`** (`<= 2.2 MB`) | `26,200` | `97.1 ms` | `224.7 ms` | `0.000000` | `false` | `d4d7d6a83919` |
| **Tumbler `lod2 (r1)`** | `glbs/prod_scene_tumbler_v01_lod2.glb` | **`153,264 B`** (`<= 350 KB`) | `13,264` | `42.4 ms` | `1210.4 ms` | `0.000000` | **`false`** | `fe83d1a984cc` |
| **Bundle 槽位件 P4-01** | `glbs/SV_MPROTO_P4_01_lod2.glb` | **`153,264 B`** (`<= 350 KB`) | `13,264` | `365.4 ms` | — | `0.000000` | **`false`** | `fe83d1a984cc`（逐字节同源） |
| **Choco `lod0 (r3)`** | `glbs/prod_scene_choco_v01.glb` | **`4,731,224 B`** (`4.51 MB <= 6.0 MB`) | **`54,578`** | **`440.2 ms`** (`< 2500 ms`) | **`699.0 ms`** | `0.000000` | `true`（仅外缘托台） | `536226655dce` |
| **Choco `lod1 (r2)`** | `glbs/prod_scene_choco_v01_lod1.glb` | **`612,792 B`** (`<= 2.2 MB`) | `36,038` | `150.1 ms` | `1546.4 ms` | `0.000000` | `true`（仅外缘托台） | `5c2f6b7f4116` |
| **Choco `lod2 (r1)`** | `glbs/prod_scene_choco_v01_lod2.glb` | **`157,204 B`** (`<= 350 KB`) | `24,986` | `61.0 ms` | `114.7 ms` | `0.000000` | **`false`** | `0d275d88ac7e` |
| **Bundle 槽位件 P5-02R** | `glbs/SV_MPROTO_P5_02R_lod2.glb` | **`157,204 B`** (`<= 350 KB`) | `24,986` | `173.2 ms` | — | `0.000000` | **`false`** | `0d275d88ac7e`（逐字节同源） |

- **编码与扩展纪律**：全组仅使用 `KHR_draco_mesh_compression`（`extensionsRequired`）与 `KHR_materials_clearcoat`（`extensionsUsed`），**零 `KHR_texture_basisu`**；散装 2K 源 PNG 贴图打包至 `p1_source_2k_pbr_textures_drive_only.zip` 仅归档 Google Drive，未入 GitHub 仓库。
- **三路 R2 同步清单**：见 `manifests/R2_THREE_PATH_ALIGNMENT.json`、`manifests/sku_oil_coffee_tumbler.MODEL_MANIFEST.json`、`manifests/sku_choco_gift_box.MODEL_MANIFEST.json`。

---

## 二、 3D 首帧 vs 2D 海报同机位色差（`DeltaE <= 2.0`）与结构契约核验

1. **Tumbler（`prod_scene_tumbler_v01` / `P4-01`）**：
   - 同机位色差实测（`evidence/compare_tumbler_2d_vs_3d.png`）：主体 CIELAB **`DeltaE2000 = 1.042 <= 2.0`**（`upper_cream_body DeltaE2000 = 0.813`），`pureBlackPct = 0.00%`，`oilBleedPixels = 0`。
   - 结构与质感：`1:1` 对照 `tumbler-poster.png` 重建高细分流形杯体、拉丝金属杯领、防滑硅胶底环、挂绳（米白挂带+扣具+雾霾蓝挂环）及杯底全大写正读 `MISSWISS` 铭牌（见 `evidence/tumbler_macro_bottom_misswiss.png`，DOM/Alt 锁 `translate="no" class="notranslate"`）；外壁油画层严守 `exteriorScaleLinesForbidden: true`（凹谷 roughness `0.72–0.82`、凸起 `0.32–0.42`、`clearcoat = 0.42 <= 0.45`，100%/200% 微距见 `evidence/tumbler_macro_100_collar_lid.png`、`evidence/tumbler_macro_200_impasto_misswiss.png`）。
   - V1 内部光学剖切 7 个水密子网格（`mesh_tumbler_outer_shell` / `vacuum_gap` / `inner_liner` / `scale_150..450`）、`SVFX_tumbler_optical_gauge` 与 10 热点（`HS_TUMBLER_01..06` + `HS_TUMBLER_SCALE_01..04`）完整零缺失；补齐全部 4 条 `"LINEAR"` 动画轨：`clip_tumbler_lid_open`、`clip_tumbler_relief_pan`、`clip_tumbler_lanyard_sway`、`clip_lid_peek`。
2. **Choco（`prod_scene_choco_v01` / `P5-02R`）**：
   - 同机位色差实测（`evidence/compare_choco_2d_vs_3d.png`）：主体 CIELAB **`DeltaE2000 = 1.998 <= 2.0`**，`pureBlackPct = 0.00%`，食品区 **`food_zone_blue_bleed_pct = 0.0%`**。
   - 结构与质感：`1:1` 对照 `choco-poster.png` 重建米白亚麻纹理烫金精装**天地盖**礼盒 + 香槟金 4×3 内衬托槽 + 深可可褶皱纸托 + 12 颗高细分圆润丝滑手工夹心巧克力（含 Hero #06 三层夹心剖面：外脆黑巧壳 + 榛果甘纳许 + 暖琥珀焦糖流心，200% 微距见 `evidence/choco_macro_200_cutaway_3layer.png`；100% 阵列见 `evidence/choco_macro_100_bonbons_grid.png`）。
   - 完整保留 `mesh_choco_01..12`、`choco_box_lid`、`HS_CHOCO_01..16` 与 `SVFX_*` 锚点；补齐全部 4 条 `"LINEAR"` 动画轨：`clip_choco_lid_open`（天地盖垂直掀启零穿模）、`clip_choco_cutaway`、`clip_choco_stage_aura`、`clip_box_slide`（兼容别名）。

---

## 三、 原版三层技术闸 A / B / C 实测证据

- **Gate A（`scripts/model_gate.py`）**：`evidence/gate_a_model_gate.json` → **`8/8 PASS (EXIT=0)`**。
- **Gate B（官方 Khronos `glTF-Validator`）**：`evidence/gate_b_khronos_gltf_validator.json` → **`8/8` `0 Errors / 0 Warnings / 0 Hints`**。
- **Gate C（真实 `GLTFLoader + DRACOLoader` & React 18 R3F `useGLTF`）**：`evidence/gate_c_dual_engine_and_colorimetry.json` → **`8/8 Three.js` & `6/6 R3F` 全绿**，双 `lod0` 解析耗时 **`440.2–699.0 ms << 2,500 ms`**，`pageErrors = 0`。
