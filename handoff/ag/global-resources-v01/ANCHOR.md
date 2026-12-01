GOAL: 重构 Bundle 3D 交互机制（真实 Worker 链接、3D 内直接拉出/互换/拖入、0ms 零延迟同步、消除防误触与抖动）、优化 MTO 中心块点击弹出 Short Info Intro，并将新开模版（`trust-system` + `scene-bundle-fusion`）与全部改动带 `NOTIFY`（V1 跑动与全部模版后续升级变动）批准合入 `main`。

PROGRESS:
- [已完成 · Bundle 交互重构]
  - `sv-glb-stage.js` -> `sv-glb-stage.bundle.js`：为 `bay_1..bay_6` 挂载静态不可见 `bayHitMeshes`（消除边缘/空槽穿透与误合盒盖）；仅点击 `lid_panel/lidPivot/lid_hinge/HS_SV_CREST/svLogoGroup` 才开关盒盖；改用起止点 `12px` 直线位移死区且悬停倾角归零（消除抖动与选中变成旋转模型）；按槽位同步 diff + `gen` 防竞态 + 纹理缓存预热实现 **0ms 瞬时删除/替换**；支持直接按住 3D 盒内商品卡拉出托盘外/拖至 `Don't want it` 移除或拖向另一槽位互换，并支持从页面卡片直接拖入任意 3D 槽位。
  - `sv-home-core-showcase.js` + `sv-routine-draft.js` + `sv-fusion-tray.js` + `sv-bundle-workspace.js`：首页与新开的 Bundle/Scene 独立页均接入 `/bundle/pool` 真实 Worker 数据，3D 盒中点击与页面商品卡均直连真实 `/products/...` 链接与实图。
- [已完成 · MTO 中心块 Short Info Intro]
  - 四周 4 块独立小方块负责切换中心主方块商品；点击中心主方块不再切换下一件，改为触发 `onMtoCenterInfo` 展开当前商品 **Short Info Intro** 精简简介卡（真实商品图、规格标签、`/products/...` 详情入口与定制参数直达）。
- [已完成 · 新开模版批准合入 `main`（`NOTIFY`）]
  - 更新 `pre-publish/STATUS_MATRIX.md`、`pre-publish/NOTIFY_PRE_INITIAL_RELEASE.md`，明确标注 **`NOTIFY`：V1 跑动与全部模版后续升级变动仍在进行中**，并合入 `main` 且打包上传 `spacevanta-treat5-live-v18-notify.zip`。

CONSTRAINTS:
- 严格遵循 `AGENTS.md`、`docs/protocols/00_总协议_v3.0.md`、`contracts/GLOBAL_LAYER_CONTRACT.md`。
- 不碰 Checkout；品牌词锁 `translate="no" class="notranslate"`；零裸 hex；R2 `Child_Tray_B.glb`（lod0/1/2）已实测 `200 OK`。

BRANCH_OR_PATH:
- 主线与分支：`main`（已带 `NOTIFY` 合入）& `ag/global-resources-v01`
- 最新 Drive 主题包：`spacevanta-treat5-live-v18-notify.zip`（Parent: `0AGu6DP2umvJSUk9PVA`）

NEXT:
1. 用户上传 `spacevanta-treat5-live-v18-notify.zip` 至 Shopline OS 3.0 实机验收 Bundle 3D 直接拉出/拖入 0ms 响应与 MTO 中心块 Short Info Intro。
2. 推进各模版 V1 跑动与后续升级变动。

UPDATED: 2026-12-01 22:45
