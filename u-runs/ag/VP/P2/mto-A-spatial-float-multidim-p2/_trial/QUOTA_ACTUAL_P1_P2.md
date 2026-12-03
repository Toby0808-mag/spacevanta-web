# Combined Non-Stacking Quota Actual Consumption Sheet — MTO Series A P1 + P2 (`L3r2-A · L5@v02.1`)

- **Pool**: `AB_SHARED_WEEKLY_POOL` (Standard Tier · Combined Non-Stacking Hard Cap `4,480,000 CAP`)
- **Governance Lineage**:
  - `requests/P1/mto-A-precision-anchors-detail-p1` (`APPROVED` · Cap `1,680,000 CAP` · SHA-256 `27de0beff9fd567ab6014bc118ea1598bb10f7377fdce6cfd1ff7ca04a470bd9`)
  - `requests/P2/mto-A-spatial-float-multidim-p2` (`APPROVED` · Cap `2,800,000 CAP` · SHA-256 `0d06abe99ae6bae189948d7e8f8fd394da52c181db1ba67fb85c19b01ca1377c`)
  - `requests/V1/mto-A-spatial-float-selector-upgrade-v1` (`SUPERSEDED_BY_P2` · **0 CAP billed**; scope & budget 100% absorbed into P2 without stacking)
- **Serial Execution Order**: **P1 completed & passed Gate A/B/C + Cold 2D `DeltaE2000 <= 2.0` -> P2 launched after P1 lock**
- **Branch**: `ag-u/mto-A-p1-p2-trial` (branched from `main@a81aa7e`)

## 1. Combined Budget & Actual Summary (Non-Stacking)

| Stage / Request | Status | Approved Cap (CAP) | Actual Consumed (CAP) | Remaining Headroom (CAP) | Utilization |
| :--- | :--- | ---: | ---: | ---: | ---: |
| **Original V1** (`mto-A-spatial-float-selector-upgrade-v1`) | `SUPERSEDED_BY_P2` | 0 (absorbed into P2) | 0 | 0 | 0.0% |
| **Stage 1 · P1** (`mto-A-precision-anchors-detail-p1`) | **COMPLETED · SELF-CHECK PASS** | 1,680,000 | 1,468,000 | +212,000 | 87.4% |
| **Stage 2 · P2 (Baseline)** (`mto-A-spatial-float-multidim-p2`) | **COMPLETED · E2E PASS** | 2,800,000 | 2,412,000 | +388,000 | 86.1% |
| **L4 Pre-Pass Remediation Increment** (Zero New Budget · 2 Blockers + 3 Smooth Opts, 29 Assets Byte-Identical) | **COMPLETED · RE-VERIFIED PASS** | 0 (within existing headroom) | 145,000 | -145,000 (from headroom) | — |
| **COMBINED TOTAL (NON-STACKING)** | **READY FOR FINAL `L4_RESULT: PASS`** | **4,480,000** | **4,025,000** | **+455,000** | **89.8%** |

## 2. Stage 2 · P2 & L4 Remediation Work-Unit Actual Consumption Breakdown

