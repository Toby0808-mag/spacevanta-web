# VERIFY_POOL12_ABOUT_JOURNAL — POOL-12 About/Ecosystem, Journal Blog & Journal Article (`L5@v01`)

- **Branch**: `ag/p3-brand-system-pool12-13`
- **Templates & Assets**:
  - About / Ecosystem: `web/templates/page.about.json`, `web/sections/sv-about-editorial/sv-about-editorial.html`, `web/public/sv-about-editorial/{sv-about-editorial.css,sv-about-editorial.js}`
  - Journal Blog Index: `web/templates/blog.json`, `web/sections/sv-journal-blog/sv-journal-blog.html`, `web/public/sv-journal-blog/{sv-journal-blog.css,sv-journal-blog.js}`
  - Journal Article Detail: `web/templates/article.json`, `web/sections/sv-journal-article/sv-journal-article.html`, `web/public/sv-journal-article/{sv-journal-article.css,sv-journal-article.js}`
- **Spec Source**: `03_P3_POOL12_13_L3_L4_L5_COMPACT.md` (`L5@v01`, `EXTERNAL_REVIEW_STATUS: PENDING_NON_BLOCKING`)
- **DNA & Security**: `data-sv-domain="standalone"`, `data-sv-blueprint="page-editorial"`, metal `<= 12%`, zero bare hex (`STRICT_HEX=1`), bidirectional internal funnel links (`L-ED-01` -> `/pages/routines`, `L-ED-02` -> `/pages/bundles`, `L-ED-03` -> `/pages/quality-lab-reports`).
- **Live Playwright Results (`1440×900` & `375×812`)**:
  - **About (`/pages/about`)**: Desktop `scrollWidth === 1440`, Mobile `scrollWidth === 375`, `#ecosystem` displays all 5 group pillars (`Space Vanta (Storefront)`, `Space Vanta Express`, `Space Vanta Life`, `Space Vanta Tech`, `Space Vanta Capital`), `USCC: 91441900MAD1567G0A`, unified contacts (`customer_service_center@spacevanta.com`, `+86 13377730863`), `BreadcrumbList` JSON-LD, `0` console/page errors, `0` `HK$`/`Sold by`.
  - **Journal Blog (`/blogs/journal`)**: 3 always-available SEO guides rendered cleanly, topic filter tab (`30s Cold Drinks`) filtered cleanly to 1 visible guide card in **`51.03ms` (`INP <= 200ms` PASS)**, desktop `1440px` & mobile `375px` `scrollWidth` exact, `0` console/page errors.
  - **Journal Article (`/blogs/journal/30cm-narrow-counter-coffee-corner`)**: Clean fallback editorial prose (fixed backticks spotted during screenshot audit), `BreadcrumbList` + `Article` JSON-LD parsed cleanly, end-of-article bidirectional funnel card (`/pages/routines`, `/pages/bundles`, `/pages/quality-lab-reports`), desktop `1440px` & mobile `375px` `scrollWidth` exact, `0` console/page errors.
- **Reserved Upgrade Slots & Request**: `data-sv-vp-slot="about-hub-timeline"` and `data-sv-vp-slot="journal-brew-calculator"`; multi-dimensional Stage 2 proposal recorded (not executed) in `requests/V1/pool12-journal-interactive-brew-guide-v1.request.md` (Drive-synced).
