# VERIFY_scene_products.md（Antigravity 施工验证报告 · `L5@v03` · 协议 `v3.5` · 方案 A · Scene 三主角 Batch 1 / 2 / 3 均获 `L4_RESULT: PASS` 正式三端交付）

- **当前正式交付批次：** **Batch 3 · `prod_scene_matcha_v01`（`sku_matcha_nut_crisps` · 弱 `r2` · 立项删减 `r3`）+ 全局驱动层 `SVDriver.promote()` 联调**（已获 `L4_RESULT: PASS`，已清理 `_trial/`，已签发 `delivery/ag-scene-products-matcha-L5v03/FINAL.md` 并执行三端一致正式交付）
- **历史已通过批次：**
  - Batch 1 · `prod_scene_tumbler_v01`（`sku_oil_coffee_tumbler` · 满 `r3` · `ag/scene-products-L5v02` · PR #12 · `L4_RESULT: PASS`）
  - Batch 2 · `prod_scene_choco_v01`（`sku_handmade_filled_choco` · 弱 `r3` + 全局驱动层 `web/public/sv-driver/` · `ag/scene-products-choco-L5v02` · PR #16 · `L4_RESULT: PASS`）
- **唯一施工与验收依据：** Drive `model-product/scene-products/gemini/L5/v03/L5_scene_products_matcha_v03_手册.md`（`L5@v03` · 方案 A）+ `L5/v02/SMART_MODEL_REGISTRY_scene_products.md`
- **协议基线：** SpaceVanta 总协议 `v3.0`（00）· 全局协议 `v2.0`（2026-11-29 `v3.5` 修订，10）· 交付协议（三端）`v1.0`（11）· 模型资产与全局驱动层协议 `v1.0`（2026-11-29 R2 新前缀说明，12）· 路径配置协议 `v1.0`（13）· `BRAND_TERMS.json`（5 项确认保护词）
- **施工方：** Antigravity（`owner = ag` · Batch 3 分支 `ag/scene-products-matcha-L5v03`）
- **验证日期：** 2026-11-30
- **边界声明：** 严格遵循 `L5@v03` 方案 A——**零 Scene 页面模版/区块**，`web/public/sv-bundle/`、`checkout*`、`protected-data.json`、`workers/` 与 `design/` 全线零改动；散装 2K/1K 源贴图仅归档 Drive `model-product/scene-products/antigravity/sku_matcha_nut_crisps/textures_2k_backup/`，未提交入 GitHub 仓库。

---

## 第一部分 · Batch 3 提审实测报告：`prod_scene_matcha_v01`（弱 `r2`）+ `SVDriver.promote()` 联调

### 一、三层技术闸实测报告（协议 12 §2 · `V-GATE`）

#### 1.1 技术闸 A（CI · `scripts/model_gate.py`）
- `assets/3d/products/sku_matcha_nut_crisps/MODEL_MANIFEST.json` 完整登记 3 级 LOD：
  - `store: "R2"`, `bucket: "sv-models"`, `cdn_base: "https://assets.spacevanta.com"`, `key: "m/scene-products/prod_scene_matcha_v01*.glb"`, 同步附 `"target_r2_key_v35": "sv-model/product/matcha-nut-crisps/..."` 供后续 CFOPS 迁移，`in_repo: true`，**零 `r2.dev`**。
- 校验结果：**PASS**（glTF 2.0 魔数/头部长度/无外部 URI/`extensionsRequired` ⊆ 白名单/`sha256` 与 `bytes` 零偏差/全部大幅低于 `l5_budget_bytes` 与 300MB 硬上限）。

#### 1.2 技术闸 B（Khronos `gltf-validator` + `@gltf-transform/core` Draco 压缩）
- 全部 3 级 LOD 均实现 **0 Errors**；`clip_crisp_snap` 采样器严格使用标准字符串 `"LINEAR"`；**零 C2 / 零 C3 动画轨**；`LOD2` 仅保留纯自立包装袋单品（前排脆片与碎屑 100% 剥离）：

