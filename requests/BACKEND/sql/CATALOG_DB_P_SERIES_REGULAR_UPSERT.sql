-- User-executed SQL only. Target D1: space-vanta-catalog-db.
-- Adds the 23 regular P-series products absent from the latest live count.
-- Source: data/catalog_v22_review_FINAL.csv; P5-08/P5-07/P5-06/P4-06 MTO rows are excluded.
-- No price, currency, availability, inventory, stock quantity, or weight values are imported or updated.
-- On a new row, non-included columns use catalog_products schema defaults; on conflict, they are preserved.
-- Review the read-only preflight output before running the UPSERT statements.

-- 1) Read-only preflight: expected rows show any existing records among the 23 IDs.
SELECT product_id, title, mode, air_only FROM catalog_products WHERE product_id IN ('16078190337932942440441170', '16078190337925728237341170', '16078190337894690386861170', '16078190337885966234211170', '16078190337878584258841170', '16078190337857780520671170', '16078190337850230773211170', '16078190337835299050681170', '16078190337827917075401170', '16078190337820199555841170', '16078190337813320897061170', '16078190337805267833181170', '16078190337797550313601170', '16078190337773894438541170', '16078190337764163653031170', '16078190337748225297411170', '16078190337740004461341170', '16078190337723395017181170', '16078190337714838636801170', '16078190337705611167791170', '16078190337697893648221170', '16078190337687995090551170', '16078190337663332582741170') ORDER BY product_id;

