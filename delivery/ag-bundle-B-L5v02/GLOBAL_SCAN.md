# Pre-Construction Global Resource Scan · ag/bundle-B-L5v02 (Protocol 04 §2A / v3.6)

GLOBAL_SCAN: DONE
FOUND: web/public/sv-driver/, web/public/sv-dna/, web/public/sv-cart/, web/components/sv-dna-body.html, web/public/sv-routine-fusion/, web/public/sv-bundle/
NEW_GLOBAL: web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js, web/public/sv-driver/catalog-adapter/catalog-bundle-seed.v1.json, web/public/sv-driver/catalog-adapter/schema.v1.json, web/public/sv-driver/fx/REGISTRY.json, web/public/sv-driver/fx/model/profiles/bundle-tray-b.json, web/public/sv-driver/fx/model/sv-fx-model.js

## Rationale for New Global Driver Entries
- `web/public/sv-driver/catalog-adapter/*`: Dedicated L-B `DEFERRED` transitional Catalog SSOT isolation zone mandated by `L5_bundle_B_v02_手册.md` §1.1 & `PATCH_DISPATCH_bundle_B_v02_1.md` §1.1 (exposing `SpaceVanta.catalog` for 45-SKU seed + dynamic blind-plug SKUs, 1-line endpoint cutover when `workers/catalog` opens).
- `web/public/sv-driver/fx/*`: Mandatory `SFX-3` externalized model effect profile (`bundle-tray-b.json`), master registry (`REGISTRY.json`), and runtime driver (`sv-fx-model.js`) separating SoftFX from `.glb` binary assets per `03 v2.0 (SFX-3)` & `L5@v02` Module 4.
- Reused existing global drivers (`sv-driver-hub.js`, `SVDriver.js`, `sv-glb-stage.js` / `sv-glb-stage.bundle.js`, `sv-dna-body.html`, `sv-routine-fusion/*`) in place with zero parallel duplicate global systems.
