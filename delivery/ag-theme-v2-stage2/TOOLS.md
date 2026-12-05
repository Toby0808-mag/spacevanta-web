TOOLS_USED: T01, T04
BRANCH: ag/theme-v2-stage2
DATE: 2026-12-05

- T01: Node.js syntax check (`node --check`), Git, Python static checks & CI gate scripts (`bash scripts/check_gates.sh`).
- T04: Local `127.0.0.1` headless Playwright Chromium dual-viewport (`1440x900` & `375x812`) rendering, 4-schema JSON-LD validation, Home->Bundle handoff, explicit POST /quote verification, CA Month-1 gate audit, and 8-PNG screenshot capture.
