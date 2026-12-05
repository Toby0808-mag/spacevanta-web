# L4 九维设计复核与关联旧资产四向裁决单 · 空间 1 Wave 1A（`mproto-wave1`）

- **L4_RESULT: PASS**（设计侧九维复核全绿通过，准予正式签发不可变施工对齐手稿 `L5@v01`；工程施工完成后须凭 `verify/ag/VERIFY_mproto_wave1A_v01.md` 实机十项数据执行交付清场复核）
- **阶段标识**：`L4`（九维门禁 `D-01 ~ D-09` 量化核算 + 关联旧资产四向行政裁决 · 对齐 `01 v3.0 §1`、`02 v2.0 §1`、`DNA 延伸差异化 v1.1 §4-3`）
- **归属节点（三端固定树 `11 v2.0 §2`）**：`sv-models/商品模型/mproto-wave1/X/X/L4/对齐事项/`
- **仓库设计区映射**：`design/model-product/mproto-wave1/X/L4/`
- **复核输入基准**：
  1. `L1_mproto_wave1A_测试任务单_v01.md` & `BUNDLE_POOL_45SKU_WAVE1A_ALIGNMENT.md`
  2. `L2_mproto_wave1A_初稿与五概念变体_v01.md`（优胜锁定 `C-02 · 半剖陈列工业标本流`）& `L2_mproto_wave1A_拓扑UV与令牌规范图谱_v01.md`
  3. `L3_mproto_wave1A_交互预演工作台_v01.html`、`L3_mproto_wave1A_预演说明与r1通过口径_v01.md` & `PRESENT_LOG.md`（用户已确认 `L3 通过`）
- **对象与精度档锁定（`17 v1.0 §1–§2`）**：`KIND: M-P`（协同宿主 `Child_Tray_B` 槽位与全局 `CatalogFeedAdapter`） · 目标交付档位 **`r1`** · `hotspot_min = 0`（槽位级子件复用宿主 `HS_BAY_GRID`）
- **配额与单次封顶核验（`15 v5.0 §6`）**：`ASSET: B-r1` · `CLASS: PRECISION` · 预估包干 **`<= 1.80%`（`7,560,000` token）/ `<= 16` 步** —— 低于 `2.00% / <= 20 步` Standard 封顶线（`OVER_STANDARD: 否`），归入 AB 共享周池（30%）。

---

## 一、 九维门禁（`D-01 ~ D-09`）逐项量化复核表

对照《Space Vanta 建站方向与跑测标尺》及《DNA 延伸差异化 v1.1》，对 Wave 1A 锁定方案 `C-02` 与 `L3` 交互预演实算核验如下（全文 100% 采用语义令牌，零裸色值）：

