# Cloudflare Worker 上传、API 权限与生产配置完整指南（`catalog-r001` × `bundle-r002`）

- **适用版本**：`space-vanta-catalog`（`catalog-r001`） + `space-vanta-bundle`（`bundle-r002`）
- **前置审结**：`design/workers/L4/L4_REVIEW_3workers_catalog_bundle_promotion_v02_FINAL.md`（`L4_RESULT: PASS`）
- **执行人**：用户 / 授权运维（按协议 14 §1，Antigravity 仅交付代码、预编译单文件、迁移脚本与清单，不接触生产库）
- **Deferred 说明**：按用户指令，`workers/promotion`（`Privilege` v02）与 `privilege-pass` 独立页本期保持 **DEFERRED** 暂缓上线。本配置中 `space-vanta-bundle` 默认以 `PROMOTION_V2_LIVE="false"` 独立运行，**无需创建或绑定 `space-vanta-promotion`**，内置 Bay 6 预览与本地 D1 试吃席位账本仍完全可用。

---

## 一、交付包结构与两种上传方式

三端交付包中同时提供 **Cloudflare Dashboard 直接上传单文件版** 与 **Wrangler CLI 项目源码版**，任选其一即可：

```text
chat_cf_upload_catalog_bundle_v02.zip
├── cloudflare-dashboard-singlefile/       ← 方式 A：Cloudflare 网页端直接上传/粘贴（零外部依赖）
│   ├── space-vanta-catalog.worker.js      (ES Module 单文件，~54 KiB / gzip ~14.3 KiB)
│   └── space-vanta-bundle.worker.js       (ES Module 单文件，TS 已预编译，~54 KiB / gzip ~13.3 KiB)
├── d1-console-sql/                        ← Cloudflare D1 网页控制台单行 SQL（无 -- 注释）
│   ├── catalog/
│   │   ├── 0001_init_catalog.console.sql  (建 7 张表)
│   │   └── 0002_seed_catalog_v1.console.sql (灌装 45 Bundle + 4 Scene + MTO + 试吃 + 48 检测档案)
│   └── bundle/
│       ├── 0001_init_bundle_v02.console.sql (建 5 张表)
│       └── 0002_seed_bundle_rules_v02.console.sql (灌装 Plan 1-A 阶梯规则)
├── wrangler-projects/                     ← 方式 B：Wrangler CLI 部署用完整工程目录
│   ├── catalog/                           (wrangler.toml + src/ + migrations/ + DEPLOY.md)
│   └── bundle/                            (wrangler.toml + src/ + migrations/ + DEPLOY.md)
├── CLOUDFLARE_UPLOAD_AND_API_GUIDE.md     ← 本说明文档
└── SHA256SUMS.txt                         ← 全量校验和
```

### 上线硬顺序（严禁颠倒）
1. **先上线 `space-vanta-catalog`**（创建 `sv_catalog_db` → 跑 SQL → 上传代码 → 配变量/密钥/Cron → `/health` 验通）
2. **再上线 `space-vanta-bundle`**（创建 `sv_bundle_db` → 跑 SQL → 上传代码 → 绑 `CATALOG` & `SHIPPING` → 配变量/密钥 → `/health` 验通）
3. **US 真实试单 1 单**（协议 14 §4-4）验证 Plan 1-A 折扣与运费后，再在 Shopline 主题设置填入 `sv_endpoint_catalog` 切流。

> **现网零抖动保护**：`space-vanta-bundle` 使用全新隔离库 `sv_bundle_db`，**严禁删除或修改历史库 `space-vanta-bundle-db`**（旧版 `shipping-intelligence` 与 `mto-status` 继续正常只读历史库）；`space-vanta-shipping-intelligence` 仅以只读 Service Binding 挂载，零代码修改。

---

## 二、API 权限最小化清单

### 2.1 Shopline Admin Custom App API 权限（用于 `SHOPLINE_ADMIN_ACCESS_TOKEN`）

