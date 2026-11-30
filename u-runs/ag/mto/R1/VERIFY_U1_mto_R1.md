# VERIFY_U1_mto_R1.md (U1-mto-R1 · Round 1-F · D1-R / D4-R / D6-R)

- **Branch**: `ag-u/mto-U1` (PR #14)
- **Approved & Locked (5)**: `U3-D2`, `U3-D3`, `U3-D5`, `U3-D7`, `U3-D8` (`498,000 / 750,000` `POOL_DIRECTIONS`, untouched)
- **Round 1-F Directed Rerun (`POOL_FOLLOWUP`)**: `D1-R (24,000)` + `D4-R (48,000)` + `D6-R (58,000)` = `130,000 / 150,000` (`POOL_SUBMIT_RESERVE 50,000` untouched)
- **Gate Hold**: `_trial/` retained & `FINAL.md` withheld pending U3 review of `D1-R / D4-R / D6-R`.

## D1-R Verification
- `D1/dna_d1_calibrated.css`: `--sv-ink-muted` locked to `#6B655C` (`H=36.0°`, `5.40:1` on `#F7F7F5`, `5.12:1` on `#EDF3EC` AA).
- Market & Copy: `hk` default + `en-US` copy + `HKD` settlement (`sv-core_d1_hk_default.js`, `locales_en_patch_mto.json`).
- Tool Logs (`D1/d1_r_validation_log.txt`): `paths_check.py` EXIT 0 (`OK: paths passed`), zero bare hex `0 hits`, 5-word `BRAND_TERMS` (`SpaceVanta`, `Space Vanta`, `Bundle`, `MTO`, `Scene`) `translate="no" class="notranslate"` verified.

## D4-R Verification
- R2 Prefix Unification (Protocol 12 §3): `sv-model/assets/mto/` (10 ecosystem `.glb` + `MODEL_MANIFEST.json`) + `sv-model/product/mto-sku-0X/` (15 SKU `.glb`); legacy `m/` retained until migration completes; CFOPS submitted at `requests/CFOPS/mto-r2-prefix-cache.request.md`.
- Merged 25-Model Manifest: `u-runs/ag/mto/R1/MODEL_MANIFEST.json` (`totalModels: 25`, SHA-256 `cfcd2e8a6b95...`).
- Staged & Packed: `links/LINKS.md` (`mto-model` `DEFERRED`, `mto-status` `LINKED`, `models-base` aligned) & `deferred/mto-model-worker/PROPOSAL.md` packed into handoff zip.
- Live `MTO-WORKER-014` Probes (`D4/d4_r_probe_and_fallback_log.txt`):
  - `GET /health` -> `200` (`2.206s`), `GET /mto/status?code=SV-TEST-0000` -> `404` (`3.224s`), `GET /mto/mine` -> `200` (`2.531s`), `POST /mto/request` -> `400` (`0.389s`), `POST /mto/confirm` -> `404` (`0.421s`), `POST /mto/decline` -> `404` (`2.456s`), `POST /mto/reopen` -> `404` (`2.524s`).
  - `>3s` Timeout (`timeout_gt_3s`, `3008ms`) & `5xx` (`http_503`, `18ms`) silent degradation verified (`EXIT: 0`).

## D6-R Verification
- Geometry & FPS Optimization:
  - `SV_MP_MTO_PRISM_v01.glb`: `876 -> 588 tris` (`<= 800 tris`, `588 > 444 > 228`), `35.1fps -> 60fps` (`0.2ms`).
  - `SV_MP_MTO_BLOCK_v01_lod1.glb`: `17 -> 7 prims` (`372 tris`, `668 > 372 > 308`), `37.5fps -> 60fps` (`3.0ms`).
- Gate A/B/C (`GATE_C_U1_R1.json`): **25/25 PASS**, `GLTFLoader` + `useGLTF` all `60fps`, `pureBlackPct = 0.00%`.
- HiDPI `100% (DPR=1)` & `200% (DPR=2)` Rendered Evidence: 6 PNGs saved in `D6/hidpi_real_gpu_evidence/` (`BLOCK`, `PRISM`, `FOLIO`, all `pureBlackPct = 0.00%`). Note: VM uses Chromium SwiftShader WebGL2; `track/TRACK_mto_U1_R1_D6_hidpi.md` remains `STATUS: HANDOVER` for final physical hardware GPU sign-off.

## Deployable Handoff Package
- `handoff/mto_u1_r1_deployable_handoff.zip` (`405,753 B`, `57` files, SHA-256 `4f02aa630801857c6f12ff9e71afa030e75106802e6342be81e1bee82c85e21c`)
- `handoff/INCREMENT_MANIFEST.md` & `handoff/CHECKSUMS_SHA256.txt`
- `DRIVE_SYNCED: yes`
