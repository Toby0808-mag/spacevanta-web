# Verification Report · home-catalog-shelf (L5@v01 · B0 Baseline)

- **Branch:** `ag/home-catalog-shelf-L5v01`
- **L5 Source of Truth:** `L5_home-catalog-shelf_v01_手册.md` + `AGENT_ASSET_REGISTRY_home-catalog-shelf.md` + `PALETTE v1.2.1`
- **Scope:**
  - `web/sections/sv-catalog-shelf/sv-catalog-shelf.html` + `snippets/shelf-card.html` + `snippets/shelf-empty.html`
  - `web/public/sv-catalog-shelf/sv-catalog-shelf.css` + `sv-catalog-shelf.js`
  - `web/public/sv-cart/sv-cart.js` + `web/components/sv-cart/sv-cart-quick-select.html` (planned fixed paths per `web-paths.json`, zero Checkout changes)
  - `delivery/ag-home-catalog-shelf-L5v01/locales_en_patch_home-catalog-shelf.json` (pure JSON incremental patch — no overwrite `web/locales/en.json` packed in Shopline zip)
  - `links/LINKS.md` + `deferred/def-shelf-wk-catalog-01/PROPOSAL.md` + `deferred/def-site-routes-01/PROPOSAL.md`
  - `requests/V1/home-catalog-shelf-L5v01-v1.request.md` (`CAP: 75000`, awaiting review & approval before V1 run)
- **Cross-Template Dependency:** Registered via `code_checklist.py dep` (`hero-bridge → sv-catalog-shelf:web/sections/sv-catalog-shelf/sv-catalog-shelf.html`, root `#home-catalog-shelf`).

## 1. Playwright Chromium Runtime Verification (`1440×900` & `375×812`) & Sline Static Audit

| ID | Criterion | Measured Result | Status |
| :--- | :--- | :--- | :---: |
| **V-01** | 4-Col Single Row & SSR 3-Panel SEO | `singleRow4Cards: true`, `equalHeight: true`, `panelsInDom: 3`, `pdpLinksInDom: 24` (12 cards × media+info `<a>`), `h1Count: 0`, `h2Count: 1` | **PASS** |
| **V-02** | Mobile 375px Overflow & Hitboxes | `scrollWidth === 375`, `cardWidthVw: 76.0%` (`285px`), `[+]` `44×44px`, Tab height `44px`, half-sheet with `env(safe-area-inset-bottom)`, 0 private sticky bottom bar | **PASS** |
| **V-03** | Route A+ Single/Multi-SKU & P0 Drawer Fix | `initial_qs_display === "none"`; 3 rapid clicks on single-SKU `[+]` within 2.5s → `bagCount === "1"`; Multi-SKU `[+]` opens `display === "flex"` with populated title/options (`3` pills, `1` disabled sold-out) via `SVRootPortal` or standalone Shopline fallback; `X` / backdrop / `Escape` → `getComputedStyle(qs).display === "none"` & `document.activeElement === triggerBtn` (`true`) | **PASS** |
| **V-04** | Market Fallback & Brand Lock | Default `HK · HKD · English` (US-EN, Stripe HKD settlement, 0 FX math); `Space Vanta` locked with `translate="no" class="notranslate"` (`brandLockedCount: 1`) | **PASS** |
| **V-05** | 3s Timeout Degradation & Console | `svDegradePricingTimeout()` → `state: "pricing_timeout_hidden"`, 12 `[+]` buttons degrade to native PDP `<a>`, `console_errors: 0` (Desktop & Mobile) | **PASS** |
| **V-06** | PALETTE v1.2.1 & Zero Raw Hex | `STRICT_HEX=1` 0 raw hex, 0 Hot / 0 GLB (`canvasCount: 0`), `alpha <= 6%`, 0 literal `/pages/`, 0 hardcoded prices | **PASS** |
| **V-07** | Six Kill-Switches & G-0 Socket | `?sv_season=off&sv_motion=off&sv_agent=off` → `seasonAttr: "off"`, `motionAttr: "off"`, `g0Hidden: true` | **PASS** |
| **V-08** | Paths, Links & Checkout Exclusion | `paths_check.py` PASS, `links_check.py` PASS (`market-festival=LINKED`, `catalog`/`routes=DEFERRED`), 0 Checkout modifications | **PASS** |
| **V-09** | D-09 Order & Sline Remediation | Trust → Motivate → Remember; all `{{#comment}}` & Liquid `{% ... %}` tags = **0**; full `web/locales/en.json` removed (replaced by `locales_en_patch_home-catalog-shelf.json`); native `{{#stylesheet}}`, deferred `<script>`, 0 binary `asset_url()` images, full English self-contained `{{#schema}}` | **PASS (Code/Playwright/Sline) · Awaiting V1 Approval** |

## 2. Artifacts Synced to Drive (`theme/home-catalog-shelf/antigravity/`)
- `VERIFY_home-catalog-shelf_v01.md`
- `home-catalog-shelf_L5v01_V02_final_shopline.zip` (`--strip web/` pure code V02 final package, zero `_trial/`, zero `locales/en.json`)
- `FINAL_home-catalog-shelf_L5v01_V02.md`
- `locales_en_patch_home-catalog-shelf.json` (pure JSON incremental patch)

## 3. V1 Winner Promotion (`V02` · `L4_RESULT: PASS` · `_trial/` Cleaned)
- **Promoted Parameters (private `web/public/sv-catalog-shelf/sv-catalog-shelf.css` only):** `4:5` still-life ratio, `20px` card gap, `44px` vertical padding, `flex-start` tabs, warm subtle `[+]` fill (`var(--sv-shelf-subtle)`, `44×44px`), `160ms` motion (`?sv_motion=off` locked `0ms`), `2px` industrial chamfer (`var(--sv-radius, var(--svd-chamfer, 2px))`).
- **Fixed Layer & Checkout Untouched:** `public/sv-dna/`, `components/sv-dna-*` (`NO_VARIANT`), and Shopline Checkout zero diff.
- **`_trial/` Cleanup:** All `_trial/` build/comparison artifacts cleared (`0` `_trial/` paths in repo/sandbox).
- **Gate & Sline Verification:** `STRICT_HEX=1 check_gates.sh` PASS, `paths_check.py` PASS, `links_check.py` PASS, `global_scan.py` PASS, `SLINE_CLEAN=0_ERRORS` (0 `{{#comment}}` / 0 Liquid / 0 comments exposed).
- **Shopline OS 3.0 Upload:** V02 clean zip (`home-catalog-shelf_L5v01_V02_final_shopline.zip`, zero `_trial/`, zero `locales/en.json`) uploaded to Drive for final live Theme Editor compile & preview confirmation.
