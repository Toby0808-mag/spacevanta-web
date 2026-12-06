TOOLS_USED: T01, T03, T04
BRANCH: ag/bundle-B-L5v03-p3-baseline
DATE: 2026-12-06

- T01: Node.js local static runtime server (`node web/public/sv-bundle/serve-baseline.mjs`), Git history extraction (`81a412b`, `01dfa9f`), Python CI gate checks (`bash scripts/check_gates.sh`, `python3 scripts/model_gate.py`).
- T03: Khronos `gltf-validator` full binary glTF 2.0 validation across all 40 restored Bundle L5@v03 `.glb` models (`0 Errors / 0 Warnings`).
- T04: Local `127.0.0.1` headless Playwright Chromium dual-viewport (`1280x800` & `375x812`) rendering, CLS/INP/longtask/4x-CPU-FPS baseline scoring, fault injection (`badSha`, `sv_motion=off`, `workerFail`), and calibrated screenshot capture.
