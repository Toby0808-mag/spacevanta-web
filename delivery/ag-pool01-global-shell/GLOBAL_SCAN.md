GLOBAL_SCAN: DONE
FOUND: web/components/sv-dna-body.html, web/public/sv-dna/sv-core.js
NEW_GLOBAL: web/components/sv-cart/sv-cart-drawer.html, web/public/sv-cart/sv-cart.css, web/public/sv-cart/sv-cart.js

# Global Scan Summary (`ag/pool01-global-shell`)
- Scanned `web/` against `web-paths.json` prior to landing `POOL-01` (`sv-theme/global-header-footer/A/X/L5@v01`: Global Header + Global Footer + Global Cart Drawer).
- Fixed global cart paths landed strictly under `web/components/sv-cart/sv-cart-drawer.html` and `web/public/sv-cart/{sv-cart.css,sv-cart.js}`, mounted globally via `web/sections/global-header/global-header.html`.
- Template-private header/footer paths placed cleanly under `web/sections/{header-group.json,footer-group.json,global-header/,sv-global-footer/}` and `web/public/{sv-header/,sv-global-footer/}`.
- Registered Worker links `L-SHELL-01`, `L-SHELL-02`, and `L-SHELL-03` in `links/LINKS.md`.
- Zero edits outside `ag/` ownership (`design/`, `workers/`, `contracts/`, `scripts/`, `protected-data.json`, `/checkout*` untouched).
