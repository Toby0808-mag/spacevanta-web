-- SpaceVanta Catalog v01 -> r002 Additive Migration (0003)
-- Adds merchant-controllable discount eligibility & scene discount mode flags synced from Shopline metafields.
-- Strictly additive: zero table drops, zero destructive alters, KV Five-Ban compliant.

ALTER TABLE catalog_items ADD COLUMN discount_eligible INTEGER NOT NULL DEFAULT 1;
ALTER TABLE catalog_scenes ADD COLUMN discount_mode TEXT NOT NULL DEFAULT 'tier_routine';
