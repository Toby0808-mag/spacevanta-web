# VERIFY · Bundle Series B (`L5@v01`) 转正四项必修门禁验收报告

- **BRANCH**: `ag/bundle-B-L5v01`
- **ITEM**: `model-ecosystem/bundle/B`
- **L5_REF**: `design/model-ecosystem/bundle/B/L5/v01/L5_bundle_B_v01_手册.md`（不可变 `B-L5@v01`）
- **ADOPTION_APPROVAL**: `requests/PROJECT/bundle-B-L5v01-adoption.approval.md`（SHA-256 `10a97203ae4b4d56b63a1730a213a58ae505cc74c52855250bd4023b31a3452d`）
- **BUILDER**: Antigravity（唯一工程施工总方）
- **VERIFIED_AT**: 2026-12-01
- **QUOTA_DISCIPLINE**: 原 `bundle-B-L3r2-v01` 总包干内执行（`2.4% / 10,080,000 token / <= 16 步`，零叠加计费、未启 U 系、严守 5h 15% 闸门）
- **PROMOTION_STAGE**: `PRE_FINAL_L4_REVIEW`（提审工程终态 `L4_RESULT: PASS`；获批后清理全部 `_trial/` 与落选 `T1-B` 并签发含 `TREE_PATH: sv-models/生态业务模型/bundle/B/L5@v01/正式交付/` 的 `FINAL.md` 执行三端同步交付）

---

## 一、四项转正必修门禁总表（4 / 4 PASS）

| 必修项 | 验收标准（对齐 `L5@v01` §8） | 实测结果 | 证据文件 |
| :--- | :--- | :--- | :--- |
| **必修 #1 · 母装配根对齐** | 替换正式 `Bundle_MOTHER.glb` 为 `732 B` 显式三锚点正式版（`d891b578c0bb...`），`MODEL_MANIFEST.json` & `asset.json` 100% 对齐 | **PASS**（`732 B`，`0 tris / 0 mats / 0 shadows`，显式 `Bundle_MOTHER / anchor_A / anchor_B / anchor_C`） | `assets/3d/ecosystem/ag/Bundle_MOTHER/MODEL_MANIFEST.json` |
| **必修 #2 · 官方三层技术闸 A/B/C + 4 类 V-P5** | Gate A `model_gate.py` `EXIT=0`；Gate B 官方 Khronos `glTF-Validator` `28/28` `0 Errors / 0 Warnings` + 水密二流形 `28/28`；Gate C 真实 `GLTFLoader` + 真实 R3F `useGLTF` `28/28` + `404/损坏/503/>3000ms` 4/4 静默回退 `T1-A` 海报 | **PASS**（Gate A `EXIT=0`；Gate B Khronos `2.0.0-dev.3.10` `28/28` `0 Errors / 0 Warnings` + `0` 非流形半边；Gate C `GLTFLoader 28/28` + `R3F useGLTF 28/28` + `V-P5 4/4`、`0` 页面/控制台异常） | `verify/ag/bundle_B_L5v01/gate_b_khronos_gltf_validator.json`<br>`verify/ag/bundle_B_L5v01/gate_b_manifold_audit.json`<br>`verify/ag/bundle_B_L5v01/gate_c_dual_engine_and_vp5.json` |
| **必修 #3 · 24 款 M-Proto 清单与正式键** | 补齐 `protocol` / `models_base` / `in_repo: true` 与正式 R2 键 `sv-model/product/<sku>/SV_MPROTO_<SKU>_lod2.glb`（兼容 `sv-model/assets/bundle/B/mproto/`），禁 `r2.dev`、禁 `_trial/` | **PASS**（`24/24` 全量登记 `in_repo: true`、`models_base: "https://assets.spacevanta.com/"`，`r2.dev = 0`，`_trial/ = 0`，与 `SHA256SUMS.txt` 逐字节一致） | `assets/3d/products/bundle_B_mproto/MODEL_MANIFEST.json`<br>`assets/3d/products/bundle_B_mproto/SHA256SUMS.txt` |
| **必修 #4 · 生产前端纯净度 & 四轨固化** | 生产代码 `0 innerHTML`、`0` 写死金额、`0` `bundle-geometry.js`、`STRICT_HEX=1` `0` 裸 hex、默认市场 `en-hk`、品牌词 `notranslate`、固化 `T1-A + T2-A/B + T3-A/B + T4-A/B`、受保护数据零触碰 | **PASS**（18 个生产文件审计 `innerHTML = 0`、`hardcodedPrices = 0`、`bareHex = 0`、`r2Dev = 0`、`droppedT1B = 0`；`STRICT_HEX=1 scripts/check_gates.sh` 全绿） | `verify/ag/bundle_B_L5v01/gate_4_purity_audit.json` |

