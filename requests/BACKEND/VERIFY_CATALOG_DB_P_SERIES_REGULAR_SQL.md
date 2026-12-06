# P-Series Regular UPSERT Review

- Source: `data/catalog_v22_review_FINAL.csv`.
- Scope: 27 products with IDs beginning `16078190337`, excluding the 4 P-series MTO products already handled by `CATALOG_DB_P_SERIES_MTO_UPSERT.sql`.
- Result: 23 regular products and 81 variant ID/SKU pairs.
- The SQL writes product identity, handle/title, image/link, tags, variant IDs/SKUs, `mode='regular'`, and `air_only=0` only.
- It does not import or update price, currency, `available`, stock quantity, or weight. On a newly inserted D1 row, omitted columns use schema defaults (including `available=1`); on conflict, those values are preserved. The `available=1` value is a D1 schema default, not stock data from the CSV.
- Preflight and postflight queries are included. Execute only against `space-vanta-catalog-db` after reviewing the preflight results.

This resolves missing product-row coverage for these 23 IDs. It does not supply native USD/GBP/CAD market prices; the Catalog v2.3.1 endpoint can still return `market-price-unavailable` until the separate price sync is complete.

No SQL in this file has been run against Cloudflare.
