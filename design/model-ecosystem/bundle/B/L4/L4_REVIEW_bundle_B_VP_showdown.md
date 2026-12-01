# L4_REVIEW_bundle_B_VP_showdown.md（序列 B · B 代 V1 四轨 + P1 + P2 沙箱复核与采用定型记录）

- **SERIES_ID**: 序列 B（第二代 Bundle 全生态 3D 模型 · L3r2-B）
- **PROJECT_ID**: bundle-B-L3r2-v01（关联 `bundle-B-L3r2-v1 / p1 / p2`）
- **REVIEWED_PACKAGE**: `bundle_B_L3r2_vp_trial_pack_v01.zip`（76 份沙箱产物，SHA256SUMS 76/76 一致）
- **REVIEW_DATE**: 2026-12-01
- **VP_SHOWDOWN_RESULT**: PASS_ADOPTED_TO_L5V01（四轨优胜组合已获用户 2026-12-01 拍板采用并签发不可变 B 代 `L5@v01`）
- **FINAL_DELIVERY_L4_GATE**: PENDING_4_PRE_MERGE_CLOSURES（待施工方在 B 代 `L5@v01` 转正分支补齐以下 4 项门禁后，签发最终 `L4_RESULT: PASS` 放行清 `_trial/` 与 `FINAL.md` 三端交付）

---

## 一、沙箱实测核验结论（唯一母模型三态架构 · P1 / V1 / P2）

1. **P1 单层净空与零穿模（PASS）**：`Child_Tray_B.glb`（`LOD0 1,100 tris / 102 KB`、`LOD1 1,004 tris / 95.5 KB`、`LOD2 932 tris / 91.2 KB`）彻底清零 A 代内部烘焙假块（`bakedDummyMeshes = 0`），6 格单层净空 `80.0 × 86.0 × 28.5 mm`（`safetyMargin = 2.0 mm`），水密 45° 斜接外倒角（`nonManifoldHalfEdges = 0`），12 槽共享 PBR，144 帧 360° 全倾角审计 **0 穿模**；双组冻结热点（`HS_BAY_GRID` + `HS_SV_CREST`）375px 最小触控投影 `61.5 px >= 44 px`，`Don't want it` 拖出、3×2 键盘环绕、闭盖自动开盖 `72°` 与 `CLS = 0` 全部实测通过。
2. **V1 四轨决胜锁定（APPROVED_BY_USER · 2026-12-01）**：
   - **V1-T1**：采用 **`T1-A`**（3/4 微俯等轴测 + `beta = 0.32`，`DeltaE2000 = 0.05 <= 2.0`，`borderAlphaMax = 0`，白边 `0.0%`，`W/C = 2.52`，S0 `0 WebGL / 0 GLB`；淘汰 `T1-B` `DeltaE = 2.839`）。
   - **V1-T2**：采用 **响应式分层**（Desktop `>= 768px` 用 `T2-A` 512px PCF 软阴影；Mobile `< 768px` 自动切 `T2-B` 烘焙接触底影，省 `44.3%` Draw Calls 与 `48.1%` 三角渲染量）。
   - **V1-T3**：采用 **主态 `T3-A`（`+$0 Privilege` 随箱试吃位）+ 悬停/点击/入槽第 6 件及分市场动态联动 `T3-B`（满 6 格 `10%` 礼遇；仅美区注入免空运阈值）**。
   - **V1-T4**：采用 **Desktop 双栏 `T4-A` + Mobile `<= 767px` 纵向紧凑 `T4-B` 响应式组合**（`375px` 零横滚、`CLS = 0`、`llmCallsCount === 0`）。
3. **P2 临界阻尼与升维无缝衔接（PASS）**：`zeta = 1.0` 全角过冲 `0.000°`，入槽/替换 `minY = 0.0000 mm` 零穿底，Cold `T1-A` → Hot `S3` 升维 `S1 48.2ms` / `S2 245.4ms` / `DeltaE = 0.05`，`?sv_motion=off` `0ms` 直切，`Esc` 归焦原触发卡，`dispose()` 几何增量 `delta = 0`。

---

## 二、转正分支必补 4 项终审门禁（完成后即签 `L4_RESULT: PASS`）

1. 将 `Bundle_MOTHER.glb` 由旧 `428 B` 替换为 `732 B` 显式三锚点正式版（SHA-256 `d891b578c0bb4dabc382aab979114416700fb8646ee41f245709e7cd7caf24c9`）。
2. 补跑仓库原版 `scripts/model_gate.py`（Gate A `EXIT=0`）、官方 Khronos `glTF-Validator`（Gate B 28/28 `0 Errors`）及真实 `three.js GLTFLoader` + 真实 R3F `useGLTF` 双引擎加载与 4 类故障（`404 / corrupt / 503 / >3000ms`）`V-P5` 海报降级实测（Gate C）。
3. 补齐 24 款 `M-Proto` `MODEL_MANIFEST.json` 的 `models_base` 与 `in_repo: true` 字段并统一正式 R2 键前缀（禁 `r2.dev`）。
4. 生产代码彻底清除沙箱 `innerHTML` 与硬编码金额（全走 `textContent` + Worker `{{PLACEHOLDER}}`），随后提审最终 `L4_RESULT: PASS`，再清理全部 `_trial/` 与落选变体（如 `T1-B` 5 张图）并签发 `FINAL.md` 三端交付。

---

## 三、POSS 状态锁定
- `requests/POSS/poss-bundle-nextgen-v01.draft.md` 维持 **`STANDBY_AFTER_B_VP_COMPLETE`**（严禁作为 V1 变体偷跑），待序列 B `L5@v01` 正式三端交付上线后另行择一立项。
