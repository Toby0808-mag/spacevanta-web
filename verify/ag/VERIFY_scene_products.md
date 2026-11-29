# VERIFY_scene_products.md（Antigravity 施工验证报告 · `L5@v02` · 协议 `v3.0` · 方案 A · Batch 1 & Batch 2 均获 `L4_RESULT: PASS` 正式三端交付）

- **当前正式交付批次：** **Batch 2 · `prod_scene_choco_v01`（`sku_handmade_filled_choco` · 弱 `r3`）+ 全局驱动层 `web/public/sv-driver/`**（已获 `L4_RESULT: PASS`，已清理 `_trial/`，已签发 `delivery/ag-scene-products-choco-L5v02/FINAL.md` 并执行三端一致正式交付）
- **历史已通过批次：** Batch 1 · `prod_scene_tumbler_v01`（`sku_oil_coffee_tumbler` · 满 `r3` · 分支 `ag/scene-products-L5v02` · PR #12 · 已获 `L4_RESULT: PASS` 准予合入）
- **唯一施工与验收依据：** Drive `model-product/scene-products/gemini/L5/v02/L5_scene_products_v02_手册.md`（`L5@v02` · 方案 A）+ `SMART_MODEL_REGISTRY_scene_products.md`
- **协议基线：** SpaceVanta 总协议 `v3.0`（00）· 交付协议（三端）`v1.0`（11）· 模型资产与全局驱动层协议 `v1.0`（12）· 路径配置协议 `v1.0`（13）
- **施工方：** Antigravity（`owner = ag` · Batch 2 分支 `ag/scene-products-choco-L5v02`）
- **验证日期：** 2026-11-29
- **边界声明：** 严格遵循 `L5@v02` 方案 A——**零 Scene 页面模版/区块**，`web/public/sv-bundle/`、`checkout*`、`protected-data.json`、`workers/` 与 `design/` 全线零改动；散装 2K 源贴图仅备份于 Drive `model-product/scene-products/antigravity/sku_handmade_filled_choco/textures_2k_backup/`，未重复提交入 GitHub 仓库。

---

## 第一部分 · Batch 2 提审实测报告：`prod_scene_choco_v01`（弱 `r3`）+ `web/public/sv-driver/`

### 一、三层技术闸实测报告（协议 12 §2 · `V-GATE`）

#### 1.1 技术闸 A（CI · `scripts/model_gate.py`）
- `assets/3d/products/sku_handmade_filled_choco/MODEL_MANIFEST.json` 完整登记 3 级 LOD：
  - `store: "R2"`, `bucket: "sv-models"`, `cdn_base: "https://assets.spacevanta.com"`, `key: "m/scene-products/prod_scene_choco_v01*.glb"`, `in_repo: true`，**零 `r2.dev`**。
- 校验结果：**PASS**（glTF 2.0 魔数/头部长度/无外部 URI/`extensionsRequired` ⊆ 白名单/`sha256` 与 `bytes` 零偏差/全部大幅低于 `l5_budget_bytes` 与 300MB 硬上限）。

#### 1.2 技术闸 B（Khronos `gltf-validator` + `@gltf-transform/core` Draco 压缩）
- 全部 3 级 LOD 动画采样器严格采用标准字符串 `"LINEAR"`，**0 Errors**；`LOD2` 已彻底剥离场景托台与弱 `r3` 光环节点（`r3StageAuraPresent: false`）：

| 文件 | `gltf-validator` Errors | Warnings | 三角面数（tris） | `r3` 舞台托台/光环 | 内嵌动画轨 | 结论 |
|---|---:|---:|---:|:---:|---|:---:|
| `prod_scene_choco_v01.glb` (`LOD0` · 2K) | **0** | 12 | `24,896` (≤85k) | 含弱 `r3` 托台与外缘光晕 | `clip_choco_lid_open`, `clip_choco_cutaway`, `clip_choco_stage_aura` | **PASS** |
| `prod_scene_choco_v01_lod1.glb` (`LOD1` · 1K) | **0** | 12 | `15,720` (≤32k) | 含弱 `r3` 托台与外缘光晕 | `clip_choco_lid_open`, `clip_choco_cutaway`, `clip_choco_stage_aura` | **PASS** |
| `prod_scene_choco_v01_lod2.glb` (`LOD2` · 512px) | **0** | 11 | `6,452` (≤10k) | **已彻底剥离 (`false`)** | `clip_choco_lid_open`, `clip_choco_cutaway` | **PASS** |

