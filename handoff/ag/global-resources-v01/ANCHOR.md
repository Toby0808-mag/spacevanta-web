GOAL: 完成全局资源整合分支 `ag/global-resources-v01` 的 Shopline OS 3.0 实机编译通过（v13）、R2 模型与 `MODEL_MANIFEST.json` 路径对齐（Bundle + MTO），并补拉未接入的软特效模版进实机跑测。

PROGRESS:
- [已完成] 对齐更新后协议（含 15 配额纪律 v5.0、16 上下文接力 v1.0），合入 `origin/main`（`a2e6d45`）。
- [已完成] 拉入 `sv-global-pdp`（PR #29）、`sv-global-cart`（PR #41）、`sv-global-collection`（PR #42）；拉入重跑模型 MTO V1-C（PR #37）、Bundle L5@v03（PR #39）、Tumbler VP-R2 `MISSWISS`（PR #40）；移除已取消的 `Matcha Nut Crisps`。
- [已完成] 修复 v11 实机编译 5 处 Sline 空 `if` 分支（`sv-global-cart/collection/pdp`），补录 Sline 红线至 `contracts/GLOBAL_LAYER_CONTRACT.md` §四与 `learning/antigravity/LEARNING_LOG.md`（B006–B008 / T0015）；已推 `origin/ag/global-resources-v01`（`48020a6`）并上传 Drive `spacevanta-treat5-live-v12.zip`（ID `1a9DYc2xkGIQvkfKvGg6jSV6Ab7bLInJ1`）。
- [待处理 · 1] 修复 v12 实机编译报错：`web/sections/sv-global-cart/sv-global-cart.html` 第 93 行 `{{#for item in section.settings.companion_collection.products limit:4}}`（`InvalidSyntaxInSline: tag for statement error: build strict expression error, stop offset at:47`，原因：Sline 不支持 Liquid `limit:4` 写法），并全量扫描所有 `web/sections/` 与 `web/components/` 是否还有 `limit:`/`offset:` 等非 Sline 循环语法；同步补录至 `GLOBAL_LAYER_CONTRACT.md` 与 `LEARNING_LOG.md`。
- [待处理 · 2] R2 路径与 `MODEL_MANIFEST.json` 对齐：用户已确认 `/MODEL_MANIFEST.json` 漏传，需重新核验用户补传后的 R2 `assets/bundle/`（含最新 Bundle 文件，此前 `Child_Tray.glb` 为 404）与 `assets/mto/`、`product/mto/`（含 `MODEL_MANIFEST.json`），将 `web/public/sv-driver/sv-driver-hub.js` 及相关驱动全部对齐最新实机 R2 文件名。
- [待处理 · 3] 补拉缺失的软特效模版（检查 `origin/main`、PR 列表、或 Drive / `design/软特效/` 确认具体软特效文件与路径），一并接入全局层与 `web/`，打包 `spacevanta-treat5-live-v13.zip` 上传 Drive 跑 Shopline 编译验证。

CONSTRAINTS:
- 严格遵循 `AGENTS.md`、`docs/protocols/00_总协议_v3.0.md`、`contracts/GLOBAL_LAYER_CONTRACT.md` §一–四、`15_配额纪律协议_v5.0.md`、`16_上下文接力协议_v1.0.md`。
- 不碰 Checkout 源码/布局；品牌词 `Space Vanta` / `SpaceVanta` 锁 `translate="no" class="notranslate"`；零裸 hex；zip 根目录不含 `README.md` / `.DS_Store` / `_trial/`。
- `Matcha Nut Crisps`（`sku_matcha_nut_crisps`）已永久取消，不再引入。
- 仅在用户确认后合入 `main`，当前工作均在 `ag/global-resources-v01`。

BRANCH_OR_PATH:
- GitHub 分支：`ag/global-resources-v01`（HEAD: `48020a6`）
- 规范与学习：`contracts/GLOBAL_LAYER_CONTRACT.md`、`learning/antigravity/LEARNING_LOG.md`
- 最新 Drive 主题包：`spacevanta-treat5-live-v12.zip`（File ID: `1a9DYc2xkGIQvkfKvGg6jSV6Ab7bLInJ1`，Parent: `0AGu6DP2umvJSUk9PVA`）
- 锚点路径：`handoff/ag/global-resources-v01/ANCHOR.md`

NEXT:
1. 读取本锚点与 `learning/antigravity/LEARNING_LOG.md`，复述目标与约束。
2. 核查 Treat5 官方源码中 Sline `{{#for ...}}` 合法截断写法，修复 `sv-global-cart.html:93`（并全量扫描其他 `{{#for` 非法修饰符），补录规范与 `LEARNING_LOG.md`。
3. 拉取远端最新分支/PR 并检查 `design/` 与 Drive 定位未拉入的软特效模版，一并接入。
4. `curl -I` 复检 R2（Bundle 最新文件 + `MODEL_MANIFEST.json` + MTO `MODEL_MANIFEST.json` + `/product/`），对齐 `sv-driver-hub.js` 后打 `v13` zip 上传 Drive 并推 `ag/global-resources-v01`。

UPDATED: 2026-12-01 14:00
