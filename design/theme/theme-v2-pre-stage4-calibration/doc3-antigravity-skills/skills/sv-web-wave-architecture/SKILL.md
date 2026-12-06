---
name: sv-web-wave-architecture
description: Space Vanta Theme v2.0 网页搭建架构与海浪式视觉冲击施工技能。凡涉及页面模板搭建、Stage 3 分支复核、版式与正式字体授权、非平面 2D 兜底、跨页视图偏好记忆及双轨 SEO 隔离层时必须激活。
---

# Skill: Space Vanta 网页海浪架构、排版锁与 SEO 隔离规范（S-01）

## 1. 触发条件
在 `web/templates/`、`web/sections/`、`web/components/` 或模板私有 CSS/JS 中新建、改造或复核任何前台页面时触发。

## 2. 必须死守的架构红线
1. **18 个 Stage 1 L5@v02 冻结地基零改动**：绝不修改冻结清单内的 `theme.html`、5 层 CSS 底座、`sv-eco-store.js`、`sv-driver-core.js`、全局壳与独立空间基座。所有新增样式一律写进 `@layer sv.template`（零 `!important`），所有新状态经 `registerSlice`、新模版经 `registerTemplate` 挂载。
2. **跨板块 × 同模版 0–100 海浪起伏**：
   - **业务独立页（90–100）**：3D 本体交互 = 100（配 `reduced-motion`）、非平面 2.5D 最小全功能兜底 = 95、大标题与文案 = 90（配 `r3` 动效）。
   - **首页（75–88）**：4000K 生活大片 + Glass-Plane 四层景深（Z-Back 0.85x / Z-Mid 1.0x / Z-Front 1.08x / Z-Pin 0x），刻意比独立页低半拍。
   - **功能板块（50–68）**：去框化高效矩阵（`INP <= 200ms`）+ 按需单实例 `M-P` 3D。
   - **PDP 4A（35–55）**：左 55% 实拍/对比滑块/适量 3D，右 45% Z1 交易区强制 0 动效。
   - **Cart 4B / Checkout 4C（0–10）**：Cart 0% 3D、0% 金属，仅留 1 条 `SFX-2-FSP` 光轨（数字不动）；Checkout **LOCK-Z0 0% 侵入**。
   - **信任政策板块（0–15）**：Policy/Legal 锁定 ≤760px 纯静暖纸、**0% 3D、0% 动效、手工翻译禁机翻、NO_VARIANT**。
3. **正式编辑部大标题排版分域授权锁**：
   - **允许开放**：仅限业务独立页（Bundle / MTO / Scene / Privilege）与 Homepage 首页生态。
   - **基本不开放**：全站信任组件（Edge DDP 条、覆标抽屉、Lab 批次条、主体栏）锁定工具型无衬线 + 等宽数字。
   - **0 容忍封闭**：信任政策页（Policy / Legal / Contact）与 Checkout 严禁加载正式装饰字体与文字动效。
4. **双轨 SEO 物理隔离与同文异态**：
   - **轨道 A**：所有 SEO 核心元素（`hreflang`、`canonical`、4 类无虚假评分 JSON-LD、唯一 `<h1>` 且标 `data-sv-lcp="true"` 首次绘制即 `opacity: 1`、固定核心文案/FAQ）必须由服务端首包直出并隔离在 `data-sv-seo-shell="isolated"` 内。**严禁任何 3D/波浪 JS 读写、移动或销毁该容器**。
   - **轨道 B**：3D 舞台与波浪层挂载于独立兄弟节点 `data-sv-spatial-portal`，强制 `contain: layout paint style` 与定高占位（死保 `CLS = 0`）。
   - Desktop 展开长篇 SEO 说明，Mobile 375px 自动折叠进 `<details>`；`r3/r2/r1` 与爬虫文本 100% 一致（防 Cloaking）。
5. **非平面 2D 最小全功能兜底 + 跨页偏好记忆**：
   - 业务页提供高审美非平面 2.5D 平行操作台，**必须支持全部核心业务功能闭环**（选品、替换、刻字/规格、折扣报价、加购），与 3D 舞台双向订阅 `sv-eco-store`。
   - 顶部提供 `3D Spatial / 2D Workbench` 切换芯片，用户手动切换后持久化至 `localStorage['sv_view_pref_v2']`，跨业务页自动沿用。
6. **品牌词与合规硬锁**：
   - `SpaceVanta / Space Vanta / Bundle / MTO / Scene / Privilege / Season / Routine Saving / Lab-Verified` 全部加 `translate="no" class="notranslate"`。
   - 唯一运营主体为广东空间跨境（香港仅作 Stripe 收款，零 `Sold by`）；零 `HK$`/`HKD`；零倒计时/假稀缺/人物吉祥物；叙事严守 `Trust -> Motivate -> Remember`。

## 3. 防踩坑工程细则
- 严禁把 `perspective` 或 `transform: translate3d` 挂在 `<body>` 或 `<main>` 上（防止破坏 `position: sticky`）。
- 所有带位移入场的文字落定后必须回归 `transform: none`（防止 1x 屏字体发虚）。
- Worker 真实数据返回优先级必须严格高于静态兜底 JSON（`media-v3.json` 等仅作脱网兜底）；动态字段缺失或超时 >3000ms 时整行 `hidden`，严禁暴露裸 `{{PLACEHOLDER}}`。

## 4. 交付自检项（写入 `verify/ag/VERIFY_*.md`）
- [ ] Desktop 1440px & Mobile 375px 横向溢出均为 `0px`。
- [ ] `CLS = 0`、`LCP <= 2.5s`、`INP <= 200ms`。
- [ ] 18 冻结地基 `diff === 0 bytes`；`data-sv-seo-shell="isolated"` 无 JS 篡改记录。
- [ ] 切换 `sv_view_pref_v2` 跨页刷新后偏好保持生效，且 2D 模式可独立走完全部加购闭环。
