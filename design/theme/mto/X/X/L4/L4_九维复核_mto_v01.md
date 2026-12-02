# L4 九维复核与 L5@v01 正式施工对齐稿：`sv-theme/mto`

- **签发日期**：2026-12-02
- **标准交付树路径（`11 §2`）**：
  - L4 归档位：`sv-theme/mto/X/X/L4/对齐事项/L4_九维复核_mto_v01.md`
  - L5 唯一施工依据：`sv-theme/mto/X/X/L5@v01/对齐事项/L5_mto_v01_施工对齐稿.md`
- **协同模型锚点**：承接 **`sv-models/生态业务模型/mto/A/V1/L5@v02/`** 及 **`PATCH-v02.1`（`T10` 后台可制定 + Worker 动态槽位 + `SV_MTO_PROXY_PEDESTAL.glb` 兜底 + 动态 `hold_hours`）** 的网页 DOM 与 SSR 宿主模版
- **对象与精度分级（`17 §1–§2`）**：`KIND: W` ｜ 目标路由 `/{market}/pages/mto` ｜ 交付档位 `r1 -> r2 -> r3`（挂载 `SV_MP_MTO_STAGE_V1C_v02.glb` `1+4` 舞台 + 外置 `mto-stage-v1c.json`；降级链 `r3 -> r2 -> r1 -> S0 Cold 2D 静态检定台`）
- **并行施工隔离分支建议**：`ag/theme-mto-v01`
- **治理状态声明（`11 §4`）**：设计阶段九维复核通过（`DESIGN_L4_AUDIT: PASS`）并签发不可变 `L5@v01`；正式交付前按 `06 §3-7` 默认跑一轮 `V1` 模版变体，完工凭 `VERIFY_mto_theme_v01.md` 换取终态 `L4_RESULT: PASS`。

---

## 第一部分：L4 九维门禁复核与旧模版四向裁决

### 1.1 九维门禁量化核验表（`D-01 ~ D-09` · 含「Request $\neq$ 必做承诺」专项核查）

| 门禁编号 | 核验指标与实算数值 | 结论 |
| :--- | :--- | :--- |
| **D-01 信任、主体与非承诺边界（一票否决）** | ① 首屏 $\le 3.0\text{s}$ 直露 DDP 含税口径、提交阶段 `$0` 扣款、**「提交评估请求不代表承诺一定可做（Subject to 72h Engineering & Tariff Feasibility Approval）」**、本币与真人客服；② 页脚锁定**广东空间跨境电商物流有限公司**唯一运营主体，香港实体仅作 Stripe 收款（零 `Sold by`）；③ 报价锁单时长 100% 动态读取 `workers/mto-status` 返回的 `hold_hours`（缺值 `hidden`） | **PASS** |
| **D-02 可访问性对比度** | 正文、免责条款与检测报告链接全部强制 `var(--sv-ink)` + 下划线（$14.66:1$ AAA）；`Approved Feasibility Scope` 采用 `var(--sv-sage-tint)`（$13.89:1$ AAA）；`Declined Boundaries` 采用克制暖灰墨框线（零刺眼红框弹窗） | **PASS** |
| **D-03 DNA 暖冷与金属配平** | 锁定 **`bundle_mto` 中档**：板块 1/2/3 共享同源方块模组语言，金属占比 $\alpha = 14.5\% \le 15\%$，接缝 $\beta = 0.40$，视口光晕 $1.6\% \le 2.0\%$，完整视口暖冷比 $W/C = 2.58 \ge 2.51$ | **PASS** |
| **D-04 Web Vitals 与三段同步性能** | 切换板块 1 任意卫星槽位或后台 `T10` 覆盖槽位时，板块 2 与板块 3 在 $\le 120\text{ms}$ 内零延迟同步变形，`CLS = 0.000`，`INP` $\le 160\text{ms} \le 200\text{ms}$ | **PASS** |
| **D-05 SEO 与结构化数据** | 唯一无笔误 H1 `Custom Studio. Feasibility-Reviewed Within Verified Tolerances.`；置顶注入三站双向 `hreflang`、自指 Canonical 及真实 `WebPage / FAQPage / BreadcrumbList` JSON-LD（FAQ 明确解释为何部分请求会被拒批） | **PASS** |
| **D-06 移动端拇指承接** | `375×812` 下上方中心主台 + 下方 `2×2` 卫星块 + 顶部粘性当前器物提示条，全部热点投影与按钮 $\ge 44\times 44\text{px}$，`scrollWidth === 375px` 零横向溢出 | **PASS** |
| **D-07 桌面端一核三段连贯度** | C-03 保留板块 1 `1+4` 合格骨架，以中轴 `Seam Spine` 贯通继承同源方块语言的板块 2 工程检定台与板块 3 锁定上下文请求/追踪舱，彻底消灭“上看柜子、下填孤立空表”的割裂感 | **PASS** |
| **D-08 稳定性与五故障注入** | `Z1` 提单按钮零动效、`0ms` 请求先行 + 3 次连点幂等锁；`SFX-3` 五类故障与 `>3000ms` 超时 100% 静默回退 `r1` 或 Cold 2D 海报；无专属 `.glb` 新商品自动回退挂载 `SV_MTO_PROXY_PEDESTAL.glb` | **PASS** |
| **D-09 叙事流与违规品类清退** | 遵循 `Trust -> Motivate -> Remember`；100% 清退洗碗机/制冰机/折叠洗衣机/内置锂电家电，并按市场路由前置拦截美区卧室木柜/床垫与加区软体座椅 | **PASS** |

