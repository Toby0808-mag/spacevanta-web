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
- [已完成 · 全站 Shopline OS 3.0 静态门禁排雷]
  - 自动捕获并修复 18 处 Sline 实机编译红线（`sv-tagcard.html` 11 处单引号、`sv-global-cart/collection/pdp.html` 6 处单引号、`sv-guide-article-main.html` 1 处 `{{else}}`、`sv-guide-routine-embed.html` 1 处单引号）。
  - 全仓 51 个 SpaceVanta HTML `0` Sline 错误、32 个模版 `0` 缺失区块、65 个 JS `0` 语法错误、`0` 裸 hex。

CONSTRAINTS:
- 严格遵循 `AGENTS.md`、`docs/protocols/00_总协议_v3.0.md`、`contracts/GLOBAL_LAYER_CONTRACT.md`。
- 不碰 `workers/`（PR #68/#69/#70 另行审批）与 Checkout；不擅自合入 `main`。

BRANCH_OR_PATH:
- 分支：`ag/global-resources-v01`（基于 `origin/main` `ad0c26b` 整合 14 条分支，待用户指令）
- 最新 Drive 主题包：`spacevanta-theme-v1-2-1.zip`（ID: `1web83H9sgpGEePHOl8mfX5ZpRTe70iKe`，Parent: `0AGu6DP2umvJSUk9PVA`）

NEXT:
1. 等待用户对整合后的 `spacevanta-theme-v1-2-1.zip` 做实机验收或下一步跑测/合入指令。

UPDATED: 2026-12-02 14:56
