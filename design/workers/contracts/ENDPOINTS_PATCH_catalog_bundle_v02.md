# 前后端公共端点契约与连接登记增量对齐单（`contracts/ENDPOINTS.md` & `links/LINKS.md` · v02）

本文件定义 `workers/catalog` 正式启用与 `workers/bundle` 三态机制校准后的权威公共契约增量，供施工方在获得 `BACKEND` 与 `DEFERRED_APPROVAL` 批准后同步写入 `contracts/ENDPOINTS.md` 与 `links/LINKS.md`。

---

## 一、 `contracts/ENDPOINTS.md` 新增与校准章节

### 1. Service: `catalog`（商品池与场景集合 SSOT Worker）
- **主题端点配置键**：`sv_endpoint_catalog`（上线后注入 `window.SpaceVantaConfig.endpoints.catalog`，`CatalogFeedAdapter` 自动由 `adapter_seed_v1` 切流为 `worker_catalog_live`）
- **公开只读端点（CORS 放行商店域，SWR 缓存友好，支持 `?sv_kv=off` 与 `?sv_season=off`）**：
  - `GET /catalog/bundle-pool?market={market}&season={auto|off}`
    - 返回符合 `schema.v1.json` 的 `{ schemaVersion: "1.0.0", sourceMode: "worker_catalog_live", market, currency, pools: [...], items: [...] }`。
  - `GET /catalog/scenes?market={market}&season={auto|off}`
    - 返回场景集合元数据列表。
  - `GET /catalog/scenes/{slug}?market={market}&season={auto|off}`
    - 返回单场景槽位 SKU 清单与 `cornerMto` 挂载配置。
  - `GET /catalog/mto-slots?market={market}&slot1={sku}&slot2={sku}&slot3={sku}&slot4={sku}`
    - 返回 MTO `1+4` 舞台三级动态槽位解析结果（含美区反倾销路由与 `SV_MTO_PROXY_PEDESTAL` 兜底标记）。
  - `GET /catalog/lab-reports?sku={skuId}&pool={poolId}`
    - 返回实验室质检编号、标准标签、PDF 摘要 URL 与原袋/东莞仓覆标双图键。
- **管理与同步端点（非公开浏览器调用）**：
  - `POST /catalog/webhook/shopline`（Header: `X-Shopline-Hmac-Sha256`）
  - `POST /catalog/admin/sync-now`（Header: `Authorization: Bearer <ADMIN_SYNC_TOKEN>`）
- **内部 Service Binding 专用端点（公网请求直接返回 `403 Forbidden`）**：
  - `POST /internal/resolve-skus`
  - `GET /internal/resolve-scene/{slug}`

---

### 2. Service: `bundle`（统一 Scene 独立 / Scene×Bundle 交融 / Bundle 独立机制引擎）
- **主题端点配置键**：`sv_endpoint_bundle`（现网已开放 `https://space-vanta-bundle.huzetao.workers.dev`）
- **正式三态核心端点**：
  - `GET /bundle/scenes?market={market}&season={auto|off}` -> `scene_standalone` 枢纽列表与自愈报价。
  - `GET /bundle/scenes/{slug}?market={market}&season={auto|off}` -> 单场景整套报价 + `individualPieces`（`T0` 0% 拆买表）+ `scene_hybrid` 槽位与第 6 格试吃席位。
  - `POST /bundle/evaluate`
    - 请求字段：`{ market, mode: "scene_standalone"|"scene_hybrid"|"bundle_standalone", anchorPool?, sceneSlug?, bays: [{bayIndex:1..6, skuId, engravingText?}], claimPrivilegeTasting?: boolean, dietFilters?: string[], customerToken?: string }`
    - 响应核心结构：
      - `tier`: `{ currentCode, discountPct: 0|5|8|10, autoDiscountTag: "SV-ROUTINE-5"|"SV-ROUTINE-8"|"SV-ROUTINE-10"|"SV-ROUTINE-10-PRIV"|null, progressHint }`
      - `pricing`: `{ preDiscountSubtotalCents, discountAmountCents, finalBundleTotalCents, formattedPreDiscount, formattedFinalTotal, formattedSaving }`
      - `bay6Privilege`: `{ status: "PREVIEW_GUEST"|"CLAIMABLE_MEMBER"|"CLAIMED_ACTIVE"|"EXHAUSTED_OR_PAID_6TH", onlyPreview: boolean, claimable: boolean, remainingCredits: 0..3, totalGranted: 3, maxPerBundle: 1, tastingItem: {...}|null, registerAction: {...}|null, upgradePreviewT3B: {...}|null }`
      - `rules`: `{ minSkus: 3, maxQty: 6, maxPerSku: 2, crossPoolLimit: 2, crossPoolUsed, crossPoolRemaining, dietConflicts: [{bayIndex, skuId, reason, suggestedSwapSku}] }`
      - `shippingContext`: `{ seaFreeQualified, airFreeQualified, usAirFreeGapFormatted: string|null, oneParcelNote, ukCustomsOver135Warning: string|null }`
      - `mixedMto`: `{ active: boolean, expressSkus: string[], defaultPreference: "ship_together", bypassDirect: boolean }`
      - `cartPlan`: `{ checkoutReady: boolean, unmappedSkus: string[], idempotencyKey: string, lines: [...] }`
- **向下兼容只读端点（保留不断链）**：
  - `GET /bundle/pool`、`GET /bundle/featured`、`GET /bundle/offer`、`GET /bundle/set`、`GET /health`。

---

## 二、 `links/LINKS.md` 状态切换规范

1. **开发沙盒期（`workers/catalog` 未部署至线上前）**：保持主干 `catalog` 相关条目为 `DEFERRED`；
2. **线上部署验通 `200 OK` 后（经用户批准）**：在普通/后端交付分支中将以下条目由 `DEFERRED` 切换为 `LINKED` 并过 `scripts/links_check.py`：
   - `LINK|catalog|worker|https://space-vanta-catalog.huzetao.workers.dev|LINKED|-|商品池与场景集合 SSOT Worker（Shopline 元字段自动抓获 + D1 真源）；对应主题设置 sv_endpoint_catalog`
   - 同步更新 `hcs-wk-catalog`、`shelf-wk-catalog`、`fusion-wk-catalog`、`mto-A-wk-catalog` 指向 `catalog`（`LINKED`），并移除已完成的 `bundle-wk-ext-fields` 挂起项。
