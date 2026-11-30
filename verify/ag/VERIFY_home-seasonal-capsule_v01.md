# Verification Report · home-seasonal-capsule (L5@v01 · B0 Baseline · L4 Re-Submission)

- **Branch:** `ag/home-seasonal-capsule-L5v01` (PR #24)
- **L5 Source of Truth:** `L5_home-seasonal-capsule_v01_手册.md` + `AGENT_ASSET_REGISTRY_home-seasonal-capsule.md` + `sv-dna-global-kit` (`L5@v01`) + `contracts/ENDPOINTS.md` (v3.5) + `PALETTE v1.2.1`
- **L4 Hold Remediation Summary:**
  - **AMBER Fixed (Hex + `rgb()` Accent):** `sv-seasonal-capsule.js` now validates both 6-digit Hex (`new RegExp('^\\x23[0-9a-fA-F]{6}$')`, zero `STRICT_HEX=1` false positive) and `rgb(...)` from `market-festival` Worker.
  - **AMBER Fixed (Radius):** `.sv-sc-card` `border-radius` aligned to `var(--sv-radius, var(--svd-chamfer, 2px))`.
  - **AMBER Fixed (Contracts & `hashchange`):** Aligned `market-festival` route to `GET /market/active` per `contracts/ENDPOINTS.md` v3.5; added `hashchange` listener for `?sv_motion=off`.

## 1. Static & Gate Verification

| Gate / Check | Result | Details |
| :--- | :---: | :--- |
| `STRICT_HEX=1 bash scripts/check_gates.sh` | **PASS** | 0 raw hex, 0 Hot / 0 WebGL / 0 GLB, all v3.6 gates green |
| `scripts/paths_check.py` / `scripts/links_check.py` / `scripts/global_scan.py` | **PASS** | `GLOBAL_SCAN: DONE`, `NEW_GLOBAL: none`; `sc-wk-season`/`sc-wk-ship`=`LINKED`, `sc-wk-catalog` (`def-sc-wk-catalog-01`) & `sc-pg-routes` (`def-site-routes-01`) = `DEFERRED` |
| Sline Static Audit & Brand Check | **PASS** | 0 `{{#comment}}`, 0 Liquid `{% ... %}`, 0 `<link rel="stylesheet">`; valid Sline `| asset_url()` / `| default(...)` / `| money()`; 0 comments exposed; `Space Vanta` locked `translate="no" class="notranslate"` (`brandLockedCount: 1`) |
| Locales Hygiene | **PASS** | Zero overwrite `locales/en.json` in Shopline zip; pure JSON patch at `delivery/ag-home-seasonal-capsule-L5v01/locales_en_patch_home-seasonal-capsule.json`; built-in US-EN defaults |
| Shopline OS 3.0 Live Upload Check | **Ready for User Upload** | Pure code zip `home-seasonal-capsule_L5v01_increment_shopline.zip` updated on Drive (`1RPCAkFAs0Pu-EnyUPUySsiLRG0XSJNmX`) for live Theme Editor compile & preview sign-off |

## 2. Playwright Chromium Runtime Verification (`1440×900` & `375×812`)

| Criterion | Measured Result | Status |
| :--- | :--- | :---: |
| **0px Dormant Gate (Regular Day)** | `getBoundingClientRect().height === 0` (`capsule_dormant_zero_px`) | **PASS** |
| **E2 Active (`enabled && reviewed` + Hex Accent)** | `state: "capsule_e2_active"`, `#2468E8` Hex accent accepted & applied to `--sv-season-accent`, `#2 C3` `Order by Dec 18 · HK Cutoff`, 4 non-food PC-2 cards (`allNonFood: true`, `plusBtnCount: 0`, `border-radius: 2px`) | **PASS** |
| **SEO & Zero 3D Budget** | `h1Count: 0`, `h2Count: 1`, `canvasCount: 0`, 0 food items, 0 countdown, 0 Hot / 0 WebGL | **PASS** |
| **Mobile 375px & G-0 Socket** | `scrollWidth === 375`, `cardWidthVw: 76.0%`, G-0 `childNodes.length === 0` | **PASS** |
| **Six Kill-Switches (`search` + `hash`)** | `?sv_season=off&sv_agent=off#?sv_motion=off&sv_kv=off&sv_3d=off` → `height === 0`, `state: "capsule_season_off"`, `g0Count === 0`, `motionAttr === "off"`, `console_errors === 0` | **PASS** |

## 3. Artifacts Synced to Drive (`theme/home-seasonal-capsule/antigravity/`)
- `VERIFY_home-seasonal-capsule_v01.md` (`1z9LS6RpPKFEzXEl_Vu9w4Mvh80V5_DV-`)
- `home-seasonal-capsule_L5v01_increment_shopline.zip` (`1RPCAkFAs0Pu-EnyUPUySsiLRG0XSJNmX`)
- `locales_en_patch_home-seasonal-capsule.json` (`1hC8NLPYp1dyi86LUsw4MEkxwIZR55HS-`)
- `sc_1440_active.png`, `sc_375_active.png`