| 文件 | `gltf-validator` Errors | Warnings | 三角面数（tris） | `r3` 蓝光节点 | 实体脆片与碎屑 | 内嵌动画轨 | 结论 |
|---|---:|---:|---:|:---:|:---:|---|:---:|
| `prod_scene_matcha_v01.glb` (`LOD0` · 2K 包装/1K 脆片) | **0** | 8 | `14,031` (≤35k) | **无 (`false`)** | 含左右预切脆片 + 8 粒碎屑 | `clip_crisp_snap` | **PASS** |
| `prod_scene_matcha_v01_lod1.glb` (`LOD1` · 1K 包装/512px 脆片) | **0** | 8 | `6,801` (≤15k) | **无 (`false`)** | 含左右预切脆片 + 8 粒碎屑 | `clip_crisp_snap` | **PASS** |
| `prod_scene_matcha_v01_lod2.glb` (`LOD2` · 512px 纯袋装) | **0** | 1 | `1,290` (≤6k) | **无 (`false`)** | **已彻底剥离 (`false`)** | 无（纯静态托盘复用） | **PASS** |

#### 1.3 技术闸 C（双框架实机加载：`three.js GLTFLoader` + `react-three-fiber useGLTF`）
- *环境说明*：Headless Chromium + SwiftShader CPU 软光栅（`1280×800`）；数据全部如实记录，零控制台报错（`three: 0 errors`, `r3f: 0 errors`）。

| 框架 | 档位 / 文件 | 实测加载耗时（ms） | 实测软光栅帧率（FPS） | 热点 / 动画数 | 降级链路验证 | 结论 |
|---|---|---:|---:|---:|---|:---:|
| **`three.js GLTFLoader`** | `LOD0` (`弱 r2`) | `376.9 ms` | `11.9 FPS` | `4 / 1` | 弱 `r2` 自立袋 + 拍断脆片正常渲染 | **PASS** |
| **`three.js GLTFLoader`** | `LOD1` (`r1`) | `198.2 ms` | `5.1 FPS` | `4 / 1` | 1K 降档流畅加载、4 热点齐全 | **PASS** |
| **`three.js GLTFLoader`** | `LOD2` (`r1` 托盘复用) | `39.8 ms` | `6.5 FPS` | `4 / 0` | 纯自立袋单品 `bbox.min.y = 0` | **PASS** |
| **`three.js GLTFLoader`** | `Cold` (`poster1600.png`) | `0 ms` | `0`（0 WebGL） | — | 直出本地静图 `poster1600.png` | **PASS** |
| **`react-three-fiber useGLTF`** | `LOD0` (`弱 r2`) | `1395.0 ms` | `7.1 FPS` | `4 / 1` | `useGLTF` + Draco 解码与拍断正常 | **PASS** |
| **`react-three-fiber useGLTF`** | `LOD1` (`r1`) | `4059.5 ms` | `30.5 FPS` | `4 / 1` | `r1` 降级切换正常 | **PASS** |
| **`react-three-fiber useGLTF`** | `LOD2` (`r1` 托盘复用) | `3682.6 ms` | `58.4 FPS` | `4 / 0` | 纯袋装高频流畅渲染 | **PASS** |
| **`react-three-fiber useGLTF`** | `Cold` (`poster1600.png`) | `0 ms` | `0`（`activeWebGL = 0`） | — | 卸载 Canvas 直出 `poster1600.png` | **PASS** |

---

### 二、`L5@v03` 逐项可测验收证据（Batch 3 · `prod_scene_matcha_v01`）

