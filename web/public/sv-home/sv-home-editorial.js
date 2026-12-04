/* Space Vanta — POOL-05 Homepage Editorial Runtime (L5@v01)
 * Lightweight (<4KB), zero external CDN, INP <= 200ms.
 * - Tri-locale URL awareness (/en-us/, /en-gb/, /en-ca/ + CA Month-1 Pool 4+5 highlight)
 * - Instant pure-frontend 3-Scene switcher in home-fusion
 * - Read-only shipping-intelligence Worker probe (3000ms hard abort; silent hidden if unavailable)
 * - Respects ?sv_season=off (E2 only, E0 locked)
 */
(function (global) {
  'use strict';

  function detectMarket() {
    var path = ((global.location && global.location.pathname) || '').toLowerCase();
    var qs = new URLSearchParams((global.location && global.location.search) || '');
    var qm = (qs.get('market') || '').toLowerCase();
    if (qm === 'ca' || /^\/en-ca(\/|$)/.test(path)) return { code: 'CA', prefix: '/en-ca' };
    if (qm === 'uk' || qm === 'gb' || /^\/en-gb(\/|$)/.test(path)) return { code: 'UK', prefix: '/en-gb' };
    return { code: 'US', prefix: /^\/en-us(\/|$)/.test(path) ? '/en-us' : '' };
  }

  function applySeasonKillSwitch() {
    var qs = new URLSearchParams((global.location && global.location.search) || '');
    if (qs.get('sv_season') === 'off') {
      document.documentElement.setAttribute('data-sv-season', 'off');
    }
    if (qs.get('sv_motion') === 'off') {
      document.documentElement.setAttribute('data-sv-motion', 'off');
    }
  }

  function initFusionSwitchers() {
    var sections = document.querySelectorAll('[data-sv-home-fusion]');
    sections.forEach(function (sec) {
      if (sec.getAttribute('data-sv-bound') === 'true') return;
      sec.setAttribute('data-sv-bound', 'true');
      var tabs = Array.prototype.slice.call(sec.querySelectorAll('[data-sv-fusion-tab]'));
      var panels = Array.prototype.slice.call(sec.querySelectorAll('[data-sv-fusion-panel]'));
      if (!tabs.length || !panels.length) return;

      function activate(id) {
        tabs.forEach(function (t) {
          var on = t.getAttribute('data-sv-fusion-tab') === id;
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          t.tabIndex = on ? 0 : -1;
        });
        panels.forEach(function (p) {
          var on = p.getAttribute('data-sv-fusion-panel') === id;
          p.hidden = !on;
        });
      }

      tabs.forEach(function (t, idx) {
        t.addEventListener('click', function () {
          activate(t.getAttribute('data-sv-fusion-tab'));
        });
        t.addEventListener('keydown', function (ev) {
          if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
            ev.preventDefault();
            var next = tabs[(idx + (ev.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
            next.focus();
            activate(next.getAttribute('data-sv-fusion-tab'));
          }
        });
      });
    });
  }

  function initTriLocaleAndCA(market) {
    if (market.code === 'CA') {
      document.querySelectorAll('[data-sv-home-ca-note]').forEach(function (el) {
        el.hidden = false;
      });
    }
    if (market.code === 'UK') {
      document.querySelectorAll('[data-sv-uk-copy]').forEach(function (el) {
        var ukText = el.getAttribute('data-sv-uk-copy');
        if (ukText) el.textContent = ukText;
      });
    }
    if (market.prefix) {
      document.querySelectorAll('[data-sv-market-route]').forEach(function (a) {
        var base = a.getAttribute('data-sv-market-route') || '';
        if (base && base.charAt(0) === '/' && base.indexOf(market.prefix + '/') !== 0) {
          a.setAttribute('href', market.prefix + base);
        }
      });
    }
  }

  function probeShippingIntelligence(market) {
    var slot = document.querySelector('[data-sv-home-ddp-live]');
    if (!slot) return;
    var dna = document.querySelector('[data-sv-dna]');
    var endpoint = dna ? (dna.getAttribute('data-endpoint-shipping') || '').trim() : '';
    if (!endpoint || !/^https?:\/\//.test(endpoint)) {
      slot.hidden = true;
      return;
    }
    var url = endpoint.replace(/\/+$/, '') + '/quote?market=' + encodeURIComponent(market.code);
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 3000) : null;
    fetch(url, { method: 'GET', credentials: 'omit', signal: ctl ? ctl.signal : undefined })
      .then(function (res) {
        if (timer) clearTimeout(timer);
        if (!res.ok) throw new Error('status_' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!data || typeof data !== 'object') return;
        var eta = data.eta_label || data.etaLabel || '';
        var thr = data.free_shipping_label || data.freeShippingLabel || '';
        if (!eta && !thr) {
          slot.hidden = true;
          return;
        }
        var parts = [];
        if (thr) parts.push(String(thr));
        if (eta) parts.push(String(eta));
        slot.textContent = parts.join(' · ');
        slot.hidden = false;
      })
      .catch(function () {
        if (timer) clearTimeout(timer);
        slot.hidden = true;
      });
  }

  function boot() {
    applySeasonKillSwitch();
    var market = detectMarket();
    initFusionSwitchers();
    initTriLocaleAndCA(market);
    probeShippingIntelligence(market);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot);
    } else {
      boot();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
