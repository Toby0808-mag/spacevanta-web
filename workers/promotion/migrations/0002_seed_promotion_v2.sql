-- SpaceVanta Promotion / Privilege v02 Day-1 Seed (Option A: Moderate Generosity · Migration 0002)
-- All parameters are hot-loaded from D1 privilege_programs (zero code edits to tune/toggle).

INSERT OR REPLACE INTO privilege_programs (
  program_id, primitive_type, level_code, title_en, subtitle_en, guest_preview_badge,
  markets_json, min_paid_count, initial_grant_credits, max_per_order, boost_discount_pct,
  reward_pool_id, freight_config_json, renewal_rule_json, sort_order, active, updated_at
) VALUES
(
  'pm01_5plus1_tasting',
  'PM_01_SLOT_BOOST',
  'L1',
  '5+1 Complimentary Tasting Seat (3 Seats · 10% Full-Box Boost)',
  'Add 5 full-size pieces + 1 $0.00 curated tasting piece into Bay 6 to unlock the full 6-bay 10% Routine Saving.',
  'Only Preview · Register Free to Unlock 3 Tasting Seats',
  '["us","gb","ca","hk","au","sg"]',
  5,
  3,
  1,
  10,
  'privilege_tasting',
  NULL,
  NULL,
  10,
  1,
  '2026-12-03T00:00:00Z'
),
(
  'pm02_freight_levels',
  'PM_02_FREIGHT_TIER',
  'L2',
  'Two-Level Cross-Border Freight Perks (Lower Sea/Air Thresholds + SV-Covered Express Queue)',
  'Level 1 permanently lowers Free Sea & Air pre-discount thresholds; Level 2 auto-enrolls qualifying boxes into the Express DDP Lane with extra cost covered by Space Vanta ($0).',
  'Only Preview · Register Free to Unlock Lower Freight Thresholds',
  '["us","gb","ca","hk","au","sg"]',
  5,
  1,
  1,
  NULL,
  NULL,
  '{"us":{"sea_enabled":true,"sea_relief_cents":1000,"air_relief_cents":2500,"express_lane_available":true,"default_air_copay_cents":690,"express_min_paid":5},"gb":{"sea_enabled":false,"sea_relief_cents":null,"air_relief_cents":700,"express_lane_available":true,"default_air_copay_cents":550,"express_min_paid":5},"ca":{"sea_enabled":true,"sea_relief_cents":1200,"air_relief_cents":2000,"express_lane_available":true,"default_air_copay_cents":790,"express_min_paid":5},"hk":{"sea_enabled":false,"sea_relief_cents":null,"air_relief_cents":4000,"express_lane_available":false,"default_air_copay_cents":0,"express_min_paid":5},"au":{"sea_enabled":true,"sea_relief_cents":1500,"air_relief_cents":2500,"express_lane_available":true,"default_air_copay_cents":890,"express_min_paid":5},"sg":{"sea_enabled":true,"sea_relief_cents":1200,"air_relief_cents":2000,"express_lane_available":true,"default_air_copay_cents":690,"express_min_paid":5}}',
  NULL,
  20,
  1,
  '2026-12-03T00:00:00Z'
),
(
  'pm03_stamp_renewal',
  'PM_03_STAMP_RESERVE',
  'L1',
  '3-Stamp Verified Passbook Renewal & Micro-Buffer Reserve',
  'Collect 3 verified paid-order stamps to automatically renew 3 Tasting Seats + 1 Express Lane Pass and unlock seasonal non-food micro-buffer early access at Dongguan QC Hub.',
  'Only Preview · Register Free to Activate Your Passbook',
  '["us","gb","ca","hk","au","sg"]',
  0,
  -1,
  1,
  NULL,
  NULL,
  NULL,
  '{"target_stamps":3,"renew_grants":{"pm01_5plus1_tasting":3,"pm02_freight_levels":1},"reserve_pool_tag":"season_e2_nonfood_reserve"}',
  30,
  1,
  '2026-12-03T00:00:00Z'
);
