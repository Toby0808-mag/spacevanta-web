-- SpaceVanta Bundle v02 D1 Schema (sv_bundle_db · Migration 0001)
-- Aligned with design/workers/bundle/L5/v02/L5_worker_bundle_v02.md §1 & §5.
-- Strict KV Five-Ban compliance: tier rules, cart idempotency & privilege seat ledger live in D1.

-- 1. Plan 1-A tier discount rules
CREATE TABLE IF NOT EXISTS bundle_tier_rules (
  tier_code TEXT PRIMARY KEY,
  min_paid_count INTEGER NOT NULL,
  max_paid_count INTEGER NOT NULL,
  requires_privilege INTEGER NOT NULL DEFAULT 0,
  discount_pct INTEGER NOT NULL,
  auto_discount_tag TEXT NOT NULL,
  label_en TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

-- 2. Short-lived cart add idempotency records (strictly in D1, never KV)
CREATE TABLE IF NOT EXISTS bundle_cart_idempotency (
  idempotency_key TEXT PRIMARY KEY,
  bundle_group_id TEXT NOT NULL,
  market TEXT NOT NULL,
  mode TEXT NOT NULL,
  payload_hash TEXT NOT NULL,
  cart_plan_json TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- 3. Transitional member privilege tasting seat ledger (used when PROMOTION_V2_LIVE !== "true")
CREATE TABLE IF NOT EXISTS bundle_privilege_sandbox_ledger (
  customer_id TEXT PRIMARY KEY,
  total_granted INTEGER NOT NULL DEFAULT 3,
  remaining_credits INTEGER NOT NULL DEFAULT 3 CHECK (remaining_credits >= 0),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 4. Atomic idempotent order deduction log for orders/paid webhooks
CREATE TABLE IF NOT EXISTS bundle_privilege_order_events (
  order_id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  bundle_group_id TEXT,
  deducted_credits INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

-- 5. Anonymous bundle telemetry signals (legacy /bundle/signal compatibility)
CREATE TABLE IF NOT EXISTS bundle_signals (
  signal_id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,
  market TEXT NOT NULL,
  units INTEGER NOT NULL DEFAULT 0,
  distinct_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_bundle_idemp_expires ON bundle_cart_idempotency(expires_at);
CREATE INDEX IF NOT EXISTS idx_bundle_priv_events_cust ON bundle_privilege_order_events(customer_id);
