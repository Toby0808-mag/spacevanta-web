# L1 测试任务单 · 空间 1 Wave 1A：动态基底母版升格（5+1）与主力场景核心器物真立体化（6 款）

- **阶段标识**：`L1`（测试任务单 · 设计与验收标尺锁定）
- **归属节点（三端固定树 `11 v2.0 §2`）**：`sv-models/商品模型/mproto-wave1/X/X/L1/对齐事项/`
- **仓库设计区映射**：`design/model-product/mproto-wave1/X/L1/`
- **对象类型与目标精度档（`17 v1.0 §1–§2`）**：`KIND: M-P`（协同 `M-E` 槽位挂载与 `CatalogFeedAdapter`） · 目标档位 **`r1`**（基线几何细节与真实剪影达标；槽位内不自挂独立重特效，统一复用宿主 `Child_Tray_B` 的 `svfx-bundle-tray-b` 与 4000–4200K 暖棚光；单子件 `hotspot_min = 0`，依托宿主 `HS_BAY_GRID` 联动双态覆标抽屉与 `G-0` 只读质检条）
- **授权资源与工具编号（`17 v1.0 §4–§6`）**：
  - 设计阶段：`T11`；引用 `RES-01`（PALETTE v1.2.1 令牌与暖冷纪律）、`RES-02`（`BRAND_TERMS.json` 品牌词锁定）、`RES-03`（`web-paths.json` 固定路径与 R2 键前缀）、`RES-04`（`MODEL_MANIFEST.json`）、`RES-09`（`SV-SPEC-04-v2.1` 准现货 `1=A` 物理形态标准）
  - 后续实测与施工阶段锁死：`T01, T02, T03, T04, T05, T06, T08, T09, T10, T12`
- **配额分类与单次封顶护栏（`15 v5.0 §1 / §6`）**：`ASSET: B-r1` · `CLASS: PRECISION` · 预估上限 **`1.80%`（`7,560,000` token） / `<= 16` 步** —— 严格控制在 Standard 封顶（`2.00% / <= 20 步`）以内（`OVER_STANDARD: 否`），计入 AB 共享周池（30%）。
- **GEMINI_DRIVE_UPLOAD**：`TIMEOUT_FILES`（按协议 `11 v2.0 §1-2` 输出标准路径 `.zip` 包，含 `SHA256SUMS.txt`）

---

## 一、 任务背景与「去假留真」核心目标

在 Bundle 序列 B（`L3r2-B / L5@v02`）已跑通 `Hero 3D + Auto Minimal M-Proto` 双轨挂载机制后，现存商品池子件暴露出两项影响冷流凑箱转化与合规风控的结构性短板：
1. **主力场景核心器物仍为 `44 tris` 伪方盒**：`Scene 01`（30cm 极窄咖啡角）灵魂锚点 `P4-06` 竹架、`P4-04` 数显电子秤，以及 `Scene 04`（冰抹茶礼盒）核心件 `P5-08` 抹茶碗竹筅木盒、`P5-04` 硅藻土铭牌垫等，在当前托盘内仅是贴了图的 `44 tris` 立方体，缺乏“一眼免读字”的器物剪影辨识度。
2. **动态基底细节与加站单品级食饮门控待收严**：现有 5 套 `SV_MPROTO_BASE_*` 几何过于平板，且第 6 格 `+$0 Privilege` 随箱试吃位缺少与正装拉开尺寸层级的迷你单粒包基底；同时 `/en-ca/` 首月门控需从粗粒度池过滤升级为单品级 `edible === false` 严筛（剔除 Pool 5 内的黑巧 `P5-02R` 与现烘豆 `P5-06`），并清零 Pool 2 英文副标题残留的 `squeeze honey` 违规词。

本波次（**Wave 1A**）坚持 **「平面软袋交动态基底、异形锚点做真立体剪影」** 原则，一次完成 **`5+1` 套动态基底母版升格 + `6` 款场景核心器物真立体化重塑 + `CatalogFeedAdapter` 合规细筛补丁**。

---

## 二、 几何硬约束与零穿模包络红线（对接宿主 `Child_Tray_B`）

宿主 `Child_Tray_B.glb` 单层 6 格物理净空锁定为 `80.0 × 86.0 × 28.5 mm`（安全余量 `2.0 mm`，且 `Add This Bundle` 封箱演礼含盒盖 `72° -> 0°` 闭合与 `1.0 mm` 落锁微沉）。Wave 1A 全量 `12` 个新增/重塑 `.glb` 必须 100% 满足：

