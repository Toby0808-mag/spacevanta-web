/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 2 Vertical Slice 1B: Bundle Studio v2 Controller
 * Path: web/public/sv-templates/sv-tpl-bundle.js
 * Zero edits to frozen Stage 1 bedrock:
 *   - Uses SVEcoStore.registerSlice('bundleView', ...)
 *   - Uses SVDriver.registerTemplate('bundle-studio-v2', ...)
 *   - Calls SVDriver.fetchWorker('catalog', ...), explicit POST to
 *     SVDriver.fetchWorker('bundle', '/quote', { method: 'POST', ... }),
 *     and SVDriver.hydrateShipping()
 *   - Enforces CA Month-1 Pool 4+5 lock & 2D List View parallel channel
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  /* Stage 2 fallback catalog seed used ONLY when catalog Worker is UNLINKED */
  var FALLBACK_POOL_ITEMS = [
    { sku_id: 'SV-P1-CHOCO', title: 'Single-Origin Dark Cacao Bites', pool_number: 1, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 1600, lab_batch_id: 'DG-2612-A01', pack_origin: 'Sealed foil pouch · Shenzhen craft roaster', pack_overlabel: 'English nutrition & allergen over-label (Dongguan)' },
    { sku_id: 'SV-P2-OOLONG', title: 'High-Mountain Oolong Loose Leaf', pool_number: 2, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 1900, lab_batch_id: 'DG-2612-B04', pack_origin: 'Nitrogen-flushed tin · Fujian harvest', pack_overlabel: 'English brewing & origin over-label (Dongguan)' },
    { sku_id: 'SV-P3-SESAME', title: 'Stone-Ground Black Sesame Paste', pool_number: 3, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 1800, lab_batch_id: 'DG-2612-C02', pack_origin: 'Tamper-sealed glass jar · Cold milled', pack_overlabel: 'English allergen & storage over-label (Dongguan)' },
    { sku_id: 'SV-P4-TUMBLER', title: 'Insulated Tabletop Tumbler', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 2800, lab_batch_id: 'DG-2612-D09', pack_origin: 'Recycled oat-paper sleeve · 316L liner', pack_overlabel: 'Care card & batch verification insert (Dongguan)' },
    { sku_id: 'SV-P4-BOWL', title: 'Matte Oat Ceramic Tea Bowl', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 3200, lab_batch_id: 'DG-2612-D12', pack_origin: 'Molded pulp cradle · Kiln-glazed stoneware', pack_overlabel: 'Food-contact lead-free compliance tag (Dongguan)' },
    { sku_id: 'SV-P5-COASTER', title: 'Engraved Cedar Coaster Set', pool_number: 5, fulfillment_type: 'mto_express', bundle_eligible: true, price_minor: 2200, lab_batch_id: 'DG-2612-E03', pack_origin: '7-day laser monogram · Cedar pair', pack_overlabel: 'Custom proof sheet & care tag (Dongguan)' },
    { sku_id: 'SV-P5-TRAY', title: 'Custom Initials Serving Tray', pool_number: 5, fulfillment_type: 'mto_express', bundle_eligible: true, price_minor: 3600, lab_batch_id: 'DG-2612-E07', pack_origin: '7-day custom bevel · Matte oak tray', pack_overlabel: 'Custom proof sheet & DDP pack list (Dongguan)' }
  ];

  var SCENE_PRESETS = {
    'morning-desk': ['SV-P4-TUMBLER', 'SV-P5-COASTER', 'SV-P1-CHOCO'],
    'afternoon-matcha': ['SV-P4-BOWL', 'SV-P5-TRAY', 'SV-P2-OOLONG'],
    'evening-tabletop': ['SV-P4-TUMBLER', 'SV-P5-TRAY', 'SV-P3-SESAME']
  };

  function makeFulfillmentBadge(ft) {
    var span = document.createElement('span');
    if (ft === 'mto_express') {
      span.className = 'sv-fulfillment-tag sv-fulfillment-tag--mto-express';
      span.setAttribute('data-sv-fulfillment-badge', 'mto_express');
      span.textContent = 'MTO · 7-Day';
    } else if (ft === 'mto_bespoke') {
      span.className = 'sv-fulfillment-tag sv-fulfillment-tag--mto-bespoke';
      span.setAttribute('data-sv-fulfillment-badge', 'mto_bespoke');
      span.textContent = 'MTO · Bespoke';
    } else {
      span.className = 'sv-fulfillment-tag sv-fulfillment-tag--regular';
      span.setAttribute('data-sv-fulfillment-badge', 'regular');
      span.textContent = 'Regular';
    }
    return span;
  }

  function bootBundleTemplate() {
    var d = global.SVDriver || (global.SpaceVanta && global.SpaceVanta.driver);
    var s = global.SVEcoStore || (global.SpaceVanta && global.SpaceVanta.ecoStore);
    if (!d || !s) return;

    s.registerSlice('bundleView', {
      activePool: 'all',
      packagingMode: 'origin',
      quote: null,
      catalogSource: 'seed',
      lastScene: ''
    }, function (prev, action) {
      if (!action || !action.type) return prev;
      if (action.type === 'SET_POOL') return Object.assign({}, prev, { activePool: String(action.pool || 'all') });
      if (action.type === 'SET_PACK_MODE') return Object.assign({}, prev, { packagingMode: action.mode === 'overlabel' ? 'overlabel' : 'origin' });
      if (action.type === 'SET_QUOTE') return Object.assign({}, prev, { quote: action.quote || null });
      if (action.type === 'SET_CATALOG_SOURCE') return Object.assign({}, prev, { catalogSource: String(action.source || 'seed') });
      if (action.type === 'SET_SCENE') return Object.assign({}, prev, { lastScene: String(action.scene || '') });
      return prev;
    });

    d.registerTemplate('bundle-studio-v2', {
      mount: function (ctx) {
        var studio = document.querySelector('[data-sv-spatial-studio]');
        var root = ctx.rootEl;
        var catalogItems = FALLBACK_POOL_ITEMS.slice();

        function findCatalogItem(skuId) {
          for (var i = 0; i < catalogItems.length; i++) {
            if (catalogItems[i].sku_id === skuId) return catalogItems[i];
          }
          return null;
        }

        /* 1. Hydrate Home -> Bundle URL Handoff (?scene=...&preset=...) */
        var params = new URLSearchParams((global.location && global.location.search) || '');
        var handoffScene = params.get('scene') || '';
        var handoffPreset = params.get('preset') || '';
        if (handoffScene) {
          s.setSceneSlug(handoffScene);
          s.dispatchSlice('bundleView', { type: 'SET_SCENE', scene: handoffScene });
        }
        if (handoffPreset) {
          handoffPreset.split(',').forEach(function (sku) {
            var item = findCatalogItem(sku.trim());
            if (item) s.addSlot(item);
          });
        }

        /* 2. Fetch live Catalog Worker (silent fallback if UNLINKED) */
        d.fetchWorker('catalog', '/catalog/bundle-pool', { method: 'GET' }).then(function (res) {
          if (res && res.ok && res.data && Array.isArray(res.data.items) && res.data.items.length > 0) {
            catalogItems = res.data.items;
            s.dispatchSlice('bundleView', { type: 'SET_CATALOG_SOURCE', source: 'worker' });
            renderAll();
          }
        });

        /* 3. Explicit POST /quote to Bundle Worker whenever box changes */
        var lastQuoteSig = '';
        function requestBundleQuote() {
          var st = s.getState();
          var summary = s.getBoxSummary();
          var box = st.boxes.filter(function (b) { return b.box_id === st.active_box_id; })[0] || st.boxes[0];
          var sig = st.market + ':' + box.box_id + ':' + box.slots.map(function (x) { return x.sku_id; }).join(',');
          if (sig === lastQuoteSig) return;
          lastQuoteSig = sig;

          d.fetchWorker('bundle', '/quote', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: {
              market: st.market,
              box_id: box.box_id,
              count: summary.count,
              items: box.slots.map(function (it) {
                return { sku_id: it.sku_id, pool_number: it.pool_number, fulfillment_type: it.fulfillment_type };
              })
            }
          }).then(function (res) {
            if (res && res.ok && res.data) {
              s.dispatchSlice('bundleView', { type: 'SET_QUOTE', quote: res.data });
            } else {
              s.dispatchSlice('bundleView', { type: 'SET_QUOTE', quote: null });
            }
            renderQuoteStrip();
          });
        }

        function renderQuoteStrip() {
          var strip = root.querySelector('[data-sv-bundle-quote-strip]');
          if (!strip) return;
          var summary = s.getBoxSummary();
          var sl = s.getSlice('bundleView') || {};
          var workerPct = sl.quote && typeof sl.quote.discount_percent === 'number' ? sl.quote.discount_percent : summary.discount_percent;
          strip.textContent = 'Active ' + summary.label + ': ' + summary.count + '/' + summary.max_slots +
            ' pieces · ' + (workerPct > 0 ? (workerPct + '% Routine Savings unlocked') : 'Add 3+ pieces to unlock 5% / 8% / 10% Routine Savings') +
            ' · Est. ' + summary.formatted_total;
        }

        function renderCatalogPanel() {
          if (!studio) return;
          var panel = studio.querySelector('[data-sv-rail-panel="catalog"]');
          if (!panel) return;
          var st = s.getState();
          var sl = s.getSlice('bundleView') || { activePool: 'all' };
          var isCa = st.market === 'en-ca' && st.ca_month1_gate;
          var activeBox = st.boxes.filter(function (b) { return b.box_id === st.active_box_id; })[0] || st.boxes[0];
          var inBoxSet = Object.create(null);
          activeBox.slots.forEach(function (it) { inBoxSet[it.sku_id] = true; });

          var frag = document.createDocumentFragment();

          if (isCa) {
            var caDiv = document.createElement('div');
            caDiv.className = 'sv-bundle-ca-banner';
            caDiv.setAttribute('data-sv-ca-lock-banner', 'true');
            caDiv.textContent = 'Canada Month-1 Gate: Non-food tabletop & craft pools (Pool 4 & Pool 5) only, priced in CAD.';
            frag.appendChild(caDiv);
          }

          /* 5 Pools filter bar */
          var bar = document.createElement('div');
          bar.className = 'sv-bundle-pool-bar';
          bar.setAttribute('data-sv-pool-bar', 'true');
          ['all', '1', '2', '3', '4', '5'].forEach(function (p) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'sv-pool-chip';
            btn.setAttribute('data-sv-pool-filter', p);
            btn.setAttribute('aria-pressed', sl.activePool === p ? 'true' : 'false');
            btn.textContent = p === 'all' ? 'All Pools' : ('Pool ' + p);
            if (isCa && (p === '1' || p === '2' || p === '3')) {
              btn.disabled = true;
              btn.title = 'Locked in Canada Month 1';
            } else {
              btn.addEventListener('click', function () {
                s.dispatchSlice('bundleView', { type: 'SET_POOL', pool: p });
                renderCatalogPanel();
              });
            }
            bar.appendChild(btn);
          });
          frag.appendChild(bar);

          /* Filtered catalog items */
          var filtered = catalogItems.filter(function (it) {
            if (!s.isPoolAllowed(it.pool_number, st.market)) return false;
            if (sl.activePool !== 'all' && String(it.pool_number) !== sl.activePool) return false;
            return true;
          });

          filtered.forEach(function (it) {
            var row = document.createElement('div');
            row.className = 'sv-bundle-catalog-row';
            row.setAttribute('data-sv-catalog-sku', it.sku_id);

            var top = document.createElement('div');
            top.className = 'sv-bundle-catalog-row__top';
            top.appendChild(makeFulfillmentBadge(it.fulfillment_type));
            var poolLbl = document.createElement('span');
            poolLbl.className = 'sv-muted';
            poolLbl.textContent = 'Pool ' + it.pool_number;
            top.appendChild(poolLbl);
            row.appendChild(top);

            var title = document.createElement('strong');
            title.textContent = it.title;
            row.appendChild(title);

            var acts = document.createElement('div');
            acts.className = 'sv-bundle-catalog-row__actions';
            var price = document.createElement('span');
            price.textContent = s.formatMoney(it.price_minor, st.market);
            acts.appendChild(price);

            var inBox = !!inBoxSet[it.sku_id];
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'sv-bundle-mini-btn';
            btn.setAttribute('data-sv-in-box', inBox ? 'true' : 'false');
            btn.setAttribute('data-sv-toggle-sku', it.sku_id);
            btn.textContent = inBox ? 'Remove' : '+ Add to Box';
            btn.addEventListener('click', function () {
              if (inBox) s.removeSlot(it.sku_id);
              else s.addSlot(it);
              renderAll();
            });
            acts.appendChild(btn);
            row.appendChild(acts);
            frag.appendChild(row);
          });

          panel.replaceChildren(frag);
        }

        function renderSceneImportPanel() {
          if (!studio) return;
          var panel = studio.querySelector('[data-sv-rail-panel="scene"]');
          if (!panel) return;
          var frag = document.createDocumentFragment();
          Object.keys(SCENE_PRESETS).forEach(function (slug) {
            var row = document.createElement('div');
            row.className = 'sv-bundle-catalog-row';
            var title = document.createElement('strong');
            title.textContent = slug.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
            row.appendChild(title);
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'sv-bundle-mini-btn';
            btn.setAttribute('data-sv-import-scene', slug);
            btn.textContent = 'Import into Active Box';
            btn.addEventListener('click', function () {
              s.setSceneSlug(slug);
              SCENE_PRESETS[slug].forEach(function (sku) {
                var item = findCatalogItem(sku);
                if (item) s.addSlot(item);
              });
              renderAll();
            });
            row.appendChild(btn);
            frag.appendChild(row);
          });
          panel.replaceChildren(frag);
        }

        function renderBoxesPanel() {
          if (!studio) return;
          var panel = studio.querySelector('[data-sv-rail-panel="boxes"]');
          if (!panel) return;
          var st = s.getState();
          var frag = document.createDocumentFragment();

          var list = document.createElement('div');
          list.className = 'sv-bundle-box-list';
          st.boxes.forEach(function (box) {
            var row = document.createElement('div');
            row.className = 'sv-bundle-box-row';
            row.setAttribute('data-sv-active-box', box.box_id === st.active_box_id ? 'true' : 'false');
            var info = document.createElement('span');
            info.textContent = box.label + ' (' + box.slots.length + '/6)';
            row.appendChild(info);
            var sw = document.createElement('button');
            sw.type = 'button';
            sw.className = 'sv-bundle-mini-btn';
            sw.textContent = box.box_id === st.active_box_id ? 'Active' : 'Switch';
            sw.addEventListener('click', function () {
              s.switchBox(box.box_id);
              renderAll();
            });
            row.appendChild(sw);
            list.appendChild(row);
          });
          frag.appendChild(list);

          var createBtn = document.createElement('button');
          createBtn.type = 'button';
          createBtn.className = 'sv-bundle-mini-btn';
          createBtn.setAttribute('data-sv-create-box', 'true');
          createBtn.textContent = '+ Create New Box';
          createBtn.addEventListener('click', function () {
            s.createBox();
            renderAll();
          });
          frag.appendChild(createBtn);

          panel.replaceChildren(frag);
        }

        function enhanceLeftInspector() {
          if (!studio) return;
          var left = studio.querySelector('[data-sv-studio-left]');
          if (!left || left.querySelector('[data-sv-bundle-pack-toggle]')) return;

          var wrap = document.createElement('div');
          wrap.setAttribute('data-sv-bundle-pack-toggle', 'true');
          var toggleBar = document.createElement('div');
          toggleBar.className = 'sv-bundle-pack-toggle';

          var btnOrigin = document.createElement('button');
          btnOrigin.type = 'button';
          btnOrigin.className = 'sv-pool-chip';
          btnOrigin.setAttribute('aria-pressed', 'true');
          btnOrigin.textContent = 'Original Pack';

          var btnOver = document.createElement('button');
          btnOver.type = 'button';
          btnOver.className = 'sv-pool-chip';
          btnOver.setAttribute('aria-pressed', 'false');
          btnOver.textContent = 'English Over-Label';

          var note = document.createElement('p');
          note.className = 'sv-muted';
          note.setAttribute('data-sv-pack-note', 'true');
          note.textContent = 'Original sealed manufacturer pack preserved inside your Dongguan shipment.';

          function syncMode(mode) {
            s.dispatchSlice('bundleView', { type: 'SET_PACK_MODE', mode: mode });
            btnOrigin.setAttribute('aria-pressed', mode === 'origin' ? 'true' : 'false');
            btnOver.setAttribute('aria-pressed', mode === 'overlabel' ? 'true' : 'false');
            note.textContent = mode === 'overlabel'
              ? 'Dongguan hand-applied English nutrition, allergen & storage over-label.'
              : 'Original sealed manufacturer pack preserved inside your Dongguan shipment.';
          }

          btnOrigin.addEventListener('click', function () { syncMode('origin'); });
          btnOver.addEventListener('click', function () { syncMode('overlabel'); });
          toggleBar.appendChild(btnOrigin);
          toggleBar.appendChild(btnOver);
          wrap.appendChild(toggleBar);
          wrap.appendChild(note);

          var batchLink = document.createElement('a');
          batchLink.href = '/pages/quality-lab-reports';
          batchLink.textContent = 'Inspect Public Batch Archive';
          wrap.appendChild(batchLink);

          left.appendChild(wrap);
        }

        function render2DParallelGrid() {
          var grid = root.querySelector('[data-sv-bundle-2d-grid]');
          if (!grid) return;
          var st = s.getState();
          var activeBox = st.boxes.filter(function (b) { return b.box_id === st.active_box_id; })[0] || st.boxes[0];
          var inBoxSet = Object.create(null);
          activeBox.slots.forEach(function (it) { inBoxSet[it.sku_id] = true; });

          var cards = catalogItems.filter(function (it) {
            return s.isPoolAllowed(it.pool_number, st.market);
          }).map(function (it) {
            var card = document.createElement('article');
            card.className = 'sv-bundle-2d-card';
            card.appendChild(makeFulfillmentBadge(it.fulfillment_type));
            var h3 = document.createElement('h3');
            h3.textContent = it.title;
            card.appendChild(h3);
            var meta = document.createElement('p');
            meta.className = 'sv-muted';
            meta.textContent = 'Pool ' + it.pool_number + ' · ' + s.formatMoney(it.price_minor, st.market) + ' · Batch ' + (it.lab_batch_id || 'Verified');
            card.appendChild(meta);
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'sv-btn sv-btn--ghost';
            var inBox = !!inBoxSet[it.sku_id];
            btn.textContent = inBox ? 'Remove from Box' : '+ Add to Active Box';
            btn.addEventListener('click', function () {
              if (inBox) s.removeSlot(it.sku_id);
              else s.addSlot(it);
              renderAll();
            });
            card.appendChild(btn);
            return card;
          });
          grid.replaceChildren.apply(grid, cards);
        }

        function renderAll() {
          renderQuoteStrip();
          renderCatalogPanel();
          renderSceneImportPanel();
          renderBoxesPanel();
          render2DParallelGrid();
          requestBundleQuote();
        }

        enhanceLeftInspector();
        renderAll();
        d.hydrateShipping();
        d.loadR2Model({
          stageId: 'studio-bundle',
          allowHeadlessCanvasFallback: true
        });
      },
      onStoreUpdate: function () {
        var root = document.querySelector('[data-sv-template="bundle-studio-v2"]');
        if (!root) return;
        var strip = root.querySelector('[data-sv-bundle-quote-strip]');
        if (strip) {
          var summary = s.getBoxSummary();
          strip.textContent = 'Active ' + summary.label + ': ' + summary.count + '/' + summary.max_slots +
            ' pieces · ' + (summary.discount_percent > 0 ? (summary.discount_percent + '% Routine Savings unlocked') : 'Add 3+ pieces to unlock 5% / 8% / 10% Routine Savings') +
            ' · Est. ' + summary.formatted_total;
        }
      }
    });
  }

  if (document.readyState !== 'loading') bootBundleTemplate();
  else document.addEventListener('DOMContentLoaded', bootBundleTemplate);
})(window);
