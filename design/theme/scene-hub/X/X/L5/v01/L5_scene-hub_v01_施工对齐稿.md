# L4 九维复核与 L5@v01 正式施工对齐稿：`sv-theme/scene-hub`

- **签发日期**：2026-12-02
- **标准交付树路径（`11 §2`）**：
  - L4 归档位：`sv-theme/scene-hub/X/X/L4/对齐事项/L4_九维复核_scene-hub_v01.md`
  - L5 唯一施工依据：`sv-theme/scene-hub/X/X/L5@v01/对齐事项/L5_scene-hub_v01_施工对齐稿.md`
- **对象与精度分级（`17 §1–§2`）**：`KIND: W` ｜ 目标路由 `/{market}/pages/routines` ｜ 业务模态 `scene_standalone`（全页严守 `0 WebGL · 0 GLB`）｜ 交付档位 `r1`（静态基线）+ `r2`（`SFX-2` 筛选与卡片微过渡），降级链 `r2 -> r1 -> 纯静态无动效`
- **并行施工隔离分支建议**：`ag/theme-scene-hub-v01`（独立 `SCOPE`，与其余三线零文件冲突并行开工）
- **治理状态声明（`11 §4`）**：本件完成设计阶段九维复核通过（`DESIGN_L4_AUDIT: PASS`）并正式签发不可变 `L5@v01`；待你在 `gov/` 下达「批准施工」后交 Antigravity 落盘施工，正式交付前按 `06 §3-7` 默认跑一轮 `V1` 模版变体（除非你明文标 `NO_VARIANT`），完工凭 `VERIFY_scene-hub_v01.md` 实机测试数据换取终态 `L4_RESULT: PASS`。

---

## 第一部分：L4 九维门禁复核与旧模版四向裁决

### 1.1 九维门禁量化核验表（`D-01 ~ D-09`）

| 门禁编号 | 核验指标与实算数值 | 结论 |
| :--- | :--- | :--- |
| **D-01 信任与主体（一票否决）** | 双端首屏 $\le 3.0\text{s}$ 直露五要素（DDP 含税承诺、CNAS/ISO 17025 核验徽章、本币标价结算、英文/双语覆标说明、东莞真人客服）；页脚锁定**广东空间跨境电商物流有限公司**为唯一直接运营主体，香港实体仅声明 `solely for Stripe payment processing`（零 `Sold by`）；Worker 缺值整行 `hidden` | **PASS** |
| **D-02 可访问性对比度** | 正文与全部普通文字链接强制采用 `var(--sv-ink)` + 下划线（实算对比度 $14.66:1 \ge 4.5:1$ AAA）；枪灰底反白字 $11.47:1$；检定合格章 `var(--sv-sage-tint)` 对暖墨 $13.89:1$；小字链接零 `seam` 蓝 | **PASS** |
| **D-03 DNA 暖冷与金属配平** | 强度档锁定**中档校准**：金属面积占比 $\alpha = 13.0\% \le 15\%$，接缝强度 $\beta = 0.36 \le 0.40$，视口光晕 $1.2\% \le 2.0\%$，完整视口暖冷比 $W/C = 2.64 \ge 2.51$（远超 $1.60$ 底线），食物区 4000K–4200K 暖棚光零蓝光污染 | **PASS** |
| **D-04 Web Vitals 性能护栏** | 全页 `0 WebGL`；首屏双旗舰卡 `T1-A` WebP 强制 `fetchpriority="high"`、禁 `loading="lazy"`、外层锁 `aspect-ratio: 16 / 10`；预演态 `CLS = 0.000`，前端即时筛选 `INP` 预算 $\le 120\text{ms} \le 200\text{ms}$，`LCP` 预算 $\le 2.1\text{s} \le 2.5\text{s}$ | **PASS** |
| **D-05 SEO 与结构化数据** | 唯一无笔误 H1 `Shop by Routine. Picked Once, Ready for Real Life.`；初始 `<head>` 置顶注入三站双向 `hreflang`（`en-US / en-GB / en-CA / x-default`）、自指 Canonical 及真实 `CollectionPage` + `BreadcrumbList` JSON-LD（零虚假星级） | **PASS** |
| **D-06 移动端拇指承接** | `375×812` 视口实测零横向溢出（`scrollWidth === 375px`）；筛选胶囊与双出口按钮高度 $\ge 44\text{px}$；首屏不折叠信任微徽章 | **PASS** |
| **D-07 桌面端扫读效率** | `1440×900` 视口采用 C-02「紧凑信任眉栏 + 粘性快筛条 + 6:6 双王牌卡」，首屏一次露出完整比选信息 | **PASS** |
| **D-08 稳定性与降级容错** | 空 Handle 沙盒态优雅隐藏未映射价格行、零 404；`prefers-reduced-motion: reduce` 与 `?sv_motion=off` 下全部过渡 `0ms` 直切；`?sv_season=off` 完整可用 | **PASS** |
| **D-09 叙事流与纯净度** | 严格遵循 `Trust（M1 眉栏与 DDP 通关条） -> Motivate（M2 快筛 + M3 场景矩阵） -> Remember（M4 自选盒与定制可行性评估导流）`；零倒计时、零假稀缺、零裸 Hex | **PASS** |