| 门禁编号 | 核验维度 | 实算量化指标与边界核验结果 | 判定 |
| :---: | :--- | :--- | :---: |
| **D-01** | **信任可见性与主体/市场合规**<br>*(一票否决项)* | ① 宿主首屏 3s 常驻可见 DDP 含税、CNAS / ISO 17025 / Prop 65 质检、本币结算与真人客服入口；② 唯一直接运营方锁定「广东空间跨境电商物流有限公司（统一社会信用代码 `91441900MAD1567G0A`）」，香港实体仅声明 `solely for Stripe payment processing`（零模糊卖方措辞、零禁词冲突）；③ 动态运费/折扣全走 Worker `{{PLACEHOLDER}}`（缺字段整行 `hidden`）；④ `/en-ca/` 首月强制执行 `!item.edible && (pool_4 \|\| pool_5)` 双重布尔交集，精确放行 **`16` 款纯器物/轻定制**（100% 拦截 `P5-02R` 黑巧与 `P5-06` 现烘豆），Pool 2 英文副标题敏感蜂蜜残留词清零（统一替换为 `low-GI coconut sugar`）。 | **PASS** |
| **D-02** | **可访问性与光学对比度**<br>*(WCAG AA/AAA)* | ① 主文本 `var(--sv-ink)` 对 `var(--sv-paper)` 实算对比度 **`14.66:1`**（AAA），对次底 `var(--sv-paper-subtle)` 为 **`13.66:1`**（AAA）；② 次要信息灰对主/次底分别为 **`5.08:1` / `4.74:1`**（`>= 4.5:1` AA）；③ 枪灰金属底反白 `var(--sv-paper)` 对 `var(--sv-gunmetal)` 对比度 **`11.47:1`**；④ 质检合格印记底色 `var(--sv-sage-tint)` 对 `var(--sv-ink)` 对比度 **`13.89:1`**（AAA）；⑤ 普通小字超链接强制 `var(--sv-ink) + 下划线`（严禁将 `var(--sv-seam)` 用于小字正文）；⑥ `prefers-reduced-motion: reduce` 与 `?sv_motion=off` 下所有开合与入槽反馈 `0ms` 瞬时直切终态。 | **PASS** |
| **D-03** | **DNA 强度、色相带与暖冷比**<br>*(零蓝光污染)* | ① 全量令牌严守 E0 色相带（暖纸 `34°–44°`、暖墨 `24°–34°`、金属 `216°–225°`、接缝 `216°–221°`）；② 宿主托盘维持中档 `bundle_mto`（外框金属 $lpha = 15\% \le 35\%$、接缝 $eta = 0.40$、视口光晕 `<= 2.0%`）；③ 槽位内 `C-02` 子件暖相材质（特种棉纸、原竹、桐木、德化暖白釉、硅藻土暖石、深焙可可棕）占比 **`88.5%–96.0%`**，功能性冷金属件（侧架/秤壳/微铭牌/油罐卷边/压盖环）单格占比 **`<= 11.5%`**，子件内蓝色光晕 **`0.0%`**，严守 `metalRampGuard`（`var(--sv-silver)` 仅居金属渐变末段 `18%`）；④ 装满 6 格后完整舞台实算暖冷比 **`W/C = 3.18 >= 1.60`**，4000–4200K 五面柔光暖棚下食物区零蓝光污染，`pureBlackPct === 0.00%`。 | **PASS** |
| **D-04** | **Core Web Vitals 性能红线** | ① 首屏 `S0` 严守 `0 WebGL / 0 GLB`（`LCP <= 2.5s`，本单增量 `0ms`）；② `5+1` 通用基底单文件锁死 `l5_budget_bytes <= 8,192 B`（`64–96 tris`），`6` 款重塑 Hero 单文件锁死 `l5_budget_bytes <= 32,768 B`（`188–384 tris`）；③ 槽位点选切换 `INP <= 200ms`、舞台容器锁死宽高比 `CLS = 0.000`（上限 `<= 0.01`）、主线程单长任务 `<= 50ms`。 | **PASS** |
| **D-05** | **多市场路由与品牌词锁死** | ① 全流内容与多语言 Schema 对齐 English（默认市场 `hk`），严格由 URL 前缀 `/{market}/` 与 `sv_ship_to` 驱动，零 IP 强跳、零 `Accept-Language` 猜市场；② 引用 `RES-02`（`design/BRAND_TERMS.json`），所有对外品牌与核心机制词（`SpaceVanta`、`Space Vanta`、`Bundle`、`MTO`、`Scene`）100% 包裹 `translate="no" class="notranslate"`。 | **PASS** |
| **D-06** | **Mobile `375px` 零溢出与触感** | ① `375×812` 视口下 `scrollWidth === 375px` 零横向滚动；② 移动端自动启用 `T2-B` 暖纸烘焙接触底影（`shadowMap = false`），焦点槽渲染实时立体 `.glb`，非焦点槽支持无缝托底 `320×320` `Cold P2` 俯视 RGBA WebP；③ 槽位碰触区投影 `>= 44×44px`，`T4-B` 纵向抽屉完整展示 DDP 与覆标信息绝不折叠。 | **PASS** |
| **D-07** | **Desktop `1440px` 全语义深质检** | ① `1440×900` 视口下 6 格全开 `C-02` 立体标本 + `T2-A`（`512px` PCF 软阴影）；② 点击任一槽位以 `CLS = 0` 原地联动 `T4-A` 左右双栏「源头工坊原袋 vs 东莞仓英文/英法双语合规覆标」对照抽屉与 `G-0` 只读质检编号条（`llmCallsCount === 0`）。 | **PASS** |
| **D-08** | **3000ms 超时降级与零穿模** | ① 全员 `bbox.min.y === 0.0000 m`，正装高度 `13.6–25.8 mm <= 26.5 mm`（距 `28.5 mm` 闭合内盖保留 `+2.7 ~ +14.9 mm` 净余量），第 6 格 `tasting_sachet` 高度 `9.8 mm <= 11.0 mm`，`0°` 闭盖与 `144` 帧环绕 `0` 穿模；② 遭遇 `404 / 503 / 损坏 / >3000ms` 硬超时 100% 静默回退 `Cold P2` WebP / `T1-A` 海报；贴图 404 回退暖纸浅压印铭牌；空 Shopline Handle 仅置灰结账 CTA（零 404 / 零抛错）。 | **PASS** |
| **D-09** | **叙事流铁律与代码纯净度** | ① 严守 `Trust -> Motivate -> Remember` 叙事顺序；② 区域强度归属明确：槽位展示属 `Z3/Z4`（复用宿主既有特效，本单零新增 `SFX` ID），成交按钮与价格折扣属 **`Z1 / I0`（100% 零动效）**；③ 零倒计时、零虚假稀缺、零人物吉祥物；全套设计稿与生产交付强制 `bareHex = 0`、`innerHTML = 0`、`r2.dev = 0`。 | **PASS** |

