# Verification Report · home-core-showcase (L5@v02 · V04 Winner Finalization)

- **Branch:** `ag/home-core-showcase-L5v02`
- **L5 Source of Truth:** `L5_home-core-showcase_v02_手册.md` (V04 Winner adopted from CAP=75000 V1 round; ~28,400 / 75,000 used)
- **Scope:**
  - `web/sections/home-core-showcase/home-core-showcase.html` + `home-core-showcase.css` + `home-core-showcase.js`
  - `web/templates/home-core-showcase.json`
  - `links/LINKS.md` + `deferred/def-hcs-*/PROPOSAL.md` (Formal Bundle/MTO/Scene 3D models & un-opened workers remain `DEFERRED`)
- **Cross-Template Dependency:** Registered via `code_checklist.py dep` (`hero-bridge → home-core-showcase:web/sections/home-core-showcase/home-core-showcase.html`, root `#home-core-showcase`).

## 1. V04 Parameter Lock & Playwright Chromium Runtime Verification (`1440×900` & `375×812`)

| Criterion | L5@v02 Spec (V04) | Measured Result | Status |
| :--- | :--- | :--- | :---: |
| Block 01 Main/Peek Ratio | `84 : 16` (`~15.8%`) | `peekPct: 15.8%` | **PASS** |
| Breath Spacer (D / M) | `52px / 32px` | `52px` (`1440`) / `32px` (`375`) | **PASS** |
| 1440 MTO Dormant Top & Height | `mtoTop = 542px`, `<= 236px` | `mtoTop: 542px`, `mtoH: 220px` | **PASS** |
| Transition Duration | `180ms` (`?sv_motion=off = 0ms`) | `--svd-dur: 180ms; --sv-dur: 180ms` | **PASS** |
| Mobile 375px Single Primary CTA | `visiblePrimaryCtaCount === 1`, `scrollWidth === 375` | `visiblePrimaryCtaCount: 1`, `scrollWidth: 375` | **PASS** |
| Idle WebGL / Console Errors | `0` idle canvases, `0` console errors | `hotCanvasesIdle: 0`, `console_errors: 0` | **PASS** |
| Sline Static Audit & Locales | 0 `{{#comment}}`, 0 Liquid `{% ... %}`, 0 raw hex, no overwrite `locales/en.json` | `SLINE_CLEAN_0_ERRORS`, `STRICT_HEX=1` PASS, pure code zip | **PASS** |
| `_trial/` Cleanup | All V1 `_trial/` artifacts removed | 0 `_trial/` paths in repo/sandbox | **PASS** |

## 2. Three-End Final Delivery Artifacts (`theme/home-core-showcase/antigravity/`)
- `FINAL_home-core-showcase_L5v02.md`
- `VERIFY_home-core-showcase_v02.md`
- `home-core-showcase_L5v02_final_shopline.zip` (`--strip web/` pure code incremental package, zero `locales/en.json`)
- `hcs_L5v02_1440x900.png`, `hcs_L5v02_375x812.png`
