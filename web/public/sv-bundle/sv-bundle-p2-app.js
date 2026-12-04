/**
 * SpaceVanta · Bundle B · P2 Multidimensional Interactive Float App (L3r2-B P2 trial)
 * Builds on P1 Child_Tray_B + Cold 2D base and V1 winning Float-B layout (Float-A switchable),
 * wired to SVBundleUnifiedDriver (Active WebGL <= 1), externalized bundle-tray-b.json profile,
 * What Arrives CLS=0 dual-state drawer, Don't-want-it drag-out, 0ms async Add-This-Bundle with
 * >=250ms triple-click idempotency + <=480ms seal ceremony, 4D business links, and versioned
 * M-S deterministic bus (sv:bundle:cmd / sv:bundle:state_snapshot, llmCallsCount === 0).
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

  function mount(host, opts) {
    var o = Object.assign({
      permissionScope: 'cross_pool_plus_scene',
      layoutVariant: 'float_b', // V1 winning default; 'float_a' remains live-switchable
      crossPoolLimit: 2,
      draftKey: 'sv_routine_draft_v1',
      standaloneUrl: '',
      assetBase: '/assets/3d',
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
      driver: null,
      triggerEl: null,
      sheetExpanded: false,
      waOpen: false,
      cartDispatches: [],
      lastAddTs: 0,
      lastCmd: null,
      cmdCount: 0,
      snapshotCount: 0,
    };

    var root = el('div', 'sv-vf', {
      'data-permission-scope': st.scope,
      'data-layout-variant': st.layout,
      'data-sv-motion': motionOff(o) ? 'off' : 'on',
      'data-sv-p2-app': 'true',
    });

    // ---- S0 Cold 2D Card ----
    var coldCard = el('section', 'sv-vf-cold-card', { 'data-stage': 's0' });
    var coldHead = el('div', 'sv-vf-cold-card__head');
    var coldEyebrow = el('p', 'sv-vf-eyebrow');
    setBrandText(coldEyebrow, 'SpaceVanta · Bundle Series B · P2 Unified Float');
    var scopeChip = el('span', 'sv-vf-chip sv-vf-chip--accent');
    scopeChip.textContent = 'scope: ' + st.scope + ' · ' + st.layout.toUpperCase();
    coldHead.appendChild(coldEyebrow); coldHead.appendChild(scopeChip);
    var coldHost = el('div', 'sv-vf-cold-host', { 'data-sv-p2-cold-host': '' });
    var coldFoot = el('div', 'sv-vf-cold-card__foot');
    var coldMeta = el('span', 'sv-vf-chip'); coldMeta.textContent = 'S0 Cold 2D · 0 WebGL';
    var elevateBtn = el('button', 'sv-vf-btn sv-vf-btn--primary', { type: 'button', 'data-sv-elevate': '' });
    setBrandText(elevateBtn, 'Elevate 3D Bundle Float →');
    coldFoot.appendChild(coldMeta); coldFoot.appendChild(elevateBtn);
    coldCard.appendChild(coldHead); coldCard.appendChild(coldHost); coldCard.appendChild(coldFoot);

    // ---- S2/S3 Float Dialog ----
    var floatEl = el('div', 'sv-vf-float', {
      role: 'dialog',
      'aria-modal': st.scope === 'ms_embedded' ? 'false' : 'true',
      'aria-label': 'SpaceVanta Bundle P2 3D Spatial Float',
      'data-layout': st.layout,
      'data-stage': 's0',
      'data-sheet': 'default',
      hidden: '',
    });

    var topbar = el('header', 'sv-vf-topbar');
    var tbLeft = el('div', 'sv-vf-topbar__left');
    var tbTitle = el('p', 'sv-vf-eyebrow'); setBrandText(tbTitle, 'SpaceVanta · Bundle P2 Engine');
    var tbScope = el('span', 'sv-vf-chip sv-vf-chip--accent');
    var tbDegrade = el('span', 'sv-vf-chip', { 'data-sv-degrade-chip': '', hidden: '' });
    tbLeft.appendChild(tbTitle); tbLeft.appendChild(tbScope); tbLeft.appendChild(tbDegrade);

    var tbRight = el('div', 'sv-vf-topbar__right');
    var crestBtn = el('button', 'sv-vf-btn sv-vf-btn--sm', { type: 'button', 'data-sv-focus-crest': '' });
    crestBtn.textContent = 'SV Crest 70°';
    var lidBtn = el('button', 'sv-vf-btn sv-vf-btn--sm', { type: 'button', 'data-sv-lid-toggle': '' });
    lidBtn.textContent = 'Close Lid 0°';
    var closeBtn = el('button', 'sv-vf-btn sv-vf-btn--sm', { type: 'button', 'data-sv-close-float': '' });
    closeBtn.textContent = 'Esc · Return';
    tbRight.appendChild(crestBtn); tbRight.appendChild(lidBtn); tbRight.appendChild(closeBtn);
    topbar.appendChild(tbLeft); topbar.appendChild(tbRight);

    var body = el('div', 'sv-vf-body');
    var stageCol = el('div', 'sv-vf-stage-col', { 'data-sv-stage-col': '' });
    var stageBar = el('div', 'sv-p2-stage-bar');
    var dropZone = el('div', 'sv-p2-dropzone', { 'data-sv-dropzone': 'dont-want-it', role: 'region', 'aria-label': "Don't want it remove zone" });
    dropZone.textContent = "Drop here · Don't want it (220ms exit)";
    var resetCamBtn = el('button', 'sv-vf-btn sv-vf-btn--sm', { type: 'button', 'data-sv-reset-cam': '' });
    resetCamBtn.textContent = 'Reset View';
    stageBar.appendChild(dropZone); stageBar.appendChild(resetCamBtn);

    var frame3d = el('div', 'sv-vf-3d-frame', { 'data-sv-3d-frame': '' });
    var fallback2dWrap = el('div', 'sv-p2-fallback-2d', { 'data-sv-fallback-2d': '', hidden: '' });
    var fallback2dInner = el('div', 'sv-p2-fallback-2d__inner');
    fallback2dWrap.appendChild(fallback2dInner);

    // CLS=0 In-Place Dual-State What Arrives Over-Label Drawer
    var waDrawer = el('section', 'sv-p2-wa-drawer', { 'data-sv-wa-drawer': '', role: 'region', 'aria-label': 'What Arrives Dual-State Over-Label', hidden: '' });
    var waHead = el('div', 'sv-p2-wa-drawer__head');
    var waTitle = el('h3', 'sv-p2-wa-drawer__title', { 'data-sv-wa-title': '' });
    var waClose = el('button', 'sv-vf-btn sv-vf-btn--sm', { type: 'button', 'data-sv-wa-close': '' }); waClose.textContent = 'Close';
    waHead.appendChild(waTitle); waHead.appendChild(waClose);
    var waGrid = el('div', 'sv-p2-wa-grid');
    var waCard1 = el('div', 'sv-p2-wa-card');
    var waC1T = el('strong'); waC1T.textContent = '01 · Origin Workshop Pouch';
    var waC1B = el('span', '', { 'data-sv-wa-origin': '' });
    waCard1.appendChild(waC1T); waCard1.appendChild(waC1B);
    var waCard2 = el('div', 'sv-p2-wa-card');
    var waC2T = el('strong'); waC2T.textContent = '02 · Dongguan Hub Compliance Over-Label';
    var waC2B = el('span', '', { 'data-sv-wa-overlabel': '' });
    waCard2.appendChild(waC2T); waCard2.appendChild(waC2B);
    waGrid.appendChild(waCard1); waGrid.appendChild(waCard2);
    var waLab = el('div', 'sv-p2-wa-lab', { 'data-sv-wa-lab': '', 'data-llm-calls-count': '0' });
    waDrawer.appendChild(waHead); waDrawer.appendChild(waGrid); waDrawer.appendChild(waLab);

    stageCol.appendChild(stageBar);
    stageCol.appendChild(frame3d);
    stageCol.appendChild(fallback2dWrap);
    stageCol.appendChild(waDrawer);

    // Panel (Float-B default / Float-A switchable)
    var panel = el('aside', 'sv-vf-panel', { 'data-sv-float-panel': '' });
    var sheetHandle = el('button', 'sv-vf-sheet-handle', { type: 'button', 'data-sv-sheet-toggle': '', 'aria-expanded': 'false' });
    sheetHandle.textContent = 'Tap Bay · Swipe Bay Horizontally to Quick-Swap';
    var baySsot = el('div', 'sv-vf-bay-ssot', { 'data-sv-slot-ssot': '1', role: 'group', 'aria-label': '6-Bay Tray Truth View' });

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
    engToggle.textContent = 'Pool 5 · 48h Laser Engraving';
    var engBody = el('div', 'sv-vf-engrave__body', { 'data-sv-engrave-body': '', hidden: '' });
    var mtoHintF2 = el('div', 'sv-p2-mto-f2', { 'data-sv-mixed-mto-f2': '', hidden: '' });
    setBrandText(mtoHintF2, 'MixedMtoHintF2 · Bundle + 48h laser anchor ships together in one DDP parcel.');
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

    var z1 = el('div', 'sv-vf-z1', { 'data-sv-z1-checkout': '' });
    var z1Nums = el('div', 'sv-vf-z1__nums');
    var z1Count = el('span', '', { 'data-sv-z1-count': '', 'data-sv-z1-no-motion': 'true' });
    var z1Saving = el('span', '', { 'data-sv-z1-saving': '', 'data-sv-z1-no-motion': 'true' });
    z1Nums.appendChild(z1Count); z1Nums.appendChild(z1Saving);
    var addBtn = el('button', 'sv-vf-btn sv-vf-btn--primary', { type: 'button', 'data-sv-add-bundle': '', 'data-sv-z1-no-motion': 'true' });
    setBrandText(addBtn, 'Add This Bundle');
    var jumpLink = el('a', 'sv-vf-btn sv-vf-btn--sm', { 'data-sv-handoff-link': '', hidden: '' });
    setBrandText(jumpLink, 'Open Full Bundle Studio →');
    var g0Bar = el('div', 'sv-vf-g0', { 'data-sv-g0-bar': '', 'data-llm-calls-count': '0' });
    z1.appendChild(z1Nums); z1.appendChild(addBtn); z1.appendChild(jumpLink); z1.appendChild(g0Bar);

    panel.appendChild(sheetHandle);
    panel.appendChild(baySsot);
    panel.appendChild(panelMain);
    panel.appendChild(z1);

    body.appendChild(stageCol); body.appendChild(panel);
    floatEl.appendChild(topbar); floatEl.appendChild(body);
    root.appendChild(coldCard); root.appendChild(floatEl);
    clear(host); host.appendChild(root);

    function visiblePools() {
      var all = catalog.getVisiblePools(o.market);
      return st.scope === 'single_pool' ? all.slice(0, 1) : all;
    }
    function crossPoolCount(arr) {
      return arr.filter(function (s) { return s && s.pool !== st.primaryPool; }).length;
    }
    function getConflicts() {
      if (!st.dietary.length) return [];
      var out = [];
      st.slots.forEach(function (it, idx) {
        if (!it) return;
        var tags = it.dietTags || it.diet || [];
        var miss = st.dietary.filter(function (t) { return tags.indexOf(t) < 0; });
        if (miss.length) out.push({ bayIndex: idx, item: it, missing: miss });
      });
      return out;
    }

    function openWhatArrives(bayIdx) {
      var it = st.slots[bayIdx];
      if (!it) { waDrawer.hidden = true; st.waOpen = false; return; }
      st.waOpen = true;
      waTitle.textContent = 'Bay 0' + (bayIdx + 1) + ' · ' + it.title;
      waC1B.textContent = it.maker + ' sealed inner barrier pouch (SKU ' + it.skuId + ').';
      waC2B.textContent = 'Target market (' + st.market.code.toUpperCase() + ') English compliance over-label applied at Dongguan Hub.';
      waLab.textContent = 'G-0 Lab Cert: ' + (it.labReportRef || it.lab) + ' · Standard: CNAS / ISO 17025 / PONY · llmCallsCount=0';
      waDrawer.hidden = false;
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
      tbDegrade.textContent = 'Fallback r1 / 2D (' + reason + ')';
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
      // Commit immediate DOM paint frame before WebGL upload so mobile INP stays << 200ms
      await new Promise(function (r) { requestAnimationFrame(function () { setTimeout(r, 0); }); });
      await syncAllVisuals();
      if (withDropAnim && st.driver) await st.driver.animateBayDrop(bayIdx);
      emitSnapshot();
      return { ok: true, bayIndex: bayIdx, skuId: item.skuId };
    }

    function renderPanel() {
      var pools = visiblePools();
      if (!st.primaryPool || !pools.some(function (p) { return p.id === st.primaryPool; })) st.primaryPool = pools[0] ? pools[0].id : 'pool_4';
      if (!st.activePool || !pools.some(function (p) { return p.id === st.activePool; })) st.activePool = st.primaryPool;

      root.setAttribute('data-permission-scope', st.scope);
      root.setAttribute('data-layout-variant', st.layout);
      floatEl.setAttribute('data-layout', st.layout);
      scopeChip.textContent = 'scope: ' + st.scope + ' · ' + st.layout.toUpperCase();
      tbScope.textContent = st.scope + ' · ' + st.layout.toUpperCase();

      var conflicts = getConflicts();
      var cMap = Object.create(null); conflicts.forEach(function (c) { cMap[c.bayIndex] = c; });
      if (st.driver) st.driver.setConflictBays(conflicts.map(function (c) { return c.bayIndex; }));

      // SSOT 6-Bay strip
      clear(baySsot);
      for (var i = 0; i < 6; i++) {
        (function (idx) {
          var it = st.slots[idx];
          var pill = el('button', 'sv-vf-bay-pill', {
            type: 'button', 'data-sv-bay-pill': String(idx),
            'aria-pressed': idx === st.activeBay ? 'true' : 'false',
            'data-conflict': cMap[idx] ? 'true' : 'false',
          });
          var n = el('span', 'sv-vf-bay-pill__num'); n.textContent = 'BAY 0' + (idx + 1);
          var sk = el('span', 'sv-vf-bay-pill__sku'); sk.textContent = it ? it.skuId : (idx === 5 ? st.bay6Mode : 'Open');
          pill.appendChild(n); pill.appendChild(sk);
          pill.addEventListener('click', function () {
            st.activeBay = idx;
            renderPanel();
            if (st.driver) st.driver.focusBay(idx);
            else openWhatArrives(idx);
          });
          baySsot.appendChild(pill);
        })(i);
      }

      // Bay 6 T3-A <-> T3-B toggle bar
      bay6Bar.hidden = st.scope === 'ms_embedded';
      bay6Label.textContent = st.bay6Mode === 'T3-A' ? 'Bay 06: T3-A Tasting Sachet (.glb)' : 'Bay 06: T3-B Full Box 10% Locked';
      bay6Toggle.textContent = st.bay6Mode === 'T3-A' ? 'Upgrade to T3-B (Full Box 10%)' : 'Switch to T3-A (Tasting Sachet)';

      // Diet capsules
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
      engToggle.textContent = expandEngrave ? 'Pool 5 · 48h Laser Engraving ▾' : 'Pool 5 · 48h Laser Engraving ▸';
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

      // Z1 Zero-Motion Checkout & G-0 Bar
      var filled = st.slots.filter(Boolean);
      var cal = tierCalibration(filled.length);
      z1Count.textContent = filled.length + ' / 6 Bays';
      z1Saving.textContent = cal.pct + ' Routine Saving';
      addBtn.hidden = st.scope === 'ms_embedded';
      st.handoffUrl = buildStandaloneUrl(st);
      jumpLink.hidden = st.scope !== 'single_pool';
      jumpLink.href = st.handoffUrl;
      var cur = st.slots[st.activeBay];
      g0Bar.textContent = cur
        ? ('G-0 Read-Only · Bay 0' + (st.activeBay + 1) + ' · ' + cur.skuId + ' · Lab ' + (cur.labReportRef || cur.lab))
        : ('G-0 Read-Only · Bay 0' + (st.activeBay + 1) + ' · ' + (st.activeBay === 5 ? st.bay6Mode + ' Slot' : 'Open Bay'));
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

    async function elevate(bayIndex, trigger) {
      if (st.elevated) return;
      st.elevated = true;
      st.activeBay = typeof bayIndex === 'number' ? bayIndex : st.activeBay;
      st.triggerEl = trigger || document.activeElement;
      st.degradedTo2D = false; st.degradeReason = null; tbDegrade.hidden = true; fallback2dWrap.hidden = true;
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
        onBayFocus: function (info) { st.activeBay = info.bayIndex; openWhatArrives(info.bayIndex); renderPanel(); emitSnapshot(); },
        onCrestFocus: function () { waDrawer.hidden = true; st.waOpen = false; st.lidDeg = 0; lidBtn.textContent = 'Open Lid 72°'; emitSnapshot(); },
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
      waDrawer.hidden = true; st.waOpen = false;
      st.stage = 's4'; floatEl.setAttribute('data-stage', 's4');
      if (!motionOff(o)) await new Promise(function (r) { setTimeout(r, 120); });
      if (st.driver) { st.driver.dispose('s4_demote'); st.driver = null; }
      floatEl.hidden = true;
      st.stage = 's0'; floatEl.setAttribute('data-stage', 's0');
      if (st.triggerEl && typeof st.triggerEl.focus === 'function') st.triggerEl.focus();
      emitSnapshot();
    }

    // Add This Bundle: 0ms async cart dispatch + >=250ms triple-click idempotency lock + parallel <=480ms seal ceremony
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
      // 0ms async cart event + real SVCart batch sync (never waits for seal animation!)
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

    // ---- Deterministic M-S Command Bus (sv:bundle:cmd -> sv:bundle:state_snapshot, llmCallsCount === 0) ----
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
          if (st.driver) await st.driver.focusBay(p.bayIndex || 0);
          else { st.activeBay = p.bayIndex || 0; openWhatArrives(st.activeBay); renderPanel(); }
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

    // Wire UI & bus listeners
    var onBusCmd = function (e) { execCmd(e.detail); };
    global.addEventListener('sv:bundle:cmd', onBusCmd);

    elevateBtn.addEventListener('click', function () { elevate(st.activeBay, elevateBtn); });
    closeBtn.addEventListener('click', function () { demote(); });
    crestBtn.addEventListener('click', function () { if (st.driver) st.driver.focusCrest(); });
    lidBtn.addEventListener('click', function () {
      st.lidDeg = st.lidDeg > 0 ? 0 : 72;
      lidBtn.textContent = st.lidDeg > 0 ? 'Close Lid 0°' : 'Open Lid 72°';
      if (st.driver) st.driver.setLid(st.lidDeg);
    });
    resetCamBtn.addEventListener('click', function () { waDrawer.hidden = true; st.waOpen = false; if (st.driver) st.driver.resetCamera(); });
    waClose.addEventListener('click', function () { waDrawer.hidden = true; st.waOpen = false; if (st.driver) st.driver.resetCamera(); });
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
    dropZone.addEventListener('dragover', function (e) { e.preventDefault(); dropZone.setAttribute('data-over', 'true'); });
    dropZone.addEventListener('dragleave', function () { dropZone.setAttribute('data-over', 'false'); });
    dropZone.addEventListener('drop', function (e) { e.preventDefault(); dropZone.setAttribute('data-over', 'false'); if (st.driver) st.driver.finishPullOut('remove'); });

    var onKey = function (e) {
      if (e.key !== 'Escape' || !st.elevated) return;
      if (st.driver && st.driver.getTelemetry().cameraPreset !== 'tray_view') {
        waDrawer.hidden = true; st.waOpen = false; st.driver.resetCamera();
      } else {
        demote();
      }
    };
    global.addEventListener('keydown', onKey);
    coldHost.addEventListener('sv:cold2d:bay-activate', function (e) { elevate(e.detail.bayIndex, e.target); });

    return (catalog.loadSeed ? catalog.loadSeed() : Promise.resolve()).then(function () {
      initSlots();
      return global.SVBundleCold2D.mount(coldHost, {
        projection: o.projection, base: o.base, permissionScope: st.scope, market: o.market, season: st.season,
        slots: st.slots.map(function (s) { return s ? s.skuId : null; }), priority: true,
      });
    }).then(function (ch) {
      st.coldHandle = ch;
      renderPanel();
      return {
        get state() { return buildSnapshot(); },
        get driver() { return st.driver; },
        elevate: elevate,
        demote: demote,
        execCmd: execCmd,
        triggerAddBundle: handleAddBundleClick,
        setLayoutVariant: function (v) { if (LAYOUTS[v]) { st.layout = v; renderPanel(); emitSnapshot(); } },
        getCartDispatches: function () { return st.cartDispatches.slice(); },
        destroy: function () {
          global.removeEventListener('sv:bundle:cmd', onBusCmd);
          global.removeEventListener('keydown', onKey);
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
      bootP2Hosts();
    }
  }

  global[NS] = { version: '2.1.0-live-r2', mount: mount, boot: bootP2Hosts };
})(typeof window !== 'undefined' ? window : this);
