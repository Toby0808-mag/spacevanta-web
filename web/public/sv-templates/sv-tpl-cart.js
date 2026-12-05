/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 2 Slice 2: Cart 4B v2 Controller (POOL-04)
 * Lv.0_ABSOLUTE_STILL: 0 WebGL | 0% metal | 0% aura | 0 wave motion
 * Zero edits to 18 frozen Stage 1 bedrock files.
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  var DEFAULT_SAMPLES = [
    { sample_id: 'SV-PRIV-01', title: 'Yunnan Honey-Process Micro-Lot (25g)' },
    { sample_id: 'SV-PRIV-02', title: 'Alishan High-Mountain Oolong Sachet' },
    { sample_id: 'SV-PRIV-03', title: 'Stone-Milled Matcha Tasting Tin (15g)' }
  ];

  var DEFAULT_STANDALONE = [
    { sku_id: 'SV-MTO-NICHE-01', title: 'Wall Niche Display Cabinet (Bespoke)', fulfillment_type: 'mto_bespoke', bundle_eligible: false, price_minor: 0 }
  ];

  function bootCartTemplate() {
    var root = document.querySelector('[data-sv-template="cart-v2"]');
    if (!root) return;
    var d = global.SVDriver;
    var s = global.SVEcoStore;
    var rt = global.SVTemplateRuntime;
    if (!d || !s) return;

    document.documentElement.setAttribute('data-sv-r-level', 'Lv.0_ABSOLUTE_STILL');

    if (global.innerWidth <= 959) {
      var seoFold = root.querySelector('.sv-seo-fold');
      if (seoFold) seoFold.removeAttribute('open');
    }

    s.registerSlice('cartView', {
      samples: DEFAULT_SAMPLES,
      selectedSampleId: 'SV-PRIV-01',
      standalone: DEFAULT_STANDALONE,
      bundleQuote: null
    }, function (prev, action) {
      if (action.type === 'SET_SAMPLES') return Object.assign({}, prev, { samples: action.samples });
      if (action.type === 'PICK_SAMPLE') return Object.assign({}, prev, { selectedSampleId: action.sampleId });
      if (action.type === 'SET_QUOTE') return Object.assign({}, prev, { bundleQuote: action.quote });
      return prev;
    });

    function render() {
      var st = s.getState();
      var summary = s.getBoxSummary();
      var slice = s.getSlice('cartView') || { samples: DEFAULT_SAMPLES, selectedSampleId: 'SV-PRIV-01', standalone: DEFAULT_STANDALONE };

      var boxItems = Array.isArray(st.slots) && st.slots.length ? st.slots : [
        { sku_id: 'SV-P4-TUMBLER', title: 'Insulated Tabletop Tumbler', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 2800 },
        { sku_id: 'SV-P5-COASTER', title: 'Engraved Cedar Coaster Set', pool_number: 5, fulfillment_type: 'mto_express', bundle_eligible: true, price_minor: 2200 }
      ];

      var boxEligible = boxItems.every(function (it) { return it.bundle_eligible !== false; });
      var slotsEl = root.querySelector('[data-sv-cart-mini-slots]');
      if (slotsEl) {
        slotsEl.innerHTML = '';
        for (var i = 0; i < 6; i++) {
          var pip = document.createElement('span');
          pip.className = 'sv-cart-slot-pip' + (i < boxItems.length ? ' is-filled' : '');
          slotsEl.appendChild(pip);
        }
      }

      var editLink = root.querySelector('[data-sv-cart-edit-3d]');
      if (editLink) editLink.hidden = !boxEligible;

      var z4Dock = root.querySelector('[data-sv-cart-z4-dock]');
      if (z4Dock) z4Dock.hidden = !(boxEligible && boxItems.length < 3);

      var boxList = root.querySelector('[data-sv-cart-box-items]');
      if (boxList) {
        boxList.innerHTML = '';
        boxItems.forEach(function (it) {
          var li = document.createElement('li');
          li.className = 'sv-cart-item-row';
          var left = document.createElement('span');
          left.textContent = it.title + ' · ' + (it.fulfillment_type === 'mto_express' ? 'MTO · 7-Day' : 'Regular');
          var right = document.createElement('strong');
          right.textContent = s.formatMoney(it.price_minor, st.market);
          li.appendChild(left);
          li.appendChild(right);
          boxList.appendChild(li);
        });
      }

      var standaloneList = root.querySelector('[data-sv-cart-standalone-items]');
      if (standaloneList) {
        standaloneList.innerHTML = '';
        slice.standalone.forEach(function (it) {
          var li = document.createElement('li');
          li.className = 'sv-cart-item-row';
          var left = document.createElement('span');
          left.textContent = it.title + ' · MTO · Bespoke';
          var right = document.createElement('strong');
          right.textContent = it.price_minor === 0 ? '$0.00 Pre-Auth' : s.formatMoney(it.price_minor, st.market);
          li.appendChild(left);
          li.appendChild(right);
          standaloneList.appendChild(li);
        });
      }

      var subtotalMinor = boxItems.reduce(function (sum, it) { return sum + (it.price_minor || 0); }, 0);
      var discountMinor = (slice.bundleQuote && typeof slice.bundleQuote.discount_minor === 'number')
        ? slice.bundleQuote.discount_minor
        : (boxItems.length >= 3 ? Math.round(subtotalMinor * 0.05) : 0);
      var finalMinor = Math.max(0, subtotalMinor - discountMinor);

      var subEl = root.querySelector('[data-sv-cart-subtotal]');
      var discEl = root.querySelector('[data-sv-cart-discount]');
      var totEl = root.querySelector('[data-sv-cart-total]');
      if (subEl) subEl.textContent = s.formatMoney(subtotalMinor, st.market);
      if (discEl) discEl.textContent = '-' + s.formatMoney(discountMinor, st.market);
      if (totEl) totEl.textContent = s.formatMoney(finalMinor, st.market);

      /* UK £135 Duty-Free Safety Ruler */
      var ukRuler = root.querySelector('[data-sv-cart-uk-ruler]');
      var ukStatus = root.querySelector('[data-sv-cart-uk-status]');
      var ukFill = root.querySelector('[data-sv-cart-uk-fill]');
      if (ukRuler) {
        var isUk = st.market === 'en-gb';
        ukRuler.hidden = !isUk;
        if (isUk) {
          var ratio = Math.min(1, finalMinor / 13500);
          if (ukFill) ukFill.style.transform = 'scaleX(' + ratio.toFixed(3) + ')';
          if (ukStatus) {
            ukStatus.textContent = finalMinor <= 13500
              ? ('Safe: ' + s.formatMoney(13500 - finalMinor, 'en-gb') + ' below £135 UK duty-free cap')
              : 'Exceeds £135 cap — consider splitting into two boxes';
          }
        }
      }

      var privWall = root.querySelector('[data-sv-cart-priv-wall]');
      if (privWall) {
        privWall.innerHTML = '';
        slice.samples.forEach(function (sample) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'sv-cart-priv-btn' + (sample.sample_id === slice.selectedSampleId ? ' is-active' : '');
          btn.textContent = sample.title + ' ($0.00)';
          btn.addEventListener('click', function () {
            s.dispatchSlice('cartView', { type: 'PICK_SAMPLE', sampleId: sample.sample_id });
            render();
          });
          privWall.appendChild(btn);
        });
      }
    }

    d.registerTemplate('cart-v2', {
      mount: function () {
        render();
        if (rt) {
          rt.fetchShippingV2();
          rt.fetchBundleQuoteV2({
            market: s.getState().market,
            items: (s.getState().slots || []).map(function (it) {
              return { sku_id: it.sku_id, pool_number: it.pool_number, price_minor: it.price_minor };
            })
          }).then(function (res) {
            if (res && res.ok && res.data) {
              s.dispatchSlice('cartView', { type: 'SET_QUOTE', quote: res.data });
              render();
            }
          });
          rt.fetchPrivilegeSamplesV2(s.getState().market).then(function (res) {
            if (res && res.ok && res.data && Array.isArray(res.data.samples) && res.data.samples.length) {
              s.dispatchSlice('cartView', { type: 'SET_SAMPLES', samples: res.data.samples });
              render();
            }
          });
        }
      },
      onStoreUpdate: render
    });
  }

  if (document.readyState !== 'loading') bootCartTemplate();
  else document.addEventListener('DOMContentLoaded', bootCartTemplate);
})(window);
