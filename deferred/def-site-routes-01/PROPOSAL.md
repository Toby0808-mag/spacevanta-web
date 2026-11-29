# DEFERRED Proposal: def-site-routes-01

- **Link ID:** `shelf-pg-routes` / `footer-pg-routes` (`page` · standalone site routes)
- **Modules:** `home-catalog-shelf` (`L5@v01`), `global-footer` (`L5@v01`)
- **Status:** `DEFERRED` (awaiting full-site standalone page completion & unified route binding)

## Reason
Per `L5_home-catalog-shelf_v01_手册.md` §1 (AMBER-02) and `L5_global-footer_v01_手册.md` §1 (AMBER-01), standalone collection, product detail, policy, tracking, MTO, and legal pages are parameterized via `data-route-key` and Theme Section / Global Config URL settings (`route.*`), with zero hardcoded `/pages/` literal strings.

## Next Step
Once all storefront standalone pages are live in Shopline, bind all `route.*` keys in Theme Global Config in one unified pass and flip status from `DEFERRED` to `LINKED`.
