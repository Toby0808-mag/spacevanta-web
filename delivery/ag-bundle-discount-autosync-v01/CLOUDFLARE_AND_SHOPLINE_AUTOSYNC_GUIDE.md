# Cloudflare Worker 升级、全量元字段字典与 D1 驱动自动建码实战指南（`catalog-r002` × `bundle-r003`）

> **适用版本**：`space-vanta-catalog` (`catalog-r002`, Schema `0003`) + `space-vanta-bundle` (`bundle-r003`, Schema `0003`)
> **红线状态**：`protected-data.json` 零改动、`workers/shipping-intelligence` 只读零改动、Shopline `Checkout` 零触碰、KV 零交易键；`Privilege` Worker 与独立页保持 **DEFERRED** (`PROMOTION_V2_LIVE="false"`)。

---

## 一、 现网 `{"products":[]}` 返回 37 个分类 `disabled` 的精确根因与 30 秒解锁方案

您刚跑出的 `POST /catalog/admin/sync-now` (`{"products":[]}`) 返回 `processedCount: 37` 且 37 个集合全部 `action: "disabled"`，说明 **Cloudflare → Shopline OpenAPI 鉴权、IP 白名单与分类列表拉取已 100% 跑通**，之所以元字段未生效，共有三层原因（代码层已在 `catalog-r002` 全部根治，后台仅需解锁一项开关）：

1. **核心根因（后台设置）：Shopline 自定义数据默认屏蔽私有/自定义 App 读取（`MERCHANT_READ_WRITE`）**
   - 在 Shopline **设置 → 自定义数据 → 元字段** 手动创建的元字段定义，默认应用访问权限为 `MERCHANT_READ_WRITE`（仅商家后台可读写，其他自定义应用调 `GET /collections/{id}/metafields.json` 会被返回空数组 `{"metafields": []}`）。
   - **30 秒解锁方式（二选一）**：
     - **方式 A（后台界面勾选）**：进入 **设置 → 自定义数据 → 元字段 → 商品 / 商品分类**，点开已创建的 `sv_catalog.*` 与 `sv_scene.*` 定义，开启 **应用/开放 API 访问权限（App / Storefront API Read Access，对应 `access.admin = NONE` 或 `PUBLIC_READ`）** 并保存。
     - **方式 B（Worker 一键自动建定义并解锁权限）**：临时在 Shopline 自定义应用勾选 `write_products`，部署 `catalog-r002` 后执行一次：
       ```bash
       curl -sS -X POST "https://space-vanta-catalog.huzetao.workers.dev/catalog/admin/ensure-metafield-definitions" \
         -H "Authorization: Bearer <ADMIN_SYNC_TOKEN>" \
         -H "Content-Type: application/json" \
         -d '{"dryRun": false}'
       ```
       Worker 会将全部 **21 项元字段定义**自动创建或将 `access.admin` 更新为 `"NONE"`（允许后台与自定义 App 双向读取）。
2. **代码层根因（已在 `catalog-r002` 彻底修复）**：
   - **突破 30 次子请求上限**：旧版 `r001` 单轮元字段预算为 `30`，导致第 `31..37` 个分类（`season-mid-autumn` .. `season-boxing-day`）未拉取元字段；`r002` 已升级为 D1 `catalog_sync_state` **滚动游标**（`metafield_cursor_products` / `metafield_cursor_collections`），每轮严格控制在 `<=32` 子请求内，跨轮自动跑完全店不限数量商品与分类，且**本轮未轮到拉取元字段的分类绝不覆盖/误关已入库状态**。
   - **手动分类 + 智能自动分类并集**：`r002` 同时拉取 `custom_collections.json ∪ smart_collections.json`；若集合未手填 `sv_scene.default_bay_skus`，自动回退拉取该分类下已关联的池内商品填充默认槽位。
   - **定向单品/单分类即时诊断**：支持传 `collectionHandles: ["scene-cocoa-moment"]`、`productHandles: ["..."]` 与 `includeDiag: true`，直接返回 `metafieldDiag`（含命中元字段条数与排障提示）。
