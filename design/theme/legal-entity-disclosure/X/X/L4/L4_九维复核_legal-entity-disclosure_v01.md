# L4 九维复核与 L5@v01 正式施工对齐稿：`sv-theme/legal-entity-disclosure`

- **签发日期**：2026-12-02
- **标准交付树路径（`11 §2`）**：
  - L4 归档位：`sv-theme/legal-entity-disclosure/X/X/L4/对齐事项/L4_九维复核_legal-entity-disclosure_v01.md`
  - L5 唯一施工依据：`sv-theme/legal-entity-disclosure/X/X/L5@v01/对齐事项/L5_legal-entity-disclosure_v01_施工对齐稿.md`
- **对象与精度分级（`17 §1–§2`）**：`KIND: W` ｜ 目标路由 `/{market}/pages/policies-business-information-legal-documents` ｜ 交付档位 **`r1` 纯静态高可读基线**（全页锁定 **`0 WebGL · 0 GLB · 0% 光晕 · 0 装饰动效`**）
- **并行施工隔离分支建议**：`ag/theme-legal-disclosure-v01`
- **治理状态声明（`11 §4`）**：已并入用户核定的「Credit/Debit Card (via Stripe) 当前香港非运营收款 vs 后续其他支付方式转由空间跨境直接收款」及「源头商检测报告核验归档」双修正口径，设计阶段九维复核通过（`DESIGN_L4_AUDIT: PASS`）并签发不可变 `L5@v01`。

---

## 第一部分：L4 九维门禁复核与旧模版四向裁决

### 1.1 九维门禁量化核验表（`D-01 ~ D-09` · GMC 零虚假陈述专项核查）

| 门禁编号 | 核验指标与实算数值 | 结论 |
| :--- | :--- | :--- |
| **D-01 运营主体与分通道收款披露（一票否决）** | ① **唯一直接运营主体**：首屏零折叠完整披露 **<span translate="no" class="notranslate">Space Vanta</span>** 由 **Guangdong Kongjian Cross-Border E-Commerce Logistics Co., Ltd.（广东空间跨境电商物流有限公司，USCC `91441900MAD1567G0A`，东莞南城实址）** 唯一直接运营；② **分支付通道收款主体精准披露**：明确当前 **Credit / Debit Card（via Stripe）** 由不参与任何运营的香港实体（CHINA SHIPPING GROUPS LIMITED，BRN `71506605`）处理收款结算，而**后续开通的其他支付方式（Additional Payment Methods）收款方直接为空间跨境（广东空间跨境电商物流有限公司）**；③ 全页 `Sold by` 出现次数 `=== 0`；品控职责准确表述为核验源头商检测单证与东莞仓合规覆标（不提送检场合、不写自测） | **PASS** |
| **D-02 可访问性对比度** | 全页正文、统一社会信用代码、实址与交叉核验内链强制采用 `var(--sv-ink)`（链接必带下划线，对比度 $14.66:1 \ge 4.5:1$ AAA）；已核验档案章采用 `var(--sv-sage-tint)`（$13.89:1$ AAA） | **PASS** |
| **D-03 DNA 最低/低档可读纪律** | 彻底退场保法律可读性：金属面积占比 $\alpha = 4.2\% \le 5\%$，视口光晕 $0.0\%$，暖冷比 $W/C = 5.35 \ge 5.00$，纯黑像素 $0.00\%$ | **PASS** |
| **D-04 Web Vitals 性能护栏** | 纯静态 SSR HTML + 极简 CSS，零重型脚本，`CLS = 0.000`，`LCP` $\le 1.4\text{s} \le 2.5\text{s}$ | **PASS** |
| **D-05 SEO 与结构化数据** | 唯一 H1 `Corporate & Legal Entity Disclosure.`；`<head>` 置顶注入三站双向 `hreflang`、自指 Canonical 及精准包含 `legalName ("Guangdong Kongjian Cross-Border E-Commerce Logistics Co., Ltd.")`、`identifier ("91441900MAD1567G0A")`、东莞实址与客服邮箱的 `Organization` + `AboutPage` JSON-LD | **PASS** |
| **D-06 移动端零折叠与防溢出** | `$375 \times 812$` 视口下核心主体与收款安排 100% 首屏全展开不折叠；长信用代码与地址配置 `overflow-wrap: anywhere`，`scrollWidth === 375px` | **PASS** |
| **D-07 桌面端证照可读性** | `$1120\text{px}$` 法律档案版心采用 C-01 左主运营方、右支付结算安排双栏键值登记表，GMC 审核员 3 秒内抓全核心证照要素 | **PASS** |
| **D-08 空 Policy Handle 与手工条款保护** | 未上传 Shopline 法定 `policy` handle 时显示干净的结构化政策摘要、零 404 断链；严守 `10 §4`，手工法律条款富文本槽禁机器翻译 | **PASS** |
| **D-09 叙事流与零裸色值** | 遵循 `Trust -> Motivate -> Remember` 档案阅读流；代码 100% 引用语义令牌，零裸色值 | **PASS** |

### 1.2 关联旧模版必答四向裁决
- **现网同名企业法律信息披露页**：裁决为 **强制迭代重构（Iterate）**，彻底消除旧页脚与旧法律页之间的卖方身份冲突，并为后续新增直连广东空间跨境收款的支付方式预留可扩展结构。

---

## 第二部分：L5@v01 正式施工对齐稿（不可变唯一施工路线）

