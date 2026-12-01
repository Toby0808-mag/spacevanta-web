# Pre-Publish Status Matrix

> **Last updated**: 2026-12-01 · **Release Stamp**: `NOTIFY · STAGED_PRE_INITIAL_RELEASE`（**非最终初始发布版本** — 已获用户同步批准合入 `main`，待 `Bundle L3r2-B & V1/P1/P2` 重建及全局 `DEFERRED` 路由收口后转正式初始发布版）

| Module / Asset | L5 Version | Template / Global Binding | Delivery & Cleanliness (`_trial/`=0, `{{!--`=0) | `links/LINKS.md` Status | Pre-Publish Status |
| :--- | :---: | :--- | :---: | :---: | :--- |
| **`sv-dna-global-kit`** | `L5@v01` (`NO_VARIANT`) | `web/components/sv-dna-{head,body}.html` + `web/public/sv-dna/*` | PASS | `2 DEFERRED` (`catalog`, `site-routes`) | **`NOTIFY` · 已合入 `main`（非最终初始发布版）** |
| **`sv-seam-field` (SoftFX 1.0)** | `L5@v01` | `sv-dna-head.html` + 12 section `[data-sv-seam]` bindings (`primary`/`secondary`/`edge`/`progress`) | PASS (Playwright `TIDAL_GLIDE` / `BEVEL_DWELL` / `WHEEL_DETENT` / `CHECKOUT_ZERO_INJECTION` PASS) | `LINKED` (`0 DEFERRED`) | **`NOTIFY` · 已合入 `main`（非最终初始发布版）** |
| **`global-header`** | `L5@v01` | `web/sections/header-group.json` -> `global-header` | PASS (0 `{{!--`, dead `.css/.js` cleaned) | `DEFERRED` (`site-routes`) | **`NOTIFY` · 已合入 `main`（非最终初始发布版）** |
| **`hero-bridge`** | `L5@v04` | `web/templates/index.json` (Scene carousel + centered `float-3d` stage) | PASS | `DEFERRED` (`site-routes`) | **`NOTIFY` · 已合入 `main`（非最终初始发布版）** |
| **`home-core-showcase`** | `L5@v02` | `web/templates/index.json` (Scene + MTO `1+4` blocks `200 OK`; **Bundle `L3r2-A` 打回**) | PASS (`L3r2-A` reverted; `L3r2-B` & `V1/P1/P2` requests submitted) | `DEFERRED` (`def-bundle-b-l3r2-01` + routes/workers) | **`NOTIFY` · 已合入 `main`（待 `Bundle L3r2-B` 收口）** |
| **`home-catalog-shelf`** | `L5@v01` (`V02`) | `web/templates/index.json` (`sv-catalog-shelf`) | PASS | `2 DEFERRED` (`catalog`, `site-routes`) | **`NOTIFY` · 已合入 `main`（非最终初始发布版）** |
| **`home-seasonal-capsule`** | `L5@v01` | `web/templates/index.json` (`sv-seasonal-capsule`) | PASS | `LINKED` (`market-festival`) | **`NOTIFY` · 已合入 `main`（非最终初始发布版）** |
| **`home-privilege-faq`** | `L5@v01` | `web/templates/index.json` (`sv-privilege-faq`) | PASS | `LINKED` (`shipping-intelligence`) | **`NOTIFY` · 已合入 `main`（非最终初始发布版）** |
| **`global-footer`** | `L5@v01` (`NO_VARIANT`) | `web/sections/footer-group.json` (`sv-global-footer`) | PASS | `1 DEFERRED` (`def-site-routes-01`) | **`NOTIFY` · 已合入 `main`（非最终初始发布版）** |
| **`sv-global-pdp`** | `L5@v01` | Default `web/templates/product.json` (legacy skeletons removed) | PASS (Shopline Sline live compiled) | `LINKED` (`0 DEFERRED`) | **`NOTIFY` · 已合入 `main`（非最终初始发布版）** |
| **`sv-global-collection` + `sv-collections-redirect`** | `L5@v01` | Default `web/templates/collection.json` + `collections_all.json` -> `/collections/all` | PASS (Shopline Sline live compiled) | `LINKED` (`0 DEFERRED`) | **`NOTIFY` · 已合入 `main`（非最终初始发布版）** |
| **`sv-global-cart`** | `L5@v01` | Default `web/templates/cart.json` (Checkout untouched) | PASS (Shopline Sline live compiled) | `LINKED` (`0 DEFERRED`) | **`NOTIFY` · 已合入 `main`（非最终初始发布版）** |
| **`Bundle 3D/2D 子模型（L3r2-A）`** | `L3r2-A` | **REJECTED / 打回**（Cold P2 2D 映射不达预期 + Hot `Child_Tray` 双层穿模） | 本地残留已清理回滚；已提交 `L3r2-B` 立项及 `V1/P1/P2` 申请 | `DEFERRED` (`def-bundle-b-l3r2-01`) | **REJECTED -> 立项 `L3r2-B & V1/P1/P2` 待批** |
