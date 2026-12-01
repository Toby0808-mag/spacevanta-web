/**
 * SpaceVanta Global Cart Runtime (public/sv-cart/sv-cart.js)
 * Aligned to sv-dna-global-kit (dna.runtime.js SV.kit.cart / action.guard 2.5s lock)
 * with standalone fallback when dna.runtime.js is not yet loaded.
 * Strictly never touches Shopline Checkout.
 */
(function (global) {
  'use strict';

  var IDEMPOTENCY_MS = 2500;
  var TIMEOUT_MS = 3000;
  var inflightLocks = Object.create(null);
  var bagCount = 0;

  function syncBagBadges(delta) {
    bagCount = Math.max(0, bagCount + (delta || 0));
    var nodes = document.querySelectorAll('[data-sv-cart-count]');
    for (var i = 0; i < nodes.length; i++) {
      var cur = parseInt(nodes[i].textContent || '0', 10);
      var next = isNaN(cur) ? bagCount : cur + (delta || 0);
      nodes[i].textContent = String(Math.max(0, next));
      nodes[i].removeAttribute('hidden');
    }
    try {
      global.dispatchEvent(new CustomEvent('sv:cart-updated', {
        detail: { delta: delta || 0, count: bagCount }
      }));
    } catch (e) {}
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
      if (inflightLocks[lockKey] === now) {
        delete inflightLocks[lockKey];
      }
    }, IDEMPOTENCY_MS);

    var sv = global.SpaceVanta || global.SV;
    if (sv && sv.kit && sv.kit.cart && typeof sv.kit.cart.add === 'function') {
      return sv.kit.cart.add(variantId, qty).then(function (res) {
        if (res && res.ok) {
          syncBagBadges(qty);
          return { ok: true, skuId: skuId, variantId: variantId, qty: qty, intentKey: lockKey + ':' + now, source: res.source };
        }
        return { ok: false, intentKey: lockKey + ':' + now };
      });
    }

    var endpoint = opts.endpoint || '/cart/add.js';
    var isRealVariant = /^\d+$/.test(variantId) && global.location && /^https?:/.test(global.location.protocol);

    if (!isRealVariant || typeof fetch !== 'function') {
      syncBagBadges(qty);
      return Promise.resolve({
        ok: true,
        simulated: !isRealVariant,
        skuId: skuId,
        variantId: variantId,
        qty: qty,
        intentKey: lockKey + ':' + now
      });
    }

    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (ctl) ctl.abort();
    }, opts.timeout || TIMEOUT_MS);

    return fetch(endpoint, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ items: [{ id: variantId, quantity: qty }] }),
      signal: ctl ? ctl.signal : undefined
    })
      .then(function (res) {
        clearTimeout(timer);
        if (!res.ok) {
          return { ok: false, status: res.status, intentKey: lockKey + ':' + now };
        }
        syncBagBadges(qty);
        return { ok: true, skuId: skuId, variantId: variantId, qty: qty, intentKey: lockKey + ':' + now };
      })
      .catch(function () {
        clearTimeout(timer);
        return { ok: false, timeout: true, intentKey: lockKey + ':' + now };
      });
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

    var totalQty = list.reduce(function (acc, it) {
      return acc + Math.max(1, parseInt(it.qty || it.quantity, 10) || 1);
    }, 0);

    var payloadItems = list.map(function (it) {
      var entry = {
        id: String(it.variantId || it.skuId || it.id),
        quantity: Math.max(1, parseInt(it.qty || it.quantity, 10) || 1)
      };
      if (it.properties && typeof it.properties === 'object') {
        entry.properties = it.properties;
      }
      return entry;
    });

    var allReal = payloadItems.every(function (it) { return /^\d+$/.test(it.id); }) &&
      global.location && /^https?:/.test(global.location.protocol);

    function emitM02Pulse() {
      try {
        global.dispatchEvent(new CustomEvent('sv:m02-pulse', {
          detail: { delta: totalQty, count: bagCount, intentKey: lockKey }
        }));
      } catch (e) {}
    }

    if (!allReal || typeof fetch !== 'function') {
      syncBagBadges(totalQty);
      emitM02Pulse();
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
        syncBagBadges(totalQty);
        emitM02Pulse();
        return { ok: true, items: payloadItems, totalQty: totalQty, intentKey: lockKey + ':' + now };
      })
      .catch(function () {
        clearTimeout(timer);
        return { ok: false, timeout: true, intentKey: lockKey + ':' + now };
      });
  }

  global.SVCart = {
    add: add,
    addBatch: addBatch,
    syncBagBadges: syncBagBadges,
    IDEMPOTENCY_MS: IDEMPOTENCY_MS
  };
})(window);
