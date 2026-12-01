/**
 * SpaceVanta Edge DDP Passport Controller (F-04 · sv_routine_fusion_v01 · L5@v01)
 * - Read-only consumption of worker/shipping & worker/bundle via SpaceVanta.api.get() (0 direct fetch)
 * - 3000ms timeout silent collapse (hidden = true, 0 orphan dots via CSS ::before)
 * - Strictly enforces global G-0 hollow ring empty invariant (childNodes.length === 0)
 */
(function (global) {
  'use strict';

  var TIMEOUT_MS = 3000;

  function enforceG0Hollow() {
    var g0Nodes = document.querySelectorAll('[data-sv-agent-slot="g0"], #sv-g0-circle');
    for (var i = 0; i < g0Nodes.length; i++) {
      while (g0Nodes[i].firstChild) {
        g0Nodes[i].removeChild(g0Nodes[i].firstChild);
      }
    }
  }

  function hydratePassport(el) {
    if (!el || el.dataset.svPassportBound === 'true') return;
    el.dataset.svPassportBound = 'true';

    var Draft = global.SVRoutineDraft;
    var market = Draft ? Draft.resolveMarketFromUrl() : { code: 'hk', isCA: false };
    var sv = global.SpaceVanta;

    var slotMarket = el.querySelector('[data-sv-passport-slot="market"]');
    var slotDuty = el.querySelector('[data-sv-passport-slot="duty"]');
    var slotLead = el.querySelector('[data-sv-passport-slot="leadtime"]');
    var slotThreshold = el.querySelector('[data-sv-passport-slot="threshold"]');
    var slotAir = el.querySelector('[data-sv-passport-slot="air"]');

    function setSeg(node, text) {
      if (!node) return;
      if (text) {
        node.textContent = text;
        node.hidden = false;
      } else {
        node.textContent = '';
        node.hidden = true;
      }
    }

    function applyData(data) {
      if (!data || typeof data !== 'object') {
        el.hidden = true;
        el.setAttribute('data-sv-state', 'passport_timeout_hidden');
        return;
      }
      var hasAny = false;
      var marketLabel = market.code ? ('Destination: ' + market.code.toUpperCase()) : '';
      var duty = data.duty_label || data.duty || '';
      var lead = data.leadtime_label || data.leadtime || '';
      var threshold = data.threshold_label || data.threshold || '';
      var air = data.air_copay_label || (market.code === 'gb' ? 'UK Air DDP Included' : (market.code === 'us' ? 'Sea Free Tier + Express Air Co-Pay' : ''));

      setSeg(slotMarket, marketLabel);
      setSeg(slotDuty, duty);
      setSeg(slotLead, lead);
      setSeg(slotThreshold, threshold);
      setSeg(slotAir, air);

      hasAny = !!(duty || lead || threshold || air);
      el.hidden = !hasAny;
      el.setAttribute('data-sv-state', hasAny ? 'fusion_idle' : 'passport_timeout_hidden');
    }

    if (!sv || !sv.api || typeof sv.api.get !== 'function' || !sv.api.url('shipping', '/markets')) {
      /* Endpoint unconfigured or offline preview: remain silently collapsed (0 orphan dots, 0 hardcoded amounts) */
      el.hidden = true;
      el.setAttribute('data-sv-state', 'passport_timeout_hidden');
      return;
    }

    sv.api.get('shipping', '/markets', { market: market.code }, { timeout: TIMEOUT_MS })
      .then(function (res) {
        if (!res) {
          applyData(null);
          return;
        }
        var entry = (res.markets && res.markets[market.code]) || res.market || res;
        applyData(entry);
      })
      .catch(function () {
        applyData(null);
      });
  }

  function boot() {
    enforceG0Hollow();
    var nodes = document.querySelectorAll('[data-sv-ddp-passport]');
    for (var i = 0; i < nodes.length; i++) hydratePassport(nodes[i]);
  }

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);

  global.SVDDPPassport = { hydrate: hydratePassport, boot: boot, enforceG0Hollow: enforceG0Hollow };
})(window);
