# VERIFY_bundle.md（Antigravity 施工验证报告 · L5@v02 · 对齐 L3 r2）

- **覆盖模块：** `sv_flow_bundle_v01`（Bundle Mother 母模型）+ `sv_flow_child_promote_v01`（Bundle Hot 活跃子模型 & Cold 沉睡子模型方案 P2）
- **唯一施工依据：** Drive `sv-model/bundle/L5/v02/L5_bundle_v02_手册.md`（`L5@v02`，已获「批准施工」）+ `AGENT_ASSET_REGISTRY_bundle.md`
- **施工方：** Antigravity（分支 `ag/bundle-L5v02`）
- **验证日期：** 2026-11-28
- **验证环境：** Google Chrome + SwiftShader WebGL2 (Playwright) `1440×900` / `1280×800` / `375×812` + `GLTFLoader` 往返解析核验 + `STRICT_HEX=1 scripts/check_gates.sh` + `scripts/code_checklist.py check`

---

## 一、五道硬闸汇总（`Antigravity_施工协议_v2.4` §7）

| 硬闸 | 结论 | 实测证据摘要 |
|---|---|---|
| **0. 清单闸（v2.4）** | **PASS** | 施工前 `pull`、完工 `submit` 全覆盖（`code-checklist/CODE_CHECKLIST.md` + `bundle-mother` / `bundle-child-hot` / `bundle-child-cold` / `bundle-statement` / `page` 共 6 份清单）；修改的 3 个全局文件均于 `code-checklist/source-keep/20261128-033039_ag-bundle-L5v02/` 保留源实现（`KEPT`，`0` HOLD），`code_checklist.py check` 全绿 |
| **1. L5 一致** | **PASS** | `L5@v02` §1–§9 与 §8 `V-01..V-12` 全部逐条实测通过（Cursor 归属配置项按契约只读消费，未越界修改） |
| **2. 令牌与色相** | **PASS** | `STRICT_HEX=1 scripts/check_gates.sh` 通过；除令牌定义文件 `web/public/sv-dna/dna.css` 外，全部 `sections / components / sv-bundle` `.html/.css/.js` 裸 hex = `0`；深金属父级均叠 `[data-sv-seam-aura="true"]`（`11.72:1` AAA）；`W/C = 2.64 ≥ 1.60`（Hot）/ `4.35 ≥ 1.60`（Cold P2） |
| **3. 稳定性** | **PASS** | 断网/接口缺席/4s 超时/超大 GLB（>300MB）/关闭季节 `?sv_season=off`/减少动效 `?sv_motion=off`/关闭 3D `?sv_3d=off`/关闭 JS `noscript` 全部场景控制台报错 = `0`，零白屏、零死循环、零阻塞首屏 |
| **4. 资产预算** | **PASS** | `Bundle_MOTHER.glb` = `0 tris / 0 mats / 0 shadows`（`428 B`）；`Child_Tray.glb` `LOD0 = 1,716 tris ≤ 120k`（`154,996 B ≤ 300MB`）、`LOD1 = 1,320 tris ≤ 45k`、`LOD2 = 1,200 tris ≤ 12k`；9 个 `SV_MP_SKU_01..09_v01` 各含 `LOD0..2` + `poster1600.png ≤ 90KB`；Cold P2 6 张平面图最大 `32,771 B ≤ 90KB`；单屏 Hot `= 1 ≤ 1`，Cold P2 `S0` 下 `Active WebGL = 0 · GLB Requests = 0` |

---

## 二、L5 §8 验收清单逐条核验（`V-01 .. V-12`）