-- P5-05 · Laser-Monogrammed Ceramic-Lined Tumbler (480ml)
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337932942440441170', 'monogrammed-ceramic-lined-coffee-tumbler-480ml', 'Laser-Monogrammed Ceramic-Lined Tumbler (480ml)', 'NORMAL', '["pool-p5-custom","ceramic-tumbler","coffee-travel-mug","480ml","laser-engraved","custom-gift"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-22.jpg?w=2048&h=2048', '/products/monogrammed-ceramic-lined-coffee-tumbler-480ml', 12, '18078190337933110212611170', '[{"id":"18078190337933110212611170","sku":"P5-05"},{"id":"18078201111044877209971170","sku":"P5-05-1"},{"id":"18078201111044877210111170","sku":"P5-05-2"},{"id":"18078201111044877210251170","sku":"P5-05-3"},{"id":"18078201111044877210391170","sku":"P5-05-4"},{"id":"18078201111044877210531170","sku":"P5-05-5"},{"id":"18078201111044877210671170","sku":"P5-05-6"},{"id":"18078201111044877210811170","sku":"P5-05-7"},{"id":"18078201111044877210931170","sku":"P5-05-8"},{"id":"18078201111044877211051170","sku":"P5-05-9"},{"id":"18078201111044877211171170","sku":"P5-05-10"},{"id":"18078201111044877211291170","sku":"P5-05-11"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P5-04 · Quick-Dry Diatomite Stone Coffee Bar Mat
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337925728237341170', 'quick-dry-diatomite-stone-coffee-bar-mat', 'Quick-Dry Diatomite Stone Coffee Bar Mat', 'NORMAL', '["pool-p5-custom","pool-p4-tools","diatomite-mat","coffee-bar-mat","quick-dry","custom-engraving"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-21.jpg?w=2048&h=2048', '/products/quick-dry-diatomite-stone-coffee-bar-mat', 9, '18078190337925896009511170', '[{"id":"18078190337925896009511170","sku":"P5-04"},{"id":"18078200770671067813791170","sku":"P5-04-1"},{"id":"18078200770671067813931170","sku":"P5-04-2"},{"id":"18078200770671067814071170","sku":"P5-04-3"},{"id":"18078200770671067814211170","sku":"P5-04-4"},{"id":"18078200770671067814331170","sku":"P5-04-5"},{"id":"18078200770671067814451170","sku":"P5-04-6"},{"id":"18078200770671067814591170","sku":"P5-04-7"},{"id":"18078200770671067814671170","sku":"P5-04-8"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P4-09 · Bamboo-Lid Countertop Cable Box & Cup Tray
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337894690386861170', 'bamboo-lid-countertop-cable-concealment-box', 'Bamboo-Lid Countertop Cable Box & Cup Tray', 'NORMAL', '["pool-p4-tools","cable-box","desk-organizer","bamboo-tray","minimalist-home","sv-custom","bundle-ready"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-20.jpg?w=2048&h=2048', '/products/bamboo-lid-countertop-cable-concealment-box', 6, '18078190337894858159031170', '[{"id":"18078190337894858159031170","sku":"P4-09"},{"id":"18078200639591518068631170","sku":"P4-09-1"},{"id":"18078200639591518068751170","sku":"P4-09-2"},{"id":"18078200639591518068871170","sku":"P4-09-3"},{"id":"18078200639591518068991170","sku":"P4-09-4"},{"id":"18078200639591518069091170","sku":"P4-09-5"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P4-08 · Double-Wall Borosilicate Iced Latte Glasses (Set of 2)
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337885966234211170', 'double-wall-borosilicate-iced-latte-glasses-2pk', 'Double-Wall Borosilicate Iced Latte Glasses (Set of 2)', 'NORMAL', '["pool-p4-tools","pool-p1-drinks","iced-latte-glass","double-wall-glass","borosilicate","sv-custom","bundle-ready"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-19.jpg?w=2048&h=2048', '/products/double-wall-borosilicate-iced-latte-glasses-2pk', 4, '18078190337886134006381170', '[{"id":"18078190337886134006381170","sku":"P4-08"},{"id":"18078200543344991984551170","sku":"P4-08-1"},{"id":"18078200543344991984611170","sku":"P4-08-2"},{"id":"18078200543344991984671170","sku":"P4-08-3"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P4-07 · Leak-Proof Dry-Wet Overnight Oats Shaker Cup
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337878584258841170', 'dry-wet-split-overnight-oats-shaker-cup', 'Leak-Proof Dry-Wet Overnight Oats Shaker Cup', 'NORMAL', '["pool-p4-tools","pool-p2-breakfast","overnight-oats-cup","shaker-cup","bpa-free","sv-custom","bundle-ready"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-18.jpg?w=2048&h=2048', '/products/dry-wet-split-overnight-oats-shaker-cup', 6, '18078190337878752031011170', '[{"id":"18078190337878752031011170","sku":"P4-07"},{"id":"18078200510349409047961170","sku":"P4-07-1"},{"id":"18078200510349409048021170","sku":"P4-07-2"},{"id":"18078200510349409048081170","sku":"P4-07-3"},{"id":"18078200510349409048141170","sku":"P4-07-4"},{"id":"18078200510349409048201170","sku":"P4-07-5"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P4-05 · No-Drip Borosilicate Syrup & Oil Cruets (Set of 2)
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337857780520671170', 'no-drip-borosilicate-syrup-oil-cruets-set-of-2', 'No-Drip Borosilicate Syrup & Oil Cruets (Set of 2)', 'NORMAL', '["pool-p4-tools","syrup-dispenser","oil-cruet","borosilicate-glass","sv-custom","bundle-ready"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-16.jpg?w=2048&h=2048', '/products/no-drip-borosilicate-syrup-oil-cruets-set-of-2', 4, '18078190337857948292841170', '[{"id":"18078190337857948292841170","sku":"P4-05"},{"id":"18078200245966489577341170","sku":"P4-05-1"},{"id":"18078200245966489577461170","sku":"P4-05-2"},{"id":"18078200245966489577581170","sku":"P4-05-3"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P4-04 · 0.1g Compact Pour-Over Coffee Scale with Timer
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337850230773211170', 'compact-pour-over-coffee-scale-timer-13cm', '0.1g Compact Pour-Over Coffee Scale with Timer', 'NORMAL', '["pool-p4-tools","coffee-scale","pour-over","espresso-tool","compact-bar","bundle-anchor"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-15.jpg?w=2048&h=2048', '/products/compact-pour-over-coffee-scale-timer-13cm', 2, '18078190337850398545381170', '[{"id":"18078190337850398545381170","sku":"P4-04"},{"id":"18078200116336323487671170","sku":"P4-04-1"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P3-09R · Sea Salt, Chia & Tricolour Quinoa Crispbread
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337835299050681170', 'sea-salt-chia-quinoa-artisanal-crispbread', 'Sea Salt, Chia & Tricolour Quinoa Crispbread', 'NORMAL', '["pool-p3-snacks","crispbread","chia-quinoa","savory-crackers","portion-packed","bundle-addon"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-14.jpg?w=2048&h=2048', '/products/sea-salt-chia-quinoa-artisanal-crispbread', 4, '18078190337835466822851170', '[{"id":"18078190337835466822851170","sku":"P3-09R"},{"id":"18078199732469762681721170","sku":"P3-09R-1"},{"id":"18078199732469762681781170","sku":"P3-09R-2"},{"id":"18078199732469762681841170","sku":"P3-09R-3"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P3-08 · Air-Roasted Edamame & Chickpea Crunch (6 Packs)
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337827917075401170', 'air-roasted-edamame-chickpea-crunch-6pk', 'Air-Roasted Edamame & Chickpea Crunch (6 Packs)', 'NORMAL', '["pool-p3-snacks","high-protein","high-fiber","air-roasted","edamame","chickpea","desk-snack","bundle-ready"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-13.jpg?w=2048&h=2048', '/products/air-roasted-edamame-chickpea-crunch-6pk', 3, '18078190337828084847571170', '[{"id":"18078190337828084847571170","sku":"P3-08"},{"id":"18078199685878427182131170","sku":"P3-08-1"},{"id":"18078199685878594954391170","sku":"P3-08-2"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P3-07R · Roasted Black Sesame & Chia Energy Bites
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337820199555841170', 'roasted-black-sesame-chia-energy-bites', 'Roasted Black Sesame & Chia Energy Bites', 'NORMAL', '["pool-p3-snacks","black-sesame","chia-seeds","energy-bites","individually-wrapped","bundle-ready"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-12.jpg?w=2048&h=2048', '/products/roasted-black-sesame-chia-energy-bites', 9, '18078190337820199555851170', '[{"id":"18078190337820199555851170","sku":"P3-07R"},{"id":"18078199641678683856441170","sku":"P3-07R-3"},{"id":"18078199641678683856561170","sku":"P3-07R-6"},{"id":"18078199641678683856681170","sku":"P3-07R-1"},{"id":"18078199641678683856801170","sku":"P3-07R-4"},{"id":"18078199641678683856901170","sku":"P3-07R-7"},{"id":"18078199641678683857001170","sku":"P3-07R-2"},{"id":"18078199641678683857121170","sku":"P3-07R-5"},{"id":"18078199641678683857221170","sku":"P3-07R-8"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P3-06R · Salted Egg Yolk Crisp Wafer Rolls
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337813320897061170', 'salted-egg-yolk-crisp-wafer-rolls', 'Salted Egg Yolk Crisp Wafer Rolls', 'NORMAL', '["pool-p3-snacks","salted-egg-yolk","wafer-rolls","asian-snack","tea-pairing","bundle-ready"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-11.jpg?w=2048&h=2048', '/products/salted-egg-yolk-crisp-wafer-rolls', 1, '18078190337813488669231170', '[{"id":"18078190337813488669231170","sku":"P3-06R"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P3-05R · Roasted Nori & Sliced Almond Sandwich Crisps
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337805267833181170', 'roasted-nori-sliced-almond-sandwich-crisps', 'Roasted Nori & Sliced Almond Sandwich Crisps', 'NORMAL', '["pool-p3-snacks","seaweed-crisps","almond-snack","savory-snack","desk-snack","bundle-ready"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-10.jpg?w=2048&h=2048', '/products/roasted-nori-sliced-almond-sandwich-crisps', 6, '18078190337805267833191170', '[{"id":"18078190337805267833191170","sku":"P3-05R"},{"id":"18078199564362058359861170","sku":"P3-05R-2"},{"id":"18078199564362058359981170","sku":"P3-05R-4"},{"id":"18078199564362058360101170","sku":"P3-05R-1"},{"id":"18078199564362058360221170","sku":"P3-05R-3"},{"id":"18078199564362058360321170","sku":"P3-05R-5"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P3-04 · Freeze-Dried Whole Strawberries & Crisp Jujubes
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337797550313601170', 'freeze-dried-whole-strawberries-crisp-jujubes', 'Freeze-Dried Whole Strawberries & Crisp Jujubes', 'NORMAL', '["pool-p3-snacks","freeze-dried-fruit","0g-sugar","single-ingredient","desk-snack","bundle-ready"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-9.jpg?w=2048&h=2048', '/products/freeze-dried-whole-strawberries-crisp-jujubes', 3, '18078190337797550313611170', '[{"id":"18078190337797550313611170","sku":"P3-04"},{"id":"18078199505555903013091170","sku":"P3-04-1"},{"id":"18078199505555903013191170","sku":"P3-04-2"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P2-08R · Zero-Calorie Clean Natural Sweetener
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337773894438541170', 'zero-calorie-clean-sweetener-pouch', 'Zero-Calorie Clean Natural Sweetener', 'NORMAL', '["pool-p1-drinks","pool-p2-breakfast","zero-calorie","0g-sugar","coffee-sweetener","bundle-addon"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-8.jpg?w=2048&h=2048', '/products/zero-calorie-clean-sweetener-pouch', 2, '18078190337774062210711170', '[{"id":"18078190337774062210711170","sku":"P2-08R"},{"id":"18078199427518528281711170","sku":"P2-08R-1"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P2-07 · 5-Minute High-Fibre Chia Seed Pudding Mix
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337764163653031170', '5-minute-chia-seed-pudding-mix-pandan-cacao', '5-Minute High-Fibre Chia Seed Pudding Mix', 'NORMAL', '["pool-p2-breakfast","chia-pudding","grain-free","high-fiber","pandan-coconut","dark-cacao","bundle-ready"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-7.jpg?w=2048&h=2048', '/products/5-minute-chia-seed-pudding-mix-pandan-cacao', 1, '18078190337764163653041170', '[{"id":"18078190337764163653041170","sku":"P2-07"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P2-05 · No-Added-Sugar Chia Seed Instant Oats (7 Packs)
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337748225297411170', 'no-added-sugar-chia-seed-instant-oats-7pk', 'No-Added-Sugar Chia Seed Instant Oats (7 Packs)', 'NORMAL', '["pool-p2-breakfast","chia-oats","0g-sugar","high-fiber","instant-breakfast","single-serve","bundle-ready"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-6.jpg?w=2048&h=2048', '/products/no-added-sugar-chia-seed-instant-oats-7pk', 1, '18078190337748393069581170', '[{"id":"18078190337748393069581170","sku":"P2-05"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P2-04R · Savory Shiitake, Truffle & Wakame Instant Oats
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337740004461341170', 'savory-shiitake-truffle-wakame-instant-oats', 'Savory Shiitake, Truffle & Wakame Instant Oats', 'NORMAL', '["pool-p2-breakfast","savory-oats","plant-based","0g-sugar","high-fiber","instant-breakfast","bundle-ready"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-5.jpg?w=2048&h=2048', '/products/savory-shiitake-truffle-wakame-instant-oats', 2, '18078190337740004461351170', '[{"id":"18078190337740004461351170","sku":"P2-04R"},{"id":"18078199336991019524251170","sku":"P2-04R-1"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P1-09 · Chamomile, Aged Peel & Buckwheat Evening Tisane
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337723395017181170', 'chamomile-aged-peel-buckwheat-evening-tisane', 'Chamomile, Aged Peel & Buckwheat Evening Tisane', 'NORMAL', '["pool-p1-drinks","herbal-tea","caffeine-free","evening-ritual","chamomile","buckwheat","bundle-ready"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-4.jpg?w=2048&h=2048', '/products/chamomile-aged-peel-buckwheat-evening-tisane', 1, '18078190337723395017191170', '[{"id":"18078190337723395017191170","sku":"P1-09"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P1-08 · Zero-Sugar Coconut & Osmanthus Latte Concentrates
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337714838636801170', 'zero-sugar-coconut-osmanthus-latte-concentrates', 'Zero-Sugar Coconut & Osmanthus Latte Concentrates', 'NORMAL', '["pool-p1-drinks","latte-concentrate","0g-sugar","coconut","osmanthus","bundle-addon"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-3.jpg?w=2048&h=2048', '/products/zero-sugar-coconut-osmanthus-latte-concentrates', 1, '18078190337715006408971170', '[{"id":"18078190337715006408971170","sku":"P1-08"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P1-07 · Freeze-Dried Whole-Leaf Cold-Brew Tea Pods
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337705611167791170', 'freeze-dried-cold-brew-tea-pods-jasmine-oolong', 'Freeze-Dried Whole-Leaf Cold-Brew Tea Pods', 'NORMAL', '["pool-p1-drinks","cold-brew-tea","freeze-dried","0g-sugar","jasmine-tea","oolong-tea","bundle-ready"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-2.jpg?w=2048&h=2048', '/products/freeze-dried-cold-brew-tea-pods-jasmine-oolong', 1, '18078190337705778939961170', '[{"id":"18078190337705778939961170","sku":"P1-07"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P1-06 · Whisk-Free Cold-Soluble Matcha & Hojicha Duo
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337697893648221170', 'cold-soluble-matcha-hojicha-sticks-duo', 'Whisk-Free Cold-Soluble Matcha & Hojicha Duo', 'NORMAL', '["pool-p1-drinks","matcha","hojicha","0g-sugar","cold-soluble","whisk-free","bundle-ready"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-1.jpg?w=2048&h=2048', '/products/cold-soluble-matcha-hojicha-sticks-duo', 1, '18078190337697893648231170', '[{"id":"18078190337697893648231170","sku":"P1-06"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P1-05R · Roasted Black Sesame & Hojicha Latte Sticks
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337687995090551170', 'low-caffeine-black-sesame-hojicha-latte-sticks', 'Roasted Black Sesame & Hojicha Latte Sticks', 'NORMAL', '["pool-p1-drinks","low-caffeine","hojicha","black-sesame","plant-based","latte-mix","bundle-ready"]', 'https://img.myshopline.com/image/store/1781249818214/01-main-0.jpg?w=2048&h=2048', '/products/low-caffeine-black-sesame-hojicha-latte-sticks', 1, '18078190337688162862721170', '[{"id":"18078190337688162862721170","sku":"P1-05R"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- P1-04 · 3-Second Freeze-Dried Cold Brew Coffee Pods
INSERT INTO catalog_products (product_id, handle, title, product_type, tags_json, image, url, variants_count, default_variant_id, variants_json, mode, air_only)
VALUES ('16078190337663332582741170', 'freeze-dried-cold-brew-coffee-pods-15ct', '3-Second Freeze-Dried Cold Brew Coffee Pods', 'NORMAL', '["pool-p1-drinks","cold-brew","freeze-dried","0g-sugar","iced-coffee","instant-craft","bundle-ready"]', 'https://img.myshopline.com/image/store/1781249818214/01-main.jpg?w=2048&h=2048', '/products/freeze-dried-cold-brew-coffee-pods-15ct', 1, '18078190337665178076511170', '[{"id":"18078190337665178076511170","sku":"P1-04"}]', 'regular', 0)
ON CONFLICT(product_id) DO UPDATE SET
  handle=excluded.handle, title=excluded.title, product_type=excluded.product_type,
  tags_json=excluded.tags_json, image=excluded.image, url=excluded.url, variants_count=excluded.variants_count,
  default_variant_id=excluded.default_variant_id, variants_json=excluded.variants_json, mode='regular', air_only=0;

-- 2) Read-only verification: expect exactly 23 rows, all regular and not air-only.
SELECT product_id, title, mode, air_only, variants_count FROM catalog_products WHERE product_id IN ('16078190337932942440441170', '16078190337925728237341170', '16078190337894690386861170', '16078190337885966234211170', '16078190337878584258841170', '16078190337857780520671170', '16078190337850230773211170', '16078190337835299050681170', '16078190337827917075401170', '16078190337820199555841170', '16078190337813320897061170', '16078190337805267833181170', '16078190337797550313601170', '16078190337773894438541170', '16078190337764163653031170', '16078190337748225297411170', '16078190337740004461341170', '16078190337723395017181170', '16078190337714838636801170', '16078190337705611167791170', '16078190337697893648221170', '16078190337687995090551170', '16078190337663332582741170') ORDER BY product_id;

-- 3) Aggregate check: expect total_rows=23, regular_rows=23, air_only_rows=0.
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN mode='regular' THEN 1 ELSE 0 END) AS regular_rows,
       SUM(CASE WHEN air_only=1 THEN 1 ELSE 0 END) AS air_only_rows
FROM catalog_products WHERE product_id IN ('16078190337932942440441170', '16078190337925728237341170', '16078190337894690386861170', '16078190337885966234211170', '16078190337878584258841170', '16078190337857780520671170', '16078190337850230773211170', '16078190337835299050681170', '16078190337827917075401170', '16078190337820199555841170', '16078190337813320897061170', '16078190337805267833181170', '16078190337797550313601170', '16078190337773894438541170', '16078190337764163653031170', '16078190337748225297411170', '16078190337740004461341170', '16078190337723395017181170', '16078190337714838636801170', '16078190337705611167791170', '16078190337697893648221170', '16078190337687995090551170', '16078190337663332582741170');
