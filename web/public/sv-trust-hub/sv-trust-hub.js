/**
 * SpaceVanta Trust Hub Controller (sv_trust_hub_v01 · L5@v01)
 * - Market-prefixes internal trust/policy links strictly from URL /{market}/
 * - Enforces delta=0 seasonal immunity
 */
(function (global) {
  'use strict';

  function initHub(root) {
    if (!root || root.dataset.svThBound === 'true') return;
    root.dataset.svThBound = 'true';

    var kit = global.SVTrustKit;
    var market = kit ? kit.resolveMarket() : { prefix: '' };

    if (market.prefix) {
      var links = root.querySelectorAll('[data-sv-trust-route], [data-sv-market-link]');
      for (var i = 0; i < links.length; i++) {
        var href = links[i].getAttribute('href') || '';
        if (href.charAt(0) === '/' && href.indexOf(market.prefix + '/') !== 0) {
          links[i].setAttribute('href', market.prefix + href);
        }
      }
    }
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-sv-module="sv_trust_hub_v01"]');
    for (var i = 0; i < nodes.length; i++) initHub(nodes[i]);
  }

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})(window);
