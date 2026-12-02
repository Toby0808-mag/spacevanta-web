# DEFERRED PROPOSAL · def-cart-wk-promotion-v2

- **LINK ID**: `cart-wk-promotion`
- **Target**: `worker/promotion`
- **Reason**: `$0 Privilege` sample claiming mechanism is decoupled via `window.SVCart.privilegeAdapter` pending dedicated `promotion` Worker backend update. Until configured and ready (or during `/en-ca/` Phase-1 non-food isolation), the sample slot stays silently `hidden` with zero invalid `/cart/add.js` calls.
- **Closure**: Switch `cart-wk-promotion` to `LINKED` once `promotion` Worker v2 mechanism is approved and deployed.
