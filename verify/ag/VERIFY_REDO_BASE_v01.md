# VERIFY_REDO_BASE_v01 — Wave 1 Base Redo & L5@v02 Pre-Embed Verification Report

- **Branch**: `ag/redo-base-v01` (clean branch off `origin/main` `fe170ea`)
- **Milestone**: Wave 1 (`REDO-BASE-v01` — P0 Blocker Remediation `R-01`–`R-05` + Business/Product Mode Restoration + Five-Domain `data-sv-domain` & Dormant `data-sv-fx` Pre-Embed)
- **Wave 1 Activation Gate**: `<html ...>` intentionally carries **NO** `data-sv-fx-tier="r3"` (`html_r3_tier === null` verified across all 10 routes). Wave 2 (`L5@v02` r3 typography animations) stays strictly dormant until Gemini issues `REDO_BASE_v01 = PASS` and user approves activation.
- **Verification Harness**: Local `127.0.0.1` Playwright Chromium `159.0.8154.6` rendering the full built theme `spacevanta-theme-v1-3-2.zip` WITH real platform `public/base/index.css` loaded ahead of SV CSS (to verify AAA contrast overrides against real storefront specificity).
- **Theme Test Package**: `spacevanta-theme-v1-3-2.zip`
  - **File Count / Size**: `1,201` files · `5.41 MB` (overlaid onto `spacevanta-theme-v1-3-1.zip` SHA256 `32ef03850b5f817b1d080f54ebe47b81e0e7672d6fdaac3ed73d0344affdc910`, `0` native `main-*`/`customers-*`/Checkout files modified)
  - **SHA256**: `5a4ac6f6cb4b79646febb1d6915ed0630aa13107a23a9b8fde0b4a5403c4570b`
  - **Drive ID**: `1tpL5IItcHLcibk-GOUYLrsyne2Egegoh`
- **Full Dual-Viewport Screenshot Archive**: `redo-base-v01-screenshots.zip`
  - **SHA256**: `4d16cee085b9c9b81dd8d79b8ec3e84977d6c1be79a6dc0475cd1e4ba422c9d9`
  - **Drive ID**: `1DLz38ym2s9lK_gJXZH7wu7R0CYiKXbHi`

---

## 1. R-01 ~ R-05 Blocker Remediation Matrix

