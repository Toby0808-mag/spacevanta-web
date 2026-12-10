APPROVAL: CF-stage4-b-privilege-v2-live
TARGET_RESOURCES:
- Worker: space-vanta-promotion (production)
- Worker: space-vanta-bundle (production)
- D1 Database: space-vanta-privilege (f3621f75-3c21-40c0-9b96-0eebab87063e)
BRANCH: cx/privilege-v2-source-mechanisms
APPROVED_BY: user
APPROVED_AT: 2026-12-10
DECISION: APPROVED

AUTHORIZED_OPERATIONS:
1. Preserve ALL 5 existing bindings on `space-vanta-promotion` untouched:
   - D1 `PRIVILEGE_DB` -> `space-vanta-privilege`
   - D1 `CATALOG_DB` -> `space-vanta-catalog-db`
   - D1 `BUNDLE_DB` -> `space-vanta-bundle-db`
   - Service Binding `CATALOG` -> `space-vanta-catalog`
   - Service Binding `SHIPPING` -> `space-vanta-shipping-intelligence`
   (Plus preserve all existing Secrets and `space-vanta-bundle` bindings/Cron `15 4 * * *`.)
2. Execute idempotent additive schema migration `workers/promotion/migrations/0001_privilege_v2_source_and_paid_reserve.sql` on `space-vanta-privilege` (strictly NO `DROP TABLE`, preserving legacy `privilege_prizes` protected weights).
3. Seed verified initial MVP rows (`privilege_tiers`, S1 companion slots outside active `pool_items` with `/en-ca/` non-food lock, S2 micro-lot drops, S3 official restock blueprints) into `space-vanta-privilege` after verifying non-overlap against `space-vanta-catalog-db` and `space-vanta-bundle-db`.
4. Deploy / sync Option-A verified `space-vanta-promotion` (3 `.js` modules) and `space-vanta-bundle` (2 `.js` modules) and run read-only live verification (`GET /health`, `GET /privilege/hub?market=us|gb|ca`, `OPTIONS` CORS preflight for `spacevanta.com` & `space-206e.myshopline.com`, and retired `POST draw` check).

ROLLBACK:
- Roll back `space-vanta-promotion` to version `23edc12f-a770-4495-9e80-7e44bde29ad7` and `space-vanta-bundle` to version `1275e7c1-7aca-4f6e-abcf-317cf508255d` via Cloudflare Versions if any live gate fails; additive D1 tables remain inert on rollback.
