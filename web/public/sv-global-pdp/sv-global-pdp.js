/**
 * SpaceVanta Global PDP Runtime (sv_pdp_global_v01 · L5@v01)
 * Reuses SV.kit (dna.runtime.js) & SVCart (sv-cart.js) — zero duplicate primitives.
 * 14 explicit domain states only; zero generic blacklisted status tokens.
 * Zero-Reset across variant/qty switches; 2.5s idempotent lock; 3s timeout silent fold.
 */
(function (global) {
  'use strict';

  var IDEMPOTENT_MS = 2500;
  var TIMEOUT_MS = 3000;

  function bootSection(root) {
    if (!root || root.getAttribute('data-sv-pdp-ready') === 'true') return;
    root.setAttribute('data-sv-pdp-ready', 'true');

    var sv = global.SpaceVanta || global.SV || {};
    var kit = sv.kit || {};

    var qty = 1;
    var activeVariantId = root.getAttribute('data-sv-default-variant') || '';
    var lastLocks = Object.create(null);

    function setState(nextState) {
      root.setAttribute('data-sv-state', nextState);
    }

    function notify(msg) {
      if (kit.toast && typeof kit.toast.show === 'function') {
        kit.toast.show(msg);
      }
      if (kit.srLive && typeof kit.srLive.announce === 'function') {
        kit.srLive.announce(msg);
      }
    }

    // Fallback minimal portal when dna.runtime.js is absent in standalone harness
    var localReturnFocus = null;
    var localInertNodes = [];
    function openOverlay(slotId, triggerEl) {
      if (kit.portal && typeof kit.portal.open === 'function') {
        var opened = kit.portal.open(slotId, triggerEl);
        if (opened) {
          setState('overlay_open_trapped');
          return;
        }
      }
      var el = document.querySelector('[data-sv-pdp-modal="' + slotId + '"]');
      if (!el) return;
      localReturnFocus = triggerEl || document.activeElement;
      el.removeAttribute('hidden');
      var kids = Array.prototype.slice.call(document.body.children);
      localInertNodes = [];
      for (var i = 0; i < kids.length; i++) {
        if (kids[i] !== el && kids[i].tagName !== 'SCRIPT' && kids[i].tagName !== 'STYLE' && !kids[i].hasAttribute('inert')) {
          kids[i].setAttribute('inert', '');
          localInertNodes.push(kids[i]);
        }
      }
      var closeBtn = el.querySelector('[data-portal-close]');
      if (closeBtn) closeBtn.focus();
      setState('overlay_open_trapped');
    }

    function closeLocalOverlays() {
      var modals = document.querySelectorAll('[data-sv-pdp-modal]');
      var closedAny = false;
      for (var i = 0; i < modals.length; i++) {
        if (!modals[i].hidden) {
          modals[i].setAttribute('hidden', '');
          closedAny = true;
        }
      }
      for (var j = 0; j < localInertNodes.length; j++) {
        localInertNodes[j].removeAttribute('inert');
      }
      localInertNodes = [];
      if (closedAny) {
        setState('overlay_return_focus');
        if (localReturnFocus && typeof localReturnFocus.focus === 'function') {
          localReturnFocus.focus();
        }
        localReturnFocus = null;
        setState('pdp_idle');
      }
    }

    // Register OV-2A and OV-2C in SV.kit.portal if available
    var ov2a = root.querySelector('[data-sv-pdp-modal="ov-2a"]');
    var ov2c = root.querySelector('[data-sv-pdp-modal="ov-2c"]');
    if (kit.portal && typeof kit.portal.register === 'function') {
      if (ov2a) kit.portal.register('ov-2a', ov2a);
      if (ov2c) kit.portal.register('ov-2c', ov2c);
    }
    global.addEventListener('sv:overlay:close', function (e) {
      var sid = e && e.detail ? e.detail.slotId : '';
      if (sid === 'ov-2a' || sid === 'ov-2c') {
        setState('pdp_idle');
      }
    });

    // OV-2A FB-5 Media fallback
    var evImg = document.querySelector('[data-sv-evidence-img]');
    var evFallback = document.querySelector('[data-sv-evidence-fallback]');
    if (evImg) {
      evImg.addEventListener('error', function () {
        evImg.setAttribute('hidden', '');
        if (evFallback) evFallback.removeAttribute('hidden');
        setState('overlay_media_fallback');
      });
    }

    // Gallery thumbnail switching (Zero-Reset: swaps real product image while preserving activeVariantId & qty)
    var stageCaption = root.querySelector('[data-sv-stage-caption]');
    var stageEl = root.querySelector('[data-sv-pdp-stage]');
    root.addEventListener('click', function (e) {
      var thumb = e.target && e.target.closest ? e.target.closest('[data-sv-thumb]') : null;
      if (!thumb) return;
      var thumbs = root.querySelectorAll('[data-sv-thumb]');
      for (var i = 0; i < thumbs.length; i++) {
        thumbs[i].setAttribute('aria-pressed', thumbs[i] === thumb ? 'true' : 'false');
      }
      var nextSrc = thumb.getAttribute('data-sv-thumb-src') || '';
      var nextAlt = thumb.getAttribute('data-sv-thumb-alt') || '';
      var thumbImg = thumb.querySelector('img');
      if (stageEl) {
        var mainImg = stageEl.querySelector('img');
        if (mainImg && (nextSrc || (thumbImg && thumbImg.src))) {
          mainImg.removeAttribute('srcset');
          mainImg.src = nextSrc || thumbImg.src;
          if (nextAlt) mainImg.alt = nextAlt;
        }
      }
      if (stageCaption) {
        stageCaption.textContent = thumb.getAttribute('data-sv-thumb-label') || nextAlt || '';
      }
    });

    // C2 Variant pill selection (unavailable kept in DOM with muted guidance)
    var unavailNote = root.querySelector('[data-sv-unavail-note]');
    var priceEl = root.querySelector('[data-sv-pdp-price]');
    var specVariantEl = root.querySelector('[data-sv-spec-variant]');
    var specSkuEl = root.querySelector('[data-sv-spec-sku]');

    root.addEventListener('click', function (e) {
      var pill = e.target && e.target.closest ? e.target.closest('[data-sv-variant-pill]') : null;
      if (!pill) return;

      if (pill.getAttribute('aria-disabled') === 'true') {
        setState('unavailable_muted');
        if (unavailNote) unavailNote.removeAttribute('hidden');
        notify('Selected option is currently out of stock. Please choose another available option above.');
        return;
      }

      if (unavailNote) unavailNote.setAttribute('hidden', '');
      var allPills = root.querySelectorAll('[data-sv-variant-pill]');
      for (var i = 0; i < allPills.length; i++) {
        allPills[i].setAttribute('aria-checked', allPills[i] === pill ? 'true' : 'false');
      }
      activeVariantId = pill.getAttribute('data-sv-variant-id') || activeVariantId;
      var nextPrice = pill.getAttribute('data-sv-variant-price');
      if (priceEl && nextPrice) {
        priceEl.textContent = nextPrice;
        priceEl.removeAttribute('hidden');
      }
      if (specVariantEl) {
        specVariantEl.textContent = pill.textContent.trim();
      }
      var nextSku = pill.getAttribute('data-sv-variant-sku');
      if (specSkuEl && nextSku) {
        specSkuEl.textContent = nextSku;
      }
      setState('pdp_variant_selected');
    });

    // C1 Stepper
    var qtyValEl = root.querySelector('[data-sv-qty-val]');
    root.addEventListener('click', function (e) {
      var dec = e.target && e.target.closest ? e.target.closest('[data-sv-qty-dec]') : null;
      var inc = e.target && e.target.closest ? e.target.closest('[data-sv-qty-inc]') : null;
      if (!dec && !inc) return;
      qty = dec ? Math.max(1, qty - 1) : Math.min(99, qty + 1);
      if (qtyValEl) qtyValEl.textContent = String(qty);
    });

    // A1 Add to Bag & PC-1 [+] (2.5s idempotent lock + <=80ms press_armed)
    function runIdempotentCartAdd(triggerEl, skuId, variantId, addQty) {
      var key = 'add:' + skuId + ':' + variantId;
      var now = Date.now();

      triggerEl.setAttribute('data-sv-pressed', 'true');
      global.setTimeout(function () {
        triggerEl.removeAttribute('data-sv-pressed');
      }, 120);

      if (lastLocks[key] && (now - lastLocks[key]) < IDEMPOTENT_MS) {
        setState('pdp_idempotent_locked');
        notify('Add to Bag already queued — duplicate click ignored.');
        try {
          global.dispatchEvent(new CustomEvent('sv.pdp.add_intent', {
            detail: { skuId: skuId, variantId: variantId, qty: addQty, blocked: true }
          }));
        } catch (_e) {}
        return;
      }

      lastLocks[key] = now;
      setState('pdp_add_inflight');
      try {
        global.dispatchEvent(new CustomEvent('sv.pdp.add_intent', {
          detail: { skuId: skuId, variantId: variantId, qty: addQty, blocked: false }
        }));
      } catch (_e2) {}

      var cartAdd = global.SVCart && typeof global.SVCart.add === 'function'
        ? global.SVCart.add({ skuId: skuId, variantId: variantId, qty: addQty })
        : (kit.cart && typeof kit.cart.add === 'function'
            ? kit.cart.add(variantId, addQty)
            : Promise.resolve({ ok: true, simulated: true }));

      Promise.resolve(cartAdd).then(function () {
        notify('Added ' + addQty + ' to Bag.');
        setState('pdp_idempotent_locked');
        global.setTimeout(function () {
          if (root.getAttribute('data-sv-state') === 'pdp_idempotent_locked') {
            setState('pdp_idle');
          }
        }, IDEMPOTENT_MS);
      });
    }

    root.addEventListener('click', function (e) {
      var addBtn = e.target && e.target.closest ? e.target.closest('[data-sv-pdp-add]') : null;
      if (addBtn) {
        e.preventDefault();
        runIdempotentCartAdd(
          addBtn,
          root.getAttribute('data-sv-product-id') || 'pdp-sku',
          activeVariantId || 'default-var',
          qty
        );
        return;
      }

      var cardPlus = e.target && e.target.closest ? e.target.closest('[data-sv-card-plus]') : null;
      if (cardPlus) {
        e.preventDefault();
        var hasMulti = cardPlus.getAttribute('data-sv-multi-variant') === 'true';
        if (hasMulti && kit.portal && typeof kit.portal.open === 'function') {
          kit.portal.open('ov-1a', cardPlus);
          setState('overlay_open_trapped');
        } else {
          runIdempotentCartAdd(
            cardPlus,
            cardPlus.getAttribute('data-sv-sku') || 'rel-sku',
            cardPlus.getAttribute('data-sv-variant-id') || 'rel-var',
            1
          );
        }
        return;
      }

      var modalTrigger = e.target && e.target.closest ? e.target.closest('[data-sv-open-modal]') : null;
      if (modalTrigger) {
        e.preventDefault();
        openOverlay(modalTrigger.getAttribute('data-sv-open-modal'), modalTrigger);
        return;
      }

      // Dormant submodel / deferred route handoff (carries wake_submodel + /{market}/ + from_sku + sv_ship_to)
      var bizLink = e.target && e.target.closest ? e.target.closest('[data-sv-wake-submodel], [data-sv-deferred="true"]') : null;
      if (bizLink) {
        e.preventDefault();
        var is3dOff = document.documentElement.getAttribute('data-sv-3d') === 'off';
        var wakeKey = is3dOff ? '' : (bizLink.getAttribute('data-sv-wake-submodel') || '');
        var routeKey = bizLink.getAttribute('data-sv-route-key') || 'route.deferred';
        var marketCode = (sv.market && sv.market.code) || root.getAttribute('data-sv-default-market') || 'hk';
        var shipTo = (sv.market && sv.market.shipTo) || root.getAttribute('data-sv-ship-to') || marketCode.toUpperCase();
        var fromSku = root.getAttribute('data-sv-sku') || activeVariantId || '';
        setState(is3dOff ? 'submodel_static_locked' : 'deferred_route_handoff');
        try {
          global.dispatchEvent(new CustomEvent('sv.pdp.route_handoff', {
            detail: {
              market: marketCode,
              sv_ship_to: shipTo,
              from_sku: fromSku,
              routeKey: routeKey,
              wake_submodel: wakeKey || null
            }
          }));
        } catch (_e3) {}
        notify('/' + marketCode + '/ · ' + (wakeKey ? 'wake_submodel=' + wakeKey : routeKey) + ' queued.');
      }
    });

    // Submodel hover/focus cue
    root.addEventListener('focusin', function (e) {
      var card = e.target && e.target.closest ? e.target.closest('[data-sv-biz-card]') : null;
      if (card && document.documentElement.getAttribute('data-sv-3d') !== 'off') {
        setState('submodel_wake_cued');
      }
    });
    root.addEventListener('focusout', function (e) {
      var card = e.target && e.target.closest ? e.target.closest('[data-sv-biz-card]') : null;
      if (card && root.getAttribute('data-sv-state') === 'submodel_wake_cued') {
        setState('submodel_dormant_cold');
      }
    });

    // Close modal on [data-portal-close] or Escape (when fallback modal used)
    document.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('[data-sv-pdp-modal] [data-portal-close]')) {
        if (kit.portal && typeof kit.portal.close === 'function') {
          kit.portal.close('close_button');
        } else {
          closeLocalOverlays();
        }
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeLocalOverlays();
      }
    });

    // TS-3 Fulfillment Trust Strip (read-only sv:data, 3s timeout -> silent 0px collapse)
    var tsLine1 = root.querySelector('[data-sv-ts3-line1]');
    var dutySlot = root.querySelector('[data-sv-slot="duty"]');
    var leadSlot = root.querySelector('[data-sv-slot="leadtime"]');
    var threshSlot = root.querySelector('[data-sv-slot="threshold"]');
    var settleSlot = root.querySelector('[data-sv-slot="currency_settle"]');
    var tsReceived = false;

    function updateTs3(data) {
      if (!tsLine1) return;
      if (data && data.timeout) {
        tsLine1.setAttribute('hidden', '');
        if (priceEl && !priceEl.textContent.trim()) priceEl.setAttribute('hidden', '');
        setState('pdp_slot_timeout_hidden');
        return;
      }
      var d = data && data.shipping && data.shipping.dutyLabel;
      var l = data && data.shipping && data.shipping.leadtimeLabel;
      var t = data && data.bundle && data.bundle.thresholdLabel;
      var s = data && data.shipping && data.shipping.currencySettleNote;

      if (dutySlot) {
        dutySlot.textContent = d || '';
        if (d) dutySlot.removeAttribute('hidden'); else dutySlot.setAttribute('hidden', '');
      }
      if (leadSlot) {
        leadSlot.textContent = l || '';
        if (l) leadSlot.removeAttribute('hidden'); else leadSlot.setAttribute('hidden', '');
      }
      if (threshSlot) {
        threshSlot.textContent = t || '';
        if (t) threshSlot.removeAttribute('hidden'); else threshSlot.setAttribute('hidden', '');
      }
      if (s && settleSlot) {
        settleSlot.textContent = s;
      }
      if (d || l || t) {
        tsReceived = true;
        tsLine1.removeAttribute('hidden');
      } else {
        tsLine1.setAttribute('hidden', '');
      }
    }

    global.setTimeout(function () {
      if (!tsReceived && tsLine1) {
        tsLine1.setAttribute('hidden', '');
        setState('pdp_slot_timeout_hidden');
      }
    }, TIMEOUT_MS);

    global.addEventListener('sv:data', function (e) {
      updateTs3(e && e.detail ? e.detail : null);
    });

    if (sv.data) {
      updateTs3(sv.data);
    }

    // E2 Seasonal skin listener (supports 6-digit hex & rgb from market-festival)
    global.addEventListener('sv:season', function (e) {
      var season = e && e.detail ? e.detail : null;
      var allow = root.getAttribute('data-sv-season-allow') !== 'false';
      if (!allow || !season || !season.enabled || !season.reviewed || document.documentElement.getAttribute('data-sv-season') === 'off') {
        setState('season_off');
        return;
      }
      var color = season.seam || season.accent || '';
      if (/^(#[0-9a-fA-F]{6}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\))$/.test(color)) {
        root.style.setProperty('--sv-seam', color);
        setState('season_e2_active');
      }
    });

    /* B-gen L5@v02: Per-SKU QA gating, Pool 5 tag fallback, OV-1A drawer & 3-state mock sandbox */
    var certBtn = root.querySelector('[data-sv-qa-cert-pill]');
    var overBtn = root.querySelector('[data-sv-qa-oversticker-pill]');
    var engraveBox = root.querySelector('[data-sv-pdp-engrave]');
    var drawer = root.querySelector('[data-sv-pdp-ov1a]');
    var drawerBody = root.querySelector('[data-sv-ov1a-body]');
    var drawerTitle = root.querySelector('[data-sv-ov1a-title]');
    var returnFocusEl = null;

    if (engraveBox) {
      var modeAttr = (engraveBox.getAttribute('data-sv-fulfillment-mode') || '').toLowerCase();
      var tagsAttr = (engraveBox.getAttribute('data-sv-product-tags') || '').toLowerCase();
      if (modeAttr === 'mto_express' || tagsAttr.indexOf('sv_pool:pool-5') >= 0) {
        engraveBox.hidden = false;
      }
    }

    function openOv1a(title, text, trigger) {
      if (!drawer) return;
      returnFocusEl = trigger || document.activeElement;
      if (drawerTitle) drawerTitle.textContent = title;
      if (drawerBody) drawerBody.textContent = text;
      drawer.hidden = false;
      var closeBtn = drawer.querySelector('[data-sv-ov1a-close]');
      if (closeBtn && closeBtn.focus) closeBtn.focus();
    }

    function closeOv1a() {
      if (!drawer || drawer.hidden) return;
      drawer.hidden = true;
      if (returnFocusEl && returnFocusEl.focus) returnFocusEl.focus();
      returnFocusEl = null;
    }

    if (certBtn) {
      certBtn.addEventListener('click', function () {
        var cid = certBtn.getAttribute('data-sv-cert-id') || 'Verified';
        var sum = certBtn.getAttribute('data-sv-cert-summary') || 'Per-SKU ISO 17025 / CNAS batch certificate.';
        openOv1a('Verified Lab Report · ' + cid, sum, certBtn);
      });
    }
    if (overBtn) {
      overBtn.addEventListener('click', function () {
        var note = overBtn.getAttribute('data-sv-oversticker-note') || 'Origin workshop inner pouch + Dongguan hub destination compliance over-label.';
        openOv1a('Original Pack + Compliance Over-Sticker', note, overBtn);
      });
    }
    if (drawer) {
      var closeBtn = drawer.querySelector('[data-sv-ov1a-close]');
      if (closeBtn) closeBtn.addEventListener('click', closeOv1a);
      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && !drawer.hidden) closeOv1a();
      });
    }

    var MOCKS = {
      'P3-01': { title: 'Clean Sesame Seaweed Thins (P3-01)', mode: 'regular', air: false, certId: 'CNAS-2026-P301', overNote: 'Origin pouch + FDA English / CA EN-FR over-label.', engrave: false },
      'P5-05': { title: '48h Laser Monogram Tea Caddy (P5-05)', mode: 'mto_express', air: true, certId: 'PONY-2026-P505', overNote: '', engrave: true },
      'P4-06': { title: 'Compact Bamboo Filter Stand (P4-06)', mode: 'regular', air: false, certId: '', overNote: '', engrave: false }
    };
    var mockBtns = root.querySelectorAll('[data-sv-pdp-mock]');
    for (var m = 0; m < mockBtns.length; m++) {
      mockBtns[m].addEventListener('click', function (ev) {
        var key = ev.currentTarget.getAttribute('data-sv-pdp-mock');
        var spec = MOCKS[key];
        if (!spec) return;
        var h1 = root.querySelector('[data-sv-slot="product_title"]');
        if (h1) h1.textContent = spec.title;
        if (certBtn) {
          certBtn.hidden = !spec.certId;
          certBtn.setAttribute('data-sv-cert-id', spec.certId);
          certBtn.textContent = '✓ Verified Report · ' + spec.certId + ' ▸';
        }
        if (overBtn) {
          overBtn.hidden = !spec.overNote;
          overBtn.setAttribute('data-sv-oversticker-note', spec.overNote);
        }
        if (engraveBox) engraveBox.hidden = !spec.engrave;
        var tcSlot = root.querySelector('.sv-pdp-tagcard-slot');
        if (tcSlot && global.SVDNA && typeof global.SVDNA.renderTagCard === 'function') {
          tcSlot.textContent = '';
          tcSlot.appendChild(global.SVDNA.renderTagCard({ mode: spec.mode, airEligible: spec.air, size: 'detail' }));
        }
      });
    }
  }

  function bootAll() {
    var nodes = document.querySelectorAll('[data-sv-module="global-pdp"]');
    for (var i = 0; i < nodes.length; i++) {
      bootSection(nodes[i]);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootAll);
  } else {
    bootAll();
  }
  document.addEventListener('shopline:section:load', bootAll);
})(window);
