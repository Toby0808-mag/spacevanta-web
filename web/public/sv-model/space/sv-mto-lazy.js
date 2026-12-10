(function () {
  'use strict';
  var host = document.querySelector('[data-sv-spatial-mode="mto"][data-sv-msp-lazy="declarative"]');
  if (!host) return;
  var loaded, opening;
  function load() {
    if (window.SVModelSpaceSource) return Promise.resolve(window.SVModelSpaceSource);
    if (!loaded) loaded = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      var timer = setTimeout(fail, Math.max(100, (Number(host.dataset.svMspTimeoutMs) || 3000) - 150));
      function fail() {
        clearTimeout(timer);
        script.remove();
        loaded = null;
        reject(new Error('Studio unavailable'));
      }
      script.onerror = fail;
      script.onload = function () {
        if (!window.SVModelSpaceSource) return fail();
        clearTimeout(timer);
        resolve(window.SVModelSpaceSource);
      };
      script.src = host.dataset.svMspEngine;
      document.head.appendChild(script);
    });
    return loaded;
  }
  function fallback() {
    host.dataset.svModelSpaceState = 'STATE_0_AMBIENT';
    var sec = host.closest('section');
    var info = sec && sec.querySelector('.sv-mto-seo-cards');
    if (info) { info.tabIndex = -1; info.focus(); }
  }
  host.addEventListener('click', function (event) {
    var trigger = event.target.closest('[data-sv-model-space-trigger]');
    if (!trigger) return;
    event.preventDefault();
    if (opening) return;
    opening = true;
    load().then(function (source) {
      if (host.isConnected) return source.ascend(host, { trigger: trigger });
    }).catch(fallback).finally(function () { opening = false; });
  });
  if (window.IntersectionObserver) {
    var observer = new IntersectionObserver(function (entries) {
      if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
      observer.disconnect();
      load().catch(function () {});
    }, { rootMargin: '120px' });
    observer.observe(host);
  }
})();