| 编号 | 责任方 | 结果 | 实测数值与证据 |
|---|---|---|---|
| **V-01（首屏与信任带）** | Antigravity | **PASS** | 首屏 3s 清晰区分 Mother/Hot Child 实时 3D 舞台与 Cold P2 90° 正交 2D 平面图；无 Worker 数据时 `[data-sv-slot="bundle-hero-trust"]` 实测 `trustHiddenInitially === true`（`display: none`，零 `· ·` 残缺分隔符）；注入 `sv:data` 后字段顺序严格为 `["duty", "leadtime", "threshold"]`；全仓写死交易数字 = `0`。 |
| **V-02（3D DNA 与零穿模）** | Antigravity | **PASS** | 实装 §3.3 四层配色：① 五阶拉丝金属外盒（`metal-recess` 底槽 → `gunmetal` 侧壁 → `slate` 顶盖主面与腰线 → `steel` 45° 外倒角与分隔棱 → `pewter` 铰链轴筒）；② 暖纸双阶内腔与盖底内衬（`paper` / `paper-subtle`，`roughness 0.89–0.92, metalness 0`）；③ 无底座亮银折纸 `SV`（实测 `widthMm = 78.0, heightMm = 72.0, aspectRatio = 1.08, thicknessMm = 4.0, logoLocalY = +0.0062m, localBboxMinY = 0.00000m, hasPlinth = false`，S 断裂口 `2.5mm`、S-V 间距 `3.2mm`、蓝缝 `1.35mm`、锁死光芯 `0.60mm`、光晕衰减 `0.85mm ≤ 1.0mm`）；④ 6 格自然物性商品色 + `4000–4200K` 五面柔光箱 `PMREMGenerator` IBL。实机画布 9,600 采样像素 `pureBlackPct = 0.00%`（`warmLightPct = 73.63%`, `midToneSubjectPct = 26.38%`），`0°/12°/72°` 全角零穿模零悬空。 |
| **V-03（Mother 冻结面）** | Antigravity | **PASS** | `Bundle_MOTHER.glb`（SHA-256 `e69ccea493b8`）与运行时 `getMotherInspection()` 实测：`triangles = 0, materials = 0, shadows = 0`；锚点严格为 `["anchor_A", "anchor_B", "anchor_C"]`，挂载序 `anchor_A → anchor_B → anchor_C → anchor_A`，`anchor_B.hasRotor === false`；深金属父级（Promote 枪灰顶栏、Submitting 枪灰主按钮）均叠 `[data-sv-seam-aura="true"]`。 |
| **V-04（单源架构纯净度）** | Antigravity | **PASS** | 全站唯一全局驱动 `web/public/sv-bundle/BundleDriver.js`（内置 `AssetAdapter`，零 `GlobalBundleDriver`），唯一同源几何构建器 `web/public/sv-bundle/bundle-geometry.js`（GLB 烘焙与 L1 降级同源共用）；`web/public/` 零 `.ts`、零 `MOCK`、零 G16 设计原件；`code_checklist.py` 对齐 v2.4 保留源实现且 `_backup/` 仅留最近 2 份。 |
| **V-05（编排与权限锁）** | Antigravity | **PASS** | Mother 右侧支持 6 格内联 `⇄ Swap` / `× Clear` / `+ Add`、HTML5 双向拖拽（槽位互换、跨池卡拖入托盘/槽位、槽位拖至底部移除区）及跨池余量计数（`crossLeft/crossLimit`）；Hot Child 实测 `crossPoolControlsCount === 0`（严锁单池定制），点击跨池入口生成 `/en-au/pages/bundles?poolId=scene_assigned_01&activeSlotSkus=...` 无损移交母模型；Cold P2 实测 `formsInCards === 0`。 |
| **V-06（Cold 0 WebGL · V-P4）** | Antigravity | **PASS** | Cold-Only 页面（`/en-us/pages/cold`）在 `S0_COLD_IDLE` 初始态实测：`canvasCountInS0 = 0`、`bundleDriverLoadedInS0 = false`、`Active WebGL = 0`、`glbCountInS0 = 0`（零 `.glb` 网络请求）。 |
| **V-07（Promote 六态与 L3 r2 热点/动效）** | Antigravity | **PASS** | ① Promote `S0 → S1(armElapsedMs = 0ms ≤ 80ms) → S2(240ms) → S3(geoSource: "glb", activeWebGLCount = 1) → S4(120ms Esc) → S5(parkNow 5 轮循环 geometriesAfter = 0, baselineDelta = 0 ≤ ±2)`；② 2 组核心热点 `HS_BAY_GRID`（含 `Bay 1..6` 子焦点）+ `HS_SV_CREST`（含舞台 ≥44px 浮标与右侧键盘可达替代列表）；③ 4 条 C1 动效（均内嵌于 `Child_Tray.glb` 动画轨且在 WebGL 驱动执行），实测闭盖（`0°`）点 `Swap Bay 1` 触发 `sv_bundle_slot_edit { clipId: "clip_slot_swap", autoOpenedLid: true }`，盒盖先自动开至 `72°` 再落位商品；④ 三组双端相机坐标分毫不差（见第三节表），`?sv_motion=off` 下 `0ms` 直切。 |
| **V-08（无障碍与点击零失灵 · V-13）** | Antigravity | **PASS** | 在 Card 2（`pool_pour_over_02`）点升维进入 `S3` 后按 `Esc`，实测 `document.activeElement` 为 `<button data-action="cold-promote">`（所属 `pool_pour_over_02`，`isBody === false`）；SR `aria-live="polite"` 完整播报 `S1` 载入中、`S3` 就绪可拖拽、`V-P5` 平面图回退三段且关闭时静默；同步 SSR DOM 骨架 + `textContent` 更新 + `[data-action] * { pointer-events: none; }` 实测点击响应率 `100%`。 |
| **V-09（幂等与超时降级）** | Antigravity | **PASS** | 对主按钮连续快速点击 3 次，实测 `commitCount === 1`、`duplicateBlockedCount === 2`，弹出非阻塞防重提示 `"Set already queued — duplicate click ignored."`；模拟 `>4s` 超时进入 `timeout_fallback`（暖调提示 + `Retry`），内存与 `sessionStorage` 已选 6 格完整保留。 |
| **V-10（交易禁区与 F2）** | Antigravity | **PASS** | 全仓写死价格/货币/折扣/日期 = `0`；`checkout*` 改动文件数 = `0`；加入 MTO 单品（`SV_MP_SKU_07_v01`）在 `en-us` 下实测 `f2InUs === true`（浮现 F2 轻提示引导去 Cart 页决断），切换 `en-hk`（以及空节日池 / 开关关闭三分支）实测 `f2InHk === false` 直通不拦；前端仅传递 `?sv_kv=off` 不触碰 Cloudflare KV 写入。 |
| **V-11（PALETTE 与总闸）** | Antigravity | **PASS** | `STRICT_HEX=1 scripts/check_gates.sh` 零裸 hex 通过；`W/C = 2.64 ≥ 1.60`；六大总闸（`?sv_kv=off` / `?sv_season=off` / `?sv_3d=off` / `?sv_motion=off` / `?sv_agent=off` / `?sv_mock=1` 生产剥离）在 `search` 与 `hash` 下均生效；`?sv_agent=off` 下 `[data-sv-agent-slot="g0"]` 实测 `display: none` 静默消失。 |
| **V-12（Mobile 375px D1、D-08 与 D-09）** | Antigravity | **PASS** | `375×812` 实测 `overflowX === 0`；底部吸附主行动栏带 `calc(var(--svd-s3) + env(safe-area-inset-bottom, 0px))`；右下 G-0 标注 `right = 359px ≤ 375px` 零裁切；方案 D1 实测 `schemeD1ProseHidden === true` + Target 按钮动态指向 `/en-gb/pages/mechanism-bundles-statement` + `<head>` `application/ld+json` 数量 = `1`；Desktop 单一 `<h1>`（`h1Count === 1`）+ 有序 `H2/H3`；页面段落纵坐标严格满足 `trustTop < motivateTop < rememberTop`（`Trust → Motivate → Remember` 零倒置）；模板严格采用 Shopline OS 3.0 双引号 Sline 语法与 `{{#schema}}`（零 `| default:` 过滤器）。 |

