# L5 正式施工对齐手册：global-collection（B 代 · v02 · 不可变）

- **唯一路线标识**：`sv-theme/global-collection/B/X/L5@v02/正式交付/L5_global-collection_B_v02_手册.md`
- **对象与精度档（17 §1–§2）**：`KIND: W` · 交付 `r1`（SSR 白名单顶层集合轨 + 原生 `?page=N` 分页）+ `r2`（`SFX-2` 忌口/履约胶囊快筛，零 3D）
- **变体策略（01 §3 & 06 §3-7）**：正式交付前默认跑 1 轮受控 `V1` 变体
- **并行施工通道**：`Track 4`（可与全局底座、Cart、PDP 同步并行开工）
- **前置封存声明**：`sv-theme/global-collection/X/X/L5@v01` 永久保留不可修改；旧静态 `product-collection-scene-showcase` 已裁定淘汰废弃（`Retire`），严禁触碰或混用。

---

## 一、 强制施工范围与业务门控契约

1. **低档高可读集合标尺与食饮季节硬隔离（D-02 / D-03 / D-06）**
   - 金属面积 **$\alpha \le 8\%$**，视口光晕 $\le 0.8\%$，暖冷比 **$W/C \ge 4.80$**。
   - Desktop `1440px` 4 列网格 / Mobile `375px` 2 列紧凑网格（`scrollWidth === clientWidth` 零横向溢出，触控按钮 `min-height: 44px`）。
   - 食饮池卡片 100% 锁定 `PC-1` 纯暖纸标准态（严禁任何季节色边线或角标侵入食物卡片）；仅非食品家居器物卡在季节审阅开启时允许顶边线性微强调（`PC-2`）。

2. **双轨顶部筛选导航 + 加拿大 `/en-ca/` 首月强制门控（D-01）**
   - **第一轨（`A5` 顶层白名单 4 集合轨 · 防 Shopline 单层集合混乱）**：仅渲染 Schema 显式白名单配置的 4 个顶层入口：`All Curated` · `Coffee, Tea & Breakfast` (Pool 1+2) · `Clean Snacks` (Pool 3) · `Compact Home & Custom` (Pool 4+5)。
   - **`/en-ca/` 首月非食饮强制隔离门控**：当检测到当前路由前缀为 `/en-ca/` 且全局开关 `sv_ca_phase1_nonfood_only == true` 时，自动隐藏前两个食饮集合 Tab 及忌口胶囊，并在商品循环层拦截全部带食饮标签（`pool-1 / pool-2 / pool-3 / food`）的商品卡，仅渲染合规的 Pool 4 + Pool 5 家居与轻定制器物，顶部温和展示 `Canada Phase-1 Compact Home & 48h Studio Edition` 说明横幅。
   - **第二轨（洁净标签 + 空间尺寸 + `SV-TagCard` 履约态快筛胶囊）**：支持零延迟筛选 `All` · `Regular Stock` · `MTO · 48h Laser/Cut` · `Nut-Free` · `Caffeine-Free` · `0g Added Sugar` · `100% Plant-Based` · `Fits 30cm Counter`（同步写入 URL query 参数支持分享）。
   - **前端脏数据合规守卫**：内置黑名单标签拦截器（若后台误挂载含 `honey / meat / dairy-short-life / uncertified-lithium` 风险 tag 的测试品，前端静默过滤不予曝光）。

3. **标准商品卡（`snippets/sv-product-card.html`）挂载 `SV-TagCard` 与防漏刻护栏**
   - **图面 100% 无遮挡**：`1:1` 宽高比锁死展示 4100K 暖光主图；**全局组件 `SV-TagCard`（简版 `22px`）固定置于图片正下方第 1 信息行**（一眼识别 `[ Regular · Ready ]`、`[ MTO · 48h–7d ]`、`[ Air DDP ]`），保证全排卡片标题与按钮基线完全水平对齐（`CLS = 0`）。
   - **SKU 私有证书副标守卫**：仅当该单品自身 `product.metafields.sv_qa.cert_id` 非空时，副标允许追加 `· Lab Report`；无私有证书的单品严禁显示该字样。
   - **差异化主操作按钮（`OQ-COL-2`）**：`Regular` 商品渲染 `+ Quick Add`（直连 `SVCart.add`）；`MTO (Pool 5)` 含刻字/裁切商品渲染 `Customize · 48h →`（跳 PDP 或呼出 `OV-1A` 轻量刻字框，严禁直接裸加无字素品）。
   - **凑箱导流暖纸带**：网格首排下嵌入单行 `--sv-paper-subtle` 引导条（引导选满 3 件去 `/bundles` 享 `5%–10%` 合箱回报，全程零 `Space Express` 字样）。
   - **空 Handle 沙盒容错**：未正式上传 `collection / product` handle 时，支持编辑器预览态安全回退合规演示卡，点击模拟入车不发无效网络请求（零 `404/501`）。

---

## 二、 连接登记与禁止项红线

- **L-B `DEFERRED`**：`catalog` Worker 开放前维持前端标准属性/Tag 驱动（`def-col-wk-catalog-01`），后续无缝衔接 `CatalogFeedAdapter`。
- **授权工具**：`T01, T04, T05, T09, T10, T12`；**禁止项**：严禁维护旧 `scene-showcase`、严禁在 `/en-ca/` 首月暴露任何食饮卡、严禁跨商品共用 `Lab Report` 标、严禁触碰 `Checkout`、严禁裸 Hex 与小字蓝链。