### 1.2 关联旧模版必答四向裁决
1. **现网 `/pages/mto` 板块 1（`1+4` 独立方块舞台）**：裁决为 **保留样式并升级动态槽位（Retain Style & Upgrade to Dynamic Resolver）**。
2. **现网 `/pages/mto` 脱节的旧板块 2 与板块 3**：裁决为 **彻底重构替换（Iterate / Rebuild into 1-to-2-to-3 Model Spine）**。
3. **旧版独立 `MTO Statement` 页面**：裁决为 **降级收编（Downgrade 至 Batch 3 `mechanism-rules-hub`）**。

---

## 第二部分：L5@v01 正式施工对齐稿（不可变唯一施工路线）

### 1. 授权工具与引用资源（`17 §4–§6`）
- **施工与实测允许工具**：`T01`、`T02`、`T04`、`T05`、`T06`、`T09`、`T10`、`T12`。
- **允许引用资源**：`RES-01`、`RES-02`、`RES-03`、`RES-04`、`RES-05`、`RES-06`、`RES-08`、`RES-10`。

### 2. Shopline OS 3.0 文件落位与路径收敛规范（`13 §3`）
- 模版 JSON：`web/templates/page.mto.json`
- 独立宿主区块（暴露 `T10` 后台覆盖设置，全走多语言 `locales/*.json` 键）：
  - `web/sections/sv-mto-spine-studio.html`（一核贯通渲染：首屏风控眉栏 + 板块 1 `1+4` 舞台容器 + `Seam Spine` + 板块 2 同源工程检定台 + 板块 3 绑定式请求与三向审核追踪舱；Schema 内置 `mto_slot_1_sku`、`mto_slot_2_sku`、`mto_slot_3_sku`、`mto_slot_4_sku` 可选覆盖项）
- 静态资源与转发兼容：宿主样式与控制器收敛至固定路径 `web/public/sv-model/mto/` 及 `web/assets/sv-mto-studio.css`（若现网仍有旧区块引用父级 `public/sv-model/mto.js`，保留轻量兼容转发壳以通过 `paths_check.py`，生产目录 **零 `innerHTML` 模板拼接**）。

### 3. DNA 令牌清单、强度档与使用白名单（延伸规范 `§4.4` · 严禁写裸色值）
- **锁定强度档**：`bundle_mto` 中档校准（$\alpha \le 15\%$，$\beta = 0.40$，视口光晕 $\le 2.0\%$，$W/C \ge 2.51$，纯黑像素占比 $0.00\%$）。
- **令牌使用映射（只准引用 `var(--sv-*) / var(--svd-*)`）**：
  - `var(--sv-paper)`：页面大底、板块 1 中心检定台与卫星块顶托、板块 2 工程检定台内底、板块 3 请求舱内底、输入框底。
  - `var(--sv-paper-subtle)`：首屏风控眉栏底、板块 2 未聚焦参数卡底、`Declined Boundaries` 拒批边界说明底、板块 3 左侧锁定上下文摘要卡与实时状态追踪盒底。
  - `var(--sv-ink)`：H1–H3 标题、公差参数、免责定性声明、`Declined` 诚实说明文字，以及**全页所有小号文字链接（含检测报告 PDF 链接，强制带下划线）**。
  - `var(--sv-ink-muted)`：单位注记、请求码格式提示、`Declined Boundaries` 克制外框线。
  - `var(--sv-line)`：常规卡片与摘要区分割线。
  - `var(--sv-gunmetal)`：板块 1/2/3 同源外框双像素边框、激活态卫星块底座、`Z1` 主提交按钮（反白 `var(--sv-paper)` 字，**`I0` 零动效**）。
  - `var(--sv-seam)` + `var(--sv-seam-aura)`：串联板块 1->2->3 的纵向 `Seam Spine` 引导脊线、激活态卫星块底沿细线、聚焦态 3D 热点胶囊与 `SVFX_pedestal_ack` $\le 420\text{ms}$ 回执脉冲色（压枪灰必配 `var(--sv-seam-aura)`，禁作小字链接）。
  - `var(--sv-sage-tint)`：首屏 `$0 Charged on Submission` 定心章、板块 2 `Approved Feasibility Scope` 可批公差底色、合规检测编号章。

