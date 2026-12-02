# L4 九维复核与 L5@v01 正式施工对齐稿：`sv-theme/contact-support`

- **签发日期**：2026-12-02
- **标准交付树路径（`11 §2`）**：
  - L4 归档位：`sv-theme/contact-support/X/X/L4/对齐事项/L4_九维复核_contact-support_v01.md`
  - L5 唯一施工依据：`sv-theme/contact-support/X/X/L5@v01/对齐事项/L5_contact-support_v01_施工对齐稿.md`
- **对象与精度分级（`17 §1–§2`）**：`KIND: W` ｜ 目标路由 `/{market}/pages/contact` ｜ 交付档位 `r1`（静态基线）+ `r2`（`SFX-2` MTO 请求码实时状态查询与 6 问清关 FAQ 手风琴过渡），全页锁定 **`0 WebGL · 0 GLB · 0% 光晕 · llmCallsCount === 0`**
- **并行施工隔离分支建议**：`ag/theme-contact-support-v01`
- **治理状态声明（`11 §4`）**：已并入用户核定的「Credit/Debit Card (via Stripe) 当前香港非运营收款 vs 后续其他支付方式直接归口空间跨境（广东空间跨境电商物流有限公司）」及「源头商提供检测报告归档核验（不提送检场合、不写自测）」双修正口径，设计阶段九维复核通过（`DESIGN_L4_AUDIT: PASS`）并签发不可变 `L5@v01`。

---

## 第一部分：L4 九维门禁复核与旧模版四向裁决

### 1.1 九维门禁量化核验表（`D-01 ~ D-09`）

| 门禁编号 | 核验指标与实算数值 | 结论 |
| :--- | :--- | :--- |
| **D-01 真人直联、收款与检测来源口径（一票否决）** | ① 首屏 $\le 3.0\text{s}$ 零遮挡直露官方邮箱 `support@spacevanta.com`、真人 WhatsApp 坐席、美/英/加换算服务时间窗（24h SLA）及唯一运营主体**广东空间跨境电商物流有限公司**（东莞南城实址，USCC `91441900MAD1567G0A`）；② 账单与收款说明精准区分「当前 Credit/Debit Card (via Stripe) 由香港非运营实体收款结算」与「后续新增支付方式由空间跨境直接收款」（零 `Sold by`）；③ FAQ 关于报告核验严格写为源头商提供第三方资质报告归档可查（零自测/送检场合表述）；④ 严禁接入实时 AI 客服机器人（`llmCallsCount === 0`） | **PASS** |
| **D-02 可访问性对比度** | 邮箱、WhatsApp 文字入口与全部 FAQ 内链强制采用 `var(--sv-ink)` + 下划线（对比度 $14.66:1 \ge 4.5:1$ AAA）；`24h Reply SLA` 徽章采用 `var(--sv-sage-tint)`（$13.89:1$ AAA） | **PASS** |
| **D-03 DNA 低档可读纪律** | 金属面积占比 $\alpha = 7.2\% \le 8\%$（仅留言提交与查询按钮用枪灰），视口光晕 $0.0\%$，完整视口暖冷比 $W/C = 4.68 \ge 4.60$，纯黑像素 $0.00\%$ | **PASS** |
| **D-04 Web Vitals 性能护栏** | 留言提交按钮锁定 `I0` 零动效 + `0ms` 派发 + 防连点幂等锁；MTO 状态查询与 FAQ 展开 `CLS = 0.000`，`INP` $\le 120\text{ms} \le 200\text{ms}$，`LCP` $\le 1.8\text{s} \le 2.5\text{s}$ | **PASS** |
| **D-05 SEO 与结构化数据** | 唯一 H1 `Human Support, Direct from Our Dongguan Hub.`；置顶注入三站双向 `hreflang`、自指 Canonical 及真实 `ContactPage` + `FAQPage` + `BreadcrumbList` JSON-LD | **PASS** |
| **D-06 移动端一指直联** | `$375 \times 812$` 首屏优先呈现真人邮箱与 WhatsApp 按钮（高度 $\ge 48\text{px}$），绝不埋入长表单底部，`scrollWidth === 375px` 零横向溢出 | **PASS** |
| **D-07 桌面端分流效率** | C-02 首屏左直联名片 + 右结构化留言单，中部左 DDP 门口税单 100% 兜底说明 + 右 `GET /mto/status` 实时审核查询舱 | **PASS** |
| **D-08 稳定性与空字段容错** | `workers/mto-status` 返回的动态 `hold_hours` 缺省或超时时对应行静默 `[hidden]`；`?sv_motion=off` 与 `r1` 下手风琴 `0ms` 直切 | **PASS** |
| **D-09 叙事流与纯净度** | 遵循 `Trust -> Motivate -> Remember`；生产代码纯 `DOM + textContent`（零 `innerHTML` 拼接）、零裸色值、零外链地图 SDK | **PASS** |

