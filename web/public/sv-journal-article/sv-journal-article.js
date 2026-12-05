(function () {
  'use strict';
  if (typeof document !== 'undefined') {
    var nodes = document.querySelectorAll('.sv-ja');
    for (var i = 0; i < nodes.length; i++) nodes[i].setAttribute('data-sv-ja-ready', '1');
  }
})();