### 4. 核心强制规范：「Customize 是评估请求 $\neq$ 请求就一定能做」（全链路四道防线）
施工方必须在文案、表单交互与状态展示四个层面 100% 兑现该风控红线，严禁给买家造成“只要提交了请求就必定能做/已成交”的错觉：

1. **第一道防线 · 按钮与主标题去承诺化（禁词硬拦截）**：
   - 全页任何按钮、标题、Tab 与微文案 **严禁出现** `Order Custom`、`Buy Custom`、`Make Mine`、`Confirm Customization`、`We Build Any Size` 等承诺成单字眼；
   - `Z1` 提交主按钮固定文案：**`Request Feasibility Review ($0 Charged Today)`**（或 `Submit Spec for Feasibility Review — $0 Today`）；
   - 紧贴主按钮正上方或正下方必须常驻不可折叠的 `var(--sv-ink)` 显性声明（勾选或明示）：
     `Important: Submitting a customization request is a technical & customs feasibility inquiry—not an order acceptance or production guarantee. Requests exceeding structural tolerances, craft limits, IP rules, or destination tariff laws will require adjustment or be declined at $0 cost.`
2. **第二道防线 · 板块 2 前置公差锁与可批/拒批红线并列公示**：
   - 板块 2 尺寸控件仅允许在当前器物已验证的安全公差上下限内滑动/选择（`HS_FOOTPRINT_DIM`），刻印输入框前置限制字符数与合法字符集（`HS_ENGRAVE_ZONE`），不开放无边界自由幻想大文本框；
   - 板块 2 下部固定并列渲染 **`Approved Feasibility Scope (Eligible for Review)`** 与 **`Declined Boundaries (Cannot Be Produced)`**——直白写明即使对 Track A 轻定制，涉及第三方商标侵权/违禁图案/超安全区刻印也会被拒批；对 Track B 大件，涉及带电功能、超承重悬挑、美区卧室木柜/床垫及加区软体座椅一律不予承接。
3. **第三道防线 · 板块 3 提交回执与 `workers/mto-status` 三向真实结局**：
   - `POST /mto/request` 返回唯一请求码 `SV-XXXX-XXXX` 时，回执标题必须写 **`Feasibility Request Received — Pending Engineer Review ($0 Charged)`**（严禁写 `Order Confirmed / Custom Build Started`！）；
   - 状态查询舱（对接 `GET /mto/status`）清晰呈现三向对等裁决轨：
     - **结局 A · `Feasible & Quoted`（`/confirm`）**：工程与关务审核可执行，出具 DDP 含税正式报价单（付款保留窗 100% 动态读取接口 `hold_hours` 字段，含至多 1 次免费微调；仅当客户确认付款后才进入排产）；
     - **结局 B · `Adjustment Needed`（`/more` · `/reopen`）**：原请求参数不可直接制作，工程师附安全替代公差供客户决定是否采纳；
     - **结局 C · `Declined — Cannot Produce`（`/decline`）**：请求超出工艺安全、合规或税则边界，坦诚告知无法承接并关闭单据，全程 `$0` 费用。
4. **第四道防线 · Track A 并入 Routine Box 的预检门控**：
   - 当板块 1 选中左翼 `Track A (mto_express)` 时，仅当用户填写的刻印字符通过前端安全区长度与字符集预检（或保持无刻印素款标准配置）时，`Add to Routine Box` 按钮才允许写入 `localStorage['sv_routine_draft_v1']`；若用户试图提出超出标准刻印模板的特殊改造诉求，页面引导其走左侧 `Request Feasibility Review` 人工评估通道（同样适用拒批规则）。

### 5. 三级动态槽位、连接登记与绝对禁止项
1. **三级动态槽位解析（`PATCH-v02.1`）**：板块 1 的 4 枚卫星槽位按「`T10` 后台 `mto_slot_1..4_sku` 人工覆盖 -> `CatalogFeedAdapter` `mtoFeaturedSlot` 权重与市场反倾销过滤 -> 无专属 `.glb` 时自动挂载 `SV_MTO_PROXY_PEDESTAL.glb`」三级解析，严禁硬编码锁死单一商品。
2. **连接边界（`12 §5`）**：`links/LINKS.md` 中 `mto-status`、`shipping-intelligence`（只读）、`models-base` 保持 `LINKED`；`mto-model` 与 `catalog` 保持 `DEFERRED`（未经用户签发 `DEFERRED_APPROVAL.md` 严禁越界开发 `mto-model` Worker）。
3. **绝对禁区**：品牌词全量锁 `translate="no" class="notranslate"`；`workers/mto-status` 源码零改动；100% 禁触碰 `checkout*`、`protected-data.json` 与线上生产 D1。