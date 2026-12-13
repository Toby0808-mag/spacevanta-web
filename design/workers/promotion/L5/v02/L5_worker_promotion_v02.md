# L5 正式架构与源机制规格书：`workers/promotion`（对外品牌名 `Privilege` · 三源机制与双阶货运引擎 · v02）

- **签发日期**：2026-12-03
- **定位声明**：本规格书定义 `workers/promotion`（现网已开放 `LINKED` 服务，对外统一品牌词 `Privilege`）从早期签到/留资基础态升级为 **「三大底层源机制原语（`PM-01 ~ PM-03`）+ 参数化无限裂变 + 双阶跨境货运礼遇（Level 1 海/空降槛 + Level 2 快线自动排序且差价 SV 承担）」** 的正式工程与数据架构。
- **治理与协议锚点**：对齐总协议 `00 v3.0`、设计协议 `01 v3.0 / 03 v2.0`、全局协议 `10 v2.0`、三端交付协议 `11 v2.0`、连接协议 `12 §5`、后端纪律 `14`、工具分级协议 `17 v1.0`（强制 `T07` 本地隔离沙盒）及业务规范 `SV-SPEC-01..04-v2.1`。
- **四大绝对红线（一票否决）**：
  1. **严守真实商业身份（零制造承诺）**：Space Vanta 为跨境严选买手与东莞自营仓（唯一运营主体：**广东空间跨境电商物流有限公司**）品控集货方，**本身不提供商品生产制造服务**；`Privilege` 严禁包含任何自有工厂制造、排产或直接定制豁免承诺（定制评估独立走 `/pages/mto` 表单；商品级可定制标识独立由 `workers/catalog` 的 `sv_catalog.custom_request_badge` 承载）；全站禁用未授权承运商名义及 `Sold by` 香港主体表述。
  2. **KV 五禁铁律**：会员席位余额、免运门槛抵扣凭证、快线承担标记、订单核销流水与幂等键 **100% 存入 Cloudflare D1 事务表**，零字节写入 KV（若用 KV 缓存静态展示文案，必支持 `?sv_kv=off` 一键旁路）。
  3. **受保护源数据只读（`10 §6`）**：`workers/shipping-intelligence`（含 `protected-data.json` 基础运费费率、原始免运门槛、时效与区域表）保持 **100% 零修改只读调用**；`PM-02` 的免运降槛差值与快线承担规则仅作为 `Privilege` 叠加层存于 `sv_promotion_db`。
  4. **Checkout 100% 零侵入（`10 §3`）**：所有试吃选品、免运降槛进度与快线自动排序均在 `/pages/privilege`、`/bundles`、`/routines/*`、`/cart` 及 `orders/paid` 履约回执闭环，严禁触碰 Shopline Checkout 源码与布局。

---

## 一、 三大底层源机制原语（Source Primitives）与裂变架构

所有具体权益均由以下 3 个正交状态机原语驱动，运营后续裂变细分玩法仅需在 D1 `privilege_programs` 表新增/修改参数行，**Worker 代码与独立页模板零改动**：