#### 1.3 技术闸 C（双框架实机加载：`three.js GLTFLoader` + `react-three-fiber useGLTF`）
- *环境说明*：Headless Chromium + SwiftShader CPU 软光栅（`1280×800`）；数据全部如实记录，零控制台报错（`three: 0 errors`, `r3f: 0 errors`）。

| 框架 | 档位 / 文件 | 实测加载耗时（ms） | 实测软光栅帧率（FPS） | 热点 / 动画数 | 降级链路验证 | 结论 |
|---|---|---:|---:|---:|---|:---:|
| **`three.js GLTFLoader`** | `LOD0` (`弱 r3`) | `466.1 ms` | `5.9 FPS` | `24 / 3` | 弱 `r3` 托台外缘光晕显影、食品区零染蓝 | **PASS** |
| **`three.js GLTFLoader`** | `LOD1` (`r2`) | `129.2 ms` | `2.8 FPS` | `24 / 3` | 关外缘光晕面、留托台细缝与 24 热点 | **PASS** |
| **`three.js GLTFLoader`** | `LOD2` (`r1` 托盘复用) | `66.3 ms` | `3.9 FPS` | `24 / 2` | 无托台无光环，真实闭合礼盒 `bbox.min.y = 0` | **PASS** |
| **`three.js GLTFLoader`** | `Cold` (`poster1600.png`) | `0 ms` | `0`（0 WebGL） | — | 直出本地静图 `poster1600.png` | **PASS** |
| **`react-three-fiber useGLTF`** | `LOD0` (`弱 r3`) | `1336.1 ms` | `3.6 FPS` | `24 / 3` | `useGLTF` + Draco 解码与弱 `r3` 正常渲染 | **PASS** |
| **`react-three-fiber useGLTF`** | `LOD1` (`r2`) | `10568.5 ms` | `13.5 FPS` | `24 / 3` | `r2` 降级切换正常（含软光栅重初始化耗时） | **PASS** |
| **`react-three-fiber useGLTF`** | `LOD2` (`r1` 托盘复用) | `8351.1 ms` | `30.5 FPS` | `24 / 2` | 无托台无光环礼盒渲染正常 | **PASS** |
| **`react-three-fiber useGLTF`** | `Cold` (`poster1600.png`) | `0 ms` | `0`（`activeWebGL = 0`） | — | 卸载 Canvas 直出 `poster1600.png` | **PASS** |

---

### 二、`L5@v02` 逐项可测验收证据（Batch 2 · `prod_scene_choco_v01`）

