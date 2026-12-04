CREATE TABLE IF NOT EXISTS catalog_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_db TEXT NOT NULL DEFAULT 'space-vanta-catalog-db',
  source_table TEXT NOT NULL,
  source_id INTEGER,
  handle TEXT,
  title TEXT,
  payload TEXT NOT NULL,
  synced_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_cat_src ON catalog_items(source_table, source_id);
CREATE INDEX IF NOT EXISTS idx_cat_handle ON catalog_items(handle);

CREATE TABLE IF NOT EXISTS bundle_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_db TEXT NOT NULL DEFAULT 'space-vanta-bundle-db',
  source_table TEXT NOT NULL,
  source_id INTEGER,
  handle TEXT,
  title TEXT,
  payload TEXT NOT NULL,
  synced_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_bun_src ON bundle_items(source_table, source_id);
CREATE INDEX IF NOT EXISTS idx_bun_handle ON bundle_items(handle);
