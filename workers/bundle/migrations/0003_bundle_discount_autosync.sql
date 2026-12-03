-- SpaceVanta Bundle v02 -> r003 Additive Migration (sv_bundle_db · Migration 0003)
-- D1-driven Shopline PriceRule + DiscountCode auto-provisioning & drift reconciliation ledger.
-- Strictly additive: zero table drops, zero KV usage (KV Five-Ban compliant).

CREATE TABLE IF NOT EXISTS bundle_shopline_discounts (
  tier_code TEXT PRIMARY KEY,
  discount_code TEXT NOT NULL UNIQUE,
  discount_pct INTEGER NOT NULL,
  min_paid_count INTEGER NOT NULL,
  max_paid_count INTEGER NOT NULL,
  requires_privilege INTEGER NOT NULL DEFAULT 0,
  shopline_price_rule_id TEXT,
  shopline_discount_code_id TEXT,
  value_style TEXT NOT NULL DEFAULT 'positive',
  target_selection TEXT NOT NULL DEFAULT 'entitled',
  entitled_product_ids_json TEXT NOT NULL DEFAULT '[]',
  entitled_hash TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  last_error TEXT,
  last_synced_at TEXT,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (tier_code) REFERENCES bundle_tier_rules(tier_code)
);

CREATE TABLE IF NOT EXISTS bundle_discount_sync_logs (
  log_id INTEGER PRIMARY KEY AUTOINCREMENT,
  trigger_source TEXT NOT NULL,
  dry_run INTEGER NOT NULL DEFAULT 0,
  ok INTEGER NOT NULL DEFAULT 1,
  entitled_count INTEGER NOT NULL DEFAULT 0,
  entitled_hash TEXT NOT NULL DEFAULT '',
  created_count INTEGER NOT NULL DEFAULT 0,
  healed_count INTEGER NOT NULL DEFAULT 0,
  unchanged_count INTEGER NOT NULL DEFAULT 0,
  retired_count INTEGER NOT NULL DEFAULT 0,
  summary_json TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_bundle_sl_disc_status ON bundle_shopline_discounts(status);
CREATE INDEX IF NOT EXISTS idx_bundle_disc_logs_created ON bundle_discount_sync_logs(created_at);
