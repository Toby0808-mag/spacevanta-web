# L4 九维复核与 L5@v01 正式施工对齐稿：`sv-theme/journal-guide-article`

- **签发日期**：2026-12-02
- **标准交付树路径（`11 §2`）**：
  - L4 归档位：`sv-theme/journal-guide-article/X/X/L4/对齐事项/L4_九维复核_journal-guide-article_v01.md`
  - L5 唯一施工依据：`sv-theme/journal-guide-article/X/X/L5@v01/对齐事项/L5_journal-guide-article_v01_施工对齐稿.md`
- **对象与精度分级（`17 §1–§2`）**：`KIND: W` ｜ 目标路由 `/{market}/blogs/guides/*`（参数化文章母模版 `article.guide.json`，保留平台默认 `article.json` 不删）｜ 交付档位 `r1`（静态高可读编辑基线）+ `r2`（`SFX-2` 粘性目录锚点跟随与动态套组草稿写入反馈，`ZONE: Z2/Z3, INTENSITY: I1`），全页严守 **`0 WebGL · 0 GLB · 0% 光晕`**
- **并行施工隔离分支建议**：`ag/theme-guide-article-v01`
- **治理状态声明（`11 §4`）**：设计阶段九维复核通过（`DESIGN_L4_AUDIT: PASS`）并签发不可变 `L5@v01`。

---

## 第一部分：L4 九维门禁复核与旧模版四向裁决

### 1.1 九维门禁量化核验表（`D-01 ~ D-09`）

| 门禁编号 | 核验指标与实算数值 | 结论 |
| :--- | :--- | :--- |
| **D-01 信任、食品客观口径与主体披露（一票否决）** | ① 首屏 $\le 3.0\text{s}$ 直露 `Reviewed Against Supplier Lab Dossiers on File`（归档源头合作商提供的第三方检测报告，零“我方送检/自测”表述）、本币 DDP 含税口径与唯一运营主体（广东空间跨境电商物流有限公司）；② 营养科普严格只列客观成分数值（如膳食纤维克数、源头 PONY 归档报告 $\text{GI} = 28.4$、零蔗糖、以 `P2-08R` 椰花蜜替代蜂产品），**零医疗、治愈或减重违规词**；③ 页脚双轨收款口径与全站一致（零 `Sold by`） | **PASS** |
| **D-02 可访问性对比度** | 正文与全部文内报告/套组参考链接强制采用 `var(--sv-ink)` + 下划线（对比度 $14.66:1 \ge 4.5:1$ AAA）；核验徽章采用 `var(--sv-sage-tint)`（$13.89:1$ AAA）；零 `seam` 蓝正文链接 | **PASS** |
| **D-03 DNA 低档编辑阅读纪律** | 锁定**低档高可读编辑态**：金属面积占比 $\alpha = 6.8\% \le 8\%$，视口光晕 $0.0\%$，完整视口暖冷比 $W/C = 4.76 \ge 4.70$，首图与配图严守 4000K–4200K 暖棚光零蓝光污染 | **PASS** |
| **D-04 Web Vitals 性能护栏** | 首屏 `16:9` 主图强制 `fetchpriority="high"`、禁 `loading="lazy"`、外层锁 `aspect-ratio: 16 / 9`，`CLS = 0.000`；`LCP` $\le 1.9\text{s} \le 2.5\text{s}$，`INP` $\le 110\text{ms} \le 200\text{ms}$ | **PASS** |
| **D-05 SEO 与结构化数据** | 每篇文章唯一无笔误 H1 + 语义化 H2/H3 步骤拆解；`<head>` 置顶注入三站双向 `hreflang`、自指 Canonical 及真实 `Article` + `HowTo`（步骤型指南按需输出）+ `BreadcrumbList` JSON-LD（零虚假星级） | **PASS** |
| **D-06 移动端沉浸阅读** | `$375 \times 812$` 下正文锁 `$16\text{px} / 1.65$` 舒适排版，不插悬浮硬广遮挡阅读，底部承接完整套组卡，`scrollWidth === 375px` 零横向溢出 | **PASS** |
| **D-07 桌面端长尾反哺效率** | C-03 左 8 列 `$68\text{ch}$` 最佳行宽正文配结构化标尺/30s 步骤框 + 右 4 列粘性 TOC 与微套组卡 + 文末全宽转化挂件，一键写草稿反哺 Batch 1 | **PASS** |
| **D-08 动态池与空 Handle 容错** | 文内挂件消费 `CatalogFeedAdapter`（`/en-ca/` 自动切 `Pool 4 + Pool 5` 器物版，高温季自动换耐温坚果）；未传 Article/Product Handle 时展示三篇基准指南安全预览骨架，零 404 | **PASS** |
| **D-09 叙事流与 MTO 非承诺边界** | 遵循 `Trust -> Motivate -> Remember`；空间改造类文章底部大件定制提示明确标注为 **`$0` 72h 工程与关税可行性评估查询，非自动必做承诺** | **PASS** |

