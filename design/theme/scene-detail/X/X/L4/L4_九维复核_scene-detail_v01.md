# L4 九维复核与 L5@v01 正式施工对齐稿：`sv-theme/scene-detail`

- **签发日期**：2026-12-02
- **标准交付树路径（`11 §2`）**：
  - L4 归档位：`sv-theme/scene-detail/X/X/L4/对齐事项/L4_九维复核_scene-detail_v01.md`
  - L5 唯一施工依据：`sv-theme/scene-detail/X/X/L5@v01/对齐事项/L5_scene-detail_v01_施工对齐稿.md`
- **协同锚点**：严格对齐已签发 **`L5_bundle_B_v02_手册.md`（+ `PATCH-v02.1`）** 与 **`L5_mto_A_v02_手册.md`（+ `PATCH-v02.1`）**
- **对象与精度分级（`17 §1–§2`）**：`KIND: W` ｜ 目标路由 `/{market}/pages/routines/*`（单套参数化母模版驱动全部主力场景页）｜ 交付档位 `r1 -> r2 -> r3`（`viewMode: "scene_hybrid"`：`S0` `T1-A` 4000K 2D 海报直出 -> `S3` 同源降级 `Child_Tray_B_lod1.glb` + 外置 `SFX-3` 配置 `bundle-tray-b.json`；超时 `>3000ms` 或异常静默退回 `T1-A`）
- **并行施工隔离分支建议**：`ag/theme-scene-detail-v01`
- **治理状态声明（`11 §4`）**：设计阶段九维复核通过（`DESIGN_L4_AUDIT: PASS`）并签发不可变 `L5@v01`；正式交付前按 `06 §3-7` 默认跑一轮 `V1` 模版变体，完工凭 `VERIFY_scene-detail_v01.md` 实测数据换取终态 `L4_RESULT: PASS`。

---

## 第一部分：L4 九维门禁复核与旧模版四向裁决

### 1.1 九维门禁量化核验表（`D-01 ~ D-09`）

| 门禁编号 | 核验指标与实算数值 | 结论 |
| :--- | :--- | :--- |
| **D-01 信任与主体（一票否决）** | 首屏右栏粘性决策舱 $\le 3.0\text{s}$ 直露 `Edge DDP Passport`（含税一口价、分市场包邮规则占位）、本币结算、CNAS/PONY 报告入口与真人客服；页脚锁定**广东空间跨境电商物流有限公司**唯一运营主体（香港实体仅作 Stripe 收款，零 `Sold by`）；空字段整条 `hidden` | **PASS** |
| **D-02 可访问性对比度** | 正文、`Shop Individual Pieces` 与报告摘要链接全部强制 `var(--sv-ink)` + 下划线（$14.66:1$ AAA）；枪灰底接缝必配 `var(--sv-seam-aura)`（$11.72:1$ AAA）；`G-0` 只读合格印记用 `var(--sv-sage-tint)`（$13.89:1$ AAA） | **PASS** |
| **D-03 DNA 暖冷与金属配平** | 锁定 **`bundle_mto` 中档校准**：金属占比 $\alpha = 15.0\% \le 35\%$，接缝强度 $\beta = 0.40$，视口光晕 $1.8\% \le 2.0\%$，完整舞台帧暖冷比 $W/C = 2.51 \ge 1.60$；严守 `metalRampGuard`（亮银居末 $18\%$ 且距 `seam-aura` $> 2\text{px}$），食物槽位 4000K 纯暖光零蓝光污染 | **PASS** |
| **D-04 Web Vitals 性能护栏** | `S0` 首屏 `0 WebGL · 0 GLB`，直出 `T1-A` WebP（`fetchpriority="high"`，$\Delta E \le 2.0$，锁 `4:3` 宽高比）；原地展开 `T4-A/B` 覆标抽屉预留固定容器骨架，`CLS = 0.000`；槽位点选 `INP` 预算 $\le 150\text{ms} \le 200\text{ms}$ | **PASS** |
| **D-05 SEO 与结构化数据** | 每个场景实例注入唯一无笔误 H1、三站双向 `hreflang`、自指 Canonical 及真实 `Product` / `BreadcrumbList` / `FAQPage` JSON-LD（严禁注入未发生的虚假星级评价） | **PASS** |
| **D-06 移动端拇指承接** | `375×812` 下自动切换 `T2-B` 烘焙底影（`shadowMap=false`，省 $44.3\%$ Draw Calls）与 `T4-B` 单栏覆标对照；底部粘性双出口热区 $\ge 44\times 44\text{px}$ 且避让悬浮客服，零横向滚动 | **PASS** |
| **D-07 桌面端扫读效率** | C-03 左 7 列锁机位舞台 + 原地内嵌覆标质检舱、右 5 列三出口粘性决策舱，检视检测报告时绝不遮挡右侧加购主按钮 | **PASS** |
| **D-08 稳定性与五故障注入** | `Z1` 按钮 `Take This Set` `0ms` 异步派发 + 3 次连点幂等锁 + 按钮与数字**零动效**；`SFX-3` 五类异常与 `>3000ms` 硬超时 100% 静默回退 `T1-A` 海报 | **PASS** |
| **D-09 叙事流与 MTO 边界** | 遵循 `Trust -> Motivate -> Remember`；页底 `M4 Complete the Corner` 与槽位轻定制均明确标注**「可行性预检/评估请求，非无条件必做承诺」** | **PASS** |