仅 `space-vanta-catalog` 调用 Shopline Admin OpenAPI（`GET https://<SHOPLINE_STORE_DOMAIN>/admin/openapi/v20260901/products.json` 与 `custom_collections.json`），**全程纯只读**：

| 权限 Scope | 必选性 | 用途说明 |
|---|---|---|
| `read_products` | **必选** | 拉取商品、SKU、变体 ID、Handle、多币种/售价、上下架状态 |
| `read_collections`（或 `read_product_listings`） | **必选** | 拉取 Custom Collections 以自动识别与生成场景套装 |
| `read_metafields`（若后台拆分则勾选 `read_product_metafields` + `read_collection_metafields`） | **必选** | 抓获商品 `sv_catalog.*` 与集合 `sv_scene.*` 全部元字段 |
| `read_inventory` | **推荐** | 若店铺 API 版本将库存数量独立于 `read_products`，需勾选以同步 `in_stock` / `inventory_qty` |
| `write_products` / `write_orders` / `write_checkouts` / `write_customers` | **严禁勾选** | 红线：严禁写商品、严禁写订单、严禁触碰 Checkout |

### 2.2 Cloudflare API Token 权限（仅使用 Wrangler CLI / CI 部署时需要）

若您直接在 Cloudflare Dashboard 网页端操作，可跳过此表。若使用本机 `wrangler` CLI：

| 权限层级 | 权限项 | 访问级别 | 说明 |
|---|---|---|---|
| Account | **Workers Scripts** | `Edit` | 上传部署 `space-vanta-catalog` 与 `space-vanta-bundle`、注入 Secrets |
| Account | **D1** | `Edit` | 创建 `sv_catalog_db` / `sv_bundle_db` 并执行远程迁移 |
| Account | **Workers Tail**（可选） | `Read` | 线上排障查看实时日志（`wrangler tail`） |
| Zone（可选） | **Workers Routes** | `Edit` | 仅当需要绑定自定义域名（如 `catalog.spacevanta.com` / `bundle.spacevanta.com`）时勾选 |
| Account | Workers KV Storage | **不勾选** | 严守 KV 五禁，两座 Worker 均为 `0` 个 KV 绑定 |

---

## 三、Worker 1：`space-vanta-catalog`（`catalog-r001`）逐项配置

### 3.1 创建 D1 数据库并执行迁移
1. Cloudflare Dashboard → **Storage & Databases → D1 SQL Database → Create**，数据库名填 `sv_catalog_db`（记下 `Database ID`）。
2. **方式 A（Dashboard 网页控制台）**：打开 `sv_catalog_db` → **Console**，依次复制粘贴执行（严禁使用带 `--` 注释的多行 SQL）：
   - 第 1 步：`d1-console-sql/catalog/0001_init_catalog.console.sql`（建 7 张表）
   - 第 2 步：`d1-console-sql/catalog/0002_seed_catalog_v1.console.sql`（灌装 45 Bundle SKU + 4 场景 + MTO + 2 试吃品 [`form_factor='tasting_sachet'`] + 48 检测档案 + 5–9 月高温换品规则）
3. **方式 B（Wrangler CLI）**：将 `Database ID` 填入 `wrangler-projects/catalog/wrangler.toml` 的 `database_id` 后执行：
   ```bash
   wrangler d1 migrations apply sv_catalog_db --remote --config wrangler-projects/catalog/wrangler.toml
   ```

### 3.2 上传 Worker 代码
- **方式 A（Dashboard 单文件直传）**：
  1. **Workers & Pages → Create → Create Worker**，名称填 `space-vanta-catalog` → Deploy 占位脚本。
  2. 点击 **Edit Code**，将 `cloudflare-dashboard-singlefile/space-vanta-catalog.worker.js` 全部内容替换进默认 `worker.js`（确保格式为 ES Module），点击 **Deploy**。
  3. 在 **Settings → Runtime** 确认 **Compatibility date** ≥ `2025-11-01`。
