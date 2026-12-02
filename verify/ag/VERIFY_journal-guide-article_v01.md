# VERIFY_journal-guide-article_v01.md

- **Branch**: `ag/theme-guide-article-v01`
- **Design Source (L5)**: `design/theme/journal-guide-article/X/X/L5/v01/L5_journal-guide-article_v01_施工对齐稿.md`
- **Variant Policy**: `NO_VARIANT`
- **Drive Sync**: `DRIVE_SYNCED: yes` (`DRIVE_BATCH3_SYNC_DONE=14`, with `SHA256SUMS.txt`)

## 1. Delivered Scope (Shopline OS 3.0)
- `web/templates/article.guide.json` (preserves native `web/templates/article.json` untouched)
- `web/sections/sv-guide-article-main/sv-guide-article-main.html`
- `web/sections/sv-guide-routine-embed/sv-guide-routine-embed.html`
- `web/public/sv-guide-article/sv-guide-article.css` (token-only `var(--sv-*)`, zero bare hex, low-tier editorial reading mode `68ch` / `16px / 1.65`)
- `web/public/sv-guide-article/sv-guide-article.js` (pure DOM + `textContent`, zero HTML-string concatenation)
- `web/i18n/en.json` + 8 `web/i18n/*.schema.json` (`sv_guide_article.*`)

## 2. L5@v01 Verification Summary
- **Editorial Layout & LCP Guard**:
  - `16:9` locked hero image (`fetchpriority="high"`, no `loading="lazy"`, `CLS = 0.000`).
  - Desktop 8:4 grid: left `68ch` prose with structured spec boxes + right sticky TOC (`var(--sv-seam)` 2px active left bar) & companion routine preview card; bottom M3 full-width dynamic routine embed (`var(--sv-seam)` 2px top accent).
  - All inline and dossier reference links use `var(--sv-ink)` + underline (zero `seam` blue text links).
- **Parameterized 3 Baseline Guide Presets (Empty Article Sandbox Mode)**:
  - `01 · 30cm Narrow Coffee Bar` (`show_mto_alcove_note=true` non-commitment `$0` 72h engineering & customs feasibility box visible).
  - `02 · 30s Cold-Soluble Matcha` (MTO note auto-hidden; May–Sep warm season swaps `P3-03 -> P3-06`).
  - `03 · Low-GI Savory Oats` (MTO note auto-hidden; objective `9.0g` dietary fiber, `GI = 28.4 per ISO 26642`, `P2-08R` organic low-GI coconut nectar; zero medical/cure/weight-loss/honey claims).
- **Dynamic Catalog & Draft Bus Integration**:
  - Consumes `SpaceVanta.catalog.query({ eligible: 'scene_hub', sceneContext, market, season })` + `SVRoutineDraft`.
  - `/en-ca/` route automatically renders `CA Hardware/Craft Edition (Pool 4 + Pool 5)` with zero edible SKU leakage.
  - Clicking `Load Draft into 6-Bay Bundle` / `Customize in Bundle Box` writes 6 resolved SKUs to `localStorage['sv_routine_draft_v1']`.
- **Compliance & SEO**:
  - Supplier-provided third-party lab dossiers (CNAS / ISO 17025 / SGS / PONY) reviewed & archived on file; dual-channel payment settlement disclosure; zero `Sold by` or `Space Express`.
  - Valid `Article` + `HowTo` + `BreadcrumbList` JSON-LD with zero fake star ratings.

## 3. Headless Playwright Verification (`1440x900` / `375x812`)
- **Desktop `1440x900` (`?sv_draft_stay=1&sv_test_season=warm`)**: `scrollWidth === 1440`, `fetchpriority="high"` & no `lazy`, MTO note shown on `01` and hidden on `02`/`03`, warm season swaps `P3-03 -> P3-06` in `02`, `03` displays `28.4` / `9.0g` / `P2-08R`, clicking CTA writes 6 bays to `localStorage['sv_routine_draft_v1']`, `0` page errors.
- **Mobile `375x812` (`/en-ca/blogs/guides/30cm-narrow-coffee-bar?sv_guide=savory-oats&sv_motion=off`)**: `scrollWidth === 375`, 6/6 rendered SKUs strictly in `P4-*` / `P5-*` (`CA Hardware/Craft Edition`), `data-sv-motion="off"`, `0` page errors.

## 4. Gate Status
- `STRICT_HEX=1 bash scripts/check_gates.sh main HEAD ag/theme-guide-article-v01`: **PASS**
- Pushed to GitHub (`origin/ag/theme-guide-article-v01`), intentionally unmerged pending unified integration & live testing.
