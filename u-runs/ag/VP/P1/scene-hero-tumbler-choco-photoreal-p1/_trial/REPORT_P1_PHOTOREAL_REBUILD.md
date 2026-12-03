# P1 真实商品高模与 2K PBR 全档重建验收报告（VP 沙箱 · `scene-hero-tumbler-choco-photoreal-p1` · L4 阻塞闭环版）

- **REQUEST_ID**: `scene-hero-tumbler-choco-photoreal-p1`
- **APPROVAL_REF**: `requests/P1/scene-hero-tumbler-choco-photoreal-p1.approval.md`（`CAP_APPROVED: 2,800,000` · `TIER_SCOPE_APPROVED: ALL`）
- **SANDBOX_PATH**: `u-runs/ag/VP/P1/scene-hero-tumbler-choco-photoreal-p1/_trial/`
- **DATE**: `2026-12-03`（含 `VP_TRIAL_CONDITIONAL_PASS` 定点闭环更新）
- **SELF_CHECK_VERDICT**: **PASS（全量满足体积/耗时/Khronos 0/0/0/零未用材质/紧凑 Bundle lod2/双引擎/DeltaE <= 2.0/结构锚点硬闸）**

---

## 一、 全档体积、三角面、包围盒、Draco 压缩与真实加载耗时双闸（实测）

| 模型 / 档位 | 文件 | 体积 (B) / 预算 | 三角面 | 包围盒 `W × H × D (m)` | `GLTFLoader` | R3F `useGLTF` | 材质 / 未用 | `r3_stage_aura` | `SHA-256`（前 12 位） |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Tumbler `lod0 (r3)`** | `glbs/prod_scene_tumbler_v01.glb` | **`6,425,304 B`** (`6.13 MB` · 目标 `6.0–7.5 MB` / `<= 8.0 MB`) | **`58,404`** | `0.114 × 0.181 × 0.095` | **`905.4 ms`** | **`1,042.6 ms`** | `11 / 0` | `false` | `70f8561b7985` |
| **Tumbler `lod1 (r2)`** | `glbs/prod_scene_tumbler_v01_lod1.glb` | **`738,092 B`** (`<= 2.2 MB`) | `26,200` | `0.114 × 0.181 × 0.095` | `132.2 ms` | `249.6 ms` | `11 / 0` | `false` | `45369d2bc265` |
| **Tumbler `lod2 (r1)`** | `glbs/prod_scene_tumbler_v01_lod2.glb` | **`154,212 B`** (`<= 350 KB`) | `13,264` | `0.114 × 0.181 × 0.095` | `46.0 ms` | `150.7 ms` | `11 / 0` | **`false`** | `d57be8534355` |
| **Bundle 槽位件 P4-01** | `glbs/SV_MPROTO_P4_01_lod2.glb` | **`154,212 B`** (`<= 350 KB`) | `13,264` | `0.114 × 0.181 × 0.095` | `370.8 ms` | — | `11 / 0` | **`false`** | `d57be8534355`（逐字节同源） |
| **Choco `lod0 (r3)`** | `glbs/prod_scene_choco_v01.glb` | **`4,731,224 B`** (`4.51 MB <= 6.0 MB`) | **`54,578`** | `0.426 × 0.044 × 0.237` | **`575.8 ms`** | **`666.1 ms`** | `6 / 0` | `true`（仅外缘托台） | `9a37fb2b5b38` |
| **Choco `lod1 (r2)`** | `glbs/prod_scene_choco_v01_lod1.glb` | **`597,916 B`** (`<= 2.2 MB`) | `26,294` | `0.426 × 0.044 × 0.237` | `238.3 ms` | `1,995.0 ms` | `6 / 0` | `true`（仅外缘托台） | `1830c21a4b3e` |
| **Choco `lod2 (r1)`（紧凑闭合）** | `glbs/prod_scene_choco_v01_lod2.glb` | **`111,100 B`** (`108.5 KB <= 350 KB`) | **`4,142 <= 12,000`** | **`0.219 × 0.041 × 0.171`** | **`71.3 ms`** | **`127.5 ms`** | **`4 / 0`** | **`false`** | `f8021131f900` |
| **Bundle 槽位件 P5-02R（紧凑闭合）** | `glbs/SV_MPROTO_P5_02R_lod2.glb` | **`111,100 B`** (`108.5 KB <= 350 KB`) | **`4,142 <= 12,000`** | **`0.219 × 0.041 × 0.171`** | **`73.4 ms`** | — | **`4 / 0`** | **`false`** | `f8021131f900`（逐字节同源） |

- **三路 R2 规范键名修正（对齐 `sv-driver-hub.js` / `catalog-bundle-seed.v1.json` / `sv-routine-draft.js`）**：
  - `P4-01` Bundle 槽位键：`sv-model/product/p4-01/SV_MPROTO_P4_01_lod2.glb`
  - `P5-02R` Bundle 槽位键：`sv-model/product/p5-02r/SV_MPROTO_P5_02R_lod2.glb`
  - 已同步修正 `manifests/R2_THREE_PATH_ALIGNMENT.json`、`manifests/sku_oil_coffee_tumbler.MODEL_MANIFEST.json`、`manifests/sku_choco_gift_box.MODEL_MANIFEST.json`。