| 验收项 | 实测数值与截图证据（均已上传 Drive `model-product/scene-products/antigravity/renders/`） | 结论 |
|---|---|---|
| **V-R1 细节与防死黑** | `4000–4200K` 五面柔光箱暖棚 IBL + 三点纯暖光（严禁冷蓝光照射巧克力）：全图 `pureBlackPct = 0.00%`（`0 px` luma `< 5`），16 颗巧克力区域 `min_food_luma = 55.96` / `mean_food_luma = 131.16`；100%/200% 实机截图（`choco_02_cocoa_satin_100pct.png`、`choco_03_cocoa_satin_200pct.png`、`choco_04_cutaway_3layer_100pct.png`、`choco_05_cutaway_3layer_200pct.png`）清晰呈现调温可可缎面光泽、暖棉纸礼盒肌理、3D 玫瑰/波浪/心形/拉丝/金箔/覆盆子饰纹，以及外壳 + 流心甘纳许 + 烘焙榛子/开心果脆层三层夹心剖面 | **PASS** |
| **V-R3 弱 `r3` 隔离与 $W/C$** | Desktop `1280×800` `r3 − r1` 像素差分实测（`choco_08_r3_minus_r1_diff.png`）：<br>• 舞台容器光外溢：**`12.28%`**（目标 `12%–15%`，硬上限 `≤20%`）<br>• 全视口光外溢：**`7.28%`**（目标 `6%–8%`，硬上限 `≤10%`）<br>• 食品本体与夹心剖面冷光污染（全 16 颗 `47,709 px` 掩码）：**`food_bleed_pixels = 0`**<br>• 静息 $W/C$ 实算：$W = 0.94 - 0.06 + 0.5\times 0.18 = 0.9700$；$C = 0.0728 + 0.6\times 0.06 + 0.6\times 0.0704 = 0.1510$；**$W/C = 6.42 \ge 1.60$**<br>• 文字 0 覆盖，零文字烘焙入 3D 贴图 | **PASS** |
| **V-R2 热点与无障碍（`≥ 16`）** | `.glb` 内嵌 **24 个标准空节点**（`HS_CHOC_01..24 ≥ 16`，完整保留冻结 `01..16` 并依 16 颗实品递增 `17..24`），按 4 组归类；`SVDriver` 自动暴露可抓取文本与键盘替代导航列表，按钮实测最小触控区 **`44 px × 44 px`（`≥44px`）** | **PASS** |
| **V-R2M 动效与减动效（3 Clips · 禁 C2）** | 内嵌 3 条 `"LINEAR"` 动画轨：`clip_choco_lid_open`（480ms C1 揭盖侧移）、`clip_choco_cutaway`（360ms C1 单颗 `+28mm` 抬升并对开展示双侧三层夹心剖面）、`clip_choco_stage_aura`（750ms 弱 C3 托台外缘光晕）；**零 C2 待机旋转**；关键帧分镜见 `choco_06_clips_storyboard.png`；`?sv_motion=off` 下实测 `0ms` 直切定格终态并关闭光晕 | **PASS** |
| **Bundle `Child_Tray` 复用（`LOD2`）** | `prod_scene_choco_v01_lod2.glb` 实测 `r3StageAuraPresent = false`、`6,452 tris`、`92,268 B`（≤350 KB），包围盒精确回归闭合礼盒 `[-0.086, 0.000, -0.086]` 至 `[+0.086, 0.0352, +0.086]`（`172×172×35.2 mm`，`bbox.min.y = 0.00000`），实景见 `choco_07_lod2_closed_tray_reuse.png` | **PASS** |

---

### 三、全局驱动层 `web/public/sv-driver/` 实机运行审计（`V-DRV`）

- 交付文件：`web/public/sv-driver/SVDriver.js`、`web/public/sv-driver/sv-driver-studio.js`、`web/public/sv-driver/sv-driver.css`。
- 完整实现 `L5@v02` §2 全部 6 个冻结接口：`mountProduct` / `dispatch` / `setTier` / `promote` / `demote` / `getInspection` / `dispose`。

| 驱动层验收项 | Headless Chromium WebGL2 实测结果 | 结论 |
|---|---|---|
| **单一持久 WebGL 上下文换模** | 连续执行 `r3 → r2 → r1 → r3 → cold → r2`（依次切换 `LOD0` / `LOD1` / `LOD2` / `Cold`），`sameCanvasElement === true` 且 **`webglContextCreatedCount === 1`**，零重建画布 | **PASS** |
| **3s 超时静默回退（`V-P5`）** | 模拟挂起接口 `/slow-hang/MODEL_MANIFEST.json`，`AbortController` 于 **`3002 ms`** 自动中止并静默回退至 `poster1600.png` + `View Full Poster`，**`0` 控制台报错、零抛错** | **PASS** |
| **4 幕品牌叙事只读事件派发** | 依次派发 `sv:scene:choco_story_act_1..4`、`sv:scene:choco_cutaway_toggle` 与 `sv:scene:choco_focus_HS_CHOC_15`，全部准确驱动机位/Clip 并返回只读载荷 `{ act, group, hotspotGroup, titleKey, activeClip }`（零 PII、零硬编码交易值、零 LLM 调用） | **PASS** |
| **5 轮 `dispose()` 内存卫生** | 连续 5 轮 `mountProduct(r2)` + `dispose()`：`mountedGeometries` 稳定为 **`24 → 24 → 24 → 24 → 24`**（增量 `0`，严守 `±2`），每轮释放后 `getInspection() === null` | **PASS** |
| **`promote()` / `demote()` & `Esc` 归还焦点（`V-A7`）** | `promote()` 打开模态层且标题含 `<span translate="no" class="notranslate">SpaceVanta</span>`；按 `Escape` 立即销毁实例并精准归还焦点至触发按钮（`focusRestored === true`） | **PASS** |
| **品牌词保护与零裸 Hex** | DOM 内 `SpaceVanta` 均包裹 `translate="no" class="notranslate"`；`web/public/sv-driver/*` 扫描零裸 Hex（`STRICT_HEX=1` 通过）；`web/public/sv-bundle/` 零改动 | **PASS** |