### 1.2 关联旧模版必答四向裁决
- **旧静态模版 `product-collection-scene-showcase`**：裁决为 **淘汰废弃（Retire + 301 重定向至对应 `/{market}/pages/routines/<scene-handle>`）**。

---

## 第二部分：L5@v01 正式施工对齐稿（不可变唯一施工路线）

### 1. 授权工具与引用资源（`17 §4–§6`）
- **施工与实测允许工具**：`T01`、`T02`（调用全局 `sv-glb-stage.bundle.js` 实机验证 `Child_Tray_B_lod1.glb` 加载与回退）、`T04`、`T05`、`T06`（只读引用 `https://assets.spacevanta.com/` R2 资产，禁 `r2.dev`）、`T09`、`T10`、`T12`。
- **允许引用资源**：`RES-01`、`RES-02`、`RES-03`、`RES-04`、`RES-05`、`RES-06`、`RES-08`、`RES-10`。

### 2. Shopline OS 3.0 文件落位与并行隔离 `SCOPE`
- 模版 JSON：`web/templates/page.routine-detail.json`（通过主题编辑器 `T10` `scene_id` 设置或页面 handle 参数化复用，严禁复制 4 套重复代码）
- 独立区块：
  - `web/sections/sv-scene-hybrid-stage.html`（左 7 列 `S0/S3` 一模双引擎舞台 + 原地 `T4-A/B` 双态覆标与 `G-0` 只读抽屉 + 右 5 列三出口粘性决策舱）
  - `web/sections/sv-scene-single-pieces.html`（M3 30 秒冲调微步骤 + 单品独立拆买列表）
  - `web/sections/sv-scene-corner-mto.html`（M4 条件挂载 `SpaceVanta.models.mto.mountCornerCard` 大件可行性评估入口）
- 模版专属资源：`web/assets/sv-scene-detail.css`、`web/assets/sv-scene-detail.js`（零 `innerHTML` 模板拼接，纯 DOM API + `textContent`）。

### 3. DNA 令牌清单、强度档与使用白名单（延伸规范 `§4.4` · 严禁写裸色值）
- **锁定强度档**：`bundle_mto` 中档校准（$\alpha = 15\%$，$\beta = 0.40$，视口光晕 $\le 2.0\%$，$W/C = 2.51$，纯黑像素占比 $0.00\%$）。
- **令牌使用映射（只准引用 `var(--sv-*) / var(--svd-*)`）**：
  - `var(--sv-paper)`：页面大底、舞台 6 格原浆棉纸隔板映衬底、`T4-A/B` 覆标抽屉外框底、次按钮底。
  - `var(--sv-paper-subtle)`：右侧粘性决策舱底、`T4-A/B` 左右内袋对照子卡底、M3 单品拆买区与 M4 大件区底。
  - `var(--sv-ink)`：唯一 H1、价格、规格正文，以及**全部小号文字链接（含报告 PDF 钩子、返回枢纽页、单品详情跳转，强制带下划线）**。
  - `var(--sv-ink-muted)`：净重、冲调耗时辅助注记与可定制公差免责说明。
  - `var(--sv-line)`：抽屉、槽位卡与拆买卡柔和边框。
  - `var(--sv-gunmetal)` / 五阶拉丝渐变令牌：`Z1` 主加购按钮 `Take This Set`（反白 `var(--sv-paper)` 字，**`I0` 零过渡零动效**）、`Child_Tray_B_lod1` 外框衔接壳。
  - `var(--sv-seam)` + `var(--sv-seam-aura)`：选中检视槽位高亮框、`Edge DDP Passport` 指示边、工艺角标细线（压枪灰必配 `var(--sv-seam-aura)`，禁作小字正文）。
  - `var(--sv-sage-tint)`：第 6 格 `T3-A` `+$0 Privilege` 试吃位底色、`MixedMtoHintF2` 单箱合发提示底、`G-0` 只读检测单号徽章底。

