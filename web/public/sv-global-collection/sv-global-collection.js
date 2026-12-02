/**
 * SpaceVanta Global Collection Runtime (sv_collection_global_v01 · L5@v01)
 * Enforces:
 *  - 4-item A5 top-level whitelist (anti-confuse)
 *  - Food vs Non-Food seasonal E2 hard isolation (Breakfast & Snacks always PC-1)
 *  - Six Kill Switches (search + hash), ?sv_3d=off Zero-Reset, ?sv_season=off
 *  - 2.5s idempotent [+] lock + OV-1A (sv-cart-quick-select) 100% focus return
 *  - 3s price timeout silent fold (FB-1) & FB-3 empty reset
 */
(function (global) {
  'use strict';

  var IDEMPOTENCY_MS = 2500;
  var TIMEOUT_MS = 3000;
  var addLocks = Object.create(null);

  function parseGates() {
    var out = {};
    var sources = [
      global.location ? global.location.search : '',
      global.location ? global.location.hash : ''
    ];
    for (var s = 0; s < sources.length; s++) {
      var raw = String(sources[s] || '').replace(/^[#?]+/, '');
      if (!raw) continue;
      var qIdx = raw.indexOf('?');
      var segs = qIdx >= 0 ? [raw.slice(0, qIdx), raw.slice(qIdx + 1)] : [raw];
      for (var k = 0; k < segs.length; k++) {
        var pairs = segs[k].split('&');
        for (var i = 0; i < pairs.length; i++) {
          var kv = pairs[i].split('=');
          if (kv.length < 2) continue;
          var key = decodeURIComponent(kv[0].trim());
          var val = decodeURIComponent(kv.slice(1).join('=').trim()).toLowerCase();
          if (key === 'sv_mock' && (val === '1' || val === 'on' || val === 'off')) {
            out[key] = val;
          } else if ((key === 'sv_season' || key === 'sv_motion' || key === 'sv_agent' || key === 'sv_3d' || key === 'sv_kv' || key === 'sv_debug') && (val === 'on' || val === 'off')) {
            out[key] = val;
          }
        }
      }
    }
    return out;
  }

  function applyKillSwitches(root) {
    var gates = parseGates();
    var docEl = document.documentElement;
    var map = {
      sv_season: 'data-sv-season',
      sv_motion: 'data-sv-motion',
      sv_agent: 'data-sv-agent',
      sv_3d: 'data-sv-3d',
      sv_kv: 'data-sv-kv',
      sv_debug: 'data-sv-debug',
      sv_mock: 'data-sv-mock'
    };
    for (var k in map) {
      if (gates[k]) {
        docEl.setAttribute(map[k], gates[k]);
      }
    }
    if (gates.sv_agent === 'off') {
      var g0 = document.querySelectorAll('[data-sv-g0], #sv-g0-orb');
      for (var i = 0; i < g0.length; i++) {
        if (g0[i].parentNode) g0[i].parentNode.removeChild(g0[i]);
      }
    }
    if (root && gates.sv_season === 'off') {
      root.setAttribute('data-sv-state', 'season_off');
    }
    return gates;
  }

  function toastMsg(msg) {
    var sv = global.SpaceVanta || global.SV || {};
    if (sv.kit && sv.kit.toast && typeof sv.kit.toast.show === 'function') {
      sv.kit.toast.show(msg);
    }
  }

  function bootCollection(root) {
    if (!root || root.getAttribute('data-sv-col-ready') === 'true') return;
    root.setAttribute('data-sv-col-ready', 'true');

    var gridEl = root.querySelector('[data-sv-col-grid]');
    var emptyEl = root.querySelector('[data-sv-col-empty]');
    var pagEl = root.querySelector('[data-sv-col-pagination]');
    var countEl = root.querySelector('[data-sv-col-count]');
    var inStockEl = root.querySelector('[data-sv-col-instock]');
    var sortEl = root.querySelector('[data-sv-col-sort]');
    var resetBtn = root.querySelector('[data-sv-col-reset]');

    function setState(next) {
      root.setAttribute('data-sv-state', next);
    }

    // Food vs Non-Food hard isolation for PC-2 seasonal badges
    function enforceFoodSeasonIsolation() {
      var gates = applyKillSwitches(root);
      var seasonOff = gates.sv_season === 'off' || document.documentElement.getAttribute('data-sv-season') === 'off';
      var colIsFood = root.getAttribute('data-sv-col-food') === 'true';
      var seasonEnabled = root.getAttribute('data-sv-season-enabled') === 'true';
      var seasonReviewed = root.getAttribute('data-sv-season-reviewed') === 'true';
      var cards = root.querySelectorAll('[data-sv-col-card]');

      for (var i = 0; i < cards.length; i++) {
        var card = cards[i];
        var cardIsFood = card.getAttribute('data-sv-is-food') === 'true';
        var tagEl = card.querySelector('[data-sv-col-season-tag]');
        var allowPc2 = !seasonOff && seasonEnabled && seasonReviewed && !colIsFood && !cardIsFood && card.getAttribute('data-sv-season-eligible') === 'true';
        if (allowPc2) {
          card.setAttribute('data-sv-season-card', 'pc2');
          if (tagEl) tagEl.removeAttribute('hidden');
        } else {
          card.setAttribute('data-sv-season-card', 'pc1');
          if (tagEl) tagEl.setAttribute('hidden', '');
        }
      }
    }

    // Filter + Sort without resetting state on ?sv_3d=off (Zero-Reset)
    function applyFilterAndSort() {
      if (!gridEl) return;
      setState('col_sorting_inflight');
      var onlyInStock = Boolean(inStockEl && inStockEl.checked);
      var sortMode = sortEl ? sortEl.value : 'featured';
      var cards = Array.prototype.slice.call(gridEl.querySelectorAll('[data-sv-col-card]'));

      cards.sort(function (a, b) {
        if (sortMode === 'price-asc') {
          return (Number(a.getAttribute('data-sv-price-num')) || 0) - (Number(b.getAttribute('data-sv-price-num')) || 0);
        }
        if (sortMode === 'price-desc') {
          return (Number(b.getAttribute('data-sv-price-num')) || 0) - (Number(a.getAttribute('data-sv-price-num')) || 0);
        }
        if (sortMode === 'newest') {
          return (Number(b.getAttribute('data-sv-order-new')) || 0) - (Number(a.getAttribute('data-sv-order-new')) || 0);
        }
        return (Number(a.getAttribute('data-sv-order-feat')) || 0) - (Number(b.getAttribute('data-sv-order-feat')) || 0);
      });

      var visibleCount = 0;
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        gridEl.appendChild(c);
        var inStock = c.getAttribute('data-sv-in-stock') !== 'false';
        if (onlyInStock && !inStock) {
          c.setAttribute('hidden', '');
        } else {
          c.removeAttribute('hidden');
          visibleCount++;
        }
      }

      if (countEl) {
        countEl.textContent = visibleCount + (visibleCount === 1 ? ' item' : ' items');
      }

      if (visibleCount === 0) {
        gridEl.setAttribute('hidden', '');
        if (pagEl) pagEl.setAttribute('hidden', '');
        if (emptyEl) emptyEl.removeAttribute('hidden');
        setState('col_empty_filtered');
      } else {
        gridEl.removeAttribute('hidden');
        if (pagEl) pagEl.removeAttribute('hidden');
        if (emptyEl) emptyEl.setAttribute('hidden', '');
        setState('col_idle');
      }
    }

    if (inStockEl) inStockEl.addEventListener('change', applyFilterAndSort);
    if (sortEl) sortEl.addEventListener('change', applyFilterAndSort);
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (inStockEl) inStockEl.checked = false;
        if (sortEl) sortEl.value = 'featured';
        applyFilterAndSort();
      });
    }

    // OV-1A Quick Select (reuses components/sv-cart/sv-cart-quick-select.html)
    var qsSheet = document.querySelector('[data-sv-quick-select]');
    var qsBackdrop = document.querySelector('[data-sv-qs-backdrop]');
    var qsTitle = qsSheet ? qsSheet.querySelector('[data-sv-qs-title]') : null;
    var qsPrice = qsSheet ? qsSheet.querySelector('[data-sv-qs-price]') : null;
    var qsVariants = qsSheet ? qsSheet.querySelector('[data-sv-qs-variants]') : null;
    var qsQtyVal = qsSheet ? qsSheet.querySelector('[data-sv-qs-qty-val]') : null;
    var qsSubmit = qsSheet ? qsSheet.querySelector('[data-sv-qs-submit]') : null;
    var qsPdp = qsSheet ? qsSheet.querySelector('[data-sv-qs-pdp]') : null;
    var qsReturnEl = null;
    var qsInertNodes = [];
    var qsSelectedVar = null;
    var qsQty = 1;

    function openQuickSelect(card, triggerEl) {
      if (!qsSheet) return;
      qsReturnEl = triggerEl || document.activeElement;
      qsQty = 1;
      if (qsQtyVal) qsQtyVal.textContent = '1';
      if (qsTitle) qsTitle.textContent = card.getAttribute('data-sv-title') || 'Object';
      if (qsPrice) {
        var pr = card.getAttribute('data-sv-price-label') || '';
        qsPrice.textContent = pr;
        if (pr) qsPrice.removeAttribute('hidden'); else qsPrice.setAttribute('hidden', '');
      }
      if (qsPdp) qsPdp.setAttribute('href', card.getAttribute('data-sv-url') || '#tbd');

      var vars = [];
      try {
        vars = JSON.parse(card.getAttribute('data-sv-variants') || '[]');
      } catch (_e) {}
      if (!vars.length) {
        vars = [{ id: card.getAttribute('data-sv-variant-id') || 'v1', title: 'Standard', price: card.getAttribute('data-sv-price-label') || '' }];
      }
      qsSelectedVar = vars[0];
      if (qsVariants) {
        qsVariants.innerHTML = '';
        for (var i = 0; i < vars.length; i++) {
          var v = vars[i];
          var pill = document.createElement('button');
          pill.type = 'button';
          pill.className = 'sv-pill';
          pill.setAttribute('role', 'radio');
          pill.setAttribute('aria-checked', i === 0 ? 'true' : 'false');
          pill.textContent = v.title || 'Option ' + (i + 1);
          pill.setAttribute('data-sv-var-id', String(v.id));
          (function (variantObj, btn) {
            btn.addEventListener('click', function () {
              qsSelectedVar = variantObj;
              var sibs = qsVariants.querySelectorAll('[role="radio"]');
              for (var j = 0; j < sibs.length; j++) sibs[j].setAttribute('aria-checked', 'false');
              btn.setAttribute('aria-checked', 'true');
            });
          })(v, pill);
          qsVariants.appendChild(pill);
        }
      }

      qsSheet.removeAttribute('hidden');
      qsSheet.style.display = 'flex';
      qsSheet.setAttribute('data-sv-open', 'true');
      if (qsBackdrop) {
        qsBackdrop.removeAttribute('hidden');
        qsBackdrop.style.display = 'block';
        qsBackdrop.setAttribute('data-sv-open', 'true');
      }
      var kids = Array.prototype.slice.call(document.body.children);
      qsInertNodes = [];
      for (var k = 0; k < kids.length; k++) {
        if (kids[k] !== qsSheet && kids[k] !== qsBackdrop && kids[k].tagName !== 'SCRIPT' && kids[k].tagName !== 'STYLE' && !kids[k].hasAttribute('inert')) {
          kids[k].setAttribute('inert', '');
          qsInertNodes.push(kids[k]);
        }
      }
      setState('overlay_open_trapped');
      var closeBtn = qsSheet.querySelector('[data-portal-close]');
      if (closeBtn) closeBtn.focus();
    }

    function closeQuickSelect() {
      if (!qsSheet || qsSheet.hidden) return;
      qsSheet.setAttribute('hidden', '');
      qsSheet.style.display = 'none';
      qsSheet.setAttribute('data-sv-open', 'false');
      if (qsBackdrop) {
        qsBackdrop.setAttribute('hidden', '');
        qsBackdrop.style.display = 'none';
        qsBackdrop.setAttribute('data-sv-open', 'false');
      }
      for (var i = 0; i < qsInertNodes.length; i++) {
        qsInertNodes[i].removeAttribute('inert');
      }
      qsInertNodes = [];
      setState('overlay_return_focus');
      if (qsReturnEl && typeof qsReturnEl.focus === 'function') {
        qsReturnEl.focus();
      }
      qsReturnEl = null;
      setState('col_idle');
    }

    if (qsSheet) {
      qsSheet.addEventListener('click', function (e) {
        var t = e.target;
        if (!t || !t.closest) return;
        if (t.closest('[data-portal-close]')) { e.preventDefault(); closeQuickSelect(); return; }
        if (t.closest('[data-sv-qs-qty-dec]')) { qsQty = Math.max(1, qsQty - 1); if (qsQtyVal) qsQtyVal.textContent = String(qsQty); return; }
        if (t.closest('[data-sv-qs-qty-inc]')) { qsQty = qsQty + 1; if (qsQtyVal) qsQtyVal.textContent = String(qsQty); return; }
        if (t.closest('[data-sv-qs-submit]') && qsSelectedVar) {
          if (global.SVCart && typeof global.SVCart.add === 'function') {
            global.SVCart.add({
              skuId: String(qsSelectedVar.id),
              variantId: String(qsSelectedVar.id),
              title: qsTitle ? qsTitle.textContent : 'Object',
              variantTitle: qsSelectedVar.title || 'Standard',
              qty: qsQty
            });
          }
          closeQuickSelect();
        }
      });
    }
    if (qsBackdrop) qsBackdrop.addEventListener('click', closeQuickSelect);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && qsSheet && !qsSheet.hidden) closeQuickSelect();
    });

    // Card [+] Add / Quick-Select with 2.5s idempotency
    root.addEventListener('click', function (e) {
      var addBtn = e.target && e.target.closest ? e.target.closest('[data-sv-col-add]') : null;
      if (!addBtn) return;
      e.preventDefault();

      if (addBtn.getAttribute('aria-disabled') === 'true') {
        setState('col_item_unavailable');
        toastMsg('Currently unavailable — view product details.');
        setTimeout(function () { if (root.getAttribute('data-sv-state') === 'col_item_unavailable') setState('col_idle'); }, 1200);
        return;
      }

      var card = addBtn.closest('[data-sv-col-card]');
      if (!card) return;
      if (card.getAttribute('data-sv-multi') === 'true') {
        openQuickSelect(card, addBtn);
        return;
      }

      var skuId = card.getAttribute('data-sv-sku') || 'col-sku';
      var variantId = card.getAttribute('data-sv-variant-id') || skuId;
      var lockKey = skuId + ':' + variantId;
      var now = Date.now();
      if (addLocks[lockKey] && (now - addLocks[lockKey]) < IDEMPOTENCY_MS) {
        setState('col_card_idempotent_locked');
        try { global.dispatchEvent(new CustomEvent('sv.col.add_intent', { detail: { blocked: true, skuId: skuId } })); } catch (_e) {}
        toastMsg('Already adding to bag.');
        return;
      }
      addLocks[lockKey] = now;
      setTimeout(function () { if (addLocks[lockKey] === now) delete addLocks[lockKey]; }, IDEMPOTENCY_MS);

      setState('col_card_add_inflight');
      try { global.dispatchEvent(new CustomEvent('sv.col.add_intent', { detail: { blocked: false, skuId: skuId } })); } catch (_e2) {}

      var hasUnifiedCartToast = Boolean(global.SVCart && typeof global.SVCart.setShippingProgress === 'function');
      if (global.SVCart && typeof global.SVCart.add === 'function') {
        global.SVCart.add({
          skuId: skuId,
          variantId: variantId,
          title: card.getAttribute('data-sv-title') || 'Object',
          vendor: card.getAttribute('data-sv-vendor') || 'Partner Workshop',
          qty: 1
        });
      }
      if (!hasUnifiedCartToast) {
        toastMsg('Added 1 to Bag.');
      }
      setState('col_idle');
    });

    // 3s Price Timeout Silent Fold (FB-1)
    function foldTimedOutPrices() {
      var rows = root.querySelectorAll('[data-sv-col-price-row][data-sv-price-pending="true"]');
      if (!rows.length) return;
      for (var i = 0; i < rows.length; i++) {
        rows[i].setAttribute('hidden', '');
      }
      setState('col_price_timeout_hidden');
    }

    setTimeout(foldTimedOutPrices, TIMEOUT_MS);
    global.addEventListener('sv:data', function (e) {
      var d = e && e.detail ? e.detail : null;
      if (d && d.timeout) {
        var allPrices = root.querySelectorAll('[data-sv-col-price-row]');
        for (var i = 0; i < allPrices.length; i++) allPrices[i].setAttribute('hidden', '');
        setState('col_price_timeout_hidden');
      }
    });

    global.addEventListener('hashchange', function () {
      enforceFoodSeasonIsolation();
    });

    /* B-gen L5@v02: /en-ca/ non-food isolation, dirty-tag guard & second-rail quick-filters */
    var dirtyTagRe = /\b(honey|meat|dairy-short-life|uncertified-lithium)\b/i;
    var ediblePoolRe = /(?:^|[,\s])(pool-1|pool-2|pool-3|food|edible)(?=$|[,\s])/i;
    var caBanner = root.querySelector('[data-sv-ca-banner]');
    var pillBtns = root.querySelectorAll('[data-sv-filter-pill]');
    var activeQuickFilter = 'all';

    try {
      var qp = new URLSearchParams(global.location.search || '');
      if (qp.get('filter')) activeQuickFilter = qp.get('filter');
    } catch (e) {}

    function isCaNonFood() {
      var path = String((global.location && global.location.pathname) || '').toLowerCase();
      var flag = global.SVMarket ? global.SVMarket.caNonFoodOnly !== false : true;
      return /^\/[a-z]{2}-ca(?=\/|$)/.test(path) && flag;
    }

    function applyB02Guards() {
      var caOnly = isCaNonFood();
      if (caBanner) caBanner.hidden = !caOnly;
      var edibleTabs = root.querySelectorAll('[data-sv-edible-tab="true"]');
      for (var t = 0; t < edibleTabs.length; t++) edibleTabs[t].hidden = caOnly;
      var ediblePills = root.querySelectorAll('[data-sv-edible-pill="true"]');
      for (var p = 0; p < ediblePills.length; p++) ediblePills[p].hidden = caOnly;

      var cards = root.querySelectorAll('[data-sv-col-card]');
      var visibleCount = 0;
      for (var c = 0; c < cards.length; c++) {
        var card = cards[c];
        var tags = (card.getAttribute('data-sv-tags') || '').toLowerCase();
        var mode = (card.getAttribute('data-sv-fulfillment-mode') || '').toLowerCase();
        var isFood = card.getAttribute('data-sv-is-food') === 'true' || ediblePoolRe.test(tags);

        var blocked = dirtyTagRe.test(tags) || (caOnly && isFood);
        var matchPill = true;
        if (activeQuickFilter === 'regular') matchPill = mode !== 'mto_express' && tags.indexOf('sv_pool:pool-5') < 0;
        else if (activeQuickFilter === 'mto_48h') matchPill = mode === 'mto_express' || tags.indexOf('sv_pool:pool-5') >= 0;
        else if (activeQuickFilter !== 'all') matchPill = tags.indexOf(activeQuickFilter) >= 0;

        if (blocked || !matchPill) {
          card.hidden = true;
        } else {
          card.hidden = false;
          visibleCount += 1;
        }
      }
      var countEl = root.querySelector('[data-sv-col-count]');
      if (countEl) countEl.textContent = visibleCount + ' items';
    }

    for (var pb = 0; pb < pillBtns.length; pb++) {
      pillBtns[pb].setAttribute('aria-pressed', pillBtns[pb].getAttribute('data-sv-filter-pill') === activeQuickFilter ? 'true' : 'false');
      pillBtns[pb].addEventListener('click', function (ev) {
        activeQuickFilter = ev.currentTarget.getAttribute('data-sv-filter-pill') || 'all';
        for (var j = 0; j < pillBtns.length; j++) {
          pillBtns[j].setAttribute('aria-pressed', pillBtns[j] === ev.currentTarget ? 'true' : 'false');
        }
        try {
          var u = new URL(global.location.href);
          if (activeQuickFilter === 'all') u.searchParams.delete('filter');
          else u.searchParams.set('filter', activeQuickFilter);
          global.history.replaceState({}, '', u.toString());
        } catch (e) {}
        applyB02Guards();
      });
    }

    enforceFoodSeasonIsolation();
    applyFilterAndSort();
    applyB02Guards();
  }

  function bootAll() {
    var mods = document.querySelectorAll('[data-sv-module="global-collection"]');
    for (var i = 0; i < mods.length; i++) {
      bootCollection(mods[i]);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootAll);
  } else {
    bootAll();
  }
  document.addEventListener('shopline:section:load', bootAll);
})(window);
