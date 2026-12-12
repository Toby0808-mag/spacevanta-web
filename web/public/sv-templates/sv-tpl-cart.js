/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 4-B: Cart 4B v2 Live Controller (POOL-04)
 * Lv.0_ABSOLUTE_STILL: 0 WebGL | 0% metal | 0% aura | 0 wave motion
 * Features:
 *   - Live bundle-r004 /bundle/offer 5%/8%/10% Routine Saving evaluation
 *   - Live shipping 001H-R47.1 POST /quote (4+1 modes & seasonal Air adaptation)
 *   - Fail-Open 4-State Postcode Gate (unverified | standard | remote | restricted)
 *   - Independent Z1 Remote Area Surcharge row (shown even when Base DDP is Free)
 *   - Restricted Postcode in-place Checkout lock + SVCustomerHelp prefill handoff
 * Zero edits to 18 frozen Stage 1 bedrock files.
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  function cdnAsset(p) {
    return (typeof global.__svResolveCdnAsset === 'function') ? global.__svResolveCdnAsset(p) : p;
  }

  var DEFAULT_STANDALONE = [
    { sku_id: 'SV-MTO-NICHE-01', title: 'Wall Niche Display Cabinet (Bespoke)', fulfillment_type: 'mto_bespoke', bundle_eligible: false, price_minor: 0 },
    { sku_id: '16077872741237729594831170', product_id: '16077872741237729594831170', title: '100% Dark Chocolate', fulfillment_type: 'air_only', bundle_eligible: false, price_minor: 1600, grams: 220, image: 'https://img.myshopline.com/image/store/1781249818214/img-mwdi4fw8-d2766f87.png?w=640&h=640' }
  ];

  var DEFAULT_CA_STANDALONE = [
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

    var MARKER_IDS = (rt && rt.CHECKOUT_MARKER_IDS) || {
      regAir: '16077757929307287092261170',
      mtoAir: '16077757944442684737921170',
      combine: '16077757954209037718031170',
      hd: '16077757961400088037741170',
      matson: '16077757970738622012191170'
    };

    var initialMarket = s.getState().market || 'en-us';
    var isInitCa = initialMarket === 'en-ca';
    var rtReady = rt && typeof rt.ensureCommerceReady === 'function' ? rt.ensureCommerceReady() : Promise.resolve(rt);
    var privState = { failOpen: false, freightEval: null };

    s.registerSlice('cartView', {
      samples: [],
      selectedSampleId: '',
      standalone: isInitCa ? DEFAULT_CA_STANDALONE : DEFAULT_STANDALONE,
      qty: {},
      removed: {},
      bundleQuote: null,
      markers: {
        combine: false,
        regAir: false,
        mtoAir: false,
        mergeAllByAir: false,
        seaCarrier: ''
      }
    }, function (prev, action) {
      if (action.type === 'SET_QTY') {
        var nq = Object.assign({}, prev.qty || {});
        var qn = Math.floor(Number(action.qty) || 0);
        if (qn <= 0) delete nq[action.sku]; else nq[action.sku] = Math.min(9, qn);
        return Object.assign({}, prev, { qty: nq });
      }
      if (action.type === 'REMOVE_STANDALONE') {
        var rm = Object.assign({}, prev.removed || {});
        rm[action.sku] = true;
        return Object.assign({}, prev, { removed: rm });
      }
      if (action.type === 'SET_SAMPLES') return Object.assign({}, prev, { samples: action.samples });
      if (action.type === 'PICK_SAMPLE') return Object.assign({}, prev, { selectedSampleId: action.sampleId });
      if (action.type === 'SET_QUOTE') return Object.assign({}, prev, { bundleQuote: action.quote });
      if (action.type === 'SET_MARKER') {
        var nextM = Object.assign({}, prev.markers);
        nextM[action.key] = action.value;
        return Object.assign({}, prev, { markers: nextM });
      }
      if (action.type === 'SET_MARKERS_BATCH') {
        return Object.assign({}, prev, { markers: Object.assign({}, prev.markers, action.patch || {}) });
      }
      return prev;
    });

    var quoteState = {
      status: 'unverified',
      reqSeq: 0,
      postalCode: rt && typeof rt.readSessionPostcode === 'function' ? rt.readSessionPostcode(initialMarket) : '',
      breakdown: null,
      rawQuote: null,
      timedOutFallback: false,
      seasonalAirNotice: ''
    };
    var userTouchedMethod = { regAir: false, mtoAir: false };
    var postcodeTimer = null;
    var lastOfferSig = '';
    var offerReqSeq = 0;
    var lastMarketSeen = initialMarket;

    function getMarketCtx(market) {
      if (rt && typeof rt.resolveMarketContext === 'function') {
        return rt.resolveMarketContext(market);
      }
      return {
        routeMarket: market || 'en-us',
        workerMarket: 'us',
        country: 'US',
        currency: 'USD',
        urbanBaselinePostcode: '10001',
        postcodeLabel: 'Destination ZIP Code',
        postcodePlaceholder: '10001'
      };
    }

    function getEffectiveBoxItems(st) {
      var ab = typeof s.getActiveBox === 'function' ? s.getActiveBox() : null;
      var activeBox = ab || (st.boxes && st.boxes.filter(function (b) { return b && b.box_id === st.active_box_id; })[0]) || (st.boxes && st.boxes[0]);
      var liveSlots = (activeBox && Array.isArray(activeBox.slots) && activeBox.slots.length)
        ? activeBox.slots.filter(function (it) { return it && it.isPrivilegeCompanion !== true && it.is_privilege_companion !== true; })
        : [];
      var items = liveSlots.length ? liveSlots : (st.market === 'en-ca'
        ? [
            { product_id: '16077903942110866329511170', sku_id: '16077903942110866329511170', title: 'Oil Painting Insulated Coffee Tumbler – 480ml', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 3860, grams: 420, image: cdnAsset('sv-copy/samples/pool5-monogram-4000k.webp') },
            { product_id: '16078190337850230773211170', sku_id: '16078190337850230773211170', title: '0.1g Compact Pour-Over Coffee Scale with Timer', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 13520, grams: 450, image: cdnAsset('sv-copy/samples/home-hero-4000k.webp') }
          ]
        : [
            { product_id: '16077903942110866329511170', sku_id: '16077903942110866329511170', title: 'Oil Painting Insulated Coffee Tumbler – 480ml', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: st.market === 'en-gb' ? 2240 : 2800, grams: 420, image: cdnAsset('sv-copy/samples/scene-coffee-4000k.webp') },
            { product_id: '16077872741237729594831170', sku_id: '16077872741237729594831170', title: '100% Dark Chocolate', pool_number: 5, fulfillment_type: 'air_only', bundle_eligible: true, freight_discount_eligible: false, price_minor: st.market === 'en-gb' ? 1280 : 1600, grams: 220, image: cdnAsset('sv-copy/samples/scene-choco-4000k.webp') }
          ]);
      if (rt && typeof rt.repriceBoxSlotsForMarket === 'function') {
        return rt.repriceBoxSlotsForMarket(items, st.market).slots;
      }
      if (rt && typeof rt.enrichSlotWithLiveMeta === 'function') {
        return items.map(rt.enrichSlotWithLiveMeta);
      }
      return items;
    }

    function resolveCartShippingPrefs(markers) {
      markers = markers || {};
      var mergeAll = !!markers.mergeAllByAir;
      return {
        regularMethod: (markers.regAir || mergeAll) ? 'air' : 'sea',
        mtoMethod: (markers.mtoAir || mergeAll) ? 'air' : 'sea',
        combineNonAir: !!(markers.combine && !mergeAll),
        mergeAllByAir: mergeAll
      };
    }

    function getActiveCompanionState(st, slice, paidBoxItems) {
      var claim = (rt && typeof rt.readPrivilegeS1Claim === 'function') ? rt.readPrivilegeS1Claim(st.market) : null;
      var samples = Array.isArray(slice.samples) ? slice.samples : [];
      var targetId = slice.selectedSampleId || (claim && claim.sample_id) || '';
      var sample = null;
      for (var i = 0; i < samples.length; i++) {
        if (samples[i] && samples[i].sample_id === targetId) { sample = samples[i]; break; }
      }
      if (!sample && claim && claim.sample && (!targetId || claim.sample_id === targetId)) {
        sample = claim.sample;
      }
      var paidCount = (paidBoxItems || []).reduce(function (n, it) {
        return n + Math.max(1, Number((it && (it.qty || it.quantity)) || 1));
      }, 0);
      var minCount = Number((sample && sample.min_box_count) || 3);
      var prefs = resolveCartShippingPrefs(slice.markers);
      var compatible = !sample || !rt || typeof rt.isCompanionLaneCompatible !== 'function'
        ? true
        : rt.isCompanionLaneCompatible(sample, prefs, paidBoxItems);
      var active = !!(sample && (claim || slice.selectedSampleId));
      var eligible = !!(active && !privState.failOpen && compatible && paidCount >= minCount);
      return {
        active: active,
        compatible: compatible,
        eligible: eligible,
        paidCount: paidCount,
        minCount: minCount,
        sample: sample,
        claim: claim,
        prefs: prefs
      };
    }

    function computeActiveMarkerIds(markers, market) {
      var active = [];
      if (markers.combine && !markers.mergeAllByAir) active.push(MARKER_IDS.combine);
      if (markers.regAir || markers.mergeAllByAir) active.push(MARKER_IDS.regAir);
      if (markers.mtoAir || markers.mergeAllByAir) active.push(MARKER_IDS.mtoAir);
      if (market === 'en-us' && !markers.mergeAllByAir) {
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

    function syncMarkerCheckboxesDom(markers) {
      Array.prototype.forEach.call(root.querySelectorAll('[data-sv-marker-toggle]'), function (cb) {
        var key = cb.getAttribute('data-sv-marker-toggle');
        if (Object.prototype.hasOwnProperty.call(markers, key)) {
          cb.checked = !!markers[key];
        }
      });
    }

    function setCheckoutLocked(locked, postalCode) {
      var btn = root.querySelector('[data-sv-cart-checkout-btn]');
      var banner = root.querySelector('[data-sv-cart-restricted-banner]');
      var desc = root.querySelector('[data-sv-cart-restricted-desc]');
      if (btn) {
        if (locked) {
          btn.setAttribute('aria-disabled', 'true');
          btn.setAttribute('data-sv-checkout-locked', 'restricted');
          btn.textContent = 'Checkout Paused — Edit ZIP / Postcode';
        } else {
          btn.removeAttribute('aria-disabled');
          btn.removeAttribute('data-sv-checkout-locked');
          btn.textContent = 'Proceed to Secure Checkout';
        }
      }
      if (banner) {
        banner.hidden = !locked;
      }
      if (desc && locked) {
        desc.textContent = 'Standard automated DDP delivery does not cover postal code "' + (postalCode || '') + '". Edit your ZIP / Postcode or ask Customer Service to check alternative shipping options.';
      }
      if (rt && typeof rt.setRestrictedCheckoutLock === 'function') {
        rt.setRestrictedCheckoutLock({
          locked: !!locked,
          market: s.getState().market,
          postalCode: postalCode || ''
        });
      }
    }

    function buildInquiryItemsSummary(boxItems, standaloneItems, market) {
      var mctx = getMarketCtx(market);
      var lines = [];
      (boxItems || []).forEach(function (it) {
        var qty = Math.max(1, Number(it.qty || it.quantity || 1));
        lines.push('- Box item: ' + it.title + ' (x' + qty + ', ' + s.formatMoney(it.price_minor || 0, mctx.routeMarket) + ')');
      });
      (standaloneItems || []).forEach(function (it) {
        if (!it || it.fulfillment_type === 'mto_bespoke') return;
        lines.push('- Standalone: ' + it.title + ' (' + s.formatMoney(it.price_minor || 0, mctx.routeMarket) + ')');
      });
      return lines.join('\n');
    }

    function renderPostcodeUi(st) {
      var mctx = getMarketCtx(st.market);
      var labelEl = root.querySelector('[data-sv-cart-postcode-label]');
      var inputEl = root.querySelector('[data-sv-cart-postcode-input]');
      var badgeEl = root.querySelector('[data-sv-cart-postcode-status]');
      var noteEl = root.querySelector('[data-sv-cart-postcode-note]');

      if (labelEl) labelEl.textContent = mctx.postcodeLabel;
      if (inputEl) {
        inputEl.placeholder = mctx.postcodePlaceholder;
        if (document.activeElement !== inputEl && inputEl.value !== quoteState.postalCode) {
          inputEl.value = quoteState.postalCode;
        }
      }

      var status = quoteState.status;
      if (badgeEl) {
        badgeEl.setAttribute('data-sv-postcode-state', status);
        if (status === 'standard') badgeEl.textContent = 'Standard DDP Verified';
        else if (status === 'remote') badgeEl.textContent = 'Remote Area Surcharge Applies';
        else if (status === 'restricted') badgeEl.textContent = 'Restricted Postcode';
        else badgeEl.textContent = quoteState.timedOutFallback ? 'Unverified · Fail-Open' : 'Urban Baseline';
      }

      if (noteEl) {
        if (status === 'standard') {
          noteEl.textContent = 'Verified standard DDP coverage for ' + quoteState.postalCode + '. No remote area surcharge.';
        } else if (status === 'remote') {
          var rMsg = quoteState.breakdown && quoteState.breakdown.remoteNotice && quoteState.breakdown.remoteNotice.message;
          noteEl.textContent = rMsg || ('Remote carrier surcharge verified for ' + quoteState.postalCode + '. Checkout remains enabled.');
        } else if (status === 'restricted') {
          noteEl.textContent = 'Postal code ' + quoteState.postalCode + ' is outside automated DDP delivery zones.';
        } else if (quoteState.timedOutFallback) {
          noteEl.textContent = 'Live verification timed out (3s fallback). Checkout remains open — final carrier eligibility is verified at checkout.';
        } else {
          noteEl.textContent = 'Urban baseline shown. Enter your ZIP / Postcode to verify Remote Area surcharges and delivery availability before checkout.';
        }
      }
    }

    function renderCombineAndMethodNotices(st, slice) {
      var conflictEl = root.querySelector('[data-sv-shipping-dynamic="combine-conflict"]');
      var methodEl = root.querySelector('[data-sv-shipping-dynamic="method-notice"]');
      var breakdownEl = root.querySelector('[data-sv-cart-group-breakdown]');
      var bd = quoteState.breakdown;

      if (conflictEl) {
        var nextConflict = !!(bd && bd.isCombineConflict);
        var prevConflict = conflictEl.getAttribute('data-sv-conflict-on') === 'true';
        if (nextConflict && !prevConflict) {
          conflictEl.setAttribute('data-sv-conflict-on', 'true');
          conflictEl.innerHTML = '';
          var msg = document.createElement('span');
          msg.textContent = 'Combined non-air dispatch requires Regular and MTO items to use the same shipping method (both Sea or both Air).';
          var acts = document.createElement('div');
          acts.className = 'sv-cart-notice-actions';
          var btnSea = document.createElement('button');
          btnSea.type = 'button';
          btnSea.className = 'sv-cart-notice-btn';
          btnSea.setAttribute('data-sv-align-methods', 'sea');
          btnSea.textContent = 'Align Both to Sea DDP';
          btnSea.addEventListener('click', function () {
            userTouchedMethod.regAir = true;
            userTouchedMethod.mtoAir = true;
            s.dispatchSlice('cartView', { type: 'SET_MARKERS_BATCH', patch: { combine: true, regAir: false, mtoAir: false, mergeAllByAir: false } });
            syncMarkerCheckboxesDom(s.getSlice('cartView').markers);
            scheduleRender();
            setTimeout(function () { triggerCartShippingQuote(true); }, 0);
          });
          var btnAir = document.createElement('button');
          btnAir.type = 'button';
          btnAir.className = 'sv-cart-notice-btn';
          btnAir.setAttribute('data-sv-align-methods', 'air');
          btnAir.textContent = 'Align Both to Air DDP';
          btnAir.addEventListener('click', function () {
            userTouchedMethod.regAir = true;
            userTouchedMethod.mtoAir = true;
            s.dispatchSlice('cartView', { type: 'SET_MARKERS_BATCH', patch: { combine: true, regAir: true, mtoAir: true, mergeAllByAir: false } });
            syncMarkerCheckboxesDom(s.getSlice('cartView').markers);
            scheduleRender();
            setTimeout(function () { triggerCartShippingQuote(true); }, 0);
          });
          acts.appendChild(btnSea);
          acts.appendChild(btnAir);
          conflictEl.appendChild(msg);
          conflictEl.appendChild(acts);
          conflictEl.hidden = false;
        } else if (!nextConflict && prevConflict) {
          conflictEl.setAttribute('data-sv-conflict-on', 'false');
          conflictEl.hidden = true;
        } else if (!nextConflict) {
          conflictEl.hidden = true;
        }
      }

      if (methodEl) {
        var unavail = bd && !bd.isRestricted && !bd.isCombineConflict && Array.isArray(bd.unavailableMethodGroups) ? bd.unavailableMethodGroups : [];
        if (unavail.length > 0) {
          methodEl.innerHTML = '';
          var mSpan = document.createElement('span');
          mSpan.textContent = 'Seasonal Air DDP window active for selected items — Sea DDP is paused for this parcel. Switch to Air DDP to view live rates.';
          var mBtn = document.createElement('button');
          mBtn.type = 'button';
          mBtn.className = 'sv-cart-notice-btn';
          mBtn.setAttribute('data-sv-enable-seasonal-air', 'true');
          mBtn.textContent = 'Enable Air DDP';
          mBtn.addEventListener('click', function () {
            s.dispatchSlice('cartView', { type: 'SET_MARKERS_BATCH', patch: { regAir: true } });
            syncMarkerCheckboxesDom(s.getSlice('cartView').markers);
            render();
            triggerCartShippingQuote(true);
          });
          methodEl.appendChild(mSpan);
          methodEl.appendChild(mBtn);
          methodEl.hidden = false;
        } else if (quoteState.seasonalAirNotice) {
          methodEl.innerHTML = '';
          var nSpan = document.createElement('span');
          nSpan.textContent = quoteState.seasonalAirNotice;
          methodEl.appendChild(nSpan);
          methodEl.hidden = false;
        } else {
          methodEl.hidden = true;
        }
      }

      if (breakdownEl) {
        if (bd && bd.ok && !bd.isRestricted && !bd.isCombineConflict && Array.isArray(bd.groupSummaries) && bd.groupSummaries.length) {
          breakdownEl.innerHTML = '';
          bd.groupSummaries.forEach(function (gs) {
            var line = document.createElement('div');
            line.className = 'sv-cart-group-line';
            var left = document.createElement('span');
            left.textContent = gs.label + (gs.serviceName ? (' · ' + gs.serviceName) : '') + (gs.etaLabel ? (' (' + gs.etaLabel + ')') : '');
            var right = document.createElement('strong');
            right.textContent = gs.free ? 'Base Free' : s.formatMoney(gs.baseMinor, st.market);
            line.appendChild(left);
            line.appendChild(right);
            breakdownEl.appendChild(line);
          });
          breakdownEl.hidden = false;
        } else {
          breakdownEl.hidden = true;
        }
      }
    }

    function refreshBundleOffer(boxItems, market) {
      if (!rt || typeof rt.fetchBundleOfferLive !== 'function') return;
      var firstCol = (boxItems[0] && boxItems[0].collection_id) || '';
      var sig = market + ':' + boxItems.map(function (it) { return (it.product_id || it.sku_id) + '@' + (it.price_minor || 0); }).join(',') + ':' + firstCol;
      if (sig === lastOfferSig) return;
      lastOfferSig = sig;
      var seq = ++offerReqSeq;
      rt.fetchBundleOfferLive({
        market: market,
        collection: firstCol,
        count: boxItems.reduce(function (n, it) { return n + Math.max(1, Number(it.qty || it.quantity || 1)); }, 0),
        items: boxItems
      }).then(function (res) {
        if (seq !== offerReqSeq) return;
        if (res && res.ok && res.data) {
          s.dispatchSlice('cartView', { type: 'SET_QUOTE', quote: res.data });
          render();
        }
      });
    }

    function patchItemList(listEl, rows, market, startThumbIdx, isStandalone) {
      if (!listEl) return startThumbIdx;
      var idx = startThumbIdx;
      var existing = listEl.children;
      for (var i = 0; i < rows.length; i++) {
        var row = rows[i];
        var it = row.it;
        var imgUrl = row.imgUrl;
        var isEager = idx < 6;
        idx++;
        var li = existing[i];
        if (!li) {
          li = document.createElement('li');
          li.className = 'sv-cart-item-row';
          var left = document.createElement('div');
          left.className = 'sv-cart-item-left';
          var img = document.createElement('img');
          img.className = 'sv-cart-thumb';
          img.width = 44;
          img.height = 44;
          left.appendChild(img);
          var txt = document.createElement('span');
          left.appendChild(txt);
          var right = document.createElement('strong');
          right.setAttribute('data-sv-zone', 'z1');
          var ctr = document.createElement('div');
          ctr.className = 'sv-cart-row-ctrl';
          ctr.innerHTML = '<span class="sv-cart-stepper" data-sv-row-stepper>'
            + '<button type="button" class="sv-cart-qty-btn" data-sv-row-dec aria-label="Decrease quantity">\u2212</button>'
            + '<span class="sv-cart-qty-val" data-sv-row-qty aria-live="polite">1</span>'
            + '<button type="button" class="sv-cart-qty-btn" data-sv-row-inc aria-label="Increase quantity">+</button></span>'
            + '<button type="button" class="sv-cart-remove-btn" data-sv-row-remove>Remove</button>';
          li.appendChild(left);
          li.appendChild(ctr);
          li.appendChild(right);
          listEl.appendChild(li);
        }
        var rowKey = [isEager ? 'E' : 'L', it.sku_id, it.price_minor, it.qty, row.ft || it.fulfillment_type, imgUrl, market].join(':');
        if (li.getAttribute('data-sv-row-sig') === rowKey) continue;
        li.setAttribute('data-sv-row-sig', rowKey);
        var imgNode = li.querySelector('img.sv-cart-thumb');
        var txtNode = li.querySelector('.sv-cart-item-left > span');
        var priceNode = li.querySelector(':scope > strong');
        var rowQty = Math.max(1, Number(it.qty || 1));
        li.setAttribute('data-sv-sku', String(it.sku_id));
        li.setAttribute('data-sv-src', isStandalone ? 'standalone' : 'box');
        li.setAttribute('data-sv-qty', String(rowQty));
        li.setAttribute('data-sv-line-minor', String((Number(it.price_minor) || 0) * rowQty));
        var qtyValEl = li.querySelector('[data-sv-row-qty]');
        if (qtyValEl) qtyValEl.textContent = String(rowQty);
        var stepEl = li.querySelector('[data-sv-row-stepper]');
        if (stepEl) stepEl.hidden = (it.fulfillment_type === 'mto_bespoke');
        if (imgNode) {
          imgNode.alt = it.title || '';
          imgNode.width = 44;
          imgNode.height = 44;
          var fb = cdnAsset(it.fulfillment_type === 'air_only' ? 'sv-copy/samples/scene-choco-4000k.webp' : 'sv-copy/samples/pool5-monogram-4000k.webp');
          imgNode.toggleAttribute('data-sv-photo-pending', !imgUrl);
          if (!imgUrl) {
            imgNode.onerror = null;
            imgNode.alt = '';
            imgNode.title = 'Product photo pending';
            ['src', 'srcset', 'sizes', 'data-sv-bound-url', 'data-sv-fallback-src', 'data-sv-img-failed'].forEach(function (attr) { imgNode.removeAttribute(attr); });
          } else if (imgNode.getAttribute('data-sv-bound-url') !== imgUrl) {
            imgNode.removeAttribute('title');
            imgNode.setAttribute('data-sv-bound-url', imgUrl);
            if (rt && typeof rt.apply4kResponsiveImage === 'function') {
              rt.apply4kResponsiveImage(imgNode, imgUrl, { slot: 'cart-thumb', eager: isEager, fallbackSrc: fb });
            } else {
              imgNode.setAttribute('loading', isEager ? 'eager' : 'lazy');
              imgNode.setAttribute('decoding', 'async');
              imgNode.src = imgUrl;
              imgNode.onerror = function () {
                if (!this.dataset.svFallbackTried) { this.dataset.svFallbackTried = '1'; this.src = fb; }
              };
            }
          }
        }
        if (txtNode) {
          txtNode.textContent = [it.title, it.engraving_text && String(it.engraving_text).slice(0, 24), it.finish].filter(Boolean).join(' · ') + ' ';
          if (rt && typeof rt.renderFulfillmentBadge === 'function') {
            txtNode.appendChild(rt.renderFulfillmentBadge(isStandalone ? it.fulfillment_type : row.ft, it));
          }
        }
        if (priceNode) {
          priceNode.setAttribute('data-sv-zone', 'z1');
          priceNode.textContent = (isStandalone && it.price_minor === 0)
            ? (s.formatMoney(0, market) + ' Pre-Auth')
            : s.formatMoney((Number(it.price_minor) || 0) * rowQty, market);
        }
      }
      while (listEl.children.length > rows.length) {
        listEl.removeChild(listEl.lastElementChild);
      }
      return idx;
    }

    var cartRenderRaf = 0;
    var cartInitialMounted = false;
    var renderQueued = false;
    function scheduleRender() {
      if (renderQueued) return;
      renderQueued = true;
      Promise.resolve().then(function () {
        renderQueued = false;
        render(false);
      });
    }

    function render(syncFull) {
      var st = s.getState();
      if (rt && typeof rt.syncHeaderMarketSelect === 'function') {
        rt.syncHeaderMarketSelect(st.market);
      }
      if (st.market !== lastMarketSeen) {
        lastMarketSeen = st.market;
        s.dispatchSlice('cartView', { type: 'SET_SAMPLES', samples: [] });
        s.dispatchSlice('cartView', { type: 'PICK_SAMPLE', sampleId: '' });
        lastOfferSig = '';
        quoteState.postalCode = rt && typeof rt.readSessionPostcode === 'function' ? rt.readSessionPostcode(st.market) : '';
        quoteState.status = 'unverified';
        quoteState.breakdown = null;
        quoteState.seasonalAirNotice = '';
        if (rt && typeof rt.fetchBundlePoolLive === 'function') {
          rt.fetchBundlePoolLive(st.market, 4).then(function () { render(); });
        }
        hydrateCartPrivilege(st.market);
      }

      root.setAttribute('data-sv-quote-timeout', quoteState.timedOutFallback ? 'true' : 'false');

      var slice = s.getSlice('cartView') || {
        samples: [],
        selectedSampleId: '',
        standalone: st.market === 'en-ca' ? DEFAULT_CA_STANDALONE : DEFAULT_STANDALONE,
        markers: { combine: false, regAir: false, mtoAir: false, mergeAllByAir: false, seaCarrier: '' }
      };

      /* Single source of truth: every visible line (box + independent) is built once here; totals are derived from the same rows. */
      var qtyMap = slice.qty || {};
      var removedMap = slice.removed || {};
      function lineQty(it, forceOne) {
        if (forceOne) return 1;
        var k = String((it && (it.sku_id || it.product_id)) || '');
        return Math.max(1, Math.min(9, Number(qtyMap[k] || (it && (it.qty || it.quantity)) || 1)));
      }
      function lineMinor(it) { return (Number(it && it.price_minor) || 0) * Math.max(1, Number((it && it.qty) || 1)); }
      var boxItems = getEffectiveBoxItems(st).map(function (it) { return Object.assign({}, it, { qty: lineQty(it) }); });
      var compState = getActiveCompanionState(st, slice, boxItems);
      var boxKeys = Object.create(null);
      boxItems.forEach(function (it) { if (it.sku_id) boxKeys[String(it.sku_id)] = 1; if (it.product_id) boxKeys[String(it.product_id)] = 1; });
      var standaloneBase = st.market === 'en-ca'
        ? (slice.standalone || []).filter(function (it) { return it && it.fulfillment_type !== 'air_only'; })
        : (slice.standalone || DEFAULT_STANDALONE);
      var standaloneItems = standaloneBase.filter(function (it) {
        return it && !removedMap[String(it.sku_id)] && !boxKeys[String(it.sku_id)] && !(it.product_id && boxKeys[String(it.product_id)]);
      }).map(function (it) { return Object.assign({}, it, { qty: lineQty(it, it.fulfillment_type === 'mto_bespoke') }); });

      /* Frame 1 (Fast Summary & Controls <= 15ms) */
      var usSeaWrap = root.querySelector('[data-sv-cart-us-sea-wrap]');
      if (usSeaWrap) usSeaWrap.hidden = st.market !== 'en-us' || !!(slice.markers && slice.markers.mergeAllByAir);
      var activeMarkerIds = computeActiveMarkerIds(slice.markers || {}, st.market);
      syncMarkersToStorefront(activeMarkerIds);

      var repricedBox = (rt && typeof rt.repriceBoxSlotsForMarket === 'function')
        ? rt.repriceBoxSlotsForMarket(boxItems, st.market, slice.bundleQuote)
        : null;
      var boxRowItems = (repricedBox && repricedBox.slots) ? repricedBox.slots : boxItems;
      var standaloneRowItems = standaloneItems.map(function (rawStIt) {
        return (rt && typeof rt.repriceBoxSlotsForMarket === 'function')
          ? (Object.assign({}, rt.repriceBoxSlotsForMarket([rawStIt], st.market).slots[0] || rawStIt, { qty: rawStIt.qty }))
          : rawStIt;
      });
      var subtotalMinor = boxRowItems.reduce(function (n, it) { return n + lineMinor(it); }, 0)
        + standaloneRowItems.reduce(function (n, it) { return n + lineMinor(it); }, 0);
      var discountMinor = repricedBox
        ? repricedBox.discount_minor
        : ((slice.bundleQuote && typeof slice.bundleQuote.discount_minor === 'number') ? slice.bundleQuote.discount_minor : 0);
      var itemsFinalMinor = Math.max(0, subtotalMinor - discountMinor);
      if (rt && typeof rt.syncBoxTotalDisplays === 'function' && repricedBox) {
        rt.syncBoxTotalDisplays(repricedBox);
      }
      var boxHeaderQty = boxRowItems.reduce(function (n, it) { return n + Math.max(1, Number((it && (it.qty || it.quantity)) || 1)); }, 0);
      var standaloneHeaderQty = standaloneRowItems.reduce(function (n, it) { return n + Math.max(1, Number((it && (it.qty || it.quantity)) || 1)); }, 0);
      var totalHeaderQty = boxHeaderQty + standaloneHeaderQty;
      if (rt && typeof rt.syncHeaderCartCount === 'function') {
        rt.syncHeaderCartCount(totalHeaderQty);
      } else {
        var hdrTxt = String(totalHeaderQty);
        Array.prototype.forEach.call(document.querySelectorAll('[data-sv-cart-count]'), function (el) {
          if (el.textContent !== hdrTxt) el.textContent = hdrTxt;
        });
      }

      var bd = quoteState.breakdown;
      var showRemoteRow = quoteState.status === 'remote' && bd && bd.isRemoteArea;
      var baseShipMinor = (bd && bd.ok && !bd.isRestricted && !bd.isCombineConflict && bd.groupSummaries.length)
        ? bd.baseShippingMinor
        : 0;
      var remoteSurchargeMinor = showRemoteRow ? (bd.remoteSurchargeMinor || 0) : 0;
      var estimatedTotalMinor = itemsFinalMinor + baseShipMinor + remoteSurchargeMinor;

      var subEl = root.querySelector('[data-sv-cart-subtotal]');
      var discEl = root.querySelector('[data-sv-cart-discount]');
      var compRowEl = root.querySelector('[data-sv-cart-companion-row]');
      var compPriceEl = root.querySelector('[data-sv-cart-companion-price]');
      var baseShipEl = root.querySelector('[data-sv-cart-base-shipping]');
      var remoteRowEl = root.querySelector('[data-sv-cart-remote-row]');
      var remoteValEl = root.querySelector('[data-sv-cart-remote-surcharge]');
      var remoteNoteEl = root.querySelector('[data-sv-cart-remote-note]');
      var totEl = root.querySelector('[data-sv-cart-total]');

      if (subEl) subEl.textContent = s.formatMoney(subtotalMinor, st.market);
      if (discEl) discEl.textContent = '-' + s.formatMoney(discountMinor, st.market);
      if (compRowEl) compRowEl.hidden = !compState.eligible;
      if (compPriceEl && compState.eligible) compPriceEl.textContent = s.formatMoney(0, st.market);
      if (baseShipEl) {
        if (quoteState.status === 'restricted') {
          baseShipEl.textContent = 'Unavailable';
        } else if (bd && bd.isCombineConflict) {
          baseShipEl.textContent = 'Select matching method';
        } else if (bd && bd.ok && bd.groupSummaries.length) {
          baseShipEl.textContent = bd.allBaseFree ? 'Free' : s.formatMoney(baseShipMinor, st.market);
        } else {
          baseShipEl.textContent = quoteState.timedOutFallback ? 'Calculated at checkout' : 'Calculating...';
        }
      }
      if (remoteRowEl) remoteRowEl.hidden = !showRemoteRow;
      if (remoteNoteEl) remoteNoteEl.hidden = !showRemoteRow;
      if (remoteValEl && showRemoteRow) {
        remoteValEl.textContent = remoteSurchargeMinor > 0
          ? s.formatMoney(remoteSurchargeMinor, st.market)
          : (bd.remoteFeeLookupRequired ? 'Carrier check' : s.formatMoney(0, st.market));
      }
      if (totEl) totEl.textContent = s.formatMoney(estimatedTotalMinor, st.market);

      renderPostcodeUi(st);
      if (syncFull || !cartInitialMounted) {
        renderCombineAndMethodNotices(st, slice);
        setCheckoutLocked(quoteState.status === 'restricted', quoteState.postalCode);
      } else {
        setTimeout(function () {
          renderCombineAndMethodNotices(st, slice);
          setCheckoutLocked(quoteState.status === 'restricted', quoteState.postalCode);
        }, 20);
      }

      function renderListsAndSecondary() {
        var boxEligible = boxItems.every(function (it) { return it.bundle_eligible !== false; });
        var slotsEl = root.querySelector('[data-sv-cart-mini-slots]');
        if (slotsEl) {
          var slotsSig = String(boxItems.length);
          if (slotsEl.getAttribute('data-sv-slots-sig') !== slotsSig) {
            slotsEl.setAttribute('data-sv-slots-sig', slotsSig);
            slotsEl.innerHTML = '';
            for (var i = 0; i < 6; i++) {
              var pip = document.createElement('span');
              pip.className = 'sv-cart-slot-pip' + (i < boxItems.length ? ' is-filled' : '');
              slotsEl.appendChild(pip);
            }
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
              var nextZ4 = boxItems.length < 3
                ? ('Add ' + (3 - boxItems.length) + ' more eligible piece(s) to unlock 5% <span translate="no" class="notranslate">Bundle</span> Box savings.')
                : (boxItems.length === 3
                  ? 'Add 1 more eligible piece to unlock 8% <span translate="no" class="notranslate">Bundle</span> Box savings.'
                  : ('Add ' + (6 - boxItems.length) + ' more eligible piece(s) to unlock 10% <span translate="no" class="notranslate">Bundle</span> Box savings.'));
              if (z4Span.innerHTML !== nextZ4) z4Span.innerHTML = nextZ4;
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

        var visibleThumbIdx = 0;
        var boxList = root.querySelector('[data-sv-cart-box-items]');
        if (boxList) {
          var resolvedBoxRows = boxRowItems.map(function (it) {
            var imgUrl = (rt && typeof rt.resolveItemImage === 'function') ? rt.resolveItemImage(it) : it.image;
            var resolvedFt = (rt && typeof rt.resolveItemFulfillment === 'function') ? rt.resolveItemFulfillment(it) : it.fulfillment_type;
            if (it.finish || it.engraving_text) resolvedFt = 'mto_express';
            return { it: it, imgUrl: imgUrl || cdnAsset('sv-copy/samples/pool5-monogram-4000k.webp'), ft: resolvedFt };
          });
          var boxSig = resolvedBoxRows.map(function (r, idx) {
            return [idx < 6 ? 'E' : 'L', r.it.sku_id, r.it.price_minor, r.it.qty, r.it.engraving_text, r.it.finish, r.ft, r.imgUrl, st.market].join(':');
          }).join('|');
          if (boxList.getAttribute('data-sv-list-sig') !== boxSig) {
            boxList.setAttribute('data-sv-list-sig', boxSig);
            visibleThumbIdx = patchItemList(boxList, resolvedBoxRows, st.market, visibleThumbIdx, false);
          } else {
            visibleThumbIdx += resolvedBoxRows.length;
          }
        }

        var standaloneList = root.querySelector('[data-sv-cart-standalone-items]');
        if (standaloneList) {
          var resolvedStandaloneRows = standaloneRowItems.map(function (it) {
            if (it.sku_id === 'SV-MTO-NICHE-01') return { it: it, imgUrl: cdnAsset('sv-copy/samples/sv-mto-wall-niche-card-1x1.webp') };
            var sImgUrl = (it.fulfillment_type === 'mto_bespoke' && it.image) ? it.image
              : ((rt && typeof rt.resolveItemImage === 'function') ? rt.resolveItemImage(it) : it.image);
            return { it: it, imgUrl: sImgUrl || cdnAsset(it.fulfillment_type === 'air_only' ? 'sv-copy/samples/scene-choco-4000k.webp' : 'sv-copy/samples/pool5-monogram-4000k.webp') };
          });
          var standaloneSig = resolvedStandaloneRows.map(function (r, idx) {
            return [(visibleThumbIdx + idx) < 6 ? 'E' : 'L', r.it.sku_id, r.it.price_minor, r.it.qty, r.it.fulfillment_type, r.imgUrl, st.market].join(':');
          }).join('|');
          if (standaloneList.getAttribute('data-sv-list-sig') !== standaloneSig) {
            standaloneList.setAttribute('data-sv-list-sig', standaloneSig);
            visibleThumbIdx = patchItemList(standaloneList, resolvedStandaloneRows, st.market, visibleThumbIdx, true);
          }
        }

        (function auditCart() {
          var rowsEls = root.querySelectorAll('li[data-sv-sku]');
          var qtySum = 0, billable = 0;
          Array.prototype.forEach.call(rowsEls, function (li) {
            qtySum += Number(li.getAttribute('data-sv-qty')) || 0;
            billable += Number(li.getAttribute('data-sv-line-minor')) || 0;
          });
          var subNode = root.querySelector('[data-sv-cart-subtotal]');
          var okAudit = qtySum === totalHeaderQty && billable === subtotalMinor
            && (!subNode || subNode.textContent === s.formatMoney(billable, st.market));
          root.setAttribute('data-sv-cart-reconciled', okAudit ? 'true' : 'false');
          global.__svCartAudit = { ok: okAudit, rows: rowsEls.length, visibleQtySum: qtySum, headerQty: totalHeaderQty, billableMinor: billable, subtotalMinor: subtotalMinor, subtotalText: subNode ? subNode.textContent : '' };
        })();

        var perkLabel = root.querySelector('[data-sv-cart-perk-label]');
        if (perkLabel) perkLabel.textContent = st.market === 'en-ca' ? 'Studio Companion Perk' : 'S1 Companion Slot';
        var zeroCurrEl = root.querySelector('[data-sv-cart-zero-currency]');
        if (zeroCurrEl) zeroCurrEl.textContent = s.formatMoney(0, st.market);

        var ukRuler = root.querySelector('[data-sv-cart-uk-ruler]');
        var ukStatus = root.querySelector('[data-sv-cart-uk-status]');
        var ukFill = root.querySelector('[data-sv-cart-uk-fill]');
        if (ukRuler) {
          var isUk = st.market === 'en-gb';
          ukRuler.hidden = !isUk;
          if (isUk) {
            var ratio = Math.min(1, itemsFinalMinor / 13500);
            if (ukFill) ukFill.style.transform = 'scaleX(' + ratio.toFixed(3) + ')';
            if (ukStatus) {
              ukStatus.textContent = itemsFinalMinor <= 13500
                ? ('Safe: ' + s.formatMoney(13500 - itemsFinalMinor, 'en-gb') + ' below £135 UK duty-free cap')
                : 'Exceeds £135 cap — consider splitting into two boxes';
            }
          }
        }

        var privGroup = root.querySelector('[data-sv-cart-privilege]');
        var privWall = root.querySelector('[data-sv-cart-priv-wall]');
        var privGuard = root.querySelector('[data-sv-cart-priv-lane-guard]');
        var privStatus = root.querySelector('[data-sv-cart-priv-status]');
        if (privGroup) {
          privGroup.hidden = !!privState.failOpen;
        }
        if (!privState.failOpen && privStatus) {
          var zStr = s.formatMoney(0, st.market);
          if (compState.eligible && compState.sample) {
            privStatus.textContent = 'Option A active: ' + compState.sample.title + ' (' + zStr + ') ships inside Box #1 alongside Routine Saving (excluded from 4/5/6 sea-perk threshold).';
          } else if (compState.active && !compState.compatible) {
            privStatus.textContent = 'Lane check paused companion dispatch until shipping lane matches.';
          } else if (compState.active && compState.paidCount < compState.minCount) {
            privStatus.textContent = 'Pre-selected ' + compState.sample.title + ' (' + zStr + '). Add ' + (compState.minCount - compState.paidCount) + ' more paid piece(s) to unlock.';
          } else {
            privStatus.textContent = 'Option A: syncs alongside 5% / 8% / 10% Routine Saving without counting toward paid tier or 4/5/6 sea thresholds.';
          }
        }
        if (!privState.failOpen && privGuard) {
          var showGuard = !!(compState.active && !compState.compatible && compState.sample);
          privGuard.hidden = !showGuard;
          if (showGuard) {
            var guardSig = st.market + '|' + compState.sample.sample_id + '|' + (slice.samples || []).length;
            if (privGuard.getAttribute('data-sv-guard-sig') !== guardSig) {
              privGuard.setAttribute('data-sv-guard-sig', guardSig);
              privGuard.innerHTML = '';
              var gText = document.createElement('span');
              gText.textContent = 'Lane mismatch: "' + compState.sample.title + '" requires Air DDP and is blocked from a pure-Sea parcel to prevent unexpected split air fees. Choose a Sea-eligible companion or switch this parcel to Air DDP.';
              var gActs = document.createElement('div');
              gActs.className = 'sv-cart-priv-lane-actions';
              var seaAlt = (slice.samples || []).filter(function (cand) {
                return cand && cand.sample_id !== compState.sample.sample_id &&
                  rt && typeof rt.isCompanionLaneCompatible === 'function' &&
                  rt.isCompanionLaneCompatible(cand, compState.prefs, boxItems);
              })[0] || null;
              var swBtn = document.createElement('button');
              swBtn.type = 'button';
              swBtn.className = 'sv-cart-priv-btn is-active';
              swBtn.setAttribute('data-sv-priv-switch-sea', 'true');
              swBtn.textContent = seaAlt ? ('Switch to Sea Companion (' + seaAlt.title + ')') : 'Remove Air-Only Companion';
              swBtn.addEventListener('click', function () {
                if (seaAlt) {
                  preselectCartSample(seaAlt, st.market, boxItems, slice.markers);
                } else {
                  if (rt && typeof rt.clearPrivilegeS1Claim === 'function') rt.clearPrivilegeS1Claim(st.market);
                  s.dispatchSlice('cartView', { type: 'PICK_SAMPLE', sampleId: '' });
                  scheduleRender();
                  setTimeout(function () { triggerCartShippingQuote(true); }, 0);
                }
              });
              var airBtn = document.createElement('button');
              airBtn.type = 'button';
              airBtn.className = 'sv-cart-priv-btn';
              airBtn.setAttribute('data-sv-priv-upgrade-air', 'true');
              airBtn.textContent = 'Upgrade Parcel to Air DDP';
              airBtn.addEventListener('click', function () {
                s.dispatchSlice('cartView', { type: 'SET_MARKERS_BATCH', patch: { mergeAllByAir: true } });
                syncMarkerCheckboxesDom(s.getSlice('cartView').markers);
                scheduleRender();
                setTimeout(function () { triggerCartShippingQuote(true); }, 0);
              });
              gActs.appendChild(swBtn);
              gActs.appendChild(airBtn);
              privGuard.appendChild(gText);
              privGuard.appendChild(gActs);
            }
          }
        }
        if (!privState.failOpen && privWall) {
          var wallSamples = (Array.isArray(slice.samples) ? slice.samples : []).slice();
          if (compState.sample && !wallSamples.some(function (x) { return x && x.sample_id === compState.sample.sample_id; })) {
            wallSamples.unshift(compState.sample);
          }
          var privSig = st.market + '|' + (compState.sample ? compState.sample.sample_id : '') + '|' + wallSamples.map(function (x) { return x.sample_id; }).join(',');
          if (privWall.getAttribute('data-sv-priv-sig') !== privSig) {
            privWall.setAttribute('data-sv-priv-sig', privSig);
            privWall.innerHTML = '';
            var zeroText = s.formatMoney(0, st.market);
            if (!wallSamples.length) {
              var cal = document.createElement('div');
              cal.className = 'sv-cart-priv-calibration';
              var calTxt = document.createElement('span');
              calTxt.textContent = 'Batch Calibration · Next Market Lot in Preparation — ' + zeroText + ' S1 companions attach automatically once open.';
              var calLink = document.createElement('a');
              calLink.href = (st.market === 'en-gb' || st.market === 'en-ca') ? ('/' + st.market + '/pages/privilege') : '/pages/privilege';
              calLink.textContent = 'View Privilege Hub';
              cal.appendChild(calTxt);
              cal.appendChild(calLink);
              privWall.appendChild(cal);
            } else {
              wallSamples.forEach(function (sample) {
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'sv-cart-priv-btn' + (compState.sample && sample.sample_id === compState.sample.sample_id ? ' is-active' : '');
                btn.setAttribute('data-sv-cart-priv-pick', sample.sample_id);
                btn.textContent = sample.title + ' (' + zeroText + ')';
                btn.addEventListener('click', function () {
                  preselectCartSample(sample, st.market, boxItems, slice.markers);
                });
                privWall.appendChild(btn);
              });
            }
          }
        }

        if (cartInitialMounted) {
          setTimeout(function () { refreshBundleOffer(boxItems, st.market); }, 0);
        } else {
          refreshBundleOffer(boxItems, st.market);
        }
      }

      if (syncFull || !cartInitialMounted) {
        cartInitialMounted = true;
        renderListsAndSecondary();
        root.setAttribute('data-sv-cart-ready', 'true');
      } else {
        if (cartRenderRaf && global.cancelAnimationFrame) global.cancelAnimationFrame(cartRenderRaf);
        if (global.requestAnimationFrame) {
          cartRenderRaf = global.requestAnimationFrame(function () {
            cartRenderRaf = 0;
            renderListsAndSecondary();
          });
        } else {
          renderListsAndSecondary();
        }
      }
    }

    function preselectCartSample(sample, market, boxItems, markers) {
      if (!sample) return;
      rtReady.then(function (rta) {
        var activeRt = rta || rt;
        var mctx = activeRt.resolveMarketContext(market);
        var prefs = resolveCartShippingPrefs(markers);
        var lane = (prefs.mergeAllByAir || prefs.regularMethod === 'air') ? 'air' : 'sea';
        var paidCount = (boxItems || []).reduce(function (n, it) { return n + Math.max(1, Number((it && (it.qty || it.quantity)) || 1)); }, 0);
        if (!activeRt.postPrivilegePreselect) return;
        activeRt.postPrivilegePreselect({
          market: mctx.workerMarket,
          country: mctx.country,
          currency: mctx.currency,
          sample_id: sample.sample_id,
          box_eligible_count: paidCount,
          box_shipping_lane: lane,
          idempotency_key: 'svcart_' + mctx.workerMarket + '_' + sample.sample_id + '_' + Date.now()
        }).then(function (res) {
          if (res && res.ok && res.data && res.data.ok) {
            if (typeof activeRt.writePrivilegeS1Claim === 'function') {
              activeRt.writePrivilegeS1Claim(mctx.routeMarket, Object.assign({}, res.data, { sample: sample, ext_json: sample.ext_json }));
            }
            s.dispatchSlice('cartView', { type: 'PICK_SAMPLE', sampleId: sample.sample_id });
            scheduleRender();
            setTimeout(function () { triggerCartShippingQuote(true); }, 0);
          } else if (res && res.status === 409) {
            s.dispatchSlice('cartView', { type: 'PICK_SAMPLE', sampleId: sample.sample_id });
            scheduleRender();
          } else {
            privState.failOpen = true;
            scheduleRender();
          }
        });
      });
    }

    function hydrateCartPrivilege(market) {
      rtReady.then(function (rta) {
        var activeRt = rta || rt;
        if (!activeRt || typeof activeRt.fetchPrivilegeHub !== 'function') return;
        var existingClaim = typeof activeRt.readPrivilegeS1Claim === 'function' ? activeRt.readPrivilegeS1Claim(market) : null;
        activeRt.fetchPrivilegeHub(market).then(function (res) {
          if (res && res.ok && res.data && res.data.ok) {
            privState.failOpen = false;
            var samples = Array.isArray(res.data.samples) ? res.data.samples : [];
            s.dispatchSlice('cartView', { type: 'SET_SAMPLES', samples: samples });
            if (existingClaim && existingClaim.sample_id) {
              s.dispatchSlice('cartView', { type: 'PICK_SAMPLE', sampleId: existingClaim.sample_id });
              setTimeout(function () { triggerCartShippingQuote(true); }, 0);
            }
          } else {
            privState.failOpen = true;
          }
          scheduleRender();
        }).catch(function () {
          privState.failOpen = true;
          scheduleRender();
        });
      });
    }

    function triggerCartShippingQuote(immediate, extraOpts) {
      if (!rt || typeof rt.fetchShippingV2 !== 'function') return Promise.resolve({ ok: false });
      extraOpts = extraOpts || {};
      var st = s.getState();
      var slice = s.getSlice('cartView') || { markers: {} };
      var markersObj = slice.markers || {};
      var boxItems = getEffectiveBoxItems(st);
      var compState = getActiveCompanionState(st, slice, boxItems);
      var quoteCompanionItem = (compState.eligible && compState.sample && compState.sample.product_id)
        ? { product_id: compState.sample.product_id, quantity: 1, price: 0, grams: Number(compState.sample.grams || 200) }
        : null;
      var trimmedPostcode = String(quoteState.postalCode || '').replace(/\s+/g, ' ').trim();
      var seq = ++quoteState.reqSeq;

      return rt.fetchShippingV2({
        immediate: !!immediate,
        bypassCache: !!extraOpts.bypassCache,
        market: st.market,
        postalCode: trimmedPostcode,
        items: boxItems,
        quoteCompanionItem: quoteCompanionItem,
        markers: global.__svCartActiveMarkerIds || [],
        markersObj: markersObj,
        seaCarrier: markersObj.seaCarrier || ''
      }).then(function (res) {
        if (seq !== quoteState.reqSeq) return res;
        if (!res || !res.ok || !res.data || res.data.ok !== true) {
          quoteState.status = 'unverified';
          quoteState.breakdown = null;
          quoteState.rawQuote = null;
          quoteState.timedOutFallback = true;
          if (global.SVFxSfx2Components && typeof global.SVFxSfx2Components.handleWorkerTimeout === 'function') {
            global.SVFxSfx2Components.handleWorkerTimeout();
          }
          scheduleRender();
          return res;
        }
        quoteState.timedOutFallback = false;
        quoteState.rawQuote = res.data;
        var bd = rt.parseQuoteBreakdown(res.data, {
          market: st.market,
          seaCarrier: markersObj.seaCarrier || ''
        });
        quoteState.breakdown = bd;

        /* Mode 5: Seasonal Air-only adaptation when user has not explicitly forced Sea */
        if (!bd.isRestricted && !bd.isCombineConflict && bd.unavailableMethodGroups.length > 0 && !extraOpts._autoRetried) {
          var patch = {};
          var shouldRetry = false;
          bd.unavailableMethodGroups.forEach(function (ug) {
            if (ug.availableMethods.indexOf('air') !== -1) {
              if ((ug.groupKey === 'regular' || ug.groupKey === 'combinedNonAir') && !userTouchedMethod.regAir && !markersObj.regAir) {
                patch.regAir = true;
                shouldRetry = true;
              }
              if ((ug.groupKey === 'onDemand' || ug.groupKey === 'combinedNonAir') && !userTouchedMethod.mtoAir && !markersObj.mtoAir) {
                patch.mtoAir = true;
                shouldRetry = true;
              }
            }
          });
          if (shouldRetry) {
            quoteState.seasonalAirNotice = 'Seasonal Air DDP window active for holiday items — automatically switched to Air DDP quote.';
            s.dispatchSlice('cartView', { type: 'SET_MARKERS_BATCH', patch: patch });
            syncMarkerCheckboxesDom(s.getSlice('cartView').markers);
            scheduleRender();
            return triggerCartShippingQuote(true, { _autoRetried: true });
          }
        } else if (bd.unavailableMethodGroups.length === 0 && !markersObj.regAir && !markersObj.mtoAir) {
          quoteState.seasonalAirNotice = '';
        }

        if (!trimmedPostcode) {
          quoteState.status = 'unverified';
        } else if (bd.isRestricted) {
          quoteState.status = 'restricted';
        } else if (bd.isRemoteArea) {
          quoteState.status = 'remote';
        } else {
          quoteState.status = 'standard';
        }
        scheduleRender();
        return res;
      });
    }

    d.registerTemplate('cart-v2', {
      mount: function () {
        root.addEventListener('click', function (e) {
          var b = e.target && e.target.closest ? e.target.closest('[data-sv-row-dec],[data-sv-row-inc],[data-sv-row-remove]') : null;
          if (!b) return;
          var li = b.closest('li[data-sv-sku]');
          if (!li) return;
          var sku = li.getAttribute('data-sv-sku');
          var src = li.getAttribute('data-sv-src');
          var cur = Number(li.getAttribute('data-sv-qty')) || 1;
          var stNow = s.getState();
          function removeRow() {
            if (src === 'box') { s.removeSlot(sku, stNow.active_box_id); s.dispatchSlice('cartView', { type: 'SET_QTY', sku: sku, qty: 0 }); }
            else s.dispatchSlice('cartView', { type: 'REMOVE_STANDALONE', sku: sku });
          }
          if (b.hasAttribute('data-sv-row-remove')) removeRow();
          else if (b.hasAttribute('data-sv-row-inc')) { if (cur < 9) s.dispatchSlice('cartView', { type: 'SET_QTY', sku: sku, qty: cur + 1 }); }
          else if (cur > 1) s.dispatchSlice('cartView', { type: 'SET_QTY', sku: sku, qty: cur - 1 });
          else removeRow();
          scheduleRender();
          setTimeout(function () { triggerCartShippingQuote(true); }, 0);
        });
        Array.prototype.forEach.call(root.querySelectorAll('[data-sv-marker-toggle]'), function (cb) {
          cb.addEventListener('change', function () {
            var key = cb.getAttribute('data-sv-marker-toggle');
            if (key === 'regAir') userTouchedMethod.regAir = true;
            if (key === 'mtoAir') userTouchedMethod.mtoAir = true;
            if (key !== 'regAir' && key !== 'mtoAir') quoteState.seasonalAirNotice = '';
            s.dispatchSlice('cartView', { type: 'SET_MARKER', key: key, value: !!cb.checked });
            scheduleRender();
            setTimeout(function () { triggerCartShippingQuote(true); }, 0);
          });
        });

        var seaSel = root.querySelector('[data-sv-marker-sea-carrier]');
        if (seaSel) {
          seaSel.addEventListener('change', function () {
            s.dispatchSlice('cartView', { type: 'SET_MARKER', key: 'seaCarrier', value: seaSel.value || '' });
            scheduleRender();
            setTimeout(function () { triggerCartShippingQuote(true); }, 0);
          });
        }

        var pcInput = root.querySelector('[data-sv-cart-postcode-input]');
        var pcCheckBtn = root.querySelector('[data-sv-cart-postcode-check]');
        if (pcInput) {
          pcInput.value = quoteState.postalCode;
          pcInput.addEventListener('input', function () {
            if (postcodeTimer) clearTimeout(postcodeTimer);
            quoteState.reqSeq++;
            quoteState.postalCode = String(pcInput.value || '').replace(/\s+/g, ' ').trim();
            if (rt && typeof rt.writeSessionPostcode === 'function') {
              rt.writeSessionPostcode(s.getState().market, quoteState.postalCode);
            }
            /* Instant unlock on edit to prevent stale restricted lock */
            quoteState.status = 'unverified';
            quoteState.timedOutFallback = false;
            setCheckoutLocked(false, '');
            renderPostcodeUi(s.getState());
            postcodeTimer = setTimeout(function () {
              postcodeTimer = null;
              triggerCartShippingQuote(true);
            }, 350);
          });
          pcInput.addEventListener('keydown', function (e) {
            if (e && e.key === 'Enter') {
              e.preventDefault();
              if (postcodeTimer) { clearTimeout(postcodeTimer); postcodeTimer = null; }
              quoteState.postalCode = String(pcInput.value || '').replace(/\s+/g, ' ').trim();
              if (rt && typeof rt.writeSessionPostcode === 'function') {
                rt.writeSessionPostcode(s.getState().market, quoteState.postalCode);
              }
              triggerCartShippingQuote(true);
            }
          });
        }
        if (pcCheckBtn && pcInput) {
          pcCheckBtn.addEventListener('click', function () {
            if (postcodeTimer) { clearTimeout(postcodeTimer); postcodeTimer = null; }
            quoteState.postalCode = String(pcInput.value || '').replace(/\s+/g, ' ').trim();
            if (rt && typeof rt.writeSessionPostcode === 'function') {
              rt.writeSessionPostcode(s.getState().market, quoteState.postalCode);
            }
            triggerCartShippingQuote(true);
          });
        }

        var checkoutBtn = root.querySelector('[data-sv-cart-checkout-btn]');
        if (checkoutBtn) {
          checkoutBtn.addEventListener('click', function (e) {
            if (quoteState.status === 'restricted' || checkoutBtn.getAttribute('aria-disabled') === 'true') {
              e.preventDefault();
              e.stopPropagation();
              var banner = root.querySelector('[data-sv-cart-restricted-banner]');
              if (banner) banner.hidden = false;
            }
          });
        }

        var editBtn = root.querySelector('[data-sv-restricted-edit]');
        if (editBtn && pcInput) {
          editBtn.addEventListener('click', function () {
            pcInput.focus();
            if (typeof pcInput.select === 'function') pcInput.select();
          });
        }

        var helpBtn = root.querySelector('[data-sv-restricted-help]');
        if (helpBtn) {
          helpBtn.addEventListener('click', function () {
            var st = s.getState();
            var slice = s.getSlice('cartView') || {};
            var summaryText = buildInquiryItemsSummary(getEffectiveBoxItems(st), slice.standalone, st.market);
            if (global.SVCustomerHelp && typeof global.SVCustomerHelp.open === 'function') {
              global.SVCustomerHelp.open({
                topic: 'restricted',
                market: st.market,
                postalCode: quoteState.postalCode,
                itemsSummary: summaryText
              });
            }
          });
        }

        global.__SV_CART_DIAG__ = {
          getState: function () {
            return {
              market: s.getState().market,
              postcodeStatus: quoteState.status,
              postalCode: quoteState.postalCode,
              reqSeq: quoteState.reqSeq,
              timedOutFallback: quoteState.timedOutFallback,
              checkoutLocked: quoteState.status === 'restricted',
              breakdown: quoteState.breakdown
            };
          },
          triggerQuote: triggerCartShippingQuote
        };

        render(true);
        if (!root.__svCartHydrateBound) {
          root.__svCartHydrateBound = true;
          global.addEventListener('sv:commerce:hydrated', function () { scheduleRender(); });
          global.addEventListener('sv:dataport:hydrated', function () { scheduleRender(); });
        }
        global.addEventListener('sv:privilege:claim-changed', function () {
          scheduleRender();
          setTimeout(function () { triggerCartShippingQuote(true); }, 0);
        });
        if (rt && typeof rt.fetchBundlePoolLive === 'function') {
          rt.fetchBundlePoolLive(s.getState().market, 4).then(function () {
            scheduleRender();
            setTimeout(function () { triggerCartShippingQuote(true); }, 0);
          });
        } else {
          setTimeout(function () { triggerCartShippingQuote(true); }, 0);
        }
        hydrateCartPrivilege(s.getState().market);
      },
      onStoreUpdate: function () { scheduleRender(); }
    });
  }

  if (document.readyState !== 'loading') bootCartTemplate();
  else document.addEventListener('DOMContentLoaded', bootCartTemplate);
})(window);
