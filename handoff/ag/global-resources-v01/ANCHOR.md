GOAL: 完成主题 V1 地基升级（P0+P1：全站跨页 6-bay 统一草稿总线、Header 55 处 `#tbd` 真实路由解冻与市场前缀/购物车徽章抽屉联动、`SV.api` 并发去重 + 跨页 `sessionStorage` SWR 缓存、`SV.models.stats()` 0KB 预载遥测），打包 `spacevanta-theme-v1-1-1.zip` 并推送 `ag/global-resources-v01`（模型端 V1/P1/P2 暂保留）。

PROGRESS:
- [已完成 · P0-1 跨页 6-bay 统一草稿总线]
  - `sv-home-core-showcase.js` ↔ `sv-routine-draft.js` 双向打通 `localStorage['sv_routine_draft_v1']` + `sessionStorage['sv_hcs_bundle_draft']` 桥接，新增 `syncFromExternalBays()` 与 `hydrateBundleSlotsFromUnifiedDraft()`；首页 ↔ `/pages/routines` ↔ `/pages/bundles` 切换零重置保留 6 槽选品。
- [已完成 · P0-2 Global Header 55 处 `#tbd` 真实路由解冻]
  - `global-header.html` 清零全部 55 处 `#tbd` 与 `data-sv-deferred="true"`；`sv-header.js` 接入 `LIVE_ROUTE_MAP` + `syncLiveRoutes()`（`sv:market` 切换自动重写 `/{market}/...` 前缀）、`sv:cart:updated` 徽章同步、`ROUTE_CART` 直呼 `SVCart.openDrawer()`（无抽屉回退 `/cart`）及 `/search` 真实提交。
- [已完成 · P1-1 `SV.api` 并发去重 + 跨页 SWR 缓存]
  - `sv-core.js` 新增 `inflight` Promise 并发去重、`sessionStorage` SWR 缓存（`sv_api_swr_v1:*`，新鲜期零请求，过期窗口后台静默刷新）与 `SV.api.stats()`；Playwright 实测 4 并发 -> `networkFetches=1, dedupeHits=3`，跨页导航 -> `networkFetches=0, swrFreshHits=2`。
- [已完成 · P1-2 `SV.models.stats()` 0KB 预载遥测]
  - `sv-driver-hub.js`（`v1.3.1`）暴露 `SpaceVanta.models.stats()`，Playwright 实测首屏 `glbStageLoaded: false, active3DCanvases: 0`。

CONSTRAINTS:
- 严格遵循 `AGENTS.md`、`docs/protocols/00_总协议_v3.0.md`、`contracts/GLOBAL_LAYER_CONTRACT.md`。
- 不碰 `workers/`（后端改动需走 `BACKEND` 审批）与 Checkout；模型端 V1/P1/P2 暂保留；零裸 hex；零 Sline 单引号与 `{{!--` 注释。

BRANCH_OR_PATH:
- 分支：`ag/global-resources-v01`（待用户批准后合入 `main`）
- 最新 Drive 主题包：`spacevanta-theme-v1-1-1.zip`（ID: `1web83H9sgpGEePHOl8mfX5ZpRTe70iKe`，Parent: `0AGu6DP2umvJSUk9PVA`）

NEXT:
1. 确认是否将本次 Theme V1 P0+P1 地基分支 `ag/global-resources-v01` 合入 `main`。
2. 基于 `v1-1-1` 地基启动下一轮模版 V1 迭代跑测与扩容（或同步发起 Worker 边缘缓存 `BACKEND` 申请）。

UPDATED: 2026-12-01 23:05