3. **测试数据提示**：集合要上架为独立 Scene，必填 **`sv_scene.enabled = true`**（或使用下方极简 HTML 注释方式 `<!-- sv_scene:pool_3 -->`）。未上架为 Scene 的普通导航/节日分类（如 `home-appliances`、`season-boxing-day`）保持 `disabled` 属于预期安全过滤，不影响它们在普通 Collection 页面正常展示。

---

## 二、 全量元字段字典（`namespace` / `key` / `type` / `description` / 方式总表 · 共 21 项）

> **关于 Shopline 权限**：Shopline 官方 OpenAPI 没有单独的 `read_metafields` 勾选项——**商品与商品分类的元字段读写直接包含在 `read_products`（及建定义时的 `write_products`）权限内**（您在界面看到的「元对象 Metaobjects」是独立功能，无需开启）。

### 2.1 商品元字段（`owner_resource: "products"` · Namespace 固定：`sv_catalog` · 共 10 项）

| Namespace | Key | Shopline 界面类型 (API `type`) | 级别 | Description（后台描述可直接复制） | 填写示例 & 同步/免填回退方式 |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `sv_catalog` | `pool_id` | **单行文本** (`single_line_text_field`) | **必填主信标** | `Primary pool beacon: pool_1..pool_5 \| mto_bespoke \| privilege_tasting \| none` | 填 `pool_1`..`pool_5`、`mto_bespoke` 或 `privilege_tasting`。**极简免填方式**：直接给商品打标签 `sv_pool:pool_1` 即可自动识别！ |
| `sv_catalog` | `sku_code` | **单行文本** (`single_line_text_field`) | 核心推荐 | `Canonical SKU code (blank falls back to variant.sku)` | 如 `P1-05R`、`P3-02`。**留空自动回退**读取首个 Variant 的 `SKU` 编码；匹配种子或新入池且库存 `>0` 自动翻转 `checkout_ready: 0→1`。 |
| `sv_catalog` | `discount_eligible` | **真或假 / 布尔值** (`boolean`) | **本轮增量** | `True (default) to enroll in auto-generated Shopline tier discounts SV-ROUTINE-5/8/10` | **默认不填即为 `true`**（`pool_1..5` 自动纳入 5%/8%/10% 折扣白名单）。仅特定高客单/限量不参折单品填 `false`（**极简标签方式**：打标签 `sv_discount:off`）。 |
| `sv_catalog` | `eligible` | **JSON** (`json`) | 选填 | `JSON array: ["bundle","scene","mto_express","mto_bespoke","privilege"]` | 如 `["bundle","scene"]`。**留空按 `pool_id` 自动推断**（`pool_1..4`→`["bundle","scene"]`；`pool_5`→追加 `"mto_express"`）。 |
| `sv_catalog` | `form_factor` | **单行文本** (`single_line_text_field`) | 选填 | `pouch \| stick_box \| tin_jar \| craft_box \| flat_case \| cup \| tasting_sachet` | 控制无专属 GLB 时套用的 Auto M-Proto 3D 基底；留空默认 `craft_box`（试吃品默认 `tasting_sachet`）。 |
| `sv_catalog` | `glb_key` | **单行文本** (`single_line_text_field`) | 选填 | `R2 path for hero_3d GLB (blank uses auto_mproto)` | 如 `assets/bundle/sku/P1-01.glb`；非空自动标 `hero_3d`，留空自动走 `auto_mproto` 零建模块渲染。 |
| `sv_catalog` | `cold_poster_key` | **单行文本** (`single_line_text_field`) | **本轮增量** | `2D warm-paper cold poster R2 key or URL (incremental)` | 首屏 0KB 3D 暖纸静态海报 R2 键或 URL；**留空自动回退**使用 Shopline 商品主图。 |
| `sv_catalog` | `diet_tags` | **JSON** (`json`) | 选填 | `JSON array: ["nut-free","caffeine-free","zero-added-sugar","plant-based"]` | 供工作台饮食偏好滤镜与一键同池平替使用；留空为 `[]`。 |
| `sv_catalog` | `engrave_eligible` | **真或假 / 布尔值** (`boolean`) | **本轮增量** | `True to enable 48h laser personalization (incremental, default true on pool_5)` | 48h 轻定制开关；`pool_5` 默认自动为 `true`，其余池默认 `false`。 |
| `sv_catalog` | `compliance_ext` | **JSON** (`json`) | 选填 | `JSON: {lab_report_ref, markets, season_swap_sku, mto_slot, uk_zero_vat, us_reroute_sku, edible}` | 质检编号、高温季换品目标 `season_swap_sku`（如 `"P3-06"`）、MTO 槽位 `1..4`、英区零税率等扩展 JSON。 |

