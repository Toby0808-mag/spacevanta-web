ROUND: R200
WORKER: promotion,bundle,shipping-intelligence
SANDBOX: PARTIAL

TEST|Privilege v2 TAP|PASS|Node HTTP handler and synthetic SQLite D1
TEST|Stage 4-B regression|PASS|Archived R47.1 and Catalog, candidate Bundle r004
TEST|Promotion SQL migration|PASS|Wrangler local D1 and idempotency tests
TEST|Current main Shipping parity|FAIL|main has earlier Shipping source; scope forbids replacing it
UNRESOLVED: Current main Shipping parity: R47.1 must land in a separate approved baseline or remain the deployed Shipping release when this candidate is reviewed.
TEST|Shipping gift weight and Sea Perk|PASS|Three paid plus a zero-price off-pool gift keeps the threshold closed and increases normal freight; a four-paid control qualifies.
TEST|Option A 5/8/10 stacking|PASS|S1 excluded from paid units and subtotal. Missing mapping leaves the normal tiers intact.
TEST|MVP seed replay|PASS|Four tiers, 33 deliberately inactive slots, six regional blueprint definitions and safe replay.
