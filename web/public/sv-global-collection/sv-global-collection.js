/* Space Vanta — POOL-03 Global Collection Runtime (L5@v01)
 * - 6 category tabs + 4 dietary filter pills (pure client-side, INP <= 200ms)
 * - Prohibits honey/high-risk animal-origin/uncertified lithium entries in client filter
 * - Hard CA Month-1 route gate (/en-ca/ locks Pools 1-3 edible items, opens Pool 4+5)
 * - Optional open bundle Worker nudge sync (L-COL-02, 3000ms abort, silent fallback; never calls deferred catalog)
 * - Trilocale currency formatting (ZERO HK$) + SVCart.add() 2500ms idempotent quick-add
 */
(function (global) {
  'use strict';

  var TIMEOUT_MS = 3000;
  var IDEMPOTENCY_MS = 2500;
  var PROHIBITED_RE = /\b(honey|bee-pollen|propolis|beef|pork|poultry|dairy|milk-powder|lithium-cell)\b/i;

  var CURRENCIES = {
    US: '$',
    UK: '£',
    CA: 'C$'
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
    var sym = CURRENCIES[normalizeMarket(marketCode)] || '$';
    var val = Number(cents);
    if (!isFinite(val)) val = 0;
    return sym + (val / 100).toFixed(2);
  }

  function getBundleOfferEndpoint() {
    if (global.SpaceVanta && global.SpaceVanta.api && typeof global.SpaceVanta.api.url === 'function') {
      return global.SpaceVanta.api.url('bundle', '/bundle/offer?count=3') || '';
    }
    var dna = document.querySelector('[data-sv-dna]');
    var base = dna ? (dna.getAttribute('data-endpoint-bundle') || '') : '';
    return base ? base.replace(/\/+$/, '') + '/bundle/offer?count=3' : '';
  }

  function bootCollection(root) {
    if (!root || root.getAttribute('data-sv-col-ready') === '1') return;
    root.setAttribute('data-sv-col-ready', '1');

    var activeMarket = detectMarket();
    var activeCat = 'all';
    var activeDiets = [];
    var addLocks = Object.create(null);

    var catTabs = root.querySelectorAll('[data-sv-cat-tab]');
    var dietPills = root.querySelectorAll('[data-sv-diet-pill]');
    var cards = root.querySelectorAll('[data-sv-col-card]');
    var countEl = root.querySelector('[data-sv-col-count]');
    var emptyEl = root.querySelector('[data-sv-col-empty]');
    var caBanner = root.querySelector('[data-sv-ca-gate]');
    var caLockedEmpty = root.querySelector('[data-sv-col-ca-locked-empty]');
    var bundleCopyEl = root.querySelector('[data-sv-col-bundle-copy]');

    function isProhibitedCard(card) {
      var title = card.getAttribute('data-sv-title') || '';
      var tags = card.getAttribute('data-sv-diet-tags') || '';
      return PROHIBITED_RE.test(title) || PROHIBITED_RE.test(tags);
    }

    function applyCurrencyToCards() {
      for (var i = 0; i < cards.length; i++) {
        var cents = parseInt(cards[i].getAttribute('data-sv-price-cents') || '2200', 10) || 2200;
        var priceEl = cards[i].querySelector('[data-sv-col-price]');
        if (priceEl) priceEl.textContent = formatMoney(cents, activeMarket);
      }
    }

    function applyMarketGate() {
      var isCa = activeMarket === 'CA';
      if (caBanner) caBanner.hidden = !isCa;
      for (var i = 0; i < catTabs.length; i++) {
        var isFoodTab = catTabs[i].hasAttribute('data-sv-ca-food');
        if (isCa && isFoodTab) {
          catTabs[i].setAttribute('aria-disabled', 'true');
        } else {
          catTabs[i].removeAttribute('aria-disabled');
        }
      }
      if (isCa && /^pool_[123]$/.test(activeCat)) {
        activeCat = 'all';
        for (var j = 0; j < catTabs.length; j++) {
          catTabs[j].setAttribute('aria-selected', String(catTabs[j].getAttribute('data-sv-cat-tab') === 'all'));
        }
      }
    }

    function renderFilter() {
      var isCa = activeMarket === 'CA';
      var shown = 0;
      for (var i = 0; i < cards.length; i++) {
        var card = cards[i];
        if (isProhibitedCard(card)) {
          card.hidden = true;
          continue;
        }
        var pool = card.getAttribute('data-sv-pool') || 'pool_1';
        var isFood = card.getAttribute('data-sv-is-food') === 'true' || /^pool_[123]$/.test(pool);
        var tags = (',' + String(card.getAttribute('data-sv-diet-tags') || '').toLowerCase() + ',').replace(/\s+/g, '');

        var catOk = activeCat === 'all' || pool === activeCat;
        var caOk = !isCa || !isFood;
        var dietOk = true;
        for (var d = 0; d < activeDiets.length; d++) {
          if (tags.indexOf(',' + activeDiets[d] + ',') < 0 && tags.indexOf(activeDiets[d]) < 0) {
            dietOk = false;
            break;
          }
        }
        var visible = Boolean(catOk && caOk && dietOk);
        card.hidden = !visible;
        if (visible) shown += 1;
      }

      if (countEl) {
        countEl.textContent = shown + (shown === 1 ? ' verified item' : ' verified items');
      }
      if (emptyEl) {
        emptyEl.hidden = shown > 0 || (isCa && /^pool_[123]$/.test(activeCat));
      }
      if (caLockedEmpty) {
        caLockedEmpty.hidden = !(isCa && shown === 0 && /^pool_[123]$/.test(activeCat));
      }
    }

    for (var cIdx = 0; cIdx < catTabs.length; cIdx++) {
      (function (tab) {
        tab.addEventListener('click', function () {
          if (tab.getAttribute('aria-disabled') === 'true') return;
          activeCat = tab.getAttribute('data-sv-cat-tab') || 'all';
          for (var i = 0; i < catTabs.length; i++) {
            catTabs[i].setAttribute('aria-selected', String(catTabs[i] === tab));
          }
          renderFilter();
        });
      })(catTabs[cIdx]);
    }

    for (var pIdx = 0; pIdx < dietPills.length; pIdx++) {
      (function (pill) {
        pill.addEventListener('click', function () {
          var key = pill.getAttribute('data-sv-diet-pill') || '';
          var pressed = pill.getAttribute('aria-pressed') === 'true';
          pill.setAttribute('aria-pressed', String(!pressed));
          if (!pressed) {
            if (activeDiets.indexOf(key) < 0) activeDiets.push(key);
          } else {
            activeDiets = activeDiets.filter(function (x) { return x !== key; });
          }
          renderFilter();
        });
      })(dietPills[pIdx]);
    }

    root.addEventListener('click', function (e) {
      var resetBtn = e.target && e.target.closest ? e.target.closest('[data-sv-col-reset]') : null;
      if (resetBtn) {
        activeCat = 'all';
        activeDiets = [];
        for (var i = 0; i < catTabs.length; i++) {
          catTabs[i].setAttribute('aria-selected', String(catTabs[i].getAttribute('data-sv-cat-tab') === 'all'));
        }
        for (var j = 0; j < dietPills.length; j++) {
          dietPills[j].setAttribute('aria-pressed', 'false');
        }
        renderFilter();
        return;
      }

      var showP45 = e.target && e.target.closest ? e.target.closest('[data-sv-col-show-p45]') : null;
      if (showP45) {
        activeCat = 'pool_4';
        for (var k = 0; k < catTabs.length; k++) {
          catTabs[k].setAttribute('aria-selected', String(catTabs[k].getAttribute('data-sv-cat-tab') === 'pool_4'));
        }
        renderFilter();
        return;
      }

      var addBtn = e.target && e.target.closest ? e.target.closest('[data-sv-col-add]') : null;
      if (addBtn) {
        var card = addBtn.closest('[data-sv-col-card]');
        if (!card) return;
        var sku = card.getAttribute('data-sv-sku') || '';
        var vid = card.getAttribute('data-sv-variant-id') || sku;
        var now = Date.now();
        if (addLocks[vid] && (now - addLocks[vid]) < IDEMPOTENCY_MS) return;
        addLocks[vid] = now;

        var payload = {
          skuId: sku,
          variantId: vid,
          title: card.getAttribute('data-sv-title') || 'Lab-Verified Item',
          vendor: card.getAttribute('data-sv-vendor') || 'Space Vanta Partner',
          unitPriceCents: parseInt(card.getAttribute('data-sv-price-cents') || '2200', 10) || 2200,
          qty: 1,
          pool: card.getAttribute('data-sv-pool') || 'In-Stock'
        };
        if (global.SVCart && typeof global.SVCart.add === 'function') {
          global.SVCart.add(payload).then(function (res) {
            if (res && res.ok && typeof global.SVCart.openDrawer === 'function') {
              global.SVCart.openDrawer(addBtn);
            }
          });
        }
      }
    });

    // L-COL-02: Optional open bundle offer summary (3000ms abort; silent fail)
    function probeBundleOffer() {
      var ep = getBundleOfferEndpoint();
      if (!ep || !bundleCopyEl) return;
      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT_MS);
      fetch(ep, { method: 'GET', credentials: 'omit', signal: ctl ? ctl.signal : undefined })
        .then(function (res) {
          clearTimeout(timer);
          if (!res || !res.ok) return null;
          return res.json();
        })
        .then(function (data) {
          if (data && typeof data.copy === 'string' && data.copy.trim() && !/HK\$/i.test(data.copy)) {
            bundleCopyEl.textContent = data.copy.trim();
          }
        })
        .catch(function () {
          clearTimeout(timer);
        });
    }

    global.addEventListener('sv:shell:market-change', function (e) {
      var next = e && e.detail && e.detail.market ? normalizeMarket(e.detail.market) : '';
      if (next && next !== activeMarket) {
        activeMarket = next;
        applyCurrencyToCards();
        applyMarketGate();
        renderFilter();
      }
    });

    applyCurrencyToCards();
    applyMarketGate();
    renderFilter();
    probeBundleOffer();
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-sv-blueprint="page-collection"]');
    for (var i = 0; i < nodes.length; i++) bootCollection(nodes[i]);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }
})(typeof window !== 'undefined' ? window : globalThis);
