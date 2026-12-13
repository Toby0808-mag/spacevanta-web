# L5 正式机制校准与三态合一规格书：`workers/bundle`（Scene 独立 × Scene&Bundle 交融 × Bundle 独立统一引擎 · v02）

- **签发日期**：2026-12-02
- **用户指令基准**：已发令「批准执行」——彻底剥离 `workers/bundle` 内部静态商品池，统一收编 **`scene_standalone`（Scene 独立）**、**`scene_hybrid`（Scene × Bundle 交融）** 与 **`bundle_standalone`（Bundle 独立工作台）** 三态规则；锁定方案 `1-A` 阶梯折扣、折前免邮核算，以及 **「未注册 Only Preview + 注册获 3 次免费试吃席位 + 满 5 件付费加第 6 件 `$0` 试吃直享 6 件档 `10%` 折扣（每单限 1 次）」** 机制，并预置对接未来 Promotion 专项分支的标准接口 `PromotionEntitlementPort`。
- **治理与协议锚点**：对齐总协议 `00 v3.0`、工程协议 `04 §6`、全局协议 `10 v2.0`、连接协议 `12 §5`、后端纪律 `14`、工具协议 `17 v1.0`（`T07` 本地沙盒）及业务规范 `SV-SPEC-01..04-v2.1`。
- **绝对禁区**：严守 **KV 五禁**；`workers/shipping-intelligence` 及 `protected-data.json` **100% 只读零修改**；**100% 严禁触碰 Shopline Checkout 源码与布局**。

---

## 一、 外部服务绑定与零固定池架构

`workers/bundle` 自身不再存储任何固定 SKU 清单或运费费率，通过以下绑定完成纯规则编排：
1. **`env.DB`（D1: `sv_bundle_db`）**：仅存储阶梯规则配置表 `bundle_tier_rules`、加购幂等防重短效记录表 `bundle_cart_idempotency` 及 Promotion 分支上线前的过渡期会员试吃席位沙盒表 `bundle_privilege_sandbox_ledger`。
2. **`env.CATALOG`（Service Binding -> `workers/catalog`）**：实时批量解析任意入槽 SKU 的本币单价、库存、池归属、忌口属性、高温换品映射、`checkout_ready` 状态及 `privilege_tasting` 候选试吃品。
3. **`env.SHIPPING`（Service Binding / Read-only Fetch -> `workers/shipping-intelligence`）**：只读查询目标市场海运/空运免邮门槛、时效、DDP 通关摘要及美区 Air Co-Pay 差价，严禁在 `bundle` 内硬编码 `$55 / $130 / £45`。
4. **`env.PROMOTION`（Optional Service Binding -> `workers/promotion`，受开关 `PROMOTION_V2_LIVE` 控制）**：通过内部 `PromotionEntitlementPort` 插件化对接注册会员 3 次试吃席位查询与软校验凭证签发。

---

## 二、 三态统一机制规则矩阵（`mode` 精确分流）

| 规则维度 | `mode: "scene_standalone"`<br>（Scene 独立枢纽与首屏/拆买） | `mode: "scene_hybrid"`<br>（Scene × Bundle 交融内嵌框） | `mode: "bundle_standalone"`<br>（Bundle 独立无网格工作台） |
| :--- | :--- | :--- | :--- |
| **槽位可变权限** | **只读自愈态**：不可增删改槽；自动执行高温季换品（`P3-03 -> P3-06`）、断货同池替补与 `/en-ca/` `ca_nonfood_bays` 切换（不足 3 件自动隐藏该场景）。 | **受控本池微调态**：锁定场景槽位总数，允许在 `anchorPool` 内一键平替单品、录入 `pool_5` 48h 刻字；跨池/自由增删输出 `handoffDraft` 导流 `/bundles`。 | **全池自由编排态**：开放当前市场全部合规池，`3 <= paidCount <= 6`、`maxPerSku <= 2`、`crossPoolLimit <= 2`（实时返回 `crossPoolRemaining`）。 |
| **计价与加购出口** | **双轨同时输出**：<br>① 整套折后一口价（4–5件 `8%` / 6件 `10%`）；<br>② `individualPieces` 单件拆买清单（`T0` 独立原价 `0%` 折扣，不绑套组）。 | 实时重算整套折后价，支撑三出口：`Take This Set` 整套幂等加购 / `Customize This Routine` 跨页草稿移交 / 页底独立单买。 | 四档阶梯实时算账，联动 4 枚忌口快筛胶囊（`nut-free` / `caffeine-free` / `zero-added-sugar` / `plant-based`）定位冲突槽位并推荐同池合规平替。 |
| **第 6 格试吃席位** | 5 件套场景输出静态引导徽章 `+ Free Tasting Seat on Registration`，保持首屏 `S0` 零交互复杂度。 | **完整三态席位引擎**：支持未登录预览锁、登录满 5 件选 1 件 `$0` 试吃直享 `10%` 满箱折扣（详见第三节）。 | **完整三态席位引擎**：与 `scene_hybrid` 100% 同源逻辑，任意凑满 5 件付费品即激活第 6 格试吃权益。 |

