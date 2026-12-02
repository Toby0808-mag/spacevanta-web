# L4 九维复核与 L5@v01 正式施工对齐稿：`sv-theme/lab-reports-archive`

- **签发日期**：2026-12-02
- **标准交付树路径（`11 §2`）**：
  - L4 归档位：`sv-theme/lab-reports-archive/X/X/L4/对齐事项/L4_九维复核_lab-reports-archive_v01.md`
  - L5 唯一施工依据：`sv-theme/lab-reports-archive/X/X/L5@v01/对齐事项/L5_lab-reports-archive_v01_施工对齐稿.md`
- **对象与精度分级（`17 §1–§2`）**：`KIND: W` ｜ 目标路由 `/{market}/pages/quality-lab-reports`（主导航第 5 独立信任入口）｜ 交付档位 `r1`（静态基线）+ `r2`（`SFX-2` 即时检索过滤与行内双态抽屉展开），全页严守 **`0 WebGL · 0 GLB`**
- **并行施工隔离分支建议**：`ag/theme-lab-reports-v01`
- **治理状态声明（`11 §4`）**：已并入用户核定的两项文案合规修正（源头商提供检测报告口径 + 分支付方式收款主体口径），设计阶段九维复核通过（`DESIGN_L4_AUDIT: PASS`）并签发不可变 `L5@v01`。

---

## 第一部分：L4 九维门禁复核与旧模版四向裁决

### 1.1 九维门禁量化核验表（`D-01 ~ D-09` · 含两项专项文案修正核验）

| 门禁编号 | 核验指标与实算数值 | 结论 |
| :--- | :--- | :--- |
| **D-01 信任、检测来源与收款主体（一票否决）** | ① **严守真实检测来源口径**：全页不提送检场合，**严禁写成“我们送检 / 我们自行检测”**，100% 准确表述为「核验并归档源头合作厂商提供的第三方资质检测报告（CNAS / ISO 17025 / PONY / SGS）」+「空间跨境东莞仓执行批次单证核对、英文/双语合规覆标与 DDP 封箱」；② **支付主体双轨准确披露**：唯一直接运营主体锁定**广东空间跨境电商物流有限公司**（`Space Vanta`），明确标注当前 **Credit / Debit Card（via Stripe）** 由不参与运营的香港实体收款结算，后续开通的其他支付方式直接由**广东空间跨境电商物流有限公司**收款（零 `Sold by`）；③ Worker 缺字段整行 `[hidden]` | **PASS** |
| **D-02 可访问性对比度** | 全页正文、PDF 摘要预览钩子与跨页链接强制采用 `var(--sv-ink)` + 下划线（对比度 $14.66:1 \ge 4.5:1$ AAA）；合格印记采用 `var(--sv-sage-tint)` 配暖墨（$13.89:1$ AAA）；零 `seam` 蓝小字链接 | **PASS** |
| **D-03 DNA 暖冷与低档退场** | 锁定**低档高信任档案态**：金属面积占比 $\alpha = 7.5\% \le 8\%$，视口光晕 $0.6\% \le 1.0\%$，完整视口暖冷比 $W/C = 4.62 \ge 4.57$，食物原袋实拍保持 4000K–4200K 纯暖光零蓝光污染 | **PASS** |
| **D-04 Web Vitals 性能护栏** | 全页 `0 WebGL`；跨模版 `#<sku>` 深链自动展开预锁容器骨架，`CLS = 0.000`；纯 `DOM + textContent` 毫秒级过滤 `INP` $\le 110\text{ms} \le 200\text{ms}$，`LCP` $\le 2.0\text{s} \le 2.5\text{s}$ | **PASS** |
| **D-05 SEO 与结构化数据** | 唯一无笔误 H1 `Quality Archive & Supplier Lab Reports.`；初始 `<head>` 置顶注入三站双向 `hreflang`（`en-US / en-GB / en-CA / x-default`）、自指 Canonical 及真实 `WebPage` + `BreadcrumbList` JSON-LD（零虚假星级、零医疗夸大词） | **PASS** |
| **D-06 移动端拇指承接** | `$375 \times 812$` 视口下量化指标表转为纵向键值卡、双态包装对照转为上下紧凑卡片（`T4-B`），搜索与筛选胶囊高度 $\ge 44\text{px}$，`scrollWidth === 375px` 零横向溢出 | **PASS** |
| **D-07 桌面端核验深度** | `$1440 \times 900$` 视口采用 C-02 行内可展开台账卡，无需跳离页面即可同屏核对量化检出限摘要与「源头原装内袋 vs 东莞仓合规覆标」实拍 | **PASS** |
| **D-08 稳定性与沙盒容错** | 空 Product Handle 沙盒态自动隐藏未传商品页跳转链接，保留 100% 批次检索与报告核验功能；`?sv_motion=off` 与 `r1` 下全部过渡 `0ms` 直切 | **PASS** |
| **D-09 叙事流与纯净度** | 严格遵循 `Trust（M1 品控权责与 DDP 眉栏） -> Motivate（M2 即时检索 + M3 批次报告与覆标台账） -> Remember（M4 套组与自选箱转化桥）`；生产代码零裸色值、零 `innerHTML` 拼接 | **PASS** |

### 1.2 关联旧模版必答四向裁决
- 现网无独立公开质检档案页：裁决为 **全新建立（New）**，统一承接全站主导航第 5 入口、`PDP`、`scene-detail`、`bundle-workspace`（`G-0` 只读条）及 `mto`（`HS_MATERIAL_PROOF`）的报告核验内链。