| Item | Rejection Defect (R1) | Root Cause Identified | Wave 1 Remediation Implemented | Verified Result |
| :--- | :--- | :--- | :--- | :--- |
| **R-01** | Dead / unlinked `catalog` feed & missing theme routes | `sv_endpoint_catalog` had no placeholder Worker contract or graceful degradation; unlinked `textureThumbUrl` pointed to external assets before local `#sv-cold-asset-map`. | Upgraded `CatalogFeedAdapter.js` v2.0.0 with `sv_endpoint_catalog` placeholder mode (`L-CATALOG-01` registered `DEFERRED|catalog` in `links/LINKS.md`), `3000ms` `AbortController` timeout + silent fallback, local `#sv-cold-asset-map` priority, and verified `156/156` `asset_url()` refs resolve with zero 404s. | **PASS** — `0` HTTP 404s, `0` broken images across all 10 routes; all 3 Worker states verified. |
| **R-02** | Bamboo-rack photo cloned across 9 Bundle cards & right tray slots | `sv-bundle-pool06.js` fell back to `photos.pool1` (`sv-home-fusion-coffee.webp`) when seed lacked `image`; 13 byte-cloned `.webp` copies existed under `sv-mto-*`/`sv-privilege-*`/`sv-scene-*`. | Deleted all 13 byte-cloned `.webp` files; routed Bundle, Home Fusion, Scene, MTO, Privilege & Collection exclusively through `CatalogFeedAdapter.resolveCardImage()` (live Worker image -> bespoke local 4000K `#sv-cold-asset-map` WebP -> deterministic word-wrapped warm-paper 4000K SVG specimen placeholder). | **PASS** — `45/45` distinct catalog images, `9/9` distinct Bundle cards, `3/3` distinct sidebar slots, `bambooRackReuseCount === 0`, `24/24` distinct Collection cards. |
| **R-03** | Exposed internal ERP jargon (`T5 Cold-Traffic`, `4+1 Hybrid`, `TRACK A/B`, `POOL 1-5`, `P1-01..P5-05`, `No 3D Required`, `6-BAY TRAY`) & `HK$` / `hk` default | Hardcoded copy in HTML/JS templates + `sv_default_market: "hk"` in `theme.config.json` / `theme.schema.json` + `"HKD"` fallback in `sv-hero-bridge.js`. | Scrubbed all forbidden internal jargon across `web/sections/`, `web/public/`, and seeds; set `sv_default_market` default to `"us"`; stripped `"HKD"` fallback; unified support email to `customer_service_center@spacevanta.com`; preserved Dongguan sole-operator & HK Stripe-only verbatim disclosures. | **PASS** — `0` forbidden jargon hits in rendered `document.body.innerText` across all 10 routes; `0` `HK$`/`HKD` exposure; CA route renders `C$` CAD cleanly. |
| **R-04** | Black-on-black / invisible CTA buttons & low-contrast DDP topbar link | (1) Platform `base/index.css` `a:not(.button)` (`(0,1,1)`) overrode single-class SV button links (`(0,1,0)`). (2) `sv-dna-head.html` unconditionally emitted `rgb({{ settings.sv_dna_ink.red }}, ...)` which evaluated to invalid `rgb(, , )` when RGB subfields were absent, wiping `--svd-ink`/`--svd-paper`. | (1) Guarded each `--svd-*` RGB override in `sv-dna-head.html` with `{{#if settings.*.red}}`. (2) Lowered base link specificity to `:where([data-sv-domain]) a` in `dna.primitives.css` & `sv-layout.css`. (3) Locked compound `[data-sv-domain] a.sv-btn--solid` & `.sv-hdr-ddp a` AAA guards (`var(--svd-paper) !important` on `--svd-ink` / `--svd-gunmetal`). | **PASS** — Computed Chromium contrast against real `base/index.css`: **13.94:1 AAA** on all solid ink CTAs (`rgb(247,241,231)` on `rgb(37,35,33)`) and **10.91:1 AAA** on gunmetal DDP topbar (`rgb(247,241,231)` on `rgb(49,53,64)`). |
| **R-05** | Certification badge noise, floating stickers, and heavy Policy pages | Floating green `Lab-Verified` stickers cluttered Hero/Bundle/Privilege/Collection cards; DDP bar repeated `Lab-Verified`; Policy pages used 2-column `1400px` layout and `body[data-sv-domain]` bled into global header. | Removed all card-corner `Lab-Verified` stickers; de-noised Hero & DDP topbar (`certCountFirstViewport === 0 <= 2`); moved batch refs into calm monospace spec lines; converted Policy/Lab/System pages to isolated `main[data-sv-domain="policy-lite"]` single-column `760px` warm-paper reading layout (`0%` metal, `0%` aura, `0` animation). | **PASS** — `certCountFirstViewport === 0`, `cornerStickers === 0`, `policy-lite` container = `760px`, `animationName === "none"`, global header unaffected at full `1400px`. |

---

## 2. Dual-Viewport Local Playwright E2E Audit (`1440x900` & `375x812`)

