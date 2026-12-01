# NOTIFY · 阶段性预发布合入声明（非最终初始发布版本）

- **STAMP**: `NOTIFY`
- **RELEASE_STAGE**: `PRE_INITIAL_RELEASE`（**非最终初始发布版本**）
- **APPROVED_ACTION**: 除被打回的 `L3r2-A` Bundle 模型外，其余已通过实机编译与结构校验的全站模版与全局软特效纳入 `/pre-publish/` 并同步合入 `main`。
- **DATE**: `2026-12-01`

---

## 1. 本次 `NOTIFY` 纳入并合入 `main` 的范围

1. **全局底层与驱动层**：
   - `sv-dna-global-kit`（`L5@v01`）
   - `sv-driver-hub.js`（`v1.2.0`，对齐 R2 桶根路径与 MTO `1+4` 独立方块、Scene 双商品轮播与浮空升维舞台）
   - `sv-seam-field`（SoftFX 1.0 · `L5@v01`，已完成全站 12 处 `[data-sv-seam]` 结构缝绑定、`overflow: hidden` 防裁切修正、编辑器 `MutationObserver` 动态重扫及 Checkout 双重物理零注入验证）
2. **首页与全局头尾模版**：
   - `global-header`（`L5@v01`）
   - `hero-bridge`（`L5@v04` · Scene 轮播 + 正中无背景板浮空 3D 空间）
   - `home-core-showcase`（`L5@v02` · Scene 实时舞台 + MTO `1+4` 独立方块 `200 OK` + Bundle 6 槽 `Don't want it` 移出交互框架；Bundle 沉睡区暂保纯净建筑级 6 格 SVG 蓝图）
   - `sv-catalog-shelf`（`L5@v01` V02）
   - `sv-seasonal-capsule`（`L5@v01`）
   - `sv-privilege-faq`（`L5@v01`）
   - `sv-global-footer`（`L5@v01`）
3. **核心交易与目录默认模版（旧骨架占位已全部移除）**：
   - `sv-global-pdp` -> 默认 `web/templates/product.json`
   - `sv-global-collection` -> 默认 `web/templates/collection.json`
   - `sv-collections-redirect` -> `web/templates/collections_all.json`（禁用 `/collections` 总表并重定向至 `/collections/all`，保留 All Products）
   - `sv-global-cart` -> 默认 `web/templates/cart.json`（零触碰 Shopline Checkout）

---

## 2. 未纳入项与转为「最终初始发布版本」的前置收口条件

1. **Bundle 模型 B 代次重建（`L3r2-A` 已打回）**：
   - 立项申请：`requests/PROJECT/bundle-B-L3r2-v01.request.md`（附可视化估价单 `delivery/ag-global-resources-v01/bundle-B-L3r2-v01.estimate.html`）
   - 变体与精细度申请：`requests/V1/bundle-B-L3r2-v1.request.md`、`requests/P1/bundle-B-L3r2-p1.request.md`、`requests/P2/bundle-B-L3r2-p2.request.md`
   - 待用户批准立项及 Gemini 复核通过后，执行单层零内胆双层穿模的 `Child_Tray` B 代次构建与 4100K 高精正交 Cold P2 2D 映射渲染并覆盖 R2。
2. **全站 `links/LINKS.md` 剩余 `DEFERRED` 项收口**：
   - 待独立页模版（Bundle Mother / MTO Mother / Scene Hub / 政策页）与 `catalog` / `mto-model` Worker 全量开放后，清零 `DEFERRED` 并晋升至 `pre-publish/ready/*.check.md` 正式初始发布版本。
