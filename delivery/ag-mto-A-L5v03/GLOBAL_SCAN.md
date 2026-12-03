# Pre-Construction Global Resource Scan · ag/mto-A-L5v03 (Protocol 04 §2A / v3.6)

GLOBAL_SCAN: DONE
FOUND: web/public/sv-driver/, web/public/sv-dna/, web/public/sv-model/mto/, web/components/sv-root-portal/
NEW_GLOBAL: web/public/sv-driver/sv-mto-float.css

## Rationale
- Reused existing global driver layer (`web/public/sv-driver/sv-driver-hub.js`, `web/public/sv-driver/sv-glb-stage.js`, `web/public/sv-driver/sv-glb-stage.bundle.js`, `web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js`, `web/public/sv-driver/catalog-adapter/catalog-mto-seed.v1.json`, `web/public/sv-driver/fx/model/sv-fx-model.js`, `web/public/sv-driver/fx/model/profiles/mto-stage-v1c.json`, `web/public/sv-driver/fx/REGISTRY.json`) in place with lossless 3-way fusion preserving Bundle B `L5@v03` (PR #113) and Tumbler/Choco `P1+P2` (PR #112).
- Added single token-pure shared stylesheet `web/public/sv-driver/sv-mto-float.css` (`STRICT_HEX=1`, PALETTE v1.2.1 AAA contrast) required by unified `SVRootPortal` MTO `float-3d` overlay shared across Homepage (`home-core-showcase`) and `/pages/mto` (`sv-mto-studio`).
- Zero duplicate `sv-driver*` / `sv-model*` / `sv-dna*` directories created.
