# V1 基础变体跑测验收报告 · 空间 1 Wave 1B（`prod_scene_tumbler_v01` A/B 双方向融合）

- **施工分支**：`ag/hero-r3-wave1B-tumbler-v1`（基于 `ag/hero-r3-wave1B-v01` 堆叠，永久保留 `L5@v01` 不可变封存目录）
- **V1 设计规范与复核 PR**：`design/hero-r3-wave1B-v1-docs`（GitHub PR #87，`DECISION: PASS_FOR_APPROVAL`，已同步 Google Drive）
- **配额归属（`15 v5.0` Standard 单次封顶内）**：
  - `ASSET: B-r3 (V1)` · `CLASS: PRECISION` · 预估 `<= 1.15% / <= 12 步`（实测 `~0.85% / 8 步`，`OVER_STANDARD: 否`）
  - `ASSET: F-softfx (V1)` · `CLASS: PRECISION` · 预估 `<= 0.85% / <= 10 步`（实测 `~0.60% / 6 步`，`OVER_STANDARD: 否`）
- **总体自检结论**：**V1 全项门控全绿（`ALL_GATES: PASS`）**，提请 Gemini 验收 V1 并签发不可变 A/B 融合定型手册 `L5@v02` 与终态 `L4_RESULT: PASS`。
- **结构化机器证据目录**：`verify/ag/hero_r3_tumbler_V1/`

---

## 一、 V1 核心门控实测总表（对照 `V1_SPEC_hero_r3_tumbler_B_optical_scale_and_AB_fusion.md`）

| # | 门控项 | 结论 | 核心实测值 | 证据文件 |
|---|---|---|---|---|
| 1 | **Gate A（模型预算、`choco` & `Slot 3` 零漂移、单驱动预算）** | **PASS** | `scripts/model_gate.py` `EXIT=0`；`prod_scene_tumbler_v01.glb` = **`480,368 B`**（`469.1 KB <= 480 KB << 4 MB`, `r3`, `4,804 tris`），`lod1` = `290,460 B`（`2,956 tris`），`lod2` = `116,980 B`（`1,780 tris`）；`prod_scene_choco_v01`（3 `.glb` + manifest + profile）与 `scene-bundle-hero-r3.slot.json` **`0` 字节漂移**；唯一主驱动 `sv-fx-model.js` 升级至 `v1.3.0`（新建 JS 驱动数 = **`0`**），V1 新增 JS+JSON = **`2,888 B`（`2.82 KB gz <= 3.50 KB gz`）**，整类累计 **`13.12 KB gz <= 14.00 KB gz`** | `gate_1_2_static_budget_and_khronos.json` |
| 2 | **Gate B（Khronos 6/6 + 水密二流形 + 4 刻度环零穿外壁）** | **PASS** | 官方 Khronos `glTF-Validator` 全组 **`6/6`（3 份 V1 Tumbler + 3 份零漂移 Choco）`0 Errors / 0 Warnings / 0 Hints`**；3 级 Tumbler LOD 全网格水密二流形、`bbox.min.y === 0.000000 m`；新增水密子网格 `mesh_tumbler_outer_shell`、`mesh_tumbler_vacuum_gap`、`mesh_tumbler_inner_liner`、`mesh_tumbler_scale_150/250/350/450` 及锚点 `SVFX_tumbler_optical_gauge`、`HS_TUMBLER_SCALE_01..04` 零缺失；4 道内壁立体微雕刻度环距外壁安全厚度 **`6.30 mm`**，外壁零假刻度 | `gate_b_khronos_gltf_validator.json`<br>`gate_1_2_static_budget_and_khronos.json` |
| 3 | **Gate C（双引擎 + A/B/A+B 三态融合 + 4 档液面 + 0% 蓝光）** | **PASS** | Three.js `GLTFLoader` `3/3 PASS`（`15.9–72.6 ms`）+ React 18 `@react-three/fiber / drei useGLTF` `3/3 PASS`（`27.6–209.9 ms`）；`clip_lid_peek` `0° -> 18.0°` 零穿模；`createOpticalScaleFusion` 实测 `State A`（外壁完整显现）、`State B`（外壳平滑隐藏、陶瓷内胆与 4 刻度环全显）、`State A+B`（`localClippingEnabled === true` 半剖同时显现油画外壁+双层真空层+内胆刻度）；4 档冲调液面（`150 ml / 5 oz`、`250 ml / 8.5 oz`、`350 ml / 12 oz`、`450 ml / 15 oz`）像素实测内胆饮品区蓝光溢出 **`0.0%`**；减动效 / `?sv_motion=off` 强制 `transitionMs === 0` 且 `meniscusAuraActive === false`；`Z1` 成交按钮 `0s / none`，与 `Z3` 垂距 **`20 px >= 16 px`** | `gate_3_dual_engine_and_ab_fusion.json` |
| 4 | **`SFX-3` 五类故障注入（F1–F5 -> 静默退回纯 A `r1` 基线）** | **PASS** | `F1` 缺 `SVFX_tumbler_optical_gauge`（-> `direction_a_r1` / `mode: 'A'`）、`F2` SHA 错配、`F3` HTTP `404/503`/坏 JSON、`F4` 实测 `3002 ms` 真超时、`F5` `webglcontextlost`（`defaultPrevented=true` -> `s0_poster`）**`5/5` 静默回退且 `uncaughtPageErrors === 0`** | `gate_4_sfx3_5faults_fallback.json` |
| 5 | **双视口 CWV & 仓内全闸门** | **PASS** | Desktop `1440×900` & Mobile `375×812`：`CLS === 0.000`、`scrollWidth === 375 px`（0 横滚）；`STRICT_HEX=1 bash scripts/check_gates.sh ag/hero-r3-wave1B-v01 HEAD ag/hero-r3-wave1B-tumbler-v1` 全绿（`EXIT=0`） | `gate_5_dual_viewport_cwv.json` |

