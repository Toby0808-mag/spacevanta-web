/* SpaceVanta DNA Global Kit — Isolated Fix Candidate (L5@v01 · _trial · non-destructive)
 * Replacement target at final unified cutover: web/public/sv-dna/dna.runtime.js
 * Fixes verified bugs without touching live source files used by other templates:
 *   - [P0 #1] SVRootPortal.create({ onOpen, onClose }) now dispatches lifecycle callbacks reliably.
 *   - [P0 #2] Cart fetch uses credentials:'same-origin' + Shopline { items:[{id,quantity}] } + re-entrancy safe bridge.
 *   - [P1 #3] Clears stale inline style.display='none' when opening legacy portal slots.
 *   - [P1 #4] Shares single portal registry via #sv-root-portal.__svPortalState if legacy sv-root-portal.js coexists.
 */
(function (global) {
  'use strict';

  var SV = (global.SpaceVanta = global.SpaceVanta || {});
  if (SV.kit && SV.kit.version === 'L5@v01-fix') return;

  function safe(fn, fallback) {
    return function () {
      try {
        return fn.apply(this, arguments);
      } catch (e) {
        return fallback;
      }
    };
  }

  function emit(name, detail, target) {
    try {
      (target || global).dispatchEvent(new CustomEvent(name, { bubbles: true, detail: detail || {} }));
    } catch (e) {}
  }

  var storage = {
    get: safe(function (k) { return global.localStorage.getItem(k); }, null),
    set: safe(function (k, v) { global.localStorage.setItem(k, v); }, undefined),
    del: safe(function (k) { global.localStorage.removeItem(k); }, undefined)
  };

  /* ========================================================================
     0. Six Kill Switches (reads both location.search and location.hash)
     ======================================================================== */
  var GATE_KEYS = ['sv_season', 'sv_motion', 'sv_agent', 'sv_3d', 'sv_kv', 'sv_debug'];
  var GATE_ATTR = {
    sv_season: 'data-sv-season',
    sv_motion: 'data-sv-motion',
    sv_agent: 'data-sv-agent',
    sv_3d: 'data-sv-3d',
    sv_kv: 'data-sv-kv',
    sv_debug: 'data-sv-debug'
  };
  var gateState = {};

  function parseQueryPairs(str, out) {
    if (!str) return;
    var cleaned = String(str).replace(/^[#?]+/, '');
    var qIdx = cleaned.indexOf('?');
    var segments = qIdx >= 0 ? [cleaned.slice(0, qIdx), cleaned.slice(qIdx + 1)] : [cleaned];
    for (var s = 0; s < segments.length; s++) {
      var parts = segments[s].split('&');
      for (var i = 0; i < parts.length; i++) {
        var kv = parts[i].split('=');
        if (kv.length < 2) continue;
        var k = decodeURIComponent(kv[0].trim());
        var v = decodeURIComponent(kv.slice(1).join('=').trim()).toLowerCase();
        if (GATE_ATTR[k] && (v === 'on' || v === 'off')) {
          out[k] = v;
        }
      }
    }
  }

  function applyKillSwitches() {
    var parsed = {};
    safe(function () {
      parseQueryPairs(global.location.search, parsed);
      parseQueryPairs(global.location.hash, parsed);
    })();

    var root = document.documentElement;
    if (parsed.sv_season === 'off') {
      storage.set('sv_season_gate', 'off');
    } else if (parsed.sv_season === 'on') {
      storage.del('sv_season_gate');
    } else if (storage.get('sv_season_gate') === 'off') {
      parsed.sv_season = 'off';
    }

    for (var i = 0; i < GATE_KEYS.length; i++) {
      var key = GATE_KEYS[i];
      var val = parsed[key];
      if (val) {
        gateState[key] = val;
        root.setAttribute(GATE_ATTR[key], val);
      } else {
        delete gateState[key];
        root.removeAttribute(GATE_ATTR[key]);
      }
    }

    enforceG0();
    emit('sv:gates', getGates());
    return getGates();
  }

  function getGates() {
    var copy = {};
    for (var i = 0; i < GATE_KEYS.length; i++) {
      var k = GATE_KEYS[i];
      if (gateState[k]) copy[k] = gateState[k];
    }
    return copy;
  }

  /* ========================================================================
     #2 C4: Global Singleton WhisperToast + [data-sv-sr-live]
     ======================================================================== */
  var toastTimer = null;

  function ensureSrLive() {
    var sr = document.querySelector('[data-sv-sr-live]');
    if (!sr && document.body) {
      sr = document.createElement('div');
      sr.className = 'sv-sr-only';
      sr.setAttribute('data-sv-sr-live', '');
      sr.setAttribute('role', 'status');
      sr.setAttribute('aria-live', 'polite');
      sr.setAttribute('aria-atomic', 'true');
      document.body.appendChild(sr);
    }
    return sr;
  }

  function announce(message) {
    var sr = ensureSrLive();
    if (!sr) return;
    sr.textContent = '';
    setTimeout(function () {
      sr.textContent = String(message || '');
    }, 16);
  }

  function ensureToastRegion() {
    var region = document.querySelector('[data-sv-toast-region]');
    if (!region && document.body) {
      region = document.createElement('div');
      region.className = 'sv-toast-region';
      region.setAttribute('data-sv-toast-region', '');
      region.setAttribute('aria-live', 'polite');
      document.body.appendChild(region);
    }
    return region;
  }

  function showToast(message, opts) {
    var options = opts || {};
    var duration = typeof options.duration === 'number' ? options.duration : 2800;
    var region = ensureToastRegion();
    if (!region) return null;

    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }

    region.innerHTML = '';
    var toast = document.createElement('div');
    toast.className = 'sv-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('data-sv-toast-active', 'true');

    var seam = document.createElement('span');
    seam.className = 'sv-toast__seam';
    seam.setAttribute('aria-hidden', 'true');

    var text = document.createElement('span');
    text.className = 'sv-toast__text';
    text.textContent = String(message || '');

    toast.appendChild(seam);
    toast.appendChild(text);
    region.appendChild(toast);

    announce(message);

    if (duration > 0) {
      toastTimer = setTimeout(function () {
        if (region.contains(toast)) {
          region.removeChild(toast);
        }
        toastTimer = null;
      }, duration);
    }
    emit('sv:toast', { message: String(message || '') });
    return toast;
  }

  function clearToast() {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    var region = document.querySelector('[data-sv-toast-region]');
    if (region) region.innerHTML = '';
  }

  /* ========================================================================
     #1 sv-dna-action: 2.5s Idempotent Anti-Double-Click Lock
     ======================================================================== */
  var IDEMPOTENT_MS = 2500;
  var actionLocks = Object.create(null);

  function resolveActionKey(keyOrEl) {
    if (typeof keyOrEl === 'string') return keyOrEl;
    if (keyOrEl && keyOrEl.getAttribute) {
      return (
        keyOrEl.getAttribute('data-sv-action-key') ||
        keyOrEl.getAttribute('data-sv-action') ||
        keyOrEl.id ||
        'default-action'
      );
    }
    return 'default-action';
  }

  function guardAction(keyOrEl, handler, opts) {
    var options = opts || {};
    var lockMs = typeof options.lockMs === 'number' ? options.lockMs : IDEMPOTENT_MS;
    var key = resolveActionKey(keyOrEl);
    var el = keyOrEl && keyOrEl.nodeType === 1 ? keyOrEl : options.el || null;
    var now = Date.now();
    var expiresAt = actionLocks[key] || 0;

    if (now < expiresAt) {
      var remainingMs = expiresAt - now;
      emit('sv:action:blocked', { key: key, remainingMs: remainingMs, idempotentBlocked: true });
      if (!options.silent) {
        showToast(options.blockedMessage || 'Request already in progress. Please wait a moment.', { duration: 1800 });
      }
      return { ok: false, blocked: true, remainingMs: remainingMs };
    }

    actionLocks[key] = now + lockMs;
    if (el) {
      el.setAttribute('data-sv-action-locked', 'true');
      el.setAttribute('aria-busy', 'true');
    }

    setTimeout(function () {
      if (actionLocks[key] <= Date.now()) {
        delete actionLocks[key];
      }
      if (el) {
        el.removeAttribute('data-sv-action-locked');
        el.removeAttribute('aria-busy');
      }
    }, lockMs);

    var result = typeof handler === 'function' ? safe(handler)() : undefined;
    emit('sv:action:allowed', { key: key, idempotentBlocked: false });
    return { ok: true, blocked: false, result: result };
  }

  /* ========================================================================
     #4 sv-dna-overlay: <body> Direct RootModalPortal Singleton
     Unified shared state + full onOpen/onClose callback dispatch (fixes P0 #1 & P1 #4)
     ======================================================================== */
  var portalHost = null;
  var portalBackdrop = null;
  var portalListeners = [];

  function getSharedPortalState(host) {
    if (!host.__svPortalState) {
      host.__svPortalState = {
        slots: Object.create(null),
        activeSlotId: null,
        returnFocusEl: null,
        inertNodes: []
      };
    }
    return host.__svPortalState;
  }

  function ensurePortal() {
    if (!document.body) return null;
    portalHost = document.getElementById('sv-root-portal');
    if (!portalHost) {
      portalHost = document.createElement('div');
      portalHost.id = 'sv-root-portal';
      portalHost.className = 'sv-root-portal';
      portalHost.setAttribute('data-open', 'false');

      portalBackdrop = document.createElement('div');
      portalBackdrop.className = 'sv-root-portal__backdrop';
      portalBackdrop.setAttribute('data-portal-backdrop', 'true');
      portalBackdrop.setAttribute('aria-hidden', 'true');
      portalHost.appendChild(portalBackdrop);

      document.body.appendChild(portalHost);
    } else {
      if (portalHost.parentNode !== document.body) {
        document.body.appendChild(portalHost);
      }
      portalBackdrop = portalHost.querySelector('[data-portal-backdrop="true"]');
      if (!portalBackdrop) {
        portalBackdrop = document.createElement('div');
        portalBackdrop.className = 'sv-root-portal__backdrop';
        portalBackdrop.setAttribute('data-portal-backdrop', 'true');
        portalBackdrop.setAttribute('aria-hidden', 'true');
        portalHost.insertBefore(portalBackdrop, portalHost.firstChild);
      }
    }

    getSharedPortalState(portalHost);

    if (!portalHost.getAttribute('data-sv-kit-bound')) {
      portalHost.setAttribute('data-sv-kit-bound', 'true');
      portalBackdrop.addEventListener('click', function () {
        closeOverlay('backdrop');
      });
      portalHost.addEventListener('click', function (e) {
        var closeBtn = e.target && e.target.closest ? e.target.closest('[data-portal-close]') : null;
        if (closeBtn) {
          e.preventDefault();
          closeOverlay('close_button');
        }
      });
      document.addEventListener('keydown', onPortalKeyDown);
    }
    return portalHost;
  }

  function setBackgroundInert(enable) {
    if (!document.body || !portalHost) return;
    var st = getSharedPortalState(portalHost);
    if (enable) {
      st.inertNodes = [];
      var children = Array.prototype.slice.call(document.body.children);
      for (var i = 0; i < children.length; i++) {
        var node = children[i];
        if (
          node === portalHost ||
          node.tagName === 'SCRIPT' ||
          node.tagName === 'STYLE' ||
          node.hasAttribute('data-sv-toast-region') ||
          node.hasAttribute('data-sv-sr-live')
        ) {
          continue;
        }
        if (!node.hasAttribute('inert')) {
          node.setAttribute('inert', '');
          st.inertNodes.push(node);
        }
      }
    } else {
      for (var j = 0; j < st.inertNodes.length; j++) {
        st.inertNodes[j].removeAttribute('inert');
      }
      st.inertNodes = [];
    }
  }

  function getFocusable(container) {
    if (!container) return [];
    var nodes = container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    return Array.prototype.filter.call(nodes, function (el) {
      return !el.hidden && el.offsetParent !== null;
    });
  }

  function registerOverlay(slotId, el) {
    if (!slotId || !el) return null;
    var host = ensurePortal();
    if (!host) return null;
    var st = getSharedPortalState(host);
    el.classList.add('sv-root-portal__slot');
    el.setAttribute('data-portal-slot', slotId);
    el.setAttribute('hidden', '');
    if (!el.getAttribute('role')) el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    if (el.parentNode !== host) {
      host.appendChild(el);
    }
    st.slots[slotId] = el;
    return el;
  }

  function notifyListeners(type, arg1, arg2) {
    for (var i = 0; i < portalListeners.length; i++) {
      var cb = portalListeners[i] && portalListeners[i][type];
      if (typeof cb === 'function') {
        safe(cb)(arg1, arg2);
      }
    }
  }

  function openOverlay(slotId, triggerEl, opts) {
    var host = ensurePortal();
    if (!host) return false;
    var st = getSharedPortalState(host);
    var target = st.slots[slotId];
    if (!target) {
      var existing = document.querySelector('[data-portal-slot="' + slotId + '"]');
      if (existing) {
        target = registerOverlay(slotId, existing);
      } else if (slotId === 'ov-1a') {
        target = ensureOv1aSlot();
      }
    }
    if (!target) return false;

    var options = opts || {};
    var prevSlot = st.activeSlotId;

    /* Enforce strict mutual exclusion across all slots inside #sv-root-portal */
    var allSlots = host.querySelectorAll('[data-portal-slot]');
    for (var s = 0; s < allSlots.length; s++) {
      if (allSlots[s] !== target) {
        allSlots[s].setAttribute('hidden', '');
      }
    }

    if (!options.preserveReturnFocus) {
      st.returnFocusEl = triggerEl || document.activeElement;
    } else if (!st.returnFocusEl && triggerEl) {
      st.returnFocusEl = triggerEl;
    }

    if (slotId === 'ov-1a' && options.product) {
      populateOv1a(target, options.product);
    }

    st.activeSlotId = slotId;
    target.removeAttribute('hidden');
    /* Fix P1 #3: clear any stale inline style="display: none;" on legacy slot templates */
    if (target.style && target.style.display === 'none') {
      target.style.display = '';
    }
    target.setAttribute('data-sv-open', 'true');
    host.setAttribute('data-open', 'true');
    host.setAttribute('data-active-slot', slotId);

    if (!prevSlot) {
      setBackgroundInert(true);
    }

    var focusables = getFocusable(target);
    if (focusables.length > 0) {
      focusables[0].focus();
    } else {
      target.setAttribute('tabindex', '-1');
      target.focus();
    }

    notifyListeners('onOpen', slotId, prevSlot);
    emit('sv:overlay:open', { slotId: slotId, prevSlot: prevSlot });
    return true;
  }

  function closeOverlay(reason) {
    if (!portalHost) return false;
    var st = getSharedPortalState(portalHost);
    if (!st.activeSlotId) return false;
    var closedSlot = st.activeSlotId;
    var el = st.slots[closedSlot];
    if (el) {
      el.setAttribute('hidden', '');
      el.setAttribute('data-sv-open', 'false');
    }
    st.activeSlotId = null;
    portalHost.setAttribute('data-open', 'false');
    portalHost.removeAttribute('data-active-slot');
    setBackgroundInert(false);

    var anchor = st.returnFocusEl;
    st.returnFocusEl = null;

    notifyListeners('onClose', closedSlot, reason || 'close');

    if (anchor && typeof anchor.focus === 'function' && document.contains(anchor)) {
      anchor.focus();
    }

    emit('sv:overlay:close', { slotId: closedSlot, reason: reason || 'close' });
    return true;
  }

  function onPortalKeyDown(e) {
    if (!portalHost) return;
    var st = getSharedPortalState(portalHost);
    if (!st.activeSlotId) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeOverlay('escape');
      return;
    }
    if (e.key === 'Tab') {
      var activeEl = st.slots[st.activeSlotId];
      var focusables = getFocusable(activeEl);
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  function ensureOv1aSlot() {
    var host = ensurePortal();
    if (!host) return null;
    var st = getSharedPortalState(host);
    if (st.slots['ov-1a']) return st.slots['ov-1a'];
    var el = document.createElement('section');
    el.className = 'sv-overlay';
    el.setAttribute('data-sv-overlay-kind', 'ov-1a');
    el.setAttribute('aria-label', 'Select options');
    el.innerHTML =
      '<div class="sv-overlay__header">' +
      '  <h2 class="sv-overlay__title" data-sv-ov1a-title>Select options</h2>' +
      '  <button type="button" class="sv-act sv-act--a5" data-portal-close aria-label="Close">×</button>' +
      '</div>' +
      '<div class="sv-overlay__body">' +
      '  <div class="sv-pill-group" data-sv-pill-group data-sv-ov1a-options></div>' +
      '</div>' +
      '<div class="sv-overlay__footer">' +
      '  <button type="button" class="sv-act sv-act--a1" style="width:100%" data-sv-ov1a-confirm>Add to Bag</button>' +
      '</div>';
    registerOverlay('ov-1a', el);

    var confirmBtn = el.querySelector('[data-sv-ov1a-confirm]');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', function () {
        var selected = el.querySelector('[data-sv-ov1a-options] .sv-pill[aria-pressed="true"]');
        var variantId = (selected && selected.getAttribute('data-sv-variant-id')) || el.getAttribute('data-sv-variant-id') || '';
        guardAction(confirmBtn, function () {
          addToCart(variantId, 1).then(function (res) {
            showToast(res.ok ? 'Added to bag.' : 'Unable to add right now. Please try again.');
            if (res.ok) closeOverlay('added');
          });
        });
      });
    }
    return el;
  }

  function populateOv1a(el, product) {
    var titleEl = el.querySelector('[data-sv-ov1a-title]');
    var optsEl = el.querySelector('[data-sv-ov1a-options]');
    if (titleEl) titleEl.textContent = (product && product.title) || 'Select options';
    if (!optsEl) return;
    optsEl.innerHTML = '';
    var variants = (product && product.variants) || [];
    for (var i = 0; i < variants.length; i++) {
      var v = variants[i];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sv-pill';
      btn.setAttribute('data-sv-variant-id', String(v.id || ''));
      btn.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
      if (i === 0) btn.setAttribute('data-sv-selected', 'true');
      btn.textContent = String(v.label || v.title || 'Option');
      optsEl.appendChild(btn);
    }
  }

  /* ========================================================================
     #3 sv-dna-product-card: [+] Quick-Add via Unified Storefront Layer
     Fixes P0 #2: credentials:'same-origin', Shopline items payload, zero recursion
     ======================================================================== */
  function postStorefrontCart(variantId, quantity, opts) {
    var options = opts || {};
    var qty = Math.max(1, Number(quantity) || 1);
    var endpoint = options.endpoint || '/cart/add.js';
    var timeoutMs = typeof options.timeout === 'number' ? options.timeout : 3000;
    if (!variantId || typeof fetch !== 'function') {
      return Promise.resolve({ ok: false, source: 'unavailable' });
    }
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, timeoutMs);
    return fetch(endpoint, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ items: [{ id: String(variantId), quantity: qty }] }),
      signal: ctl ? ctl.signal : undefined
    })
      .then(function (r) {
        clearTimeout(timer);
        if (!r.ok) return { ok: false, status: r.status, source: 'storefront' };
        return r.json().then(function (d) { return { ok: true, source: 'storefront', data: d }; });
      })
      .catch(function () {
        clearTimeout(timer);
        return { ok: false, timeout: true, source: 'storefront' };
      });
  }

  function addToCart(variantId, quantity, opts) {
    var options = opts || {};
    var qty = Math.max(1, Number(quantity) || 1);
    /* Delegate to sv-cart.js (SVCart / SV.cart) ONLY when not already called from sv-cart.js */
    var cartSvc = SV.cart || global.SVCart;
    if (!options._fromSvCart && cartSvc && typeof cartSvc.add === 'function') {
      return Promise.resolve(safe(function () {
        return cartSvc.add({ skuId: String(variantId || ''), variantId: String(variantId || ''), qty: qty, id: String(variantId || ''), quantity: qty });
      }, { ok: false })()).then(function (r) {
        return r && r.ok !== false ? { ok: true, source: 'sv-cart', data: r } : { ok: false, source: 'sv-cart', deduped: !!(r && r.deduped) };
      });
    }
    return postStorefrontCart(variantId, qty, options);
  }

  function parseVariantsAttr(raw) {
    if (!raw) return [];
    try {
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  /* ========================================================================
     #5 sv-dna-trust-strip: TS-1..4 Read-Only Injection & 3.5s Timeout Collapse
     ======================================================================== */
  var MARKET_CURRENCY = { hk: 'HKD', us: 'USD', au: 'AUD', ca: 'CAD', gb: 'GBP', sg: 'SGD' };

  function resolveMarketContext() {
    var host = document.querySelector('[data-sv-dna]');
    var ds = (host && host.dataset) || {};
    var m = SV.market && typeof SV.market.get === 'function' ? SV.market.get() : { key: (ds.defaultMarket || 'hk').toLowerCase(), country: (ds.country || 'HK').toUpperCase() };
    var key = (m && m.key) || 'hk';
    var currency = (ds.currency || MARKET_CURRENCY[key] || 'HKD').toUpperCase();
    return {
      market: key,
      country: (m && m.country) || 'HK',
      currency: currency,
      contentLocale: 'en-US'
    };
  }

  function renderTrustStrip(el, payload) {
    if (!el) return { visible: false, count: 0 };
    var data = payload || {};
    var slots = {
      'ts-1': data.ts1 || data.duty || '',
      'ts-2': data.ts2 || data.leadtime || '',
      'ts-3': data.ts3 || data.payment || '',
      'ts-4': data.ts4 || data.returns || ''
    };
    var count = 0;
    var keys = ['ts-1', 'ts-2', 'ts-3', 'ts-4'];
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var node = el.querySelector('[data-sv-trust-slot="' + k + '"]');
      if (!node) continue;
      var val = String(slots[k] || '').trim();
      if (val) {
        node.textContent = val;
        node.removeAttribute('hidden');
        count += 1;
      } else {
        node.textContent = '';
        node.setAttribute('hidden', '');
      }
    }

    if (count === 0) {
      el.setAttribute('hidden', '');
      el.setAttribute('data-sv-trust-state', 'collapsed');
    } else {
      el.removeAttribute('hidden');
      el.setAttribute('data-sv-trust-state', 'ready');
    }
    emit('sv:trust-strip', { visible: count > 0, count: count }, el);
    return { visible: count > 0, count: count };
  }

  function hydrateTrustStrip(el, opts) {
    if (!el) return Promise.resolve({ visible: false, count: 0 });
    var options = opts || {};
    var timeoutMs = typeof options.timeoutMs === 'number' ? options.timeoutMs : 3500;
    var ctx = resolveMarketContext();

    var settled = false;
    return new Promise(function (resolve) {
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        resolve(renderTrustStrip(el, null));
      }, timeoutMs);

      function finish(payload) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (payload && !payload.ts3 && !payload.payment && options.includePaymentSlot !== false) {
          payload.ts3 =
            ctx.currency === 'HKD'
              ? 'Pay in HKD via Stripe'
              : 'Pay in ' + ctx.currency + ' via Stripe (HKD settlement)';
        }
        resolve(renderTrustStrip(el, payload));
      }

      if (options.fetcher && typeof options.fetcher === 'function') {
        Promise.resolve(safe(options.fetcher, null)(ctx))
          .then(function (d) { finish(d || null); })
          .catch(function () { finish(null); });
        return;
      }

      if (SV.api && typeof SV.api.get === 'function' && SV.api.url('shipping', '/v1/shipping')) {
        SV.api
          .get('shipping', '/v1/shipping', { market: ctx.market, country: ctx.country }, { timeout: timeoutMs })
          .then(function (d) {
            if (!d) return finish(null);
            finish({
              ts1: d.duty_label || d.duty || '',
              ts2: d.leadtime_label || d.leadtime || '',
              ts3: d.payment_label || '',
              ts4: d.returns_label || d.returns || ''
            });
          })
          .catch(function () { finish(null); });
      } else {
        finish(null);
      }
    });
  }

  /* ========================================================================
     #6 sv-dna-fallback: FB-1..6 Zero-Blank, V-P5 Zero-Reset, G-0 Safe Zone
     ======================================================================== */
  var FALLBACK_COPY = {
    'FB-1': { title: 'Live service unavailable', desc: 'Showing standard storefront information.' },
    'FB-2': { title: 'Partial data omitted', desc: 'Unconfirmed commercial details are hidden.' },
    'FB-3': { title: 'Preview unavailable', desc: 'Static product reference remains active.' },
    'FB-4': { title: 'Standard view active', desc: 'Interactive media has stepped down cleanly.' },
    'FB-5': { title: 'Market defaults active', desc: 'Using default storefront market settings.' },
    'FB-6': { title: 'Offline mode', desc: 'Reconnect to refresh live shipping and availability.' }
  };

  function applyFallback(el, code, opts) {
    if (!el) return false;
    var key = String(code || 'FB-1').toUpperCase();
    var info = FALLBACK_COPY[key] || FALLBACK_COPY['FB-1'];
    var options = opts || {};
    el.classList.add('sv-fallback');
    el.setAttribute('data-sv-fb', key.toLowerCase());
    el.removeAttribute('hidden');
    el.innerHTML =
      '<p class="sv-fallback__title">' +
      (options.title || info.title) +
      '</p><p class="sv-fallback__desc">' +
      (options.desc || info.desc) +
      '</p>';
    emit('sv:fallback', { code: key }, el);
    return true;
  }

  function applyVP5Fallback(container, opts) {
    if (!container) return { zeroReset: false };
    var scrollBefore = global.scrollY || global.pageYOffset || 0;
    container.classList.add('sv-vp5');
    container.setAttribute('data-sv-vp5', 'static');
    var poster = opts && opts.posterUrl;
    var img = container.querySelector('[data-sv-vp5-static]');
    if (img && poster && img.tagName === 'IMG') {
      img.src = poster;
    }
    var scrollAfter = global.scrollY || global.pageYOffset || 0;
    if (scrollAfter !== scrollBefore && typeof global.scrollTo === 'function') {
      global.scrollTo(0, scrollBefore);
    }
    emit('sv:vp5:fallback', { zeroReset: true, scrollY: scrollBefore }, container);
    return { zeroReset: true, scrollY: scrollBefore };
  }

  function enforceG0() {
    var nodes = document.querySelectorAll('[data-sv-agent-slot="g0"], .sv-g0-slot');
    var agentOff = gateState.sv_agent === 'off' || document.documentElement.getAttribute('data-sv-agent') === 'off';
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (agentOff) {
        if (n.parentNode) n.parentNode.removeChild(n);
      } else {
        if (n.childNodes.length > 0) n.textContent = '';
      }
    }
  }

  /* ========================================================================
     Global Delegated Event Listeners (C1, C2, #1 Action, #3 Product Card)
     ======================================================================== */
  function bindDelegatedEvents() {
    document.addEventListener('click', safe(function (e) {
      var target = e.target;
      if (!target || !target.closest) return;

      /* C1 Stepper */
      var stepBtn = target.closest('[data-sv-stepper] [data-sv-step]');
      if (stepBtn) {
        var wrap = stepBtn.closest('[data-sv-stepper]');
        var input = wrap && (wrap.querySelector('.sv-stepper__val') || wrap.querySelector('[data-sv-qs-qty-val]'));
        if (input) {
          var delta = Number(stepBtn.getAttribute('data-sv-step')) || 0;
          var isInput = input.tagName === 'INPUT';
          var cur = Number(isInput ? input.value : input.textContent) || 1;
          var min = isInput && input.min !== '' ? Number(input.min) : 1;
          var max = isInput && input.max !== '' ? Number(input.max) : 99;
          var next = Math.max(min, Math.min(max, cur + delta));
          if (isInput) input.value = String(next);
          else input.textContent = String(next);
          emit('sv:stepper:change', { value: next }, wrap);
        }
        return;
      }

      /* C2 Variant Pills */
      var pill = target.closest('[data-sv-pill-group] .sv-pill');
      if (pill) {
        var group = pill.closest('[data-sv-pill-group]');
        var siblings = group.querySelectorAll('.sv-pill');
        for (var i = 0; i < siblings.length; i++) {
          siblings[i].setAttribute('aria-pressed', 'false');
          siblings[i].removeAttribute('data-sv-selected');
        }
        pill.setAttribute('aria-pressed', 'true');
        pill.setAttribute('data-sv-selected', 'true');
        emit('sv:pill:change', { value: pill.getAttribute('data-sv-variant-id') || pill.textContent.trim() }, group);
        return;
      }

      /* #3 Product Card [+] Quick-Add */
      var quickAdd = target.closest('.sv-pcard [data-sv-quick-add]');
      if (quickAdd) {
        e.preventDefault();
        var card = quickAdd.closest('.sv-pcard');
        var variantsCount = Number(card.getAttribute('data-sv-variants-count') || '1');
        var isMulti = variantsCount > 1 || card.getAttribute('data-sv-multi-variant') === 'true';
        if (isMulti) {
          openOverlay('ov-1a', quickAdd, {
            cardEl: card,
            product: {
              title: (card.querySelector('.sv-pcard__title') || {}).textContent || 'Select options',
              variants: parseVariantsAttr(card.getAttribute('data-sv-variants'))
            }
          });
        } else {
          var variantId = card.getAttribute('data-sv-variant-id') || '';
          guardAction(quickAdd, function () {
            addToCart(variantId, 1).then(function (res) {
              showToast(res.ok ? 'Added to bag.' : 'Unable to add right now. Please try again.');
              emit('sv:card:quick-add', { variantId: variantId, ok: res.ok, source: res.source }, card);
            });
          });
        }
        return;
      }

      /* #1 Generic [data-sv-action] Idempotent Guard */
      var actionEl = target.closest('[data-sv-action]');
      if (actionEl) {
        var res = guardAction(actionEl);
        if (res.blocked) {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      }
    }));

    global.addEventListener('hashchange', safe(applyKillSwitches));
  }

  /* ========================================================================
     Public API & Unified SVRootPortal Bridge (Fixes P0 #1 & P1 #4)
     ======================================================================== */
  SV.kit = {
    version: 'L5@v01-fix',
    variantPolicy: 'NO_VARIANT',
    gates: { apply: applyKillSwitches, get: getGates },
    action: { guard: guardAction, idempotentMs: IDEMPOTENT_MS },
    toast: { show: showToast, clear: clearToast, announce: announce },
    overlay: {
      ensure: ensurePortal,
      register: registerOverlay,
      open: openOverlay,
      close: closeOverlay,
      getActive: function () {
        return portalHost ? getSharedPortalState(portalHost).activeSlotId : null;
      }
    },
    trustStrip: { render: renderTrustStrip, hydrate: hydrateTrustStrip, context: resolveMarketContext },
    fallback: { apply: applyFallback, applyVP5: applyVP5Fallback },
    g0: { enforce: enforceG0 },
    cart: { add: addToCart, postStorefront: postStorefrontCart }
  };

  /* Always provide unified singleton SVRootPortal API so legacy and new callers never split state */
  global.SVRootPortal = {
    __unifiedByKit: true,
    create: function (options) {
      var opts = options || {};
      var listener = {
        onOpen: typeof opts.onOpen === 'function' ? opts.onOpen : null,
        onClose: typeof opts.onClose === 'function' ? opts.onClose : null
      };
      portalListeners.push(listener);
      var host = ensurePortal();
      return {
        host: host,
        registerSlot: registerOverlay,
        open: openOverlay,
        close: closeOverlay,
        getActiveSlot: function () {
          return portalHost ? getSharedPortalState(portalHost).activeSlotId : null;
        },
        destroy: function () {
          var idx = portalListeners.indexOf(listener);
          if (idx >= 0) portalListeners.splice(idx, 1);
          if (portalListeners.length === 0) setBackgroundInert(false);
        }
      };
    }
  };

  function init() {
    applyKillSwitches();
    ensurePortal();
    ensureSrLive();
    ensureToastRegion();
    enforceG0();
    bindDelegatedEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', safe(init));
  } else {
    safe(init)();
  }
})(window);