### 2.2 商品分类元字段（`owner_resource: "collections"` · Namespace 固定：`sv_scene` · 共 11 项）

| Namespace | Key | Shopline 界面类型 (API `type`) | 级别 | Description（后台描述可直接复制） | 填写示例 & 同步/免填回退方式 |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `sv_scene` | `enabled` | **真或假 / 布尔值** (`boolean`) | **必填主开关** | `Set true to publish collection as an active Routine Scene` | 填 `true` 即上架为 Scene 独立场景；`false` 或未填则保持普通分类（不在 `/bundle/scenes` 暴露）。**极简 HTML 注释方式**：在分类描述末尾写 `<!-- sv_scene:pool_3 -->` 亦可免元字段启用！ |
| `sv_scene` | `anchor_pool` | **单行文本** (`single_line_text_field`) | **必填（启用时）** | `pool_1..pool_5 anchor pool for scene_hybrid swaps` | 如 `pool_3`、`pool_4`（决定 `scene_hybrid` 模式下允许同池换品的锚定池；未填默认 `pool_1`）。 |
| `sv_scene` | `default_bay_skus` | **JSON** (`json`) | 核心推荐 | `JSON array of 5-6 SKU codes (blank auto-picks linked collection products)` | 如 `["P4-06","P4-04","P4-05","P1-02","P5-05"]`。**`r002` 智能回退**：若留空，自动抓取该分类下前 6 款已入池商品作为默认槽位！ |
| `sv_scene` | `discount_mode` | **单行文本** (`single_line_text_field`) | **本轮增量** | `tier_routine (default) \| scene_standalone_only \| none` | **默认不填即为 `tier_routine`**（整套立享 5%/8%/10% 阶梯）；填 `scene_standalone_only` 表示独立场景页仅按原价展示/拆买，转入 Bundle 工作台后才开阶梯；填 `none` 禁用阶梯。 |
| `sv_scene` | `ca_nonfood_bays` | **JSON** (`json`) | 选填 | `Optional JSON array of non-food fallback SKUs for /en-ca/ Phase 1` | 加拿大 `/en-ca/` 首月非食饮替补 SKU 数组；纯食饮场景留空即在加区自动隐藏，绝不漏出食饮。 |
| `sv_scene` | `corner_mto` | **JSON** (`json`) | 选填 | `JSON object: {"sku":"MTO-CON-01","dim_d":30}` | 场景页底部「Complete the Corner」关联 MTO 家具卡片配置。 |
| `sv_scene` | `pain_point_tag` | **单行文本** (`single_line_text_field`) | **本轮增量** | `Short scene badge e.g. Morning Focus / Desk Reset` | 场景痛点短标签（如 `30cm Countertop Depth`、`Afternoon Clarity`）。 |
| `sv_scene` | `hero_poster_key` | **单行文本** (`single_line_text_field`) | **本轮增量** | `R2 key or URL for scene hero poster` | 场景主视觉 R2 路径或 URL；**留空自动回退**使用分类封面图 `collection.image.src`。 |
| `sv_scene` | `warm_poster_key` | **单行文本** (`single_line_text_field`) | **本轮增量** | `May-Sep warm season replacement poster key` | 5–9 月高温季替换海报键；留空回退 `hero_poster_key`。 |
| `sv_scene` | `markets_allowed` | **JSON** (`json`) | **本轮增量** | `JSON array: ["us","gb","ca","hk","au","sg"]` | 允许展示该场景的目标市场列表；留空默认全市场 `["us","gb","ca","hk","au","sg"]` 开放。 |
| `sv_scene` | `sort_order` | **整数** (`number_integer`) | **本轮增量** | `Display priority integer, lower first, default 50` | 场景排序权重（整数越小越靠前，留空默认 `50`）。 |

