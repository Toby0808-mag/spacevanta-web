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

  global.SVCart = {
    add: add,
    syncBagBadges: syncBagBadges,
    IDEMPOTENCY_MS: IDEMPOTENCY_MS
  };
})(window);