| 原语编号与代码标识 | 确定性规则引擎内核 | Day-1 默认激活主实例（参数化配置） | 免改码细分裂变参数（`config_json` 可配） |
| :--- | :--- | :--- | :--- |
| **`PM-01`**<br>`SLOT_SEAT_BOOST`<br>凑箱槽位试吃与升档 | 校验顾客已注册且可用席位 `>= 1` + 同箱付费正装达 `min_paid_count` -> 允许向第 `min_paid_count + 1` 槽装入 `1` 件 `$0` 试吃池实物（硬锁 `max_per_bundle = 1`），且付费正装直接按 `boost_discount_pct`（6件满箱档 `10%`）核算；车内付费品删至 `< min_paid_count` 自动剥离降档。 | **注册享 `5+1` 试吃席位 × 3 次**<br>未注册仅 `Only Preview`；注册立得 `3` 席，满 `5` 件付费正装自选 `1` 款 `$0` 试吃装入第 6 格（零边际运费），5 件正装直享 `10% Routine Saving`（`/en-ca/` 首月自动过滤食饮，仅配非食饮小样或保席位展示）。 | `min_paid_count`（如专项池 `4+1`）、`allowed_pools`（茶咖/咸口定向试吃）、`season_safe_only`（5–9 月高温防融化池）、`grant_credits`。 |
| **`PM-02`**<br>`FREIGHT_DISPATCH_TIER`<br>跨境货运双阶特权 | 只读拉取 `env.SHIPPING` 目标市场基础海运/空运门槛与快线可用性，按会员货运等级输出双阶物流权益（详见第二节）：<br>- **Level 1 (`THRESHOLD_RELIEF`)**：分 `Sea` 与 `Air` 双轨降低免运折前门槛；<br>- **Level 2 (`AUTO_EXPRESS_LANE`)**：目标路线如有快线通道，自动排入快线优先发运，**快线额外差价由 SV 全额承担（顾客付 `$0`）**。 | **选项 A 正式双阶配置**：<br>- **Level 1（注册即激活常驻）**：美区海运免邮折前门槛立减（如 `-$10`）+ 美/英/加空运免邮折前门槛立减（如美区 `-$25`、英区 `-£7`、加区 `-C$20`，均由 D1 分市场分值配置）；<br>- **Level 2（注册赠 `1` 次首航快线席 + 集章续享）**：满 5 件套组自动加入快线排序（如美区免收 `$4.90–$8.90` Air Co-Pay 直升 7–12d 空运快线，额外运费 SV 承担；英/加/港自动进东莞仓 24h 优先覆标快线批次）。 | 按市场独立调节 `sea_relief_cents` / `air_relief_cents`；调节 Level 2 触发门槛（`min_paid_for_express` 或全单直享）、每周期赠送席次数或特定邮编快线开关。 |
| **`PM-03`**<br>`STAMP_CURATED_RESERVE`<br>实付集章续席与锁席 | 监听 `orders/paid`（及未发货全额取消 `orders/cancelled` 回滚）累积实付检定印章（零积分算术、零抽奖转盘）；满 `target_stamps` 自动触发跨机制续发新一轮席位，并开放东莞仓微缓冲现货优先锁席权。 | **三章集满自动续席飞轮**<br>每实付核销满 `3` 枚印章，系统自动为该会员续发新一轮 `PM-01`（`3` 次试吃席）+ `PM-02 Level 2`（快线 SV 承担席），并点亮季节 `E2` 限量非食饮现货优先购资格。 | `target_stamps`、`renew_program_ids`、关联季节限定池 `reserve_pool_tag`、创始会员档案编号开关。 |

---

## 二、 `PM-02` 物流货运双阶机制（Level 1 & Level 2）精确计算与履约闭环

### 2.1 Level 1：减少达到免运的门槛（严格区分 `Sea` 海运 & `Air` 空运）
1. **基准只读获取**：向 `env.SHIPPING` 查询当前显式 `market`（源自 URL `/{market}/` 与 `sv_ship_to`，默认 `hk`）的原始门槛：`baseSeaThresholdCents`（若该国无海运线则为 `null`）与 `baseAirThresholdCents`。
2. **会员有效门槛计算（按折前原价小计 `preDiscountSubtotalCents` 核验）**：
   - 若 `baseSeaThresholdCents !== null`：
     $$T_{	ext{sea, member}} = \max(0,\; 	ext{baseSeaThresholdCents} - \Delta_{	ext{sea}}(	ext{market}))$$
   - 若 `baseAirThresholdCents !== null`：
     $$T_{	ext{air, member}} = \max(0,\; 	ext{baseAirThresholdCents} - \Delta_{	ext{air}}(	ext{market}))$$
   - **未注册访客态（`PREVIEW_GUEST`）**：按原始 `baseSea/AirThresholdCents` 结算，但在独立页与购物车进度条旁透明预览 *“Privilege Level 1 reduces Free Sea threshold by {{SEA_RELIEF}} & Free Air threshold by {{AIR_RELIEF}}”*（若某市场无海运则自动隐藏 `Sea` 半句，防孤点）。
   - **已注册会员态（`MEMBER_ACTIVE`）**：购物车 `SFX-2-FSP` 免运费进度条直接锚定 $T_{	ext{sea, member}}$ 与 $T_{	ext{air, member}}$，达标时下发对应免运自动权益标识（`SV-PRIV-L1-SEA` / `SV-PRIV-L1-AIR`）。

