# L4 九维复核与 L5@v01 正式施工对齐稿：`sv-theme/bundle-workspace`

- **签发日期**：2026-12-02
- **标准交付树路径（`11 §2`）**：
  - L4 归档位：`sv-theme/bundle-workspace/X/X/L4/对齐事项/L4_九维复核_bundle-workspace_v01.md`
  - L5 唯一施工依据：`sv-theme/bundle-workspace/X/X/L5@v01/对齐事项/L5_bundle-workspace_v01_施工对齐稿.md`
- **协同模型锚点**：承接 **`sv-models/生态业务模型/bundle/B/V1/L5@v02/`** 及 **`PATCH-v02.1`（`Hero 3D + Auto Minimal M-Proto` 双轨动态入槽机制）** 的网页 DOM 与 SSR 宿主壳层
- **对象与精度分级（`17 §1–§2`）**：`KIND: W` ｜ 目标路由 `/{market}/pages/bundles` ｜ 交付档位 `r1 -> r2 -> r3`（`viewMode: "bundle_standalone"`：挂载唯一母盒 `Child_Tray_B.glb` `LOD0 · 1,100 tris` + 外置 `bundle-tray-b.json`；降级链 `r3 -> r2 -> r1 -> T1-A 暖纸静态选箱台`）
- **并行施工隔离分支建议**：`ag/theme-bundle-workspace-v01`
- **治理状态声明（`11 §4`）**：设计阶段九维复核通过（`DESIGN_L4_AUDIT: PASS`）并签发不可变 `L5@v01`；正式交付前按 `06 §3-7` 默认跑一轮 `V1` 模版变体，完工凭 `VERIFY_bundle-workspace_v01.md` 换取终态 `L4_RESULT: PASS`。

---

## 第一部分：L4 九维门禁复核与旧模版四向裁决

### 1.1 九维门禁量化核验表（`D-01 ~ D-09`）

| 门禁编号 | 核验指标与实算数值 | 结论 |
| :--- | :--- | :--- |
| **D-01 信任与主体（一票否决）** | 彻底剥离原首屏上方集团五步生态图；首屏 $\le 3.0\text{s}$ 直露选箱策展台、常驻 `EcosystemSlot`（`Space Express · One DDP Parcel`）、`Edge DDP Passport`、本币计价、PDF 质检快看与客服；页脚锁定**广东空间跨境电商物流有限公司**唯一运营主体（零 `Sold by`） | **PASS** |
| **D-02 可访问性对比度** | 全部规则说明与 `View Lab PDF Summary` 链接强制 `var(--sv-ink)` + 下划线（$14.66:1$ AAA）；枪灰底接缝配 `var(--sv-seam-aura)`（$11.72:1$ AAA）；合格章 `var(--sv-sage-tint)`（$13.89:1$ AAA） | **PASS** |
| **D-03 DNA 暖冷与金属配平** | 锁定 **`bundle_mto` 中档**：全幅暖纸策展台面反衬五阶拉丝枪灰外壁（$\alpha = 15.0\% \le 35\%$）与内腔原浆棉纸 6 格隔板，接缝 $\beta = 0.40$（微开盒 $0.45$），视口光晕 $1.9\% \le 2.0\%$，完整视口暖冷比 $W/C = 2.52 \ge 2.51$，彻底消除“黑铁块”冷感 | **PASS** |
| **D-04 Web Vitals 性能护栏** | 禁建高面数全景 3D 房间（守全站重 `r3` $\le 2$ 铁律，台面刻度与柔光斑由零多边形 CSS/SVG 承载）；预锁舞台与抽屉几何尺寸 `CLS = 0.000`；槽位点按与忌口快筛 `INP` $\le 140\text{ms} \le 200\text{ms}$ | **PASS** |
| **D-05 SEO 与结构化数据** | 修复旧笔误 `...routine.routine.`，锁定唯一 H1 `Build Your Everyday Box in Under Two Minutes.`；置顶注入三站双向 `hreflang`、自指 Canonical 及无虚假评分的 `WebPage / BreadcrumbList` JSON-LD | **PASS** |
| **D-06 移动端单拇指磁吸体验** | `< 768px`（`375×812`）锁定「上屏 $38\%$ 粘性托盘（`T2-B` 烘焙底影）+ 下屏 $62\%$ 磁吸风琴标本轨」，以 `280ms` 点按瞬吸（`Tap-to-Snap`）替代易误触长拖拽，热区 $\ge 44\times 44\text{px}$，`scrollWidth === 375px` | **PASS** |
| **D-07 桌面端去 2D 网格效率** | C-02 `Spatial Atelier Desk` + 半透明暖纸标本抽屉轨 + 顶部 4 枚忌口胶囊（实时高亮盒内冲突格并给一键同池平替）+ 右侧紧凑 `Z1` 封箱结算坞 | **PASS** |
| **D-08 成交零阻塞与五故障回退** | 点 `Add This Bundle` `0ms` 瞬间异步发出加购请求并锁 3 次连点幂等，`Z1` 按钮与金额数字 **零动效零滚动**，仅左侧托盘并行播放 $\le 480\text{ms}$ 合盖蓝缝封印；5 类故障与 `>3000ms` 超时 100% 静默回退 `r1` | **PASS** |
| **D-09 叙事流与动态池兼容** | 遵循 `Trust -> Motivate -> Remember`；完整支持 `PATCH-v02.1` 未建模新商品自动匹配 `SV_MPROTO_BASE_*.glb` 盲插入槽零穿模 | **PASS** |

