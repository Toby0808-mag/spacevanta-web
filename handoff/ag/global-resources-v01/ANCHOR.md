GOAL: 全量拉取并整合最新跑测更新的 **P0（Track 1–4 B-gen `L5@v02`）**、**Batch 1/2/3（11 个独立页面模版）** 以及 **模型 Bundle（`L3r2-B L5@v02`）& MTO（`L3r2-A L5@v02.1`）** 至统一 `web/` 主题包，修复全部 Shopline OS 3.0 Sline 语法红线并打包 `spacevanta-theme-v1-2-1.zip` 同步 Drive 与 GitHub。

PROGRESS:
- [已完成 · 同步 `origin/main`（`ad0c26b`）内置交付]
  - **Bundle `L3r2-B L5@v02 + PATCH-v02.1`**（PR #61 + #64 `L4_RESULT: PASS`）：39 GLB、`CatalogFeedAdapter`、`SFX-3`、`Spatial Atelier`、`bundle-mproto-cold`。
  - **MTO `L3r2-A L5@v02.1`**（PR #60 + #65 `L4_RESULT: PASS`）：`sv-mto-studio`、`sv-model/mto.js`、7 张 `SV_MTO_COLD_*_v02.webp`、与 Bundle 共享驱动层 100% 并流。
  - **P0 Track 1**（PR #63）：`sv-dna-global-kit` B-gen `L5@v02`（`tokens 0.1.1`、`SV-TagCard`、D-01 header/footer、C2 switches）。
- [已完成 · 拉取并整合 14 条未合入 `ag/` 分支（63 个非 i18n 文件 + 9 个 i18n JSON 无损深度合并）]
  - **P0 Track 2–4**：`ag/global-cart-b-v02`、`ag/global-collection-b-v02`、`ag/global-pdp-b-v02`。
  - **Batch 1（4 模版）**：`ag/theme-scene-hub-v01`（`page.routines.json`）、`ag/theme-scene-detail-v01`（`page.routine-detail.json`）、`ag/theme-bundle-workspace-v01`（`page.bundles.json`）、`ag/theme-mto-v01`（`page.mto.json`）。
  - **Batch 2（4 模版）**：`ag/theme-lab-reports-v01`、`ag/theme-legal-disclosure-v01`、`ag/theme-ddp-guarantee-v01`、`ag/theme-contact-support-v01`。
  - **Batch 3（3 模版）**：`ag/theme-about-ecosystem-v01`、`ag/theme-mechanism-hub-v01`、`ag/theme-guide-article-v01`（`article.guide.json`）。
- [已完成 · Shopline OS 3.0 Sline 标签/过滤器白名单全量排雷（暂不打 `v1-2-2`）]
  - 修复实机报错 `sv-guide-article-main.html:L44` `{{#unless article.title}}...{{/unless}}` -> `{{#if !(article.title)}}...{{/if}}`，同步将 L57 `| img_url("1280x720")` 改为 Sline 合法的 `| image_url(width = 1280)`。
  - 按 Treat5 官方 Sline 标签白名单前瞻性拦截并修复 `sv-global-cart.html` / `sv-global-collection.html` / `sv-global-pdp.html` 中 3 处非法 `{{#script ... /}}` -> `<script src="{{ ... }}" defer></script>`。
  - 已沉淀至 `contracts/GLOBAL_LAYER_CONTRACT.md` §4 与 `LEARNING_LOG.md`（`T0029`）；全站 51 个 SpaceVanta HTML 标签/过滤器/配对 100% 通过白名单模拟编译校验。

- [已完成 · 拉取 Wave 1A/1B/1C 3D 商品模型 + 补全后的 Catalog/Bundle Worker（2026-12-03）]
  - **Wave 1A + 1C**（`ag/mproto-wave1C-v01`，包含全部 Wave 1A）：5+1 动态基底（新增 `SV_MPROTO_BASE_tasting_sachet.glb`）、12 款 C-02/hero_3d 器物 GLB、13 张 Cold P2 WebP、`CatalogFeedAdapter` + `catalog-bundle-seed.v1.json` + `sv-glb-stage.bundle.js` + `sv-driver-hub.js` + `sv-routine-draft.js`。
  - **Wave 1B（含 Tumbler V1 A/B 融合 L5@v02 终版 + Choco r3 Hero）**（`ag/hero-r3-wave1B-tumbler-v1`）：Tumbler & Choco `lod0..2` GLB、`sv-fx-model.js v1.3.0` + SFX-3 Presets/Profiles + 2 张 S0 Cold 海报。
  - **补全后的商品池 & Bundle Worker**（`ag/bundle-discount-autosync-v01`，包含全部 `workers-catalog-bundle-v02`）：`workers/catalog`（v01 SSOT + `r002` rolling metafields + D1 migrations 0001..0003）、`workers/bundle`（v02 三态引擎 + `r003` D1 自动折扣 & 智能购物车匹配 + D1 migrations 0001..0003）、`contracts/ENDPOINTS.md`、`sv-dna-body.html` + `sv-core.js` 接入 `sv_endpoint_catalog`、`theme.config/schema.json` + 8 个 `i18n/*.schema.json` 无损深度合并。
  - **R2 上传包已拉出上传 Drive**：`r2-upload-products-wave1ABC.zip`（ID: `1oqTsPmESKOc30Lh8WS6q1kcJiOLGXtKd`，55 文件：30 GLB 含 Wave 1B 双路径镜像 + 4 Manifest + 21 Cold WebP）。

