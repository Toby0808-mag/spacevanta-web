# L4 九维复核与 L5@v01 正式施工对齐稿：`sv-theme/mechanism-rules-hub`

- **签发日期**：2026-12-02
- **标准交付树路径（`11 §2`）**：
  - L4 归档位：`sv-theme/mechanism-rules-hub/X/X/L4/对齐事项/L4_九维复核_mechanism-rules-hub_v01.md`
  - L5 唯一施工依据：`sv-theme/mechanism-rules-hub/X/X/L5@v01/对齐事项/L5_mechanism-rules-hub_v01_施工对齐稿.md`
- **对象与精度分级（`17 §1–§2`）**：`KIND: W` ｜ 目标路由 `/{market}/pages/how-routines-work`（挂入页脚二级备查区，统一承接旧三张 `Statement` 的 `301` 重定向）｜ 交付档位 `r1`（静态基线）+ `r2`（`SFX-2` 粘性三锚点章节定位，`ZONE: Z2, INTENSITY: I1`），全页严守 **`0 WebGL · 0 GLB · 0% 光晕`**
- **并行施工隔离分支建议**：`ag/theme-mechanism-hub-v01`
- **治理状态声明（`11 §4`）**：设计阶段九维复核通过（`DESIGN_L4_AUDIT: PASS`）并签发不可变 `L5@v01`。

---

## 第一部分：L4 九维门禁复核与旧模版四向裁决

### 1.1 九维门禁量化核验表（`D-01 ~ D-09`）

| 门禁编号 | 核验指标与实算数值 | 结论 |
| :--- | :--- | :--- |
| **D-01 信任、新规口径与合规披露（一票否决）** | ① 首屏 $\le 3.0\text{s}$ 直露 `5% / 8% / 10% Routine Saving`、折前原价算免邮、`Ship Together` 单箱 DDP 合发与 `MTO` 72h 非必做预审规则；② 历史旧规残留（`3%–7%`、“不合并运费”、`squeeze honey`）计数 $= 0$；③ 源头商第三方报告归档口径、唯一运营主体（广东空间跨境 `91441900MAD1567G0A`）及分支付通道收款口径（Stripe 香港非运营结算 vs 后续支付直归空间跨境，零 `Sold by`）100% 对齐；④ 受保护 Worker 缺字段整行 `[hidden]` | **PASS** |
| **D-02 可访问性对比度** | 全页规则正文与跨页内链强制采用 `var(--sv-ink)` + 下划线（对比度 $14.66:1 \ge 4.5:1$ AAA）；阶梯收益与可批范围采用 `var(--sv-sage-tint)`（$13.89:1$ AAA）；零 `seam` 蓝小字链接 | **PASS** |
| **D-03 DNA 低档文档纪律** | 锁定**低档高可读文档态**：金属面积占比 $\alpha = 5.4\% \le 6\%$，视口光晕 $0.0\%$，完整视口暖冷比 $W/C = 4.82 \ge 4.75$，纯黑像素占比 $0.00\%$ | **PASS** |
| **D-04 Web Vitals 性能护栏** | URL 携带 `#bundle-rules / #consolidation-rules / #mto-rules` 访问时零布局偏移精准锚定，`CLS = 0.000`；`INP` $\le 90\text{ms} \le 200\text{ms}$，`LCP` $\le 1.6\text{s} \le 2.5\text{s}$ | **PASS** |
| **D-05 SEO 与结构化数据** | 唯一无笔误 H1 `How Routines, Bundle Boxes & Custom Studio Work.`；置顶注入三站双向 `hreflang`、自指 Canonical 及真实 `FAQPage` + `BreadcrumbList` JSON-LD | **PASS** |
| **D-06 移动端拇指承接** | `$375 \times 812$` 视口下粘性三锚点胶囊高度 $\ge 44\text{px}$，三大支柱卡片自动单列纵向排布，`scrollWidth === 375px` 零横向溢出 | **PASS** |
| **D-07 桌面端规则扫读效率** | `$1200\text{px}$` 版心采用 C-02 粘性三锚点总览 + 双栏对照卡，1 分钟内厘清三态购买模式与合箱/定制边界 | **PASS** |
| **D-08 稳定性与降级容错** | `shipping-intelligence` 或 `mto-status` 动态字段未返回时整行静默 `[hidden]`，零裸 `{{`；`?sv_motion=off` 与 `r1` 下锚点 `0ms` 即时定位 | **PASS** |
| **D-09 叙事流与纯净度** | 遵循 `Trust -> Motivate -> Remember`，彻底告别生硬法务声明腔；代码零裸色值、零 `innerHTML` 拼接 | **PASS** |

### 1.2 关联旧模版必答四向裁决
- **现网旧版 `Mechanism`、`Bundles Statement`、`MTO Statement` 三张独立页**：统一裁决为 **降级合并收编（Downgrade & Consolidate）**——从顶部一级主导航彻底撤除，内容刷新归口至本页三大固定锚点，正式上线切换时将上述 3 条旧路由配置 `301` 永久重定向至：
  - 旧 `Bundles Statement` $\rightarrow$ `/{market}/pages/how-routines-work#bundle-rules`
  - 旧 `Mechanism` $\rightarrow$ `/{market}/pages/how-routines-work#consolidation-rules`
  - 旧 `MTO Statement` $\rightarrow$ `/{market}/pages/how-routines-work#mto-rules`

