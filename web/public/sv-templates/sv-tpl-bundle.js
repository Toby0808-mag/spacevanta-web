/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 2 Slice 1.5: Bundle Studio v2 Controller
 * Path: web/public/sv-templates/sv-tpl-bundle.js
 * Zero edits to 18 frozen Stage 1 bedrock files:
 *   - Uses SVEcoStore.registerSlice('bundleView', ...) & SVDriver.registerTemplate('bundle-studio-v2', ...)
 *   - Worker contracts: GET /v2/catalog/items?market=&pool=, POST /v2/bundle/quote,
 *     GET /v2/shipping/quote (300ms debounce + 15s session cache)
 *   - Copy Dictionary v1.0: human-friendly pool names (zero forbidden POOL 1..5 text)
 *   - Desktop on-demand RAF (500ms idle pause) + Mobile 375px monolithic proximity
 *     framing, tactile press dip / slot-drop spring / haptics & dual-stage breaker
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  var POOL_NAMES = {
    'all': 'All Essentials',
    '1': 'Coffee & Tea',
    '2': 'Quick Breakfasts',
    '3': 'Clean Snacks',
    '4': 'Bar & Tabletop',
    '5': 'Custom Gifts (7-Day)'
  };

  var DIETARY_TAGS = ['Nut-Free', 'Caffeine-Free', '0g Added Sugar', '100% Plant-Based'];

  /* Stage 2 fallback catalog seed used ONLY when catalog Worker is UNLINKED */
  var FALLBACK_POOL_ITEMS = [
    { sku_id: 'SV-P1-CHOCO', title: 'Single-Origin Dark Cacao Bites', pool_number: 1, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 1600, dietary: ['Nut-Free', '0g Added Sugar', '100% Plant-Based'], lab_batch_id: 'DG-2612-A01' },
    { sku_id: 'SV-P2-OOLONG', title: 'High-Mountain Oolong Loose Leaf', pool_number: 2, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 1900, dietary: ['Nut-Free', '0g Added Sugar', '100% Plant-Based'], lab_batch_id: 'DG-2612-B04' },
    { sku_id: 'SV-P3-SESAME', title: 'Stone-Ground Black Sesame Paste', pool_number: 3, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 1800, dietary: ['Caffeine-Free', '0g Added Sugar', '100% Plant-Based'], lab_batch_id: 'DG-2612-C02' },
    { sku_id: 'SV-P4-TUMBLER', title: 'Insulated Tabletop Tumbler', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 2800, dietary: ['Nut-Free', 'Caffeine-Free'], lab_batch_id: 'DG-2612-D09' },
    { sku_id: 'SV-P4-BOWL', title: 'Matte Oat Ceramic Tea Bowl', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 3200, dietary: ['Nut-Free', 'Caffeine-Free'], lab_batch_id: 'DG-2612-D12' },
    { sku_id: 'SV-P5-COASTER', title: 'Engraved Cedar Coaster Set', pool_number: 5, fulfillment_type: 'mto_express', bundle_eligible: true, price_minor: 2200, dietary: ['Nut-Free', 'Caffeine-Free'], lab_batch_id: 'DG-2612-E03' },
    { sku_id: 'SV-P5-TRAY', title: 'Custom Initials Serving Tray', pool_number: 5, fulfillment_type: 'mto_express', bundle_eligible: true, price_minor: 3600, dietary: ['Nut-Free', 'Caffeine-Free'], lab_batch_id: 'DG-2612-E07' }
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
    var rt = global.SVTemplateRuntime;
    if (!d || !s) return;

    s.registerSlice('bundleView', {
      activePool: 'all',
      activeDietary: '',
      packagingMode: 'origin',
      quote: null,
      catalogSource: 'seed',
      lastScene: ''
    }, function (prev, action) {
      if (!action || !action.type) return prev;
      if (action.type === 'SET_POOL') return Object.assign({}, prev, { activePool: String(action.pool || 'all') });
      if (action.type === 'SET_DIETARY') return Object.assign({}, prev, { activeDietary: prev.activeDietary === action.tag ? '' : String(action.tag || '') });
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
        var onDemandRaf = null;

        if (rt) {
          rt.runPreflightBreaker();
          rt.initDesktopWaveAndCopySettle(root);
        }

        /* Configure Track B spatial portal & Mobile 375px monolithic proximity framing on frozen stage */
        if (studio) {
          studio.classList.add('sv-mobile-stage-clearance');
          var stageEl = studio.querySelector('[data-sv-stage="3d-primary"]');
          if (stageEl) {
            stageEl.setAttribute('data-sv-spatial-portal', 'true');
            stageEl.setAttribute('data-sv-mobile-fov', '36');
            stageEl.setAttribute('data-sv-mobile-fill', '82%');
            stageEl.setAttribute('data-sv-mobile-pitch', '20');
            stageEl.setAttribute('data-sv-mobile-dpr-cap', '1.5');
            stageEl.setAttribute('data-sv-mobile-tris-max', '60000');
            stageEl.setAttribute('data-sv-mobile-draw-calls-max', '20');
            if (rt) {
              onDemandRaf = rt.createOnDemandRenderer(stageEl);
              global.__SV_BUNDLE_ONDEMAND_RAF__ = onDemandRaf;
            }
          }
          /* Attach tactile target class to studio hotspot chips */
          Array.prototype.forEach.call(studio.querySelectorAll('[data-sv-hotspot]'), function (chip) {
            chip.classList.add('sv-tactile-target');
            chip.addEventListener('click', function () {
              if (rt) rt.triggerTactile(chip, 'tap');
              if (onDemandRaf) onDemandRaf.poke();
            });
          });
        }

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

        /* 2. Fetch live Catalog Worker via GET /v2/catalog/items?market=&pool= */
        var initMarket = s.getState().market;
        var catPromise = rt
          ? rt.fetchCatalogV2(initMarket, 'all')
          : d.fetchWorker('catalog', '/v2/catalog/items', { method: 'GET', query: { market: initMarket } });

        catPromise.then(function (res) {
          if (res && res.ok && res.data && Array.isArray(res.data.items) && res.data.items.length > 0) {
            catalogItems = res.data.items.filter(function (it) { return it && it.bundle_eligible !== false; });
            s.dispatchSlice('bundleView', { type: 'SET_CATALOG_SOURCE', source: 'worker' });
            renderAll();
          }
        });

        /* 3. Explicit POST /v2/bundle/quote whenever box changes */
        var lastQuoteSig = '';
        function requestBundleQuote() {
          var st = s.getState();
          var summary = s.getBoxSummary();
          var box = st.boxes.filter(function (b) { return b.box_id === st.active_box_id; })[0] || st.boxes[0];
          var sig = st.market + ':' + box.box_id + ':' + box.slots.map(function (x) { return x.sku_id; }).join(',');
          if (sig === lastQuoteSig) return;
          lastQuoteSig = sig;

          var payload = {
            market: st.market,
            box_id: box.box_id,
            count: summary.count,
            items: box.slots.map(function (it) {
              return { sku_id: it.sku_id, pool_number: it.pool_number, fulfillment_type: it.fulfillment_type };
            })
          };
          var qPromise = rt
            ? rt.fetchBundleQuoteV2(payload)
            : d.fetchWorker('bundle', '/v2/bundle/quote', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: payload
              });

          qPromise.then(function (res) {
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
          var workerPct = sl.quote && typeof sl.quote.discount_percent === 'number'
            ? sl.quote.discount_percent
            : (sl.quote && typeof sl.quote.discount_pct === 'number' ? sl.quote.discount_pct : summary.discount_percent);
          strip.textContent = 'Active ' + summary.label + ': ' + summary.count + '/' + summary.max_slots +
            ' pieces · ' + (workerPct > 0 ? (workerPct + '% Routine Savings unlocked') : 'Drop 3 to 6 curated essentials into the 3D tray (Save 5%–10%)') +
            ' · Est. ' + summary.formatted_total;
        }

        function renderCatalogPanel() {
          if (!studio) return;
          var panel = studio.querySelector('[data-sv-rail-panel="catalog"]');
          if (!panel) return;
          var st = s.getState();
          var sl = s.getSlice('bundleView') || { activePool: 'all', activeDietary: '' };
          var isCa = st.market === 'en-ca' && st.ca_month1_gate;
          var activeBox = st.boxes.filter(function (b) { return b.box_id === st.active_box_id; })[0] || st.boxes[0];
          var inBoxSet = Object.create(null);
          activeBox.slots.forEach(function (it) { inBoxSet[it.sku_id] = true; });

          var frag = document.createDocumentFragment();

          if (isCa) {
            var caDiv = document.createElement('div');
            caDiv.className = 'sv-bundle-ca-banner';
            caDiv.setAttribute('data-sv-ca-lock-banner', 'true');
            caDiv.textContent = 'Canada Month-1 Selection: Compact Bar Tools & 7-Day Custom Studio are open now. Pantry & beverage pools unlock once CFIA food onboarding completes.';
            frag.appendChild(caDiv);
          }

          /* 5 Category filter chips using copy-v2.json human labels (zero POOL 1..5 text) */
          var bar = document.createElement('div');
          bar.className = 'sv-bundle-pool-bar';
          bar.setAttribute('data-sv-pool-bar', 'true');
          ['all', '1', '2', '3', '4', '5'].forEach(function (p) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'sv-pool-chip sv-tactile-target';
            btn.setAttribute('data-sv-pool-filter', p);
            btn.setAttribute('aria-pressed', sl.activePool === p ? 'true' : 'false');
            btn.textContent = POOL_NAMES[p];
            if (isCa && (p === '1' || p === '2' || p === '3')) {
              btn.disabled = true;
              btn.title = 'Unlocks after CFIA food onboarding';
            } else {
              btn.addEventListener('click', function () {
                if (rt) rt.triggerTactile(btn, 'tap');
                s.dispatchSlice('bundleView', { type: 'SET_POOL', pool: p });
                renderCatalogPanel();
              });
            }
            bar.appendChild(btn);
          });
          frag.appendChild(bar);

          /* Dietary pills from copy-v2.json */
          var dietBar = document.createElement('div');
          dietBar.className = 'sv-bundle-pool-bar';
          DIETARY_TAGS.forEach(function (tag) {
            var dBtn = document.createElement('button');
            dBtn.type = 'button';
            dBtn.className = 'sv-pool-chip sv-tactile-target';
            dBtn.setAttribute('data-sv-dietary-filter', tag);
            dBtn.setAttribute('aria-pressed', sl.activeDietary === tag ? 'true' : 'false');
            dBtn.textContent = tag;
            dBtn.addEventListener('click', function () {
              if (rt) rt.triggerTactile(dBtn, 'tap');
              s.dispatchSlice('bundleView', { type: 'SET_DIETARY', tag: tag });
              renderCatalogPanel();
            });
            dietBar.appendChild(dBtn);
          });
          frag.appendChild(dietBar);

          var filtered = catalogItems.filter(function (it) {
            if (!s.isPoolAllowed(it.pool_number, st.market)) return false;
            if (sl.activePool !== 'all' && String(it.pool_number) !== sl.activePool) return false;
            if (sl.activeDietary && Array.isArray(it.dietary) && it.dietary.indexOf(sl.activeDietary) === -1) return false;
            return true;
          });

          filtered.forEach(function (it) {
            var row = document.createElement('div');
            row.className = 'sv-bundle-catalog-row';
            row.setAttribute('data-sv-catalog-sku', it.sku_id);

            var top = document.createElement('div');
            top.className = 'sv-bundle-catalog-row__top';
            top.appendChild(makeFulfillmentBadge(it.fulfillment_type));
            var catLbl = document.createElement('span');
            catLbl.className = 'sv-muted';
            catLbl.textContent = POOL_NAMES[String(it.pool_number)] || 'Curated';
            top.appendChild(catLbl);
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
            btn.className = 'sv-bundle-mini-btn sv-tactile-target';
            btn.setAttribute('data-sv-in-box', inBox ? 'true' : 'false');
            btn.setAttribute('data-sv-toggle-sku', it.sku_id);
            btn.textContent = inBox ? 'Remove' : '+ Add to Box';
            btn.addEventListener('click', function () {
              if (rt) rt.triggerTactile(btn, inBox ? 'tap' : 'slot-drop');
              if (onDemandRaf) onDemandRaf.poke();
              if (inBox) s.removeSlot(it.sku_id);
              else s.addSlot(it);
              renderAll();
              if (rt) rt.fetchShippingV2();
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
            btn.className = 'sv-bundle-mini-btn sv-tactile-target';
            btn.setAttribute('data-sv-import-scene', slug);
            btn.textContent = 'Import into Active Box';
            btn.addEventListener('click', function () {
              if (rt) rt.triggerTactile(btn, 'slot-drop');
              if (onDemandRaf) onDemandRaf.poke();
              s.setSceneSlug(slug);
              SCENE_PRESETS[slug].forEach(function (sku) {
                var item = findCatalogItem(sku);
                if (item) s.addSlot(item);
              });
              renderAll();
              if (rt) rt.fetchShippingV2();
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
            sw.className = 'sv-bundle-mini-btn sv-tactile-target';
            sw.textContent = box.box_id === st.active_box_id ? 'Active' : 'Switch';
            sw.addEventListener('click', function () {
              if (rt) rt.triggerTactile(sw, 'tap');
              s.switchBox(box.box_id);
              renderAll();
            });
            row.appendChild(sw);
            list.appendChild(row);
          });
          frag.appendChild(list);

          var createBtn = document.createElement('button');
          createBtn.type = 'button';
          createBtn.className = 'sv-bundle-mini-btn sv-tactile-target';
          createBtn.setAttribute('data-sv-create-box', 'true');
          createBtn.textContent = '+ Create New Box';
          createBtn.addEventListener('click', function () {
            if (rt) rt.triggerTactile(createBtn, 'tap');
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
          btnOrigin.className = 'sv-pool-chip sv-tactile-target';
          btnOrigin.setAttribute('aria-pressed', 'true');
          btnOrigin.textContent = 'Original Source Pack';

          var btnOver = document.createElement('button');
          btnOver.type = 'button';
          btnOver.className = 'sv-pool-chip sv-tactile-target';
          btnOver.setAttribute('aria-pressed', 'false');
          btnOver.textContent = 'Dongguan English Over-Label';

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
            meta.textContent = (POOL_NAMES[String(it.pool_number)] || 'Curated') + ' · ' + s.formatMoney(it.price_minor, st.market) + ' · Batch ' + (it.lab_batch_id || 'Verified');
            card.appendChild(meta);
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'sv-btn sv-btn--ghost sv-tactile-target';
            var inBox = !!inBoxSet[it.sku_id];
            btn.textContent = inBox ? 'Remove from Box' : '+ Add to Active Box';
            btn.addEventListener('click', function () {
              if (rt) rt.triggerTactile(btn, inBox ? 'tap' : 'slot-drop');
              if (inBox) s.removeSlot(it.sku_id);
              else s.addSlot(it);
              renderAll();
              if (rt) rt.fetchShippingV2();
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
        if (rt) rt.fetchShippingV2();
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
            ' pieces · ' + (summary.discount_percent > 0 ? (summary.discount_percent + '% Routine Savings unlocked') : 'Drop 3 to 6 curated essentials into the 3D tray (Save 5%–10%)') +
            ' · Est. ' + summary.formatted_total;
        }
      }
    });
  }

  if (document.readyState !== 'loading') bootBundleTemplate();
  else document.addEventListener('DOMContentLoaded', bootBundleTemplate);
})(window);
