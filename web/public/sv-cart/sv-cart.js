/**
 * SpaceVanta Global Cart Runtime (public/sv-cart/sv-cart.js · L5@v01 · NO_VARIANT)
 * Single source of truth: window.SVCart
 * Emits read-only `sv:cart:updated` with { item_count, items, subtotal_formatted, shipping_progress }.
 * Drives M-02 3-point progress seam (C4 Toast + OV-1B Drawer + Cart Page).
 * Strictly never touches Shopline Checkout; 2.5s idempotent lock on checkout triggers.
 */
(function (global) {
  'use strict';

  var IDEMPOTENCY_MS = 2500;
  var TIMEOUT_MS = 3000;
  var inflightLocks = Object.create(null);
  var checkoutLockTs = 0;

  var state = {
    item_count: 0,
    items: [],
    note: '',
    subtotal_formatted: 'HK$0.00',
    shipping_progress: {
      available: false,
      pct: 0,
      copy: '',
      unlocked: false
    }
  };
  var hydrated = false;

  function isLiveStore() {
    if (!global.location) return false;
    if (!/^https?:$/.test(global.location.protocol)) return false;
    if (/[?&]sv_mock=1\b/.test(global.location.search || '')) return false;
    return typeof fetch === 'function';
  }

  function formatMoney(cents, currency) {
    var num = Number(cents);
    if (!isFinite(num)) return 'HK$0.00';
    var prefix = !currency || currency === 'HKD' ? 'HK$' : currency + ' ';
    return prefix + (num / 100).toFixed(2);
  }

  function normalizeCartPayload(data) {
    if (!data || typeof data !== 'object') return null;
    var rawItems = Array.isArray(data.items) ? data.items : [];
    var items = [];
    var totalCount = 0;
    for (var i = 0; i < rawItems.length; i++) {
      var it = rawItems[i] || {};
      var qty = Math.max(0, parseInt(it.quantity != null ? it.quantity : it.qty, 10) || 0);
      if (qty === 0) continue;
      totalCount += qty;
      var props = it.properties || {};
      items.push({
        key: String(it.key || it.variant_id || it.variantId || it.id || i),
        skuId: String(it.product_id || it.skuId || it.id || ''),
        variantId: String(it.variant_id || it.variantId || it.id || ''),
        title: it.product_title || it.title || 'Modular Object',
        vendor: it.vendor || 'Partner Workshop',
        variantTitle: it.variant_title || it.variantTitle || 'Standard',
        pool: props._sv_pool || props.pool || it.pool || 'In-Stock',
        qty: qty
      });
    }
    var count = typeof data.item_count === 'number' ? data.item_count : totalCount;
    var sub = data.subtotal_formatted || data.total_price_formatted ||
      (typeof data.total_price === 'number' ? formatMoney(data.total_price, data.currency) : state.subtotal_formatted);
    return {
      item_count: count,
      items: items,
      note: typeof data.note === 'string' ? data.note : state.note,
      subtotal_formatted: sub
    };
  }

  function getKit() {
    var sv = global.SpaceVanta || global.SV || {};
    return sv.kit || {};
  }

  function syncBagBadges(delta, explicitTotal) {
    if (typeof explicitTotal === 'number') {
      state.item_count = Math.max(0, explicitTotal);
    } else {
      state.item_count = Math.max(0, state.item_count + (delta || 0));
    }
    var nodes = document.querySelectorAll('[data-sv-cart-count]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = String(state.item_count);
      nodes[i].removeAttribute('hidden');
    }
  }

  function syncProgressSeams() {
    var prog = state.shipping_progress || { available: false, pct: 0, copy: '' };
    var wraps = document.querySelectorAll('[data-sv-progress-wrap]');
    var fills = document.querySelectorAll('[data-sv-progress-fill]');
    var copies = document.querySelectorAll('[data-sv-progress-copy]');

    for (var i = 0; i < wraps.length; i++) {
      if (prog.available && state.item_count > 0) {
        wraps[i].removeAttribute('hidden');
      } else {
        wraps[i].setAttribute('hidden', '');
      }
    }
    for (var j = 0; j < fills.length; j++) {
      fills[j].style.width = prog.available ? Math.max(0, Math.min(100, prog.pct)) + '%' : '0%';
    }
    for (var k = 0; k < copies.length; k++) {
      copies[k].textContent = prog.copy || '';
    }
  }

  function emitCartUpdated() {
    syncBagBadges(0, state.item_count);
    syncProgressSeams();
    renderDrawer();
    try {
      global.dispatchEvent(new CustomEvent('sv:cart:updated', {
        detail: {
          item_count: state.item_count,
          items: state.items.slice(),
          note: state.note,
          subtotal_formatted: state.subtotal_formatted,
          shipping_progress: Object.assign({}, state.shipping_progress)
        }
      }));
      // Backward compatibility event
      global.dispatchEvent(new CustomEvent('sv:cart-updated', {
        detail: { count: state.item_count, delta: 0 }
      }));
    } catch (_e) {}
  }

  function showProgressToast(message) {
    var kit = getKit();
    if (kit.toast && typeof kit.toast.show === 'function') {
      kit.toast.show(message);
    }
    // Inject/update M-02 2px progress seam on active toast if available
    var region = document.querySelector('[data-sv-toast-region]');
    if (region && state.shipping_progress && state.shipping_progress.available) {
      var seam = region.querySelector('[data-sv-progress-wrap="toast"]');
      if (!seam) {
        seam = document.createElement('div');
        seam.className = 'sv-m02-toast-seam';
        seam.setAttribute('data-sv-progress-wrap', 'toast');
        var fill = document.createElement('span');
        fill.className = 'sv-m02-toast-seam__fill';
        fill.setAttribute('data-sv-progress-fill', 'toast');
        seam.appendChild(fill);
        region.insertBefore(seam, region.firstChild);
      }
      var f = seam.querySelector('[data-sv-progress-fill="toast"]');
      if (f) {
        f.style.width = Math.max(0, Math.min(100, state.shipping_progress.pct)) + '%';
      }
    }
  }

  function renderDrawer() {
    var drawer = document.querySelector('[data-sv-cart-drawer]');
    if (!drawer) return;
    var itemsEl = drawer.querySelector('[data-sv-drawer-items]');
    var emptyEl = drawer.querySelector('[data-sv-drawer-empty]');
    var footEl = drawer.querySelector('[data-sv-drawer-foot]');
    var subEl = drawer.querySelector('[data-sv-drawer-subtotal]');

    if (subEl) subEl.textContent = state.subtotal_formatted || 'HK$0.00';

    if (state.item_count === 0 || state.items.length === 0) {
      if (itemsEl) { itemsEl.innerHTML = ''; itemsEl.setAttribute('hidden', ''); }
      if (emptyEl) emptyEl.removeAttribute('hidden');
      if (footEl) footEl.setAttribute('hidden', '');
      return;
    }

    if (emptyEl) emptyEl.setAttribute('hidden', '');
    if (footEl) footEl.removeAttribute('hidden');
    if (!itemsEl) return;
    itemsEl.removeAttribute('hidden');

    itemsEl.innerHTML = '';
    for (var i = 0; i < state.items.length; i++) {
      var it = state.items[i];
      var row = document.createElement('div');
      row.className = 'sv-cart-drawer__item sv-m03-row';
      row.setAttribute('data-sv-line-key', String(it.key || it.variantId || i));

      var info = document.createElement('div');
      info.className = 'sv-cart-drawer__item-info';
      var title = document.createElement('p');
      title.className = 'sv-cart-drawer__item-title';
      title.textContent = it.title || 'Modular Object';
      var meta = document.createElement('p');
      meta.className = 'sv-cart-drawer__item-meta';
      meta.textContent = 'Maker: ' + (it.vendor || 'Partner Workshop') + ' · ' + (it.variantTitle || 'Standard');
      var pool = document.createElement('span');
      pool.className = 'sv-cart-c3-chip';
      pool.textContent = it.pool || 'In-Stock';
      if (/^(Bundle|MTO|Scene)$/i.test(pool.textContent)) {
        pool.setAttribute('translate', 'no');
        pool.classList.add('notranslate');
      }
      info.appendChild(title);
      info.appendChild(meta);
      info.appendChild(pool);

      var ctrl = document.createElement('div');
      ctrl.className = 'sv-cart-drawer__item-ctrl';
      var stepper = document.createElement('div');
      stepper.className = 'sv-stepper sv-cart-stepper';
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

      ctrl.appendChild(stepper);
      ctrl.appendChild(rm);
      row.appendChild(info);
      row.appendChild(ctrl);
      itemsEl.appendChild(row);
    }
  }

  function add(payload) {
    var opts = payload || {};
    var skuId = String(opts.skuId || '');
    var variantId = String(opts.variantId || skuId);
    var qty = Math.max(1, parseInt(opts.qty, 10) || 1);
    var lockKey = skuId + ':' + variantId;
    var now = Date.now();

    if (inflightLocks[lockKey] && now - inflightLocks[lockKey] < IDEMPOTENCY_MS) {
      return Promise.resolve({ ok: false, deduped: true, intentKey: lockKey });
    }
    inflightLocks[lockKey] = now;
    setTimeout(function () {
      if (inflightLocks[lockKey] === now) delete inflightLocks[lockKey];
    }, IDEMPOTENCY_MS);

    var existing = null;
    for (var i = 0; i < state.items.length; i++) {
      if (String(state.items[i].variantId) === variantId) {
        existing = state.items[i];
        break;
      }
    }
    if (existing) {
      existing.qty += qty;
    } else {
      state.items.push({
        key: variantId,
        skuId: skuId,
        variantId: variantId,
        title: opts.title || 'Modular Desk Architecture Tray',
        vendor: opts.vendor || 'Kuroda Precision Works',
        variantTitle: opts.variantTitle || 'Matte Gunmetal',
        pool: opts.pool || 'In-Stock',
        qty: qty
      });
    }
    state.item_count += qty;
    emitCartUpdated();
    showProgressToast('Added ' + qty + ' to Bag.');

    var isRealVariant = /^\d+$/.test(variantId) && global.location && /^https?:/.test(global.location.protocol);
    if (!isRealVariant || typeof fetch !== 'function') {
      return Promise.resolve({ ok: true, simulated: true, skuId: skuId, variantId: variantId, qty: qty });
    }

    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, opts.timeout || TIMEOUT_MS);
    return fetch(opts.endpoint || '/cart/add.js', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ items: [{ id: variantId, quantity: qty }] }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (res) {
      clearTimeout(timer);
      if (res.ok && typeof res.json === 'function') {
        return fetchCart().then(function () {
          return { ok: true, status: res.status, skuId: skuId, variantId: variantId, qty: qty };
        });
      }
      return { ok: res.ok, status: res.status, skuId: skuId, variantId: variantId, qty: qty };
    }).catch(function () {
      clearTimeout(timer);
      return { ok: false, timeout: true };
    });
  }

  function change(lineKey, nextQty) {
    var q = Math.max(0, parseInt(nextQty, 10) || 0);
    var total = 0;
    var nextItems = [];
    for (var i = 0; i < state.items.length; i++) {
      var it = state.items[i];
      if (String(it.key) === String(lineKey) || String(it.variantId) === String(lineKey)) {
        if (q > 0) {
          it.qty = q;
          nextItems.push(it);
          total += q;
        }
      } else {
        nextItems.push(it);
        total += (it.qty || 1);
      }
    }
    state.items = nextItems;
    state.item_count = total;
    emitCartUpdated();

    if (!isLiveStore()) {
      return Promise.resolve({ ok: true, simulated: true, item_count: total });
    }
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT_MS);
    return fetch('/cart/change.js', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ id: String(lineKey), quantity: q }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) return { ok: false, status: res.status, item_count: total };
      return res.json().then(function (json) {
        var norm = normalizeCartPayload(json);
        if (norm) hydrate(norm);
        return { ok: true, item_count: state.item_count, subtotal_formatted: state.subtotal_formatted };
      });
    }).catch(function () {
      clearTimeout(timer);
      return { ok: true, simulated: true, item_count: total };
    });
  }

  function updateNote(noteText) {
    state.note = String(noteText || '');
    showProgressToast('Order note saved.');
    if (!isLiveStore()) {
      return Promise.resolve({ ok: true, simulated: true, note: state.note });
    }
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT_MS);
    return fetch('/cart/update.js', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ note: state.note }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) return { ok: false, status: res.status, note: state.note };
      return res.json().then(function (json) {
        var norm = normalizeCartPayload(json);
        if (norm) hydrate(norm);
        return { ok: true, note: state.note };
      });
    }).catch(function () {
      clearTimeout(timer);
      return { ok: true, simulated: true, note: state.note };
    });
  }

  function hydrate(next) {
    if (!next) return;
    hydrated = true;
    if (Array.isArray(next.items)) state.items = next.items;
    if (typeof next.item_count === 'number') state.item_count = next.item_count;
    if (typeof next.note === 'string') state.note = next.note;
    if (next.subtotal_formatted) state.subtotal_formatted = next.subtotal_formatted;
    if (next.shipping_progress) setShippingProgress(next.shipping_progress);
    emitCartUpdated();
  }

  function fetchCart() {
    if (!isLiveStore()) return Promise.resolve(state);
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT_MS);
    return fetch('/cart.js', {
      method: 'GET',
      credentials: 'same-origin',
      headers: { 'Accept': 'application/json' },
      signal: ctl ? ctl.signal : undefined
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) return state;
      return res.json().then(function (json) {
        var norm = normalizeCartPayload(json);
        if (norm) hydrate(norm);
        return state;
      });
    }).catch(function () {
      clearTimeout(timer);
      return state;
    });
  }

  function setShippingProgress(prog) {
    if (!prog || prog.timeout) {
      state.shipping_progress = { available: false, pct: 0, copy: '', unlocked: false };
    } else {
      state.shipping_progress = {
        available: Boolean(prog.available),
        pct: Math.max(0, Math.min(100, Number(prog.pct) || 0)),
        copy: String(prog.copy || ''),
        unlocked: Boolean(prog.unlocked || Number(prog.pct) >= 100)
      };
    }
    syncProgressSeams();
  }

  function triggerCheckout(triggerEl) {
    var now = Date.now();
    if (triggerEl) {
      triggerEl.setAttribute('data-sv-pressed', 'true');
      setTimeout(function () { triggerEl.removeAttribute('data-sv-pressed'); }, 120);
    }
    if (checkoutLockTs && (now - checkoutLockTs) < IDEMPOTENCY_MS) {
      try {
        global.dispatchEvent(new CustomEvent('sv.cart.checkout_intent', { detail: { blocked: true } }));
      } catch (_e) {}
      showProgressToast('Checkout already initiated.');
      return false;
    }
    checkoutLockTs = now;
    try {
      global.dispatchEvent(new CustomEvent('sv.cart.checkout_intent', { detail: { blocked: false } }));
    } catch (_e2) {}
    return true;
  }

  // Fallback portal for OV-1B drawer
  var drawerReturnEl = null;
  var drawerInert = [];
  function openDrawer(triggerEl) {
    var drawer = document.querySelector('[data-sv-cart-drawer]');
    if (!drawer) return false;
    renderDrawer();
    syncProgressSeams();
    var kit = getKit();
    if (kit.portal && typeof kit.portal.register === 'function' && typeof kit.portal.open === 'function') {
      kit.portal.register('ov-1b', drawer);
      return kit.portal.open('ov-1b', triggerEl);
    }
    drawerReturnEl = triggerEl || document.activeElement;
    drawer.removeAttribute('hidden');
    drawer.style.display = 'flex';
    var kids = Array.prototype.slice.call(document.body.children);
    drawerInert = [];
    for (var i = 0; i < kids.length; i++) {
      if (kids[i] !== drawer && kids[i].tagName !== 'SCRIPT' && kids[i].tagName !== 'STYLE' && !kids[i].hasAttribute('inert')) {
        kids[i].setAttribute('inert', '');
        drawerInert.push(kids[i]);
      }
    }
    var closeBtn = drawer.querySelector('[data-portal-close]');
    if (closeBtn) closeBtn.focus();
    return true;
  }

  function closeDrawer() {
    var kit = getKit();
    if (kit.portal && typeof kit.portal.close === 'function') {
      kit.portal.close('close_button');
    }
    var drawer = document.querySelector('[data-sv-cart-drawer]');
    if (drawer && !drawer.hidden) {
      drawer.setAttribute('hidden', '');
      drawer.style.display = 'none';
      for (var j = 0; j < drawerInert.length; j++) {
        drawerInert[j].removeAttribute('inert');
      }
      drawerInert = [];
      if (drawerReturnEl && typeof drawerReturnEl.focus === 'function') {
        drawerReturnEl.focus();
      }
      drawerReturnEl = null;
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    var openBtn = t.closest('[data-sv-open-cart-drawer]');
    if (openBtn) { e.preventDefault(); openDrawer(openBtn); return; }

    var closeBtn = t.closest('[data-sv-cart-drawer] [data-portal-close]');
    if (closeBtn) { e.preventDefault(); closeDrawer(); return; }

    var decBtn = t.closest('[data-sv-cart-dec]');
    if (decBtn) {
      var k1 = decBtn.getAttribute('data-sv-cart-dec');
      var cur1 = 1;
      for (var i = 0; i < state.items.length; i++) {
        if (String(state.items[i].key) === k1 || String(state.items[i].variantId) === k1) cur1 = state.items[i].qty;
      }
      change(k1, Math.max(0, cur1 - 1));
      return;
    }

    var incBtn = t.closest('[data-sv-cart-inc]');
    if (incBtn) {
      var k2 = incBtn.getAttribute('data-sv-cart-inc');
      var cur2 = 1;
      for (var j = 0; j < state.items.length; j++) {
        if (String(state.items[j].key) === k2 || String(state.items[j].variantId) === k2) cur2 = state.items[j].qty;
      }
      change(k2, cur2 + 1);
      return;
    }

    var rmBtn = t.closest('[data-sv-cart-remove]');
    if (rmBtn) {
      change(rmBtn.getAttribute('data-sv-cart-remove'), 0);
      return;
    }

    var chkBtn = t.closest('[data-sv-checkout-trigger]');
    if (chkBtn) {
      var isMock = global.location && /[?&]sv_mock=1\b/.test(global.location.search || '');
      var allowed = triggerCheckout(chkBtn);
      if (!allowed || isMock) {
        e.preventDefault();
        return;
      }
      var form = chkBtn.closest('form');
      if (!form && chkBtn.tagName !== 'A') {
        global.location.href = '/checkout';
      }
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDrawer();
  });

  // Listen to sv:data for M-02 shipping progress & 3s timeout
  var progTimer = setTimeout(function () {
    if (!state.shipping_progress.available) {
      setShippingProgress({ timeout: true });
    }
  }, TIMEOUT_MS);

  global.addEventListener('sv:data', function (e) {
    clearTimeout(progTimer);
    var d = e && e.detail ? e.detail : null;
    if (!d || d.timeout) {
      setShippingProgress({ timeout: true });
      return;
    }
    var prog = d.bundle && d.bundle.shippingProgress ? d.bundle.shippingProgress : d.shippingProgress;
    if (prog) {
      setShippingProgress(prog);
    }
  });

  var readyPromise = isLiveStore() ? fetchCart() : Promise.resolve(state);


  function emitM02Pulse(delta, intentKey) {
    try {
      global.dispatchEvent(new CustomEvent('sv:m02-pulse', {
        detail: { delta: delta || 0, count: state.item_count, intentKey: intentKey || '' }
      }));
    } catch (e) {}
  }

  function addBatch(items, opts) {
    var list = Array.isArray(items) ? items.filter(function (it) { return it && (it.variantId || it.skuId || it.id); }) : [];
    var cfg = opts || {};
    if (!list.length) {
      return Promise.resolve({ ok: false, empty: true, dispatched: false });
    }
    var lockKey = 'batch:' + String(cfg.intentKey || list.map(function (it) {
      return String(it.variantId || it.skuId || it.id) + 'x' + (parseInt(it.qty || it.quantity, 10) || 1);
    }).join('|'));
    var now = Date.now();
    if (inflightLocks[lockKey] && now - inflightLocks[lockKey] < IDEMPOTENCY_MS) {
      return Promise.resolve({ ok: false, deduped: true, intentKey: lockKey });
    }
    inflightLocks[lockKey] = now;
    setTimeout(function () {
      if (inflightLocks[lockKey] === now) {
        delete inflightLocks[lockKey];
      }
    }, IDEMPOTENCY_MS);

    var totalQty = 0;
    var payloadItems = list.map(function (it) {
      var q = Math.max(1, parseInt(it.qty || it.quantity, 10) || 1);
      totalQty += q;
      var entry = {
        id: String(it.variantId || it.skuId || it.id),
        quantity: q
      };
      if (it.properties && typeof it.properties === 'object') {
        entry.properties = it.properties;
      }
      return entry;
    });

    var allReal = payloadItems.every(function (it) { return /^\d+$/.test(it.id); }) && isLiveStore();

    if (!allReal) {
      list.forEach(function (it, idx) {
        var vid = String(it.variantId || it.skuId || it.id);
        var q = Math.max(1, parseInt(it.qty || it.quantity, 10) || 1);
        var found = null;
        for (var i = 0; i < state.items.length; i++) {
          if (String(state.items[i].variantId) === vid) { found = state.items[i]; break; }
        }
        if (found) {
          found.qty += q;
        } else {
          state.items.push({
            key: vid + ':' + idx,
            skuId: String(it.skuId || vid),
            variantId: vid,
            title: it.title || 'Routine Item',
            vendor: it.vendor || 'Partner Workshop',
            variantTitle: it.variantTitle || 'Standard',
            pool: (it.properties && it.properties._sv_pool) || it.pool || 'Bundle',
            qty: q
          });
        }
      });
      state.item_count += totalQty;
      emitCartUpdated();
      emitM02Pulse(totalQty, lockKey);
      return Promise.resolve({
        ok: true,
        simulated: true,
        items: payloadItems,
        totalQty: totalQty,
        intentKey: lockKey + ':' + now
      });
    }

    var endpoint = cfg.endpoint || '/cart/add.js';
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (ctl) ctl.abort();
    }, cfg.timeout || TIMEOUT_MS);

    return fetch(endpoint, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ items: payloadItems }),
      signal: ctl ? ctl.signal : undefined
    })
      .then(function (res) {
        clearTimeout(timer);
        if (!res.ok) {
          return { ok: false, status: res.status, intentKey: lockKey + ':' + now };
        }
        return fetchCart().then(function () {
          emitM02Pulse(totalQty, lockKey);
          return { ok: true, items: payloadItems, totalQty: totalQty, intentKey: lockKey + ':' + now };
        });
      })
      .catch(function () {
        clearTimeout(timer);
        return { ok: false, timeout: true, intentKey: lockKey + ':' + now };
      });
  }

  var privilegeLockTs = 0;

  function setConsolidation(mode) {
    var val = mode === 'split' ? 'split' : 'ship_together';
    state.consolidation = val;
    if (isLiveStore()) {
      fetch('/cart/update.js', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ attributes: { sv_consolidation: val } })
      }).catch(function () {});
    }
    emitCartUpdated();
    return Promise.resolve({ ok: true, sv_consolidation: val });
  }

  function setAirCoPay(mode) {
    var val = mode === 'air_copay' ? 'air_copay' : 'sea_ddp';
    state.shipping_mode = val;
    if (isLiveStore()) {
      fetch('/cart/update.js', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ attributes: { sv_shipping_mode: val } })
      }).catch(function () {});
    }
    emitCartUpdated();
    return Promise.resolve({ ok: true, sv_shipping_mode: val });
  }

  var privilegeAdapter = {
    claimSample: function (variantId, minItems) {
      var min = Math.max(1, parseInt(minItems, 10) || 4);
      var caOnly = global.SVMarket && global.SVMarket.caNonFoodOnly;
      if (!variantId || caOnly || state.item_count < min) {
        return Promise.resolve({ ok: false, skipped: true });
      }
      var now = Date.now();
      if (now - privilegeLockTs < 250) {
        return Promise.resolve({ ok: false, deduped: true });
      }
      privilegeLockTs = now;
      return add({
        skuId: variantId,
        variantId: variantId,
        qty: 1,
        title: 'Privilege Tasting Sample ($0)',
        pool: 'Privilege',
        properties: { _sv_privilege_sample: 'true', _sv_pool: 'Privilege' }
      });
    }
  };

  global.addEventListener('sv:bundle:add_batch', function (e) {
    var d = e && e.detail ? e.detail : null;
    if (!d || !Array.isArray(d.items) || !d.items.length) return;
    addBatch(d.items, { intentKey: d.intentKey || ('bundle:' + (d.market || '')) }).then(function (res) {
      if (res && res.ok) openDrawer();
    });
  });

  global.addEventListener('sv:scene:take_set', function (e) {
    var d = e && e.detail ? e.detail : null;
    if (!d || !Array.isArray(d.items) || !d.items.length) return;
    addBatch(d.items, { intentKey: 'scene:' + (d.sceneId || '') }).then(function (res) {
      if (res && res.ok) openDrawer();
    });
  });

  global.addEventListener('sv:scene:add_single', function (e) {
    var d = e && e.detail ? e.detail : null;
    if (!d || !(d.id || d.sku)) return;
    add({
      skuId: d.sku || d.id,
      variantId: d.id || d.sku,
      title: d.title || 'Scene Object',
      pool: 'Scene',
      qty: d.qty || 1
    }).then(function (res) {
      if (res && res.ok) openDrawer();
    });
  });

  global.SVCart = {
    add: add,
    addBatch: addBatch,
    change: change,
    updateNote: updateNote,
    setShippingProgress: setShippingProgress,
    setConsolidation: setConsolidation,
    setAirCoPay: setAirCoPay,
    privilegeAdapter: privilegeAdapter,
    triggerCheckout: triggerCheckout,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    syncBagBadges: syncBagBadges,
    fetchCart: fetchCart,
    whenReady: function () { return readyPromise; },
    isHydrated: function () { return hydrated; },
    getState: function () { return state; },
    hydrate: hydrate,
    IDEMPOTENCY_MS: IDEMPOTENCY_MS
  };
})(window);
