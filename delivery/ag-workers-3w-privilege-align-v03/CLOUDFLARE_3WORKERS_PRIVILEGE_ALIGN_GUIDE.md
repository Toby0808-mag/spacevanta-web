# Privilege 区三 Worker 全面对齐与 Cloudflare 直传/切流实战指南（`catalog-r002` × `bundle-r004` × `promotion-r003`）

> **对齐版本**：
> - `space-vanta-catalog`：`catalog-r002`（Schema `0003`）— 21 项元字段 `access=NONE`、滚动游标、合规清洗、商品入池 NOTIFY 待补传；
> - `space-vanta-bundle`：`bundle-r004`（Schema `0003`）— 三态引擎 + D1 自动建码判档 + `PROMOTION` Service Binding + `preselectedSku` 跨页回填 + `PM-02` 货运权益透传；
> - `space-vanta-promotion`（对外名 **Privilege**）：`promotion-r003`（Schema `0002`）— 三源原语（`PM-01/02/03`）+ 生产 `PRIVILEGE_DB` 零改名兼容 + `/apps/privilege/*` App Proxy 原生路由 + `tasting_sachet` / `labReportId` 对齐 `sv-privilege-pass` + `PM-03` 防微单刷章守卫 + `Cache-Control: no-store` / `Vary: Origin, X-SV-Customer-Id, X-SV-Customer-Sig` 防访客/会员缓存串台 + `POST /privilege/admin/program { upsert: true }` 零代码 D1 裂变热插拔 + 唯一主体/香港 Stripe 代收合规声明对齐。
> - **红线状态**：`protected-data.json` 零改动、`workers/shipping-intelligence` 只读零改动、Shopline `Checkout` 零触碰、三 Worker KV 命名空间均为 `0`。

---

## 一、 三 Worker 协同拓扑与共享密钥一致性

```text
商店前台 (/pages/privilege, /pages/bundles, /pages/routines, /cart)
  ├─ /apps/privilege/* ──► space-vanta-promotion (promotion-r003)
  │                          ├─ D1: PRIVILEGE_DB (或 DB) -> space-vanta-privilege
  │                          ├─ Service Binding: CATALOG  -> space-vanta-catalog
  │                          └─ Service Binding: SHIPPING -> space-vanta-shipping-intelligence (只读)
  ├─ /bundle/* ──────────► space-vanta-bundle (bundle-r004)
  │                          ├─ D1: DB -> space-vanta-bundle-db
  │                          ├─ Service Binding: CATALOG   -> space-vanta-catalog
  │                          ├─ Service Binding: SHIPPING  -> space-vanta-shipping-intelligence (只读)
  │                          └─ Service Binding: PROMOTION -> space-vanta-promotion (受 PROMOTION_V2_LIVE 门控)
  └─ /catalog/* ─────────► space-vanta-catalog (catalog-r002)
                             └─ D1: DB -> space-vanta-catalog-db
```

> **唯一跨 Worker 共享密钥铁律**：`space-vanta-bundle` 与 `space-vanta-promotion` 两边的 Secret **`PRIV_TOKEN_SIGNING_SECRET`** 必须填写**完全相同的 64 位随机十六进制串**（`openssl rand -hex 32` 生成），才能保证 `Privilege` 页预选签发的 `_sv_priv_token` 与顾客身份 HMAC 在 `bundle` 端无缝验签通过。

---

## 二、 Cloudflare 控制台部署清单（四步渐进式零中断上线）

### 第 1 步：`space-vanta-privilege` D1 初始化迁移
在 Cloudflare Dashboard → **D1 SQL Database → `space-vanta-privilege` → Console** 依次粘贴执行：
1. `promotion-r003/0001_init_promotion_v2.console.sql`（建 4 张事务表：`privilege_programs`、`privilege_member_wallets`、`privilege_redemption_ledger`、`privilege_email_leads`）
2. `promotion-r003/0002_seed_promotion_v2.console.sql`（灌装 `PM-01` / `PM-02` / `PM-03` Day-1 规则种子）

验证查询：
```sql
SELECT program_id, primitive_type, active FROM privilege_programs ORDER BY sort_order;
```

### 第 2 步：配置 `space-vanta-promotion` 绑定与密钥并部署 `promotion-r003`
1. **绑定（Bindings）**：
   - 保留现有 D1 绑定 **`PRIVILEGE_DB` → `space-vanta-privilege`**（`promotion-r003` 已自动兼容 `PRIVILEGE_DB` 与 `DB`，**无需改名**）；
   - 新增 Service Binding **`CATALOG` → `space-vanta-catalog`**；
   - 新增 Service Binding **`SHIPPING` → `space-vanta-shipping-intelligence`**；
   - **严禁绑定 KV**。
