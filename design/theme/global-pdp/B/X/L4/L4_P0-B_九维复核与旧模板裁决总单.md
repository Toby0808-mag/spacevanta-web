# L4 九维终审复核与旧模板四向裁决总单（P0 主支 B 代 · 合并核验版）

- **复核范围（4 模块联审）**：`sv-dna-global-kit` (B) · `global-cart` (B) · `global-pdp` (B) · `global-collection` (B)
- **前置输入**：已通过的 `C-01` 主案及 `L3` 交互预演工作台实测数据（`r1` 静态基线 + `r2` 微交互档）
- **终审结论**：**`L4_RESULT: PASS`**（全绿达标，准予合并签发四模块 `L5@v02` 并开启多方向并行施工）
- **三端登记状态**：`GEMINI_DRIVE_UPLOAD: TIMEOUT_FILES`（标准扁平独立文件，经 `IMPORT_MAP.md` 同步映射至 4 模块各自 `B/X/L4/对齐事项/`）

---

## 一、 九维硬门禁（D-01 ~ D-09）核对审计表

| 门禁编号 | 核验维度与硬标尺 | P0 四模块 L3 实测核对结果 | 判定 |
| :--- | :--- | :--- | :--- |
| **D-01**<br>*(Veto 置顶)* | 首屏 3s 信任可见；广东空间跨境唯一主体（香港仅作 Stripe 收款，零 `Sold by`）；三站本币直显零 `HK$`；清零 `Space Express`；空值整行 `hidden` | ① 页脚彻底清除 `Sold by`，锁死广东空间跨境唯一运营方；② 全站清零 `Space Express`，统一表述为 `Consolidated One-Parcel DDP`；③ 美/英/加锁死 `USD / GBP / CAD` 本币，`/en-ca/` 首月自动隔离 Pool 1–3 食饮；④ 售后统一为 `Refund-First · No Return Required`；⑤ Worker 超时或空 Handle 时动态槽整块 `hidden`。 | **PASS** |
| **D-02** | WCAG AA 对比度 $\ge 4.5:1$；普通小字链接强制 `ink (#252321) + underline`；`prefers-reduced-motion` 归零 | 普通小字链接 100% 锁定 `--sv-ink (#252321) + underline`（`14.66:1 AAA`），零 `--sv-seam` 蓝小字；`--sv-sage-tint (#EDF3EC)` 配暖墨达 `13.89:1`；开启 `Motion: OFF` 全部过渡 `0ms` 直切。 | **PASS** |
| **D-03** | 交易越深 DNA 越退场；暖冷比 $W/C \ge 1.6$；食物区 4000–4200K 零蓝光污染 | • `sv-dna-global-kit`：$\alpha \le 8\%, W/C = 4.82$<br>• `global-collection`：$\alpha \le 8\%, W/C \ge 4.80$（食饮零季节色）<br>• `global-pdp`：$\alpha \le 8\%, \beta = 0.22, W/C \ge 5.05$<br>• `global-cart`：**$\alpha = 0\%$ 零金属、零光晕**，纯暖纸结算态。 | **PASS** |
| **D-04** | `LCP ≤ 2.5s` · `INP ≤ 200ms` · `CLS ≤ 0.1` | 首屏主图禁懒加载挂 `fetchpriority="high"`；`SV-TagCard`（`22px/28px`）与 `SFX-2-FSP` 免运宿主槽（`48px`）高度锁死，证书无上传自动收拢 `CLS = 0`；快筛与步进器切换 `INP < 60ms`。 | **PASS** |
| **D-05** | 双向 `hreflang`（含 `x-default`）、自指 Canonical、唯一无笔误 `<h1>`、无假星级 JSON-LD | `<head>` 直出 `en-US / en-GB / en-CA / x-default` 互指与 `Organization / BreadcrumbList / Product` JSON-LD，零伪造 `aggregateRating`。 | **PASS** |
| **D-06** | Mobile `375×812` 零横滚（`scrollWidth === clientWidth`），触控热区 $\ge 44\times44\text{px}$ | 集合页 2 列紧凑网格、顶栏胶囊横拨不撑破视口；Cart 底部轻吸顶结账栏与所有主按钮 `min-height: 44px`。 | **PASS** |
| **D-07** | Desktop `1440×900` 核验深度；**质检证书 SKU 严格私有隔离（有传才显、禁全局共用）** | 实测 `P3-01`（显 GI 证书+覆标）、`P5-05`（显釉面证书+48h 刻字、隐食品覆标）、`P4-06`（无证书自动 100% 隐藏），彻底杜绝跨商品共用证书；`OV-1A` 抽屉 `Esc`/遮罩关闭焦点归还正常。 | **PASS** |
| **D-08** | 3000ms 超时静默回退；连点 3 次幂等锁；空 Handle 安全沙盒 | `$0 Privilege` 试吃勾选内置 260ms 幂等锁防重复加购；未传商品/集合/政策 Handle 时走安全预览降级，控制台 `0` 报错、零 `404/501`。 | **PASS** |
| **D-09** | `Trust → Motivate → Remember` 叙事流；零裸 Hex；品牌词 `translate="no"` | 组件样式 100% 引用 `:root` 语义令牌（裸 Hex = `0`）；`Space Vanta / Bundle / MTO / Scene / Privilege / Season` 全挂 `translate="no"`；全局新增 `SV-TagCard` 一眼识别 `Regular / MTO / Air`。 | **PASS** |

