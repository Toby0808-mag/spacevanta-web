SHEET: u-runs/ag/bundle/R1/U1_bundle_方向单.md
DIR_ID: D1
POOL: DIRECTIONS
TOKENS_USED: 24000
RESULT: 有结论·正向

# U1 运行记录 · D1（Bundle_MOTHER.glb 显式导出 anchor_A / anchor_B / anchor_C）

## 1. 方向假设与 E0 边界核对
- **目标**：消除 `L5@v02` B0 中 `Bundle_MOTHER.glb` 仅导出隐式节点 `Bundle_MOTHER_1` 的微瑕，显式导出 `anchor_A` / `anchor_B` / `anchor_C` 三个空装配节点并与 `asset.json`、`motherRig.js` 的 `getMotherInspection()` 100% 对齐。
- **E0 红线守卫**：`Bundle_MOTHER` 严格保持 `0` 三角、`0` 材质、`0` 阴影、挂载顺序 `anchor_A → anchor_B → anchor_C → anchor_A`、`anchor_B` 无 Rotor（`anchorBRotor: false`）。

## 2. 沙箱产出与实测结果
- 沙箱模型：`u-runs/ag/bundle/R1/D1/Bundle_MOTHER_D1.glb`（`732 B`，SHA-256 `d891b578c0bb4dabc382aab979114416700fb8646ee41f245709e7cd7caf24c9`）
- 沙箱清单：`u-runs/ag/bundle/R1/D1/Bundle_MOTHER_asset_D1.json`
- 实测报告：`u-runs/ag/bundle/R1/D1/d1_verification.json`

| 指标 | B0 基准线 | D1 沙箱产出 | 验收判定 |
|---|---|---|---|
| 导出节点名 | `["Bundle_MOTHER_1"]` | `["Bundle_MOTHER", "anchor_A", "anchor_B", "anchor_C"]` | PASS |
| 坐标对齐 `ANCHOR_COORDS` | 无显式节点 | `A[0,0.036,-0.105]`, `B[-0.124,0.022,0.082]`, `C[0.124,0.010,0.082]`（误差 `<1e-5`） | PASS |
| 三角数 / 材质数 / 阴影 | `0 / 0 / 0` | `0 / 0 / 0` | PASS |
| `anchor_B` Rotor | `false` | `false` | PASS |
| `GLTFLoader` 往返解析 | 仅根节点 | 100% 匹配 `getMotherInspection()` | PASS |

## 3. 停止条件与 U3 建议
- 达到早停条件：「导出清单与运行时 `getMotherInspection()` 100% 匹配即停」。
- **建议批复**：`批准 U3-D1`（合入时仅替换 `assets/3d/ecosystem/ag/Bundle_MOTHER/Bundle_MOTHER.glb` 与 `asset.json`）。
