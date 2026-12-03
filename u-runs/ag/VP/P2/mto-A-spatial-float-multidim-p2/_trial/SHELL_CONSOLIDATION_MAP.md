# P2 Four-Shell Convergence & Consolidation Map (`mto-A-spatial-float-multidim-p2`)

| Legacy Shell | Historical Responsibility / Drift | P2 Convergence Target | Status |
| :--- | :--- | :--- | :--- |
| `sv-mto-showcase` (embedded in `home-core-showcase`) | Inline home MTO expanded drawer + separate prefill form (`form/finish/spec/note`) disconnected from `/pages/mto` | Collapsed to pure S0 Cold 2D preview trigger (`0 WebGL / 0 GLB`) invoking `SpaceVanta.models.mto.openSpatialFloat({ authorityMode: "home_preview" })` | **CONVERGED** (zero duplicate stage/form) |
| `sv-mto-studio` (`/pages/mto`) | Standalone 3-section spine studio with inline-only 3D stage mount & partial `?dim_d=` handoff | S0 Cold 2D trigger invokes the exact same `SpaceVanta.models.mto.openSpatialFloat({ authorityMode: "studio_full" })` + full Zero-Reset URL/sessionStorage hydration (`slot / engrave / dim_w / dim_d / dim_h / unit / zero_reset=1`) | **CONVERGED** (100% shared stage & selector) |
| `sv-mto-spine-studio` (legacy branch `ag/theme-mto-v01`) | Standalone Defense #4 `PROHIBITED_RE` regex & spine card logic isolated on legacy branch | Defense #4 `PROHIBITED_RE` & `SAFE_ENGRAVE_RE` unified into `CatalogFeedAdapter.js` (`checkEngraveCompliance`, `checkMtoCompliance`); spine bridge absorbed into `sv-mto-studio` + `sv-mto-float.css` | **ABSORBED & UNIFIED** |
| `sv-mto-template-refinement` | Page-level bespoke template styling / duplicate selectors | Replaced by global driver-layer `sv-driver-hub.js` + `SVRootPortal` (`data-sv-overlay-kind="float-3d"`) + token-pure `sv-mto-float.css` (`STRICT_HEX=1`) | **ABSORBED INTO GLOBAL DRIVER LAYER** |

## Shared Engine Invariant
Both Home (`authorityMode: "home_preview"`) and `/pages/mto` (`authorityMode: "studio_full"`) run **100% the same**:
- 1+4 3D calibration stage (`SV_MP_MTO_STAGE_V1C_v02.glb` + 5+1 P1 sculpted sub-models via `sv-glb-stage.bundle.js`)
- Single-source configuration (`mto-stage-v1c.json`, yaws `0.22 / -0.58 / 0.88`, C2 `140ms + 220ms, zeta=1.0, omega=9.2`)
- Reactive selection bus (`window.SpaceVanta.models.mto.activeSelection`, `<= 120ms` 4-way sync)
- Unified Defense #4 + compliance pre-screen (`CatalogFeedAdapter.js` v1.2.0)
- Parallel dual-mount SFX-3 ack (`SVFX_pedestal_ack` + `SVFX_seam_spine_out`, `<= 420ms`, `0ms` under `?sv_motion=off`)
- Deterministic slot contract (`SMART_MODEL_SLOT_MTO_G0`, `llmCallsCount === 0`)