---

## 二、 关联旧模板与历史模块「四向去留」正式行政裁决

| 目标旧模板 / 旧资产模块 | 四向裁决结论 | 工程处置动作与路由规则 |
| :--- | :--- | :--- |
| `SpaceVanta-Base 0.1.0` 令牌与头尾 | **迭代改造 (Iterate)** | 原 `L5@v01` 封存不动；按 `sv-dna-global-kit B/X/L5@v02` 升级至 `0.1.1`，并入全局组件 `SV-TagCard`，预留二期 `Privilege` 与 `Order Tracking` 挂载钩子。 |
| 现网 `Cart` 模板 + `OV-1B` 抽屉 | **迭代改造 (Iterate)** | 底层 `window.SVCart` 保留不动；按 `global-cart B/X/L5@v02` 升级 5%/8%/10% 进度条、`Consolidated One-Parcel DDP` 合发锁、`Air Co-Pay`、`$0` 试吃槽及 `SFX-2-FSP` 免运动效宿主区（**Checkout 100% 禁碰**）。 |
| 现网 `Product (PDP)` 与常规 `Collection` 模板 | **迭代改造 (Iterate)** | 按 `B/X/L5@v02` 补齐 SKU 私有证书条件渲染、`Refund-First` 直赔护照条、Pool 5 刻字框、`SV-TagCard` 与 `/en-ca/` 门控。 |
| 顶栏旧一级入口 `Mechanism / Statements` 及首屏集团五步图 | **降级收编 (Downgrade)** | 从公共一级主导航与交易首屏彻底撤除，移交页脚二级备查槽位（由关联模版分支 Batch 3 承接收编）。 |
| 旧静态 `product-collection-scene-showcase` | **淘汰废弃 (Retire)** | 主支严禁再维护或跑变体；待关联支 `scene-hub / scene-detail` 发布当日立即下线并配置 `301` 重定向。 |

---

## 三、 多方向同时开工（4 路并发施工）防冲突总调度契约

批准施工后，Antigravity（及经 `TRACK` `HANDOVER` 授权的 Cursor）可拆分为 **4 条并行工作流同时开工**，各方向独占物理目录边界、共享只读数据契约，零合并冲突：

| 并行方向 | 绑定 L5 手册 | 独占可写文件边界（`SCOPE`） | 跨方向零阻塞接口契约 |
| :--- | :--- | :--- | :--- |
| **Track 1 · 全局底座与标识卡** | `L5_sv-dna-global-kit_B_v02` | `web/public/sv-dna/*`、`web/public/sv-market/*`、`web/components/sv-dna-{head,body}.html`、`sections/header*`、`sections/footer*` | 导出 `.sv-tagcard` CSS 与 `window.SVDNA.renderTagCard(meta)`（其他 Track 未合入前可用同签名纯 CSS class `.sv-tagcard` 无缝先行渲染）。 |
| **Track 2 · 购物车与免运宿主** | `L5_global-cart_B_v02` | `web/public/sv-cart/*`、`sections/main-cart*`、`snippets/sv-cart-drawer*` | 只读消费 `SVCart` 与 `shipping-intelligence`；预留 `[data-sv-fx="sfx-2-fsp"]` 静态 DOM 槽供驱动层后挂；试吃槽走 `SVCart.privilegeAdapter` 隔离未来 `promotion` 变更。 |
| **Track 3 · 单品验证页 (PDP)** | `L5_global-pdp_B_v02` | `sections/main-product*`、`snippets/sv-pdp-*`、`templates/product.json` | 仅读取单品私有 `product.metafields.sv_qa.*` 与 `sv_fulfillment.*`；抽屉挂载复用 `SVRootPortal`；加购派发标准 `SVCart.add()`。 |
| **Track 4 · 常规单品馆集合页** | `L5_global-collection_B_v02` | `sections/main-collection*`、`snippets/sv-product-card*`、`templates/collection.json` | 读取当前市场前缀执行 `/en-ca/` 过滤；MTO 商品卡跳转 PDP 或呼出 `OV-1A`，常规品调 `SVCart.add()`。 |