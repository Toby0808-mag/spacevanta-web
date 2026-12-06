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
        { sku_id: 'SV-P4-TUMBLER', title: 'Insulated Tabletop Tumbler', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 2800, orig: 'Sealed 304 brushed stoneware-matte vessel with batch lot stamp inspected in Dongguan.', overlabel: 'Hand-applied English care & food-contact compliance label (FDA / LFGB verified).' },
        { sku_id: 'SV-P5-COASTER', title: 'Engraved Cedar Coaster Set', pool_number: 5, fulfillment_type: 'mto_express', bundle_eligible: true, price_minor: 2200, orig: 'Natural aromatic cedar coasters in kraft inner sleeve.', overlabel: '7-Day Express Custom engraving QA slip + English material disclosure.' },
        { sku_id: 'SV-P1-CHOCO', title: 'Single-Origin Dark Cacao Bites', pool_number: 1, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 1600, orig: 'Nitrogen-flushed foil pouch from origin roastery.', overlabel: 'Dongguan hand-applied English ingredient, allergen & nutrition facts over-label.' }
      ]
    },
    'afternoon-matcha': {
      slug: 'afternoon-matcha',
      title: 'Afternoon Matcha & Pantry',
      items: [
        { sku_id: 'SV-P4-BOWL', title: 'Matte Oat Ceramic Tea Bowl', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 3200, orig: 'Kiln-fired stoneware vessel packed in molded pulp.', overlabel: 'Lead-free glaze lab batch code + English care over-label.' },
        { sku_id: 'SV-P2-OOLONG', title: 'High-Mountain Oolong Loose Leaf', pool_number: 2, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 1900, orig: 'Vacuum-sealed tea caddy from high-elevation harvest.', overlabel: 'English brewing guide, harvest batch ID & allergen-free disclosure.' },
        { sku_id: 'SV-P3-SESAME', title: 'Stone-Ground Black Sesame Paste', pool_number: 3, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 1800, orig: 'Tamper-sealed glass jar with protective sleeve.', overlabel: 'Full English nutrition panel + sesame allergen highlight.' }
      ]
    },
    'evening-tabletop': {
      slug: 'evening-tabletop',
      title: 'Evening Tabletop Ritual',
      items: [
        { sku_id: 'SV-P4-TUMBLER', title: 'Insulated Tabletop Tumbler', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 2800, orig: 'Sealed 304 brushed stoneware-matte vessel.', overlabel: 'English food-contact verification label.' },
        { sku_id: 'SV-P4-BOWL', title: 'Matte Oat Ceramic Tea Bowl', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 3200, orig: 'Kiln-fired stoneware bowl in molded pulp.', overlabel: 'Lead-free glaze lab batch code + English care label.' },
        { sku_id: 'SV-P5-COASTER', title: 'Engraved Cedar Coaster Set', pool_number: 5, fulfillment_type: 'mto_express', bundle_eligible: true, price_minor: 2200, orig: 'Natural cedar coasters in kraft inner sleeve.', overlabel: '7-Day Express Custom engraving QA slip.' }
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
      hotspotIdx: 0,
      packMode: 'original'
    }, function (prev, action) {
      if (action.type === 'SET_PRESET') return Object.assign({}, prev, { preset: action.preset, hotspotIdx: 0 });
      if (action.type === 'SET_HOTSPOT') return Object.assign({}, prev, { hotspotIdx: action.idx });
      if (action.type === 'SET_PACK_MODE') return Object.assign({}, prev, { packMode: action.mode });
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

    function render() {
      var slice = s.getSlice('sceneView') || { preset: 'morning-desk', hotspotIdx: 0, packMode: 'original' };
      var st = s.getState();
      var routine = ROUTINES[slice.preset] || ROUTINES['morning-desk'];
      var items = getFilteredItems(routine);
      var activeItem = items[slice.hotspotIdx] || items[0] || routine.items[0];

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
      var packEl = root.querySelector('[data-sv-pack-summary]');
      if (poolEl && activeItem) poolEl.textContent = POOL_LABELS[activeItem.pool_number] || 'Tabletop';
      if (titleEl && activeItem) titleEl.textContent = activeItem.title;
      if (packEl && activeItem) {
        packEl.textContent = slice.packMode === 'overlabel' ? activeItem.overlabel : activeItem.orig;
      }

      Array.prototype.forEach.call(root.querySelectorAll('[data-sv-pack-mode]'), function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-sv-pack-mode') === slice.packMode);
      });

      var listEl = root.querySelector('[data-sv-scene-items]');
      if (listEl) {
        listEl.innerHTML = '';
        items.forEach(function (it) {
          var li = document.createElement('li');
          li.className = 'sv-scene-item-row';
          var left = document.createElement('span');
          left.textContent = it.title + ' · ' + (POOL_LABELS[it.pool_number] || '');
          var right = document.createElement('strong');
          right.textContent = s.formatMoney(it.price_minor, st.market);
          li.appendChild(left);
          li.appendChild(right);
          listEl.appendChild(li);
        });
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
            s.dispatchSlice('sceneView', { type: 'SET_PRESET', preset: btn.getAttribute('data-sv-scene-preset') });
            render();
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
            render();
          });
        });

        Array.prototype.forEach.call(root.querySelectorAll('[data-sv-pack-mode]'), function (btn) {
          btn.addEventListener('click', function () {
            s.dispatchSlice('sceneView', { type: 'SET_PACK_MODE', mode: btn.getAttribute('data-sv-pack-mode') });
            render();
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
