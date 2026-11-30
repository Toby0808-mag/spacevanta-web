# Verification Report · home-privilege-faq (L5@v01 · B0 Baseline · L4 Re-Submission)

- **Branch:** `ag/home-privilege-faq-L5v01` (PR #25)
- **L5 Source of Truth:** `L5_home-privilege-faq_v01_手册.md` + `AGENT_ASSET_REGISTRY_home-privilege-faq.md` + `sv-dna-global-kit` (`L5@v01`) + `contracts/ENDPOINTS.md` (v3.5) + `PALETTE v1.2.1`
- **L4 Hold Remediation Summary:**
  - **RED Fixed:** Replaced Ecosystem nodes `01..05` in `web/sections/sv-privilege-faq/sv-privilege-faq.html` with official truth: `01 Space Vanta · Live now` / `02 Space Express · Planned` / `03 Space Life · Planned` / `04 Space Tech · Planned` / `05 Space Capital · Planned` (all brand names locked `translate="no" class="notranslate"`).
  - **AMBER Fixed (Radius):** `.sv-pf-card` `border-radius` aligned to `var(--sv-radius, var(--svd-chamfer, 2px))`.
  - **AMBER Fixed (Contracts & `hashchange`):** Aligned `sv-privilege-faq.js` to `contracts/ENDPOINTS.md` v3.5 (`shipping` → `GET /deadline` reading `etaText`, `mto` → `GET /health`, `promotion` → `SV.api.url('promotion', 'api/promotion/proxy/earn/checkin')` backed by `sv-dna-body.html` `data-endpoint-promotion="{{ settings.sv_endpoint_promotion }}"`); added `hashchange` listener for `?sv_motion=off`.

## 1. Static & Gate Verification

| Gate / Check | Result | Details |
| :--- | :---: | :--- |
| `STRICT_HEX=1 bash scripts/check_gates.sh` | **PASS** | 0 raw hex, 0 Hot / 0 WebGL / 0 Raster, all v3.6 gates green |
| `scripts/paths_check.py` / `scripts/links_check.py` / `scripts/global_scan.py` | **PASS** | `GLOBAL_SCAN: DONE`, `NEW_GLOBAL: none`; `pf-wk-ship`/`pf-wk-mto`/`pf-wk-promo`=`LINKED`, `pf-pg-routes`=`DEFERRED` (`def-site-routes-01`) |
| Sline Static Audit & Brand/SEO Check | **PASS** | 0 `{{#comment}}`, 0 Liquid `{% ... %}`, 0 `<link rel="stylesheet">`; valid Sline `| asset_url()` / `| default(...)`; 0 comments exposed; `FAQPage` JSON-LD count = `1`; all `Space Vanta` & Ecosystem brand spans carry `translate="no" class="notranslate"` (`brandLockedCount: 6`) |
| Locales Hygiene | **PASS** | Zero overwrite `locales/en.json` in Shopline zip; pure JSON patch at `delivery/ag-home-privilege-faq-L5v01/locales_en_patch_home-privilege-faq.json`; built-in US-EN defaults |
| Shopline OS 3.0 Live Upload Check | **Ready for User Upload** | Pure code zip `home-privilege-faq_L5v01_increment_shopline.zip` updated on Drive (`1F_vtuWKSvXa56czxku-UIHcu4HfOupEF`) for live Theme Editor compile & preview sign-off |

## 2. Playwright Chromium Runtime Verification (`1440×900` & `375×812`)

| Criterion | Measured Result | Status |
| :--- | :--- | :---: |
| **Desktop 58%/42% Split & Zero Raster/3D** | `faqPct: 56.1%` / `cardPct: 40.7%`, `faqCount: 5`, `faqJsonLdCount: 1`, `h1Count: 0`, `imgOrCanvasCount: 0` | **PASS** |
| **Hitboxes & Input Ergonomics** | `<summary>` `48px`, `#2 C2` `.sv-input` `16px`, `#1 A1` submit `44px`, `.sv-pf-card` `border-radius: 2px` | **PASS** |
| **3 Rapid Clicks 2.5s Idempotency & C4 Toast** | `dispatched === 1 && blocked === 2`, singleton `toastCount === 1`, global `srLiveCount === 1` | **PASS** |
| **#5 Anti-Middot & 3s Timeout** | Middle slot hidden → `firstBefore: "none"`, `thirdBefore: "·"` (0 orphan `· ·`); static Q&A intact on timeout | **PASS** |
| **Mobile 375px & G-0 Clearance** | `scrollWidth === 375`, Desktop Ecosystem `ecoPadRightPx: 128px` (`>=120px`), Mobile `padBottomPx: 64px` (`+ safe-area`), G-0 `childNodes.length === 0` | **PASS** |
| **Six Kill-Switches (`search` + `hash`)** | `?sv_season=off&sv_agent=off#?sv_motion=off&sv_kv=off&sv_3d=off` → `g0Count === 0`, `motionAttr === "off"`, `seasonAttr === "off"`, `console_errors === 0` | **PASS** |

## 3. Artifacts Synced to Drive (`theme/home-privilege-faq/antigravity/`)
- `VERIFY_home-privilege-faq_v01.md` (`18IeR4NOJuOyBf1Z-WO1YevohJAGLHjCf`)
- `home-privilege-faq_L5v01_increment_shopline.zip` (`1F_vtuWKSvXa56czxku-UIHcu4HfOupEF`)
- `locales_en_patch_home-privilege-faq.json` (`1f8pI8_LvKMe4xTwSDv-uOMsWQ_EUHcE5`)
- `pf_1440_idle.png`, `pf_375_idle.png`