- **方式 B（Wrangler CLI）**：
  ```bash
  wrangler deploy --config wrangler-projects/catalog/wrangler.toml
  ```

### 3.3 Bindings / Variables / Secrets / Cron 完整配置表

| 类别 | 名称 | 值 / 绑定目标 | 说明 |
|---|---|---|---|
| **D1 Binding** | `DB` | `sv_catalog_db` | 唯一持久化事务库（0 KV） |
| **Plaintext Var** | `WORKER_VERSION` | `catalog-r001` | `/version` 与 `/health` 版本号 |
| **Plaintext Var** | `SCHEMA_VERSION` | `0002` | D1 迁移版本号 |
| **Plaintext Var** | `DEFAULT_MARKET` | `hk` | 默认兜底市场 |
| **Plaintext Var** | `CA_PHASE1_NONFOOD_ONLY` | `true` | 加区首月非食饮 16 款门控（待加拿大 FDA/SFCR 就绪后可改 `false`） |
| **Plaintext Var** | `ALLOW_SEED_FALLBACK` | `true` | 允许种子兜底，防 Shopline 瞬断空池 |
| **Plaintext Var** | `SHOPLINE_API_VERSION` | `v20260901` | Shopline Admin OpenAPI 版本号（按店铺实际支持版本调整） |
| **Plaintext Var** | `ALLOWED_ORIGINS` | `https://spacevanta.com,https://www.spacevanta.com,https://space-206e.myshopline.com` | CORS 白名单（逗号分隔，无尾斜杠） |
| **Secret（加密）** | `SHOPLINE_STORE_DOMAIN` | `<您的店铺域名，如 space-206e.myshopline.com>` | 不含 `/admin` 路径 |
| **Secret（加密）** | `SHOPLINE_ADMIN_ACCESS_TOKEN` | `<Shopline Custom App 只读 Token>` | 见 §2.1 最小权限 |
| **Secret（加密）** | `SHOPLINE_WEBHOOK_SECRET` | `<Shopline Webhook 签名密钥>` | 与 `space-vanta-bundle` 共用同一 Shopline 店铺 Webhook Secret |
| **Secret（加密）** | `ADMIN_SYNC_TOKEN` | `<强随机 64 位 Hex>`（`openssl rand -hex 32` 生成） | 手动触发 `POST /catalog/admin/sync-now` 的 Bearer 鉴权密钥 |
| **Cron Trigger 1** | `*/15 * * * *` | 增量同步 | 每 15 分钟增量抓获 Shopline 变更商品/集合 |
| **Cron Trigger 2** | `0 4 * * *` | 全量对账 | 每日 UTC 04:00 全量对账与合规洗盘 |

---

## 四、Worker 2：`space-vanta-bundle`（`bundle-r002`）逐项配置

### 4.1 创建 D1 数据库并执行迁移
1. Cloudflare Dashboard → **D1 SQL Database → Create**，数据库名填 `sv_bundle_db`（独立新库，不动历史 `space-vanta-bundle-db`）。
2. **方式 A（Dashboard 网页控制台）**：打开 `sv_bundle_db` → **Console**，依次执行：
   - 第 1 步：`d1-console-sql/bundle/0001_init_bundle_v02.console.sql`（建 5 张表：规则表、会员试吃席位表、订单核销幂等表、加车幂等表、匿名信号表）
   - 第 2 步：`d1-console-sql/bundle/0002_seed_bundle_rules_v02.console.sql`（灌装 Plan 1-A：`3→5%`、`4–5→8%`、`6→10%`、`5+1试吃→10% SV-ROUTINE-10-PRIV`）
3. **方式 B（Wrangler CLI）**：
   ```bash
   wrangler d1 migrations apply sv_bundle_db --remote --config wrangler-projects/bundle/wrangler.toml
   ```

