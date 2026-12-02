# L4 九维复核与 L5@v01 正式施工对齐稿：`sv-theme/ddp-shipping-guarantee`

- **签发日期**：2026-12-02
- **标准交付树路径（`11 §2`）**：
  - L4 归档位：`sv-theme/ddp-shipping-guarantee/X/X/L4/对齐事项/L4_九维复核_ddp-shipping-guarantee_v01.md`
  - L5 唯一施工依据：`sv-theme/ddp-shipping-guarantee/X/X/L5@v01/对齐事项/L5_ddp-shipping-guarantee_v01_施工对齐稿.md`
- **对象与精度分级（`17 §1–§2`）**：`KIND: W` ｜ 目标路由 `/{market}/pages/shipping-ddp-guarantee` ｜ 交付档位 `r1`（静态基线）+ `r2`（`SFX-2` 美/英/加市场视角切换 Tab），全页锁定 **`0 WebGL · 0 GLB · 0% 光晕`**
- **并行施工隔离分支建议**：`ag/theme-ddp-guarantee-v01`
- **治理状态声明（`11 §4`）**：已并入用户核定的「分支付通道收款主体」与「源头商检测单证核验（不提送检场合/不写自测）」口径，设计阶段九维复核通过（`DESIGN_L4_AUDIT: PASS`）并签发不可变 `L5@v01`。

---

## 第一部分：L4 九维门禁复核与旧模版四向裁决

### 1.1 九维门禁量化核验表（`D-01 ~ D-09`）

| 门禁编号 | 核验指标与实算数值 | 结论 |
| :--- | :--- | :--- |
| **D-01 信任、受保护数据与合规口径（一票否决）** | ① 首屏 $\le 3.0\text{s}$ 直露 DDP 预付关税零门口账单、免退货直赔承诺、本币结算与唯一运营履约主体（广东空间跨境电商物流有限公司）；② `L-A LINKED` 只读消费 `workers/shipping-intelligence`（零硬编码死金额，缺字段整行 `[hidden]`，零裸 `{{`）；③ 查验理赔与报关说明严格写为核对东莞仓装箱记录与源头商随批单证（零“我方实验室送检”误导），收款主体口径与法律披露页 100% 对齐 | **PASS** |
| **D-02 可访问性对比度** | 全部费率说明、跨页链接强制采用 `var(--sv-ink)`（链接必带下划线，对比度 $14.66:1 \ge 4.5:1$ AAA）；免退直赔背景采用 `var(--sv-sage-tint)`（$13.89:1$ AAA） | **PASS** |
| **D-03 DNA 低档可读纪律** | 金属面积占比 $\alpha = 4.6\% \le 5\%$，视口光晕 $0.0\%$，完整视口暖冷比 $W/C = 4.88 \ge 4.80$，纯黑像素 $0.00\%$ | **PASS** |
| **D-04 Web Vitals 性能护栏** | 市场 Tab 切换预锁容器高度，`CLS = 0.000`；`INP` $\le 100\text{ms} \le 200\text{ms}$，`LCP` $\le 1.8\text{s} \le 2.5\text{s}$ | **PASS** |
| **D-05 SEO 与结构化数据** | 唯一 H1 `Duties-Paid Delivery & Hassle-Free Guarantee.`；置顶注入三站双向 `hreflang`、自指 Canonical 及真实 `FAQPage` + `BreadcrumbList` JSON-LD | **PASS** |
| **D-06 移动端拇指承接** | `$375 \times 812$` 下按当前国家单卡聚焦展示（彻底规避宽表横向滚动），切换胶囊高度 $\ge 44\text{px}$，`scrollWidth === 375px` | **PASS** |
| **D-07 桌面端三轨规则清晰度** | C-02 清晰并列常态套组（折前原价计免邮）、`Pool 5` 48h 轻定制（`Ship Together` 单箱合发）与大件 `MTO`（`$0` 提交 72h 可行性预审 $\neq$ 自动必做承诺） | **PASS** |
| **D-08 稳定性与手工条款保护** | `shipping-intelligence` 超时或字段为空时优雅回退至定性 DDP 承诺而不报错；`10 §4` 手工法律条款富文本槽禁机器翻译 | **PASS** |
| **D-09 叙事流与纯净度** | 遵循 `Trust -> Motivate -> Remember`；零触碰 `protected-data.json` 与 `Checkout`；零裸色值、零 `innerHTML` 拼接 | **PASS** |

### 1.2 关联旧模版必答四向裁决
- **现网零散运费提示块**：裁决为 **收编统一（Consolidate）** 至本规范化框架页，供全站 `Edge DDP Passport`、Cart 页运费提示与页脚统一内链指向。

---

## 第二部分：L5@v01 正式施工对齐稿（不可变唯一施工路线）

