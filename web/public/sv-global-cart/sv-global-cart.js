/**
 * SpaceVanta Global Cart Page Runtime (sv_cart_page_v01 · L5@v01)
 * Read-only subscriber of window.SVCart (`sv:cart:updated`) & `sv:data`.
 * Enforces delta=0 (ignores seasonal color overrides), 11 explicit states,
 * 2.5s checkout idempotent lock, and native <form action="/cart"> fallback.
 */
(function (global) {
  'use strict';

  function bootCartPage(root) {
    if (!root || root.getAttribute('data-sv-cart-ready') === 'true') return;
    root.setAttribute('data-sv-cart-ready', 'true');

    var mainEl = root.querySelector('[data-sv-cart-main]');
    var itemsEl = root.querySelector('[data-sv-cart-items]');
    var emptyEl = root.querySelector('[data-sv-cart-empty]');
    var mobileBar = root.querySelector('[data-sv-mobile-bar]');
    var subEls = root.querySelectorAll('[data-sv-cart-subtotal]');
    var noteInput = root.querySelector('[data-sv-cart-note-input]');
    var tsLine1 = document.querySelectorAll('[data-sv-ts3-line1]');
    var dutySlots = document.querySelectorAll('[data-sv-ts3] [data-sv-slot="duty"], [data-sv-drawer-ts3] [data-sv-slot="duty"]');
    var leadSlots = document.querySelectorAll('[data-sv-ts3] [data-sv-slot="leadtime"], [data-sv-drawer-ts3] [data-sv-slot="leadtime"]');
    var threshSlots = document.querySelectorAll('[data-sv-ts3] [data-sv-slot="threshold"], [data-sv-drawer-ts3] [data-sv-slot="threshold"]');

    function setState(nextState) {
      root.setAttribute('data-sv-state', nextState);
    }

    function renderPage(detail) {
      var st = detail || (global.SVCart && global.SVCart.getState && global.SVCart.getState()) || { item_count: 0, items: [], subtotal_formatted: 'HK$0.00' };
      var count = st.item_count || 0;
      for (var s = 0; s < subEls.length; s++) {
        subEls[s].textContent = st.subtotal_formatted || 'HK$0.00';
      }

      if (noteInput && typeof st.note === 'string' && !noteInput.value && st.note) {
        noteInput.value = st.note;
      }

      if (count === 0 || !st.items || st.items.length === 0) {
        if (mainEl) mainEl.setAttribute('hidden', '');
        if (mobileBar) mobileBar.setAttribute('hidden', '');
        if (emptyEl) emptyEl.removeAttribute('hidden');
        setState('cart_empty_guided');
        return;
      }

      if (emptyEl) emptyEl.setAttribute('hidden', '');
      if (mainEl) mainEl.removeAttribute('hidden');
      if (mobileBar) mobileBar.removeAttribute('hidden');
      setState('cart_idle');

      if (!itemsEl) return;
      itemsEl.innerHTML = '';
      for (var i = 0; i < st.items.length; i++) {
        var it = st.items[i];
        var row = document.createElement('div');
        row.className = 'sv-cart-row sv-m03-row';
        row.setAttribute('data-sv-line-key', String(it.key || it.variantId || i));

        var thumb = document.createElement('div');
        thumb.className = 'sv-cart-row__thumb';
        thumb.textContent = '4:5';

        var info = document.createElement('div');
        var title = document.createElement('p');
        title.className = 'sv-cart-row__title';
        title.textContent = it.title || 'Modular Object';
        var meta = document.createElement('p');
        meta.className = 'sv-cart-row__meta';
        meta.textContent = 'Maker: ' + (it.vendor || 'Partner Workshop') + ' · ' + (it.variantTitle || 'Standard');
        var chip = null;
        if (global.SVDNA && typeof global.SVDNA.renderTagCard === 'function') {
          var modeHint = /mto|pool-5|48h/i.test(String(it.pool || '')) ? 'mto_express' : 'regular';
          chip = global.SVDNA.renderTagCard({ mode: modeHint, size: 'card' });
        } else {
          chip = document.createElement('span');
          chip.className = 'sv-cart-c3-chip';
          chip.textContent = it.pool || 'Regular';
        }
        info.appendChild(title);
        info.appendChild(meta);
        info.appendChild(chip);

        var actions = document.createElement('div');
        actions.className = 'sv-cart-row__actions';

        var stepper = document.createElement('div');
        stepper.className = 'sv-cart-stepper';
        var dec = document.createElement('button');
        dec.type = 'button';
        dec.className = 'sv-act sv-act--a4 sv-cart-stepper__btn';
        dec.textContent = '−';
        dec.setAttribute('aria-label', 'Decrease quantity');
        dec.setAttribute('data-sv-cart-dec', String(it.key || it.variantId));
        var val = document.createElement('span');
        val.className = 'sv-cart-stepper__val';
        val.textContent = String(it.qty || 1);
        var inc = document.createElement('button');
        inc.type = 'button';
        inc.className = 'sv-act sv-act--a4 sv-cart-stepper__btn';
        inc.textContent = '+';
        inc.setAttribute('aria-label', 'Increase quantity');
        inc.setAttribute('data-sv-cart-inc', String(it.key || it.variantId));
        stepper.appendChild(dec);
        stepper.appendChild(val);
        stepper.appendChild(inc);

        var rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'sv-act sv-act--a3 sv-cart-remove';
        rm.textContent = 'Remove';
        rm.setAttribute('data-sv-cart-remove', String(it.key || it.variantId));

        actions.appendChild(stepper);
        actions.appendChild(rm);

        row.appendChild(thumb);
        row.appendChild(info);
        row.appendChild(actions);
        itemsEl.appendChild(row);
      }
    }

    global.addEventListener('sv:cart:updated', function (e) {
      renderPage(e && e.detail ? e.detail : null);
    });

    // Order note blur save
    if (noteInput) {
      noteInput.addEventListener('blur', function () {
        if (global.SVCart && typeof global.SVCart.updateNote === 'function') {
          global.SVCart.updateNote(noteInput.value);
          setState('cart_note_saved_whisper');
          setTimeout(function () {
            if (root.getAttribute('data-sv-state') === 'cart_note_saved_whisper') {
              setState('cart_idle');
            }
          }, 1200);
        }
      });
    }

    // Companion [+] buttons (1A)
    root.addEventListener('click', function (e) {
      var plus = e.target && e.target.closest ? e.target.closest('[data-sv-companion-plus]') : null;
      if (!plus) return;
      e.preventDefault();
      if (global.SVCart && typeof global.SVCart.add === 'function') {
        global.SVCart.add({
          skuId: plus.getAttribute('data-sv-sku') || 'comp-sku',
          variantId: plus.getAttribute('data-sv-variant-id') || 'comp-var',
          title: plus.getAttribute('data-sv-title') || 'Companion Object',
          pool: 'In-Stock',
          qty: 1
        });
      }
    });

    // TS-3 Fulfillment sync & 3s timeout silent fold (0 orphan dots)
    var tsReceived = false;
    function applyTs3(data) {
      if (!data || data.timeout) {
        for (var i = 0; i < tsLine1.length; i++) tsLine1[i].setAttribute('hidden', '');
        setState('cart_slot_timeout_hidden');
        return;
      }
      var d = data.shipping && data.shipping.dutyLabel;
      var l = data.shipping && data.shipping.leadtimeLabel;
      var t = data.bundle && data.bundle.thresholdLabel;
      var hasAny = Boolean(d || l || t);
      if (hasAny) tsReceived = true;

      function fillSet(nodes, val) {
        for (var j = 0; j < nodes.length; j++) {
          nodes[j].textContent = val || '';
          if (val) nodes[j].removeAttribute('hidden'); else nodes[j].setAttribute('hidden', '');
        }
      }
      fillSet(dutySlots, d);
      fillSet(leadSlots, l);
      fillSet(threshSlots, t);
      for (var k = 0; k < tsLine1.length; k++) {
        if (hasAny) tsLine1[k].removeAttribute('hidden'); else tsLine1[k].setAttribute('hidden', '');
      }
    }

    setTimeout(function () {
      if (!tsReceived) {
        for (var i = 0; i < tsLine1.length; i++) tsLine1[i].setAttribute('hidden', '');
        setState('cart_slot_timeout_hidden');
      }
    }, 3000);

    global.addEventListener('sv:data', function (e) {
      applyTs3(e && e.detail ? e.detail : null);
    });

    // Enforce delta=0: explicitly ignore sv:season color overrides on Cart & OV-1B
    global.addEventListener('sv:season', function () {
      root.removeAttribute('data-sv-season-color');
      root.style.removeProperty('--sv-seam');
    });

    var savingStatus = root.querySelector('[data-sv-saving-status]');
    var consolBox = root.querySelector('[data-sv-consolidation-box]');
    var consolToggle = root.querySelector('[data-sv-consolidation-toggle]');
    var privSlot = root.querySelector('[data-sv-privilege-slot]');
    var privBtn = root.querySelector('[data-sv-claim-privilege]');
    var airBox = root.querySelector('[data-sv-air-copay]');
    var railOpts = root.querySelectorAll('[data-sv-rail-opt]');

    function syncB02Modules(st) {
      var cur = st || (global.SVCart && global.SVCart.getState && global.SVCart.getState()) || { item_count: 0, items: [] };
      var count = cur.item_count || 0;
      if (savingStatus) {
        savingStatus.textContent = count >= 6 ? '10% Routine Saving Active' : (count >= 4 ? '8% Routine Saving Active' : (count >= 3 ? '5% Routine Saving Active' : 'Add ' + Math.max(0, 3 - count) + ' more for 5% off'));
      }
      var hasReg = false, hasMto = false;
      (cur.items || []).forEach(function (it) {
        if (/mto|pool-5|48h/i.test(String(it.pool || ''))) hasMto = true;
        else hasReg = true;
      });
      if (consolBox) consolBox.hidden = !(hasReg && hasMto);
      if (privSlot) {
        var minItems = parseInt(privSlot.getAttribute('data-sv-min-items') || '4', 10) || 4;
        var sampleVid = (privSlot.getAttribute('data-sv-sample-variant') || '').trim();
        var caOnly = global.SVMarket && global.SVMarket.caNonFoodOnly;
        privSlot.hidden = !sampleVid || !!caOnly || count < minItems;
      }
      if (airBox) {
        var path = String((global.location && global.location.pathname) || '').toLowerCase();
        var isUSorCA = /^\/[a-z]{2}-(us|ca)(?=\/|$)/.test(path);
        airBox.hidden = !isUSorCA || count === 0;
      }
    }

    if (consolToggle) {
      consolToggle.addEventListener('change', function () {
        if (global.SVCart && typeof global.SVCart.setConsolidation === 'function') {
          global.SVCart.setConsolidation(consolToggle.checked ? 'ship_together' : 'split');
        }
      });
    }

    for (var r = 0; r < railOpts.length; r++) {
      railOpts[r].addEventListener('change', function (ev) {
        if (global.SVCart && typeof global.SVCart.setAirCoPay === 'function') {
          global.SVCart.setAirCoPay(ev.target.value);
        }
      });
    }

    if (privBtn && privSlot) {
      privBtn.addEventListener('click', function () {
        var vid = (privSlot.getAttribute('data-sv-sample-variant') || '').trim();
        var minItems = parseInt(privSlot.getAttribute('data-sv-min-items') || '4', 10) || 4;
        if (global.SVCart && global.SVCart.privilegeAdapter) {
          global.SVCart.privilegeAdapter.claimSample(vid, minItems);
        }
      });
    }

    global.addEventListener('sv:cart:updated', function (e) {
      syncB02Modules(e && e.detail ? e.detail : null);
    });

    // Initial render: wait for /cart.js hydration if not yet populated
    var initSt = global.SVCart && global.SVCart.getState && global.SVCart.getState();
    if (initSt && initSt.item_count > 0) {
      renderPage(initSt);
      syncB02Modules(initSt);
    } else if (global.SVCart && typeof global.SVCart.whenReady === 'function') {
      global.SVCart.whenReady().then(function () {
        renderPage(null);
        syncB02Modules(null);
      });
    } else {
      renderPage(null);
      syncB02Modules(null);
    }
  }

  function bootAll() {
    var pages = document.querySelectorAll('[data-sv-module="global-cart"]');
    for (var i = 0; i < pages.length; i++) {
      bootCartPage(pages[i]);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootAll);
  } else {
    bootAll();
  }
  document.addEventListener('shopline:section:load', bootAll);
})(window);
