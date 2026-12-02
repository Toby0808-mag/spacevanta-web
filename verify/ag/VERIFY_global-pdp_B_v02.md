# VERIFY_global-pdp_B_v02.md

- **Branch**: `ag/global-pdp-b-v02` (Track 3 · `L5@v02`)
- **Date**: 2026-12-02
- **Drive Sync**: `DRIVE_SYNCED: yes` (`sv-theme/global-pdp/B/X/`)
- **Note**: Per user instruction, Shopline theme merge/upload live test is not executed here; all local static, syntax, CI gates, and Playwright 1440/375 checks passed.

## Verification Summary
1. **Per-SKU Private QA Gating (`D-07`)**: Zero global certificate fields in Section Schema; `sv_qa.cert_id` and `sv_qa.oversticker_img` render only when non-empty on the current SKU (`P3-01` cert+oversticker, `P5-05` cert+48h laser, `P4-06` 100% `hidden`).
2. **OV-1A & Pool 5 Engraving**: `OV-1A` drawer opens with `Escape` deterministic focus return; Pool 5 engraving input locked to `16px` font-size (`+48h Dongguan Studio Laser Engraving · Consolidated in One DDP Parcel`).
3. **SV-TagCard (`28px` detail) & Refund-First Passport**: Mounted `sv-driver/sv-tagcard` above `<h1>`, `Maker: {{ product.vendor }} · Selected by Space Vanta`, `Refund-First Resolution` copy, and clean `BreadcrumbList` + `Product` JSON-LD (zero fake `aggregateRating`).
4. **Playwright & CI**: Verified `P3-01`/`P5-05`/`P4-06` 3-state switching, `OV-1A` focus return, `16px` engraving input, `375px` `scrollWidth <= 375`, and `STRICT_HEX=1 scripts/check_gates.sh` PASS.
