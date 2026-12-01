# Pre-Publish Status Matrix

> **Last updated**: 2026-12-01 · **Release Stamp**: `NOTIFY · V1_RUNNER_AND_ALL_TEMPLATE_UPGRADES_PENDING`（**非最终初始发布版本** — 已获用户批准将新开模版与 Bundle 序列 B 同步合入 `main`，注明 `NOTIFY`：后续仍包含 V1 变体跑动及全部模版的升级变动）

| Module / Asset | L5 Version | Template / Global Binding | Delivery & Cleanliness (`_trial/`=0, `{{!--`=0) | `links/LINKS.md` Status | Pre-Publish Status |
| :--- | :---: | :--- | :---: | :---: | :--- |
| **`sv-dna-global-kit`** | `L5@v01` (`NO_VARIANT`) | `web/components/sv-dna-{head,body}.html` + `web/public/sv-dna/*` | PASS | `2 DEFERRED` (`catalog`, `site-routes`) | **`NOTIFY` · 已合入 `main`（含后续 V1/升级变动）** |
| **`sv-seam-field` (SoftFX 1.0)** | `L5@v01` | `sv-dna-head.html` + 全站 16 处 `[data-sv-seam]` 绑定（含 Trust/Policy/Fusion 路由档位） | PASS (Playwright `TIDAL_GLIDE`/`BEVEL_DWELL`/`WHEEL_DETENT`/`CHECKOUT_ZERO_INJECTION`) | `LINKED` (`0 DEFERRED`) | **`NOTIFY` · 已合入 `main`（含后续 V1/升级变动）** |
| **`global-header`** | `L5@v01` | `web/sections/header-group.json` -> `global-header` | PASS | `DEFERRED` (`site-routes`) | **`NOTIFY` · 已合入 `main`（含后续 V1/升级变动）** |
| **`hero-bridge`** | `L5@v04` | `web/templates/index.json` (Scene 轮播 + 正中浮空 `float-3d`) | PASS | `DEFERRED` (`site-routes`) | **`NOTIFY` · 已合入 `main`（含后续 V1/升级变动）** |
| **`home-core-showcase`** | `L5@v02` | `web/templates/index.json`（Scene + Bundle B 直拖拉出/拉入 0ms + MTO 中心 Short Info Intro） | PASS (Playwright WebGL 实测 PASS) | `LINKED`（路由/Worker 部分 `DEFERRED`） | **`NOTIFY` · 已合入 `main`（含后续 V1/升级变动）** |
| **`home-catalog-shelf`** | `L5@v01` (`V02`) | `web/templates/index.json` (`sv-catalog-shelf`) | PASS | `2 DEFERRED` (`catalog`, `site-routes`) | **`NOTIFY` · 已合入 `main`（含后续 V1/升级变动）** |
| **`home-seasonal-capsule`** | `L5@v01` | `web/templates/index.json` (`sv-seasonal-capsule`) | PASS | `LINKED` (`market-festival`) | **`NOTIFY` · 已合入 `main`（含后续 V1/升级变动）** |
| **`home-privilege-faq`** | `L5@v01` | `web/templates/index.json` (`sv-privilege-faq`) | PASS | `LINKED` (`shipping-intelligence`) | **`NOTIFY` · 已合入 `main`（含后续 V1/升级变动）** |
| **`global-footer`** | `L5@v01` (`NO_VARIANT`) | `web/sections/footer-group.json` (`sv-global-footer`) | PASS | `1 DEFERRED` (`def-site-routes-01`) | **`NOTIFY` · 已合入 `main`（含后续 V1/升级变动）** |
| **`sv-global-pdp`** | `L5@v01` | Default `web/templates/product.json` | PASS | `LINKED` (`0 DEFERRED`) | **`NOTIFY` · 已合入 `main`（含后续 V1/升级变动）** |
| **`sv-global-collection` + `sv-collections-redirect`** | `L5@v01` | Default `web/templates/collection.json` + `collections_all.json` -> `/collections/all` | PASS | `LINKED` (`0 DEFERRED`) | **`NOTIFY` · 已合入 `main`（含后续 V1/升级变动）** |
| **`sv-global-cart`** | `L5@v01` | Default `web/templates/cart.json` (`window.SVCart` + `addBatch`, Checkout untouched) | PASS | `LINKED` (`0 DEFERRED`) | **`NOTIFY` · 已合入 `main`（含后续 V1/升级变动）** |
| **`Bundle 序列 B（L3r2-B + V1/P1/P2）`** | `L5@v01` (`Series B`) | `Child_Tray_B.glb`（R2 `200 OK`）+ 0ms 同步槽位 + 3D 直接拉出/互换/拖入 + 真实 Worker 商品链接 | PASS (Playwright WebGL 实测 PASS) | `LINKED` (`Child_Tray_B` R2 `200 OK`) | **`NOTIFY` · 已合入 `main`（含后续 V1/升级变动）** |
| **`sv-trust-hub` + `sv-policy-care-doc` + `sv-trust-kit`** | `L5@v01` | `page.trust.json` / `page.policy-doc.json` / `page.customer-care.json` | PASS (0 Sline 单引号, `scrollW=375`) | `DEFERRED` (`def-trust-reports-01`, `def-trust-social-01`, `def-site-routes-01`) | **`NOTIFY` · 已合入 `main`（含后续 V1/升级变动）** |
| **`sv-scene-routine` + `sv-bundle-workspace` + `sv-routine-fusion`** | `L5@v01` | `page.scene.json` / `page.routines.json` / `page.bundles.json`（已接活 Worker 真实数据 + 3D 直接拉出/拉入） | PASS (0 Sline 单引号, Playwright PASS) | `DEFERRED` (`def-fusion-wk-catalog-01`, `def-site-routes-01`) | **`NOTIFY` · 已合入 `main`（含后续 V1/升级变动）** |
