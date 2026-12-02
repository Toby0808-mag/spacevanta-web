# L4 九维复核与 L5@v01 正式施工对齐稿：`sv-theme/about-ecosystem`

- **签发日期**：2026-12-02
- **标准交付树路径（`11 §2`）**：
  - L4 归档位：`sv-theme/about-ecosystem/X/X/L4/对齐事项/L4_九维复核_about-ecosystem_v01.md`
  - L5 唯一施工依据：`sv-theme/about-ecosystem/X/X/L5@v01/对齐事项/L5_about-ecosystem_v01_施工对齐稿.md`
- **对象与精度分级（`17 §1–§2`）**：`KIND: W` ｜ 目标路由 `/{market}/pages/about` ｜ 交付档位 `r1`（静态完整基线）$\rightarrow$ `r2`（预留 `SFX-4` 接缝流向动效配置挂点）$\rightarrow$ `r3`（挂载已过闸弱 `r3` 手工巧礼盒模型 `prod_scene_choco_v01`，4000K 纯暖棚光防死黑，$\le 3000\text{ms}$ 硬超时静默回退暖纸海报）
- **并行施工隔离分支建议**：`ag/theme-about-ecosystem-v01`
- **核心修订记录（按用户拍板锁定）**：
  1. **彻底砍除“画大饼”式五步集团愿景路线**：全站（含 `Homepage`、`/pages/bundles` 及本 `About` 页）不再渲染 `Space Tech / Space Capital / Space Life` 等宏大未来控股路线文字，改为具象克制的 **「接缝流向品控动效画布（Origin-to-Door Seam Flow Canvas · `SFX-4`）」**，本轮在模版 Schema 与全局驱动层**先行预留动效配置链接（`fx_flow_config_url`）并登记 `DEFERRED`**，首版默认以 `r1` 暖纸静态档案图谱零阻塞交付（不提前消耗 `12%` 软特效周池，后续随时挂载动效 JSON 即插即亮）。
  2. **焊死两项合规事实**：源头合作商提供第三方检测报告归档备查（零“我方送检/自测”表述）+ 当前 Stripe 卡支付经香港非运营通道结算、后续新增支付方式直接归口空间跨境（广东空间跨境电商物流有限公司）。

---

## 第一部分：L4 九维门禁复核与旧区块四向裁决

### 1.1 九维门禁量化核验表（`D-01 ~ D-09`）

| 门禁编号 | 核验指标与实算数值 | 结论 |
| :--- | :--- | :--- |
| **D-01 信任、去大饼化与主体披露（一票否决）** | ① 彻底清退宏大控股路线后，全页仅聚焦真实可验证的当下履约事实，GMC 审核零多主体混淆风险；② 首屏 $\le 3.0\text{s}$ 直露唯一直接运营主体**广东空间跨境电商物流有限公司**（USCC `91441900MAD1567G0A`）、归档源头商第三方报告、DDP 含税一口价、本币结算与 24h 真人客服；③ 明确披露当前 Credit/Debit Card（via Stripe）由香港非运营通道结算、后续其他支付方式直接由空间跨境收款（全页 `Sold by` 计数 $= 0$） | **PASS** |
| **D-02 可访问性对比度** | 正文与全部跨页核验文字链接强制采用 `var(--sv-ink)` + 下划线（对比度 $14.66:1 \ge 4.5:1$ AAA）；合格印记采用 `var(--sv-sage-tint)`（$13.89:1$ AAA）；零 `seam` 蓝小字链接 | **PASS** |
| **D-03 DNA 暖冷与中档叙事配平** | 锁定**中档叙事态**：金属面积占比 $\alpha = 13.0\% \le 14\%$，接缝强度 $\beta = 0.36 \le 0.38$，视口光晕 $1.5\% \le 2.0\%$，完整视口暖冷比 $W/C = 2.82 \ge 2.68$，纯黑像素占比 $0.00\%$ | **PASS** |
| **D-04 Web Vitals 性能护栏** | 首屏 `4:3` 弱 `r3` 舞台与 M3 预留动效画布均锁定固定容器骨架，`CLS = 0.000`；`S0` 直出 4000K 暖棚 WebP（`fetchpriority="high"`、禁 `lazy`），`LCP` $\le 2.0\text{s} \le 2.5\text{s}$，`INP` $\le 120\text{ms} \le 200\text{ms}$ | **PASS** |
| **D-05 SEO 与结构化数据** | 唯一无笔误 H1 `Curated at the Origin. Verified & Sealed in Dongguan.`；置顶注入三站双向 `hreflang`（`en-US / en-GB / en-CA / x-default`）、自指 Canonical 及真实 `AboutPage` + `Organization` + `BreadcrumbList` JSON-LD | **PASS** |
| **D-06 移动端拇指承接** | `$375 \times 812$` 视口下首屏四项信任徽章不折叠，M3 流向画布自动转为纵向三步时间轴（预留动效未挂载时零空白框、零报错），`scrollWidth === 375px` 零横向溢出 | **PASS** |
| **D-07 桌面端真实买手叙事** | C-02 修订版：首屏买手品控宣言配弱 `r3` 巧礼盒舞台 $\rightarrow$ 中段预留配置链接的「源头原袋 $\rightarrow$ 东莞覆标 $\rightarrow$ 单箱 DDP」接缝动效画布 $\rightarrow$ 底部唯一主体披露与双轨回流 CTA | **PASS** |
| **D-08 稳定性与双重静默回退** | ① `prod_scene_choco_v01` 超 `3000ms` 或异常 100% 静默回退 `S0` 暖纸海报；② M3 预留动效配置链接为空、404、`>3000ms` 超时或 `?sv_motion=off` 时 100% 静默保持 `r1` 静态图谱（`03 v2.0`） | **PASS** |
| **D-09 叙事流与纯净度** | 严格遵循 `Trust -> Motivate -> Remember`，彻底杜绝“画大饼”夸大宣传；代码零裸色值、零 `innerHTML` 拼接 | **PASS** |

