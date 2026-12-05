(function (global) {
  'use strict';

  var TIMEOUT_MS = 3000;

  function getPromotionEndpoint() {
    if (global.SpaceVanta && global.SpaceVanta.api && typeof global.SpaceVanta.api.url === 'function') {
      return global.SpaceVanta.api.url('promotion', '/member') || '';
    }
    var dna = document.querySelector('[data-sv-dna]');
    var base = dna ? (dna.getAttribute('data-endpoint-promotion') || '') : '';
    return base ? base.replace(/\/+$/, '') + '/member' : '';
  }

  function bootAccount(root) {
    if (!root || root.getAttribute('data-sv-acc-ready') === '1') return;
    root.setAttribute('data-sv-acc-ready', '1');

    var banner = root.querySelector('[data-sv-acc-priv-banner]');
    var privText = root.querySelector('[data-sv-acc-priv-text]');
    var ep = getPromotionEndpoint();
    if (!banner || !privText || !ep) return;

    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT_MS);
    fetch(ep, {
      method: 'GET',
      credentials: 'omit',
      headers: { 'Accept': 'application/json' },
      signal: ctl ? ctl.signal : undefined
    }).then(function (res) {
      clearTimeout(timer);
      if (!res || !res.ok) throw new Error('HTTP');
      return res.json();
    }).then(function (data) {
      if (data && (data.eligible === true || data.tastingEligible === true)) {
        var msg = typeof data.copy === 'string' && data.copy.trim() && !/HK\$/i.test(data.copy)
          ? data.copy.trim()
          : 'Your account qualifies for a $0 Privilege Bonus Tasting Pack inside your next consolidated box.';
        privText.textContent = msg;
      }
    }).catch(function () {
      clearTimeout(timer);
      // Silent calm fallback retains default helpful Privilege guidance
    });
  }

  if (typeof document !== 'undefined') {
    var nodes = document.querySelectorAll('.sv-sys-acc');
    for (var i = 0; i < nodes.length; i++) bootAccount(nodes[i]);
  }
})(typeof window !== 'undefined' ? window : globalThis);
