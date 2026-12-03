# L4 提审总单与额度消耗明细 · 3D 商品专项 P1 → P2 串行升级（PR #95 · `VP_TRIAL_CONDITIONAL_PASS` 阻塞项闭环版）

- **提审对象**：`prod_scene_tumbler_v01`（`P4-01` / `SV_MPROTO_P4_01`）+ `prod_scene_choco_v01`（`P5-02R` / `SV_MPROTO_P5_02R`）
- **施工分支**：`ag-u/scene-hero-tumbler-choco-p1p2-vp`（PR #105 · VP 沙箱隔离；前置 PR #103 `design/` 与 PR #104 `gov/` 均保持 OPEN）
- **沙箱边界核查**：
  - 严禁触碰清单（主干代码、原 `.request.md`、已冻结 `L5@v01/v02`、`web/public/sv-bundle/`、`checkout*`、`protected-data.json`、`workers/`）：**100% 零触碰**；
  - 散装 2K 源 PNG 贴图仅归档 Google Drive（`p1_source_2k_pbr_textures_drive_only.zip`），**未入 GitHub 仓库**；
  - 所有试验产物均保留在 `u-runs/ag/VP/<P1|P2>/<id>/_trial/`，**未获 `L4_RESULT: PASS` 与用户采用批复前严禁清理 `_trial/` 或合入主干**。

---

## 一、 提审核心验收总览（交 Gemini 终态 L4 复核）

| 维度 | 硬性指标 | 本轮闭环后实测结果 | 证据文件 |
| :--- | :--- | :--- | :--- |
| **Gate A** | `scripts/model_gate.py EXIT=0` | **8/8 PASS (`EXIT=0`)** | `P1/_trial/evidence/gate_a_model_gate.json` |
| **Gate B** | 官方 Khronos `glTF-Validator` 0 Err / 0 Warn | **8/8 `0 Err / 0 Warn / 0 Hint` · `0` 未用材质** | `P1/_trial/evidence/gate_b_khronos_gltf_validator.json` |
| **Gate C** | 真实 `GLTFLoader` & R3F `useGLTF` `< 2500 ms` | **Tumbler `905.4 / 1042.6 ms`；Choco `575.8 / 666.1 ms`** | `P1/_trial/evidence/gate_c_dual_engine_and_colorimetry.json` |
| **Choco `lod2` Bundle 构型** | 剥离底座/未用材质、闭合紧凑盒、`<= 12,000 tris` | **`219.0×40.5×170.5 mm`、`4,142 tris`、`111,100 B`、`4/0` 材质** | `P1/_trial/evidence/choco_lod2_compact_closed.png` |
| **三路 R2 Bundle 键名** | 对齐 `sv-driver-hub.js` / `catalog-bundle-seed.v1.json` | **`sv-model/product/p4-01/SV_MPROTO_P4_01_lod2.glb` & `p5-02r/SV_MPROTO_P5_02R_lod2.glb`** | `P1/_trial/manifests/R2_THREE_PATH_ALIGNMENT.json` |
| **同机位色差** | 3D 首帧 vs 2D 海报 `DeltaE <= 2.0` + 分区核验 | **Tumbler `1.190`（`upper=0.861` / `floral=2.305` / `clasp=3.395`）；Choco `0.471`** | `P1/_trial/evidence/compare_*_2d_vs_3d.png` |
| **悬浮态补光前后** | 消除死黑，`pureBlackPct = 0.00%`，`W/C >= 1.60` | **Tumbler `5.96% -> 0.00%`；Choco `1.10% -> 0.00%`** | `P2/_trial/evidence/floating_before_vs_after_*.png` |
| **临界阻尼 + 天地盖 + 源码** | `0.000°` 超调、`<= 420 ms`、`lift_off_tiandigai`、全量源码入包 | **6 轨 + 5 份 `patches/*.p2.js` + 3 份 `profiles/*.json` 全量入包** | `P2/_trial/evidence/p2_dual_entry_damping_and_robustness.json` |
| **绑定/上下文/内存/V-P5/HEX** | `0` 错配、`1` 上下文、`<= ±2` 漂移、`4/4` V-P5、`STRICT_HEX=1` | **`0` 错配、`1` 上下文、`0/0` 漂移、`4/4` 回退、`0` 裸 hex** | `P2/_trial/evidence/strict_hex_p2_audit.json` |

---

## 二、 额度消耗明细（含本次 3 项阻塞补件，严格低于 4,480,000 非叠加总封顶）

| 阶段 / 单据 | 核准 CAP 上限 | 累计估算消耗 (token) | 占整池比例（`100% ≈ 4.2亿`） | 状态 |
| :--- | ---: | ---: | :---: | :---: |
| **阶段一 · P1 (`scene-hero-tumbler-choco-photoreal-p1`)** | `2,800,000` | `~2,050,000`（含本轮 Choco `lod2` 重构 & Tumbler 校准） | `~0.49%` | **未超 CAP（节余 ~27%）** |
| **阶段二 · P2 (`scene-hero-tumbler-choco-motion-light-p2`)** | `1,680,000` | `~1,120,000`（含本轮重跑校验与 `STRICT_HEX` 审计） | `~0.27%` | **未超 CAP（节余 ~33%）** |
| **合计（AB 共享周池 · 非叠加总封顶）** | **`4,480,000`** | **`~3,170,000`** | **`~0.75%`** | **远低于 4,480,000 封顶** |

> 正式采用并合入 `main` 时，由 `gov/` 分支按实结登记 `quota/LEDGER.md`（当前沙箱试跑期不提前写入 `quota/LEDGER.md`）。
