# Pre-Construction Global Resource Scan · ag/bundle-B-L5v03 (Protocol 04 §2A / v3.6)

GLOBAL_SCAN: DONE
FOUND: web/public/sv-driver/, web/public/sv-dna/, web/public/sv-cart/, web/components/sv-dna-body.html, web/public/sv-bundle/, web/public/bundle-child-cold/
NEW_GLOBAL: none

## Rationale
- Reused existing global driver layer (`web/public/sv-driver/sv-driver-hub.js`, `web/public/sv-driver/fx/REGISTRY.json`, `web/public/sv-driver/fx/model/profiles/bundle-tray-b.json`, `web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js`) in place with lossless union preserving Tumbler & Choco P1+P2 (PR #112) and MTO A (PR #60) entries.
- Zero new files added under fixed global paths (`web-paths.json`); Bundle module-private Cold 2D mapping (`web/public/sv-bundle-cold2d/`), 4000K empty tray WebPs (`web/public/bundle-child-cold/`), and unified float driver/shell (`web/public/sv-bundle/`) live strictly within Bundle module paths.
