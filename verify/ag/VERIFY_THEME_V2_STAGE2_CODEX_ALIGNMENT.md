# VERIFY_THEME_V2_STAGE2_CODEX_ALIGNMENT — Codex R46 / 后端与 P3 模型模板层 6 项协议预适配验真

- **分支**：`ag/theme-v2-stage2`（PR `#132`，基线 `origin/main` = `3898a60` / Stage 1 `L5@v02` 已合入并冻结）
- **签发依据**：`SpaceVanta_Stage2_Slice2_Review_And_Codex_Sync_To_AG.zip`（`SHA256: 50ac9d1c3fa91c077af5bcfe6ee454ffd19652d1d694e5c6d19ac5b2434b7498`）
  - `review/gemini/theme-v2-stage2/R2_SLICE2.md`（`PASS · STAGE2_ALL_8_PAGES_COMPLETE`）
  - `AG_SYNC_BRIEF_STAGE2_PASS_AND_CODEX_ALIGNMENT.md`
  - `CODEX_BACKEND_AND_P3_SYNC_FOR_ANTIGRAVITY.json`
- **生产 Worker URL 状态**：按指令保持为空/不注入生产域名，待 Codex 收口 B-01～B-04 阻断并上线后零返工填 URL 切流。
- **18 个 `L5@v02` 冻结地基文件**：`git diff origin/main HEAD -- <18 frozen files>` = **`0 bytes`**。

---

## 六项模板层协议预适配实机验真（Playwright Chromium 100% PASS）

| # | 适配项 | 落地位置（仅模板层） | 实机验真结果 | 状态 |
| :-: | :--- | :--- | :--- | :-: |
| **1** | **Shipping R46 `POST /quote` + `/product-shipping-guidance`** | `sv-tpl-runtime.js` (`v1.7.0`), `sv-tpl-pdp.js` | `buildR46QuotePayload()` 构造嵌套 `{ country, currency, groups: { regular, special, onDemand }, markers }` 并自动兼容 `POST /quote` 与 `/v2/shipping/quote` 回退（保留 300ms 防抖与 15s 缓存）；`GET /product-shipping-guidance` 实测驱动 PDP 动态刷新为 `Air Only`。 | PASS |
| **2** | **Cart 4B 接入 5 个零价结账 Marker ID** | `sv-page-cart-v2.html`, `sv-tpl-cart.js`, `sv-tpl-cart.css` | 完整预埋 5 枚零价 Marker ID：`regAir` (`16077757929307287092261170`)、`mtoAir` (`16077757944442684737921170`)、`combine` (`16077757954209037718031170`)、`hd` (`16077757961400088037741170`)、`matson` (`16077757970738622012191170`)；勾选联动实时同步至 `window.__svCartActiveMarkerIds` 与 `POST /quote`，不干扰可见商品件数与 Z1 零动效；US 海运选项在 UK/CA 自动隐藏。 | PASS |
| **3** | **扩展第 4 类履约标签 `Air Only`** | `sv-tpl-wave.css`, `sv-tpl-cart.css`, `sv-tpl-runtime.js` | 保持冻结 `web/components/sv-fulfillment-tag.html` 0 改动；在 `@layer sv.template` 扩展 `.sv-fulfillment-tag--air-only` 与 `renderFulfillmentBadge('air_only')`（tooltip: `"Ships independently by Air DDP"`），Cart 与 PDP 实测渲染通过。 | PASS |
| **4** | **Bundle 合并海运抵扣动态槽位** | `sv-page-bundle-v2.html`, `sv-page-cart-v2.html`, `sv-tpl-runtime.js` | 预留 `[data-sv-shipping-dynamic="bundle-sea-promo"]`，严禁硬编码门槛金额或折扣率；实测 Worker 未激活时 `hidden === true`，仅当返回 `bundle_sea_promo.active === true` 时展示动态抵扣文案。 | PASS |
| **5** | **对齐 Catalog / Bundle / Promotion / MTO-Status 真实路由 + R2 P3 键解析** | `sv-tpl-runtime.js` | 全部 12 项真实路由适配器实测 `ok: true`：`/catalog/bundle-pool`、`/catalog/scenes`、`/catalog/scenes/{slug}`、`/catalog/mto-slots`、`/catalog/lab-reports`、`POST /bundle/evaluate`（三态）、`/privilege/hub`、`POST /privilege/preselect`、`POST /privilege/freight-eval`、`/api/mto/:reqId`（及 `/revise`、`/approve`）；`resolveR2ModelUrl()` 同时兼容桶根 `assets/*` 与 `sv-model/*` 前缀及 KTX2/SHA256 元数据。 | PASS |
| **6** | **Cart UK 币种同步微修** | `sv-tpl-runtime.js`, `sv-tpl-cart.js`, `sv-page-cart-v2.html` | 切至 `en-gb` 后顶栏自动同步为 `UK · GBP`（无需改动冻结 `sv-shell-header.html`），独立履约组 Bespoke 项动态输出 `£0.00 Pre-Auth`，Privilege 试吃区输出 `£0.00`；更新后 `14_cart_desktop_uk_135_ruler_1440x900.png` 纯白像素 = `0 px`。 | PASS |
