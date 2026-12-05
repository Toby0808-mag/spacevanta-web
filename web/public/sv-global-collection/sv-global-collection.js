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
          title: card.getAttribute('data-sv-title') || 'Curated Essential',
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

    // L-CATALOG-01: Hydrate grid from CatalogFeedAdapter (placeholder or live catalog Worker) when server grid is empty
    function hydrateFromCatalogIfEmpty() {
      var gridEl = root.querySelector('[data-sv-col-grid], .sv-col-grid');
      if (!gridEl || cards.length > 0) return Promise.resolve();
      var cat = global.SpaceVanta && global.SpaceVanta.catalog;
      if (!cat || typeof cat.loadSeed !== 'function') return Promise.resolve();
      return cat.loadSeed().then(function () {
        var apiMkt = activeMarket === 'UK' ? 'gb' : activeMarket.toLowerCase();
        var items = cat.getCollectionFeed({ collection: 'all', market: apiMkt, count: 24 }) || [];
        var frag = document.createDocumentFragment();
        items.forEach(function (it) {
          var cleanName = String(it.title || 'Curated Essential').replace(/\bP[1-5]-\d{2}[A-Z]?\b/g, '').replace(/\(SV English Sleeve\)/gi, '').trim();
          var art = document.createElement('article');
          art.className = 'sv-col-card';
          art.setAttribute('data-sv-col-card', '');
          art.setAttribute('data-sv-sku', it.skuId || it.id);
          art.setAttribute('data-sv-variant-id', it.variantId || it.skuId || it.id);
          art.setAttribute('data-sv-title', cleanName);
          art.setAttribute('data-sv-vendor', it.maker || 'Space Vanta Partner');
          art.setAttribute('data-sv-pool', it.pool || 'pool_1');
          art.setAttribute('data-sv-is-food', String(it.edible !== false));
          art.setAttribute('data-sv-diet-tags', (it.dietTags || []).join(','));
          art.setAttribute('data-sv-price-cents', String(it.priceMinor || 2200));

          var media = document.createElement('a');
          media.className = 'sv-col-card__media';
          media.setAttribute('href', it.pdpUrl || ('/products/' + (it.shoplineHandle || it.id)));
          var img = document.createElement('img');
          img.src = it.cardImage || cat.resolveCardImage(it);
          img.alt = cleanName;
          img.width = 400;
          img.height = 300;
          img.loading = 'lazy';
          img.decoding = 'async';
          media.appendChild(img);

          var body = document.createElement('div');
          body.className = 'sv-col-card__body';
          var h2 = document.createElement('h2');
          h2.className = 'sv-col-card__title';
          var tl = document.createElement('a');
          tl.setAttribute('href', it.pdpUrl || ('/products/' + (it.shoplineHandle || it.id)));
          tl.textContent = cleanName;
          h2.appendChild(tl);

          var meta = document.createElement('p');
          meta.className = 'sv-col-card__meta';
          meta.textContent = (it.maker || 'Curated Maker') + ' · Batch ' + String(it.labReportRef || 'Archive').replace(/^CNAS-/i, '#');

          var foot = document.createElement('div');
          foot.className = 'sv-col-card__foot';
          foot.setAttribute('data-sv-zone', 'Z1');
          var price = document.createElement('strong');
          price.className = 'sv-col-card__price';
          price.setAttribute('data-sv-col-price', '');
          price.setAttribute('data-sv-price', '');
          price.textContent = it.formattedPrice || formatMoney(it.priceMinor || 2200, activeMarket);
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'sv-col-btn sv-col-btn--primary sv-btn--solid';
          btn.setAttribute('data-sv-btn', 'solid');
          btn.setAttribute('data-sv-col-add', '');
          btn.textContent = 'Add';
          foot.appendChild(price);
          foot.appendChild(btn);

          body.appendChild(h2);
          body.appendChild(meta);
          body.appendChild(foot);
          art.appendChild(media);
          art.appendChild(body);
          frag.appendChild(art);
        });
        gridEl.replaceChildren(frag);
        cards = root.querySelectorAll('[data-sv-col-card]');
      });
    }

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

    hydrateFromCatalogIfEmpty().then(function () {
      applyCurrencyToCards();
      applyMarketGate();
      renderFilter();
    });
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
