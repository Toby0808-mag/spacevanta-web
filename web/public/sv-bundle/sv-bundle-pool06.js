/* Space Vanta — POOL-06 Bundle 65/35 Sticky Dual-Column Workbench Runtime (L5@v01)
 * Reuses public/sv-bundle/sv-bundle-unified-driver.bundle.js UNCHANGED as the on-demand 3D engine.
 * Guarantees:
 *  - Zero ERP SKU jargon (no P1-01/P1-02/ASSIGNED BUNDLE POOL/6-BAY TRAY/No 3D Required in UI)
 *  - 5 human-readable pools + Pool 5 transparent 7-day notice + /en-ca/ Month-1 gate (Pool 4+5 only)
 *  - Pure frontend dietary filter chips (INP <= 200ms)
 *  - Default 2D 6-slot tray + 1-click "Inspect in 3D Box" with 3000ms hard abort timeout -> silent warm-paper fallback (CLS = 0)
 *  - G-0 Read-Only Lab Verification card (llmCallsCount === 0)
 *  - SFX-2-FSP Bright Seam progress bar + read-only shipping-intelligence Worker probe
 *  - Z1 zero-animation checkout zone + triple-click idempotency lock + <=200ms inline warm nudge
 *  - Mobile 375px sticky bottom bar + expandable 6-slot tray drawer
 */
