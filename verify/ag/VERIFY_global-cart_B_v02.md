# VERIFY_global-cart_B_v02.md

- **Branch**: `ag/global-cart-b-v02` (Track 2 · `L5@v02`)
- **Date**: 2026-12-02
- **Drive Sync**: `DRIVE_SYNCED: yes` (`sv-theme/global-cart/B/X/`)
- **Note**: Per user instruction, Shopline theme merge/upload live test is not executed here; all local static, syntax, CI gates, and Playwright 1440/375 checks passed.

## Verification Summary
1. **D-01 & D-03 (`α = 0%`)**: Zero `Space Express`, zero `Sold by CHINA SHIPPING GROUPS LIMITED`, sole operator `Guangdong Kongjian Cross-border E-commerce Logistics Co., Ltd. (Dongguan, China)` + `Refund-First Guarantee`; `63% / 37%` desktop split, zero glow.
2. **SFX-2-FSP Host Slot**: Fixed `48px` (`CLS=0`) `[data-sv-fx="sfx-2-fsp"]` slot in both Cart page and `OV-1B` drawer (`hidden` on >3000ms timeout, zero number animation).
3. **4 Modules + Privilege Adapter**: Mounted `SV-TagCard` on line items, `5%/8%/10%` Routine Saving bar, `Consolidated One-Parcel DDP` lock, `Air Co-Pay` dual-rail, and `$0 Privilege` `privilegeAdapter` (`L-B DEFERRED` + `>=250ms` 3-click idempotency lock).
4. **Playwright & CI**: Verified `sv-cart.js` & `sv-global-cart.js` syntax, 3-click `privilegeAdapter.claimSample` (`dispatched=1`), `Consolidated` + `Air Co-Pay` visibility, `375px` `scrollWidth <= 375`, and `STRICT_HEX=1 scripts/check_gates.sh` PASS.
