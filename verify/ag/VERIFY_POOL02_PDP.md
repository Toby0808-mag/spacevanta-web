# VERIFY_POOL02_PDP — POOL-02 Single-SKU PDP (`L5@v01`)

- **Branch**: `ag/p0-commerce-pool02-03-04`
- **Template & Assets**: `web/templates/product.json`, `web/sections/sv-global-pdp/sv-global-pdp.html`, `web/public/sv-global-pdp/{sv-global-pdp.css,sv-global-pdp.js}`
- **Spec Source**: `01_P0_POOL02_03_04_L3_L4_L5_COMPACT.md` (`L5@v01`, `EXTERNAL_REVIEW_STATUS: PENDING_NON_BLOCKING`)
- **DNA & Security**: `data-sv-domain="commerce"`, `data-sv-blueprint="page-pdp"`, metal `<= 8%`, `Z2` default `I0` 4-state studio gallery, `Z1` absolute zero animation (`0s`) on decision price/quantity/Add CTA, zero bare hex (`STRICT_HEX=1 PASS`).
- **Live Playwright Results (`1440×900` & `375×812`)**:
  - Desktop `scrollWidth === 1440`, Mobile `scrollWidth === 375` (`0px` overflow), gallery framed at `1:1` (`max-height: 540px` desktop) keeping thumbnails & `Add to Everyday Box` above the fold.
  - 4-state gallery tabs switch cleanly without resetting qty/market; accessible Lab-Verified Drawer opens and closes via `Esc` & backdrop.
  - **Edge DDP Passport (`L-PDP-01` `shipping-intelligence` `POST /quote`, `3000ms` abort)**: renders live DDP summary when Worker responds (`Delivered Duty Paid (US)`) and **stays silently `hidden`** on `3.6s` simulated Worker hang (`0` console/page errors, zero `{{PLACEHOLDER}}` text).
  - Add-to-box triggers `window.SVCart.add` with `2500ms` idempotency lock and increments header cart badge immediately (`0` → `1`).
  - Support contacts unified: `customer_service_center@spacevanta.com` & `https://wa.me/8613377730863` (`+86 13377730863`), ZERO `HK$`/`HKD`, ZERO `Sold by`.
- **Reserved Upgrade Slots & Request**: `data-sv-vp-slot="pdp-gallery-zoom|pdp-ddp-timeline|pdp-routine-crossfeed"`, proposal recorded (not executed) in `requests/V1/pool02-pdp-sensory-brew-layout-v1.request.md`.
