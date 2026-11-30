# Verification Report · home-seasonal-capsule (L5@v01 · B0 Baseline)

- **Branch:** `ag/home-seasonal-capsule-L5v01`
- **L5 Source of Truth:** `L5_home-seasonal-capsule_v01_手册.md` + `AGENT_ASSET_REGISTRY_home-seasonal-capsule.md` + `sv-dna-global-kit` (`L5@v01`) + `PALETTE v1.2.1`
- **Scope:**
  - `web/sections/sv-seasonal-capsule/sv-seasonal-capsule.html`
  - `web/public/sv-seasonal-capsule/sv-seasonal-capsule.css` + `sv-seasonal-capsule.js`
  - `delivery/ag-home-seasonal-capsule-L5v01/locales_en_patch_home-seasonal-capsule.json` (pure JSON incremental patch — zero overwrite `locales/en.json`)
  - `links/LINKS.md` + `deferred/def-sc-wk-catalog-01/PROPOSAL.md`
  - Fixed global layer read-only reuse: `web/public/sv-dna/` & `web/components/sv-dna-head/body.html` (zero private buttons/toasts/aria-live/G-0)

## 1. Playwright Chromium Runtime Verification (`1440×900` & `375×812`)

| Criterion | Measured Result | Status |
| :--- | :--- | :---: |
| **0px Dormant Gate (Regular Day)** | `getBoundingClientRect().height === 0` (`capsule_dormant_zero_px`) | **PASS** |
| **E2 Active (`enabled && reviewed`)** | `state: "capsule_e2_active"`, 1px E2 top border, `#2 C3` `Order by Dec 18 · HK Cutoff`, 4 non-food PC-2 cards (`allNonFood: true`), `plusBtnCount: 0` (OQ-01=A whole-card `<a>` to PDP) | **PASS** |
| **SEO & Zero 3D Budget** | `h1Count: 0`, `h2Count: 1`, `canvasCount: 0`, 0 food items, 0 countdown, 0 Hot / 0 WebGL | **PASS** |
| **Mobile 375px & G-0 Socket** | `scrollWidth === 375`, `cardWidthVw: 76.0%`, G-0 `childNodes.length === 0`, `Space Vanta` `translate="no" class="notranslate"` (`brandLockedCount: 1`) | **PASS** |
| **Six Kill-Switches (`search` + `hash`)** | `?sv_season=off&sv_agent=off#?sv_motion=off&sv_kv=off&sv_3d=off` → `height === 0`, `state: "capsule_season_off"`, `g0Count === 0`, `motionAttr === "off"` | **PASS** |
| **Static Gates & Sline Hygiene** | `SLINE_CLEAN=0_ERRORS` (0 `{{#comment}}` / 0 Liquid), `STRICT_HEX=1 check_gates.sh` PASS, `paths_check.py` PASS, `links_check.py` PASS, `console_errors === 0` | **PASS** |

## 2. Artifacts Synced to Drive (`theme/home-seasonal-capsule/antigravity/`)
- `VERIFY_home-seasonal-capsule_v01.md`
- `home-seasonal-capsule_L5v01_increment_shopline.zip` (`--strip web/` pure code incremental package, zero `locales/en.json`)
- `locales_en_patch_home-seasonal-capsule.json`
- `sc_1440_active.png`, `sc_375_active.png`
