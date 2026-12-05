# VERIFY_POOL13_SYSTEM — POOL-13 Warm-Oat Search, Account Hub & 404 Recovery (`L5@v01` · `NO_VARIANT`)

- **Branch**: `ag/p3-brand-system-pool12-13`
- **Templates & Assets (`NO_VARIANT`, 0% Metal, 0% Aura)**:
  - Warm Search: `web/templates/search.json`, `web/sections/sv-system-search/sv-system-search.html`, `web/public/sv-system-search/{sv-system-search.css,sv-system-search.js}`
  - Account Hub: `web/templates/customers/account.json`, `web/sections/sv-system-account/sv-system-account.html`, `web/public/sv-system-account/{sv-system-account.css,sv-system-account.js}`
  - 404 Recovery: `web/templates/404.json`, `web/sections/sv-system-404/sv-system-404.html`, `web/public/sv-system-404/sv-system-404.css`
- **Preservation Check**: Native Shopline `main-*` and `customers-*` directories untouched; only `search.json`, `customers/account.json`, and `404.json` cleanly rebound to `sv-system-*`.
- **Live Playwright Results (`1440×900` & `375×812`)**:
  - **Surface & Contrast**: Warm-oat base `rgb(247, 241, 231)` (`var(--svd-paper)`) verified across `/search`, `/search?q=espresso`, `/account`, and `/404` with **`0` pure-white (`rgb(255, 255, 255)`) elements** inside `main *`, `0` `HK$`/`Sold by`, and `0` console/page errors.
  - **Search (`/search` & `/search?q=espresso`)**: Empty query prompt & populated 2-card grid rendered with AAA Sage `.sv-sys-badge--sage` (`Lab-Verified`) + `Scene / Bundle Eligible` badges and localized currency formatting; Desktop `scrollWidth === 1440`, Mobile `scrollWidth === 375`.
  - **Account Hub (`/account`)**: Live `promotion` Worker GET check (`3000ms` AbortController timeout) updated `$0 Privilege` tasting banner on `200 OK` and fell back silently to calm helpful guidance on `3.6s` timeout (`CALM_FALLBACK_OK`, `0` console/page errors); includes `30-Second Routine Restock` (`/pages/bundles?pool=pool_1&restock=1`), `MTO` tracking (`/pages/mto-status`), and unified contacts (`customer_service_center@spacevanta.com`, `+86 13377730863`); Desktop `scrollWidth === 1440`, Mobile `scrollWidth === 375`.
  - **404 Recovery (`/404`)**: Renders exact 3 recovery exits (`Explore Ready-Made Routines`, `Build Your Everyday Box`, `Message Real Support`) + direct Dongguan contact info; Desktop `scrollWidth === 1440`, Mobile `scrollWidth === 375`.
