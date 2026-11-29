# Pre-Publish Verification Center (`/pre-publish/`)

Central Double Check Guide before any SpaceVanta storefront module or homepage goes live.

## Hard Dual-Gate Admission Criteria

A module may ONLY be promoted to `pre-publish/ready/<module>.check.md` when **BOTH** gates are satisfied:

1. **Gate A — Three-End Final Delivery:**
   - `delivery/<branch>/FINAL.md` signed and verified (`scripts/delivery_final.py check` PASS).
   - Zero `_trial/` directories or temporary test artifacts remaining in repo or Drive.
   - `STRICT_HEX=1 bash scripts/check_gates.sh` PASS + 0 Shopline Sline errors + Shopline OS 3.0 live upload/preview verified.
2. **Gate B — Global Link & Runtime Closure:**
   - `links/LINKS.md` has **`DEFERRED = 0`** for all worker/model/page entries owned or consumed by the module.
   - Live Worker CORS, R2 asset paths, and end-to-end storefront routes are verified on the live Shopline store.

Until Gate B is closed, finalized modules are tracked in `STATUS_MATRIX.md` under **`已终交付 · 待全局链路收口`** (Finalized · Pending Global Link Closure).
