# VERIFY_scene-bundle-fusion_v01.md

- **Branch**: `ag/scene-bundle-fusion-L5v01`
- **Modules**: `sv_routine_fusion_v01` (`L5@v01` · `NO_VARIANT`) + `sv_scene_routine_v01` (`L5@v01`) + `sv_bundle_workspace_v01` (`L5@v01`)
- **Date**: 2026-12-01 (L4 HOLD Fix Revision — RED-1/2 & AMBER-1/2/3 Closed)
- **Note**: Per user instruction, Shopline theme merge/upload live test is **not executed** in this round; all local static, syntax, schema, CI gates, and Playwright 1440px/375px verification suites are executed and passed.

## 1. L4 HOLD Closure Summary (2 RED + 3 AMBER)
| Item | Root Cause & Fix | Verification |
| :--- | :--- | :---: |
| **RED-1** | Restored full Global Cart + OV-1B L4 PASS runtime (`21,841 B`, `/cart.js` hydration, `whenReady`, `change`, `updateNote`, `renderDrawer`, `openDrawer`, `closeDrawer`, `triggerCheckout`, `setShippingProgress`, `getState`, `fetchCart`, `hydrate`) into `web/public/sv-cart/sv-cart.js` and incrementally merged `addBatch()` + `sv:m02-pulse` (`25,688 B`). Source snapshot preserved in `code-checklist/source-keep/`. | **PASS** (Playwright verified all 11 Global Cart APIs + `addBatch` + `sv:m02-pulse` + `updateNote` zero regression) |
| **RED-2** | Fixed Hot-state `<canvas>` occlusion: set `.sv-rf-stage__canvas` to `pointer-events: none; z-index: 1;` and `.sv-rf-stage__cold` to `position: relative; z-index: 2;`. Added `public/sv-model/bundle/` `L3r2-B` mount adapter + `3000ms` timeout silent degradation to `stage_3d_static_locked` (`Cold 2D Zero-Reset`) in `sv-fusion-tray.js`. | **PASS** (Playwright default `?sv_3d=on` Hot state: Bay 1 `[Swap]` & `[Remove]` both responded without canvas interception; after `3200ms` auto-degraded to `stage_3d_static_locked`) |
| **AMBER-1** | Aligned `sv-bundle-workspace` tier rail to L5@v01 §1 (`T1 · 3 Items` -> `T2 · 4 Items + Privilege` -> `T3 · 5 Items + Privilege` -> `T4 · 6 Full Bays`). Updated `renderCrossPool()` to filter `c.pool !== activePoolId` within `visiblePoolIds` (5-pool cross on US/GB; Pool 4 <-> Pool 5 mutual cross on CA). | **PASS** (Playwright verified US cross-pool origins `!= pool_1` & CA cross-pool origins `=== pool_5`) |
| **AMBER-2** | Wrapped dynamic brand words (`Scene` in `Synced from Scene`, `Bundle` in `Added 6-Bay Bundle Box`, and `page.routines.json` headings/subtitles) in `<span translate="no" class="notranslate">` via safe DOM nodes. | **PASS** (Playwright asserted `span[translate="no"].notranslate` on dynamic echoes) |
| **AMBER-3** | Re-ran `STRICT_HEX=1 scripts/check_gates.sh`, `paths_check.py`, `links_check.py`, `global_scan.py`, and Playwright 1440/375; synced all updated code & `VERIFY_scene-bundle-fusion_v01.md` to Drive. | **PASS** |

## 2. Script Load Order (`layout/theme.html` Prerequisite)
- `web/layout/theme.html` (line 15) renders `{{#component "sv-dna-head" /}}`, which loads `sv-dna/sv-core.js`, `sv-dna/dna.runtime.js`, **`sv-cart/sv-cart.js` (full Global Cart + OV-1B + `addBatch` runtime)**, and `sv-driver/sv-driver-hub.js` with `defer` in exact DOM order prior to any section script (`sv-routine-draft.js` -> `sv-fusion-*.js` -> `sv-scene-routine.js` / `sv-bundle-workspace.js`).

## 3. L3 / L4 / L5 Drive Path Alignment (Protocol 11 §2)
- L3 (`5/5` SHA256 OK) + L4 (`3/3` OK) + L5@v01 (`10/10` OK) + `20` implemented `web/` source files + `VERIFY_scene-bundle-fusion_v01.md` (**38 files total**) synced to Google Drive under `sv-theme/{routine-fusion,scene-routine,bundle-workspace}/X/X/`.

## 4. Verification Matrix (V-01..V-12)
| Gate | Verification Scope | Result |
| :--- | :--- | :---: |
| V-01 | `STRICT_HEX=1 scripts/check_gates.sh` (0 bare hex, path ownership, protected files) | PASS |
| V-02 | `scripts/global_scan.py` & `scripts/paths_check.py` (reused `sv-dna`, `sv-cart`, `sv-driver/sv-motion.css`, `sv-bundle`) | PASS |
| V-03 | `scripts/links_check.py` (5 `LINK|fusion-*` entries + `deferred/def-fusion-*/PROPOSAL.md`) | PASS |
| V-04 | JS syntax (`node --check` 8/8 files) + JSON/Sline `#schema` valid + 0 `{{!--` | PASS |
| V-05 | Brand terms (`SpaceVanta`, `Bundle`, `MTO`, `Scene`) locked `translate="no" class="notranslate"` (static + dynamic) | PASS |
| V-06 | **[刺1-A]** `/en-ca/` strict URL market isolation hides `Pool 1–3` & edible-only Scenes, lands on `Pool 4`, CA cross-pool Pool 4 <-> Pool 5 | PASS |
| V-07 | **[刺1-B]** `sv_routine_draft_v1` cross-page lossless handoff (Scene -> Bundle retains bays & Pool 5 engraving `A. CHEN`) | PASS |
| V-08 | **[刺1-C]** Below 4 items triggers zero-CLS `boundary_nudge` (fixed slot height delta <= 2px) | PASS |
| V-09 | **[刺1-D]** `?sv_3d=off` & `3000ms` mount timeout lock stage to `stage_3d_static_locked` (Cold 2D Zero-Reset); Scene Hero `0 WebGL`; Hot-state Bay 1 `[Swap]`/`[Remove]` unblocked | PASS |
| V-10 | **[刺2-A]** `A1` 3-click burst within `2.5s`: `dispatched === 1 && blocked === 2` (`SVCart.addBatch` + `sv:m02-pulse` + Global Cart zero regression) | PASS |
| V-11 | **[刺2-B]** `What Arrives` drawer 5/5 rounds deterministic focus restoration via `Esc`; `focus_bay` `llmCallsCount === 0`; `#sv-g0-circle` `childNodes.length === 0`; `crossPoolLimit = 2` enforced | PASS |
| V-12 | Playwright `1440px` & `375px` (`scrollWidth <= 375`, `1A` sticky 6-Bay Mini Strip visible, `Inspect 3D Box` focus restore, engraving input `16px`, 0 JS runtime errors) | PASS |
