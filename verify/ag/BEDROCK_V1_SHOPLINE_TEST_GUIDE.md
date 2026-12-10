# Space Vanta「地基 1.0（Shopline 实机测试版）」上传与双端巡检指南

- **性质说明**：非正式发版实机测试基座（本仓库严禁创建 `FINAL.md`），用于 `space-206e.myshopline.com` 双端实机跑测、板块精细化调优与承接下一棒 Codex Bundle P3 / MTO P3 模型合流。
- **ZIP 包精确路径**: `delivery/ag-theme-v2-bedrock-deep/packages/SpaceVanta_Bedrock_v1.0_ShoplineTest_d596630.zip`
- **对应代码冻结 SHA**: `d596630` (`d596630c4cdea5c0d720169296fb32d26bcef50e`)
- **ZIP 校验指标**:
  - 条目总数：`124` 个文件（已剥离 `web/` 前缀，`layout/theme.html` 位于 ZIP 根目录；全部 22 个 section 已按 SHOPLINE OS 3.0 规范映射为 `sections/<name>/<name>.html`，`sections/header-group.json` 与 `sections/footer-group.json` 保留于 `sections/` 根级；`0` 个平铺 `sections/*.html`、`0` 个 `.md`、`0` 个 `.DS_Store`、`0` 个 `__MACOSX`、`0` 个 `*.map`）
  - 压缩包体积：`1,120,531 bytes`（`1.0686 MB`，远低于 Shopline 50 MB 上限）
  - JSON & Sline 模板语法预检：`34 / 34` JSON 合法、`0` 项非 Sline 语法残留（已同步修正 `sv-page-system-v2.html` 的 `default("search")` 与 `{{#else if ... /}}`）
  - 静态资源引用校验：`0` 断链
  - **SHA-256**: `bfe6c7bcd5c56355c0b0dbba9502e088a6331af75c3dd57ba0b0bc6478ee8560`

---

## 一、Shopline 后台上传与预览步骤

1. 登录测试店铺后台 `space-206e.myshopline.com` -> **Online Store** -> **Themes**。
2. 点击 **Add theme** / **Upload theme**，选择本地文件：
   `delivery/ag-theme-v2-bedrock-deep/packages/SpaceVanta_Bedrock_v1.0_ShoplineTest_d596630.zip`
3. 等待主题解析完成（约 10–20 秒；包内无任何根级 `.md` 或 `.map` 阻断文件）。
4. 点击 **Preview**（先不要 Publish 到线上主主题），依次分别在桌面浏览器及手机真机（Safari / Chrome）切入 `/en-us/`、`/en-gb/`、`/en-ca/` 三站路径进行实机验证。

---

## 二、已激活实网能力 vs. 受控占位项

| 模块 / 端点 | 当前状态 | 实机预期表现 |
|---|---|---|
| **Bundle (`space-vanta-bundle`, `bundle-r004`)** | **LIVE** | `/ship/classes`、`/bundle/pool`（US/UK 39 款、CA 14 款纯器物）、`/bundle/offer`（5%/8%/10% `Routine Saving`）与 `/bundle/evaluate` Option A 全量实网连通。 |
| **Shipping (`space-vanta-shipping-intelligence`, `001H-R47.1`)** | **LIVE** | Cart 4B `POST /quote` 4+1 模式、季节性空运切换、`SFX-2-FSP v2` 免运进度条、邮编四态门控（Standard / Remote 独立附加费 / Restricted 锁单）全部实网连通。 |
| **Promotion / Privilege (`space-vanta-promotion`, `promotion-r200-privilege-v2`)** | **LIVE（D1 `0002` `active=0`）** | 实网返回 `ok: true, tier_code: "FREE_GUEST", samples: []`；前台渲染「Batch Calibration · Next Market Lot in Preparation」建筑级状态卡，待实机巡检确认并将 D1 `active` 翻为 `1` 后零改码自动开启 S1–S3 选品与领赠。 |
| **3D `.glb` 模型资产 (`sv_manifest_url`)** | **受控本地占位** | `sv_manifest_url` 置空；Bundle / MTO 保持 4000K 高清图版占位，留待下一棒 Codex Bundle P3 (`cx-p3/bundle-B-v2-hardening`) 与 MTO P3 (`cx-p3/mto-A-v2-hardening`) 合流及 R2 上传后开启。 |
| **Season (`market-festival`) & MTO (`mto-status`)** | **占位待切** | `sv_endpoint_market` 与 `sv_endpoint_mto` 置空占位（白名单已预开），待专项联调；`sv_endpoint_catalog` 永久禁止前台直连。 |

