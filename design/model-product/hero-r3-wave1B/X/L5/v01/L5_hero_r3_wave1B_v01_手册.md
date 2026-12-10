# L5@v01 不可变施工对齐手册 · 空间 1 Wave 1B（模型侧 `M-P`：`hero-r3-wave1B`）

- **文档地位（`11 v2.0` & `RES-06`）**：本手册为空间 1 · Wave 1B 门面重度 `r3` 双商品模型的**唯一不可变施工依据（`L5@v01`）**，签发后永久封存不修改；后续如做参数微调（例如随行杯 **B 方向三维光学内胆水位刻度**）须在本文落地验收后按 `06` 号协议另走 **`V1` 基础变体**。
- **三端权威路径**：
  - Google Drive / 主树：`sv-models/商品模型/hero-r3-wave1B/X/X/L5@v01/正式交付/L5_hero_r3_wave1B_v01_手册.md`
  - GitHub 仓库保护区：`design/model-product/hero-r3-wave1B/X/L5/v01/L5_hero_r3_wave1B_v01_手册.md`
- **协同软特效手册**：`sv-softfx/sfx3-hero-r3/X/X/L5@v01/正式交付/L5_sfx3_hero_r3_v01_手册.md`
- **对象类型与精度档（`17 v1.0 §1–§2`）**：`KIND: M-P` · 最高目标档 **`r3`**（完整实现 `r3 -> r2 -> r1 -> S0 静态冷图海报` 四级降级链）
- **T3 治理修订登记**：全站重度 `r3` 商品模型名额正式由 2 个扩充为 **3 个**（仍锁死每屏 `Hot <= 3`、全站 `<= 4`）；本波次交付前 2 款，第 3 款 `scene_bundle_hero_r3` 仅在驱动层预留槽位接口，不在本单建模。
- **配额与分支规范（`15 v5.0`）**：
  - 建议施工分支：`ag/hero-r3-wave1B-v01`（可与 `SFX-3` 协同落同一分支或拆双 PR 串行过闸；前置须先将本 `L4/L5@v01` 文档由 `design/hero-r3-wave1B-v01-docs` 原字未改合入 `main`）；
  - 配额归属：`ASSET: B-r3` · `CLASS: PRECISION` · 锁死 Standard 单次封顶内直跑（**`<= 1.40%` / `<= 14` 步**，`OVER_STANDARD: 否`，计入 AB 共享周池 30%）；
  - 施工与实测允许工具：`T01, T02, T03, T04, T05, T06, T08, T09, T10, T12`；引用 `RES-01 ~ RES-06, RES-08, RES-09`。

---

## 一、 不可变硬红线（零容忍熔断项）

1. **禁区零触碰**：零触碰 `checkout*`（`Z0`）、`protected-data.json`、线上 `workers/` 源码、历史已封板 `L5` 目录（Bundle `L5@v02`、MTO `L5@v02`、Wave 1A `L5@v01`）。
2. **纯净 `.glb` 边界（`03 v2.0 3-a`）**：两款 `.glb` 仅含水密网格、PBR 材质、本体机械开合动画轨（`clip_lid_peek`、`clip_box_slide`）与空锚点/挂点；**严禁内置灯光、粒子、后处理辉光或硬编码热点文案**。
3. **代码与内容纯净度**：全文与所有改动脚本 `bareHex = 0`（`STRICT_HEX=1`）、`innerHTML = 0`（全走 DOM 安全节点 + `textContent`）、外链 CDN `= 0`、生产代码 `r2.dev = 0`、`Sold by = 0`、`Space Express = 0`、旧蜂蜜词 `= 0`。
4. **`Z1` 成交区硬隔离**：一切价格、库存、规格选择与加购/入盒按钮锁死 **`Z1 -> I0` 零动效**（`transition: none; animation: none;`），点击逻辑 `0ms` 同步触发，且与 `Z3` 动态文案容器保持 **`>= 16 px` 物理间距**（建议锁定 `20 px`）。
5. **首屏 `S0` 零阻塞**：任何宿主挂载点在首屏 `S0` 一律直出同源 4000K 无白边 RGBA WebP 冷图海报（`active3DCanvases === 0`、`glbStageLoaded === false`、`LCP` 增量 `0 ms`），仅在用户进入交互或点击升维时按需加载 `sv-glb-stage.bundle.js`。

---

## 二、 模型一施工规范：`prod_scene_tumbler_v01`（油画保温随行杯 · `P4-01`）