### 2.2 Level 2：自动加入快线排序（如有快线，额外费用由 SV 全额承担）
1. **路线快线可用性判定**：从 `env.SHIPPING` 读取目标市场/区域是否存在快线升级通道 `expressLaneAvailable`（例如：美区存在 `Sea 16–20d -> Air Express 7–12d` 快线价差；英/加/港存在优先干线批次）。
2. **自动排入与 SV 兜底计费**：
   - 当会员持有可用 Level 2 快线席位（或处于 Level 2 常驻解锁态）且满足套组门槛时：
     - 若 `expressLaneAvailable === true`：返回 `expressQueue: { status: "AUTO_ENROLLED", extraCostCoveredBySv: true, customerCoPayCents: 0, waivedCoPayCents: baseAirCoPayCents, laneLabel: "Priority Express DDP Lane (Extra Fee Covered by Space Vanta)" }`；购物车隐藏原本向普通客收取的 `+$4.90–$8.90 Air Co-Pay` 付费勾选项，直接点亮 **`Auto-Enrolled in Express DDP Lane · Covered by Space Vanta ($0.00)`** 鼠尾草暖绿徽章！
     - 若 `expressLaneAvailable === false`（该线路无独立快线区分）：如实返回 `expressQueue: { status: "ROUTE_STANDARD_OPTIMAL", note: "Direct optimal DDP lane active (Express auto-applies when available)" }`，严禁虚假承诺。
   - **履约落地（零触碰 Checkout）**：在 `orders/paid` Webhook 验签落库时，`workers/promotion` 自动记录 `sv_covered_express = 1` 并将订单打标 `SV_PRIV_L2_EXPRESS_COVERED`，东莞自营集货仓按快线队列优先完成覆标与空运/快线交运，差价计入内部履约营销成本。

---

## 三、 Shopline 原生登录 HMAC 鉴权与首页留资无损归并

1. **顾客身份验签（`Customer Assertion` · 防伪造 customer_id）**：
   - Shopline 主题在已登录态（`{{#if customer}}`）通过服务端模板生成轻量签名令牌注入页面：`data-sv-cust-id="{{ customer.id }}"`、`data-sv-cust-email="{{ customer.email }}"`、`data-sv-cust-ts` 与 HMAC-SHA256 签名（或走 Shopline App Proxy 同源验签头）；
   - `workers/promotion` 校验签名与时间窗有效后认定为 `MEMBER_ACTIVE`；无签名或验签失败一律降级为只读 `PREVIEW_GUEST`（仅预览、不可核销）。
2. **首页 `home-privilege-faq` 邮箱留资归并**：
   - 保持现网 `POST /api/promotion/proxy/earn/checkin` 兼容在线：访客在首页输入邮箱提交后，写入 `privilege_email_leads` 表；
   - 当该访客随后在 Shopline 用同一邮箱（忽略大小写）完成账号注册并首次访问 `/privilege/hub` 或收到 `customers/create` Webhook 时，自动将 `lead` 标记为 `converted_customer_id`，立即初始化并发放全套 `PM-01`（3 席试吃）+ `PM-02`（Level 1 常驻 + Level 2 首航快线席）+ `PM-03`（集章卡）。

---

## 四、 Cloudflare D1 数据库结构（`sv_promotion_db` · `migrations/0001_init_promotion_v2.sql`）

