(function () {
  'use strict';
  function initAbout(root) {
    if (!root || root.getAttribute('data-sv-ab-ready') === '1') return;
    root.setAttribute('data-sv-ab-ready', '1');
  }
  if (typeof document !== 'undefined') {
    var nodes = document.querySelectorAll('[data-sv-blueprint="page-editorial"]');
    for (var i = 0; i < nodes.length; i++) initAbout(nodes[i]);
  }
})();
