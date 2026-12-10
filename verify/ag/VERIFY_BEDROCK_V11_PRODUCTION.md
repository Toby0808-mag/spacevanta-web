# Bedrock v1.1 Production Conversion — Verification (c2df0b2)

Branch `ag/theme-v2-bedrock-deep`. Local Playwright (Chromium) against a simulated Shopline CDN: raw `/public/*` and `/assets/3d/*` blocked, assets served from fingerprinted `/__cdn/*`, R2 asset domain requests aborted.

## Done and measured
- Real logo: single-source `components/sv-brand-logo.html` (S + V + blue seam, traced from `docs/brand/SpaceVanta_logo_主图.jpg`). Fake geometry removed from engine layer and ascension foundation; header/footer carry `data-sv-brand-img` so the frozen runtime does not inject its old mark. Header 1, footer 1, fake polygons 0.
- `templates/page.json` router: scene, mto, privilege, bundles, lab, about, contact each render exactly one business section; no policy kicker; legacy body text hidden (about) / shown only on contact and real policy pages. Policy page still renders `policy-lite` with merchant rich text.
- Six-market registry: US/UK/CA live via the existing switcher; AU/SG/HK show a status card, never reprice, selector reverts. HK is the Shopline platform default and is never used for storefront pricing.
- Theme-CDN 3D: 23 GLBs under `public/sv-model/assets/**`, keys equal to the R2 keys, resolved through `asset_url`; R2 only as fallback after a theme-CDN failure. In sim: all GLB requests 200 from the CDN path, 0 R2 requests.
- Bundle/MTO single stage: State 0 live ambient 3D (webgl, `STATE_0_AMBIENT`), no mode switch; same-container 2.5D tray when WebGL/reduced-motion/`sv_fx_model=off`/engine failure; State 2 ascends in place (Bundle 72 degree lid, dock kept; right-hand text wall collapsed to one tier line).
- Sweep: 12 routes, 0 own 404s, 0 broken images, 0 console errors (worker CORS noise excluded because local origin is not allow-listed), no fake logo, no HK\$ price text. Mobile 375x812 DPR3 Bundle: no horizontal overflow.

## Not met / not measured (honest list)
- CLS: Bundle 0.0012, mobile Bundle 0.0640, MTO 0.0024 (target 0). Long tasks >50ms unthrottled: Bundle 5, MTO 2, mobile Bundle 1 (target 0). 4x CPU throttle not run on these pages.
- Scene: existing showroom kept (tabs, hotspots, original/over-label, routine total, add to box, swap in 3D). Surround 2.5D flip-card array and one-click "Load Complete Scene into 3D Bundle Box" confirmation bar were not rebuilt.
- Privilege: v2 page renders; live worker round trips could not be verified from the local origin (CORS); only the fail-open path was observed. `sv_endpoint_promotion` was already set before this round.
- MTO Track A/B interaction and MTO to Bundle engraving echo were not re-tested this round.
- Home functional preview band, PDP hotspots, Collection and Cart were not changed this round.
- `.glb` as a Shopline theme asset type and the new Sline component parameters (`sv_logo_size`, `sv_logo_tone`) are unverified on the real parser.
