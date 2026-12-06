# SpaceVanta Stage 3 / Bundle → Shipping Progress

**Branch:** `cx/theme-v2-backend`  
**Updated:** 2026-12-06  
**Scope:** progress record only. No production deployment, remote D1 write, Shopline/R2 write, or secret values are included.

## Confirmed from user-provided live screenshots

- Production `space-vanta-bundle` showed deployment `8ccd9e96`, D1 binding `DB`, and service bindings `CATALOG`, `PROMOTION`, and `SHIPPING`.
- The `space-vanta-bundle-db` console showed the five active manual pools with the approved roster counts:
  - P1 `12278190337651252987121170`: 10 products / 14 variants
  - P2 `12278190337734635752141170`: 7 / 9
  - P3 `12278190337792517148721170`: 7 / 28
  - P4 `12278190337845533152651170`: 8 / 26
  - P5 `12278190337913816413661170`: 7 / 59
  - Total: 39 products / 136 variants
- Pool metadata titles showed P1 as **Coffee & Tea Rituals**, P2 **Smart High-Fibre Breakfast**, P3 **Clean-Label Desk & Pantry Snacks**, P4 **Compact Bar & Tabletop Tools**, P5 **Custom Gift Studio**.
- Production `space-vanta-shipping-intelligence` screenshot showed D1 bindings `BUNDLE_DB` and `CATALOG_DB`, plus the `FESTIVAL` service binding.
- Production `space-vanta-catalog` screenshot showed its D1 binding `DB`.
- The screenshots establish that these bindings exist in the displayed production configurations; they do not establish that the deployed source calls each binding on the desired request path.

## Product-pool rules confirmed by the user

- Bundle pools are identical for all markets. Market affects price and shipping calculation, not pool membership.
- Main product collections:
  - Breakfast & Drinks: `12277113324490119017931170`
  - Snacks & Treats: `12277113334745025330551170`
  - Home Essentials: `12277113348768932413361170`
- Confirmed active Scene: Cocoa Moment `12277636759469311961031170`.
- Keep Scene and the three main collections distinct from the five Bundle pools. Dedicated Festival/Season pools are future work.

## Local checks completed

- Catalog v23.2 fixture simulation passed: 45/45 products, CA allowlist 13/13, missing product fails closed with 503, internal field allowlist passed. This used synthetic market-price fixture values; it was not a live Shopline price sync test.
- Bundle discount decoupling contract simulation passed for 3 bundle pieces / 1 freight-eligible item and 6 pieces / 4 freight-eligible items. This was a rule-level simulation, not a live D1/Worker integration run.
- The user's D1 screenshots show the 39/136 pool data itself was written and the five-pool count query passed.
- The old storefront screenshot showed a request to `/ship/classes` returning 404. The user clarified this was the old frontend/backend combination; it is not evidence of a defect in the new frontend path.

## Current integration status

The intended request path is:

`Catalog identifies products → Bundle evaluates the box → Bundle sends eligible basket and decision to Shipping → Shipping calculates market freight/discount → frontend renders the response`

**Not yet proven end to end.** Bindings are visible in production screenshots, but deployed-source request/response behavior has not been captured for this complete path. In particular, the old frontend's `/ship/classes` 404 must not be treated as a new-version test.

## Open implementation and verification items

1. **Catalog → Bundle contract:** verify which catalog response fields identify bundle eligibility, freight eligibility, Scene membership, and product/variant identity; verify Bundle consumes that response (or document the chosen alternative source of truth).
2. **Bundle → Shipping contract:** verify Bundle invokes the Shipping binding when its rule triggers and sends box identity, line/product/variant IDs, quantities, selected shipping preference, discount tier, and freight-class facts. Verify Shipping's response is returned to the frontend.
3. **Discount tiers:** user-approved item discount tiers are 5%, 8%, 10%. Repository Shipping baseline has fallback bundle tiers 3%, 5%, 7%; verify active D1 tiers override this fallback and update the fallback before calling the new path complete.
4. **Freight benefit rules:** verify same-attribute eligibility, exclusion of Air-freight-only items from sea-benefit counts, regular sea benefits (4 items: USD 2; 5: USD 5; 6: waive box sea freight), and mixed/MTO combined-shipping benefits (4: USD 5; 5: USD 9; 6: waive sea freight, or for air preference waive sea charge plus USD 3). MTO cycle timing must be preserved.
5. **Cross-pool and Scene placement:** user requires products from multiple Bundle pools, and eligible Scene products where applicable, to be placeable in one Bundle box. Verify whether discount item count is box-wide or pool-scoped and implement the approved rule consistently. Do not count a Scene product as a Bundle-pool member unless the authoritative data says so.
6. **Runtime evidence:** run with the 39/136 D1 export and a sanitized Shipping class export; capture requests/responses for 3/4/5/6-item baskets across at least US, UK, and CA. No secrets required.
7. **Stage 3 closeout:** separately verify market-price synchronization, R2 cache-rule outcome, Shopline discount scope, and full six-Worker config. These are not marked complete by this record.

## Next smallest test sequence

1. Read-only verify all five pools and active cycle tiers in the production D1; export sanitized rows for local simulation.
2. Verify Shipping sees the same pool data through `BUNDLE_DB` and reads `ship_classes` without fallback ambiguity.
3. Test Bundle evaluation using cross-pool baskets and a Scene line; record the exact decision payload.
4. Feed that payload into Shipping's local handler and compare returned sea/air quote, discount, currency, and MTO timing to the approved cases.
5. Only after local tests pass, collect new-version storefront evidence. Production changes remain operator-run after review.

## Guardrails

- No edits to `web/`, `design/`, `protected-data.json`, or `/checkout*`.
- No remote D1 writes, Shopline/R2 writes, Cloudflare deployment, secret disclosure, or production mutation by Codex.
- No claim of end-to-end pass until both service calls and the returned frontend response are evidenced.
