/**
 * SpaceVanta DDP Shipping & Hassle-Free Guarantee Controller (web/public/sv-ddp-guarantee/sv-ddp-guarantee.js · L5@v01)
 * - 0 WebGL, 0 GLB, 0 HTML-string concatenation, 0 hardcoded monetary rates
 * - Auto-anchors US / UK / CA market tab from URL route; allows manual tab inspection
 * - Read-only consumer of workers/shipping-intelligence (3s timeout -> silent [hidden] on missing fields)
 */
(function (global) {
  'use strict';

  var MARKET_PROFILES = {
    us: {
      title: 'United States · DDP Duties-Prepaid Rules',
      badge: 'USD ($) Local Settlement',
      customs: '100% Delivered Duty Paid (DDP) prepaid before dispatch. Standard ocean-consolidated parcels and optional Air Co-Pay express upgrades both clear customs with zero door fees. Any carrier fee billed in error is 100% reimbursed within 24 hours.',
      scope: 'US 21 CFR 101 English nutrition & allergen over-labeling applied at Dongguan hub; Routine Saving (5% / 8% / 10%) qualifies for free-shipping thresholds based on pre-discount subtotal.'
    },
    gb: {
      title: 'United Kingdom · DDP & Duty-Threshold Rules',
      badge: 'GBP (£) Local Settlement',
      customs: '100% Delivered Duty Paid (DDP). Bundle box structures are calibrated within the UK statutory duty-free parcel threshold and zero-rated food VAT framework where applicable — zero surprise courier bills at delivery.',
      scope: 'UK FSA allergen-bold English compliance over-labeling applied at Dongguan hub; Routine Saving (5% / 8% / 10%) qualifies for free-shipping thresholds based on pre-discount subtotal.'
    },
    ca: {
      title: 'Canada · Phase-1 Non-Food DDP & Bilingual Rules',
      badge: 'CAD (C$) Local Settlement',
      customs: '100% Delivered Duty Paid (DDP) to Canada with brokerage and import duties prepaid before dispatch — zero COD customs bills at delivery.',
      scope: 'Canada Phase-1 currently opens Pool 4 compact vessels and Pool 5 48h light-custom pieces with CFIA-compliant bilingual English/French over-labeling; edible pools are held pending Phase-2 registration.'
    }
  };

  function parseQuery() {
    var out = {};
    try {
      var sp = new URLSearchParams((global.location && global.location.search) || '');
      sp.forEach(function (v, k) { out[k] = v; });
    } catch (_e) {}
    return out;
  }

  function resolveMarket() {
    var path = String((global.location && global.location.pathname) || '/').toLowerCase();
    var m = /^\/([a-z]{2})-([a-z]{2})(?=\/|$)/.exec(path);
    var code = (m && MARKET_PROFILES[m[2]]) ? m[2] : 'us';
    return { code: code, prefix: m ? '/' + m[1] + '-' + m[2] : '' };
  }

  function buildUrl(prefix, route) {
    if (!route) return prefix || '/';
    if (/^https?:\/\//i.test(route)) return route;
    var clean = route.charAt(0) === '/' ? route : '/' + route;
    if (prefix && clean.indexOf(prefix + '/') !== 0) return prefix + clean;
    return clean;
  }

  function bootDdpPage() {
    var root = document.querySelector('[data-sv-module="sv_ddp_guarantee_v01"]');
    if (!root || root.getAttribute('data-sv-dg-ready') === 'true') return;
    root.setAttribute('data-sv-dg-ready', 'true');

    var qs = parseQuery();
    var mkt = resolveMarket();
    var missingWorker = qs.sv_missing_worker === '1';

    if (qs.sv_motion === 'off') {
      document.documentElement.setAttribute('data-sv-motion', 'off');
    }

    // Wire market-prefixed cross-links
    var legalLink = root.querySelector('[data-sv-dg-legal-link]');
    if (legalLink) legalLink.setAttribute('href', buildUrl(mkt.prefix, root.getAttribute('data-sv-legal-route') || '/pages/policies-business-information-legal-documents'));
    var mtoLink = root.querySelector('[data-sv-dg-mto-link]');
    if (mtoLink) mtoLink.setAttribute('href', buildUrl(mkt.prefix, root.getAttribute('data-sv-mto-route') || '/pages/mto'));
    var guarSec = document.querySelector('[data-sv-module="sv_hasslefree_guarantee_v01"]');
    var contactLink = guarSec ? guarSec.querySelector('[data-sv-dg-contact-link]') : null;
    if (contactLink) contactLink.setAttribute('href', buildUrl(mkt.prefix, guarSec.getAttribute('data-sv-contact-route') || '/pages/contact'));

    var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-sv-ddp-tab]'));
    var titleEl = root.querySelector('[data-sv-ddp-market-title]');
    var badgeEl = root.querySelector('[data-sv-ddp-market-badge]');
    var customsEl = root.querySelector('[data-sv-ddp-customs]');
    var scopeEl = root.querySelector('[data-sv-ddp-scope]');
    var liveRates = Object.create(null);

    function setDynRow(key, value) {
      var row = root.querySelector('[data-sv-ddp-dyn-row="' + key + '"]');
      var val = root.querySelector('[data-sv-ddp-dyn-val="' + key + '"]');
      if (!row || !val) return;
      if (!missingWorker && value) {
        val.textContent = String(value);
        row.hidden = false;
      } else {
        val.textContent = '';
        row.hidden = true;
      }
    }

    function renderTab(code) {
      var prof = MARKET_PROFILES[code] || MARKET_PROFILES.us;
      tabs.forEach(function (t) {
        t.setAttribute('aria-selected', t.getAttribute('data-sv-ddp-tab') === code ? 'true' : 'false');
      });
      if (titleEl) titleEl.textContent = prof.title;
      if (badgeEl) badgeEl.textContent = prof.badge;
      if (customsEl) customsEl.textContent = prof.customs;
      if (scopeEl) scopeEl.textContent = prof.scope;

      var rec = liveRates[code] || null;
      setDynRow('threshold', rec && rec.free_shipping_label);
      setDynRow('air_copay', rec && rec.air_copay_label);
      setDynRow('eta', rec && rec.eta_label);
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        renderTab(tab.getAttribute('data-sv-ddp-tab') || 'us');
      });
    });

    // Read-only shipping-intelligence hydration (3s timeout; silent fold on error or missing field)
    var svApi = global.SpaceVanta && global.SpaceVanta.api;
    if (!missingWorker && svApi && typeof svApi.get === 'function') {
      Promise.resolve(svApi.get('shipping', '/markets')).then(function (data) {
        if (data && data.markets && typeof data.markets === 'object') {
          Object.keys(data.markets).forEach(function (k) {
            liveRates[k.toLowerCase()] = data.markets[k];
          });
          var active = root.querySelector('[data-sv-ddp-tab][aria-selected="true"]');
          renderTab(active ? active.getAttribute('data-sv-ddp-tab') : mkt.code);
        }
      }, function () {});
    }

    renderTab(mkt.code);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootDdpPage);
  } else {
    bootDdpPage();
  }
})(window);
