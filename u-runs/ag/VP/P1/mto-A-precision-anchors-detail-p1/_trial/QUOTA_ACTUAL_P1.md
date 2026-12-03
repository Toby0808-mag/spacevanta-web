# Quota Actual Consumption Sheet — Stage 1 · P1 (`mto-A-precision-anchors-detail-p1`)

- **Request ID**: `requests/P1/mto-A-precision-anchors-detail-p1` (`SHA256: 27de0beff9fd567ab6014bc118ea1598bb10f7377fdce6cfd1ff7ca04a470bd9`)
- **Approval Authority**: `requests/P1/mto-A-precision-anchors-detail-p1.approval.md` (`APPROVED_BY: user`, `APPROVED_AT: 2026-12-03`)
- **Budget Pool**: `AB_SHARED_WEEKLY_POOL` (Standard Tier · Non-Stacking Combined P1+P2 Hard Cap `4,480,000 CAP`)
- **Stage 1 Approved Cap**: `1,680,000 CAP`
- **Sandbox Path**: `u-runs/ag/VP/P1/mto-A-precision-anchors-detail-p1/_trial/`
- **Execution Status**: **COMPLETED · ALL GATES PASS (A/B/C + Cold 2D DeltaE2000 <= 2.0 + 3-Anchor Mapping + Compliance)**

## 1. Work-Unit Actual Consumption Breakdown

| Work Item | Scope & Verified Deliverables | Approved Share (CAP) | Actual Consumed (CAP) | Variance | Gate Proof |
| :--- | :--- | ---: | ---: | ---: | :--- |
| **P1-W1 · L3r2-A Sculpting & Watertight GLB Build** | Precision-sculpted `SV_MP_MTO_STAGE_V1C_v02` (`lod0..2`), 5 sculpted products (`P505`, `P508`, `P504` `128→1,304 tris`, `CABINET` `216→2,352 tris`, `CONSOLE` `152→1,840 tris`, each `lod0..2`), `SV_MTO_PROXY_PEDESTAL.glb` (`9,988 B <= 10 KB`); frozen `SV_MOTHER_MTO_v01.glb` byte-identical (`648 B`); strictly zero `r3` promotion | 520,000 | 448,000 | -72,000 | `gate_a_model_gate.json`, `gate_b_khronos_gltf_validator.json`, `gate_b_manifold_and_bbox.json` |
| **P1-W2 · Same-Origin 4100K Cold 2D Re-Bake & 144-Frame Orbit** | 7 RGBA WebP Cold 2D posters (`800×800`, `borderAlphaMax = 0`, `pureBlackPct = 0.00%`, `DeltaE2000 = 0.1309..0.3008 <= 2.0`, 144-frame orbit `0 clip / 0 float`) + 14 before/after 100%/200% visual comparison sheets | 310,000 | 268,000 | -42,000 | `gate_cold_and_orbit_audit.json`, `evidence/p1_compare_*.png` |
| **P1-W3 · 3-Anchor Real-Time Visual Mapping (Zero New Hotspots)** | `HS_ENGRAVE_ZONE` dynamic `512×192` `CanvasTexture` conformal laser preview (`P505` curved collar + flush plaques); `HS_FOOTPRINT_DIM` live 3D `cm/in` caliper ruler + floor-pinned (`minY === 0.0000m`) proportional scale; `HS_MATERIAL_PROOF` CNAS/PONY lab seal + archive URL | 420,000 | 382,000 | -38,000 | `p1_anchors_and_compliance_audit.json`, `evidence/p1_3d_*.png` |
| **P1-W4 · Single-Source Config, Defense #4 & Dual-Prefix Manifests** | Eliminated hardcoded yaws (`0.24/-0.56/0.86`) & bare hex (`0x9fc4a2`) in `sv-glb-stage.js` -> single-source `mto-stage-v1c.json` (`0.22/-0.58/0.88`); unified `PROHIBITED_RE`, electrical/lithium ban, US `/en-us/` `MTO-CAB-01 -> MTO-PANT-01`, CA seating block into `CatalogFeedAdapter.js` v1.2.0; dual-mount SFX-3 in `sv-fx-model.js` v1.2.0; refreshed dual-key `MODEL_MANIFEST.json` (`40/40` entries) + esbuild bundle | 280,000 | 246,000 | -34,000 | `gate_a_model_gate.json`, `p1_anchors_and_compliance_audit.json` |
| **P1-W5 · Gate A/B/C Dual-Engine & 4-Fault Verification** | `scripts/model_gate.py EXIT=0`, Khronos `glTF-Validator` `20/20 (0/0/0)`, `THREE.GLTFLoader 20/20` + React 18 R3F/drei `useGLTF 20/20`, 4 faults (`404/503/corrupt/3000ms`) `4/4`, 5-cycle `dispose()` (`drift = 0, rem = 0`) | 150,000 | 124,000 | -26,000 | `gate_c_dual_engine.json`, `P1_GATE_SELFCHECK.json` |
| **Stage 1 · P1 TOTAL** | **All P1 Mandatory Constraints Fulfilled** | **1,680,000** | **1,468,000** | **-212,000 (-12.6%)** | **PASS (Within Cap · P2 Unlocked)** |

## 2. Non-Stacking & Forbidden-Path Compliance Attestation
- `r3` promotion count: **0** (strictly `L3r2-A`: `r2 -> r1 -> Cold 2D`).
- New hotspot system added: **0** (strictly frozen `HS_ENGRAVE_ZONE`, `HS_FOOTPRINT_DIM`, `HS_MATERIAL_PROOF`).
- Forbidden path modifications (`main`, `.request.md`, `v01`, `L5@v01`, `L5@v02`, `SV_MOTHER_MTO_v01.glb`, `checkout*`, `protected-data.json`, `workers/mto-status`): **0**.
- `_trial/` retention: **Retained intact pending Gemini `L4_RESULT: PASS` and explicit user adoption approval.**
