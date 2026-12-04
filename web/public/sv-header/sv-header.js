/* Space Vanta — POOL-01 Global Header Runtime (L5@v01)
 * - Trilocale US / UK / CA gentle route copy & switcher (ZERO HK$, ZERO IP forced redirect)
 * - Reads market-festival Worker (L-SHELL-02) with 3000ms abort & ?sv_season=off compliance
 * - Sticky warm-sheen scroll state, desktop mega menu, mobile 375px slide-out drawer, instant cart badge
 */
(function (global) {
  'use strict';

  var WORKER_TIMEOUT_MS = 3000;

  var MARKETS = {
    US: {
      code: 'US',
      routePrefix: '/en-us/',
      slug: 'en-us',
      apiCode: 'us',
      currencyLabel: 'US · US$',
      ddpBar: 'Duties & Taxes Included · Free Sea Shipping Over $55 · Lab-Verified Clean Ingredients',
      ddpHelpCta: 'Questions? Message our team'
    },
    UK: {
      code: 'UK',
      routePrefix: '/en-gb/',
      slug: 'en-gb',
      apiCode: 'uk',
      currencyLabel: 'UK · £',
      ddpBar: 'VAT & Duties Included · No Doorstep Customs Fees · Lab-Verified Quality',
      ddpHelpCta: 'Questions? Message our team'
    },
    CA: {
      code: 'CA',
      routePrefix: '/en-ca/',
      slug: 'en-ca',
      apiCode: 'ca',
      currencyLabel: 'CA · C$',
      ddpBar: 'All Duties & GST Included · One Seamless Delivery · Lab-Verified Quality',
      ddpHelpCta: 'Questions? Message our team'
    }
  };

  function normalizeMarket(raw) {
    var s = String(raw || '').toLowerCase().trim();
    if (s === 'uk' || s === 'gb' || s === 'en-gb' || s.indexOf('/en-gb') === 0) return 'UK';
    if (s === 'ca' || s === 'en-ca' || s.indexOf('/en-ca') === 0) return 'CA';
    return 'US';
  }

  function detectRouteMarket() {
    try {
      var qs = new URLSearchParams((global.location && global.location.search) || '');
      var qm = qs.get('sv_market') || qs.get('market');
      if (qm) return normalizeMarket(qm);
      var path = String((global.location && global.location.pathname) || '').toLowerCase();
      if (path.indexOf('/en-gb') === 0) return 'UK';
      if (path.indexOf('/en-ca') === 0) return 'CA';
      if (path.indexOf('/en-us') === 0) return 'US';
    } catch (_e) {}
    if (global.SpaceVanta && global.SpaceVanta.market && typeof global.SpaceVanta.market.get === 'function') {
      var gm = global.SpaceVanta.market.get();
      if (gm && (gm.key || gm.country)) {
        var norm = normalizeMarket(gm.key || gm.country);
        return norm;
      }
    }
    return 'US';
  }

  function buildMarketUrl(marketCode) {
    var m = MARKETS[marketCode] || MARKETS.US;
    var loc = global.location;
    if (!loc) return m.routePrefix;
    var path = String(loc.pathname || '/');
    var stripped = path.replace(/^\/en-(?:us|gb|ca)(?=\/|$)/i, '');
    if (!stripped || stripped === '/') return m.routePrefix;
    if (stripped.charAt(0) !== '/') stripped = '/' + stripped;
    return '/' + m.slug + stripped + (loc.search || '') + (loc.hash || '');
  }

  function isSeasonOff(headerEl) {
    try {
      var qs = new URLSearchParams((global.location && global.location.search) || '');
      if (qs.get('sv_season') === 'off') return true;
      if (qs.get('sv_season') === 'on') return false;
    } catch (_e) {}
    if (document.documentElement.getAttribute('data-sv-season') === 'off') return true;
    if (headerEl && headerEl.getAttribute('data-sv-season-allow') === 'false') return true;
    return false;
  }

  function fetchWithAbort(url, timeoutMs) {
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (ctl) ctl.abort();
    }, timeoutMs || WORKER_TIMEOUT_MS);
    return fetch(url, {
      method: 'GET',
      credentials: 'omit',
      signal: ctl ? ctl.signal : undefined
    }).then(function (res) {
      clearTimeout(timer);
      if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : 0));
      return res.json();
    }, function (err) {
      clearTimeout(timer);
      throw err;
    });
  }

  function getMarketEndpoint() {
    if (global.SpaceVanta && global.SpaceVanta.api && typeof global.SpaceVanta.api.url === 'function') {
      return global.SpaceVanta.api.url('market', '/market/active') || '';
    }
    var dna = document.querySelector('[data-sv-dna]');
    var base = dna ? (dna.getAttribute('data-endpoint-market') || '') : '';
    return base ? base.replace(/\/+$/, '') + '/market/active' : '';
  }

  function initHeader(headerEl) {
    if (!headerEl || headerEl.getAttribute('data-sv-hdr-init') === '1') return;
    headerEl.setAttribute('data-sv-hdr-init', '1');

    var activeMarket = detectRouteMarket();
    var ddpTextEl = headerEl.querySelector('[data-sv-ddp-text]');
    var ddpHelpEl = headerEl.querySelector('[data-sv-ddp-help]');
    var marketSelects = headerEl.querySelectorAll('[data-sv-market-select]');
    var caNoteEl = headerEl.querySelector('[data-sv-header-ca-note]');
    var caPantryLinks = headerEl.querySelectorAll('[data-sv-ca-pantry]');
    var navLinks = headerEl.querySelectorAll('[data-sv-nav-link]');
    var megaItems = headerEl.querySelectorAll('[data-sv-mega-item]');
    var mobileOpenBtn = headerEl.querySelector('[data-sv-mobile-menu-open]');
    var mobileCloseBtn = headerEl.querySelector('[data-sv-mobile-menu-close]');
    var mobileDrawer = headerEl.querySelector('[data-sv-mobile-drawer]');
    var mobileHelpLink = headerEl.querySelector('[data-sv-mobile-help]');

    function applyMarketUI(code, emitEvent) {
      activeMarket = normalizeMarket(code);
      var m = MARKETS[activeMarket] || MARKETS.US;
      if (ddpTextEl) ddpTextEl.textContent = m.ddpBar;
      if (ddpHelpEl) ddpHelpEl.textContent = m.ddpHelpCta;
      for (var i = 0; i < marketSelects.length; i++) {
        marketSelects[i].value = activeMarket;
      }
      var isCa = activeMarket === 'CA';
      if (caNoteEl) caNoteEl.hidden = !isCa;
      for (var j = 0; j < caPantryLinks.length; j++) {
        caPantryLinks[j].setAttribute('data-sv-ca-locked', isCa ? 'true' : 'false');
      }
      headerEl.setAttribute('data-sv-market', activeMarket);
      document.documentElement.setAttribute('data-sv-market', activeMarket);

      if (emitEvent) {
        try {
          global.dispatchEvent(new CustomEvent('sv:shell:market-change', {
            detail: { market: activeMarket, routePrefix: m.routePrefix, currencyLabel: m.currencyLabel }
          }));
        } catch (_e) {}
      }
    }

    function highlightActiveNav() {
      var p = String((global.location && global.location.pathname) || '').replace(/^\/en-(?:us|gb|ca)/i, '') || '/';
      for (var i = 0; i < navLinks.length; i++) {
        var target = navLinks[i].getAttribute('data-sv-nav-link') || '';
        if (target && (p === target || p.indexOf(target + '/') === 0)) {
          navLinks[i].setAttribute('aria-current', 'page');
        } else {
          navLinks[i].removeAttribute('aria-current');
        }
      }
    }

    // L-SHELL-02: market-festival Worker (E2 seasonal seam only; zero E0 mutation; 3s hard timeout)
    function probeSeasonWorker() {
      if (isSeasonOff(headerEl)) {
        document.documentElement.setAttribute('data-sv-season', 'off');
        document.documentElement.style.removeProperty('--svd-seam');
        return;
      }
      var ep = getMarketEndpoint();
      if (!ep) return;
      var m = MARKETS[activeMarket] || MARKETS.US;
      var url = ep + (ep.indexOf('?') >= 0 ? '&' : '?') + 'market=' + encodeURIComponent(m.apiCode);
      fetchWithAbort(url, WORKER_TIMEOUT_MS).then(function (data) {
        if (isSeasonOff(headerEl)) return;
        var accent = data && data.theme && typeof data.theme.accent === 'string' ? data.theme.accent.trim() : '';
        if (/^rgb\(|^#[0-9a-fA-F]{6}$/.test(accent)) {
          document.documentElement.style.setProperty('--svd-seam', accent);
          document.documentElement.setAttribute('data-sv-season', 'active');
        }
      }).catch(function () {
        // Silent fail-open to PALETTE v1.3.0 default seam token
      });
    }

    // Sticky warm-sheen scroll observer
    function syncScroll() {
      var y = global.scrollY || global.pageYOffset || 0;
      headerEl.setAttribute('data-scrolled', y > 8 ? 'true' : 'false');
    }
    global.addEventListener('scroll', syncScroll, { passive: true });
    syncScroll();

    // Desktop Mega Menu (hover + keyboard focus/Esc)
    function closeAllMegas() {
      for (var i = 0; i < megaItems.length; i++) {
        megaItems[i].setAttribute('data-mega-open', 'false');
        var lnk = megaItems[i].querySelector('[aria-haspopup]');
        var pnl = megaItems[i].querySelector('[data-sv-mega-panel]');
        if (lnk) lnk.setAttribute('aria-expanded', 'false');
        if (pnl) pnl.hidden = true;
      }
    }

    for (var mIdx = 0; mIdx < megaItems.length; mIdx++) {
      (function (item) {
        var lnk = item.querySelector('[aria-haspopup]');
        var pnl = item.querySelector('[data-sv-mega-panel]');
        if (!lnk || !pnl) return;
        item.addEventListener('mouseenter', function () {
          closeAllMegas();
          item.setAttribute('data-mega-open', 'true');
          lnk.setAttribute('aria-expanded', 'true');
          pnl.hidden = false;
        });
        item.addEventListener('mouseleave', function () {
          item.setAttribute('data-mega-open', 'false');
          lnk.setAttribute('aria-expanded', 'false');
          pnl.hidden = true;
        });
      })(megaItems[mIdx]);
    }

    // Gentle Market Switcher (zero IP forced redirect; syncs selects & optionally navigates on live store)
    for (var sIdx = 0; sIdx < marketSelects.length; sIdx++) {
      marketSelects[sIdx].addEventListener('change', function (e) {
        var next = normalizeMarket(e.target.value);
        applyMarketUI(next, true);
        probeSeasonWorker();
        var shouldNav = global.location && /^https?:$/.test(global.location.protocol)
          && !/^(127\.0\.0\.1|localhost)$/.test(global.location.hostname)
          && !/[?&]sv_mock=1\b/.test(global.location.search || '');
        if (shouldNav) {
          global.location.href = buildMarketUrl(next);
        }
      });
    }

    // Sync if Footer market switcher changes
    global.addEventListener('sv:shell:market-change', function (e) {
      var next = e && e.detail && e.detail.market ? normalizeMarket(e.detail.market) : '';
      if (next && next !== activeMarket) {
        applyMarketUI(next, false);
        probeSeasonWorker();
      }
    });

    // Mobile Menu Drawer (375px accessible modal with Esc + backdrop close)
    function openMobileMenu() {
      if (!mobileDrawer) return;
      mobileDrawer.hidden = false;
      if (mobileOpenBtn) mobileOpenBtn.setAttribute('aria-expanded', 'true');
      if (mobileCloseBtn) mobileCloseBtn.focus();
    }

    function closeMobileMenu() {
      if (!mobileDrawer || mobileDrawer.hidden) return;
      mobileDrawer.hidden = true;
      if (mobileOpenBtn) {
        mobileOpenBtn.setAttribute('aria-expanded', 'false');
        mobileOpenBtn.focus();
      }
    }

    if (mobileOpenBtn) mobileOpenBtn.addEventListener('click', openMobileMenu);
    if (mobileCloseBtn) mobileCloseBtn.addEventListener('click', closeMobileMenu);
    if (mobileHelpLink) mobileHelpLink.addEventListener('click', closeMobileMenu);
    if (mobileDrawer) {
      mobileDrawer.addEventListener('click', function (e) {
        if (e.target === mobileDrawer) closeMobileMenu();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeAllMegas();
        closeMobileMenu();
      }
    });

    // Expose read-only test & shell sync handle
    global.SVGlobalHeader = {
      version: '1.0.0-pool01',
      getMarket: function () { return activeMarket; },
      setMarket: function (code) { applyMarketUI(code, true); probeSeasonWorker(); },
      openMobileMenu: openMobileMenu,
      closeMobileMenu: closeMobileMenu,
      probeSeasonWorker: probeSeasonWorker
    };

    applyMarketUI(activeMarket, false);
    highlightActiveNav();
    probeSeasonWorker();
  }

  function boot() {
    var hdr = document.getElementById('sv-global-header');
    if (hdr) initHeader(hdr);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot);
    } else {
      boot();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