### 1.2 关联旧模版必答四向裁决
- **平台默认纯文字文章模版 `article.json`**：裁决为 **保留原模版兼容不删，新建专用增强模版 `article.guide.json`（Iterate / Add Dedicated Template）** 挂载长尾实用指南博客。

---

## 第二部分：L5@v01 正式施工对齐稿（不可变唯一施工路线）

### 1. 授权工具与引用资源（`17 §4–§6`）
- **施工与实测允许工具**：`T01`、`T04`、`T05`、`T09`、`T10`、`T12`。
- **允许引用资源**：`RES-01`、`RES-02`、`RES-03`、`RES-05`、`RES-06`、`RES-10`（复用全局 `CatalogFeedAdapter` 与 `BundleDriver` 草稿总线）。

### 2. Shopline OS 3.0 实机文件落位与并行隔离 `SCOPE`（零改动 `web-paths.json`）
- **模版 JSON**：`web/templates/article.guide.json`
- **同名子目录区块**：
  - `web/sections/sv-guide-article-main/sv-guide-article-main.html`（M1 信任眉栏与 `16:9` 锁比主图 + M2 左 8 列 `$68\text{ch}$` 正文/步骤框 + 右 4 列粘性 TOC 与关联套组速览卡；内置空 Article 时的 3 篇基准预览回退配置）
  - `web/sections/sv-guide-routine-embed/sv-guide-routine-embed.html`（M3 文末全宽动态套组、归档源头报告编号跳转与可选空间 `MTO` 可行性评估注记）
- **模版私有静态资源**：`web/public/sv-guide-article/sv-guide-article.css`、`web/public/sv-guide-article/sv-guide-article.js`（纯 `DOM + textContent` 绑定动态挂件，**零 `innerHTML` 模板拼接**）。

### 3. DNA 令牌清单、强度档与使用白名单（延伸规范 `§4.4` · 严禁写裸色值）
- **锁定强度档**：低档高可读编辑态（$\alpha \le 8\%$，视口光晕 $0\%$，$W/C \ge 4.70$，纯黑像素占比 $0.00\%$）。
- **语义令牌映射（代码中仅允许引用 `var(--sv-*)`）**：
  - `var(--sv-paper)`：文章阅读主底、右侧微套组卡底、空间 MTO 说明内框底。
  - `var(--sv-paper-subtle)`：文内结构化尺寸/30s 冲调步骤框底、右侧 TOC 盒底、文末全宽套组反哺挂件底。
  - `var(--sv-ink)`：H1–H3 标题、`$68\text{ch}$` 正文、目录项，以及**文内全部报告核验与套组参考文字链接（强制带 `text-decoration: underline`）**。
  - `var(--sv-ink-muted)`：阅读时长、图片说明（`figcaption`）与规格注记。
  - `var(--sv-line)`：主图框、步骤框与 TOC 默认左边界线。
  - `var(--sv-gunmetal)` + 反白 `var(--sv-paper)`：仅用于伴读卡与文末挂件的主操作按钮（`I0` 零动效，控死全页金属 $\le 8\%$）。
  - `var(--sv-seam)`：仅用于当前阅读章节 TOC 左侧 2px 激活指示条与 M3 挂件顶部 2px 细线（禁作正文链接）。
  - `var(--sv-sage-tint)`：承载首屏 `Reviewed Against Supplier Lab Dossiers on File` 徽章与归档报告引用签。

### 4. 动态套组反哺契约与内容合规铁律
1. **参数化动态套组挂件（零写死固定池）**：
   - 通过文章 Metafield `custom.linked_scene_id` 或区块 Schema `linked_scene_id` 调用 `SpaceVanta.catalog.query({ eligible: 'scene_hub', sceneContext, market, season })` 动态拉取关联套组单品、本币价与源头报告号；
   - 点击 `Load Draft into 6-Bay Bundle` 或 `Customize in Bundle Box` 时，将当前市场/季节解析后的合规 SKU 列表写入 `localStorage['sv_routine_draft_v1']` 并跳转 `/{market}/pages/bundles`。
2. **三项内容红线强制核查**：
   - **严禁医疗/疾病/减重宣称**：涉及燕麦、低 GI 椰花蜜、茶饮的文章仅陈述客观营养成分表数值与归档第三方报告测试值（如 `GI = 28.4 per ISO 26642`），禁用 `treats / cures / weight-loss miracle` 等词；
   - **严守源头报告口径**：一律写归档源头合作厂商提供的第三方资质检测报告 + 东莞仓覆标，禁写自测或送检场合；
   - **严守 MTO 非承诺口径**：当 `show_mto_alcove_note` 开启时，明确写明提交尺寸为 **`$0` 72h 工程与关税可行性评估查询，非自动接单承诺**。

### 5. 绝对禁止项
- 严禁删改平台原生默认 `web/templates/article.json`；严禁出现 `Sold by`、天然蜂蜜/肉蛋乳/无证锂电淘汰品或写死运费数字；品牌词全量锁 `translate="no" class="notranslate"`；100% 禁触碰 `checkout*`、`protected-data.json` 与线上生产 D1。