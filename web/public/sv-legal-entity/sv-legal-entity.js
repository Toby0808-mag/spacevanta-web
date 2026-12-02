/**
 * SpaceVanta Legal Entity Disclosure Helper (web/public/sv-legal-entity/sv-legal-entity.js · L5@v01 · pure r1)
 * - Optional lightweight USCC copy helper (pure textContent, 0 HTML concatenation, 0 decorative motion)
 */
(function (global) {
  'use strict';

  function bootLegalDossier() {
    var root = document.querySelector('[data-sv-module="sv_legal_entity_v01"]');
    if (!root || root.getAttribute('data-sv-le-ready') === 'true') return;
    root.setAttribute('data-sv-le-ready', 'true');

    var btn = root.querySelector('[data-sv-le-copy-uscc]');
    var codeEl = root.querySelector('[data-sv-le-uscc]');
    if (!btn || !codeEl) return;

    btn.addEventListener('click', function () {
      var val = codeEl.textContent.trim();
      var done = function () {
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = 'Copy Code'; }, 1600);
      };
      if (global.navigator && global.navigator.clipboard && typeof global.navigator.clipboard.writeText === 'function') {
        global.navigator.clipboard.writeText(val).then(done, done);
      } else {
        done();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootLegalDossier);
  } else {
    bootLegalDossier();
  }
})(window);