---

## 三、L3 r1 / r2 模型维度专项证据（`Gemini_模型交付协议_v1.1` §3 / §7 / §8）

### 3.1 `r1` 命名细节清单与 100% / 200% 可辨性核验

| 命名细节项 | 对应节点 / 令牌映射 | 100% 视距核验 | 200% 放大核验 | 二值判定 |
|---|---|---|---|---|
| **五阶拉丝金属外盒与 45° 外倒角** | `tray_foot_recess` (`--sv-metal-recess`) → `tray_wall_*` (`--sv-gunmetal`) → `lid_panel` (`--sv-slate`) → `tray_chamfer_*` (`--sv-steel`) | 清晰可辨 | 清晰可辨 | **看得清（PASS）** |
| **后上沿铰链轴筒（`[0, 0.036, -0.105]`）** | `hinge_barrel` + `lid_hinge` (`--sv-pewter`) | 清晰可辨 | 清晰可辨 | **看得清（PASS）** |
| **腰线与 SV 断裂处 2px 蓝缝 + 1px 光芯** | `tray_waist_seam` / `sv_seam_*` (`--sv-seam` `1.35mm` + 锁死 `--sv-seam-aura` `0.60mm`) | 清晰可辨 | 清晰可辨 | **看得清（PASS）** |
| **无底座 78×72mm 亮银折纸 SV 徽标** | `svLogoGroup` (`--sv-specular` + 末 18% `--sv-silver`，`local Y = +0.0062m`，`bbox.min.y = 0`) | 清晰可辨 | 清晰可辨 | **看得清（PASS）** |
| **暖纸双阶内腔与 6 格分隔棱** | `tray_inner_paper_floor` (`--svd-paper`) + `lid_inner_paper_liner` (`--svd-paper-2`) + `bay_rib_*` | 清晰可辨 | 清晰可辨 | **看得清（PASS）** |
| **6 格自然物性商品原型（`M-Proto`）** | `SV_MP_SKU_01..06_v01`（棉白巧克力盒、抹茶绿脆片袋、可可棕礼盒、暖奶油陶瓷香槟金底环杯、燕麦茶罐、榛果盒） | 清晰可辨 | 清晰可辨 | **看得清（PASS）** |

### 3.2 `r2` 核心热点表（`hotspot_min = 2`，满足生态 `≤5` / 移动 `≤3`）

| 热点 ID | 分组 & 子焦点 | 挂载节点 | 触发方式 | 实测联动与回落表现 | 键盘无障碍替代入口 |
|---|---|---|---|---|---|
| **`HS_BAY_GRID`** | `slot_grid`（含 `bay_1..bay_6`） | `Child_Tray/bay_divider_rim/HS_BAY_GRID` | 点击 / `Enter` / `Space` | 若闭盖先自动开盖至 `72°`，`380ms` 缓动切至 `bay_grid` 检视机位并点亮目标卡槽口圈；`Esc` 回落 `tray_view` | 右侧面板 `6-Bay Slot Grid` 按钮 + `Bay 1..Bay 6` 独立聚焦按钮组（`≥44px`） |
| **`HS_SV_CREST`** | `brand_crest` | `Child_Tray/lid_hinge/lidPivot/svLogoGroup/HS_SV_CREST` | 点击 / `Enter` / `Space` | 若开盖先自动闭合至 `0°`，`380ms` 缓动切至约 `70°` 斜俯角 `sv_crest` 特写展示金属折面与断裂蓝缝；`Esc` 回落 `tray_view` | 右侧面板 `SV Origami Crest` 按钮 + 舞台右上 `≥44px` 浮标 |

### 3.3 `r2` 4 条 C1 触发型动效与防穿模联动核验（不循环、零发光粒子）

| Clip 名称 | 梯度 | 规格时长 | 触发条件 | 实测表现与防穿模联动 | `?sv_motion=off` / `reduce` |
|---|---|---|---|---|---|
| **`clip_lid_toggle`** | `C1` | `400ms` | 点 `Open / Close Lid` 或热点联动 | 绕 `[0.0, 0.036, -0.105]` 在 `0° ↔ 12° ↔ 72°` 平滑旋转，`svLogoGroup` 刚性同步零穿模 | `0ms` 一步定格 |
| **`clip_slot_add`** | `C1` | `280ms` | 空槽点 `+ Add` / 跨池加入 / 拖入空槽 | 闭盖（`0°/12°`）触发时先自动执行 `clip_lid_toggle` 开至 `72°`，空槽口圈微亮后商品沿 `+Y` 轻落入槽 | `0ms` 直达开盖 `72°` + 落位终态 |
| **`clip_slot_swap`** | `C1` | `320ms` | 点 `⇄ Swap` / 跨池替换 / 拖入满槽 | 闭盖触发实测 `autoOpenedLid === true` 先开至 `72°`；旧商品前半程 `+Y` 抬起移除、新商品后半程落入，错峰零穿模 | `0ms` 直达开盖 `72°` + 替换终态 |
| **`clip_slot_remove`** | `C1` | `220ms` | 点 `× Clear` / 拖出至移除区 | 闭盖触发先自动开至 `72°`；商品沿 `+Y` 抬起淡出，露出暖纸底垫与虚线空槽框 | `0ms` 直达开盖 `72°` + 空槽终态 |

