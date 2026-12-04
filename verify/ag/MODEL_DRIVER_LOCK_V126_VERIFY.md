# Model & Driver Layer Lock Verification (`v1-2-6` · `ag/model-driver-lock-v126`)

## 1. Scope Verified (Playwright Headless Chromium + Live R2 GLBs)
- **Issue 1 — Scene 3D Flat Poster Fix (`sv-driver-hub.js`)**:
  - Root cause: `sv-driver-hub.js` requested flat `product/prod_scene_tumbler_v01.glb` (404), triggering silent 2D poster fallback instead of live R2 subdirectory keys (`product/oil-paintings-coffee-tumbler/prod_scene_tumbler_v01{,_lod1,_lod2}.glb` and `product/handmade-filled-choco/prod_scene_choco_v01{,_lod1,_lod2}.glb`).
  - Result: HCS inline Scene stage (`511x382` WebGL canvas, `lod1`), HCS Full 3D floating modal (`760x620` transparent WebGL, `hasFallbackImg: false`), and Hero Bridge floating 3D modal (`760x620` transparent WebGL for both Tumbler & Handmade Filled Choco) all render live PBR 3D meshes with zero flat poster fallback.
- **Issue 2 — Home Core Showcase Bundle Stretch & Click Fix (`home-core-showcase.*`)**:
  - Root cause: `.sv-hcs-bundle-peek__map` lacked `height: auto` over `width="1600" height="1200"`, stretching `.sv-hcs-fusion` to ~1300px and pushing the promote button offscreen.
  - Result: `.sv-hcs-fusion` height locked to `434px`, entire Bundle Peek clickable via `data-action="bundle-promote"`, clicking switches `data-active-pool="bundle"` and mounts live `Child_Tray_B_lod1.glb` (`1193x394` WebGL) with all 6 bays populated (`brokenVisibleImgs: 0`).
- **Issue 3 — MTO Real Product Presentation & `/pages/mto` Modal CSS (`sv-glb-stage.js`, `sv-driver-hub.js`, `sv-dna-head.html`)**:
  - Architecture decision: Arbitrary Shopline real product photos distort if UV-wrapped onto untextured minimal M-Proto silhouettes. Defaulted `mtoProductDisplayMode: 'architectural_card_3d'` to render beveled upright **3D Architectural Product Specimen Cards** seated flush (`bbox.min.y = 0.0000m`) in gunmetal plinths with `#1D6BFF` active seam collars across center + 4 satellites, while preserving all 3 MTO interactive overlays (live engraving plate, proportional W×D×H 3D caliper ruler, CNAS proof badge).
  - Global CSS fix: Loaded `sv-driver/sv-mto-float.css` in `components/sv-dna-head.html` so `/pages/mto` (`sv-mto-spine-studio`) renders styled split-screen MTO float dialogs (`headerBg: rgb(243, 239, 232)`, `723x589` WebGL canvas, `0` page errors).
- **Issue 4 — Standalone `/pages/bundles` `V1-Float-B` Upgrade (`sv-bundle-*`, `sv-fusion-tray.js`)**:
  - Root causes: `sv-bundle-atelier-desk.html` rendered legacy `L5@v01/v02` markup without booting `SVBundleP2App`; `sv-bundle-unified-driver.mjs` overwrote `window.SVGlbStage`; `sv-bundle-p2-app.js` pointed to local `/assets/3d/` instead of R2 and double-mounted Cold2D SVG on fallback error.
  - Result: S0 Cold 2D (`activeWebGL: 0`, `svGlbStageClobbered: false`) cleanly elevates to S3 `V1-Float-B` (`760x570` live R2 `Child_Tray_B.glb`, `activeWebGL: 1`, `fallbackHidden: true`, `degradeHidden: true`, `bayPills: 6`, `poolTabs: 5`, all 6 bays populated, `SVCart.addBatch` wired, `0` page errors).

## 2. Static & Syntax Checks
- `node --check`: 8/8 modified JS/MJS & esbuild bundles PASS.
- JSON schemas & templates: 100% PASS.
- `INVALID_IN_HEAD`: `[]` (Shopline Sline Editor `<head>` compliance preserved).
- Non-relative missing `asset_url()` refs: `0`.
- `STRICT_HEX=1` in edited HTML/CSS: `0` raw hex hits.