### 2.1 几何、材质与 R2 存储契约
- **R2 双前缀兼容键**：
  - 规范键（登记于 `MODEL_MANIFEST.json`）：`sv-model/product/p4-01/prod_scene_tumbler_v01.glb`
  - 兼容覆盖键（同步上传，防现网断链）：`product/prod_scene_tumbler_v01.glb`
  - 同源冷图海报：`web/public/sv-model/posters/prod_scene_tumbler_v01_s0.webp`（`4000–4200K`、无白边 `borderAlphaMax = 0`、纯黑 `0%`）
- **体积与拓扑指标**：`r_tier: "r3"`、`l5_budget_bytes <= 4,194,304 B`（建议 `<= 2.2 MB`）、水密二流形（`nonManifoldHalfEdges === 0`、`boundaryHalfEdges === 0`）、`bbox.min.y === 0.0000 m`、Khronos `glTF-Validator` `0 Errors / 0 Warnings / 0 Hints`。
- **A 方向光学与外壁铁律**：
  - 表面采用 `1=A` 浮雕油画法线贴图 + 清漆通道（`clearcoat`）以响应外置 `natural-daylight-grazing-4800k.json` 掠射窗光；
  - **杯身外壁严禁绘制任何假印刷刻度线或捏造贴标**（B 方向三维光学内胆水位标尺留待后续 `V1` 变体）。
- **本体机械动画轨**：`clip_lid_peek`（旋盖 `0° -> 18°` 微开合，检视硅胶密封圈，全程零穿模）。

### 2.2 锁定空节点锚点（`hotspot_min: 6`）与特效挂点
- 必填热点空节点：`HS_TUMBLER_01`（内胆口部 · `FDA-21CFR-P401`）、`HS_TUMBLER_02`（浮雕油画笔触肌理）、`HS_TUMBLER_03`（`360°` 防漏旋盖联动 `clip_lid_peek`）、`HS_TUMBLER_04`（`72 mm` 窄底适配 `P4-06` 竹架与杯架）、`HS_TUMBLER_05`（双层真空锁温壁）、`HS_TUMBLER_06`（东莞仓 QC 封印 + 刻名引导 `P5-05`）。
- 必填特效空挂点：`SVFX_tumbler_rim_aura`（杯口金属环有界溢光锚点，仅 `P-A / r3 / Z3` 生效）、`SVFX_stage_pedestal`（底影锚点）。
- 市场准入与生态桥接：`edible: false` -> US / GB / CA（含首月纯器物馆）/ HK 四站全开；`Z1` 按钮 `0ms` 写入 `localStorage['sv_routine_draft_v1']`。

---

## 三、 模型二施工规范：`prod_scene_choco_v01`（巧礼盒 · `P5-02R / P5-02`）

### 3.1 几何、12 独立子网格与 R2 存储契约
- **R2 双前缀兼容键**：
  - 规范键：`sv-model/product/p5-02r/prod_scene_choco_v01.glb`
  - 兼容覆盖键：`product/prod_scene_choco_v01.glb`
  - 同源冷图海报：`web/public/sv-model/posters/prod_scene_choco_v01_s0.webp`（`4000K`、无白边）
- **体积与拓扑指标**：`r_tier: "r3"`、`l5_budget_bytes <= 6,291,456 B`（建议 `<= 3.6 MB`）、水密二流形、`bbox.min.y === 0.0000 m`、Khronos `0 Err / 0 Warn / 0 Hint`。
- **强制 12 独立可寻址子网格（核心校准项）**：
  - 盒内 `3 × 4` 十二宫格巧克力必须拆分为 **12 个独立水密子网格 `mesh_choco_01 .. mesh_choco_12`**，每颗自带底部中心独立 Pivot（`y = 0`），严禁合并为整块静态网格；
  - 配合外置 `SFX-3` 驱动，点选 `HS_CHOCO_01..12` 任一颗时，自动确保滑盖轨 `clip_box_slide` 完全开启后，将该颗子网格平滑升坛居中 + 4000K 纯暖聚光（**`food_zone_blue_bleed === 0.0%`**）+ 盒体与其余 11 颗压暗 `45%` + `Z3` 三拍动态文案独白。

### 3.2 锁定空节点锚点（`hotspot_min: 16`）与四站合规门控
- **第一层（盒内 12 风味）**：`HS_CHOCO_01 .. HS_CHOCO_12` 一对一绑定 `mesh_choco_01 .. mesh_choco_12`；点选单颗后其余 11 枚锚点自动收敛降透（`opacity <= 0.35`）防遮挡。
- **第二层（外盒工艺与合规）**：
  - `HS_CHOCO_13`：榫卯木盒滑盖 `48h` 激光刻印区；
  - `HS_CHOCO_14`：食品接触级原浆暖纸十字隔衬与防潮内封膜；
  - `HS_CHOCO_15`：东莞仓英文 / 英法双语营养成分与过敏原合规覆标（Over-Stickering）；
  - `HS_CHOCO_16`：`CNAS-2026-P502R` 第三方实验室零乳源/重金属/微生物检定锚点（联动只读 `G-0` 播报，`llmCallsCount === 0`）。
