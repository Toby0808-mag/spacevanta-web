# VERIFY_POOL07_SCENE — POOL-07 Scene Routines Editorial Lookbook (`L5@v01`)

- **Branch**: `ag/p1-core-pool07-08-09`
- **Templates & Assets**:
  - `web/templates/{page.routines.json,page.routine-detail.json,page.scene.json}`
  - `web/sections/sv-scene-routines/sv-scene-routines.html`
  - `web/public/sv-scene-routines/{sv-scene-routines.css,sv-scene-routines.js,sv-scene-*.webp}`
  - Legacy deprecation redirect shim: `web/sections/product-collection-scene-showcase/product-collection-scene-showcase.html` (plus Shopline Admin 301 redirect `/pages/product-collection-scene-showcase -> /pages/routines`)
- **Spec Source**: `p1_l5_v01_ag.md` (`L5@v01`, `EXTERNAL_REVIEW_STATUS: PENDING_NON_BLOCKING`)
- **DNA & Security**: `data-sv-domain="standalone"`, `data-sv-blueprint="page-scene"`, metal `<= 15%`, aura `<= 2%`, zero bare hex (`STRICT_HEX=1`), zero `#FFFFFF`, zero `HK$`/`Sold by`, Z1 decision bar zero-motion.
- **Live Playwright Results (`1440×900` & `375×812`)**:
  - **Legacy 301/Redirect Shim**: `/pages/product-collection-scene-showcase` redirected cleanly to `/pages/routines` (`PASS`).
  - **4 Cold-Flow Scenes & Hotspots**: `30cm Coffee Corner`, `14-Day Morning Box`, `Savory High-Fibre Box`, `Home Iced Matcha Bar` switched cleanly in **`109.24ms` (`INP <= 200ms` PASS)**; `<= 3` hotspots positioned cleanly without colliding with stage bar on desktop (`1440px`) or mobile (`375px`).
  - **Three-Exit Decision Bar & UK Duty-Free Cap**: One-click 4+1 hybrid add displays `MixedMtoHintF2` co-ship hint; Customize CTA carries `?scene=<id>&crossPoolLimit=2` to `/pages/bundles`; on `/en-gb/pages/routines`, all 4 Scene sets stay strictly `<= £135` (`£94.00`, `£88.00`, `£79.00`, `£91.00`) with verified UK duty-free cap badge.
  - **Dual-State Compliance Drawer & JSON-LD**: Toggles live between Original Origin Pouch & Dongguan English Compliance Over-Label; `BreadcrumbList`, `Product/Offer`, and `FAQPage` JSON-LD parsed cleanly (zero fake ratings); `0` console/page errors.
- **Links & Stage-2 Hooks**: Registered `L-SCN-01..03` in `links/LINKS.md`; reserved `data-sv-vp-slot="scene-3d-lookbook-stage|scene-overlabel-compare"`, included in unified `requests/V1/p1-core-pool07-08-09-stage2-upgrades-v1.request.md`.
