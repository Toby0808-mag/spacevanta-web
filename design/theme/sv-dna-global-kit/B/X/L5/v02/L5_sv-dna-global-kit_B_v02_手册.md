# L5 正式施工对齐手册：sv-dna-global-kit（B 代 · v02 · 不可变）

- **唯一路线标识**：`sv-theme/sv-dna-global-kit/B/X/L5@v02/正式交付/L5_sv-dna-global-kit_B_v02_手册.md`
- **对象与精度档（17 §1–§2）**：`KIND: W` · 交付 `r1`（静态与无障碍完整基线）+ `r2`（`SFX-2` 顶栏/抽屉微过渡，零 WebGL）
- **变体策略（01 §3 & 06 §3-7）**：正式交付前默认跑 1 轮受控 `V1` 变体（若用户明文豁免则记 `NO_VARIANT`）
- **并行施工通道**：`Track 1`（可与 Cart / PDP / Collection 同步并行开工，互不阻塞）
- **前置封存声明**：初版 `sv-theme/sv-dna-global-kit/X/X/L5@v01` 永久保留不可修改；本 `v02` 签发后不可就地篡改。

---

## 一、 强制施工范围与文件落位（对齐 13 号固定路径协议）

1. **全局令牌升级 `0.1.1`（`web/public/sv-dna/sv-dna-tokens.css`）**
   - 唯一 `:root` 定义源（组件与模板文件严禁出现任何裸 Hex）：
     - `--sv-paper: #FBF7F0` ｜ `--sv-paper-subtle: #F3EFE8`（替换旧 `#F3ECE0`）
     - `--sv-ink: #252321` ｜ `--sv-ink-muted: #6E6964`
     - `--sv-gunmetal: #313540` ｜ `--sv-gunmetal-mid: #4B4F5A` ｜ `--sv-silver: #DBD9DA`
     - `--sv-seam: #1D6BFF` ｜ `--sv-seam-aura: #E5FFFF` ｜ `--sv-sage-tint: #EDF3EC`
   - **普通超链接硬规则（D-02）**：全局默认 `a, .sv-link` 强制 `color: var(--sv-ink); text-decoration: underline; text-underline-offset: 3px;`（对比度 `14.66:1 AAA`）。严禁将 `--sv-seam` 用于小号正文或普通文字链接。
   - **软特效 C2 分类开关预埋（对齐 03 v2.0 §3.4）**：在主题全局 `settings_schema.json` 与多语言 `locales/*.json`（全流 English 对齐 10 号协议，禁写死单语言字面量）同步补齐 6 项开关：`sv_fx_enabled`、`sv_fx_opening`、`sv_fx_component`、`sv_fx_model`、`sv_fx_page`（默认 `true`）及 `sv_fx_pdp_tier`（默认 `"off"`）。

2. **全局新增组件：`SV-TagCard` 动态商品标识卡（`web/public/sv-dna/sv-tagcard.{css,js}` + Handlebars 片段 `snippets/sv-tagcard.html`）**
   - **功能定位**：跨 Collection、PDP、Cart、Bundle 统一渲染，让买家 1 秒识别 **`Regular`（准现货） / `MTO`（定制排期） / `Air`（空运快线）**。
   - **数据源优先级**：商品私有 Metafield (`product.metafields.sv_fulfillment.mode` / `air_eligible`) > 商品标准 Tag (`sv_pool:pool-5`, `sv_mto:48h`, `sv_route:air`) > 当前市场上下文（如 `/en-gb/` 默认全空运）。
   - **三模态渲染契约（锁死高度：卡片态 `22px` / 详情态 `28px`，`CLS = 0`）**：
     - `Regular`：底 `var(--sv-sage-tint)` + 字 `var(--sv-ink)` + 暖墨实心圆点 → 简版 `Regular · Ready` / 详版 `Regular Stock · 24–48h`。
     - `MTO`：底 `var(--sv-gunmetal)` + 字 `var(--sv-paper)` + 左缘 `2px solid var(--sv-seam)` 内侧叠微光 → 轻定制显 `MTO · 48h–7d`（详版 `Studio MTO · +48h Laser/Cut`），重定制显 `Bespoke MTO`。
     - `Air`（可与前两者组成双联胶囊，中间 `1px` 暖灰分隔）：底 `var(--sv-paper-subtle)` + 顶边 `2px solid var(--sv-seam)` + 字 `var(--sv-ink)` → 简版 `Air DDP` / 详版 `Air Express DDP · 6–12d`（美区未达免空线显 `Air DDP Eligible`）。