```sql
-- 1. 源机制与裂变参数主表（独立页与评估引擎动态读取本表驱动展示，免改码扩展）
CREATE TABLE IF NOT EXISTS privilege_programs (
  program_id TEXT PRIMARY KEY,
  primitive_type TEXT NOT NULL CHECK (primitive_type IN ('PM_01_SLOT_BOOST', 'PM_02_FREIGHT_TIER', 'PM_03_STAMP_RESERVE')),
  level_code TEXT NOT NULL DEFAULT 'L1',
  title_en TEXT NOT NULL,
  subtitle_en TEXT NOT NULL,
  guest_preview_badge TEXT NOT NULL DEFAULT 'Only Preview · Register Free to Unlock',
  markets_json TEXT NOT NULL DEFAULT '["us","gb","ca","hk"]',
  min_paid_count INTEGER NOT NULL DEFAULT 0,
  initial_grant_credits INTEGER NOT NULL DEFAULT 0, -- -1 表示常驻无限次（如 PM-02 Level 1 降槛）
  max_per_order INTEGER NOT NULL DEFAULT 1,
  boost_discount_pct INTEGER,
  reward_pool_id TEXT,
  freight_config_json TEXT, -- 存各市场 sea_relief_cents / air_relief_cents / auto_express_sv_covered
  renewal_rule_json TEXT,   -- 存 target_stamps=3 及续发目标 program_ids
  sort_order INTEGER NOT NULL DEFAULT 100,
  active INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

-- 2. 注册会员通行证与各机制席位钱包表（严禁进 KV）
CREATE TABLE IF NOT EXISTS privilege_member_wallets (
  customer_id TEXT NOT NULL,
  program_id TEXT NOT NULL,
  customer_email TEXT,
  passbook_cycle INTEGER NOT NULL DEFAULT 1,
  granted_credits INTEGER NOT NULL DEFAULT 0, -- -1 表示常驻生效
  used_credits INTEGER NOT NULL DEFAULT 0,
  verified_stamps INTEGER NOT NULL DEFAULT 0,
  preselected_sku TEXT,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (customer_id, program_id),
  FOREIGN KEY (program_id) REFERENCES privilege_programs(program_id)
);

-- 3. 订单实付核销、快线承担与取消回滚幂等流水表
CREATE TABLE IF NOT EXISTS privilege_redemption_ledger (
  ledger_id TEXT PRIMARY KEY,
  shopline_order_id TEXT NOT NULL,
  customer_id TEXT NOT NULL,
  program_id TEXT NOT NULL,
  action_type TEXT NOT NULL CHECK (action_type IN ('PAID_REDEEM', 'CANCEL_REFUND', 'STAMP_EARN', 'CYCLE_RENEW')),
  tasting_sku_id TEXT,
  freight_level_applied TEXT, -- 'L1_SEA' | 'L1_AIR' | 'L2_EXPRESS_SV_COVERED'
  sv_subsidy_cents INTEGER NOT NULL DEFAULT 0,
  currency TEXT,
  created_at TEXT NOT NULL,
  UNIQUE (shopline_order_id, program_id, action_type)
);

-- 4. 未注册邮箱留资归并表（桥接首页 home-privilege-faq）
CREATE TABLE IF NOT EXISTS privilege_email_leads (
  email_normalized TEXT PRIMARY KEY,
  source_section TEXT NOT NULL DEFAULT 'home-privilege-faq',
  market TEXT NOT NULL DEFAULT 'hk',
  converted_customer_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

---

## 五、 内外接口总表（打通独立页、Cart 与 `workers/bundle`）

1. **公开接口（服务 `/{market}/pages/privilege` 独立页、`/cart` 与首页）**：
   - `GET /privilege/hub?market=<mkt>&season=<auto|off>`：返回 `passbookHeader`（Guest 预览态 vs Member 席位/印章汇总）、`mechanisms[]`（按 `sort_order` 输出当前市场激活的 `PM-01 / PM-02 L1&L2 / PM-03` 结构化卡片数据、实时本币免运降槛对比、可领试吃池实物）、`ledgerHistory[]` 及透明规则问答。
   - `POST /privilege/preselect`：已登录会员在独立页点选心仪试吃小样或激活快线席位，校验资格并签发短效 HMAC `_sv_priv_token` 供前端写入 `sv_routine_draft_v1` 与 Cart 属性。
   - `POST /privilege/freight-eval`：供 `/cart` 传入 `{ market, preDiscountSubtotalCents, paidItemCount, customerToken }`，联合 `env.SHIPPING` 实时返回访客原始门槛 vs 会员 `Level 1 (Sea/Air)` 降槛差额与 `Level 2` 快线自动排入状态（驱动 `SFX-2-FSP` 进度条）。
   - `POST /api/promotion/proxy/earn/checkin`：向下兼容首页 Founding Privilege 邮箱登记（2.5s 幂等保护）。
2. **内部 Service Binding 接口（供 `workers/bundle v02` `PromotionEntitlementPort` 直连）**：
   - `GET /internal/privilege/seat?customer_id=<id>&market=<mkt>`
   - `POST /internal/privilege/validate-bundle`（上线后将 `workers/bundle` 的 `PROMOTION_V2_LIVE` 切为 `"true"` 即刻无缝并网）。
3. **Shopline Webhook 履约闭环接口**：
   - `POST /privilege/webhook/orders-paid`（HMAC 验签：原子扣减 `PM-01 / PM-02 L2` 已用席位、打标快线优先发运队列、累加 `PM-03` 印章并在满 3 章时自动续席）；
   - `POST /privilege/webhook/orders-cancelled`（HMAC 验签：未发货全额取消幂等回退席位）；
   - `POST /privilege/webhook/customers-create`（同邮箱留资自动归并激活）。
