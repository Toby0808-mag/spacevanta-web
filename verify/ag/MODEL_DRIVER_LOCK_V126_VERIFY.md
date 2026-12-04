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

## 3. Bundle & Global Model-Tap Interaction Upgrade (`v1-2-7` Live-R2 Playwright Verified)
1. **Standalone Non-3D Info & Direct Box Builder Desk**: Verified S0 (`activeWebGL: 0`) renders 6-bay strip with 1-click `×` remove buttons, inline 3-part product brief, Pool 1–5 + dietary filters, and Z1 `Add This Bundle` fully synced with 3D state.
2. **Adjacent Concise Product Info Card (Zero Forced Camera Zoom)**: Selecting Bay 04 keeps the 6-bay panorama steady (`cameraPreset` stays `tray_view`), glides the 3D frame right (`translateX(118px)` on desktop >=1200px, zero overlap), and shows `01 · Ingredients & Allergens`, `02 · Key Highlights` (hardware vs edible guarded), `03 · Quick Overview`, `Remove from Bay ×`, and optional `Zoom Bay ↗`.
3. **Single-Esc & Zero-Misclick Safe Exit**: Verified orbit dragging never exits (`still_in_3d_after_orbit: True`), single `Escape` press exits immediately (`exited_on_single_esc: True`), and short empty-backdrop tap (`<=6px`, `<=280ms`, `>320ms` after orbit/zoom) closes the card first then exits cleanly (`exited_on_empty_tap: True`).
4. **Multi-Path Effortless Removal + Undo (Standalone + HCS)**: Verified 1-click `×` on Bay Pills (standalone 5→4→5 Undo PASS; HCS 6→5→6 Undo PASS), wide bottom-center remove dock with drag-over highlight, and right-click/Delete removal shortcuts.
5. **Global Anti-Misclick Single-Tap Model Promotion (`SpaceVanta.bindSafeTapPromote`)**: Verified dragging >8px across S0 Cold 2D tray does NOT mis-open 3D (`False`), while a clean single tap directly on S0 Cold 2D tray body or HCS inline Scene 3D box immediately elevates into 3D (`True`), unified across Bundle, HCS Scene/Bundle/MTO, Hero Bridge, and MTO Studio (`0` page errors).

## 4. Bundle Precision 3D Picking, Clamped Orbit & Mobile Touch Verification (`v1-2-8` Live-R2 Playwright Verified)
1. **Clamped Showcase Orbit (`±42°` Yaw, `[12°, 62°]` Pitch)**: Both Standalone (`sv-bundle-unified-driver.mjs`) and HCS Bundle (`sv-glb-stage.js`) abolish useless 360° back-of-lid rotation. Heavy `+750px` drag clamped strictly at `deltaDeg: 41.1°` (`elevDeg: 53.3°`), keeping all 6 bays cleanly visible.
2. **0ms Precision Bay Picking (`6/6` Exact Hitboxes)**: Added zero-overlap invisible bay hitboxes (`0.082 × 0.032 × 0.088 m` matching exact `0.086 × 0.094 m` GLB bay spacing, attached to `bay_i` so `mount.clear()` never deletes them), removed jarring `translateX(118px)` tray jump under cursor, and fired `onBayFocus` at `0ms` latency before the parallel lift animation. Verified `6/6` exact bay picks (`[0, 1, 2, 3, 4, 5]`).
3. **Direct 3D Grab → Instant In-Place Drag-Swap & 0ms Pull-Out Remove**: At `6px` drag threshold on desktop, items lift `+22mm` with 1:1 `bay.worldToLocal()` pointer tracking, electric seam-blue target ring, and live bottom-dock prompts (`Release to swap P1-01 → Bay 04` / `Release now to remove P1-01 ×`). Verified instant in-place mesh swap (`P1-01 ↔ P4-01`, 0ms GLB reload), 0ms pull-out remove onto dock + 5s Undo restore, and `0` console/page errors.
4. **Mobile (`375×812`, `has_touch=True`) Full Touch Verification**: Verified `scrollWidth === 375` (`0px` overflow), compact `41px` topbar with `Close Lid 0°` + `← Exit 3D (Esc)` inside `375px`, `canvas.style.touchAction === 'none'`, unobstructed `309px` (`38vh`) 3D tray, horizontal in-bay swipe quick-swap (`>=24px`, `|dx| > 1.3*|dy|`), direct 3D bay touch-tap opening `position: fixed; z-index: 75` bottom sheet (`cardTop: 417px > stageBottom: 309px`, outside `stageCol` stacking context), `44px` Remove tap target (`P1-01 → None`), Undo restore, and `0` page errors.