### 1.2 关联旧区块必答四向裁决
- **现网 `Homepage` 与 `/pages/bundles` 顶部的「五步集团生态愿景」文字块**：裁决升级为 **淘汰宏大口号并降维重构为具象履约动效槽（Retire Grandiose Copy & Replace with Reserved `SFX-4` Seam-Flow Slot on About Page）**。

---

## 第二部分：L5@v01 正式施工对齐稿（不可变唯一施工路线）

### 1. 授权工具与引用资源（`17 §4–§6`）
- **施工与实测允许工具**：`T01`、`T02`（调用全局 `sv-driver` 挂载弱 `r3` `prod_scene_choco_v01`）、`T04`、`T05`、`T06`（只读引用 `https://assets.spacevanta.com/`，禁 `r2.dev`）、`T09`（原生 CSS / WAAPI / IntersectionObserver 白名单，运行时禁外链 CDN）、`T10`（Shopline OS 3.0 Schema 预留动效配置链接）、`T12`。
- **允许引用资源**：`RES-01`、`RES-02`、`RES-03`、`RES-04`、`RES-05`、`RES-06`、`RES-08`、`RES-10`。

### 2. Shopline OS 3.0 实机文件落位与并行隔离 `SCOPE`（零改动 `web-paths.json`）
- **模版 JSON**：`web/templates/page.about.json`
- **同名子目录区块**：
  - `web/sections/sv-about-curation-hero/sv-about-curation-hero.html`（M1 左栏买手品控宣言 + 右栏 `4:3` 锁比弱 `r3` `prod_scene_choco_v01` 舞台）
  - `web/sections/sv-about-seam-flow/sv-about-seam-flow.html`（M2/M3 东莞集货仓三道封印静态基线 + **预留 `SFX-4` 接缝流向动效挂载容器与配置链接 Schema** + 法定唯一主体/收款说明 + M4 双轨转化回流桥）
- **模版私有静态资源**：`web/public/sv-about/sv-about.css`、`web/public/sv-about/sv-about.js`（纯 `DOM + textContent`，**零 `innerHTML` 拼接**；3D 与动效钩子只读调用全局 `web/public/sv-driver/`）。

### 3. DNA 令牌清单、强度档与使用白名单（延伸规范 `§4.4` · 严禁写裸色值）
- **锁定强度档**：中档叙事态（$\alpha \le 14\%$，$\beta \le 0.38$，视口光晕 $\le 2.0\%$，$W/C \ge 2.68$，纯黑像素占比 $0.00\%$）。
- **语义令牌映射（代码中仅允许引用 `var(--sv-*)`）**：
  - `var(--sv-paper)`：页面大底、首屏宣言卡底、巧礼盒内衬暖底、次按钮底。
  - `var(--sv-paper-subtle)`：M2/M3 接缝流向动效画布底、三步实证子卡底、主体合规注记框底。
  - `var(--sv-ink)`：H1–H3 标题、叙事正文、主体与收款说明，以及**全部跨页核验文字链接（强制带 `text-decoration: underline`）**。
  - `var(--sv-ink-muted)`：舞台状态注记与辅助说明。
  - `var(--sv-line)`：画布边框与静态连接虚线（动效未激活时的 `r1` 默认连线）。
  - `var(--sv-gunmetal)` + 反白 `var(--sv-paper)`：弱 `r3` 舞台边框、主体说明左侧 3px 封边、`Explore Ready-Made Routines` 主按钮（`I0` 零动效）。
  - `var(--sv-seam)` + `var(--sv-seam-aura)`：预留给 `SFX-4` 接缝流向轨迹线的唯一强调色令牌（压枪灰处必叠 `var(--sv-seam-aura)`，禁作小字链接）。
  - `var(--sv-sage-tint)`：承载 `Origin-Direct (1=A)` 与 `Supplier Lab Dossiers on File` 核验徽章底。

