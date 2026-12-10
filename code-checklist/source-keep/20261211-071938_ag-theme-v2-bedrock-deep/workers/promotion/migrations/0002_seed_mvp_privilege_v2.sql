-- Stage 4-B Privilege v2 MVP seed, live D1 read-back 2026-12-10 (Asia/Shanghai).
-- Active Bundle pool: 39 distinct products, 105 rows.
-- Four tier defaults preserve existing policy rows on replay. Paid feature stays disabled.
INSERT INTO privilege_tiers
  (tier_code, extra_companion_slots, priority_window_hours, freight_subsidy_cap_minor, active)
VALUES ('FREE_GUEST', 0, 0, 0, 1), ('FREE_MEMBER', 0, 0, 0, 1),
       ('PAID_PASS', 1, 0, 0, 0), ('PAID_ANNUAL', 1, 0, 0, 0)
ON CONFLICT(tier_code) DO NOTHING;

-- All candidate slots start inactive. Do not activate a blueprint until its complete
-- market-specific list has stock and checkout readiness. S1 also needs a verified
-- Shopline automatic gift promotion reference that permits Routine Saving.
-- Real off-pool S1/S2 SKUs are replaceable candidates, independent of checkout readiness.
INSERT INTO privilege_catalog_slots
  (slot_kind, sample_or_drop_id, shopline_product_id, shopline_variant_id, market_allowlist,
   is_food, ca_month1_food_lock, min_box_count, tier_required, grams, shipping_class_override,
   active, notes, tag, blueprint_id, quantity)