---

## 三、 阶梯计价（方案 `1-A`）与第 6 格注册 3 次试吃席位核心算法

### 3.1 常规付费件数与注册试吃席位耦合定则

设有效付费正装件数为 $N_{	ext{paid}}$，折前原价总额为 $S_{	ext{pre}} = \sum_{i=1}^{N_{	ext{paid}}} P_i$（单位：本币分 `cents`），顾客有效试吃勾选标志为 `claimPrivilegeTasting`：

1. **未注册访客态（`entitlement.status === "PREVIEW_GUEST"`）**：
   - 第 6 格试吃位强制锁定为 **`onlyPreview: true, claimable: false`**（忽略前端恶意传入的 `claimPrivilegeTasting: true`）；
   - 返回注册引导载荷：`registerAction: { label: "Register for 3 Free Tasting Seats", totalGrant: 3, preserveDraftKey: "sv_routine_draft_v1", returnParam: "claim_tasting=1" }`；
   - 折扣率按实际 $N_{	ext{paid}}$ 计算：$N_{	ext{paid}} < 3 \Rightarrow 0\%$；$N_{	ext{paid}} = 3 \Rightarrow 5\%$（`SV-ROUTINE-5`）；$N_{	ext{paid}} \in \{4,5\} \Rightarrow 8\%$（`SV-ROUTINE-8`）；$N_{	ext{paid}} = 6 \Rightarrow 10\%$（`SV-ROUTINE-10`）。

2. **已注册有席位会员态（`entitlement.status === "MEMBER_ACTIVE"` 且 `remainingCredits >= 1`）**：
   - **前置解锁门槛**：必须满足 **$N_{	ext{paid}} === 5$** 且第 6 格未放置第 6 件常规付费品；若 $N_{	ext{paid}} < 5$，返回 `claimable: false, unlockGap: 5 - N_paid`（提示再加 $5 - N_{	ext{paid}}$ 件正装即可使用本次免费试吃席位）；
   - **勾选生效与升档算账（每单硬锁 `maxTastingPerBundle = 1`）**：当 $N_{	ext{paid}} === 5$ 且 `claimPrivilegeTasting === true` 时：
     - 第 6 格填入 1 件当前市场合规的 `$0.00` 试吃品（`unitPriceCents = 0`, `addedShippingCents = 0`；`/en-ca/` 首月食饮隔离期仅匹配非食饮礼遇小件，若无可用非食饮试吃件则安全回退 `T3-B` 常规满 6 件提示）；
     - **整箱总件数视同 6 件满箱，5 件付费正装总额 $S_{	ext{pre}}$ 直接按 `10%` 满箱档打折**（`discountPct = 10`, `tierCode = "T4_PRIV_10PCT"`, 方案 `1-A` 阶梯标识 `SV-ROUTINE-10-PRIV`），折后总价 $S_{	ext{final}} = 	ext{round}(S_{	ext{pre}} 	imes 0.90)$；
     - 签发绑定当前 `_sv_bundle_group_id` 与顾客 ID 的防篡改软凭证 `_sv_priv_token`（加购阶段不扣减 `remainingCredits`，真正原子扣减 `1/3` 次仅在 `orders/paid` 成单回调时于 D1 执行）。

3. **防拆单套利刚性护栏（方案 `1-A` + `sv-cart` 双重校验）**：
   - `cartPlan.lines` 为每行正装与试吃件注入相同的 `_sv_bundle_group_id` 及 `_sv_min_paid_for_priv: "5"`；
   - 一旦顾客在购物车删减同组付费正装导致 $N_{	ext{paid}} < 5$，Shopline 后台 `1-A` 阶梯自动折扣与前端 `sv-cart` 立即移除该 `$0` 试吃行并将折扣降回实际付费件数对应档位（4件 `8%` / 3件 `5%` / `<3`件 `0%`）。