---

## 三、 D1 驱动后台自动建码 + 购买事件实时判档架构速览

1. **D1 权威规则驱动自动建码（`POST /bundle/admin/sync-discounts` + 每日 `15 4 * * *` Cron）**：
   - `space-vanta-bundle` 读取 `sv_bundle_db.bundle_tier_rules` 四档规则，并通过内部 Service Binding 调 `space-vanta-catalog` `GET /internal/discount-entitled-pool` 拉取全部 `active=1 AND compliance_status='approved' AND checkout_ready=1 AND discount_eligible=1 AND pool_id IN ('pool_1'..'pool_5')` 的真实 `shopline_product_id` 白名单及 `entitledHash`。
   - 调用 Shopline Admin OpenAPI `v20260901` (`sales/price_rules.json` + `discount_codes.json`) 自动维护 4 条精准商品白名单规则（**绝不挂全店 `entitled_product_ids: []`**，彻底保护 MTO 高定家具与 `discount_eligible=false` 单品）：
     - `SV-ROUTINE-5`：满 3 件享 **5% OFF**
     - `SV-ROUTINE-8`：满 4 件享 **8% OFF**
     - `SV-ROUTINE-10`：满 6 件享 **10% OFF**
     - `SV-ROUTINE-10-PRIV`：注册会员满 5 件付费品 + 勾选第 6 格 `$0` 试吃席位，5 件付费品总额直享 **10% OFF**
   - **自愈与事务安全**：自适应 Shopline 正/负百分比校验（`"5"` vs `"-5"`），若 `discount_code` 创建异常立即自动 `DELETE` 孤儿 `PriceRule` 零残留；当新商品入池导致 `entitledHash` 变化或后台误删规则时，自动重建并更新 D1 `bundle_shopline_discounts`；支持 `{"retireAll": true, "dryRun": false}` 一键全撤回。
2. **购买事件智能判档（`POST /bundle/match-cart` & `POST /bundle/evaluate`）**：
   - 接收前端实时购物车 `/cart.js` 行项目或 6 格托盘载荷，自动剔除 MTO 与 `discount_eligible=false` 商品、校验同款限购 `maxPerSku <= 2` 与场景 `discount_mode`，并执行第 6 格防套利校验（未登录或车内付费件数 `< 5` 时返回 `cartMutations.stripTastingRequired = true` 自动剥离试吃行并降回真实档位）。
   - 输出 `discountResolution.autoApplyDiscountCode` 与原生跳链 `/discount/<CODE>?redirect=%2Fcheckout`（不满 3 件返回 `clearDiscountCode: true` 与 `/checkout`），**零修改 Shopline Checkout 源码与布局**，结算页原生自动带入对应折扣码！

---

## 四、 Cloudflare 控制台升级与实机点火四步操作清单

### 第 1 步：D1 控制台执行 `0003` 增量表结构 SQL
1. 打开 Cloudflare Dashboard → **Workers & Pages → D1 SQL Database → `sv_catalog_db` → Console**，粘贴执行包内 `0003_catalog_discount_metafields.console.sql`。
2. 打开 **`sv_bundle_db` → Console**，粘贴执行包内 `0003_bundle_discount_autosync.console.sql`。

