TOOLS_USED: T01, T04
BRANCH: ag/theme-v2-stage2
DATE: 2026-12-05

- T01: Node.js syntax check (`node --check`), Git, Python static checks & CI gate scripts (`bash scripts/check_gates.sh`).
- T04: Local `127.0.0.1` headless Playwright Chromium dual-viewport (`1440x900` & `375x812`) rendering, 4-schema JSON-LD validation, GET `/v2/shipping/quote` 300ms debounce + 15s cache, GET `/v2/catalog/items`, POST `/v2/bundle/quote`, 3D wave Z-plane & 500ms idle RAF pause, JS-disabled SSR & r3/r2/r1 anti-cloaking, 375px proximity + Preflight/L1/L2 hard breaker, CA Month-1 gate audit, and 8-PNG screenshot capture.
