/**
 * SpaceVanta Global Cart Runtime — Isolated Fix Candidate (L5@v01 · _trial · non-destructive)
 * Replacement target at final unified cutover: web/public/sv-cart/sv-cart.js
 * Fixes verified bugs without touching live source files used by other templates:
 *   - [P0 #2a] Enforces isRealVariant guard BEFORE forwarding to storefront POST /cart/add.js
 *              so preview/non-numeric SKUs safely simulate & sync badges instead of failing 404/501.
 *   - [P0 #2b] Delegates live POST to SV.kit.cart.postStorefront (credentials:'same-origin',
 *              Shopline { items:[{id,quantity}] }) with zero recursion.
 *   - [P0 #2c] Bridges window.SpaceVanta.cart = api so .sv-pcard [data-sv-quick-add] syncs
 *              [data-sv-cart-count] badges and dispatches sv:cart-updated.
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
    var skuId = String(opts.skuId || opts.id || '');
    var variantId = String(opts.variantId || opts.id || skuId);
    var qty = Math.max(1, parseInt(opts.qty || opts.quantity, 10) || 1);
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

    var endpoint = opts.endpoint || '/cart/add.js';
    var isRealVariant = /^\d+$/.test(variantId) && global.location && /^https?:/.test(global.location.protocol);

    /* Guard preview / non-numeric SKUs BEFORE any live storefront network call */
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

    var sv = global.SpaceVanta || global.SV;
    if (sv && sv.kit && sv.kit.cart && typeof sv.kit.cart.postStorefront === 'function') {
      return sv.kit.cart.postStorefront(variantId, qty, {
        endpoint: endpoint,
        timeout: opts.timeout || TIMEOUT_MS
      }).then(function (res) {
        if (res && res.ok) {
          syncBagBadges(qty);
          return { ok: true, skuId: skuId, variantId: variantId, qty: qty, intentKey: lockKey + ':' + now, source: res.source };
        }
        return { ok: false, status: res && res.status, timeout: !!(res && res.timeout), intentKey: lockKey + ':' + now };
      });
    }

    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (ctl) ctl.abort();
    }, opts.timeout || TIMEOUT_MS);

    return fetch(endpoint, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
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

  var api = {
    add: add,
    syncBagBadges: syncBagBadges,
    IDEMPOTENCY_MS: IDEMPOTENCY_MS
  };

  global.SVCart = api;
  var sv = (global.SpaceVanta = global.SpaceVanta || {});
  sv.cart = api;
})(window);