---

## 二、 V1 `prod_scene_tumbler_v01` 精确资产台账

| LOD 档位 | 文件名 | 体积 (B) | 三角面 | SHA-256 |
| :---: | :--- | ---: | ---: | :--- |
| `lod0 (r3)` | `prod_scene_tumbler_v01.glb` | `480,368` | `4,804` | `98acbbbcbb0cc9a01d934e2be7e84fa1a72d9a6588c989ff1cb2b24c447f34d9` |
| `lod1 (r2)` | `prod_scene_tumbler_v01_lod1.glb` | `290,460` | `2,956` | `dd380a26ce8e933d59ef02b73030efc1dabb6d7c2e1bd3ecf5a60da8c57cb2ce` |
| `lod2 (r1)` | `prod_scene_tumbler_v01_lod2.glb` | `116,980` | `1,780` | `030395f1978e6a2ae58cf62d25afdf531b7a7c816127919834ce838fabe8bb17` |

- **4 道内壁立体微雕刻度环实测参数**：
  - `mesh_tumbler_scale_150`（`HS_TUMBLER_SCALE_01` · `150 ml / 5 oz` · `y=56.0 mm`, 内径 `33.05 mm`, 距外壁 `6.30 mm`）
  - `mesh_tumbler_scale_250`（`HS_TUMBLER_SCALE_02` · `250 ml / 8.5 oz` · `y=80.0 mm`, 内径 `34.17 mm`, 距外壁 `6.30 mm`）
  - `mesh_tumbler_scale_350`（`HS_TUMBLER_SCALE_03` · `350 ml / 12 oz` · `y=104.0 mm`, 内径 `34.95 mm`, 距外壁 `6.30 mm`）
  - `mesh_tumbler_scale_450`（`HS_TUMBLER_SCALE_04` · `450 ml / 15 oz` · `y=128.0 mm`, 内径 `35.49 mm`, 距外壁 `6.30 mm`）
