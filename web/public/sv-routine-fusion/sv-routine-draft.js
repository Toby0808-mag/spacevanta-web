/**
 * SpaceVanta Routine Fusion Draft Bus & Market/Catalog Contract (sv_routine_fusion_v01 · L5@v01)
 * - localStorage key: sv_routine_draft_v1 (Hub -> Scene -> Bundle 100% lossless)
 * - Strict URL /{market}/ resolution (NEVER sniffs Accept-Language)
 * - /en-ca/ auto-isolates Pool 1-3 edible pools & food-only Scenes
 * - Preserves 5 Pools x 9 SKUs (45 SKU contract) and crossPoolLimit = 2
 * - Parses 6 kill switches from both location.search and location.hash (+ hashchange)
 * - Read-only G-0 lookup: llmCallsCount === 0 permanently
 */
(function (global) {
  'use strict';

  if (global.SVRoutineDraft && global.SVRoutineDraft.version === 1) return;

  var STORAGE_KEY = 'sv_routine_draft_v1';
  var CROSS_POOL_LIMIT = 2;
  var MIN_BUNDLE_COUNT = 4;
  var MAX_BAYS = 6;
  var CA_ISOLATED_POOLS = { pool_1: true, pool_2: true, pool_3: true };

  var POOLS = [
    { id: 'pool_1', code: 'Pool 1', label: 'Daily Fuel & Nuts', edible: true },
    { id: 'pool_2', code: 'Pool 2', label: 'Tea, Coffee & Cocoa', edible: true },
    { id: 'pool_3', code: 'Pool 3', label: 'Savory Pantry Bites', edible: true },
    { id: 'pool_4', code: 'Pool 4', label: 'Desk & Ritual Vessels', edible: false },
    { id: 'pool_5', code: 'Pool 5', label: '48h Laser Anchors', edible: false, laser48h: true }
  ];

  var CATALOG = [
    /* Pool 1 (9 SKUs) */
    { id: 'p1-almond-sea', pool: 'pool_1', title: 'Roasted Sea-Salt Almond Crisp', maker: 'Hangzhou Nut Workshop', lab: 'CNAS-2026-P101', diet: ['caffeine-free', 'zero-added-sugar'], variantId: 'p1-almond-sea' },
    { id: 'p1-oat-bar', pool: 'pool_1', title: 'Toasted Oat & Sesame Slab', maker: 'Suzhou Grain Studio', lab: 'PONY-2026-P102', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p1-oat-bar' },
    { id: 'p1-walnut-date', pool: 'pool_1', title: 'Black Sesame Walnut Bite', maker: 'Hangzhou Nut Workshop', lab: 'CNAS-2026-P103', diet: ['caffeine-free', 'zero-added-sugar'], variantId: 'p1-walnut-date' },
    { id: 'p1-pumpkin-seed', pool: 'pool_1', title: 'Herb Pumpkin Seed Cluster', maker: 'Suzhou Grain Studio', lab: 'PONY-2026-P104', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p1-pumpkin-seed' },
    { id: 'p1-cashew-pepper', pool: 'pool_1', title: 'Cracked Pepper Cashew Tin', maker: 'Hangzhou Nut Workshop', lab: 'CNAS-2026-P105', diet: ['caffeine-free', 'zero-added-sugar'], variantId: 'p1-cashew-pepper' },
    { id: 'p1-buckwheat-pop', pool: 'pool_1', title: 'Tartary Buckwheat Puff Pack', maker: 'Chengdu Cereal Mill', lab: 'PONY-2026-P106', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p1-buckwheat-pop' },
    { id: 'p1-chia-wafer', pool: 'pool_1', title: 'Chia Millet Crisp Wafer', maker: 'Suzhou Grain Studio', lab: 'CNAS-2026-P107', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p1-chia-wafer' },
    { id: 'p1-pecan-cacao', pool: 'pool_1', title: 'Dark Cacao Pecan Nib', maker: 'Hangzhou Nut Workshop', lab: 'CNAS-2026-P108', diet: ['zero-added-sugar'], variantId: 'p1-pecan-cacao' },
    { id: 'p1-quinoa-bark', pool: 'pool_1', title: 'Crisp Quinoa & Flax Bark', maker: 'Chengdu Cereal Mill', lab: 'PONY-2026-P109', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p1-quinoa-bark' },
    /* Pool 2 (9 SKUs) */
    { id: 'p2-yunnan-drip', pool: 'pool_2', title: 'Yunnan Washed Pour-Over (8x)', maker: 'Baoshan Roastery', lab: 'CNAS-2026-P201', diet: ['nut-free', 'zero-added-sugar'], variantId: 'p2-yunnan-drip' },
    { id: 'p2-uji-matcha', pool: 'pool_2', title: 'First-Harvest Whisked Matcha Tin', maker: 'Zhejiang Tea Atelier', lab: 'PONY-2026-P202', diet: ['nut-free', 'zero-added-sugar'], variantId: 'p2-uji-matcha' },
    { id: 'p2-oolong-cold', pool: 'pool_2', title: 'High-Mountain Cold-Brew Oolong', maker: 'Fujian Leaf Guild', lab: 'CNAS-2026-P203', diet: ['nut-free', 'zero-added-sugar'], variantId: 'p2-oolong-cold' },
    { id: 'p2-barley-roast', pool: 'pool_2', title: 'Roasted Barley Evening Infusion', maker: 'Suzhou Grain Studio', lab: 'PONY-2026-P204', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p2-barley-roast' },
    { id: 'p2-chrys-pear', pool: 'pool_2', title: 'White Chrysanthemum Herbal Drop', maker: 'Hangzhou Botanical Co.', lab: 'CNAS-2026-P205', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p2-chrys-pear' },
    { id: 'p2-espresso-cap', pool: 'pool_2', title: 'Single-Origin Espresso Concentrate', maker: 'Baoshan Roastery', lab: 'CNAS-2026-P206', diet: ['nut-free', 'zero-added-sugar'], variantId: 'p2-espresso-cap' },
    { id: 'p2-hoji-latte', pool: 'pool_2', title: 'Slow-Roasted Hojicha Powder', maker: 'Zhejiang Tea Atelier', lab: 'PONY-2026-P207', diet: ['nut-free', 'zero-added-sugar'], variantId: 'p2-hoji-latte' },
    { id: 'p2-cacao-72', pool: 'pool_2', title: '72% Stone-Ground Drinking Cacao', maker: 'Shanghai Cacao Lab', lab: 'CNAS-2026-P208', diet: ['nut-free', 'zero-added-sugar'], variantId: 'p2-cacao-72' },
    { id: 'p2-ginger-citrus', pool: 'pool_2', title: 'Yuzu Ginger Warming Sachet', maker: 'Hangzhou Botanical Co.', lab: 'PONY-2026-P209', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p2-ginger-citrus' },
    /* Pool 3 (9 SKUs) */
    { id: 'p3-seaweed-thins', pool: 'pool_3', title: 'Crisp Sesame Seaweed Thins', maker: 'Ningbo Coastal Kitchen', lab: 'CNAS-2026-P301', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p3-seaweed-thins' },
    { id: 'p3-shiitake-chip', pool: 'pool_3', title: 'Vacuum-Crisped Shiitake Slices', maker: 'Lishui Forest Pantry', lab: 'PONY-2026-P302', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p3-shiitake-chip' },
    { id: 'p3-edamame-salt', pool: 'pool_3', title: 'Dry-Roasted Sea-Salt Edamame', maker: 'Suzhou Grain Studio', lab: 'CNAS-2026-P303', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p3-edamame-salt' },
    { id: 'p3-lotus-crisp', pool: 'pool_3', title: 'Sichuan Pepper Lotus Root', maker: 'Wuhan Pantry Guild', lab: 'PONY-2026-P304', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p3-lotus-crisp' },
    { id: 'p3-tofu-jerky', pool: 'pool_3', title: 'Five-Spice High-Fiber Tofu Strip', maker: 'Wuhan Pantry Guild', lab: 'CNAS-2026-P305', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p3-tofu-jerky' },
    { id: 'p3-chickpea-herb', pool: 'pool_3', title: 'Rosemary Roasted Chickpea Pack', maker: 'Chengdu Cereal Mill', lab: 'PONY-2026-P306', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p3-chickpea-herb' },
    { id: 'p3-konjac-chili', pool: 'pool_3', title: 'Calibrated Chili Konjac Ribbon', maker: 'Chengdu Cereal Mill', lab: 'CNAS-2026-P307', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p3-konjac-chili' },
    { id: 'p3-black-bean', pool: 'pool_3', title: 'Toasted Black Bean Crunch', maker: 'Suzhou Grain Studio', lab: 'PONY-2026-P308', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p3-black-bean' },
    { id: 'p3-bamboo-shoot', pool: 'pool_3', title: 'Braised Mountain Bamboo Bite', maker: 'Lishui Forest Pantry', lab: 'CNAS-2026-P309', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p3-bamboo-shoot' },
    /* Pool 4 (9 SKUs — Non-edible vessels & tools, open in /en-ca/) */
    { id: 'p4-oil-tumbler', pool: 'pool_4', title: 'Oil Coffee Tumbler (350ml)', maker: 'Yongkang Metal Lab', lab: 'CNAS-2026-P401', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p4-oil-tumbler' },
    { id: 'p4-matcha-whisk', pool: 'pool_4', title: '80-Prong Bamboo Chasen Whisk', maker: 'Anji Craft Guild', lab: 'PONY-2026-P402', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p4-matcha-whisk' },
    { id: 'p4-glass-carafe', pool: 'pool_4', title: 'Borosilicate Pour Carafe (300ml)', maker: 'Hebei Glass Studio', lab: 'CNAS-2026-P403', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p4-glass-carafe' },
    { id: 'p4-slate-coaster', pool: 'pool_4', title: 'Machined Gunmetal Coaster Pair', maker: 'Dongguan Precision Works', lab: 'CNAS-2026-P404', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p4-slate-coaster' },
    { id: 'p4-ceramic-cup', pool: 'pool_4', title: 'Kiln-Glazed Tasting Cup', maker: 'Jingdezhen Clay Studio', lab: 'PONY-2026-P405', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p4-ceramic-cup' },
    { id: 'p4-canister-mini', pool: 'pool_4', title: 'Airtight Matte Tin Canister', maker: 'Yongkang Metal Lab', lab: 'CNAS-2026-P406', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p4-canister-mini' },
    { id: 'p4-dosing-spoon', pool: 'pool_4', title: 'Calibrated 5g Brass Dosing Spoon', maker: 'Dongguan Precision Works', lab: 'PONY-2026-P407', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p4-dosing-spoon' },
    { id: 'p4-linen-mat', pool: 'pool_4', title: 'Woven Desk Drip Cloth', maker: 'Shaoxing Textile Mill', lab: 'CNAS-2026-P408', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p4-linen-mat' },
    { id: 'p4-filter-rack', pool: 'pool_4', title: 'Compact Paper Filter Stand', maker: 'Dongguan Precision Works', lab: 'CNAS-2026-P409', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], variantId: 'p4-filter-rack' },
    /* Pool 5 (9 SKUs — 48h Laser Anchor Light-MTO, open in /en-ca/) */
    { id: 'p5-anchor-tumbler', pool: 'pool_5', title: '48h Laser Monogram Tumbler', maker: 'Dongguan Laser Bay', lab: 'CNAS-2026-P501', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], laser48h: true, variantId: 'p5-anchor-tumbler' },
    { id: 'p5-anchor-tray', pool: 'pool_5', title: '48h Engraved Aluminum Valet Tray', maker: 'Dongguan Laser Bay', lab: 'CNAS-2026-P502', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], laser48h: true, variantId: 'p5-anchor-tray' },
    { id: 'p5-anchor-scoop', pool: 'pool_5', title: '48h Engraved Espresso Scoop', maker: 'Dongguan Laser Bay', lab: 'PONY-2026-P503', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], laser48h: true, variantId: 'p5-anchor-scoop' },
    { id: 'p5-anchor-tag', pool: 'pool_5', title: '48h Engraved Bag Brass Tag', maker: 'Dongguan Laser Bay', lab: 'CNAS-2026-P504', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], laser48h: true, variantId: 'p5-anchor-tag' },
    { id: 'p5-anchor-tin', pool: 'pool_5', title: '48h Monogrammed Tea Caddy', maker: 'Dongguan Laser Bay', lab: 'PONY-2026-P505', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], laser48h: true, variantId: 'p5-anchor-tin' },
    { id: 'p5-anchor-coaster', pool: 'pool_5', title: '48h Monogrammed Desk Coaster', maker: 'Dongguan Laser Bay', lab: 'CNAS-2026-P506', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], laser48h: true, variantId: 'p5-anchor-coaster' },
    { id: 'p5-anchor-clip', pool: 'pool_5', title: '48h Engraved Bag Seal Clip', maker: 'Dongguan Laser Bay', lab: 'PONY-2026-P507', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], laser48h: true, variantId: 'p5-anchor-clip' },
    { id: 'p5-anchor-plate', pool: 'pool_5', title: '48h Engraved Gift Lid Plate', maker: 'Dongguan Laser Bay', lab: 'CNAS-2026-P508', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], laser48h: true, variantId: 'p5-anchor-plate' },
    { id: 'p5-anchor-spoon', pool: 'pool_5', title: '48h Monogrammed Tasting Spoon', maker: 'Dongguan Laser Bay', lab: 'PONY-2026-P509', diet: ['nut-free', 'caffeine-free', 'zero-added-sugar'], laser48h: true, variantId: 'p5-anchor-spoon' }
  ];

  var SCENES = [
    {
      id: 'coffee-corner-30cm',
      slug: '30cm-compact-coffee-corner',
      title: '30cm Compact Coffee Corner',
      subtitle: 'Calibrated pour-over vessels, thermal anchor, and zero-clutter morning fuel.',
      edibleOnly: false,
      defaultBays: ['p4-oil-tumbler', 'p4-glass-carafe', 'p4-slate-coaster', 'p5-anchor-scoop', 'p2-yunnan-drip', 'p1-almond-sea'],
      caBays: ['p4-oil-tumbler', 'p4-glass-carafe', 'p4-slate-coaster', 'p5-anchor-scoop', 'p4-filter-rack', 'p5-anchor-coaster']
    },
    {
      id: 'morning-box-14d',
      slug: '14-day-zero-decision-morning-box',
      title: '14-Day Zero-Decision Morning Box',
      subtitle: 'Six calibrated morning portions sealed at origin for effortless weekday starts.',
      edibleOnly: true,
      defaultBays: ['p1-almond-sea', 'p1-oat-bar', 'p2-yunnan-drip', 'p2-barley-roast', 'p1-chia-wafer', 'p2-cacao-72'],
      caBays: []
    },
    {
      id: 'savory-pantry-set',
      slug: 'savory-high-fiber-pantry-set',
      title: 'Savory High-Fiber Pantry Set',
      subtitle: 'Zero added sugar savory crisps and fiber-forward pantry staples.',
      edibleOnly: true,
      defaultBays: ['p3-seaweed-thins', 'p3-shiitake-chip', 'p3-edamame-salt', 'p3-chickpea-herb', 'p3-black-bean', 'p3-bamboo-shoot'],
      caBays: []
    },
    {
      id: 'iced-matcha-ritual',
      slug: 'home-iced-matcha-ritual-gift-set',
      title: 'Home Iced Matcha Ritual Gift Set',
      subtitle: 'Bamboo chasen, borosilicate carafe, and laser-monogrammed anchor vessel.',
      edibleOnly: false,
      defaultBays: ['p4-matcha-whisk', 'p4-glass-carafe', 'p4-ceramic-cup', 'p5-anchor-tumbler', 'p2-uji-matcha', 'p4-linen-mat'],
      caBays: ['p4-matcha-whisk', 'p4-glass-carafe', 'p4-ceramic-cup', 'p5-anchor-tumbler', 'p4-linen-mat', 'p5-anchor-spoon']
    }
  ];

  var catalogById = Object.create(null);
  CATALOG.forEach(function (item) { catalogById[item.id] = item; });

  var listeners = [];
  var llmCallsCount = 0;

  function resolveMarketFromUrl(pathname) {
    var path = String(pathname || (global.location && global.location.pathname) || '/');
    var match = /^\/([a-z]{2}-[a-z]{2})(?=\/|$)/i.exec(path);
    if (!match) return { prefix: '', code: 'hk', isCA: false };
    var seg = match[1].toLowerCase();
    var parts = seg.split('-');
    var code = parts[1] || 'hk';
    return { prefix: '/' + seg, code: code, isCA: code === 'ca' };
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

    if (m.isCA) {
      next.bays = next.bays.map(function (id) {
        if (!id || !catalogById[id]) return null;
        return CA_ISOLATED_POOLS[catalogById[id].pool] ? null : id;
      });
      next.crossPoolIds = next.crossPoolIds.filter(function (id) {
        return catalogById[id] && !CA_ISOLATED_POOLS[catalogById[id].pool];
      });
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
    nextBays[index] = skuId || null;
    return updateDraft({ bays: nextBays }, 'bay-set');
  }

  function addItemToFirstOpenBay(skuId) {
    if (!skuId || !catalogById[skuId]) return { ok: false, reason: 'unknown_sku' };
    var m = resolveMarketFromUrl();
    if (m.isCA && CA_ISOLATED_POOLS[catalogById[skuId].pool]) {
      return { ok: false, reason: 'ca_market_isolated' };
    }
    var idx = state.bays.indexOf(null);
    if (idx === -1) idx = MAX_BAYS - 1;
    setBay(idx, skuId);
    return { ok: true, bayIndex: idx };
  }

  function toggleCrossPool(skuId) {
    if (!skuId || !catalogById[skuId]) return { ok: false, reason: 'unknown_sku' };
    var list = state.crossPoolIds.slice();
    var pos = list.indexOf(skuId);
    if (pos >= 0) {
      list.splice(pos, 1);
      updateDraft({ crossPoolIds: list }, 'crosspool-remove');
      return { ok: true, action: 'removed', count: list.length };
    }
    if (list.length >= CROSS_POOL_LIMIT) {
      return { ok: false, reason: 'cross_pool_limit', limit: CROSS_POOL_LIMIT };
    }
    list.push(skuId);
    updateDraft({ crossPoolIds: list }, 'crosspool-add');
    return { ok: true, action: 'added', count: list.length };
  }

  function hasPool5InDraft(draft) {
    var d = draft || state;
    return d.bays.some(function (id) {
      return id && catalogById[id] && catalogById[id].pool === 'pool_5';
    });
  }

  function filledCount(draft) {
    var d = draft || state;
    return d.bays.filter(Boolean).length;
  }

  function getItem(id) {
    return catalogById[id] || null;
  }

  function getVisiblePools() {
    var m = resolveMarketFromUrl();
    return POOLS.filter(function (p) { return !(m.isCA && p.edible); });
  }

  function getVisibleScenes() {
    var m = resolveMarketFromUrl();
    return SCENES.filter(function (s) { return !(m.isCA && s.edibleOnly); });
  }

  function buildBatchPayload() {
    var items = [];
    var hasP5 = hasPool5InDraft(state);
    state.bays.forEach(function (id, idx) {
      var item = catalogById[id];
      if (!item) return;
      var props = { _sv_bay: 'bay_' + (idx + 1) };
      if (state.sourceScene) props._sv_scene = state.sourceScene;
      if (item.pool === 'pool_5') {
        props._sv_engraving = state.engravingPlain ? 'PLAIN' : (state.engravingText || 'PLAIN');
        props._sv_ship_mode = 'Ship Together · One DDP Parcel';
      } else if (hasP5) {
        props._sv_ship_mode = 'Ship Together · One DDP Parcel';
      }
      items.push({ skuId: item.id, variantId: item.variantId, qty: 1, properties: props });
    });
    state.crossPoolIds.forEach(function (id) {
      var item = catalogById[id];
      if (!item) return;
      items.push({ skuId: item.id, variantId: item.variantId, qty: 1, properties: { _sv_cross_pool: 'true' } });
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

  var workerHydrated = false;
  var workerHydratePromise = null;

  function fetchWorkerPoolSets() {
    function directFetch() {
      var dna = document.querySelector('[data-sv-dna]');
      var base = (dna && dna.dataset && dna.dataset.endpointBundle) || 'https://space-vanta-bundle.huzetao.workers.dev';
      if (!base || typeof fetch !== 'function') return Promise.resolve([]);
      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var t = setTimeout(function () { if (ctl) ctl.abort(); }, 3000);
      return fetch(base.replace(/\/+$/, '') + '/bundle/pool', {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit',
        signal: ctl ? ctl.signal : undefined
      }).then(function (r) {
        clearTimeout(t);
        return r.ok ? r.json() : null;
      }).then(function (d) {
        return (d && d.ok && Array.isArray(d.sets)) ? d.sets : [];
      }).catch(function () {
        clearTimeout(t);
        return [];
      });
    }
    var hub = global.SpaceVanta && global.SpaceVanta.models && global.SpaceVanta.models.bundle;
    if (hub && typeof hub.fetchPool === 'function') {
      return Promise.resolve(hub.fetchPool()).then(function (res) {
        var sets = (res && res.ok && Array.isArray(res.sets)) ? res.sets : [];
        return sets.length ? sets : directFetch();
      }).catch(directFetch);
    }
    return directFetch();
  }

  function hydrateFromWorker() {
    if (workerHydratePromise) return workerHydratePromise;
    workerHydratePromise = fetchWorkerPoolSets().then(function (sets) {
      if (!sets || !sets.length) return false;
      var nextPools = [];
      var nextCatalog = [];
      var nextById = Object.create(null);

      sets.forEach(function (s, sIdx) {
        var pid = 'worker_pool_' + (sIdx + 1);
        var handle = String(s.handle || '').toLowerCase();
        var isEdible = !/(essential|vessel|hardware|tool|desk)/.test(handle);
        if (isEdible) CA_ISOLATED_POOLS[pid] = true;
        else delete CA_ISOLATED_POOLS[pid];
        nextPools.push({
          id: pid,
          code: 'Pool ' + (sIdx + 1),
          label: s.title || ('Curated Pool ' + (sIdx + 1)),
          handle: s.handle || '',
          edible: isEdible,
          unlock: s.unlock || null
        });
        var rawItems = Array.isArray(s.items) ? s.items : [];
        rawItems.forEach(function (it, iIdx) {
          if (!it || !it.id) return;
          var item = {
            id: String(it.id),
            pool: pid,
            title: it.title || 'SpaceVanta Item',
            image: it.image || '',
            url: it.url || '',
            variantId: String(it.variantId || it.id),
            variants: it.variants || 1,
            options: Array.isArray(it.options) ? it.options : [],
            mode: it.mode || 'regular',
            available: it.available !== false,
            maker: s.title || 'SpaceVanta Workshop',
            lab: 'CNAS-2026-W' + (sIdx + 1) + '0' + (iIdx + 1),
            diet: ['zero-added-sugar'],
            laser48h: it.mode === 'ondemand'
          };
          nextCatalog.push(item);
          nextById[item.id] = item;
        });
      });

      if (!nextCatalog.length) return false;

      POOLS.length = 0;
      nextPools.forEach(function (p) { POOLS.push(p); });
      CATALOG.length = 0;
      nextCatalog.forEach(function (c) { CATALOG.push(c); });
      Object.keys(nextById).forEach(function (k) { catalogById[k] = nextById[k]; });
      workerHydrated = true;

      // Upgrade any empty or static-placeholder bays to real Worker items (respecting /en-ca/ non-edible rule)
      var m = resolveMarketFromUrl();
      var eligible = CATALOG.filter(function (c) { return !(m.isCA && CA_ISOLATED_POOLS[c.pool]); });
      var hasLiveBay = state.bays.some(function (id) { return id && nextById[id]; });
      if (!hasLiveBay && eligible.length) {
        var seeded = [];
        for (var b = 0; b < MAX_BAYS; b++) {
          seeded.push(eligible[b] ? eligible[b].id : null);
        }
        state = sanitizeForMarket(Object.assign({}, state, { bays: seeded }), m);
        persist();
      } else {
        state = sanitizeForMarket(state, m);
      }

      notify('worker-hydrated');
      return true;
    }).catch(function () { return false; });
    return workerHydratePromise;
  }

  parseKillSwitches();
  global.addEventListener('hashchange', function () {
    parseKillSwitches();
    notify('hashchange');
  });

  if (global.location && /^https?:$/.test(global.location.protocol) && !/[?&]sv_mock=1\b/.test(global.location.search || '')) {
    setTimeout(hydrateFromWorker, 0);
  }

  function syncFromExternalBays(baysArray, sourceName) {
    if (!Array.isArray(baysArray)) return getDraft();
    var normalized = [];
    for (var i = 0; i < MAX_BAYS; i++) {
      var v = baysArray[i];
      normalized.push(v ? String(typeof v === 'object' ? (v.id || '') : v) : null);
    }
    return updateDraft({
      bays: normalized,
      sourceScene: sourceName || state.sourceScene || 'home-core-showcase'
    }, 'external-sync');
  }

  global.SVRoutineDraft = {
    version: 1,
    STORAGE_KEY: STORAGE_KEY,
    CROSS_POOL_LIMIT: CROSS_POOL_LIMIT,
    MIN_BUNDLE_COUNT: MIN_BUNDLE_COUNT,
    MAX_BAYS: MAX_BAYS,
    POOLS: POOLS,
    CATALOG: CATALOG,
    SCENES: SCENES,
    resolveMarketFromUrl: resolveMarketFromUrl,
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
    filledCount: filledCount,
    getItem: getItem,
    getVisiblePools: getVisiblePools,
    getVisibleScenes: getVisibleScenes,
    buildBatchPayload: buildBatchPayload,
    subscribe: subscribe,
    refreshMarketAndGates: refreshMarketAndGates,
    hydrateFromWorker: hydrateFromWorker,
    isWorkerHydrated: function () { return workerHydrated; },
    getLlmCallsCount: function () { return llmCallsCount; }
  };
})(window);
