(function () {
  'use strict';
  function bootBlog(root) {
    if (!root || root.getAttribute('data-sv-jb-ready') === '1') return;
    root.setAttribute('data-sv-jb-ready', '1');
    var tabs = root.querySelectorAll('[data-sv-jb-filter]');
    var cards = root.querySelectorAll('[data-sv-jb-card]');
    for (var i = 0; i < tabs.length; i++) {
      (function (tab) {
        tab.addEventListener('click', function () {
          var key = tab.getAttribute('data-sv-jb-filter') || 'all';
          for (var t = 0; t < tabs.length; t++) tabs[t].setAttribute('aria-selected', String(tabs[t] === tab));
          for (var c = 0; c < cards.length; c++) {
            var cat = cards[c].getAttribute('data-sv-jb-cat') || '';
            cards[c].hidden = !(key === 'all' || cat === key);
          }
        });
      })(tabs[i]);
    }
  }
  if (typeof document !== 'undefined') {
    var nodes = document.querySelectorAll('.sv-jb');
    for (var i = 0; i < nodes.length; i++) bootBlog(nodes[i]);
  }
})();