| 验收项 | 实测数值与截图证据（均已上传 Drive `model-product/scene-products/antigravity/renders/`） | 结论 |
|---|---|---|
| **V-R1 包装高清 + 断口细节** | 复用 `sv-driver-studio.js` 食品纯暖棚（`isFoodSku: true`）：<br>• 全场景 **`pureBlackPct = 0.00%`**，主体最低亮度 `min_subject_luma = 56.49`（前全景）/ `83.01`（脆片表层）/ `61.86`（拍断断口），全项 `≥ 45`；<br>• 100%/200% 包装正面（`matcha_01_front_hero_100pct.png`、`matcha_02_front_pack_200pct.png`）：`Space Vanta`、`Matcha Nut Crisps`、`LOW GI 28`、热封压纹、拉链槽与易撕口全清晰（零吉祥物）；<br>• 100%/200% 包装背面（`matcha_03_back_panel_100pct.png`、`matcha_04_back_panel_200pct.png`）：US English `Nutrition Facts`、`INGREDIENTS`（65%+ 整颗烘焙杏仁/开心果/花生）、过敏原声明与条形码全清晰可读；<br>• 200% 脆片表层与断口（`matcha_05_crisp_surface_200pct.png`、`matcha_06_snap_fracture_200pct.png`）：石磨宇治抹茶雾面干粉涂层（`roughness = 0.84` 无塑料反光）+ 整颗坚果 + 拍断后双侧杏仁白芯/开心果翠绿切面/麦芽糖气孔清晰可见 | **PASS** |
| **V-R2 热点与拍断 C1** | 内嵌 **4 个标准热点空节点**（`HS_MATC_01..04`），键盘替代按钮实测最小触控区 **`44 px`**；唯一 C1 动画轨 `clip_crisp_snap`（`320 ms` `"LINEAR"`，无 C2/C3）分镜见 `matcha_07_snap_storyboard.png`（`0 / 80 / 180 / 320 ms`），8 粒预烘焙刚体碎屑自然落盘，零穿模；`?sv_motion=off` 实测 `0ms` 直切至掰断定格帧 | **PASS** |
| **V-R3 零冷光 & 换季解耦** | 立项删减 `r3`：模型内零 `r3` 发光底座与蓝色自发光网格，实测 **`food_bleed_pixels = 0`**；外包装绑定独立 2K 材质槽 **`mat_matcha_pack_2k`**，与 `matcha_crisp_snap_group` 物理完全解耦，支持换季/换口味零返工替换 | **PASS** |
| **V-PROMOTE 跨屏升维与复用** | Headless Chromium WebGL2 实测（`0` 控制台报错）：<br>• **S0 Cold 2D 卡片**：`s0Canvases = 0`、`s0GlbRequests = 0`（0 WebGL / 0 GLB）；<br>• **S0 → S3 `SVDriver.promote()`**：升维弱 `r2`（`prod_scene_matcha_v01.glb`、`webglContextCreatedCount = 1`），全通 `sv:scene:matcha_promote` / `sv:scene:matcha_focus_HS_MATC_02`（自动转背面）/ `sv:scene:matcha_snap_trigger`（返回 `{ clip: "clip_crisp_snap", snapped: true }`）；<br>• **`Esc` 焦点归还（`V-A7`）**：`closedAfterEsc = true`、`focusRestored = true`、`inspAfterDemoteNull = true`；<br>• **5 轮 `promote()` + `demote()/dispose()`（`V-P6`）**：几何体基线 `22 → 22 → 22 → 0(瞬态降级) → 22`，归零释放无泄漏（`≤ ±2`）；<br>• **3000ms 超时静默回退（`V-P5`）**：挂起接口于 **`3004 ms`** 自动中止并静默回退 `poster1600.png` + `View Full Poster`；<br>• **`BRAND_TERMS.json` 5 词保护**：DOM 实测 `SpaceVanta`、`Space Vanta`、`Scene`、`Bundle`、`MTO` 全部包裹 `<span translate="no" class="notranslate">`；<br>• **Bundle `Child_Tray` 复用（`LOD2`）**：`prod_scene_matcha_v01_lod2.glb` 仅含纯自立包装袋（`1,290 tris`、`83,876 B ≤ 300 KB`、`bbox = [-0.08, 0.000, -0.03248] ~ [+0.08, 0.225, +0.03248]`），实景见 `matcha_08_lod2_tray_reuse.png` | **PASS** |

---

### 三、Batch 3 资产台账字节与 SHA-256 精确对账（与 `MODEL_MANIFEST.json` / `manifest.json` / `SHA256SUMS` 100% 一致）

