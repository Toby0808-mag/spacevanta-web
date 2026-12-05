TOOLS_USED: T01, T04
BRANCH: ag/theme-v2-stage2
DATE: 2026-12-05

- T01: Node.js syntax check (`node --check`), Git, Python static checks & CI gate scripts (`bash scripts/check_gates.sh`).
- T04: Local `127.0.0.1` headless Playwright Chromium dual-viewport (`1440x900` & `375x812`) rendering across all 8 Theme v2 pages (Home/Bundle + Scene/MTO/Privilege/PDP 4A/Collection/Cart 4B), Worker contracts (`GET /v2/shipping/quote` debounce+cache, `GET /v2/catalog/items`, `POST /v2/bundle/quote`, `POST /v2/mto/quote-check`, `GET /v2/mto-model/manifest` DEFERRED tolerance, `GET /v2/privilege/samples`), JS-disabled SSR & 4 JSON-LD, PDP `bundle_eligible=false` gating, MTO tariff block, Cart 0% 3D/metal & UK £135 ruler, and 15-PNG screenshot capture.
