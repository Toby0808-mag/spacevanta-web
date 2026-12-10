REQUEST_ID: stage4-b-privilege-v2-source
REQUEST_FILE: requests/BACKEND/stage4-b-privilege-v2-source.request.md
BRANCH: cx/privilege-v2-source-mechanisms
BASE_SHA: 913775a92337c1b83c9eb794dbd97221452ec463
APPROVED_BY: user
APPROVED_AT: 2026-12-10
DECISION: APPROVED

SCOPE:
- Approve landing and merging Stage 4-B Privilege v2 source mechanisms (`promotion-r200-privilege-v2` in `workers/promotion/` and internal claim coordination in `workers/bundle/`), production `workers/production/promotion/wrangler.toml`, idempotent D1 migration `0001_privilege_v2_source_and_paid_reserve.sql`, and contract updates (`workers/REGISTRY.md`, `contracts/ENDPOINTS.md`) into `main`.
- Business Policy Lock (Option A): S1 `$0.00` Companion Slot stacks ALONGSIDE Bundle `5% / 8% / 10% Routine Saving` once paid eligible items reach `>= 3` (standard tier) or `>= 6` (full-box tier), while strictly excluding `$0` companion items from paid threshold unit counts, subtotal calculations, and Shipping `bundleSeaPerk` 4/5/6-unit sea-freight thresholds.
- Architecture 3-Property Lock: Maintain backward/dual-entry compatibility (CORS + App Proxy + `.js` Quick Edit sibling modules), read-only D1 catalog/bundle scalability (`Soft-Hold` zero anonymous D1 write amplification), and `Paid Privilege` extensibility (`PAID_PRIVILEGE_ENABLED="false"` with pre-built tier & ledger tables, ready for future independent 3D Model Space extension).

CONDITIONS:
- Merge sequence into `main`: merge `cx/bundle-shipping-cloud-audit` (`55e6111`, cleaned staging) first so Catalog `r002` and Shipping `001H-R47.1` are present on `main`, then merge `cx/privilege-v2-source-mechanisms` (resolving `workers/bundle/src/*` and `workers/REGISTRY.md` to the Option-A updated Privilege v2 version).
- Keep `web/`, `assets/3d/`, 18 Stage 1 L5@v02 frozen bedrock files, `design/`, `/checkout*`, and `workers/shipping-intelligence/src/*` at `0 bytes diff` on this branch.
- Delete `workers/CHANGE_NOTE.md` upon merge to `main` per Protocol 25 §4.
