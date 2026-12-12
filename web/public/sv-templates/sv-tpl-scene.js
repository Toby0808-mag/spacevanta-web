/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 2 Slice 2: Scene v2 Controller (POOL-07)
 * Zero edits to 18 frozen Stage 1 bedrock files.
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  var POOL_LABELS = {
    1: 'Coffee & Tea',
    2: 'Quick Breakfasts',
    3: 'Clean Snacks',
    4: 'Bar & Tabletop',
    5: 'Custom Gifts (7-Day)'
  };

  var ROUTINES = {
    'morning-desk': {
      slug: 'morning-desk',
      title: 'Morning Pour-Over Desk',
      items: [
        { product_id: '16077903942110866329511170', sku_id: '16077903942110866329511170', title: 'Oil Painting Insulated Coffee Tumbler – 480ml', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 2800, image: 'https://img.myshopline.com/image/store/1781249818214/img-mwgyoqqf-e44c0619.png?w=2048&h=2048', orig: 'Sealed 304 insulated tumbler with oil-painting matte finish inspected in Dongguan.', overlabel: 'Hand-applied English care & food-contact compliance label (FDA / LFGB verified).' },
        { product_id: '16077807139069899588741170', sku_id: '16077807139069899588741170', title: 'Blue Rhapsody Ethiopian Gesha Coffee', pool_number: 1, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 2400, image: 'https://img.myshopline.com/image/store/1781249818214/img-mw7fwhns-3b814138.png?w=2048&h=2048', orig: 'Nitrogen-flushed specialty roast pouch.', overlabel: 'Dongguan hand-applied English ingredient, roast batch & nutrition facts over-label.' },
        { product_id: '16077342851613744237041170', sku_id: '16077342851613744237041170', title: 'Manual Coffee Grinder — 40 Grind Settings', pool_number: 5, fulfillment_type: 'mto_express', bundle_eligible: true, freight_discount_eligible: true, price_minor: 4200, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvz16ae6-c255ea73.png?w=2048&h=2048', orig: 'Precision 40-step burr grinder in protective inner box.', overlabel: '7-Day Dispatch Custom QA slip + English burr calibration guide.' }
      ]
    },
    'afternoon-matcha': {
      slug: 'afternoon-matcha',
      title: 'Afternoon Matcha & Pantry',
      items: [
        { product_id: '16077873110712459007351170', sku_id: '16077873110712459007351170', title: 'Matcha Nut Crisps', pool_number: 3, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 1800, image: 'https://img.myshopline.com/image/store/1781249818214/img-mwdnrrsu-7112b88d.png?w=2048&h=2048', orig: 'Individually wrapped crisp pouch.', overlabel: 'English allergen disclosure & nutrition panel.' },
        { product_id: '16077709396489066329681170', sku_id: '16077709396489066329681170', title: 'Multi-Fruit Oat Clusters (Portion Packs)', pool_number: 2, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 1800, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvygoydz-8a22f03c.png?w=2048&h=2048', orig: 'Portion-sealed breakfast oat packs.', overlabel: 'Full English nutrition facts + oat allergen label.' },
        { product_id: '16076490009290942769341170', sku_id: '16076490009290942769341170', title: 'Black Sesame Snack Balls 200 g', pool_number: 3, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 1700, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvz1qwn9-5ddd09a8.png?w=2048&h=2048', orig: 'Tamper-sealed pantry jar.', overlabel: 'English sesame allergen highlight & batch code.' }
      ]
    },
    'evening-tabletop': {
      slug: 'evening-tabletop',
      title: 'Evening Tabletop Ritual',
      items: [
        { product_id: '16077605699530158264661170', sku_id: '16077605699530158264661170', title: 'Sea Salt & Black Pepper Grinder Set', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 2600, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvyqdf0f-bb4d901e.png?w=2048&h=2048', orig: 'Ceramic-core tabletop spice grinders.', overlabel: 'English care & food-contact verification label.' },
        { product_id: '16077903942110866329511170', sku_id: '16077903942110866329511170', title: 'Oil Painting Insulated Coffee Tumbler – 480ml', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 2800, image: 'https://img.myshopline.com/image/store/1781249818214/img-mwgyoqqf-e44c0619.png?w=2048&h=2048', orig: 'Sealed 304 insulated tumbler.', overlabel: 'English food-contact verification label.' },
        { product_id: '16077342851613744237041170', sku_id: '16077342851613744237041170', title: 'Manual Coffee Grinder — 40 Grind Settings', pool_number: 5, fulfillment_type: 'mto_express', bundle_eligible: true, freight_discount_eligible: true, price_minor: 4200, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvz16ae6-c255ea73.png?w=2048&h=2048', orig: 'Precision 40-step burr grinder.', overlabel: '7-Day Dispatch Custom QA slip.' }
      ]
    },
    'scene-cocoa-moment': {
      slug: 'scene-cocoa-moment',
      title: 'Cocoa Moment',
      items: [
        { product_id: '16075695105851478577721170', sku_id: '16075695105851478577721170', title: 'Handmade Filled Chocolate Gift Box (16 pieces)', pool_number: 5, fulfillment_type: 'air_only', bundle_eligible: true, freight_discount_eligible: false, price_minor: 3400, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvz06zqu-aa8962cc.png?w=2048&h=2048', orig: 'Temperature-protected artisan 16-piece chocolate gift box dispatched independently by Air DDP.', overlabel: 'Dongguan English allergen & cacao origin over-label · Eligible for 5–10% Box product savings; ships independently by Air DDP.' },
        { product_id: '16077872741237729594831170', sku_id: '16077872741237729594831170', title: '100% Dark Chocolate', pool_number: 5, fulfillment_type: 'air_only', bundle_eligible: true, freight_discount_eligible: false, price_minor: 1600, image: 'https://img.myshopline.com/image/store/1781249818214/img-mwdi4fw8-d2766f87.png?w=2048&h=2048', orig: 'Zero-sugar 100% single-origin dark chocolate bar dispatched independently by Air DDP.', overlabel: 'English cacao percentage & allergen disclosure · Counts toward 5–10% Box savings, excluded from Sea freight credit.' },
        { product_id: '16077903942110866329511170', sku_id: '16077903942110866329511170', title: 'Oil Painting Insulated Coffee Tumbler – 480ml', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 2800, image: 'https://img.myshopline.com/image/store/1781249818214/img-mwgyoqqf-e44c0619.png?w=2048&h=2048', orig: 'Sealed 304 insulated coffee tumbler hand-checked in Dongguan before consolidated Sea DDP.', overlabel: 'English food-contact label · Eligible for both 5–10% Box savings & consolidated Sea Freight Credit.' }
      ]
    }
  };

  function bootSceneTemplate() {
    var root = document.querySelector('[data-sv-template="scene-v2"]');
    if (!root) return;
    var d = global.SVDriver;
    var s = global.SVEcoStore;
    var rt = global.SVTemplateRuntime;
    if (!d || !s) return;

    document.documentElement.setAttribute('data-sv-r-level', 'Lv.5_PEAK');
    if (rt) rt.initDesktopWaveAndCopySettle(root);

    if (global.innerWidth <= 959) {
      var seoFold = root.querySelector('.sv-seo-fold');
      if (seoFold) seoFold.removeAttribute('open');
    }

    s.registerSlice('sceneView', {
      preset: 'morning-desk',
      hotspotIdx: 0
    }, function (prev, action) {
      if (action.type === 'SET_PRESET') return Object.assign({}, prev, { preset: action.preset, hotspotIdx: 0 });
      if (action.type === 'SET_HOTSPOT') return Object.assign({}, prev, { hotspotIdx: action.idx });
      return prev;
    });

    function getFilteredItems(routine) {
      var st = s.getState();
      var items = routine.items.filter(function (it) {
        if (st.market === 'en-ca' && st.ca_month1_gate && it.pool_number < 4) return false;
        return true;
      });
      if (st.market === 'en-gb') {
        var acc = 0;
        items = items.filter(function (it) {
          if (acc + it.price_minor <= 13500) {
            acc += it.price_minor;
            return true;
          }
          return false;
        });
      }
      return items;
    }

    var sceneMounted = false;
    var sceneDeferredTimer = 0;
    var lastListSig = '';
    var packMode = 'original';
    var currentPackItem = null;
    var packSummary = root.querySelector('[data-sv-pack-summary]');
    var packButtons = root.querySelectorAll('[data-sv-pack-mode]');

    function renderPack() {
      if (!currentPackItem) return;
      var copy = packMode === 'overlabel' ? currentPackItem.overlabel : currentPackItem.orig;
      if (packSummary && packSummary.textContent !== copy) packSummary.textContent = copy;
      Array.prototype.forEach.call(packButtons, function (btn) {
        var active = btn.getAttribute('data-sv-pack-mode') === packMode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    }


    function render() {
      var slice = s.getSlice('sceneView') || { preset: 'morning-desk', hotspotIdx: 0 };
      var st = s.getState();
      var routine = ROUTINES[slice.preset] || ROUTINES['morning-desk'];
      var items = getFilteredItems(routine);
      var activeItem = items[slice.hotspotIdx] || items[0] || routine.items[0];
      var deferHeavy = sceneMounted;

      Array.prototype.forEach.call(root.querySelectorAll('[data-sv-scene-preset]'), function (btn) {
        var on = btn.getAttribute('data-sv-scene-preset') === routine.slug;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', on ? 'true' : 'false');
      });

      Array.prototype.forEach.call(root.querySelectorAll('[data-sv-scene-hotspot]'), function (hs) {
        var idx = Number(hs.getAttribute('data-sv-scene-hotspot'));
        hs.classList.toggle('is-selected', idx === slice.hotspotIdx);
      });

      var poolEl = root.querySelector('[data-sv-scene-hs-pool]');
      var titleEl = root.querySelector('[data-sv-scene-hs-title]');
      var heroImg = root.querySelector('[data-sv-scene-hero-img]');
      var tagWrap = root.querySelector('[data-sv-scene-hs-tag]');
      if (poolEl && activeItem) poolEl.textContent = POOL_LABELS[activeItem.pool_number] || 'Tabletop';
      if (titleEl && activeItem) titleEl.textContent = activeItem.title;
      var heroImgSrc = (rt && typeof rt.resolveItemImage === 'function' ? rt.resolveItemImage(activeItem) : '') || (activeItem && (activeItem.clean_override_url || activeItem.primary_image_url || activeItem.image));
      function applySceneHeavyUpdates() {
        if (heroImg && activeItem && heroImgSrc) {
          var cdnAsset = function (p) { return (typeof global.__svResolveCdnAsset === 'function') ? global.__svResolveCdnAsset(p) : p; };
          var fallbackMap = {
            1: cdnAsset('sv-copy/samples/scene-coffee-4000k.webp'),
            2: cdnAsset('sv-copy/samples/scene-choco-4000k.webp'),
            3: cdnAsset('sv-copy/samples/scene-choco-4000k.webp'),
            4: cdnAsset('sv-copy/samples/scene-coffee-4000k.webp'),
            5: cdnAsset(activeItem.fulfillment_type === 'air_only' ? 'sv-copy/samples/scene-choco-4000k.webp' : 'sv-copy/samples/home-hero-4000k.webp')
          };
          var fbUrl = fallbackMap[activeItem.pool_number] || cdnAsset('sv-copy/samples/scene-coffee-4000k.webp');
          heroImg.alt = activeItem.title;
          if (heroImg.getAttribute('data-sv-4k-bound-src') !== heroImgSrc) {
            heroImg.setAttribute('data-sv-4k-bound-src', heroImgSrc);
            heroImg.setAttribute('data-sv-fallback-src', fbUrl);
            delete heroImg.dataset.svFallbackTried;
            delete heroImg.dataset.sv4kFb;
            if (rt && typeof rt.apply4kResponsiveImage === 'function') {
              rt.apply4kResponsiveImage(heroImg, heroImgSrc, { role: 'stage-focus', isLcp: true, fallbackSrc: fbUrl });
            } else {
              heroImg.src = heroImgSrc;
            }
          }
        }
        var listEl = root.querySelector('[data-sv-scene-items]');
        var listSig = routine.slug + ':' + st.market + ':' + items.map(function (it) { return it.sku_id; }).join(',');
        if (listEl && listSig !== lastListSig) {
          lastListSig = listSig;
          var frag = document.createDocumentFragment();
          items.forEach(function (it) {
            var li = document.createElement('li');
            li.className = 'sv-scene-item-row';
            var left = document.createElement('div');
            left.className = 'sv-scene-item-left';
            var cImgUrl = (rt && typeof rt.resolveItemImage === 'function' ? rt.resolveItemImage(it) : '') || it.image || '';
            if (cImgUrl) {
              var cImg = document.createElement('img');
              cImg.className = 'sv-scene-item-thumb sv-real-photo';
              cImg.alt = it.title;
              var cFb = (typeof global.__svResolveCdnAsset === 'function')
                ? global.__svResolveCdnAsset(it.fulfillment_type === 'air_only' ? 'sv-copy/samples/scene-choco-4000k.webp' : 'sv-copy/samples/pool5-monogram-4000k.webp')
                : (it.fulfillment_type === 'air_only' ? 'sv-copy/samples/scene-choco-4000k.webp' : 'sv-copy/samples/pool5-monogram-4000k.webp');
              if (rt && typeof rt.apply4kResponsiveImage === 'function') {
                rt.apply4kResponsiveImage(cImg, cImgUrl, { role: 'grid-card', eager: true, sizes: '(max-width: 959px) 64px, 72px', fallbackSrc: cFb });
              } else {
                cImg.src = cImgUrl;
              }
              left.appendChild(cImg);
            }
            var titleSpan = document.createElement('span');
            titleSpan.textContent = it.title + ' · ' + (POOL_LABELS[it.pool_number] || '');
            left.appendChild(titleSpan);
            var right = document.createElement('strong');
            right.setAttribute('data-sv-zone', 'z1');
            right.textContent = s.formatMoney(it.price_minor, st.market);
            li.appendChild(left);
            li.appendChild(right);
            frag.appendChild(li);
          });
          listEl.replaceChildren(frag);
        }
      }
      if (tagWrap && activeItem && rt && typeof rt.renderFulfillmentBadge === 'function') {
        tagWrap.innerHTML = '';
        tagWrap.appendChild(rt.renderFulfillmentBadge(activeItem.fulfillment_type));
      }
      if (currentPackItem !== activeItem) {
        currentPackItem = activeItem;
        renderPack();
      }

      if (deferHeavy) {
        if (sceneDeferredTimer) clearTimeout(sceneDeferredTimer);
        sceneDeferredTimer = setTimeout(function () {
          sceneDeferredTimer = 0;
          applySceneHeavyUpdates();
        }, 0);
      } else {
        applySceneHeavyUpdates();
      }

      var totalMinor = items.reduce(function (sum, it) { return sum + it.price_minor; }, 0);
      var totalEl = root.querySelector('[data-sv-scene-total]');
      if (totalEl) totalEl.textContent = s.formatMoney(totalMinor, st.market);

      var ukGuard = root.querySelector('[data-sv-scene-uk-guard]');
      if (ukGuard) ukGuard.hidden = !(st.market === 'en-gb' && totalMinor <= 13500);
      var caGuard = root.querySelector('[data-sv-scene-ca-guard]');
      if (caGuard) caGuard.hidden = !(st.market === 'en-ca' && st.ca_month1_gate);

      var seen = Object.create(null);
      var dedupSkus = [];
      items.forEach(function (it) {
        if (!seen[it.sku_id]) {
          seen[it.sku_id] = true;
          dedupSkus.push(it.sku_id);
        }
      });
      var bundleLink = root.querySelector('[data-sv-scene-open-bundle]');
      if (bundleLink) {
        bundleLink.setAttribute('href', '/pages/bundles?scene=' + encodeURIComponent(routine.slug) + '&preset=' + encodeURIComponent(dedupSkus.join(',')) + '&from=scene');
      }
    }

    d.registerTemplate('scene-v2', {
      mount: function () {
        Array.prototype.forEach.call(root.querySelectorAll('[data-sv-scene-preset]'), function (btn) {
          btn.addEventListener('click', function () {
            if (rt) rt.triggerTactile(btn, 'tap');
            var preset = btn.getAttribute('data-sv-scene-preset');
            var current = s.getSlice('sceneView');
            if (current && current.preset === preset && current.hotspotIdx === 0) return;
            s.dispatchSlice('sceneView', { type: 'SET_PRESET', preset: preset });
          });
        });

        var canvas = root.querySelector('.sv-scene-canvas');
        Array.prototype.forEach.call(root.querySelectorAll('[data-sv-scene-hotspot]'), function (hs) {
          hs.addEventListener('click', function () {
            if (rt) rt.triggerTactile(hs, 'tap');
            s.dispatchSlice('sceneView', { type: 'SET_HOTSPOT', idx: Number(hs.getAttribute('data-sv-scene-hotspot')) });
            if (canvas) {
              canvas.classList.add('is-focused');
              setTimeout(function () { canvas.classList.remove('is-focused'); }, 320);
            }
          });
        });

        Array.prototype.forEach.call(packButtons, function (btn) {
          btn.addEventListener('click', function () {
            var mode = btn.getAttribute('data-sv-pack-mode');
            if (mode === packMode) return;
            packMode = mode;
            renderPack();
          });
        });

        var addAllBtn = root.querySelector('[data-sv-scene-add-all]');
        if (addAllBtn) {
          addAllBtn.addEventListener('click', function () {
            var slice = s.getSlice('sceneView') || { preset: 'morning-desk' };
            var routine = ROUTINES[slice.preset] || ROUTINES['morning-desk'];
            var items = getFilteredItems(routine);
            s.setSceneSlug(routine.slug);
            items.forEach(function (it) { s.addSlot(it); });
            if (rt) rt.fetchShippingV2();
          });
        }

        render();
        sceneMounted = true;
        if (rt) {
          rt.fetchCatalogV2(s.getState().market);
          rt.fetchShippingV2();
        }
      },
      onStoreUpdate: render
    });
  }

  if (document.readyState !== 'loading') bootSceneTemplate();
  else document.addEventListener('DOMContentLoaded', bootSceneTemplate);
})(window);
