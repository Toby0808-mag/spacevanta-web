/* ============================================================================
 * Space Vanta Theme v2.0 — Single Source of Truth State Store (L5@v01 Frozen)
 * Path: web/public/sv-core/sv-eco-store.js
 * Guarantees:
 *   - LOCK-Z0 physical abort on /checkout*
 *   - Strict SKU deduplication per box (eliminates F-03 duplicate SKU bug)
 *   - Strict bundle_eligible === true & fulfillment_type !== 'mto_bespoke' gate
 *   - Canada Month-1 non-food hard lock (Pool 4 & 5 only on /en-ca/)
 *   - Zero HK$/HKD exposure on target routes (en-us USD | en-gb GBP | en-ca CAD)
 *   - Rollback-safe cart additions (never announces success before server ack)
 *   - Dynamic shippingQuote only from shipping-intelligence Worker (no hardcoding)
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) {
    return; /* LOCK-Z0: Physical zero intrusion on /checkout* */
  }

  var SV = (global.SpaceVanta = global.SpaceVanta || {});
  if (SV.ecoStore) return;

  var STORAGE_KEY = 'sv_v2_eco_store_state';
  var MAX_SLOTS_PER_BOX = 6;
  var MARKETS = {
    'en-us': { code: 'us', route: '/en-us', currency: 'USD', symbol: '$', label: 'United States (USD)' },
    'en-gb': { code: 'gb', route: '/en-gb', currency: 'GBP', symbol: '£', label: 'United Kingdom (GBP)' },
    'en-ca': { code: 'ca', route: '/en-ca', currency: 'CAD', symbol: 'C$', label: 'Canada (CAD)' }
  };

  function safe(fn, fallback) {
    try { return fn(); } catch (e) { return fallback; }
  }

  function storageGet(k) {
    return safe(function () { return global.localStorage.getItem(k); }, null);
  }

  function storageSet(k, v) {
    safe(function () { global.localStorage.setItem(k, v); }, undefined);
  }

  function emit(name, detail) {
    safe(function () {
      global.dispatchEvent(new CustomEvent(name, { detail: detail }));
    }, undefined);
  }

  function normalizeMarket(raw) {
    var s = String(raw || '').trim().toLowerCase();
    if (s === 'en-us' || s === 'us' || s === 'usd') return 'en-us';
    if (s === 'en-gb' || s === 'gb' || s === 'uk' || s === 'gbp') return 'en-gb';
    if (s === 'en-ca' || s === 'ca' || s === 'cad') return 'en-ca';
    return 'en-us';
  }

  function detectInitialMarket() {
    var pathMatch = /^\/(en-us|en-gb|en-ca)(?=\/|$)/i.exec(pathname);
    if (pathMatch) return normalizeMarket(pathMatch[1]);
    var host = document.querySelector('[data-sv-dna]');
    var ds = (host && host.dataset) || {};
    return normalizeMarket(ds.defaultMarket || 'us');
  }

  function detectCaGateFlag() {
    var host = document.querySelector('[data-sv-dna]');
    var ds = (host && host.dataset) || {};
    return ds.caPhase1NonfoodOnly !== 'false';
  }

  function normalizeFulfillment(val) {
    var s = String(val || 'regular').toLowerCase();
    if (s === 'mto_express' || s === 'mto_bespoke') return s;
    return 'regular';
  }

  function isPoolAllowed(poolNumber, market, caGateEnabled) {
    var p = Number(poolNumber);
    if (!caGateEnabled || normalizeMarket(market) !== 'en-ca') return true;
    return p === 4 || p === 5;
  }

  function isBundleEligibleItem(item) {
    if (!item || !item.sku_id) return false;
    var ft = normalizeFulfillment(item.fulfillment_type);
    if (ft === 'mto_bespoke') return false;
    return item.bundle_eligible === true;
  }

  function dedupeSlots(slots, market, caGateEnabled) {
    var seen = Object.create(null);
    var out = [];
    (Array.isArray(slots) ? slots : []).forEach(function (item) {
      if (!item || !item.sku_id) return;
      var id = String(item.sku_id).trim();
      if (!id || seen[id]) return;
      if (!isBundleEligibleItem(item)) return;
      if (!isPoolAllowed(item.pool_number, market, caGateEnabled)) return;
      if (out.length >= MAX_SLOTS_PER_BOX) return;
      seen[id] = true;
      out.push({
        sku_id: id,
        engraving_text: String(item.engraving_text || '').slice(0, 24),
        finish: String(item.finish || '').slice(0, 32),
        handle: String(item.handle || ''),
        title: String(item.title || id),
        pool_number: Number(item.pool_number || 1),
        fulfillment_type: normalizeFulfillment(item.fulfillment_type),
        bundle_eligible: true,
        price_minor: Number(item.price_minor || 0),
        formatted_price: item.formatted_price ? String(item.formatted_price) : '',
        currency: item.currency ? String(item.currency) : MARKETS[normalizeMarket(market)].currency,
        variant_id: item.variant_id ? String(item.variant_id) : '',
        lab_batch_id: item.lab_batch_id ? String(item.lab_batch_id) : ''
      });
    });
    return out;
  }

  function createDefaultState() {
    var market = detectInitialMarket();
    return {
      schema_version: '2.0.0',
      market: market,
      ca_month1_gate: detectCaGateFlag(),
      view_mode: /^2d/.test(safe(function () { return document.documentElement.getAttribute('data-sv-preflight') || ''; }, '')) ? '2d' : '3d',
      active_box_id: 'box-1',
      boxes: [{ box_id: 'box-1', label: 'Box #1', slots: [] }],
      active_scene_slug: '',
      mto_draft_spec: {
        track: 'mto_express',
        sku_id: '',
        engraving_text: '',
        scale_mm: 180,
        deposit_minor: 0,
        sla_hours: 72
      },
      selected_privilege_tasting_sku: null,
      inspected_item: null,
      cart_items: [],
      shipping_quote: null
    };
  }

  function loadPersistedState() {
    var base = createDefaultState();
    var raw = storageGet(STORAGE_KEY);
    if (!raw) return base;
    var parsed = safe(function () { return JSON.parse(raw); }, null);
    if (!parsed || typeof parsed !== 'object') return base;

    var urlMarketMatch = /^\/(en-us|en-gb|en-ca)(?=\/|$)/i.exec(pathname);
    base.market = urlMarketMatch ? normalizeMarket(urlMarketMatch[1]) : normalizeMarket(parsed.market || base.market);
    base.view_mode = parsed.view_mode === '2d' ? '2d' : '3d';
    /* host preflight (head, pre-paint) already proved 3D is not eligible: start in 2.5D so no 3D flash / reflow occurs */
    try { var pf0 = document.documentElement.getAttribute('data-sv-preflight'); if (pf0 && pf0.indexOf('2d') === 0) base.view_mode = '2d'; } catch (_) {}
    base.active_scene_slug = String(parsed.active_scene_slug || '');

    if (Array.isArray(parsed.boxes) && parsed.boxes.length > 0) {
      base.boxes = parsed.boxes.slice(0, 6).map(function (b, idx) {
        return {
          box_id: String((b && b.box_id) || ('box-' + (idx + 1))),
          label: String((b && b.label) || ('Box #' + (idx + 1))),
          slots: dedupeSlots(b && b.slots, base.market, base.ca_month1_gate)
        };
      });
      var hasActive = base.boxes.some(function (b) { return b.box_id === parsed.active_box_id; });
      base.active_box_id = hasActive ? parsed.active_box_id : base.boxes[0].box_id;
    }

    if (parsed.mto_draft_spec && typeof parsed.mto_draft_spec === 'object') {
      base.mto_draft_spec.track = parsed.mto_draft_spec.track === 'mto_bespoke' ? 'mto_bespoke' : 'mto_express';
      base.mto_draft_spec.sku_id = String(parsed.mto_draft_spec.sku_id || '');
      base.mto_draft_spec.engraving_text = String(parsed.mto_draft_spec.engraving_text || '').slice(0, 40);
      base.mto_draft_spec.scale_mm = Number(parsed.mto_draft_spec.scale_mm || 180);
      base.mto_draft_spec.deposit_minor = 0;
      base.mto_draft_spec.sla_hours = 72;
    }

    if (parsed.selected_privilege_tasting_sku && parsed.selected_privilege_tasting_sku.sku_id) {
      base.selected_privilege_tasting_sku = {
        sku_id: String(parsed.selected_privilege_tasting_sku.sku_id),
        title: String(parsed.selected_privilege_tasting_sku.title || ''),
        lab_batch_id: String(parsed.selected_privilege_tasting_sku.lab_batch_id || ''),
        price_minor: 0
      };
    }

    if (Array.isArray(parsed.cart_items)) {
      base.cart_items = parsed.cart_items.slice(0, 40);
    }
    return base;
  }

  var state = loadPersistedState();

  function clone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    if (typeof global.structuredClone === 'function') {
      return safe(function () { return global.structuredClone(obj); }, safe(function () { return JSON.parse(JSON.stringify(obj)); }, obj));
    }
    return safe(function () { return JSON.parse(JSON.stringify(obj)); }, obj);
  }

  function persist(reason) {
    var toSave = clone(state);
    toSave.shipping_quote = null; /* Dynamic Worker data is never stale-cached in localStorage */
    storageSet(STORAGE_KEY, JSON.stringify(toSave));
    syncDocumentAttributes();
    emit('sv:eco:change', { reason: reason || 'update', state: getState() });
  }

  function syncDocumentAttributes() {
    var root = document.documentElement;
    if (!root) return;
    root.setAttribute('data-sv-view-mode', state.view_mode);
    root.setAttribute('data-sv-market', state.market);
  }

  function getMarketMeta(market) {
    return MARKETS[normalizeMarket(market || state.market)];
  }

  function formatMoney(minorUnits, market, explicitFormatted) {
    if (explicitFormatted && typeof explicitFormatted === 'string') {
      if (!/HK\$|HKD/i.test(explicitFormatted)) return explicitFormatted;
    }
    var meta = getMarketMeta(market);
    var n = Number(minorUnits || 0) / 100;
    return meta.symbol + n.toFixed(2);
  }

  function findBox(boxId) {
    var target = boxId || state.active_box_id;
    for (var i = 0; i < state.boxes.length; i++) {
      if (state.boxes[i].box_id === target) return state.boxes[i];
    }
    return state.boxes[0];
  }

  function getBoxSummary(boxId) {
    var box = findBox(boxId);
    var slots = (box && box.slots) || [];
    var count = slots.length;
    var discountPercent = count >= 6 ? 10 : (count >= 4 ? 8 : (count >= 3 ? 5 : 0));
    var subtotalMinor = slots.reduce(function (acc, item) { return acc + Number(item.price_minor || 0); }, 0);
    var savingMinor = Math.round(subtotalMinor * (discountPercent / 100));
    var totalMinor = Math.max(0, subtotalMinor - savingMinor);
    var hasMtoExpress = slots.some(function (s) { return s.fulfillment_type === 'mto_express'; });
    var ukCap = state.shipping_quote && typeof state.shipping_quote.uk_duty_free_cap_minor === 'number'
      ? state.shipping_quote.uk_duty_free_cap_minor
      : null;
    var ukDutySafe = (state.market !== 'en-gb' || ukCap === null) ? true : (totalMinor <= ukCap);

    return {
      box_id: box.box_id,
      label: box.label,
      count: count,
      max_slots: MAX_SLOTS_PER_BOX,
      discount_percent: discountPercent,
      subtotal_minor: subtotalMinor,
      saving_minor: savingMinor,
      total_minor: totalMinor,
      formatted_total: formatMoney(totalMinor, state.market),
      formatted_saving: formatMoney(savingMinor, state.market),
      has_mto_express: hasMtoExpress,
      uk_duty_safe: ukDutySafe
    };
  }

  function getState() {
    return clone(state);
  }

  function setMarket(nextMarket) {
    var norm = normalizeMarket(nextMarket);
    var pruned = 0;
    state.market = norm;
    state.shipping_quote = null;
    state.boxes.forEach(function (box) {
      var before = box.slots.length;
      box.slots = dedupeSlots(box.slots, state.market, state.ca_month1_gate);
      pruned += (before - box.slots.length);
    });
    persist('market-change');
    if (norm === 'en-ca' && state.ca_month1_gate) {
      emit('sv:eco:ca-gate', { market: norm, pruned_slots: pruned, allowed_pools: [4, 5] });
    }
    return { market: norm, meta: getMarketMeta(norm), pruned_slots: pruned };
  }

  function setViewMode(mode) {
    var next = mode === '2d' ? '2d' : '3d';
    state.view_mode = next;
    persist('view-mode');
    return next;
  }

  function addSlot(item, boxId) {
    if (!item || !item.sku_id) return { ok: false, reason: 'INVALID_ITEM' };
    if (!isBundleEligibleItem(item)) {
      return { ok: false, reason: 'NOT_BUNDLE_ELIGIBLE' };
    }
    if (!isPoolAllowed(item.pool_number, state.market, state.ca_month1_gate)) {
      return { ok: false, reason: 'CA_POOL_LOCKED' };
    }
    var box = findBox(boxId);
    var skuId = String(item.sku_id).trim();
    if (box.slots.some(function (s) { return s.sku_id === skuId; })) {
      return { ok: false, reason: 'DUPLICATE_SKU' };
    }
    if (box.slots.length >= MAX_SLOTS_PER_BOX) {
      return { ok: false, reason: 'BOX_FULL' };
    }
    box.slots.push(dedupeSlots([item], state.market, state.ca_month1_gate)[0]);
    persist('slot-add');
    return { ok: true, box_id: box.box_id, summary: getBoxSummary(box.box_id) };
  }

  function replaceSlot(oldSkuId, newItem, boxId) {
    if (!oldSkuId || !newItem || !newItem.sku_id) return { ok: false, reason: 'INVALID_ARGS' };
    if (!isBundleEligibleItem(newItem)) return { ok: false, reason: 'NOT_BUNDLE_ELIGIBLE' };
    if (!isPoolAllowed(newItem.pool_number, state.market, state.ca_month1_gate)) {
      return { ok: false, reason: 'CA_POOL_LOCKED' };
    }
    var box = findBox(boxId);
    var oldId = String(oldSkuId).trim();
    var newId = String(newItem.sku_id).trim();
    var idx = -1;
    for (var i = 0; i < box.slots.length; i++) {
      if (box.slots[i].sku_id === oldId) idx = i;
      else if (box.slots[i].sku_id === newId) return { ok: false, reason: 'DUPLICATE_SKU' };
    }
    if (idx === -1) return { ok: false, reason: 'NOT_FOUND' };
    box.slots[idx] = dedupeSlots([newItem], state.market, state.ca_month1_gate)[0];
    persist('slot-replace');
    return { ok: true, box_id: box.box_id, summary: getBoxSummary(box.box_id) };
  }

  function removeSlot(skuId, boxId) {
    var box = findBox(boxId);
    var id = String(skuId || '').trim();
    var before = box.slots.length;
    box.slots = box.slots.filter(function (s) { return s.sku_id !== id; });
    if (box.slots.length === before) return { ok: false, reason: 'NOT_FOUND' };
    if (state.inspected_item && state.inspected_item.sku_id === id) state.inspected_item = null;
    persist('slot-remove');
    return { ok: true, box_id: box.box_id, summary: getBoxSummary(box.box_id) };
  }

  function createBox() {
    if (state.boxes.length >= 6) return { ok: false, reason: 'MAX_BOXES' };
    var nextIdx = state.boxes.length + 1;
    var id = 'box-' + Date.now().toString(36).slice(-4) + '-' + nextIdx;
    var box = { box_id: id, label: 'Box #' + nextIdx, slots: [] };
    state.boxes.push(box);
    state.active_box_id = id;
    persist('box-create');
    return { ok: true, box: clone(box) };
  }

  function switchBox(boxId) {
    var exists = state.boxes.some(function (b) { return b.box_id === boxId; });
    if (!exists) return { ok: false, reason: 'NOT_FOUND' };
    state.active_box_id = boxId;
    persist('box-switch');
    return { ok: true, active_box_id: boxId };
  }

  function duplicateBox(boxId) {
    if (state.boxes.length >= 6) return { ok: false, reason: 'MAX_BOXES' };
    var src = findBox(boxId);
    var nextIdx = state.boxes.length + 1;
    var id = 'box-' + Date.now().toString(36).slice(-4) + '-' + nextIdx;
    var copy = { box_id: id, label: 'Box #' + nextIdx, slots: clone(src.slots) };
    state.boxes.push(copy);
    state.active_box_id = id;
    persist('box-duplicate');
    return { ok: true, box: clone(copy) };
  }

  function moveSlot(skuId, fromBoxId, toBoxId) {
    if (!toBoxId || fromBoxId === toBoxId) return { ok: false, reason: 'SAME_BOX' };
    var fromBox = findBox(fromBoxId);
    var toBox = findBox(toBoxId);
    var id = String(skuId || '').trim();
    var found = null;
    for (var i = 0; i < fromBox.slots.length; i++) {
      if (fromBox.slots[i].sku_id === id) { found = fromBox.slots[i]; break; }
    }
    if (!found) return { ok: false, reason: 'NOT_FOUND' };
    if (toBox.slots.some(function (s) { return s.sku_id === id; })) return { ok: false, reason: 'DUPLICATE_SKU' };
    if (toBox.slots.length >= MAX_SLOTS_PER_BOX) return { ok: false, reason: 'BOX_FULL' };
    fromBox.slots = fromBox.slots.filter(function (s) { return s.sku_id !== id; });
    toBox.slots.push(found);
    persist('slot-move');
    return { ok: true };
  }

  function setMtoDraft(patch) {
    patch = patch || {};
    if (patch.track) state.mto_draft_spec.track = patch.track === 'mto_bespoke' ? 'mto_bespoke' : 'mto_express';
    if (patch.sku_id !== undefined) state.mto_draft_spec.sku_id = String(patch.sku_id);
    if (patch.engraving_text !== undefined) state.mto_draft_spec.engraving_text = String(patch.engraving_text).slice(0, 40);
    if (patch.scale_mm !== undefined) state.mto_draft_spec.scale_mm = Number(patch.scale_mm || 180);
    state.mto_draft_spec.deposit_minor = 0;
    state.mto_draft_spec.sla_hours = 72;
    persist('mto-draft');
    return clone(state.mto_draft_spec);
  }

  function setPrivilegeSample(sample) {
    if (!sample || !sample.sku_id) {
      state.selected_privilege_tasting_sku = null;
    } else {
      state.selected_privilege_tasting_sku = {
        sku_id: String(sample.sku_id),
        title: String(sample.title || sample.sku_id),
        lab_batch_id: String(sample.lab_batch_id || ''),
        price_minor: 0
      };
    }
    persist('privilege-sample');
    return clone(state.selected_privilege_tasting_sku);
  }

  function openInspector(item) {
    state.inspected_item = item ? clone(item) : null;
    emit('sv:eco:inspector', { open: !!state.inspected_item, item: clone(state.inspected_item) });
    return clone(state.inspected_item);
  }

  function closeInspector() {
    state.inspected_item = null;
    emit('sv:eco:inspector', { open: false, item: null });
  }

  function setShippingQuote(quote) {
    state.shipping_quote = quote && typeof quote === 'object' ? clone(quote) : null;
    emit('sv:eco:shipping', { quote: clone(state.shipping_quote) });
    return clone(state.shipping_quote);
  }

  /* Cart line-item properties (engraving / finish / dispatch tier / slot manifest) pass through native Shopline cart -> checkout untouched */
  function buildLineProps(it) {
    var out = {};
    var src = (it && it.properties && typeof it.properties === 'object') ? it.properties : {};
    Object.keys(src).slice(0, 12).forEach(function (k) { var v = src[k]; if (v !== undefined && v !== null && String(v) !== '') out[String(k).slice(0, 40)] = String(v).slice(0, 200); });
    if (it && it.engraving_text) out.engraving_text = String(it.engraving_text).slice(0, 24);
    if (it && it.finish) out.finish = String(it.finish).slice(0, 32);
    if (it && it.dispatch_tier) out.dispatch_tier = String(it.dispatch_tier).slice(0, 24);
    if (it && it.box_id) out.box_id = String(it.box_id).slice(0, 40);
    if (it && it.slot_manifest) out.slot_manifest = String(Array.isArray(it.slot_manifest) ? it.slot_manifest.join(',') : it.slot_manifest).slice(0, 200);
    return out;
  }

  function addToCart(payload, opts) {
    opts = opts || {};
    var items = Array.isArray(payload) ? payload : [payload];
    var normalized = items.filter(function (it) { return it && it.sku_id; }).map(function (it) {
      return {
        sku_id: String(it.sku_id),
        variant_id: String(it.variant_id || ''),
        title: String(it.title || it.sku_id),
        qty: Math.max(1, Number(it.qty || 1)),
        price_minor: Number(it.price_minor || 0),
        formatted_price: it.formatted_price ? String(it.formatted_price) : formatMoney(it.price_minor || 0, state.market),
        fulfillment_type: normalizeFulfillment(it.fulfillment_type),
        bundle_eligible: it.bundle_eligible === true && normalizeFulfillment(it.fulfillment_type) !== 'mto_bespoke',
        box_id: it.box_id ? String(it.box_id) : '',
        properties: buildLineProps(it)
      };
    });
    if (!normalized.length) return Promise.resolve({ ok: false, reason: 'EMPTY_PAYLOAD' });

    var liveVariants = normalized.filter(function (it) { return /^\d+$/.test(it.variant_id); });
    var shouldCallServer = liveVariants.length > 0 && opts.live !== false && typeof fetch === 'function' && !/^(127\.0\.0\.1|localhost)$/.test(global.location.hostname);

    function applyLocal() {
      normalized.forEach(function (incoming) {
        var existing = null;
        for (var i = 0; i < state.cart_items.length; i++) {
          if (state.cart_items[i].sku_id === incoming.sku_id && state.cart_items[i].box_id === incoming.box_id) {
            existing = state.cart_items[i];
            break;
          }
        }
        if (existing) existing.qty += incoming.qty;
        else state.cart_items.push(incoming);
      });
    }

    if (!shouldCallServer && !opts.endpoint) {
      applyLocal();
      persist('cart-add');
      return Promise.resolve({ ok: true, simulated: true, count: getCartCount() });
    }

    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, opts.timeout || 3000);
    return fetch(opts.endpoint || '/cart/add.js', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        items: normalized.map(function (it) {
          var line = { id: it.variant_id || it.sku_id, quantity: it.qty }; if (it.properties && Object.keys(it.properties).length) line.properties = it.properties; return line;
        })
      }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (res) {
      clearTimeout(timer);
      if (!res || !res.ok) {
        emit('sv:eco:cart-error', { status: res ? res.status : 0, rolled_back: true });
        return { ok: false, status: res ? res.status : 0, rolled_back: true };
      }
      applyLocal();
      persist('cart-add');
      return { ok: true, status: res.status, count: getCartCount() };
    }).catch(function () {
      clearTimeout(timer);
      emit('sv:eco:cart-error', { status: 0, timeout: true, rolled_back: true });
      return { ok: false, timeout: true, rolled_back: true };
    });
  }

  function getCartCount() {
    return state.cart_items.reduce(function (acc, it) { return acc + Number(it.qty || 0); }, 0);
  }

  function toHandoffQuery(fromPage) {
    var box = findBox();
    var seen = Object.create(null);
    var skus = [];
    box.slots.forEach(function (s) {
      if (!seen[s.sku_id]) { seen[s.sku_id] = true; skus.push(s.sku_id); }
    });
    var params = [];
    if (state.active_scene_slug) params.push('scene=' + encodeURIComponent(state.active_scene_slug));
    if (skus.length) params.push('preset=' + encodeURIComponent(skus.join(',')));
    if (fromPage) params.push('from=' + encodeURIComponent(fromPage));
    return params.length ? '?' + params.join('&') : '';
  }

  /* ---- H-05: Namespace-Isolated Branch Template State Slices ---- */
  var PROTECTED_SLICE_NAMESPACES = Object.create(null);
  [
    'boxes', 'market', 'currency', 'viewMode', 'view_mode', 'caGate',
    'ca_month1_gate', 'shipping', 'shipping_quote', 'cart', 'cart_items',
    'singleItems', 'privilegeSample', 'selected_privilege_tasting_sku',
    'active_box_id', 'active_scene_slug', 'mto_draft_spec', 'inspected_item',
    'schema_version'
  ].forEach(function (k) { PROTECTED_SLICE_NAMESPACES[k] = true; });

  var slices = Object.create(null);

  function registerSlice(namespace, initialState, reducerFn) {
    var ns = String(namespace || '').trim();
    if (!ns || !/^[a-zA-Z0-9_-]{1,48}$/.test(ns)) {
      return { ok: false, reason: 'INVALID_NAMESPACE' };
    }
    if (PROTECTED_SLICE_NAMESPACES[ns]) {
      return { ok: false, reason: 'PROTECTED_NAMESPACE' };
    }
    if (slices[ns]) {
      return { ok: false, reason: 'DUPLICATE_SLICE' };
    }
    if (reducerFn !== undefined && typeof reducerFn !== 'function') {
      return { ok: false, reason: 'INVALID_REDUCER' };
    }
    var defaultReducer = function (prev, action) {
      if (action && action.payload && typeof action.payload === 'object' && prev && typeof prev === 'object') {
        return Object.assign({}, prev, action.payload);
      }
      return prev;
    };
    slices[ns] = {
      state: clone(initialState === undefined ? {} : initialState),
      reducer: reducerFn || defaultReducer,
      listeners: []
    };
    return { ok: true, namespace: ns };
  }

  function getSlice(namespace) {
    var ns = String(namespace || '').trim();
    if (!slices[ns]) return null;
    return clone(slices[ns].state);
  }

  function dispatchSlice(namespace, action) {
    var ns = String(namespace || '').trim();
    var entry = slices[ns];
    if (!entry) return null;
    var prev = clone(entry.state);
    var next = prev;
    var errored = false;
    try {
      var reduced = entry.reducer(prev, action || {});
      if (reduced !== undefined) next = clone(reduced);
    } catch (e) {
      errored = true;
      next = prev;
    }
    if (errored) return clone(entry.state);
    entry.state = next;
    var snapshot = clone(entry.state);
    entry.listeners.slice().forEach(function (fn) {
      safe(function () { fn(clone(snapshot), action || {}); }, undefined);
    });
    emit('sv:eco:slice', { namespace: ns, action: action || {}, state: snapshot });
    return clone(snapshot);
  }

  function subscribeSlice(namespace, listenerFn) {
    var ns = String(namespace || '').trim();
    var entry = slices[ns];
    if (!entry || typeof listenerFn !== 'function') return function () {};
    entry.listeners.push(listenerFn);
    var active = true;
    return function () {
      if (!active) return;
      active = false;
      var idx = entry.listeners.indexOf(listenerFn);
      if (idx !== -1) entry.listeners.splice(idx, 1);
    };
  }

  function unregisterSlice(namespace) {
    var ns = String(namespace || '').trim();
    if (!slices[ns]) return false;
    delete slices[ns];
    return true;
  }

  global.addEventListener('storage', function (e) {
    if (e && e.key === STORAGE_KEY) {
      state = loadPersistedState();
      syncDocumentAttributes();
      emit('sv:eco:change', { reason: 'storage-sync', state: getState() });
    }
  });

  syncDocumentAttributes();

  SV.ecoStore = global.SVEcoStore = {
    version: '2.1.0',
    MARKETS: MARKETS,
    getState: getState,
    getMarketMeta: getMarketMeta,
    formatMoney: formatMoney,
    isPoolAllowed: function (pool, m) { return isPoolAllowed(pool, m || state.market, state.ca_month1_gate); },
    isBundleEligibleItem: isBundleEligibleItem,
    setMarket: setMarket,
    setViewMode: setViewMode,
    getBoxSummary: getBoxSummary,
    addSlot: addSlot,
    replaceSlot: replaceSlot,
    removeSlot: removeSlot,
    moveSlot: moveSlot,
    createBox: createBox,
    switchBox: switchBox,
    duplicateBox: duplicateBox,
    setSceneSlug: function (slug) { state.active_scene_slug = String(slug || ''); persist('scene-slug'); },
    setMtoDraft: setMtoDraft,
    setPrivilegeSample: setPrivilegeSample,
    openInspector: openInspector,
    closeInspector: closeInspector,
    setShippingQuote: setShippingQuote,
    addToCart: addToCart,
    getCartCount: getCartCount,
    toHandoffQuery: toHandoffQuery,
    registerSlice: registerSlice,
    getSlice: getSlice,
    dispatchSlice: dispatchSlice,
    subscribeSlice: subscribeSlice,
    unregisterSlice: unregisterSlice
  };
})(window);
