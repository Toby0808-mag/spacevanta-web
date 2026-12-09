TOOLS_USED: T01, T04
BRANCH: ag/theme-v2-bedrock-deep
DATE: 2026-12-09

- T01: Node.js syntax check (`node --check`), gzip budget audit (`sv-fx-source-core.js` `10,738 B <= 10,752 B` zero bloat; `sv-fx-sfx2-components.js` `7,248 B <= 12,288 B`), zero bare Hex & zero `!important` scan, `REGISTRY_EXT_v2.json` `schema_version: 2.3.0` (8 pure SFX-2 entries merged), Git diff audits (`0 bytes diff` on all 18 Stage 1 frozen `L5@v02` files), `code_checklist.py submit`, `delivery_manifest.py make`, and `STRICT_HEX=1 bash scripts/check_gates.sh`.
- T04: Local `127.0.0.1` headless Playwright Chromium unified mainline regression: numeric Web Vitals (`CLS: 0`, `lcpDeltaMs: 8.2 <= 30ms`, `maxLongTaskMs: 0 <= 50ms`), `SFX-2-FEEDBACK-DRAWER` (3s Undo toast, Lab archive drawer Escape close, compare slider `75%` clipPath/transform), `SFX-2-CARD-EMERGENCE` (Collection active + PDP default I0 excluded + opt-in allowed), all 8 SFX-2 plugins active during Bundle & MTO 3D drag (`SVFrameClock` ambient yield `17` / `15` frames + `500ms` auto `idle-paused` + `0.0%` SEO SHA-256 drift + hostile tamper self-heal), `/checkout` `LOCK-Z0` abort, and `5/5` unified screenshots `0 px #FFFFFF` (`consoleErrors: 0`, `pageErrors: 0`).

## Stage 4-A Batch 1 (Visual Bedrock × Copy v2.2 × SEO Isolation v2.5)
- `node` (syntax check, static redline scan, local Playwright verification runner)
- `playwright` (dual-viewport 1440x900 & 375x812 verification + 10 pure-white-audited PNGs)
- `python3` (`scripts/learning_log.py`, `scripts/code_checklist.py`, `scripts/delivery_manifest.py`)
- `bash` (`STRICT_HEX=1 bash scripts/check_gates.sh main ag/theme-v2-bedrock-deep ag/theme-v2-bedrock-deep`)

## Stage 4-A Batch 2 (P1/P2 Interaction × 3-Property Bundle Stress Test)
- `node` (syntax check, gzip budget audit, zero-linear CSS scan, Playwright 3-property stress runner)
- `playwright` (dual-viewport 1440x900 & 375x812 + reduced-motion verification + 10 pure-white-audited PNGs)
- `python3` (`scripts/learning_log.py`, `scripts/code_checklist.py`, `scripts/delivery_manifest.py`)
- `bash` (`STRICT_HEX=1 bash scripts/check_gates.sh main ag/theme-v2-bedrock-deep ag/theme-v2-bedrock-deep`)

## Stage 4-A PATCH_R1 (F-01 ~ F-06)
- `zip` (packaged 20 dual-viewport 0px `#FFFFFF` PNGs into `Stage4A_Batch1_Batch2_20_Screenshots.zip`)
- `node` + `playwright` (re-verified Batch 1 & Batch 2 real telemetry with 0 nulls/sentinels)
- `bash` (`STRICT_HEX=1 bash scripts/check_gates.sh main ag/theme-v2-bedrock-deep ag/theme-v2-bedrock-deep`)

## Stage 4-A PATCH_R2 (Visual Closeout V-01 ~ V-08)
- `node` + `playwright` (native Apple Metal WebGL2 dual-viewport capture + 20/20 0px `#FFFFFF` audit)
- `bash` (`STRICT_HEX=1 bash scripts/check_gates.sh main ag/theme-v2-bedrock-deep ag/theme-v2-bedrock-deep`)

## Wave FX-2 v1.1 (Page-Level 3D × 2D Workbench Depth × NB-01..03) & PATCH-FX2-R1 (FX2-01..05)
- `node` + `playwright` (native Apple Metal WebGL2 dual-viewport + reduced-motion + 11 pure-white-audited PNGs; `overflowX: 0`, `endTransformsNone: true`)
- `python3` (`scripts/learning_log.py`, `scripts/code_checklist.py`, `scripts/delivery_manifest.py`, `scripts/delivery_final.py pack`)
- `bash` (`STRICT_HEX=1 bash scripts/check_gates.sh main ag/theme-v2-bedrock-deep ag/theme-v2-bedrock-deep`)

## Stage 4-B Frontend Live Cutover (Bundle-r004 × Shipping 001H-R47.1 × Postcode 4-State Gate × SVCustomerHelp)
- `node` (`node --check` syntax checks + `verify_stage4b.mjs` dual-viewport live Worker integration, 4+1 modes, Remote surcharge under Free Base DDP, Restricted checkout lock + Cart Drawer sync + `reqSeq` unlock, 3000ms fault drill, 8 PNG pixel audit)
- `python3` (`scripts/learning_log.py`, `scripts/code_checklist.py`, `scripts/delivery_manifest.py`)
- `bash` (`STRICT_HEX=1 bash scripts/check_gates.sh main HEAD ag/theme-v2-bedrock-deep`)