---

## 二、必修 #1 & #3 · 28 个正式 `.glb` 与 5 张 `T1-A` 沉睡图登记核验

### 2.1 核心装配根与唯一母模型（`4` 个 `.glb`）

| 文件路径 | 正式 R2 键（`https://assets.spacevanta.com/`） | 大小（Bytes） | 三角面 / 材质 | `in_repo` | SHA-256 |
| :--- | :--- | ---: | :--- | :--- | :--- |
| `assets/3d/ecosystem/ag/Bundle_MOTHER/Bundle_MOTHER.glb` | `sv-model/assets/bundle/Bundle_MOTHER.glb`（兼容 `m/bundle/mother/Bundle_MOTHER.glb`） | `732` | `0 tris / 0 mats` | `true` | `d891b578c0bb4dabc382aab979114416700fb8646ee41f245709e7cd7caf24c9` |
| `assets/3d/ecosystem/ag/Child_Tray_B/lod0/Child_Tray_B.glb` | `sv-model/assets/bundle/B/lod0/Child_Tray_B.glb` | `106,216` | `1,100 tris / 12 mats` | `true` | `d02e0cd49372460c4469d3ebf1b61bf22b89d2492d049c55e7743178784e8b00` |
| `assets/3d/ecosystem/ag/Child_Tray_B/lod1/Child_Tray_B_lod1.glb` | `sv-model/assets/bundle/B/lod1/Child_Tray_B_lod1.glb` | `99,592` | `1,004 tris / 12 mats` | `true` | `bbe3d1d08197271b17ccabffd4682a6b273eeb6e89047d63e4ac23bd0bb938e6` |
| `assets/3d/ecosystem/ag/Child_Tray_B/lod2/Child_Tray_B_lod2.glb` | `sv-model/assets/bundle/B/lod2/Child_Tray_B_lod2.glb` | `95,308` | `932 tris / 12 mats` | `true` | `64f46531076c2e880c8fb95396114e121265383cb912db1b32d2a52643fdc73e` |

> **Khronos 无损精度校准说明**：实跑官方 Khronos `glTF-Validator 2.0.0-dev.3.10` 时，捕获沙箱初版 JSON 块中 `round(x, 6)` 与 `NORMAL` 固定 `[-1, 1]` 导致的 `ACCESSOR_MIN_MISMATCH / ACCESSOR_MAX_MISMATCH`（共 267 条 Error）。转正时**零改动 BIN 几何与材质字节**，仅从二进制缓冲区精确重算 IEEE-754 `float32` `accessor.min / max`，实现 **28 / 28 全部 `0 Errors / 0 Warnings / 0 Hints`**（三角面数 `1,100 / 1,004 / 932`、`12` 槽共享 PBR 与 `0` 非流形半边 100% 不变）。

### 2.2 24 款 1:1 轻量 `M-Proto`（`assets/3d/products/bundle_B_mproto/`）
- 清单：`assets/3d/products/bundle_B_mproto/MODEL_MANIFEST.json`（含 `protocol`、`models_base: "https://assets.spacevanta.com/"`、`series: "B"`、`l5: "L5@v01"`、`count: 24`）。
- 全部 24 条条目均登记 `r_tier: "r1"`、`store: "R2"`、`in_repo: true`、`key: "sv-model/product/<sku>/SV_MPROTO_<SKU>_lod2.glb"`、`compat_key: "sv-model/assets/bundle/B/mproto/SV_MPROTO_<SKU>_lod2.glb"`、`sha256`、`bytes`、`dietTags`、`engraveEligible`、`labReportRef`。
- 全部 24 个 `.glb` 实测 `bbox.min.y === 0.0000m`、自动落入 `80.0 × 86.0 × 28.5 mm` 单层净空槽（`safetyMargin = 2.0 mm`）、`0` 非流形半边、`0` 边界半边。

