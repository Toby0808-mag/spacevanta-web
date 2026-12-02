# DEFERRED Proposal: sfx-about-flow (`SFX-4` About Page Seam-Flow Motion Profile)

- **Link ID**: `about-seam-flow`
- **Target**: `public/sv-driver/fx/page/profiles/about-seam-flow.v1.json`
- **Module**: `sv-theme/about-ecosystem` (`L5@v01`, `web/sections/sv-about-seam-flow/sv-about-seam-flow.html`)
- **Status**: `DEFERRED` (awaiting future `F-softfx` motion pass under `docs/protocols/03_软特效_v2.0.md`)

## Summary
Per `L5_about-ecosystem_v01_施工对齐稿.md` §4.1 and `PATCH-BATCH3-APPROVAL_v01.md`, the legacy 5-step corporate holding roadmap (`Space Tech / Space Capital / Space Life`) is retired and replaced with a concrete 3-node **Origin-to-Door Seam Flow Canvas**:
1. `Node 01 · Origin Small-Batch (1=A Inner Pack)`
2. `Node 02 · Dongguan Hub Batch Check & English/EN-FR Over-Sticker`
3. `Node 03 · One-Box DDP Consolidated Parcel`

The section schema exposes `fx_seam_flow_enabled` (default `false`), `fx_seam_flow_config_url` (default `/public/sv-driver/fx/page/profiles/about-seam-flow.v1.json`), and `fx_seam_flow_fallback_poster`, while rendering a complete SSR `r1` warm-paper static diagram (`CLS = 0.000`). When `fx_seam_flow_enabled` is false, missing, 404, times out after `3000ms`, or `?sv_motion=off` / `prefers-reduced-motion` is active, `sv-about.js` stays silently on the `r1` static diagram with zero errors and zero weekly soft-FX budget spent.

## Graduation Criteria
When ready to activate `SFX-4` page-level seam light tracing, submit an `F-softfx` pass under `03 v2.0`, publish `public/sv-driver/fx/page/profiles/about-seam-flow.v1.json` + `SpaceVanta.fx.mountPageFlow`, and switch `about-seam-flow` in `links/LINKS.md` from `DEFERRED` to `LINKED`.