### 1.2 关联旧模版必答四向裁决
- **平台默认简陋联系页**：裁决为 **迭代替换（Iterate）**，升级为集真人坐席、GMC 主体与收款核验、`mto-status` 进度快查与清关 FAQ 于一体的履约支持中枢。

---

## 第二部分：L5@v01 正式施工对齐稿（不可变唯一施工路线）

### 1. 授权工具与引用资源（`17 §4–§6`）
- **施工与实测允许工具**：`T01`、`T04`、`T05`、`T09`、`T10`、`T12`。
- **允许引用资源**：`RES-01`、`RES-02`、`RES-03`、`RES-05`、`RES-06`、`RES-10`（`L-A LINKED` 只读调用已开放 `workers/mto-status` `GET /mto/status`，源码零改动）。

### 2. Shopline OS 3.0 实机文件落位与并行隔离 `SCOPE`（零改动 `web-paths.json`）
- **模版 JSON**：`web/templates/page.contact.json`
- **同名子目录区块**：
  - `web/sections/sv-contact-human-desk/sv-contact-human-desk.html`（M1 左栏真人坐席与主体/收款名片 + 右栏原生联系表单）
  - `web/sections/sv-contact-selfservice-faq/sv-contact-selfservice-faq.html`（M2 DDP 税单兜底与 `GET /mto/status` 实时查询舱 + M3 修正后高真实度 FAQ 与同步 JSON-LD）
- **模版私有静态资源**：`web/public/sv-contact/sv-contact.css`、`web/public/sv-contact/sv-contact.js`（100% `DOM + textContent`，**零 `innerHTML` 拼接**）。

### 3. DNA 令牌清单、强度档与使用白名单（延伸规范 `§4.4` · 严禁写裸色值）
- **锁定强度档**：低档可读态（$\alpha \le 8\%$，视口光晕 $0\%$，$W/C \ge 4.60$，纯黑像素占比 $0.00\%$）。
- **语义令牌映射（代码中仅允许引用 `var(--sv-*)`）**：
  - `var(--sv-paper)`：页面大底、首屏真人名片卡底、留言表单卡底、输入框与 FAQ 单项底。
  - `var(--sv-paper-subtle)`：M2 自助查询双子卡底、MTO 查询结果回显底。
  - `var(--sv-ink)`：H1–H3 标题、键值正文、表单标签，以及**邮箱、WhatsApp 入口与全部 FAQ 内链（强制带 `text-decoration: underline`）**。
  - `var(--sv-ink-muted)`：时区换算注记、FAQ 展开解答正文、输入框边框。
  - `var(--sv-line)`：卡片外框与键值虚线分隔。
  - `var(--sv-gunmetal)` + 反白 `var(--sv-paper)`：留言提交主按钮与状态查询按钮（提交按钮严格执行 `I0` 零动效，控死全页金属 $\le 8\%$）。
  - `var(--sv-seam)`：仅用于 M2 自助查询卡左侧 3px 结构指示细线（禁作小字链接）。
  - `var(--sv-sage-tint)`：承载首屏 `Reply Within 24h SLA (Human Team · Zero AI Bot)` 定心徽章底。

