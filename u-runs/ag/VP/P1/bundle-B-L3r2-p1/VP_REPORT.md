# VP_REPORT.md · Bundle B 代 P1 热点精细度与 6 格单层净空零穿模腔体研磨

- **REQUEST_ID**: `bundle-B-L3r2-p1`
- **PROJECT_SCOPE**: `bundle-B-L3r2-v01`（B 代总包干 `2.4% / 10,080,000 token` 内含 `P1 CAP = 3,360,000`）
- **SANDBOX_PATH**: `u-runs/ag/VP/P1/bundle-B-L3r2-p1/_trial/`
- **BASE_ASSET**: B 代唯一实体母模型 `Child_Tray_B.glb`（`LOD0`）及降级档 `Child_Tray_B_lod1.glb` / `Child_Tray_B_lod2.glb` + 冻结根 `Bundle_MOTHER.glb`（`428 B`，`0 tris / 0 mats / 0 shadows`）
- **VERDICT_READY**: `PASS`（穿模帧数 = `0 / 144`，三层技术闸 Gate A/B/C 全绿）

---

## 一、Step 1 & P1 根因清除与单层净空重构对比（A 代打回 vs B 代实测）

| 核心维度 | A 代（`L3r2-A` 打回态） | B 代（`L3r2-B` 单层净空新基座） | 状态 |
| :--- | :--- | :--- | :---: |
| **内部合批烘焙假块** | 6 格内烘焙死 `mproto_SV_MP_SKU_01..06`（18 个冗余网格），与实时选品卡双层穿模 | **`bakedDummyMeshes = 0`**（100% 剥离，槽位内纯物理净空） | PASS |
| **单格物理净空尺寸** | 双层底板重叠（`tray_inner_paper_floor` 与 `bay_i_pad` 共面 Z-fighting） | 单一连续暖纸底床 `Y = +7.5mm`，单格精确 **`80.0 × 86.0 × 28.5 mm`**（`safetyMargin = 2.0 mm`） | PASS |
| **外倒角四角拓扑** | 4 条 `BoxGeometry` 在四角互相穿插重叠 | **真 45° 斜接完全闭合水密环（Watertight 2-Manifold）**，`nonManifoldHalfEdges = 0` | PASS |
| **共享 PBR 材质槽数** | `59` 个（超出上限） | **`12` 个**（严守 `<= 12` 上限，含五阶拉丝金属 + 双阶暖纸 + 亮银折纸徽标 + 蓝缝光芯） | PASS |
| **360° 全倾角穿模检测** | 倾角下露出底层烘焙假块 | `36 方位角 × 4 俯仰角 = 144 帧` 穿模帧数 = **`0`**（最小侧壁余量 `>= 7.0 mm`，底面偏移 `0.0000 mm`） | PASS |
| **无底座亮银 SV 折纸徽标** | `78 × 72 mm` | 锁定 `lidPivot` `local Y = +6.2 mm`（`bbox.min.y === 0.0000`），`78 × 72 mm`（`1.08:1`），18% 银倒角高于缝光 `>= 3.0 mm` | PASS |

---

## 二、冻结双组核心热点（`HS_BAY_GRID` + `HS_SV_CREST`）与只读联动实测

1. **零新增热点体系（协议 06 §2）**：严格保持 `HS_BAY_GRID`（`bay_1..bay_6` 子焦点）与 `HS_SV_CREST` 两组核心热点。
2. **`+4mm` 触控容差独立碰撞体**：`bay_1..bay_6` 挂载 `88.0 × 94.0 mm` 精确射线碰撞盒；`1440×900` 桌面端与 `375×812` 移动端屏幕投影尺寸全部 **`>= 44px × 44px`**，射线中心点 6/6 精准命中。
3. **`Don't want it` 拖出移除与闭盖防穿模保护**：
   - 支持任意槽位拖出至 `Don't want it` 投放区触发 `clip_slot_remove` 平滑退场；
   - 闭盖（`0°` / `12°`）态下触发入槽或替换时，强制自动先以临界阻尼开盖至 `72°` 再执行落槽，彻底杜绝穿盖。
4. **`CLS = 0` 信任抽屉与 G-0 只读质检条联动**：
   - 点击任一槽位同步刷新右侧 `What Arrives at Your Door` 双态覆标透视（左源头工坊原装内袋 / 右东莞仓英文合规覆标 + 蓝缝封印）及底部 G-0 质检定心条（播报 `CNAS L2215`、`PONY GI=28`、`ISO 17025 NAD` 等），实测布局偏移 **`CLS = 0.000 px`**，**`llmCallsCount === 0`**。
5. **键盘无障碍全链路**：`ArrowLeft / ArrowRight / ArrowUp / ArrowDown` 3×2 环绕切换、`Home`（`bay_1`）、`End`（`bay_6`）、`Esc` 焦点精确归还触发卡全部通过。

---

## 三、三层技术闸（Gate A / B / C）与产出清单

- **Gate A（结构与登记一致性）**：`gates/gate_a_and_b_structural.json` — `28 / 28` `.glb`（`Bundle_MOTHER` + `Child_Tray_B` `LOD0/1/2` + `24` 款 1:1 轻量 `M-Proto` `LOD2 <= 12k tris`）魔数、对齐、自包含无外部 URI、`SHA256` 与字节数 100% 匹配。
- **Gate B（glTF 2.0 规范与水密二流形拓扑）**：`gates/gate_b_gltf_validator.json` — `28 / 28` 文件 **`0 Errors / 0 Warnings`**，`watertight2Manifold = true`（`nonManifoldHalfEdges = 0`）。
- **Gate C（双加载器实机 WebGL 挂载与释放）**：`gates/gate_c_dual_engine.json` — `THREE.GLTFLoader` 与声明式缓存双通路实测通过，`dispose()` 后几何体计数回归基线 `delta = 0`（`<= ±2`）。
- **渲染留证**：
  - `renders/p1_child_tray_B_lod0_full6bay_100pct.png`（满 6 格单层净空 `100%` 全景）
  - `renders/p1_child_tray_B_45deg_miter_and_cavity_200pct.png`（四角 45° 斜接闭合与单层内腔 `200%` 放大）
  - `renders/p1_child_tray_B_closed_sv_crest_100pct.png` & `p1_child_tray_B_closed_sv_crest_200pct.png`（闭盖态无底座 `78×72mm` 亮银折纸徽标 `100% / 200%`）