---

## 第二部分：L5@v01 正式施工对齐稿（不可变唯一施工路线）

### 1. 授权工具与引用资源（`17 §4–§6`）
- **施工与实测允许工具**：`T01`、`T04`、`T05`、`T09`、`T10`、`T12`。
- **允许引用资源**：`RES-01`、`RES-02`、`RES-03`、`RES-05`、`RES-06`、`RES-10`（`L-A LINKED` 只读连 `shipping-intelligence` 与 `mto-status` 参数字段）。

### 2. Shopline OS 3.0 实机文件落位与并行隔离 `SCOPE`（零改动 `web-paths.json`）
- **模版 JSON**：`web/templates/page.how-routines-work.json`
- **同名子目录区块**：`web/sections/sv-mechanism-rules-hub/sv-mechanism-rules-hub.html`（固定输出 `id="bundle-rules"`、`id="consolidation-rules"`、`id="mto-rules"` 三个语义 `<section>` 锚点以承接 `301` 跳转）
- **模版私有静态资源**：`web/public/sv-mechanism-hub/sv-mechanism-hub.css`、`web/public/sv-mechanism-hub/sv-mechanism-hub.js`（纯 `DOM + textContent`，**零 `innerHTML` 拼接**）。

### 3. DNA 令牌清单、强度档与使用白名单（延伸规范 `§4.4` · 严禁写裸色值）
- **锁定强度档**：低档高可读文档态（$\alpha \le 6\%$，视口光晕 $0\%$，$W/C \ge 4.75$，纯黑像素占比 $0.00\%$）。
- **语义令牌映射（代码中仅允许引用 `var(--sv-*)`）**：
  - `var(--sv-paper)`：页面大底、首屏总览卡底、三大规则支柱外框卡底、锚点未激活胶囊底。
  - `var(--sv-paper-subtle)`：粘性三锚点导航栏底、内部规则对照子卡底。
  - `var(--sv-ink)`：H1–H3 标题、阶梯比例与规则正文，以及**全页所有跨页跳转文字链接（强制带 `text-decoration: underline`）**。
  - `var(--sv-ink-muted)`：辅助说明与 `Declined` 拒批边界克制外框线。
  - `var(--sv-line)`：常规卡片边框与分隔线。
  - `var(--sv-gunmetal)` + 反白 `var(--sv-paper)`：当前激活态锚点胶囊与底部主导流按钮（控死全页金属 $\le 6\%$）。
  - `var(--sv-seam)`：仅用于当前锚定支柱卡左侧 3px 指示细线与动态 DDP 条左脊（禁作小字链接）。
  - `var(--sv-sage-tint)`：承载 `5% / 8% / 10% Routine Saving` 阶梯卡、折前算免邮提示及 `MTO` 可批报价态衬底。

### 4. 三大支柱强制业务口径（严禁回退历史旧文案）
1. **Pillar 01 (`#bundle-rules`)**：明确动态非固定池三态买法（`Scene` 整套购或单件拆买 $\leftrightarrow$ `Bundle` 6 格自选 `crossPoolLimit <= 2`）；锁定 **3 件 `5%` / 4–5 件 `8%`（5 件解锁第 6 格 `+$0 Privilege` 随箱试吃）/ 6 件 `10%` Routine Saving**，免邮门槛按**折前原价小计**计算。
2. **Pillar 02 (`#consolidation-rules`)**：锁定常规池 + Pool 5（48h–7d 轻定制）默认 **`Ship Together` 单箱 DDP 合发**；动态只读展示美/英/加免邮规则占位（缺字段整行 `[hidden]`，零硬编码金额）；说明 5–9 月高温季（`<span translate="no" class="notranslate">Season</span>`）黑巧自动换慢烘腰果（全站零蜂产品/肉蛋乳/无证锂电）及 `/en-ca/` 首月器物门控；同步源头商报告归档与双轨收款主体披露。
3. **Pillar 03 (`#mto-rules`)**：锁定 **「提交 `$0` Custom Studio 请求仅为 72h 工程与关税可行性评估申请 $\neq$ 自动接单或必做承诺」**，对等列明 `Feasible & Quoted`（动态读取 `hold_hours` + 1 次免费微调）、`Adjustment Needed`、`Declined — Cannot Produce ($0)` 三向结局与禁限品类（100% 清退带电小家电及美/加反倾销受限家具）。

### 5. 绝对禁止项
- 全页严禁残留 `3%`、`7%`、`squeeze honey`、`Sold by` 或“我方实验室自测/送检”字样；严禁触碰 `protected-data.json`、`checkout*` 与线上生产 D1；品牌词全量锁 `translate="no" class="notranslate"`。