2. **变量与机密（Variables & Secrets）**：
   - Secret（与 `bundle` 共享）：`PRIV_TOKEN_SIGNING_SECRET`（填入同一串 64 位随机 Hex）
   - 已有 Secret 直接复用：`PROMOTION_TEST_KEY`（兼容 `ADMIN_KEY`）、`SHOPLINE_APP_SECRET`（自动兼容 `SHOPLINE_WEBHOOK_SECRET`）
   - Text 变量：`WORKER_VERSION = promotion-r003`、`SCHEMA_VERSION = 0002`、`DEFAULT_MARKET = hk`、`DOWNSTREAM_TIMEOUT_MS = 2800`
3. **编辑代码 → 上传替换 `promotion-r003/space-vanta-promotion.worker.js` → 部署**。
4. 探活验证：
   ```bash
   curl -sS "https://space-vanta-promotion.huzetao.workers.dev/health"
   # 预期：ok=true, version="promotion-r003", d1Binding="PRIVILEGE_DB", activePrograms=3, catalogBound=true, shippingBound=true

   curl -sS "https://space-vanta-promotion.huzetao.workers.dev/apps/privilege/hub?market=us"
   # 预期：ok=true, authMode="PREVIEW_GUEST", 3 mechanisms, formFactor="tasting_sachet", labReportId 非空
   ```

### 第 3 步：升级 `space-vanta-bundle` 至 `bundle-r004` 并绑定 `PROMOTION`
1. 在 `space-vanta-bundle` → **设置 → 绑定**：新增 Service Binding **`PROMOTION` → `space-vanta-promotion`**。
2. 在 **设置 → 变量和机密**：
   - 确认 Secret `PRIV_TOKEN_SIGNING_SECRET` 已配置（与 `promotion` 逐字一致）；
   - 先保持 Text 变量 `PROMOTION_V2_LIVE = false` → 上传替换 **`bundle-r004/space-vanta-bundle.worker.js`** → 部署并验 `/health` (`promotionBound: true`)；
   - 验证无误后，将 **`PROMOTION_V2_LIVE`** 翻转为 **`true`** 并保存部署（如遇异常，改回 `false` 即可 1 秒回滚至 Bundle 本地账本）。

### 第 4 步：Shopline Webhook 归一登记（开启 `PROMOTION_V2_LIVE=true` 后）
为避免同一订单被重复扣次，开启 `PROMOTION_V2_LIVE="true"` 后将 `orders/paid` 统一指向 `space-vanta-promotion`（由 `promotion` 统一完成 `PM-01` 试吃扣次 + `PM-02` 快线打标 + `PM-03` 防微单集章续席）：

| Webhook 事件 | 目标 URL | 归属 Worker |
|---|---|---|
| `orders/paid` | `https://space-vanta-promotion.huzetao.workers.dev/privilege/webhook/orders-paid` | `space-vanta-promotion` |
| `orders/cancelled` | `https://space-vanta-promotion.huzetao.workers.dev/privilege/webhook/orders-cancelled` | `space-vanta-promotion` |
| `customers/create` | `https://space-vanta-promotion.huzetao.workers.dev/privilege/webhook/customers-create` | `space-vanta-promotion` |
| `products/create\|update\|delete` | `https://space-vanta-catalog.huzetao.workers.dev/catalog/webhook/shopline` | `space-vanta-catalog` |

---

## 三、 三 Worker 联调实机验收命令

```bash
# 1) 验证三 Worker /health 全部就绪且绑定完整
curl -sS "https://space-vanta-catalog.huzetao.workers.dev/health"
curl -sS "https://space-vanta-promotion.huzetao.workers.dev/health"
curl -sS "https://space-vanta-bundle.huzetao.workers.dev/health"

# 2) 验证加拿大 /en-ca/ 试吃池严格纯非食饮隔离
curl -sS "https://space-vanta-promotion.huzetao.workers.dev/privilege/hub?market=ca"

# 3) 验证美国 PM-02 Level 1 降门槛与 Level 2 快线预演
curl -sS -X POST "https://space-vanta-promotion.huzetao.workers.dev/privilege/freight-eval" \
  -H "Content-Type: application/json" \
  -d '{"market":"us","preDiscountSubtotalCents":7500,"paidItemCount":5}'
```
