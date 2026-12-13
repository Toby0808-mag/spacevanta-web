# L3 交互预演说明与 `r1` 实测通过口径核验单 · 空间 1 Wave 1A

- **阶段标识**：`L3`（前半：可操作交互预演工作台 `T11` · 后半：`r1` 呈现精度档量化通过口径定义 · 对齐 `01 v3.0 §1`、`02 v2.0 §1`、`17 v1.0 §2 r-1`）
- **归属节点（三端固定树 `11 v2.0 §2`）**：`sv-models/商品模型/mproto-wave1/X/X/L3/对齐事项/`
- **仓库设计区映射**：`design/model-product/mproto-wave1/X/L3/`
- **绑定预演工件**：`L3_mproto_wave1A_交互预演工作台_v01.html`（离线自包含、零外链 CDN、零 `innerHTML`、零裸色值、零硬编码交易金额）
- **锁定设计基线**：`C-02 · 半剖陈列工业标本流（Specimen Diorama Scale）` · 目标精度档 **`r1`**（基线几何细节与剪影辨识度达标；单子件 `hotspot_min = 0`；降级链：`r1` 自包含 `.glb` → 同源离线无白边 `Cold P2` RGBA WebP 俯视静帧卡）
- **配额护栏重申（`15 v5.0 §6`）**：`ASSET: B-r1` · `CLASS: PRECISION` · 锁定 `<= 1.80%`（`7,560,000` token）/ `<= 16` 步（Standard 单次封顶内，`OVER_STANDARD: 否`）

---

## 一、 可操作交互预演工作台（`.html`）五项必验操作指南

打开同目录 `L3_mproto_wave1A_交互预演工作台_v01.html`，无需联网或启动本地打包器，即可逐项操作核验协议要求的全部动态状态与边界门控：

1. **360° 微俯标本剪影与槽位点按瞬吸（`T1-A / S3` 视角）**：
   - 在舞台画布横向拖拽可 `360°` 旋转宿主 `Child_Tray_B` 6 格托盘；点击下方 `01 ~ 06` 槽位标签或点选候选 SKU 胶囊，可即时将 `6` 款真立体核心器物（`P4-06` 双层竹架、`P4-04` 数显秤、`P5-08` 抹茶碗竹筅木盒、`P5-04` 导流槽硅藻土垫、`P2-09` 偏置油嘴铁罐、`P5-02R` 25% 微滑盖无乳黑巧木盒）及 `Auto Base v1.1` 动态基底装入任意槽位，右侧面板实时同步三视图包络尺寸、`T4-A/B` 双态覆标对照卡与 `G-0` 只读质检编号（`llmCallsCount: 0`）。
2. **`0°` 侧向 X-Ray 闭盖防穿模剖面标尺（开关 #2 + 滑块 #3）**：
   - 将视角切至 `0° Side X-Ray Clearance Gauge`，并拖动 `Lid Angle (72° <-> 0°)` 滑块或点击 `Add This Bundle`：直观核验全部 6 格标本紧贴 `bbox.min.y === 0.0000 m` 托盘底面，最高件 `P5-08`（`25.8 mm`）与 `P4-06`（`25.6 mm`）均严格压在 `26.5 mm` 蓝色虚线安全天花板之下，距 `28.5 mm` 闭合内盖保留 `+2.7 mm ~ +18.7 mm` 物理净余量，零穿底、零穿盖。
3. **`/en-ca/` 加拿大首月 16 款纯器物单品级门控核验（开关 #1）**：
   - 将路由市场切至 `/en-ca/`：顶栏计数器立即从 `45 SKUs` 收敛为 **`16 Non-Food SKUs`**，候选胶囊自动拦截全部 `Pool 1–3` 食饮及 `Pool 5` 内的 **`P5-02R`（无乳黑巧木盒，`edible: true`）** 与 **`P5-06`（现烘豆，`edible: true`）**，同时第 6 格自动撤下食饮试吃包 `P3-01-TASTE`。
4. **外部白底图腰封防畸变盲插与三类异常降级（开关 #4）**：
   - 切换 `Blind-Plug White Square Photo` 验证 `MAT_AUTO_LABEL` 居中特种棉纸腰封留白保护（白底方图不拉满整个立袋/圆罐，封口折痕与金属压盖环完整保留）；
   - 切换 `Texture 404` 验证暖纸压印品名铭牌兜底（零黑块）；
   - 切换 `>3000ms Timeout` 验证静默回退 `Cold P2` 俯视静帧卡；
   - 切换 `Empty Shopline Handle` 验证 3D 与覆标抽屉照常可用、仅结账按钮安全置灰；切换 `Worker Empty Threshold` 验证顶栏门槛字段整项隐藏（零残缺分隔符）。
5. **季节皮肤、5–9 月热敏换品与减动效 `0ms` 熔断（开关 #5）**：
   - 切换 `May-Sep Warm Season` 验证 `P3-03` 自动映射为 `P3-06` 低温慢烘腰果；切换 `?sv_season=off` 验证接缝回归枪灰本色完整可用；切换 `?sv_motion=off` 后点击 `Add This Bundle` 验证 `0ms` 瞬时合盖定格、Z1 按钮全程零动效。

---

## 二、 Wave 1A（`KIND: M-P` · `r1` 基线）逐项量化通过口径表（对齐规则 `r-1`）

