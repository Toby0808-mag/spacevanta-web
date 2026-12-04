# Pre-Construction Global Resource Scan · ag/sv-comp-fx-A (Protocol 04 §2A / v3.6)

GLOBAL_SCAN: DONE
FOUND: web/public/sv-driver/fx/REGISTRY.json, web/components/sv-driver/sv-fx-mount.html, web/components/sv-cart/sv-cart-drawer.html, web/sections/sv-global-cart/sv-global-cart.html, web/sections/sv-privilege-faq/sv-privilege-faq.html, web/public/sv-dna/dna.tokens.css
NEW_GLOBAL: web/public/sv-driver/fx/component/sv-comp-fx.js, web/public/sv-driver/fx/component/sv-comp-fx.css, web/public/sv-driver/fx/component/vision-origami-scene.js

## Rationale
- Authorized by `design/softfx/sv-comp-fx/L5/v01/L5_正式施工交付清单_v01.md` §1 and explicit user approval ("批准施工" + A2 host alignment).
- Reused shared `web/components/sv-driver/sv-fx-mount.html` and `web/public/sv-driver/fx/REGISTRY.json` (preserving all 5 SFX-3 entries and Order 1 SFX-4 `sv-seam-field`).
- Aligned cart drawer & cart page FSP hosts (`data-sv-fx="fsp-seam" data-sv-zone="Z4"`) and converged `sv-privilege-faq.html` `.sv-pf-eco` into honest static SEO `#sv-vision` (`data-sv-fx="vision-space"`).