### 1.2 关联旧模版与历史区块必答四向裁决
1. **原 `/pages/bundles` 顶部集团五步生态愿景块**：裁决为 **降级剥离（Downgrade 迁入 Batch 3 `about-ecosystem`）**。
2. **原 `/pages/bundles` 左右 50/50 呆板网格宿主壳层**：裁决为 **迭代重构（Iterate 至本 `L5@v01` Spatial Atelier Desk 壳层，底层复用 `public/sv-bundle/BundleDriver.js` 与 `sv-glb-stage.bundle.js`）**。
3. **旧版独立 `Bundles Statement`（含过时 `3%–7%` 折扣文案）**：裁决为 **降级收编（Downgrade 至 Batch 3 `mechanism-rules-hub` 并全量刷新为 `5% / 8% / 10% Routine Saving`）**。

---

## 第二部分：L5@v01 正式施工对齐稿（不可变唯一施工路线）

### 1. 授权工具与引用资源（`17 §4–§6`）
- **施工与实测允许工具**：`T01`、`T02`、`T04`、`T05`、`T06`、`T09`、`T10`、`T12`。
- **允许引用资源**：`RES-01`、`RES-02`、`RES-03`、`RES-04`、`RES-05`、`RES-06`、`RES-08`、`RES-10`。

### 2. Shopline OS 3.0 文件落位与并行隔离 `SCOPE`
- 模版 JSON：`web/templates/page.bundles.json`
- 独立宿主区块與资源（调用全局驱动层，不另建平行引擎）：
  - `web/sections/sv-bundle-atelier-desk.html`（承载修正 H1、常驻 `EcosystemSlot`、4 枚忌口快筛胶囊、全幅暖纸策展舞台容器、原地 `T4-A/B` 覆标与 `G-0` 质检舱、环绕标本抽屉轨、右侧/底部粘性 `Z1` 结算坞）
  - `web/assets/sv-bundle-workspace.css`、`web/assets/sv-bundle-workspace.js`（100% SSR DOM / `<template>` + `element.textContent`，**严禁 `innerHTML` 拼接**）。