### 3.4 三组双端相机坐标冻结实测对照表（原点 `Bundle_MOTHER [0, 0, 0]`）

| 相机预设 | 端 | L5@v02 §6.3 冻结坐标（`pos / target / fov`） | Chromium WebGL 实测读数（`getCameraState()`） | 结果 |
|---|---|---|---|---|
| **`tray_view`（默认 3/4）** | Desktop `1440px` | `[0.33, 0.30, 0.37]` / `[0.0, 0.026, -0.008]` / `34°` | `[0.33, 0.3, 0.37]` / `[0, 0.026, -0.008]` / `34°` | **PASS** |
| **`tray_view`（默认 3/4）** | Mobile `375px` | `[0.38, 0.34, 0.43]` / `[0.0, 0.026, -0.008]` / `38°` | `[0.38, 0.34, 0.43]` / `[0, 0.026, -0.008]` / `38°` | **PASS** |
| **`sv_crest`（`HS_SV_CREST`）** | Desktop `1440px` | `[0.045, 0.245, 0.085]` / `[0.0, 0.043, 0.000]` / `28°` | `[0.045, 0.245, 0.085]` / `[0, 0.043, 0]` / `28°`（`lidDeg = 0°`） | **PASS** |
| **`sv_crest`（`HS_SV_CREST`）** | Mobile `375px` | `[0.050, 0.275, 0.095]` / `[0.0, 0.043, 0.000]` / `30°` | `[0.05, 0.275, 0.095]` / `[0, 0.043, 0]` / `30°`（`lidDeg = 0°`） | **PASS** |
| **`bay_grid`（`HS_BAY_GRID`）** | Desktop `1440px` | `[0.18, 0.34, 0.24]` / `[0.0, 0.018, 0.010]` / `32°` | `[0.18, 0.34, 0.24]` / `[0, 0.018, 0.01]` / `32°`（`lidDeg = 72°`） | **PASS** |
| **`bay_grid`（`HS_BAY_GRID`）** | Mobile `375px` | `[0.22, 0.38, 0.28]` / `[0.0, 0.018, 0.010]` / `36°` | `[0.22, 0.38, 0.28]` / `[0, 0.018, 0.01]` / `36°`（`lidDeg = 72°`） | **PASS** |

---

## 四、`owner = Antigravity` 资产清单与 SHA-256 对账（`L5@v02` §6 `ASSET_MAP`）

| 资产 ID | 仓库落盘路径 | 实测面数 / 体积 | 协议预算上限 | SHA-256（前 12 位） | 状态 |
|---|---|---|---|---|---|
| **`Bundle_MOTHER`** | `assets/3d/ecosystem/ag/Bundle_MOTHER/Bundle_MOTHER.glb` + `poster_mother_1600.png` + `asset.json` | `0 tris` · `428 B` / 海报 `9,378 B` | `0 tris` / 海报 `≤ 90KB` | `e69ccea493b8` / `3b7f7e9991bd` | **PASS** |
| **`Child_Tray.glb`** | `assets/3d/ecosystem/ag/Child_Tray/lod0..2/` + `poster_child_tray_1600.png` + `asset.json` | `LOD0 1,716 tris (154,996 B)` · `LOD1 1,320 tris` · `LOD2 1,200 tris` · 海报 `16,921 B` | `LOD0 ≤ 120k / LOD1 ≤ 45k / LOD2 ≤ 12k` · `≤ 300MB` · 海报 `≤ 90KB` | `abd72e8e6cfe` / `bb4c9ff9a3a6` | **PASS** |
| **`SV_MP_SKU_01..09_v01`** | `assets/3d/products/SV_MP_SKU_01..09/`（各含 `LOD0/1/2 .glb` + `poster1600.png` + `asset.json`） | 单件 `36–180 tris` · 海报 `9–12 KB` | 继承 `LOD0–2` · `poster1600 ≤ 90KB` | 见各目录 `asset.json` | **PASS** |
| **`bundle-geometry.js`** | `web/public/sv-bundle/bundle-geometry.js` | `34,079 B`（纯 ESM，0 `.ts`，0 `MOCK`） | 同源降级模块 | `33d4e40e2b2a` | **PASS** |
| **`SV_CHILD_COLD_P2_01..06_v01`** | `assets/3d/ecosystem/ag/SV_CHILD_COLD_P2/` + `web/public/bundle-child-cold/cold-p2-01..06.png` | 单图 `25.6–32.7 KB` · 屏宽占比 `9.17% vw` | `≤ 90KB` · 单卡 `≤ 10% vw` · `0 WebGL` | `2c74bbe4c9a4` 等见 `asset.json` | **PASS** |

---

## 五、边界与变更单核查（`L5@v02` §9）

- **复制 L3 预演 HTML 或 `PROXY_*` 代理体进主干：** `0`（全部生产代码与 3D 资产均按 `L5@v02` 全新构建）。
- **越界修改 `workers/`、`contracts/`、`agent/`、`assets/3d/ecosystem/cu/`、`design/`、`checkout*`：** `0` 变更。
- **变体状态：** 严格遵守「基准线过闸前不跑变体」，本 PR 仅交付 `L5@v02` 纯净基准线，待基准线获批过闸后再按需启动 E1 受控变体。
- **未决变更单（`change/CR-*.md`）：** `0`（`L5@v02` 手稿定义完备，无未定义阻塞项）。