- [已完成 · `product/px-0x/` 去重校准 + Privilege 独立页拉齐 + 全站沙盒真实数据跑测（2026-12-03）]
  - **R2 零重叠最终三分包校准**：核对出 6 款 `product/px-0x`（`p2-09 / p4-04 / p4-06 / p5-02r / p5-04 / p5-08`）与 5 个 `mproto-base` 在 Wave 1A 已升级；产出 **`r2-upload-product-px-final.zip`**（52 文件 / 48 GLB，含 24 留存 + 6 Wave 1A 升级 + 6 Wave 1C 新增 + 12 Wave 1B 双路径镜像）并将原 Bundle 包清洗为纯 `assets/bundle/` 的 **`r2-upload-bundle-tray-L5v02.zip`**（39 文件 / 10 GLB，含 Wave 1A 6 基底），与 **`r2-upload-mto-L5v02.zip`** 三包数学验证零路径重叠。
  - **Privilege 独立页 + 3-Worker 对齐**：拉取 `ag/theme-privilege-pass-v01`（`page.privilege.json`、`sv-privilege-pass.{html,css,js}`）与 `ag/workers-3w-privilege-align-v03`（`catalog-r002` × `bundle-r004` × `promotion-r003`）；拦截修复 `sv-privilege-pass.html` 中 16 处 Sline 报错（15 处单引号 + 1 处 `{{else}}`）；Header/Footer/SoftFX 全部接通 `/pages/privilege`。
  - **沙盒真实数据跑测 PASS**：`catalog_unit` 9/9 PASS、3 套 Worker JS 0 语法错、52 个 SpaceVanta HTML Treat5 Sline 白名单 0 错；Playwright 实测 Desktop US（45 SKU、Member Privilege、SoftFX `pdp_collection`、0KB 首屏 3D）与 Mobile CA 375px（0 横滚、16 非食品 SKU、0 食品泄漏、0 console/page error）全部 100% PASS。

CONSTRAINTS:
- 严格遵循 `AGENTS.md`、`docs/protocols/00_总协议_v3.0.md`、`contracts/GLOBAL_LAYER_CONTRACT.md`。
- 不碰 Checkout；**待 `spacevanta-theme-v1-2-2.zip` Shopline OS 3.0 实机上传通过后再合入 `main`**。

BRANCH_OR_PATH:
- 分支：`ag/global-resources-v01`（已全量拉齐 P0 + Batch 1/2/3 + Privilege + Bundle/MTO L5@v02 + Wave 1A/1B/1C + 3-Worker v03，待实机通过后合入 `main`）
- Drive 主题包：**`spacevanta-theme-v1-2-2.zip`**（ID: `1web83H9sgpGEePHOl8mfX5ZpRTe70iKe`，4.4 MB / 1,131 文件）
- Drive 零重叠 R2 三分包：
  1. `r2-upload-product-px-final.zip`（`1oqTsPmESKOc30Lh8WS6q1kcJiOLGXtKd`，52 文件 / 48 GLB，纯 `product/`）
  2. `r2-upload-bundle-tray-L5v02.zip`（`17jAn8QBfEBq8RTPLHRQwFgrBrISVkdHH`，39 文件 / 10 GLB，纯 `assets/bundle/`）
  3. `r2-upload-mto-L5v02.zip`（`1k4vHs7gJpuib-CWXj90HPqCft-NzWjK7`，32 文件 / 23 GLB，纯 `assets/mto/` + `product/mto/`）
- Drive Worker 部署包：`cloudflare_3workers_privilege_deploy_pack.zip`（`1TZ3RfVOGD3iKxj2gBZ_EDSfnvr35TlA0`，60.6 KB）

NEXT:
1. 等待用户完成 `spacevanta-theme-v1-2-2.zip` Shopline OS 3.0 实机上传验证反馈，通过后执行合入 `main`。

UPDATED: 2026-12-03 04:01
