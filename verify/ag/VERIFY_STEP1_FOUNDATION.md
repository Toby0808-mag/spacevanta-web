# Step 1 Foundation & P0 Fix — Verification (honest)

Environment: local Sline-lite simulator + Playwright Chromium 127 (external hosts stubbed). Not a real Shopline or real-device run. Base HEAD 9c5e6ad (descendant of e3709dc).

## Done
**1A /cart**
- One source of truth in `sv-tpl-cart.js`: box rows + independent rows are built once; a standalone row whose sku/product is already in the box is dropped (no double render).
- Subtotal = sum of all visible billable lines; header count = sum of visible quantities. `$0.00 Pre-Auth` rows are shown but excluded from subtotal. Assertion exposed as `data-sv-cart-reconciled` + `window.__svCartAudit`; true at every step of a scripted test (seed, dedupe, +1, remove, − to remove).
- Per-row qty stepper and Remove (44x44 targets, >=16px clear of the Z1 price) wired to the store (`removeSlot`) / cartView slice and re-trigger the shipping quote.
- Cart desktop CLS 0 at 1x (a hidden-region flash was the cause).
**1B**
- MTO: sticky Active Box bar hidden while the box is 0/6 (`data-sv-box-empty`); safe bottom padding when shown. Open Craft Studio fully visible (screenshot s1_02).
- Customer Help: guard in `sv-host-contract.js` lifts the FAB clear of Z1/text, or fades it when no spot exists within half a viewport; frozen `sv-customer-help.js` untouched. Probe: fabTextOverlapPx 0 and distance to Z1 >= 16 on 13 routes x (1440, 375).
- Mobile Bundle: meta row no longer clipped, so "Open Spatial Box" (159x44) is on the first screen; quote strip is block flow (no orphan "("); empty second strip no longer renders; bottom padding clears the sticky bar.
**1C (partial)**
- Header CLS removed by hoisting peripheral/debox CSS into the head; WebGL probe removed from the critical path (cached capability); cart/hidden-region flash fixed.
**1D**
- Display serif: Fraunces latin 600 woff2 (18 KB, SIL OFL, license file shipped in `public/sv-dna/fonts/`) with a size-adjust/ascent-override Georgia fallback, applied to all h1/h2 in `main`.
- Warm-paper skeleton (`--sv-paper-subtle`, faint sweep) for loading/failed images; card art locked to 4:3 + object-fit cover (no letterbox inset).
- PDP: Active Box chip moved out of the photograph (below the media block, warm-paper token); fold bar is a 1px hairline row, 44px high, visible focus ring.

## Not met / not done
- **Long tasks > 50 ms are NOT zero**: 1–3 per page at 1x (max 158 ms), up to 573 ms at 4x/4K. Residual is the first parse/style task plus `sv-model-space-renderer.js` init (engine kernel, not rewritten this round).
- **Desktop CLS not all zero**: PDP 0.0055, Bundle 0.005, Scene 0.0014, Lab 0.0004, Routines 0.0001; 4K: PDP 0.002, Cart 0.0056, Bundle 0.0094 at 4x.
- 4x CPU / 4K measured only on Home, Bundle, MTO, Cart, PDP (not all 13 routes).
- No-WebGL 2D tray still fills after first paint (not SSR-locked).
- Wall Niche has no dedicated photo asset; it uses the existing tabletop sample.
- Fraunces is a general editorial serif taken from an installed OFL copy, not a custom brand-subset; fallback metrics are approximate.
- Tactile coverage audit (100% controls) still not done; INP / idle ticks not re-run.
- `blocking="render"` and head-hoisted CSS unverified on the real Sline parser.
