# space-vanta-promotion (`workers/promotion` · 对外品牌名 `Privilege` v02)

全站 **Privilege** 会员权益唯一数据真源与三大底层源机制引擎（`PM-01` / `PM-02` / `PM-03`），对齐 `design/workers/promotion/L5/v02/L5_worker_promotion_v02.md` 与协议 `14`。

## 用途与边界
- 彻底淘汰早期转盘抽奖模型，升级为 **三大正交源机制原语 + D1 参数化热加载**（`privilege_programs`）：
  1. **`PM-01` (`PM_01_SLOT_BOOST`)**：未注册 `Only Preview`；注册即享 `3` 席 `5+1` 免费试吃（第 6 格 `$0` 试吃且 5 件正装直享 `10%` `SV-ROUTINE-10-PRIV`，每单限 1，车内 `<5` 自动降档；`/en-ca/` 首月 100% 过滤食饮）。
  2. **`PM-02` (`PM_02_FREIGHT_TIER`)**：双阶跨境货运特权——**Level 1** 只读调用 `env.SHIPPING` 分 `Sea` 与 `Air` 降低折前免运门槛；**Level 2** 有快线通道时自动排入优先快线排序且额外差价由 SV 全额承担（`$0` Co-Pay，打标 `SV_PRIV_L2_EXPRESS_COVERED`），无快线路线如实返回 `ROUTE_STANDARD_OPTIMAL`。
  3. **`PM-03` (`PM_03_STAMP_RESERVE`)**：监听 `orders/paid` 累积实付印章（`orders/cancelled` 未发货取消幂等回滚），满 `3` 章自动续发新一轮 Passbook 席位并开放东莞仓微缓冲现货锁席。
- **四大红线**：严守零自有制造承诺（运营主体：广东空间跨境电商物流有限公司）、KV 五禁（零 KV 绑定）、`workers/shipping-intelligence` 与 `protected-data.json` 只读零修改、`Checkout` 零侵入。

## 绑定、变量与密钥名（严禁在仓库写密钥值）
- **D1 绑定**：`DB` -> `sv_promotion_db`（`privilege_programs`、`privilege_member_wallets`、`privilege_redemption_ledger`、`privilege_email_leads`）
- **Service Bindings（调用方向）**：
  - `CATALOG` -> `space-vanta-catalog`（拉取合规 `privilege_tasting` 试吃品池）
  - `SHIPPING` -> `space-vanta-shipping-intelligence`（只读查询基础 Sea/Air 门槛）
  - 被调用方：`space-vanta-bundle` 在开启 `PROMOTION_V2_LIVE="true"` 后通过 `env.PROMOTION` 调用 `/internal/privilege/*`
- **非密钥变量（`wrangler.toml`）**：`WORKER_VERSION`、`SCHEMA_VERSION`、`DEFAULT_MARKET`、`DOWNSTREAM_TIMEOUT_MS`、`ALLOWED_ORIGINS`
- **密钥（仅在 Cloudflare 控制台或 `wrangler secret put` 设置）**：
  - `SHOPLINE_CUSTOMER_HMAC_SECRET`
  - `SHOPLINE_WEBHOOK_SECRET`
  - `PRIV_TOKEN_SIGNING_SECRET`
  - `PROMOTION_TEST_KEY`
