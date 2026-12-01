GOAL: 完成 Bundle `L3r2-A` 打回清理与 `L3r2-B` & `V1/P1/P2` 立项申请、修复全站软特效 `sv-seam-field` 实机挂载可见性、清理残留/未通过文件，并将除 `L3r2-A` Bundle 模型外的全部已验证模版纳入 `/pre-publish/` 且带 `NOTIFY`（非最终初始发布版本）标识同步合入 `main`。

PROGRESS:
- [已完成 · Bundle `L3r2-A` 打回回滚与 `L3r2-B` 立项及 `V1/P1/P2` 申请]
  - 回滚清理本地 `L3r2-A` 未通过资产（`Child_Tray/lod*/MODEL_MANIFEST.json`、`SV_CHILD_COLD_P2/*.webp`），移除首页 Bundle 沉睡区 `cold-p2-01.png` 注入（保持纯净建筑级 6 格 SVG 蓝图，`0 WebGL`），在 `links/LINKS.md` 与 `deferred/def-bundle-b-l3r2-01/PROPOSAL.md` 标明 `DEFERRED`（`NOTIFY`）。
  - 提交并双端同步（GitHub + Drive `requests/`）：`requests/PROJECT/bundle-B-L3r2-v01.request.md`（附可视化估价单 `delivery/ag-global-resources-v01/bundle-B-L3r2-v01.estimate.html`）、`requests/V1/bundle-B-L3r2-v1.request.md`、`requests/P1/bundle-B-L3r2-p1.request.md`、`requests/P2/bundle-B-L3r2-p2.request.md`。
- [已完成 · SoftFX 1.0 `sv-seam-field` 实机未见根因修复与验证]
  - 根因：`web/sections/` 原先 0 个节点携带 `data-sv-seam` 属性，且部分宿主 `overflow: hidden` 裁切 `::after` 棱角。
  - 修复：在全站 12 处结构边界（`global-header`、`hero-bridge` 根边界与 Band B/C、`home-core-showcase`、`sv-catalog-shelf`、`sv-seasonal-capsule`、`sv-privilege-faq`、`sv-global-footer`、`sv-global-pdp`、`sv-global-collection`、`sv-global-cart`、`bundle-mother`、`bundle-statement`）接入 `data-sv-seam`，修正 `sv-seam-field.css`（`bottom: 0`、`z-index: 3`、光学基线与滚动棘轮可见度）与 `sv-seam-field.js`（`MutationObserver` 兼容 Shopline 编辑器动态重绘）；Playwright 验证 `TIDAL_GLIDE` / `BEVEL_DWELL` / `WHEEL_DETENT` / `CHECKOUT_ZERO_INJECTION` 全部 PASS。
- [已完成 · 协议级残留清理与 `/pre-publish/` + `main` 合入（`NOTIFY`）]
  - 清理 `web/sections/` 9 处冗余重复 `.css/.js`、8 个旧骨架模板、全仓库 `0` 处 `{{!--` 注释、已作废申请（`bundle-child-u1-rerun-v01`、`scene-matcha-rerun-v01`）及 Drive 旧测试包。
  - 更新 `pre-publish/STATUS_MATRIX.md`、`pre-publish/NOTIFY_PRE_INITIAL_RELEASE.md`、`pre-publish/NEXT_BATCH_RUNBOOK.md`，注明 `NOTIFY · STAGED_PRE_INITIAL_RELEASE`（非最终初始发布版本），打包 `spacevanta-treat5-live-v16-notify.zip` 上传 Drive 并合入 `main`。

CONSTRAINTS:
- 严格遵循 `AGENTS.md`、`docs/protocols/00_总协议_v3.0.md`、`contracts/GLOBAL_LAYER_CONTRACT.md`、`15_配额纪律协议_v5.0.md`、`16_上下文接力协议_v1.0.md`。
- 未获用户签署「批准立项」及 Gemini 复核前，绝不偷跑 `Bundle L3r2-B` 或 `V1/P1/P2` 构建。
- 不碰 Checkout 源码/布局；品牌词锁 `translate="no" class="notranslate"`；零裸 hex；`Matcha Nut Crisps` 永久取消。

BRANCH_OR_PATH:
- 主线与分支：`main`（已带 `NOTIFY` 合入）& `ag/global-resources-v01`
- 预发布中心：`pre-publish/STATUS_MATRIX.md`、`pre-publish/NOTIFY_PRE_INITIAL_RELEASE.md`
- 立项与申请：`requests/PROJECT/bundle-B-L3r2-v01.request.md`、`requests/{V1,P1,P2}/bundle-B-L3r2-{v1,p1,p2}.request.md`
- 锚点路径：`handoff/ag/global-resources-v01/ANCHOR.md`

NEXT:
1. 等待用户对 `bundle-B-L3r2-v01.request.md` 签署「批准立项」及 Gemini 对 `V1/P1/P2` 复核 + 用户批准。
2. 获批后执行 `Bundle L3r2-B` 单层零穿模 GLB 与 4100K 正交 Cold P2 2D 映射构建，上传 R2 并收口剩余 `DEFERRED` 路由后解除 `NOTIFY` 转正式初始发布版。

UPDATED: 2026-12-01 17:22