VALUES
  -- NUT-GRAIN-CRISPS / Nut & Grain Crisps / none. Replaceable MVP candidate; await Catalog activation and checkout readiness.
  ('companion', 'mvp-usgb-standard-crisps', '16077908308813008132261170', '18077908308813343676591170', 'us,gb', 1, 1, 3, 'FREE_GUEST', 118, 'regular', 0, 'MVP candidate • NUT-GRAIN-CRISPS', '', NULL, 1),
  -- SV-CASHEW-120 / Vietnamese Roasted Cashews / none. Replaceable MVP candidate; await Catalog activation and checkout readiness.
  ('companion', 'mvp-usgb-full-cashews', '16077605699598944850991170', '18077605699599112623161170', 'us,gb', 1, 1, 6, 'FREE_GUEST', 120, 'regular', 0, 'MVP candidate • SV-CASHEW-120', '', NULL, 1),
  -- SV-FLOSS-50 / Individually Wrapped Dental Floss Picks 50 ct / none. Replaceable MVP candidate; await Catalog activation and checkout readiness.
  ('companion', 'mvp-all-standard-floss', '16075695199026935299881170', '18075695199027270844211170', 'us,gb,ca', 0, 0, 3, 'FREE_GUEST', 38, 'regular', 0, 'MVP candidate • SV-FLOSS-50', '', NULL, 1),
  -- SV-TB-SOFT-6PK / Soft Gum-Care Toothbrushes 6-Pack / none. Replaceable MVP candidate; await Catalog activation and checkout readiness.
  ('companion', 'mvp-all-full-brushes', '16075683409234501335601170', '18075683409234669107771170', 'us,gb,ca', 0, 0, 6, 'FREE_GUEST', 100, 'regular', 0, 'MVP candidate • SV-TB-SOFT-6PK', '', NULL, 1),
  -- SV-OTHER-COF-LTY-SWET-227 / Ethiopian Arabica Specialty Coffee / none. Replaceable MVP candidate; await Catalog activation and checkout readiness.
  ('access', 'mvp-usgb-first-coffee', '16077806975827587906981170', '18077806975827923451311170', 'us,gb', 1, 1, 3, 'FREE_GUEST', 454, 'regular', 0, 'MVP candidate • SV-OTHER-COF-LTY-SWET-227', '', NULL, 1),
  -- SV-HXF-SQUEEE-2-SET / Multi-Purpose Squeegee 2-Pack / none. Replaceable MVP candidate; await Catalog activation and checkout readiness.
  ('access', 'mvp-all-first-squeegee', '16077723477743524949441170', '18077723477743860493771170', 'us,gb,ca', 0, 0, 3, 'FREE_GUEST', 200, 'regular', 0, 'MVP candidate • SV-HXF-SQUEEE-2-SET', '', NULL, 1),
  -- SV-COF-MTO-MINI-ATO-MK-US-B / Mini Drip Coffee Maker / none. Replaceable MVP candidate; await Catalog activation and checkout readiness.
  ('access', 'mvp-all-first-coffee-maker', '16077806714362897379311170', '18077806714363904012281170', 'us,gb,ca', 0, 0, 3, 'FREE_GUEST', 1400, 'on_demand', 0, 'MVP candidate • SV-COF-MTO-MINI-ATO-MK-US-B', '', NULL, 1),
  -- P1-04 / Freeze-Dried Cold Brew Coffee / pool_1. Catalog line passes current item checks; blueprint held as a whole.
  ('restock', 'mvp-usgb-restock-3-1', '16078190337663332582741170', '18078190337665178076511170', 'us,gb', 1, 1, 3, 'FREE_GUEST', 72, 'regular', 0, '', '', 'mvp-usgb-restock-3', 1),
  -- P1-07 / Freeze-Dried Jasmine Green Tea Crystals (12 Sticks) / pool_1. Await current market stock and checkout readiness.
  ('restock', 'mvp-usgb-restock-3-2', '16078190337705611167791170', '18078190337705778939961170', 'us,gb', 1, 1, 3, 'FREE_GUEST', 12, 'regular', 0, '', '', 'mvp-usgb-restock-3', 1),
  -- SV-OAT-FRU-CLUS-400 / Multi-Fruit Oat Clusters (Portion Packs) / pool_3. Catalog line passes current item checks; blueprint held as a whole.
  ('restock', 'mvp-usgb-restock-3-3', '16077709396489066329681170', '18077709396489401874011170', 'us,gb', 1, 1, 3, 'FREE_GUEST', 800, 'regular', 0, '', '', 'mvp-usgb-restock-3', 1),
  -- P2-04R / Savoury Mushroom & Vegetable Oatmeal (10 Sachets) / pool_2. Await current market stock and checkout readiness.
  ('restock', 'mvp-usgb-restock-4-1', '16078190337740004461341170', '18078190337740004461351170', 'us,gb', 1, 1, 3, 'FREE_GUEST', 300, 'regular', 0, '', '', 'mvp-usgb-restock-4', 1),
  -- P2-05 / Chia Seed Oatmeal (7 × 30 g Sachets) / pool_2. Await current market stock and checkout readiness.
  ('restock', 'mvp-usgb-restock-4-2', '16078190337748225297411170', '18078190337748393069581170', 'us,gb', 1, 1, 3, 'FREE_GUEST', 210, 'regular', 0, '', '', 'mvp-usgb-restock-4', 1),
  -- P2-07 / Chia Seeds (15 × 12 g Sachets) / pool_2. Await current market stock and checkout readiness.
  ('restock', 'mvp-usgb-restock-4-3', '16078190337764163653031170', '18078190337764163653041170', 'us,gb', 1, 1, 3, 'FREE_GUEST', 180, 'regular', 0, '', '', 'mvp-usgb-restock-4', 1),
  -- P3-07R / Extra-Thin Spring Onion Crackers / pool_3. Await current market stock and checkout readiness.
  ('restock', 'mvp-usgb-restock-4-4', '16078190337820199555841170', '18078199641678683857221170', 'us,gb', 1, 1, 3, 'FREE_GUEST', 275, 'regular', 0, '', '', 'mvp-usgb-restock-4', 1),
  -- P4-05 / Gravity-Opening Glass Oil & Vinegar Dispenser / pool_4. Await current market stock and checkout readiness.
  ('restock', 'mvp-usgb-restock-6-1', '16078190337857780520671170', '18078190337857948292841170', 'us,gb', 0, 0, 3, 'FREE_GUEST', 500, 'regular', 0, '', '', 'mvp-usgb-restock-6', 1),
  -- P4-07 / Dual-Compartment Breakfast Cup with Spoon / pool_4. Await current market stock and checkout readiness.
  ('restock', 'mvp-usgb-restock-6-2', '16078190337878584258841170', '18078190337878752031011170', 'us,gb', 0, 0, 3, 'FREE_GUEST', 193, 'regular', 0, '', '', 'mvp-usgb-restock-6', 1),
  -- P4-08 / Double-Wall Borosilicate Glass Mug / pool_4. Await current market stock and checkout readiness.
  ('restock', 'mvp-usgb-restock-6-3', '16078190337885966234211170', '18078200543344991984551170', 'us,gb', 0, 0, 3, 'FREE_GUEST', 220, 'regular', 0, '', '', 'mvp-usgb-restock-6', 1),
  -- P4-09 / Bamboo-Lid Cable Management Box / pool_4. Await current market stock and checkout readiness.
  ('restock', 'mvp-usgb-restock-6-4', '16078190337894690386861170', '18078190337894858159031170', 'us,gb', 0, 0, 3, 'FREE_GUEST', 795, 'regular', 0, '', '', 'mvp-usgb-restock-6', 1),
  -- P5-04 / Diatomite Countertop Tray – Set of 2 / pool_5. Await current market stock and checkout readiness.
  ('restock', 'mvp-usgb-restock-6-5', '16078190337925728237341170', '18078190337925896009511170', 'us,gb', 0, 0, 3, 'FREE_GUEST', 413, 'regular', 0, '', '', 'mvp-usgb-restock-6', 1),
  -- P5-05 / Everyday Travel Mug with Carry Strap – 480 ml / pool_5. Await current market stock and checkout readiness.
  ('restock', 'mvp-usgb-restock-6-6', '16078190337932942440441170', '18078190337933110212611170', 'us,gb', 0, 0, 3, 'FREE_GUEST', 260, 'regular', 0, '', '', 'mvp-usgb-restock-6', 1),
  -- P4-05 / Gravity-Opening Glass Oil & Vinegar Dispenser / pool_4. Await current market stock and checkout readiness.
  ('restock', 'mvp-ca-restock-3-1', '16078190337857780520671170', '18078190337857948292841170', 'ca', 0, 0, 3, 'FREE_GUEST', 500, 'regular', 0, '', '', 'mvp-ca-restock-3', 1),
  -- P4-07 / Dual-Compartment Breakfast Cup with Spoon / pool_4. Await current market stock and checkout readiness.
  ('restock', 'mvp-ca-restock-3-2', '16078190337878584258841170', '18078190337878752031011170', 'ca', 0, 0, 3, 'FREE_GUEST', 193, 'regular', 0, '', '', 'mvp-ca-restock-3', 1),
  -- P5-04 / Diatomite Countertop Tray – Set of 2 / pool_5. Await current market stock and checkout readiness.
  ('restock', 'mvp-ca-restock-3-3', '16078190337925728237341170', '18078190337925896009511170', 'ca', 0, 0, 3, 'FREE_GUEST', 413, 'regular', 0, '', '', 'mvp-ca-restock-3', 1),
  -- P4-05 / Gravity-Opening Glass Oil & Vinegar Dispenser / pool_4. Await current market stock and checkout readiness.
  ('restock', 'mvp-ca-restock-4-1', '16078190337857780520671170', '18078190337857948292841170', 'ca', 0, 0, 3, 'FREE_GUEST', 500, 'regular', 0, '', '', 'mvp-ca-restock-4', 1),
  -- P4-07 / Dual-Compartment Breakfast Cup with Spoon / pool_4. Await current market stock and checkout readiness.
  ('restock', 'mvp-ca-restock-4-2', '16078190337878584258841170', '18078190337878752031011170', 'ca', 0, 0, 3, 'FREE_GUEST', 193, 'regular', 0, '', '', 'mvp-ca-restock-4', 1),
  -- P4-08 / Double-Wall Borosilicate Glass Mug / pool_4. Await current market stock and checkout readiness.
  ('restock', 'mvp-ca-restock-4-3', '16078190337885966234211170', '18078200543344991984551170', 'ca', 0, 0, 3, 'FREE_GUEST', 220, 'regular', 0, '', '', 'mvp-ca-restock-4', 1),
  -- P5-05 / Everyday Travel Mug with Carry Strap – 480 ml / pool_5. Await current market stock and checkout readiness.
  ('restock', 'mvp-ca-restock-4-4', '16078190337932942440441170', '18078190337933110212611170', 'ca', 0, 0, 3, 'FREE_GUEST', 260, 'regular', 0, '', '', 'mvp-ca-restock-4', 1),
  -- P4-05 / Gravity-Opening Glass Oil & Vinegar Dispenser / pool_4. Await current market stock and checkout readiness.
  ('restock', 'mvp-ca-restock-6-1', '16078190337857780520671170', '18078190337857948292841170', 'ca', 0, 0, 3, 'FREE_GUEST', 500, 'regular', 0, '', '', 'mvp-ca-restock-6', 1),
  -- P4-07 / Dual-Compartment Breakfast Cup with Spoon / pool_4. Await current market stock and checkout readiness.
  ('restock', 'mvp-ca-restock-6-2', '16078190337878584258841170', '18078190337878752031011170', 'ca', 0, 0, 3, 'FREE_GUEST', 193, 'regular', 0, '', '', 'mvp-ca-restock-6', 1),
  -- P4-08 / Double-Wall Borosilicate Glass Mug / pool_4. Await current market stock and checkout readiness.
  ('restock', 'mvp-ca-restock-6-3', '16078190337885966234211170', '18078200543344991984551170', 'ca', 0, 0, 3, 'FREE_GUEST', 220, 'regular', 0, '', '', 'mvp-ca-restock-6', 1),
  -- P4-09 / Bamboo-Lid Cable Management Box / pool_4. Await current market stock and checkout readiness.
  ('restock', 'mvp-ca-restock-6-4', '16078190337894690386861170', '18078190337894858159031170', 'ca', 0, 0, 3, 'FREE_GUEST', 795, 'regular', 0, '', '', 'mvp-ca-restock-6', 1),
  -- P5-04 / Diatomite Countertop Tray – Set of 2 / pool_5. Await current market stock and checkout readiness.
  ('restock', 'mvp-ca-restock-6-5', '16078190337925728237341170', '18078190337925896009511170', 'ca', 0, 0, 3, 'FREE_GUEST', 413, 'regular', 0, '', '', 'mvp-ca-restock-6', 1),
  -- P5-05 / Everyday Travel Mug with Carry Strap – 480 ml / pool_5. Await current market stock and checkout readiness.
  ('restock', 'mvp-ca-restock-6-6', '16078190337932942440441170', '18078190337933110212611170', 'ca', 0, 0, 3, 'FREE_GUEST', 260, 'regular', 0, '', '', 'mvp-ca-restock-6', 1)
ON CONFLICT(slot_kind, sample_or_drop_id) DO UPDATE SET
  shopline_product_id = excluded.shopline_product_id,
  shopline_variant_id = excluded.shopline_variant_id,
  market_allowlist = excluded.market_allowlist,
  is_food = excluded.is_food,
  ca_month1_food_lock = excluded.ca_month1_food_lock,
  min_box_count = excluded.min_box_count,
  tier_required = excluded.tier_required,
  grams = excluded.grams,
  shipping_class_override = excluded.shipping_class_override,
  blueprint_id = excluded.blueprint_id,
  quantity = excluded.quantity
WHERE privilege_catalog_slots.active = 0
  AND privilege_catalog_slots.stock_claimed = 0
  AND privilege_catalog_slots.shopline_promotion_ref IS NULL;
