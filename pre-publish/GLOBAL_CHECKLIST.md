# Pre-Publish Global Double-Check Checklist

Every module must pass all items below before moving to `pre-publish/ready/<module>.check.md`:

## 1. Code, Sline & Locales Hygiene
- [ ] Zero `{{#comment}}` / `{{/comment}}` / Liquid `{% ... %}` tags across `web/sections/`, `web/components/`, `web/snippets/`.
- [ ] Zero `<link rel="stylesheet">` tags (use native `{{#stylesheet ... /}}` + `asset_url()`).
- [ ] Zero binary image `asset_url()` references (use schema `image` / `product` + inline token `<svg>` fallback).
- [ ] Zero overwriting `locales/en.json` inside Shopline incremental zip (JSON patches merged cleanly into Base `locales/en.json`); all `{{#schema}}` labels in English.
- [ ] `STRICT_HEX=1 bash scripts/check_gates.sh` PASS (0 raw hex outside `dna.css`).

## 2. DNA, Brand & Compliance
- [ ] `Space Vanta` / `SpaceVanta` locked with `translate="no" class="notranslate"` everywhere.
- [ ] Default market `HK · HKD · English` (US-EN copy); passive Shopline plugin compatibility; Stripe-only + automatic HKD settlement; KV Five Bans honored.
- [ ] Zero edits to Shopline Checkout or `web-paths.json` fixed paths.
- [ ] G-0 socket (`SV_AGENT_G0_SOCKET`) clearance verified on Desktop & Mobile; 6 kill-switches (`?sv_season=off`, `?sv_motion=off`, `?sv_agent=off`, etc.) pass.

## 3. Runtime & Global Link Closure
- [ ] Playwright Chromium `1440×900` & `375×812` PASS (`scrollWidth === 375`, `console_errors === 0`, focus restoration, 2.5s idempotency, 3s timeout degradation).
- [ ] Shopline OS 3.0 Theme Editor live upload, save, and preview PASS.
- [ ] `links/LINKS.md` `DEFERRED` count for module = `0`; all Workers, R2 models, and internal routes live-verified.
- [ ] `_trial/` completely cleaned and `delivery/<branch>/FINAL.md` verified via `scripts/delivery_final.py check`.
