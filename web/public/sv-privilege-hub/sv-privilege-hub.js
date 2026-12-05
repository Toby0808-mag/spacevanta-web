(function (global) {
  'use strict';

  var TIMEOUT_MS = 3000;
  var STORAGE_KEY = 'sv_privilege_sample_v1';

  function getPromotionEndpoint() {
    if (global.SpaceVanta && global.SpaceVanta.api && typeof global.SpaceVanta.api.url === 'function') {
      return global.SpaceVanta.api.url('promotion', '/member') || '';
    }
    var dna = document.querySelector('[data-sv-dna]');
    var base = dna ? (dna.getAttribute('data-endpoint-promotion') || '') : '';
    return base ? base.replace(/\/+$/, '') + '/member' : '';
  }

  function detectPrefix() {
    var p = String((global.location && global.location.pathname) || '').toLowerCase();
    if (p.indexOf('/en-gb') === 0) return '/en-gb';
    if (p.indexOf('/en-ca') === 0) return '/en-ca';
    return '';
  }

  function bootPrivilege(root) {
    if (!root || root.getAttribute('data-sv-prv-ready') === '1') return;
    root.setAttribute('data-sv-prv-ready', '1');

    var cards = root.querySelectorAll('[data-sv-prv-sample]');
    var pickBtns = root.querySelectorAll('[data-sv-prv-pick]');
    var statusEl = root.querySelector('[data-sv-prv-selected-status]');
    var bundleCtas = root.querySelectorAll('[data-sv-prv-bundle-cta]');
    var workerText = root.querySelector('[data-sv-prv-worker-text]');

    function selectSample(sampleId, sampleName) {
      for (var i = 0; i < cards.length; i++) {
        var match = cards[i].getAttribute('data-sv-prv-sample') === sampleId;
        cards[i].setAttribute('data-sv-selected', String(match));
      }
      for (var b = 0; b < pickBtns.length; b++) {
        var isMatch = pickBtns[b].getAttribute('data-sv-prv-pick') === sampleId;
        pickBtns[b].setAttribute('aria-pressed', String(isMatch));
        pickBtns[b].innerHTML = isMatch ? '<span>Selected for My Box ($0)</span>' : '<span>Pick This Specimen ($0)</span>';
      }
      if (statusEl) {
        statusEl.innerHTML = 'Selected for next box: <strong>' + sampleName + '</strong>';
      }
      var prefix = detectPrefix();
      var targetHref = prefix + '/pages/bundles?privilege_sample=' + encodeURIComponent(sampleId);
      for (var c = 0; c < bundleCtas.length; c++) {
        bundleCtas[c].setAttribute('href', targetHref);
      }
      try {
        global.localStorage.setItem(STORAGE_KEY, sampleId);
      } catch (e) {}
    }

    for (var i = 0; i < pickBtns.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-sv-prv-pick') || 'CNAS-2026-ESP02';
          var name = btn.getAttribute('data-sv-prv-name') || id;
          selectSample(id, name);
        });
      })(pickBtns[i]);
    }

    // Live promotion Worker GET with 3000ms AbortController silent fallback (local currency guard)
    var ep = getPromotionEndpoint();
    if (workerText && ep) {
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
          var msg = typeof data.copy === 'string' && data.copy.trim() && !/HK\$|HKD/i.test(data.copy)
            ? data.copy.trim()
            : 'Verified: 1 complimentary $0 Privilege Tasting Specimen rides free inside your next consolidated box.';
          workerText.textContent = msg;
        }
      }).catch(function () {
        clearTimeout(timer);
        // Calm fallback preserves default zero-subscription guidance
      });
    }
  }

  if (typeof document !== 'undefined') {
    var nodes = document.querySelectorAll('.sv-prv');
    for (var i = 0; i < nodes.length; i++) bootPrivilege(nodes[i]);
  }
})(typeof window !== 'undefined' ? window : globalThis);