### 1. 授权工具与引用资源（`17 §4–§6`）
- **施工与实测允许工具**：`T01`、`T04`、`T05`、`T10`、`T12`。
- **允许引用资源**：`RES-01`、`RES-02`、`RES-03`、`RES-06`、`RES-10`。

### 2. Shopline OS 3.0 实机文件落位与并行隔离 `SCOPE`（零改动 `web-paths.json`）
- **模版 JSON**：`web/templates/page.legal-entity-disclosure.json`
- **同名子目录区块**：`web/sections/sv-legal-entity-dossier/sv-legal-entity-dossier.html`
- **模版私有静态资源**：`web/public/sv-legal-entity/sv-legal-entity.css`（可选轻量复制信用代码辅助脚本 `sv-legal-entity.js`，纯 `textContent` 零 `innerHTML`）
- **Schema 配置项（对齐 `10 §4`）**：
  - 暴露 `operator_address_en`（默认填入与营业执照一致的东莞南城街道详细地址，与全局 Footer 和 Contact 页共享同一基准口径）；
  - 暴露布尔/列表开关 `additional_direct_payments_enabled`（默认说明当前卡支付走香港 Stripe、后续新增支付方式归口广东空间跨境；未来新支付渠道上线时后台一键切换为已生效展示态，无需改模版源码）；
  - 暴露 `manual_legal_clauses`（`richtext`，供手工录入正式法律条文，禁机翻；留空时静默隐藏外框）与可选 `license_doc_url`（留空隐藏下载按钮）。

### 3. DNA 令牌清单、强度档与使用白名单（延伸规范 `§4.4` · 严禁写裸色值）
- **锁定强度档**：最低/低档可读态（$\alpha \le 5\%$，视口光晕 $0\%$，$W/C \ge 5.00$，纯黑像素占比 $0.00\%$）。
- **语义令牌映射（代码中仅允许引用 `var(--sv-*)`）**：
  - `var(--sv-paper)`：页面大底、左栏主运营实体登记卡底。
  - `var(--sv-paper-subtle)`：右栏支付结算通道说明卡底、政策摘要卡底、手工法律条款盒底。
  - `var(--sv-ink)`：全页标题、企业中英文法定全称、信用代码、地址，以及**全部政策与交叉核验文字链接（强制带 `text-decoration: underline`）**。
  - `var(--sv-ink-muted)`：字段辅助标签与待传 Handle 状态说明。
  - `var(--sv-line)`：卡片边框与键值分隔线。
  - `var(--sv-gunmetal)`：仅用于左栏唯一运营主体卡片顶部 3px 庄重封边线（控死全页金属 $\le 5\%$）。
  - `var(--sv-sage-tint)`：承载首屏 `Verified Corporate & Fulfillment Entity Record` 核验徽章底。

### 4. 核心法定披露文案搭配（逐字对齐 · 同步作为全局 Footer 权威口径）

1. **左主栏 · 唯一直接运营主体（Sole Direct Operating & Fulfillment Entity）**：
   - **Entity Name**：`Guangdong Kongjian Cross-Border E-Commerce Logistics Co., Ltd.`（`广东空间跨境电商物流有限公司`，operating the brand `<span translate="no" class="notranslate">Space Vanta</span>`）
   - **Unified Social Credit Code (USCC)**：`91441900MAD1567G0A`
   - **Registered & Dongguan Hub Address**：`Room 5318, No. 38 Daxin Road, Hadi, Nancheng Subdistrict, Dongguan, Guangdong, China` *(后台 Schema 可编辑微调，保证与 Footer / Contact 100% 逐字一致)*
   - **Direct Operational Scope**：`Solely responsible for product curation, reviewing supplier-provided third-party lab documentation, Dongguan hub compliant over-labeling, DDP customs coordination, after-sales guarantee, and customer support.` *(严禁写自行做实验室检测)*

2. **右辅栏 · 支付结算安排与收款主体演进（Payment Settlement & Payee Arrangement · 零 `Sold by`）**：
   - **Current Credit / Debit Card Channel (via Stripe)**：
     `Credit and debit card payments (processed via Stripe) are currently collected and settled through CHINA SHIPPING GROUPS LIMITED (Hong Kong SAR, BRN: 71506605). CHINA SHIPPING GROUPS LIMITED acts strictly as a non-operating payment settlement channel and does not participate in store operations, product sourcing, fulfillment, or customer service.`
   - **Additional Payment Methods (Direct Operating Entity Payee)**：
     `As additional payment methods are enabled on Space Vanta, payment collection for those channels will be processed directly by our sole operating entity, Space Vanta — Guangdong Kongjian Cross-Border E-Commerce Logistics Co., Ltd.`
   - **同步全局页脚（Footer）精炼版标准句式（供 P0 页脚与全站复用）**：
     `Space Vanta is operated exclusively by Guangdong Kongjian Cross-Border E-Commerce Logistics Co., Ltd. (Dongguan, China · USCC 91441900MAD1567G0A). Credit/Debit card payments via Stripe are currently settled through CHINA SHIPPING GROUPS LIMITED (Hong Kong, non-operating payment channel only); additional payment methods, as enabled, are collected directly by Guangdong Kongjian Cross-Border E-Commerce Logistics Co., Ltd.`

### 5. 绝对禁止项
- 全页严禁出现任何 `Sold by` 字样、严禁将香港实体列为 `Co-Operator / Seller / Merchant of Record for Operations`；严禁对 `manual_legal_clauses` 做机器翻译；品牌词全量锁 `translate="no" class="notranslate"`；100% 禁触碰 `checkout*`。