GLOBAL_SCAN: DONE
BRANCH: ag/redo-base-v01
SCANNED_AT: 2026-12-05
FOUND: web/public/sv-dna/, web/components/sv-dna-head.html, web/components/sv-dna-body.html, web/public/sv-driver/, web/public/sv-cart/, web/components/sv-cart/
NEW_GLOBAL: web/components/sv-cart/sv-cart-drawer.html, web/components/sv-dna-head.html, web/public/sv-cart/sv-cart.css, web/public/sv-cart/sv-cart.js, web/public/sv-dna/dna.css, web/public/sv-dna/dna.primitives.css, web/public/sv-dna/dna.tokens.css, web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js, web/public/sv-driver/catalog-adapter/catalog-bundle-seed.v1.json, web/public/sv-driver/catalog-adapter/catalog-mto-seed.v1.json, web/public/sv-driver/fx/REGISTRY.json, web/public/sv-driver/fx/sv-fx-typo-r3.css, web/public/sv-driver/layout/sv-layout.css, web/public/sv-driver/sv-driver-hub.js, web/public/sv-driver/sv-glb-stage.bundle.js, web/public/sv-driver/sv-glb-stage.js, web/public/sv-driver/sv-mto-float.css

## Scan Summary
- Audited `web-paths.json` fixed global paths before executing Wave 1 (`REDO-BASE-v01`) on clean branch `ag/redo-base-v01`.
- Reused canonical fixed paths (`web/public/sv-dna/`, `web/public/sv-driver/`, `web/public/sv-cart/`, `web/components/sv-dna-head.html`, `web/components/sv-dna-body.html`, `web/components/sv-cart/`).
- Confirmed zero duplicate global namespaces outside `web-paths.json` fixed entries and zero modifications to native `main-*` / `customers-*` / Checkout (`LOCK-Z0`).