### 4.2 上传 Worker 代码
- **方式 A（Dashboard 单文件直传）**：
  1. 在 **Workers & Pages** 找到现有 `space-vanta-bundle`（或新建同名 Worker；强烈建议先核对现网 Deployments 历史以便一键回滚）。
  2. 点击 **Edit Code**，将 `cloudflare-dashboard-singlefile/space-vanta-bundle.worker.js` 全部内容替换进默认 `worker.js`（单文件 ES Module，无需任何构建工具），点击 **Deploy**。
  3. 确认 **Compatibility date** ≥ `2025-11-01`。
- **方式 B（Wrangler CLI）**：
  ```bash
  wrangler deploy --config wrangler-projects/bundle/wrangler.toml
  ```

### 4.3 Bindings / Variables / Secrets 完整配置表

| 类别 | 名称 | 值 / 绑定目标 | 说明 |
|---|---|---|---|
| **D1 Binding** | `DB` | `sv_bundle_db` | 独立 v02 事务库（0 KV） |
| **Service Binding** | `CATALOG` | `space-vanta-catalog`（Production） | 内部零公网跳调用 `/internal/resolve-skus`、`/internal/scenes` |
| **Service Binding** | `SHIPPING` | `space-vanta-shipping-intelligence`（Production） | **只读**调用 `/quote` 以折前原价核验免邮门槛 |
| **Service Binding** | `PROMOTION` | **本期暂不绑定（DEFERRED）** | 待未来启用 Privilege v02 时再绑并翻转 `PROMOTION_V2_LIVE` |
| **Plaintext Var** | `WORKER_VERSION` | `bundle-r002` | `/version` 与 `/health` 版本号 |
| **Plaintext Var** | `SCHEMA_VERSION` | `0002` | D1 迁移版本号 |
| **Plaintext Var** | `DEFAULT_MARKET` | `hk` | 默认兜底市场 |
| **Plaintext Var** | `PROMOTION_V2_LIVE` | `false` | **必须保持 `"false"`**（Privilege Worker 暂缓期） |
| **Plaintext Var** | `MIXED_MTO_GATE_ENABLED` | `true` | 开启常备 + 定制混车拦截分流 |
| **Plaintext Var** | `ALLOWED_ORIGINS` | `https://spacevanta.com,https://www.spacevanta.com,https://space-206e.myshopline.com` | CORS 白名单 |
| **Secret（加密）** | `ADMIN_KEY` | `<强随机 64 位 Hex>` | 兼容管理接口鉴权 |
| **Secret（加密）** | `SHOPLINE_WEBHOOK_SECRET` | `<Shopline Webhook 签名密钥>` | 校验 `POST /bundle/webhook/orders-paid` 的 `X-Shopline-Hmac-Sha256` |
| **Secret（加密）** | `PRIV_TOKEN_SIGNING_SECRET` | `<强随机 64 位 Hex>`（`openssl rand -hex 32` 生成） | 校验登录态 `customerToken`（HMAC-SHA256）；未携带或验签失败自动降级 `PREVIEW_GUEST` |

---

## 五、Shopline 后台配套配置

### 5.1 商品元字段（Namespace: `sv_catalog`）
运营上架新商品时按需填写，Worker 将在 15 分钟 Cron 或 Webhook 到达后自动识别入池并翻转 `checkout_ready: 0 → 1`：