---

# VERIFY_bundle · U1-bundle-R1 增补（v3.0 + 11/12/13）· 待落盘稿

> **落盘位置**：`verify/ag/VERIFY_bundle.md`。ag-u 分支无权写 `verify/`，所以这份是沙箱暂存稿；L4 PASS 后由 `ag/` 分支追加到正式文件（用户 2026-11-29 裁定）。
> 基线：L5@v02 · 方向单 `u-runs/ag/bundle/R1/U1_bundle_方向单.md`（SHEET_ID U1-bundle-R1）· 分支 `ag-u/bundle-U1`。
> **环境声明**：云端 VM 没有物理 GPU，所有 WebGL 都是 headless Chrome + **SwiftShader 软件光栅**（`ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))`）。下表 FPS 是软件渲染下限，不是真机基准，不能当作真机结论。

## 1. 技术闸 A · `scripts/model_gate.py`（协议 12 §2）
- 方法：把 40 个 GLB 及其同目录 `MODEL_MANIFEST.json` 镜像到临时仓库的 `assets/3d/` 下，用**原版脚本**执行 `model_gate.py check <base> HEAD`。
- 范围：沙箱候选 D1/D6/D8 共 7 个；`_trial/D3` 占位 2 个（按规则免登记，但仍已登记）；主干 31 个（27 个 SKU、3 个 Child_Tray LOD、Bundle_MOTHER），主干部分使用暂存的 bounds 修正件与暂存清单。
- 结果：**`OK: model-gate passed`，EXIT=0**（`u-runs/ag/bundle/R1/gates/gate_A_model_gate.txt`）。

## 2. 技术闸 B · Khronos glTF-Validator 2.0.0-dev.3.10
- **修复前**：40 个文件共 **641 个错误**，0 个警告。全部属于 accessor `min/max` 与实际 float32 数据不一致（`ACCESSOR_MIN/MAX_MISMATCH`、`ELEMENT_OUT_OF_MIN/MAX_BOUND`），主干 SKU、Child_Tray 和沙箱件都有，根源是导出器写 bounds 时的精度问题（`gate_B_gltf_validator_before_fix.json`）。
- **无损修复**：`fix_accessor_bounds.py` 按实际存储的 float32 值重算 bounds，只改 JSON 块，**BIN 块逐字节不变**（脚本内断言）。逐文件记录见 `gate_B_bounds_fix_log.jsonl`。
- **修复后**：39 个文件（沙箱 9 个 + 暂存主干修正件 30 个）**0 错误 0 警告**（`gate_B_gltf_validator_after_fix.json`）。主干 Bundle_MOTHER 没有 accessor，修复前就是 0 错误。
- 主干 30 个修正件放在 `u-runs/ag/bundle/R1/staged/assets/3d/**`，待 U3/L4 后由 ag/ 分支替换（几何不变，sha 会变；清单已按修正件登记）。

## 3. 技术闸 C · 双引擎实测（three.js GLTFLoader r187 vendor ＋ react-three-fiber 8.18 / drei 9.122 `useGLTF`，three 0.181）
| 引擎 | 模型加载 | 降级（404 / 损坏 / 503 / >3 s） | 页面异常 |
|---|---|---|---|
| GLTFLoader（生产 vendor r187） | **40/40** | 4/4 回退海报，零白屏 | 0 |
| R3F `useGLTF` | **40/40** | 4/4 回退海报（ErrorBoundary + 3 s 计时），零白屏 | 0 |

关键件（800×600、DPR 1、90 帧；SwiftShader）：
| 模型 | 三角（运行时） | 材质 | Draw Calls | GLTFLoader 加载 / FPS | useGLTF 加载 / FPS |
|---|---|---|---|---|---|
| 主干 Child_Tray.glb（L5@v02） | 1,716 | 53 | 91 | 22.2 ms / 9.1 | 137.6 ms / 34.8 |
| D6 双合体 hybrid | 1,560 | 36 | 92 | 24.3 ms / 9.1 | 126.5 ms / 35.1 |
| **D8 材质合并 merged** | **1,560** | **12** | **27（相对主干 −70.3%）** | 14.4 ms / 9.1 | 135.3 ms / 36.8 |
| Bundle_MOTHER（主干 / D1） | 0 | 0 | 0 | 14.7 / 7.2 ms | 210.2 / 111.7 ms |

- 注 1：glTF-Validator 给出的 D6 三角数是 1,216，因为它按唯一网格计数，D6 里有共享网格的多个实例。运行时两个引擎实测都是 1,560（≤1,700，符合 E0）。
- 注 2：两个引擎的 FPS 差异来自 SwiftShader 下的 canvas 与像素管线差异，不代表引擎优劣。真机数据见 §6（待测）。
- 已知限制：D6、D8 的 lod1 和 lod2 是同一文件（sha 相同，1,368 tris），没有单独做 LOD2 减面。如实记录，留作后续追加项。
- 证据：`u-runs/ag/bundle/R1/gates/gate_C_dual_engine.json`。

