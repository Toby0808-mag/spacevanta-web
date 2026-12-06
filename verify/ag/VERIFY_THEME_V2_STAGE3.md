# VERIFY_THEME_V2_STAGE3 — Theme v2 Stage 3 真图植入、全生态闭环与 R47 双折扣解耦验真报告

- **分支**：`ag/theme-v2-stage3`（基于 `ag/theme-v2-stage2` `14649c3` 切出；基线 `origin/main` = `3898a60` / Stage 1 `L5@v02` 已冻结）
- **签发依据**：`SpaceVanta_Stage3_Launch_And_Codex_D1_Rule_Sync_Package.zip`（`SHA256: 41cc1542edd72c0b764f6da182c5d3100fbcf970e76a3bb31aaffc3ab82ab289`）
  - `STAGE3_ANTIGRAVITY_LAUNCH_ORDER.md`
  - `STAGE3_OPTIMAL_MEDIA_AND_RULES_SPEC.json`
  - `CODEX_D1_SCREENSHOT_DIAGNOSIS_AND_RULE_UPDATE.md`
- **执行方**：Antigravity（前端施工总方，仅写模板层与媒体配置层，与 Codex R47 / D1 / P3 并行推进）
- **复核状态**：待 Gemini 复核过闸（过闸即准备对接 Codex 最终生产链接与 P3 模型切入 Stage 4 全站实网总验；合入须用户批准）

---

## 1. 冻结地基红线与静态门禁（100% PASS）

| 检核项 | 目标 | 实测结果 | 状态 |
| :--- | :--- | :--- | :---: |
| 18 个 `L5@v02` 冻结地基文件 diff | 严格 `0` 字节改动 | `git diff origin/main HEAD -- <18 frozen files>` = **`0 bytes`** | PASS |
| CI 12 项闸门 (`STRICT_HEX=1`) | 全绿通过 | `STRICT_HEX=1 bash scripts/check_gates.sh origin/main HEAD ag/theme-v2-stage3` → **`OK: gates passed (ag)`** | PASS |
| 裸 Hex / `!important` / 纯白 `#FFFFFF` | 全部 `0` | `0` 裸 Hex、`0` `!important`，12 张真图 PNG 纯白像素全部 **`0 px`**（`.sv-real-photo` 4000K 暖纸融合） | PASS |
| 生产 Worker URL 与 `LOCK-Z0` | 暂不写死生产域名，Checkout 零侵入 | 保持端点可配置，`Cart -> /checkout` 原生直跳零侵入 | PASS |

---

## 2. Stage 3 四大核心交付项实机验真（Playwright Chromium 100% PASS）

### 2.1 全站 2048×2048 真图植入与 PDP 对比滑块优雅降级
- **真图媒体注册表**：新增 [`web/public/sv-copy/media-v3.json`](../../web/public/sv-copy/media-v3.json)，全站 8 大页面（Home / Scene / Bundle / PDP 4A / Collection / Privilege / MTO / Cart 4B）接入已上传的 **2048×2048 高清实拍主图**（含拉回的 `Oil Painting Insulated Coffee Tumbler – 480ml` 与 `Handmade Filled Chocolate Gift Box (16 pieces)`、`100% Dark Chocolate` 等）。
- **零破图与零纯白**：实机检测全部可见 `<img>` 均为 `complete === true && naturalWidth > 0`（`broken: []`），12 张双端截图纯白像素均为 **`0 px`**，彻底告别白模/线框感。
- **PDP 4A 优雅降级**：当单品尚未提供 `packaging_compare`（`original_url` / `over_label_url`）时，`[data-sv-pdp-compare-wrap]` 自动 `hidden: true`（`compareHiddenWhenAbsent: true`），无缝展示多图实拍序列（`seqVisible: true`，3 枚实拍缩略图可切换）；上传对比图或携带 `?has_compare=true` 时自动点亮对比滑块。

