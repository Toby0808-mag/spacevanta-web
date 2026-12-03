# DEPLOY & ROLLBACK RUNBOOK · `space-vanta-promotion`（对外名 `Privilege` · `promotion-r003`）

> 执行人：**用户**（按协议 `14 §1 / §4-6`；涉及折扣与运费权益路径，放量前须先在 US 真实下单测一单）。

---

## 1. 上线前置条件（三 Worker 发布次序）
1. 在 `gov/` 分支合入批准件：
   - `requests/BACKEND/worker-promotion-privilege-v02.approval.md`
   - `requests/CFOPS/promotion-d1-and-bindings-v02.approval.md`
   - （同步合入 `catalog` + `bundle` 审批件，以及将 `Privilege` / `Season` 加入 `design/BRAND_TERMS.json` 的 `confirmed` 列表）
2. 先完成 **`space-vanta-catalog`**（PR #70 + PR #90 `catalog-r002`）部署、迁移与 `/health` 200 自检。

---

## 2. Cloudflare 控制台 / CLI 资源与配置清单

### 2.1 创建 D1 数据库（严禁使用任何 KV）
```bash
wrangler d1 create sv_promotion_db
```
将返回的 `database_id` 填入 `workers/promotion/wrangler.toml` 的 `[[d1_databases]]` 段落。

### 2.2 执行 D1 迁移（二选一，**勿重复跑 `console/`**）
- **方式 A（Wrangler CLI）**：
  ```bash
  wrangler d1 migrations apply sv_promotion_db --remote --config workers/promotion/wrangler.toml
  ```
- **方式 B（Cloudflare Dashboard D1 Console 单行粘贴）**：
  依次执行：
  1. `workers/promotion/migrations/console/0001_init_promotion_v2.console.sql`
  2. `workers/promotion/migrations/console/0002_seed_promotion_v2.console.sql`

### 2.3 配置 Service Bindings（已在 `wrangler.toml` 声明）
- `CATALOG` -> `space-vanta-catalog`
- `SHIPPING` -> `space-vanta-shipping-intelligence`（只读）

### 2.4 注入 Secrets（零明文入仓）
```bash
wrangler secret put SHOPLINE_CUSTOMER_HMAC_SECRET --config workers/promotion/wrangler.toml
wrangler secret put SHOPLINE_WEBHOOK_SECRET --config workers/promotion/wrangler.toml
wrangler secret put PRIV_TOKEN_SIGNING_SECRET --config workers/promotion/wrangler.toml   # 须与 space-vanta-bundle 一致
wrangler secret put PROMOTION_TEST_KEY --config workers/promotion/wrangler.toml
```

### 2.5 部署 Worker
```bash
wrangler deploy --config workers/promotion/wrangler.toml
```

### 2.6 配置 Shopline Webhooks
在 Shopline 后台将以下 3 个事件指向 `space-vanta-promotion`（使用相同的 `SHOPLINE_WEBHOOK_SECRET`）：
- `orders/paid` -> `https://space-vanta-promotion.<subdomain>.workers.dev/privilege/webhook/orders-paid`
- `orders/cancelled` -> `https://space-vanta-promotion.<subdomain>.workers.dev/privilege/webhook/orders-cancelled`
- `customers/create` -> `https://space-vanta-promotion.<subdomain>.workers.dev/privilege/webhook/customers-create`

---

## 3. 上线冒烟验收命令（Smoke Tests）
```bash
BASE="https://space-vanta-promotion.<subdomain>.workers.dev"

# 1. 健康与绑定检查 -> 200, version=promotion-r003, activePrograms=3, d1Ready/catalogBound/shippingBound=true
curl -sS "$BASE/health"

# 2. 公网 /internal/* 隔离检查 -> 必须 403
curl -i -sS "$BASE/internal/privilege/seat?customer_id=probe&market=us"

# 3. 首页留资 CORS 预检 -> 204 + Access-Control-Allow-Origin: https://spacevanta.com
curl -i -sS -X OPTIONS -H "Origin: https://spacevanta.com" "$BASE/api/promotion/proxy/earn/checkin"

# 4. 访客 US/CA 权益中心检查 -> US Sea/Air 双轨 + CA edible=0 非食饮，Cache-Control: no-store
curl -i -sS -H "Origin: https://spacevanta.com" "$BASE/privilege/hub?market=us"
curl -sS -H "Origin: https://spacevanta.com" "$BASE/privilege/hub?market=ca"
```

---

## 4. 联动切流（Bundle + 独立页）
1. 在 `space-vanta-bundle` 配置 Service Binding `PROMOTION -> space-vanta-promotion` 及同源 `PRIV_TOKEN_SIGNING_SECRET`，先以 `PROMOTION_V2_LIVE="false"` 验证后在 US 试单切为 `"true"`。
2. 在 Shopline 主题设置确认 `sv_endpoint_promotion = "https://space-vanta-promotion.<subdomain>.workers.dev"`，实测 `/en-us/pages/privilege` 与 `/en-ca/pages/privilege` 后将 `links/LINKS.md` 中 `priv-pass-wk-promotion-v02` 由 `DEFERRED` 翻转为 `LINKED`。

---

## 5. 秒级回滚方案
1. **Bundle 零抖动解耦**：将 `space-vanta-bundle` 变量 `PROMOTION_V2_LIVE` 切回 `"false"`，立即退回本地安全态。
2. **独立页零抖动降级**：清空 Shopline 主题 `sv_endpoint_promotion` 或在 Cloudflare 回滚 `space-vanta-promotion` 上一版本，独立页自动切入静态 Charter（`0 Error`、`CLS = 0`）。
3. **数据保护**：保留 `sv_promotion_db` 只读不删表，便于订单流水与幂等对账复盘。