### 2.3 5 张优胜 `T1-A` 沉睡子模型（RGBA WebP · 零 `T1-B`）
落位 `assets/3d/ecosystem/ag/SV_CHILD_COLD_B/` 与 `web/public/bundle-child-cold/`（`T1-B` 零入生产目录）：
1. `SV_COLD_B_T1A_isometric_3q_scene_01.webp`（`35,594 B`，SHA-256 `afcbfb007e291ca2182d267cce859df037184c5687ae1de6221a047d9dbf0036`）
2. `SV_COLD_B_T1A_isometric_3q_scene_02.webp`（`34,200 B`，SHA-256 `fef4910d347da061a2fd12a5cb6ae3a0ead10d94144aa2e4d6562a8718758f59`）
3. `SV_COLD_B_T1A_isometric_3q_scene_03.webp`（`35,628 B`，SHA-256 `e45895733e7352d0deae8bf1c41f6ee62fb3f0430e58bd727b1abbaf4ebdab32`）
4. `SV_COLD_B_T1A_isometric_3q_scene_04.webp`（`34,338 B`，SHA-256 `0f2f7cfc08a630dbf8562e594f01c6074fd70e1f5a454b41791f4db898604cb3`）
5. `SV_COLD_B_T1A_isometric_3q_scene_seasonal_warm.webp`（`35,872 B`，SHA-256 `6e41e2ed4703e647c042c6224dc943904c64b9a6e2c64b8e701c722bc121c27e`）

---

## 三、必修 #2 · 官方三层技术闸 A / B / C 与 4 类 V-P5 实测记录

1. **Gate A（仓库原版 `scripts/model_gate.py`）**：
   - 命令：`python3 scripts/model_gate.py check main HEAD`
   - 结果：`OK: model-gate passed`（`EXIT=0`，覆盖全部 28 个新增/更新 `.glb` 与 5 份 `MODEL_MANIFEST.json`）。
2. **Gate B（官方 Khronos `glTF-Validator` + 水密二流形）**：
   - 工具：`KhronosGroup/glTF-Validator 2.0.0-dev.3.10`
   - 结果：**`28 / 28 PASS`**，`totalErrors = 0`，`totalWarnings = 0`，`totalHints = 0`（仅 3 条 `NODE_EMPTY` Info 对应 `Child_Tray_B` LOD0/1/2 合法热点锚点空节点）。
   - 水密二流形：**`28 / 28 PASS`**，`totalNonManifoldHalfEdges = 0`，`totalBoundaryHalfEdges = 0`。