### 2.2 R47 最新字段对接（`sv-tpl-runtime.js` `v1.8.0`）
- **`POST /quote` R47 契约**：`buildR46QuotePayload()` 补齐 **`combine: true`** 与 **`itemQuantities: [{ product_id, quantity }]`**（实测 `r47_post_quote_combine_and_itemQuantities: true`）。
- **`bundleSeaPerk.applied` 优先解析**：向下兼容 `bundle_sea_promo.active`，Cart 实测动态展示 `"R47 Bundle Sea Perk: -$5.00 applied to sea-eligible box items"`（`seaPerkVisible: true`）。
- **`notices.carrierRestrictionResolution` 只读保障**：在 Cart 与 PDP 动态渲染三态保障文案（海转空补差 / 空转海退差 / 不可运全退，`carrierResVisible: true`），无字段或超时时静默隐藏。

### 2.3 商品/货运双折扣解耦 + Bundle 3D 展示边界锁定
- **Scene 4 大样板间（新增 `Cocoa Moment`）**：含 `Handmade Filled Chocolate Gift Box (16 pieces)`（`16075695105851478577721170`）、`100% Dark Chocolate`（`16077872741237729594831170`）与 `Oil Painting Insulated Coffee Tumbler – 480ml`（`16077903942110866329511170`），一键带去重真实 `product_id` 跳转 Bundle。
- **双折扣解耦实测**：在 Bundle 与 Cart 混装上述 3 件时，`SVTemplateRuntime.evaluateDualDiscount()` 精确算出：
  - `productEligibleCount: 3` → 解锁 **5% 商品折扣**（`productDiscountPct: 5`）；
  - `freightEligibleCount: 1`（仅 Tumbler 计入海运合发）与 `airOnlyCount: 2`（两款 Pool 5 巧克力标注 `Air Only` 独立空运不计入海运抵扣），双端均展示清晰的解耦提示（`dualVisible: true`、`dualNoteVisible: true`）。
- **锁定 3D 边界**：Bundle 独立页显式标注 `data-sv-bundle-3d-policy="lightweight-card-mproto-only"`，仅沿用轻量包装卡/M-Proto 底座 + 2048×2048 实拍贴图，绝不为 Bundle Pool 商品批量建独立 M-P 3D 主模型；独立 M-P 3D 主模型聚焦 Scene 主推与 MTO 工艺台。

### 2.4 全站生态闭环双端 E2E 与 12 张真图截图清单

目录：`verify/ag/screenshots/theme-v2-stage3/`

| # | 文件名 | 视口与验证态 | 纯白像素 |
| :-: | :--- | :--- | :-: |
| 01 | `01_home_desktop_real_photo.png` | 1440×900 Home 2048×2048 油画保温杯生活首屏 | `0 px` |
| 02 | `02_scene_cocoa_moment_desktop.png` | 1440×900 Scene `Cocoa Moment`（16 粒装手工巧克力实拍 + `Air Only`） | `0 px` |
| 03 | `03_bundle_dual_discount_desktop.png` | 1440×900 Bundle 混装 Tumbler + Pool 5 巧克力双折扣解耦态 | `0 px` |
| 04 | `04_cart_r47_dual_discount_desktop.png` | 1440×900 Cart 4B（R47 `bundleSeaPerk` + `carrierRestrictionResolution` + 实拍缩略图 + 0% 3D/金属） | `0 px` |
| 05 | `05_pdp_real_gallery_desktop.png` | 1440×900 PDP 4A 实拍多图序列 + 优雅隐藏空白滑块 + 承运商保障 | `0 px` |
| 06 | `06_collection_real_photos_desktop.png` | 1440×900 Collection 6 款 2048×2048 真图纯净 2D 货盘 | `0 px` |
| 07 | `07_privilege_real_photos_desktop.png` | 1440×900 Privilege 真图首屏与 `$0` 试吃墙 | `0 px` |
| 08 | `08_mto_real_photo_desktop.png` | 1440×900 MTO 40 档手摇磨豆机实拍工艺台 | `0 px` |
| 09 | `09_home_mobile_375_real.png` | 375×812 Home 移动端真图（0px 溢出） | `0 px` |
| 10 | `10_scene_mobile_375_real.png` | 375×812 Scene 移动端真图（0px 溢出） | `0 px` |
| 11 | `11_pdp_mobile_375_real.png` | 375×812 PDP 移动端真图多图序列（0px 溢出） | `0 px` |
| 12 | `12_cart_mobile_375_real.png` | 375×812 Cart 4B 移动端真图零动效核价（0px 溢出） | `0 px` |