---

### 四、Batch 2 资产台账字节与 SHA-256 精确对账（与 `MODEL_MANIFEST.json` / `manifest.json` / `SHA256SUMS` 100% 一致）

| 交付文件 | R2 键（`sv-models`） | 精确字节数（Bytes） | `l5_budget_bytes` | SHA-256（前 16 位） | 结论 |
|---|---|---:|---:|---|:---:|
| `prod_scene_choco_v01.glb` (`LOD0` · 弱 `r3`) | `m/scene-products/prod_scene_choco_v01.glb` | `1,444,492 B` | `7,340,032 B` | `620c227269b93b85` | **PASS** |
| `prod_scene_choco_v01_lod1.glb` (`LOD1` · `r2`) | `m/scene-products/prod_scene_choco_v01_lod1.glb` | `281,856 B` | `2,306,867 B` | `78ecaabb0077d0c5` | **PASS** |
| `prod_scene_choco_v01_lod2.glb` (`LOD2` · `r1` · 无托台无光环) | `m/scene-products/prod_scene_choco_v01_lod2.glb` | `92,268 B` | `358,400 B` | `65732aa3f534ebb1` | **PASS** |
| `poster1600.png` (`1600×1000` Cold) | 降级静图 | `86,516 B` | `92,160 B` | `f04aee0b21057bad` | **PASS** |

- **链接登记（`links/LINKS.md`）**：已新增 `LINK|scene-products-choco|model|https://assets.spacevanta.com/m/scene-products/prod_scene_choco_v01.glb|LINKED|-|...`，保留 `LINK|theme-scene-caller|page|-|DEFERRED|theme-scene|...` 并附 `deferred/theme-scene/PROPOSAL.md`，通过 `scripts/links_check.py`。
- **L4 复核与三端交付状态**：`L4_RESULT: PASS`（2026-11-29 复核通过）。作用域内 `_trial/` 数量 = `0`；已签发 `delivery/ag-scene-products-choco-L5v02/FINAL.md` 并执行三端一致正式交付（GitHub PR #16 完整版 / Drive `model-product/scene-products/antigravity/` 完整备份 `DRIVE_SYNCED: yes` / 对话增量包 `scene-products-choco-L5v02-increment.zip`）。待 `design` 分支同步最新 `L4_scene_products_评审.md` 过 `delivery_final.py check` 后即合入主干。

---

## 第二部分 · Batch 1 历史已通过归档摘要：`prod_scene_tumbler_v01`（满 `r3` · `L4_RESULT: PASS`）

- **状态：** `L4_RESULT: PASS`（准予合入主干；分支 `ag/scene-products-L5v02` · PR #12；待 `design` 分支同步 `design/model-product/scene-products/L4/L4_scene_products_评审.md` 过 `delivery_final.py check` 后合入）。
- **核心复核数据：**
  - 三层技术闸 A/B/C 全绿（全 3 LOD 0 Errors；`three.js GLTFLoader` + `R3F useGLTF` 零报错）；
  - 五端字节与 SHA-256 零偏差：`LOD0 6,094,452 B`（`88,480 tris`）/ `LOD1 941,700 B`（`26,548 tris`）/ `LOD2 247,188 B`（`7,676 tris`，无光环）/ `poster1600.png 87,360 B`；
  - 满 `r3` 光效实测：舞台 `18.22%`（≤40%）/ 视口 `10.83%`（≤20%）/ $W/C = 1.83 \ge 1.60$ / `oilBleedPixels = 0` / `pureBlackPct = 0.00%`；9 热点 + 4 动画轨。
