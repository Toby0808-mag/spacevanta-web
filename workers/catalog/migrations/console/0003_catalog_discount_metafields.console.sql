ALTER TABLE catalog_items ADD COLUMN discount_eligible INTEGER NOT NULL DEFAULT 1;
ALTER TABLE catalog_scenes ADD COLUMN discount_mode TEXT NOT NULL DEFAULT 'tier_routine';
