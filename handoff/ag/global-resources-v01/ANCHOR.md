GOAL: 完成全局资源整合分支 `ag/global-resources-v01` 的 Shopline OS 3.0 实机编译通过（v13）、R2 模型与 `MODEL_MANIFEST.json` 路径对齐（Bundle + MTO），并接入 SoftFX 1.0 `sv-seam-field` 全局软特效进实机跑测。

PROGRESS:
- [已完成] 对齐更新后协议（含 15 配额纪律 v5.0、16 上下文接力 v1.0），合入 `origin/main`（`a2e6d45`）。
- [已完成] 拉入 `sv-global-pdp`（PR #29）、`sv-global-cart`（PR #41）、`sv-global-collection`（PR #42）；拉入重跑模型 MTO V1-C（PR #37）、Bundle L5@v03（PR #39）、Tumbler VP-R2 `MISSWISS`（PR #40）；移除已取消的 `Matcha Nut Crisps`。
- [已完成] 修复 v11 实机编译 5 处 Sline 空 `if` 分支（`sv-global-cart/collection/pdp`），补录 Sline 红线至 `contracts/GLOBAL_LAYER_CONTRACT.md` §四与 `learning/antigravity/LEARNING_LOG.md`（B006–B008 / T0015）。
- [已完成 · v13-1] 修复 v12 实机编译报错 `web/sections/sv-global-cart/sv-global-cart.html:93`（`limit:4` → `{{#if forloop.index > 4}}{{#break/}}{{/if}}`），全量扫描 `web/**/*.html` 所有 `{{#for` 标签确认 0 处非法修饰符；补录 `B009` 至 `LEARNING_LOG.md` 与 `GLOBAL_LAYER_CONTRACT.md` §四。
- [已完成 · v13-2] `curl -I` 复检 R2 并同步 `sv-driver-hub.js`（v1.2.0）与 `MtoGlobalDriver.js`：
  - MTO：`assets/mto/MODEL_MANIFEST.json`（200）、`SV_MOTHER_MTO_v01.glb`（200）、`SV_MP_MTO_STAGE_V1C_v01[_lod1|_lod2].glb`（200）、`product/mto/SV_MTO_PROD_01..04_v01[_lod1|_lod2].glb`（200）；去除自定义域多余 `sv-model/` 桶名前缀。
  - Bundle：`assets/bundle/Bundle_MOTHER.glb`（200）、`assets/bundle/child/lod0/Child_Tray.glb`（200）、`child/lod1/Child_Tray_lod1.glb`（200）、`child/lod2/Child_Tray_lod2.glb`（200）；冷态 fallback 优先走 Shopline CDN `bundle-child-cold/cold-p2-01.png`；同步移除 `sv-driver-hub.js` 残留的 `sku_matcha_nut_crisps`。
  - 注：根路径 `/MODEL_MANIFEST.json` 与 `assets/bundle/MODEL_MANIFEST.json` 当前仍返回 404（仅 `assets/mto/MODEL_MANIFEST.json` 为 200），已提醒用户按需补传。
- [已完成 · v13-3] 拉入 SoftFX 1.0 全局驱动 `sv-seam-field` L5@v01（来自 `ag/sv-seam-field-L5v01` `9f5731a`：`sv-seam-field-mount.html` + `sv-seam-field.{css,js}` + `VERIFY_sv-seam-field_L5v01.md` + `links/LINKS.md`），挂载至 `web/components/sv-dna-head.html`（含 Checkout 双重零注入守卫）；打包 `spacevanta-treat5-live-v13.zip` 上传 Drive（ID: `1oErlfKL8GS25u6a85WbsItjTYNB1wtqh`）。

CONSTRAINTS:
- 严格遵循 `AGENTS.md`、`docs/protocols/00_总协议_v3.0.md`、`contracts/GLOBAL_LAYER_CONTRACT.md` §一–四、`15_配额纪律协议_v5.0.md`、`16_上下文接力协议_v1.0.md`。
- 不碰 Checkout 源码/布局；品牌词 `Space Vanta` / `SpaceVanta` 锁 `translate="no" class="notranslate"`；零裸 hex；zip 根目录不含 `README.md` / `.DS_Store` / `_trial/`。
- `Matcha Nut Crisps`（`sku_matcha_nut_crisps`）已永久取消，不再引入。
- 仅在用户确认后合入 `main`，当前工作均在 `ag/global-resources-v01`。

BRANCH_OR_PATH:
- GitHub 分支：`ag/global-resources-v01`
- 规范与学习：`contracts/GLOBAL_LAYER_CONTRACT.md`、`learning/antigravity/LEARNING_LOG.md`
- 最新 Drive 主题包：`spacevanta-treat5-live-v13.zip`（File ID: `1oErlfKL8GS25u6a85WbsItjTYNB1wtqh`，Parent: `0AGu6DP2umvJSUk9PVA`）
- 锚点路径：`handoff/ag/global-resources-v01/ANCHOR.md`

NEXT:
1. 用户上传 `spacevanta-treat5-live-v13.zip` 至 Shopline OS 3.0 实机编译与预览验证（重点检查 Cart / Collection / PDP / Bundle 3D / MTO 3D / SoftFX 潮汐微隙）。
2. 如需补齐根路径 `/MODEL_MANIFEST.json` 或 `assets/bundle/MODEL_MANIFEST.json`（当前 404），用户补传后复检即可。
3. 实机验证通过且用户批准后，整理 PR 合入 `main`。

UPDATED: 2026-12-01 14:35
