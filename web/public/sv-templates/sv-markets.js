/* SV Market Registry (cold, loaded by header). Six-market architecture:
   primary live (US/CA/GB) are handled by the existing eco-store switcher;
   extended (AU/SG/HK) show a status card and never reprice or fall back to HKD. */
(function (w, d) {
  'use strict';
  if (w.__svMarkets) return;
  var REGISTRY = [
    { code: 'us', value: 'en-us', country: 'US', currency: 'USD', symbol: '$', tier: 'primary', name: 'United States', note: 'Default market. Live quotes in USD, tax-included DDP.' },
    { code: 'ca', value: 'en-ca', country: 'CA', currency: 'CAD', symbol: 'CA$', tier: 'primary', name: 'Canada', note: 'Live quotes in CAD. Month-1 non-food objects and 7-Day light custom only.' },
    { code: 'gb', value: 'en-gb', country: 'GB', currency: 'GBP', symbol: '£', tier: 'primary', name: 'United Kingdom', note: 'Live quotes in GBP, VAT prepaid.' },
    { code: 'au', value: 'au', country: 'AU', currency: 'AUD', symbol: 'A$', tier: 'extended', name: 'Australia', note: 'Sea and air lanes are registered. Prices are quoted in AUD at checkout when this market opens.' },
    { code: 'sg', value: 'sg', country: 'SG', currency: 'SGD', symbol: 'S$', tier: 'extended', name: 'Singapore', note: 'Sea and air lanes are registered. Prices are quoted in SGD at checkout when this market opens.' },
    { code: 'hk', value: 'hk', country: 'HK', currency: 'HKD', symbol: 'HK$', tier: 'platform', name: 'Hong Kong', note: 'Shopline platform default market. Space Vanta storefront pricing never falls back to it; the default storefront market is US.' }
  ];
  var byValue = {};
  REGISTRY.forEach(function (m) { byValue[m.value] = m; });
  var panel = null;

  function closePanel() { if (panel && panel.parentNode) panel.parentNode.removeChild(panel); panel = null; }

  function openPanel(m, anchor) {
    closePanel();
    panel = d.createElement('div');
    panel.className = 'sv-market-panel';
    panel.setAttribute('role', 'status');
    panel.setAttribute('data-sv-market-panel', m.code);
    var h = d.createElement('strong'); h.textContent = m.name + ' · ' + m.currency;
    var p = d.createElement('p'); p.textContent = m.note;
    var b = d.createElement('button'); b.type = 'button'; b.textContent = 'Close';
    b.addEventListener('click', closePanel);
    panel.appendChild(h); panel.appendChild(p); panel.appendChild(b);
    (anchor && anchor.closest('header') || d.body).appendChild(panel);
  }

  function currentPrimaryValue() {
    var p = (w.location && w.location.pathname) || '';
    var m = /^\/(en-us|en-gb|en-ca)(?=\/|$)/i.exec(p);
    return m ? m[1].toLowerCase() : 'en-us';
  }

  function bind() {
    var sel = d.querySelector('[data-sv-market-select]');
    if (!sel || sel.__svMkBound) return;
    sel.__svMkBound = true;
    var last = sel.value && byValue[sel.value] && byValue[sel.value].tier === 'primary' ? sel.value : currentPrimaryValue();
    sel.addEventListener('change', function (e) {
      var m = byValue[sel.value];
      if (m && m.tier !== 'primary') {
        e.stopImmediatePropagation();
        sel.value = last;
        openPanel(m, sel);
        return;
      }
      closePanel();
      if (m) last = sel.value;
    }, true);
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });
  }

  w.__svMarkets = { registry: REGISTRY, get: function (v) { return byValue[String(v || '').toLowerCase()] || null; }, bind: bind };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bind); else bind();
})(window, document);
