# Tools Used Registry · ag/bundle-B-L5v02 (Protocol 17 v1.0)

BRANCH: ag/bundle-B-L5v02
L5_REF: design/model-ecosystem/bundle/B/L5/v02/L5_bundle_B_v02_手册.md
PATCH_REF: design/model-ecosystem/bundle/B/L5/v02/PATCH_DISPATCH_bundle_B_v02_1.md
TOOLS_USED: T01, T02, T03, T04, T05, T06, T09, T10, T12

## Tool Execution Mapping
- **T01** (`scripts/model_gate.py`): Gate A binary `.glb` self-containment & `MODEL_MANIFEST.json` SHA-256 / bytes verification (39/39 `.glb`s).
- **T02** (Khronos `gltf-validator`): Gate B strict schema & glTF 2.0 validation (`39/39 PASS | 0 Errors | 0 Warnings | 0 Hints`).
- **T03** (`three.js GLTFLoader` + React 18 / `@react-three/fiber` / `@react-three/drei` `useGLTF`): Gate C dual-engine real WebGL load verification (`39/39` + 4-class V-P5 + 5-class SFX-3).
- **T04** (Playwright Headless Chromium): Real Desktop `1280×800` & Mobile `375×812` Spatial Atelier Desk live DOM/WebGL, dynamic SKU blind-plug, Tap-to-Snap `INP`, `CLS`, and `S0` Cold verification.
- **T05** (`esbuild-wasm`): Production browser bundle build for `web/public/sv-driver/sv-glb-stage.bundle.js` (`0` bare hex, `0` `innerHTML`).
- **T06** (Python watertight 2-manifold & geometry envelope audit): `39/39 PASS | 0 non-manifold | 0 boundary` and `35/35` slot items `bbox.min.y === 0.0000m <= 76×82×26.5mm`.
- **T09** (`STRICT_HEX=1 scripts/check_gates.sh` & purity scanners): Zero bare hex, zero `innerHTML`, zero hardcoded prices, zero `r2.dev`, brand term lock audit.
- **T10** (`scripts/code_checklist.py`, `scripts/learning_log.py`, `scripts/delivery_manifest.py`, `scripts/links_check.py`, `scripts/paths_check.py`): Governance & manifest integrity gates.
- **T12** (`gdrive` / `gh` CLI): Verbatim Drive synchronization & GitHub PR delivery workflow.
