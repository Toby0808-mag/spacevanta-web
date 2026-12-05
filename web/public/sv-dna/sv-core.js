/* Space Vanta · core v0.1.0 — window.SpaceVanta
   Stability rules (project doc 08): never throws, never redirects/reloads, never blocks first paint,
   every request has a 3s timeout and fails silently to "regular store".
   Config comes from <div data-sv-dna ...> rendered by components/sv-dna.html (Theme settings). */
(function () {
  'use strict';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test((window.location && window.location.pathname) || '')) return;
  var SV = (window.SpaceVanta = window.SpaceVanta || {});
  if (SV.core) return;
  SV.core = '0.2.0';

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
    apiBase: ds.apiBase || '',
    endpoints: {
      market: ds.endpointMarket || ds.endpointFestival || '',
      festival: ds.endpointFestival || ds.endpointMarket || '',
      shipping: ds.endpointShipping || '',
      bundle: ds.endpointBundle || '',
      mto: ds.endpointMto || ds.endpointMtoStatus || '',
      mto_status: ds.endpointMtoStatus || ds.endpointMto || '',
      promotion: ds.endpointPromotion || '',
      catalog: ds.endpointCatalog || '',
      mto_model: ds.endpointMtoModel || ''
    },
    workerRegistryUrl: ds.workerRegistryUrl || '',
    allowedWorkerOrigins: ds.allowedWorkerOrigins || '',
    modelsBase: ds.modelsBase || 'https://assets.spacevanta.com/',
    manifestUrl: ds.manifestUrl || '',
    fxProfileBase: ds.fxProfileBase || '',
    defaultMarket: (ds.defaultMarket || 'us').toLowerCase(),
    storeCountry: (ds.country || '').toUpperCase(),
    locale: ds.locale || '',
    pageType: ds.pageType || '',
    seasonEnabled: ds.seasonEnabled !== 'false' && (ds.seasonOverride || 'auto').toLowerCase() !== 'off',
    seasonOverride: (ds.seasonOverride || 'auto').toLowerCase(),
    timeout: 3000
  };

  /* ---- market: path key (/en-us/, /en-gb/, /en-ca/) + delivery country ---- */
  var MARKETS = { us: 'US', gb: 'GB', ca: 'CA', au: 'AU', sg: 'SG', hk: 'HK' };
  function pathKey() {
    var m = /^\/[a-z]{2,3}-(us|gb|ca|au|sg|hk)(?=\/|$)/i.exec(location.pathname);
    return m ? m[1].toLowerCase() : '';
  }
  function savedCountry() {
    var raw = store.get('sv_ship_to');
    if (!raw) return '';
    var v = raw;
    try { var j = JSON.parse(raw); v = (j && (j.country || j.code || j.iso)) || j; } catch (e) {}
    v = String(v || '').toUpperCase();
    return /^[A-Z]{2}$/.test(v) ? v : '';
  }
  var marketState = null;
  function computeMarket() {
    var key = pathKey() || (MARKETS[cfg.defaultMarket] ? cfg.defaultMarket : 'us');
    var saved = savedCountry();
    var country = saved || cfg.storeCountry || MARKETS[key];
    return { key: key, country: country, source: saved ? 'saved' : (cfg.storeCountry ? 'store' : 'market') };
  }
  SV.market = {
    list: function () { return Object.keys(MARKETS); },
    get: function () { if (!marketState) marketState = computeMarket(); return { key: marketState.key, country: marketState.country, source: marketState.source }; },
    refresh: function () {
      var next = computeMarket();
      if (!marketState || next.key !== marketState.key || next.country !== marketState.country) { marketState = next; emit('sv:market', SV.market.get()); }
      return SV.market.get();
    }
  };
  window.addEventListener('storage', guard(function (e) { if (e.key === 'sv_ship_to') SV.market.refresh(); }));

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
  var cache = {};
  function qs(params) {
    var out = [];
    Object.keys(params || {}).forEach(function (k) {
      if (params[k] !== undefined && params[k] !== null && params[k] !== '') out.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
    });
    return out.length ? '?' + out.join('&') : '';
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
      var ttl = opts.ttl === undefined ? 60000 : opts.ttl, hit = cache[url];
      if (hit && Date.now() - hit.t < ttl) return Promise.resolve(hit.d);
      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, opts.timeout || cfg.timeout);
      return fetch(url, { method: 'GET', credentials: 'omit', signal: ctl ? ctl.signal : undefined })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) { clearTimeout(timer); if (d) cache[url] = { t: Date.now(), d: d }; return d || null; })
        .catch(function () { clearTimeout(timer); return null; });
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
    var els = document.querySelectorAll('[data-sv-slot]');
    Array.prototype.forEach.call(els, guard(hydrate));
    window.addEventListener('sv:market', guard(function () {
      Array.prototype.forEach.call(document.querySelectorAll('[data-sv-slot][data-sv-follow-market="true"]'), guard(hydrate));
    }));
  });
})();