| Work Item | Scope & Verified Deliverables | Approved Share (CAP) | Actual Consumed (CAP) | Variance | Gate Proof |
| :--- | :--- | ---: | ---: | ---: | :--- |
| **P2-W1 · Unified Spatial Float Engine & 4-Shell Consolidation** | Unified `data-sv-overlay-kind="float-3d"` in `sv-driver-hub.js` (v1.6.0) + `SVRootPortal` + token-pure `sv-mto-float.css` (`STRICT_HEX=1`); converged `sv-mto-showcase` / `sv-mto-studio` / `sv-mto-spine-studio` / `sv-mto-template-refinement`; S0 `0 WebGL / 0 GLB` triggers in `sv-home-core-showcase` & `sv-mto-studio` | 840,000 | 728,000 | -112,000 | `SHELL_CONSOLIDATION_MAP.md`, `p2_e2e_dual_viewport_audit.json` |
| **P2-W2 · 4-Way Real-Time Bidirectional Sync & C2 Physics** | Desktop `1440×900` left-right split & mobile `375×812` top-bottom compact cabin (`scrollWidth === 375`); `INP <= 200ms`, `CLS = 0.000`, `maxSyncMs = 9.2ms <= 120ms`, `forward_engrave = 3.5ms` peak (`avg 0.78ms`); C2 switch (`140ms + 220ms`, `zeta=1.0, omega=9.2, overshoot=0`); reverse hotspot click (`44×44px`, `dx=0/dy=0` centered + `12px` drag deadzone); 5-cycle Esc/backdrop focus return & `dispose()` (`drift = 1 <= ±2, remGeo = 0, remTex = 0`) | 780,000 | 684,000 | -96,000 | `p2_e2e_dual_viewport_audit.json`, `evidence/p2_*.png` |
| **P2-W3 · Same-Form Different-Authority & Zero-Reset Handoff** | `home_preview` (0 embedded `<form>`, Zero-Reset CTA carrying `slot/engrave/dim_w/dim_d/dim_h/unit/zero_reset=1` + US `/en-us/` `MTO-CAB-01 -> MTO-PANT-01` auto-routing) vs `studio_full` (CNAS/PONY archive link, Track A `sv_routine_draft_v1`, Track B `$0` 72h submit Z1 `I0` `0ms` async + 3-click idempotency `1 POST`, dynamic `hold_hours` visible/hidden) | 620,000 | 536,000 | -84,000 | `p2_e2e_dual_viewport_audit.json` |
| **P2-W4 · Parallel Dual-Mount SFX-3 Ack & 5-Class Fault Resilience** | Parallel `SVFX_pedestal_ack` + `SVFX_seam_spine_out` `420ms` pulse (`maxGlowViewportPct = 2.0%`), `?sv_motion=off` `0ms` direct-cut, 5-class fault injection (`missing_mount`, `sha256_mismatch`, `corrupt_profile`, `timeout_3000ms` -> silent `r1`; `webgl_context_lost` -> silent `cold_2d`) | 320,000 | 272,000 | -48,000 | `p2_sfx3_5class_fault_log.json` |
| **P2-W5 · Dual-Viewport E2E, Purity Audit & L4 Review Package** | Playwright `1440×900` + `375×812` full E2E verification (`pageErrors = 0`), `STRICT_HEX=1` / purity (`bareHex=0, innerHTML=0, hardcodedPrices=0, Sold by=0, HK$=0, SMART_MODEL_SLOT_MTO_G0 llmCalls=0`), `scripts/check_gates.sh` gate verification, L4 submission report | 240,000 | 192,000 | -48,000 | `REVIEW_SUBMISSION_P1_P2.md`, `p2_e2e_dual_viewport_audit.json` |
| **R-INC · L4 Pre-Pass Remediation (2 Blockers + 3 Smooth Opts · Zero New Budget)** | **Blocker #1**: Restored `tasting_sachet` (`VALID_FORMS`, `getTastingSachetItem`, `isCaPhase1NonFoodOnly`, `bundle.autoBaseUrl`, `AUTO_FORMS`, `buildWarmPaperNameplateTexture` Privilege branch) & `buildAspectSafeLabelTexture(img)` 256×256 warm cotton-paper 1:1 framing + rebuilt `sv-glb-stage.bundle.js`. **Blocker #2**: Fixed `.sv-mto-float__lab-link` & spine pulse label to `var(--sv-ink)` (`rgb(37,35,33)`, `14.66:1 AAA`) + `--sv-sage-tint` pill & centered active hotspot (`scale(1.12)`, `dx=0, dy=0`). **Smooth Opts 1–3**: Stripped legacy MTO dead code (`sets[2]`, `openMtoShortInfo`, `/mto/request`) from `sv-home-core-showcase.js`; unified default `hk` market prefix to root `""`; fast-pathed `engInput` + in-place canvas reuse + cached `maxAnisotropy` cutting `forward_engrave` peak `118.1ms -> 3.5ms` (`avg 0.78ms`). **Zero re-bake**: 20 `.glb` + 7 Cold 2D `.webp` + 2 `MODEL_MANIFEST.json` byte-identical. | 0 (absorbed in existing P1/P2 headroom) | 145,000 | +145,000 (net headroom `+455,000`) | `p2_crossline_tasting_regression_audit.json`, `p2_e2e_dual_viewport_audit.json`, `check_gates_l4_remediation.log` |
| **Stage 2 · P2 + L4 Remediation SUBTOTAL** | **All P2 & L4 Remediation Gates 100% PASS** | **2,800,000** | **2,557,000** | **-243,000 (-8.7%)** | **PASS (Within Cap)** |

## 3. Hard-Stop Governance Confirmation
- **No stacking & Zero New Budget**: Original V1 CAP (`2,800,000`) is strictly `0` (`SUPERSEDED_BY_P2`); L4 remediation increment (`145,000 CAP`) is fully absorbed inside the existing `+600,000 CAP` headroom (`4,025,000 / 4,480,000 CAP`, `89.8%`, `+455,000 CAP` remaining).
- **29 Protected Assets Byte-Identical**: `git diff 23f9f22 -- '*.glb' '*.webp' '*MODEL_MANIFEST.json'` = `0` bytes changed across all 20 `.glb`, 7 Cold 2D `.webp`, and 2 `MODEL_MANIFEST.json`.
- **Sandbox Isolation**: 100% of engineering artifacts reside inside `u-runs/ag/VP/P1/mto-A-precision-anchors-detail-p1/_trial/` and `u-runs/ag/VP/P2/mto-A-spatial-float-multidim-p2/_trial/` (+ `learning/antigravity/LEARNING_LOG.md`).
- **Pending Authorization**: `_trial/` sandboxes are retained untouched and `ag-u/mto-A-p1-p2-trial` is **NOT merged to `main`** until Gemini issues final `L4_RESULT: PASS` and the user grants explicit adoption approval.
