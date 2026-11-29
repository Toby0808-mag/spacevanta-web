SHEET: u-runs/ag/bundle/R1/U1_bundle_方向单.md
DIR_ID: D3
POOL: DIRECTIONS
TOKENS_USED: 98000
RESULT: 有结论·正向

# U1 运行记录 · D3（6 格外部 SKU .glb 自动居中贴合与容差自适应挂载）

## 1. 方向假设与 E0 边界核对
- **目标**：构建标准化 `bay_1..bay_6` 外部 `.glb` 自动挂载适配器（基于 `THREE.Box3` 实时测量，自动等比缩放适配槽位容差、X/Z 质心居中、`bbox.min.y === 0` 严格贴底），使未来咖啡杯、宽巧克力板、抹茶脆片等异形商品免改前端代码直接入盒。
- **E0 红线守卫**：不改 Hot 预算（单屏 ≤1 / 全站 ≤4）；保持闭盖状态下编辑槽位自动先开盖至 `72°` 防穿模联动；`clip_slot_swap` 采用临界阻尼（`300ms`，零负向穿底）。

## 2. 沙箱产出与 11 款 SKU 实测结果
- 自动挂载适配器：`u-runs/ag/bundle/R1/D3/bayAutoMountAdapter.mjs`
- 异形测试 GLB 1（超高带柄偏移原点咖啡杯）：`u-runs/ag/bundle/R1/_trial/D3/SV_MP_EXT_COFFEE_MUG_v01.glb`（原始 `104.5 × 92.0 × 82.0 mm`，原点故意偏心）
- 异形测试 GLB 2（超宽悬空原点巧克力板）：`u-runs/ag/bundle/R1/_trial/D3/SV_MP_EXT_CHOC_BAR_WIDE_v01.glb`（原始 `140.0 × 19.2 × 69.5 mm`，原点悬空 `+59mm`）
- 完整实测报告：`u-runs/ag/bundle/R1/D3/d3_mount_verification.json`

| SKU 样本（共 11 款） | 类别 | 原始尺寸 (mm) | 自适应缩放 | 入盒后尺寸 (mm) | `min.y` (mm) | 中心 X/Z (mm) | 盖顶余量 (mm) | 判定 |
|---|---|---|---|---|---|---|---|---|
| `SV_MP_SKU_01..09_v01`（9 款全量） | 现役 L5@v02 | 54–65 × 15–22.5 × 54–71 | `1.000` | 原寸无损 | `0.0000` | `0.0 / 0.0` | `6.0–13.5` | PASS (9/9) |
| `SV_MP_EXT_COFFEE_MUG_v01` | 异形超高偏心 | `104.5 × 92.0 × 82.0` | `0.28804` | `30.1 × 26.5 × 23.6` | `0.0000` | `0.0 / 0.0` | `2.00` | PASS |
| `SV_MP_EXT_CHOC_BAR_WIDE_v01` | 异形超宽悬空 | `140.0 × 19.2 × 69.5` | `0.54286` | `76.0 × 10.4 × 37.7` | `0.0000` | `0.0 / 0.0` | `18.08` | PASS |

- **动效验证**：`clip_slot_swap` 时长 `300ms`，轨迹最低点 `y = 0.0018m`（`clipSlotSwapZeroUndershoot: true`），闭盖编辑自动联动开盖 `72°`。

## 3. 停止条件与 U3 建议
- 达到早停条件：「9 款现有 SKU + 2 款异形占位 GLB 零穿模挂载与 `clip_slot_swap` 临界阻尼通过即停」。
- **建议批复**：`批准 U3-D3`。

## R1 增补 · 协议 v3.0+11/12/13（2026-11-29，方向单 D9 增补版）
- **MODEL_MANIFEST.json 全量补齐**：主干 27 个 SKU（9 款×3 LOD）、Child_Tray 3 个 LOD、Bundle_MOTHER，共 13 个目录的暂存清单在 `staged/assets/3d/**/MODEL_MANIFEST.json`（R2 key 按 glbMount 约定：`m/bundle/products/<SKU>/<file>`、`m/bundle/child/<lod>/<file>`）。
- **闸 A**：40 个 GLB 用原版 `model_gate.py` 实跑，通过。**闸 B**：修复前 641 个 accessor bounds 错误（主干 SKU 也有），无损修复后 0 错误（BIN 不变；修正件在 `staged/assets/3d/**`）。**闸 C**：GLTFLoader 与 useGLTF 各 40/40 加载成功。
- 2 个异形占位 GLB 按协议 11 移到 `_trial/D3/`（L4 PASS 后清理）。证据：`gates/gate_A_model_gate.txt`、`gates/gate_B_gltf_validator_after_fix.json`、`gates/gate_C_dual_engine.json`；汇总见 `staged/verify/ag/VERIFY_bundle.md`。
