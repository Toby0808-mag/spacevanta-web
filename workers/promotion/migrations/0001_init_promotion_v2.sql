-- SpaceVanta Promotion / Privilege v02 D1 Schema (sv_promotion_db · Migration 0001)
-- Aligned with design/workers/promotion/L5/v02/L5_worker_promotion_v02.md §4.
-- Strict KV Five-Ban compliance: member seats, freight relief, express flags, stamps & idempotency live in D1.

-- 1. Source primitives & parameterized fission programs (hot-loaded on every request)
CREATE TABLE IF NOT EXISTS privilege_programs (
  program_id TEXT PRIMARY KEY,
  primitive_type TEXT NOT NULL CHECK (primitive_type IN ('PM_01_SLOT_BOOST', 'PM_02_FREIGHT_TIER', 'PM_03_STAMP_RESERVE')),
  level_code TEXT NOT NULL DEFAULT 'L1',
  title_en TEXT NOT NULL,
  subtitle_en TEXT NOT NULL,
  guest_preview_badge TEXT NOT NULL DEFAULT 'Only Preview · Register Free to Unlock',
  markets_json TEXT NOT NULL DEFAULT '["us","gb","ca","hk"]',
  min_paid_count INTEGER NOT NULL DEFAULT 0,
  initial_grant_credits INTEGER NOT NULL DEFAULT 0, -- -1 means permanent unlimited (e.g., PM-02 Level 1 relief)
  max_per_order INTEGER NOT NULL DEFAULT 1,
  boost_discount_pct INTEGER,
  reward_pool_id TEXT,
  freight_config_json TEXT,
  renewal_rule_json TEXT,
  sort_order INTEGER NOT NULL DEFAULT 100,
  active INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

-- 2. Registered member passbook & per-mechanism seat wallets (zero KV)
CREATE TABLE IF NOT EXISTS privilege_member_wallets (
  customer_id TEXT NOT NULL,
  program_id TEXT NOT NULL,
  customer_email TEXT,
  passbook_cycle INTEGER NOT NULL DEFAULT 1,
  granted_credits INTEGER NOT NULL DEFAULT 0, -- -1 means permanent active
  used_credits INTEGER NOT NULL DEFAULT 0,
  verified_stamps INTEGER NOT NULL DEFAULT 0,
  preselected_sku TEXT,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (customer_id, program_id),
  FOREIGN KEY (program_id) REFERENCES privilege_programs(program_id)
);

-- 3. Idempotent redemption, express-lane subsidy & cancellation refund ledger
CREATE TABLE IF NOT EXISTS privilege_redemption_ledger (
  ledger_id TEXT PRIMARY KEY,
  shopline_order_id TEXT NOT NULL,
  customer_id TEXT NOT NULL,
  program_id TEXT NOT NULL,
  action_type TEXT NOT NULL CHECK (action_type IN ('PAID_REDEEM', 'CANCEL_REFUND', 'STAMP_EARN', 'CYCLE_RENEW')),
  tasting_sku_id TEXT,
  freight_level_applied TEXT, -- 'L1_SEA' | 'L1_AIR' | 'L2_EXPRESS_SV_COVERED'
  sv_subsidy_cents INTEGER NOT NULL DEFAULT 0,
  currency TEXT,
  created_at TEXT NOT NULL,
  UNIQUE (shopline_order_id, program_id, action_type)
);

-- 4. Unregistered email lead capture & seamless registration merge (home-privilege-faq bridge)
CREATE TABLE IF NOT EXISTS privilege_email_leads (
  email_normalized TEXT PRIMARY KEY,
  source_section TEXT NOT NULL DEFAULT 'home-privilege-faq',
  market TEXT NOT NULL DEFAULT 'hk',
  converted_customer_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_priv_programs_active ON privilege_programs(active, sort_order);
CREATE INDEX IF NOT EXISTS idx_priv_wallets_cust ON privilege_member_wallets(customer_id);
CREATE INDEX IF NOT EXISTS idx_priv_ledger_cust ON privilege_redemption_ledger(customer_id, created_at);
CREATE INDEX IF NOT EXISTS idx_priv_ledger_order ON privilege_redemption_ledger(shopline_order_id);
