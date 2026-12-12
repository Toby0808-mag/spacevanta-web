/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 4-B: Bundle Studio v2 Live Controller
 * Path: web/public/sv-templates/sv-tpl-bundle.js
 * Zero edits to 18 frozen Stage 1 bedrock files:
 *   - Uses SVEcoStore.registerSlice('bundleView', ...) & SVDriver.registerTemplate('bundle-studio-v2', ...)
 *   - Worker contracts: GET /ship/classes, GET /bundle/pool, GET /bundle/offer,
 *     POST /quote (350ms debounce + 15s session cache)
 *   - Copy Dictionary v1.0: human-friendly pool names (zero forbidden POOL 1..5 text)
 *   - Desktop on-demand RAF (500ms idle pause) + Mobile 375px monolithic proximity
 *     framing, tactile press dip / slot-drop spring / haptics & dual-stage breaker
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  // Only the Bundle section opts in. The shared source owns rendering and disposal.
  function cdnAsset(p) {
    return (typeof global.__svResolveCdnAsset === 'function') ? global.__svResolveCdnAsset(p) : p;
  }

  var engineLoad;
  function loadBundleEngine(host) {
    if (global.SVModelSpaceSource) return Promise.resolve(global.SVModelSpaceSource);
    if (!engineLoad) {
      engineLoad = new Promise(function (resolve, reject) {
        var script = document.createElement('script');
        var timeoutMs = Number(host.dataset.svMspTimeoutMs);
        if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) timeoutMs = 3000;
        var timer = setTimeout(fail, Math.max(100, timeoutMs - 150));
        function fail() {
          clearTimeout(timer);
          script.remove();
          engineLoad = null;
          reject(new Error('Bundle engine unavailable'));
        }
        script.onload = function () {
          if (!global.SVModelSpaceSource) return fail();
          clearTimeout(timer);
          resolve(global.SVModelSpaceSource);
        };
        script.onerror = fail;
        script.src = cdnAsset(host.dataset.svMspEngine || 'sv-model/space/sv-model-space-source-v1.js');
        document.head.appendChild(script);
      });
    }
    return engineLoad;
  }

  document.addEventListener('click', function (event) {
    var button = event.target.closest('[data-sv-bundle-open-studio]');
    var host = button && button.closest('[data-sv-msp-lazy="declarative"]');
    if (!host) return;
    event.preventDefault();
    if (host.dataset.loading === 'true') return;
    host.dataset.loading = 'true';
    host.dataset.svModelSpacePreset = host.dataset.svMspPreset || 'bundle-studio-v25';
    try { localStorage.setItem('sv_view_pref_v2', '3d-spatial'); } catch (_) {}
    loadBundleEngine(host).then(function (source) {
      return source.loadPreset(host.dataset.svModelSpacePreset).then(function (preset) {
        var pid = preset && (preset.id || preset.preset_id);
        if (!preset || (pid && pid !== host.dataset.svModelSpacePreset)) throw new Error('Bundle profile mismatch');
        if (!host.isConnected) return;
        return source.ascend(host, { trigger: button, profileUrlOverride: host.dataset.svMspProfile || '' }).then(function (result) {
          if (!result.ok && !source.getSpace().layer) throw new Error('Bundle unavailable');
        });
      });
    }).catch(function () {
      try { localStorage.setItem('sv_view_pref_v2', '2d-minimal'); } catch (_) {}
      if (global.SVEcoStore && typeof global.SVEcoStore.setViewMode === 'function') global.SVEcoStore.setViewMode('2d');
      else document.documentElement.setAttribute('data-sv-view-mode', '2d');
      var section = host.closest('section');
      var catalog = section && section.querySelector('[data-sv-fallback-only]');
      if (catalog) {
        catalog.tabIndex = -1;
        catalog.focus();
      }
    }).finally(function () { delete host.dataset.loading; });
  });

  var POOL_NAMES = {
    'all': 'All Essentials',
    '1': 'Coffee & Tea',
    '2': 'Quick Breakfasts',
    '3': 'Clean Snacks',
    '4': 'Bar & Tabletop',
    '5': 'Custom Gifts (7-Day)'
  };

  var DIETARY_TAGS = ['Nut-Free', 'Caffeine-Free', '0g Added Sugar', '100% Plant-Based'];

  /* Stage 3 real Shopline 2048x2048 catalog (Bundle uses lightweight procedural card / M-Proto base, zero M-P Hero 3D) */
  var FALLBACK_POOL_ITEMS = [
    { product_id: '16076259261661764230551170', sku_id: '16076259261661764230551170', title: 'Organic Peruvian Specialty Coffee Beans', pool_number: 1, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 2200, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvxcclrd-0dbc5b9b.png?w=2048&h=2048', dietary: ['Nut-Free', '0g Added Sugar', '100% Plant-Based'], lab_batch_id: 'DG-2612-A00' },
    { product_id: '16077807139069899588741170', sku_id: '16077807139069899588741170', title: 'Blue Rhapsody Ethiopian Gesha Coffee', pool_number: 1, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 2400, image: 'https://img.myshopline.com/image/store/1781249818214/img-mw7fwhns-3b814138.png?w=2048&h=2048', dietary: ['Nut-Free', '0g Added Sugar', '100% Plant-Based'], lab_batch_id: 'DG-2612-A01' },
    { product_id: '16077709396489066329681170', sku_id: '16077709396489066329681170', title: 'Multi-Fruit Oat Clusters (Portion Packs)', pool_number: 2, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 1800, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvygoydz-8a22f03c.png?w=2048&h=2048', dietary: ['Caffeine-Free', '100% Plant-Based'], lab_batch_id: 'DG-2612-B04' },
    { product_id: '16077873110712459007351170', sku_id: '16077873110712459007351170', title: 'Matcha Nut Crisps', pool_number: 3, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 1800, image: 'https://img.myshopline.com/image/store/1781249818214/img-mwdnrrsu-7112b88d.png?w=2048&h=2048', dietary: ['100% Plant-Based'], lab_batch_id: 'DG-2612-C02' },
    { product_id: '16077605699530158264661170', sku_id: '16077605699530158264661170', title: 'Sea Salt & Black Pepper Grinder Set', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 2600, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvyqdf0f-bb4d901e.png?w=2048&h=2048', dietary: ['Nut-Free', 'Caffeine-Free'], lab_batch_id: 'DG-2612-D12' },
    { product_id: '16077903942110866329511170', sku_id: '16077903942110866329511170', title: 'Oil Painting Insulated Coffee Tumbler – 480ml', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 2800, image: 'https://img.myshopline.com/image/store/1781249818214/img-mwgyoqqf-e44c0619.png?w=2048&h=2048', dietary: ['Nut-Free', 'Caffeine-Free'], lab_batch_id: 'DG-2612-D09' },
    { product_id: '16077342851613744237041170', sku_id: '16077342851613744237041170', title: 'Manual Coffee Grinder — 40 Grind Settings', pool_number: 5, fulfillment_type: 'mto_express', bundle_eligible: true, freight_discount_eligible: true, price_minor: 4200, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvz16ae6-c255ea73.png?w=2048&h=2048', dietary: ['Nut-Free', 'Caffeine-Free'], lab_batch_id: 'DG-2612-E03' },
    { product_id: '16077872741237729594831170', sku_id: '16077872741237729594831170', title: '100% Dark Chocolate', pool_number: 5, fulfillment_type: 'air_only', bundle_eligible: true, freight_discount_eligible: false, price_minor: 1600, image: 'https://img.myshopline.com/image/store/1781249818214/img-mwdi4fw8-d2766f87.png?w=2048&h=2048', dietary: ['Nut-Free', '0g Added Sugar', '100% Plant-Based'], lab_batch_id: 'DG-2612-E08' },
    { product_id: '16075695105851478577721170', sku_id: '16075695105851478577721170', title: 'Handmade Filled Chocolate Gift Box (16 pieces)', pool_number: 5, fulfillment_type: 'air_only', bundle_eligible: true, freight_discount_eligible: false, price_minor: 3400, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvz06zqu-aa8962cc.png?w=2048&h=2048', dietary: ['Caffeine-Free'], lab_batch_id: 'DG-2612-E09' }
  ];

  var SCENE_PRESETS = {
    'morning-desk': ['16076259261661764230551170', '16077342851613744237041170', '16077605699530158264661170'],
    'afternoon-matcha': ['16077873110712459007351170', '16077709396489066329681170', '16077605699530158264661170'],
    'evening-tabletop': ['16077605699530158264661170', '16077342851613744237041170', '16077903942110866329511170']
  };

  function makeFulfillmentBadge(ft, item) {
    if (global.SVTemplateRuntime && typeof global.SVTemplateRuntime.renderFulfillmentBadge === 'function') {
      return global.SVTemplateRuntime.renderFulfillmentBadge(ft, item);
    }
    var span = document.createElement('span');
    if (ft === 'air_only') {
      span.className = 'sv-fulfillment-tag sv-fulfillment-tag--air-only';
      span.setAttribute('data-sv-fulfillment-badge', 'air_only');
      span.title = 'Ships independently by Air DDP';
      span.textContent = 'Air Only';
    } else if (ft === 'mto_express') {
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
    var updateStageOverlay = null;
    function syncStudioSlotChips(slots) {
      var list = Array.isArray(slots) ? slots : [];
      var cnt = list.reduce(function (n, it) { return n + Math.max(1, Number((it && (it.qty || it.quantity)) || 1)); }, 0);
      var hasMto = list.some(function (it) { return it && it.fulfillment_type === 'mto_express'; });
      var chip1 = document.querySelector('[data-sv-studio-mode="bundle"] .sv-studio-hotspots [data-sv-hotspot="HS_01"]');
      var chip2 = document.querySelector('[data-sv-studio-mode="bundle"] .sv-studio-hotspots [data-sv-hotspot="HS_02"]');
      if (chip1) {
        chip1.classList.toggle('is-sv-slot-filled', cnt >= 1);
        chip1.setAttribute('data-sv-slot-filled', cnt >= 1 ? 'true' : 'false');
      }
      if (chip2) {
        var c2 = cnt >= 2 || hasMto;
        chip2.classList.toggle('is-sv-slot-filled', c2);
        chip2.setAttribute('data-sv-slot-filled', c2 ? 'true' : 'false');
      }
    }
    function syncTotalCartBadge(st) {
      var boxes = (st && Array.isArray(st.boxes)) ? st.boxes : [];
      var totalQty = boxes.reduce(function (acc, b) {
        return acc + ((b && Array.isArray(b.slots)) ? b.slots.reduce(function (n, it) { return n + Math.max(1, Number((it && (it.qty || it.quantity)) || 1)); }, 0) : 0);
      }, 0);
      if (rt && typeof rt.syncHeaderCartCount === 'function') {
        rt.syncHeaderCartCount(totalQty);
      } else {
        var txt = String(totalQty);
        Array.prototype.forEach.call(document.querySelectorAll('[data-sv-cart-count]'), function (el) {
          if (el.textContent !== txt) el.textContent = txt;
        });
      }
    }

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
        var cachedStageEl = studio ? studio.querySelector('[data-sv-stage="3d-primary"]') : null;
        var cachedQuoteStripEl = root.querySelector('[data-sv-bundle-quote-strip]');
        var cachedCatalogPanelEl = studio ? studio.querySelector('[data-sv-rail-panel="catalog"]') : null;
        var cachedScenePanelEl = studio ? studio.querySelector('[data-sv-rail-panel="scene"]') : null;
        var cachedBoxesPanelEl = studio ? studio.querySelector('[data-sv-rail-panel="boxes"]') : null;
        var cachedGrid2dEl = root.querySelector('[data-sv-bundle-2d-grid]');
        var cachedDualEl = root.querySelector('[data-sv-bundle-dual-discount]');
        var lastStripHtml = '';
        var rtReady = rt && typeof rt.ensureCommerceReady === 'function' ? rt.ensureCommerceReady() : Promise.resolve(rt);
        var privHubCacheByMarket = Object.create(null);
        var privEvalState = { sig: '', companion: null, failOpen: false };
        var privBarEl = root.querySelector('[data-sv-bundle-priv-bar]');
        if (!privBarEl) {
          privBarEl = document.createElement('div');
          privBarEl.className = 'sv-bundle-priv-bar';
          privBarEl.setAttribute('data-sv-bundle-priv-bar', 'true');
          if (cachedDualEl && cachedDualEl.parentNode) {
            cachedDualEl.parentNode.insertBefore(privBarEl, cachedDualEl.nextSibling);
          } else if (cachedQuoteStripEl && cachedQuoteStripEl.parentNode) {
            cachedQuoteStripEl.parentNode.insertBefore(privBarEl, cachedQuoteStripEl.nextSibling);
          }
        }

        function privHrefForMarket(mkt) {
          return (mkt === 'en-gb' || mkt === 'en-ca') ? ('/' + mkt + '/pages/privilege') : '/pages/privilege';
        }

        var slotSignature = '';
        var pendingCompanion = null;
        var slotFeedback = '';
        var slotMarket = '';

        function bundleShippingPrefs() {
          var markers = (s.getSlice('cartView') || {}).markers || {};
          return {
            regularMethod: markers.regAir ? 'air' : 'sea',
            mtoMethod: markers.mtoAir ? 'air' : 'sea',
            mergeAllByAir: !!markers.mergeAllByAir,
            combineNonAir: !!markers.combine
          };
        }

        function renderAtelierCompanion(rta, summary, st, hub, claim) {
          var paidCount = Number(summary.count || 0);
          document.querySelectorAll('[data-sv-atelier-tier]').forEach(function (tier) {
            var reached = paidCount >= Number(tier.dataset.svAtelierTier);
            if (tier.hasAttribute('data-sv-reached') !== reached) tier.toggleAttribute('data-sv-reached', reached);
          });
          var progress = root.querySelector('[data-sv-atelier-companion-progress]');
          var market = rta.resolveMarketContext(st.market);
          var goal = s.formatMoney(0, st.market) + ' · ' + Math.min(paidCount, 3) + '/3';
          if (progress && progress.textContent !== goal) {
            progress.textContent = goal;
            progress.setAttribute('aria-label', (market.workerMarket === 'ca' ? 'Studio Companion Perk' : 'Companion') + ' · ' + goal);
          }
          if (slotMarket !== st.market) {
            slotMarket = st.market;
            slotFeedback = '';
          }
          var pane = document.querySelector('[data-sv-atelier-companion]');
          if (!pane) return;
          var currentTab = pane.parentElement.dataset.svAtelierTab;
          var privilegeOpen = currentTab === 'privilege';
          var tierCode = String(hub?.entitlement?.tier_code || '');
          var identified = !!claim || ['FREE_MEMBER', 'S2', 'S3'].includes(tierCode) || hub?.entitlement?.identified === true;
          pane.hidden = !privilegeOpen && currentTab !== 'box';
          if (pane.hidden) return;
          var mctx = market;
          var isCa = mctx.workerMarket === 'ca';
          var label = isCa ? 'Studio Companion Perk' : 'S1 Companion';
          var money = s.formatMoney(0, st.market);
          var prefs = bundleShippingPrefs();
          var paidSlots = summary.slots || [];
          var samples = (hub?.samples || []).filter(function (sample) {
            return sample && sample.sample_id && sample.active !== 0 && sample.active !== false &&
              (!isCa || (sample.is_food === false && sample.ca_month1_food_lock === false));
          });
          var signature = JSON.stringify([currentTab, st.market, paidSlots.map(function (slot) { return [slot.sku_id, slot.title, slot.qty]; }), paidCount, prefs, claim?.sample_id, identified,
            hub?.pending, samples.map(function (sample) { return [sample.sample_id, sample.title, sample.requiredMethod, sample.effective_shipping_class]; }), slotFeedback, pendingCompanion]);
          if (signature === slotSignature && pane.childElementCount) return;
          slotSignature = signature;
          pane.replaceChildren();
          pane.dataset.svSlot = '7';
          if (!privilegeOpen) {
            var list = document.createElement('ol');
            list.className = 'sv-atelier-box-list';
            list.setAttribute('aria-label', 'Paid slots');
            for (var i = 0; i < 6; i++) {
              var row = list.appendChild(document.createElement('li'));
              var number = row.appendChild(document.createElement('span'));
              number.textContent = String(i + 1).padStart(2, '0');
              var slot = paidSlots[i];
              if (slot) {
                row.append(slot.title || slot.sku_id);
              } else {
                var link = row.appendChild(document.createElement('button'));
                link.type = 'button';
                link.dataset.svAtelierEmptySlot = '';
                link.setAttribute('aria-label', 'Open Catalog for slot ' + number.textContent);
                link.textContent = 'Empty · Open Catalog';
              }
            }
            pane.append(list);
          }

          var header = document.createElement('strong');
          header.className = 'sv-atelier-slot-state';
          header.textContent = '07 · ' + label + ' · ' + money;
          var status = document.createElement('p');
          status.setAttribute('role', 'status');
          if (!privilegeOpen) {
            status.textContent = claim?.sample_id ? 'Companion selected' : hub?.pending ? 'Checking availability…' :
              paidCount < 3 ? (3 - paidCount) + ' more paid pieces to qualify' :
              identified && samples.length ? 'Choose a companion in Privilege' : 'Batch Calibration';
            pane.append(header, status);
            return;
          }
          var rules = document.createElement('p');
          rules.className = 'sv-atelier-perk-rules';
          rules.textContent = 'Option A · A qualifying box keeps its Routine Saving. Slot #7 counts toward neither paid savings nor Sea freight. Air-only companions require an Air shipment; choose a Sea-compatible companion for a Sea box.';
          pane.append(header, rules);
          status.setAttribute('role', 'status');
          status.textContent = slotFeedback || (hub?.pending ? 'Checking companion availability…' :
            samples.length ? 'Excluded from paid savings and Sea freight thresholds.' : 'Batch Calibration');
          pane.append(status);
          if (!samples.length) return;

          var choices = document.createElement('fieldset');
          choices.className = 'sv-atelier-perk-options';
          var legend = choices.appendChild(document.createElement('legend'));
          legend.textContent = 'Choose a companion';
          var firstCompatible = samples.find(function (sample) { return rta.isCompanionLaneCompatible(sample, prefs, paidSlots); });
          var preferred = samples.find(function (sample) { return sample.sample_id === claim?.sample_id; });
          var canKeep = preferred && rta.isCompanionLaneCompatible(preferred, prefs, paidSlots);
          var selectedId = canKeep ? preferred.sample_id : firstCompatible?.sample_id;
          samples.forEach(function (sample) {
            var row = choices.appendChild(document.createElement('label'));
            var radio = row.appendChild(document.createElement('input'));
            radio.type = 'radio';
            radio.name = 'sv-atelier-companion-choice';
            radio.value = sample.sample_id;
            radio.disabled = !rta.isCompanionLaneCompatible(sample, prefs, paidSlots);
            radio.checked = selectedId === sample.sample_id;
            row.append((sample.title || sample.sample_id) + (radio.disabled ? ' · Air DDP only' : ''));
          });
          if (!firstCompatible) status.textContent = 'Air-only companions cannot ship in this Sea box. No Sea-compatible alternative is available.';
          else if (preferred && !canKeep) status.textContent = 'Your previous companion requires Air. Choose a Sea-compatible alternative.';
          var button = document.createElement('button');
          button.type = 'button';
          button.className = 'sv-btn sv-btn--ghost';
          button.textContent = pendingCompanion ? 'Checking…' : 'Select · ' + money;
          button.disabled = !firstCompatible || !!pendingCompanion;
          button.addEventListener('click', function () {
            var id = choices.querySelector('input:checked')?.value;
            var sample = samples.find(function (entry) { return entry.sample_id === id; });
            if (!sample || pendingCompanion || s.getState().market !== st.market) return;
            if (!rta.isCompanionLaneCompatible(sample, bundleShippingPrefs(), getRepricedBoxSummary().slots || [])) {
              status.textContent = 'Choose a Sea-compatible alternative for this box.';
              return;
            }
            pendingCompanion = sample.sample_id;
            pane.setAttribute('aria-busy', 'true');
            button.disabled = true;
            var lane = sample.requiredMethod === 'air' || ['air_only', 'air_mto'].includes(sample.effective_shipping_class) ? 'air' : 'sea';
            rta.postPrivilegePreselect({
              market: mctx.workerMarket,
              sample_id: sample.sample_id,
              box_eligible_count: Number(getRepricedBoxSummary().count || 0),
              box_shipping_lane: lane,
              idempotency_key: 'svpriv_' + mctx.workerMarket + '_' + sample.sample_id + '_' + Date.now()
            }).then(function (res) {
              if (s.getState().market !== st.market) return;
              var accepted = res?.ok && res.data?.ok && rta.writePrivilegeS1Claim(mctx.routeMarket,
                Object.assign({}, res.data, {sample: Object.assign({}, sample, {price_minor: 0, isPrivilegeCompanion: true}), ext_json: sample.ext_json}));
              slotFeedback = accepted ? 'Companion selected for this box.' : 'Selection unavailable. Choose a compatible companion.';
            }).catch(function () {
              slotFeedback = 'Selection unavailable. Try again.';
            }).finally(function () {
              pendingCompanion = null;
              pane.removeAttribute('aria-busy');
              renderPrivilegeCompanionBar(getRepricedBoxSummary(), s.getState());
            });
          });
          pane.append(choices, button);
        }

        function renderPrivilegeCompanionBar(summary, st) {
          if (!privBarEl) return;
          var zeroMoney = s.formatMoney(0, st.market);
          var paidCount = Number(summary.count || 0);
          var discPct = Number(summary.discount_percent || 0);
          rtReady.then(function (activeRt) {
            var rta = activeRt || rt;
            var claim = rta && typeof rta.readPrivilegeS1Claim === 'function' ? rta.readPrivilegeS1Claim(st.market) : null;
            if (!rta || s.getState().market !== st.market) return;
            var hubEntry = privHubCacheByMarket[st.market] || null;
            renderAtelierCompanion(rta, summary, st, hubEntry, claim);

            if (privEvalState.failOpen) {
              privBarEl.hidden = true;
              return;
            }
            privBarEl.hidden = false;

            if (paidCount < 3) {
              var need = Math.max(1, 3 - paidCount);
              privBarEl.innerHTML = '' +
                '<div class="sv-bundle-priv-bar__meta">' +
                  '<span class="sv-bundle-priv-bar__badge">Option A</span>' +
                  '<span>Add ' + need + ' more paid piece(s) to unlock 5% <span translate="no" class="notranslate">Routine Saving</span> + <span translate="no" class="notranslate">Privilege</span> S1 (' + zeroMoney + ' Companion Slot).</span>' +
                '</div>' +
                '<a class="sv-bundle-priv-bar__link" href="' + privHrefForMarket(st.market) + '"><span>Explore <span translate="no" class="notranslate">Privilege</span></span></a>';
              return;
            }

            if (claim && claim.sample_id) {
              var titleEsc = String((claim.sample && claim.sample.title) || claim.sample_id).replace(/[<>&"]/g, '');
              var comp = privEvalState.companion;
              var badgeText = (comp && comp.permitted) ? 'Option A · Verified' : 'Option A · Synced';
              var msgText = (comp && comp.permitted)
                ? (discPct + '% <span translate="no" class="notranslate">Routine Saving</span> + S1 Companion (' + zeroMoney + ' · ' + titleEsc + ') · Excluded from paid tier count')
                : (comp && comp.ok === false && comp.code === 'COMPANION_LANE_INCOMPATIBLE'
                  ? (discPct + '% <span translate="no" class="notranslate">Routine Saving</span> active · S1 Companion (' + titleEsc + ') requires Air DDP lane in Cart 4B')
                  : (discPct + '% <span translate="no" class="notranslate">Routine Saving</span> + S1 Companion (' + zeroMoney + ' · ' + titleEsc + ') ready'));
              privBarEl.innerHTML = '' +
                '<div class="sv-bundle-priv-bar__meta">' +
                  '<span class="sv-bundle-priv-bar__badge">' + badgeText + '</span>' +
                  '<span>' + msgText + '</span>' +
                '</div>' +
                '<a class="sv-bundle-priv-bar__link" href="' + privHrefForMarket(st.market) + '">Manage S1 Slot</a>';
              return;
            }

            if (hubEntry && hubEntry.failOpen) {
              privBarEl.hidden = true;
              return;
            }

            var hasSamples = !!(hubEntry && Array.isArray(hubEntry.samples) && hubEntry.samples.length > 0);
            privBarEl.innerHTML = hasSamples
              ? ('<div class="sv-bundle-priv-bar__meta"><span class="sv-bundle-priv-bar__badge">Option A Ready</span><span>' + discPct + '% <span translate="no" class="notranslate">Routine Saving</span> unlocked · Select 1 ' + zeroMoney + ' S1 Companion Slot alongside your box.</span></div><a class="sv-bundle-priv-bar__link" href="' + privHrefForMarket(st.market) + '">Select S1 (' + zeroMoney + ')</a>')
              : ('<div class="sv-bundle-priv-bar__meta"><span class="sv-bundle-priv-bar__badge">Option A</span><span><span translate="no" class="notranslate">Routine Saving</span> Active (' + discPct + '%) · Companion Lot Calibrating (excluded from paid tier count).</span></div><a class="sv-bundle-priv-bar__link" href="' + privHrefForMarket(st.market) + '"><span>View <span translate="no" class="notranslate">Privilege</span></span></a>');
          });
        }

        function syncPrivilegeOptionA(summary, st) {
          rtReady.then(function (activeRt) {
            var rta = activeRt || rt;
            if (!rta) return;
            if (!privHubCacheByMarket[st.market] && typeof rta.fetchPrivilegeHub === 'function') {
              privHubCacheByMarket[st.market] = { pending: true, samples: [], failOpen: false };
              rta.fetchPrivilegeHub(st.market, { boxCount: Math.min(6, Number(summary.count || 0)) }).then(function (res) {
                if (res && res.ok && res.data && res.data.ok) {
                  privHubCacheByMarket[st.market] = {
                    pending: false,
                    entitlement: res.data.entitlement,
                    samples: Array.isArray(res.data.samples) ? res.data.samples : res.data.mechanisms?.s1_companion?.samples || [],
                    failOpen: false
                  };
                } else {
                  privHubCacheByMarket[st.market] = { pending: false, samples: [], failOpen: true };
                }
                renderPrivilegeCompanionBar(getRepricedBoxSummary(), s.getState());
              }).catch(function () {
                privHubCacheByMarket[st.market] = { pending: false, samples: [], failOpen: true };
                renderPrivilegeCompanionBar(getRepricedBoxSummary(), s.getState());
              });
            }
            var claim = typeof rta.readPrivilegeS1Claim === 'function' ? rta.readPrivilegeS1Claim(st.market) : null;
            if (claim && summary.count >= 3 && typeof rta.evaluateBundleOptionA === 'function') {
              var paidIds = (summary.slots || []).map(function (it) { return it.sku_id || it.product_id; }).join(',');
              var shippingPreferences = bundleShippingPrefs();
              var evalSig = [st.market, paidIds, claim.sample_id, claim.selection_token, shippingPreferences].map(function (value) {
                return typeof value === 'object' ? JSON.stringify(value) : String(value || '');
              }).join('|');
              if (privEvalState.sig !== evalSig) {
                privEvalState.sig = evalSig;
                rta.evaluateBundleOptionA({
                  market: st.market,
                  items: summary.slots,
                  sample_id: claim.sample_id,
                  selection_token: claim.selection_token,
                  shippingPreferences: shippingPreferences,
                  member_assertion: claim.member_assertion
                }).then(function (res) {
                  if (privEvalState.sig !== evalSig || s.getState().market !== st.market) return;
                  if (res && res.ok && res.data) {
                    privEvalState.companion = res.data.companion || null;
                    privEvalState.failOpen = false;
                  } else {
                    privEvalState.companion = null;
                  }
                  renderPrivilegeCompanionBar(getRepricedBoxSummary(), s.getState());
                }).catch(function () {
                  if (privEvalState.sig === evalSig) privEvalState.companion = null;
                });
              }
            } else {
              privEvalState.sig = '';
              privEvalState.companion = null;
            }
            renderPrivilegeCompanionBar(summary, st);
          });
        }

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

        /* 2. Fetch live Bundle Worker via GET /ship/classes + GET /bundle/pool */
        var activePoolMarket = '';
        function loadLivePoolForMarket(targetMarket) {
          var m = String(targetMarket || s.getState().market || 'en-us');
          activePoolMarket = m;
          lastQuoteSig = '';
          var poolPromise = rt && typeof rt.fetchBundlePoolLive === 'function'
            ? rt.fetchBundlePoolLive(m, 4)
            : Promise.resolve({ ok: false, sourceMode: 'static_fallback_json', data: { items: FALLBACK_POOL_ITEMS } });
          poolPromise.then(function (res) {
            if (res && res.ok && res.data && Array.isArray(res.data.items) && res.data.items.length > 0) {
              catalogItems = res.data.items.filter(function (it) { return it && it.bundle_eligible !== false; });
              s.dispatchSlice('bundleView', { type: 'SET_CATALOG_SOURCE', source: res.sourceMode || 'live_bundle_worker' });
              renderAll();
            }
          });
        }
        loadLivePoolForMarket(s.getState().market);

        /* 3. Explicit GET /bundle/offer whenever box or market changes */
        var lastQuoteSig = '';
        function getRepricedBoxSummary() {
          var st = s.getState();
          var box = st.boxes.filter(function (b) { return b.box_id === st.active_box_id; })[0] || st.boxes[0];
          var sl = s.getSlice('bundleView') || {};
          if (rt && typeof rt.repriceBoxSlotsForMarket === 'function') {
            var repriced = rt.repriceBoxSlotsForMarket(box.slots, st.market, sl.quote, catalogItems);
            return Object.assign({}, repriced, { label: box.label || 'Box #1' });
          }
          return s.getBoxSummary();
        }

        function requestBundleQuote() {
          var st = s.getState();
          var summary = getRepricedBoxSummary();
          var box = st.boxes.filter(function (b) { return b.box_id === st.active_box_id; })[0] || st.boxes[0];
          var firstCol = (box.slots[0] && rt && rt.enrichSlotWithLiveMeta ? rt.enrichSlotWithLiveMeta(box.slots[0]).collection_id : '') || '';
          var sig = st.market + ':' + box.box_id + ':' + box.slots.map(function (x) { return x.sku_id; }).join(',') + ':' + firstCol;
          if (sig === lastQuoteSig) return;
          lastQuoteSig = sig;

          var payload = {
            market: st.market,
            box_id: box.box_id,
            collection: firstCol,
            count: summary.count,
            items: summary.slots || box.slots
          };
          var qPromise = rt && typeof rt.fetchBundleOfferLive === 'function'
            ? rt.fetchBundleOfferLive(payload)
            : Promise.resolve({ ok: false, data: null });

          qPromise.then(function (res) {
            if (res && res.ok && res.data) {
              s.dispatchSlice('bundleView', { type: 'SET_QUOTE', quote: res.data });
            } else {
              s.dispatchSlice('bundleView', { type: 'SET_QUOTE', quote: null });
            }
            renderQuoteStrip();
            renderStageOverlay();
          });
        }

        function setQuoteStripMarkup(strip, summary, workerPct, tierCode) {
          if (!strip) return;
          var pct = Number(workerPct || 0);
          var labelEsc = String(summary.label || 'Box #1').replace(/[<>&"]/g, '');
          var totalEsc = String(summary.formatted_total || '$0.00').replace(/[<>&"]/g, '');
          var codeBit = tierCode ? (' (' + String(tierCode).replace(/[<>&"]/g, '') + ')') : '';
          var nextHtml = 'Active ' + labelEsc + ': ' + summary.count + '/' + summary.max_slots +
            ' pieces · ' + (pct > 0
              ? (pct + '% <span translate="no" class="notranslate">Routine Saving</span>' + codeBit + ' unlocked')
              : 'Drop 3 to 6 curated essentials into the 3D tray (<span translate="no" class="notranslate">Routine Saving</span> 5%–10%)') +
            ' · Est. ' + totalEsc;
          if (nextHtml !== lastStripHtml) {
            lastStripHtml = nextHtml;
            strip.innerHTML = nextHtml;
          }
        }

        function isCaMarketState(st) {
          var pathIsCa = /^\/en-ca(\/|$)/i.test((global.location && global.location.pathname) || '');
          return !!(pathIsCa || (st && st.market === 'en-ca' && st.ca_month1_gate));
        }

        function renderStageOverlay() {
          if (!studio) return;
          var stageEl = cachedStageEl || studio.querySelector('[data-sv-stage="3d-primary"]');
          if (!stageEl) return;
          var st = s.getState();
          var summary = getRepricedBoxSummary();
          var isCa = isCaMarketState(st);
          stageEl.setAttribute('data-sv-bundle-market', isCa ? 'ca-tabletop' : 'global');
          var stageBg = stageEl.querySelector('[data-sv-bundle-stage-backdrop]');
          if (!stageBg) {
            stageBg = document.createElement('img');
            stageBg.className = 'sv-bundle-stage-backdrop sv-real-photo';
            stageBg.setAttribute('data-sv-bundle-stage-backdrop', 'true');
            stageBg.alt = isCa ? 'Pure Bar and Tabletop Hardware Showcase' : 'Morning Coffee Bar Bundle Showcase';
            stageBg.setAttribute('aria-hidden', 'true');
            stageEl.insertBefore(stageBg, stageEl.firstChild);
          }
          var stageSrc = isCa
            ? 'https://img.myshopline.com/image/store/1781249818214/01-main-17.jpg?w=2048&h=2048'
            : 'https://img.myshopline.com/image/store/1781249818214/img-mvz16ae6-c255ea73.png?w=2048&h=2048';
          var stageFb = cdnAsset(isCa ? 'sv-copy/samples/pool4-tabletop-4000k.webp' : 'sv-copy/samples/home-hero-4000k.webp');
          stageBg.classList.toggle('sv-bundle-stage-backdrop--ca', !!isCa);
          var boundKey = stageSrc + '|' + (isCa ? 'ca' : 'gl');
          if (stageBg.getAttribute('data-sv-4k-bound-src') !== boundKey) {
            stageBg.setAttribute('data-sv-4k-bound-src', boundKey);
            stageBg.loading = 'eager';
            stageBg.decoding = 'async';
            if (rt && typeof rt.apply4kResponsiveImage === 'function') {
              rt.apply4kResponsiveImage(stageBg, stageSrc, { role: 'stage-focus', isLcp: true, fallbackSrc: stageFb });
            } else {
              stageBg.src = stageFb;
            }
          }
          var overlay = stageEl.querySelector('[data-sv-bundle-stage-overlay]');
          if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'sv-bundle-stage-overlay';
            overlay.setAttribute('data-sv-bundle-stage-overlay', 'true');
            stageEl.appendChild(overlay);
          }
          var thumbSrc = isCa
            ? 'https://img.myshopline.com/image/store/1781249818214/01-main-17.jpg?w=640'
            : 'https://img.myshopline.com/image/store/1781249818214/img-mvz16ae6-c255ea73.png?w=640';
          var thumbFb = cdnAsset(isCa ? 'sv-copy/samples/pool4-tabletop-4000k.webp' : 'sv-copy/samples/home-hero-4000k.webp');
          var mktLabel = isCa
            ? ('CA · CAD · ' + catalogItems.length + ' Non-Food Pieces')
            : ((st.market === 'en-gb' ? 'UK · GBP · ' : 'US · USD · ') + catalogItems.length + ' Live Essentials');
          var labelEsc = String(summary.label || 'Box #1').replace(/[<>&"]/g, '');
          var titleHtml = summary.count >= 3
            ? (summary.count + '/6 in ' + labelEsc + ' · ' + summary.discount_percent + '% <span translate="no" class="notranslate">Routine Saving</span> · Est. ' + summary.formatted_total)
            : ('Curated Routine Tray · ' + summary.count + '/6 pieces · Est. ' + summary.formatted_total);
          var subHtml = summary.count >= 3
            ? ('Savings: ' + summary.formatted_saving + ' · Consolidated Dongguan DDP')
            : 'Add 3–6 essentials from Quick Rail to unlock 5% / 8% / 10% <span translate="no" class="notranslate">Routine Saving</span>';
          if (!overlay.querySelector('.sv-bundle-stage-overlay__copy')) {
            overlay.innerHTML = '' +
              '<div class="sv-bundle-stage-overlay__left">' +
                '<img class="sv-bundle-stage-overlay__thumb" src="' + thumbSrc + '" alt="" aria-hidden="true">' +
                '<div class="sv-bundle-stage-overlay__copy">' +
                  '<span class="sv-bundle-stage-overlay__eyebrow"></span>' +
                  '<strong class="sv-bundle-stage-overlay__title"></strong>' +
                  '<span class="sv-bundle-stage-overlay__sub"></span>' +
                '</div>' +
              '</div>' +
              '<button type="button" class="sv-bundle-stage-overlay__btn" data-sv-stage-open-asc>Open 3D Box Studio</button>';
            var openBtnInit = overlay.querySelector('[data-sv-stage-open-asc]');
            if (openBtnInit) {
              openBtnInit.addEventListener('click', function () {
                var trg = document.querySelector('[data-sv-bundle-open-studio], [data-sv-ascend-trigger]');
                if (trg) trg.click();
              });
            }
          }
          var eyEl = overlay.querySelector('.sv-bundle-stage-overlay__eyebrow');
          var tiEl = overlay.querySelector('.sv-bundle-stage-overlay__title');
          var suEl = overlay.querySelector('.sv-bundle-stage-overlay__sub');
          if (eyEl && eyEl.textContent !== mktLabel) eyEl.textContent = mktLabel;
          if (tiEl && tiEl.innerHTML !== titleHtml) tiEl.innerHTML = titleHtml;
          if (suEl && suEl.innerHTML !== subHtml) suEl.innerHTML = subHtml;
          var thumbImg = overlay.querySelector('.sv-bundle-stage-overlay__thumb');
          if (thumbImg && thumbImg.getAttribute('data-sv-4k-bound-thumb') !== boundKey) {
            thumbImg.setAttribute('data-sv-4k-bound-thumb', boundKey);
            thumbImg.decoding = 'sync';
            if (rt && typeof rt.apply4kResponsiveImage === 'function') {
              rt.apply4kResponsiveImage(thumbImg, thumbSrc, { slot: 'rail-thumb', fallbackSrc: thumbFb });
            } else {
              thumbImg.src = thumbSrc;
            }
          }
          syncStudioSlotChips(summary.slots || []);
          syncTotalCartBadge(st);
        }
        updateStageOverlay = renderStageOverlay;

        function renderQuoteStrip() {
          var strip = cachedQuoteStripEl || root.querySelector('[data-sv-bundle-quote-strip]');
          var summary = getRepricedBoxSummary();
          var sl = s.getSlice('bundleView') || {};
          var workerPct = Number(summary.discount_percent || 0);
          var code = (sl.quote && sl.quote.code) || summary.code || '';
          if (strip) setQuoteStripMarkup(strip, summary, workerPct, code);
          if (rt && typeof rt.syncBoxTotalDisplays === 'function') {
            rt.syncBoxTotalDisplays(summary);
          }
          syncPrivilegeOptionA(summary, s.getState());
          renderStageOverlay();
        }

        var catalogSliceToken = 0;
        var grid2dSliceToken = 0;

        function buildCatalogRowNode(it, st, inBoxSet) {
          var row = document.createElement('div');
          row.className = 'sv-bundle-catalog-row';
          row.setAttribute('data-sv-catalog-sku', it.sku_id);

          var top = document.createElement('div');
          top.className = 'sv-bundle-catalog-row__top';
          top.appendChild(makeFulfillmentBadge(it.fulfillment_type, it));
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
          price.setAttribute('data-sv-zone', 'z1');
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
          return row;
        }

        function ensureCatalogShell(panel, isCa) {
          var headerKey = isCa ? 'ca' : 'gl';
          if (panel.getAttribute('data-sv-catalog-shell-key') === headerKey && panel.querySelector('[data-sv-bundle-catalog-list]')) {
            return panel;
          }
          panel.setAttribute('data-sv-catalog-shell-key', headerKey);
          var frag = document.createDocumentFragment();
          if (isCa) {
            var caDiv = document.createElement('div');
            caDiv.className = 'sv-bundle-ca-banner';
            caDiv.setAttribute('data-sv-ca-lock-banner', 'true');
            caDiv.textContent = 'Canada Month-1 Selection: Compact Bar Tools & 7-Day Custom Studio are open now. Pantry & beverage pools unlock once CFIA food onboarding completes.';
            frag.appendChild(caDiv);
          }

          var bar = document.createElement('div');
          bar.className = 'sv-bundle-pool-bar';
          bar.setAttribute('data-sv-pool-bar', 'true');
          ['all', '1', '2', '3', '4', '5'].forEach(function (p) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'sv-pool-chip sv-tactile-target';
            btn.setAttribute('data-sv-pool-filter', p);
            btn.textContent = POOL_NAMES[p];
            if (isCa && (p === '1' || p === '2' || p === '3')) {
              btn.disabled = true;
              btn.title = 'Unlocks after CFIA food onboarding';
            } else {
              btn.addEventListener('click', function () {
                if (rt) rt.triggerTactile(btn, 'tap');
                Array.prototype.forEach.call(bar.querySelectorAll('[data-sv-pool-filter]'), function (b2) {
                  b2.setAttribute('aria-pressed', b2 === btn ? 'true' : 'false');
                });
                s.dispatchSlice('bundleView', { type: 'SET_POOL', pool: p });
                if (global.requestAnimationFrame) global.requestAnimationFrame(renderCatalogPanel);
                else renderCatalogPanel();
              });
            }
            bar.appendChild(btn);
          });
          frag.appendChild(bar);

          if (!isCa) {
            var dietBar = document.createElement('div');
            dietBar.className = 'sv-bundle-pool-bar';
            dietBar.setAttribute('data-sv-dietary-bar', 'true');
            DIETARY_TAGS.forEach(function (tag) {
              var dBtn = document.createElement('button');
              dBtn.type = 'button';
              dBtn.className = 'sv-pool-chip sv-tactile-target';
              dBtn.setAttribute('data-sv-dietary-filter', tag);
              dBtn.textContent = tag;
              dBtn.addEventListener('click', function () {
                if (rt) rt.triggerTactile(dBtn, 'tap');
                s.dispatchSlice('bundleView', { type: 'SET_DIETARY', tag: tag });
                if (global.requestAnimationFrame) global.requestAnimationFrame(renderCatalogPanel);
                else renderCatalogPanel();
              });
              dietBar.appendChild(dBtn);
            });
            frag.appendChild(dietBar);
          }

          var listWrap = document.createElement('div');
          listWrap.className = 'sv-bundle-catalog-list';
          listWrap.setAttribute('data-sv-bundle-catalog-list', 'true');
          frag.appendChild(listWrap);
          panel.replaceChildren(frag);
          return panel;
        }

        function renderCatalogPanel() {
          if (!studio) return;
          var panel = cachedCatalogPanelEl || studio.querySelector('[data-sv-rail-panel="catalog"]');
          if (!panel) return;
          var st = s.getState();
          var sl = s.getSlice('bundleView') || { activePool: 'all', activeDietary: '' };
          var isCa = isCaMarketState(st);
          var activeBox = st.boxes.filter(function (b) { return b.box_id === st.active_box_id; })[0] || st.boxes[0];
          var inBoxSet = Object.create(null);
          activeBox.slots.forEach(function (it) { inBoxSet[it.sku_id] = true; });

          ensureCatalogShell(panel, isCa);
          Array.prototype.forEach.call(panel.querySelectorAll('[data-sv-pool-filter]'), function (btn) {
            btn.setAttribute('aria-pressed', btn.getAttribute('data-sv-pool-filter') === sl.activePool ? 'true' : 'false');
          });
          Array.prototype.forEach.call(panel.querySelectorAll('[data-sv-dietary-filter]'), function (btn) {
            btn.setAttribute('aria-pressed', btn.getAttribute('data-sv-dietary-filter') === sl.activeDietary ? 'true' : 'false');
          });

          var listWrap = panel.querySelector('[data-sv-bundle-catalog-list]');
          if (!listWrap) return;

          var DIET_LABEL_TO_SLUG = {
            'Nut-Free': 'nut_free',
            'Caffeine-Free': 'caffeine_free',
            '0g Added Sugar': 'zero_added_sugar',
            '100% Plant-Based': 'plant_based'
          };
          var filtered = catalogItems.filter(function (it) {
            if (isCa) {
              if (rt && typeof rt.isCaMonth1Allowed === 'function') {
                if (!rt.isCaMonth1Allowed(it)) return false;
              } else if (it.ca_month1_food_lock === true || !s.isPoolAllowed(it.pool_number, st.market)) {
                return false;
              }
            } else if (!s.isPoolAllowed(it.pool_number, st.market)) {
              return false;
            }
            if (sl.activePool !== 'all' && String(it.pool_number) !== sl.activePool) return false;
            if (!isCa && sl.activeDietary) {
              var wantSlug = DIET_LABEL_TO_SLUG[sl.activeDietary] || sl.activeDietary;
              var tags = Array.isArray(it.dietary_tags) && it.dietary_tags.length ? it.dietary_tags : (Array.isArray(it.dietary) ? it.dietary : []);
              if (tags.indexOf(sl.activeDietary) === -1 && tags.indexOf(wantSlug) === -1) return false;
            }
            return true;
          });

          var token = ++catalogSliceToken;
          var FIRST_CHUNK = 4;
          var CHUNK_SIZE = 5;
          var headFrag = document.createDocumentFragment();
          for (var i = 0; i < Math.min(FIRST_CHUNK, filtered.length); i++) {
            headFrag.appendChild(buildCatalogRowNode(filtered[i], st, inBoxSet));
          }
          listWrap.replaceChildren(headFrag);

          if (filtered.length > FIRST_CHUNK) {
            var cursor = FIRST_CHUNK;
            var sched = global.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); };
            function appendNextChunk() {
              if (token !== catalogSliceToken) return;
              var frag = document.createDocumentFragment();
              var end = Math.min(filtered.length, cursor + CHUNK_SIZE);
              for (var j = cursor; j < end; j++) {
                frag.appendChild(buildCatalogRowNode(filtered[j], st, inBoxSet));
              }
              listWrap.appendChild(frag);
              cursor = end;
              if (cursor < filtered.length) sched(appendNextChunk);
            }
            sched(appendNextChunk);
          }
        }

        function renderSceneImportPanel() {
          if (!studio) return;
          var panel = cachedScenePanelEl || studio.querySelector('[data-sv-rail-panel="scene"]');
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
          var panel = cachedBoxesPanelEl || studio.querySelector('[data-sv-rail-panel="boxes"]');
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
          batchLink.href = '/pages/lab-reports';
          batchLink.textContent = 'Inspect Public Batch Archive';
          wrap.appendChild(batchLink);

          left.appendChild(wrap);
        }

        function build2dCardNode(it, st, inBoxSet) {
          var card = document.createElement('article');
          card.className = 'sv-bundle-2d-card';
          card.appendChild(makeFulfillmentBadge(it.fulfillment_type, it));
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
        }

        function render2DParallelGrid() {
          var grid = cachedGrid2dEl || root.querySelector('[data-sv-bundle-2d-grid]');
          if (!grid) return;
          var st = s.getState();
          var activeBox = st.boxes.filter(function (b) { return b.box_id === st.active_box_id; })[0] || st.boxes[0];
          var inBoxSet = Object.create(null);
          activeBox.slots.forEach(function (it) { inBoxSet[it.sku_id] = true; });

          var isCa = isCaMarketState(st);
          var list = catalogItems.filter(function (it) {
            if (isCa) {
              if (rt && typeof rt.isCaMonth1Allowed === 'function') {
                if (!rt.isCaMonth1Allowed(it)) return false;
              } else if (it.ca_month1_food_lock === true || !s.isPoolAllowed(it.pool_number, st.market)) {
                return false;
              }
            }
            return s.isPoolAllowed(it.pool_number, st.market);
          });
          var token = ++grid2dSliceToken;
          var FIRST_CHUNK = 3;
          var CHUNK_SIZE = 3;
          var headFrag = document.createDocumentFragment();
          for (var i = 0; i < Math.min(FIRST_CHUNK, list.length); i++) {
            headFrag.appendChild(build2dCardNode(list[i], st, inBoxSet));
          }
          grid.replaceChildren(headFrag);
          if (list.length > FIRST_CHUNK) {
            var cursor = FIRST_CHUNK;
            var sched = global.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); };
            function appendNext2dChunk() {
              if (token !== grid2dSliceToken) return;
              var frag = document.createDocumentFragment();
              var end = Math.min(list.length, cursor + CHUNK_SIZE);
              for (var j = cursor; j < end; j++) {
                frag.appendChild(build2dCardNode(list[j], st, inBoxSet));
              }
              grid.appendChild(frag);
              cursor = end;
              if (cursor < list.length) sched(appendNext2dChunk);
            }
            sched(appendNext2dChunk);
          }
        }

        var deferredCatalogTimer = 0;
        var deferredPanelsTimer = 0;
        var deferredBoxesTimer = 0;
        var deferredAuxTimer = 0;
        function renderAll() {
          renderQuoteStrip();
          if (deferredCatalogTimer) clearTimeout(deferredCatalogTimer);
          deferredCatalogTimer = setTimeout(function () {
            deferredCatalogTimer = 0;
            renderCatalogPanel();
            render2DParallelGrid();
          }, 24);
          if (deferredPanelsTimer) clearTimeout(deferredPanelsTimer);
          deferredPanelsTimer = setTimeout(function () {
            deferredPanelsTimer = 0;
            renderSceneImportPanel();
          }, 64);
          if (deferredBoxesTimer) clearTimeout(deferredBoxesTimer);
          deferredBoxesTimer = setTimeout(function () {
            deferredBoxesTimer = 0;
            renderBoxesPanel();
          }, 104);
          if (deferredAuxTimer) clearTimeout(deferredAuxTimer);
          deferredAuxTimer = setTimeout(function () {
            deferredAuxTimer = 0;
            requestBundleQuote();
          }, 148);
        }

        function getActiveSlots() {
          var ab = typeof s.getActiveBox === 'function' ? s.getActiveBox() : null;
          if (ab && Array.isArray(ab.slots)) return ab.slots;
          var st = s.getState();
          return (st && st.boxes && st.boxes[0] && st.boxes[0].slots) || [];
        }

        function updateDualDiscountNote() {
          var bRoot = document.querySelector('[data-sv-template="bundle-studio-v2"]');
          if (!bRoot || !rt || typeof rt.evaluateDualDiscount !== 'function') return;
          var dualEl = cachedDualEl || bRoot.querySelector('[data-sv-bundle-dual-discount]');
          if (!dualEl) return;
          var dd = rt.evaluateDualDiscount(getActiveSlots());
          dualEl.hidden = !dd.hasAirOnlyDecoupling;
          if (dd.hasAirOnlyDecoupling) {
            dualEl.textContent = 'Dual-Discount Rule (' + dd.productEligibleCount + ' pcs toward 5–10% Box savings · ' + dd.freightEligibleCount + ' sea-eligible pcs toward Sea Consolidated Credit): ' + dd.decouplingNotice;
          }
        }

        global.addEventListener('sv:atelier:tab', function () {
          renderPrivilegeCompanionBar(getRepricedBoxSummary(), s.getState());
        });
        global.addEventListener('sv:privilege:claim-changed', function () {
          privEvalState.sig = '';
          renderQuoteStrip();
        });
        global.addEventListener('sv:eco:change', function (e) {
          var nextM = e && e.detail && e.detail.state ? e.detail.state.market : '';
          if (nextM && nextM !== activePoolMarket) loadLivePoolForMarket(nextM);
        });
        var ambientSyncTimer = 0;
        global.addEventListener('sv:eco:change', function () {
          var src = global.SVModelSpaceSource;
          if (!src || typeof src.syncAmbient !== 'function') return;
          if (ambientSyncTimer) clearTimeout(ambientSyncTimer);
          ambientSyncTimer = setTimeout(function () { ambientSyncTimer = 0; src.syncAmbient({ animateDrop: true }); }, 60);
        });
        renderQuoteStrip();
        renderCatalogPanel();
        updateDualDiscountNote();
        var lastRemovedItem = null;
        var lastRemovedTimer = 0;
        var flippedBays = Object.create(null);

        function escHtml(v) {
          return String(v || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        }

        function syncBundleViewChips() {
          var pref = '';
          try { pref = localStorage.getItem('sv_view_pref_v2') || ''; } catch (_) {}
          var vm = document.documentElement.getAttribute('data-sv-view-mode');
          var is2d = vm === '2d' || (vm !== '3d' && pref === '2d-minimal');
          Array.prototype.forEach.call(root.querySelectorAll('[data-sv-bundle-view-bar] [data-sv-view-switch]'), function (btn) {
            var want3d = btn.getAttribute('data-sv-view-switch') === '3d';
            var active = want3d === !is2d;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
        }

        function render25dWorkbench() {
          var wb = root.querySelector('[data-sv-bundle-25d-workbench]');
          if (!wb) return;
          var st = s.getState();
          var activeBox = (typeof s.getActiveBox === 'function' ? s.getActiveBox() : null) || st.boxes[0] || { slots: [] };
          var slots = Array.isArray(activeBox.slots) ? activeBox.slots : [];
          var cardsHtml = [];
          for (var b = 0; b < 6; b++) {
            var it = slots[b] || null;
            if (!it) {
              cardsHtml.push(
                '<article class="sv-wb25-slot sv-wb25-slot--empty" data-sv-wb25-slot="' + b + '">'
                + '<div class="sv-wb25-slot-inner">'
                + '  <div class="sv-wb25-face sv-wb25-face--front">'
                + '    <div class="sv-wb25-slot-top"><span>SLOT 0' + (b + 1) + '</span><span>EMPTY RECESS</span></div>'
                + '    <p class="sv-muted" style="margin:0;font-size:12.5px;">Recessed tray bay ready — add a pantry staple, bar tool, or 7-day engraved piece below.</p>'
                + '    <div class="sv-wb25-slot-actions"><button type="button" class="sv-wb25-btn" data-sv-wb25-focus-catalog>Pick Item</button></div>'
                + '  </div>'
                + '</div>'
                + '</article>'
              );
              continue;
            }
            var pid = String(it.sku_id || it.product_id || '');
            var flipped = !!flippedBays[b + ':' + pid];
            var img = (rt && typeof rt.resolveItemImage === 'function' ? rt.resolveItemImage(it) : '') || it.image || cdnAsset('sv-copy/samples/pool5-monogram-4000k.webp');
            var engr = String(it.engraving_text || '').trim();
            var fin = String(it.finish || '').trim();
            var telemetry = (engr || fin) ? [engr, fin].filter(Boolean).join(' · ') : '';
            var priceStr = s.formatMoney(Number(it.price_minor || 0), st.market);
            var batch = it.lab_batch_id || 'CNAS-2026-SV0' + (b + 1);
            var backNote = it.fulfillment_type === 'mto_express'
              ? '7-Day Dongguan Studio Over-Label · Laser check + DDP consolidated parcel.'
              : 'English Nutrition & Allergen Over-Label verified in Dongguan facility.';
            cardsHtml.push(
              '<article class="sv-wb25-slot sv-wb25-slot--filled" data-sv-wb25-slot="' + b + '" data-flipped="' + (flipped ? 'true' : 'false') + '">'
              + '<div class="sv-wb25-slot-inner">'
              + '  <div class="sv-wb25-face sv-wb25-face--front">'
              + '    <div class="sv-wb25-slot-top"><span>SLOT 0' + (b + 1) + '</span><strong>' + escHtml(priceStr) + '</strong></div>'
              + '    <div class="sv-wb25-slot-media">'
              + '      <img src="' + escHtml(img) + '" alt="' + escHtml(it.title || 'Bundle piece') + '" width="56" height="56" decoding="async">'
              + '      <div style="min-width:0;">'
              + '        <h3 class="sv-wb25-slot-title">' + escHtml(it.title || 'Space Vanta Essential') + '</h3>'
              + (telemetry ? '<span class="sv-wb25-slot-telemetry" data-sv-wb25-telemetry>' + escHtml(telemetry) + '</span>' : '')
              + '      </div>'
              + '    </div>'
              + '    <div class="sv-wb25-slot-actions">'
              + '      <button type="button" class="sv-wb25-btn" data-sv-wb25-flip="' + b + '">Flip 1:1</button>'
              + '      <button type="button" class="sv-wb25-btn" data-sv-wb25-remove="' + b + '">Remove</button>'
              + '    </div>'
              + '  </div>'
              + '  <div class="sv-wb25-face sv-wb25-face--back">'
              + '    <div class="sv-wb25-slot-top"><span>OVER-LABEL · ' + escHtml(batch) + '</span><span>1:1 BACK</span></div>'
              + '    <p style="margin:0;font-size:12px;line-height:1.45;">' + escHtml(backNote) + (telemetry ? (' Spec: ' + escHtml(telemetry) + '.') : '') + '</p>'
              + '    <div class="sv-wb25-slot-actions"><button type="button" class="sv-wb25-btn" data-sv-wb25-flip="' + b + '">Front View</button></div>'
              + '  </div>'
              + '</div>'
              + '</article>'
            );
          }
          wb.innerHTML = cardsHtml.join('');
        }

        var wbEl = root.querySelector('[data-sv-bundle-25d-workbench]');
        if (wbEl && !wbEl.getAttribute('data-sv-wb25-bound')) {
          wbEl.setAttribute('data-sv-wb25-bound', 'true');
          wbEl.addEventListener('click', function (ev) {
            var flipBtn = ev.target.closest('[data-sv-wb25-flip]');
            if (flipBtn) {
              var bIdx = Number(flipBtn.getAttribute('data-sv-wb25-flip'));
              var stNow = s.getState();
              var boxNow = (typeof s.getActiveBox === 'function' ? s.getActiveBox() : null) || stNow.boxes[0] || { slots: [] };
              var slotItem = boxNow.slots[bIdx];
              if (!slotItem) return;
              var fKey = bIdx + ':' + String(slotItem.sku_id || slotItem.product_id || '');
              flippedBays[fKey] = !flippedBays[fKey];
              render25dWorkbench();
              return;
            }
            var rmBtn = ev.target.closest('[data-sv-wb25-remove]');
            if (rmBtn) {
              var rIdx = Number(rmBtn.getAttribute('data-sv-wb25-remove'));
              var stR = s.getState();
              var boxR = (typeof s.getActiveBox === 'function' ? s.getActiveBox() : null) || stR.boxes[0] || { slots: [] };
              var targetItem = boxR.slots[rIdx];
              if (!targetItem) return;
              lastRemovedItem = Object.assign({}, targetItem);
              s.removeSlot(targetItem.sku_id || targetItem.product_id);
              var undoBar = root.querySelector('[data-sv-bundle-undo-bar]');
              var undoMsg = root.querySelector('[data-sv-bundle-undo-msg]');
              if (undoMsg) undoMsg.textContent = 'Removed "' + String(targetItem.title || 'item') + '" · restorable for 3s';
              if (undoBar) undoBar.hidden = false;
              if (lastRemovedTimer) clearTimeout(lastRemovedTimer);
              lastRemovedTimer = setTimeout(function () {
                if (undoBar) undoBar.hidden = true;
                lastRemovedItem = null;
              }, 3000);
              return;
            }
            if (ev.target.closest('[data-sv-wb25-focus-catalog]')) {
              var g = root.querySelector('[data-sv-bundle-2d-grid]');
              if (g) g.scrollIntoView({ behavior: 'auto', block: 'nearest' });
            }
          });
        }

        var undoActionBtn = root.querySelector('[data-sv-bundle-undo-btn]');
        if (undoActionBtn && !undoActionBtn.getAttribute('data-sv-bound')) {
          undoActionBtn.setAttribute('data-sv-bound', 'true');
          undoActionBtn.addEventListener('click', function () {
            if (!lastRemovedItem) return;
            var restored = Object.assign({}, lastRemovedItem);
            lastRemovedItem = null;
            if (lastRemovedTimer) clearTimeout(lastRemovedTimer);
            var undoBar = root.querySelector('[data-sv-bundle-undo-bar]');
            if (undoBar) undoBar.hidden = true;
            s.addSlot(restored);
          });
        }

        Array.prototype.forEach.call(root.querySelectorAll('[data-sv-bundle-view-bar] [data-sv-view-switch]'), function (btn) {
          if (btn.getAttribute('data-sv-bound') === 'true') return;
          btn.setAttribute('data-sv-bound', 'true');
          btn.addEventListener('click', function () {
            var targetMode = btn.getAttribute('data-sv-view-switch') === '3d' ? '3d' : '2d';
            try { localStorage.setItem('sv_view_pref_v2', targetMode === '3d' ? '3d-spatial' : '2d-minimal'); } catch (_) {}
            if (s.setViewMode) s.setViewMode(targetMode);
            syncBundleViewChips();
            if (targetMode === '3d') {
              var trg = root.querySelector('[data-sv-bundle-open-studio]');
              if (trg) trg.click();
            } else {
              if (global.SVModelSpaceSource && typeof global.SVModelSpaceSource.switchTo2D === 'function' && global.SVModelSpaceSource.getSpace().layer) {
                global.SVModelSpaceSource.switchTo2D('USER_2D');
              }
              render25dWorkbench();
              render2DParallelGrid();
              var wbWrap = root.querySelector('[data-sv-fallback-only]');
              if (wbWrap) { wbWrap.tabIndex = -1; wbWrap.focus(); }
            }
          });
        });

        global.__svRefreshBundle25d = render25dWorkbench;
        render25dWorkbench();
        syncBundleViewChips();
        render2DParallelGrid();

        if (typeof MutationObserver === 'function' && !root.__svBundleViewObs) {
          root.__svBundleViewObs = true;
          new MutationObserver(function () {
            syncBundleViewChips();
            render25dWorkbench();
            render2DParallelGrid();
          }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-sv-view-mode'] });
        }
        setTimeout(function () { enhanceLeftInspector(); }, 24);
        setTimeout(function () { renderSceneImportPanel(); renderBoxesPanel(); }, 52);
        setTimeout(function () { requestBundleQuote(); if (rt) rt.fetchShippingV2(); }, 84);
        setTimeout(function () {
          render25dWorkbench();
          render2DParallelGrid();
          d.loadR2Model({
            stageId: 'studio-bundle',
            allowHeadlessCanvasFallback: true
          });
        }, 140);
      },
      onStoreUpdate: function () {
        var root = document.querySelector('[data-sv-template="bundle-studio-v2"]');
        if (!root) return;
        var st = s.getState();
        var activeBox = st.boxes.filter(function (b) { return b.box_id === st.active_box_id; })[0] || st.boxes[0];
        var sl = s.getSlice('bundleView') || {};
        var repriced = (rt && typeof rt.repriceBoxSlotsForMarket === 'function')
          ? Object.assign({}, rt.repriceBoxSlotsForMarket(activeBox.slots, st.market, sl.quote), { label: activeBox.label || 'Box #1' })
          : s.getBoxSummary();
        if (rt && typeof rt.syncBoxTotalDisplays === 'function') {
          rt.syncBoxTotalDisplays(repriced);
        }
        Array.prototype.forEach.call(root.querySelectorAll('[data-sv-box-count]'), function (el) { el.textContent = repriced.count + '/6'; });
        Array.prototype.forEach.call(root.querySelectorAll('[data-sv-box-total]'), function (el) { el.textContent = repriced.formatted_total; });
        var wbSlotHost = root.querySelector('[data-sv-bundle-25d-workbench]');
        if (wbSlotHost && typeof global.__svRefreshBundle25d === 'function') global.__svRefreshBundle25d();
        var strip = root.querySelector('[data-sv-bundle-quote-strip]');
        if (strip) {
          var workerPct = Number(repriced.discount_percent || 0);
          var codeBit = repriced.code ? (' (' + String(repriced.code).replace(/[<>&"]/g, '') + ')') : '';
          var labelEsc = String(repriced.label || 'Box #1').replace(/[<>&"]/g, '');
          var totalEsc = String(repriced.formatted_total || '$0.00').replace(/[<>&"]/g, '');
          strip.innerHTML = 'Active ' + labelEsc + ': ' + repriced.count + '/' + repriced.max_slots +
            ' pieces · ' + (workerPct > 0
              ? (workerPct + '% <span translate="no" class="notranslate">Routine Saving</span>' + codeBit + ' unlocked')
              : 'Drop 3 to 6 curated essentials into the 3D tray (<span translate="no" class="notranslate">Routine Saving</span> 5%–10%)') +
            ' · Est. ' + totalEsc;
        }
        if (typeof updateStageOverlay === 'function') updateStageOverlay();
        else {
          syncStudioSlotChips(activeBox && activeBox.slots);
          syncTotalCartBadge(st);
        }
        var dualEl = root.querySelector('[data-sv-bundle-dual-discount]');
        if (dualEl && rt && typeof rt.evaluateDualDiscount === 'function') {
          var ab = typeof s.getActiveBox === 'function' ? s.getActiveBox() : null;
          var activeSlots = (ab && ab.slots) || ((s.getState().boxes && s.getState().boxes[0] && s.getState().boxes[0].slots) || []);
          var dd = rt.evaluateDualDiscount(activeSlots);
          dualEl.hidden = !dd.hasAirOnlyDecoupling;
          if (dd.hasAirOnlyDecoupling) {
            dualEl.textContent = 'Dual-Discount Rule (' + dd.productEligibleCount + ' pcs toward 5–10% Box savings · ' + dd.freightEligibleCount + ' sea-eligible pcs toward Sea Consolidated Credit): ' + dd.decouplingNotice;
          }
        }
        var pBar = root.querySelector('[data-sv-bundle-priv-bar]');
        if (pBar && rt && typeof rt.readPrivilegeS1Claim === 'function') {
          var pClaim = rt.readPrivilegeS1Claim(st.market);
          if (pClaim && repriced.count >= 3) {
            var zMoney = s.formatMoney(0, st.market);
            pBar.hidden = false;
            var tEsc = String((pClaim.sample && pClaim.sample.title) || pClaim.sample_id).replace(/[<>&"]/g, '');
            pBar.innerHTML = '<div class="sv-bundle-priv-bar__meta"><span class="sv-bundle-priv-bar__badge">Option A · Synced</span><span>' + Number(repriced.discount_percent || 0) + '% <span translate="no" class="notranslate">Routine Saving</span> + S1 Companion (' + zMoney + ' · ' + tEsc + ') · Excluded from paid tier count</span></div><a class="sv-bundle-priv-bar__link" href="' + ((st.market === 'en-gb' || st.market === 'en-ca') ? ('/' + st.market + '/pages/privilege') : '/pages/privilege') + '">Manage S1 Slot</a>';
          }
        }
      }
    });
  }

  if (document.readyState !== 'loading') bootBundleTemplate();
  else document.addEventListener('DOMContentLoaded', bootBundleTemplate);

})(window);
