# Pre-Construction Global Resource Scan · ag/mto-A-L5v02 (Protocol 04 §2A / v3.6)

GLOBAL_SCAN: DONE
FOUND: web/public/sv-driver/, web/public/sv-dna/, web/public/sv-cart/, web/components/sv-dna-head.html, web/components/sv-dna-body.html, web/public/sv-scene-routine/, web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js, web/public/sv-driver/fx/REGISTRY.json, web/public/sv-driver/fx/model/sv-fx-model.js
NEW_GLOBAL: web/public/sv-driver/catalog-adapter/catalog-mto-seed.v1.json, web/public/sv-driver/fx/model/profiles/mto-stage-v1c.json, web/public/sv-driver/fx/model/sv-sfx3-runtime.js, web/public/sv-model/mto.js, web/public/sv-model/mto/cold/SV_MTO_COLD_CABINET_v02.webp, web/public/sv-model/mto/cold/SV_MTO_COLD_CONSOLE_v02.webp, web/public/sv-model/mto/cold/SV_MTO_COLD_P504_v02.webp, web/public/sv-model/mto/cold/SV_MTO_COLD_P505_v02.webp, web/public/sv-model/mto/cold/SV_MTO_COLD_P508_v02.webp, web/public/sv-model/mto/cold/SV_MTO_COLD_PROXY_v02.webp, web/public/sv-model/mto/cold/SV_MTO_COLD_STAGE_v02.webp

## Rationale for New Global Driver Entries & Shared-Layer Fusion
- Reused and losslessly fused existing global drivers landed on `main` (`CatalogFeedAdapter.js` `v1.1.0`, `schema.v1.json`, `REGISTRY.json`, `sv-fx-model.js` `v1.1.0`, `sv-driver-hub.js` `v1.5.0`, `sv-glb-stage.js` + recompiled `sv-glb-stage.bundle.js`, `sv-dna/dna.tokens.css`, `sv-dna/sv-core.js`, `sv-dna-head.html`, `sv-dna-body.html`) with zero parallel duplicate global systems.
- `web/public/sv-driver/catalog-adapter/catalog-mto-seed.v1.json`: Dedicated MTO `DEFERRED` seed catalog for the unified `SpaceVanta.catalog` adapter (3-tier dynamic slot resolution + US AD/CVD cabinet rerouting).
- `web/public/sv-driver/fx/model/profiles/mto-stage-v1c.json`: Externalized `SFX-3` profile for `SV_MP_MTO_STAGE_V1C_v02` (`tier: "r2"`, `baseline_designation: "L3r2-A"`).
- `web/public/sv-driver/fx/model/sv-sfx3-runtime.js`: Zero-duplicate-logic compatibility forwarder shell delegating directly to the single master SFX-3 runtime (`sv-fx-model.js`).
- `web/public/sv-model/mto.js` + `web/public/sv-model/mto/cold/SV_MTO_COLD_*_v02.webp`: MTO `L3r2-A` global entry shim and 7 T1-A studio cold WebP fallbacks (`0` WebGL on S0 initial paint).
