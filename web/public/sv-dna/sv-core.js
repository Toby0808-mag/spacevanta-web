/* Space Vanta · core v0.1.0 — window.SpaceVanta
   Stability rules (project doc 08): never throws, never redirects/reloads, never blocks first paint,
   every request has a 3s timeout and fails silently to "regular store".
   Config comes from <div data-sv-dna ...> rendered by components/sv-dna.html (Theme settings). */
(function () {
  'use strict';
  var SV = (window.SpaceVanta = window.SpaceVanta || {});
  if (SV.core) return;
  SV.core = '0.1.0';

  function guard(fn, fallback) { return function () { try { return fn.apply(this, arguments); } catch (e) { return fallback; } }; }
  var store = {
    get: guard(function (k) { return window.localStorage.getItem(k); }, null),
    set: guard(function (k, v) { window.localStorage.setItem(k, v); }, undefined),
    del: guard(function (k) { window.localStorage.removeItem(k); }, undefined)
  };
  function emit(name, detail) {
    try { window.dispatchEvent(new CustomEvent(name, { detail: detail })); } catch (e) {}
  }
  SV.ready = function (fn) {
    if (document.readyState !== 'loading') { guard(fn)(); } else { document.addEventListener('DOMContentLoaded', guard(fn)); }
  };

  /* ---- config (from Theme settings) ---- */
  var host = document.querySelector('[data-sv-dna]');
  var ds = (host && host.dataset) || {};
  var cfg = SV.config = {
    endpoints: { market: ds.endpointMarket || '', shipping: ds.endpointShipping || '', bundle: ds.endpointBundle || '', mto: ds.endpointMto || '', promotion: ds.endpointPromotion || '', catalog: ds.endpointCatalog || '' },
    defaultMarket: (ds.defaultMarket || 'hk').toLowerCase(),
    storeCountry: (ds.country || '').toUpperCase(),
    locale: ds.locale || '',
    pageType: ds.pageType || '',
    seasonEnabled: ds.seasonEnabled !== 'false',
    caPhase1NonFoodOnly: ds.caPhase1NonfoodOnly !== 'false',
    fx: {
      enabled: ds.fxEnabled !== 'false',
      opening: ds.fxOpening !== 'false',
      component: ds.fxComponent !== 'false',
      model: ds.fxModel !== 'false',
      page: ds.fxPage !== 'false',
      pdpTier: ds.fxPdpTier || 'off'
    },
    timeout: 3000
  };

  /* ---- market: path key (hk root, /en-us/ ...) + delivery country (sv_ship_to > store country > market default) ---- */
  var MARKETS = { hk: 'HK', ca: 'CA', gb: 'GB', us: 'US', au: 'AU', sg: 'SG' };
  var MARKET_META = {
    hk: { code: 'HK', slug: 'en-hk', currency: 'HKD', currencySymbol: 'HK$', prefix: '' },
    us: { code: 'US', slug: 'en-us', currency: 'USD', currencySymbol: '$', prefix: '/en-us' },
    gb: { code: 'GB', slug: 'en-gb', currency: 'GBP', currencySymbol: '£', prefix: '/en-gb' },
    ca: { code: 'CA', slug: 'en-ca', currency: 'CAD', currencySymbol: 'C$', prefix: '/en-ca' },
    au: { code: 'AU', slug: 'en-au', currency: 'AUD', currencySymbol: 'A$', prefix: '/en-au' },
    sg: { code: 'SG', slug: 'en-sg', currency: 'SGD', currencySymbol: 'S$', prefix: '/en-sg' }
  };
  var STOREFRONT_CURRENCIES = [
    { key: 'us', label: 'United States (USD)', currency: 'USD' },
    { key: 'gb', label: 'United Kingdom (GBP)', currency: 'GBP' },
    { key: 'ca', label: 'Canada (CAD)', currency: 'CAD' },
    { key: 'hk', label: 'Hong Kong SAR (HKD)', currency: 'HKD' }
  ];
  function normalizeMarketKey(raw) {
    var s = String(raw || '').trim().toLowerCase().replace(/^\/+|\/+$/g, '');
    if (!s) return '';
    if (s === 'uk') return 'gb';
    var m = /^(?:[a-z]{2,3}-)?(hk|us|ca|gb|au|sg)$/i.exec(s);
    return m ? m[1].toLowerCase() : '';
  }
  function queryMarketKey() {
    try {
      var sp = new URLSearchParams(location.search || '');
      var mlp = sp.get('marketLangPath') || sp.get('market') || sp.get('sv_market') || '';
      var k = normalizeMarketKey(mlp);
      if (k) return k;
    } catch (e) {}
    return '';
  }
  function pathKey() {
    var m = /^\/[a-z]{2,3}-(hk|us|ca|gb|au|sg)(?=\/|$)/i.exec(location.pathname || '');
    if (m) return m[1].toLowerCase();
    return queryMarketKey();
  }
  function savedMarketInfo() {
    var raw = store.get('sv_ship_to');
    if (!raw) return { key: '', country: '', lang: '' };
    try {
      var j = JSON.parse(raw);
      if (j && typeof j === 'object') {
        var c = String(j.country || j.code || j.iso || '').toUpperCase();
        var k = normalizeMarketKey(j.market || j.slug || c);
        return { key: k, country: /^[A-Z]{2}$/.test(c) ? c : (MARKETS[k] || ''), lang: String(j.lang || '') };
      }
    } catch (e) {}
    var v = String(raw || '').toUpperCase();
    var k2 = normalizeMarketKey(v);
    return { key: k2, country: /^[A-Z]{2}$/.test(v) ? v : (MARKETS[k2] || ''), lang: '' };
  }
  var marketState = null;
  var syncingMarketEvent = false;
  function computeMarket(overrideKey, overrideLang) {
    var pk = pathKey();
    var saved = savedMarketInfo();
    var ov = normalizeMarketKey(overrideKey);
    var key = ov || pk || saved.key || normalizeMarketKey(cfg.storeCountry) || (MARKETS[cfg.defaultMarket] ? cfg.defaultMarket : 'hk');
    if (!MARKETS[key]) key = 'hk';
    var meta = MARKET_META[key] || MARKET_META.hk;
    var country = MARKETS[key] || saved.country || cfg.storeCountry || 'HK';
    var lang = String(overrideLang || saved.lang || (cfg.locale ? cfg.locale.split('-')[0] : '') || 'en').toLowerCase();
    var langLabel = lang === 'zh' ? '中文' : 'English';
    var caNonFoodOnly = key === 'ca' && cfg.caPhase1NonFoodOnly;
    window.SVMarket = window.SVMarket || {};
    window.SVMarket.caNonFoodOnly = caNonFoodOnly;
    window.SVMarket.currencies = STOREFRONT_CURRENCIES;
    window.SVMarket.active = meta.code;
    return {
      key: key,
      code: meta.code,
      slug: meta.slug,
      country: country,
      currency: meta.currency,
      currencySymbol: meta.currencySymbol,
      lang: lang,
      langLabel: langLabel,
      prefix: meta.prefix,
      caNonFoodOnly: caNonFoodOnly,
      source: ov ? 'manual' : (pk ? 'route' : (saved.key ? 'saved' : (cfg.storeCountry ? 'store' : 'market')))
    };
  }
  function syncMarketLinks(rootEl) {
    var scope = rootEl && rootEl.querySelectorAll ? rootEl : document;
    var m = SV.market.get();
    var pfx = m.prefix || '';
    var links = scope.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var rawHref = a.getAttribute('href') || '';
      if (!rawHref || rawHref.charAt(0) === '#' || /^(https?:|mailto:|tel:|javascript:)/i.test(rawHref)) continue;
      var stripped = rawHref.replace(/^\/[a-z]{2,3}-(hk|us|ca|gb|au|sg)(?=\/|$)/i, '') || '/';
      if (!/^\/(pages|collections|products|blogs|cart|search)(\/|\?|$|#)/i.test(stripped) && stripped !== '/') continue;
      var nextHref = pfx ? (stripped === '/' ? pfx + '/' : pfx + stripped) : stripped;
      if (nextHref !== rawHref) a.setAttribute('href', nextHref);
    }
  }
  SV.market = {
    list: function () { return Object.keys(MARKETS); },
    currencies: function () { return STOREFRONT_CURRENCIES.slice(); },
    get: function () {
      if (!marketState) marketState = computeMarket();
      return Object.assign({}, marketState);
    },
    set: function (codeOrSlug, lang) {
      var next = computeMarket(codeOrSlug, lang);
      store.set('sv_ship_to', JSON.stringify({ market: next.slug, country: next.country, lang: next.lang }));
      marketState = next;
      guard(syncMarketLinks)();
      if (!syncingMarketEvent) {
        syncingMarketEvent = true;
        emit('sv:market', SV.market.get());
        syncingMarketEvent = false;
      }
      return SV.market.get();
    },
    syncLinks: guard(syncMarketLinks),
    refresh: function () {
      var next = computeMarket();
      if (!marketState || next.key !== marketState.key || next.country !== marketState.country || next.caNonFoodOnly !== marketState.caNonFoodOnly) {
        marketState = next;
        guard(syncMarketLinks)();
        if (!syncingMarketEvent) {
          syncingMarketEvent = true;
          emit('sv:market', SV.market.get());
          syncingMarketEvent = false;
        }
      }
      return SV.market.get();
    }
  };
  window.addEventListener('storage', guard(function (e) { if (e.key === 'sv_ship_to') SV.market.refresh(); }));
  window.addEventListener('sv:market', guard(function (e) {
    if (syncingMarketEvent || !e || !e.detail) return;
    var extKey = normalizeMarketKey(e.detail.code || e.detail.market || e.detail.key);
    if (extKey && (!marketState || marketState.key !== extKey)) {
      syncingMarketEvent = true;
      marketState = computeMarket(extKey, e.detail.lang);
      store.set('sv_ship_to', JSON.stringify({ market: marketState.slug, country: marketState.country, lang: marketState.lang }));
      syncMarketLinks();
      syncingMarketEvent = false;
    }
  }));

  /* ---- season: read-only state + kill switch ?sv_season=off|on (persisted on this device) ---- */
  var GATE = 'sv_season_gate';
  guard(function () {
    var q = /[?&]sv_season=(on|off)\b/.exec(location.search);
    if (q) { if (q[1] === 'off') store.set(GATE, 'off'); else store.del(GATE); }
  })();
  var seasonState = { id: '', skin: '', on: false };
  SV.season = {
    gateOff: function () { return store.get(GATE) === 'off' || !cfg.seasonEnabled; },
    get: function () { return { id: seasonState.id, skin: seasonState.skin, on: !!seasonState.on && !SV.season.gateOff() }; },
    set: function (d) {
      d = d || {};
      seasonState = { id: String(d.id || ''), skin: String(d.skin || ''), on: !!d.on };
      emit('sv:season', SV.season.get());
    }
  };

  /* ---- api: SV.api.get('market', '/market/active', {market, country}) -> Promise<data|null> (never rejects) ---- */
  var cache = Object.create(null);
  var inflight = Object.create(null);
  var SWR_PREFIX = 'sv_api_swr_v1:';
  var apiStats = { networkFetches: 0, dedupeHits: 0, memoryHits: 0, swrFreshHits: 0, swrStaleHits: 0 };

  function readSwr(url) {
    try {
      var raw = window.sessionStorage.getItem(SWR_PREFIX + url);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return (parsed && typeof parsed.t === 'number' && parsed.d) ? parsed : null;
    } catch (e) { return null; }
  }
  function writeSwr(url, data) {
    try {
      window.sessionStorage.setItem(SWR_PREFIX + url, JSON.stringify({ t: Date.now(), d: data }));
    } catch (e) {}
  }

  function qs(params) {
    var out = [];
    Object.keys(params || {}).forEach(function (k) {
      if (params[k] !== undefined && params[k] !== null && params[k] !== '') out.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
    });
    return out.length ? '?' + out.join('&') : '';
  }

  function fetchNetwork(url, timeoutMs) {
    if (inflight[url]) {
      apiStats.dedupeHits += 1;
      return inflight[url];
    }
    apiStats.networkFetches += 1;
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, timeoutMs || cfg.timeout);
    var p = fetch(url, { method: 'GET', credentials: 'omit', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        clearTimeout(timer);
        delete inflight[url];
        if (d) {
          cache[url] = { t: Date.now(), d: d };
          writeSwr(url, d);
        }
        return d || null;
      })
      .catch(function () {
        clearTimeout(timer);
        delete inflight[url];
        return null;
      });
    inflight[url] = p;
    return p;
  }

  SV.api = {
    url: function (key, path, params) {
      var base = (cfg.endpoints[key] || '').replace(/\/+$/, '');
      if (!/^https:\/\//i.test(base)) return '';           /* https only; empty = feature off */
      return base + '/' + String(path || '').replace(/^\/+/, '') + qs(params);
    },
    get: function (key, path, params, opts) {
      opts = opts || {};
      var url = SV.api.url(key, path, params);
      if (!url || typeof fetch !== 'function') return Promise.resolve(null);
      var ttl = opts.ttl === undefined ? 60000 : opts.ttl;
      var swrWindow = opts.swrWindow === undefined ? Math.max(ttl * 5, 300000) : opts.swrWindow;
      var now = Date.now();
      var hit = cache[url];
      if (hit && now - hit.t < ttl) {
        apiStats.memoryHits += 1;
        return Promise.resolve(hit.d);
      }
      if (!opts.noSwr) {
        var swr = readSwr(url);
        if (swr) {
          var age = now - swr.t;
          if (age < ttl) {
            cache[url] = swr;
            apiStats.swrFreshHits += 1;
            return Promise.resolve(swr.d);
          }
          if (age < swrWindow) {
            cache[url] = swr;
            apiStats.swrStaleHits += 1;
            fetchNetwork(url, opts.timeout || cfg.timeout);
            return Promise.resolve(swr.d);
          }
        }
      }
      return fetchNetwork(url, opts.timeout || cfg.timeout);
    },
    post: function (key, path, body, opts) {
      opts = opts || {};
      var url = SV.api.url(key, path);
      if (!url || typeof fetch !== 'function') return Promise.resolve({ ok: false, degraded: true, error: 'endpoint_unconfigured' });
      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, opts.timeout || cfg.timeout);
      return fetch(url, {
        method: 'POST',
        credentials: 'omit',
        headers: { 'content-type': 'application/json; charset=utf-8' },
        body: JSON.stringify(body || {}),
        signal: ctl ? ctl.signal : undefined
      })
        .then(function (r) {
          clearTimeout(timer);
          return r.json().then(function (j) {
            return Object.assign({ httpStatus: r.status }, j || {});
          }).catch(function () {
            return { ok: r.ok, httpStatus: r.status };
          });
        })
        .catch(function (err) {
          clearTimeout(timer);
          return { ok: false, degraded: true, error: (err && err.name === 'AbortError') ? 'timeout_3000ms' : 'network_offline' };
        });
    },
    stats: function () {
      return Object.assign({}, apiStats);
    }
  };

  /* ---- slots: <div data-sv-slot="kind" data-sv-endpoint-key data-sv-path data-sv-query data-sv-follow-market> ----
     Core only fetches and announces. Rendering belongs to each template's own script:
     el.addEventListener('sv:data', e => e.detail = {kind, key, path, data}). */
  function slotParams(el) {
    var p = {}, q = (el.getAttribute('data-sv-query') || '').split(',');
    var m = SV.market.get();
    q.forEach(function (t) {
      t = t.trim(); if (!t) return;
      if (t === 'market') p.market = m.key;
      else if (t === 'country') p.country = m.country;
      else if (t === 'locale') p.locale = cfg.locale;
      else if (t.indexOf('=') > 0) { var kv = t.split('='); p[kv[0].trim()] = kv.slice(1).join('=').trim(); }
    });
    return p;
  }
  function hydrate(el) {
    var key = el.getAttribute('data-sv-endpoint-key'), path = el.getAttribute('data-sv-path');
    if (!key || !path || !SV.api.url(key, path)) { el.setAttribute('data-sv-state', 'idle'); return; }  /* no endpoint = feature off */
    el.setAttribute('data-sv-state', 'loading');
    SV.api.get(key, path, slotParams(el)).then(function (data) {
      el.setAttribute('data-sv-state', data ? 'ready' : 'error');
      if (data) {
        try { el.dispatchEvent(new CustomEvent('sv:data', { bubbles: true, detail: { kind: el.getAttribute('data-sv-slot'), key: key, path: path, data: data } })); } catch (e) {}
      }
    });
  }
  SV.slots = { refresh: guard(hydrate) };
  SV.ready(function () {
    SV.market.get();
    SV.market.syncLinks();
    var els = document.querySelectorAll('[data-sv-slot]');
    Array.prototype.forEach.call(els, guard(hydrate));
    window.addEventListener('sv:market', guard(function () {
      Array.prototype.forEach.call(document.querySelectorAll('[data-sv-slot][data-sv-follow-market="true"]'), guard(hydrate));
    }));
  });
})();