| 指标维度 | 正装槽位模型硬标尺（5 升级基底 + 6 重塑 Hero） | 第 6 格试吃专属新基底（`tasting_sachet`） | 验证工具与一票否决线 |
| :--- | :--- | :--- | :--- |
| **外包络尺寸上限** | `Width <= 76.0 mm` · `Depth <= 82.0 mm` · **`Height (maxY) <= 26.5 mm`** | `Width <= 44.0 mm` · `Depth <= 50.0 mm` · **`Height (maxY) <= 11.0 mm`** | `T06` 144 帧 360° 环绕 + 闭盖 `0°` 零穿模 |
| **贴底基准面** | **`bbox.min.y === 0.0000 m`**（零悬浮、零穿底） | **`bbox.min.y === 0.0000 m`** | `T02 / T06` 实测误差 `0.0000 m` |
| **面数与体积预算** | 基底：`48–120 tris`（`l5_budget_bytes <= 8,192 B`）<br>Hero：`160–480 tris`（`l5_budget_bytes <= 32,768 B`） | `56–96 tris`（`l5_budget_bytes <= 8,192 B`） | `T01` `model_gate.py` 硬预算校验 |
| **拓扑与格式纯净度** | 自包含 glTF 2.0 `.glb`（禁外链 `.bin/.png`）；水密二流形（`nonManifoldHalfEdges = 0`、`boundaryHalfEdges = 0`） | 同左 | `T03` Khronos `glTF-Validator` `0 Err / 0 Warn / 0 Hint` |
| **材质与光影纪律** | 基底 `<= 3` PBR 槽（必含独立 UV 槽 `MAT_AUTO_LABEL`）；Hero `<= 4` PBR 槽；4000–4200K 暖棚光、食物区零蓝光污染、纯黑 `0.00%` | `2–3` PBR 槽（含独立 `MAT_AUTO_LABEL`） | `RES-01` 零裸 Hex + `metalRampGuard` |

---

## 三、 Wave 1A 交付物明细规范（4 大任务组）

### 任务组 A：`5+1` 套动态 `Auto M-Proto` 参数化基底母版升格（`sv-model/assets/bundle/B/mproto-base/`）
1. **`SV_MPROTO_BASE_pouch.glb`（升级 `v1.1` · `formFactor: "pouch"`）**：由平板方砖升级为「底部自立风琴折角 + 顶部 `3 mm` 热封压边条 + 上缘易撕口微缺口 + 自然充氮微弧腹面」，正面/顶面居中保留防拉伸留白框的 `MAT_AUTO_LABEL` 暖纸贴图区。
2. **`SV_MPROTO_BASE_tin_jar.glb`（升级 `v1.1` · `formFactor: "tin_jar"`）**：增加顶部卷边枪灰金属压盖阶梯环（`#313540 -> #4B4F5A`，严守 `metalRampGuard`）与内凹罐盖细节，无畸变映射 `MAT_AUTO_LABEL`。
3. **`SV_MPROTO_BASE_stick_box.glb`（升级 `v1.1` · `formFactor: "stick_box"`）**：增加微倒角盒体、顶盖开启折痕暗槽与特种棉纸腰封式 `MAT_AUTO_LABEL` 牌位（保证白底方图贴入后呈精致腰封而非满铺拉伸）。
4. **`SV_MPROTO_BASE_craft_box.glb`（升级 `v1.1` · `formFactor: "craft_box"`）**：原浆牛皮器物盒增加半圆指扣开槽与档案规格签位 `MAT_AUTO_LABEL`。
5. **`SV_MPROTO_BASE_flat_case.glb`（升级 `v1.1` · `formFactor: "flat_case"`）**：扁平礼盒增加天地盖套合接缝阶差与居中 `MAT_AUTO_LABEL` 腰封位。
6. **`SV_MPROTO_BASE_tasting_sachet.glb`（新增第 6 基底 · `formFactor: "tasting_sachet"`）**：专为第 6 格 `V1-T3`（`+$0 Privilege` 随箱免费试吃位，默认承载单颗 5.5g `P3-01-TASTE` 抹茶坚果脆）设计的枕式锯齿封边迷你独立小袋（`<= 44×50×11 mm`），与 1–5 格正装形成直觉体量区分。