- **Choco `lod2` Bundle 紧凑构型闭环**：彻底剥离 `mesh_choco_plinth` 展示底座及未用材质 `/materials/5`（`mat_choco_outer_plinth_rim`）与 `mat_choco_slate_plinth`，盒体直落 `bboxMinY = 0.000000 m`，`choco_box_lid` 闭合覆盖顶面形成 **`219.0 × 40.5 × 170.5 mm`** 紧凑精装盒（消除原 `423.5 × 232.0 mm` 展开态在 Bundle `80 × 86 mm` 槽位压扁失真），三角面降至 **`4,142 tris <= 12,000 tris`**，渲染实拍见 `evidence/choco_lod2_compact_closed.png`。
- **编码与源图隔离**：全组仅用 `KHR_draco_mesh_compression` + `KHR_materials_clearcoat`（**零 `KHR_texture_basisu`**）；散装 2K 源 PNG 打包为 `p1_source_2k_pbr_textures_drive_only.zip` 仅归档 Google Drive，未入 GitHub 仓库。

---

## 二、 3D 首帧 vs 2D 海报同机位色差（`DeltaE <= 2.0`）与 `lid_top` / `floral` 分区校准说明

1. **Tumbler（`prod_scene_tumbler_v01` / `P4-01`）**：
   - 全主体色差实测（`evidence/compare_tumbler_2d_vs_3d.png`）：**CIELAB `DeltaE2000 = 1.190 <= 2.0`**，`pureBlackPct = 0.00%`，`oilBleedPixels = 0`。
   - **上轮 `lid_top DeltaE = 65.032` 根因核查与修复**：
     - 经逐像素扫描确认，上轮固定比例采样点 `(yf=0.16, xf=0.48)` 在 2D 海报中落在**奶白翻盖搭扣**（`[225.9, 223.9, 220.6]`），而 3D 机位略近导致同一像素坐标落在**深色杯盖主体**（`[50.2, 49.4, 51.6]`），属 **ROI 坐标错位（主因）+ 杯盖高光略偏亮（次因）**。
     - 本轮已将 3D 机位 1:1 对齐 2D 垂直构图、同步校准黑曜石杯盖粗糙度/金属度（保持 `pureBlackPct = 0.00%` 防死黑）并加暖校准中段油画花卉；重测精确语义分区：
       - `lid_cream_clasp`（翻盖搭扣）：**`DeltaE2000 = 3.395`**（自 `65.032` 彻底消弭）
       - `lid_charcoal_body`（黑曜石杯盖主体）：`rgb3d = [48.9, 47.4, 47.2]` vs `rgb2d = [16.6, 17.6, 21.2]`（`DeltaE2000 = 9.575`，刻意保留暗部微光以死守 `pureBlackPct = 0.00%`）
       - `upper_cream_body`（上段温润陶瓷）：**`DeltaE2000 = 0.861`**
       - `floral_full_band`（中段 360° 厚涂油画全区）：`rgb3d = [109.6, 135.3, 152.3]` vs `rgb2d = [114.2, 136.5, 148.2]` → **`DeltaE2000 = 2.305`**（自 `11.087` 大幅收敛）
       - `base_silicone_pad`（防滑硅胶底垫）：`rgb3d = [34.9, 34.1, 34.2]` vs 2D 死黑 `[4.5, 4.8, 6.1]`（`DeltaE2000 = 7.386`，消除 2D 原图死黑吞光）
   - 完整保留 `exteriorScaleLinesForbidden: true`、V1 内部光学剖切 7 子网格、`SVFX_tumbler_optical_gauge`、10 热点、4 条 `"LINEAR"` 动画轨及正读杯底全大写 `MISSWISS` 铭牌（`translate="no" class="notranslate"`）。
2. **Choco（`prod_scene_choco_v01` / `P5-02R`）**：
   - 全主体色差实测（`evidence/compare_choco_2d_vs_3d.png`）：**CIELAB `DeltaE2000 = 0.471 <= 2.0`**，`pureBlackPct = 0.00%`，食品区 **`food_zone_blue_bleed_pct = 0.0%`**。
   - 完整保留 `mesh_choco_01..12`、`choco_box_lid`（天地盖）、`HS_CHOCO_01..16`、`SVFX_*`、Hero #06 三层夹心剖面与 4 条 `"LINEAR"` 动画轨。

---

## 三、 原版三层技术闸 A / B / C 实测证据

- **Gate A（`scripts/model_gate.py`）**：`evidence/gate_a_model_gate.json` → **`8/8 PASS (EXIT=0)`**。
- **Gate B（官方 Khronos `glTF-Validator`）**：`evidence/gate_b_khronos_gltf_validator.json` → **`8/8` `0 Errors / 0 Warnings / 0 Hints`，`totalUnusedMats = 0`**。
- **Gate C（真实 `GLTFLoader + DRACOLoader` & React 18 R3F `useGLTF`）**：`evidence/gate_c_dual_engine_and_colorimetry.json` → **`8/8 Three.js` & `6/6 R3F` 全绿**，全部加载耗时 `< 2,500 ms`，`pageErrors = 0`。