3. **公共页眉（Header）、市场本币门控与二期预留槽**
   - **常驻 DDP 信任公告条**：`L-A LINKED` 只读连 `shipping-intelligence` 与 `market-festival`；任何字段为空或 >3000ms 超时则对应动态段整块 `hidden`（零裸 `{{}}`）。
   - **市场与币种表现层收敛**：保持底层 `hk` 默认取数设置不动（10 号协议），但前台货币切换器仅显式开放 `United States (USD)`、`United Kingdom (GBP)`、`Canada (CAD)` 三项，严禁在美/英/加路由渲染 `HK$`；注入全局开关 `sv_ca_phase1_nonfood_only`（默认 `true`），在 `/en-ca/` 路由下向全站广播 `window.SVMarket.caNonFoodOnly = true`。
   - **透明主标与 5 项买手主导航**：换装透明底 SVG/PNG 主标（清退带 `#FBF6F2` 偏红底色旧 JPG，留白 $\ge$ S 高度 1/2）；一级导航锁定 `Shop by Routine` · `Build Your Box` · `Everyday Pantry & Home` · `Custom Studio` · `Lab Reports & Quality`（关联支未上线路由支持 Schema 安全占位提示态，零 404）。
   - **二期板块预留槽（暂不展开机制）**：在页眉工具区与页脚服务列预埋 `data-sv-future-slot="privilege"` 与 `data-sv-future-slot="order-tracking"`（Schema 默认关闭隐藏 `hidden`，待基础模版完工后再做专项机制设计）。

4. **公共页脚（Footer）主体披露修复与 `<head>` 多区 SEO**
   - **D-01 Veto 修复**：全局清零 `Sold by CHINA SHIPPING GROUPS LIMITED` 及一切 `Space Express` 表述；锁定唯一合法披露口径（由多语言键承载）：`Guangdong Kongjian Cross-border E-commerce Logistics Co., Ltd. (Dongguan, China)` 为唯一直接运营主体，香港实体 `CHINA SHIPPING GROUPS LIMITED` 仅声明为 `solely for Stripe payment processing`；售后摘要统一对齐 `Refund-First Resolution (No International Return Required on Verified QA)`。
   - **`<head>` SEO 基座**：直出 `en-US / en-GB / en-CA / x-default` 互指 `hreflang`、自指 `Canonical`（禁 IP 自动强跳）与无虚假星级的 `Organization` JSON-LD；并入 `SVRootPortal` 与 Cart 事件桥接。

---

## 二、 连接登记（`links/LINKS.md`）与工具调用约束

- **L-A 直接连接（`LINKED`）**：`shipping-intelligence`（公告栏免邮门槛只读）、`market-festival`（仅当 `enabled && reviewed` 时驱动顶栏线性季标，命中 `?sv_season=off` 清零）。
- **L-B 延后登记（`DEFERRED`）**：二期 `privilege` 中心与 `order-tracking` 门户暂挂起不连。
- **授权工具与资源（17 §6）**：施工限用 `T01, T04, T05, T09, T10, T12`；引用 `RES-01, RES-02, RES-03, RES-05, RES-06, RES-08, RES-10`。

---

## 三、 严格禁止项（红线不可逾越）

1. **严禁触碰平台 `Checkout` 源码、功能与布局展示**（10 §3 & 00 §5-4）。
2. **严禁修改 `protected-data.json` 受保护源数据**；严禁在页面任何位置写入 `Space Express` 或 `Sold by` 香港公司。
3. **品牌词零翻译（`RES-02`）**：`SpaceVanta`、`Space Vanta`、`Bundle`、`MTO`、`Scene`、`Privilege`、`Season` 必须包裹 `translate="no" class="notranslate"`；严禁重绘品牌 Logo 几何形态。
4. **严禁使用 `innerHTML` 拼接未转义动态数据、严禁运行时引入外链 CDN、严禁在本支新建关联模版或 `.glb` 模型**。