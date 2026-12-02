# VERIFY_mechanism-rules-hub_v01.md

- **Branch**: `ag/theme-mechanism-hub-v01`
- **Design Source (L5)**: `design/theme/mechanism-rules-hub/X/X/L5/v01/L5_mechanism-rules-hub_v01_施工对齐稿.md`
- **Variant Policy**: `NO_VARIANT`
- **Drive Sync**: `DRIVE_SYNCED: yes` (`DRIVE_BATCH3_SYNC_DONE=14`, with `SHA256SUMS.txt`)

## 1. Delivered Scope (Shopline OS 3.0)
- `web/templates/page.how-routines-work.json` (preserves legacy `web/templates/page.mechanism-bundles-statement.json` untouched)
- `web/sections/sv-mechanism-rules-hub/sv-mechanism-rules-hub.html`
- `web/public/sv-mechanism-hub/sv-mechanism-hub.css` (token-only `var(--sv-*)`, zero bare hex, low-tier readable document mode)
- `web/public/sv-mechanism-hub/sv-mechanism-hub.js` (pure DOM + `textContent`, zero HTML-string concatenation)
- `web/i18n/en.json` + 8 `web/i18n/*.schema.json` (`sv_mechanism_hub.*`)

## 2. L5@v01 Verification Summary
- **Fixed 301 Anchors & Sticky Pill Nav (`SFX-2`)**:
  - Semantic `<section>` IDs locked: `id="bundle-rules"`, `id="consolidation-rules"`, `id="mto-rules"`.
  - Sticky 3-anchor pills (`>= 44px` touch target) with `#hash` sync, click highlighting, and `?sv_motion=off` / `prefers-reduced-motion` instant `0ms` jump.
- **Zero Legacy Rules & Locked Current Business Wording**:
  - Zero `3%`, `7%`, `squeeze honey`, `Sold by`, `Space Express`, or self-testing claims.
  - Pillar 01: `5%` (3 pcs) / `8%` (4–5 pcs, Bay 6 `+$0 Privilege` tasting sample at 5 pcs) / `10%` (6 pcs) `Routine Saving`, `crossPoolLimit <= 2`, pre-discount original subtotal free-shipping rule.
  - Pillar 02: `Ship Together` single-parcel DDP consolidation (regular + Pool 5 light-MTO), dynamic `shipping-intelligence` strip (`[hidden]` on missing field), May–Sep warm `Season` `P3-03 -> P3-06` swap, `/en-ca/` Phase 1 vessels & hardware gate, supplier-provided third-party lab report archival wording, and dual-channel payment settlement disclosure.
  - Pillar 03: `$0` Custom Studio (`MTO`) 72-hour non-commitment engineering & customs feasibility evaluation, three equal outcomes (`Feasible & Quoted` with dynamic `hold_hours` + 1 free minor revision, `Adjustment Needed`, `Declined — Cannot Produce ($0)`), and prohibited categories (powered/corded appliances & US/CA anti-dumping restricted furniture).
- **SEO & Structured Data**: Unique H1 `How Routines, Bundle Boxes & Custom Studio Work.`, valid `FAQPage` + `BreadcrumbList` JSON-LD.

## 3. Headless Playwright Verification (`1440x900` / `375x812`)
- **Desktop `1440x900` (`#mto-rules` + mocked Workers)**: `scrollWidth === 1440`, `#mto-rules` active on load, live shipping strip hydrated, `24 hours` `hold_hours` rendered, clicking `#consolidation-rules` pill switches active pillar, `0` page errors.
- **Mobile `375x812` (`/en-ca/pages/how-routines-work?sv_missing_worker=1&sv_motion=off#bundle-rules`)**: `scrollWidth === 375`, pill height `>= 44px`, shipping threshold strip cleanly `[hidden]`, qualitative `hold_hours` fallback intact, zero bare `{{`, `data-sv-motion="off"`, `0` page errors.

## 4. Gate Status
- `STRICT_HEX=1 bash scripts/check_gates.sh main HEAD ag/theme-mechanism-hub-v01`: **PASS**
- Pushed to GitHub (`origin/ag/theme-mechanism-hub-v01`), intentionally unmerged pending unified integration & live testing.
