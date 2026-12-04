/* Space Vanta — POOL-04 Global Cart Page Runtime (L5@v01)
 * - Syncs cleanly with window.SVCart & SSR Shopline cart snapshot
 * - Trilocale US / UK / CA tax-included banner & currency formatting (ZERO HK$)
 * - L-CART-01 shipping-intelligence SFX-2-FSP (3000ms abort; silent hide on timeout)
 * - L-CART-02 promotion $0 Privilege Bonus Tasting Slot (3000ms abort; silent hide on timeout/CA)
 * - L-CART-03 bundle tiered saving display + Ship Together lock + US-only Air Co-Pay
 * - LOCK-Z0: Zero intervention into Shopline Checkout; 2500ms idempotency lock
 */
(function (global) {
  'use strict';

  var CART_PAGE_MARKETS = {
    US: {
      symbol: '$',
      topStrip: 'Priced & billed in USD · Duties & taxes included at checkout · Free Sea DDP over $55',
      summaryTax: 'Priced & billed in USD · Duties & taxes included at checkout. Zero doorstep customs fees.',
      allowAir: true,
      allowSample: true
    },
    UK: {
      symbol: '£',
      topStrip: 'Priced & billed in GBP · VAT & duties included · Orders under £135 ship duty-free',
      summaryTax: 'Priced & billed in GBP · VAT & duties included (orders under £135 ship duty-free).',
      allowAir: false,
      allowSample: true
    },
    CA: {
      symbol: 'C$',
      topStrip: 'Priced & billed in CAD · All duties & GST included · Pool 4 & 5 hardware & custom gifts',
      summaryTax: 'Priced & billed in CAD · All duties & GST included.',
      allowAir: false,
      allowSample: false
    }
  };

  function normalizeMarket(raw) {
    var s = String(raw || '').toLowerCase().trim();
    if (s === 'uk' || s === 'gb' || s === 'en-gb' || s.indexOf('/en-gb') === 0) return 'UK';
    if (s === 'ca' || s === 'en-ca' || s.indexOf('/en-ca') === 0) return 'CA';
    return 'US';
  }

  function detectMarket() {
    if (global.SVGlobalHeader && typeof global.SVGlobalHeader.getMarket === 'function') {
      return normalizeMarket(global.SVGlobalHeader.getMarket());
    }
    try {
      var qs = new URLSearchParams((global.location && global.location.search) || '');
      var qm = qs.get('sv_market') || qs.get('market');
      if (qm) return normalizeMarket(qm);
      var path = String((global.location && global.location.pathname) || '').toLowerCase();
      if (path.indexOf('/en-gb') === 0) return 'UK';
      if (path.indexOf('/en-ca') === 0) return 'CA';
    } catch (_e) {}
    return 'US';
  }

  function formatMoney(cents, marketCode) {
    var m = CART_PAGE_MARKETS[normalizeMarket(marketCode)] || CART_PAGE_MARKETS.US;
    var num = Number(cents);
    if (!isFinite(num)) num = 0;
    return m.symbol + (num / 100).toFixed(2);
  }

  function bootCartPage(root) {
    if (!root || root.getAttribute('data-sv-cp-ready') === '1') return;
    root.setAttribute('data-sv-cp-ready', '1');

    var taxStripEl = root.querySelector('[data-sv-cp-tax-strip]');
    var summaryTaxEl = root.querySelector('[data-sv-cp-summary-tax]');
    var mainEl = root.querySelector('[data-sv-cp-main]');
    var emptyEl = root.querySelector('[data-sv-cp-empty]');
    var itemsEl = root.querySelector('[data-sv-cp-items]');
    var subtotalEl = root.querySelector('[data-sv-cp-subtotal]');
    var consToggle = root.querySelector('[data-sv-cp-consolidation-toggle]');
    var airSlot = root.querySelector('[data-sv-cp-air-slot]');
    var airToggle = root.querySelector('[data-sv-cp-air-toggle]');
    var airMeta = root.querySelector('[data-sv-cp-air-meta]');
    var perkSlot = root.querySelector('[data-sv-cp-privilege-slot]');
    var perkToggle = root.querySelector('[data-sv-cp-privilege-toggle]');
    var perkCopy = root.querySelector('[data-sv-cp-privilege-copy]');
    var noteInput = root.querySelector('[data-sv-cp-note-input]');
    var savingHint = root.querySelector('[data-sv-cp-saving-hint]');

    // Hydrate from SSR snapshot if SVCart is empty
    var ssrEl = root.querySelector('[data-sv-cp-ssr]');
    if (ssrEl && global.SVCart && typeof global.SVCart.getState === 'function' && typeof global.SVCart.hydrate === 'function') {
      try {
        var ssr = JSON.parse(ssrEl.textContent || '{}');
        if (ssr && Array.isArray(ssr.items) && ssr.items.length > 0 && global.SVCart.getState().items.length === 0) {
          global.SVCart.hydrate(ssr);
        }
      } catch (_e) {}
    }

    function syncPage() {
      var st = (global.SVCart && typeof global.SVCart.getState === 'function')
        ? global.SVCart.getState()
        : { market: detectMarket(), item_count: 0, items: [], subtotal_formatted: '$0.00', privilege: {} };
      var mCode = normalizeMarket(st.market || detectMarket());
      var m = CART_PAGE_MARKETS[mCode] || CART_PAGE_MARKETS.US;

      if (taxStripEl) taxStripEl.textContent = m.topStrip;
      if (summaryTaxEl) summaryTaxEl.textContent = m.summaryTax;

      var hasItems = (st.item_count || 0) > 0 && Array.isArray(st.items) && st.items.length > 0;
      if (mainEl) mainEl.hidden = !hasItems;
      if (emptyEl) emptyEl.hidden = hasItems;

      if (subtotalEl) {
        subtotalEl.textContent = (st.subtotal_formatted && !/HK\$/i.test(st.subtotal_formatted))
          ? st.subtotal_formatted
          : formatMoney(st.subtotal_cents || 0, mCode);
      }

      if (savingHint) {
        var tierMsg = st.item_count >= 6 ? '10% Full-Box Saving active'
          : st.item_count >= 4 ? '8% Routine Saving active (add to 6 for 10%)'
          : st.item_count >= 3 ? '5% Routine Saving active (add 1 more for 8%)'
          : 'Add 3+ items to unlock 5%–10% Routine Saving (shipping threshold evaluated pre-discount).';
        savingHint.textContent = tierMsg;
      }

      if (consToggle) consToggle.checked = st.consolidation !== 'split';
      if (airSlot) {
        airSlot.hidden = !(m.allowAir && hasItems);
        if (airToggle) airToggle.checked = st.shipping_mode === 'air_copay';
        if (airMeta && st.air_copay_meta) airMeta.textContent = st.air_copay_meta;
      }
      if (perkSlot) {
        var priv = st.privilege || {};
        perkSlot.hidden = !(m.allowSample && hasItems && priv.available && priv.variantId);
        if (perkToggle) perkToggle.checked = Boolean(priv.claimed);
        if (perkCopy && priv.copy) perkCopy.textContent = priv.copy;
      }

      if (!itemsEl) return;
      itemsEl.innerHTML = '';
      for (var i = 0; i < st.items.length; i++) {
        var it = st.items[i];
        var key = String(it.key || it.variantId || i);
        var card = document.createElement('div');
        card.className = 'sv-cp-item';

        var left = document.createElement('div');
        var title = document.createElement('p');
        title.className = 'sv-cp-item__title';
        title.textContent = it.title || 'Everyday Essential';
        var meta = document.createElement('p');
        meta.className = 'sv-cp-item__meta';
        meta.textContent = (it.vendor ? it.vendor + ' · ' : '') + (it.variantTitle || 'Standard');
        var chip = document.createElement('span');
        chip.className = 'sv-cp-item__chip';
        chip.textContent = it.pool || 'In-Stock';
        if (/^(Bundle|MTO|Scene|Privilege)$/i.test(chip.textContent)) {
          chip.setAttribute('translate', 'no');
          chip.classList.add('notranslate');
        }
        left.appendChild(title);
        left.appendChild(meta);
        left.appendChild(chip);

        var right = document.createElement('div');
        right.className = 'sv-cp-item__right';
        if (typeof it.unitPriceCents === 'number' && isFinite(it.unitPriceCents)) {
          var pEl = document.createElement('span');
          pEl.className = 'sv-cp-item__price';
          pEl.setAttribute('data-sv-numeric', '');
          pEl.textContent = formatMoney(it.unitPriceCents * (it.qty || 1), mCode);
          right.appendChild(pEl);
        }

        var ctrl = document.createElement('div');
        ctrl.className = 'sv-cp-item__ctrl';
        var stepper = document.createElement('div');
        stepper.className = 'sv-cp-stepper';
        var dec = document.createElement('button');
        dec.type = 'button';
        dec.className = 'sv-cp-stepper__btn';
        dec.textContent = '−';
        dec.setAttribute('aria-label', 'Decrease quantity');
        dec.setAttribute('data-sv-cp-dec', key);
        var val = document.createElement('span');
        val.className = 'sv-cp-stepper__val';
        val.textContent = String(it.qty || 1);
        var inc = document.createElement('button');
        inc.type = 'button';
        inc.className = 'sv-cp-stepper__btn';
        inc.textContent = '+';
        inc.setAttribute('aria-label', 'Increase quantity');
        inc.setAttribute('data-sv-cp-inc', key);
        stepper.appendChild(dec);
        stepper.appendChild(val);
        stepper.appendChild(inc);

        var rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'sv-cp-remove';
        rm.textContent = 'Remove';
        rm.setAttribute('data-sv-cp-remove', key);

        ctrl.appendChild(stepper);
        ctrl.appendChild(rm);
        right.appendChild(ctrl);

        card.appendChild(left);
        card.appendChild(right);
        itemsEl.appendChild(card);
      }
    }

    root.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest || !global.SVCart) return;
      var dec = t.closest('[data-sv-cp-dec]');
      var inc = t.closest('[data-sv-cp-inc]');
      var rm = t.closest('[data-sv-cp-remove]');
      if (!dec && !inc && !rm) return;
      var st = global.SVCart.getState();
      var key = (dec || inc || rm).getAttribute(dec ? 'data-sv-cp-dec' : (inc ? 'data-sv-cp-inc' : 'data-sv-cp-remove'));
      var cur = 1;
      for (var i = 0; i < st.items.length; i++) {
        if (String(st.items[i].key) === key || String(st.items[i].variantId) === key) cur = st.items[i].qty;
      }
      var nextQty = rm ? 0 : (dec ? Math.max(0, cur - 1) : cur + 1);
      global.SVCart.change(key, nextQty).then(function () {
        if (typeof global.SVCart.refreshShippingQuote === 'function') global.SVCart.refreshShippingQuote();
        syncPage();
      });
    });

    if (consToggle) {
      consToggle.addEventListener('change', function () {
        if (global.SVCart && typeof global.SVCart.setConsolidation === 'function') {
          global.SVCart.setConsolidation(consToggle.checked ? 'ship_together' : 'split');
        }
      });
    }

    if (airToggle) {
      airToggle.addEventListener('change', function () {
        if (global.SVCart && typeof global.SVCart.setAirCoPay === 'function') {
          global.SVCart.setAirCoPay(airToggle.checked ? 'air_copay' : 'sea_ddp');
        }
      });
    }

    if (perkToggle) {
      perkToggle.addEventListener('change', function () {
        if (!global.SVCart) return;
        var st = global.SVCart.getState();
        var vid = st.privilege && st.privilege.variantId;
        if (!vid) return;
        if (perkToggle.checked && global.SVCart.privilegeAdapter) {
          global.SVCart.privilegeAdapter.claimSample(vid, 1).then(syncPage);
        } else if (!perkToggle.checked) {
          st.privilege.claimed = false;
          global.SVCart.change(vid, 0).then(syncPage);
        }
      });
    }

    if (noteInput) {
      noteInput.addEventListener('change', function () {
        if (global.SVCart && typeof global.SVCart.updateNote === 'function') {
          global.SVCart.updateNote(noteInput.value || '');
        }
      });
    }

    global.addEventListener('sv:cart:updated', syncPage);
    global.addEventListener('sv:shell:market-change', function () {
      syncPage();
    });

    // Probe shipping & privilege workers when items present on load
    if (global.SVCart) {
      var st0 = global.SVCart.getState();
      if (st0.item_count > 0) {
        if (typeof global.SVCart.refreshShippingQuote === 'function') {
          global.SVCart.refreshShippingQuote().then(syncPage);
        }
        if (typeof global.SVCart.refreshPrivilegeSlot === 'function') {
          global.SVCart.refreshPrivilegeSlot().then(syncPage);
        }
      }
    }
    syncPage();
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-sv-blueprint="page-cart"]');
    for (var i = 0; i < nodes.length; i++) bootCartPage(nodes[i]);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }
})(typeof window !== 'undefined' ? window : globalThis);
