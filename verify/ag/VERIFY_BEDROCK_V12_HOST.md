# Bedrock v1.2 Host / Light-field — Verification (honest)

Environment: local Sline-lite simulator (not the real Shopline parser) + Playwright Chromium 127, external hosts stubbed. Baseline 92d00c6.

## Done
- Vision: templates already held only the 1px fuse + trigger; added `[data-sv-capsule="vision"]` host marks (home, studio shell, scene, privilege) driving the sealed SFX-4-VISION-JOURNEY-SPACE; `SVCapsuleHost.register(kind, driver)` with `mount(host, dataset, arbiter)` for Codex hot-swap.
- Bundle/MTO hosts: `[data-sv-capsule]`, `data-sv-asset-map` (single Liquid asset_url map, R2 base + theme-CDN fallback attrs), safe-insets.
- Logo component has zero Sline args; size/tone via `--sv-logo-w` / `data-sv-logo-tone` on a wrapper.
- Light-field CSS (`sv-lightfield-v2.css`, @layer sv.template), flow-field sampler (REGISTRY_EXT_v2 only), tactile v3 dual-speed springs (omega 24/zeta 0.82; 14.25/0.88), 24px near-field pre-charge, Shopline editor section:load re-mount hooks.
- Cart line-item `properties` (engraving ≤24, finish ≤32, dispatch tier, slot manifest) passed through `/cart/add.js` (sv-eco-store.js; dedupeSlots lines kept).
- CLS: pre-paint 2D preflight (head) + eco-store start mode removed a 3D→2D flash; head-level critical CSS mirror; mobile 375 CLS = 0 on all 13 routes in sim (baseline ~0.066 in same sim).

## Not met / not done
- Desktop CLS: Bundle 0.0068, Cart 0.0645, header 0.001-0.002 on several pages (target 0).
- Long tasks >50ms: 1-4 per page at 1x/4x (target 0).
- 4x CPU, 4K: only Home/Bundle/MTO; INP p95, idle ticks, SEO hash drift, Z1 probes not run.
- 2D-fallback path (no WebGL) tray still fills after first paint (not reserved).
- Display serif is a metric-matched local() face, no subset woff2 shipped.
- Tactile coverage audit (100% non-Z1 controls) not completed; only `[data-sv-fx="tactile"]` hook added to the selector.
- Scene/Privilege/Collection/PDP/Cart light-field is CSS-only, not visually tuned; screenshots 06-09 reuse sim pages.
- `blocking="render"` on section stylesheets, `:has`-free CSS, and the logo component are unverified on the real Sline parser.
