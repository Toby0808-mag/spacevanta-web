# VERIFY_POOL04_CART — POOL-04 Global Cart Page (`L5@v01`)

- **Branch**: `ag/p0-commerce-pool02-03-04`
- **Template & Assets**: `web/templates/cart.json`, `web/sections/sv-global-cart/sv-global-cart.html`, `web/public/sv-global-cart/{sv-global-cart.css,sv-global-cart.js}`
- **Spec Source**: `01_P0_POOL02_03_04_L3_L4_L5_COMPACT.md` (`L5@v01`, `EXTERNAL_REVIEW_STATUS: PENDING_NON_BLOCKING`)
- **DNA & LOCK-Z0**: `data-sv-domain="commerce"`, `data-sv-blueprint="page-cart"`, **strictly 0% metal, 0% aura**, non-gunmetal `L0` top tax strip (`rgb(237, 229, 216)`), `Z1` zero animation (`0s`) on line items/subtotal/Checkout CTA, zero Checkout intrusion (`LOCK-Z0`).
- **Live Playwright Results (`1440×900` & `375×812`)**:
  - Desktop (`scrollWidth === 1440`) & Mobile (`scrollWidth === 375`), `0` console/page errors, zero `HK$`/`HKD`.
  - **`SFX-2-FSP` Bright-Seam Progress (`L-CART-01` `shipping-intelligence`, pre-discount evaluation)**: renders live progress on OK mock and **hides silently (`hidden = true`)** when Worker times out at `3000ms`.
  - All 4 mandatory summary slots verified: Local Currency tax-included disclosure, `Ship Together` default-checked consolidation lock (~7d Pool 5 note), US-only `Air Co-Pay` option ($130 waiver note), and `$0 Privilege` tasting slot (`L-CART-02`, silently `hidden` on timeout & CA).
  - Checkout button `animationDuration === '0s'`, `transitionDuration === '0s'`, triple-click `2500ms` idempotency lock verified (`1` allowed, `2` blocked).
- **Reserved Upgrade Slots & Request**: `data-sv-vp-slot="cart-fsp-milestone|cart-routine-upsell"`, proposal recorded in `requests/P2/pool04-cart-fsp-milestone-sweep-p2.request.md`.
