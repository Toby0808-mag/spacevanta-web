GOAL: 拉取新开模版（`ag/trust-system-L5v01` + `ag/scene-bundle-fusion-L5v01`），与主线公共资源、驱动层及已合入的 Bundle 序列 B（`L3r2-B & V1/P1/P2` -> `L5@v01`）完成全量替换对齐并跑测打包（v17）。

PROGRESS:
- [已完成 · Step 1 新开模版拉取与公共资源/驱动层对齐]
  - 拉入 `ag/trust-system-L5v01`（`sv-trust-hub`、`sv-policy-care-doc`、`sv-trust-kit`、`page.trust/policy-doc/customer-care.json`）与 `ag/scene-bundle-fusion-L5v01`（`sv-scene-routine`、`sv-bundle-workspace`、`sv-routine-fusion`、`page.scene/routines/bundles.json`、统一版 `window.SVCart` 含 `addBatch`）。
  - 全量修复 7 个新模版中 31 处 Sline 禁用单引号表达式（`'...'` -> `"..."`），避免 Shopline OS 3.0 `InvalidSyntaxInSline` 报错。
  - 更新 `sv-seam-field.js` `detectProfile()`：`/pages/(trust|customer-care|policy|...)` 自动命中 `pdp_collection` 静谧档，`/pages/bundles` 命中 `bundle_mto`，`/pages/routines|scene` 命中 `home_scene_season`。
- [已完成 · Step 2 Bundle 序列 B（`L3r2-B & V1/P1/P2`）替换对齐]
  - 同步 `origin/main` 已合入的 PR #44–#50（`Child_Tray_B.glb` 单层 0 烘焙假块、`SV_COLD_B_T1A_isometric_3q_scene_01..04.webp`、24 款 `bundle_B_mproto`、`sv-driver-hub.js` Series B）。
  - 修复 `sv-fusion-tray.html` / `sv-fusion-tray.js` / `sv-routine-fusion.css` 原先调用不存在 `driver.mountStage()` 导致 3 秒超时锁死的问题：接入 `SpaceVanta.models.bundle.mountCold`（T1-A WebP）与 `mountHot`（`Child_Tray_B.glb` + 实时 6 格同步 + 72° 盒盖联动）。
  - 校准 `sv-glb-stage.js` Series B 单层 80×86×28.5mm 腔体商品卡尺寸（`0.068 × 0.016 × 0.072`）并重新 esbuild 打包 `sv-glb-stage.bundle.js`。
  - 探活发现 R2 线上 `https://assets.spacevanta.com/assets/bundle/B/lod0/Child_Tray_B.glb` 仍返回 `404`，需用户将 `r2_upload_bundle_B_L5v01_sv-model.zip`（Drive ID: `1v4gRC0gFu4dFp4vwXB-TNOQ_McGTU21W`）上传至 R2 桶根。
- [已完成 · Step 3 静态闸与 Playwright WebGL 跑测]
  - 36 个 SV HTML 文件 `0` Sline 错误、`0` 单引号、`0` 裸 hex、`0` 缺失资产；`paths_check.py` & `links_check.py` PASS；Playwright WebGL 实测 `Child_Tray_B.glb` Hot（`1368×320`、`lid=open`、`hubSeries=B`）与 T1-A Cold（`1200px`）及 `/pages/trust/`（`scrollW=375`）全部 PASS。

CONSTRAINTS:
- 严格遵循 `AGENTS.md`、`docs/protocols/00_总协议_v3.0.md`、`contracts/GLOBAL_LAYER_CONTRACT.md`。
- 不碰 Checkout；品牌词锁 `translate="no" class="notranslate"`；零裸 hex；`sv-cart.js` 保持单源 `window.SVCart` 兼容全站。

BRANCH_OR_PATH:
- 分支：`ag/global-resources-v01`
- 最新 Drive 主题包：`spacevanta-treat5-live-v17.zip`（Parent: `0AGu6DP2umvJSUk9PVA`）
- 待上传 R2 的 Bundle B 包：`r2_upload_bundle_B_L5v01_sv-model.zip`（Drive ID: `1v4gRC0gFu4dFp4vwXB-TNOQ_McGTU21W`）

NEXT:
1. 用户将 `r2_upload_bundle_B_L5v01_sv-model.zip` 上传至 R2 `sv-model` 桶根，并上传 `spacevanta-treat5-live-v17.zip` 至 Shopline OS 3.0 实机验收。
2. 实机确认通过后合入 `main`。

UPDATED: 2026-12-01 22:16
