REQUEST_ID: bundle-B-L3r2-v01
SUB_REQUESTS: bundle-B-L3r2-v1, bundle-B-L3r2-p1, bundle-B-L3r2-p2
SERIES: B
NEW_IMMUTABLE_L5: L5@v01 (sv-models/生态业务模型/bundle/B/L5@v01/对齐事项/L5_bundle_B_v01_手册.md)
APPROVED_BY: user
APPROVED_AT: 2026-12-01
STATUS: ADOPTED_FOR_L5_V01_PROMOTION
V1_ADOPTED_COMBINATION:
- V1-T1: T1-A (3/4 isometric RGBA WebP + beta=0.32, CIEDE2000=0.05; T1-B dropped)
- V1-T2: Responsive split (Desktop >=768px T2-A 512px PCF soft shadow; Mobile <768px T2-B baked contact AO)
- V1-T3: T3-A primary (+$0 Privilege tasting slot) + hover/interaction/market-gated T3-B (10% full tray; US-only air threshold via Worker)
- V1-T4: Responsive split (Desktop >=768px T4-A two-column What Arrives drawer; Mobile <=767px T4-B compact vertical)
POSS_DECISION: STANDBY_AFTER_B_VP_COMPLETE (do not run POSS as V1; revisit after B-gen L5@v01 formal 3-end delivery)
PRE_MERGE_REQUIRED_GATES:
1. Replace 428B Bundle_MOTHER.glb with 732B explicit 3-anchor Bundle_MOTHER.glb (sha256 d891b578c0bb...).
2. Re-run official scripts/model_gate.py, official Khronos glTF-Validator (0 Errors), and real GLTFLoader + R3F useGLTF dual-engine (incl. 404/corrupt/503/>3000ms V-P5 fallback).
3. Complete models_base & in_repo fields in 24 M-Proto MODEL_MANIFEST.json with official R2 keys (no r2.dev).
4. Strip innerHTML and hardcoded prices in production web/public/sv-bundle/ and Sline sections; submit VERIFY_bundle_B.md for final L4_RESULT: PASS before cleaning _trial/ and issuing FINAL.md.
