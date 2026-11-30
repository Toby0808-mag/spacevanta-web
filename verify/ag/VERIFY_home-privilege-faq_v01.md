# Verification Report · home-privilege-faq (L5@v01 · B0 Baseline)

- **Branch:** `ag/home-privilege-faq-L5v01`
- **L5 Source of Truth:** `L5_home-privilege-faq_v01_手册.md` + `AGENT_ASSET_REGISTRY_home-privilege-faq.md` + `sv-dna-global-kit` (`L5@v01`) + `PALETTE v1.2.1`
- **Scope:**
  - `web/sections/sv-privilege-faq/sv-privilege-faq.html`
  - `web/public/sv-privilege-faq/sv-privilege-faq.css` + `sv-privilege-faq.js`
  - `delivery/ag-home-privilege-faq-L5v01/GLOBAL_SCAN.md` + `locales_en_patch_home-privilege-faq.json` (pure JSON incremental patch — zero overwrite `locales/en.json`)
  - `links/LINKS.md` (`shipping-intelligence` / `mto-status` / `promotion` = `LINKED`; `pf-pg-routes` = `DEFERRED` `def-site-routes-01`)
  - Fixed global layer read-only reuse: `web/public/sv-dna/` & `web/components/sv-dna-head/body.html` (`#1 A1`, `#2 C2/C4`, `#5` anti-middot, `#6 FB-1/FB-6`, global G-0)

## 1. Playwright Chromium Runtime Verification (`1440×900` & `375×812`)

| Criterion | Measured Result | Status |
| :--- | :--- | :---: |
| **Desktop 58%/42% Split & Zero Raster/3D** | `faqPct: 56.1%` / `cardPct: 40.7%` (+40px gap), `faqCount: 5`, `faqJsonLdCount: 1` (single SSR `FAQPage` JSON-LD), `h1Count: 0`, `imgOrCanvasCount: 0` (0 Hot / 0 WebGL / 0 Raster) | **PASS** |
| **Hitboxes & Input Ergonomics** | `<summary>` `48px` (`>=48px`), `#2 C2` `.sv-input` `fontSize: 16px` (`>=16px`), `#1 A1` submit `44px` (`>=44px`, 2px chamfer + hover 1px Seam aura=true) | **PASS** |
| **2.5s Idempotency & C4 Singleton Toast** | 3 rapid submits within 2.5s → `dispatched === 1 && blocked === 2`, singleton `toastCount === 1`, single global `srLiveCount === 1`, `state: "privilege_idempotent_locked"` | **PASS** |
| **#5 Anti-Middot & 3s Timeout** | Middle slot hidden → `firstBefore: "none"`, `thirdBefore: "·"` (0 orphan `· ·`); 3s timeout collapses `.sv-pf-meta` while preserving static Q&A | **PASS** |
| **Mobile 375px & G-0 Clearance** | `scrollWidth === 375`, Desktop Ecosystem `ecoPadRightPx: 128px` (`>=120px`), Mobile `padBottomPx: 64px` (`+ env(safe-area-inset-bottom)`), G-0 `childNodes.length === 0`, `Space Vanta` `translate="no" class="notranslate"` (`brandLockedCount: 2`) | **PASS** |
| **Six Kill-Switches (`search` + `hash`)** | `?sv_season=off&sv_agent=off#?sv_motion=off&sv_kv=off&sv_3d=off` → `g0Count === 0`, `motionAttr === "off"`, `seasonAttr === "off"` | **PASS** |
| **Static Gates & Sline Hygiene** | `SLINE_CLEAN=0_ERRORS` (0 `{{#comment}}` / 0 Liquid), `STRICT_HEX=1 check_gates.sh` PASS, `paths_check.py` PASS, `links_check.py` PASS, `console_errors === 0` | **PASS** |

## 2. Artifacts Synced to Drive (`theme/home-privilege-faq/antigravity/`)
- `VERIFY_home-privilege-faq_v01.md`
- `home-privilege-faq_L5v01_increment_shopline.zip` (`--strip web/` pure code incremental package, zero `locales/en.json`)
- `locales_en_patch_home-privilege-faq.json`
- `pf_1440_idle.png`, `pf_375_idle.png`
