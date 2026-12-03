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

CONSTRAINTS:
- 严格遵循 `AGENTS.md`、`docs/protocols/00_总协议_v3.0.md`、`contracts/GLOBAL_LAYER_CONTRACT.md`。
- 不碰 `workers/`（PR #68/#69/#70 另行审批）与 Checkout；不擅自合入 `main`；**本轮暂不打包 `v1-2-2`，保留 Drive 上现有 `spacevanta-theme-v1-2-1.zip` 不动**。

BRANCH_OR_PATH:
- 分支：`ag/global-resources-v01`（已含全局层去重 + Sline 白名单修复，暂停待命）
- 当前 Drive 主题包：`spacevanta-theme-v1-2-1.zip`（暂未升 `v1-2-2`），R2 独立上传包：`r2-upload-bundle-L5v02.zip`（`17jAn8QBfEBq8RTPLHRQwFgrBrISVkdHH`）& `r2-upload-mto-L5v02.zip`（`1k4vHs7gJpuib-CWXj90HPqCft-NzWjK7`）

NEXT:
1. 暂停等待其他模版与模型交付到位后，统一拉齐再打包 `spacevanta-theme-v1-2-2.zip`。

UPDATED: 2026-12-02 18:18