### 4. 一模双引擎、四向出口与「MTO 非必做承诺」风控契约
1. **双引擎与双轨子件渲染（对齐 `L5_bundle_B_v02` + `PATCH-v02.1`）**：
   - 调用全局 `sv-glb-stage.bundle.js`（`viewMode: "scene_hybrid"`）与 `CatalogFeedAdapter` 动态获取当前场景单品（支持 `hero_3d` 专属 `.glb` 与 `auto_mproto` 5 套基底 `.glb` 动态贴图双轨渲染）；
   - 5 件预设场景的第 6 槽位默认显示 `T3-A`（`+$0 Privilege` 随箱免费试吃装），悬停或补满第 6 件切 `T3-B`（解锁 `10%` 满箱折扣 + 仅 `/en-us/` 显免空运差额）；
   - 点击任意槽位在 `CLS = 0` 下刷新 `T4-A/B`「源头工坊原装内袋 vs 东莞仓目标国法定英文/英法双语覆标」与 `G-0` 只读检测报告编号（强制 `llmCallsCount === 0`）。
2. **三出口无损流转**：
   - **出口 A（整套加购）**：`Take This Set` `0ms` 异步加购并锁 3 次连点幂等（空 Handle 沙盒态自动 `disabled` 并提示映射待传，保留完整抽屉体验）；
   - **出口 B（带参进独立选箱台）**：`Customize This Routine` 将当前槽位组合写入 `localStorage['sv_routine_draft_v1']` 跳 `/{market}/pages/bundles`（开放 `crossPoolLimit <= 2`）；
   - **出口 C（独立拆买）**：M3 `Shop Individual Pieces` 支持不凑套组单买任一单品。
3. **MTO 关联项「评估请求 $\neq$ 必做承诺」硬性边界（两处必落）**：
   - **① 槽位内 `mto_express`（Pool 5 仓内 48h 轻定制件）**：明确标注仅开放**预设安全刻印区与标准字库/字数上限**（违反第三方商标侵权、违禁词或超出激光安全区的输入在预检/人工复核时予以拦截退回，不代表填任何内容都能刻）；
   - **② 页底 `M4 · Complete the Corner`（调用 `SpaceVanta.models.mto.mountCornerCard`）**：`S0` Cold 2D 零 WebGL 渲染窄型壁龛柜/岩板吧台（美区自动执行非卧室家具反倾销映射）；按钮严禁写 `Customize & Buy` 或 `Order Made-to-Order`，必须固定写 **`Request 72h Feasibility Review ($0 Today)`**，并附显著说明：`Submitting a customization request is an engineering & tariff feasibility inquiry—not a guaranteed order. Specs outside structural or customs boundaries will be adjusted or declined at $0 cost.`

### 5. 软特效开关与绝对禁止项
1. 严格遵循 `sv_fx_enabled` / `sv_fx_model` / `sv_fx_component` 开关与 `?sv_motion=off`；`Z1` 成交区按钮与金额数字 **100% 禁动效、禁数字滚动**。
2. 品牌词（`SpaceVanta / Space Vanta / Bundle / MTO / Scene / Privilege / Season`）全量锁 `translate="no" class="notranslate"`；100% 禁碰 `checkout*`、`protected-data.json` 与线上生产 D1。