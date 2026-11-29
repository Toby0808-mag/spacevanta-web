# DEFERRED Proposal: def-site-routes-01

- **Link ID:** `footer-pg-routes` (`page` · 20 internal storefront navigation routes)
- **Module:** `global-footer` (`L5@v01` · `NO_VARIANT`)
- **Status:** `DEFERRED` (awaiting full-site standalone page completion & unified route binding)

## Reason
Per `L5_global-footer_v01_手册.md` §1 (AMBER-01), all 20 navigation links (`route.cat_01`..`route.customer_care`) are parameterized via `data-route-key` and Theme Section URL settings, with zero hardcoded `/pages/` literal strings.

## Next Step
Once all standalone storefront pages are live in Shopline, bind all 20 `route.*` keys in Theme Global Config in one unified pass and flip status from `DEFERRED` to `LINKED`.