## 4. D9 · worker-bundle 实机连通与 3 s 静默降级（已对齐 `contracts/ENDPOINTS.md` v3.5）
- Worker：`https://space-vanta-bundle.huzetao.workers.dev`（`BUNDLE-WORKER-010K`，`db:true`），`Origin: https://spacevanta.com`：
  - `GET /` ×10：全部 **200**，p50 **53.1 ms** / p95 **204.2 ms**。
  - `GET /bundle/pool?count=6` ×5：全部 **200**，p50 **1007.5 ms** / max **1390.1 ms**（`Cache-Control: public, max-age=60`），返回 **3 组实时套装 × 6 商品 = 18 款真实商品**。
  - `GET /bundle/offer?count=6` ×5：全部 **200**，p50 **38.0 ms** / max **51.2 ms**（实时周期 `01`，3 档折扣码 `SV-01-B1-3/4/6`）。
  - `GET /bundle/featured` ×5：全部 **200**，p50 **1168.0 ms** / max **1192.3 ms**。
  - `GET /bundle/set?collection=12277697814247571530271170&count=6` ×5：全部 **200**，p50 **985.5 ms** / max **988.8 ms**。
- CORS：放行 `https://spacevanta.com`，拦截非生产源（如 `127.0.0.1`），实测被拦截后静默降级。
- 浏览器 8 个场景（生产 `sv-core.js` + D9 模块 + D3 自动挂载适配器 + vendor three r187）：
  - **真实数据挂载（A2/A3/A4）**：3 组实时套装（`Coffee & Breakfast Rituals`、`Crafted Treats & Wholesome Snacks`、`Everyday Essentials`）全部 **`live_6_of_6`**，6 格 `bay_1..bay_6` 全部 `min.y = 0.00000`，同时拉通实时折扣码 `SV-01-B1-6`（7%），零白屏、零 undefined、零 "· ·"、零页面异常。
  - **降级链路（A1/C/D/E/F）**：非生产源 CORS、模拟 4.5 s（**3001 ms 中止**）、HTTP 503、200 HTML 畸形、未配置端点，全部静默回退 `degraded_vp5`，零白屏、零页面异常。
- 如实记录两项集成发现：
  1. `BUNDLE-WORKER-010K` 当前商品项返回 Shopline 字段（`id/title/image/url/variantId/available/mode/options`），暂不含 `glb`/`mProtoId`，3D 挂载目前按 `MODEL_MANIFEST.json` 动态清单映射，待 Worker 补字段后直读。
  2. 主干合入的新版 `web/public/sv-dna/sv-core.js` 未把 `data-models-base` 挂到 `SV.config.modelsBase`（`sv-dna-body.html` 有输出该属性）；D9 驱动已兼容从 `[data-sv-dna]` 回读。
- 结论：**LIVE_PASS**。证据：`u-runs/ag/bundle/R1/D9/d9_live_report.json`。

## 5. D4 · 默认 R2 `sv-models`（https://assets.spacevanta.com/m/bundle/*，禁 r2.dev）
- 31 个登记键做只读 GET：**1 个 200，30 个 404**。
- 唯一 200 的 `m/bundle/child/lod0/Child_Tray.glb`（79.5 ms）是**旧版**：46,416 B，sha `833cbc4d…`，主干是 154,996 B。
- 缺失：lod1、lod2、9 款 SKU×3、Bundle_MOTHER。
- 对象头：`content-type: application/octet-stream`、`cache-control: max-age=31536000`、`access-control-allow-origin: https://spacevanta.com`。
- `git grep r2.dev`（web/、assets/、u-runs/ag/）：0 处违规。
- 需要用户按 `staged/assets/3d/**/MODEL_MANIFEST.json` 上传（协议 11 §6）；Content-Type 改为 `model/gltf-binary` 属于默认外配置，需走 CFOPS。
- 证据：`u-runs/ag/bundle/R1/D4/d4_r2_live_report.json`。

## 6. D6 · 高 DPI 真机 70° SV 特写（未完成，如实标注）
- 云端没有物理 GPU，**真机验证尚未完成**。已备 `u-runs/ag/bundle/R1/D6/hidpi_real_device_verify.html` 一键验真页，并保留 `track/TRACK_bundle_U1_R1_D6_hidpi.md`（STATUS: HANDOVER → Cursor `cu-u/bundle-U1`，SCOPE `u-runs/cu/bundle/R1/D6_hidpi_gpu/`，FOLLOWUP 20k）。也可以由用户在 Retina 或高 DPI 手机上打开签收。
- SwiftShader 侧证据（DPR 3x，8 帧微摆，尖峰像素 0.1187%）只作参考，不代表真机结论。

## 7. D1 · 品牌词与默认市场
- 默认市场：旧版 `sv-core.js` 回退 `en-us` → `us`；对齐主干 `a5d4643` 后，`web/theme.config.json` 中 `sv_default_market` 为 `"hk"`，需按全站口径确认默认市场是 `us` 还是 `hk`。
- 品牌词（`design/BRAND_TERMS.json`：SpaceVanta / Space Vanta）：web/ 下渲染文本共 8 处，**7 处缺 `translate="no" class="notranslate"`**。已备补丁 `staged/patches/D1_brand_notranslate.patch`（5 处静态文本，`git apply --check` 通过）。打补丁后剩 2 处是 hero-bridge 的设置默认值，需要 L5 决定（CR R4）。
- 证据：`D1/d1_brand_market_audit.json`、`D1/d1_brand_audit_after_patch.json`。


---

# VERIFY_bundle · L5@v03（VP01 + 选项 B 四角斜接闭合 + U1 D1/D3/D5/D9 全量收口）转正验收报告