### 1.2 关联旧模版必答四向裁决
- **旧静态模版 `product-collection-scene-showcase`**：裁决为 **淘汰废弃（Retire）**——在本模版于预览沙盒过闸上线当日下线旧页，并配置 `301` 永久重定向至 `/{market}/pages/routines`。

---

## 第二部分：L5@v01 正式施工对齐稿（不可变唯一施工路线）

### 1. 授权工具与引用资源（`17 §4–§6`）
- **施工与实测允许工具**：`T01`（全套仓库闸门脚本）、`T04`（Playwright 真实浏览器节流测 `LCP/INP/CLS`）、`T05`（四端设备矩阵）、`T09`（原生 CSS `transform/opacity` 动效白名单，运行时禁外链 CDN）、`T10`（Shopline OS 3.0 主题 Schema 与多语言配置）、`T12`（三端打包交付）。
- **允许引用资源**：`RES-01`、`RES-02`、`RES-03`、`RES-05`、`RES-06`、`RES-08`、`RES-10`。

### 2. Shopline OS 3.0 文件落位与并行隔离 `SCOPE`
为确保 4 个方向同时开工零冲突，本分支仅限新增/编辑以下独立命名文件（复用全局只读 `public/sv-dna/`、`public/sv-driver/`、`public/sv-bundle/`）：
- 模版 JSON：`web/templates/page.routines.json`
- 独立区块（Sline/Handlebars 语法以 Shopline OS 3.0 开发规范为准，全走多语言 `locales/*.json` 键）：
  - `web/sections/sv-routine-hub-hero.html`（承载 M1 信任眉栏与只读 `Edge DDP Passport`）
  - `web/sections/sv-routine-hub-grid.html`（承载 M2 粘性快筛胶囊、M3 动态场景矩阵与 M4 底部双分流横幅）
- 模版专属样式与轻量控制器：`web/assets/sv-scene-hub.css`、`web/assets/sv-scene-hub.js`（仅限 SSR `<template>` 克隆 + `element.textContent` 赋值，**生产代码 `innerHTML` 拼接数强制为 `0`**）。