| Route | Domain Attribute | `html` `r3` Tier | Desktop Overflow | Mobile Overflow | Min CTA Contrast | Visible / Broken Imgs | Jargon / JS Errors / 404s | Screenshots |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/` (Home) | `home` | `null` (dormant) | `0px` | `0px` | `10.91:1` (DDP) / `13.94:1` (CTA) | `9 / 0` | `0 / 0 / 0` | `01_home_desktop_1440x900.png`, `01_home_mobile_375x812.png` |
| `/pages/bundles` | `business-standalone` | `null` (dormant) | `0px` | `0px` | `10.91:1` (DDP) / `13.94:1` (CTA) | `13 / 0` | `0 / 0 / 0` | `02_bundle_desktop_1440x900.png`, `02_bundle_mobile_375x812.png` |
| `/pages/routines` | `business-standalone` | `null` (dormant) | `0px` | `0px` | `10.91:1` (DDP) / `13.94:1` (CTA) | `8 / 0` | `0 / 0 / 0` | `03_scene_desktop_1440x900.png`, `03_scene_mobile_375x812.png` |
| `/pages/made-to-order` | `business-standalone` | `null` (dormant) | `0px` | `0px` | `10.91:1` (DDP) / `13.94:1` (CTA) | `4 / 0` | `0 / 0 / 0` | `04_mto_desktop_1440x900.png`, `04_mto_mobile_375x812.png` |
| `/pages/privilege` | `business-standalone` | `null` (dormant) | `0px` | `0px` | `10.91:1` (DDP) / `13.94:1` (CTA) | `4 / 0` | `0 / 0 / 0` | `05_privilege_desktop_1440x900.png`, `05_privilege_mobile_375x812.png` |
| `/collections/all` | `commerce` | `null` (dormant) | `0px` | `0px` | `10.91:1` (DDP) / `13.94:1` (CTA) | `25 / 0` | `0 / 0 / 0` | `06_collection_desktop_1440x900.png`, `06_collection_mobile_375x812.png` |
| `/products/yunnan-drip` | `commerce` | `null` (dormant) | `0px` | `0px` | `10.91:1` (DDP) / `13.94:1` (CTA) | `1 / 0` | `0 / 0 / 0` | `07_pdp_desktop_1440x900.png`, `07_pdp_mobile_375x812.png` |
| `/cart` | `commerce` | `null` (dormant) | `0px` | `0px` | `10.91:1` (DDP) / `13.94:1` (CTA) | `1 / 0` | `0 / 0 / 0` | `08_cart_desktop_1440x900.png`, `08_cart_mobile_375x812.png` |
| `/pages/shipping-ddp-guarantee` | `policy-lite` | `null` (dormant) | `0px` | `0px` | `10.91:1` (DDP) | `1 / 0` | `0 / 0 / 0` | `09_policy_lite_desktop_1440x900.png`, `09_policy_lite_mobile_375x812.png` |
| `/pages/quality-lab-reports` | `policy-lite` | `null` (dormant) | `0px` | `0px` | `10.91:1` (DDP) / `13.94:1` (CTA) | `1 / 0` | `0 / 0 / 0` | Verified headless (`760px` static archive) |

All 18 PNG screenshots are stored in `verify/ag/screenshots/redo-base-v01/`.

---

## 3. Business Model, Cross-Page Handoff & Product Mode Verification

- **Home Scene × Bundle Interactive Fusion Deck**: `4/4` unique catalog SKU images rendered live; clicking inline swap button dynamically mutates the Bundle CTA URL from `?scene=scene-30cm-coffee&preset=P1-01%2CP1-02%2CP4-01%2CP5-01&from=home` to `?scene=scene-30cm-coffee&preset=P1-02%2CP1-02%2CP4-01%2CP5-01&from=home` (`swapChangedPreset: true`).
- **Bundle URL Handoff Continuity**: Opening `/pages/bundles?scene=scene-30cm-coffee&preset=p1-01,p1-02,p2-01,p3-01,p4-01&from=home` pre-populates box slots and shows continuity banner `"Loaded your 30cm Micro Coffee Bar selection — swap any piece below."`.
- **Canada Month-1 Non-Food Route Gate (`/en-ca/pages/bundles`)**:
  - `Coffee & Tea (Soon in CA)`, `Quick Breakfasts (Soon in CA)`, `Clean Snacks (Soon in CA)` locked (`disabled: true`).
  - `Bar & Tabletop` auto-selected (`selected: true`), `Custom Gifts (7-Day)` open, CA gate banner visible (`caNoticeVisible: true`), and all rendered prices display CAD (`C$48.96`, `C$43.52`, `C$38.08`, `C$32.64`).
- **Scene Immersive Lookbook (`/pages/routines`)**: `5/5` unique lineup thumbnails; clicking the Packaging Transparency drawer and toggling `Original Source Pack` <-> `Dongguan English Over-Label` swaps the visual comparison image (`pkgDrawerToggled: true`); Bundle CTA carries `?scene=coffee-corner-30cm&preset=P1-01%2CP1-02%2CP4-01%2CP3-01%2CP5-01&from=scene`.
- **MTO Dual Studio (`/pages/made-to-order`, `U1-mto-R1` compatible)**: `3/3` unique Express Studio cards (bespoke 4000K renders + warm-paper specimen placeholder); clicking `UK 0% Duty Route` switches tariff matrix & active market pill to `UK` (`ukTariffSwitched: true`, `matrixHasUk: true`).
- **Privilege Hub (`/pages/privilege`)**: Bright-seam 3-node privilege axis + `3/3` unique `$0` seasonal tasting wall cards with `0` corner stickers and `Z1` AAA buttons.
- **Policy-Lite Compliance (`/pages/shipping-ddp-guarantee`)**: `main[data-sv-domain="policy-lite"] .sv-container` = `760px` (`within760px: true`), `animationName: "none"`, verbatim Dongguan operator (`Guangdong Kongjian Cross-border E-commerce Logistics Co., Ltd.`, `USCC: 91441900MAD1567G0A`) and Hong Kong Stripe-only disclosure (`CHINA SHIPPING GROUPS LIMITED ... solely for Stripe`) verified present.

---

## 4. `catalog` Worker Dual-State Verification Logs (Local `127.0.0.1` Harness)

### State A — Default Unlinked Placeholder Mode (`sv_endpoint_catalog = ""`)
```json
{
  "mode": "placeholder_unlinked",
  "endpointConfigured": false,
  "lastStatus": "unlinked_placeholder_mode",
  "lastLatencyMs": 52,
  "total45Count": 45,
  "total45UniqueImgs": 45,
  "bambooRackReuseCount": 0
}
```

### State B — Live Mock Catalog Worker (`GET http://127.0.0.1:<port>/mock-catalog-live/catalog/bundle-pool` -> `200 OK`)
```json
{
  "mode": "worker_catalog_live",
  "endpointConfigured": true,
  "lastStatus": "ok",
  "lastLatencyMs": 62,
  "firstItemLabRef": "CNAS-LIVE-2026-01",
  "firstItemPriceMinor": 1950,
  "firstItemFormatted": "$19.50"
}
```

