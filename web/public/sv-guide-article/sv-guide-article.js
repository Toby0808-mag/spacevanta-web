/**
 * SpaceVanta Journal Guide Article Runtime (web/public/sv-guide-article/sv-guide-article.js)
 * L5@v01 · Pure DOM + textContent (zero HTML-string concatenation).
 * - Parameterized 3 baseline SEO guides when article handle is empty (?sv_guide=coffee-30cm|matcha-30s|savory-oats).
 * - Consumes SpaceVanta.catalog.query({ eligible: 'scene_hub', sceneContext, market, season }) with SVRoutineDraft fallback.
 * - /en-ca/ automatically loads Pool 4 + Pool 5 CA Hardware/Craft Edition; May-Sep warm season swaps P3-03 -> P3-06.
 * - Writes resolved SKUs into localStorage['sv_routine_draft_v1'] for lossless handoff to /{market}/pages/bundles.
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'sv_routine_draft_v1';
  var WARM_MONTHS = [5, 6, 7, 8, 9];
  var CA_EDIBLE_POOLS = { pool_1: true, pool_2: true, pool_3: true };

  var GUIDE_PRESETS = {
    'coffee-30cm': {
      id: 'coffee-30cm',
      sceneId: 'coffee-corner-30cm',
      crumb: '30cm Narrow Apartment Coffee Bar',
      readTime: '6 min practical guide',
      h1: 'How to Build a 30cm Narrow Apartment Coffee Bar Without Counter Clutter.',
      dek: 'Calibrated footprint measurements, zero-cord manual brewing essentials, and supplier-documented vessel materials verified for single-parcel DDP delivery by Space Vanta (operated exclusively by Guangdong Kongjian Cross-Border E-Commerce Logistics Co., Ltd.).',
      caption: '4000K warm-studio layout specimen · 30cm bamboo bar rack paired with manual burr grinder & AAA pour-over scale.',
      showMtoNote: true,
      companionTitle: '30cm Compact Coffee Corner',
      skus: ['p4-01', 'p4-02', 'p4-04', 'p4-06', 'p1-01', 'p2-01'],
      caSkus: ['p4-01', 'p4-02', 'p4-04', 'p4-06', 'p5-04', 'p5-01'],
      chapters: [
        {
          id: 'step-1-footprint',
          title: '1. Lock Your 30cm × 45cm Footprint First',
          body: 'Narrow apartment counters rarely allow oversized espresso machines. Dedicating a 30cm depth strip to a slim bamboo coffee rack (P4-06), ceramic-burr manual grinder (P4-02), and AAA digital scale (P4-04) eliminates cords while keeping daily brewing repeatable.',
          specTitle: 'Verified 30cm Counter Clearance Spec',
          specs: [
            'Counter depth required: 30.0 cm maximum for galley counters and window ledges.',
            'Vertical cabinet clearance: 34.0 cm minimum for effortless manual grinding.',
            'Safety gate: 100% non-corded vessels & tools with zero uncertified lithium batteries.'
          ]
        },
        {
          id: 'step-2-materials',
          title: '2. Verify Food-Contact Vessels & Supplier Lab Dossiers',
          body: 'Origin partner makers provide accredited third-party test reports (CNAS / ISO 17025 / SGS / PONY) which Space Vanta reviews and archives on file. Dongguan hub verifies batch codes against archived dossiers and applies destination English or EN-FR over-labels before DDP sealing.',
          specTitle: 'Origin-to-Door Archive Checkpoints',
          specs: [
            'Origin intact inner pack (1=A) preserved through Dongguan hub verification.',
            'Archived supplier lab report numbers linked directly on each SKU card below.'
          ]
        },
        {
          id: 'step-3-routine',
          title: '3. Pair Vessels With Zero-Decision Morning Fuel',
          body: 'Pair your 30cm hardware spine with ambient espresso concentrate strips (P1-01) and high-fiber oat bran pouches (P2-01) in US/UK markets, or switch seamlessly to the Pool 4 + Pool 5 vessels & 48h laser-engraved hardware edition on /en-ca/.'
        }
      ]
    },
    'matcha-30s': {
      id: 'matcha-30s',
      sceneId: 'iced-matcha-ritual',
      crumb: '30s Cold-Soluble Matcha & Brew Guide',
      readTime: '5 min practical guide',
      h1: 'The 30-Second Cold-Soluble Uji Matcha & Iced Vessel Ritual.',
      dek: 'Step-by-step cold-water dispersion ratios using Dehua kiln vessels and supplier-documented 0g-added-sugar botanical sachets, sealed for single-parcel DDP delivery.',
      caption: '4000K warm-studio ritual specimen · Dehua kiln matcha bowl, double-wall iced glass, and seasonal thermal pairing.',
      showMtoNote: false,
      companionTitle: 'Home Iced Matcha Ritual Gift Set',
      skus: ['p5-08', 'p4-08', 'p4-05', 'p5-05', 'p1-06', 'p3-03'],
      caSkus: ['p5-08', 'p4-08', 'p4-05', 'p5-05', 'p4-06', 'p5-07'],
      chapters: [
        {
          id: 'step-1-ratio',
          title: '1. The 30-Second Cold Dispersion Ratio',
          body: 'Cold-soluble Uji matcha powder (P1-06) disperses cleanly without boiling water. Whisk 2.0 g powder with 40 ml chilled filtered water for 15 seconds in a Dehua kiln bowl (P5-08), then pour over ice inside a double-wall glass cup (P4-08).',
          specTitle: '30-Second Iced Matcha Spec',
          specs: [
            'Water temperature: 6°C–12°C chilled filtered water (0s kettle wait).',
            'Sweetness profile: 0g added sugar per supplier nutrition dossier (PONY-2026-P106).',
            'Thermal Season guard: May–Sep automatically pairs heat-stable slow-roasted cashews (P3-06) in place of dark cacao bites (P3-03).'
          ]
        },
        {
          id: 'step-2-vessels',
          title: '2. Why Double-Wall Borosilicate & 48h Monogramming Matter',
          body: 'Condensation rings ruin desk papers. Pairing double-wall glass (P4-08) with a 48h laser-monogrammed ceramic-lined tumbler (P5-05) keeps iced botanicals crisp from desk to commute — and ships together in one DDP parcel from Dongguan.'
        },
        {
          id: 'step-3-archive',
          title: '3. Inspecting Archived Third-Party Botanical & Vessel Dossiers',
          body: 'Every tea sachet and food-contact glaze arrives with origin-maker CNAS / ISO 17025 / PONY test documentation reviewed and archived on file by Space Vanta.'
        }
      ]
    },
    'savory-oats': {
      id: 'savory-oats',
      sceneId: 'savory-pantry-set',
      crumb: 'Low-GI Savory Oats Guide',
      readTime: '5 min practical guide',
      h1: 'High-Fiber Savory Oats (GI = 28.4 per ISO 26642): Clean Weekday Pantry Blueprint.',
      dek: 'Objective nutrition composition (9.0g dietary fiber per serving, GI = 28.4 per archived third-party ISO 26642 supplier report, 0g added sucrose) paired with organic low-GI coconut nectar (P2-08R) and savory plant-based pantry staples.',
      caption: '4000K warm-studio pantry specimen · High-fiber oat bran pouches, vegan mushroom kombu bowls, and coconut nectar pouch.',
      showMtoNote: false,
      companionTitle: 'Savory High-Fiber Pantry Set',
      skus: ['p2-01', 'p2-04r', 'p2-08r', 'p3-05', 'p3-08', 'p3-09r'],
      caSkus: ['p4-01', 'p4-06', 'p4-07', 'p4-08', 'p5-04', 'p5-07'],
      chapters: [
        {
          id: 'step-1-metrics',
          title: '1. Reading Objective Nutrition & Archived Third-Party ISO 26642 Data',
          body: 'Instead of vague marketing claims, evaluate weekday pantry staples by verifiable label composition: our high-fiber oat bran pouches (P2-01) provide 9.0g dietary fiber per serving with GI = 28.4 per ISO 26642 recorded in the origin maker’s archived third-party PONY lab report.',
          specTitle: 'Verified Objective Pantry Composition',
          specs: [
            'Dietary fiber: 9.0g per serving (P2-01 oat bran pouch, zero added sucrose).',
            'Archived third-party glycemic index value: GI = 28.4 per ISO 26642 (supplier PONY dossier on file).',
            'Plant-based sweetener option: Organic low-GI coconut nectar (P2-08R) — zero bee products across the entire storefront.'
          ]
        },
        {
          id: 'step-2-savory-prep',
          title: '2. Two-Minute Savory Mushroom & Kombu Assembly',
          body: 'Combine one vegan mushroom & kombu savory oat bowl pack (P2-04R) with 220 ml hot water, cover for two minutes, and top with baked edamame & chickpea crunch (P3-08) for crisp texture with zero added sugar.'
        },
        {
          id: 'step-3-compliance',
          title: '3. Market Compliance & Canada Hardware Fallback',
          body: 'US and UK routes receive full English ingredient over-labeling applied at our Dongguan hub. Visitors on /en-ca/ automatically view our Phase 1 vessels & pantry organizers (Pool 4 + Pool 5) with bilingual EN-FR labels.'
        }
      ]
    }
  };

  var FALLBACK_ITEMS = {
    'p1-01': { id: 'p1-01', skuId: 'P1-01', pool: 'pool_1', title: 'Ambient Espresso Concentrate Strips', maker: 'Baoshan Roastery', labReportRef: 'CNAS-2026-P101' },
    'p1-06': { id: 'p1-06', skuId: 'P1-06', pool: 'pool_1', title: '0g-Sugar Cold-Brew Uji Matcha Sachet', maker: 'Zhejiang Tea Atelier', labReportRef: 'PONY-2026-P106' },
    'p2-01': { id: 'p2-01', skuId: 'P2-01', pool: 'pool_2', title: 'High-Fiber Oat Bran Pouches (9.0g Fiber)', maker: 'Suzhou Grain Studio', labReportRef: 'CNAS-2026-P201' },
    'p2-04r': { id: 'p2-04r', skuId: 'P2-04R', pool: 'pool_2', title: 'Vegan Mushroom & Kombu Savory Oat Bowl', maker: 'Lishui Forest Pantry', labReportRef: 'CNAS-2026-P204R' },
    'p2-08r': { id: 'p2-08r', skuId: 'P2-08R', pool: 'pool_2', title: 'Organic Low-GI Coconut Nectar Pouch', maker: 'Hainan Organic Mill', labReportRef: 'CNAS-2026-P208R' },
    'p3-03': { id: 'p3-03', skuId: 'P3-03', pool: 'pool_3', title: 'Pure Cocoa-Butter Dark Cacao Nut Bites', maker: 'Shanghai Cacao Lab', labReportRef: 'CNAS-2026-P303', seasonSwap: { replaceWithSku: 'P3-06' } },
    'p3-05': { id: 'p3-05', skuId: 'P3-05', pool: 'pool_3', title: 'Vegan Seaweed & Nut Crisp Sandwiches', maker: 'Ningbo Coastal Kitchen', labReportRef: 'CNAS-2026-P305' },
    'p3-06': { id: 'p3-06', skuId: 'P3-06', pool: 'pool_3', title: 'Slow-Roasted Spiced Cashews (May–Sep Guard)', maker: 'Hangzhou Nut Workshop', labReportRef: 'PONY-2026-P306' },
    'p3-08': { id: 'p3-08', skuId: 'P3-08', pool: 'pool_3', title: 'Baked Edamame & Chickpea Protein Crunch', maker: 'Chengdu Cereal Mill', labReportRef: 'PONY-2026-P308' },
    'p3-09r': { id: 'p3-09r', skuId: 'P3-09R', pool: 'pool_3', title: 'Chia & Sea-Salt Quinoa Vegan Crackers', maker: 'Chengdu Cereal Mill', labReportRef: 'CNAS-2026-P309R' },
    'p4-01': { id: 'p4-01', skuId: 'P4-01', pool: 'pool_4', title: 'Artisan Oil-Painting Insulated Tumbler', maker: 'Yongkang Metal Lab', labReportRef: 'ISO17025-2026-P401' },
    'p4-02': { id: 'p4-02', skuId: 'P4-02', pool: 'pool_4', title: 'Ceramic-Burr Compact Manual Grinder', maker: 'Dongguan Precision Works', labReportRef: 'ISO17025-2026-P402' },
    'p4-04': { id: 'p4-04', skuId: 'P4-04', pool: 'pool_4', title: 'Mini Pour-Over Digital Coffee Scale (AAA)', maker: 'Dongguan Precision Works', labReportRef: 'ISO17025-2026-P404' },
    'p4-05': { id: 'p4-05', skuId: 'P4-05', pool: 'pool_4', title: 'Borosilicate Non-Drip Syrup Bottle', maker: 'Hebei Glass Studio', labReportRef: 'ISO17025-2026-P405' },
    'p4-06': { id: 'p4-06', skuId: 'P4-06', pool: 'pool_4', title: '30cm Ultra-Slim Bamboo Coffee Bar Rack', maker: 'Anji Craft Guild', labReportRef: 'ISO17025-2026-P406' },
    'p4-07': { id: 'p4-07', skuId: 'P4-07', pool: 'pool_4', title: 'Tritan Dual-Chamber Shaker Tumbler', maker: 'Yongkang Metal Lab', labReportRef: 'ISO17025-2026-P407' },
    'p4-08': { id: 'p4-08', skuId: 'P4-08', pool: 'pool_4', title: 'Double-Wall Insulated Iced Glass Cup', maker: 'Hebei Glass Studio', labReportRef: 'ISO17025-2026-P408' },
    'p5-01': { id: 'p5-01', skuId: 'P5-01', pool: 'pool_5', title: '48h Laser-Engraved Manual Coffee Grinder', maker: 'Dongguan Laser Bay', labReportRef: 'ISO17025-2026-P501' },
    'p5-04': { id: 'p5-04', skuId: 'P5-04', pool: 'pool_5', title: '48h Laser-Engraved Diatomite Coaster Set', maker: 'Dongguan Laser Bay', labReportRef: 'ISO17025-2026-P504' },
    'p5-05': { id: 'p5-05', skuId: 'P5-05', pool: 'pool_5', title: '48h Laser-Monogrammed Ceramic-Lined Tumbler', maker: 'Dongguan Laser Bay', labReportRef: 'ISO17025-2026-P505' },
    'p5-07': { id: 'p5-07', skuId: 'P5-07', pool: 'pool_5', title: 'PFAS-Free Cut-to-Measure Linen Coffee Bar Mat', maker: 'Dongguan Laser Bay', labReportRef: 'ISO17025-2026-P507' },
    'p5-08': { id: 'p5-08', skuId: 'P5-08', pool: 'pool_5', title: '48h Laser-Engraved Dehua Matcha Bowl Set', maker: 'Dongguan Laser Bay', labReportRef: 'ISO17025-2026-P508' }
  };

  function getQueryParams() {
    try {
      return new URLSearchParams((global.location && global.location.search) || '');
    } catch (_) {
      return new URLSearchParams('');
    }
  }

  function isMotionOff() {
    var qs = getQueryParams();
    if (qs.get('sv_motion') === 'off') return true;
    if (document.documentElement.getAttribute('data-sv-motion') === 'off') return true;
    if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    return false;
  }

  function getMarketInfo() {
    var path = String((global.location && global.location.pathname) || '/');
    var match = /^\/([a-z]{2}-[a-z]{2})(?=\/|$)/i.exec(path);
    var prefix = match ? '/' + match[1].toLowerCase() : '';
    var code = match ? match[1].toLowerCase().split('-')[1] : 'us';
    var qs = getQueryParams();
    var forced = qs.get('sv_test_market');
    if (forced) {
      code = String(forced).trim().toLowerCase();
      if (code === 'uk') code = 'gb';
      if (code === 'ca') prefix = '/en-ca';
      else if (code === 'gb') prefix = '/en-gb';
      else if (code === 'us') prefix = '/en-us';
    }
    return { code: code, prefix: prefix, isCA: code === 'ca' };
  }

  function getSeasonMode() {
    var qs = getQueryParams();
    var forced = qs.get('sv_test_season');
    if (forced === 'warm' || forced === 'cool') return forced;
    var month = new Date().getMonth() + 1;
    return WARM_MONTHS.indexOf(month) >= 0 ? 'warm' : 'cool';
  }

  function withMarketPrefix(rawHref, market) {
    if (!rawHref) return '/';
    if (!market.prefix) return rawHref;
    if (rawHref.charAt(0) === '/' && !/^\/[a-z]{2}-[a-z]{2}\//i.test(rawHref)) {
      return market.prefix + rawHref;
    }
    return rawHref;
  }

  function applyMarketLinks(market) {
    var links = document.querySelectorAll('[data-sv-market-href]');
    for (var i = 0; i < links.length; i++) {
      var raw = links[i].getAttribute('data-sv-market-href') || '';
      links[i].setAttribute('href', withMarketPrefix(raw, market));
    }
  }

  function resolveGuideItems(preset, market, season) {
    var ids = market.isCA ? preset.caSkus : preset.skus;
    var cat = global.SpaceVanta && global.SpaceVanta.catalog;
    var catalogPool = [];
    if (cat && typeof cat.query === 'function') {
      try {
        var res = cat.query({
          eligible: 'scene_hub',
          sceneContext: preset.sceneId,
          market: market.code,
          season: season
        });
        if (res && Array.isArray(res.items)) catalogPool = res.items;
      } catch (_) {}
    }

    var poolMap = Object.create(null);
    for (var i = 0; i < catalogPool.length; i++) {
      var it = catalogPool[i];
      if (!it) continue;
      poolMap[String(it.id || '').toLowerCase()] = it;
      if (it.skuId) poolMap[String(it.skuId).toLowerCase()] = it;
    }

    var resolved = [];
    var seen = Object.create(null);

    for (var j = 0; j < ids.length; j++) {
      var targetId = String(ids[j]).toLowerCase();
      if (season === 'warm' && targetId === 'p3-03') {
        targetId = 'p3-06';
      }
      var item = null;
      if (cat && typeof cat.getById === 'function') {
        item = cat.getById(targetId, { season: season });
      }
      if (!item && poolMap[targetId]) item = poolMap[targetId];
      if (!item && global.SVRoutineDraft && typeof global.SVRoutineDraft.getItem === 'function') {
        item = global.SVRoutineDraft.getItem(targetId);
      }
      if (!item) item = FALLBACK_ITEMS[targetId] || null;
      if (!item) continue;
      if (market.isCA && CA_EDIBLE_POOLS[item.pool]) continue;
      var normId = String(item.id || targetId).toLowerCase();
      if (seen[normId]) continue;
      seen[normId] = true;
      resolved.push({
        id: normId,
        skuId: String(item.skuId || normId).toUpperCase(),
        pool: item.pool || 'pool_4',
        title: item.title || normId,
        maker: item.maker || 'Verified Origin Partner',
        labReportRef: item.labReportRef || item.lab || 'CNAS-ON-FILE',
        swappedFrom: (season === 'warm' && ids[j] === 'p3-03') ? 'P3-03' : null
      });
    }
    return resolved;
  }

  function renderChapters(preset, proseEl, tocEl) {
    if (!proseEl) return;
    proseEl.replaceChildren();
    for (var i = 0; i < preset.chapters.length; i++) {
      var ch = preset.chapters[i];
      var sec = document.createElement('section');
      sec.id = ch.id;
      sec.className = 'sv-ga-chapter';
      sec.setAttribute('data-sv-ga-chapter', '');

      var h2 = document.createElement('h2');
      h2.className = 'sv-ga-h2';
      h2.textContent = ch.title;
      sec.appendChild(h2);

      var p = document.createElement('p');
      p.textContent = ch.body;
      sec.appendChild(p);

      if (ch.specs && ch.specs.length) {
        var box = document.createElement('div');
        box.className = 'sv-ga-spec-box';
        var h3 = document.createElement('h3');
        h3.className = 'sv-ga-h3';
        h3.textContent = ch.specTitle || 'Specifications';
        box.appendChild(h3);

        var ul = document.createElement('ul');
        ul.className = 'sv-ga-spec-list';
        for (var k = 0; k < ch.specs.length; k++) {
          var li = document.createElement('li');
          li.textContent = ch.specs[k];
          ul.appendChild(li);
        }
        box.appendChild(ul);
        sec.appendChild(box);
      }

      proseEl.appendChild(sec);
    }

    if (tocEl) {
      tocEl.replaceChildren();
      for (var t = 0; t < preset.chapters.length; t++) {
        var liT = document.createElement('li');
        var aT = document.createElement('a');
        aT.className = 'sv-ga-toc-link' + (t === 0 ? ' is-active' : '');
        aT.href = '#' + preset.chapters[t].id;
        aT.textContent = preset.chapters[t].title;
        liT.appendChild(aT);
        tocEl.appendChild(liT);
      }
    }
  }

  function renderRoutineLists(items, preset, market, season, labRoute) {
    var compBadge = document.querySelector('[data-sv-ga-market-badge]');
    var compTitle = document.querySelector('[data-sv-ga-comp-title]');
    var compSub = document.querySelector('[data-sv-ga-comp-sub]');
    var compList = document.querySelector('[data-sv-ga-comp-list]');
    var embedBadge = document.querySelector('[data-sv-ga-embed-badge]');
    var embedSub = document.querySelector('[data-sv-ga-embed-sub]');
    var skuGrid = document.querySelector('[data-sv-ga-sku-grid]');

    var modeLabel = market.isCA
      ? 'CA Hardware/Craft Edition (Pool 4 + Pool 5)'
      : (season === 'warm' ? 'May–Sep Warm Guard Active (P3-03 -> P3-06)' : 'Dynamic Pool Synced (' + market.code.toUpperCase() + ')');

    if (compBadge) compBadge.textContent = modeLabel;
    if (embedBadge) embedBadge.textContent = modeLabel;
    if (compTitle) compTitle.textContent = preset.companionTitle;
    if (compSub) compSub.textContent = items.length + ' verified items ready to load into your 6-bay Bundle draft.';
    if (embedSub) {
      embedSub.textContent = market.isCA
        ? 'Canada (/en-ca/) Phase 1 route active: non-food vessels and 48h laser-engraved anchors (Pool 4 + Pool 5) only.'
        : 'Resolved via CatalogFeedAdapter for ' + market.code.toUpperCase() + ' (' + season + ' season) with archived supplier lab dossier links.';
    }

    if (compList) {
      compList.replaceChildren();
      for (var i = 0; i < items.length; i++) {
        var li = document.createElement('li');
        li.className = 'sv-ga-comp-item';
        var sku = document.createElement('span');
        sku.className = 'sv-ga-comp-sku';
        sku.textContent = items[i].skuId + ' · ' + items[i].labReportRef;
        var title = document.createElement('span');
        title.textContent = items[i].title;
        li.appendChild(sku);
        li.appendChild(title);
        compList.appendChild(li);
      }
    }

    if (skuGrid) {
      skuGrid.replaceChildren();
      for (var j = 0; j < items.length; j++) {
        var it = items[j];
        var card = document.createElement('article');
        card.className = 'sv-ga-sku-card';
        card.setAttribute('data-sv-sku', it.skuId);

        var top = document.createElement('div');
        top.className = 'sv-ga-sku-top';
        var codeSpan = document.createElement('strong');
        codeSpan.textContent = it.skuId;
        var poolSpan = document.createElement('span');
        poolSpan.textContent = it.swappedFrom ? 'Warm Swap (from ' + it.swappedFrom + ')' : it.pool.replace('_', ' ').toUpperCase();
        top.appendChild(codeSpan);
        top.appendChild(poolSpan);

        var h3 = document.createElement('h3');
        h3.className = 'sv-ga-sku-title';
        h3.textContent = it.title;

        var maker = document.createElement('p');
        maker.className = 'sv-ga-sku-maker';
        maker.textContent = 'Origin maker: ' + it.maker;

        var labP = document.createElement('p');
        labP.className = 'sv-ga-sku-lab';
        var labA = document.createElement('a');
        labA.className = 'sv-ga-link';
        labA.href = withMarketPrefix(labRoute, market) + '#' + encodeURIComponent(it.skuId);
        labA.textContent = 'Supplier Dossier: ' + it.labReportRef;
        labP.appendChild(labA);

        card.appendChild(top);
        card.appendChild(h3);
        card.appendChild(maker);
        card.appendChild(labP);
        skuGrid.appendChild(card);
      }
    }
  }

  function writeDraftToBus(items, preset, market) {
    var bays = [];
    for (var i = 0; i < 6; i++) {
      bays.push(items[i] ? items[i].id : null);
    }
    var payload = {
      version: 2,
      sourceScene: preset.sceneId,
      sourceGuide: preset.id,
      market: market.code,
      bays: bays,
      crossPoolIds: [],
      engravingPlain: true,
      engravingText: '',
      updatedAt: new Date().toISOString()
    };

    try {
      if (global.SVRoutineDraft && typeof global.SVRoutineDraft.syncFromExternalBays === 'function') {
        global.SVRoutineDraft.syncFromExternalBays(bays, preset.sceneId);
      } else {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      }
      // Guarantee localStorage['sv_routine_draft_v1'] is present even if SVRoutineDraft was absent or filtered
      if (!global.localStorage.getItem(STORAGE_KEY)) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      }
      return { ok: true, count: items.length };
    } catch (_) {
      return { ok: false, count: items.length };
    }
  }

  function bindToc(tocEl) {
    if (!tocEl) return;
    tocEl.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('.sv-ga-toc-link') : null;
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (href.charAt(0) !== '#') return;
      var target = document.getElementById(href.slice(1));
      if (!target) return;
      ev.preventDefault();
      var links = tocEl.querySelectorAll('.sv-ga-toc-link');
      for (var i = 0; i < links.length; i++) {
        links[i].classList.remove('is-active');
      }
      a.classList.add('is-active');
      target.scrollIntoView({ behavior: isMotionOff() ? 'auto' : 'smooth', block: 'start' });
    });
  }

  function boot() {
    var mainEl = document.querySelector('[data-sv-module="sv_guide_article_main_v01"]');
    var embedEl = document.querySelector('[data-sv-module="sv_guide_routine_embed_v01"]');
    if (!mainEl) return;

    if (isMotionOff()) {
      document.documentElement.setAttribute('data-sv-motion', 'off');
    }

    var market = getMarketInfo();
    var season = getSeasonMode();
    applyMarketLinks(market);

    var qs = getQueryParams();
    var hasNative = mainEl.getAttribute('data-has-native-article') === 'true';
    var defaultPresetId = qs.get('sv_guide') || mainEl.getAttribute('data-default-preset') || 'coffee-30cm';
    if (!GUIDE_PRESETS[defaultPresetId]) defaultPresetId = 'coffee-30cm';

    var currentPreset = GUIDE_PRESETS[defaultPresetId];
    var currentItems = [];
    var bundlesRoute = mainEl.getAttribute('data-bundles-route') || '/pages/bundles';
    var labRoute = mainEl.getAttribute('data-lab-route') || '/pages/quality-lab-reports';

    var tocEl = mainEl.querySelector('[data-sv-ga-toc-list]');
    var proseEl = mainEl.querySelector('[data-sv-ga-prose]');
    var mtoNoteEl = embedEl ? embedEl.querySelector('[data-sv-ga-mto-note]') : null;
    var schemaShowMto = embedEl ? embedEl.getAttribute('data-show-mto-note') !== 'false' : true;

    bindToc(tocEl);

    function applyPreset(presetId) {
      currentPreset = GUIDE_PRESETS[presetId] || GUIDE_PRESETS['coffee-30cm'];

      var presetBtns = mainEl.querySelectorAll('[data-sv-ga-preset]');
      for (var i = 0; i < presetBtns.length; i++) {
        presetBtns[i].setAttribute('aria-pressed', presetBtns[i].getAttribute('data-sv-ga-preset') === currentPreset.id ? 'true' : 'false');
      }

      if (!hasNative) {
        var crumb = mainEl.querySelector('[data-sv-ga-crumb-title]');
        var rt = mainEl.querySelector('[data-sv-ga-readtime]');
        var h1 = mainEl.querySelector('[data-sv-ga-h1]');
        var dek = mainEl.querySelector('[data-sv-ga-dek]');
        var cap = mainEl.querySelector('[data-sv-ga-figcaption]');
        if (crumb) crumb.textContent = currentPreset.crumb;
        if (rt) rt.textContent = currentPreset.readTime;
        if (h1) h1.textContent = currentPreset.h1;
        if (dek) dek.textContent = currentPreset.dek;
        if (cap) cap.textContent = currentPreset.caption;
        renderChapters(currentPreset, proseEl, tocEl);
      }

      if (mtoNoteEl) {
        var shouldShowMto = hasNative ? schemaShowMto : (schemaShowMto && currentPreset.showMtoNote);
        if (shouldShowMto) mtoNoteEl.removeAttribute('hidden');
        else mtoNoteEl.setAttribute('hidden', '');
      }

      currentItems = resolveGuideItems(currentPreset, market, season);
      renderRoutineLists(currentItems, currentPreset, market, season, labRoute);
    }

    var presetBar = mainEl.querySelector('[data-sv-ga-preset-bar]');
    if (presetBar) {
      presetBar.addEventListener('click', function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest('[data-sv-ga-preset]') : null;
        if (!btn) return;
        applyPreset(btn.getAttribute('data-sv-ga-preset'));
      });
    }

    function handleDraftClick(feedbackSelector) {
      var res = writeDraftToBus(currentItems, currentPreset, market);
      var msg = res.ok
        ? 'Loaded ' + res.count + ' verified items into sv_routine_draft_v1 for Bundle Box.'
        : 'Draft prepared (' + res.count + ' items).';
      var fb = document.querySelector(feedbackSelector);
      if (fb) fb.textContent = msg;
      if (qs.get('sv_draft_stay') !== '1' && global.location && /^https?:$/.test(global.location.protocol)) {
        // Navigate to /{market}/pages/bundles unless test stay flag is active
        if (qs.get('sv_no_nav') !== '1') {
          global.location.assign(withMarketPrefix(bundlesRoute, market));
        }
      }
    }

    var compCta = mainEl.querySelector('[data-sv-ga-load-draft]');
    if (compCta) {
      compCta.addEventListener('click', function () {
        handleDraftClick('[data-sv-ga-draft-feedback]');
      });
    }

    var embedCta = embedEl ? embedEl.querySelector('[data-sv-ga-embed-cta]') : null;
    if (embedCta) {
      embedCta.addEventListener('click', function () {
        handleDraftClick('[data-sv-ga-embed-feedback]');
      });
    }

    applyPreset(defaultPresetId);

    if (global.SpaceVanta && global.SpaceVanta.catalog && typeof global.SpaceVanta.catalog.subscribe === 'function') {
      global.SpaceVanta.catalog.subscribe(function () {
        currentItems = resolveGuideItems(currentPreset, market, season);
        renderRoutineLists(currentItems, currentPreset, market, season, labRoute);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