- **必填特效空挂点**：`SVFX_choco_wood_seam`（仅限外木盒榫卯外缘，与内部可可砖物理隔离，保证食物区 `0.0%` 蓝光）、`SVFX_stage_pedestal`。
- **四站市场硬门控**：
  - `/en-us/` & `/en-gb/`：映射 `P5-02R` 纯可可脂无乳黑巧木盒；5–9 月高温季自动叠加热敏提示并温和推荐 `P3-06` 低温慢烘腰果；
  - `/en-hk/`：映射 `P5-02` 本地手工风味礼盒；
  - `/en-ca/`（首月）：强制 `Read-Only Craft Archive Mode`，完整保留工艺检视，**100% 隐藏食饮加购与入盒 CTA** 并引导 16 款非食饮器物。

---

## 四、 `MODEL_MANIFEST.json` 登记与 Cloudflare R2 缓存收口规范

1. 在仓库与 R2 双目录 `MODEL_MANIFEST.json` 中更新/登记 `prod_scene_tumbler_v01` 与 `prod_scene_choco_v01` 的精确 `sha256`、`bytes`、`r_tier: "r3"`、`hotspot_min`（`6` / `16`）与 `canonical_key`。
2. 完工上传 R2 后，须同步出具 `R2_PURGE_URLS.txt` 列出覆盖旧键的全部 URL（含 `sv-model/product/...`、`product/...` 及 `MODEL_MANIFEST.json`），供用户在 Cloudflare 控制台执行精确 **Custom Purge**。

---

## 五、 工程终审必测验收单（写入 `verify/ag/VERIFY_hero_r3_wave1B_v01.md`）

施工完成后必须提报以下 10 项实测证据，方予签发工程终态 `L4_RESULT: PASS`：
1. **Gate A**：`scripts/model_gate.py` 全绿（`EXIT=0`），双 `.glb` 体积严守 `<= 4 MB` / `<= 6 MB`，`r_tier === "r3"`。
2. **Gate B**：Khronos `glTF-Validator` `0 Err / 0 Warn / 0 Hint`；两款模型及 12 颗 `mesh_choco_01..12` 均水密二流形，`bbox.min.y === 0.0000 m`。
3. **Gate C**：`three.js GLTFLoader` + `@react-three/fiber` 双引擎实机加载 PASS；`clip_lid_peek`、`clip_box_slide` 及 12 颗单颗升坛 360° 零穿模。
4. **光学与蓝光检测**：随行杯外壁零假刻度；巧礼盒可可区实测 `food_zone_blue_bleed === 0.0%`；`P-A` 有界溢光 `<= 舞台 40%` 且 `<= 视口 20%`。
5. **双冷图海报校验**：2 张 `S0` 4000K RGBA WebP 实测 `borderAlphaMax = 0`、`pureBlackPct = 0.00%`、$\Delta E_{2000} \le 2.0$。
6. **四站与高温季门控**：Playwright 实机验证 `/en-us/`、`/en-gb/`、`/en-hk/`、`/en-ca/`（确认加站食饮 CTA `count === 0`）及 5–9 月热敏提示。
7. **`Z3` 独白与 `Z1` 隔离**：验证正常态三拍独白、`prefers-reduced-motion` / `?sv_motion=off` 下 `0ms` 直出；`Z1` 按钮 `transition = 0s, animation = none` 且与 `Z3` 物理间距 `>= 16 px`。
8. **协同 `SFX-3` 五故障与第 3 槽位**：验证 `F1–F5` 故障注入 `5/5` 静默回退 `r1/S0`（`uncaughtErrors === 0`）及 `ViewportFocusRelay` 预留 `scene_bundle_hero_r3` 槽位（`activeHotCount <= 3`）。
9. **性能与 CWV**：Desktop `1440×900` 与 Mobile `375×812` 实测 `CLS === 0.000`、`scrollWidth === 375`、首屏 `LCP` 增量 `<= 100 ms`、`4x` CPU 节流下 `P-A >= 55 fps`、`P-B >= 45 fps`。
10. **仓内全闸门与配额台账**：`STRICT_HEX=1 check_gates.sh` 全绿；配额据实登记 `quota/LEDGER.md`（`B-r3 <= 1.40%`、`F-softfx <= 1.10%`），零 `_trial/` 残留。
