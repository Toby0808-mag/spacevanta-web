# NOTIFY · 阶段性预发布合入声明（V1 跑动与全部模版后续升级变动）

- **STAMP**: `NOTIFY`
- **RELEASE_STAGE**: `STAGED_PRE_INITIAL_RELEASE · V1_RUNNER_AND_ALL_TEMPLATE_UPGRADES_PENDING`
- **NOTICE**: **本版本并非最终初始发布版本。所有新开模版与已合入模版后续仍包含 V1 变体跑动及全量模版的升级变动。**
- **APPROVED_ACTION**: 将新开模版（`trust-system`、`scene-bundle-fusion`）、Bundle 序列 B（`L3r2-B & V1/P1/P2` -> `L5@v01`）交互重构及 MTO 中心块 Short Info Intro 同步合入 `main`。
- **DATE**: `2026-12-01`

---

## 1. 本次 `NOTIFY` 同步合入 `main` 的新增与重构项

1. **新开独立页模版（已修全量 Sline 单引号、对齐公共 `SVCart` 与 SoftFX）**：
   - `sv-trust-hub` + `sv-policy-care-doc` + `sv-trust-kit`（`page.trust.json`、`page.policy-doc.json`、`page.customer-care.json`）
   - `sv-scene-routine` + `sv-bundle-workspace` + `sv-routine-fusion`（`page.scene.json`、`page.routines.json`、`page.bundles.json`）
2. **Bundle 交互机制重构（`sv-glb-stage.js` + `sv-home-core-showcase.js` + `sv-routine-draft.js` + `sv-fusion-tray.js` + `sv-bundle-workspace.js`）**：
   - **真实 Worker 数据双端直连**：首页与新开的 Bundle/Scene 独立页均接入 `/bundle/pool` 实时数据；点击 3D 盒中商品卡与页面商品卡均可直接打开真实 Shopline 商品链接（`/products/...`）并查看实时规格与商品图。
   - **3D 盒内直接拉出 / 互换 / 拖入 & 0ms 零延迟**：按住 3D 盒内已占槽位可直接将商品卡拉出托盘外或拖到「Don't want it」移除、或直接拖至另一槽位互换；从下方列表可直接拖入任意 3D 槽位。移除/替换采用同步按槽位 diff + 每槽位 generation 计数 + 纹理缓存预热，消除异步串行重载延迟。
   - **消除误触与抖动**：每个槽位挂静态不可见 hitbox（空槽/边缘点击不会穿透至盒体或误合盒盖）；仅点击盒盖/铰链/徽标才开关盒盖；改用起止点直线位移死区（`12px`）且取消悬停倾角抖动。
3. **MTO 交互优化**：
   - 四周 4 块独立小方块负责切换中心主方块商品；点击中心独立方块不再切换下一件，改为弹出当前居中商品的 **Short Info Intro** 精简简介卡（真实商品图、规格标签、`/products/...` 详情入口与定制参数直达）。

---

## 2. `NOTIFY` 后续演进清单（解除 `NOTIFY` 前置条件）
- 各模版 V1 变体跑动与择优转正（含 Trust / Scene-Bundle Fusion / Global PDP / Collection / Cart 后续升级变动）。
- MTO / Scene 剩余已登记 P1/P2 升级项验收与 R2 同步。
- 全站 `links/LINKS.md` 剩余 `DEFERRED` 路由与 `catalog` / `mto-model` Worker 收口清零后，晋升 `pre-publish/ready/*.check.md` 正式初始发布版。