| Key | 类型 | 说明与示例 |
|---|---|---|
| `sku_code` | 单行文本 | 平台标准 SKU 编码，如 `P1-05R`、`P1-NEW-01`（若留空则回退读取首变体 SKU） |
| `pool_id` | 单行文本 | 白名单：`pool_1` \| `pool_2` \| `pool_3` \| `pool_4` \| `pool_5` \| `mto_bespoke` \| `privilege_tasting` \| `none`（也支持商品 Tag `sv_pool:pool_1`） |
| `eligible_flags` | JSON 数组 | 如 `["bundle","scene"]`、`["bundle","scene","mto_express"]`、`["privilege"]` |
| `render_tier` | 单行文本 | `hero_glb` \| `auto_mproto` \| `cold_only`（未建模新品默认 `auto_mproto`） |
| `form_factor` | 单行文本 | Wave 1A 全 7 类白名单：`pouch` \| `stick_box` \| `tin_jar` \| `craft_box` \| `flat_case` \| `cup` \| `tasting_sachet` |
| `diet_tags` | JSON 数组 | 如 `["caffeine-free","zero-added-sugar","plant-based","nut-free"]` |
| `glb_key` / `cold_poster_key` | 单行文本 | R2 资产相对路径（`hero_glb` 填写；`auto_mproto` 可留空自动装配） |
| `lab_report_ref` | 单行文本 | 质检报告编号，如 `CNAS-2026-P105R` |
| `compliance_ext` | JSON 对象 | 含配料/保质期/电池/食饮标记，用于 Compliance Sanitizer 自动审校（6 条禁限品红线违规将自动隔离至 `quarantined`） |
| `engrave_eligible` | 布尔值 | 是否支持 48h 激光刻字 |
| `season_warm_swap` | 单行文本 | 5–9 月热敏换品目标 SKU（种子已预置 `P3-03 -> P3-06`） |

### 5.2 集合元字段（Namespace: `sv_scene`）
| Key | 类型 | 说明与示例 |
|---|---|---|
| `enabled` | 布尔值 | `true` 时自动上架为 Scene 独立场景；改 `false` 即软下线 |
| `anchor_pool` | 单行文本 | 锚定主池，如 `pool_4` |
| `pain_point_tag` | 单行文本 | 场景痛点标签，如 `30cm Countertop Depth` |
| `default_bay_skus` | JSON 数组 | 默认 5–6 个槽位 SKU，如 `["P4-06","P4-04","P4-05","P1-02","P5-05"]` |
| `ca_nonfood_bays` | JSON 数组 | 加区首月非食饮替换槽位（纯食饮场景留空即在 `/en-ca/` 自动隐藏） |
| `corner_mto` | JSON 对象 | 关联定制器角标，如 `{"sku":"MTO-CON-01","dim_d":30}` |
| `markets_allowed` | JSON 数组 | 允许展示的市场，默认 `["us","gb","ca","hk","au","sg"]` |
| `sort_order` | 整数 | 场景排序权重（越小越靠前） |

### 5.3 Shopline Webhooks 登记清单
统一使用 HMAC-SHA256 签名（请求头 `X-Shopline-Hmac-Sha256`，密钥与 Worker `SHOPLINE_WEBHOOK_SECRET` 一致）：

| Webhook Topic | 目标 URL | 归属 Worker |
|---|---|---|
| `products/create`、`products/update`、`products/delete` | `https://space-vanta-catalog.<您的域>/catalog/webhook/shopline` | `space-vanta-catalog` |
| `collections/create`、`collections/update`、`collections/delete` | `https://space-vanta-catalog.<您的域>/catalog/webhook/shopline` | `space-vanta-catalog` |
| `orders/paid` | `https://space-vanta-bundle.<您的域>/bundle/webhook/orders-paid` | `space-vanta-bundle`（仅扣含 `_sv_priv_seat_claim="1"` 试吃行，按 `order_id` 幂等） |

### 5.4 Shopline Plan 1-A 折扣码核对清单
请确认 Shopline 后台存在以下 4 条折扣规则，与 `bundle-r002` 输出完全对应：

| 折扣码 | 折扣力度 | 触发条件 |
|---|---|---|
| `SV-ROUTINE-5` | `5% OFF` | 付费正装 `3` 件 |
| `SV-ROUTINE-8` | `8% OFF` | 付费正装 `4` 或 `5` 件 |
| `SV-ROUTINE-10` | `10% OFF` | 付费正装 `6` 件 |
| `SV-ROUTINE-10-PRIV` | `10% OFF` | 注册有席位会员满 `5` 件付费正装 + 第 6 格勾选 `$0` 试吃装 |

---

## 六、部署后必跑自检命令（`curl`）

将 `<CAT_HOST>` 与 `<BUN_HOST>` 替换为实际部署域名后逐条验证：