- **唯一施工依据**：`design/model-ecosystem/bundle/L5/v03/L5_bundle_v03_施工对齐手稿_OptionB定型版.md` + `design/model-ecosystem/bundle/L5/v03/L5_bundle_v03_手册.md`（`L5@v03`）+ `design/smart-model/SMART_MODEL_REGISTRY.md`（`ACTIVE_G0_L5V03`）
- **关联审批与复核**：`requests/P1/bundle-child-u1-rerun-v01.request.md`（文件 SHA-256 `89164ff6b5b18bc4722f89f93ff87055a1a2b7b8db762a9f9a79efd615166835` / 正文声明 `038366641a7d442a2e1ff15afb51d976f3c98a572f9f6d78c91efae3219cdbef`）· `requests/P1/bundle-child-u1-rerun-v01.review.md` · `requests/P1/bundle-child-u1-rerun-v01.approval.md`（用户批复采用选项 B）· `design/model-ecosystem/bundle/L4/L4_REVIEW_bundle_VP01_P1_V1_sculpt.md`（`L4_RESULT: PASS`）
- **施工分支**：`ag/bundle-L5v03-final`（Antigravity，`BundleDriver.version = "L5@v03"`）
- **三端固定树路径**：`sv-models/生态业务模型/bundle/A/U2/V1/L5@v03/正式交付/`
- **验证环境声明**：云端 Linux VM 无物理 GPU，WebGL 渲染与集成测试均运行于 Headless Google Chrome + SwiftShader 软件光栅器（`ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))`），FPS 仅代表软件渲染下限而非物理 GPU 真机指标。

## 1. 选项 B · 外倒角四角 45° 共顶点梯形斜接闭合与资产真实哈希核验（L5@v03 §6.1 / §6.2）

- **D1 显式三锚点母模型转正**：`assets/3d/ecosystem/ag/Bundle_MOTHER/Bundle_MOTHER.glb`（`732 B`，SHA-256 `d891b578c0bb4dabc382aab979114416700fb8646ee41f245709e7cd7caf24c9`），显式导出 `["Bundle_MOTHER", "anchor_A", "anchor_B", "anchor_C"]`（`0 tris / 0 mats / 0 shadows`，`anchorBRotor: false`），`MODEL_MANIFEST.json` 与 `asset.json`（`l5Version: "L5@v03"`）100% 同步。
- **选项 B 四角闭合与网格流形核验**（`verify/ag/bundle_L5v03/closure_report.json`）：
  - `Child_Tray.glb`（`lod0`，`126,204 B`，SHA-256 `45549b27840ba35e05fb6cb19ab4f208851a71739543971744b7da43c99dece3`）：`1,816 tris ≤ 1,920`，`materials = 12 ≤ 12`，包含全部 5 组 `extras.sculpt = true` 节点（`sculpt_chamfer45_tray`、`sculpt_chamfer45_lid`、`sculpt_waist_seam_groove`、`sculpt_waist_seam_aura`、`sculpt_sv_fold_ridge_layer`），托盘与盒盖倒角环 `open_or_nonmanifold_edges = 0`，有向体积分别为 `+1639.8036 mm³` 与 `+1633.0935 mm³`（法线朝外、零穿插、零共面 Z-fighting）。
  - `Child_Tray_lod1.glb` / `Child_Tray_lod2.glb`（各 `119,036 B`，SHA-256 `bf742cddedc0945029c672535c4b8acc13f4d287121b40cc9644bc9fdeb738c8`）：`1,624 tris ≤ 1,640`，`materials = 12 ≤ 12`，`open_or_nonmanifold_edges = 0`（继承 D8 源模型 `lod1 = lod2` 同面数基线，如实记录）。
- **27 个商品原型 LOD 哈希零偏差**：`assets/3d/products/SV_MP_SKU_01..09/asset.json`（`l5Version: "L5@v03"`）全部 27 个 `.glb` 与 `poster1600.png` 的 `bytes` / `sha256` 已与实际文件、`MODEL_MANIFEST.json` 及 `SHA256SUMS.txt` 逐一核对，100% 零偏差。
- **多倍率视觉特写对比图**：
  - `verify/ag/bundle_L5v03/compare_chamfer_waist_closeup_100pct.png`（100%）
  - `verify/ag/bundle_L5v03/compare_chamfer_waist_closeup_200pct.png`（200%）
  - `verify/ag/bundle_L5v03/compare_chamfer_waist_closeup_300pct.png`（300%）
  - `verify/ag/bundle_L5v03/compare_chamfer_corner_lid_200pct.png` & `compare_chamfer_corner_tray_200pct.png`（四角零三角缺口、零闪烁）。

## 2. Cold P2 无白边 RGBA WebP 同源重烘与 S0 零 WebGL 核验（L5@v03 §3.3）

- **离线重烘与落盘**：基于选项 B 四角闭合终版 `Child_Tray.glb`（`45549b27840ba35e05fb6cb19ab4f208851a71739543971744b7da43c99dece3`）在 4000–4200K 同源光棚下按 90° 正交俯视重烘 6 张 `640×480` RGBA WebP，落盘于 `assets/3d/ecosystem/ag/SV_CHILD_COLD_P2/SV_CHILD_COLD_P2_01..06.webp` 与 `web/public/bundle-child-cold/cold-p2-01..06.webp`（旧 `.png`/`.svg` 已 `git rm` 清零）。
- **像素与色差指标**（`verify/ag/bundle_L5v03/cold_p2_and_palette_analysis.json`）：
  - 6/6 张 `borderAlphaMax = 0`，`edgeWhitePixelRatio = 0.0`（白边 `0.0%`）；
  - 同源区域 `maxDeltaE = 0.0 ≤ 2.0`，WebP 编码色差 `0.261–0.335 ≤ 0.5`；
  - 单张体积 `3,422–4,542 B`（远低于建议 `15 KB` 与硬上限 `90 KB`）；
  - V1 五阶金属 `L*` 步距 `[12.85, 18.82, 19.34, 16.10]` 单调递增、粗糙度 `0.54 → 0.25` 单调递减，`seam-aura` 叠 `gunmetal` 对比度 `11.72:1`（AAA），`metalRampGuard` 2px 内相邻违规像素 `= 0`（`pewter` 距 `#DBD9DA` $\Delta E_{2000} = 8.3 \ge 8.0$），舞台帧暖冷比 `tray_view = 5.20`、`bay_grid = 3.68`（均 `≥ 1.60`）。
