/**
 * SpaceVanta Mechanism Rules Hub Runtime (web/public/sv-mechanism-hub/sv-mechanism-hub.js)
 * L5@v01 · Pure DOM + textContent (zero HTML-string concatenation).
 * - Sticky 3-anchor navigation (#bundle-rules / #consolidation-rules / #mto-rules) with 301 hash activation.
 * - Read-only L-A LINKED consumers for shipping-intelligence & mto-status (3000ms timeout; missing field -> [hidden]).
 * - Respects ?sv_motion=off & prefers-reduced-motion: reduce (0ms instant anchor jump).
 */
(function (global) {
  'use strict';

  var PILLAR_IDS = ['bundle-rules', 'consolidation-rules', 'mto-rules'];
  var TIMEOUT_MS = 3000;

  function getQueryParams() {
    try {
      return new URLSearchParams((global.location && global.location.search) || '');
    } catch (_) {
      return new URLSearchParams('');
    }
  }

  function isMotionOff() {
    var qs = getQueryParams();
    if (qs.get('sv_motion') === 'off') return true;
    if (document.documentElement.getAttribute('data-sv-motion') === 'off') return true;
    if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    return false;
  }

  function getMarketInfo() {
    var path = String((global.location && global.location.pathname) || '/');
    var match = /^\/([a-z]{2}-[a-z]{2})(?=\/|$)/i.exec(path);
    var prefix = match ? '/' + match[1].toLowerCase() : '';
    var code = match ? match[1].toLowerCase().split('-')[1] : 'us';
    var qs = getQueryParams();
    var forced = qs.get('sv_test_market');
    if (forced) {
      code = String(forced).trim().toLowerCase();
      if (code === 'uk') code = 'gb';
      if (code === 'ca') prefix = '/en-ca';
      else if (code === 'gb') prefix = '/en-gb';
      else if (code === 'us') prefix = '/en-us';
    }
    return { code: code, prefix: prefix };
  }

  function applyMarketLinks(market) {
    if (!market.prefix) return;
    var links = document.querySelectorAll('[data-sv-market-href]');
    for (var i = 0; i < links.length; i++) {
      var raw = links[i].getAttribute('data-sv-market-href') || '';
      if (raw.charAt(0) === '/' && !/^\/[a-z]{2}-[a-z]{2}\//i.test(raw)) {
        links[i].setAttribute('href', market.prefix + raw);
      }
    }
  }

  function setActivePillar(targetId) {
    var activeId = PILLAR_IDS.indexOf(targetId) >= 0 ? targetId : PILLAR_IDS[0];
    var pills = document.querySelectorAll('[data-sv-mh-pill]');
    for (var i = 0; i < pills.length; i++) {
      var pid = pills[i].getAttribute('data-sv-mh-pill');
      pills[i].setAttribute('aria-current', pid === activeId ? 'true' : 'false');
    }
    var pillars = document.querySelectorAll('[data-sv-mh-pillar]');
    for (var j = 0; j < pillars.length; j++) {
      var secId = pillars[j].getAttribute('data-sv-mh-pillar');
      if (secId === activeId) pillars[j].classList.add('is-active');
      else pillars[j].classList.remove('is-active');
    }
  }

  function jumpToPillar(targetId, updateHash) {
    if (PILLAR_IDS.indexOf(targetId) < 0) return;
    setActivePillar(targetId);
    var el = document.getElementById(targetId);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: isMotionOff() ? 'auto' : 'smooth', block: 'start' });
    }
    if (updateHash && global.history && typeof global.history.replaceState === 'function') {
      try {
        global.history.replaceState(null, '', '#' + targetId);
      } catch (_) {}
    }
  }

  function initAnchors() {
    if (isMotionOff()) {
      document.documentElement.setAttribute('data-sv-motion', 'off');
    }

    var nav = document.querySelector('[data-sv-mh-nav]');
    if (nav) {
      nav.addEventListener('click', function (ev) {
        var link = ev.target && ev.target.closest ? ev.target.closest('[data-sv-mh-pill]') : null;
        if (!link) return;
        var pid = link.getAttribute('data-sv-mh-pill');
        if (pid) {
          ev.preventDefault();
          jumpToPillar(pid, true);
        }
      });
    }

    function syncFromHash() {
      var h = String((global.location && global.location.hash) || '').replace(/^#/, '');
      if (PILLAR_IDS.indexOf(h) >= 0) {
        jumpToPillar(h, false);
      } else {
        setActivePillar(PILLAR_IDS[0]);
      }
    }

    syncFromHash();
    global.addEventListener('hashchange', syncFromHash);
  }

  function fetchJsonWithTimeout(url) {
    if (!url) return Promise.resolve(null);
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT_MS);
    return fetch(url, { method: 'GET', credentials: 'omit', signal: ctl ? ctl.signal : undefined })
      .then(function (res) {
        if (!res.ok) return null;
        return res.json();
      })
      .catch(function () { return null; })
      .finally(function () { clearTimeout(timer); });
  }

  function hydrateWorkers(market) {
    var qs = getQueryParams();
    var strip = document.querySelector('[data-sv-mh-shipping-strip]');
    var stripText = document.querySelector('[data-sv-mh-shipping-text]');
    var holdNote = document.querySelector('[data-sv-mh-hold-note]');

    if (qs.get('sv_missing_worker') === '1') {
      if (strip) strip.setAttribute('hidden', '');
      if (holdNote) {
        holdNote.textContent = 'Approved quotes carry a market-specific quote hold window confirmed upon engineering review.';
      }
      return;
    }

    var dna = document.querySelector('[data-sv-dna]');
    var ds = (dna && dna.dataset) || {};
    var shipBase = String(ds.endpointShipping || '').replace(/\/+$/, '');
    var mtoBase = String(ds.endpointMto || '').replace(/\/+$/, '');

    // 1) shipping-intelligence (hide entire strip if threshold/label missing)
    if (strip && stripText) {
      var svApi = global.SpaceVanta && global.SpaceVanta.api;
      var shipReq = (svApi && typeof svApi.get === 'function')
        ? svApi.get('shipping', '/markets', { market: market.code }, { timeoutMs: TIMEOUT_MS }).catch(function () { return null; })
        : (shipBase ? fetchJsonWithTimeout(shipBase + '/markets?market=' + encodeURIComponent(market.code)) : Promise.resolve(null));

      Promise.resolve(shipReq).then(function (data) {
        var row = null;
        if (data && Array.isArray(data.markets)) {
          for (var i = 0; i < data.markets.length; i++) {
            var m = data.markets[i];
            if (m && String(m.code || m.market || '').toLowerCase() === market.code) {
              row = m;
              break;
            }
          }
        } else if (data && (data.free_shipping_label || data.free_shipping_threshold)) {
          row = data;
        }
        var label = row && (row.free_shipping_label || row.threshold_display);
        if (label && String(label).trim() && String(label).indexOf('{{') < 0) {
          stripText.textContent = 'Active market (' + market.code.toUpperCase() + ') pre-discount DDP free-shipping rule: ' + String(label).trim();
          strip.removeAttribute('hidden');
        } else {
          strip.setAttribute('hidden', '');
        }
      });
    }

    // 2) mto-status hold_hours (gracefully stays qualitative if missing)
    if (holdNote) {
      var mtoReq = mtoBase
        ? fetchJsonWithTimeout(mtoBase + '/config?market=' + encodeURIComponent(market.code))
        : Promise.resolve(null);
      Promise.resolve(mtoReq).then(function (data) {
        var hrs = data && (data.hold_hours || (data.market && data.market.hold_hours));
        var num = Number(hrs);
        if (Number.isFinite(num) && num > 0) {
          holdNote.textContent = 'Active market (' + market.code.toUpperCase() + ') quote hold window: ' + num + ' hours from engineering quotation.';
        }
      });
    }
  }

  function boot() {
    var market = getMarketInfo();
    applyMarketLinks(market);
    initAnchors();
    hydrateWorkers(market);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