### 1. 授权工具与引用资源（`17 §4–§6`）
- **施工与实测允许工具**：`T01`、`T04`、`T05`、`T09`、`T10`、`T12`。
- **允许引用资源**：`RES-01`、`RES-02`、`RES-03`、`RES-05`、`RES-06`、`RES-10`（`L-A LINKED` 只读连 `workers/shipping-intelligence`）。

### 2. Shopline OS 3.0 实机文件落位与并行隔离 `SCOPE`（零改动 `web-paths.json`）
- **模版 JSON**：`web/templates/page.shipping-ddp-guarantee.json`
- **同名子目录区块**：
  - `web/sections/sv-ddp-policy-matrix/sv-ddp-policy-matrix.html`（M1 首屏承诺 + M2 美/英/加动态只读矩阵 + M3 三轨合发/分流规则）
  - `web/sections/sv-hasslefree-guarantee/sv-hasslefree-guarantee.html`（M4 三步食饮免退回直赔 + `10 §4` 手工法定 Shipping/Refund 条款槽）
- **模版私有静态资源**：`web/public/sv-ddp-guarantee/sv-ddp-guarantee.css`、`web/public/sv-ddp-guarantee/sv-ddp-guarantee.js`（纯 `DOM + textContent`，**零 `innerHTML` 拼接**）。

### 3. DNA 令牌清单、强度档与使用白名单（延伸规范 `§4.4` · 严禁写裸色值）
- **锁定强度档**：低档可读态（$\alpha \le 5\%$，视口光晕 $0\%$，$W/C \ge 4.80$，纯黑像素占比 $0.00\%$）。
- **语义令牌映射（代码中仅允许引用 `var(--sv-*)`）**：
  - `var(--sv-paper)`：页面大底、首屏承诺卡底、免退直赔步骤子卡底。
  - `var(--sv-paper-subtle)`：目的地矩阵面板底、三轨履约说明卡底、手工法律条款盒底。
  - `var(--sv-ink)`：H1–H3 标题、动态费率文本、免退直赔规则，以及**所有跨页文字链接（强制带 `text-decoration: underline`）**。
  - `var(--sv-ink-muted)`：时效预估辅助说明与大件 MTO 拒批边界外框线。
  - `var(--sv-line)`：常规卡片边框与键值行虚线。
  - `var(--sv-gunmetal)` + 反白 `var(--sv-paper)`：仅用于当前激活的目的地国家 Tab（控死全页金属 $\le 5\%$）。
  - `var(--sv-seam)`：仅用于动态矩阵面板左侧 3px 结构指示线（严禁作小号正文或链接）。
  - `var(--sv-sage-tint)`：承载首屏 `100% Duties Prepaid` 徽章与 M4 三步免退货直赔承诺区衬底。

### 4. 核心业务与文案修正契约（强制执行）

1. **受保护物流源数据只读纪律（`10 §6`）**：
   - 前端根据当前 URL 路由（`/en-us/`、`/en-gb/`、`/en-ca/`）默认激活对应国家面板，并只读读取 `workers/shipping-intelligence` 下发的免邮门槛、海/空运补差与预计工作日占位符；**严禁在模版 HTML/JS 中硬编码死数字**，任一动态字段为空时对应键值行整条设 `[hidden]`。
   - 清晰注明：`Routine Saving`（`5% / 8% / 10%`）按**折前原价小计（pre-discount subtotal）**计算免邮资格；英国站套组客单结构性控于法定免关税线以内；加拿大站首月（`sv_ca_phase1_nonfood_only`）坦诚说明当前开放 `Pool 4 + Pool 5` 器物与轻定制并附英法双语覆标。

2. **三步免退货直赔与收款原路退回口径（对齐两项细节修正）**：
   - **Step 02 核实表述修正（禁提自测/送检场合）**：固定写为 `Verified within 24h against our Dongguan hub packing records and supplier batch documentation on file`（核对东莞仓装箱留底与归档的源头批次单证，严禁写实验室复检或送检场合）。
   - **Step 03 原路退款渠道口径对齐**：`100% refund to your original payment method (Credit/Debit card refunds processed via our Stripe settlement channel; additional payment methods refunded directly via Space Vanta — Guangdong Kongjian Cross-Border E-Commerce Logistics Co., Ltd.) or free reshipment—zero cross-border return shipping required for food quality issues.`

3. **MTO Track 3 非必做承诺锁定**：M3 第三栏必须直白写明大件定制提交为 **`$0` 72h 可行性预审而非自动接单保证**，超结构公差或触碰目的国反倾销税边界的请求将退回调整或以 `$0` 拒批关闭。

### 5. 绝对禁止项
- 100% 禁修改 `protected-data.json` 与 `workers/shipping-intelligence` 源码；禁触碰 `checkout*`；禁对 `manual_shipping_refund_clauses` 做机器翻译；品牌词全量锁 `translate="no" class="notranslate"`。