### 4. 核心工程契约：预留动效配置链接（代替五步集团大饼）与合规口径

1. **为什么改为动画动效更优 & 如何预留配置链接（对齐 `03 v2.0` & `12 §4–§5`）**：
   - **视觉与心智降维增信**：不讲未落地的集团板块，改用一条克制的蓝色接缝光线（`var(--sv-seam)`）串联三座真实节点：**`Node 01 · Origin Small-Batch (1=A Inner Pack)` $\rightarrow$ `Node 02 · Dongguan Hub Batch Check & English/EN-FR Over-Sticker` $\rightarrow$ `Node 03 · One-Box DDP Consolidated Parcel`**。
   - **区块 Schema 预留配置项（`T10` · 开箱即备好挂点）**：
     在 `sv-about-seam-flow` 区块 Schema 中预置以下可配置字段（绑定多语言键，禁硬编码单语）：
     - `fx_seam_flow_enabled`（`checkbox`，默认 `false`；同时受全局 `sv_fx_enabled` 与 `sv_fx_page` 总闸约束）；
     - `fx_seam_flow_config_url`（`text / url`，默认值预留为 `/public/sv-driver/fx/page/profiles/about-seam-flow.v1.json`，支持后续后台直接填入或替换动效配置链接）；
     - `fx_seam_flow_fallback_poster`（`image_picker` 可选静态图覆盖）。
   - **DOM 挂载契约与 `L-B DEFERRED` 登记**：
     - DOM 容器固定输出 `<div class="sv-seam-flow-stage" data-sv-fx="sfx-4-seam-flow" data-sv-fx-config="{{ section.settings.fx_seam_flow_config_url }}">`，内部默认 SSR 渲染完整的 `r1` 三步静态暖纸节点图（`CLS = 0.000`）；
     - `sv-about.js` 检测当 `fx_seam_flow_enabled === true` 且非 `prefers-reduced-motion: reduce` / `?sv_motion=off` 时，带 `3000ms` 超时 `try/catch` 请求 `data-sv-fx-config` 交由 `SpaceVanta.fx?.mountPageFlow` 驱动；在动效包尚未开发或链接未填/404 时，**100% 静默停留于 `r1` 静态三步图谱，零报错、零白框**；
     - 在 `links/LINKS.md` 登记 `LINK|about-seam-flow|page|public/sv-driver/fx/page/profiles/about-seam-flow.v1.json|DEFERRED|sfx-about-flow|About 页接缝流向 SFX-4 动效配置预留`（附简明 `deferred/sfx-about-flow/PROPOSAL.md`，后续想精雕该动效时再单开 `F-softfx` 走 `03 v2.0` 即可，完全不卡本轮模版上线）。

2. **弱 `r3` 巧礼盒舞台与路由/季节保护**：
   - 调用全局 `public/sv-driver/` 按需挂载 `prod_scene_choco_v01`（`S0` 直出 4000K 海报，`>3000ms` 硬超时静默退回海报）；当路由为 `/en-ca/`（首月非食饮门控）或处于 5–9 月高温季时，舞台自动展示 `Craft Box Archive Showcase` 标签，不暴露违规/热敏食饮直购入口。

3. **源头报告与双轨收款披露锁定**：
   - 品控叙述固定为核验归档源头合作厂商提供的 CNAS / ISO 17025 / SGS / PONY 报告 + 东莞仓批次核对与法定覆标（严禁提送检场合或写我方自测）；
   - 底部法定主体框固定披露：**广东空间跨境电商物流有限公司**唯一直接运营；当前 Credit/Debit Card（via Stripe）经香港非运营通道结算（零 `Sold by`），后续开通的其他支付方式直接由空间跨境收款。

### 5. 绝对禁止项
- 严禁重新塞回 `Space Capital / Space Tech` 等“画大饼”控股口号；严禁出现 `Sold by` 或自测实验室表述；品牌词全量锁 `translate="no" class="notranslate"`；100% 禁触碰 `checkout*`、`protected-data.json` 与线上生产 D1。