---

## 第二部分：L5@v01 正式施工对齐稿（不可变唯一施工路线）

### 1. 授权工具与引用资源（`17 §4–§6`）
- **施工与实测允许工具**：`T01`、`T04`、`T05`、`T09`（原生 CSS 过渡白名单，运行时禁外链 CDN）、`T10`（Shopline OS 3.0 主题 Schema）、`T12`。
- **允许引用资源**：`RES-01`、`RES-02`、`RES-03`、`RES-05`、`RES-06`、`RES-08`、`RES-10`。

### 2. Shopline OS 3.0 实机文件落位与并行隔离 `SCOPE`（零改动 `web-paths.json`）
- **模版 JSON**：`web/templates/page.quality-lab-reports.json`
- **同名子目录区块**：
  - `web/sections/sv-lab-archive-hero/sv-lab-archive-hero.html`
  - `web/sections/sv-lab-archive-ledger/sv-lab-archive-ledger.html`
- **模版私有静态资源**：`web/public/sv-lab-archive/sv-lab-archive.css`、`web/public/sv-lab-archive/sv-lab-archive.js`（100% SSR `<template>` 克隆 + `element.textContent`，**严禁 `innerHTML` 拼接**）
- **文案与 Schema 配置（对齐 `10 §4`）**：固定默认英文文案写入区块 Schema（如需同步 `web/i18n/*.{json,schema.json}` 采用独立命名空间 `sv_lab_archive.*`）。

### 3. DNA 令牌清单、强度档与使用白名单（延伸规范 `§4.4` · 严禁写裸色值）
- **锁定强度档**：低档高信任档案态（$\alpha \le 8\%$，视口光晕 $\le 1.0\%$，$W/C \ge 4.57$，纯黑像素占比 $0.00\%$）。
- **语义令牌映射（代码中仅允许引用 `var(--sv-*)`）**：
  - `var(--sv-paper)`：页面大底、台账档案卡主底、搜索输入框底、次按钮底。
  - `var(--sv-paper-subtle)`：粘性检索栏底、展开态指标子卡与双态包装对照底、底部分流横幅底。
  - `var(--sv-ink)`：H1–H3 标题、SKU/批次号、检出限数值，以及**全页所有文字链接（含 PDF 摘要预览、跳往套组链接，强制带 `text-decoration: underline`）**。
  - `var(--sv-ink-muted)`：辅助说明文字与检测指标名。
  - `var(--sv-line)`：档案卡外框与键值行虚线分隔。
  - `var(--sv-gunmetal)` + 反白 `var(--sv-paper)`：仅限激活态标准筛选胶囊与 M4 主导流按钮（控死全页金属 $\le 8\%$）。
  - `var(--sv-seam)`：仅用于 `#<sku>` 深链命中卡片的边框高亮与 `Edge DDP Passport` 左侧 3px 指示细线（严禁作小号正文或链接）。
  - `var(--sv-sage-tint)`：承载源头检测报告已核验归档徽章与 `ND / NAD / Low-GI Pass` 合格状态衬底。

### 4. 核心文案搭配修正规范（强制锁死 · 严禁越界表达）

1. **第三方检测报告来源真实定性（不提检测场合 · 禁写“我方送检/自测”）**：
   - **禁止出现的错误表述**：`Tested by Space Vanta`、`We send every batch to CNAS labs`、`Lab tests conducted at our Dongguan facility` 或任何描述送检过程/送检场合的字眼。
   - **强制采用的标准英文搭配**：
     - **唯一 H1**：`Quality Archive & Supplier Lab Reports.`
     - **M1 副标题**：`We select from vetted partner makers who provide accredited third-party lab reports (CNAS / ISO 17025 / SGS / PONY) for their production batches. Before sealing your parcel at our Dongguan hub, Space Vanta reviews batch documentation on file and applies destination-compliant English or bilingual EN/FR over-labeling.`
     - **三步核验条徽章（替代旧送检表述）**：
       1. `01 Maker-Provided Lab Reports Reviewed on File`（核验归档源头商提供的第三方报告）
       2. `02 Batch Code & Inner Pack Check`（随货批次与原装内袋核对）
       3. `03 Compliant English / EN-FR Over-Label & DDP Seal`（目标国合规覆标与包税封箱）
     - **台账卡报告标签口径**：统一标注为 `Supplier Accredited Report on File: #<report_id>`（严禁标 `Tested by SV`）。

2. **动态数据源、跨页深链与三站门控**：
   - 统一调用 `SpaceVanta.catalog.query({ eligible: 'lab_archive', market, season })`（对接 `CatalogFeedAdapter`，`catalog: DEFERRED`），严禁写死固定商品数组；
   - 支持 URL `#<sku>` 或 `?sku=<id>` 深链进入时自动滚动锚定并在 `CLS = 0.000` 下展开对应档案卡；
   - `/en-ca/` 首月门控（`sv_ca_phase1_nonfood_only`）默认置顶激活 `Pool 4 + Pool 5` 器物与轻定制档案，食饮档案折叠标注 `US/UK Active · CA Opening Next`。

### 5. 软特效开关与绝对禁止项
1. 遵守 `sv_fx_enabled` / `sv_fx_page` / `sv_fx_component` 与 `?sv_motion=off`；关闭时 `0ms` 静态直切。
2. 品牌词（`SpaceVanta / Space Vanta / Bundle / MTO / Scene / Privilege / Season`）全量锁 `translate="no" class="notranslate"`；100% 禁触碰 `checkout*`、`protected-data.json` 与线上生产 D1。