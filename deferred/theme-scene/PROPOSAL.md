# DEFERRED PROPOSAL · `theme-scene`（Scene 页面调用端延后接入提案）

- **DEFER_ID：** `theme-scene`
- **关联链接：** `links/LINKS.md` → `LINK|theme-scene-caller|page|-|DEFERRED|theme-scene|...`
- **关联手稿：** `L5_scene_products_v02_手册.md`（`L5@v02` · 方案 A）
- **当前状态：** `DEFERRED`（仅登记与提案，未获 `DEFERRED_APPROVAL.md` 批准前严禁在 `deferred/theme-scene/` 或 `web/sections/scene*/` 施工）

## 一、延后理由（遵循协议 12 §4 & §5）

1. 按《模型资产与全局驱动层协议 v1.0》（12 §4）与用户批准的 `L5@v02` 方案 A 裁决，本事项只交付 3 款商品 `.glb` 模型资产包（配 `MODEL_MANIFEST.json` 与三层技术闸 A/B/C）及全局驱动层 `web/public/sv-driver/`，**不做 Scene 页面模版/区块**。
2. 宿主调用端 `theme/scene/`（`/pages/product-collection-scene-showcase` 页面布局、2D 伴随系群暖纸卡与 4 幕品牌叙事 DOM 卡片）尚未正式立项开放。

## 二、后续开放与接入计划

- 待 `theme/scene/` 专项模版完成立项与 L5 签发（或用户签发 `deferred/theme-scene/DEFERRED_APPROVAL.md`）后：
  1. 在 `theme/scene/` 中通过 `window.SVDriver.mountProduct()` 与 `https://assets.spacevanta.com/m/scene-products/`（读取主题设置 `sv_models_base` + `MODEL_MANIFEST.json`）挂载 `prod_scene_tumbler_v01`、`prod_scene_choco_v01`（及后续 Batch 3 模型）；
  2. 通过普通 `ag/*` 分支将 `links/LINKS.md` 中 `theme-scene-caller` 状态更新为 `LINKED`。
