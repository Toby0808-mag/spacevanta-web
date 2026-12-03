# 施工推进指令与治理票据模板：`workers/promotion` (`Privilege` v02)

- **建议工程分支**：`ag/worker-promotion-privilege-v02`
- **前置协同依赖**：复用 `workers/catalog`（试吃品池 `privilege_tasting`）与 `workers/shipping-intelligence`（只读门槛/快线），并点亮 `workers/bundle (v02)` 的 `PromotionEntitlementPort`。

---

## 一、 治理双票模板（开跑前由施工方提 `.request.md`、用户在 `gov/` 落 `.approval.md`）

### 1. `requests/BACKEND/worker-promotion-privilege-v02.request.md`（及对应 `.approval.md`）
```markdown
REQUEST_ID: worker-promotion-privilege-v02
TYPE: BACKEND
BUILDER: Antigravity
TARGET_WORKERS: workers/promotion (v02 three source primitives + 2-level freight perks), workers/bundle (flip PROMOTION_V2_LIVE binding integration test)
CONTRACTS_TOUCHED: contracts/ENDPOINTS.md, workers/REGISTRY.md, links/LINKS.md
PROTECTED_DATA_TOUCHED: no (workers/shipping-intelligence/src/ & protected-data.json 100% read-only)
CHECKOUT_TOUCHED: no
SANDBOX_TOOL: T07 (wrangler dev --local + isolated local D1 sv_promotion_db, zero prod D1 write)
SUMMARY:
1. 建立 D1 sv_promotion_db 四表结构（privilege_programs / privilege_member_wallets / privilege_redemption_ledger / privilege_email_leads），严守 KV 五禁与零生产制造承诺。
2. 落地三大源机制内核：PM-01（未注册 Only Preview + 注册获 3 席 5+1 试吃升享 10% 满箱折扣）、PM-02 双阶货运（Level 1 分 Sea/Air 降低免运折前门槛；Level 2 如有快线自动排入快线排序且快线额外差价由 SV 全额承担 $0）、PM-03（实付 3 章自动续发新一季席位 + 微缓冲现货锁席）。
3. 实现 Shopline 顾客登录 HMAC 验签、首页 home-privilege-faq 留资邮箱自动归并、orders/paid 原子扣次与快线打标、orders/cancelled 全额退单回滚，并打通 workers/bundle PromotionEntitlementPort。
```

### 2. `requests/CFOPS/promotion-d1-and-bindings-v02.request.md`（及对应 `.approval.md`）
```markdown
REQUEST_ID: promotion-d1-and-bindings-v02
TYPE: CFOPS
TARGET_SERVICES: space-vanta-promotion, space-vanta-bundle
RESOURCES_TO_PROVISION:
1. D1 Database: sv_promotion_db (bound as DB on workers/promotion).
2. Service Bindings on workers/promotion: CATALOG -> space-vanta-catalog, SHIPPING -> space-vanta-shipping-intelligence.
3. Service Binding activation on workers/bundle: PROMOTION -> space-vanta-promotion (set PROMOTION_V2_LIVE="true" after sandbox & staging pass).
4. Secrets (zero plaintext in repo): SHOPLINE_CUSTOMER_HMAC_SECRET, SHOPLINE_WEBHOOK_SECRET, PRIV_TOKEN_SIGNING_SECRET.
KV_FIVE_BAN_COMPLIANCE: yes
```

---

## 二、 `T07` 本地隔离沙盒 12 项强制验收矩阵（`V-PR-01 .. V-PR-12`）

施工方须在本地多 Worker 联调沙盒全部跑通并写入 `verify/ag/VERIFY_worker_promotion_v02.md`（含任何首轮未通过项及修复记录）：

1. **V-PR-01 · D1 迁移与三源机制参数化热加载**：`sv_promotion_db` 建表与种子入库 `EXIT=0`；修改 `privilege_programs` 行即可开关机制或调高/调低门槛，零改代码生效。
2. **V-PR-02 · 未注册访客 `Only Preview` 硬隔离**：无签名或伪造顾客签名请求 `/privilege/hub` 与 `/privilege/preselect` 时，100% 返回 `PREVIEW_GUEST`（可读试吃实物与降槛规则，禁止签发核销凭证）。
3. **V-PR-03 · Shopline 首页留资 -> 注册同邮箱自动归并**：模拟先调用 `/api/promotion/proxy/earn/checkin` 登记邮箱，再以同邮箱触发注册登录，自动关联 `converted_customer_id` 并初始化 `3` 席试吃 + Level 1/2 货运权益。
4. **V-PR-04 · `PM-01` 满 5 件选 `$0` 试吃升享 `10%` 联调 `workers/bundle`**：开启 `PROMOTION_V2_LIVE=true`，核验 `4` 件不可勾选、`5` 件付费 + `1` 件试吃直出 `SV-ROUTINE-10-PRIV (10%)`、每单严锁 `1` 件。
5. **V-PR-05 · `/en-ca/` 加拿大首月试吃食饮隔离**：`market=ca` 请求 `/privilege/hub` 时，`PM-01` 试吃橱窗 100% 过滤食饮（零食品漏出）。
6. **V-PR-06 · `PM-02 Level 1` 分 `Sea` & `Air` 免运门槛降低计算**：在 `market=us` 验证同时返回降低了的 `memberSeaThreshold` 与 `memberAirThreshold`（折前口径）；在无海运市场（如 `market=gb`）自动仅输出 `Air` 降槛且零残缺文案。
7. **V-PR-07 · `PM-02 Level 2` 快线自动排序 + 额外费用 SV 承担（`$0` Co-Pay）**：在有快线通道的路线（如 `us` `$55–$105` 区间）自动返回 `AUTO_ENROLLED`、`customerCoPayCents: 0`、`extraCostCoveredBySv: true`；在模拟无快线路线时如实返回常规最优线不虚标。
8. **V-PR-08 · `orders/paid` 原子扣次、快线履约打标与防重幂等**：同一 `shopline_order_id` 重复投递 Webhook 3 次，D1 仅扣减 `1` 次试吃/快线席位、仅记 `1` 枚实付章，并准确标记 `SV_PRIV_L2_EXPRESS_COVERED`。
9. **V-PR-09 · `orders/cancelled` 未发货全额退单回滚**：模拟取消订单 Webhook，已扣减的席位幂等返还。
10. **V-PR-10 · `PM-03` 集满 3 章自动续发新一轮 Passbook**：模拟连续完成 3 笔实付单，`passbook_cycle` 由 `1 -> 2`，`PM-01` 试吃席自动恢复 `3` 席并续发 Level 2 快线席。
11. **V-PR-11 · 3000ms 超时与 `?sv_kv=off` 静默降级**：模拟下游超时或关闭开关，前端回退常规商店门槛与静态规则，零崩页。
12. **V-PR-12 · 禁区与合规词全仓扫描**：`protected-data.json`、`workers/shipping-intelligence/src/`、`checkout*` 改动为 `0`；零自有制造承诺词、零违规 `Sold by`、零 KV 交易数据写入。