### 第 2 步：Shopline 自定义应用补勾折扣规则权限 & 注入 `space-vanta-bundle` 变量
1. 在 Shopline 后台 → **应用 → 开发应用 → `Space Vanta Catalog`（或新建 Bundle 专用 App）→ API 权限**，在现有 `read_products` 基础上补充勾选 **`read_price_rules` + `write_price_rules`**（若需用 API 一键解锁元字段定义，可同时勾选 `write_products`），点击保存并更新令牌。
2. 在 Cloudflare **`space-vanta-bundle` → 设置 → 变量和机密** 确认以下配置：
   - Secret：`SHOPLINE_ACCESS_TOKEN`（填入含 `price_rules` 权限的 Admin Token）、`ADMIN_KEY`、`SHOPLINE_WEBHOOK_SECRET`（或 `SHOPLINE_APP_SECRET`）、`PRIV_TOKEN_SIGNING_SECRET`
   - Text 变量：`SHOPLINE_STORE_DOMAIN = space-206e.myshopline.com`、`SHOPLINE_API_VERSION = v20260901`、`AUTO_DISCOUNT_SYNC_ENABLED = true`（首次手动验收通过后开启每日自动对账）
   - **触发事件 → Cron Triggers**：添加 `15 4 * * *`（每日 04:15 UTC 自动巡检折扣池漂移，紧接在 Catalog 04:00 UTC 全量对账之后）。

### 第 3 步：上传新版预编译单文件 Worker
1. 在 `space-vanta-catalog` 点击 **编辑代码 (Edit code)**，上传替换包内 `space-vanta-catalog.worker.js`（`catalog-r002`）并点击 **部署 (Deploy)**。
2. 在 `space-vanta-bundle` 点击 **编辑代码 (Edit code)**，上传替换包内 `space-vanta-bundle.worker.js`（`bundle-r003`）并点击 **部署 (Deploy)**。

### 第 4 步：实机三连验收命令（先只读预演，确认无误再落库建码）

```bash
# 1) 定向诊断您测试过元字段的商品与分类（确认 metafieldDiag 读到元字段且翻转 checkoutReady=true）
curl -sS -X POST "https://space-vanta-catalog.huzetao.workers.dev/catalog/admin/sync-now" \
  -H "Authorization: Bearer <您的 ADMIN_KEY>" \
  -H "Content-Type: application/json" \
  -d '{"mode":"incremental","includeDiag":true}'

# 2) 只读预演自动建码（dryRun: true 零写入 Shopline，核对白名单商品数 entitledProductCount 与 4 档计划）
curl -sS -X POST "https://space-vanta-bundle.huzetao.workers.dev/bundle/admin/sync-discounts" \
  -H "Authorization: Bearer <您的 ADMIN_KEY>" \
  -H "Content-Type: application/json" \
  -d '{"dryRun":true}'

# 3) 正式在 Shopline 后台自动创建 4 档折扣码（SV-ROUTINE-5 / 8 / 10 / 10-PRIV）
curl -sS -X POST "https://space-vanta-bundle.huzetao.workers.dev/bundle/admin/sync-discounts" \
  -H "Authorization: Bearer <您的 ADMIN_KEY>" \
  -H "Content-Type: application/json" \
  -d '{"dryRun":false,"apply":true}'

# 4) 验证购买事件智能判档（模拟购物车任意 3/4/5+1/6 件组合）
curl -sS -X POST "https://space-vanta-bundle.huzetao.workers.dev/bundle/match-cart" \
  -H "Content-Type: application/json" \
  -d '{"market":"us","items":[{"sku":"<您已同步的SKU1>","quantity":1},{"sku":"<SKU2>","quantity":1},{"sku":"<SKU3>","quantity":1}]}'
```