3. **Gate C（真实双引擎 Headless Chromium WebGL + 4 类 V-P5 故障注入）**：
   - **Engine 1（真实 `three.js` r170 `GLTFLoader` via `web/public/sv-bundle/glbMount.js`）**：**`28 / 28 PASS`**；`Bundle_MOTHER.glb` 实测导出显式 4 节点 `["Bundle_MOTHER", "anchor_A", "anchor_B", "anchor_C"]`（`0` meshes / `0` materials）。
   - **Engine 2（真实 React 18 + `@react-three/fiber@8.17.10` `<Canvas>` + `@react-three/drei@9.117.3` `useGLTF`）**：**`28 / 28 PASS`**，单常驻 `<Canvas>` 依次加载渲染并 `useGLTF.clear()`，零 ErrorBoundary 触发、零 WebGL 上下文泄漏。
   - **4 类 V-P5 故障注入（实跑 `BundleDriver.mountStage()`）**：
     | 故障类型 | 实测耗时 | 返回状态 | 回退载体 | 页面 / 控制台异常 |
     | :--- | ---: | :--- | :--- | :--- |
     | `404`（`/fault/404.glb`） | `22 ms` | `ok: false, level: "L1_VP5", reason: "http_404"` | `vp5_poster_t1a`（`1200px` 加载完成） | `0 / 0` |
     | `corrupt`（损坏二进制流） | `150 ms` | `ok: false, level: "L1_VP5", reason: "corrupt_glb"` | `vp5_poster_t1a`（`1200px` 加载完成） | `0 / 0` |
     | `503`（`/fault/503.glb`） | `19 ms` | `ok: false, level: "L1_VP5", reason: "http_503"` | `vp5_poster_t1a`（`1200px` 加载完成） | `0 / 0` |
     | `>3000ms` 超时（服务挂起 `4200ms`） | `3009 ms` | `ok: false, level: "L1_VP5", reason: "timeout_3000ms"` | `vp5_poster_t1a`（`1200px` 加载完成） | `0 / 0` |
   - **序列 B 运行时四轨与 P2 / G-0 实测**：
     - Desktop `1280px` `bundle_standalone`（`Child_Tray_B.glb` LOD0）：`shadowProfile = T2-A`（`512px PCFShadowMap`），`dispose()` 几何回归差 `= 0`。
     - Mobile `375px` `scene_hybrid`（`Child_Tray_B_lod1.glb` LOD1）：`shadowProfile = T2-B`（`shadowMapEnabled = false` + `bakedContactAo = true`），`dispose()` 几何回归差 `= 0`。
     - V1-T3 第 6 格动态增益槽：默认 `T3-A`；悬停/满箱切 `T3-B`；`en-us` 显示 Worker 注入空运门槛、`en-gb` / `en-ca` / `en-hk` 自动隐藏美区阈值，零写死金额。
     - V1-T4 抽屉密度：`1280px -> T4-A`（双栏），`375px -> T4-B`（纵向紧凑叠排）。
     - P2 临界阻尼（`zeta = 1.0`, `omega = 8.5`）：101 采样严格单调，`maxOvershootDeg = 0.000°`。
     - G-0 只读质检桥（`AGENT_SLOT_BUNDLE_B_G0`）：响应 `sv:bundle:filter_diet` 与 `sv:bundle:focus_bay`，广播 `viewMode / skuId / labReportRef / activeDietFilter`，`llmCallsCount === 0`，非法 `price` / `prompt` 负载 100% 拦截。

---

## 四、必修 #4 · 生产代码纯净度、受保护边界与 POSS 隔离确认

- **已删除**：`web/public/sv-bundle/bundle-geometry.js`（彻底收敛纯 `.glb` 薄壳，全局唯一 `BundleDriver.js` 升级至 `B-L5@v01`）。
- **已清零 `innerHTML`**：修复全量 7 处历史遗留（`web/public/sv-driver/sv-driver-hub.js` 第 84、324 行；`web/public/sv-home-core-showcase/sv-home-core-showcase.js` 第 199、299、727、755、1092 行），全部替换为 `replaceChildren()` + `createElement()` + `textContent`。
- **写死金额与默认市场**：生产路径写死货币/价格 `= 0`；修复 `bundle-mother.js` 与 `bundle-child-cold.js` 默认市场兜底为 `en-hk`（清零 `en-us` 硬编码）。
- **品牌词与 Sline**：`SpaceVanta` / `Bundle` / `MTO` / `Scene` 全量包裹 `translate="no" class="notranslate"`；Shopline OS 3.0 双引号 Sline 语法零违例；`STRICT_HEX=1` 零裸色值。
- **链接登记与受保护禁区**：`links/LINKS.md` 与 4 份 `deferred/def-bundle-*/PROPOSAL.md` 通过 `scripts/links_check.py`；`checkout*`、`protected-data.json`、`workers/`、`contracts/`、`design/*/L5/*` 绝对零触碰。
- **POSS 隔离**：`requests/POSS/poss-bundle-nextgen-v01.draft.md` 保持 `STANDBY_AFTER_B_VP_COMPLETE`（仅留存 Drive，未入仓、未偷跑）。

---

## 五、全量仓内闸门自检与待审收口

- 执行命令：`STRICT_HEX=1 bash scripts/check_gates.sh main HEAD ag/bundle-B-L5v01`
- 预期结果：`OK: gates passed (ag)`（不含 `FINAL.md`，待获 Gemini / 用户签发工程终态 `L4_RESULT: PASS` 后再执行清理 `_trial/` 与落选 `T1-B` + 签发含 `TREE_PATH: sv-models/生态业务模型/bundle/B/L5@v01/正式交付/` 的 `FINAL.md` + 三端同步交付）。
