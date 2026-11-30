# VP_REPORT_P1.md · `mto-child-p1-clipping-and-detail-v01`（P1 零穿模基座 + 工业精雕 + 方案 A 4100K Cold 2D 烘焙）

- **REQUEST_ID**: `mto-child-p1-clipping-and-detail-v01`（`TYPE: P1` · `SCHEME_A` 并入 `mto-cold-child-u1-rerun-v01` 第 3 项）
- **BUDGET_POOL**: `MTO_R2_STANDALONE`（实耗 `~92,000 / 150,000 CAP`；`U1-mto-R1 POOL_SUBMIT_RESERVE` 零触碰）
- **SANDBOX_PATH**: `u-runs/ag/VP/P1/mto-child-p1-clipping-and-detail-v01/_trial/`（主干、`L5/v02/`、原 `.request.md`、`public/sv-bundle/`、`protected-data.json`、`checkout*`、`workers/mto/` 零触碰）
- **MOTHER_FROZEN_CHECK**: `SV_MOTHER_MTO_v01.glb` 原样锁死（`0 tris` / `0 mats` / `anchor_form`、`anchor_finish`、`anchor_spec` 零改动，SHA-256 `fe38fb07...`）

---

## 1. 穿模根因消除与 `sat_01..04_card_mount` 锚点实测

| 对比项 | B0 旧版（缺陷态） | P1 重做版（`SV_MP_MTO_BLOCK_P1_v01.glb`） | 结论 |
| --- | --- | --- | --- |
| 卫星台面结构（`HS_MTO_01_SAT_01..04`） | 凸起圆柱（`y = 0.016m .. 0.060m`） | 平整微凹工业托盘（微凹底床 `14.5mm`、45° 锡灰倒角外沿 `18.0mm`） | **凸起圆台 100% 取消** |
| 顶部挂载锚点命名 | 无（原草案 `sat_mount_top` 已废弃） | **`sat_01_card_mount` .. `sat_04_card_mount`**（已写入 `MODEL_MANIFEST.json`） | **命名统一锁定** |
| Worker 商品卡底面世界坐标 `Y` | `28.00 mm` | **`19.50 mm`** | 精确贴合悬浮 |
| 与台面最高点有符号净空（Clearance） | **`-32.00 mm`（严重穿模）** | **`+1.50 mm`（距外沿）/ `+5.00 mm`（距微凹底床）** | **100% 零穿模 PASS** |

---

## 2. 工业倒角、五阶拉丝金属与蓝缝光芯（PALETTE v1.2.1 · 4 槽共享 PBR）

- **共享 PBR 材质槽**：严格维持 **4 槽基线**（远低于 `<= 12` 上限）：
  1. `sv_warm_paper_anodized`（`#FBF7F0` 暖纸阳极微凹承托床）
  2. `sv_brushed_pewter_chamfer`（`#E6E4E2` 45° 钻切倒角高光棱，`roughness: 0.22`, `metallic: 0.78`）
  3. `sv_brushed_gunmetal_ramp`（五阶拉丝枪灰/板岩机身，严守 `metalRampGuard >= #1F222A`，`pureBlackPct = 0.000%`）
  4. `sv_seam_core_aura`（`#1D6BFF` 蓝缝光芯 + `#E5FFFF` H180 1px 光晕）
- **真 LOD 梯度与体积**：
  - `SV_MP_MTO_BLOCK_P1_v01`: **`720 > 424 > 240 tris`**（`23.8 KB / 16.5 KB / 11.5 KB`）
  - `SV_MP_MTO_PRISM_P1_v01`: **`740 > 440 > 240 tris`**（`30.8 KB / 21.9 KB / 15.3 KB`）

---

## 3. 方案 A · 终帧同机位 4100K Cold 2D 映射图与 S0 零 WebGL 校验

| 映射卡 ID | 尺寸 | WebP 体积 | 边缘最大色差 `ΔE`（相对 `#FBF7F0`） | 暖冷像素比 `W/C` | `pureBlackPct` |
| --- | --- | --- | --- | --- | --- |
| `SV_CHILD_COLD_MTO_01MAP_01_P1_v01` | `800×800` | `8.8 KB` | **`0.000`** (`<= 2.0`) | **`10.55`** (`>= 1.60`) | `0.000%` |
| `SV_CHILD_COLD_MTO_01MAP_02_P1_v01` | `800×800` | `10.1 KB` | **`0.000`** (`<= 2.0`) | **`4.13`** (`>= 1.60`) | `0.000%` |
| `SV_CHILD_COLD_MTO_01MAP_03_P1_v01` | `800×800` | `7.1 KB` | **`0.347`** (`<= 2.0`) | **`5.21`** (`>= 1.60`) | `0.000%` |
| `SV_CHILD_COLD_MTO_01MAP_04_P1_v01` | `800×800` | `10.8 KB` | **`0.000`** (`<= 2.0`) | **`9.43`** (`>= 1.60`) | `0.000%` |
| `SV_CHILD_COLD_MTO_01MAP_05_P1_v01` | `800×800` | `11.5 KB` | **`0.000`** (`<= 2.0`) | **`4.18`** (`>= 1.60`) | `0.000%` |

- **Cold-Hot 重量差**：Cold 态关闭蓝缝自发光并降金属对比度，较 Hot 3D 实时发光 + 悬浮商品卡保持 `>= 1` 档视觉重量差。
- **S0 实机校验（`report/s0_cold_01map_check.json`）**：`375×812@3x` 与 `1440×900@2x` 下 `canvasCount = 0`、`webglContextCalls = 0`、`glbRequests = 0`、`Esc` 焦点精准退回原触发卡 `card-btn-02`（`PASS`）。

---

## 4. 三层技术闸 A / B / C 汇总（全绿）

- **Gate A（`gates/gate_a_model_gate.txt`）**：真实 `scripts/model_gate.py` 无豁免镜像校验 `13/13` 模型 **`OK: model-gate passed (EXIT=0)`**。
- **Gate B（`gates/gate_b_gltf_validator.json`）**：Khronos `gltf-validator 2.0.0-dev.3.10` 实测 `13` 份 `.glb` **`0 Errors / 0 Warnings`**。
- **Gate C（`gates/gate_c_dual_engine.json`）**：`Three.js GLTFLoader` + `@react-three/drei useGLTF` 实载渲染 `13/13 PASS`（稳态 `60.0 fps`、`pureBlackPct = 0.000%`）。
