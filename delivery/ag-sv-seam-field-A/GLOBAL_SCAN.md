# Pre-Construction Global Resource Scan · ag/sv-seam-field-A (Protocol 04 §2A / v3.6)

GLOBAL_SCAN: DONE
FOUND: web/public/sv-driver/, web/public/sv-driver/fx/REGISTRY.json, web/public/sv-dna/dna.tokens.css, web/components/sv-dna-head.html, web/theme.schema.json, web/theme.config.json
NEW_GLOBAL: web/components/sv-driver/sv-fx-mount.html, web/public/sv-driver/fx/page/sv-seam-field.js, web/public/sv-driver/fx/page/sv-seam-field.css, web/public/sv-driver/fx/page/adapters/desktop-ambient.js, web/public/sv-driver/fx/page/adapters/mobile-recess.js

## Rationale
- Authorized by `design/softfx/sv-seam-field/L5/v01/L5_正式施工交付清单_v01.md` §1 and user explicit approval ("批准施工" + deprecate legacy global softfx).
- Physically removed deprecated legacy `web/public/sv-driver/sv-seam-field.{js,css}` and `web/components/sv-driver/sv-seam-field-mount.html` to enforce `C7` (single page-level SoftFX driver).
- Reused existing `web/public/sv-driver/fx/REGISTRY.json` (preserving all 5 SFX-3 entries) and existing 6 `sv_fx_*` C2 switches already present in `web/theme.schema.json` / `web/theme.config.json`.