```bash
# 1. Catalog 健康与版本
curl -sS "https://<CAT_HOST>/health" | jq .
# 预期: ok=true, version="catalog-r001", d1Ready=true

# 2. Catalog 美区/加区池门控验证
curl -sS -H "Origin: https://spacevanta.com" "https://<CAT_HOST>/catalog/bundle-pool?market=us" | jq '{count:(.items|length), schema:.schemaVersion}'
# 预期: count >= 45
curl -sS -H "Origin: https://spacevanta.com" "https://<CAT_HOST>/catalog/bundle-pool?market=ca" | jq '{count:(.items|length), caNonFoodOnly:.caNonFoodOnly, anyEdible:([.items[]|select(.edible==true)]|length)}'
# 预期: count == 16, caNonFoodOnly == true, anyEdible == 0

# 3. Catalog 内部接口公网隔离验证（必须 403）
curl -sS -o /dev/null -w "%{http_code}\n" -X POST "https://<CAT_HOST>/internal/resolve-skus"
# 预期: 403

# 4. 手动触发首次 Shopline 同步（可选：已填好 Shopline Token 后执行）
curl -sS -X POST "https://<CAT_HOST>/catalog/admin/sync-now" \
  -H "Authorization: Bearer <ADMIN_SYNC_TOKEN>" \
  -H "Content-Type: application/json" -d '{"mode":"incremental"}' | jq .

# 5. Bundle 健康与 Service Binding 连通自检
curl -sS "https://<BUN_HOST>/health" | jq .
# 预期: ok=true, version="bundle-r002", d1Ready=true, catalogReady=true, shippingBound=true, promotionV2Live=false

# 6. Bundle 场景列表 & 向下兼容 /scene/items
curl -sS -H "Origin: https://spacevanta.com" "https://<BUN_HOST>/bundle/scenes?market=us" | jq '{ok:.ok, scenes:(.scenes|length), firstPieces:(.scenes[0].individualPieces|length)}'
curl -sS -H "Origin: https://spacevanta.com" "https://<BUN_HOST>/scene/items?market=us" | jq '{ok:.ok, items:(.items|length)}'

# 7. Bundle 折前原价免邮 + 三态评估（US 4 件，折前 $56 -> 折后 $51.52，仍达 $55 免海运）
curl -sS -X POST "https://<BUN_HOST>/bundle/evaluate" \
  -H "Origin: https://spacevanta.com" \
  -H "Content-Type: application/json" \
  -d '{"market":"us","mode":"bundle_standalone","anchorPool":"pool_1","bays":[{"bayIndex":1,"skuId":"P1-01"},{"bayIndex":2,"skuId":"P1-02"},{"bayIndex":3,"skuId":"P1-03"},{"bayIndex":4,"skuId":"P1-04"}]}' | jq '{tier:.tier.code, pre:.pricing.formattedPreDiscount, final:.pricing.formattedFinalTotal, seaFree:.shippingContext.seaFreeQualified, usAirGap:.shippingContext.usAirFreeGapFormatted, note:.shippingContext.oneParcelNote}'
```

---

## 七、前端切流与一键回滚

1. **前端切流**：全部自检与 **US 真实试单 1 单**（协议 14 §4-4）通过后，在 Shopline 主题设置 → `sv_endpoint_catalog` 填入 `https://<CAT_HOST>`，前端 `CatalogFeedAdapter.js` 即自动切换为 `worker_catalog_live`。
2. **1 秒前台回滚**：清空 Shopline 主题设置 `sv_endpoint_catalog`，前台立即无感退回本地静态种子。
3. **Worker 1 键回滚**：
   - `space-vanta-bundle`：Cloudflare Dashboard → Deployments → 一键回滚至旧版 `BUNDLE-WORKER-010K`（新库 `sv_bundle_db` 与旧库完全隔离，零数据破坏）。
   - `space-vanta-catalog`：移除 2 条 Cron Triggers 即可停止同步，保留 `sv_catalog_db` 只读排查。
