# Tools Used Registry · ag/mto-A-L5v03 (Protocol 17 v1.0)

BRANCH: ag/mto-A-L5v03
L4_REF: design/model-ecosystem/mto/A/L4/L4_REVIEW_mto_L3r2_A_P1P2_FINAL.md
CLEARANCE_REF: design/model-ecosystem/mto/A/L5/v03/FINAL_DELIVERY_CLEARANCE_mto_L3r2_A_P1P2.md
TOOLS_USED: T01, T02, T03, T04, T05, T06, T09, T10, T12

## Tool Execution Mapping
- **T01** (`scripts/model_gate.py`): Gate A binary `.glb` self-containment & dual-prefix `MODEL_MANIFEST.json` SHA-256/bytes verification (`20/20 GLBs`, `40/40 keys`, `EXIT=0`).
- **T02** (Khronos `gltf-validator`): Gate B glTF 2.0 schema & geometry validation on all 20 MTO `.glb` assets (`20/20 PASS | 0E/0W/0I/0H`).
- **T03** (`three.js GLTFLoader` + `@react-three/fiber` `useGLTF`): Gate C dual-engine real WebGL load (`20/20` each) + 4 fault fallbacks (`404/503/corrupt/3000ms`).
- **T04** (Playwright Headless Chromium): Dual-viewport (`1440×900` & `375×812`) P2 spatial float E2E (`maxSyncMs=9.2ms`, `forward_engrave=3.5ms`, `CLS=0`, 5-cycle `dispose()` drift `1`/rem `0`, `dx=0/dy=0` hotspot centering, PALETTE AAA contrast) + production trunk Bundle B + Tumbler/Choco + MTO A coexistence verification (`pageErrors=0`).
- **T05** (`esbuild`): Unified production browser bundle compilation for `web/public/sv-driver/sv-glb-stage.bundle.js` (`709,950 B`).
- **T06** (Python geometry/colorimetry & manifest audit): Watertight manifold (`0/0`), `bbox.min.y === 0.0000m`, 4100K Cold 2D WebP colorimetry (`DeltaE2000 0.13-0.30`), 144-frame orbit (`0/0`), SHA-256 ledger.
- **T09** (`STRICT_HEX=1 scripts/check_gates.sh` & purity audit): Zero bare hex, zero `innerHTML`, zero hardcoded prices, zero `Sold by`, zero `HK$`, zero `r2.dev`, brand term lock.
- **T10** (`scripts/code_checklist.py`, `scripts/learning_log.py`, `scripts/delivery_manifest.py`, `scripts/delivery_final.py`, `scripts/links_check.py`, `scripts/paths_check.py`): Full CI governance & Protocol 11 three-end packaging gates.
- **T12** (`gh` / `gdrive` CLI): GitHub PR merge, PR #108 sandbox closure, and Google Drive `sv-models/生态业务模型/mto/A/V1/` + `L5@v03/正式交付/` synchronized backup.