| 交付文件 | R2 键（`sv-models`） / `target_r2_key_v35` | 精确字节数（Bytes） | `l5_budget_bytes` | SHA-256（前 16 位） | 结论 |
|---|---|---:|---:|---|:---:|
| `prod_scene_matcha_v01.glb` (`LOD0` · 弱 `r2`) | `m/scene-products/prod_scene_matcha_v01.glb`<br>`sv-model/product/matcha-nut-crisps/prod_scene_matcha_v01.glb` | `2,439,716 B` | `4,194,304 B` | `551d5e4524b4f75c` | **PASS** |
| `prod_scene_matcha_v01_lod1.glb` (`LOD1` · `r1`) | `m/scene-products/prod_scene_matcha_v01_lod1.glb`<br>`sv-model/product/matcha-nut-crisps/prod_scene_matcha_v01_lod1.glb` | `709,008 B` | `1,572,864 B` | `0938cceaef613c2a` | **PASS** |
| `prod_scene_matcha_v01_lod2.glb` (`LOD2` · 纯袋装) | `m/scene-products/prod_scene_matcha_v01_lod2.glb`<br>`sv-model/product/matcha-nut-crisps/prod_scene_matcha_v01_lod2.glb` | `83,876 B` | `307,200 B` | `442f9086f08c2fc0` | **PASS** |
| `poster1600.png` (`1600×1000` Cold) | 降级静图 | `88,109 B` | `92,160 B` | `ced3b24c26e1fc78` | **PASS** |

- **链接登记（`links/LINKS.md`）**：已登记 `LINK|scene-products-matcha|model|https://assets.spacevanta.com/m/scene-products/prod_scene_matcha_v01.glb|LINKED|-|...`，保留 `theme-scene-caller` `DEFERRED` + `deferred/theme-scene/PROPOSAL.md`，通过 `scripts/links_check.py`。
- **L4 复核与三端交付状态**：`L4_RESULT: PASS`（2026-11-30 复核通过）。作用域内 `_trial/` 数量 = `0`；已签发 `delivery/ag-scene-products-matcha-L5v03/FINAL.md` 并执行三端一致正式交付（GitHub PR #22 完整版 / Drive `model-product/scene-products/antigravity/` 完整备份 `DRIVE_SYNCED: yes` / 对话增量包 `scene-products-matcha-L5v03-increment.zip`）。待 `design` 分支同步最新 `L4_scene_products_评审.md` 过 `delivery_final.py check` 后，Batch 1 / 2 / 3 全部合入主干。（*非阻塞备忘*：背面营养表占位文案 `"1 mini pack (5.5g)"` 留待后续运营通过 `mat_matcha_pack_2k` 替换正式厂印稿时微调为 `"1 bite (5.5g)"`。）

---

## 第二部分 · Batch 1 & Batch 2 历史已通过归档摘要

- **Batch 1 · `prod_scene_tumbler_v01`（满 `r3` · PR #12 · `L4_RESULT: PASS`）**：三层技术闸 A/B/C 全绿；LOD0 `6,094,452 B` / LOD1 `941,700 B` / LOD2 `247,188 B`（无光环）/ poster `87,360 B`；舞台 `18.22%` / 视口 `10.83%` / $W/C=1.83$ / `oilBleedPixels=0` / 9 热点 + 4 轨。
- **Batch 2 · `prod_scene_choco_v01`（弱 `r3` + 全局 `web/public/sv-driver/` · PR #16 · `L4_RESULT: PASS`）**：三层技术闸 A/B/C 全绿；LOD0 `1,444,492 B` / LOD1 `281,856 B` / LOD2 `92,268 B`（无托台无光环）/ poster `86,516 B`；舞台 `12.28%` / 视口 `7.28%` / $W/C=6.42$ / `food_bleed_pixels=0` / 24 热点 + 3 轨；`SVDriver` 单一持久上下文、3002ms 静默回退、5 轮 `dispose()` 零漂移。
