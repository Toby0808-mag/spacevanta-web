REQUEST_ID: stage4-b-catalog-bundle-shipping
REQUEST_FILE: requests/BACKEND/stage4-b-catalog-bundle-shipping.request.md
BRANCH: cx/bundle-shipping-cloud-audit
BASE_SHA: 2f34bb3
WORKER_SOURCE_SHA: d0114ac27282f2086532f2ab0a0440fbd6701728
APPROVED_HEAD_SHA: <待 Codex 完成本轮推进单后填入最终 HEAD SHA>
APPROVED_BY: user
APPROVED_AT: 2026-12-09
DECISION: APPROVED

SCOPE:
- Approve landing & merging verified Stage 4-B backend Worker sources (`space-vanta-catalog`, `space-vanta-bundle`, `space-vanta-shipping-intelligence`), production `wrangler.toml` / D1 / Cron / bindings configs, and `workers/REGISTRY.md` updates from `cx/bundle-shipping-cloud-audit` into `main`.

PROTECTED_PATH_CLEARANCE:
- workers/shipping-intelligence/src/index.js
- workers/shipping-intelligence/src/shipping-policy.mjs
- RATIONALE: Rebuilt on verified 2026-12-08 live baseline (`001H-R47.1-AIR-ONLY-GUIDANCE-PRIORITY`); adds Catalog D1 class lookup and `regularMethod`/`mtoMethod`/`combineNonAir`/`mergeAllByAir` policy routing without modifying protected shipping source-data semantics. Verified by 32/32 local TAP sandbox tests and 2026-12-09 4-gate live production validation (11/11 `/quote` cases PASS).

CONDITIONS:
- Keep `web/`, `assets/3d/`, 18 Stage 1 L5@v02 frozen bedrock files, `design/`, and `/checkout*` at 0 bytes diff.
- Exclude `workers/catalog/wrangler.local.toml` from production deployment.
- Delete `workers/CHANGE_NOTE.md` upon merge to `main` per Protocol 25 §4.
- Keep `web/theme.config.json` unchanged until explicit Stage 4-B frontend cutover approval.
