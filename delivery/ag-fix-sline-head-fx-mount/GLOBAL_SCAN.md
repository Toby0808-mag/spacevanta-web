# Pre-Construction Global Resource Scan · ag/fix-sline-head-fx-mount (Protocol 04 §2A / v3.6)

GLOBAL_SCAN: DONE
FOUND: web/components/sv-driver/sv-fx-mount.html, web/components/sv-dna-head.html, web/sections/home-core-showcase/home-core-showcase.html, web/public/sv-driver/fx/page/sv-seam-field.js, web/public/sv-driver/fx/component/sv-comp-fx.js
NEW_GLOBAL: NONE

## Rationale
- Diagnosed Shopline Sline Editor Home preview load/redirect failure on `spacevanta-theme-v1-2-5.zip`.
- `web/components/sv-driver/sv-fx-mount.html` (included in `<head>` via `sv-dna-head.html` before `{{#content "header" /}}`) emitted `<div id="sv-fx-config">`, which closed `</head>` prematurely in HTML5 and ejected Shopline's `{{#content "header" /}}` editor bridge into `<body>`, and used `!= false` / `default(true)` without `allow_false = true`.
- Replaced with valid `<meta id="sv-fx-config" ... />`, official Treat5 `default(true, allow_false = true)` + `{{#if a && b}}`, and hoisted `sv_mto_float_css` `{{#stylesheet}}` to top of `web/sections/home-core-showcase/home-core-showcase.html`.