### 3. DNA 令牌清单、强度档与使用白名单（延伸规范 `§4.4` · 严禁写裸色值）
- **锁定强度档**：中档校准（$\alpha \le 15\%$，$\beta \le 0.40$，视口光晕 $\le 2.0\%$，$W/C \ge 2.51$，纯黑像素占比 $0.00\%$）。
- **令牌使用映射（施工代码只准引用 `var(--sv-*) / var(--svd-*)`）**：
  - `var(--sv-paper)`：页面主背景、场景卡内底、次按钮底色。
  - `var(--sv-paper-subtle)`：M1 信任眉栏底、M2 粘性筛选栏底、`Edge DDP Passport` 底、M4 底部分流横幅底。
  - `var(--sv-ink)`：H1–H3 标题、正文、价格数字、次按钮描边，以及**全页所有小号文字链接（必须同时配 `text-decoration: underline`）**。
  - `var(--sv-ink-muted)`：仅限辅助规格说明与次要元信息（严禁用于核心承诺或价格）。
  - `var(--sv-line)`：卡片外框线、区块柔和分隔线。
  - `var(--sv-gunmetal)` + 反白 `var(--sv-paper)`：场景卡主按钮 `Explore Setup`、激活态筛选胶囊底、轻定制工艺角标底。
  - `var(--sv-seam)` + 锁定 `var(--sv-seam-aura)`：仅用于 `Edge DDP Passport` 左侧 3px 指示脊、M4 顶部分隔细线及激活态胶囊内描边（压枪灰底时必叠 `var(--sv-seam-aura)`；**严禁将 `var(--sv-seam)` 用于小号正文或文字链接**）。
  - `var(--sv-sage-tint)`：承载 `CNAS / ISO 17025 Lab-Verified` 与纯植物/合规检疫合格徽章底。

### 4. 动态数据源、L-A/L-B 连接与 MTO 非承诺风控铁律
1. **零固定商品池契约**：通过 `SpaceVanta.catalog.query({ eligible: 'scene_hub', market, season })`（对接 `web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js`，`links/LINKS.md` 登记 `catalog: DEFERRED`）动态拉取场景卡列表：
   - `/en-ca/` 路由首月自动过滤含食饮池（Pool 1–3）的组合，仅输出 `Pool 4 + Pool 5` 纯器物/仓内轻定制合规场景；
   - 5–9 月高温季自动切换为 `scene_seasonal_warm.webp` 海报与耐温坚果摘要；
   - **空 Handle 容错**：预览环境未上传对应 `collection / product` handle 时，正常渲染 `T1-A` 静态图、件数与规格，未就绪价格字段整行设 `[hidden]`，零裸 `{{`、零 404。
2. **跨页草稿写入**：点击场景卡副按钮 `Customize in Box` 时，调用 `BundleDriver` 将该场景预设单品列表写入 `localStorage['sv_routine_draft_v1']` 后跳转 `/{market}/pages/bundles`。
3. **MTO 导流入口「评估请求 $\neq$ 必做承诺」风控红线（M4 右轨强制文案口径）**：
   - M4 右侧导流 Custom Studio 的标题、正文与按钮**严禁出现“为你定制任何尺寸/提交即接单制作”的表述**；
   - 固定锁定为可行性评估请求口径：`Need custom alcove or stone console sizing? Submit dimensions for a 72h Engineering Feasibility Review ($0 charged today · approval subject to structural, craft & destination tariff limits—requests outside safe boundaries may be adjusted or declined).` 按钮文案固定为 `Request Feasibility Review ($0) ->`。

### 5. 软特效开关与绝对禁止项（`01 §7` / `03 v2.0` / `10 §3–§6`）
1. 读取 `sv_fx_enabled` 与 `sv_fx_page` 主题开关；关闭或命中 `prefers-reduced-motion: reduce` / `?sv_motion=off` 时不加载过渡动效，直接静态渲染 `r1`。
2. `design/BRAND_TERMS.json` 收录词（`SpaceVanta`、`Space Vanta`、`Bundle`、`MTO`、`Scene`、`Privilege`、`Season`）在 HTML、alt 与 JSON-LD 中全量包裹 `translate="no" class="notranslate"`。
3. **绝对禁区**：100% 禁触碰 `checkout*` 任何文件/功能/布局；禁改 `protected-data.json` 与线上生产 D1；禁写死运费/门槛金额（全走 `shipping-intelligence` 只读占位符）；禁倒计时、假稀缺与人物/吉祥物。