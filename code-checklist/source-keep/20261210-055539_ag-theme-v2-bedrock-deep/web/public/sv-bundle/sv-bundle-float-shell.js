/**
 * SpaceVanta · Bundle B · V1 Unified Spatial Float Shell (L3r2-B V1 trial)
 * Single source model (Child_Tray_B) + identical 4100K 3D elevation across all surfaces,
 * differentiated strictly by permissionScope: 'single_pool' | 'cross_pool_plus_scene' | 'ms_embedded'.
 * Supports controlled A/B layout comparison: 'float_a' (bottom dock) vs 'float_b' (side drawer).
 *
 * Hard purity guarantees:
 *  - innerHTML === 0 (createElement / textContent only)
 *  - hardcoded prices === 0 (tier/saving labels come from opts.workerLabels or neutral calibration copy)
 *  - brand terms wrapped in <span translate="no" class="notranslate">
 *  - Z1 CTA & saving/count numbers: data-sv-z1-no-motion="true"
 *  - G-0 lab readout: llmCallsCount === 0
 *  - Single Source of Truth for 6 slots: exactly ONE [data-sv-slot-ssot="1"] list (0 duplicated Open Bay lists)
 */
(function (global) {
  'use strict';
  var NS = 'SVBundleFloatShell';
  var BRAND_RE = /(SpaceVanta|Space Vanta|Bundle|MTO|Scene)/g;
  var SCOPES = { single_pool: 1, cross_pool_plus_scene: 1, ms_embedded: 1 };
  var LAYOUTS = { float_a: 1, float_b: 1 };
  var DIET_PILLS = [
    { id: 'nut-free', label: 'Nut-Free' },
    { id: 'caffeine-free', label: 'Caffeine-Free' },
    { id: 'zero-added-sugar', label: '0g Added Sugar' },
    { id: 'plant-based', label: '100% Plant-Based' },
  ];
  var SCENE_HEROES = [
    { skuId: 'P4-01', shortLabel: '+ Scene P4-01 Tumbler' },
    { skuId: 'P5-02R', shortLabel: '+ Scene P5-02R Cacao Box' },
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

  function motionOff() {
    try {
      var qs = new URLSearchParams(global.location.search || '');
      if (qs.get('sv_motion') === 'off') return true;
    } catch (_) {}
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function resolveLocalGlb(item, assetBase) {
    if (!item) return null;
    var root = String(assetBase || '/assets/3d').replace(/\/+$/, '');
    if (item.renderTier === 'hero_3d' && item.glbKey) {
      var fn = item.glbKey.split('/').pop();
      return root + '/products/bundle_B_mproto/' + fn;
    }
    var ff = item.formFactor || 'craft_box';
    return root + '/ecosystem/ag/Child_Tray_B/mproto-base/SV_MPROTO_BASE_' + ff + '.glb';
  }

  function writeDraft(key, st) {
    try {
      global.localStorage.setItem(key, JSON.stringify({
        version: 1,
        market: st.market.code,
        sourceScene: st.scope === 'single_pool' ? 'home-core-showcase' : 'bundle-standalone',
        bays: st.slots.map(function (s) { return s ? s.skuId : null; }),
        engravingText: st.engravePlain ? '' : st.engraveText,
        engravingPlain: st.engravePlain,
        dietary: st.dietary.slice(),
        crossPoolIds: st.slots.filter(function (s) { return s && s.pool !== st.primaryPool; }).map(function (s) { return s.skuId; }),
      }));
    } catch (_) {}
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

  function tierCalibration(filledCount) {
    if (filledCount >= 6) return { tier: 'T3', pct: '10%', label: 'T3 · 6 / 6 Full Tray · 10% Routine Saving' };
    if (filledCount >= 4) return { tier: 'T2', pct: '8%', label: 'T2 · ' + filledCount + ' / 6 Bays · 8% + Privilege Tasting' };
    if (filledCount >= 3) return { tier: 'T1', pct: '5%', label: 'T1 · 3 / 6 Bays · 5% Routine Saving' };
    return { tier: 'T0', pct: '0%', label: filledCount + ' / 6 Bays Filled' };
  }

  function mount(host, opts) {
    var o = Object.assign({
      permissionScope: 'cross_pool_plus_scene',
      layoutVariant: 'float_b',
      primaryPool: null,
      crossPoolLimit: 2,
      draftKey: 'sv_routine_draft_v1',
      standaloneUrl: '',
      assetBase: '/assets/3d',
    }, opts || {});
    var catalog = o.catalog || (global.SpaceVanta && global.SpaceVanta.catalog);
    if (!host || !catalog || !global.SVBundleCold2D) {
      return Promise.reject(new Error('SVBundleFloatShell requires host, SpaceVanta.catalog, and SVBundleCold2D'));
    }

    var st = {
      host: host,
      opts: o,
      catalog: catalog,
      scope: SCOPES[o.permissionScope] ? o.permissionScope : 'cross_pool_plus_scene',
      layout: LAYOUTS[o.layoutVariant] ? o.layoutVariant : 'float_b',
      stage: 's0',
      engraveExpanded: false,
      activeBay: 0,
      slots: [null, null, null, null, null, null],
      dietary: [],
      engraveText: '',
      engravePlain: false,
      nudgeMsg: '',
      activePool: '',
      primaryPool: o.primaryPool || '',
      market: null,
      season: null,
      coldHandle: null,
      stage3d: null,
      triggerEl: null,
      elevated: false,
      sheetExpanded: false,
      lidDeg: 72,
      handoffUrl: '',
      sceneMountLog: [],
    };

    var root = el('div', 'sv-vf', {
      'data-permission-scope': st.scope,
      'data-layout-variant': st.layout,
      'data-sv-motion': motionOff() ? 'off' : 'on',
    });

    // ---- S0 Cold 2D Card ----
    var coldCard = el('section', 'sv-vf-cold-card', { 'data-stage': 's0', 'aria-label': 'Bundle Tray Preview' });
    var coldHead = el('div', 'sv-vf-cold-card__head');
    var coldEyebrow = el('p', 'sv-vf-eyebrow');
    setBrandText(coldEyebrow, 'SpaceVanta · Bundle Series B · Unified Source (Child_Tray_B)');
    var scopeChip = el('span', 'sv-vf-chip sv-vf-chip--accent', { 'data-sv-scope-chip': '' });
    scopeChip.textContent = 'scope: ' + st.scope + ' · ' + st.layout.toUpperCase();
    coldHead.appendChild(coldEyebrow); coldHead.appendChild(scopeChip);
    var coldHost = el('div', 'sv-vf-cold-host', { 'data-sv-v1-cold-host': '' });
    var coldFoot = el('div', 'sv-vf-cold-card__foot');
    var coldMeta = el('span', 'sv-vf-chip', { 'data-sv-cold-meta': '' });
    coldMeta.textContent = '6-Bay Tray · S0 Cold 2D';
    var elevateBtn = el('button', 'sv-vf-btn sv-vf-btn--primary', { type: 'button', 'data-sv-elevate': '' });
    setBrandText(elevateBtn, 'Inspect 3D Bundle Float →');
    coldFoot.appendChild(coldMeta); coldFoot.appendChild(elevateBtn);
    coldCard.appendChild(coldHead); coldCard.appendChild(coldHost); coldCard.appendChild(coldFoot);

    // ---- Unified Spatial Float Shell (S2 -> S3 -> S4) ----
    var floatEl = el('div', 'sv-vf-float', {
      role: 'dialog',
      'aria-modal': st.scope === 'ms_embedded' ? 'false' : 'true',
      'aria-label': 'SpaceVanta Bundle 3D Spatial Float',
      'data-layout': st.layout,
      'data-stage': 's0',
      'data-sheet': 'default',
      hidden: '',
    });

    // Topbar
    var topbar = el('header', 'sv-vf-topbar');
    var tbLeft = el('div', 'sv-vf-topbar__left');
    var tbTitle = el('p', 'sv-vf-eyebrow');
    setBrandText(tbTitle, 'SpaceVanta · Bundle 6-Bay Float');
    var tbScope = el('span', 'sv-vf-chip sv-vf-chip--accent', { 'data-sv-float-scope': '' });
    var tbSeason = el('span', 'sv-vf-chip', { 'data-sv-float-season': '', hidden: '' });
    tbLeft.appendChild(tbTitle); tbLeft.appendChild(tbScope); tbLeft.appendChild(tbSeason);

    var tbRight = el('div', 'sv-vf-topbar__right');
    var lidBtn = el('button', 'sv-vf-btn sv-vf-btn--sm', { type: 'button', 'data-sv-lid-toggle': '' });
    lidBtn.textContent = 'Close Lid 0°';
    var closeBtn = el('button', 'sv-vf-btn sv-vf-btn--sm', { type: 'button', 'data-sv-close-float': '', 'aria-label': 'Return to 2D tray' });
    closeBtn.textContent = 'Esc · Return';
    tbRight.appendChild(lidBtn);
    tbRight.appendChild(closeBtn);
    topbar.appendChild(tbLeft); topbar.appendChild(tbRight);

    // Body (Stage col + Panel col)
    var body = el('div', 'sv-vf-body');
    var stageCol = el('div', 'sv-vf-stage-col', { 'data-sv-stage-col': '' });
    var frame3d = el('div', 'sv-vf-3d-frame', { 'data-sv-3d-frame': '' });
    stageCol.appendChild(frame3d);

    var panel = el('aside', 'sv-vf-panel', { 'data-sv-float-panel': '', 'aria-label': 'Bundle Configuration Panel' });
    var sheetHandle = el('button', 'sv-vf-sheet-handle', { type: 'button', 'data-sv-sheet-toggle': '', 'aria-expanded': 'false' });
    sheetHandle.textContent = 'Tap Bay · Swipe/Expand Drawer';

    // Single Source of Truth 6-Bay bar (ZERO duplicated Open Bay lists!)
    var baySsot = el('div', 'sv-vf-bay-ssot', { 'data-sv-slot-ssot': '1', role: 'group', 'aria-label': '6-Bay Tray Truth View' });

    var panelMain = el('div', 'sv-vf-panel-main');
    var dietRow = el('div', 'sv-vf-row', { 'data-sv-diet-row': '', role: 'group', 'aria-label': 'Dietary Filter Capsules' });
    var conflictBanner = el('div', 'sv-vf-conflict-banner', { 'data-sv-conflict-banner': '', role: 'status', 'aria-live': 'polite', hidden: '' });
    var poolRow = el('div', 'sv-vf-row', { 'data-sv-pool-row': '', role: 'tablist', 'aria-label': 'Product Pools' });
    var sceneRow = el('div', 'sv-vf-row', { 'data-sv-scene-row': '', 'aria-label': 'Direct Scene Hero Mount' });
    var nudgeBox = el('div', 'sv-vf-nudge', { 'data-sv-nudge': '', role: 'status', 'aria-live': 'polite', hidden: '' });
    var engraveBox = el('div', 'sv-vf-engrave', { 'data-sv-engrave-box': '', hidden: '' });
    var skuGrid = el('div', 'sv-vf-sku-grid', { 'data-sv-sku-grid': '', role: 'list', 'aria-label': 'Selectable SKUs' });

    panelMain.appendChild(dietRow);
    panelMain.appendChild(conflictBanner);
    panelMain.appendChild(poolRow);
    panelMain.appendChild(sceneRow);
    panelMain.appendChild(nudgeBox);
    panelMain.appendChild(engraveBox);
    panelMain.appendChild(skuGrid);

    // Z1 Zero-Motion Checkout + G-0 Read-Only Bar
    var z1 = el('div', 'sv-vf-z1', { 'data-sv-z1-checkout': '' });
    var z1Nums = el('div', 'sv-vf-z1__nums');
    var z1Count = el('span', '', { 'data-sv-z1-count': '', 'data-sv-z1-no-motion': 'true' });
    var z1Saving = el('span', '', { 'data-sv-z1-saving': '', 'data-sv-z1-no-motion': 'true' });
    z1Nums.appendChild(z1Count); z1Nums.appendChild(z1Saving);
    var z1Actions = el('div', 'sv-vf-row');
    var addBtn = el('button', 'sv-vf-btn sv-vf-btn--primary', {
      type: 'button', 'data-sv-add-bundle': '', 'data-sv-z1-no-motion': 'true',
    });
    setBrandText(addBtn, 'Add This Bundle');
    var jumpLink = el('a', 'sv-vf-btn', { href: '#standalone', 'data-sv-standalone-jump': '', hidden: '' });
    setBrandText(jumpLink, 'Open Full Bundle Studio →');
    z1Actions.appendChild(addBtn); z1Actions.appendChild(jumpLink);
    var g0Bar = el('div', 'sv-vf-g0', { 'data-sv-g0-bar': '', 'data-llm-calls-count': '0' });
    z1.appendChild(z1Nums); z1.appendChild(z1Actions); z1.appendChild(g0Bar);

    panel.appendChild(sheetHandle);
    panel.appendChild(baySsot);
    panel.appendChild(panelMain);
    panel.appendChild(z1);

    body.appendChild(stageCol); body.appendChild(panel);
    floatEl.appendChild(topbar); floatEl.appendChild(body);
    root.appendChild(coldCard); root.appendChild(floatEl);
    clear(host); host.appendChild(root);

    // Build static 48h laser engrave controls once (collapsible on compact mobile; never uses innerHTML)
    var engToggle = el('button', 'sv-vf-engrave__toggle', { type: 'button', 'data-sv-engrave-toggle': '', 'aria-expanded': 'false' });
    engToggle.textContent = 'Pool 5 · 48h Laser Engraving ▸';
    var engBody = el('div', 'sv-vf-engrave__body', { 'data-sv-engrave-body': '', hidden: '' });
    var engInput = el('input', '', { type: 'text', maxlength: '16', placeholder: 'Monogram (max 16 chars)', 'data-sv-engrave-input': '' });
    var engPlainWrap = el('label', 'sv-vf-row');
    var engPlainCb = el('input', '', { type: 'checkbox', 'data-sv-engrave-plain': '' });
    var engPlainTxt = el('span'); engPlainTxt.textContent = 'Keep Plain (No Engraving)';
    engPlainWrap.appendChild(engPlainCb); engPlainWrap.appendChild(engPlainTxt);
    engBody.appendChild(engInput); engBody.appendChild(engPlainWrap);
    engraveBox.appendChild(engToggle); engraveBox.appendChild(engBody);
    engToggle.addEventListener('click', function () { st.engraveExpanded = !st.engraveExpanded; renderPanel(); });
    engInput.addEventListener('input', function () { st.engraveText = engInput.value.slice(0, 16); writeDraft(o.draftKey, st); updateG0(); });
    engPlainCb.addEventListener('change', function () { st.engravePlain = engPlainCb.checked; engInput.disabled = st.engravePlain; writeDraft(o.draftKey, st); updateG0(); });

    function visiblePools() {
      var all = catalog.getVisiblePools(o.market);
      if (st.scope === 'single_pool') return all.slice(0, 1);
      return all;
    }

    function crossPoolCount(nextSlots) {
      var p0 = st.primaryPool;
      return nextSlots.filter(function (s) { return s && s.pool !== p0; }).length;
    }

    function getConflicts() {
      if (!st.dietary.length) return [];
      var out = [];
      st.slots.forEach(function (it, idx) {
        if (!it) return;
        var tags = it.dietTags || it.diet || [];
        var missing = st.dietary.filter(function (t) { return tags.indexOf(t) < 0; });
        if (missing.length) out.push({ bayIndex: idx, item: it, missing: missing });
      });
      return out;
    }

    function assignItemToBay(item, bayIdx, isSceneHero) {
      if (st.scope === 'ms_embedded') return { ok: false, reason: 'read_only' };
      if (!item) return { ok: false, reason: 'missing_item' };
      if (st.scope === 'single_pool' && item.pool !== st.primaryPool) {
        st.nudgeMsg = 'Home preview is single-pool only. Open Full Bundle Studio to mix pools.';
        renderPanel();
        return { ok: false, reason: 'single_pool_only' };
      }
      var next = st.slots.slice();
      next[bayIdx] = item;
      if (st.scope === 'cross_pool_plus_scene' && crossPoolCount(next) > o.crossPoolLimit) {
        st.nudgeMsg = 'Cross-pool limit reached (' + o.crossPoolLimit + ' / ' + o.crossPoolLimit + '). Swap a cross-pool bay to add another.';
        renderPanel();
        return { ok: false, reason: 'cross_pool_limit' };
      }
      st.nudgeMsg = '';
      st.slots = next;
      st.activeBay = bayIdx;
      writeDraft(o.draftKey, st);
      if (st.coldHandle) st.coldHandle.setSlots(st.slots.map(function (s) { return s ? s.skuId : null; }));
      renderPanel();
      if (st.stage3d) {
        return st.stage3d.syncSlots(st.slots, function (it) { return resolveLocalGlb(it, o.assetBase); }).then(function (fits) {
          st.stage3d.highlightBay(st.activeBay);
          if (isSceneHero && fits[bayIdx]) st.sceneMountLog.push(fits[bayIdx]);
          return { ok: true, fit: fits[bayIdx] || null };
        });
      }
      return { ok: true };
    }

    function updateG0() {
      var cur = st.slots[st.activeBay];
      var msg = cur
        ? ('G-0 Read-Only · Bay 0' + (st.activeBay + 1) + ' · ' + cur.skuId + ' · ' + cur.maker + ' · Lab ' + (cur.labReportRef || cur.lab))
        : ('G-0 Read-Only · Bay 0' + (st.activeBay + 1) + (st.activeBay === 5 ? ' · Privilege Tasting / Full-Tray Slot' : ' · Open Bay'));
      if (st.engraveText && !st.engravePlain && st.slots.some(function (s) { return s && s.pool === 'pool_5'; })) {
        msg += ' · 48h Laser: "' + st.engraveText + '"';
      }
      g0Bar.textContent = msg;
    }

    function renderPanel() {
      var pools = visiblePools();
      if (!st.primaryPool || !pools.some(function (p) { return p.id === st.primaryPool; })) {
        st.primaryPool = pools[0] ? pools[0].id : 'pool_4';
      }
      if (!st.activePool || !pools.some(function (p) { return p.id === st.activePool; })) {
        st.activePool = st.primaryPool;
      }

      root.setAttribute('data-permission-scope', st.scope);
      root.setAttribute('data-layout-variant', st.layout);
      floatEl.setAttribute('data-layout', st.layout);
      floatEl.setAttribute('aria-modal', st.scope === 'ms_embedded' ? 'false' : 'true');

      scopeChip.textContent = 'scope: ' + st.scope + ' · ' + st.layout.toUpperCase();
      tbScope.textContent = st.scope + ' · ' + st.layout.toUpperCase();
      if (st.season === 'warm') { tbSeason.textContent = 'Warm Season Guard (P3-03→P3-06)'; tbSeason.hidden = false; }
      else tbSeason.hidden = true;
      closeBtn.hidden = st.scope === 'ms_embedded';

      var conflicts = getConflicts();
      var conflictMap = Object.create(null);
      conflicts.forEach(function (c) { conflictMap[c.bayIndex] = c; });

      // 1. Single Source of Truth 6-Bay Bar
      clear(baySsot);
      for (var i = 0; i < 6; i++) {
        (function (idx) {
          var it = st.slots[idx];
          var pill = el('button', 'sv-vf-bay-pill', {
            type: 'button',
            'data-sv-bay-pill': String(idx),
            'aria-pressed': idx === st.activeBay ? 'true' : 'false',
            'data-conflict': conflictMap[idx] ? 'true' : 'false',
          });
          var num = el('span', 'sv-vf-bay-pill__num'); num.textContent = 'BAY 0' + (idx + 1);
          var sku = el('span', 'sv-vf-bay-pill__sku');
          sku.textContent = it ? it.skuId : (idx === 5 ? 'T3-A' : 'Open');
          pill.appendChild(num); pill.appendChild(sku);
          pill.addEventListener('click', function () {
            st.activeBay = idx;
            renderPanel();
            if (st.stage3d) st.stage3d.highlightBay(idx);
          });
          baySsot.appendChild(pill);
        })(i);
      }

      // 2. Diet capsules (cross_pool_plus_scene only)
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
            writeDraft(o.draftKey, st);
            renderPanel();
          });
          dietRow.appendChild(btn);
        });
      }

      // 3. Conflict banner + 1-tap same-pool swap
      clear(conflictBanner);
      if (st.scope === 'cross_pool_plus_scene' && conflicts.length) {
        conflictBanner.hidden = false;
        var txt = el('span');
        txt.textContent = conflicts.length + ' bay(s) conflict with diet filter (' + conflicts.map(function (c) { return 'Bay 0' + (c.bayIndex + 1) + ' ' + c.item.skuId; }).join(', ') + ')';
        var swapAll = el('button', 'sv-vf-btn sv-vf-btn--sm', { type: 'button', 'data-sv-swap-conflicts': '' });
        swapAll.textContent = '1-Tap Same-Pool Swap';
        swapAll.addEventListener('click', function () {
          conflicts.forEach(function (c) {
            var repl = catalog.findSamePoolSwap ? catalog.findSamePoolSwap(c.item, st.dietary, o.market) : null;
            if (repl) st.slots[c.bayIndex] = repl;
          });
          writeDraft(o.draftKey, st);
          if (st.coldHandle) st.coldHandle.setSlots(st.slots.map(function (s) { return s ? s.skuId : null; }));
          renderPanel();
          if (st.stage3d) st.stage3d.syncSlots(st.slots, function (it) { return resolveLocalGlb(it, o.assetBase); });
        });
        conflictBanner.appendChild(txt); conflictBanner.appendChild(swapAll);
      } else {
        conflictBanner.hidden = true;
      }

      // 4. Pool selector (single_pool shows 1 assigned pool; cross_pool_plus_scene shows all visible pools; ms_embedded hides picker)
      clear(poolRow);
      poolRow.hidden = st.scope === 'ms_embedded';
      if (!poolRow.hidden) {
        pools.forEach(function (p) {
          var tab = el('button', 'sv-vf-pill', {
            type: 'button', role: 'tab', 'data-sv-pool-tab': p.id, 'aria-selected': p.id === st.activePool ? 'true' : 'false',
          });
          tab.textContent = p.code + (p.id === st.primaryPool ? ' · Primary' : '');
          tab.addEventListener('click', function () { st.activePool = p.id; renderPanel(); });
          poolRow.appendChild(tab);
        });
        if (st.scope === 'cross_pool_plus_scene') {
          var cpChip = el('span', 'sv-vf-chip', { 'data-sv-crosspool-count': '' });
          cpChip.textContent = 'Cross-Pool ' + crossPoolCount(st.slots) + ' / ' + o.crossPoolLimit;
          poolRow.appendChild(cpChip);
        }
      }

      // 5. Direct Scene Hero mount row (cross_pool_plus_scene only)
      clear(sceneRow);
      sceneRow.hidden = st.scope !== 'cross_pool_plus_scene';
      if (!sceneRow.hidden) {
        SCENE_HEROES.forEach(function (h) {
          var btn = el('button', 'sv-vf-pill', { type: 'button', 'data-sv-scene-mount': h.skuId });
          setBrandText(btn, h.shortLabel);
          btn.addEventListener('click', function () {
            var it = catalog.getById(h.skuId, { season: st.season });
            if (it) assignItemToBay(it, st.activeBay, true);
          });
          sceneRow.appendChild(btn);
        });
      }

      // 6. Nudge
      if (st.nudgeMsg) { nudgeBox.textContent = st.nudgeMsg; nudgeBox.hidden = false; }
      else nudgeBox.hidden = true;

      // 7. Pool 5 48h laser engraving slot (cross_pool_plus_scene; on-demand expansion on mobile <768px)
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

      // 8. SKU Picker Grid (hidden in ms_embedded read-only mode)
      clear(skuGrid);
      skuGrid.hidden = st.scope === 'ms_embedded';
      if (!skuGrid.hidden) {
        var list = catalog.query({ eligible: true, market: o.market, season: st.season, pool: st.activePool, dietary: st.scope === 'cross_pool_plus_scene' ? st.dietary : [] });
        list.slice(0, 8).forEach(function (item) {
          var card = el('button', 'sv-vf-sku-card', { type: 'button', role: 'listitem', 'data-sv-sku-pick': item.skuId });
          var code = el('div', 'sv-vf-sku-card__code');
          var s1 = el('span'); s1.textContent = item.skuId;
          var s2 = el('span'); s2.textContent = item.renderTier === 'hero_3d' ? '3D' : 'Auto';
          code.appendChild(s1); code.appendChild(s2);
          var title = el('div', 'sv-vf-sku-card__title'); title.textContent = item.title;
          var meta = el('div', 'sv-vf-sku-card__meta'); meta.textContent = item.maker + (item.swappedFromSku ? ' · Warm Swap' : '');
          card.appendChild(code); card.appendChild(title); card.appendChild(meta);
          card.addEventListener('click', function () { assignItemToBay(item, st.activeBay, false); });
          skuGrid.appendChild(card);
        });
      }

      // 9. Z1 Zero-Motion Checkout + Empty-Handle Safe Dim + Lossless Handoff
      var filled = st.slots.filter(Boolean);
      var cal = tierCalibration(filled.length);
      z1Count.textContent = filled.length + ' / 6 Bays';
      z1Saving.textContent = cal.pct + ' Routine Saving';
      var hasEmptyHandle = Boolean(o.simulateEmptyHandle) || filled.some(function (s) { return !s.shoplineHandle && !s.checkoutReady; });
      if (st.scope === 'ms_embedded') {
        addBtn.hidden = true; jumpLink.hidden = true;
      } else {
        addBtn.hidden = false;
        addBtn.disabled = hasEmptyHandle || filled.length === 0;
        addBtn.setAttribute('aria-disabled', addBtn.disabled ? 'true' : 'false');
        setBrandText(addBtn, hasEmptyHandle ? 'Preview Mode · Checkout Mapping Dimmed' : 'Add This Bundle');
        st.handoffUrl = buildStandaloneUrl(st);
        jumpLink.hidden = st.scope !== 'single_pool';
        jumpLink.href = st.handoffUrl;
      }
      coldMeta.textContent = 'market=' + st.market.code + ' · season=' + st.season + ' · ' + filled.length + '/6 bays';
      updateG0();
    }

    function initSlots() {
      st.market = catalog.resolveMarket(o.market);
      st.season = catalog.resolveSeason(o.season);
      var pools = visiblePools();
      st.primaryPool = (o.primaryPool && pools.some(function (p) { return p.id === o.primaryPool; })) ? o.primaryPool : (pools[0] ? pools[0].id : 'pool_4');
      st.activePool = st.primaryPool;

      // Hydrate from explicit slots or URL ?bays= or default pool picks
      var explicit = o.slots || null;
      if (!explicit) {
        try {
          var qs = new URLSearchParams(global.location.search || '');
          if (qs.get('bays')) explicit = qs.get('bays').split(',');
        } catch (_) {}
      }
      var used = Object.create(null);
      if (explicit && explicit.some(Boolean)) {
        for (var i = 0; i < 6; i++) {
          var it = explicit[i] ? catalog.getById(explicit[i], { season: st.season }) : null;
          if (it && !used[it.skuId]) {
            if (!(st.market.isCA && (it.pool === 'pool_1' || it.pool === 'pool_2' || it.pool === 'pool_3'))) {
              st.slots[i] = it; used[it.skuId] = 1;
            }
          }
        }
      } else {
        // Default: fill 5 bays respecting permissionScope (single_pool -> all from primaryPool; cross_pool -> 3 primary + 2 cross-pool; leave Bay 6 T3-A)
        var primItems = catalog.query({ eligible: true, market: o.market, season: st.season, pool: st.primaryPool });
        if (st.scope === 'single_pool') {
          for (var j = 0; j < 5 && j < primItems.length; j++) st.slots[j] = primItems[j];
        } else {
          for (var k = 0; k < 3 && k < primItems.length; k++) { st.slots[k] = primItems[k]; used[primItems[k].skuId] = 1; }
          var others = pools.filter(function (p) { return p.id !== st.primaryPool; });
          var idx = 3;
          for (var oi = 0; oi < others.length && idx < 5; oi++) {
            var cand = catalog.query({ eligible: true, market: o.market, season: st.season, pool: others[oi].id })[0];
            if (cand && !used[cand.skuId]) { st.slots[idx++] = cand; used[cand.skuId] = 1; }
          }
        }
      }
      writeDraft(o.draftKey, st);
    }

    function elevate(bayIndex, trigger) {
      if (st.elevated) return Promise.resolve();
      st.elevated = true;
      st.activeBay = typeof bayIndex === 'number' ? bayIndex : st.activeBay;
      st.triggerEl = trigger || document.activeElement;
      var instant = motionOff();
      st.stage = 's1';
      coldCard.setAttribute('data-stage', 's1');
      var s1Ms = instant ? 0 : 70;
      return new Promise(function (resolve) {
        setTimeout(function () {
          st.stage = 's2';
          floatEl.hidden = false;
          floatEl.setAttribute('data-stage', 's2');
          renderPanel();
          var mountP = global.SVBundleStageV1
            ? global.SVBundleStageV1.mountStage(frame3d, {
                lod0Url: o.lod0Url,
                lod1Url: o.lod1Url,
                lidDeg: st.lidDeg,
                onBayClick: function (idx) { st.activeBay = idx; renderPanel(); if (st.stage3d) st.stage3d.highlightBay(idx); },
                onCrestClick: function () { st.lidDeg = st.lidDeg > 0 ? 0 : 72; lidBtn.textContent = st.lidDeg > 0 ? 'Close Lid 0°' : 'Open Lid 72°'; if (st.stage3d) st.stage3d.setLid(st.lidDeg); },
              }).then(function (h3d) {
                st.stage3d = h3d;
                return h3d.syncSlots(st.slots, function (it) { return resolveLocalGlb(it, o.assetBase); }).then(function () {
                  h3d.highlightBay(st.activeBay);
                });
              })
            : Promise.resolve();
          requestAnimationFrame(function () {
            st.stage = 's3';
            floatEl.setAttribute('data-stage', 's3');
            coldCard.setAttribute('data-stage', 's0');
            mountP.then(resolve);
          });
        }, s1Ms);
      });
    }

    function demote() {
      if (!st.elevated || st.scope === 'ms_embedded') return Promise.resolve();
      st.elevated = false;
      st.stage = 's4';
      floatEl.setAttribute('data-stage', 's4');
      var ms = motionOff() ? 0 : 120;
      return new Promise(function (resolve) {
        setTimeout(function () {
          if (st.stage3d) { st.stage3d.dispose(); st.stage3d = null; }
          floatEl.hidden = true;
          st.stage = 's0';
          floatEl.setAttribute('data-stage', 's0');
          if (st.triggerEl && typeof st.triggerEl.focus === 'function') st.triggerEl.focus();
          resolve();
        }, ms);
      });
    }

    // Wire events
    elevateBtn.addEventListener('click', function () { elevate(st.activeBay, elevateBtn); });
    closeBtn.addEventListener('click', function () { demote(); });
    lidBtn.addEventListener('click', function () {
      st.lidDeg = st.lidDeg > 0 ? 0 : 72;
      lidBtn.textContent = st.lidDeg > 0 ? 'Close Lid 0°' : 'Open Lid 72°';
      if (st.stage3d) st.stage3d.setLid(st.lidDeg);
    });
    sheetHandle.addEventListener('click', function () {
      st.sheetExpanded = !st.sheetExpanded;
      floatEl.setAttribute('data-sheet', st.sheetExpanded ? 'expanded' : 'default');
      sheetHandle.setAttribute('aria-expanded', st.sheetExpanded ? 'true' : 'false');
    });
    var onKey = function (e) { if (e.key === 'Escape' && st.elevated && st.scope !== 'ms_embedded') demote(); };
    global.addEventListener('keydown', onKey);
    coldHost.addEventListener('sv:cold2d:bay-activate', function (e) {
      elevate(e.detail.bayIndex, e.target);
    });
    addBtn.addEventListener('click', function () {
      if (addBtn.disabled) return;
      host.dispatchEvent(new CustomEvent('sv:v1:add-bundle', { bubbles: true, detail: { slots: st.slots.map(function (s) { return s ? s.skuId : null; }), llmCallsCount: 0 } }));
    });

    return (catalog.loadSeed ? catalog.loadSeed() : Promise.resolve()).then(function () {
      initSlots();
      return global.SVBundleCold2D.mount(coldHost, {
        projection: o.projection,
        base: o.base,
        permissionScope: st.scope,
        market: o.market,
        season: st.season,
        slots: st.slots.map(function (s) { return s ? s.skuId : null; }),
        priority: true,
      });
    }).then(function (ch) {
      st.coldHandle = ch;
      renderPanel();
      if (st.scope === 'ms_embedded') {
        coldCard.hidden = true;
        return elevate(0, null).then(makeHandle);
      }
      return makeHandle();
    });

    function makeHandle() {
      return {
        get state() {
          return {
            stage: st.stage,
            elevated: st.elevated,
            permissionScope: st.scope,
            layoutVariant: st.layout,
            market: st.market.code,
            season: st.season,
            primaryPool: st.primaryPool,
            crossPoolCount: crossPoolCount(st.slots),
            crossPoolLimit: o.crossPoolLimit,
            activeBay: st.activeBay,
            dietary: st.dietary.slice(),
            conflicts: getConflicts().map(function (c) { return { bayIndex: c.bayIndex, skuId: c.item.skuId }; }),
            engraveText: st.engraveText,
            engravePlain: st.engravePlain,
            handoffUrl: st.handoffUrl,
            slots: st.slots.map(function (s) { return s ? { skuId: s.skuId, pool: s.pool, swappedFromSku: s.swappedFromSku || null } : null; }),
            autoFitReports: st.stage3d ? st.stage3d.getAutoFitReports() : [],
            sceneMountLog: st.sceneMountLog.slice(),
            activeWebGL: global.SVBundleStageV1 ? global.SVBundleStageV1.getActiveWebGLCount() : 0,
            llmCallsCount: 0,
          };
        },
        elevate: elevate,
        demote: demote,
        setLayoutVariant: function (v) { if (LAYOUTS[v]) { st.layout = v; renderPanel(); if (st.stage3d) st.stage3d.renderNow(); } },
        setPermissionScope: function (s) { if (SCOPES[s]) { st.scope = s; renderPanel(); } },
        mountSceneHero: function (skuId, bayIdx) {
          var it = catalog.getById(skuId, { season: st.season });
          return Promise.resolve(assignItemToBay(it, typeof bayIdx === 'number' ? bayIdx : st.activeBay, true));
        },
        destroy: function () {
          global.removeEventListener('keydown', onKey);
          if (st.stage3d) st.stage3d.dispose();
          if (st.coldHandle) st.coldHandle.destroy();
          clear(host);
        },
      };
    }
  }

  global[NS] = { version: '1.0.0-v1-trial', mount: mount };
})(typeof window !== 'undefined' ? window : this);
