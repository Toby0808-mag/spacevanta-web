# L4 提审总单与额度消耗明细 · 3D 商品专项 P1 → P2 串行升级（PR #95）

- **提审对象**：`prod_scene_tumbler_v01`（`P4-01` / `SV_MPROTO_P4_01`）+ `prod_scene_choco_v01`（`P5-02R` / `SV_MPROTO_P5_02R`）
- **施工分支**：`ag-u/scene-hero-tumbler-choco-p1p2-vp`（VP 沙箱隔离；前置 `design/scene-hero-tumbler-choco-p1p2-reviews` 与 `gov/scene-hero-tumbler-choco-p1p2-approvals` 均保持 OPEN）
- **沙箱边界核查**：
  - 严禁触碰清单（主干代码、原 `.request.md`、已冻结 `L5@v01/v02`、`web/public/sv-bundle/`、`checkout*`、`protected-data.json`、`workers/`）：**100% 零触碰**；
  - 散装 2K 源 PNG 贴图仅归档 Google Drive（`p1_source_2k_pbr_textures_drive_only.zip`），**未入 GitHub 仓库**；
  - 所有试验产物均保留在 `u-runs/ag/VP/P1/scene-hero-tumbler-choco-photoreal-p1/_trial/` 与 `u-runs/ag/VP/P2/scene-hero-tumbler-choco-motion-light-p2/_trial/`，**未获 `L4_RESULT: PASS` 与用户采用批复前未清理 `_trial/` 且未合入主干**。

---

## 一、 提审核心验收总览（交 Gemini L4 复核）

| 维度 | 硬性指标 | P1 + P2 实测结果 | 证据文件 |
| :--- | :--- | :--- | :--- |
| **Gate A** | `scripts/model_gate.py EXIT=0` | **8/8 PASS (`EXIT=0`)** | `P1/_trial/evidence/gate_a_model_gate.json` |
| **Gate B** | 官方 Khronos `glTF-Validator` 0 Err / 0 Warn | **8/8 `0 Err / 0 Warn / 0 Hint`** | `P1/_trial/evidence/gate_b_khronos_gltf_validator.json` |
| **Gate C** | 真实 `GLTFLoader` & R3F `useGLTF` `< 2500 ms` | **Tumbler `603.4 / 689.9 ms`；Choco `440.2 / 699.0 ms`** | `P1/_trial/evidence/gate_c_dual_engine_and_colorimetry.json` |
| **同机位色差** | 3D 首帧 vs 2D 海报 `DeltaE <= 2.0` | **Tumbler `1.042`；Choco `1.998`** | `P1/_trial/evidence/compare_*_2d_vs_3d.png` |
| **100%/200% 微距** | 厚涂油画 / `MISSWISS` 正读杯底 / 12 颗夹心三层剖面 | **全量实拍高清输出** | `P1/_trial/evidence/*_macro_*.png` |
| **悬浮态补光前后** | 消除死黑，`pureBlackPct = 0.00%`，`W/C >= 1.60` | **Tumbler `5.94% -> 0.00%`；Choco `1.10% -> 0.00%`** | `P2/_trial/evidence/floating_before_vs_after_*.png` |
| **食品零蓝光 & 油画隔离** | `food_zone_blue_bleed_pct = 0.0%`，`oilBleedPixels = 0` | **双入口实测均为 `0.0% / 0 px`** | `P2/_trial/evidence/p2_dual_entry_damping_and_robustness.json` |
| **临界阻尼 + 天地盖** | `0.000°` 超调、`<= 420 ms`、`?sv_motion=off 0 ms` | **全 6 轨 + `lift_off_tiandigai` 实测全绿** | `P2/_trial/evidence/p2_dual_entry_damping_and_robustness.json` |
| **绑定/上下文/内存/V-P5** | `0` SHA 错配、`1` 上下文、`<= ±2` 漂移、`4/4` V-P5 | **`0` 错配、`1` 上下文、`0/0` 漂移、`4/4` 回退** | `P2/_trial/evidence/p2_dual_entry_damping_and_robustness.json` |

---

## 二、 额度消耗明细（严格低于 4,480,000 非叠加总封顶）

| 阶段 / 单据 | 核准 CAP 上限 | 实际估算消耗 (token) | 占整池比例（`100% ≈ 4.2亿`） | 状态 |
| :--- | ---: | ---: | :---: | :---: |
| **阶段一 · P1 (`scene-hero-tumbler-choco-photoreal-p1`)** | `2,800,000` | `~1,820,000` | `~0.43%` | **未超 CAP（节余 ~35%）** |
| **阶段二 · P2 (`scene-hero-tumbler-choco-motion-light-p2`)** | `1,680,000` | `~980,000` | `~0.23%` | **未超 CAP（节余 ~42%）** |
| **合计（AB 共享周池 · 非叠加总封顶）** | **`4,480,000`** | **`~2,800,000`** | **`~0.67%`** | **远低于 4,480,000 封顶** |

> 正式采用并合入 `main` 时，由 `gov/` 分支按实结登记 `quota/LEDGER.md`（当前沙箱试跑期不提前写入 `quota/LEDGER.md`）。
