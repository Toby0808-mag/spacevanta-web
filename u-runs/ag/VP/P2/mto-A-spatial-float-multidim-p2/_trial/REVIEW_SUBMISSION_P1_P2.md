# MTO Series A (`L3r2-A · L5@v02.1`) — P1 → P2 Serial Upgrade Submission Package (For Gemini L4 Review & User Adoption Decision)

- **Branch**: `ag-u/mto-A-p1-p2-trial` (cleanly off `main@a81aa7e`)
- **Governance Lineage (All Merged to `main` via PRs #99 / #100 / #101 & Synced to Google Drive)**:
  - **Stage 1 · P1**: `requests/P1/mto-A-precision-anchors-detail-p1` (`CAP_APPROVED: 1,680,000`, `Actual: 1,468,000 CAP`) — Sandbox: `u-runs/ag/VP/P1/mto-A-precision-anchors-detail-p1/_trial/`
  - **Stage 2 · P2 + L4 Remediation Increment**: `requests/P2/mto-A-spatial-float-multidim-p2` (`CAP_APPROVED: 2,800,000`, `Baseline Actual: 2,412,000 CAP` + `L4 Remediation Increment: 145,000 CAP` = `2,557,000 CAP`, zero new budget) — Sandbox: `u-runs/ag/VP/P2/mto-A-spatial-float-multidim-p2/_trial/`
  - **Original V1**: `requests/V1/mto-A-spatial-float-selector-upgrade-v1` (`STATUS: SUPERSEDED_BY_P2`, `0 CAP` billed — non-stacking)
  - **Combined Non-Stacking Total**: **`4,025,000 / 4,480,000 CAP`** (`89.8%` of approved hard cap; `+455,000 CAP` headroom; **20 `.glb` + 7 Cold 2D `.webp` + 2 `MODEL_MANIFEST.json` 100% byte-identical untouched**)
- **Current Gate Status**: **ALL AUTOMATED TECHNICAL, VISUAL, CROSS-LINE, CONTRAST, COMPLIANCE & GOVERNANCE GATES PASS (0 Errors / 0 Warnings / 0 Page Errors)**
- **Hard-Stop Notice**: `_trial/` sandboxes are **retained intact** and this PR is **DO NOT MERGE** pending Gemini `L4_RESULT: PASS` and explicit user adoption approval.

---

## 1. Stage 1 · P1 Industrial Precision Sculpting, 3-Anchor Visual Mapping & Rule Unification

### 1.1 L3r2-A Geometry & Material Upgrade (`r2 -> r1 -> Cold 2D`, Zero `r3` Promotion)
- Immutable mother preserved byte-identically: `SV_MOTHER_MTO_v01.glb` (`648 B`, SHA-256 `fe38fb07809ce6fdcca297cbc92cc336312f164c61db472aa72d02eade3adf58`).
- Shared PBR material slots strictly `<= 12` (max `6`), `bbox.min.y === 0.0000m`, watertight manifold (`nonManifoldHalfEdges = 0`, `boundaryHalfEdges = 0`), `SV_MTO_PROXY_PEDESTAL.glb = 9,988 B <= 10,240 B`.

| Model Asset (`LOD0` Primary) | Tier | Pre-P1 Tris | Post-P1 Tris | LOD0 Bytes | Shared PBR Mats | `bbox.min.y` | Manifold (NM / Bnd) | Key Industrial Detail Upgrades |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | :---: | :--- |
| `SV_MP_MTO_STAGE_V1C_v02.glb` | `r2` | 308 | **1,048** | 70,324 B | 6 (`<= 12`) | `0.0000m` | `0 / 0` | Beveled plinths, recessed blue seam channel + aura rail, precision corner micro-feet, `SVFX_pedestal_ack` + `SVFX_seam_spine_out` mounts |
| `SV_MTO_PROD_P505_v02.glb` (`P5-05`) | `r2` | 1,024 | **2,924** | 57,844 B | 4 (`<= 12`) | `0.0000m` | `0 / 0` | Multi-step chamfered lid collar, contoured silicone grip ring, kiln ceramic inner lip, precision brushed pewter laser band |
| `SV_MTO_PROD_P508_v02.glb` (`P5-08`) | `r2` | 640 | **1,892** | 46,960 B | 5 (`<= 12`) | `0.0000m` | `0 / 0` | Chamfered kiln-stone chawan rim, dual-slot walnut cradle with recessed pewter plaque, tapered bamboo whisk dome |
| `SV_MTO_PROD_P504_v02.glb` (`P5-04`) | `r2` | **128** | **1,304** | 60,228 B | 5 (`<= 12`) | `0.0000m` | `0 / 0` | 10.2× detail boost: mitered raised tray rails, beveled slate coaster insert, recessed corner bumper feet, milled corner maker tag |
| `SV_MTO_PROD_CABINET_v02.glb` (`MTO-CAB-01` / `MTO-PANT-01`) | `r2` | **216** | **2,352** | 116,856 B | 6 (`<= 12`) | `0.0000m` | `0 / 0` | 10.9× detail boost: chamfered structural frame, recessed louver/panel grooves, brushed pulls, beveled sintered top & adjustable floor glides |
| `SV_MTO_PROD_CONSOLE_v02.glb` (`MTO-CON-01`) | `r2` | **152** | **1,840** | 97,656 B | 6 (`<= 12`) | `0.0000m` | `0 / 0` | 12.1× detail boost: chamfered 12mm sintered stone slab, recessed steel apron & pewter serial plate, lower slatted tray + corner gussets & leveling feet |
| `SV_MTO_PROXY_PEDESTAL.glb` | `r1` | 64 | **104** | **9,988 B** (`<= 10 KB`) | 5 (`<= 12`) | `0.0000m` | `0 / 0` | Chamfered universal specimen plinth with recessed seam band + pewter label bezel, strictly under 10 KB budget |

### 1.2 Same-Origin 4100K Cold 2D WebP Re-Bake & 360° 144-Frame Orbit Audit
- Source log: `u-runs/ag/VP/P1/mto-A-precision-anchors-detail-p1/_trial/gate_cold_and_orbit_audit.json`
- All **7/7** posters baked from the exact post-P1 GLBs under 4100K 5-side softbox IBL (`800×800` RGBA WebP, zero white border, zero pure black, zero clip/float across 144 turntable frames):

| Cold 2D Poster (`web/public/sv-model/mto/cold/`) | Bytes | `borderAlphaMax` | `pureBlackPct` | `W/C Ratio` (`>= 2.51`) | `metalAreaPct` (`<= 15%`) | `seamGlowPct` (`<= 2.0%`) | `DeltaE2000` (`<= 2.0`) | 144-Frame Orbit (Clip / Float) |
| :--- | ---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `SV_MTO_COLD_STAGE_v02.webp` | 13,016 B | `0` | `0.00%` | `33.67` | `2.20%` | `0.32%` | **`0.1309`** | `0 / 0` |
| `SV_MTO_COLD_P505_v02.webp` | 16,004 B | `0` | `0.00%` | `12.01` | `6.51%` | `0.52%` | **`0.2434`** | `0 / 0` |
| `SV_MTO_COLD_P508_v02.webp` | 15,404 B | `0` | `0.00%` | `15.74` | `4.77%` | `0.52%` | **`0.2490`** | `0 / 0` |
| `SV_MTO_COLD_P504_v02.webp` | 13,676 B | `0` | `0.00%` | `14.99` | `4.74%` | `0.50%` | **`0.2330`** | `0 / 0` |
| `SV_MTO_COLD_CABINET_v02.webp` | 22,048 B | `0` | `0.00%` | `10.37` | `8.05%` | `0.42%` | **`0.2780`** | `0 / 0` |
| `SV_MTO_COLD_CONSOLE_v02.webp` | 21,670 B | `0` | `0.00%` | `9.65` | `7.81%` | `0.49%` | **`0.3008`** | `0 / 0` |
| `SV_MTO_COLD_PROXY_v02.webp` | 17,454 B | `0` | `0.00%` | `10.96` | `6.13%` | `0.52%` | **`0.2515`** | `0 / 0` |

### 1.3 Three-Anchor Real-Time Visual Mapping, Single-Source Config & Compliance Unification
- **Zero New Hotspot Systems**: Strictly uses frozen `HS_ENGRAVE_ZONE`, `HS_FOOTPRINT_DIM`, `HS_MATERIAL_PROOF`.
  - `HS_ENGRAVE_ZONE` (`yaw = 0.22`): Conformal dynamic `512×192` `CanvasTexture` laser inscription layer (`CylinderGeometry` collar wrap on `P505`; precision flush plaques on `P508`, `P504`, `CABINET`, `CONSOLE`, `PROXY`) with live ASCII mapping, in-place canvas reuse, and Defense #4 redline state.
  - `HS_FOOTPRINT_DIM` (`yaw = -0.58`): Lightweight 3D `cm/in` caliper envelope ruler (`LineSegments` + token-styled Canvas2D badges) + O(1) floor-pinned (`bbox.min.y === 0.0000m`) proportional scale preview.
  - `HS_MATERIAL_PROOF` (`yaw = 0.88`): CNAS / PONY calibration seal ring & badge linked to `/{market}/pages/quality-lab-reports#<reportId>` (root `/pages/quality-lab-reports#<reportId>` for default `hk` market).
- **Single-Source Configuration**: Eliminated legacy hardcoded yaws (`0.24 / -0.56 / 0.86`) and bare hex (`0x9fc4a2`) in `sv-glb-stage.js`; reads `mto-stage-v1c.json` (`0.22 / -0.58 / 0.88`, C2 `140ms + 220ms, zeta=1.0, omega=9.2`, CSS tokens `var(--sv-*)`) and shares the prefetched profile with `sv-fx-model.js` v1.2.0.
- **Unified Compliance Pre-Screen (`CatalogFeedAdapter.js` v1.2.0)**: Unified Defense #4 `PROHIBITED_RE` (trademark/banned terms) + `SAFE_ENGRAVE_RE` + electrical/lithium appliance 100% block + US `/en-us/` automatic `MTO-CAB-01 -> MTO-PANT-01` routing + CA `/en-ca/` upholstered seating block + full Bundle/Privilege `tasting_sachet` (`P3-01-TASTE`, CA Phase 1 non-food gate) compatibility.
- **Dual-Prefix Manifests**: Refreshed both `MODEL_MANIFEST.json` files (`40/40` entries covering canonical `sv-model/{assets,product}/mto/*` + compat `{assets,product}/mto/*`) and `mto-stage-v1c.json` (`model_sha256: f9bab4d773f64398ee2916be2c003989a4ce06e78128f42717146784e81958d6`).

### 1.4 Technical Gates A / B / C (P1 Foundation)
| Gate | Verification Tool / Engine | Result | Evidence File |
| :--- | :--- | :--- | :--- |
| **Gate A** | `scripts/model_gate.py` (`EXIT=0`) + Dual-Key Manifest SHA-256/Bytes | **PASS** (`20/20` GLBs, `40/40` manifest keys, `SV_MOTHER_MTO_v01` immutable) | `P1/_trial/gate_a_model_gate.json` |
| **Gate B** | Official Khronos `glTF-Validator` + Watertight Manifold + BBox | **PASS** (`20/20`, `0 Errors / 0 Warnings / 0 Hints`, `0/0` manifold, `min.y === 0.0000m`, mats `<= 6`) | `P1/_trial/gate_b_khronos_gltf_validator.json`, `P1/_trial/gate_b_manifold_and_bbox.json` |
| **Gate C** | Real Chromium WebGL Dual-Engine (`THREE.GLTFLoader` + React 18 `@react-three/fiber`/`@react-three/drei` `useGLTF`) + 4 Faults | **PASS** (`THREE=20/20`, `R3F useGLTF=20/20`, Faults `404/503/corrupt/3000ms = 4/4`, `pageErrors = 0`) | `P1/_trial/gate_c_dual_engine.json` |
| **P1 Self-Check** | Single-source yaws, 3-anchor mapping, dual-mount ack, 5-cycle `dispose()` | **PASS** (`yaws = 0.22/-0.58/0.88`, `dualAck = 420ms`, `disposeDrift = 0`, `rem = 0`) | `P1/_trial/p1_anchors_and_compliance_audit.json`, `P1/_trial/P1_GATE_SELFCHECK.json` |

---

## 2. Stage 2 · P2 Unified 1+4 Spatial Float & 4-Way Real-Time Customizer Sync

### 2.1 Four-Shell Consolidation
Full matrix documented in `u-runs/ag/VP/P2/mto-A-spatial-float-multidim-p2/_trial/SHELL_CONSOLIDATION_MAP.md`:
- `sv-mto-showcase` (Homepage MTO) -> S0 Cold 2D trigger (`0 WebGL / 0 GLB`) invoking `SpaceVanta.models.mto.openSpatialFloat({ authorityMode: "home_preview" })` (legacy inline MTO dead code 100% purged from `sv-home-core-showcase.js`)
- `sv-mto-studio` (`/pages/mto`) -> S0 Cold 2D trigger (`0 WebGL / 0 GLB`) invoking `SpaceVanta.models.mto.openSpatialFloat({ authorityMode: "studio_full" })` + full Zero-Reset URL/`sessionStorage` hydration
- `sv-mto-spine-studio` & `sv-mto-template-refinement` -> Absorbed into global driver layer (`sv-driver-hub.js` v1.6.0 + `SVRootPortal` + `sv-mto-float.css` + `CatalogFeedAdapter.js` v1.2.0)

### 2.2 Dual-Viewport Quantified E2E Verification (`1440×900` & `375×812`)
Source log: `u-runs/ag/VP/P2/mto-A-spatial-float-multidim-p2/_trial/p2_e2e_dual_viewport_audit.json`

| Metric / Requirement | Hard Threshold | Verified Actual | Status |
| :--- | :--- | :--- | :---: |
| **S0 Cold Initial State (Home & Studio)** | `0 WebGL / 0 GLB`, `CLS = 0` | `webglCanvases = 0`, `glbRequests = 0`, `CLS = 0` | **PASS** |
| **Spatial Float Open INP (S0 -> S3)** | `<= 200ms`, zero scroll jump | **`149.6ms <= 200ms`**, `scrollY = 0 -> 0`, `CLS = 0.000` | **PASS** |
| **Portal Isolation & A11y** | Mounted on `#sv-root-portal` (direct `body` child), background `inert` | `parentIsPortal = true`, `portalIsBodyChild = true`, `backgroundInert = true` | **PASS** |
| **Desktop `1440×900` Split Layout** | Left 3D stage + right selector cabin | `desktopLeftRightSplit = true`, 3 hotspots `44×44px` visible | **PASS** |
| **Mobile `375×812` Compact Cabin** | Top 3D + bottom cabin, `scrollWidth === 375` | `topBottomLayout = true`, `homeSW = 375`, `studioSW = 375` | **PASS** |
| **4-Way Bidirectional Sync Latency** | `<= 120ms` (`forward_engrave < 50ms`) | **`maxSyncMs = 9.2ms`**, **`forward_engrave` peak `3.5ms` (`avg 0.78ms`, down from `118.1ms`)** | **PASS** |
| **C2 Satellite Switch Physics** | `140ms` fade + `220ms` (`zeta=1.0, omega=9.2`, overshoot `0mm`) | `old_fade_out_ms = 140`, `new_lift_in_ms = 220`, `zeta = 1`, `omega = 9.2`, `overshoot_mm = 0` | **PASS** |
| **3D Hotspot Reverse Sync, Centering & Deadzone** | `>= 44×44px`, active dot centered (`dx=0/dy=0`) + `12px` orbit drag deadzone | All 3 pins `44×44px`, active dot `scale(1.12)` **`dx = 0, dy = 0`**, `dragDeadzone12pxOk = true`, `card02/03/boundsActive = true` | **PASS** |
| **OOB Clamping & Rebound** | Clamp to envelope + visible alert | `alertVisible = true`, `clampedCm = 90` (`11.8–35.4 in`) | **PASS** |
| **`home_preview` Authority Guard** | 0 embedded `<form>`, Zero-Reset CTA with 7 params | `embeddedForms = 0`, `ctaHref = /en-gb/pages/mto?slot=MTO-CON-01&engrave=CORNER+30CM&dim_w=85&dim_d=40&dim_h=88&unit=in&zero_reset=1` | **PASS** |
| **Home -> `/pages/mto` Zero-Reset Hydration** | S0 `0 GLB` + SKU/engrave/dims/unit 100% restored | `activeSku = MTO-CON-01`, `engrave = "CORNER 30CM"`, `s3Dims = "33.5 × 15.7 × 34.6 in"`, `unitInPressed = true`, `s0GlbRequests = 0` | **PASS** |
| **US `/en-us/` Compliance Auto-Routing** | `MTO-CAB-01 -> MTO-PANT-01` across Home & Zero-Reset URL | `usAutoRoutedPantry = true`, `/en-us/pages/mto?slot=MTO-CAB-01` auto-selects `MTO-PANT-01` with `"PANTRY BAY A"` restored | **PASS** |
| **`studio_full` Track A & Track B Compliance** | CNAS/PONY link, `sv_routine_draft_v1`, Defense #4 block, electrical ban, Z1 `I0` `0s` + 3-click idempotency | `labHref` verified (`rgb(37,35,33)` AAA), `routineSavedOk = true`, `def4AlertVisible = true`, `elecBlocked = true`, `Z1/I0/0s`, `postsEmittedFor3Clicks = 1`, `receiptCode = SV-2026-9042` | **PASS** |
| **`SV-XXXX-XXXX` Dynamic `hold_hours`** | Shown when present, entire row `hidden` when absent | `holdVisibleWhenPresent = true` (`SV-HOLD-72HR`), `holdHiddenWhenAbsent = true` (`SV-2026-9042`) | **PASS** |
| **Parallel Dual-Mount `SFX-3` Ack** | `SVFX_pedestal_ack` + `SVFX_seam_spine_out`, `<= 420ms`, glow `<= 2.0%` | `durationMs = 420`, `mountsTriggered = ['SVFX_pedestal_ack', 'SVFX_seam_spine_out']`, `maxGlowViewportPct = 2.0` | **PASS** |
| **5-Cycle Esc / Backdrop Focus & `dispose()`** | Focus restored, `inert` cleared, drift `<= ±2`, remaining `0` | `cycles = 5`, `beforeDrift = 1` (`33, 32, 32, 32, 32`), `maxAfterGeometries = 0`, `maxAfterTextures = 0`, `programs = 0`, `focusRestoredOnCycle5 = true` | **PASS** |
| **Deterministic Smart Slot & Global Purity** | `SMART_MODEL_SLOT_MTO_G0` `0` LLM, `STRICT_HEX=1`, 0 `innerHTML`, 0 hardcoded prices, `Sold by = 0`, `HK$ = 0`, brand `notranslate` | `llmCalls = 0`, `bareHex = 0`, `innerHTML = 0`, `hardcodedPrice = 0`, `soldBy = 0`, `hkDollar = 0`, `r2Dev = 0`, `pageErrors = 0` | **PASS** |

### 2.3 Five-Class `SFX-3` Fault Injection & `?sv_motion=off` Log
Source log: `u-runs/ag/VP/P2/mto-A-spatial-float-multidim-p2/_trial/p2_sfx3_5class_fault_log.json`

| Injection Case | Trigger Condition | Observed `fault` | Observed `fallback` | `pageErrors` | Status |
| :--- | :--- | :--- | :--- | :---: | :---: |
| **Reduced Motion (`?sv_motion=off`)** | Query kill-switch active | `none` (`reduced: true`) | `static_receipt_badge` (`durationMs: 0`) | `0` | **PASS** |
| **Class 1 · `missing_mount`** | Omit `SVFX_seam_spine_out` from mount list | `missing_mount` | `r1` (silent) | `0` | **PASS** |
| **Class 2 · `sha256_mismatch`** | Supply `0x00...00` expected model hash | `sha256_mismatch` | `r1` (silent) | `0` | **PASS** |
| **Class 3 · `corrupt_profile`** | Serve malformed JSON (`{not valid json!!`) | `corrupt_profile` | `r1` (silent) | `0` | **PASS** |
| **Class 4 · `timeout_3000ms`** | Delay profile HTTP response `> 3.4s` | `timeout_3000ms` (`elapsedMs: 3005`) | `r1` (silent) | `0` | **PASS** |
| **Class 5 · `webgl_context_lost`** | Inject `webglLost: true` context loss | `webgl_context_lost` | `cold_2d` (silent) | `0` | **PASS** |

### 2.4 L4 Pre-Pass Remediation Verification (2 Blocking Fixes + 3 Smooth Optimizations)
Source log: `u-runs/ag/VP/P2/mto-A-spatial-float-multidim-p2/_trial/p2_crossline_tasting_regression_audit.json` & `check_gates_l4_remediation.log`

| Remediation Item | Target Files | Verified Post-Fix Result | Status |
| :--- | :--- | :--- | :---: |
| **Blocker #1 · Restore `tasting_sachet` & `buildAspectSafeLabelTexture(img)`** | `sv-glb-stage.js`, `sv-glb-stage.bundle.js`, `CatalogFeedAdapter.js`, `sv-driver-hub.js` | `VALID_FORMS.tasting_sachet === "tasting_sachet"`, `getTastingSachetItem("us"/"hk").skuId === "P3-01-TASTE"`, `getTastingSachetItem("ca") === null`, `bundle.autoBaseUrl("tasting_sachet")` ends with `SV_MPROTO_BASE_tasting_sachet.glb`, `SVGlbStage.AUTO_FORMS` has 6 forms, `buildWarmPaperNameplateTexture` Privilege tasting renders 256×256 warm paper `[251,247,240]` (`2045` ink px), `buildAspectSafeLabelTexture` outputs 256×256 warm-paper centered 1:1 crop (zero stretch) | **PASS** |
| **Blocker #2 · PALETTE v1.2.1 Contrast AAA & Active Hotspot Centering** | `sv-mto-float.css` | `.sv-mto-float__lab-link` (`12px`) & `.sv-mto-float__spine.is-ack-pulse .sv-mto-float__spine-label` (`11px`) computed color = `rgb(37, 35, 33)` (`var(--sv-ink)`, **`14.66:1 AAA`**), spine pulse pill bg = `rgb(237, 243, 236)` (`var(--sv-sage-tint)`); active hotspot dot `transform: scale(1.12)` centered strictly at **`dx = 0, dy = 0`** (`0px` drift) | **PASS** |
| **Smooth Opt #1 · Home Showcase Single-Path Cleanup** | `sv-home-core-showcase.js` | `openMtoShortInfo`, `sets[2]`, `/mto/request`, `collapseMto`, `persistMtoHandoff`, `refreshMtoDeck` hits = **`0`**; Home MTO 100% single-paths to `SpaceVanta.models.mto.openSpatialFloat` | **PASS** |
| **Smooth Opt #2 · Unified Default `hk` Root Path Prefix** | `CatalogFeedAdapter.js`, `sv-driver-hub.js`, `sv-glb-stage.js` | `resolveLabArchiveUrl(item, "hk") === "/pages/quality-lab-reports#CNAS-2026-P505"`, `buildZeroResetUrl({ market: "hk" })` starts with `"/pages/mto?"` (zero `/en-hk` mismatch) | **PASS** |
| **Smooth Opt #3 · Live Engraving Fast-Path (`< 50ms`)** | `sv-driver-hub.js`, `sv-glb-stage.js`, `sv-glb-stage.bundle.js` | Partial DOM update (zero overlay rebuild on typing) + in-place `CanvasTexture` reuse + cached `maxAnisotropy` & CSS tokens -> `forward_engrave` peak dropped **`118.1ms -> 3.5ms`** (`avg 0.78ms`, 6/6 samples `<= 3.5ms`) | **PASS** |

---

## 3. Visual & Audit Evidence Index (All Committed in `_trial/` Sandboxes)

- **P1 Before/After 100% & 200% Sculpting Comparisons (14 sheets)**:
  - `u-runs/ag/VP/P1/mto-A-precision-anchors-detail-p1/_trial/evidence/p1_compare_{p504,console,cabinet,stage,p505,p508,proxy}_{100pct,200pct}.png`
- **P1 Live 3D Laser Engraving & `cm/in` Caliper Ruler Screenshots (4 sheets)**:
  - `u-runs/ag/VP/P1/mto-A-precision-anchors-detail-p1/_trial/evidence/p1_3d_engrave_preview_{p505,p504}.png`
  - `u-runs/ag/VP/P1/mto-A-precision-anchors-detail-p1/_trial/evidence/p1_3d_dim_ruler_{cabinet_cm,console_in}.png`
- **P2 Dual-Viewport (`1440×900` & `375×812`) Spatial Float Screenshots (4 sheets)**:
  - `u-runs/ag/VP/P2/mto-A-spatial-float-multidim-p2/_trial/evidence/p2_desktop_1440x900_home_preview.png`
  - `u-runs/ag/VP/P2/mto-A-spatial-float-multidim-p2/_trial/evidence/p2_desktop_1440x900_studio_full.png`
  - `u-runs/ag/VP/P2/mto-A-spatial-float-multidim-p2/_trial/evidence/p2_mobile_375x812_home_preview.png`
  - `u-runs/ag/VP/P2/mto-A-spatial-float-multidim-p2/_trial/evidence/p2_mobile_375x812_studio_full.png`
- **Machine-Readable Gate & Telemetry Logs**:
  - P1: `gate_a_model_gate.json`, `gate_b_khronos_gltf_validator.json`, `gate_b_manifold_and_bbox.json`, `gate_c_dual_engine.json`, `gate_cold_and_orbit_audit.json`, `p1_anchors_and_compliance_audit.json`, `P1_GATE_SELFCHECK.json`, `QUOTA_ACTUAL_P1.md`
  - P2: `p2_e2e_dual_viewport_audit.json`, `p2_sfx3_5class_fault_log.json`, `SHELL_CONSOLIDATION_MAP.md`, `QUOTA_ACTUAL_P1_P2.md`

---

## 4. Requested Next Governance Actions
1. **Gemini Design Review (L4)**: Inspect the P1 100%/200% comparisons, live 3D engrave/ruler captures, Cold 2D `DeltaE2000 <= 2.0` audit, P2 dual-viewport captures/E2E logs, 5-class SFX-3 fault log, and Quota Actual Consumption Sheet -> issue formal L4 verdict (`L4_RESULT: PASS`).
2. **User Adoption Approval**: Upon `L4_RESULT: PASS` and user approval, Antigravity will promote the approved assets & driver changes from `_trial/` to production trunk (`ag/` branch), clean `_trial/`, and execute three-end delivery (GitHub + Google Drive + incremental upload package).