- **S0 零 WebGL 实测**（`verify/ag/bundle_L5v03/s0_cold_p2_check.json`）：`375×812@3x` 与 `1440×900@2x` 下 `canvas = 0`、`getContextCalls = 0`、`glbRequests = 0`、`scrollWidth <= viewport`、6/6 WebP 完整解码、`pass = true`。

## 3. 纯 `.glb` 薄壳驱动、U1（D3/D5/D9）+ P1 全量并入与 R4 市场/品牌词合规（L5@v03 §2.3 / §5 / §6）

- **剥离程序化几何**：已 `git rm web/public/sv-bundle/bundle-geometry.js`（全仓零残留引用）；`BundleDriver.version = "L5@v03"`，`BundleScene3D.js` 运行时 `geoSource = "pure_glb_thin_shell"`，缺失或超时（`>3000ms`）直退 `L1_VP5` 本地海报。
- **D3 `bayAutoMountAdapter` 并入**：`web/public/sv-bundle/bayAutoMountAdapter.js` 接入 `BundleScene3D.js` 与 `BundleDriver.js`，按 `80×86×28.5mm`（`safetyMargin = 2.0mm`）自动居中 X/Z、贴底 `bbox.min.y === 0.0000m`、超尺寸单品等比缩放（实测 6 格 `finalMinYMm === 0`、`fitsEnvelope === true`）。
- **D5 `AGENT_SLOT_BUNDLE_G0` 只读事件总线并入**：`BundleDriver.js` 与 `bundle-mother.js` 完整接入 `sv:bundle:focus_bay` / `sv:bundle:focus_sv` / `sv:bundle:toggle_lid` → `sv:bundle:state_snapshot`（含闭盖 `0°`/`12°` 自动先开 `72°` 防穿模、`llmCallsCount === 0`、100% 拦截 `price`/`currency`/`inventory`/`prompt`/`llm` 等商业与注入键、`?sv_agent=off` 下槽位 `display: none` / `height: 0` 且事件静默忽略）。
- **D9 `SpaceVanta.api.get('bundle', ...)` 实时拉取并入**：`BundleDriver.js`、`bundle-mother.js`、`bundle-child-hot.js` 接入只读 `/bundle/pool?count=6` 与 `/bundle/offer?count=6`（及 `/bundle/featured`、`/bundle/set`），兼容从 `[data-sv-dna]` 回读 `data-endpoint-bundle` / `data-models-base`，实时驱动 `bay_1..bay_6` 3D 挂载与档位条（`safeJoin` 零 `undefined`、零 `· ·`），`>3000ms` 硬超时 / `5xx` / 畸形 / CORS 静默回退 `V-P5`；`links/LINKS.md` 同步更新并通过 `scripts/links_check.py`。
- **P1 热点精修实测**（`verify/ag/bundle_L5v03/p1_prod_integration.json`）：保持冻结热点组 `["HS_BAY_GRID", "HS_SV_CREST"]`（零新增热点、零裸 hex）；双端 `bay_1..bay_6` 触控 `≥ 44px`、点按 `[0,1,2,3,4,5]`、按压峰值 `+0.0012 m` 归零、`prefers-reduced-motion: reduce` 下 `0ms` 直切、3×2 键盘环绕与闭盖/开盖防穿模联动全通。
- **R4 默认市场 `en-hk` / `HK · HK$` 与品牌词合规**：`BundleDriver.js`（全部兜底）、`bundle-mother.js`、`bundle-child-cold.js`、`bundle-child-hot.js`、`sv-promote-portal.js`、`global-header.js` 默认市场统一锁定 `'en-hk'` / `'hk'`，`global-header.html` 抽屉底栏与降级卡片同步修正为 `HK · HK$`（清零 `'en-us'` / `'US · $'` 默认残留与模板 `| default:` 过滤器）；品牌词包裹 `translate="no" class="notranslate"`；`checkout*` 与 `protected-data.json` 零触碰。

## 4. 三层技术闸（Gate A / B / C）全量实测结果

| 技术闸 | 检验工具与范围 | 结果 | 证据文件 |
|---|---|---|---|
| **Gate A** | `python3 scripts/model_gate.py check`（含 732B `Bundle_MOTHER.glb`、闭合版 `Child_Tray` lod0..2、27 个 SKU `.glb` 与 `MODEL_MANIFEST.json`） | **PASS（EXIT=0）** | CI / 本地门禁输出 |
| **Gate B** | `gltf-validator 2.0.0-dev.3.10`（`assets/3d/` 全量 `31` 个 `.glb`） | **PASS（31 files, 0 Errors, 0 Warnings）** | `verify/ag/bundle_L5v03/gate_b_gltf_validator.json` |
| **Gate C** | `three.js GLTFLoader r187` + `R3F 8.18 / drei useGLTF` 双引擎（`31/31` 模型加载 + `404` / `corrupt` / `503` / `>3s` 4 类异常回退海报） | **PASS（双引擎 31/31 + 4/4 海报降级，0 PageErrors）** | `verify/ag/bundle_L5v03/gate_c_dual_engine.json` |