4. **席位耗尽或常规 6 件满箱态（`remainingCredits === 0` 或 $N_{	ext{paid}} === 6$）**：
   - 若 `remainingCredits === 0` 且 $N_{	ext{paid}} === 5$，第 6 格展示 `0/3 Tasting Seats Remaining` 并无缝切换 `T3-B`（引导补第 6 件付费正装解锁常规 `10%`）；
   - 当 $N_{	ext{paid}} === 6$ 时，不可叠加第 7 件试吃，整箱享常规 `10% Routine Saving`（`SV-ROUTINE-10`）。

---

## 四、 免邮门槛、英区关税护栏与轻定制合发（`F2`）校准

1. **折前原价核验免邮（铁律）**：调用 `env.SHIPPING` 判断免海运/免空运资格及计算凑单差额时，一律传入 **付费商品折前原价小计 $S_{	ext{pre}}$**（绝不用折后价 $S_{	ext{final}}$，避免顾客升享 `10%` 后反而跌破免邮线）。
2. **美区专属 Air Co-Pay 隔离**：仅当 `market === "us"` 时输出 `usAirUpgradeHint` 与免空运差额；`gb / ca / hk` 下该字段强制为 `null`。
3. **英国 `£135` 免关税红线与 `0% VAT` 食饮分摊**：当 `market === "gb"` 且 $S_{	ext{final}} > 13500$（`£135.00`）时，返回非阻塞温和提醒 `ukCustomsOver135Warning`（建议拆为两箱以保持 `0%` 进口关税）；同步统计盒内 `uk_zero_vat === 1` 的食饮占比供内部毛利核算。
4. **Pool 5 轻定制合发与混合车三直通分支**：
   - 盒内含 `>= 1` 件 `engraveEligible / pool_5` 单品时，输出 `mixedMto: { active: true, defaultShipMode: "ship_together" }` 并将 `_sv_ship_pref: "ship_together"` 写入加购属性；
   - 完整保留 **混合车三直通分支**：当 `market === "hk"`、或季节受限池为空、或系统合发拦截开关关闭时，置 `mixedMto.bypassDirect = true` 不弹阻断提示。

---

## 五、 `PromotionEntitlementPort` 跨分支解耦接口规范

在 `workers/bundle/src/ports/promotionPort.ts` 独立封装，严禁把会员逻辑散落进计价主函数：

```typescript
export interface PrivilegeSeatStatus {
  status: 'PREVIEW_GUEST' | 'MEMBER_ACTIVE' | 'MEMBER_EXHAUSTED';
  registered: boolean;
  customerId: string | null;
  totalGranted: number;      // 固定初始席位 = 3
  remainingCredits: number;  // 0..3
  maxPerBundle: 1;           // 单次 Bundle 严格限用 1 次
}
```
- **当 `env.PROMOTION_V2_LIVE !== "true"`（当前本分支独立交付期）**：
  - 未带验签顾客身份 -> 返回 `PREVIEW_GUEST`（`remainingCredits: 0, totalGranted: 3`）；
  - 带有效顾客身份 -> 查询本地 D1 过渡表 `bundle_privilege_sandbox_ledger`（新顾客默认初始化 `3` 次额度），闭环跑通全部三态单测与预览站体验。
- **当未来 Promotion 专项分支上线后**：
  - 仅在 Cloudflare 设 `PROMOTION_V2_LIVE = "true"` 并绑定 `env.PROMOTION`，该 Port 自动切流请求 `env.PROMOTION.fetch("https://promotion.internal/internal/privilege/seat?...")`，`workers/bundle` 业务代码零改动。

---

## 六、 对外公开与兼容端点总表

1. `GET /bundle/scenes?market=<mkt>&season=<auto|off>`：返回当前市场全部合规 Scene 的 `scene_standalone` 自愈卡片列表与折前/折后一口价。
2. `GET /bundle/scenes/:slug?market=<mkt>&season=<auto|off>`：返回指定场景的整套方案、`individualPieces` 拆买单品表、`cornerMtoMount` 大件挂点、`scene_hybrid` 初始槽位及第 6 格试吃席位状态。
3. `POST /bundle/evaluate`：统一三态实时评估、忌口冲突检测、第 6 格试吃升享 `10%` 算账、折前免邮核算与幂等 `cartPlan` 生成入口。
4. `GET /bundle/pool` | `GET /bundle/featured` | `GET /bundle/offer` | `GET /bundle/set`：历史兼容只读路由，底层直接代理 `env.CATALOG` 与上述评估内核，确保现网 `L3r2-B` 与首页模块 100% 零中断。
5. `GET /health`：健康检查。
