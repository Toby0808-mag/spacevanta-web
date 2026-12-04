# VERIFY_POOL03_COLLECTION — POOL-03 Regular Collection (`L5@v01`)

- **Branch**: `ag/p0-commerce-pool02-03-04`
- **Template & Assets**: `web/templates/{collection.json,collections_all.json}`, `web/sections/sv-global-collection/sv-global-collection.html`, `web/public/sv-global-collection/{sv-global-collection.css,sv-global-collection.js}`
- **Spec Source**: `01_P0_POOL02_03_04_L3_L4_L5_COMPACT.md` (`L5@v01`, `EXTERNAL_REVIEW_STATUS: PENDING_NON_BLOCKING`)
- **DNA & Compliance**: `data-sv-domain="commerce"`, `data-sv-blueprint="page-collection"`, metal `<= 12%`, warm ivory cards (`var(--svd-surface-warm)`), `Z1` zero-animation price/Add CTA, zero bare hex (`STRICT_HEX=1 PASS`).
- **Live Playwright Results (`1440×900` & `375×812`)**:
  - Desktop 4-col (`scrollWidth === 1440`) & Mobile 1-col (`scrollWidth === 375`), `0` console/page errors.
  - 6 category tabs + 4 dietary filter pills (`Nut-Free`, `Caffeine-Free`, `0g Added Sugar`, `100% Plant-Based`) execute pure client-side filtering in **`88.46ms` (`INP <= 200ms` PASS)**.
  - Prohibited high-risk food/honey/lithium items (`BAD-01`) suppressed automatically.
  - **`/en-ca/collections/all` Month-1 Route Gate**: displays `Canada Month-1 Route Gate`, disables food category tabs (`pool_1`..`pool_3`), and restricts visible grid strictly to **`['pool_4', 'pool_5']`**.
  - Top `Bundle` guide banner (`L-COL-01` & `L-COL-02` `bundle` `/bundle/offer`) verified; `catalog` Worker (`DEFERRED`) not called.
- **Reserved Upgrade Slots & Request**: `data-sv-vp-slot="col-filter-drawer|col-card-quicklook"`, `data-sv-catalog-adapter-slot="col-catalog-adapter"`, proposal recorded in `requests/P1/pool03-collection-mobile-filter-sheet-p1.request.md`.