---

## 三、13 大细分板块双端实机跑测巡检表

请在真机测试时按 `/en-us/`、`/en-gb/`、`/en-ca/` 三站逐板块勾选与记录微调反馈：

| # | 板块模版 | 测试路由 | 桌面端（1440 / 4K）重点检查项 | 移动端（375px）重点检查项 | 实机状态 / 反馈记录 |
|---:|---|---|---|---|---|
| 1 | **Home** | `/`, `/en-ca/` | 4K 静默基底、1px 光学折射引信、`Explore SV Journey · 13s` 门户暗房 4 幕与 Escape 即时退出 | 全出血主图比例、0 横向溢出、右下 `SVCustomerHelp` 胶囊不遮挡文字与 Z1 CTA | `[ ] PASS / 备注:` |
| 2 | **Bundle** | `/pages/bundles` | 39 款实时选品池（CA 仅 14 款）、5%/8%/10% 折扣条、Option A 礼遇条距 Z1 `>=16px`、2D 切换流畅 | 375px 单列选品、槽位落槽反馈、底部 HUD 金额随货币实时重算 | `[ ] PASS / 备注:` |
| 3 | **Scene** | `/pages/routines` | 场景套组一键入盒、`air_mto` 标签校验、CA 屏蔽饮食场景 | 卡片流与按钮热区 `>=44x44px` | `[ ] PASS / 备注:` |
| 4 | **MTO** | `/pages/mto` | Bespoke / 7-Day 工坊图版与参数结构（预留 P3 模型接入位） | 表单输入、焦点环、0 横向溢出 | `[ ] PASS / 备注:` |
| 5 | **Privilege** | `/pages/privilege` | S1–S3 机制栏、`active=0` 校准卡、`£0.00`/`C$0.00`/`$0.00` 币种同步、CA 零食品词图 | 单列无溢出、按钮 `>=44x44px`、SEO 折叠面板可展开 | `[ ] PASS / 备注:` |
| 6 | **Collection** | `/collections/all` | 网格 4K 响应用图、快速筛选与跳转 PDP | 网格排版、触摸热区 | `[ ] PASS / 备注:` |
| 7 | **PDP 4A** | `/products/<handle>` | 4000K 零冷偏图版、DDP 履约标、Ship-to 估算 | 移动端吸底操作、手风琴抽屉 | `[ ] PASS / 备注:` |
| 8 | **Cart 4B** | `/cart` | `SFX-2-FSP v2` 双层扫光、`4+1` 运输复选、邮编四态（`10001`/`Y1A 1A1`/`99501`）、S1 栏位与 Z1 `I0` 静态隔离 | Z1 订单汇总清晰、Restricted 锁单拉起客服抽屉且邮箱安全换行 | `[ ] PASS / 备注:` |
| 9 | **Lab Reports** | `/pages/quality-lab-reports` | CNAS/PONY 批次抽屉、过滤与对比 | 抽屉关闭后焦点回退 | `[ ] PASS / 备注:` |
| 10 | **About** | `/pages/about` | 760px 冻结阅读宽度、`affiliated Dongguan hub` 与 USCC `91441900MAD1567G0A` | 窄屏排版与字体可读性 | `[ ] PASS / 备注:` |
| 11 | **Journal** | `/pages/journal` | 760px 冻结阅读宽度、零 `HKD`/`Investment` | 移动端无横向滚动 | `[ ] PASS / 备注:` |
| 12 | **Search** | `/search` | 搜索结果币种随 `/en-us/` `/en-gb/` `/en-ca/` 同步 | 输入框与按钮热区 `>=44x44px` | `[ ] PASS / 备注:` |
| 13 | **Trust Policy** | `/pages/shipping-ddp-guarantee` | `policy-lite` 零浮窗、零动态干扰、主体资质完整 | 纯静态合规展示 | `[ ] PASS / 备注:` |
| — | **Checkout (Z0)** | `/checkout` | **LOCK-Z0 物理 0% 侵入**（`SVEcoStore` / `SVTemplateRuntime` / `SVCustomerHelp` 均不挂载） | 原生结账流程完全不受主题影响 | `[ ] PASS / 备注:` |
