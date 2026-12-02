-- SpaceVanta Bundle v02 Seed Rules (Plan 1-A Tier Table · Migration 0002)
INSERT OR REPLACE INTO bundle_tier_rules (tier_code, min_paid_count, max_paid_count, requires_privilege, discount_pct, auto_discount_tag, label_en, active, updated_at) VALUES
  ('T1_5PCT', 3, 3, 0, 5, 'SV-ROUTINE-5', '3-Piece Routine Saving (5% Off)', 1, '2026-12-02T00:00:00Z'),
  ('T2_8PCT', 4, 5, 0, 8, 'SV-ROUTINE-8', '4–5 Piece Routine Saving (8% Off)', 1, '2026-12-02T00:00:00Z'),
  ('T3_10PCT', 6, 6, 0, 10, 'SV-ROUTINE-10', 'Full 6-Bay Routine Saving (10% Off)', 1, '2026-12-02T00:00:00Z'),
  ('T4_PRIV_10PCT', 5, 5, 1, 10, 'SV-ROUTINE-10-PRIV', '5 Paid + 1 Free Member Tasting Seat (10% Full-Box Saving)', 1, '2026-12-02T00:00:00Z');
