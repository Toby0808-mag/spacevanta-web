/**
 * SpaceVanta Routine Fusion Draft Bus & Market/Catalog Contract (sv_routine_fusion_v01 · L5@v02 + PATCH-v02.1)
 * - localStorage key: sv_routine_draft_v1 (Hub -> Scene -> Bundle 100% lossless)
 * - Strict URL /{market}/ resolution (NEVER sniffs Accept-Language)
 * - /en-ca/ auto-isolates Pool 1-3 edible pools & food-only Scenes
 * - Synced with SpaceVanta.catalog (CatalogFeedAdapter L-B DEFERRED 45-SKU SV-SPEC-04-v2.1 + dynamic blind-plug SKUs)
 * - Warm-season thermal gate (May-Sep or ?sv_test_season=warm): auto-maps P3-03 -> P3-06
 * - Empty Shopline handle safe preview mode: keeps 3D, nutrition & compliance drawers active; flags checkoutReady
 * - Dietary conflict analyzer + same-pool swap recommendations (4 pills incl. 100% Plant-Based)
 * - Read-only G-0 lookup: llmCallsCount === 0 permanently; zero hardcoded prices/currencies; zero innerHTML
 */
(function (global) {
  'use strict';

  if (global.SVRoutineDraft && global.SVRoutineDraft.version === 2) return;

  var STORAGE_KEY = 'sv_routine_draft_v1';
  var CROSS_POOL_LIMIT = 2;
  var MIN_BUNDLE_COUNT = 4;
  var MAX_BAYS = 6;
  var WARM_MONTHS = [5, 6, 7, 8, 9];
  var CA_ISOLATED_POOLS = { pool_1: true, pool_2: true, pool_3: true };

  var POOLS = [
    { id: 'pool_1', code: 'Pool 1', label: 'Specialty Coffee & Botanicals', edible: true },
    { id: 'pool_2', code: 'Pool 2', label: 'High-Fiber Morning & Pantry', edible: true },
    { id: 'pool_3', code: 'Pool 3', label: 'Clean Low-GI Snacks & Bites', edible: true },
    { id: 'pool_4', code: 'Pool 4', label: 'Compact Desk & Ritual Vessels', edible: false },
    { id: 'pool_5', code: 'Pool 5', label: '48h Laser Light-MTO Anchors', edible: false, laser48h: true }
  ];

  // SV-SPEC-04-v2.1 45-SKU baseline (hydrated live by SpaceVanta.catalog / catalog-bundle-seed.v1.json)
  var BASELINE_CATALOG = [
    /* Pool 1 (9 SKUs) */
    { id: 'p1-01', skuId: 'P1-01', pool: 'pool_1', title: 'Ambient Espresso Concentrate Strips (SV English Sleeve)', maker: 'Baoshan Roastery', lab: 'CNAS-2026-P101', renderTier: 'hero_3d', formFactor: 'stick_box', glbKey: 'sv-model/product/p1-01/SV_MPROTO_P1_01_lod2.glb', diet: ['nut-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'ambient-espresso-concentrate-strips', variantId: 'p1-01', checkoutReady: true },
    { id: 'p1-02', skuId: 'P1-02', pool: 'pool_1', title: 'Tangerine Peel Dark-Roast Drip Coffee (10-Pack)', maker: 'Xinhui & Yunnan Roastery', lab: 'CNAS-2026-P102', renderTier: 'hero_3d', formFactor: 'pouch', glbKey: 'sv-model/product/p1-02/SV_MPROTO_P1_02_lod2.glb', diet: ['nut-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'tangerine-peel-dark-roast-drip-coffee', variantId: 'p1-02', checkoutReady: true },
    { id: 'p1-03', skuId: 'P1-03', pool: 'pool_1', title: 'Organic Peru & Ethiopia Single-Origin Whole Beans', maker: 'Yunnan Micro-Lot Mill', lab: 'CNAS-2026-P103', renderTier: 'auto_mproto', formFactor: 'pouch', glbKey: null, diet: ['nut-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'organic-single-origin-whole-beans', variantId: 'p1-03', checkoutReady: true },
    { id: 'p1-04', skuId: 'P1-04', pool: 'pool_1', title: 'Freeze-Dried Cold-Brew Coffee Aluminum Canister', maker: 'Baoshan Roastery', lab: 'PONY-2026-P104', renderTier: 'auto_mproto', formFactor: 'tin_jar', glbKey: null, diet: ['nut-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'freeze-dried-cold-brew-canister', variantId: 'p1-04', checkoutReady: true },
    { id: 'p1-05r', skuId: 'P1-05R', pool: 'pool_1', title: 'Pure Grain Black Sesame & Hojicha Caffeine-Free Latte', maker: 'Suzhou Botanical Mill', lab: 'CNAS-2026-P105R', renderTier: 'hero_3d', formFactor: 'stick_box', glbKey: 'sv-model/product/p1-05r/SV_MPROTO_P1_05R_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'pure-grain-black-sesame-hojicha-latte', variantId: 'p1-05r', checkoutReady: true },
    { id: 'p1-06', skuId: 'P1-06', pool: 'pool_1', title: '0g-Sugar Cold-Brew Uji Matcha & Hojicha Powder Sachet', maker: 'Zhejiang Tea Atelier', lab: 'PONY-2026-P106', renderTier: 'hero_3d', formFactor: 'pouch', glbKey: 'sv-model/product/p1-06/SV_MPROTO_P1_06_lod2.glb', diet: ['nut-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'cold-brew-uji-matcha-sachet', variantId: 'p1-06', checkoutReady: true },
    { id: 'p1-07', skuId: 'P1-07', pool: 'pool_1', title: 'Freeze-Dried Cold-Steep Oolong Tea Crystal Cups', maker: 'Fujian Leaf Guild', lab: 'CNAS-2026-P107', renderTier: 'auto_mproto', formFactor: 'tin_jar', glbKey: null, diet: ['nut-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'cold-steep-oolong-crystal-cups', variantId: 'p1-07', checkoutReady: true },
    { id: 'p1-08', skuId: 'P1-08', pool: 'pool_1', title: '0g-Sugar Coconut & Osmanthus Concentrate Strips', maker: 'Hangzhou Botanical Co.', lab: 'PONY-2026-P108', renderTier: 'hero_3d', formFactor: 'stick_box', glbKey: 'sv-model/product/p1-08/SV_MPROTO_P1_08_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'coconut-osmanthus-concentrate-strips', variantId: 'p1-08', checkoutReady: true },
    { id: 'p1-09', skuId: 'P1-09', pool: 'pool_1', title: 'Chamomile, Tangerine Peel & Buckwheat Herbal Infusion', maker: 'Hangzhou Botanical Co.', lab: 'CNAS-2026-P109', renderTier: 'auto_mproto', formFactor: 'pouch', glbKey: null, diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'chamomile-buckwheat-herbal-infusion', variantId: 'p1-09', checkoutReady: true },
    /* Pool 2 (9 SKUs) */
    { id: 'p2-01', skuId: 'P2-01', pool: 'pool_2', title: 'High-Fiber Oat Bran Single-Serve Pouches (10x40g)', maker: 'Suzhou Grain Studio', lab: 'CNAS-2026-P201', renderTier: 'hero_3d', formFactor: 'pouch', glbKey: 'sv-model/product/p2-01/SV_MPROTO_P2_01_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'high-fiber-oat-bran-pouches', variantId: 'p2-01', checkoutReady: true },
    { id: 'p2-02', skuId: 'P2-02', pool: 'pool_2', title: 'Oat & Soy Milk Instant Powder (15-Stick Warm-Paper Pack)', maker: 'Suzhou Grain Studio', lab: 'PONY-2026-P202', renderTier: 'hero_3d', formFactor: 'stick_box', glbKey: 'sv-model/product/p2-02/SV_MPROTO_P2_02_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'oat-soy-milk-instant-powder', variantId: 'p2-02', checkoutReady: true },
    { id: 'p2-03', skuId: 'P2-03', pool: 'pool_2', title: 'Organic Golden Flaxseed Meal Pouch', maker: 'Chengdu Cereal Mill', lab: 'CNAS-2026-P203', renderTier: 'auto_mproto', formFactor: 'pouch', glbKey: null, diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'organic-golden-flaxseed-meal', variantId: 'p2-03', checkoutReady: true },
    { id: 'p2-04r', skuId: 'P2-04R', pool: 'pool_2', title: 'Vegan Mushroom & Kombu Savory Oat Bowl Set', maker: 'Lishui Forest Pantry', lab: 'CNAS-2026-P204R', renderTier: 'hero_3d', formFactor: 'craft_box', glbKey: 'sv-model/product/p2-04r/SV_MPROTO_P2_04R_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'vegan-mushroom-kombu-savory-oat-bowl', variantId: 'p2-04r', checkoutReady: true },
    { id: 'p2-05', skuId: 'P2-05', pool: 'pool_2', title: 'Black Sesame & Matcha Chia Overnight Oat Sachets', maker: 'Suzhou Grain Studio', lab: 'PONY-2026-P205', renderTier: 'auto_mproto', formFactor: 'pouch', glbKey: null, diet: ['nut-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'black-sesame-matcha-overnight-oats', variantId: 'p2-05', checkoutReady: true },
    { id: 'p2-06', skuId: 'P2-06', pool: 'pool_2', title: '0g-Added-Sugar Pea Protein Cereal Crunch', maker: 'Chengdu Cereal Mill', lab: 'CNAS-2026-P206', renderTier: 'auto_mproto', formFactor: 'pouch', glbKey: null, diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'pea-protein-cereal-crunch', variantId: 'p2-06', checkoutReady: true },
    { id: 'p2-07', skuId: 'P2-07', pool: 'pool_2', title: 'No-Cook Chia Seed Pudding Base Mix', maker: 'Suzhou Grain Studio', lab: 'PONY-2026-P207', renderTier: 'auto_mproto', formFactor: 'pouch', glbKey: null, diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'no-cook-chia-pudding-mix', variantId: 'p2-07', checkoutReady: true },
    { id: 'p2-08r', skuId: 'P2-08R', pool: 'pool_2', title: 'Organic Low-GI Coconut Sugar Light Pouch (200g)', maker: 'Hainan Organic Mill', lab: 'CNAS-2026-P208R', renderTier: 'hero_3d', formFactor: 'pouch', glbKey: 'sv-model/product/p2-08r/SV_MPROTO_P2_08R_lod2.glb', diet: ['nut-free', 'caffeine-free', 'plant-based'], shoplineHandle: 'organic-low-gi-coconut-sugar', variantId: 'p2-08r', checkoutReady: true },
    { id: 'p2-09', skuId: 'P2-09', pool: 'pool_2', title: 'Black Sesame & Flaxseed Oil Light Tin (255ml)', maker: 'Suzhou Grain Studio', lab: 'PONY-2026-P209', renderTier: 'hero_3d', formFactor: 'tin_jar', glbKey: 'sv-model/product/p2-09/SV_MPROTO_P2_09_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'black-sesame-flaxseed-oil-tin', variantId: 'p2-09', checkoutReady: true },
    /* Pool 3 (9 SKUs) */
    { id: 'p3-01', skuId: 'P3-01', pool: 'pool_3', title: 'Low-GI Matcha Nut Crisps (Pool 3 Self-Pick / Tasting)', maker: 'Hangzhou Nut Workshop', lab: 'CNAS-2026-P301', renderTier: 'hero_3d', formFactor: 'pouch', glbKey: 'sv-model/product/p3-01/SV_MPROTO_P3_01_lod2.glb', diet: ['zero-added-sugar', 'plant-based'], shoplineHandle: 'low-gi-matcha-nut-crisps', variantId: 'p3-01', checkoutReady: true },
    { id: 'p3-02', skuId: 'P3-02', pool: 'pool_3', title: 'Mixed Fruit & Oat Granola Crunch Pouches', maker: 'Suzhou Grain Studio', lab: 'PONY-2026-P302', renderTier: 'hero_3d', formFactor: 'pouch', glbKey: 'sv-model/product/p3-02/SV_MPROTO_P3_02_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'mixed-fruit-oat-granola-crunch', variantId: 'p3-02', checkoutReady: true },
    { id: 'p3-03', skuId: 'P3-03', pool: 'pool_3', title: 'Pure Cocoa-Butter Dark Cacao Nut Bites (Oct-Apr Cool Season)', maker: 'Shanghai Cacao Lab', lab: 'CNAS-2026-P303', renderTier: 'hero_3d', formFactor: 'tin_jar', glbKey: 'sv-model/product/p3-03/SV_MPROTO_P3_03_lod2.glb', diet: ['zero-added-sugar', 'plant-based'], seasonSwap: { warmMonths: [5, 6, 7, 8, 9], replaceWithSku: 'P3-06', replaceWithId: 'p3-06' }, shoplineHandle: 'dark-cacao-nut-bites', variantId: 'p3-03', checkoutReady: true },
    { id: 'p3-04', skuId: 'P3-04', pool: 'pool_3', title: '100% Single-Origin Freeze-Dried Fruit Crisps', maker: 'Yantai Fruit Lab', lab: 'PONY-2026-P304', renderTier: 'auto_mproto', formFactor: 'pouch', glbKey: null, diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'freeze-dried-fruit-crisps', variantId: 'p3-04', checkoutReady: true },
    { id: 'p3-05', skuId: 'P3-05', pool: 'pool_3', title: 'Vegan Seaweed & Nut Crisp Sandwiches', maker: 'Ningbo Coastal Kitchen', lab: 'CNAS-2026-P305', renderTier: 'hero_3d', formFactor: 'flat_case', glbKey: 'sv-model/product/p3-05/SV_MPROTO_P3_05_lod2.glb', diet: ['caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'vegan-seaweed-nut-crisp-sandwiches', variantId: 'p3-05', checkoutReady: true },
    { id: 'p3-06', skuId: 'P3-06', pool: 'pool_3', title: 'Slow-Roasted Spiced Nuts / Cashews (May-Sep Summer Guard)', maker: 'Hangzhou Nut Workshop', lab: 'PONY-2026-P306', renderTier: 'hero_3d', formFactor: 'pouch', glbKey: 'sv-model/product/p3-06/SV_MPROTO_P3_06_lod2.glb', diet: ['caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'slow-roasted-spiced-cashews', variantId: 'p3-06', checkoutReady: true },
    { id: 'p3-07', skuId: 'P3-07', pool: 'pool_3', title: 'Zero-Added-Sugar Black Sesame Energy Balls (200g)', maker: 'Suzhou Grain Studio', lab: 'CNAS-2026-P307', renderTier: 'auto_mproto', formFactor: 'pouch', glbKey: null, diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'black-sesame-energy-balls', variantId: 'p3-07', checkoutReady: true },
    { id: 'p3-08', skuId: 'P3-08', pool: 'pool_3', title: 'Baked Edamame & Chickpea Protein Crunch', maker: 'Chengdu Cereal Mill', lab: 'PONY-2026-P308', renderTier: 'hero_3d', formFactor: 'pouch', glbKey: 'sv-model/product/p3-08/SV_MPROTO_P3_08_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'baked-edamame-chickpea-crunch', variantId: 'p3-08', checkoutReady: true },
    { id: 'p3-09r', skuId: 'P3-09R', pool: 'pool_3', title: 'Chia & Sea-Salt Quinoa Vegan Crisp Crackers', maker: 'Chengdu Cereal Mill', lab: 'CNAS-2026-P309R', renderTier: 'hero_3d', formFactor: 'flat_case', glbKey: 'sv-model/product/p3-09r/SV_MPROTO_P3_09R_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'chia-quinoa-vegan-crackers', variantId: 'p3-09r', checkoutReady: true },
    /* Pool 4 (9 SKUs — Non-edible vessels & tools, open in /en-ca/) */
    { id: 'p4-01', skuId: 'P4-01', pool: 'pool_4', title: 'Artisan Oil-Painting Insulated Travel Tumbler (Hero Lead)', maker: 'Yongkang Metal Lab', lab: 'ISO17025-2026-P401', renderTier: 'hero_3d', formFactor: 'tin_jar', glbKey: 'sv-model/product/p4-01/SV_MPROTO_P4_01_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'artisan-oil-painting-travel-tumbler', variantId: 'p4-01', checkoutReady: true },
    { id: 'p4-02', skuId: 'P4-02', pool: 'pool_4', title: 'Ceramic-Burr Compact Manual Grinder (SV Micro-Engraved)', maker: 'Dongguan Precision Works', lab: 'ISO17025-2026-P402', renderTier: 'hero_3d', formFactor: 'tin_jar', glbKey: 'sv-model/product/p4-02/SV_MPROTO_P4_02_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'ceramic-burr-manual-grinder', variantId: 'p4-02', checkoutReady: true },
    { id: 'p4-03', skuId: 'P4-03', pool: 'pool_4', title: 'Precision Stainless Kitchen & Herb Shears', maker: 'Yangjiang Steel Atelier', lab: 'ISO17025-2026-P403', renderTier: 'auto_mproto', formFactor: 'flat_case', glbKey: null, diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'precision-stainless-herb-shears', variantId: 'p4-03', checkoutReady: true },
    { id: 'p4-04', skuId: 'P4-04', pool: 'pool_4', title: 'Mini Pour-Over Digital Coffee Scale & Timer (AAA)', maker: 'Dongguan Precision Works', lab: 'ISO17025-2026-P404', renderTier: 'hero_3d', formFactor: 'flat_case', glbKey: 'sv-model/product/p4-04/SV_MPROTO_P4_04_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'mini-pour-over-coffee-scale', variantId: 'p4-04', checkoutReady: true },
    { id: 'p4-05', skuId: 'P4-05', pool: 'pool_4', title: 'Borosilicate Non-Drip Steel-Spout Syrup Bottle', maker: 'Hebei Glass Studio', lab: 'ISO17025-2026-P405', renderTier: 'hero_3d', formFactor: 'tin_jar', glbKey: 'sv-model/product/p4-05/SV_MPROTO_P4_05_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'borosilicate-syrup-bottle', variantId: 'p4-05', checkoutReady: true },
    { id: 'p4-06', skuId: 'P4-06', pool: 'pool_4', title: '30cm Ultra-Slim Bamboo Coffee Bar Rack', maker: 'Anji Craft Guild', lab: 'ISO17025-2026-P406', renderTier: 'hero_3d', formFactor: 'craft_box', glbKey: 'sv-model/product/p4-06/SV_MPROTO_P4_06_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: '30cm-slim-bamboo-coffee-rack', variantId: 'p4-06', checkoutReady: true },
    { id: 'p4-07', skuId: 'P4-07', pool: 'pool_4', title: 'Tritan Dry/Wet Dual-Chamber Shaker Tumbler', maker: 'Yongkang Metal Lab', lab: 'ISO17025-2026-P407', renderTier: 'hero_3d', formFactor: 'tin_jar', glbKey: 'sv-model/product/p4-07/SV_MPROTO_P4_07_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'tritan-dual-chamber-shaker', variantId: 'p4-07', checkoutReady: true },
    { id: 'p4-08', skuId: 'P4-08', pool: 'pool_4', title: 'Double-Wall Insulated Iced Glass Cup', maker: 'Hebei Glass Studio', lab: 'ISO17025-2026-P408', renderTier: 'hero_3d', formFactor: 'tin_jar', glbKey: 'sv-model/product/p4-08/SV_MPROTO_P4_08_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'double-wall-iced-glass-cup', variantId: 'p4-08', checkoutReady: true },
    { id: 'p4-09', skuId: 'P4-09', pool: 'pool_4', title: 'Minimalist Bamboo Desk Cable & Tea Organizer Box', maker: 'Anji Craft Guild', lab: 'ISO17025-2026-P409', renderTier: 'auto_mproto', formFactor: 'craft_box', glbKey: null, diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], shoplineHandle: 'bamboo-desk-tea-organizer', variantId: 'p4-09', checkoutReady: true },
    /* Pool 5 (9 SKUs — 48h Laser Light-MTO Anchors, open in /en-ca/) */
    { id: 'p5-01', skuId: 'P5-01', pool: 'pool_5', title: '48h Laser-Engraved 40-Step Manual Coffee Grinder', maker: 'Dongguan Laser Bay', lab: 'ISO17025-2026-P501', renderTier: 'hero_3d', formFactor: 'tin_jar', glbKey: 'sv-model/product/p5-01/SV_MPROTO_P5_01_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], laser48h: true, shoplineHandle: '48h-laser-manual-coffee-grinder', variantId: 'p5-01', checkoutReady: true },
    { id: 'p5-02r', skuId: 'P5-02R', pool: 'pool_5', title: '48h Laser-Engraved Pure Cocoa-Butter Dairy-Free Wooden Gift Box', maker: 'Dongguan Laser Bay', lab: 'CNAS-2026-P502R', renderTier: 'hero_3d', formFactor: 'flat_case', glbKey: 'sv-model/product/p5-02r/SV_MPROTO_P5_02R_lod2.glb', diet: ['nut-free', 'zero-added-sugar', 'plant-based'], laser48h: true, shoplineHandle: '48h-laser-dairy-free-cacao-wood-box', variantId: 'p5-02r', checkoutReady: true },
    { id: 'p5-03r', skuId: 'P5-03R', pool: 'pool_5', title: 'USB-C Plug-In Warm White-Noise Sleep Lamp (Zero Battery)', maker: 'Dongguan Laser Bay', lab: 'ISO17025-2026-P503R', renderTier: 'hero_3d', formFactor: 'tin_jar', glbKey: 'sv-model/product/p5-03r/SV_MPROTO_P5_03R_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], laser48h: true, shoplineHandle: 'usbc-warm-white-noise-lamp', variantId: 'p5-03r', checkoutReady: true },
    { id: 'p5-04', skuId: 'P5-04', pool: 'pool_5', title: '48h Laser-Engraved Zero-Asbestos Diatomite Coaster Set', maker: 'Dongguan Laser Bay', lab: 'ISO17025-2026-P504', renderTier: 'hero_3d', formFactor: 'flat_case', glbKey: 'sv-model/product/p5-04/SV_MPROTO_P5_04_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], laser48h: true, shoplineHandle: '48h-laser-diatomite-coaster-set', variantId: 'p5-04', checkoutReady: true },
    { id: 'p5-05', skuId: 'P5-05', pool: 'pool_5', title: '48h Laser-Monogrammed Ceramic-Lined Insulated Tumbler', maker: 'Dongguan Laser Bay', lab: 'ISO17025-2026-P505', renderTier: 'hero_3d', formFactor: 'tin_jar', glbKey: 'sv-model/product/p5-05/SV_MPROTO_P5_05_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], laser48h: true, shoplineHandle: '48h-laser-ceramic-lined-tumbler', variantId: 'p5-05', checkoutReady: true },
    { id: 'p5-06', skuId: 'P5-06', pool: 'pool_5', title: '48h Micro-Batch Fresh-Roasted Specialty Coffee Beans', maker: 'Dongguan Laser Bay', lab: 'CNAS-2026-P506', renderTier: 'auto_mproto', formFactor: 'pouch', glbKey: null, diet: ['nut-free', 'zero-added-sugar', 'plant-based'], laser48h: true, shoplineHandle: '48h-micro-batch-specialty-beans', variantId: 'p5-06', checkoutReady: true },
    { id: 'p5-07', skuId: 'P5-07', pool: 'pool_5', title: 'PFAS-Free Cut-to-Measure Linen Coffee Bar Mat', maker: 'Dongguan Laser Bay', lab: 'ISO17025-2026-P507', renderTier: 'auto_mproto', formFactor: 'flat_case', glbKey: null, diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], laser48h: true, shoplineHandle: 'cut-to-measure-linen-bar-mat', variantId: 'p5-07', checkoutReady: true },
    { id: 'p5-08', skuId: 'P5-08', pool: 'pool_5', title: '48h Laser-Engraved Dehua Kiln Matcha Bowl & Chasen Set', maker: 'Dongguan Laser Bay', lab: 'ISO17025-2026-P508', renderTier: 'hero_3d', formFactor: 'craft_box', glbKey: 'sv-model/product/p5-08/SV_MPROTO_P5_08_lod2.glb', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], laser48h: true, shoplineHandle: '48h-laser-dehua-matcha-bowl-set', variantId: 'p5-08', checkoutReady: true },
    { id: 'p5-09', skuId: 'P5-09', pool: 'pool_5', title: '12/16-Inch Modular Wire Shelf Solid Wood Lid Plate', maker: 'Dongguan Laser Bay', lab: 'ISO17025-2026-P509', renderTier: 'auto_mproto', formFactor: 'flat_case', glbKey: null, diet: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'], laser48h: true, shoplineHandle: 'modular-shelf-solid-wood-lid-plate', variantId: 'p5-09', checkoutReady: true }
  ];

  // Lossless migration map for older L5@v01 localStorage drafts
  var LEGACY_ALIAS = {
    'p1-almond-sea': 'p1-01', 'p1-oat-bar': 'p2-01', 'p1-walnut-date': 'p1-02',
    'p1-pumpkin-seed': 'p3-08', 'p1-cashew-pepper': 'p3-06', 'p1-buckwheat-pop': 'p1-05r',
    'p1-chia-wafer': 'p3-09r', 'p1-pecan-cacao': 'p3-03', 'p1-quinoa-bark': 'p3-02',
    'p2-yunnan-drip': 'p1-02', 'p2-uji-matcha': 'p1-06', 'p2-oolong-cold': 'p1-07',
    'p2-barley-roast': 'p1-05r', 'p2-chrys-pear': 'p1-09', 'p2-espresso-cap': 'p1-01',
    'p2-hoji-latte': 'p1-05r', 'p2-cacao-72': 'p3-03', 'p2-ginger-citrus': 'p1-08',
    'p3-seaweed-thins': 'p3-05', 'p3-shiitake-chip': 'p2-04r', 'p3-edamame-salt': 'p3-08',
    'p3-lotus-crisp': 'p3-09r', 'p3-tofu-jerky': 'p3-07', 'p3-chickpea-herb': 'p3-08',
    'p3-konjac-chili': 'p3-04', 'p3-black-bean': 'p3-07', 'p3-bamboo-shoot': 'p3-09r',
    'p4-oil-tumbler': 'p4-01', 'p4-matcha-whisk': 'p5-08', 'p4-glass-carafe': 'p4-05',
    'p4-slate-coaster': 'p5-04', 'p4-ceramic-cup': 'p4-08', 'p4-canister-mini': 'p4-02',
    'p4-dosing-spoon': 'p4-04', 'p4-linen-mat': 'p5-07', 'p4-filter-rack': 'p4-06',
    'p5-anchor-tumbler': 'p5-05', 'p5-anchor-tray': 'p5-09', 'p5-anchor-scoop': 'p5-01',
    'p5-anchor-tag': 'p5-04', 'p5-anchor-tin': 'p5-02r', 'p5-anchor-coaster': 'p5-04',
    'p5-anchor-clip': 'p5-03r', 'p5-anchor-plate': 'p5-09', 'p5-anchor-spoon': 'p5-08'
  };

  var CATALOG = BASELINE_CATALOG.slice();

  var SCENES = [
    {
      id: 'coffee-corner-30cm',
      slug: '30cm-compact-coffee-corner',
      title: '30cm Compact Coffee Corner',
      subtitle: 'Calibrated pour-over vessels, thermal anchor, and zero-clutter morning fuel.',
      edibleOnly: false,
      defaultBays: ['p4-01', 'p4-02', 'p4-04', 'p5-04', 'p1-01', 'p2-01'],
      caBays: ['p4-01', 'p4-02', 'p4-04', 'p5-04', 'p4-06', 'p5-01']
    },
    {
      id: 'morning-box-14d',
      slug: '14-day-zero-decision-morning-box',
      title: '14-Day Zero-Decision Morning Box',
      subtitle: 'Six calibrated morning portions sealed at origin for effortless weekday starts.',
      edibleOnly: true,
      defaultBays: ['p1-01', 'p2-01', 'p2-02', 'p2-04r', 'p3-02', 'p1-05r'],
      caBays: []
    },
    {
      id: 'savory-pantry-set',
      slug: 'savory-high-fiber-pantry-set',
      title: 'Savory High-Fiber Pantry Set',
      subtitle: 'Zero added sugar savory crisps and fiber-forward pantry staples.',
      edibleOnly: true,
      defaultBays: ['p3-05', 'p3-08', 'p3-09r', 'p3-03', 'p3-01', 'p2-04r'],
      caBays: []
    },
    {
      id: 'iced-matcha-ritual',
      slug: 'home-iced-matcha-ritual-gift-set',
      title: 'Home Iced Matcha Ritual Gift Set',
      subtitle: 'Dehua kiln matcha bowl, insulated iced glass, and 48h laser-monogrammed vessel.',
      edibleOnly: false,
      defaultBays: ['p5-08', 'p4-08', 'p4-05', 'p5-05', 'p1-06', 'p5-07'],
      caBays: ['p5-08', 'p4-08', 'p4-05', 'p5-05', 'p4-06', 'p5-07']
    }
  ];

  var catalogById = Object.create(null);
  function rebuildCatalogIndex() {
    catalogById = Object.create(null);
    CATALOG.forEach(function (item) {
      if (!item || !item.id) return;
      catalogById[item.id] = item;
      if (item.skuId) {
        catalogById[item.skuId] = item;
        catalogById[String(item.skuId).toLowerCase()] = item;
      }
    });
  }
  rebuildCatalogIndex();

  var listeners = [];
  var llmCallsCount = 0;
  var workerHydrated = false;
  var workerHydratePromise = null;

  function resolveMarketFromUrl(pathname) {
    var path = String(pathname || (global.location && global.location.pathname) || '/');
    var match = /^\/([a-z]{2}-[a-z]{2})(?=\/|$)/i.exec(path);
    if (!match) return { prefix: '', code: 'hk', isCA: false };
    var seg = match[1].toLowerCase();
    var parts = seg.split('-');
    var code = parts[1] || 'hk';
    return { prefix: '/' + seg, code: code, isCA: code === 'ca' };
  }

  function isWarmSeason(overrideSeason) {
    if (overrideSeason === 'warm') return true;
    if (overrideSeason === 'cool') return false;
    var cat = global.SpaceVanta && global.SpaceVanta.catalog;
    if (cat && typeof cat.resolveSeason === 'function') {
      return cat.resolveSeason() === 'warm';
    }
    try {
      var qs = new URLSearchParams((global.location && global.location.search) || '');
      var qSeason = qs.get('sv_test_season');
      if (qSeason === 'warm') return true;
      if (qSeason === 'cool') return false;
    } catch (_) {}
    return WARM_MONTHS.indexOf(new Date().getMonth() + 1) >= 0;
  }

  function parseKillSwitches() {
    var sources = [
      String((global.location && global.location.search) || '').replace(/^\?/, ''),
      String((global.location && global.location.hash) || '').replace(/^#/, '')
    ];
    var flags = {
      sv_3d: 'on',
      sv_motion: 'on',
      sv_agent: 'on',
      sv_season: 'on',
      sv_kv: 'on',
      gray: '0'
    };
    sources.forEach(function (src) {
      if (!src) return;
      var qIdx = src.indexOf('?');
      var raw = qIdx >= 0 ? src.slice(qIdx + 1) : src;
      raw.split('&').forEach(function (pair) {
        if (!pair) return;
        var kv = pair.split('=');
        var k = decodeURIComponent(kv[0] || '').trim();
        var v = decodeURIComponent(kv[1] || '').trim().toLowerCase();
        if (k in flags && v) flags[k] = v;
      });
    });
    var root = document.documentElement;
    if (root) {
      root.setAttribute('data-sv-3d', flags.sv_3d === 'off' ? 'off' : 'on');
      root.setAttribute('data-sv-motion', flags.sv_motion === 'off' ? 'off' : 'on');
      root.setAttribute('data-sv-agent', flags.sv_agent === 'off' ? 'off' : 'on');
      root.setAttribute('data-sv-season', flags.sv_season === 'off' ? 'off' : 'on');
      root.setAttribute('data-sv-kv', flags.sv_kv === 'off' ? 'off' : 'on');
      root.setAttribute('data-sv-gray', flags.gray === '1' ? '1' : '0');
    }
    return flags;
  }

  function resolveRawId(id) {
    if (!id) return null;
    var key = String(id).trim();
    if (LEGACY_ALIAS[key]) key = LEGACY_ALIAS[key];
    return key;
  }

  function getItem(id, opts) {
    var key = resolveRawId(id);
    if (!key) return null;
    var cat = global.SpaceVanta && global.SpaceVanta.catalog;
    if (cat && typeof cat.getById === 'function') {
      var fromAdapter = cat.getById(key, opts);
      if (fromAdapter) return fromAdapter;
    }
    var item = catalogById[key] || catalogById[key.toUpperCase()] || catalogById[key.toLowerCase()] || null;
    if (!item) return null;
    if (isWarmSeason(opts && opts.season) && item.seasonSwap && (item.seasonSwap.replaceWithId || item.seasonSwap.replaceWithSku)) {
      var swapKey = item.seasonSwap.replaceWithId || item.seasonSwap.replaceWithSku;
      var swapped = catalogById[swapKey] || catalogById[String(swapKey).toLowerCase()];
      if (swapped) {
        return Object.assign({}, swapped, { swappedFromSku: item.skuId || item.id, seasonActive: 'warm' });
      }
    }
    return item;
  }

  function createEmptyDraft(marketCode) {
    return {
      version: 1,
      market: marketCode || resolveMarketFromUrl().code,
      sourceScene: '',
      bays: [null, null, null, null, null, null],
      engravingText: '',
      engravingPlain: false,
      dietary: [],
      crossPoolIds: []
    };
  }

  function sanitizeForMarket(draft, marketInfo) {
    var m = marketInfo || resolveMarketFromUrl();
    var warm = isWarmSeason();
    var next = {
      version: 1,
      market: m.code,
      sourceScene: String(draft.sourceScene || ''),
      bays: Array.isArray(draft.bays) ? draft.bays.slice(0, MAX_BAYS) : [null, null, null, null, null, null],
      engravingText: String(draft.engravingText || '').slice(0, 16),
      engravingPlain: !!draft.engravingPlain,
      dietary: Array.isArray(draft.dietary) ? draft.dietary.slice() : [],
      crossPoolIds: Array.isArray(draft.crossPoolIds) ? draft.crossPoolIds.slice(0, CROSS_POOL_LIMIT) : []
    };
    while (next.bays.length < MAX_BAYS) next.bays.push(null);

    next.bays = next.bays.map(function (rawId) {
      if (!rawId) return null;
      var mapped = resolveRawId(rawId);
      var item = getItem(mapped, { season: warm ? 'warm' : 'cool' });
      if (!item) return null;
      if (m.isCA && CA_ISOLATED_POOLS[item.pool]) return null;
      return item.id;
    });

    next.crossPoolIds = next.crossPoolIds.map(function (rawId) {
      var item = getItem(rawId, { season: warm ? 'warm' : 'cool' });
      if (!item) return null;
      if (m.isCA && CA_ISOLATED_POOLS[item.pool]) return null;
      return item.id;
    }).filter(Boolean).slice(0, CROSS_POOL_LIMIT);

    if (m.isCA) {
      next.dietary = [];
    }
    return next;
  }

  function readDraft() {
    var m = resolveMarketFromUrl();
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.version === 1) {
          return sanitizeForMarket(parsed, m);
        }
      }
    } catch (e) {}
    try {
      var hcsRaw = global.sessionStorage.getItem('sv_hcs_bundle_draft');
      if (hcsRaw) {
        var hcs = JSON.parse(hcsRaw);
        if (hcs && Array.isArray(hcs.bays)) {
          return sanitizeForMarket({
            version: 1,
            market: m.code,
            sourceScene: hcs.source || 'home-core-showcase',
            bays: hcs.bays
          }, m);
        }
      }
    } catch (e) {}
    return createEmptyDraft(m.code);
  }

  var state = readDraft();

  function persist() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function notify(reason) {
    var snapshot = getDraft();
    listeners.forEach(function (fn) {
      try { fn(snapshot, reason); } catch (e) {}
    });
    try {
      global.dispatchEvent(new CustomEvent('sv:routine-draft', {
        detail: { draft: snapshot, reason: reason || 'update' }
      }));
    } catch (e) {}
  }

  function syncFromCatalogAdapter(reason) {
    var cat = global.SpaceVanta && global.SpaceVanta.catalog;
    if (!cat || typeof cat.query !== 'function') return false;
    var allItems = cat.query({ eligible: false, market: 'hk', season: isWarmSeason() ? 'warm' : 'cool' });
    if (!allItems || !allItems.length) return false;
    CATALOG.length = 0;
    allItems.forEach(function (it) { CATALOG.push(it); });
    var visiblePools = cat.getVisiblePools ? cat.getVisiblePools('hk') : [];
    if (visiblePools.length) {
      POOLS.length = 0;
      visiblePools.forEach(function (p) { POOLS.push(p); });
    }
    rebuildCatalogIndex();
    state = sanitizeForMarket(state, resolveMarketFromUrl());
    persist();
    notify(reason || 'catalog-sync');
    return true;
  }

  function getDraft() {
    return {
      version: 1,
      market: state.market,
      sourceScene: state.sourceScene,
      bays: state.bays.slice(),
      engravingText: state.engravingText,
      engravingPlain: state.engravingPlain,
      dietary: state.dietary.slice(),
      crossPoolIds: state.crossPoolIds.slice()
    };
  }

  function updateDraft(patch, reason) {
    var m = resolveMarketFromUrl();
    var merged = Object.assign({}, state, patch || {});
    state = sanitizeForMarket(merged, m);
    persist();
    notify(reason || 'patch');
    return getDraft();
  }

  function seedFromScene(sceneId) {
    var m = resolveMarketFromUrl();
    var sc = SCENES.filter(function (s) { return s.id === sceneId || s.slug === sceneId; })[0];
    if (!sc) return getDraft();
    var bays = m.isCA ? sc.caBays.slice(0, MAX_BAYS) : sc.defaultBays.slice(0, MAX_BAYS);
    while (bays.length < MAX_BAYS) bays.push(null);
    return updateDraft({ sourceScene: sc.id, bays: bays }, 'scene-seed');
  }

  function setBay(index, skuId) {
    if (index < 0 || index >= MAX_BAYS) return getDraft();
    var nextBays = state.bays.slice();
    var item = skuId ? getItem(skuId) : null;
    nextBays[index] = item ? item.id : null;
    return updateDraft({ bays: nextBays }, 'bay-set');
  }

  function addItemToFirstOpenBay(skuId, preferredIndex) {
    var item = getItem(skuId);
    if (!item) return { ok: false, reason: 'unknown_sku' };
    var m = resolveMarketFromUrl();
    if (m.isCA && CA_ISOLATED_POOLS[item.pool]) {
      return { ok: false, reason: 'ca_market_isolated' };
    }
    var idx = -1;
    if (typeof preferredIndex === 'number' && preferredIndex >= 0 && preferredIndex < MAX_BAYS) {
      idx = preferredIndex;
    } else {
      idx = state.bays.indexOf(null);
      if (idx === -1) idx = MAX_BAYS - 1;
    }
    setBay(idx, item.id);
    return { ok: true, bayIndex: idx, item: item };
  }

  function toggleCrossPool(skuId) {
    var item = getItem(skuId);
    if (!item) return { ok: false, reason: 'unknown_sku' };
    var list = state.crossPoolIds.slice();
    var pos = list.indexOf(item.id);
    if (pos >= 0) {
      list.splice(pos, 1);
      updateDraft({ crossPoolIds: list }, 'crosspool-remove');
      return { ok: true, action: 'removed', count: list.length };
    }
    if (list.length >= CROSS_POOL_LIMIT) {
      return { ok: false, reason: 'cross_pool_limit', limit: CROSS_POOL_LIMIT };
    }
    list.push(item.id);
    updateDraft({ crossPoolIds: list }, 'crosspool-add');
    return { ok: true, action: 'added', count: list.length };
  }

  function hasPool5InDraft(draft) {
    var d = draft || state;
    return d.bays.some(function (id) {
      var item = getItem(id);
      return Boolean(item && (item.pool === 'pool_5' || item.laser48h || item.engraveEligible));
    });
  }

  function hasUnmappedCheckoutItems(draft) {
    var d = draft || state;
    return d.bays.some(function (id) {
      if (!id) return false;
      var item = getItem(id);
      return Boolean(item && item.checkoutReady === false);
    });
  }

  function filledCount(draft) {
    var d = draft || state;
    return d.bays.filter(Boolean).length;
  }

  function getBay6PrivilegeState(draft) {
    var mInfo = resolveMarketFromUrl();
    var count = filledCount(draft || state);
    if (count >= 6) {
      return {
        filledCount: count,
        mode: 'T3-B',
        savingPercent: 10,
        badgeText: 'T3-B · 10% Routine Saving Unlocked',
        hintText: mInfo.isCA
          ? 'All 6 non-food bays calibrated — 10% Routine Saving active.'
          : 'All 6 bays calibrated — 10% Routine Saving active plus Privilege Bonus Tasting.'
      };
    }
    if (count >= 4) {
      return {
        filledCount: count,
        mode: 'T3-A',
        savingPercent: 8,
        badgeText: mInfo.isCA ? 'T3-A · Non-Food Vessel Slot Ready' : 'T3-A · Complimentary Privilege Bonus Bay',
        hintText: mInfo.isCA
          ? 'Fill Bay 6 with any non-food vessel to unlock 10% Routine Saving.'
          : 'Bay 6 holds your complimentary Privilege Tasting — fill Bay 6 to unlock 10% Routine Saving.'
      };
    }
    return {
      filledCount: count,
      mode: 'locked',
      savingPercent: count >= 3 ? 5 : 0,
      badgeText: count >= 3 ? 'T1 · 5% Routine Saving Active' : (mInfo.isCA ? 'Select 4+ Vessels for 8% Saving' : 'Select 4+ Bays for Privilege Bonus'),
      hintText: mInfo.isCA
        ? 'Fill 4 non-food bays to unlock 8% Routine Saving; 6 bays unlock 10%.'
        : 'Fill 4 bays to unlock 8% Routine Saving & Privilege Bonus; 6 bays unlock 10%.'
    };
  }

  function getVisiblePools() {
    var m = resolveMarketFromUrl();
    var cat = global.SpaceVanta && global.SpaceVanta.catalog;
    if (cat && typeof cat.getVisiblePools === 'function' && cat.getStats && cat.getStats().totalCount > 0) {
      return cat.getVisiblePools(m.code);
    }
    return POOLS.filter(function (p) { return !(m.isCA && p.edible); });
  }

  function getCatalogItems(opts) {
    var o = opts || {};
    var m = resolveMarketFromUrl();
    var warm = isWarmSeason(o.season);
    var cat = global.SpaceVanta && global.SpaceVanta.catalog;
    if (cat && typeof cat.query === 'function' && cat.getStats && cat.getStats().totalCount > 0) {
      return cat.query({
        eligible: o.eligible !== false,
        market: o.market || m.code,
        season: warm ? 'warm' : 'cool',
        pool: o.pool || '',
        dietary: o.dietary || []
      });
    }
    var seen = Object.create(null);
    var caEdiblePool5 = { 'P5-02R': true, 'P5-06': true };
    return CATALOG.map(function (raw) {
      return getItem(raw.id, { season: warm ? 'warm' : 'cool' });
    }).filter(function (item) {
      if (!item || seen[item.id]) return false;
      var itemEdible = typeof item.edible === 'boolean'
        ? item.edible
        : Boolean(CA_ISOLATED_POOLS[item.pool] || caEdiblePool5[String(item.skuId || '').toUpperCase()]);
      if (m.isCA && (itemEdible || (item.pool !== 'pool_4' && item.pool !== 'pool_5'))) return false;
      if (o.pool && item.pool !== o.pool) return false;
      if (Array.isArray(o.dietary) && o.dietary.length) {
        var tags = item.dietTags || item.diet || [];
        var ok = o.dietary.every(function (t) { return tags.indexOf(t) >= 0; });
        if (!ok) return false;
      }
      seen[item.id] = true;
      return true;
    });
  }

  function getDietaryConflicts(draft) {
    var d = draft || state;
    var active = Array.isArray(d.dietary) ? d.dietary.filter(Boolean) : [];
    if (!active.length) return [];
    var m = resolveMarketFromUrl();
    if (m.isCA) return [];
    var conflicts = [];
    d.bays.forEach(function (id, idx) {
      if (!id) return;
      var item = getItem(id);
      if (!item) return;
      var tags = item.dietTags || item.diet || [];
      var missing = active.filter(function (tag) { return tags.indexOf(tag) === -1; });
      if (missing.length) {
        var swapCandidates = getCatalogItems({ pool: item.pool, dietary: active }).filter(function (c) {
          return c.id !== item.id;
        });
        conflicts.push({
          bayIndex: idx,
          item: item,
          missingTags: missing,
          suggestedSwap: swapCandidates[0] || null
        });
      }
    });
    return conflicts;
  }

  function applyDietarySwap(bayIndex, targetSkuId) {
    var target = getItem(targetSkuId);
    if (!target) return { ok: false, reason: 'unknown_swap' };
    setBay(bayIndex, target.id);
    return { ok: true, bayIndex: bayIndex, item: target };
  }

  function registerDynamicItems(list) {
    var cat = global.SpaceVanta && global.SpaceVanta.catalog;
    if (cat && typeof cat.registerDynamicItems === 'function') {
      var added = cat.registerDynamicItems(list);
      syncFromCatalogAdapter('dynamic-sku-registered');
      return added;
    }
    if (!Array.isArray(list)) return [];
    var appended = [];
    list.forEach(function (raw) {
      if (!raw || (!raw.id && !raw.skuId)) return;
      var id = String(raw.id || raw.skuId).toLowerCase();
      var item = Object.assign({
        id: id,
        skuId: String(raw.skuId || id).toUpperCase(),
        pool: raw.pool || 'pool_1',
        title: raw.title || id,
        maker: raw.maker || 'SpaceVanta Dynamic Partner',
        lab: raw.labReportRef || raw.lab || 'CNAS-DYNAMIC-VERIFIED',
        renderTier: raw.glbKey || raw.glbUrl ? (raw.renderTier || 'hero_3d') : 'auto_mproto',
        formFactor: raw.formFactor || 'pouch',
        textureThumbUrl: raw.textureThumbUrl || raw.image || null,
        diet: Array.isArray(raw.dietTags || raw.diet) ? (raw.dietTags || raw.diet) : ['zero-added-sugar', 'plant-based'],
        dietTags: Array.isArray(raw.dietTags || raw.diet) ? (raw.dietTags || raw.diet) : ['zero-added-sugar', 'plant-based'],
        checkoutReady: raw.checkoutReady !== false && Boolean(raw.shoplineHandle || raw.variantId),
        shoplineHandle: raw.shoplineHandle || null,
        variantId: raw.variantId || null,
        isDynamic: true
      }, raw);
      CATALOG = CATALOG.filter(function (c) { return c.id !== item.id; });
      CATALOG.push(item);
      appended.push(item);
    });
    rebuildCatalogIndex();
    notify('dynamic-sku-registered');
    return appended;
  }

  function getVisibleScenes() {
    var m = resolveMarketFromUrl();
    return SCENES.filter(function (s) { return !(m.isCA && s.edibleOnly); });
  }

  function buildBatchPayload() {
    var items = [];
    var hasP5 = hasPool5InDraft(state);
    state.bays.forEach(function (id, idx) {
      var item = getItem(id);
      if (!item) return;
      var props = { _sv_bay: 'bay_' + (idx + 1) };
      if (state.sourceScene) props._sv_scene = state.sourceScene;
      if (item.pool === 'pool_5' || item.laser48h || item.engraveEligible) {
        props._sv_engraving = state.engravingPlain ? 'PLAIN' : (state.engravingText || 'PLAIN');
        props._sv_ship_mode = 'Ship Together · One DDP Parcel';
      } else if (hasP5) {
        props._sv_ship_mode = 'Ship Together · One DDP Parcel';
      }
      items.push({
        skuId: item.skuId || item.id,
        id: item.id,
        variantId: item.variantId || item.id,
        shoplineHandle: item.shoplineHandle || null,
        checkoutReady: item.checkoutReady !== false,
        qty: 1,
        properties: props
      });
    });
    state.crossPoolIds.forEach(function (id) {
      var item = getItem(id);
      if (!item) return;
      items.push({
        skuId: item.skuId || item.id,
        id: item.id,
        variantId: item.variantId || item.id,
        shoplineHandle: item.shoplineHandle || null,
        checkoutReady: item.checkoutReady !== false,
        qty: 1,
        properties: { _sv_cross_pool: 'true' }
      });
    });
    return items;
  }

  function subscribe(fn) {
    if (typeof fn === 'function') listeners.push(fn);
    return function () {
      var i = listeners.indexOf(fn);
      if (i >= 0) listeners.splice(i, 1);
    };
  }

  function refreshMarketAndGates() {
    var flags = parseKillSwitches();
    var m = resolveMarketFromUrl();
    state = sanitizeForMarket(state, m);
    persist();
    notify('env-refresh');
    return { market: m, flags: flags };
  }

  function swapBays(fromIdx, toIdx) {
    if (fromIdx < 0 || fromIdx >= MAX_BAYS || toIdx < 0 || toIdx >= MAX_BAYS || fromIdx === toIdx) return getDraft();
    var nextBays = state.bays.slice();
    var tmp = nextBays[toIdx];
    nextBays[toIdx] = nextBays[fromIdx];
    nextBays[fromIdx] = tmp;
    return updateDraft({ bays: nextBays }, 'bay-swap');
  }

  function fetchWorkerPoolSets() {
    var hub = global.SpaceVanta && global.SpaceVanta.models && global.SpaceVanta.models.bundle;
    if (hub && typeof hub.fetchPool === 'function') {
      return Promise.resolve(hub.fetchPool()).then(function (res) {
        return (res && res.ok && Array.isArray(res.sets)) ? res.sets : [];
      }).catch(function () { return []; });
    }
    return Promise.resolve([]);
  }

  // Enriches existing CatalogFeedAdapter items with live Shopline variant/image/url from workers/bundle
  // without wiping out CatalogFeedAdapter renderTier/formFactor/dietTags/seasonSwap/dynamic SKUs.
  function hydrateFromWorker() {
    if (workerHydratePromise) return workerHydratePromise;
    workerHydratePromise = fetchWorkerPoolSets().then(function (sets) {
      if (!sets || !sets.length) return false;
      var enriched = 0;
      sets.forEach(function (s) {
        var rawItems = Array.isArray(s.items) ? s.items : [];
        rawItems.forEach(function (it) {
          if (!it || !it.id) return;
          var match = catalogById[String(it.id)] || catalogById[String(it.id).toLowerCase()];
          if (match) {
            if (it.image && !match.textureThumbUrl) match.textureThumbUrl = it.image;
            if (it.image && !match.image) match.image = it.image;
            if (it.url && !match.url) match.url = it.url;
            if (it.variantId) match.variantId = String(it.variantId);
            if (it.available === false) match.available = false;
            enriched++;
          }
        });
      });
      workerHydrated = enriched > 0;
      if (workerHydrated) notify('worker-hydrated');
      return workerHydrated;
    }).catch(function () { return false; });
    return workerHydratePromise;
  }

  function syncFromExternalBays(baysArray, sourceName) {
    if (!Array.isArray(baysArray)) return getDraft();
    var normalized = [];
    for (var i = 0; i < MAX_BAYS; i++) {
      var v = baysArray[i];
      normalized.push(v ? String(typeof v === 'object' ? (v.id || v.skuId || '') : v) : null);
    }
    return updateDraft({
      bays: normalized,
      sourceScene: sourceName || state.sourceScene || 'home-core-showcase'
    }, 'external-sync');
  }

  parseKillSwitches();
  global.addEventListener('hashchange', function () {
    parseKillSwitches();
    notify('hashchange');
  });

  if (global.SpaceVanta && global.SpaceVanta.catalog && typeof global.SpaceVanta.catalog.subscribe === 'function') {
    global.SpaceVanta.catalog.subscribe(function () {
      syncFromCatalogAdapter('catalog-adapter-update');
    });
    syncFromCatalogAdapter('catalog-adapter-init');
  }

  if (global.location && /^https?:$/.test(global.location.protocol) && !/[?&]sv_mock=1\b/.test(global.location.search || '')) {
    setTimeout(hydrateFromWorker, 0);
  }

  global.SVRoutineDraft = {
    version: 2,
    l5Version: 'L5@v02',
    STORAGE_KEY: STORAGE_KEY,
    CROSS_POOL_LIMIT: CROSS_POOL_LIMIT,
    MIN_BUNDLE_COUNT: MIN_BUNDLE_COUNT,
    MAX_BAYS: MAX_BAYS,
    POOLS: POOLS,
    CATALOG: CATALOG,
    SCENES: SCENES,
    resolveMarketFromUrl: resolveMarketFromUrl,
    isWarmSeason: isWarmSeason,
    parseKillSwitches: parseKillSwitches,
    getDraft: getDraft,
    updateDraft: updateDraft,
    seedFromScene: seedFromScene,
    setBay: setBay,
    swapBays: swapBays,
    syncFromExternalBays: syncFromExternalBays,
    addItemToFirstOpenBay: addItemToFirstOpenBay,
    toggleCrossPool: toggleCrossPool,
    hasPool5InDraft: hasPool5InDraft,
    hasUnmappedCheckoutItems: hasUnmappedCheckoutItems,
    getBay6PrivilegeState: getBay6PrivilegeState,
    filledCount: filledCount,
    getItem: getItem,
    getVisiblePools: getVisiblePools,
    getCatalogItems: getCatalogItems,
    getDietaryConflicts: getDietaryConflicts,
    applyDietarySwap: applyDietarySwap,
    registerDynamicItems: registerDynamicItems,
    syncFromCatalogAdapter: syncFromCatalogAdapter,
    getVisibleScenes: getVisibleScenes,
    buildBatchPayload: buildBatchPayload,
    subscribe: subscribe,
    refreshMarketAndGates: refreshMarketAndGates,
    hydrateFromWorker: hydrateFromWorker,
    isWorkerHydrated: function () { return workerHydrated; },
    getLlmCallsCount: function () { return llmCallsCount; }
  };
})(window);
