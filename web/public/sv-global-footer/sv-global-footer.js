/* Space Vanta — POOL-01 Global Footer Runtime (L5@v01)
 * - Synchronizes trilocale US / UK / CA copy (Real People copy + currency note + market select)
 * - ZERO HK$ exposure, ZERO IP forced redirect, bi-directional sync via sv:shell:market-change
 * - Lightweight Quiet Updates dispatch list handler with accessible live status
 */
(function (global) {
  'use strict';

  var FOOTER_MARKETS = {
    US: {
      code: 'US',
      routePrefix: '/en-us/',
      slug: 'en-us',
      currencyLabel: 'US · US$',
      realPeopleTitle: 'Real People, Real Help.',
      realPeopleBody: 'Every box is checked, English-labeled, and packed by our own team before dispatch. Questions on allergens, custom engraving, or delivery? Email or WhatsApp us directly (Mon–Sat, replies within 12 hours).',
      currencyNote: 'Priced & billed in USD · Duties & taxes included · Zero doorstep customs fees.'
    },
    UK: {
      code: 'UK',
      routePrefix: '/en-gb/',
      slug: 'en-gb',
      currencyLabel: 'UK · £',
      realPeopleTitle: 'Real People, Real Help.',
      realPeopleBody: 'Every box is checked, English-labelled, and packed by our own team before dispatch. Questions on allergens, custom engraving, or delivery? Email or WhatsApp us directly (Mon–Sat, replies within 12 hours).',
      currencyNote: 'Priced & billed in GBP · VAT & duties included (0% duty under £135).'
    },
    CA: {
      code: 'CA',
      routePrefix: '/en-ca/',
      slug: 'en-ca',
      currencyLabel: 'CA · C$',
      realPeopleTitle: 'Real People, Real Help.',
      realPeopleBody: 'Every box is checked, labeled, and packed by our own team before dispatch. Questions on custom engraving or delivery? Email or WhatsApp us directly (Mon–Sat, replies within 12 hours).',
      currencyNote: 'Priced & billed in CAD · All duties & GST included.'
    }
  };

  function normalizeMarket(raw) {
    var s = String(raw || '').toLowerCase().trim();
    if (s === 'uk' || s === 'gb' || s === 'en-gb' || s.indexOf('/en-gb') === 0) return 'UK';
    if (s === 'ca' || s === 'en-ca' || s.indexOf('/en-ca') === 0) return 'CA';
    return 'US';
  }

  function detectInitialMarket() {
    if (global.SVGlobalHeader && typeof global.SVGlobalHeader.getMarket === 'function') {
      return normalizeMarket(global.SVGlobalHeader.getMarket());
    }
    var docAttr = document.documentElement.getAttribute('data-sv-market');
    if (docAttr) return normalizeMarket(docAttr);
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

  function buildMarketUrl(marketCode) {
    var m = FOOTER_MARKETS[marketCode] || FOOTER_MARKETS.US;
    var loc = global.location;
    if (!loc) return m.routePrefix;
    var path = String(loc.pathname || '/');
    var stripped = path.replace(/^\/en-(?:us|gb|ca)(?=\/|$)/i, '');
    if (!stripped || stripped === '/') return m.routePrefix;
    if (stripped.charAt(0) !== '/') stripped = '/' + stripped;
    return '/' + m.slug + stripped + (loc.search || '') + (loc.hash || '');
  }

  function initFooter(footerEl) {
    if (!footerEl || footerEl.getAttribute('data-sv-ftr-init') === '1') return;
    footerEl.setAttribute('data-sv-ftr-init', '1');

    var activeMarket = detectInitialMarket();
    var rpTitleEl = footerEl.querySelector('[data-sv-ftr-rp-title]');
    var rpBodyEl = footerEl.querySelector('[data-sv-ftr-rp-body]');
    var currencyNoteEl = footerEl.querySelector('[data-sv-footer-currency-note]');
    var marketSelect = footerEl.querySelector('[data-sv-footer-market-select]');
    var quietForm = footerEl.querySelector('[data-sv-ftr-quiet-form]');
    var quietInput = footerEl.querySelector('[data-sv-ftr-quiet-input]');
    var quietMsg = footerEl.querySelector('[data-sv-ftr-quiet-msg]');

    function applyMarket(code, emitEvent) {
      activeMarket = normalizeMarket(code);
      var m = FOOTER_MARKETS[activeMarket] || FOOTER_MARKETS.US;
      if (rpTitleEl) rpTitleEl.textContent = m.realPeopleTitle;
      if (rpBodyEl) rpBodyEl.textContent = m.realPeopleBody;
      if (currencyNoteEl) currencyNoteEl.textContent = m.currencyNote;
      if (marketSelect && marketSelect.value !== activeMarket) {
        marketSelect.value = activeMarket;
      }
      footerEl.setAttribute('data-sv-market', activeMarket);
      document.documentElement.setAttribute('data-sv-market', activeMarket);

      if (emitEvent) {
        try {
          global.dispatchEvent(new CustomEvent('sv:shell:market-change', {
            detail: { market: activeMarket, routePrefix: m.routePrefix, currencyLabel: m.currencyLabel }
          }));
        } catch (_e) {}
      }
    }

    if (marketSelect) {
      marketSelect.addEventListener('change', function (e) {
        var next = normalizeMarket(e.target.value);
        applyMarket(next, true);
        var shouldNav = global.location && /^https?:$/.test(global.location.protocol)
          && !/^(127\.0\.0\.1|localhost)$/.test(global.location.hostname)
          && !/[?&]sv_mock=1\b/.test(global.location.search || '');
        if (shouldNav) {
          global.location.href = buildMarketUrl(next);
        }
      });
    }

    global.addEventListener('sv:shell:market-change', function (e) {
      var next = e && e.detail && e.detail.market ? normalizeMarket(e.detail.market) : '';
      if (next && next !== activeMarket) {
        applyMarket(next, false);
      }
    });

    if (quietForm && quietInput && quietMsg) {
      quietForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var val = String(quietInput.value || '').trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          quietMsg.setAttribute('data-state', 'error');
          quietMsg.textContent = 'Please enter a valid email address.';
          quietMsg.hidden = false;
          quietInput.focus();
          return;
        }
        quietMsg.setAttribute('data-state', 'ok');
        quietMsg.textContent = 'Noted — we will only write for micro-lot roasts, new routines, and lab updates.';
        quietMsg.hidden = false;
        quietInput.value = '';
      });
    }

    global.SVGlobalFooter = {
      version: '1.0.0-pool01',
      getMarket: function () { return activeMarket; },
      setMarket: function (code) { applyMarket(code, true); }
    };

    applyMarket(activeMarket, false);
  }

  function boot() {
    var ftr = document.getElementById('sv-global-footer');
    if (ftr) initFooter(ftr);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot);
    } else {
      boot();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