---

## 二、 关联旧资产四向去留行政裁决（`Retain / Iterate / Downgrade / Retire`）

| 关联存量资产 / 逻辑 | 四向行政裁决 | 工程处置动作与不断链保护规则 |
| :--- | :---: | :--- |
| **`SV_MPROTO_BASE_{pouch,tin_jar,stick_box,craft_box,flat_case}.glb`**<br>*(序列 B `v1.0` 平板参数化基底)* | **迭代改造<br>(Iterate → `v1.1`)** | 原路径覆盖升级风琴折角、金属卷边环、开启暗槽及居中防拉伸腰封 `MAT_AUTO_LABEL` UV，同步刷新 `MODEL_MANIFEST.json` 与 `SHA256SUMS.txt`，R2 键名保持兼容零断链。 |
| **`SV_MPROTO_{P4_06,P4_04,P5_08,P5_04,P2_09,P5_02R}_lod2.glb`**<br>*(现存 `44 tris` 伪方盒 Hero)* | **迭代改造<br>(Iterate → `C-02` 立体标本)** | 淘汰原 `44 tris` 立方体简盒，升级为 `188–384 tris` 水密半剖工业标本，同步重烘同源 4000–4200K `Cold P2` 俯视 RGBA WebP 并更新清单哈希。 |
| **其余 `24` 款已过闸 Hero `M-Proto`**<br>*(`SV_MPROTO_P1_01..P5_05` 等)* | **继续沿用<br>(Retain)** | 保持字节级不可变（其中已具备 `140–192 tris` 立体轮廓的杯具/手摇磨/白噪音灯原样保留，平面软袋已由基底与既有卡承接）。 |
| **宿主 `Child_Tray_B` 母盒（`L3r2-B / L5@v02`）** | **继续沿用<br>(Retain)** | 母盒 `.glb` 本体与不可变 `L5@v01 / L5@v02` 封存手稿绝对零触碰；仅在 `sv-glb-stage` 注册新增第 6 基底 `"tasting_sachet"` 映射。 |
| **Pool 2 旧副标题蜂蜜表述 & `/en-ca/` 粗粒度池放行** | **淘汰废弃<br>(Retire & Replace)** | 全仓清零敏感蜂蜜词改为 `low-GI coconut sugar`；`/en-ca/` 首月切换为单品级 `!item.edible && (pool_4 \|\| pool_5)` 精确 16 款过滤。 |

---

## 三、 签发结论与工程准入条件

经九维量化复核，空间 1 · Wave 1A（`mproto-wave1`）全部指标满足绿灯放行线，正式裁定 **`L4_RESULT: PASS`**，同步签发不可变 **`L5_mproto_wave1A_v01_手册.md`（`L5@v01`）**。
- **工程开跑前置**：先以独立 `design/mproto-wave1A-v01-docs` 分支将本包 `L1 ~ L5@v01` 设计受保护文档原字未改合入 `main`（并同步 Google Drive）；用户下达「批准施工」后，Antigravity 在 `ag/mproto-wave1A-v01` 分支按 Standard 封顶内（`<= 1.80% / <= 16 步`）执行施工，完工提交 `verify/ag/VERIFY_mproto_wave1A_v01.md` 经核验无误后清场签发 `FINAL.md`。
