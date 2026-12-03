# Stage 1 · P1 Self-Check & Industrial Precision Report (`mto-A-precision-anchors-detail-p1`)

- **Designation**: MTO Series A · `L3r2-A` (`r2 -> r1 -> Cold 2D`, strictly zero `r3`) · `L5@v02.1`
- **Sandbox**: `u-runs/ag/VP/P1/mto-A-precision-anchors-detail-p1/_trial/`
- **Serial Gate Status**: **PASS (100% Green — Stage 2 · P2 Unlocked)**

## 1. Gate Summary
- **Gate A (`scripts/model_gate.py`)**: `EXIT=0`, `20/20` GLBs PASS, `40/40` dual-key manifest entries verified (`sv-model/{assets,product}/mto/*` + `{assets,product}/mto/*`), `SV_MOTHER_MTO_v01.glb` immutable (`fe38fb07809ce6fdcca297cbc92cc336312f164c61db472aa72d02eade3adf58`), `mto-stage-v1c.json` SHA-256 synced.
- **Gate B (Khronos `glTF-Validator` + Manifold + BBox)**: `20/20`, `0 Errors / 0 Warnings / 0 Hints`, `non_manifold_edges = 0`, `boundary_half_edges = 0`, `bbox.min.y === 0.0000m`, shared PBR slots `<= 12` (max 6), `SV_MTO_PROXY_PEDESTAL.glb = 9,988 B <= 10,240 B`.
- **Gate C (Dual Engine + 4 Fault Injections)**: `THREE.GLTFLoader = 20/20`, React 18 `@react-three/fiber` + `@react-three/drei` `useGLTF = 20/20`, Faults (`http_404`, `http_503`, `corrupt_glb`, `timeout_3000ms`) = `4/4`, `pageErrors = 0`.
- **Cold 2D & 360° 144-Frame Orbit**: `7/7` RGBA WebP posters, `borderAlphaMax = 0`, `pureBlackPct = 0.00%`, `W/C = 9.645..33.67 >= 2.51`, `metalAreaPct = 2.2%..8.05% <= 15%`, `seamGlowViewportPct = 0.32%..0.52% <= 2.0%`, `DeltaE2000 = 0.1309..0.3008 <= 2.0`, `144-frame orbit = 0 clip / 0 float`.
- **3-Anchor Real-Time Visual Mapping (Zero New Hotspots)**:
  - `HS_ENGRAVE_ZONE` (`yaw = 0.22`): Live `512×192` `CanvasTexture` laser preview conformally mapped to curved collar (`P505`) and flush plaques (`P508/P504/CABINET/CONSOLE/PROXY`).
  - `HS_FOOTPRINT_DIM` (`yaw = -0.58`): Live 3D `cm/in` caliper envelope ruler + floor-locked (`minY === 0.0000m`) proportional scale preview.
  - `HS_MATERIAL_PROOF` (`yaw = 0.88`): CNAS/PONY calibration seal ring & badge linked to `/{market}/pages/quality-lab-reports#<reportId>`.
- **Single-Source & Compliance Unification**: Eliminated hardcoded yaws (`0.24/-0.56/0.86`) and bare hex (`0x9fc4a2`) in `sv-glb-stage.js`; unified Defense #4 `PROHIBITED_RE` + electrical/lithium ban + US `/en-us/` `MTO-CAB-01 -> MTO-PANT-01` + CA `/en-ca/` seating block into `CatalogFeedAdapter.js`; parallel dual-mount `SVFX_pedestal_ack` + `SVFX_seam_spine_out` `420ms` ack pulse verified; 5-cycle `dispose()` drift `= 0 <= ±2`, remaining `= 0`.

## 2. Visual & Telemetry Evidence
- Before/After 100% & 200% Comparisons: `evidence/p1_compare_{p504,console,cabinet,stage,p505,p508,proxy}_{100pct,200pct}.png` (14 sheets)
- Live 3D Engrave & Caliper Ruler Screenshots: `evidence/p1_3d_engrave_preview_{p505,p504}.png`, `evidence/p1_3d_dim_ruler_{cabinet_cm,console_in}.png`
- JSON Audit Logs: `gate_a_model_gate.json`, `gate_b_khronos_gltf_validator.json`, `gate_b_manifold_and_bbox.json`, `gate_c_dual_engine.json`, `gate_cold_and_orbit_audit.json`, `p1_anchors_and_compliance_audit.json`, `P1_GATE_SELFCHECK.json`
