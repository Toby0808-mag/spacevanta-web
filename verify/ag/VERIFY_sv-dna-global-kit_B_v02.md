# VERIFY_sv-dna-global-kit_B_v02.md

- **Branch**: `ag/sv-dna-global-kit-b-v02` (Track 1 · `L5@v02`)
- **Date**: 2026-12-02
- **Drive Sync**: `DRIVE_SYNCED: yes` (`sv-theme/sv-dna-global-kit/B/X/` + `SHA256SUMS.txt`)
- **Note**: Per user instruction, Shopline theme merge/upload live test is not executed here; all local static, schema, CI gates, and Playwright checks passed.

## Verification Summary
1. **Tokens `0.1.1` & D-02 Link Rule**: Upgraded `dna.tokens.css` (`--svd-ink-muted`, `--svd-gunmetal-mid`, `--svd-sage-tint`) and `dna.primitives.css` (`a, .sv-link` `var(--sv-ink)` + underline, 0 bare hex under `STRICT_HEX=1`).
2. **Global `SV-TagCard`**: Added `web/public/sv-dna/sv-tagcard.{css,js}` (`window.SVDNA.renderTagCard`) and `web/components/sv-driver/sv-tagcard.html` (locked `22px` card / `28px` detail, `CLS=0`).
3. **Header / Footer / SEO / Theme Switches**:
   - `web/theme.schema.json`, `web/theme.config.json`, and 8 `web/i18n/*.schema.json` updated with `sv_fx_{enabled,opening,component,model,page,pdp_tier}` and `sv_ca_phase1_nonfood_only` bound via `t:` keys.
   - `sv-dna-head.html` outputs `canonical`, bidirectional `hreflang` (`en-US`, `en-GB`, `en-CA`, `x-default`), and clean `Organization` JSON-LD.
   - `global-header.html` locked to 5 curated buyer links + 3 storefront currencies (`USD`, `GBP`, `CAD`) + hidden Phase-2 slots (`privilege`, `order-tracking`).
   - `sv-global-footer.html` cleared `Sold by CHINA SHIPPING GROUPS LIMITED`, locked `Guangdong Kongjian Cross-border E-commerce Logistics Co., Ltd. (Dongguan, China)` as sole operator (`CHINA SHIPPING GROUPS LIMITED` solely for Stripe payment processing) + `Refund-First Resolution`.
4. **Playwright & CI**: Verified `window.SVMarket.caNonFoodOnly === true` on `/en-ca/`, `USD/GBP/CAD` currency list, `SV-TagCard` `22px/28px` heights, `underline` link style, and `STRICT_HEX=1 scripts/check_gates.sh` PASS.
