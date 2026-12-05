/* Space Vanta — POOL-11 Policy Hub Runtime (L5@v01 · NO_VARIANT)
 * - Highlights active standalone policy page in shared Policy Family directory
 * - USCC one-click copy helper for compliance verification
 * - L-POL-01 live shipping-intelligence connectivity badge (3000ms abort; silently hidden on timeout/error)
 */
(function (global) {
  'use strict';

  var TIMEOUT_MS = 3000;

  function detectActiveRole(root) {
    var path = String((global.location && global.location.pathname) || '').toLowerCase();
    if (path.indexOf('shipping-ddp') >= 0) return 'shipping_ddp';
    if (path.indexOf('returns-refunds') >= 0) return 'returns_guarantee';
    if (path.indexOf('legal-entity') >= 0) return 'legal_entity';
    if (path.indexOf('contact') >= 0) return 'contact';
    if (path.indexOf('how-routines-work') >= 0 || path.indexOf('mechanism-bundles') >= 0) return 'routines_statement';
    if (path.indexOf('trust') >= 0) return 'trust_overview';
    return root.getAttribute('data-sv-policy-role') || 'trust_overview';
  }

  function getShippingEndpoint() {
    if (global.SpaceVanta && global.SpaceVanta.api && typeof global.SpaceVanta.api.url === 'function') {
      return global.SpaceVanta.api.url('shipping', '/quote') || '';
    }
    var dna = document.querySelector('[data-sv-dna]');
    var base = dna ? (dna.getAttribute('data-endpoint-shipping') || '') : '';
    return base ? base.replace(/\/+$/, '') + '/quote' : '';
  }

  function bootPolicy(root) {
    if (!root || root.getAttribute('data-sv-pol-ready') === '1') return;
    root.setAttribute('data-sv-pol-ready', '1');

    var role = detectActiveRole(root);
    var navLinks = root.querySelectorAll('[data-sv-pol-nav]');
    for (var i = 0; i < navLinks.length; i++) {
      if (navLinks[i].getAttribute('data-sv-pol-nav') === role) {
        navLinks[i].setAttribute('aria-current', 'page');
      } else {
        navLinks[i].removeAttribute('aria-current');
      }
    }

    var sections = root.querySelectorAll('[data-sv-pol-section]');
    for (var j = 0; j < sections.length; j++) {
      sections[j].setAttribute(
        'data-sv-primary',
        sections[j].getAttribute('data-sv-pol-section') === role ? 'true' : 'false'
      );
    }

    var copyBtn = root.querySelector('[data-sv-copy-uscc]');
    var usccEl = root.querySelector('[data-sv-pol-uscc]');
    var copyStatus = root.querySelector('[data-sv-copy-status]');
    if (copyBtn && usccEl) {
      copyBtn.addEventListener('click', function () {
        var code = usccEl.textContent.trim();
        if (global.navigator && global.navigator.clipboard && typeof global.navigator.clipboard.writeText === 'function') {
          global.navigator.clipboard.writeText(code).catch(function () {});
        }
        if (copyStatus) {
          copyStatus.hidden = false;
          setTimeout(function () { copyStatus.hidden = true; }, 1800);
        }
      });
    }

    // L-POL-01: Live shipping-intelligence quote sync (3000ms abort; silently hidden on timeout/error)
    var liveBadge = root.querySelector('[data-sv-pol-shipping-live]');
    var ep = getShippingEndpoint();
    if (liveBadge && ep) {
      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT_MS);
      fetch(ep, {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ country: 'US', currency: 'USD', subtotalCents: 6000 }),
        signal: ctl ? ctl.signal : undefined
      }).then(function (res) {
        clearTimeout(timer);
        if (!res || !res.ok) throw new Error('HTTP');
        return res.json();
      }).then(function (data) {
        var summary = data && data.ddpPassport && typeof data.ddpPassport.summary === 'string'
          ? data.ddpPassport.summary.trim()
          : (data && data.shippingProgress && typeof data.shippingProgress.copy === 'string' ? data.shippingProgress.copy.trim() : '');
        if (summary && !/HK\$/i.test(summary)) {
          liveBadge.textContent = summary;
          liveBadge.hidden = false;
        } else {
          liveBadge.hidden = true;
        }
      }).catch(function () {
        clearTimeout(timer);
        liveBadge.hidden = true;
      });
    }
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-sv-blueprint="page-policy"]');
    for (var i = 0; i < nodes.length; i++) bootPolicy(nodes[i]);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }
})(typeof window !== 'undefined' ? window : globalThis);
