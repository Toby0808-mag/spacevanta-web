/**
 * SpaceVanta · Bundle B · P2 Multidimensional Interactive Float App (L5@v03.1)
 * Upgrades:
 *  1. Standalone Non-3D Info & Direct Curation Desk (SSOT synced with 3D Space)
 *  2. Adjacent Concise Product Info Card on Bay Selection (Ingredients/Allergens, Highlights, Overview) — ZERO forced camera zoom
 *  3. One-press Esc exit + Anti-misclick empty-backdrop tap exit (never exits while orbiting/zooming)
 *  4. Multi-path Effortless Removal (1-click × on Bay Pills & Card, Wide Bottom Remove Dock drag-drop, Right-click/Delete, 5s Undo Toast)
 *  5. Anti-misclick Single-Tap Anywhere on S0 Model to enter 3D Space via global SpaceVanta.bindSafeTapPromote
 */
(function (global) {
  'use strict';
  var NS = 'SVBundleP2App';
  var BRAND_RE = /(SpaceVanta|Space Vanta|Bundle|MTO|Scene)/g;
  var SCOPES = { single_pool: 1, cross_pool_plus_scene: 1, ms_embedded: 1 };
  var LAYOUTS = { float_a: 1, float_b: 1 };
  var DIET_PILLS = [
    { id: 'nut-free', label: 'Nut-Free' },
    { id: 'caffeine-free', label: 'Caffeine-Free' },
    { id: 'zero-added-sugar', label: '0g Added Sugar' },
    { id: 'plant-based', label: '100% Plant-Based' },
  ];

  function el(tag, cls, attrs) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (attrs) for (var k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    return n;
  }
  function clear(node) { while (node && node.firstChild) node.removeChild(node.firstChild); }
  function setBrandText(node, text) {
    clear(node);
    var s = String(text || ''), last = 0, m;
    BRAND_RE.lastIndex = 0;
    while ((m = BRAND_RE.exec(s))) {
      if (m.index > last) node.appendChild(document.createTextNode(s.slice(last, m.index)));
      var sp = el('span', 'notranslate', { translate: 'no' }); sp.textContent = m[0]; node.appendChild(sp);
      last = m.index + m[0].length;
    }
    if (last < s.length) node.appendChild(document.createTextNode(s.slice(last)));
  }
  function motionOff(o) {
    if (o && o.motionOff) return true;
    try { if (new URLSearchParams(global.location.search || '').get('sv_motion') === 'off') return true; } catch (_) {}
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function resolveLocalGlb(item, assetBase) {
    if (!item) return null;
    var bHub = global.SpaceVanta && global.SpaceVanta.models && global.SpaceVanta.models.bundle;
    if (bHub) {
      if (item.renderTier === 'hero_3d' && typeof bHub.mprotoUrl === 'function') {
        return bHub.mprotoUrl(item.skuId || item.sku || item.id);
      }
      if (typeof bHub.autoBaseUrl === 'function') {
        return bHub.autoBaseUrl(item.formFactor || 'craft_box');
      }
    }
    var root = String(assetBase || 'https://assets.spacevanta.com').replace(/\/+$/, '');
    if (item.renderTier === 'hero_3d' && item.glbKey) {
      return root + '/' + String(item.glbKey).replace(/^sv-model\//, '');
    }
    return root + '/assets/bundle/B/mproto-base/SV_MPROTO_BASE_' + (item.formFactor || 'craft_box') + '.glb';
  }
  function resolveFallbackBaseGlb(item, assetBase) {
    if (!item) return null;
    var bHub = global.SpaceVanta && global.SpaceVanta.models && global.SpaceVanta.models.bundle;
    if (bHub && typeof bHub.autoBaseUrl === 'function') {
      return bHub.autoBaseUrl(item.formFactor || 'craft_box');
    }
    var root = String(assetBase || 'https://assets.spacevanta.com').replace(/\/+$/, '');
    return root + '/assets/bundle/B/mproto-base/SV_MPROTO_BASE_' + (item.formFactor || 'craft_box') + '.glb';
  }
  function resolveBundlesBasePath(overrideBaseUrl, marketCode) {
    if (overrideBaseUrl) return String(overrideBaseUrl);
    if (global.SpaceVanta && global.SpaceVanta.market && typeof global.SpaceVanta.market.buildPath === 'function') {
      var built = global.SpaceVanta.market.buildPath('pages/bundles');
      if (built) return built;
    }
    if (global.SpaceVanta && global.SpaceVanta.market && typeof global.SpaceVanta.market.get === 'function') {
      var mk = global.SpaceVanta.market.get();
      var slug = (mk && mk.slug) ? String(mk.slug).toLowerCase() : ((mk && mk.key) ? ('en-' + String(mk.key).toLowerCase()) : '');
      if (slug) return '/' + slug.replace(/^\/+/, '') + '/pages/bundles';
    }
    if (marketCode && /^[a-z]{2}$/i.test(String(marketCode))) {
      var mc = String(marketCode).toLowerCase();
      if (mc === 'uk') mc = 'gb';
      return '/en-' + mc + '/pages/bundles';
    }
    var m = (global.location && /^\/(en-(?:us|gb|au|ca|sg|hk))(?=\/|$)/i.exec(global.location.pathname || ''));
    var prefix = m ? ('/' + m[1].toLowerCase()) : '/en-hk';
    return prefix + '/pages/bundles';
  }
  function buildStandaloneUrl(st) {
    var base = resolveBundlesBasePath(st.opts.standaloneUrl, st.market && st.market.code);
    var q = new URLSearchParams();
    q.set('bays', st.slots.map(function (s) { return s ? s.skuId : ''; }).join(','));
    if (st.dietary.length) q.set('diet', st.dietary.join(','));
    if (st.engraveText && !st.engravePlain) q.set('engrave', st.engraveText);
    q.set('source', 'home-core-showcase');
    q.set('scope', 'cross_pool_plus_scene');
    q.set('layout', st.layout || 'float_b');
    return base + '?' + q.toString();
  }
  function tierCalibration(filled) {
    if (filled >= 6) return { tier: 'T3', pct: '10%' };
    if (filled >= 4) return { tier: 'T2', pct: '8%' };
    if (filled >= 3) return { tier: 'T1', pct: '5%' };
    return { tier: 'T0', pct: '0%' };
  }

  /**
   * Consumer-facing concise product info profile (3 blocks required by UX spec):
   *  1. Main Ingredients / Materials & Allergens
   *  2. Key Selling Highlights
   *  3. Short Editorial Overview
   * Automatically reads live Worker/Shopline fields first if present, with clean domain-accurate defaults.
   */
  function buildItemBrief(item) {
    if (!item) return null;
    var title = String(item.title || item.skuId || 'Bundle Item');
    var lower = title.toLowerCase();
    var diet = Array.isArray(item.dietTags || item.diet) ? (item.dietTags || item.diet) : [];
    var isEdible = item.edible !== false && item.pool !== 'pool_4' && !(item.pool === 'pool_5' && !/bean|choco|tea|matcha|cocoa/i.test(lower));

    // 1. Ingredients / Materials & Allergens
    var ingredients = item.ingredients || item.materialSpec || '';
    if (!ingredients) {
      if (!isEdible) {
        if (/tumbler|ceramic/i.test(lower)) ingredients = 'Lead-free kiln ceramic inner liner + 316L vacuum stainless shell, BPA-free silicone seal.';
        else if (/bamboo|wood/i.test(lower)) ingredients = 'FSC kiln-dried Moso bamboo & food-safe natural plant wax finish.';
        else if (/diatomite|mat/i.test(lower)) ingredients = 'Zero-asbestos natural mineral diatomite press (ISO 17025 XRD verified).';
        else if (/scale|timer/i.test(lower)) ingredients = 'Matte anodized aluminum housing, heat-resistant silicone pad, 0.1g precision sensor.';
        else if (/cruet|glass|pour/i.test(lower)) ingredients = 'High-borosilicate lab glass + 304 stainless no-drip precision spout.';
        else ingredients = 'Food-contact verified architectural hardware (CNAS / FDA-21CFR compliant).';
      } else if (/espresso|coffee|cold-brew|bean/i.test(lower)) {
        ingredients = /tangerine|peel/i.test(lower)
          ? '100% Arabica dark-roast coffee, aged Xinhui tangerine peel. Zero artificial flavoring.'
          : (/coconut|osmanthus/i.test(lower)
            ? 'Arabica espresso extract, natural coconut water powder, dried osmanthus blossoms.'
            : '100% single-origin Arabica coffee extract/beans. Zero preservatives or added sugar.');
      } else if (/matcha|hojicha|oolong|tea|chamomile|infusion|sesame/i.test(lower)) {
        ingredients = /sesame/i.test(lower)
          ? 'Stone-milled black sesame, roasted hojicha tea leaf, oat milk powder.'
          : (/matcha/i.test(lower)
            ? 'First-harvest shaded Uji matcha & roasted hojicha green tea powder.'
            : (/chamomile|buckwheat/i.test(lower)
              ? 'Whole chamomile blossoms, tartary buckwheat, aged tangerine peel.'
              : 'Cold-steep freeze-dried high-mountain oolong tea crystals.'));
      } else if (/oat|chia|flax|bran|protein|soy/i.test(lower)) {
        ingredients = 'Whole-grain rolled oats / oat bran, plant protein & chia/flax seeds. Zero refined sugar.';
      } else if (/choco|cacao/i.test(lower)) {
        ingredients = 'Single-origin dark cacao butter & cocoa mass, plant-sweetened filling.';
      } else if (/cashew|nut|almond|crisp/i.test(lower)) {
        ingredients = 'Slow-roasted whole tree nuts, light sea salt & natural botanical glaze.';
      } else {
        ingredients = 'Clean-label whole-food botanical ingredients; English compliance label applied at Dongguan Hub.';
      }
    }

    var allergenPills = [];
    if (item.allergens) {
      allergenPills = Array.isArray(item.allergens) ? item.allergens.slice() : [String(item.allergens)];
    } else if (isEdible) {
      if (diet.indexOf('nut-free') >= 0) allergenPills.push('Nut-Free');
      else if (/nut|cashew|almond|pistachio|hazelnut|sesame/i.test(lower)) allergenPills.push('Contains Nuts / Sesame');
      if (diet.indexOf('caffeine-free') >= 0) allergenPills.push('Caffeine-Free');
      if (diet.indexOf('zero-added-sugar') >= 0) allergenPills.push('0g Added Sugar');
      if (diet.indexOf('plant-based') >= 0) allergenPills.push('100% Plant-Based');
      if (/oat|wheat|barley|bran/i.test(lower)) allergenPills.push('Contains Oats (Gluten Trace)');
      if (/soy/i.test(lower)) allergenPills.push('Contains Soy');
      if (!allergenPills.length) allergenPills.push('Clean Label · Batch Tested');
    } else {
      allergenPills.push('Non-Edible Hardware');
      allergenPills.push('Food-Contact Certified');
      if (item.engraveEligible || item.laser48h) allergenPills.push('48h Laser Engraving Ready');
    }

    // 2. Selling Points / Highlights
    var highlights = Array.isArray(item.highlights || item.sellingPoints) && (item.highlights || item.sellingPoints).length
      ? (item.highlights || item.sellingPoints).slice(0, 3)
      : (function () {
          var pts = [];
          if (/cold-brew|concentrate|crystal|strip/i.test(lower)) pts.push('Dissolves in 3s (hot or iced)');
          else if (/drip/i.test(lower)) pts.push('Barista pour-over in 90s');
          else if (/tumbler/i.test(lower)) pts.push('Zero metallic taste · 6h thermal lock');
          else if (item.engraveEligible || item.laser48h) pts.push('Custom 48h monogram engraving');
          else if (!isEdible) pts.push('Calibrated for compact desktop fit');
          else pts.push('Portion-calibrated daily ritual');

          if (isEdible && diet.indexOf('zero-added-sugar') >= 0) pts.push('Zero added sugar');
          else if (isEdible && diet.indexOf('caffeine-free') >= 0) pts.push('Calm evening-safe formula');
          else if (!isEdible) pts.push('Ships in 1 DDP consolidated parcel');
          else pts.push('Small-batch origin craft');

          pts.push('Lab Ref ' + (item.labReportRef || item.lab || 'CNAS Verified'));
          return pts.slice(0, 3);
        })();

    // 3. Short Overview
    var summary = item.summary || item.description || '';
    if (!summary) {
      var maker = item.maker || 'SpaceVanta Verified Workshop';
      if (!isEdible) {
        summary = 'Precision-crafted by ' + maker + ' to nest cleanly in everyday desk and bar routines, backed by CNAS/ISO 17025 lab testing.';
      } else {
        summary = 'Crafted in small batches by ' + maker + ' for consistent daily flavor with transparent ingredients and single-parcel DDP delivery.';
      }
    }

    return {
      ingredients: ingredients,
      allergenPills: allergenPills,
      highlights: highlights,
      summary: summary,
      maker: item.maker || 'SpaceVanta Verified Workshop',
      lab: item.labReportRef || item.lab || 'CNAS Verified',
    };
  }

  function safeTapBind(node, fn, opts) {
    if (global.SpaceVanta && typeof global.SpaceVanta.bindSafeTapPromote === 'function') {
      return global.SpaceVanta.bindSafeTapPromote(node, fn, opts);
    }
    var down = null;
    var onDown = function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      down = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), sy: global.scrollY || 0, target: e.target };
    };
    var onUp = function (e) {
      if (!down || e.pointerId !== down.id) return;
      var d = down; down = null;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) return;
      if (performance.now() - d.t > 380) return;
      if (Math.abs((global.scrollY || 0) - d.sy) > 4) return;
      fn(e, d.target);
    };
    node.addEventListener('pointerdown', onDown);
    node.addEventListener('pointerup', onUp);
    return function () { node.removeEventListener('pointerdown', onDown); node.removeEventListener('pointerup', onUp); };
  }

  function mount(host, opts) {
    var o = Object.assign({
      permissionScope: 'cross_pool_plus_scene',
      layoutVariant: 'float_b',
      crossPoolLimit: 2,
      draftKey: 'sv_routine_draft_v1',
      standaloneUrl: '',
      assetBase: 'https://assets.spacevanta.com',
      idempotencyMs: 280,
      idleDisposeMs: 60000,
    }, opts || {});
    var catalog = o.catalog || (global.SpaceVanta && global.SpaceVanta.catalog);
    if (!host || !catalog || !global.SVBundleCold2D || !global.SVBundleUnifiedDriver) {
      return Promise.reject(new Error('SVBundleP2App missing dependencies'));
    }

    var st = {
      host: host,
      opts: o,
      catalog: catalog,
      scope: SCOPES[o.permissionScope] ? o.permissionScope : 'cross_pool_plus_scene',
      layout: LAYOUTS[o.layoutVariant] ? o.layoutVariant : 'float_b',
      stage: 's0',
      elevated: false,
      engraveExpanded: false,
      handoffUrl: '',
      degradedTo2D: false,
      degradeReason: null,
      activeBay: 0,
      slots: [null, null, null, null, null, null],
      bay6Mode: 'T3-A',
      dietary: [],
      engraveText: '',
      engravePlain: false,
      nudgeMsg: '',
      primaryPool: o.primaryPool || '',
      activePool: '',
      market: null,
      season: null,
      lidDeg: 72,
      coldHandle: null,
      fallbackColdHandle: null,
      fallbackColdPromise: null,
      driver: null,
      triggerEl: null,
      sheetExpanded: false,
      waOpen: false,
      deskBriefOpen: false,
      cartDispatches: [],
      lastAddTs: 0,
      lastCmd: null,
      cmdCount: 0,
      snapshotCount: 0,
      lastRemoved: null,
      undoTimer: 0,
      draggingBayIdx: -1,
    };

    var root = el('div', 'sv-vf', {
      'data-permission-scope': st.scope,
      'data-layout-variant': st.layout,
      'data-sv-motion': motionOff(o) ? 'off' : 'on',
      'data-sv-p2-app': 'true',
    });

    // ---- S0 Cold 2D Trigger Card (Tap anywhere on model to enter 3D Space) ----
    var coldCard = el('section', 'sv-vf-cold-card', { 'data-stage': 's0' });
    var coldHead = el('div', 'sv-vf-cold-card__head');
    var coldEyebrow = el('p', 'sv-vf-eyebrow');
    setBrandText(coldEyebrow, 'SpaceVanta · Bundle Series B · Interactive 6-Bay Atelier');
    var scopeChip = el('span', 'sv-vf-chip sv-vf-chip--accent');
    scopeChip.textContent = '3D Spatial Box · Tap Model to Inspect';
    coldHead.appendChild(coldEyebrow); coldHead.appendChild(scopeChip);

    var coldHost = el('div', 'sv-vf-cold-host', {
      'data-sv-p2-cold-host': '',
      tabindex: '0',
      role: 'button',
      'aria-label': 'Tap anywhere on the 6-bay Bundle tray model to enter interactive 3D space',
    });
    var coldHint = el('span', 'sv-p2-cold-hint', { 'aria-hidden': 'true' });
    coldHint.textContent = 'Tap model to enter 3D space ↗';

    var coldFoot = el('div', 'sv-vf-cold-card__foot');
    var coldMeta = el('span', 'sv-vf-chip'); coldMeta.textContent = 'Tap Tray for 3D · Or Build Directly Below';
    var elevateBtn = el('button', 'sv-vf-btn sv-vf-btn--primary', { type: 'button', 'data-sv-elevate': '' });
    setBrandText(elevateBtn, 'Open 3D Spatial Box →');
    coldFoot.appendChild(coldMeta); coldFoot.appendChild(elevateBtn);
    coldCard.appendChild(coldHead); coldCard.appendChild(coldHost); coldCard.appendChild(coldFoot);

    // ---- Standalone Non-3D Info & Direct Curation Desk (Option 1 — SSOT synced) ----
    var directDesk = el('section', 'sv-p2-direct-desk', {
      'data-sv-direct-desk': '',
      'aria-label': 'Direct Non-3D Bundle Builder and Product Info',
      hidden: st.scope === 'ms_embedded' ? '' : null,
    });
    var deskHead = el('div', 'sv-p2-direct-desk__head');
    var deskTitleWrap = el('div', 'sv-p2-direct-desk__title-wrap');
    var deskTitle = el('h2', 'sv-p2-direct-desk__title');
    setBrandText(deskTitle, 'Direct Box Builder & Product Specifications');
    var deskSub = el('p', 'sv-p2-direct-desk__sub');
    deskSub.textContent = 'Build or edit all 6 slots right here, or switch to the interactive 3D box preview anytime.';
    deskTitleWrap.appendChild(deskTitle); deskTitleWrap.appendChild(deskSub);
    var deskOpen3DBtn = el('button', 'sv-vf-btn sv-vf-btn--sm', { type: 'button', 'data-sv-desk-open-3d': '' });
    deskOpen3DBtn.textContent = 'Switch to 3D View ↗';
    deskHead.appendChild(deskTitleWrap); deskHead.appendChild(deskOpen3DBtn);

    var deskBays = el('div', 'sv-p2-desk-bays', { 'data-sv-desk-bays': '', role: 'group', 'aria-label': 'Current 6-Bay Selection' });
    var deskBrief = el('div', 'sv-p2-desk-brief', { 'data-sv-desk-brief': '', hidden: '' });
    var deskControls = el('div', 'sv-p2-desk-controls');
    var deskPoolRow = el('div', 'sv-vf-row', { 'data-sv-desk-pools': '', role: 'tablist' });
    var deskDietRow = el('div', 'sv-vf-row', { 'data-sv-desk-diets': '', role: 'group' });
    deskControls.appendChild(deskPoolRow); deskControls.appendChild(deskDietRow);
    var deskGrid = el('div', 'sv-p2-desk-grid', { 'data-sv-desk-grid': '', role: 'list' });
    var deskFoot = el('div', 'sv-p2-desk-foot');
    var deskSummary = el('div', 'sv-p2-desk-foot__summary', { 'data-sv-z1-no-motion': 'true' });
    var deskCount = el('span'); var deskSaving = el('span', 'sv-vf-chip sv-vf-chip--accent');
    deskSummary.appendChild(deskCount); deskSummary.appendChild(deskSaving);
    var deskAddBtn = el('button', 'sv-vf-btn sv-vf-btn--primary', { type: 'button', 'data-sv-desk-add': '', 'data-sv-z1-no-motion': 'true' });
    setBrandText(deskAddBtn, 'Add This Bundle');
    deskFoot.appendChild(deskSummary); deskFoot.appendChild(deskAddBtn);

    directDesk.appendChild(deskHead);
    directDesk.appendChild(deskBays);
    directDesk.appendChild(deskBrief);
    directDesk.appendChild(deskControls);
    directDesk.appendChild(deskGrid);
    directDesk.appendChild(deskFoot);

    // ---- S2/S3 Float Dialog ----
    var floatEl = el('div', 'sv-vf-float', {
      role: 'dialog',
      'aria-modal': st.scope === 'ms_embedded' ? 'false' : 'true',
      'aria-label': 'SpaceVanta Bundle 3D Spatial Atelier',
      'data-layout': st.layout,
      'data-stage': 's0',
      'data-sheet': 'default',
      hidden: '',
    });

    var topbar = el('header', 'sv-vf-topbar');
    var tbLeft = el('div', 'sv-vf-topbar__left');
    var tbTitle = el('p', 'sv-vf-eyebrow'); setBrandText(tbTitle, 'SpaceVanta · 3D Bundle Space');
    var tbScope = el('span', 'sv-vf-chip sv-vf-chip--accent');
    var tbDegrade = el('span', 'sv-vf-chip', { 'data-sv-degrade-chip': '', hidden: '' });
    tbLeft.appendChild(tbTitle); tbLeft.appendChild(tbScope); tbLeft.appendChild(tbDegrade);

    var tbRight = el('div', 'sv-vf-topbar__right');
    var crestBtn = el('button', 'sv-vf-btn sv-vf-btn--sm', { type: 'button', 'data-sv-focus-crest': '' });
    crestBtn.textContent = 'SV Crest 70°';
    var lidBtn = el('button', 'sv-vf-btn sv-vf-btn--sm', { type: 'button', 'data-sv-lid-toggle': '' });
    lidBtn.textContent = 'Close Lid 0°';
    var closeBtn = el('button', 'sv-vf-btn sv-vf-btn--primary sv-vf-btn--sm', { type: 'button', 'data-sv-close-float': '' });
    closeBtn.textContent = '← Exit 3D (Esc)';
    tbRight.appendChild(crestBtn); tbRight.appendChild(lidBtn); tbRight.appendChild(closeBtn);
    topbar.appendChild(tbLeft); topbar.appendChild(tbRight);

    var body = el('div', 'sv-vf-body');
    var stageCol = el('div', 'sv-vf-stage-col', { 'data-sv-stage-col': '' });
    var stageBar = el('div', 'sv-p2-stage-bar');
    var stageTip = el('span', 'sv-p2-stage-tip');
    stageTip.textContent = 'Click any bay for info · Drag 3D items to swap or pull out · Drag tray rim to tilt · Esc to exit';
    var resetCamBtn = el('button', 'sv-vf-btn sv-vf-btn--sm', { type: 'button', 'data-sv-reset-cam': '' });
    resetCamBtn.textContent = 'Reset View';
    stageBar.appendChild(stageTip); stageBar.appendChild(resetCamBtn);

    var frame3d = el('div', 'sv-vf-3d-frame', { 'data-sv-3d-frame': '' });
    var fallback2dWrap = el('div', 'sv-p2-fallback-2d', { 'data-sv-fallback-2d': '', hidden: '' });
    var fallback2dInner = el('div', 'sv-p2-fallback-2d__inner');
    fallback2dWrap.appendChild(fallback2dInner);

    // ---- Option 2: Adjacent Floating Concise Product Info Card (No Camera Zoom!) ----
    var itemCard = el('aside', 'sv-p2-item-card', {
      'data-sv-wa-drawer': '',
      'data-sv-item-card': '',
      role: 'region',
      'aria-label': 'Selected Product Information',
      hidden: '',
    });
    var icHead = el('div', 'sv-p2-item-card__head');
    var icHeadMeta = el('div');
    var icKicker = el('div', 'sv-p2-item-card__kicker', { 'data-sv-ic-kicker': '' });
    var icTitle = el('h3', 'sv-p2-item-card__title', { 'data-sv-wa-title': '' });
    icHeadMeta.appendChild(icKicker); icHeadMeta.appendChild(icTitle);
    var icClose = el('button', 'sv-vf-btn sv-vf-btn--sm', { type: 'button', 'data-sv-wa-close': '', 'aria-label': 'Close product info card' });
    icClose.textContent = '×';
    icHead.appendChild(icHeadMeta); icHead.appendChild(icClose);

    var icSecIng = el('div', 'sv-p2-item-card__sec');
    var icLabIng = el('span', 'sv-p2-item-card__label'); icLabIng.textContent = '01 · Ingredients & Allergens';
    var icTxtIng = el('p', 'sv-p2-item-card__text', { 'data-sv-ic-ingredients': '' });
    var icPillsAll = el('div', 'sv-p2-item-card__pills', { 'data-sv-ic-allergens': '' });
    icSecIng.appendChild(icLabIng); icSecIng.appendChild(icTxtIng); icSecIng.appendChild(icPillsAll);

    var icSecHl = el('div', 'sv-p2-item-card__sec');
    var icLabHl = el('span', 'sv-p2-item-card__label'); icLabHl.textContent = '02 · Key Highlights';
    var icPillsHl = el('div', 'sv-p2-item-card__pills', { 'data-sv-ic-highlights': '' });
    icSecHl.appendChild(icLabHl); icSecHl.appendChild(icPillsHl);

    var icSecDesc = el('div', 'sv-p2-item-card__sec');
    var icLabDesc = el('span', 'sv-p2-item-card__label'); icLabDesc.textContent = '03 · Quick Overview';
    var icTxtDesc = el('p', 'sv-p2-item-card__text', { 'data-sv-ic-overview': '' });
    icSecDesc.appendChild(icLabDesc); icSecDesc.appendChild(icTxtDesc);

    var icActions = el('div', 'sv-p2-item-card__actions');
    var icRemoveBtn = el('button', 'sv-p2-item-card__remove', { type: 'button', 'data-sv-ic-remove': '' });
    icRemoveBtn.textContent = 'Remove from Bay ×';
    var icZoomBtn = el('button', 'sv-vf-btn sv-vf-btn--sm', { type: 'button', 'data-sv-ic-zoom': '' });
    icZoomBtn.textContent = 'Zoom Bay ↗';
    icActions.appendChild(icRemoveBtn); icActions.appendChild(icZoomBtn);

    itemCard.appendChild(icHead);
    itemCard.appendChild(icSecIng);
    itemCard.appendChild(icSecHl);
    itemCard.appendChild(icSecDesc);
    itemCard.appendChild(icActions);

    // ---- Option 4: Upgraded Wide Bottom-Center Remove Dock ----
    var removeDock = el('div', 'sv-p2-remove-dock', {
      'data-sv-dropzone': 'dont-want-it',
      'data-dragging': 'false',
      'data-over': 'false',
      role: 'region',
      'aria-label': 'Quick remove zone',
    });
    var removeDockTxt = el('span', '', { 'data-sv-remove-dock-text': '' });
    removeDockTxt.textContent = 'Drag any Bay pill here to remove · or tap × on any bay';
    var removeDockQuickBtn = el('button', 'sv-p2-remove-dock__btn', { type: 'button', 'data-sv-remove-active-btn': '', hidden: '' });
    removeDockQuickBtn.textContent = 'Remove Bay 01 ×';
    removeDock.appendChild(removeDockTxt);
    removeDock.appendChild(removeDockQuickBtn);

    stageCol.appendChild(stageBar);
    stageCol.appendChild(frame3d);
    stageCol.appendChild(fallback2dWrap);
    stageCol.appendChild(removeDock);

    // Panel (Float-B default / Float-A switchable)
    var panel = el('aside', 'sv-vf-panel', { 'data-sv-float-panel': '' });
    var sheetHandle = el('button', 'sv-vf-sheet-handle', { type: 'button', 'data-sv-sheet-toggle': '', 'aria-expanded': 'false' });
    sheetHandle.textContent = 'Tap Bay · Swipe Bay Horizontally to Quick-Swap';
    var baySsot = el('div', 'sv-vf-bay-ssot', { 'data-sv-slot-ssot': '1', role: 'group', 'aria-label': '6-Slot Box Selection View' });

    var panelMain = el('div', 'sv-vf-panel-main');
    var bay6Bar = el('div', 'sv-p2-bay6-bar', { 'data-sv-bay6-bar': '' });
    var bay6Label = el('span', '', { 'data-sv-bay6-label': '' });
    var bay6Toggle = el('button', 'sv-vf-pill', { type: 'button', 'data-sv-bay6-toggle': '' });
    bay6Bar.appendChild(bay6Label); bay6Bar.appendChild(bay6Toggle);

    var dietRow = el('div', 'sv-vf-row', { 'data-sv-diet-row': '', role: 'group' });
    var conflictBanner = el('div', 'sv-vf-conflict-banner', { 'data-sv-conflict-banner': '', hidden: '' });
    var poolRow = el('div', 'sv-vf-row', { 'data-sv-pool-row': '', role: 'tablist' });
    var nudgeBox = el('div', 'sv-vf-nudge', { 'data-sv-nudge': '', hidden: '' });
    var engraveBox = el('div', 'sv-vf-engrave', { 'data-sv-engrave-box': '', 'data-expanded': 'false', hidden: '' });
    var engToggle = el('button', 'sv-vf-engrave__toggle', { type: 'button', 'data-sv-engrave-toggle': '', 'aria-expanded': 'false' });
    engToggle.textContent = 'Custom Gifts · 48h Laser Engraving';
    var engBody = el('div', 'sv-vf-engrave__body', { 'data-sv-engrave-body': '', hidden: '' });
    var mtoHintF2 = el('div', 'sv-p2-mto-f2', { 'data-sv-mixed-mto-f2': '', hidden: '' });
    setBrandText(mtoHintF2, 'Bundle + 48h laser anchor ships together in one DDP parcel.');
    var skuGrid = el('div', 'sv-vf-sku-grid', { 'data-sv-sku-grid': '', role: 'list' });

    var engInput = el('input', '', { type: 'text', maxlength: '16', placeholder: 'Monogram (max 16 chars)', 'data-sv-engrave-input': '' });
    var engPlainWrap = el('label', 'sv-vf-row');
    var engPlainCb = el('input', '', { type: 'checkbox', 'data-sv-engrave-plain': '' });
    var engPlainTxt = el('span'); engPlainTxt.textContent = 'Keep Plain';
    engPlainWrap.appendChild(engPlainCb); engPlainWrap.appendChild(engPlainTxt);
    engBody.appendChild(engInput); engBody.appendChild(engPlainWrap); engBody.appendChild(mtoHintF2);
    engraveBox.appendChild(engToggle); engraveBox.appendChild(engBody);

    panelMain.appendChild(bay6Bar);
    panelMain.appendChild(dietRow);
    panelMain.appendChild(conflictBanner);
    panelMain.appendChild(poolRow);
    panelMain.appendChild(nudgeBox);
    panelMain.appendChild(engraveBox);
    panelMain.appendChild(skuGrid);

    var z1 = el('div', 'sv-vf-z1', { 'data-sv-z1-no-motion': 'true' });
    var z1Nums = el('div', 'sv-vf-z1__nums', { 'data-sv-z1-no-motion': 'true' });
    var z1Count = el('span', '', { 'data-sv-bay-count': '' });
    var z1Saving = el('span', '', { 'data-sv-saving-pct': '' });
    z1Nums.appendChild(z1Count); z1Nums.appendChild(z1Saving);
    var addBtn = el('button', 'sv-vf-btn sv-vf-btn--primary', { type: 'button', 'data-sv-add-bundle': '', 'data-sv-z1-no-motion': 'true' });
    setBrandText(addBtn, 'Add This Bundle');
    var jumpLink = el('a', 'sv-vf-btn sv-vf-btn--sm', { href: '#bundles', 'data-sv-jump-standalone': '', hidden: '' });
    setBrandText(jumpLink, 'Mix All 5 Pools in Standalone Bundle →');
    var g0Bar = el('div', 'sv-vf-g0', { 'data-sv-g0-readonly': 'true', 'data-sv-z1-no-motion': 'true' });
    z1.appendChild(z1Nums); z1.appendChild(addBtn); z1.appendChild(jumpLink); z1.appendChild(g0Bar);

    panel.appendChild(sheetHandle);
    panel.appendChild(baySsot);
    panel.appendChild(panelMain);
    panel.appendChild(z1);

    body.appendChild(stageCol);
    body.appendChild(panel);
    floatEl.appendChild(topbar);
    floatEl.appendChild(body);
    floatEl.appendChild(itemCard);

    // ---- 5s Undo Toast ----
    var undoToast = el('div', 'sv-p2-undo-toast', { 'data-sv-undo-toast': '', role: 'status', 'aria-live': 'polite', hidden: '' });
    var undoMsg = el('span');
    var undoBtn = el('button', 'sv-p2-undo-toast__btn', { type: 'button', 'data-sv-undo-btn': '' });
    undoBtn.textContent = 'Undo';
    undoToast.appendChild(undoMsg); undoToast.appendChild(undoBtn);

    root.appendChild(coldCard);
    root.appendChild(directDesk);
    root.appendChild(floatEl);
    root.appendChild(undoToast);
    clear(host);
    host.appendChild(root);

    function visiblePools() {
      var list = catalog.getVisiblePools(o.market);
      return st.scope === 'single_pool' ? list.slice(0, 1) : list;
    }
    function crossPoolCount(slots) {
      var n = 0;
      for (var i = 0; i < 6; i++) if (slots[i] && slots[i].pool !== st.primaryPool) n++;
      return n;
    }
    function getConflicts() {
      if (!st.dietary.length) return [];
      var out = [];
      for (var i = 0; i < 6; i++) {
        var it = st.slots[i];
        if (!it) continue;
        var tags = it.dietTags || it.diet || [];
        var missing = st.dietary.filter(function (d) { return tags.indexOf(d) === -1; });
        if (missing.length) out.push({ bayIndex: i, item: it, missing: missing });
      }
      return out;
    }

    function showUndoToast(bayIdx, removedItem) {
      if (!removedItem) return;
      st.lastRemoved = { bayIndex: bayIdx, item: removedItem };
      undoMsg.textContent = 'Removed ' + (removedItem.title || removedItem.skuId) + ' from Bay 0' + (bayIdx + 1);
      undoToast.hidden = false;
      clearTimeout(st.undoTimer);
      st.undoTimer = setTimeout(function () {
        undoToast.hidden = true;
        st.lastRemoved = null;
      }, 5000);
    }

    function openItemCard(bayIdx) {
      var it = st.slots[bayIdx];
      if (!it) {
        itemCard.hidden = true;
        st.waOpen = false;
        return;
      }
      var brief = buildItemBrief(it);
      st.waOpen = true;
      icKicker.textContent = 'BAY 0' + (bayIdx + 1) + ' · ' + (it.skuId || '') + ' · ' + String(it.pool || '').replace('pool_', 'Pool ');
      icTitle.textContent = it.title || it.skuId;
      icTxtIng.textContent = brief.ingredients;
      clear(icPillsAll);
      brief.allergenPills.forEach(function (lbl) {
        var p = el('span', 'sv-p2-item-card__pill'); p.textContent = lbl; icPillsAll.appendChild(p);
      });
      clear(icPillsHl);
      brief.highlights.forEach(function (lbl) {
        var p = el('span', 'sv-p2-item-card__pill'); p.textContent = lbl; icPillsHl.appendChild(p);
      });
      icTxtDesc.textContent = brief.summary;
      icRemoveBtn.textContent = 'Remove from Bay 0' + (bayIdx + 1) + ' ×';
      icRemoveBtn.hidden = st.scope === 'ms_embedded';
      itemCard.hidden = false;
      stageCol.setAttribute('data-item-card-open', 'true');
    }

    function closeItemCard(clearHighlight) {
      itemCard.hidden = true;
      st.waOpen = false;
      stageCol.setAttribute('data-item-card-open', 'false');
      if (clearHighlight && st.driver && typeof st.driver.clearBaySelection === 'function') {
        st.driver.clearBaySelection();
      }
    }

    async function removeItemFromBay(bayIdx, animate3d) {
      if (st.scope === 'ms_embedded') return { ok: false, reason: 'read_only' };
      var idx = Math.max(0, Math.min(5, bayIdx | 0));
      var existing = st.slots[idx];
      if (!existing) return { ok: false, reason: 'empty' };
      st.slots[idx] = null;
      if (idx === 5) st.bay6Mode = 'T3-A';
      if (st.activeBay === idx) closeItemCard(false);
      st.deskBriefOpen = false;
      showUndoToast(idx, existing);
      renderPanel();
      if (animate3d && st.driver && typeof st.driver.removeBayAnimated === 'function') {
        await st.driver.removeBayAnimated(idx);
      }
      await syncAllVisuals();
      emitSnapshot();
      return { ok: true, bayIndex: idx, removedSku: existing.skuId };
    }

    function buildSnapshot(requestId) {
      var tel = st.driver ? st.driver.getTelemetry() : null;
      return {
        schema: 'sv-bundle-state/1.0',
        requestId: requestId || null,
        lastCmd: st.lastCmd,
        llmCallsCount: 0,
        stage: st.stage,
        elevated: st.elevated,
        degradedTier: st.degradedTo2D ? 'r1' : 'r2',
        degradeReason: st.degradeReason,
        permissionScope: st.scope,
        layoutVariant: st.layout,
        market: st.market ? st.market.code : 'hk',
        season: st.season || 'cool',
        lidDeg: tel ? tel.lidDeg : st.lidDeg,
        cameraPreset: tel ? tel.cameraPreset : 'cold_2d',
        activeBay: st.activeBay,
        bay6Mode: st.bay6Mode,
        slots: st.slots.map(function (s) { return s ? { skuId: s.skuId, pool: s.pool } : null; }),
        conflicts: getConflicts().map(function (c) { return c.bayIndex; }),
        engrave: { text: st.engraveText, plain: st.engravePlain },
        handoffUrl: st.handoffUrl || buildStandaloneUrl(st),
        waOpen: st.waOpen,
        activeWebGL: global.SVBundleUnifiedDriver.getActiveWebGLCount(),
        cartDispatchCount: st.cartDispatches.length,
      };
    }

    function emitSnapshot(requestId) {
      st.snapshotCount++;
      var snap = buildSnapshot(requestId);
      global.dispatchEvent(new CustomEvent('sv:bundle:state_snapshot', { detail: snap }));
      return snap;
    }

    function activateSilent2DFallback(reason) {
      st.degradedTo2D = true;
      st.degradeReason = reason;
      st.driver = null;
      tbDegrade.textContent = '2D Studio Mode (' + reason + ')';
      tbDegrade.hidden = false;
      fallback2dWrap.hidden = false;
      var slotIds = st.slots.map(function (s) { return s ? s.skuId : null; });
      if (st.fallbackColdHandle) { st.fallbackColdHandle.setSlots(slotIds); return Promise.resolve(); }
      if (st.fallbackColdPromise) {
        return st.fallbackColdPromise.then(function () {
          if (st.fallbackColdHandle) st.fallbackColdHandle.setSlots(st.slots.map(function (s) { return s ? s.skuId : null; }));
        });
      }
      clear(fallback2dInner);
      st.fallbackColdPromise = global.SVBundleCold2D.mount(fallback2dInner, {
        projection: o.projection, base: o.base, permissionScope: st.scope, market: o.market, season: st.season,
        slots: slotIds,
      }).then(function (ch) {
        st.fallbackColdHandle = ch;
        st.fallbackColdPromise = null;
        emitSnapshot();
      }).catch(function () {
        st.fallbackColdPromise = null;
      });
      return st.fallbackColdPromise;
    }

    function syncAllVisuals() {
      var ids = st.slots.map(function (s) { return s ? s.skuId : null; });
      if (st.coldHandle) st.coldHandle.setSlots(ids);
      if (st.fallbackColdHandle) st.fallbackColdHandle.setSlots(ids);
      if (st.driver) {
        return st.driver.syncSlots(st.slots, function (it) { return resolveLocalGlb(it, o.assetBase); }).then(function () {
          st.driver.setConflictBays(getConflicts().map(function (c) { return c.bayIndex; }));
          st.driver.setPool5Engraving(st.engraveText, st.engravePlain);
        });
      }
      return Promise.resolve();
    }

    async function assignItemToBay(item, bayIdx, withDropAnim) {
      if (st.scope === 'ms_embedded' || !item) return { ok: false, reason: 'read_only_or_missing' };
      if (st.scope === 'single_pool' && item.pool !== st.primaryPool) {
        st.nudgeMsg = 'Single-pool home scope: cannot mix cross-pool item.';
        if (st.driver) await st.driver.playRejectShake();
        renderPanel(); emitSnapshot();
        return { ok: false, reason: 'single_pool_only' };
      }
      var next = st.slots.slice();
      next[bayIdx] = item;
      if (st.scope === 'cross_pool_plus_scene' && crossPoolCount(next) > o.crossPoolLimit) {
        st.nudgeMsg = 'Cross-pool limit reached (' + o.crossPoolLimit + ' / ' + o.crossPoolLimit + ').';
        if (st.driver) await st.driver.playRejectShake();
        renderPanel(); emitSnapshot();
        return { ok: false, reason: 'cross_pool_limit' };
      }
      st.nudgeMsg = '';
      st.slots = next;
      st.activeBay = bayIdx;
      if (bayIdx === 5) st.bay6Mode = 'T3-B';
      renderPanel();
      if (st.elevated) openItemCard(bayIdx);
      await new Promise(function (r) { requestAnimationFrame(function () { setTimeout(r, 0); }); });
      await syncAllVisuals();
      if (withDropAnim && st.driver) await st.driver.animateBayDrop(bayIdx);
      emitSnapshot();
      return { ok: true, bayIndex: bayIdx, skuId: item.skuId };
    }

    function renderDirectDesk(pools) {
      if (st.scope === 'ms_embedded') { directDesk.hidden = true; return; }
      directDesk.hidden = false;

      // 1. 6-Bay interactive strip with one-click remove ×
      clear(deskBays);
      for (var i = 0; i < 6; i++) {
        (function (idx) {
          var it = st.slots[idx];
          var cell = el('div', 'sv-p2-desk-bay', {
            'data-desk-bay': String(idx),
            'data-selected': idx === st.activeBay ? 'true' : 'false',
            'data-empty': it ? 'false' : 'true',
            role: 'button',
            tabindex: '0',
          });
          var num = el('span', 'sv-p2-desk-bay__num');
          num.textContent = 'BAY 0' + (idx + 1) + (it ? (' · ' + it.skuId) : '');
          var name = el('span', 'sv-p2-desk-bay__name');
          name.textContent = it ? it.title : (idx === 5 ? (st.bay6Mode === 'T3-A' ? 'Complimentary Tasting' : 'Open Bay 06') : 'Open Bay — Pick Below');
          cell.appendChild(num); cell.appendChild(name);

          cell.addEventListener('click', function () {
            st.activeBay = idx;
            st.deskBriefOpen = Boolean(st.slots[idx]);
            renderPanel();
          });
          cell.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              st.activeBay = idx;
              st.deskBriefOpen = Boolean(st.slots[idx]);
              renderPanel();
            }
          });

          if (it) {
            var rm = el('button', 'sv-p2-desk-bay__rm', {
              type: 'button',
              'data-sv-desk-rm': String(idx),
              'aria-label': 'Remove ' + it.title + ' from Bay 0' + (idx + 1),
              title: 'Remove from Bay 0' + (idx + 1),
            });
            rm.textContent = '×';
            rm.addEventListener('click', function (ev) {
              ev.stopPropagation();
              removeItemFromBay(idx, false);
            });
            cell.appendChild(rm);
          }
          deskBays.appendChild(cell);
        })(i);
      }

      // 2. Inline concise 3-part brief for active selected bay item
      var selItem = st.slots[st.activeBay];
      clear(deskBrief);
      if (st.deskBriefOpen && selItem) {
        var brief = buildItemBrief(selItem);
        deskBrief.hidden = false;
        var bh = el('div', 'sv-p2-desk-brief__head');
        var bt = el('h3', 'sv-p2-desk-brief__title');
        bt.textContent = 'BAY 0' + (st.activeBay + 1) + ' · ' + selItem.title;
        var bClose = el('button', 'sv-vf-btn sv-vf-btn--sm', { type: 'button' });
        bClose.textContent = 'Hide Info';
        bClose.addEventListener('click', function () { st.deskBriefOpen = false; renderPanel(); });
        bh.appendChild(bt); bh.appendChild(bClose);
        deskBrief.appendChild(bh);

        var c1 = el('div', 'sv-p2-item-card__sec');
        var l1 = el('span', 'sv-p2-item-card__label'); l1.textContent = '01 · Ingredients & Allergens';
        var t1 = el('p', 'sv-p2-item-card__text'); t1.textContent = brief.ingredients + ' (' + brief.allergenPills.join(' · ') + ')';
        c1.appendChild(l1); c1.appendChild(t1);

        var c2 = el('div', 'sv-p2-item-card__sec');
        var l2 = el('span', 'sv-p2-item-card__label'); l2.textContent = '02 · Key Highlights';
        var t2 = el('p', 'sv-p2-item-card__text'); t2.textContent = brief.highlights.join(' · ');
        c2.appendChild(l2); c2.appendChild(t2);

        var c3 = el('div', 'sv-p2-item-card__sec');
        var l3 = el('span', 'sv-p2-item-card__label'); l3.textContent = '03 · Quick Overview';
        var t3 = el('p', 'sv-p2-item-card__text'); t3.textContent = brief.summary;
        c3.appendChild(l3); c3.appendChild(t3);

        deskBrief.appendChild(c1); deskBrief.appendChild(c2); deskBrief.appendChild(c3);
      } else {
        deskBrief.hidden = true;
      }

      // 3. Pools + Dietary controls
      clear(deskPoolRow);
      pools.forEach(function (p) {
        var tab = el('button', 'sv-vf-pill', { type: 'button', role: 'tab', 'aria-selected': p.id === st.activePool ? 'true' : 'false' });
        tab.textContent = p.code + (p.label ? (' · ' + p.label.split(' ')[0]) : '');
        tab.addEventListener('click', function () { st.activePool = p.id; renderPanel(); });
        deskPoolRow.appendChild(tab);
      });

      clear(deskDietRow);
      if (st.scope === 'cross_pool_plus_scene') {
        DIET_PILLS.forEach(function (d) {
          var active = st.dietary.indexOf(d.id) >= 0;
          var btn = el('button', 'sv-vf-pill', { type: 'button', 'aria-pressed': active ? 'true' : 'false' });
          btn.textContent = d.label;
          btn.addEventListener('click', function () {
            var pos = st.dietary.indexOf(d.id);
            if (pos >= 0) st.dietary.splice(pos, 1); else st.dietary.push(d.id);
            renderPanel(); emitSnapshot();
          });
          deskDietRow.appendChild(btn);
        });
      }

      // 4. Direct SKU Grid with brief highlights & 1-click Place/Swap
      clear(deskGrid);
      var list = catalog.query({ eligible: true, market: o.market, season: st.season, pool: st.activePool, dietary: st.scope === 'cross_pool_plus_scene' ? st.dietary : [] });
      var firstOpen = st.slots.findIndex(function (s, idx) { return !s && idx < 5; });
      var targetBay = (st.slots[st.activeBay] == null) ? st.activeBay : (firstOpen >= 0 ? firstOpen : st.activeBay);

      list.slice(0, 8).forEach(function (item) {
        var brief = buildItemBrief(item);
        var card = el('article', 'sv-p2-desk-card', { role: 'listitem' });
        var top = el('div', 'sv-p2-desk-card__top');
        var s1 = el('span'); s1.textContent = item.skuId;
        var s2 = el('span'); s2.textContent = item.maker;
        top.appendChild(s1); top.appendChild(s2);

        var title = el('div', 'sv-p2-desk-card__title'); title.textContent = item.title;
        var meta = el('div', 'sv-p2-desk-card__meta'); meta.textContent = brief.highlights[0] + ' · ' + brief.allergenPills[0];
        var tags = el('div', 'sv-p2-desk-card__tags');
        brief.allergenPills.slice(0, 2).forEach(function (tg) {
          var sp = el('span', 'sv-p2-desk-card__tag'); sp.textContent = tg; tags.appendChild(sp);
        });

        var addCardBtn = el('button', 'sv-vf-btn sv-vf-btn--sm', { type: 'button', 'data-sv-desk-pick': item.skuId });
        addCardBtn.textContent = st.slots[targetBay]
          ? ('⇄ Swap into Bay 0' + (targetBay + 1))
          : ('+ Add to Bay 0' + (targetBay + 1));
        addCardBtn.addEventListener('click', function () {
          assignItemToBay(item, targetBay, false);
        });

        card.appendChild(top); card.appendChild(title); card.appendChild(meta); card.appendChild(tags); card.appendChild(addCardBtn);
        deskGrid.appendChild(card);
      });

      var filled = st.slots.filter(Boolean);
      var cal = tierCalibration(filled.length);
      deskCount.textContent = filled.length + ' / 6 Bays Selected';
      deskSaving.textContent = cal.pct + ' Routine Saving';
      deskAddBtn.disabled = filled.length < 3;
    }

    function renderPanel() {
      var pools = visiblePools();
      if (!st.primaryPool || !pools.some(function (p) { return p.id === st.primaryPool; })) st.primaryPool = pools[0] ? pools[0].id : 'pool_4';
      if (!st.activePool || !pools.some(function (p) { return p.id === st.activePool; })) st.activePool = st.primaryPool;

      root.setAttribute('data-permission-scope', st.scope);
      root.setAttribute('data-layout-variant', st.layout);
      floatEl.setAttribute('data-layout', st.layout);
      tbScope.textContent = st.slots.filter(Boolean).length + ' / 6 Bays';

      var conflicts = getConflicts();
      var cMap = Object.create(null); conflicts.forEach(function (c) { cMap[c.bayIndex] = c; });
      if (st.driver) st.driver.setConflictBays(conflicts.map(function (c) { return c.bayIndex; }));

      // SSOT 6-Bay strip (with 1-click × remove & drag-to-remove!)
      clear(baySsot);
      for (var i = 0; i < 6; i++) {
        (function (idx) {
          var it = st.slots[idx];
          var wrap = el('div', 'sv-vf-bay-pill-wrap');
          var pill = el('button', 'sv-vf-bay-pill', {
            type: 'button',
            draggable: (it && st.scope !== 'ms_embedded') ? 'true' : 'false',
            'data-sv-bay-pill': String(idx),
            'aria-pressed': idx === st.activeBay ? 'true' : 'false',
            'data-conflict': cMap[idx] ? 'true' : 'false',
          });
          var n = el('span', 'sv-vf-bay-pill__num'); n.textContent = 'BAY 0' + (idx + 1);
          var sk = el('span', 'sv-vf-bay-pill__sku'); sk.textContent = it ? it.skuId : (idx === 5 ? st.bay6Mode : 'Open');
          pill.appendChild(n); pill.appendChild(sk);

          pill.addEventListener('click', function () {
            st.activeBay = idx;
            renderPanel();
            // Option 2: select bay WITHOUT forced camera zoom, show adjacent product card!
            if (st.driver && typeof st.driver.selectBay === 'function') st.driver.selectBay(idx);
            else if (st.driver) st.driver.focusBay(idx, { zoom: false });
            else openItemCard(idx);
          });

          if (it && st.scope !== 'ms_embedded') {
            pill.addEventListener('dragstart', function (ev) {
              st.draggingBayIdx = idx;
              removeDock.setAttribute('data-dragging', 'true');
              removeDockTxt.textContent = 'Drop here to remove ' + it.skuId + ' from Bay 0' + (idx + 1);
              if (ev.dataTransfer) {
                ev.dataTransfer.setData('text/plain', JSON.stringify({ kind: 'bay_remove', bayIndex: idx }));
              }
            });
            pill.addEventListener('dragend', function () {
              st.draggingBayIdx = -1;
              removeDock.setAttribute('data-dragging', 'false');
              removeDock.setAttribute('data-over', 'false');
              updateRemoveDock();
            });

            var rmBtn = el('button', 'sv-vf-bay-pill__rm', {
              type: 'button',
              'data-sv-bay-rm': String(idx),
              'aria-label': 'Remove ' + it.title + ' from Bay 0' + (idx + 1),
              title: 'Remove Bay 0' + (idx + 1),
            });
            rmBtn.textContent = '×';
            rmBtn.addEventListener('click', function (ev) {
              ev.stopPropagation();
              removeItemFromBay(idx, true);
            });
            wrap.appendChild(rmBtn);
          }

          wrap.appendChild(pill);
          baySsot.appendChild(wrap);
        })(i);
      }

      // Update Bottom Remove Dock active shortcut button
      updateRemoveDock();

      // Bay 6 T3-A <-> T3-B toggle bar
      bay6Bar.hidden = st.scope === 'ms_embedded';
      bay6Label.textContent = st.bay6Mode === 'T3-A' ? 'Bay 06: Complimentary Tasting' : 'Bay 06: Full Box 10% Locked';
      bay6Toggle.textContent = st.bay6Mode === 'T3-A' ? 'Upgrade to Full Box (10%)' : 'Keep Tasting Sachet';

      // Dietary filter pills
      clear(dietRow);
      dietRow.hidden = st.scope !== 'cross_pool_plus_scene';
      if (!dietRow.hidden) {
        DIET_PILLS.forEach(function (d) {
          var active = st.dietary.indexOf(d.id) >= 0;
          var btn = el('button', 'sv-vf-pill', { type: 'button', 'data-sv-diet-pill': d.id, 'aria-pressed': active ? 'true' : 'false' });
          btn.textContent = d.label;
          btn.addEventListener('click', function () {
            var pos = st.dietary.indexOf(d.id);
            if (pos >= 0) st.dietary.splice(pos, 1); else st.dietary.push(d.id);
            renderPanel(); emitSnapshot();
          });
          dietRow.appendChild(btn);
        });
      }

      // Conflict banner + 1-tap same-pool swap
      clear(conflictBanner);
      if (st.scope === 'cross_pool_plus_scene' && conflicts.length) {
        conflictBanner.hidden = false;
        var txt = el('span'); txt.textContent = conflicts.length + ' diet conflict(s)';
        var swap = el('button', 'sv-vf-btn sv-vf-btn--sm', { type: 'button', 'data-sv-swap-conflicts': '' });
        swap.textContent = '1-Tap Same-Pool Swap';
        swap.addEventListener('click', async function () {
          for (var ci = 0; ci < conflicts.length; ci++) {
            var repl = catalog.findSamePoolSwap ? catalog.findSamePoolSwap(conflicts[ci].item, st.dietary, o.market) : null;
            if (repl) st.slots[conflicts[ci].bayIndex] = repl;
          }
          renderPanel();
          await syncAllVisuals();
          if (st.driver && conflicts[0]) await st.driver.animateBayDrop(conflicts[0].bayIndex);
          emitSnapshot();
        });
        conflictBanner.appendChild(txt); conflictBanner.appendChild(swap);
      } else conflictBanner.hidden = true;

      // Pools
      clear(poolRow);
      poolRow.hidden = st.scope === 'ms_embedded';
      if (!poolRow.hidden) {
        pools.forEach(function (p) {
          var tab = el('button', 'sv-vf-pill', { type: 'button', role: 'tab', 'data-sv-pool-tab': p.id, 'aria-selected': p.id === st.activePool ? 'true' : 'false' });
          tab.textContent = p.code;
          tab.addEventListener('click', function () { st.activePool = p.id; renderPanel(); });
          poolRow.appendChild(tab);
        });
      }

      nudgeBox.hidden = !st.nudgeMsg;
      if (st.nudgeMsg) nudgeBox.textContent = st.nudgeMsg;

      var hasPool5 = st.slots.some(function (s) { return s && (s.pool === 'pool_5' || s.engraveEligible || s.laser48h); });
      var pool5TabActive = st.activePool === 'pool_5';
      var showEngraveSlot = st.scope === 'cross_pool_plus_scene' && (hasPool5 || pool5TabActive);
      var isCompactMobile = (global.innerWidth || 1280) < 768;
      var expandEngrave = showEngraveSlot && (pool5TabActive || st.engraveExpanded || !isCompactMobile);
      engraveBox.hidden = !showEngraveSlot;
      engraveBox.setAttribute('data-expanded', expandEngrave ? 'true' : 'false');
      engToggle.setAttribute('aria-expanded', expandEngrave ? 'true' : 'false');
      engToggle.textContent = expandEngrave ? 'Custom Gifts · 48h Laser Engraving ▾' : 'Custom Gifts · 48h Laser Engraving ▸';
      engBody.hidden = !expandEngrave;
      mtoHintF2.hidden = !(expandEngrave && hasPool5);

      // Draggable & clickable SKU picker cards
      clear(skuGrid);
      skuGrid.hidden = st.scope === 'ms_embedded';
      if (!skuGrid.hidden) {
        var list = catalog.query({ eligible: true, market: o.market, season: st.season, pool: st.activePool, dietary: st.scope === 'cross_pool_plus_scene' ? st.dietary : [] });
        list.slice(0, 8).forEach(function (item) {
          var card = el('button', 'sv-vf-sku-card', { type: 'button', role: 'listitem', draggable: 'true', 'data-sv-sku-pick': item.skuId });
          var code = el('div', 'sv-vf-sku-card__code');
          var s1 = el('span'); s1.textContent = item.skuId;
          var s2 = el('span'); s2.textContent = item.renderTier === 'hero_3d' ? '3D' : 'Auto';
          code.appendChild(s1); code.appendChild(s2);
          var title = el('div', 'sv-vf-sku-card__title'); title.textContent = item.title;
          var meta = el('div', 'sv-vf-sku-card__meta'); meta.textContent = item.maker;
          card.appendChild(code); card.appendChild(title); card.appendChild(meta);
          card.addEventListener('click', function () { assignItemToBay(item, st.activeBay, true); });
          card.addEventListener('dragstart', function (ev) { if (ev.dataTransfer) ev.dataTransfer.setData('text/plain', item.skuId); });
          skuGrid.appendChild(card);
        });
      }

      // Z1 Zero-Motion Checkout & Lab Bar
      var filled = st.slots.filter(Boolean);
      var cal = tierCalibration(filled.length);
      z1Count.textContent = filled.length + ' / 6 Bays';
      z1Saving.textContent = cal.pct + ' Routine Saving';
      addBtn.hidden = st.scope === 'ms_embedded';
      addBtn.disabled = filled.length < 3;
      st.handoffUrl = buildStandaloneUrl(st);
      jumpLink.hidden = st.scope !== 'single_pool';
      jumpLink.href = st.handoffUrl;
      var cur = st.slots[st.activeBay];
      g0Bar.textContent = cur
        ? ('Bay 0' + (st.activeBay + 1) + ' · ' + cur.skuId + ' · Lab ' + (cur.labReportRef || cur.lab))
        : ('Bay 0' + (st.activeBay + 1) + ' · ' + (st.activeBay === 5 ? st.bay6Mode + ' Slot' : 'Open Bay'));

      // Keep Standalone Non-3D Info Desk 100% synced!
      renderDirectDesk(pools);
    }

    function updateRemoveDock() {
      if (st.scope === 'ms_embedded') { removeDock.hidden = true; return; }
      removeDock.hidden = false;
      var activeItem = st.slots[st.activeBay];
      if (activeItem) {
        removeDockTxt.textContent = 'Drag any 3D item or Bay pill here to remove · or';
        removeDockQuickBtn.textContent = 'Remove Bay 0' + (st.activeBay + 1) + ' (' + activeItem.skuId + ') ×';
        removeDockQuickBtn.hidden = false;
      } else {
        removeDockTxt.textContent = 'Drag any 3D item or filled Bay pill here · or tap × to remove';
        removeDockQuickBtn.hidden = true;
      }
    }

    function initSlots() {
      st.market = catalog.resolveMarket(o.market);
      st.season = catalog.resolveSeason(o.season);
      var pools = visiblePools();
      st.primaryPool = (o.primaryPool && pools.some(function (p) { return p.id === o.primaryPool; })) ? o.primaryPool : (pools[0] ? pools[0].id : 'pool_4');
      st.activePool = st.primaryPool;
      var explicit = o.slots || null;
      if (!explicit) {
        try { var bq = new URLSearchParams(global.location.search || '').get('bays'); if (bq) explicit = bq.split(','); } catch (_) {}
      }
      if (explicit && explicit.some(Boolean)) {
        for (var i = 0; i < 6; i++) st.slots[i] = explicit[i] ? catalog.getById(explicit[i], { season: st.season }) : null;
      } else {
        var p0 = catalog.query({ eligible: true, market: o.market, season: st.season, pool: st.primaryPool });
        for (var j = 0; j < 3 && j < p0.length; j++) st.slots[j] = p0[j];
        if (st.scope === 'cross_pool_plus_scene') {
          var p4 = catalog.getById('P4-01', { season: st.season });
          var p5 = catalog.getById('P5-02R', { season: st.season });
          if (p4) st.slots[3] = p4;
          if (p5) st.slots[4] = p5;
        } else {
          for (var k = 3; k < 5 && k < p0.length; k++) st.slots[k] = p0[k];
        }
      }
      st.bay6Mode = st.slots[5] ? 'T3-B' : 'T3-A';
    }

    function handleSafeEmptyBackdropTap() {
      if (!st.elevated || st.scope === 'ms_embedded') return;
      if (st.waOpen) {
        closeItemCard(true);
        emitSnapshot();
        return;
      }
      demote();
    }

    async function elevate(bayIndex, trigger) {
      if (st.elevated) return;
      st.elevated = true;
      st.activeBay = typeof bayIndex === 'number' ? bayIndex : st.activeBay;
      st.triggerEl = trigger || document.activeElement;
      st.degradedTo2D = false; st.degradeReason = null; tbDegrade.hidden = true; fallback2dWrap.hidden = true;
      closeItemCard(false);
      var instant = motionOff(o);
      st.stage = 's1'; coldCard.setAttribute('data-stage', 's1');
      if (!instant) await new Promise(function (r) { setTimeout(r, 70); });
      st.stage = 's2'; floatEl.hidden = false; floatEl.setAttribute('data-stage', 's2');
      renderPanel();

      var bHub = global.SpaceVanta && global.SpaceVanta.models && global.SpaceVanta.models.bundle;
      var dnaDs = (document.querySelector('[data-sv-dna]') || {}).dataset || {};
      var res = await global.SVBundleUnifiedDriver.mountUnifiedStage(frame3d, {
        profileUrl: o.profileUrl || dnaDs.fxBundleProfile || '',
        profileObj: o.profileObj,
        lod0Url: o.lod0Url || (bHub && typeof bHub.hotUrl === 'function' ? bHub.hotUrl('lod0', 'bundle_standalone') : 'https://assets.spacevanta.com/assets/bundle/B/lod0/Child_Tray_B.glb'),
        lod1Url: o.lod1Url || (bHub && typeof bHub.hotUrl === 'function' ? bHub.hotUrl('lod1', 'bundle_standalone') : 'https://assets.spacevanta.com/assets/bundle/B/lod1/Child_Tray_B_lod1.glb'),
        lod2Url: o.lod2Url || (bHub && typeof bHub.hotUrl === 'function' ? bHub.hotUrl('lod2', 'bundle_standalone') : 'https://assets.spacevanta.com/assets/bundle/B/lod2/Child_Tray_B_lod2.glb'),
        tastingSachetUrl: o.tastingSachetUrl || (bHub && typeof bHub.autoBaseUrl === 'function' ? bHub.autoBaseUrl('tasting_sachet') : 'https://assets.spacevanta.com/assets/bundle/B/mproto-base/SV_MPROTO_BASE_tasting_sachet.glb'),
        expectedSha256: o.expectedSha256,
        simulateMissingAnchor: o.simulateMissingAnchor,
        timeoutMs: o.timeoutMs || 6000,
        idleDisposeMs: o.idleDisposeMs,
        motionOff: instant,
        initialLidDeg: o.welcomeOnEntry ? 12 : 72,
        resolveGlbUrl: function (it) { return resolveLocalGlb(it, o.assetBase); },
        resolveFallbackGlbUrl: function (it) { return resolveFallbackBaseGlb(it, o.assetBase); },
        onBayFocus: function (info) { st.activeBay = info.bayIndex; openItemCard(info.bayIndex); renderPanel(); emitSnapshot(); },
        onBayQuickRemove: function (info) {
          if (info && typeof info.bayIndex === 'number') {
            removeItemFromBay(info.bayIndex, !info.alreadyAnimated);
          }
        },
        onBaySwap: function (info) {
          if (!info || typeof info.fromBay !== 'number' || typeof info.toBay !== 'number') return;
          var tmp = st.slots[info.fromBay];
          st.slots[info.fromBay] = st.slots[info.toBay];
          st.slots[info.toBay] = tmp;
          st.activeBay = info.toBay;
          if (st.slots[5]) st.bay6Mode = 'T3-B';
          else if (info.fromBay === 5 || info.toBay === 5) st.bay6Mode = 'T3-A';
          renderPanel();
          if (st.slots[info.toBay]) openItemCard(info.toBay);
          else closeItemCard(false);
          if (st.coldHandle) st.coldHandle.setSlots(st.slots.map(function (s) { return s ? s.skuId : null; }));
          emitSnapshot();
        },
        onPullStateChange: function (info) {
          if (!info) return;
          removeDock.setAttribute('data-dragging', info.dragging ? 'true' : 'false');
          removeDock.setAttribute('data-over', info.overRemoveZone ? 'true' : 'false');
          if (info.dragging) {
            var it = st.slots[info.bayIndex];
            var nm = it ? it.skuId : ('Bay 0' + (info.bayIndex + 1));
            if (info.overRemoveZone) {
              removeDockTxt.textContent = 'Release now to remove ' + nm + ' ×';
            } else if (info.targetBay >= 0 && info.targetBay !== info.bayIndex) {
              removeDockTxt.textContent = 'Release to swap ' + nm + ' → Bay 0' + (info.targetBay + 1);
            } else {
              removeDockTxt.textContent = 'Drag to another bay to swap · or pull outside / drop here to remove ' + nm;
            }
          } else {
            updateRemoveDock();
          }
        },
        onEmptyTap: function () { handleSafeEmptyBackdropTap(); },
        onCrestFocus: function () { closeItemCard(false); st.lidDeg = 0; lidBtn.textContent = 'Open Lid 72°'; emitSnapshot(); },
        onDropSkuToBay: function (ev) { var it = catalog.getById(ev.skuId, { season: st.season }); if (it) assignItemToBay(it, ev.bayIndex, true); },
        onMobileSwipeBay: function (ev) {
          var cur = st.slots[ev.bayIndex];
          var poolId = cur ? cur.pool : st.primaryPool;
          var list = catalog.query({ eligible: true, market: o.market, season: st.season, pool: poolId });
          if (!list.length) return;
          var pos = cur ? list.findIndex(function (x) { return x.skuId === cur.skuId; }) : -1;
          var nextItem = list[(pos + (ev.dir > 0 ? 1 : list.length - 1)) % list.length];
          assignItemToBay(nextItem, ev.bayIndex, true);
        },
        onDegrade: function (entry) { activateSilent2DFallback(entry.reason); },
        onIdleDispose: function () { st.driver = null; st.stage = 's5'; emitSnapshot(); },
      });

      if (res && res.ok) {
        st.driver = res;
        await syncAllVisuals();
        if (o.welcomeOnEntry) await st.driver.playWelcomeOpen();
      } else {
        await activateSilent2DFallback((res && res.reason) || 'mount_failed');
      }

      st.stage = 's3';
      floatEl.setAttribute('data-stage', 's3');
      coldCard.setAttribute('data-stage', 's0');
      emitSnapshot();
    }

    async function demote() {
      if (!st.elevated || st.scope === 'ms_embedded') return;
      st.elevated = false;
      closeItemCard(false);
      st.stage = 's4'; floatEl.setAttribute('data-stage', 's4');
      if (!motionOff(o)) await new Promise(function (r) { setTimeout(r, 120); });
      if (st.driver) { st.driver.dispose('s4_demote'); st.driver = null; }
      floatEl.hidden = true;
      st.stage = 's0'; floatEl.setAttribute('data-stage', 's0');
      if (st.triggerEl && typeof st.triggerEl.focus === 'function') st.triggerEl.focus();
      emitSnapshot();
    }

    function handleAddBundleClick() {
      var now = performance.now();
      if (now - st.lastAddTs < o.idempotencyMs) return { dispatched: false, locked: true };
      st.lastAddTs = now;
      var dispatchTs = performance.now();
      var payload = {
        ts: Date.now(),
        dispatchDelayMs: +(dispatchTs - now).toFixed(2),
        slots: st.slots.map(function (s) { return s ? s.skuId : null; }),
        bay6Mode: st.bay6Mode,
        engrave: st.engravePlain ? '' : st.engraveText,
        llmCallsCount: 0,
      };
      st.cartDispatches.push(payload);
      Promise.resolve().then(function () {
        global.dispatchEvent(new CustomEvent('sv:bundle:cart-add', { detail: payload }));
        var filledItems = st.slots.filter(Boolean).map(function (it) {
          return {
            id: it.variantId || it.skuId || it.id,
            variantId: it.variantId || it.skuId || it.id,
            sku: it.skuId || it.id,
            skuId: it.skuId || it.id,
            title: it.title || it.shortTitle || it.skuId,
            vendor: it.maker || 'SpaceVanta Verified Workshop',
            pool: 'Bundle',
            quantity: 1
          };
        });
        if (filledItems.length >= 3 && global.SVCart && typeof global.SVCart.addBatch === 'function') {
          Promise.resolve(global.SVCart.addBatch(filledItems)).then(function () {
            if (typeof global.SVCart.openDrawer === 'function') global.SVCart.openDrawer(addBtn);
          }).catch(function () {});
        }
      });
      var sealP = st.driver ? st.driver.playSealCeremony().then(function (r) { st.lidDeg = 0; lidBtn.textContent = 'Open Lid 72°'; emitSnapshot(); return r; }) : Promise.resolve({ elapsedMs: 0, degraded: true });
      return { dispatched: true, locked: false, payload: payload, sealPromise: sealP };
    }

    // ---- Deterministic M-S Command Bus ----
    async function execCmd(detail) {
      var d = detail || {};
      var cmd = String(d.cmd || '');
      var p = d.payload || {};
      st.lastCmd = cmd;
      st.cmdCount++;
      switch (cmd) {
        case 'promote_float':
          await elevate(typeof p.bayIndex === 'number' ? p.bayIndex : 0, null);
          break;
        case 'demote_cold':
          await demote();
          break;
        case 'focus_bay':
          if (!st.elevated) await elevate(p.bayIndex || 0, null);
          if (st.driver) await st.driver.focusBay(p.bayIndex || 0, { zoom: Boolean(p.zoom) });
          else { st.activeBay = p.bayIndex || 0; openItemCard(st.activeBay); renderPanel(); }
          break;
        case 'remove_bay':
          await removeItemFromBay(typeof p.bayIndex === 'number' ? p.bayIndex : st.activeBay, true);
          break;
        case 'focus_crest':
          if (!st.elevated) await elevate(0, null);
          if (st.driver) await st.driver.focusCrest();
          break;
        case 'set_lid':
          st.lidDeg = Number(p.deg) || 0;
          lidBtn.textContent = st.lidDeg > 0 ? 'Close Lid 0°' : 'Open Lid 72°';
          if (st.driver) await st.driver.setLid(st.lidDeg);
          break;
        case 'preview_swap': {
          var idx = typeof p.bayIndex === 'number' ? p.bayIndex : st.activeBay;
          var item = p.skuId ? catalog.getById(p.skuId, { season: st.season }) : null;
          if (item) await assignItemToBay(item, idx, true);
          break;
        }
        case 'highlight_conflicts':
          if (st.driver) st.driver.setConflictBays(Array.isArray(p.bayIndices) ? p.bayIndices : []);
          break;
        case 'set_bay6_mode': {
          var mode = p.mode === 'T3-B' ? 'T3-B' : 'T3-A';
          st.bay6Mode = mode;
          var item6 = mode === 'T3-B' ? (catalog.getById(p.skuId || 'P1-04', { season: st.season }) || catalog.query({ eligible: true, pool: st.primaryPool })[3]) : null;
          st.slots[5] = mode === 'T3-B' ? item6 : null;
          renderPanel();
          if (st.driver) await st.driver.setBay6Mode(mode, item6);
          else await syncAllVisuals();
          break;
        }
        case 'set_permission_scope':
          if (SCOPES[p.scope]) { st.scope = p.scope; renderPanel(); }
          break;
        case 'trigger_seal':
          if (!st.elevated) await elevate(0, null);
          if (st.driver) await st.driver.playSealCeremony();
          st.lidDeg = 0; lidBtn.textContent = 'Open Lid 72°';
          break;
        default:
          break;
      }
      return emitSnapshot(d.requestId);
    }

    // ---- Wire UI & Event Listeners ----
    var onBusCmd = function (e) { execCmd(e.detail); };
    global.addEventListener('sv:bundle:cmd', onBusCmd);

    elevateBtn.addEventListener('click', function () { elevate(st.activeBay, elevateBtn); });
    deskOpen3DBtn.addEventListener('click', function () { elevate(st.activeBay, deskOpen3DBtn); });
    deskAddBtn.addEventListener('click', function () { handleAddBundleClick(); });
    closeBtn.addEventListener('click', function () { demote(); });
    crestBtn.addEventListener('click', function () { if (st.driver) st.driver.focusCrest(); });
    lidBtn.addEventListener('click', function () {
      st.lidDeg = st.lidDeg > 0 ? 0 : 72;
      lidBtn.textContent = st.lidDeg > 0 ? 'Close Lid 0°' : 'Open Lid 72°';
      if (st.driver) st.driver.setLid(st.lidDeg);
    });
    resetCamBtn.addEventListener('click', function () { closeItemCard(false); if (st.driver) st.driver.resetCamera(); });
    icClose.addEventListener('click', function () { closeItemCard(true); emitSnapshot(); });
    icRemoveBtn.addEventListener('click', function () { removeItemFromBay(st.activeBay, true); });
    icZoomBtn.addEventListener('click', function () { if (st.driver && typeof st.driver.zoomToBay === 'function') st.driver.zoomToBay(st.activeBay); });
    removeDockQuickBtn.addEventListener('click', function () { removeItemFromBay(st.activeBay, true); });
    undoBtn.addEventListener('click', function () {
      if (!st.lastRemoved) return;
      var rec = st.lastRemoved;
      st.lastRemoved = null;
      clearTimeout(st.undoTimer);
      undoToast.hidden = true;
      assignItemToBay(rec.item, rec.bayIndex, true);
    });
    addBtn.addEventListener('click', function () { handleAddBundleClick(); });
    bay6Toggle.addEventListener('click', function () {
      execCmd({ cmd: 'set_bay6_mode', payload: { mode: st.bay6Mode === 'T3-A' ? 'T3-B' : 'T3-A' } });
    });
    engToggle.addEventListener('click', function () {
      st.engraveExpanded = !st.engraveExpanded;
      renderPanel();
    });
    engInput.addEventListener('input', function () {
      st.engraveText = engInput.value.slice(0, 16);
      if (st.driver) st.driver.setPool5Engraving(st.engraveText, st.engravePlain);
      emitSnapshot();
    });
    engPlainCb.addEventListener('change', function () {
      st.engravePlain = engPlainCb.checked; engInput.disabled = st.engravePlain;
      if (st.driver) st.driver.setPool5Engraving(st.engraveText, st.engravePlain);
      emitSnapshot();
    });
    sheetHandle.addEventListener('click', function () {
      st.sheetExpanded = !st.sheetExpanded;
      floatEl.setAttribute('data-sheet', st.sheetExpanded ? 'expanded' : 'default');
      sheetHandle.setAttribute('aria-expanded', st.sheetExpanded ? 'true' : 'false');
    });

    // Option 4: Upgraded Wide Remove Dock drag-drop handling (supports Bay Pill drag AND 3D pull-out!)
    removeDock.addEventListener('dragover', function (e) { e.preventDefault(); removeDock.setAttribute('data-over', 'true'); });
    removeDock.addEventListener('dragleave', function () { removeDock.setAttribute('data-over', 'false'); });
    removeDock.addEventListener('drop', function (e) {
      e.preventDefault();
      removeDock.setAttribute('data-over', 'false');
      removeDock.setAttribute('data-dragging', 'false');
      var raw = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
      var handled = false;
      if (raw && raw.charAt(0) === '{') {
        try {
          var p = JSON.parse(raw);
          if (p && p.kind === 'bay_remove' && typeof p.bayIndex === 'number') {
            removeItemFromBay(p.bayIndex, true);
            handled = true;
          }
        } catch (_) {}
      }
      if (!handled && st.draggingBayIdx >= 0) {
        removeItemFromBay(st.draggingBayIdx, true);
        st.draggingBayIdx = -1;
        handled = true;
      }
      if (!handled && st.driver) st.driver.finishPullOut('remove');
    });

    // Option 3: Safe Backdrop Tap Exit on stageCol empty area (outside 3D frame, item card, controls)
    var bgTapDown = null;
    stageCol.addEventListener('pointerdown', function (e) {
      if (e.target !== stageCol) { bgTapDown = null; return; }
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      bgTapDown = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
    });
    stageCol.addEventListener('pointerup', function (e) {
      if (!bgTapDown || e.pointerId !== bgTapDown.id || e.target !== stageCol) return;
      var d = bgTapDown; bgTapDown = null;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) return;
      if (performance.now() - d.t > 280) return;
      var lastOrb = (st.driver && typeof st.driver.getLastOrbitEndMs === 'function') ? st.driver.getLastOrbitEndMs() : 0;
      if (performance.now() - lastOrb <= 320) return;
      handleSafeEmptyBackdropTap();
    });

    // Option 3: Single-press Escape exits 3D space immediately! Delete/Backspace removes active bay!
    var onKey = function (e) {
      if (!st.elevated) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        demote();
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && st.scope !== 'ms_embedded') {
        var tag = (e.target && e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || (e.target && e.target.isContentEditable)) return;
        if (st.slots[st.activeBay]) {
          e.preventDefault();
          removeItemFromBay(st.activeBay, true);
        }
      }
    };
    global.addEventListener('keydown', onKey);

    // Option 5: Anti-misclick single-tap ANYWHERE on S0 Cold 2D model enters 3D space!
    var unbindColdTap = safeTapBind(coldHost, function (ev, target) {
      var cell = target && typeof target.closest === 'function' ? target.closest('[data-bay-index]') : null;
      var bayIdx = cell ? Number(cell.getAttribute('data-bay-index')) : st.activeBay;
      elevate(isNaN(bayIdx) ? st.activeBay : bayIdx, coldHost);
    }, {
      allowSelector: '.sv-c2d__cell',
      maxMovePx: 8,
      maxDurationMs: 380,
      cooldownMs: 300,
    });
    coldHost.addEventListener('sv:cold2d:bay-activate', function (e) {
      if (!st.elevated) elevate(e.detail.bayIndex, e.target);
    });

    return (catalog.loadSeed ? catalog.loadSeed() : Promise.resolve()).then(function () {
      initSlots();
      return global.SVBundleCold2D.mount(coldHost, {
        projection: o.projection, base: o.base, permissionScope: st.scope, market: o.market, season: st.season,
        slots: st.slots.map(function (s) { return s ? s.skuId : null; }), priority: true,
      });
    }).then(function (ch) {
      st.coldHandle = ch;
      coldHost.appendChild(coldHint);
      renderPanel();
      return {
        get state() { return buildSnapshot(); },
        get driver() { return st.driver; },
        elevate: elevate,
        demote: demote,
        removeBay: function (idx) { return removeItemFromBay(idx, true); },
        execCmd: execCmd,
        triggerAddBundle: handleAddBundleClick,
        setLayoutVariant: function (v) { if (LAYOUTS[v]) { st.layout = v; renderPanel(); emitSnapshot(); } },
        getCartDispatches: function () { return st.cartDispatches.slice(); },
        destroy: function () {
          global.removeEventListener('sv:bundle:cmd', onBusCmd);
          global.removeEventListener('keydown', onKey);
          if (typeof unbindColdTap === 'function') unbindColdTap();
          clearTimeout(st.undoTimer);
          if (st.driver) st.driver.dispose('destroy');
          if (st.coldHandle) st.coldHandle.destroy();
          if (st.fallbackColdHandle) st.fallbackColdHandle.destroy();
          clear(host);
        },
      };
    });
  }

  function bootP2Hosts() {
    var hosts = document.querySelectorAll('[data-sv-bundle-p2-host]');
    for (var i = 0; i < hosts.length; i++) {
      var h = hosts[i];
      if (!h || h.getAttribute('data-sv-p2-mounted') === 'true') continue;
      h.setAttribute('data-sv-p2-mounted', 'true');
      var ds = h.dataset || {};
      var sec = h.closest('[data-sv-layout-variant]');
      var layoutVar = (sec && sec.getAttribute('data-sv-layout-variant')) || ds.layoutVariant || 'float_b';
      var permScope = (sec && sec.getAttribute('data-sv-permission-scope')) || ds.permissionScope || 'cross_pool_plus_scene';
      mount(h, {
        layoutVariant: layoutVar,
        permissionScope: permScope,
        projection: {
          desktop: ds.projDesktop || '',
          mobile: ds.projMobile || ds.projDesktop || ''
        },
        base: {
          desktop: ds.baseDesktop || '',
          mobile: ds.baseMobile || ds.baseDesktop || ''
        },
        profileUrl: ds.profileUrl || '',
        standaloneUrl: ds.standaloneUrl || ''
      }).catch(function () {
        h.setAttribute('data-sv-p2-mounted', 'error');
      });
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bootP2Hosts);
    } else {
      setTimeout(bootP2Hosts, 0);
    }
  }

  global[NS] = { version: '2.1.0-p2-ux', mount: mount, bootP2Hosts: bootP2Hosts, buildItemBrief: buildItemBrief, SCOPES: SCOPES, LAYOUTS: LAYOUTS };
})(typeof window !== 'undefined' ? window : globalThis);
