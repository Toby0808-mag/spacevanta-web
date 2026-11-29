SHEET: u-runs/ag/bundle/R1/U1_bundle_方向单.md
DIR_ID: D1
POOL: DIRECTIONS
TOKENS_USED: 36000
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

## R1 增补 · 协议 v3.0+11/12/13（2026-11-29，方向单 D9 增补版）
- **MODEL_MANIFEST.json**：`D1/MODEL_MANIFEST.json` 登记 `Bundle_MOTHER_D1.glb`（r1 / R2 / key `m/bundle/Bundle_MOTHER.glb` / sha / bytes）；主干 `Bundle_MOTHER.glb` 的暂存清单在 `staged/assets/3d/ecosystem/ag/Bundle_MOTHER/`。闸 A 通过；闸 B 0 错误；闸 C 双引擎 0 三角 0 材质，加载成功。
- **默认市场 us**：sv-core 回退 `en-us` → key `us`，只按 URL 前缀解析：PASS。
- **品牌词 translate="no"**：web/ 渲染文本 8 处，**7 处缺保护**（bundle-statement ×2、bundle-mother ×2、global-header ×1、hero-bridge 设置默认值 ×2）。补丁 `staged/patches/D1_brand_notranslate.patch` 修复 5 处静态文本（`git apply --check` 通过，修后复检剩 2 处）；hero-bridge 的 2 处需要 L5 决定（CR-bundle-U1R1-D9-endpoints R4）。沙箱不改 web/，补丁待 ag/ 落盘。
- 停止条件：锚点 100% 匹配 ✅、默认市场 ✅；品牌词需补丁落盘后才全绿，已如实标注。证据：`gates/gate_A_model_gate.txt`、`gates/gate_B_gltf_validator_after_fix.json`、`gates/gate_C_dual_engine.json`；汇总见 `staged/verify/ag/VERIFY_bundle.md`。