### 任务组 B：`6` 款主力 Scene 核心器物/锚点「去方盒真立体化」重塑（`sv-model/product/<sku>/`）
将以下 6 款现存 `44 tris` 简盒升级为 `160–480 tris` 的高辨识度微缩工业标本（Specimen Diorama Scale）：
1. **`P4-06`（`SV_MPROTO_P4_06_lod2.glb` · `Scene 01` C 位 & 加站首月主力）**：双层镂空极窄竹木阶梯整理架微缩标本（温润竹木横档 + 哑光枪灰侧支架 + 东莞仓激光暗刻 `SV` 微标位，高 `<= 26.0 mm`）。
2. **`P4-04`（`SV_MPROTO_P4_04_lod2.glb` · `Scene 01` & 加站首月主力）**：迷你手冲计时电子秤（圆角哑光枪灰机身 + 微凸暖墨硅胶隔热称盘垫 + 前缘斜切读数暗窗，AAA / 合规 UN38.3 口径，高 `<= 18.5 mm`）。
3. **`P5-08`（`SV_MPROTO_P5_08_lod2.glb` · `Scene 04` 灵魂锚点 & 加站首月主力）**：跨线同源蒸馏自 MTO `SV_MTO_PROD_P508_v02`——半开陈列式激光刻印木盒底座托载德化窑变茶碗（带茶嘴特征）与竹茶筅轮廓（加州 `Prop 65` 无铅镉口径，总高严控 `<= 26.2 mm` 防穿盖）。
4. **`P5-04`（`SV_MPROTO_P5_04_lod2.glb` · `Scene 04` & 加站首月主力）**：零石棉硅藻土吸水台垫（`R4` 倒角微孔石板 + 表面平行微导流槽 + 原浆纸半束腰封 + 右下角镶嵌拉丝枪灰 48h 激光铭牌，`ISO 17025 NAD`，高 `<= 14.5 mm`）。
5. **`P2-09`（`SV_MPROTO_P2_09_lod2.glb` · `Scene 03` 满箱锚点）**：255ml 轻铁罐黑芝麻/亚麻籽油（圆角扁方金属油罐 + 顶盖卷边压筋 + 偏置防滴漏旋盖油嘴 + 东莞仓英文营养覆标暖纸腰封，高 `<= 25.8 mm`）。
6. **`P5-02R`（`SV_MPROTO_P5_02R_lod2.glb` · `Scene 04` 低温季跨池礼盒）**：48h 激光刻印纯可可脂无乳黑巧木盒（滑盖榫卯木盒微开 25% 露出 `#FBF7F0` 暖纸内格与深棕纯可可脂黑巧方砖，零乳制品，高 `<= 18.0 mm`）。

### 任务组 C：同源 `Cold P2` 无白边 RGBA WebP 俯视静帧卡同步刷新
- 在同源 `4000–4200K` 五面柔光暖棚下离线批渲染 `7` 张 `320×320` RGBA WebP（6 款重塑 Hero + 1 款新 `tasting_sachet` 试吃卡），强制 `borderAlphaMax = 0`、边缘近白像素 `0.0%`、纯黑 `0.00%`、$\Delta E_{2000} \le 2.0$，同步落位仓库与 `web/public/bundle-mproto-cold/`（支撑 Mobile 375px 非焦点槽位静帧托底与 `V-P5` 降级）。

### 任务组 D：Bundle Pool 合规与数据契约同步校准（`CatalogFeedAdapter`）
1. **`/en-ca/` 首月单品级 `edible === false` 双重门控**：更新 `CatalogFeedAdapter.js` 与 `catalog-bundle-seed.v1.json`，在加拿大站首月（`sv_ca_phase1_nonfood_only = true`）不仅屏蔽 `Pool 1–3`，同时在 `Pool 5` 内按 `edible === false` 精准剔除 **`P5-02R`（黑巧木盒）** 与 **`P5-06`（现烘咖啡豆）**，严格锁定 **16 款纯器物/轻定制合规池**。
2. **Pool 2 英文副标题蜂蜜残留词清零**：将种子数据、工作台文案及 i18n 中 Pool 2 副标题残留的 `mess-free squeeze honey` 统一修正为 **`low-GI coconut sugar`**（对齐 `P2-08R`，消除 FDA 36-04 蜂蜜敏感词）。
3. **Schema 与试吃位绑定**：在 `schema.v1.json` 的 `formFactor` 枚举新增 `"tasting_sachet"`，并将第 6 格 `T3-A` 默认试吃项指向 `tasting_sachet` 基底。

---

## 四、 L1 验收标尺与阶段推进路线

- **设计阶段推进路线（`02 v2.0` & `11 v2.0`）**：
  - **L1（本单）**：锁定范围、包络硬尺寸、45 SKU 合规池映射与 `r1` 通过口径；
  - **L2（下一步）**：输出 6 款核心器物剪影重构方案、5+1 基底拓扑细节与 5 组设计层面概念变体取舍（如开盖标本比例、腰封留白比例、材质粗糙度阶差）；
  - **L3 预演 → L4 → `L5@v01`**：交互式三维シルエット/槽位包络预演通过后签发不可变 `L5@v01`，交 Antigravity 在 `1.80% / <= 16 步` Standard 额度内一次施工并通过 Gate A/B/C 与双端 Playwright 实测。
- **绝对禁区重申**：严禁改动 `Child_Tray_B` 母盒本体几何与 `L5@v02` 封存手稿；严禁触碰 `checkout*`、`protected-data.json` 与线上 `workers/`；全仓零 `innerHTML`、零裸 Hex、零写死价格、零 `r2.dev`。
