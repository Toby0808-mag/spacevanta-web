/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 2 Codex Alignment: Cart 4B v2 Controller (POOL-04)
 * Lv.0_ABSOLUTE_STILL: 0 WebGL | 0% metal | 0% aura | 0 wave motion
 * Features:
 *   - 5 Zero-Price Checkout Marker Product IDs (regAir/mtoAir/combine/hd/matson)
 *   - 4th Fulfillment Label (Air Only) via SVTemplateRuntime.renderFulfillmentBadge
 *   - Dynamic Bundle Sea Freight Credit slot (Worker-driven, zero hardcoded rules)
 *   - Dynamic currency sync (UK £0.00 Pre-Auth + Header UK · GBP selector sync)
 * Zero edits to 18 frozen Stage 1 bedrock files.
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  var DEFAULT_SAMPLES = [
    { sample_id: 'SV-PRIV-01', title: 'Yunnan Honey-Process Micro-Lot (25g)' },
    { sample_id: 'SV-PRIV-02', title: 'Organic Peruvian Specialty Coffee Sachet' },
    { sample_id: 'SV-PRIV-03', title: 'Stone-Milled Matcha Tasting Tin (15g)' }
  ];

  var DEFAULT_STANDALONE = [
    { sku_id: 'SV-MTO-NICHE-01', title: 'Wall Niche Display Cabinet (Bespoke)', fulfillment_type: 'mto_bespoke', bundle_eligible: false, price_minor: 0 },
    { sku_id: 'SV-AIR-CHOCO-01', title: 'Artisan Sea-Salt Dark Chocolate Bar', fulfillment_type: 'air_only', bundle_eligible: false, price_minor: 1400 }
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

    var MARKER_IDS = (rt && rt.CHECKOUT_MARKER_IDS) || {
      regAir: '16077757929307287092261170',
      mtoAir: '16077757944442684737921170',
      combine: '16077757954209037718031170',
      hd: '16077757961400088037741170',
      matson: '16077757970738622012191170'
    };

    s.registerSlice('cartView', {
      samples: DEFAULT_SAMPLES,
      selectedSampleId: 'SV-PRIV-01',
      standalone: DEFAULT_STANDALONE,
      bundleQuote: null,
      markers: {
        combine: false,
        regAir: false,
        mtoAir: false,
        seaCarrier: ''
      }
    }, function (prev, action) {
      if (action.type === 'SET_SAMPLES') return Object.assign({}, prev, { samples: action.samples });
      if (action.type === 'PICK_SAMPLE') return Object.assign({}, prev, { selectedSampleId: action.sampleId });
      if (action.type === 'SET_QUOTE') return Object.assign({}, prev, { bundleQuote: action.quote });
      if (action.type === 'SET_MARKER') {
        var nextM = Object.assign({}, prev.markers);
        nextM[action.key] = action.value;
        return Object.assign({}, prev, { markers: nextM });
      }
      return prev;
    });

    function computeActiveMarkerIds(markers, market) {
      var active = [];
      if (markers.combine) active.push(MARKER_IDS.combine);
      if (markers.regAir) active.push(MARKER_IDS.regAir);
      if (markers.mtoAir) active.push(MARKER_IDS.mtoAir);
      if (market === 'en-us') {
        if (markers.seaCarrier === 'hd') active.push(MARKER_IDS.hd);
        else if (markers.seaCarrier === 'matson') active.push(MARKER_IDS.matson);
      }
      return active;
    }

    function syncMarkersToStorefront(activeIds) {
      global.__svCartActiveMarkerIds = activeIds.slice();
      root.setAttribute('data-sv-active-markers', activeIds.join(','));
      if (typeof global.__svCartMarkerHook === 'function') {
        try { global.__svCartMarkerHook(activeIds.slice()); } catch (e) {}
      }
    }

    function render() {
      var st = s.getState();
      if (rt && typeof rt.syncHeaderMarketSelect === 'function') {
        rt.syncHeaderMarketSelect(st.market);
      }
      var slice = s.getSlice('cartView') || {
        samples: DEFAULT_SAMPLES,
        selectedSampleId: 'SV-PRIV-01',
        standalone: DEFAULT_STANDALONE,
        markers: { combine: false, regAir: false, mtoAir: false, seaCarrier: '' }
      };

      var ab = typeof s.getActiveBox === 'function' ? s.getActiveBox() : null;
      var liveSlots = (ab && Array.isArray(ab.slots) && ab.slots.length)
        ? ab.slots
        : ((st.boxes && st.boxes[0] && Array.isArray(st.boxes[0].slots) && st.boxes[0].slots.length) ? st.boxes[0].slots : []);
      var boxItems = liveSlots.length ? liveSlots : [
        { product_id: '16077903942110866329511170', sku_id: '16077903942110866329511170', title: 'Oil Painting Insulated Coffee Tumbler – 480ml', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 2800, image: '/public/sv-copy/samples/scene-coffee-4000k.webp' },
        { product_id: '16077872741237729594831170', sku_id: '16077872741237729594831170', title: '100% Dark Chocolate', pool_number: 5, fulfillment_type: 'air_only', bundle_eligible: true, freight_discount_eligible: false, price_minor: 1600, image: '/public/sv-copy/samples/scene-choco-4000k.webp' }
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
      if (z4Dock) {
        var showZ4 = boxEligible && boxItems.length < 6;
        z4Dock.hidden = !showZ4;
        if (showZ4) {
          var z4Span = z4Dock.querySelector('span');
          if (z4Span) {
            if (boxItems.length < 3) {
              z4Span.innerHTML = 'Add ' + (3 - boxItems.length) + ' more eligible piece(s) to unlock 5% <span translate="no" class="notranslate">Bundle</span> Box savings.';
            } else if (boxItems.length === 3) {
              z4Span.innerHTML = 'Add 1 more eligible piece to unlock 8% <span translate="no" class="notranslate">Bundle</span> Box savings.';
            } else {
              z4Span.innerHTML = 'Add ' + (6 - boxItems.length) + ' more eligible piece(s) to unlock 10% <span translate="no" class="notranslate">Bundle</span> Box savings.';
            }
          }
        }
      }

      var dualNoteEl = root.querySelector('[data-sv-cart-dual-discount]');
      if (dualNoteEl && rt && typeof rt.evaluateDualDiscount === 'function') {
        var dd = rt.evaluateDualDiscount(boxItems);
        dualNoteEl.hidden = !dd.hasAirOnlyDecoupling;
        if (dd.hasAirOnlyDecoupling) {
          dualNoteEl.textContent = 'Box Savings (' + dd.productEligibleCount + ' pcs eligible for 5–10% product discount · ' + dd.freightEligibleCount + ' sea-eligible pcs for Sea Consolidated Credit): ' + dd.decouplingNotice;
        }
      }

      var boxList = root.querySelector('[data-sv-cart-box-items]');
      if (boxList) {
        boxList.innerHTML = '';
        boxItems.forEach(function (it) {
          var li = document.createElement('li');
          li.className = 'sv-cart-item-row';
          var left = document.createElement('div');
          left.className = 'sv-cart-item-left';
          var imgUrl = (rt && typeof rt.resolveItemImage === 'function') ? rt.resolveItemImage(it) : it.image;
          if (imgUrl) {
            var img = document.createElement('img');
            img.className = 'sv-cart-thumb';
            img.src = imgUrl;
            img.alt = it.title;
            img.onerror = function () {
              if (!this.dataset.svFallbackTried) {
                this.dataset.svFallbackTried = '1';
                this.src = it.pool_number === 5 ? '/public/sv-copy/samples/scene-choco-4000k.webp' : '/public/sv-copy/samples/scene-coffee-4000k.webp';
              }
            };
            left.appendChild(img);
          }
          var txt = document.createElement('span');
          txt.textContent = it.title + ' ';
          if (rt && typeof rt.renderFulfillmentBadge === 'function') {
            var resolvedFt = (typeof rt.resolveItemFulfillment === 'function') ? rt.resolveItemFulfillment(it) : it.fulfillment_type;
            txt.appendChild(rt.renderFulfillmentBadge(resolvedFt));
          }
          left.appendChild(txt);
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
          left.textContent = it.title + ' ';
          if (rt && typeof rt.renderFulfillmentBadge === 'function') {
            left.appendChild(rt.renderFulfillmentBadge(it.fulfillment_type));
          }
          var right = document.createElement('strong');
          right.textContent = it.price_minor === 0
            ? (s.formatMoney(0, st.market) + ' Pre-Auth')
            : s.formatMoney(it.price_minor, st.market);
          li.appendChild(left);
          li.appendChild(right);
          standaloneList.appendChild(li);
        });
      }

      /* Sync US Sea carrier selector visibility and active Marker IDs */
      var usSeaWrap = root.querySelector('[data-sv-cart-us-sea-wrap]');
      if (usSeaWrap) usSeaWrap.hidden = st.market !== 'en-us';
      var activeMarkerIds = computeActiveMarkerIds(slice.markers || {}, st.market);
      syncMarkersToStorefront(activeMarkerIds);

      var subtotalMinor = boxItems.reduce(function (sum, it) { return sum + (it.price_minor || 0); }, 0);
      var discountMinor = (slice.bundleQuote && typeof slice.bundleQuote.discount_minor === 'number')
        ? slice.bundleQuote.discount_minor
        : 0;
      var finalMinor = Math.max(0, subtotalMinor - discountMinor);

      var subEl = root.querySelector('[data-sv-cart-subtotal]');
      var discEl = root.querySelector('[data-sv-cart-discount]');
      var totEl = root.querySelector('[data-sv-cart-total]');
      if (subEl) subEl.textContent = s.formatMoney(subtotalMinor, st.market);
      if (discEl) discEl.textContent = '-' + s.formatMoney(discountMinor, st.market);
      if (totEl) totEl.textContent = s.formatMoney(finalMinor, st.market);

      /* Dynamic $0.00 currency label for Privilege heading */
      var zeroCurrEl = root.querySelector('[data-sv-cart-zero-currency]');
      if (zeroCurrEl) zeroCurrEl.textContent = s.formatMoney(0, st.market);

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
        var zeroText = s.formatMoney(0, st.market);
        slice.samples.forEach(function (sample) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'sv-cart-priv-btn' + (sample.sample_id === slice.selectedSampleId ? ' is-active' : '');
          btn.textContent = sample.title + ' (' + zeroText + ')';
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
        Array.prototype.forEach.call(root.querySelectorAll('[data-sv-marker-toggle]'), function (cb) {
          cb.addEventListener('change', function () {
            var key = cb.getAttribute('data-sv-marker-toggle');
            s.dispatchSlice('cartView', { type: 'SET_MARKER', key: key, value: !!cb.checked });
            render();
            if (rt) {
              rt.fetchShippingV2({ markers: global.__svCartActiveMarkerIds || [] });
            }
          });
        });

        var seaSel = root.querySelector('[data-sv-marker-sea-carrier]');
        if (seaSel) {
          seaSel.addEventListener('change', function () {
            s.dispatchSlice('cartView', { type: 'SET_MARKER', key: 'seaCarrier', value: seaSel.value || '' });
            render();
            if (rt) {
              rt.fetchShippingV2({ markers: global.__svCartActiveMarkerIds || [] });
            }
          });
        }

        render();
        if (rt) {
          rt.fetchShippingV2({ markers: global.__svCartActiveMarkerIds || [] });
          rt.evaluateBundleV2({
            mode: 'bundle_standalone',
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
