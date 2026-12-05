(function (global) {
  'use strict';
  var SYM = { US: '$', UK: '£', CA: 'C$' };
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
    var p = String((global.location && global.location.pathname) || '').toLowerCase();
    if (p.indexOf('/en-gb') === 0) return 'UK';
    if (p.indexOf('/en-ca') === 0) return 'CA';
    return 'US';
  }
  function formatPrices(mkt) {
    var sym = SYM[normalizeMarket(mkt)] || '$';
    var els = document.querySelectorAll('[data-sv-sys-price]');
    for (var i = 0; i < els.length; i++) {
      var cents = parseInt(els[i].getAttribute('data-sv-price-cents') || '0', 10);
      if (isFinite(cents) && cents > 0) {
        els[i].textContent = sym + (cents / 100).toFixed(2);
      }
    }
  }
  if (typeof document !== 'undefined') {
    formatPrices(detectMarket());
    global.addEventListener('sv:shell:market-change', function (e) {
      if (e && e.detail && e.detail.market) formatPrices(e.detail.market);
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
