-- SpaceVanta Catalog D1 Schema (sv_catalog_db · Migration 0001)
-- Aligned with design/workers/catalog/L5/v01/L5_worker_catalog_v01.md §3
-- Strict KV Five-Ban compliance: all pricing, stock, handles, compliance & sync state live in D1.

-- 1. Product master table (zero hardcoded pricing; holds 3D render tier & compliance metadata)
CREATE TABLE IF NOT EXISTS catalog_items (
  sku_id TEXT PRIMARY KEY,
  shopline_product_id TEXT,
  pool_id TEXT NOT NULL,
  title TEXT NOT NULL,
  maker TEXT NOT NULL DEFAULT 'Space Vanta Verified Workshop',
  eligible_flags TEXT NOT NULL DEFAULT '["bundle"]',
  edible INTEGER NOT NULL DEFAULT 0,
  engrave_eligible INTEGER NOT NULL DEFAULT 0,
  diet_tags TEXT NOT NULL DEFAULT '[]',
  render_tier TEXT NOT NULL DEFAULT 'auto_mproto',
  form_factor TEXT NOT NULL DEFAULT 'pouch',
  glb_key TEXT,
  cold_poster_key TEXT,
  texture_thumb_url TEXT,
  lab_report_ref TEXT,
  mto_featured_slot INTEGER,
  source_origin TEXT NOT NULL DEFAULT 'seed_v1',
  compliance_status TEXT NOT NULL DEFAULT 'approved',
  quarantine_reason TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

-- 2. Market-scoped pricing, inventory & Shopline handle/variant mapping (D1 SSOT)
CREATE TABLE IF NOT EXISTS catalog_market_offers (
  sku_id TEXT NOT NULL,
  market TEXT NOT NULL,
  currency TEXT NOT NULL,
  unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents >= 0),
  compare_at_cents INTEGER,
  in_stock INTEGER NOT NULL DEFAULT 1,
  inventory_qty INTEGER,
  shopline_handle TEXT,
  shopline_variant_id TEXT,
  checkout_ready INTEGER NOT NULL DEFAULT 0,
  uk_zero_vat INTEGER NOT NULL DEFAULT 0,
  customs_reroute_sku TEXT,
  anti_dumping_blocked INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (sku_id, market),
  FOREIGN KEY (sku_id) REFERENCES catalog_items(sku_id)
);

-- 3. Dynamic scene collections table (powers scene_standalone & scene_hybrid)
CREATE TABLE IF NOT EXISTS catalog_scenes (
  scene_slug TEXT PRIMARY KEY,
  shopline_collection_id TEXT,
  shopline_collection_handle TEXT,
  enabled INTEGER NOT NULL DEFAULT 1,
  title_en TEXT NOT NULL,
  subtitle_en TEXT,
  pain_point_tag TEXT,
  anchor_pool TEXT NOT NULL,
  default_bay_skus TEXT NOT NULL,
  ca_nonfood_bays TEXT,
  hero_poster_key TEXT,
  warm_poster_key TEXT,
  corner_mto_json TEXT,
  markets_allowed TEXT NOT NULL DEFAULT '["us","gb","ca","hk"]',
  sort_order INTEGER NOT NULL DEFAULT 100,
  source_origin TEXT NOT NULL DEFAULT 'seed_v1',
  updated_at TEXT NOT NULL
);

-- 4. Seasonal thermal auto-swap rules (May-Sep warm season melt prevention)
CREATE TABLE IF NOT EXISTS catalog_seasonal_rules (
  rule_id TEXT PRIMARY KEY,
  source_sku TEXT NOT NULL,
  replace_with_sku TEXT NOT NULL,
  warm_months_json TEXT NOT NULL DEFAULT '[5,6,7,8,9]',
  markets_json TEXT NOT NULL DEFAULT '["us","gb","ca"]',
  warm_scene_poster_key TEXT,
  active INTEGER NOT NULL DEFAULT 1
);

-- 5. Lab inspection & dual-state overlabel archives
CREATE TABLE IF NOT EXISTS catalog_lab_archives (
  lab_report_ref TEXT PRIMARY KEY,
  sku_id TEXT NOT NULL,
  standard_tag TEXT NOT NULL,
  batch_no TEXT NOT NULL,
  tested_at TEXT,
  pdf_summary_url TEXT,
  raw_pouch_img_key TEXT,
  dg_overlabel_img_key TEXT,
  highlights_json TEXT NOT NULL DEFAULT '[]'
);

-- 6. Auto-sync cursors
CREATE TABLE IF NOT EXISTS catalog_sync_state (
  sync_key TEXT PRIMARY KEY,
  cursor_value TEXT,
  last_run_at TEXT NOT NULL,
  last_status TEXT NOT NULL
);

-- 7. Sync & compliance audit logs
CREATE TABLE IF NOT EXISTS catalog_sync_logs (
  log_id INTEGER PRIMARY KEY AUTOINCREMENT,
  run_type TEXT NOT NULL,
  processed_count INTEGER NOT NULL DEFAULT 0,
  quarantined_count INTEGER NOT NULL DEFAULT 0,
  details_json TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_catalog_items_pool_active ON catalog_items(pool_id, active, compliance_status);
CREATE INDEX IF NOT EXISTS idx_catalog_offers_market ON catalog_market_offers(market, in_stock, anti_dumping_blocked);
CREATE INDEX IF NOT EXISTS idx_catalog_scenes_enabled ON catalog_scenes(enabled, sort_order);
CREATE INDEX IF NOT EXISTS idx_catalog_lab_sku ON catalog_lab_archives(sku_id);
