# VERIFY_scene-bundle-fusion_v01.md

- **Branch**: `ag/scene-bundle-fusion-L5v01`
- **Modules**: `sv_routine_fusion_v01` (`L5@v01` · `NO_VARIANT`) + `sv_scene_routine_v01` (`L5@v01`) + `sv_bundle_workspace_v01` (`L5@v01`)
- **Date**: 2026-12-01
- **Note**: Per user instruction, Shopline theme merge/upload live test is **not executed** in this round; all local static, syntax, schema, CI gates, and Playwright 1440px/375px verification suites are executed and passed.

## 1. L3 / L4 / L5 Drive Path Alignment Check (Protocol 11 §2)
- L3 zip (`sv-theme_scene-bundle-fusion_L3_v01_drive-pack.zip`): `sha256sum -c SHA256SUMS.txt` **5/5 OK**.
- L4 text pack (`scene_bundle_fusion_l4.md`): `scripts/gemini_unpack.py` unpacked **3 files OK**.
- L5@v01 text pack (`scene_bundle_fusion_l5_v01.md`): `scripts/gemini_unpack.py` unpacked **10 files OK** (9 `L5@v01` files + updated `PRESENT_LOG_scene-bundle-fusion.md`).
- Uploaded **17/17 files** into Google Drive `sv-theme/` strictly matching `sv-theme/{routine-fusion,scene-routine,bundle-workspace}/X/X/{L3/对齐事项,L4/对齐事项,L5@v01/对齐事项,L5@v01/正式交付}/`.

## 2. Verification Matrix (V-01..V-12)
| Gate | Verification Scope | Result |
| :--- | :--- | :---: |
| V-01 | `STRICT_HEX=1 scripts/check_gates.sh` (0 bare hex, path ownership, protected files) | PASS |
| V-02 | `scripts/global_scan.py` & `scripts/paths_check.py` (reused `sv-dna`, `sv-cart`, `sv-driver/sv-motion.css`, `sv-bundle`) | PASS |
| V-03 | `scripts/links_check.py` (5 `LINK|fusion-*` entries + `deferred/def-fusion-*/PROPOSAL.md`) | PASS |
| V-04 | JS syntax (`node --check` 8/8 files) + JSON/Sline `#schema` valid + 0 `{{!--` | PASS |
| V-05 | Brand terms (`SpaceVanta`, `Bundle`, `MTO`, `Scene`) locked `translate="no" class="notranslate"` | PASS |
| V-06 | **[刺1-A]** `/en-ca/` strict URL market isolation hides `Pool 1–3` & edible-only Scenes, lands on `Pool 4` | PASS |
| V-07 | **[刺1-B]** `sv_routine_draft_v1` cross-page lossless handoff (Scene -> Bundle retains bays & Pool 5 engraving `A. CHEN`) | PASS |
| V-08 | **[刺1-C]** Below 4 items triggers zero-CLS `boundary_nudge` (fixed slot height delta <= 2px) | PASS |
| V-09 | **[刺1-D]** `?sv_3d=off` locks stage to `stage_3d_static_locked` (Cold 2D Zero-Reset); Scene Hero `0 WebGL` | PASS |
| V-10 | **[刺2-A]** `A1` 3-click burst within `2.5s`: `dispatched === 1 && blocked === 2` (`SVCart.addBatch`) | PASS |
| V-11 | **[刺2-B]** `What Arrives` drawer 5/5 rounds deterministic focus restoration via `Esc`; `focus_bay` `llmCallsCount === 0`; `#sv-g0-circle` `childNodes.length === 0`; `crossPoolLimit = 2` enforced | PASS |
| V-12 | Playwright `1440px` & `375px` (`scrollWidth <= 375`, `1A` sticky 6-Bay Mini Strip visible, `Inspect 3D Box` focus restore, engraving input `16px`, 0 JS runtime errors) | PASS |