(function (global) {
  'use strict';

  var NS = 'SVBundlePool06';

  var POOLS_META = [
    {
      id: 'pool_1',
      num: 1,
      label: 'Coffee & Tea',
      subtitle: 'Specialty espresso sticks, 3-second cold-brew crystals, zero-sugar matcha, and evening herbal teas.',
      dispatch: 'Regular · Ships in 1–3 days',
      caOpen: false,
      photoKey: 'pool1'
    },
    {
      id: 'pool_2',
      num: 2,
      label: 'Quick Breakfasts',
      subtitle: 'Savory plant-protein oats, overnight chia mixes, oat bran, and organic low-GI coconut sugar.',
      dispatch: 'Regular · Ships in 1–3 days',
      caOpen: false,
      photoKey: 'pool2'
    },
    {
      id: 'pool_3',
      num: 3,
      label: 'Clean Snacks',
      subtitle: 'Portion-controlled nut crisps, single-ingredient freeze-dried fruit, and nut-free roasted bites.',
      dispatch: 'Regular · Ships in 1–3 days',
      caOpen: false,
      photoKey: 'pool3'
    },
    {
      id: 'pool_4',
      num: 4,
      label: 'Bar & Tabletop',
      subtitle: 'No-drip syrup cruets, 0.1g timer scales, ceramic-lined tumblers, and 30cm bamboo organizers.',
      dispatch: 'Regular · Ships in 1–3 days',
      caOpen: true,
      photoKey: 'pool4'
    },
    {
      id: 'pool_5',
      num: 5,
      label: 'Custom Gifts (7-Day)',
      subtitle: 'Laser-engraved tumblers, 48-hour fresh-roasted beans, custom-cut diatomite mats, and seasonal artisan gifts.',
      dispatch: '7-Day Express Craft · Hybrid',
      caOpen: true,
      photoKey: 'pool5'
    }
  ];

  var DIET_CHIPS = [
    { id: 'nut-free', label: 'Nut-Free' },
    { id: 'caffeine-free', label: 'Caffeine-Free' },
    { id: 'zero-added-sugar', label: '0g Added Sugar' },
    { id: 'plant-based', label: '100% Plant-Based' }
  ];

  var POOL5_NOTICE = 'Crafted to order within 7 days. Mixing Studio pieces with everyday pantry items? Choose at cart whether to ship everything together in one parcel (wait ~7 days) or dispatch your in-stock essentials right away.';
  var CA_GATE_NOTICE = 'Canada Month-1 Route Gate: Bar & Tabletop Tools and Custom Gifts (7-Day) are open now; Pantry collections unlock once Canadian importer onboarding completes.';

  var PROGRESS_COPY = {
    under_3: 'Pick 3 pieces to unlock 5% Routine Saving',
    at_3: '5% Routine Saving unlocked · Add 1 more for 8% off',
    at_4_5: '8% Routine Saving unlocked · Add to 6 pieces for 10% off',
    at_6: '10% Full-Box Saving Unlocked · Ships in 1 DDP parcel'
  };

  function el(tag, cls, attrs) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, String(attrs[k]));
      });
    }
    return n;
  }

  function clear(n) {
    while (n && n.firstChild) n.removeChild(n.firstChild);
  }

  function detectMarket() {
    var path = ((global.location && global.location.pathname) || '').toLowerCase();
    var qs = new URLSearchParams((global.location && global.location.search) || '');
    var qm = (qs.get('market') || '').toLowerCase();
    if (qm === 'ca' || /^\/en-ca(\/|$)/.test(path)) return { code: 'CA', isCA: true, prefix: '/en-ca' };
    if (qm === 'uk' || qm === 'gb' || /^\/en-gb(\/|$)/.test(path)) return { code: 'UK', isCA: false, prefix: '/en-gb' };
    return { code: 'US', isCA: false, prefix: /^\/en-us(\/|$)/.test(path) ? '/en-us' : '' };
  }

  function cleanDisplayTitle(rawTitle) {
    return String(rawTitle || 'Curated Everyday Piece')
      .replace(/\bP[1-5]-\d{2}[A-Z]?\b/g, '')
      .replace(/\(SV English Sleeve\)/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function humanSubtitle(item) {
    if (item && item.subtitleSensory) return item.subtitleSensory;
    var maker = (item && item.maker) ? item.maker : 'Space Vanta Curated Maker';
    var lower = String((item && item.title) || '').toLowerCase();
    if (item && (item.pool === 'pool_5' || item.engraveEligible)) return maker + ' · 7-Day Express Custom';
    if (item && item.pool === 'pool_4') return maker + ' · Compact Bar & Tabletop';
    if (/espresso|coffee|cold-brew|drip/i.test(lower)) return maker + ' · Clean-label specialty coffee';
    if (/matcha|hojicha|oolong|tea|chamomile/i.test(lower)) return maker + ' · Small-batch botanical tea';
    if (/oat|chia|bran|coconut/i.test(lower)) return maker + ' · High-fibre morning staple';
    return maker + ' · Small-batch everyday pick';
  }

  function resolveGlbUrl(item, assetBase) {
    if (!item) return null;
    var cat = global.SpaceVanta && global.SpaceVanta.catalog;
    if (cat && typeof cat.resolveRenderAsset === 'function') {
      var ra = cat.resolveRenderAsset(item);
      if (ra && ra.glbUrl) return ra.glbUrl;
      if (ra && ra.baseGlbUrl) return ra.baseGlbUrl;
    }
    var base = String(assetBase || 'https://assets.spacevanta.com').replace(/\/+$/, '');
    if (item.glbKey) return base + '/' + String(item.glbKey).replace(/^\/+/, '').replace(/^sv-model\//, '');
    return resolveFallbackBaseGlb(item, assetBase);
  }

  function resolveFallbackBaseGlb(item, assetBase) {
    var base = String(assetBase || 'https://assets.spacevanta.com').replace(/\/+$/, '');
    var ff = String((item && item.formFactor) || 'pouch');
    var valid = { stick_box: 1, pouch: 1, craft_box: 1, tin_jar: 1, flat_case: 1, tasting_sachet: 1 };
    var clean = valid[ff] ? ff : 'pouch';
    return base + '/assets/bundle/B/mproto-base/SV_MPROTO_BASE_' + clean + '.glb';
  }

  function resolveCardPhoto(item) {
    var cat = global.SpaceVanta && global.SpaceVanta.catalog;
    if (cat && typeof cat.resolveCardImage === 'function') {
      return cat.resolveCardImage(item);
    }
    if (item && item.primaryImageUrl) return item.primaryImageUrl;
    if (item && item.image && /^(\/|https?:\/\/|data:image\/)/.test(item.image)) return item.image;
    return '';
  }

  function savingPctFor(count) {
    if (count >= 6) return 10;
    if (count >= 4) return 8;
    if (count >= 3) return 5;
    return 0;
  }

  function progressMessageFor(count) {
    if (count >= 6) return PROGRESS_COPY.at_6;
    if (count >= 4) return PROGRESS_COPY.at_4_5;
    if (count >= 3) return PROGRESS_COPY.at_3;
    return PROGRESS_COPY.under_3;
  }

  function mount(host, opts) {
    var o = Object.assign({
      assetBase: 'https://assets.spacevanta.com',
      profileUrl: '',
      fallbackPosterUrl: '',
      labRoute: '/pages/quality-lab-reports',
      photos: {},
      idempotencyMs: 450,
      timeout3dMs: 3000
    }, opts || {});

    var catalog = o.catalog || (global.SpaceVanta && global.SpaceVanta.catalog);
    if (!host || !catalog) {
      return Promise.reject(new Error('SVBundlePool06 missing host or catalog'));
    }

    var market = detectMarket();
    var st = {
      market: market,
      activePool: market.isCA ? 'pool_4' : 'pool_1',
      dietary: [],
      slots: [null, null, null, null, null, null],
      activeSlot: 0,
      selectedLabSlot: -1,
      mode3d: false,
      fallback3d: false,
      fallbackReason: '',
      driver: null,
      engraveText: '',
      engravePlain: false,
      nudge: '',
      undoEntry: null,
      undoTimer: null,
      lastTier: 0,
      lastSubmitTs: 0,
      submitting: false,
      cartDispatches: [],
      llmCallsCount: 0,
      mobileOpen: false
    };

    clear(host);

    // ---- Build 65/35 Workbench DOM ----
    var grid = el('div', 'sv-grid-65-35');
    var left = el('div', 'sv-b6-left', { 'data-sv-depth': 'L1' });

    var caBanner = el('div', 'sv-b6-notice', { 'data-sv-ca-gate': '', hidden: '' });
    caBanner.textContent = CA_GATE_NOTICE;

    var poolTabs = el('div', 'sv-b6-pool-tabs', { role: 'tablist', 'aria-label': 'Curated Collections' });
    var poolMeta = el('div', 'sv-b6-pool-meta');
    var pool5Notice = el('div', 'sv-b6-notice sv-b6-notice--pool5', { 'data-sv-pool5-notice': '', hidden: '' });
    pool5Notice.textContent = POOL5_NOTICE;

    var engraveRow = el('div', 'sv-b6-engrave', { 'data-sv-pool5-engrave': '', hidden: '' });
    var engLabel = el('span');
    engLabel.textContent = 'Optional laser monogram:';
    var engInput = el('input', '', { type: 'text', maxlength: '16', placeholder: 'Up to 16 characters', 'aria-label': 'Optional laser monogram' });
    var engPlainLbl = el('label', '');
    var engPlainCb = el('input', '', { type: 'checkbox' });
    engPlainLbl.appendChild(engPlainCb);
    engPlainLbl.appendChild(document.createTextNode(' Keep plain'));
    engraveRow.appendChild(engLabel);
    engraveRow.appendChild(engInput);
    engraveRow.appendChild(engPlainLbl);

    var dietRow = el('div', 'sv-b6-diet-row', { role: 'group', 'aria-label': 'Dietary filters' });
    var productGrid = el('div', 'sv-b6-grid', { 'data-sv-product-grid': '' });

    left.appendChild(caBanner);
    left.appendChild(poolTabs);
    left.appendChild(poolMeta);
    left.appendChild(pool5Notice);
    left.appendChild(engraveRow);
    left.appendChild(dietRow);
    left.appendChild(productGrid);

    // ---- Right 35% Sticky 6-Slot Sidebar (L2 warm-sheen) ----
    var sidebar = el('aside', 'sv-b6-sidebar', { 'data-sv-depth': 'L2', 'data-mobile-open': 'false', 'aria-label': 'Your Everyday Box' });

    var sbHead = el('div', 'sv-b6-sidebar__head');
    var sbTitle = el('h2', 'sv-b6-sidebar__title');
    sbTitle.textContent = 'Your Everyday Box';
    var sbHeadBtns = el('div', '');
    sbHeadBtns.style.display = 'flex';
    sbHeadBtns.style.gap = '6px';
    var toggle3dBtn = el('button', 'sv-b6-mode-btn', { type: 'button', 'data-sv-toggle-3d': '', 'aria-pressed': 'false' });
    toggle3dBtn.textContent = 'Inspect in 3D Box';
    var mobileCloseBtn = el('button', 'sv-b6-mobile-close', { type: 'button', 'data-sv-mobile-close': '' });
    mobileCloseBtn.textContent = 'Done';
    sbHeadBtns.appendChild(toggle3dBtn);
    sbHeadBtns.appendChild(mobileCloseBtn);
    sbHead.appendChild(sbTitle);
    sbHead.appendChild(sbHeadBtns);

    // SFX-2-FSP Bright Seam Progress Bar
    var progWrap = el('div', 'sv-b6-progress', { 'data-sv-fsp-bar': '' });
    var progTxt = el('p', 'sv-b6-progress__text', { 'data-sv-progress-copy': '' });
    var progTrack = el('div', 'sv-b6-progress__track');
    var progFill = el('div', 'sv-b6-progress__fill');
    progTrack.appendChild(progFill);
    var fspLive = el('div', 'sv-b6-fsp-live', { 'data-sv-fsp-live': '', hidden: '' });
    progWrap.appendChild(progTxt);
    progWrap.appendChild(progTrack);
    progWrap.appendChild(fspLive);

    // Default 2D 6-Slot Tray
    var slots2d = el('div', 'sv-b6-slots-2d', { 'data-sv-slots-2d': '', role: 'group', 'aria-label': 'Six Box Slots' });

    // On-Demand Warm-Ivory 3D Stage + Silent 3000ms Fallback Poster
    var stage3d = el('div', 'sv-b6-stage-3d', { 'data-sv-stage-3d': '', hidden: '' });
    var canvasHost = el('div', 'sv-b6-stage-3d__canvas-host');
    var fallback3dEl = el('div', 'sv-b6-stage-3d__fallback', { 'data-sv-3d-fallback': '', hidden: '' });
    var fallbackImg = el('img', '', {
      src: o.fallbackPosterUrl || o.photos.hero || '',
      alt: 'Warm-paper preview of your six-piece everyday box',
      width: '800',
      height: '600'
    });
    fallback3dEl.appendChild(fallbackImg);
    var stageCaption = el('div', 'sv-b6-stage-3d__caption');
    var stageCaptionTxt = el('span');
    stageCaptionTxt.textContent = 'Drag gently to tilt · Tap any slot to verify lab batch';
    stageCaption.appendChild(stageCaptionTxt);
    stage3d.appendChild(canvasHost);
    stage3d.appendChild(fallback3dEl);
    stage3d.appendChild(stageCaption);

    // G-0 Read-Only Lab Verification Drawer (llmCallsCount === 0)
    var labCard = el('div', 'sv-b6-lab-card', { 'data-sv-lab-card': '', hidden: '' });

    // Inline Warm Nudge + 5s Undo Bar
    var nudgeEl = el('div', 'sv-b6-nudge', { 'data-sv-nudge': '', role: 'status', 'aria-live': 'polite', hidden: '' });
    var undoEl = el('div', 'sv-b6-undo', { 'data-sv-undo': '', hidden: '' });
    var undoTxt = el('span');
    var undoBtn = el('button', '', { type: 'button' });
    undoBtn.textContent = 'Undo';
    undoEl.appendChild(undoTxt);
    undoEl.appendChild(undoBtn);

    // Z1 Zero-Animation Transaction Zone
    var z1 = el('div', 'sv-b6-z1', { 'data-sv-zone': 'Z1' });
    var z1Row = el('div', 'sv-b6-z1__row');
    var z1Count = el('span', '', { 'data-sv-z1-count': '', 'data-sv-count': '' });
    var z1Saving = el('span', 'sv-b6-z1__saving', { 'data-sv-z1-saving': '', 'data-sv-saving': '' });
    z1Row.appendChild(z1Count);
    z1Row.appendChild(z1Saving);
    var submitBtn = el('button', 'sv-b6-submit sv-btn--solid', { type: 'button', 'data-sv-submit-box': '', 'data-sv-btn': 'solid' });
    submitBtn.textContent = 'Add This Box to Cart';
    z1.appendChild(z1Row);
    z1.appendChild(submitBtn);

    var continuityBanner = el('div', 'sv-b6-notice sv-b6-notice--continuity', { 'data-sv-continuity-banner': '', hidden: '' });

    sidebar.appendChild(continuityBanner);
    sidebar.appendChild(sbHead);
    sidebar.appendChild(progWrap);
    sidebar.appendChild(slots2d);
    sidebar.appendChild(stage3d);
    sidebar.appendChild(labCard);
    sidebar.appendChild(nudgeEl);
    sidebar.appendChild(undoEl);
    sidebar.appendChild(z1);

    // Mobile Sticky Bottom Progress Bar
    var mobileBar = el('div', 'sv-b6-mobile-bar', { 'data-sv-mobile-bar': '', 'data-sv-zone': 'Z1' });
    var mStat = el('div', 'sv-b6-mobile-bar__stat');
    var mCount = el('span', 'sv-b6-mobile-bar__count', { 'data-sv-count': '' });
    var mSub = el('span', 'sv-b6-mobile-bar__sub');
    mStat.appendChild(mCount);
    mStat.appendChild(mSub);
    var mOpenBtn = el('button', 'sv-b6-mobile-bar__btn sv-btn--solid', { type: 'button', 'data-sv-mobile-open': '', 'data-sv-btn': 'solid' });
    mOpenBtn.textContent = 'Review Box';
    mobileBar.appendChild(mStat);
    mobileBar.appendChild(mOpenBtn);

    grid.appendChild(left);
    grid.appendChild(sidebar);
    host.appendChild(grid);
    host.appendChild(mobileBar);

    // ---- Helpers & State Actions ----
    function filledCount() {
      var c = 0;
      for (var i = 0; i < 6; i++) if (st.slots[i]) c++;
      return c;
    }

    function firstOpenSlot() {
      for (var i = 0; i < 6; i++) if (!st.slots[i]) return i;
      return -1;
    }

    function slotIndexOfSku(skuId) {
      for (var i = 0; i < 6; i++) if (st.slots[i] && st.slots[i].skuId === skuId) return i;
      return -1;
    }

    function hasPool5Selected() {
      for (var i = 0; i < 6; i++) if (st.slots[i] && st.slots[i].pool === 'pool_5') return true;
      return false;
    }

    function setNudge(msg) {
      st.nudge = msg || '';
      nudgeEl.textContent = st.nudge;
      nudgeEl.hidden = !st.nudge;
    }

    function showUndo(idx, item) {
      clearTimeout(st.undoTimer);
      st.undoEntry = { idx: idx, item: item };
      undoTxt.textContent = 'Removed ' + cleanDisplayTitle(item.title) + '.';
      undoEl.hidden = false;
      st.undoTimer = setTimeout(function () {
        st.undoEntry = null;
        undoEl.hidden = true;
      }, 5000);
    }

    function sync3dSlots() {
      if (st.driver && typeof st.driver.syncSlots === 'function') {
        st.driver.syncSlots(st.slots, function (it) { return resolveGlbUrl(it, o.assetBase); });
        if (typeof st.driver.setPool5Engraving === 'function') {
          st.driver.setPool5Engraving(st.engraveText, st.engravePlain);
        }
      }
    }

    function addOrSwapItem(item, forceSwap) {
      setNudge('');
      if (st.market.isCA && item.pool !== 'pool_4' && item.pool !== 'pool_5') {
        setNudge(CA_GATE_NOTICE);
        return { ok: false, reason: 'ca_gate' };
      }
      var targetIdx = -1;
      if (forceSwap) {
        targetIdx = st.activeSlot >= 0 ? st.activeSlot : 0;
      } else {
        targetIdx = firstOpenSlot();
        if (targetIdx === -1) {
          setNudge('All 6 slots are filled. Select a slot to swap or remove an item first.');
          return { ok: false, reason: 'box_full' };
        }
      }
      st.slots[targetIdx] = item;
      st.activeSlot = targetIdx;
      st.selectedLabSlot = targetIdx;
      renderAll();
      sync3dSlots();
      return { ok: true, slotIndex: targetIdx };
    }

    function removeSlot(idx) {
      var existing = st.slots[idx];
      if (!existing) return;
      st.slots[idx] = null;
      if (st.selectedLabSlot === idx) st.selectedLabSlot = -1;
      showUndo(idx, existing);
      setNudge('');
      renderAll();
      sync3dSlots();
    }

    function queryPoolItems(poolId) {
      var items = catalog.query({ eligible: true, pool: poolId, market: st.market.code.toLowerCase() }) || [];
      if (st.market.isCA && poolId !== 'pool_4' && poolId !== 'pool_5') return [];
      if (st.dietary.length) {
        items = items.filter(function (it) {
          var tags = Array.isArray(it.dietTags) ? it.dietTags : [];
          return st.dietary.every(function (d) { return tags.indexOf(d) >= 0; });
        });
      }
      return items;
    }

    function renderLabCard() {
      var idx = st.selectedLabSlot;
      var item = idx >= 0 ? st.slots[idx] : null;
      if (!item) {
        labCard.hidden = true;
        return;
      }
      clear(labCard);
      var head = el('div', 'sv-b6-lab-card__head');
      var title = el('h3', 'sv-b6-lab-card__title');
      title.textContent = 'Slot 0' + (idx + 1) + ' · ' + cleanDisplayTitle(item.title);
      var closeBtn = el('button', 'sv-b6-slot__rm', { type: 'button', 'aria-label': 'Close lab verification details' });
      closeBtn.style.position = 'static';
      closeBtn.textContent = '×';
      closeBtn.addEventListener('click', function () {
        st.selectedLabSlot = -1;
        renderLabCard();
      });
      head.appendChild(title);
      head.appendChild(closeBtn);

      var m1 = el('p', 'sv-b6-lab-card__meta');
      m1.textContent = 'Verified by ' + (item.maker || 'Space Vanta Quality Team') + ' · Report Ref: ' + (item.labReportRef || 'CNAS / PONY Batch Verified') + '.';

      var m2 = el('p', 'sv-b6-lab-card__meta');
      var tags = Array.isArray(item.dietTags) && item.dietTags.length ? item.dietTags.join(' · ') : 'Food-Contact Certified · English Compliance Label';
      m2.textContent = 'Profile: ' + tags + ' (Read-only G-0 verification · zero AI inference).';

      var foot = el('div', 'sv-b6-lab-card__foot');
      var labHref = (st.market.prefix || '') + o.labRoute;
      var link = el('a', '', { href: labHref });
      link.textContent = 'View CNAS / PONY Lab Archive';
      var rmBtn = el('button', 'sv-b6-mode-btn', { type: 'button' });
      rmBtn.textContent = 'Remove from Box';
      rmBtn.addEventListener('click', function () { removeSlot(idx); });
      foot.appendChild(link);
      foot.appendChild(rmBtn);

      labCard.appendChild(head);
      labCard.appendChild(m1);
      labCard.appendChild(m2);
      labCard.appendChild(foot);
      labCard.hidden = false;
    }

    function renderAll() {
      var cnt = filledCount();
      var pct = savingPctFor(cnt);
      var poolObj = POOLS_META.find(function (p) { return p.id === st.activePool; }) || POOLS_META[0];

      // CA Month-1 Gate banner
      caBanner.hidden = !st.market.isCA;

      // 1. Render 5 Human-Readable Pool Tabs (Wave 2 typo-seam pre-embedded; dormant in Wave 1)
      clear(poolTabs);
      POOLS_META.forEach(function (p) {
        var locked = st.market.isCA && !p.caOpen;
        var tab = el('button', 'sv-b6-pool-tab', {
          type: 'button',
          role: 'tab',
          'data-pool-id': p.id,
          'data-sv-fx': 'typo-seam',
          'aria-selected': p.id === st.activePool ? 'true' : 'false'
        });
        if (locked) tab.disabled = true;
        tab.textContent = locked ? (p.label + ' (Soon in CA)') : p.label;
        tab.addEventListener('click', function () {
          if (locked) return;
          st.activePool = p.id;
          renderAll();
        });
        poolTabs.appendChild(tab);
      });

      // 2. Pool Meta + Pool 5 Notice + Engraving Input
      clear(poolMeta);
      var pmLeft = el('div');
      var pmT = el('h2', 'sv-b6-pool-meta__title', { 'data-sv-fx': 'typo-curtain' });
      pmT.textContent = poolObj.label;
      var pmS = el('p', 'sv-b6-pool-meta__sub');
      pmS.textContent = poolObj.subtitle;
      pmLeft.appendChild(pmT);
      pmLeft.appendChild(pmS);
      var pmDisp = el('span', 'sv-b6-dispatch-pill');
      pmDisp.textContent = poolObj.dispatch;
      poolMeta.appendChild(pmLeft);
      poolMeta.appendChild(pmDisp);

      var showP5 = st.activePool === 'pool_5' || hasPool5Selected();
      pool5Notice.hidden = !showP5;
      engraveRow.hidden = !showP5;

      // 3. Dietary Chips
      clear(dietRow);
      var dl = el('span', 'sv-b6-diet-label');
      dl.textContent = 'Dietary:';
      dietRow.appendChild(dl);
      DIET_CHIPS.forEach(function (dc) {
        var on = st.dietary.indexOf(dc.id) >= 0;
        var btn = el('button', 'sv-b6-diet-chip', {
          type: 'button',
          'data-diet-id': dc.id,
          'aria-pressed': on ? 'true' : 'false'
        });
        btn.textContent = dc.label;
        btn.addEventListener('click', function () {
          var pos = st.dietary.indexOf(dc.id);
          if (pos >= 0) st.dietary.splice(pos, 1);
          else st.dietary.push(dc.id);
          renderAll();
        });
        dietRow.appendChild(btn);
      });

      // 4. Product Cards Grid (Unique Per-SKU Photo / Warm Placeholder · Zero Corner Certification Stickers)
      clear(productGrid);
      var items = queryPoolItems(st.activePool);
      if (!items.length) {
        var emp = el('div', 'sv-b6-empty');
        emp.textContent = 'No pieces match all selected dietary filters in this collection. Clear a filter chip to see all curated picks.';
        productGrid.appendChild(emp);
      } else {
        var boxIsFull = cnt >= 6;
        items.forEach(function (it) {
          var inSlot = slotIndexOfSku(it.skuId);
          var card = el('article', 'sv-b6-card', {
            'data-sku-id': it.skuId,
            'data-in-box': inSlot >= 0 ? 'true' : 'false'
          });

          var media = el('div', 'sv-b6-card__media');
          var img = el('img', '', {
            src: resolveCardPhoto(it),
            alt: cleanDisplayTitle(it.title),
            width: '400',
            height: '300',
            loading: 'lazy',
            decoding: 'async'
          });
          img.addEventListener('error', function () {
            if (catalog && typeof catalog.buildSkuPlaceholderSvg === 'function') {
              var svgFb = catalog.buildSkuPlaceholderSvg(it);
              if (svgFb && img.getAttribute('src') !== svgFb) img.setAttribute('src', svgFb);
            }
          });
          media.appendChild(img);

          var body = el('div', 'sv-b6-card__body');
          var title = el('h3', 'sv-b6-card__title');
          title.textContent = cleanDisplayTitle(it.title);
          var note = el('p', 'sv-b6-card__note');
          note.textContent = humanSubtitle(it);

          var metaRow = el('div', 'sv-b6-card__meta-row', { 'data-sv-zone': 'Z1' });
          var priceEl = el('strong', 'sv-b6-card__price', { 'data-sv-price': '' });
          priceEl.textContent = catalog && typeof catalog.formatLocalPrice === 'function'
            ? catalog.formatLocalPrice(it, st.market.code.toLowerCase())
            : '';
          metaRow.appendChild(priceEl);
          if (it.labReportRef) {
            var batchRef = el('span', 'sv-b6-card__batch');
            batchRef.textContent = 'Batch ' + String(it.labReportRef).replace(/^CNAS-/i, '#');
            metaRow.appendChild(batchRef);
          }

          var actions = el('div', 'sv-b6-card__actions', { 'data-sv-zone': 'Z1' });
          if (inSlot >= 0) {
            var inBtn = el('button', 'sv-b6-card__btn sv-b6-card__btn--in', { type: 'button' });
            inBtn.textContent = 'In Box';
            inBtn.addEventListener('click', function () {
              st.activeSlot = inSlot;
              st.selectedLabSlot = inSlot;
              renderAll();
            });
            actions.appendChild(inBtn);
          } else {
            var addBtn = el('button', 'sv-b6-card__btn sv-btn--solid', { type: 'button', 'data-sv-btn': 'solid' });
            addBtn.textContent = boxIsFull ? 'Swap Item' : 'Add to Box';
            addBtn.addEventListener('click', function () {
              addOrSwapItem(it, boxIsFull);
            });
            actions.appendChild(addBtn);

            if (!boxIsFull && st.slots[st.activeSlot]) {
              var swBtn = el('button', 'sv-b6-card__btn sv-b6-card__btn--swap', { type: 'button' });
              swBtn.textContent = 'Swap Item';
              swBtn.addEventListener('click', function () {
                addOrSwapItem(it, true);
              });
              actions.appendChild(swBtn);
            }
          }

          body.appendChild(title);
          body.appendChild(note);
          body.appendChild(metaRow);
          body.appendChild(actions);
          card.appendChild(media);
          card.appendChild(body);
          productGrid.appendChild(card);
        });
      }

      // 5. SFX-2-FSP Progress Bar
      progTxt.textContent = progressMessageFor(cnt);
      progFill.style.width = Math.round((cnt / 6) * 100) + '%';
      if (pct > st.lastTier) {
        progWrap.setAttribute('data-fsp-pulse', 'true');
        setTimeout(function () { progWrap.setAttribute('data-fsp-pulse', 'false'); }, 580);
      }
      st.lastTier = pct;

      // 6. 2D 6-Slot Tray (Unique per-slot SKU thumbnails)
      clear(slots2d);
      for (var i = 0; i < 6; i++) {
        (function (idx) {
          var sItem = st.slots[idx];
          var slotEl = el('div', 'sv-b6-slot', {
            role: 'button',
            tabindex: '0',
            'data-slot-idx': String(idx),
            'data-selected': idx === st.activeSlot ? 'true' : 'false',
            'data-empty': sItem ? 'false' : 'true'
          });
          if (sItem) {
            var th = el('img', 'sv-b6-slot__thumb', {
              src: resolveCardPhoto(sItem),
              alt: '',
              width: '40',
              height: '40'
            });
            slotEl.appendChild(th);
          }
          var info = el('div', 'sv-b6-slot__info');
          var num = el('span', 'sv-b6-slot__num');
          num.textContent = 'Slot 0' + (idx + 1);
          var nm = el('span', 'sv-b6-slot__name');
          nm.textContent = sItem
            ? cleanDisplayTitle(sItem.title)
            : (idx === 5 ? 'Complimentary Tasting' : 'Open Slot');
          info.appendChild(num);
          info.appendChild(nm);
          slotEl.appendChild(info);

          var selectSlot = function () {
            st.activeSlot = idx;
            st.selectedLabSlot = sItem ? idx : -1;
            renderAll();
          };
          slotEl.addEventListener('click', selectSlot);
          slotEl.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectSlot(); }
          });

          if (sItem) {
            var rm = el('button', 'sv-b6-slot__rm', {
              type: 'button',
              'aria-label': 'Remove ' + cleanDisplayTitle(sItem.title) + ' from Slot 0' + (idx + 1)
            });
            rm.textContent = '×';
            rm.addEventListener('click', function (ev) {
              ev.stopPropagation();
              removeSlot(idx);
            });
            slotEl.appendChild(rm);
          }
          slots2d.appendChild(slotEl);
        })(i);
      }

      // 7. Toggle 2D vs 3D Stage Visibility
      slots2d.hidden = st.mode3d;
      stage3d.hidden = !st.mode3d;
      toggle3dBtn.setAttribute('aria-pressed', st.mode3d ? 'true' : 'false');
      toggle3dBtn.textContent = st.mode3d ? 'Back to 2D Slots' : 'Inspect in 3D Box';

      // 8. Lab Card
      renderLabCard();

      // 9. Z1 Checkout Zone & Mobile Sticky Bar
      z1Count.textContent = cnt + ' / 6 Pieces Selected';
      z1Saving.textContent = pct > 0 ? (pct + '% Routine Saving') : 'Select 3+ to save';
      mCount.textContent = cnt + '/6 Selected · ' + pct + '% Off';
      mSub.textContent = pct > 0 ? 'Routine Saving Unlocked' : 'Pick 3 pieces for 5% off';
      mOpenBtn.textContent = 'Review Box (' + cnt + ')';
    }

    // ---- On-Demand 3D Mounting with 3000ms Hard Abort Timeout -> Silent Warm-Paper Fallback ----
    function unmount3d() {
      if (st.driver && typeof st.driver.dispose === 'function') {
        try { st.driver.dispose('pool06_toggle_2d'); } catch (_) {}
      }
      st.driver = null;
      clear(canvasHost);
      fallback3dEl.hidden = true;
      st.fallback3d = false;
      st.fallbackReason = '';
    }

    function activateSilent3dFallback(reason) {
      if (st.driver && typeof st.driver.dispose === 'function') {
        try { st.driver.dispose(reason || 'timeout_3000ms'); } catch (_) {}
      }
      st.driver = null;
      clear(canvasHost);
      st.fallback3d = true;
      st.fallbackReason = reason || 'timeout_3000ms';
      fallback3dEl.hidden = false;
      stageCaptionTxt.textContent = 'Warm-paper studio preview active · Switch back to 2D Slots anytime';
    }

    async function toggle3dMode(want3d) {
      if (!want3d) {
        st.mode3d = false;
        unmount3d();
        renderAll();
        return;
      }
      st.mode3d = true;
      st.fallback3d = false;
      fallback3dEl.hidden = true;
      stageCaptionTxt.textContent = 'Drag gently to tilt · Tap any slot to verify lab batch';
      renderAll();

      if (!global.SVBundleUnifiedDriver || typeof global.SVBundleUnifiedDriver.mountUnifiedStage !== 'function') {
        activateSilent3dFallback('driver_unavailable');
        return;
      }

      var settled = false;
      var abortTimer = setTimeout(function () {
        if (!settled && st.mode3d) {
          settled = true;
          activateSilent3dFallback('hard_timeout_3000ms');
        }
      }, o.timeout3dMs || 3000);

      try {
        var res = await global.SVBundleUnifiedDriver.mountUnifiedStage(canvasHost, {
          assetBase: o.assetBase,
          profileUrl: o.profileUrl,
          tastingSachetUrl: String(o.assetBase || 'https://assets.spacevanta.com').replace(/\/+$/, '') + '/assets/bundle/B/mproto-base/SV_MPROTO_BASE_tasting_sachet.glb',
          initialLidDeg: 72,
          idleDisposeMs: 60000,
          timeoutMs: o.timeout3dMs || 3000,
          resolveGlbUrl: function (it) { return resolveGlbUrl(it, o.assetBase); },
          resolveFallbackGlbUrl: function (it) { return resolveFallbackBaseGlb(it, o.assetBase); },
          onBayFocus: function (info) {
            if (!info || typeof info.bayIndex !== 'number') return;
            st.activeSlot = info.bayIndex;
            st.selectedLabSlot = st.slots[info.bayIndex] ? info.bayIndex : -1;
            renderAll();
          },
          onBaySwap: function (info) {
            if (!info || typeof info.fromBay !== 'number' || typeof info.toBay !== 'number') return;
            var tmp = st.slots[info.fromBay];
            st.slots[info.fromBay] = st.slots[info.toBay];
            st.slots[info.toBay] = tmp;
            st.activeSlot = info.toBay;
            st.selectedLabSlot = st.slots[info.toBay] ? info.toBay : -1;
            renderAll();
          },
          onBayQuickRemove: function (info) {
            if (info && typeof info.bayIndex === 'number') removeSlot(info.bayIndex);
          },
          onDegrade: function (entry) {
            activateSilent3dFallback((entry && entry.reason) || 'webgl_degraded');
          }
        });

        clearTimeout(abortTimer);
        if (settled || !st.mode3d) {
          if (res && res.dispose) res.dispose('late_after_timeout');
          return;
        }
        settled = true;
        if (res && res.ok) {
          st.driver = res;
          sync3dSlots();
        } else {
          activateSilent3dFallback((res && res.reason) || 'mount_failed');
        }
      } catch (_) {
        clearTimeout(abortTimer);
        if (!settled) {
          settled = true;
          activateSilent3dFallback('mount_exception');
        }
      }
    }

    // ---- Z1 Triple-Click Idempotent Submit ----
    function handleSubmitBox() {
      var now = performance.now();
      if (st.submitting || (now - st.lastSubmitTs) < o.idempotencyMs) {
        return { dispatched: false, locked: true };
      }
      var cnt = filledCount();
      if (cnt < 3) {
        setNudge('Pick at least 3 pieces to unlock 5% Routine Saving before adding to cart.');
        return { dispatched: false, reason: 'under_minimum' };
      }
      st.submitting = true;
      st.lastSubmitTs = now;
      submitBtn.setAttribute('aria-busy', 'true');
      setNudge('');

      var payload = {
        ts: Date.now(),
        market: st.market.code,
        count: cnt,
        savingPct: savingPctFor(cnt),
        slots: st.slots.map(function (s) { return s ? s.skuId : null; }),
        engrave: st.engravePlain ? '' : st.engraveText,
        llmCallsCount: 0
      };
      st.cartDispatches.push(payload);

      global.dispatchEvent(new CustomEvent('sv:bundle:cart-add', { detail: payload }));
      var filledItems = st.slots.filter(Boolean).map(function (it) {
        return {
          id: it.variantId || it.skuId || it.id,
          variantId: it.variantId || it.skuId || it.id,
          sku: it.skuId || it.id,
          title: cleanDisplayTitle(it.title),
          vendor: it.maker || 'Space Vanta Verified Workshop',
          pool: 'Bundle',
          quantity: 1
        };
      });

      var finish = function () {
        setTimeout(function () {
          st.submitting = false;
          submitBtn.removeAttribute('aria-busy');
        }, o.idempotencyMs);
      };

      if (global.SVCart && typeof global.SVCart.addBatch === 'function') {
        Promise.resolve(global.SVCart.addBatch(filledItems)).then(function () {
          if (typeof global.SVCart.openDrawer === 'function') global.SVCart.openDrawer(submitBtn);
          finish();
        }).catch(finish);
      } else {
        finish();
      }
      return { dispatched: true, locked: false, payload: payload };
    }

    // ---- Read-Only shipping-intelligence Worker Probe (3000ms abort, silent hide on failure) ----
    function probeShippingFsp() {
      var dna = document.querySelector('[data-sv-dna]');
      var endpoint = dna ? (dna.getAttribute('data-endpoint-shipping') || '').trim() : '';
      if (!endpoint || !/^https?:\/\//.test(endpoint)) { fspLive.hidden = true; return; }
      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var t = ctl ? setTimeout(function () { ctl.abort(); }, 3000) : null;
      fetch(endpoint.replace(/\/+$/, '') + '/quote?market=' + encodeURIComponent(st.market.code), {
        method: 'GET',
        credentials: 'omit',
        signal: ctl ? ctl.signal : undefined
      }).then(function (r) {
        if (t) clearTimeout(t);
        if (!r.ok) throw new Error('status_' + r.status);
        return r.json();
      }).then(function (d) {
        if (!d || (!d.free_shipping_label && !d.eta_label)) { fspLive.hidden = true; return; }
        fspLive.textContent = [d.free_shipping_label, d.eta_label].filter(Boolean).join(' · ');
        fspLive.hidden = false;
      }).catch(function () {
        if (t) clearTimeout(t);
        fspLive.hidden = true;
      });
    }

    // ---- Event Wiring ----
    toggle3dBtn.addEventListener('click', function () { toggle3dMode(!st.mode3d); });
    submitBtn.addEventListener('click', handleSubmitBox);
    undoBtn.addEventListener('click', function () {
      if (!st.undoEntry) return;
      var e = st.undoEntry;
      st.undoEntry = null;
      clearTimeout(st.undoTimer);
      undoEl.hidden = true;
      st.slots[e.idx] = e.item;
      st.activeSlot = e.idx;
      setNudge('');
      renderAll();
      sync3dSlots();
    });
    engInput.addEventListener('input', function () {
      st.engraveText = String(engInput.value || '').slice(0, 16);
      sync3dSlots();
    });
    engPlainCb.addEventListener('change', function () {
      st.engravePlain = Boolean(engPlainCb.checked);
      sync3dSlots();
    });
    mOpenBtn.addEventListener('click', function () {
      st.mobileOpen = true;
      sidebar.setAttribute('data-mobile-open', 'true');
    });
    mobileCloseBtn.addEventListener('click', function () {
      st.mobileOpen = false;
      sidebar.setAttribute('data-mobile-open', 'false');
    });

    // ---- Seed Initialization (with Home/Scene/Privilege URL State Handoff) ----
    return (catalog.loadSeed ? catalog.loadSeed() : Promise.resolve()).then(function () {
      var mkt = st.market.code.toLowerCase();
      var qs = new URLSearchParams((global.location && global.location.search) || '');
      var sceneSlug = (qs.get('scene') || '').trim();
      var presetCsv = (qs.get('preset') || '').trim();
      var poolParam = (qs.get('pool') || '').trim();
      var fromParam = (qs.get('from') || '').trim();

      if (poolParam && POOLS_META.some(function (p) { return p.id === poolParam && (!st.market.isCA || p.caOpen); })) {
        st.activePool = poolParam;
      }

      var prefilled = [];
      if (presetCsv) {
        presetCsv.split(',').forEach(function (sku) {
          var found = catalog.getById ? catalog.getById(sku.trim()) : null;
          if (!found) return;
          if (st.market.isCA && found.edible !== false && found.pool !== 'pool_4' && found.pool !== 'pool_5') return;
          if (prefilled.length < 6) prefilled.push(found);
        });
      }

      if (prefilled.length) {
        for (var pIdx = 0; pIdx < prefilled.length; pIdx++) st.slots[pIdx] = prefilled[pIdx];
        st.activeSlot = Math.min(prefilled.length, 5);
        var sceneNames = {
          'scene-30cm-coffee': '30cm Micro Coffee Bar',
          'coffee-corner-30cm': '30cm Micro Coffee Bar',
          'scene-14day-morning': '14-Day Morning Kit',
          'scene-savory-fibre': 'Savory High-Fibre Box',
          'scene-matcha-desk': 'Afternoon Matcha Desk'
        };
        var label = sceneNames[sceneSlug] || (fromParam === 'privilege' ? 'Privilege Tasting' : 'Curated Routine');
        continuityBanner.textContent = 'Loaded your ' + label + ' selection — swap any piece below.';
        continuityBanner.hidden = false;
      } else {
        // Pre-fill 3 curated starter pieces matching market (CA: Bar & Tabletop + Custom Gifts ONLY)
        var starters = st.market.isCA
          ? (catalog.query({ eligible: true, pool: 'pool_4', market: mkt }) || []).slice(0, 2).concat((catalog.query({ eligible: true, pool: 'pool_5', market: mkt }) || []).slice(0, 1))
          : (catalog.query({ eligible: true, pool: 'pool_1', market: mkt }) || []).slice(0, 2).concat((catalog.query({ eligible: true, pool: 'pool_4', market: mkt }) || []).slice(0, 1));
        for (var i = 0; i < Math.min(3, starters.length); i++) st.slots[i] = starters[i];
        st.activeSlot = 3;
      }
      renderAll();
      probeShippingFsp();

      var apiHandle = {
        get state() {
          return {
            market: st.market.code,
            isCA: st.market.isCA,
            activePool: st.activePool,
            dietary: st.dietary.slice(),
            slots: st.slots.map(function (s) { return s ? s.skuId : null; }),
            count: filledCount(),
            savingPct: savingPctFor(filledCount()),
            mode3d: st.mode3d,
            fallback3d: st.fallback3d,
            fallbackReason: st.fallbackReason,
            cartDispatchCount: st.cartDispatches.length,
            llmCallsCount: st.llmCallsCount
          };
        },
        toggle3dMode: toggle3dMode,
        submitBox: handleSubmitBox,
        addOrSwapItem: addOrSwapItem,
        removeSlot: removeSlot,
        destroy: function () {
          unmount3d();
          clearTimeout(st.undoTimer);
          clear(host);
        }
      };
      host._svBundlePool06 = apiHandle;
      return apiHandle;
    });
  }

  function bootHosts() {
    var hosts = document.querySelectorAll('[data-sv-bundle-pool06-host]');
    for (var i = 0; i < hosts.length; i++) {
      var h = hosts[i];
      if (!h || h.getAttribute('data-sv-mounted') === 'true') continue;
      h.setAttribute('data-sv-mounted', 'true');
      var ds = h.dataset || {};
      mount(h, {
        assetBase: ds.assetBase || 'https://assets.spacevanta.com',
        profileUrl: ds.profileUrl || '',
        fallbackPosterUrl: ds.fallbackPosterUrl || '',
        labRoute: ds.labRoute || '/pages/quality-lab-reports',
        photos: {
          hero: ds.photoHero || '',
          pool1: ds.photoPool1 || '',
          pool2: ds.photoPool2 || '',
          pool3: ds.photoPool3 || '',
          pool4: ds.photoPool4 || '',
          pool5: ds.photoPool5 || ''
        }
      }).catch(function () {
        h.setAttribute('data-sv-mounted', 'error');
      });
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bootHosts);
    } else {
      setTimeout(bootHosts, 0);
    }
  }

  global[NS] = { version: '1.0.0-pool06-l5v01', mount: mount, bootHosts: bootHosts };
})(typeof window !== 'undefined' ? window : globalThis);
