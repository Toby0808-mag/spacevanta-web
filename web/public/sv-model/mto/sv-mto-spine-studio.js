/**
 * SpaceVanta MTO Spine Studio Theme Host Bridge (web/public/sv-model/mto/sv-mto-spine-studio.js · L5@v01)
 * - ZERO HTML string injection (DOM API + textContent only)
 * - Preserves parent public/sv-model/mto.js untouched
 * - Initializes global window.SVMtoStudio on [data-sv-module="sv_mto_spine_studio_v01"]
 * - Syncs mobile sticky specimen bar & enforces Defense #4 (Track A engraving safe-zone pre-check gate)
 */
(function (global) {
  'use strict';

  var SAFE_ENGRAVE_RE = /^[A-Za-z0-9 .,'&\-/]*$/;
  var PROHIBITED_RE = /\b(nike|apple|louis\s*vuitton|gucci|rolex|chanel|supreme|fuck|shit)\b/i;

  function bootSpineStudio() {
    var roots = document.querySelectorAll('[data-sv-module="sv_mto_spine_studio_v01"]');
    for (var i = 0; i < roots.length; i++) {
      attachSpine(roots[i]);
    }
  }

  function attachSpine(root) {
    if (!root || root.getAttribute('data-sv-mto-spine-ready') === 'true') return;
    root.setAttribute('data-sv-mto-spine-ready', 'true');

    // Boot upstream PR #60 SVMtoStudio reactive 1-to-2-to-3 spine controller
    if (global.SVMtoStudio && typeof global.SVMtoStudio.init === 'function') {
      global.SVMtoStudio.init(root);
    }

    var mobileNameEl = root.querySelector('[data-sv-mto-mobile-name]');
    var activeSkuEl = root.querySelector('[data-sv-ms-active-sku]');
    var activeTitleEl = root.querySelector('[data-sv-ms-active-title]');
    var engraveInput = root.querySelector('[data-sv-ms-engrave-input]');
    var engraveError = root.querySelector('[data-sv-ms-engrave-error]');
    var addRoutineBtn = root.querySelector('[data-sv-ms-add-routine]');
    var routineFeedback = root.querySelector('[data-sv-ms-routine-feedback]');

    function syncMobileBar() {
      if (!mobileNameEl) return;
      var sku = activeSkuEl ? activeSkuEl.textContent.trim() : '';
      var title = activeTitleEl ? activeTitleEl.textContent.trim() : '';
      mobileNameEl.textContent = (sku ? sku + ' · ' : '') + title;
    }

    // Observe SKU/title mutations to keep mobile sticky bar <=120ms synchronized
    if (typeof MutationObserver === 'function' && activeTitleEl) {
      var obs = new MutationObserver(syncMobileBar);
      obs.observe(activeTitleEl, { childList: true, characterData: true, subtree: true });
      if (activeSkuEl) obs.observe(activeSkuEl, { childList: true, characterData: true, subtree: true });
    }
    syncMobileBar();

    // Defense #4: Track A Routine Box safe-zone pre-check gate (capture phase before SVMtoStudio click)
    if (addRoutineBtn && engraveInput) {
      addRoutineBtn.addEventListener('click', function (ev) {
        var val = String(engraveInput.value || '').trim();
        var maxLen = Number(engraveInput.getAttribute('maxlength')) || 18;
        var invalid = false;
        var reason = '';
        if (val.length > maxLen) {
          invalid = true;
          reason = 'Engraving exceeds standard safe-zone character limit (' + maxLen + ' chars). Please submit a 72h Feasibility Review request below.';
        } else if (val && !SAFE_ENGRAVE_RE.test(val)) {
          invalid = true;
          reason = 'Unsupported characters for standard 48h laser template. Please use standard alphanumeric characters or submit a 72h Feasibility Review request below.';
        } else if (val && PROHIBITED_RE.test(val)) {
          invalid = true;
          reason = 'Third-party trademarks or prohibited terms cannot be added to Routine Box and are declined under IP/safety redlines.';
        }
        if (invalid) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          if (engraveError) {
            engraveError.textContent = reason;
            engraveError.hidden = false;
          }
          if (routineFeedback) {
            routineFeedback.textContent = reason;
            routineFeedback.hidden = false;
          }
        }
      }, true);
    }

    // Ensure market-prefixed lab links
    var path = String((global.location && global.location.pathname) || '/').toLowerCase();
    var m = /^\/([a-z]{2}-[a-z]{2})(?=\/|$)/.exec(path);
    var prefix = m ? '/' + m[1] : '';
    if (prefix) {
      var labLinks = root.querySelectorAll('[data-sv-mto-lab-link], [data-sv-mto-proof-link]');
      for (var k = 0; k < labLinks.length; k++) {
        var href = labLinks[k].getAttribute('href') || '/pages/quality-lab-reports';
        if (href.indexOf(prefix + '/') !== 0) {
          labLinks[k].setAttribute('href', prefix + (href.charAt(0) === '/' ? href : '/' + href));
        }
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootSpineStudio);
  } else {
    bootSpineStudio();
  }
})(window);
