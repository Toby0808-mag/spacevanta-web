CREATE TABLE IF NOT EXISTS privilege_catalog_slots (
  slot_kind TEXT NOT NULL CHECK (slot_kind IN ('companion','access','restock')),
  sample_or_drop_id TEXT NOT NULL,
  shopline_product_id TEXT NOT NULL,
  shopline_variant_id TEXT NOT NULL,
  market_allowlist TEXT NOT NULL,
  is_food INTEGER CHECK (is_food IN (0,1)),
  ca_month1_food_lock INTEGER CHECK (ca_month1_food_lock IN (0,1)),
  min_box_count INTEGER NOT NULL DEFAULT 3 CHECK (min_box_count IN (3,6)),
  tier_required TEXT NOT NULL DEFAULT 'FREE_GUEST',
  grams INTEGER CHECK (grams > 0),
  shipping_class_override TEXT CHECK (shipping_class_override IN ('regular','air_only','on_demand','air_mto')),
  stock_cap INTEGER CHECK (stock_cap >= 0),
  stock_claimed INTEGER NOT NULL DEFAULT 0 CHECK (stock_claimed >= 0),
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1)),
  season TEXT,
  notes TEXT NOT NULL DEFAULT '',
  tag TEXT NOT NULL DEFAULT '',
  blueprint_id TEXT,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity BETWEEN 1 AND 6),
  available_from INTEGER,
  shopline_promotion_ref TEXT,
  PRIMARY KEY (slot_kind, sample_or_drop_id)
);
CREATE INDEX IF NOT EXISTS privilege_catalog_slots_active ON privilege_catalog_slots (slot_kind, active);

CREATE TABLE IF NOT EXISTS privilege_tiers (
  tier_code TEXT PRIMARY KEY,
  extra_companion_slots INTEGER NOT NULL DEFAULT 0 CHECK (extra_companion_slots >= 0),
  priority_window_hours INTEGER NOT NULL DEFAULT 0 CHECK (priority_window_hours >= 0),
  freight_subsidy_cap_minor INTEGER NOT NULL DEFAULT 0 CHECK (freight_subsidy_cap_minor >= 0),
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1))
);
CREATE TABLE IF NOT EXISTS privilege_member_entitlements (
  member_hmac_id TEXT NOT NULL,
  tier_code TEXT NOT NULL,
  plan_type TEXT NOT NULL,
  status TEXT NOT NULL,
  valid_from INTEGER NOT NULL,
  valid_until INTEGER NOT NULL,
  external_order_ref TEXT,
  ext_json TEXT NOT NULL DEFAULT '{}',
  PRIMARY KEY (member_hmac_id, tier_code, valid_from)
);
CREATE TABLE IF NOT EXISTS privilege_restock_snapshots (
  id TEXT PRIMARY KEY,
  member_hmac_id TEXT NOT NULL,
  market TEXT NOT NULL,
  items_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS privilege_restock_latest ON privilege_restock_snapshots (member_hmac_id, market, created_at DESC);
CREATE TABLE IF NOT EXISTS privilege_claim_ledger (
  idempotency_key TEXT PRIMARY KEY,
  member_hmac_id TEXT,
  market TEXT NOT NULL,
  sample_id TEXT NOT NULL,
  external_order_ref TEXT,
  claimed_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS privilege_freight_policy (
  market TEXT PRIMARY KEY,
  currency TEXT NOT NULL,
  restock_enabled INTEGER NOT NULL DEFAULT 0 CHECK (restock_enabled IN (0,1)),
  air_copay_minor INTEGER CHECK (air_copay_minor >= 0)
);
CREATE TABLE IF NOT EXISTS privilege_access_codes (
  code_hmac TEXT NOT NULL,
  market TEXT NOT NULL,
  drop_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1)),
  PRIMARY KEY (market, drop_id, code_hmac)
);
