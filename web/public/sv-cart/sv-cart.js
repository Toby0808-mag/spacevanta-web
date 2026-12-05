/**
 * Space Vanta — POOL-01 Global Cart Runtime (public/sv-cart/sv-cart.js · L5@v01)
 * Single source of truth: window.SVCart
 * - Backward-compatible API with existing storefront callers (Bundle / Scene / PDP / Cart Page)
 * - Trilocale US / UK / CA currency & tax hint (ZERO HK$ / HKD exposure)
 * - L-SHELL-01: shipping-intelligence Worker (POST /quote, credentials: omit, 3000ms abort)
 *   -> drives SFX-2-FSP bright-seam bar; silently hides entire FSP bar on timeout/error/empty
 * - L-SHELL-03: promotion Worker (/apps/privilege/member, credentials: omit, 3000ms abort)
 *   -> drives $0 Privilege Bonus Tasting Slot; silently hides on timeout/ineligible/CA
 * - Fixed slots: US-only Air Co-Pay toggle + Ship Together default consolidation lock
 * - LOCK-Z0: Never modifies Shopline Checkout; 2500ms idempotent lock on checkout triggers
 */
(function (global) {
  'use strict';

  if (global.SVCart && global.SVCart.__pool01) return;

  var IDEMPOTENCY_MS = 2500;
  var TIMEOUT_MS = 3000;
  var inflightLocks = Object.create(null);
  var checkoutLockTs = 0;
  var privilegeLockTs = 0;
  var prevUnlocked = false;

  var CART_MARKETS = {
    US: {
      code: 'US',
      currency: 'USD',
      symbol: '$',
      taxHint: 'Priced & billed in USD · Duties & taxes included at checkout.',
      allowAirCoPay: true,
      allowFoodSample: true
    },
    UK: {
      code: 'UK',
      currency: 'GBP',
      symbol: '£',
      taxHint: 'Priced & billed in GBP · VAT & duties included (orders under £135 ship duty-free).',
      allowAirCoPay: false,
      allowFoodSample: true
    },
    CA: {
      code: 'CA',
      currency: 'CAD',
      symbol: 'C$',
      taxHint: 'Priced & billed in CAD · All duties & GST included.',
      allowAirCoPay: false,
      allowFoodSample: false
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
    if (typeof document !== 'undefined') {
      var attr = document.documentElement.getAttribute('data-sv-market');
      if (attr) return normalizeMarket(attr);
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

  function getMarketMeta(code) {
    var fallback = typeof state !== 'undefined' && state && state.market ? state.market : 'US';
    return CART_MARKETS[normalizeMarket(code || fallback)] || CART_MARKETS.US;
  }

  function formatMoney(cents, currencyOrMarket) {
    var num = Number(cents);
    if (!isFinite(num)) num = 0;
    var sym = getMarketMeta(currencyOrMarket).symbol;
    var cur = String(currencyOrMarket || '').toUpperCase();
    if (cur === 'USD' || cur === 'US') sym = '$';
    else if (cur === 'GBP' || cur === 'UK' || cur === 'GB') sym = '£';
    else if (cur === 'CAD' || cur === 'CA') sym = 'C$';
    return sym + (num / 100).toFixed(2);
  }

  var initialMarket = detectMarket();

  var state = {
    market: initialMarket,
    item_count: 0,
    items: [],
    note: '',
    subtotal_cents: 0,
    subtotal_formatted: formatMoney(0, initialMarket),
    consolidation: 'ship_together',
    shipping_mode: 'sea_ddp',
    air_copay_meta: '',
    shipping_progress: {
      available: false,
      pct: 0,
      copy: '',
      unlocked: false
    },
    privilege: {
      available: false,
      claimed: false,
      variantId: '',
      copy: 'Add 1 complimentary New-Arrival Tasting Pack inside your box (zero extra shipping).'
    }
  };
  var hydrated = false;

  function isLiveStore() {
    if (!global.location) return false;
    if (!/^https?:$/.test(global.location.protocol)) return false;
    if (/^(127\.0\.0\.1|localhost)$/.test(global.location.hostname)) return false;
    if (/[?&]sv_mock=1\b/.test(global.location.search || '')) return false;
    return typeof fetch === 'function';
  }

  function fetchJsonWithAbort(url, opts, timeoutMs) {
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (ctl) ctl.abort();
    }, timeoutMs || TIMEOUT_MS);
    var cfg = Object.assign({ credentials: 'omit' }, opts || {});
    if (ctl) cfg.signal = ctl.signal;
    return fetch(url, cfg).then(function (res) {
      clearTimeout(timer);
      if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : 0));
      return res.json();
    }, function (err) {
      clearTimeout(timer);
      throw err;
    });
  }

  function getShippingQuoteEndpoint() {
    if (global.SpaceVanta && global.SpaceVanta.api && typeof global.SpaceVanta.api.url === 'function') {
      return global.SpaceVanta.api.url('shipping', '/quote') || '';
    }
    var dna = typeof document !== 'undefined' ? document.querySelector('[data-sv-dna]') : null;
    var base = dna ? (dna.getAttribute('data-endpoint-shipping') || '') : '';
    return base ? base.replace(/\/+$/, '') + '/quote' : '';
  }

  function getPromotionMemberEndpoint() {
    if (global.SpaceVanta && global.SpaceVanta.api && typeof global.SpaceVanta.api.url === 'function') {
      var u = global.SpaceVanta.api.url('promotion', '/member');
      if (u) return u;
    }
    var dna = typeof document !== 'undefined' ? document.querySelector('[data-sv-dna]') : null;
    var base = dna ? (dna.getAttribute('data-endpoint-promotion') || '') : '';
    if (base) return base.replace(/\/+$/, '') + '/member';
    return isLiveStore() ? '/apps/privilege/member' : '';
  }

  function recomputeLocalSubtotal() {
    var cents = 0;
    var hasKnownPrice = false;
    for (var i = 0; i < state.items.length; i++) {
      var it = state.items[i];
      if (typeof it.unitPriceCents === 'number' && isFinite(it.unitPriceCents)) {
        hasKnownPrice = true;
        cents += it.unitPriceCents * (it.qty || 1);
      }
    }
    if (hasKnownPrice || state.items.length === 0) {
      state.subtotal_cents = cents;
      state.subtotal_formatted = formatMoney(cents, state.market);
    }
  }

  function normalizeCartPayload(data) {
    if (!data || typeof data !== 'object') return null;
    var rawItems = Array.isArray(data.items) ? data.items : [];
    var items = [];
    var totalCount = 0;
    var totalCents = 0;
    for (var i = 0; i < rawItems.length; i++) {
      var it = rawItems[i] || {};
      var qty = Math.max(0, parseInt(it.quantity != null ? it.quantity : it.qty, 10) || 0);
      if (qty === 0) continue;
      totalCount += qty;
      var props = it.properties || {};
      var unitCents = typeof it.price === 'number' ? it.price :
        (typeof it.unitPriceCents === 'number' ? it.unitPriceCents : null);
      if (typeof unitCents === 'number' && isFinite(unitCents)) {
        totalCents += unitCents * qty;
      }
      items.push({
        key: String(it.key || it.variant_id || it.variantId || it.id || i),
        skuId: String(it.product_id || it.skuId || it.id || ''),
        variantId: String(it.variant_id || it.variantId || it.id || ''),
        title: it.product_title || it.title || 'Everyday Item',
        vendor: it.vendor || 'Space Vanta Curated',
        variantTitle: it.variant_title || it.variantTitle || 'Standard',
        pool: props._sv_pool || props.pool || it.pool || 'In-Stock',
        unitPriceCents: unitCents,
        qty: qty
      });
    }
    var count = typeof data.item_count === 'number' ? data.item_count : totalCount;
    var cents = typeof data.total_price === 'number' ? data.total_price : totalCents;
    var cur = data.currency && String(data.currency).toUpperCase() !== 'HKD' ? data.currency : state.market;
    var sub = data.subtotal_formatted || data.total_price_formatted || formatMoney(cents, cur);
    if (/HK\$/i.test(sub)) {
      sub = formatMoney(cents, state.market);
    }
    return {
      item_count: count,
      items: items,
      note: typeof data.note === 'string' ? data.note : state.note,
      subtotal_cents: cents,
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

  function triggerFspSweepIfUnlocked(nowUnlocked) {
    if (!nowUnlocked || prevUnlocked) {
      prevUnlocked = Boolean(nowUnlocked);
      return;
    }
    prevUnlocked = true;
    var reduced = (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches)
      || document.documentElement.getAttribute('data-sv-motion') === 'off';
    if (reduced) return;
    var tracks = document.querySelectorAll('[data-sv-fsp-track]');
    for (var i = 0; i < tracks.length; i++) {
      (function (tr) {
        tr.classList.remove('sv-fsp-sweeping');
        void tr.offsetWidth;
        tr.classList.add('sv-fsp-sweeping');
        setTimeout(function () {
          tr.classList.remove('sv-fsp-sweeping');
        }, 600);
      })(tracks[i]);
    }
  }

  function syncProgressSeams() {
    var prog = state.shipping_progress || { available: false, pct: 0, copy: '', unlocked: false };
    var wraps = document.querySelectorAll('[data-sv-progress-wrap]');
    var fills = document.querySelectorAll('[data-sv-progress-fill]');
    var copies = document.querySelectorAll('[data-sv-progress-copy]');
    var visible = Boolean(prog.available && state.item_count > 0);

    for (var i = 0; i < wraps.length; i++) {
      if (visible) {
        wraps[i].removeAttribute('hidden');
      } else {
        wraps[i].setAttribute('hidden', '');
      }
    }
    for (var j = 0; j < fills.length; j++) {
      fills[j].style.width = visible ? Math.max(0, Math.min(100, prog.pct)) + '%' : '0%';
    }
    for (var k = 0; k < copies.length; k++) {
      copies[k].textContent = visible ? (prog.copy || '') : '';
    }
    triggerFspSweepIfUnlocked(visible && prog.unlocked);
  }

  function syncMarketCopyInDrawer() {
    var drawer = document.querySelector('[data-sv-cart-drawer]');
    if (!drawer) return;
    var m = getMarketMeta(state.market);
    var taxEl = drawer.querySelector('[data-sv-cart-tax-hint]');
    if (taxEl) taxEl.textContent = m.taxHint;

    var airSlot = drawer.querySelector('[data-sv-air-copay-slot]');
    var airToggle = drawer.querySelector('[data-sv-air-copay-toggle]');
    var airMeta = drawer.querySelector('[data-sv-air-copay-meta]');
    if (airSlot) {
      var showAir = Boolean(m.allowAirCoPay && state.item_count > 0);
      airSlot.hidden = !showAir;
      if (!showAir && state.shipping_mode === 'air_copay') {
        state.shipping_mode = 'sea_ddp';
      }
      if (airToggle) airToggle.checked = state.shipping_mode === 'air_copay';
      if (airMeta) {
        airMeta.textContent = state.air_copay_meta ||
          'Switch from standard DDP Sea shipping to faster Air dispatch.';
      }
    }

    var consSlot = drawer.querySelector('[data-sv-consolidation-slot]');
    var consToggle = drawer.querySelector('[data-sv-consolidation-toggle]');
    if (consSlot) {
      consSlot.hidden = state.item_count === 0;
      if (consToggle) consToggle.checked = state.consolidation !== 'split';
    }

    var perkSlot = drawer.querySelector('[data-sv-privilege-slot]');
    var perkToggle = drawer.querySelector('[data-sv-privilege-toggle]');
    var perkCopy = drawer.querySelector('[data-sv-privilege-copy]');
    if (perkSlot) {
      var showPerk = Boolean(m.allowFoodSample && state.item_count > 0 && state.privilege.available && state.privilege.variantId);
      perkSlot.hidden = !showPerk;
      if (perkToggle) perkToggle.checked = Boolean(state.privilege.claimed);
      if (perkCopy && state.privilege.copy) perkCopy.textContent = state.privilege.copy;
    }
  }

  function emitCartUpdated() {
    syncBagBadges(0, state.item_count);
    syncProgressSeams();
    renderDrawer();
    try {
      global.dispatchEvent(new CustomEvent('sv:cart:updated', {
        detail: {
          market: state.market,
          item_count: state.item_count,
          items: state.items.slice(),
          note: state.note,
          consolidation: state.consolidation,
          shipping_mode: state.shipping_mode,
          subtotal_formatted: state.subtotal_formatted,
          shipping_progress: Object.assign({}, state.shipping_progress)
        }
      }));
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
  }

  function renderDrawer() {
    var drawer = document.querySelector('[data-sv-cart-drawer]');
    if (!drawer) return;
    var itemsEl = drawer.querySelector('[data-sv-drawer-items]');
    var emptyEl = drawer.querySelector('[data-sv-drawer-empty]');
    var footEl = drawer.querySelector('[data-sv-drawer-foot]');
    var subEl = drawer.querySelector('[data-sv-drawer-subtotal]');

    if (subEl) subEl.textContent = state.subtotal_formatted || formatMoney(0, state.market);
    syncMarketCopyInDrawer();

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
      row.className = 'sv-cd-item';
      row.setAttribute('data-sv-line-key', String(it.key || it.variantId || i));

      var info = document.createElement('div');
      info.className = 'sv-cd-item__info';
      var title = document.createElement('p');
      title.className = 'sv-cd-item__title';
      title.textContent = it.title || 'Everyday Item';
      var meta = document.createElement('p');
      meta.className = 'sv-cd-item__meta';
      meta.textContent = (it.vendor ? it.vendor + ' · ' : '') + (it.variantTitle || 'Standard');
      var pool = document.createElement('span');
      pool.className = 'sv-cd-item__chip';
      pool.textContent = it.pool || 'In-Stock';
      if (/^(Bundle|MTO|Scene|Privilege)$/i.test(pool.textContent)) {
        pool.setAttribute('translate', 'no');
        pool.classList.add('notranslate');
      }
      info.appendChild(title);
      info.appendChild(meta);
      info.appendChild(pool);

      var right = document.createElement('div');
      right.className = 'sv-cd-item__right';

      if (typeof it.unitPriceCents === 'number' && isFinite(it.unitPriceCents)) {
        var priceEl = document.createElement('span');
        priceEl.className = 'sv-cd-item__price';
        priceEl.setAttribute('data-sv-numeric', '');
        priceEl.textContent = formatMoney(it.unitPriceCents * (it.qty || 1), state.market);
        right.appendChild(priceEl);
      }

      var ctrl = document.createElement('div');
      ctrl.className = 'sv-cd-item__ctrl';

      var stepper = document.createElement('div');
      stepper.className = 'sv-cd-stepper';
      var dec = document.createElement('button');
      dec.type = 'button';
      dec.className = 'sv-cd-stepper__btn';
      dec.textContent = '−';
      dec.setAttribute('aria-label', 'Decrease quantity');
      dec.setAttribute('data-sv-cart-dec', String(it.key || it.variantId));
      var val = document.createElement('span');
      val.className = 'sv-cd-stepper__val';
      val.textContent = String(it.qty || 1);
      var inc = document.createElement('button');
      inc.type = 'button';
      inc.className = 'sv-cd-stepper__btn';
      inc.textContent = '+';
      inc.setAttribute('aria-label', 'Increase quantity');
      inc.setAttribute('data-sv-cart-inc', String(it.key || it.variantId));
      stepper.appendChild(dec);
      stepper.appendChild(val);
      stepper.appendChild(inc);

      var rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'sv-cd-remove';
      rm.textContent = 'Remove';
      rm.setAttribute('data-sv-cart-remove', String(it.key || it.variantId));

      ctrl.appendChild(stepper);
      ctrl.appendChild(rm);
      right.appendChild(ctrl);

      row.appendChild(info);
      row.appendChild(right);
      itemsEl.appendChild(row);
    }
  }

  // L-SHELL-01: Query shipping-intelligence Worker (POST /quote, 3s abort; silent hide on timeout/empty)
  function refreshShippingQuote() {
    var ep = getShippingQuoteEndpoint();
    if (!ep || state.item_count === 0) {
      if (!ep && !state.shipping_progress.available) {
        setShippingProgress({ timeout: true });
      }
      return Promise.resolve(state.shipping_progress);
    }
    var m = getMarketMeta(state.market);
    var body = {
      country: m.code,
      currency: m.currency,
      itemCount: state.item_count,
      subtotalCents: state.subtotal_cents,
      productIds: state.items.map(function (it) { return it.skuId || it.variantId; }).filter(Boolean)
    };
    return fetchJsonWithAbort(ep, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(body)
    }, TIMEOUT_MS).then(function (data) {
      if (!data || typeof data !== 'object') {
        setShippingProgress({ timeout: true });
        return state.shipping_progress;
      }
      if (data.airCoPay && typeof data.airCoPay.label === 'string' && data.airCoPay.label.trim()) {
        state.air_copay_meta = data.airCoPay.label.trim();
        syncMarketCopyInDrawer();
      }
      var prog = data.shippingProgress || data.shipping_progress || null;
      if (!prog && data.freeShipping && typeof data.freeShipping.thresholdCents === 'number') {
        var th = Math.max(1, data.freeShipping.thresholdCents);
        var cur = typeof data.freeShipping.currentCents === 'number' ? data.freeShipping.currentCents : state.subtotal_cents;
        var pct = Math.max(0, Math.min(100, Math.round((cur / th) * 100)));
        prog = {
          available: true,
          pct: pct,
          unlocked: pct >= 100,
          copy: data.freeShipping.copy || (pct >= 100
            ? 'Free Sea DDP Shipping unlocked'
            : 'Add ' + formatMoney(Math.max(0, th - cur), m.currency) + ' more for Free Sea DDP')
        };
      }
      if (prog && prog.available !== false && typeof prog.copy === 'string' && prog.copy.trim()) {
        setShippingProgress(prog);
      } else {
        setShippingProgress({ timeout: true });
      }
      return state.shipping_progress;
    }).catch(function () {
      state.air_copay_meta = '';
      setShippingProgress({ timeout: true });
      return state.shipping_progress;
    });
  }

  // L-SHELL-03: Query promotion Worker for $0 Privilege Bonus Tasting Slot (3s abort; silent hide on timeout/ineligible)
  function refreshPrivilegeSlot() {
    var m = getMarketMeta(state.market);
    if (!m.allowFoodSample || state.item_count === 0) {
      state.privilege.available = false;
      syncMarketCopyInDrawer();
      return Promise.resolve(state.privilege);
    }
    var ep = getPromotionMemberEndpoint();
    if (!ep) {
      syncMarketCopyInDrawer();
      return Promise.resolve(state.privilege);
    }
    return fetchJsonWithAbort(ep, {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    }, TIMEOUT_MS).then(function (data) {
      var offer = data && (data.tastingSlot || data.bonusSample || data.privilegeSample || data);
      var eligible = Boolean(offer && (offer.eligible === true || offer.tastingEligible === true));
      var vid = offer && (offer.variantId || offer.sampleVariantId) ? String(offer.variantId || offer.sampleVariantId) : '';
      if (eligible && vid) {
        state.privilege.available = true;
        state.privilege.variantId = vid;
        if (typeof offer.copy === 'string' && offer.copy.trim()) {
          state.privilege.copy = offer.copy.trim();
        }
      } else {
        state.privilege.available = false;
      }
      syncMarketCopyInDrawer();
      return state.privilege;
    }).catch(function () {
      state.privilege.available = false;
      syncMarketCopyInDrawer();
      return state.privilege;
    });
  }

  function setPrivilegeOffer(offer) {
    if (!offer || !offer.eligible || !offer.variantId) {
      state.privilege.available = false;
      state.privilege.variantId = '';
    } else {
      state.privilege.available = true;
      state.privilege.variantId = String(offer.variantId);
      if (offer.copy) state.privilege.copy = String(offer.copy);
    }
    syncMarketCopyInDrawer();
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

    var unitPriceCents = typeof opts.unitPriceCents === 'number' ? opts.unitPriceCents :
      (typeof opts.price === 'number' ? Math.round(opts.price * 100) : null);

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
        title: opts.title || 'Everyday Pantry Item',
        vendor: opts.vendor || 'Space Vanta Curated',
        variantTitle: opts.variantTitle || 'Standard',
        pool: opts.pool || 'In-Stock',
        unitPriceCents: unitPriceCents,
        qty: qty
      });
    }
    state.item_count += qty;
    recomputeLocalSubtotal();
    emitCartUpdated();
    showProgressToast('Added ' + qty + ' to your box.');

    var isRealVariant = /^\d+$/.test(variantId) && isLiveStore();
    if (!isRealVariant) {
      return Promise.resolve({ ok: true, simulated: true, skuId: skuId, variantId: variantId, qty: qty });
    }

    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, opts.timeout || TIMEOUT_MS);
    return fetch(opts.endpoint || '/cart/add.js', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        items: [{ id: variantId, quantity: qty, properties: opts.properties || undefined }]
      }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (res) {
      clearTimeout(timer);
      if (res.ok && typeof res.json === 'function') {
        return fetchCart().then(function () {
          refreshShippingQuote();
          refreshPrivilegeSlot();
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
        } else if (String(it.variantId) === String(state.privilege.variantId)) {
          state.privilege.claimed = false;
        }
      } else {
        nextItems.push(it);
        total += (it.qty || 1);
      }
    }
    state.items = nextItems;
    state.item_count = total;
    recomputeLocalSubtotal();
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
        refreshShippingQuote();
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
    if (next.market) state.market = normalizeMarket(next.market);
    if (Array.isArray(next.items)) state.items = next.items;
    if (typeof next.item_count === 'number') state.item_count = next.item_count;
    if (typeof next.note === 'string') state.note = next.note;
    if (typeof next.subtotal_cents === 'number') state.subtotal_cents = next.subtotal_cents;
    if (next.subtotal_formatted && !/HK\$/i.test(next.subtotal_formatted)) {
      state.subtotal_formatted = next.subtotal_formatted;
    } else {
      recomputeLocalSubtotal();
    }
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
    if (!prog || prog.timeout || prog.available === false) {
      state.shipping_progress = { available: false, pct: 0, copy: '', unlocked: false };
      prevUnlocked = false;
    } else {
      var pct = Math.max(0, Math.min(100, Number(prog.pct) || 0));
      state.shipping_progress = {
        available: Boolean(prog.available),
        pct: pct,
        copy: String(prog.copy || ''),
        unlocked: Boolean(prog.unlocked || pct >= 100)
      };
    }
    syncProgressSeams();
  }

  function setMarket(code) {
    var next = normalizeMarket(code);
    state.market = next;
    recomputeLocalSubtotal();
    syncMarketCopyInDrawer();
    renderDrawer();
    if (state.item_count > 0) {
      refreshShippingQuote();
      refreshPrivilegeSlot();
    }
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

  var drawerReturnEl = null;
  var drawerInert = [];

  function ensureDrawerPortaled(drawer) {
    if (drawer && document.body && drawer.parentNode !== document.body) {
      document.body.appendChild(drawer);
    }
  }

  function openDrawer(triggerEl) {
    var drawer = document.querySelector('[data-sv-cart-drawer]');
    if (!drawer) return false;
    ensureDrawerPortaled(drawer);
    renderDrawer();
    syncProgressSeams();
    if (state.item_count > 0) {
      refreshShippingQuote();
      refreshPrivilegeSlot();
    }

    drawerReturnEl = triggerEl || document.activeElement;
    drawer.removeAttribute('hidden');
    var kids = Array.prototype.slice.call(document.body.children);
    drawerInert = [];
    for (var i = 0; i < kids.length; i++) {
      if (kids[i] !== drawer && !kids[i].contains(drawer) && kids[i].tagName !== 'SCRIPT' && kids[i].tagName !== 'STYLE' && !kids[i].hasAttribute('inert')) {
        kids[i].setAttribute('inert', '');
        drawerInert.push(kids[i]);
      }
    }
    var closeBtn = drawer.querySelector('[data-portal-close]');
    if (closeBtn) closeBtn.focus();
    return true;
  }

  function closeDrawer() {
    var drawer = document.querySelector('[data-sv-cart-drawer]');
    if (drawer && !drawer.hidden) {
      drawer.setAttribute('hidden', '');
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

  function emitM02Pulse(delta, intentKey) {
    try {
      global.dispatchEvent(new CustomEvent('sv:m02-pulse', {
        detail: { delta: delta || 0, count: state.item_count, intentKey: intentKey || '' }
      }));
    } catch (_e) {}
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
      if (inflightLocks[lockKey] === now) delete inflightLocks[lockKey];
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
        var unitCents = typeof it.unitPriceCents === 'number' ? it.unitPriceCents :
          (typeof it.price === 'number' ? Math.round(it.price * 100) : null);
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
            vendor: it.vendor || 'Space Vanta Curated',
            variantTitle: it.variantTitle || 'Standard',
            pool: (it.properties && it.properties._sv_pool) || it.pool || 'Bundle',
            unitPriceCents: unitCents,
            qty: q
          });
        }
      });
      state.item_count += totalQty;
      recomputeLocalSubtotal();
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
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, cfg.timeout || TIMEOUT_MS);

    return fetch(endpoint, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ items: payloadItems }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) return { ok: false, status: res.status, intentKey: lockKey + ':' + now };
      return fetchCart().then(function () {
        emitM02Pulse(totalQty, lockKey);
        refreshShippingQuote();
        refreshPrivilegeSlot();
        return { ok: true, items: payloadItems, totalQty: totalQty, intentKey: lockKey + ':' + now };
      });
    }).catch(function () {
      clearTimeout(timer);
      return { ok: false, timeout: true, intentKey: lockKey + ':' + now };
    });
  }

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
    var m = getMarketMeta(state.market);
    var val = (mode === 'air_copay' && m.allowAirCoPay) ? 'air_copay' : 'sea_ddp';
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
      var min = Math.max(1, parseInt(minItems, 10) || 1);
      var m = getMarketMeta(state.market);
      if (!variantId || !m.allowFoodSample || state.item_count < min) {
        return Promise.resolve({ ok: false, skipped: true });
      }
      var now = Date.now();
      if (now - privilegeLockTs < 250) {
        return Promise.resolve({ ok: false, deduped: true });
      }
      privilegeLockTs = now;
      state.privilege.claimed = true;
      return add({
        skuId: variantId,
        variantId: variantId,
        qty: 1,
        unitPriceCents: 0,
        title: 'Privilege Bonus Tasting Pack ($0)',
        vendor: 'Space Vanta Lab-Verified',
        variantTitle: 'Complimentary Sample',
        pool: 'Privilege',
        properties: { _sv_privilege_sample: 'true', _sv_pool: 'Privilege' }
      });
    }
  };

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    var openBtn = t.closest('[data-sv-open-cart-drawer]');
    if (openBtn) { e.preventDefault(); openDrawer(openBtn); return; }

    var closeBtn = t.closest('[data-sv-cart-drawer] [data-portal-close]');
    if (closeBtn) { e.preventDefault(); closeDrawer(); return; }

    var backdrop = t.hasAttribute && t.hasAttribute('data-sv-cart-drawer') ? t : null;
    if (backdrop) { closeDrawer(); return; }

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
      var isMock = global.location && (/[?&]sv_mock=1\b/.test(global.location.search || '')
        || /^(127\.0\.0\.1|localhost)$/.test(global.location.hostname));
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

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t) return;
    if (t.matches && t.matches('[data-sv-consolidation-toggle]')) {
      setConsolidation(t.checked ? 'ship_together' : 'split');
    } else if (t.matches && t.matches('[data-sv-air-copay-toggle]')) {
      setAirCoPay(t.checked ? 'air_copay' : 'sea_ddp');
    } else if (t.matches && t.matches('[data-sv-privilege-toggle]')) {
      if (t.checked && state.privilege.variantId) {
        privilegeAdapter.claimSample(state.privilege.variantId, 1);
      } else if (!t.checked && state.privilege.variantId) {
        state.privilege.claimed = false;
        change(state.privilege.variantId, 0);
      }
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDrawer();
  });

  global.addEventListener('sv:shell:market-change', function (e) {
    var next = e && e.detail && e.detail.market ? normalizeMarket(e.detail.market) : '';
    if (next && next !== state.market) {
      setMarket(next);
    }
  });

  global.addEventListener('sv:data', function (e) {
    var d = e && e.detail ? e.detail : null;
    if (!d || d.timeout) {
      setShippingProgress({ timeout: true });
      return;
    }
    var prog = d.bundle && d.bundle.shippingProgress ? d.bundle.shippingProgress : d.shippingProgress;
    if (prog) setShippingProgress(prog);
  });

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

  var readyPromise = isLiveStore() ? fetchCart() : Promise.resolve(state);

  function bootDrawer() {
    syncMarketCopyInDrawer();
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bootDrawer);
    } else {
      bootDrawer();
    }
  }

  global.SVCart = {
    __pool01: true,
    version: '2.0.0-pool01',
    add: add,
    addBatch: addBatch,
    change: change,
    updateNote: updateNote,
    setMarket: setMarket,
    setShippingProgress: setShippingProgress,
    setPrivilegeOffer: setPrivilegeOffer,
    refreshShippingQuote: refreshShippingQuote,
    refreshPrivilegeSlot: refreshPrivilegeSlot,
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
})(typeof window !== 'undefined' ? window : globalThis);