### State C — Timeout Degradation (`GET http://127.0.0.1:<port>/mock-catalog-timeout/catalog/bundle-pool` -> `3600ms` delay > `3000ms` AbortController)
```json
{
  "mode": "worker_timeout_fallback",
  "endpointConfigured": true,
  "lastStatus": "timeout_gt_3000ms",
  "lastLatencyMs": 3001,
  "measured_elapsed_ms": 4189,
  "cardCount": 9,
  "uniqueImgs": 9,
  "hasPlaceholderToken": false,
  "blankScreen": false
}
```

---

## 5. Permanent Hard Locks & Static Audits

- **`LOCK-Z0` (Checkout & Platform Native Isolation)**: `0` files modified under `/checkout*`, `sections/main-*`, or `sections/customers-*`.
- **`LOCK-Z1` (Transaction Zone Zero Animation)**: `[data-sv-zone="Z1"] [data-sv-submit-box]` computed `animationName: "none"`, `transitionDuration: "0s"`.
- **`STRICT_HEX=1` Token Compliance**: `0` bare hex literals across all added/modified lines in `web/sections/`, `web/components/`, `web/blocks/`, and `web/public/**/*.css` (excluding `dna.css` / `dna.tokens.css`).
- **Sline Syntax Audit**: `0` single-quote expressions, `0` forbidden filters (`limit()`/`truncate()`), `0` missing `/` on `{{#else /}}` or `{{#else if ... /}}` across all `web/**/*.html` files.
- **Dormant Wave 2 Pre-Embed Confirmation**: Five-domain `data-sv-domain` attributes, dormant `sv-driver/fx/sv-fx-typo-r3.css`, `REGISTRY.json` (`DORMANT_WAVE1_HOOK_ONLY`), and `data-sv-fx="typo-curtain|typo-seam|typo-stagger"` DOM hooks are cleanly pre-mounted while `<html>` carries **NO** `data-sv-fx-tier="r3"`.
