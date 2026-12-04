GLOBAL_SCAN: DONE
FOUND: web/components/sv-dna-body.html, web/public/sv-dna/sv-core.js
NEW_GLOBAL: web/components/sv-dna-head.html, web/public/sv-driver/sv-driver-hub.js, web/public/sv-driver/sv-glb-stage.js, web/public/sv-driver/sv-glb-stage.bundle.js, web/public/sv-driver/sv-mto-float.css

# Global Scan Summary (ag/model-driver-lock-v126)
- Scanned `web/` global fixed paths against `web-paths.json` prior to committing the locked model-layer & driver-layer baseline for Shopline theme `v1-2-6`.
- Zero duplicate driver directories created (`sv-driver/` remains the single global driver layer per Protocol 12).
- `sv-bundle-unified-driver.mjs` no longer clobbers `window.SVGlbStage`, keeping Scene, MTO, and Bundle stages safely decoupled on the single global driver contract.
