# Tools Used Registry · ag/bundle-B-L5v03 (Protocol 17 v1.0)

BRANCH: ag/bundle-B-L5v03
L4_REF: design/model-ecosystem/bundle/B/L4/L4_REVIEW_bundle_L3r2_B_P1V1P2_FINAL.md
CLEARANCE_REF: design/model-ecosystem/bundle/B/L5/v03/FINAL_DELIVERY_CLEARANCE_bundle_L3r2_B_P1V1P2.md
TOOLS_USED: T01, T02, T03, T04, T05, T06, T09, T10, T12

## Tool Execution Mapping
- **T01** (`scripts/model_gate.py`): Gate A binary `.glb` self-containment & `MODEL_MANIFEST.json` SHA-256 / bytes check (`EXIT=0`).
- **T02** (Khronos `gltf-validator`): Gate B glTF 2.0 validation on `Child_Tray_B` LOD0/1/2 + `SV_MPROTO_BASE_tasting_sachet.glb` (`4/4 PASS | 0E/0W/0I/0H`).
- **T03** (`three.js GLTFLoader` + `@react-three/fiber` `useGLTF`): Gate C dual-engine real WebGL load & `SVBundleUnifiedDriver` single-context verification (`Active WebGL <= 1`, `56.5 ms`).
- **T04** (Playwright Headless Chromium): Desktop `1280×800` & Mobile `375×812` live E2E + 3 L4 micro-calibrations verification (`scrollWidth=375`, Row-1 SKU cards visible above Z1, `SpaceVanta.market.buildPath`, zero `sha256_mismatch`).
- **T05** (`esbuild`): Browser bundle compilation for `web/public/sv-bundle/sv-bundle-unified-driver.bundle.js`.
- **T06** (Python geometry/colorimetry & manifest audit): Watertight envelope (`80×86×28.5 mm`, `minY=0`), ΔE2000 `<= 2.0`, 4000K/4100K colorimetry, SHA-256 ledger.
- **T09** (`STRICT_HEX=1 scripts/check_gates.sh` & purity scanner): Zero bare hex, zero `innerHTML`, zero hardcoded prices, zero `r2.dev`, brand term lock.
- **T10** (`scripts/code_checklist.py`, `scripts/learning_log.py`, `scripts/delivery_manifest.py`, `scripts/delivery_final.py`, `scripts/links_check.py`, `scripts/paths_check.py`): Full CI governance & Protocol 11 packaging gates.
- **T12** (`gh` / `gdrive` CLI): GitHub PR merge & Google Drive `sv-models/生态业务模型/bundle/B/V1/L5@v03/` three-end verbatim sync.