### 3. DNA 令牌清单、强度档与使用白名单（延伸规范 `§4.4` · 严禁写裸色值）
- **锁定强度档**：`bundle_mto` 中档校准（$\alpha = 15\%–16\% \le 35\%$，$\beta = 0.40/0.45$，视口光晕 $\le 2.0\%$，$W/C \ge 2.51$，纯黑像素占比 $0.00\%$）。
- **令牌使用映射（只准引用 `var(--sv-*) / var(--svd-*)`）**：
  - `var(--sv-paper)`：全幅 `Spatial Atelier Desk` 台面底、托盘 6 格原浆棉纸隔板映衬底、标本单项卡内底。
  - `var(--sv-paper-subtle)`：顶部信任眉栏底、环绕半透明标本抽屉轨底、右侧 `Z1` 结算坞底、`T4-A/B` 覆标对照子卡底。
  - `var(--sv-ink)`：唯一 H1、池标签、净重与单价数字、忌口冲突虚线提示框，以及**所有规则说明与检测报告 PDF 摘要文字链接（强制带下划线）**。
  - `var(--sv-ink-muted)`：`80×86mm` 台面档案刻度字符、槽底 `01–06` 编号注记、`crossPoolLimit <= 2` 计数辅助文字。
  - `var(--sv-line)`：刻度虚线、标本卡与抽屉柔和边界。
  - `var(--sv-gunmetal)` / 五阶拉丝渐变令牌：`Add This Bundle` 主按钮（`Z1` 零动效）、激活态筛选胶囊底、`EcosystemSlot` 精密徽章底。
  - `var(--sv-seam)` + `var(--sv-seam-aura)`：`5% / 8% / 10%` 阶梯进度填充条、当前锁焦槽位框、外置 `SVFX_seam_seal` $\le 480\text{ms}$ 合盖封箱光扫引用色（压枪灰必配 `var(--sv-seam-aura)`，禁作小字链接）。
  - `var(--sv-sage-tint)`：第 6 格 `T3-A` `+$0 Privilege` 预留位、`MixedMtoHintF2` 单箱合发提示、`Tap-to-Snap` `180ms` 槽底定心脉冲与 `G-0` 报告章。

### 4. 动态池、跨页衔接与 Pool 5 轻定制非无条件承诺规则
1. **动态商品池与规则计算解耦**：
   - 标本抽屉轨统一消费 `SpaceVanta.catalog.query({ eligible: 'bundle', market, season })`（自动执行 `/en-ca/` 首月纯器物隔离、5–9 月热敏黑巧换坚果、以及 `Hero 3D + Auto Minimal M-Proto` 双轨挂载）；
   - 槽位校验（`crossPoolLimit <= 2`）与阶梯计价（3 件 `5%` / 4–5 件 `8%` / 6 件 `10%`）交 `workers/bundle`（`L-A LINKED`）执行，包邮差额只读读取 `shipping-intelligence` 占位符（缺值整行 `hidden`）。
2. **跨页迎宾与忌口平替闭环**：
   - 检测到 `localStorage['sv_routine_draft_v1']` 时平滑执行 `240ms` `12° -> 72°` 开盒迎宾并轻聚焦第 6 格；
   - 点击顶部忌口胶囊时即时高亮盒内冲突格，并提供一键同池合规平替按钮。
3. **Pool 5 轻定制件入箱边界说明（防“填什么都能做”误解）**：
   - 在 `Pool 5 · 48h Express Craft` 抽屉轨与槽位提示中明确写明：随箱合发的仓内轻定制仅支持**标准验证模板内的字符集与固定刻印安全区**；若用户需要非标尺寸、特殊图形或定制家具（如壁龛柜/岩板吧台），不可直接在选箱台强填承诺，须导流至 `/{market}/pages/mto` 提交 **72h 可行性评估请求（需经人工审核，超界可拒批）**。

### 5. 软特效开关与绝对禁止项
1. 同步读取 `03 v2.0 C2` 六项分类开关（`sv_fx_enabled / opening / component / model / page / pdp_tier`）；命中 `prefers-reduced-motion: reduce` 或 `?sv_motion=off` 时，开盒迎宾、瞬吸回弹与 $\le 480\text{ms}$ 合盖封印一律 **`0ms` 直切静态终态**。
2. 品牌词全量锁 `translate="no" class="notranslate"`；100% 禁碰 `checkout*`、`protected-data.json` 与线上生产 D1。