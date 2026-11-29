-- SpaceVanta MTO Status Worker D1 Schema (L5@v02 · mto-worker-v01 status slice)
-- Zero PII: no customer email, phone, street address, or raw IP stored here.
-- Zero touch on protected-data.json or existing shipping details tables.

CREATE TABLE IF NOT EXISTS mto_requests (
  req_id TEXT PRIMARY KEY,
  track TEXT NOT NULL CHECK (track IN ('02', '03')),
  market TEXT NOT NULL DEFAULT 'en-us',
  sku TEXT NOT NULL DEFAULT '',
  spec_json TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'received' CHECK (
    status IN (
      'received',
      'in_review',
      'revision_requested',
      'quote_ready',
      'approved',
      'quote_expired',
      'withdrawn'
    )
  ),
  revision_count INTEGER NOT NULL DEFAULT 0,
  max_revisions INTEGER NOT NULL DEFAULT 1,
  magic_token_hash TEXT,
  quote_hkd_minor INTEGER,
  quote_issued_at INTEGER,
  quote_expires_at INTEGER,
  approved_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS mto_status_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  req_id TEXT NOT NULL,
  event_name TEXT NOT NULL CHECK (
    event_name IN ('mto.requested', 'mto.revised', 'mto.approved', 'mto.expired', 'mto.withdrawn')
  ),
  meta_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_mto_status_events_req ON mto_status_events (req_id, created_at);