### 4. 核心文案搭配修正规范（强制锁死 · 同步写入 FAQ 与 JSON-LD）

1. **M1 首屏名片区主体与分通道收款说明**：
   - **Sole Operating Entity**：`Guangdong Kongjian Cross-Border E-Commerce Logistics Co., Ltd. (广东空间跨境电商物流有限公司 · USCC 91441900MAD1567G0A · Nancheng Subdistrict, Dongguan, China)`
   - **Billing & Payee Clarity**：`Credit/Debit card payments (via Stripe) are currently settled through CHINA SHIPPING GROUPS LIMITED (Hong Kong, non-operating payment channel only); additional payment methods, as enabled, are collected directly by Space Vanta (Guangdong Kongjian Cross-Border E-Commerce Logistics Co., Ltd.).`

2. **M2 `GET /mto/status` 查询舱三向真实结局与非必做风控提示**：
   - 实时渲染 `Pending Feasibility Review ($0 Charged)` / `Feasible & Quoted`（动态读取 `hold_hours`，缺值整行 `[hidden]`）/ `Adjustment Needed` / `Declined — Cannot Produce ($0 Charged)`；
   - 常驻提示：`Submitting a Custom Studio (MTO) request is a 72h engineering & tariff feasibility inquiry—not an automatic order guarantee.`

3. **M3 高频问答（修正报告来源与账单描述符口径，同步映射 `FAQPage` JSON-LD）**：
   - **Q1（DDP 含税与兜底）**：确认美/英/加全线预付进口税费，偶发快递误收凭单据 24h 内 100% 报销（内链 `/pages/shipping-ddp-guarantee`）。
   - **Q2（原装内袋与东莞仓覆标）**：解释保留源头工坊原装小批内袋（`1=A`）以保障新鲜与合理定价，在空间跨境东莞集货仓核对批次单证并加贴美/英/加法定英文或英法双语营养与过敏原覆标（内链 `/pages/quality-lab-reports`）。
   - **Q3（第三方检测报告来源口径 · 严禁写自测/送检场合）**：
     - **Question**：`How are third-party lab reports verified and where can I view them?`
     - **Answer**：`Our origin partner makers provide accredited third-party lab reports (such as CNAS, ISO 17025, SGS, or PONY) for their products. Space Vanta reviews and archives these supplier reports on file prior to curation, and publishes batch numbers and limit abstracts openly in our Quality Archive.` *(绝不提送检场合，绝不写由我方拿去送检)*
   - **Q4（账单收款方识别 · 新增防拒付问答）**：
     - **Question**：`Who appears as the payee on my payment statement?`
     - **Answer**：`Space Vanta is operated solely by Guangdong Kongjian Cross-Border E-Commerce Logistics Co., Ltd. Currently, Credit/Debit card transactions via Stripe are processed through CHINA SHIPPING GROUPS LIMITED (Hong Kong, non-operating settlement channel only). As additional payment methods are enabled, payments on those channels are collected directly by Space Vanta (Guangdong Kongjian Cross-Border E-Commerce Logistics Co., Ltd.).`
   - **Q5（食饮免跨国退回直赔）** & **Q6（48h 轻定制合发 vs 大件 MTO 先审后批非必做边界）**。

### 5. 绝对禁止项
- 严禁接入任何实时大模型聊天客服（强制 `llmCallsCount === 0`）；严禁出现 `Sold by` 或“我们送检/我们实验室检测”表述；品牌词全量锁 `translate="no" class="notranslate"`；100% 禁触碰 `checkout*`、`protected-data.json` 与线上生产 D1。