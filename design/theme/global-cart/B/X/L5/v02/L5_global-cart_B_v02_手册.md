# L5 正式施工对齐手册：global-cart（B 代 · v02 · 不可变）

- **唯一路线标识**：`sv-theme/global-cart/B/X/L5@v02/正式交付/L5_global-cart_B_v02_手册.md`
- **对象与精度档（17 §1–§2）**：`KIND: W` · 交付 `r1`（静态表单与无 JS 降级可用）+ `r2`（`SFX-2` 进度条 `scaleX` 平滑过渡，Z1 结账核心区零动画）
- **变体策略（06 §3-7）**：延续 `L5@v01` 纪律——`OV-1B` 侧滑抽屉与 `public/sv-cart/` 底层锁 `NO_VARIANT`；独立 Cart 页正式交付前保留 1 轮受控 `V1` 变体槽。
- **并行施工通道**：`Track 2`（可与全局底座、PDP、Collection 同步并行开工）
- **前置封存声明**：`sv-theme/global-cart/X/X/L5@v01` 永久保留不可修改；**平台 `Checkout` 100% 严禁触碰**。

---

## 一、 强制施工范围与核心组件契约

1. **交易深处 DNA 彻底退场标尺（D-03 硬红线）**
   - 独立 `/cart` 页（左清单 63% : 右粘性结算卡 37%）与 `OV-1B` 迷你抽屉锁定 **金属面积 $\alpha = 0\%$、视口光晕 $0\%$**；全域仅使用 `--sv-paper (#FBF7F0)`、`--sv-paper-subtle (#F3EFE8)`、`--sv-sage-tint (#EDF3EC)` 与 `--sv-ink (#252321)`（顶缘仅允许 `2px/3px` `--sv-seam` 进度细线）。

2. **全局免运组件动画动效预留宿主区（`SFX-2-FSP` Host Slot · 对齐 03 v2.0 §3.2）**
   - 在独立 Cart 页主栏顶部与 `OV-1B` 抽屉头部固化标准挂载槽：
     `<div class="sv-fsp-host" data-sv-fx="sfx-2-fsp" data-sv-zone="Z4" aria-live="polite">`
   - **职责切分**：本模版仅实现 `r1` 静态底座（固定高度锁死防跳动 `CLS = 0`、只读读取 `shipping-intelligence` 按**折前原价 Pre-discount Subtotal** 计算免邮差额、Worker 失败或超时 >3000ms 时整块 `hidden`）及预留 `.sv-fsp-track__fill` 钩子；**严格遵守 `2-d` 铁律：金额与差额数字任何时候纯静态即时刷新，严禁数字滚动或变色动效**；扩展动效留待后续合入 `public/sv-driver/fx/` 驱动层自动接管，此处不做展开。

3. **四大确定性结算与保毛利组件（独立 Cart 页完整承载 · `OV-1B` 保持极简）**
   - **① 行项目挂载 `SV-TagCard`**：每行商品自动调用全局 `<sv-fulfillment-badge>` 显示 `Regular / MTO / Air` 状态及定制刻字属性（Line Item Properties），零硬编码。
   - **② `5% / 8% / 10% Routine Saving` 静奢回报条**：清退旧 `3%–7%` 文案，锁定 **3 件 5% · 4–5 件 8% · 6+ 件 10%**（以一箱集货省下包材与单票清关底费返还叙事，严禁 `SALE / DEAL` 促单红字）。
   - **③ `Consolidated One-Parcel DDP`（`Ship Together` 合发默认锁）**：**严禁出现 `Space Express` 字样**；当车内同时含 `Regular` 与 `Pool 5 MTO` 商品时，自动展示并默认勾选 `Ship Together in One Consolidated DDP Parcel`（写入 Cart Attribute `sv_consolidation: "ship_together"`，说明东莞仓等待 48h–5d 货代一箱包税合发、免拆单清关费）。
   - **④ `Air Co-Pay` 海空运双轨对比切换（L-A 只读连 `shipping-intelligence`）**：不改受保护运费源数据；美/加站在免海运至免空运区间并列提供 `Standard Consolidated Sea DDP (FREE)` 与 `Express Air DDP Co-Pay (+差额)` 单选切换（达折前免空运线自动解锁 `$0` 免费空运；英区直显 `≤£135` 免税空运 DDP）。
   - **⑤ `$0 Privilege` 随箱试吃勾选槽（隔离适配 `promotion` Worker 机制变更）**：
     - 主题 Schema 默认门槛 `sv_privilege_sample_min_items = 4`（后台可调）；
     - 通过适配器 `window.SVCart.privilegeAdapter` 解耦（因 `promotion` Worker 机制待专项变更，登记为 **`L-B DEFERRED`** 过渡）：当后台未配置试吃商品 Handle、处于 `/en-ca/` 食饮门控期或端点未就绪时，组件 **自动静默隐藏（`hidden`）**，绝不向 `/cart/add.js` 发无效请求；启用状态下内置 **3 次连点幂等锁（≥250ms）** 严防重复塞入多份免费样袋。

4. **`OV-1B` 侧滑迷你抽屉极简边界 & `Refund-First` 承诺**
   - `OV-1B` 仅保留：`SFX-2-FSP` 简版进度条、商品与数量、折后小计、`Open Full Cart`（引导选空运/领 `$0` 试吃）与 `Proceed to Checkout` 双按钮。
   - 结账按钮（`Z1` 零动画）正下方明示：`Refund-First Guarantee (Direct refund on verified quality/damage — no international return shipping required)` 与广东空间跨境运营主体。

---

## 二、 连接登记与禁止项红线

- **L-A `LINKED`**：`bundle`（阶梯规则参考）、`shipping-intelligence`（免邮与海空运差额只读）。
- **L-B `DEFERRED`**：`promotion`（试吃勾选新机制待后端专项更新，`def-cart-wk-promotion-v2`）、`catalog`（维持 `def-cart-wk-catalog-01`）。
- **授权工具**：`T01, T04, T05, T09, T10, T12`；**禁止项**：**100% 禁改平台 `Checkout`**、禁写死运费金额（全走接口/Schema 占位且缺值 `hidden`）、禁出现 `Space Express`、禁裸 Hex、品牌词强制 `translate="no"`。