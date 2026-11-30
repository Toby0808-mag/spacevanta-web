# DEFERRED Proposal: def-shelf-wk-catalog-01

- **Link ID:** `shelf-wk-catalog` (`worker` · `catalog`)
- **Module:** `home-catalog-shelf` (`L5@v01`)
- **Status:** `DEFERRED` (awaiting user approval & Cloudflare `space-vanta-catalog` worker activation)

## Reason
Per `L5_home-catalog-shelf_v01_手册.md` §1 (AMBER-01) and `workers/REGISTRY.md`, the `space-vanta-catalog` worker is currently un-opened (`DEFERRED`). Until activated and configured with live endpoints, `home-catalog-shelf` consumes native Shopline OS 3.0 product quotes (`"type": "product"`), live variant/Cart APIs (`/cart/add.js`), and graceful 3s timeout degradation (`pricing_timeout_hidden`), strictly honoring KV Five Bans (never reading/writing price, inventory, shipping, idempotency, or orders in KV).

## Next Step
After all homepage templates are complete, submit `BACKEND` / `CFOPS` request to activate `space-vanta-catalog` and switch `shelf-wk-catalog` from `DEFERRED` to `LINKED`.