依据 `17_分级与资源工具协议_v1.0.md §2` 规则 `r-1`（每个 `r` 档须有可验证的 `✓ / ✗` 量化通过口径，禁止主观描述），锁定本波次施工实测与 `L4` 终审的 10 项硬门槛：

| 序号 | 核验项（关联门禁 / 工具） | `r1` 基线硬性量化通过标准 | L3 预演核验 | 施工实测必交证据（`VERIFY_*.md`） |
| :---: | :--- | :--- | :---: | :--- |
| **01** | **正装包络与试吃包络硬上限**<br>(`D-05` · `T06`) | 5 套升级正装基底 + 6 款重塑 Hero 外包络 `<= 76.0 × 82.0 × 26.5 mm`；新增 `SV_MPROTO_BASE_tasting_sachet.glb` 外包络 `<= 44.0 × 50.0 × 11.0 mm`；全员 `bbox.min.y === 0.0000 m`。 | ✓ | 12 个 `.glb` 逐件三轴包围盒 JSON 与 `0°` 闭盖 `144` 帧环绕 `0` 穿模审计。 |
| **02** | **面数与单文件字节硬预算**<br>(`12 §2` · `T01 / T08`) | `5+1` 通用基底：`48–120 tris`、`l5_budget_bytes <= 8,192 B`；`6` 款重塑 Hero：`160–480 tris`（彻底淘汰原 `44 tris` 伪方盒）、`l5_budget_bytes <= 32,768 B`。 | ✓ | `MODEL_MANIFEST.json` 写入 `l5_budget_bytes` 并通过 `scripts/model_gate.py`（`EXIT=0`）。 |
| **03** | **水密二流形与 Khronos 零告警**<br>(`12 §2-B` · `T03 / T06`) | 全量 `12/12` `.glb` 自包含无外链，`nonManifoldHalfEdges === 0`、`boundaryHalfEdges === 0`，官方 Khronos `glTF-Validator` 返回 `0 Errors / 0 Warnings / 0 Hints`。 | ✓ | `glTF-Validator` 原始报告与流形拓扑统计表。 |
| **04** | **双引擎加载与 4 类超时降级**<br>(`12 §2-C` · `T02 / T04`) | `three.js GLTFLoader` + React 18 `@react-three/fiber / drei useGLTF` 实机加载 `12/12` 全绿；`404 / 503 / 损坏 / >3000ms` 100% 静默回退 `Cold P2` WebP / `T1-A` 海报。 | ✓ | Headless Chromium 双引擎加载与故障回退耗时记录。 |
| **05** | **`MAT_AUTO_LABEL` 腰封防畸变 UV**<br>(`PATCH` · `T04`) | `5+1` 基底均具备独立材质槽 `MAT_AUTO_LABEL`（居中腰封/圆标安全框）；盲插正方形白底图不遮盖热封锯齿边/金属卷边环；贴图 404 自动回退暖纸压印品名铭牌。 | ✓ | 动态盲插正方形白底图与贴图 404 回退实机断言记录。 |
| **06** | **同源 `Cold P2` 俯视静帧卡（7 张）**<br>(`D-03 / D-06` · `T08`) | 6 款重塑 Hero + 1 款新 `tasting_sachet` 产出 `320×320` 4000–4200K RGBA WebP：`borderAlphaMax === 0`、边缘白晕 `0.0%`、纯黑 `0.00%`、$\Delta E_{2000} \le 2.0$。 | ✓ | 7 张 WebP 像素级色差、Alpha 边框与纯黑占比检测 JSON。 |
| **07** | **DNA 暖冷比与零裸色值纪律**<br>(`D-02 / D-03` · `RES-01 / T09`) | 子件暖相材质面积 `>= 88.5%`、子件内蓝色光晕 `0.0%`、金属件守 `metalRampGuard`；整盘暖冷比 $W/C \ge 2.51$；全仓新增/修改文件 `STRICT_HEX=1` 裸色值 `= 0`。 | ✓ | `STRICT_HEX=1 scripts/check_gates.sh` 通过日志与暖冷像素比核算。 |
| **08** | **`/en-ca/` 首月 16 款非食饮严筛**<br>(`D-01 / 10` · `T04`) | `CatalogFeedAdapter` 对 `market === 'ca'` 强制执行 `!item.edible && (pool_4 || pool_5)`，精确返回 `16` 款纯器物（100% 拦截 `P5-02R` 黑巧与 `P5-06` 咖啡豆），第 6 格不派食饮试吃包。 | ✓ | `/en-ca/pages/bundles` 实机查询断言 JSON（返回 SKU 列表精确 = 16 款）。 |
| **09** | **Pool 2 蜂蜜残留词清零**<br>(`SV-SPEC-04` · `T09`) | `catalog-bundle-seed.v1.json`、工作台模板及全语种 `i18n` 中 `squeeze honey` 命中数 `=== 0`，统一替换为 `low-GI coconut sugar`。 | ✓ | 全仓关键词扫描审计结果（`squeezeHoneyHits = 0`）。 |
| **10** | **双端性能与成交禁区护栏**<br>(`D-04 / D-06 / SFX-2` · `T04 / T05`) | Desktop `1440×900` & Mobile `375×812` `scrollWidth === 375px`、`CLS <= 0.01`、Tap-to-Snap `INP <= 200ms`；`Z1` 成交按钮 `0` 动效；`Checkout`、`protected-data.json` 与线上 `workers/` 零改动。 | ✓ | Playwright 双视口实测报告与 `git diff` 边界审计。 |
