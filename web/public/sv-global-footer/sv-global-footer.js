/**
 * SpaceVanta Global Footer (L5@v01 · NO_VARIANT)
 * 3-band transparent credential shell. Zero duplicate market drawer DOM:
 * delegates to global SVRootPortal / Shopline plugin selector via sv:open-market-drawer.
 * 0 Hot / 0 GLB / alpha=0%, 3s timeout degradation, 6 kill-switches.
 */
(function (global) {
  'use strict';

  var TIMEOUT_MS = 3000;
  var MOBILE_BP = 720;

  function readQueryFlag(key) {
    var search = (global.location && global.location.search) || '';
    var hash = (global.location && global.location.hash) || '';
    var combined = search + '&' + (hash.indexOf('?') >= 0 ? hash.slice(hash.indexOf('?') + 1) : '');
    var re = new RegExp('(?:^|[?&])' + key + '=([^&#]*)');
    var m = combined.match(re);
    return m ? decodeURIComponent(m[1]) : '';
  }

  function applyKillSwitches(root) {
    if (readQueryFlag('sv_motion') === 'off') {
      document.documentElement.setAttribute('data-sv-motion', 'off');
    }
    if (readQueryFlag('sv_season') === 'off') {
      document.documentElement.setAttribute('data-sv-season', 'off');
      root.setAttribute('data-sv-season-active', 'false');
    }
    if (readQueryFlag('sv_agent') === 'off') {
      document.documentElement.setAttribute('data-sv-agent', 'off');
      var sv = global.SpaceVanta || global.SV;
      if (sv && sv.kit && sv.kit.g0 && typeof sv.kit.g0.enforce === 'function') {
        sv.kit.g0.enforce();
      } else {
        var g0 = document.querySelector('[data-sv-agent-slot]');
        if (g0) g0.setAttribute('hidden', '');
      }
    }
  }

  function emitEvent(name, detail) {
    try {
      global.dispatchEvent(new CustomEvent('sv:telemetry', {
        detail: { event: name, payload: detail || {} }
      }));
    } catch (e) {}
  }

  function resolveMarket() {
    var sv = global.SpaceVanta || global.SV;
    var m = (sv && sv.market && typeof sv.market.get === 'function') ? sv.market.get() : null;
    var code = (m && (m.code || m.key)) ? String(m.code || m.key).toUpperCase() : 'HK';
    var currency = (m && m.currency) ? String(m.currency).toUpperCase() : 'HKD';
    var lang = (m && m.langLabel) ? String(m.langLabel) : 'English';
    return { code: code, currency: currency, lang: lang };
  }

  function initFooter(root) {
    if (!root || root.getAttribute('data-sv-init') === 'true') return;
    root.setAttribute('data-sv-init', 'true');
    applyKillSwitches(root);

    function setState(next) {
      root.setAttribute('data-sv-state', next);
    }

    var detailsList = Array.prototype.slice.call(root.querySelectorAll('details.sv-ftr-col'));
    var marketBtn = root.querySelector('[data-sv-footer-market-trigger]');
    var marketLabel = root.querySelector('[data-sv-footer-market-label]');

    /* ---- Responsive <details> sync (open on Desktop >720px, collapsed on Mobile <=720px) ---- */
    function syncAccordionViewport() {
      var isDesktop = global.innerWidth > MOBILE_BP;
      for (var i = 0; i < detailsList.length; i++) {
        var d = detailsList[i];
        var sum = d.querySelector('summary');
        if (isDesktop) {
          d.setAttribute('open', '');
          if (sum) sum.setAttribute('aria-expanded', 'true');
        } else {
          d.removeAttribute('open');
          if (sum) sum.setAttribute('aria-expanded', 'false');
        }
      }
    }
    syncAccordionViewport();

    var lastDesktop = global.innerWidth > MOBILE_BP;
    global.addEventListener('resize', function () {
      var nowDesktop = global.innerWidth > MOBILE_BP;
      if (nowDesktop !== lastDesktop) {
        lastDesktop = nowDesktop;
        syncAccordionViewport();
      }
    }, { passive: true });

    for (var di = 0; di < detailsList.length; di++) {
      detailsList[di].addEventListener('toggle', function () {
        var sum = this.querySelector('summary');
        if (sum) sum.setAttribute('aria-expanded', this.open ? 'true' : 'false');
        if (global.innerWidth <= MOBILE_BP) {
          setState(this.open ? 'mobile_group_expanded' : 'footer_idle');
        }
      });
    }

    /* ---- Passive Market Trigger (Zero Flag Emoji · HK/HKD/English Fallback) ---- */
    function renderMarketTrigger() {
      if (!marketLabel) return;
      var ctx = resolveMarket();
      marketLabel.textContent = ctx.code + ' · ' + ctx.currency + ' · ' + ctx.lang;
    }
    renderMarketTrigger();
    global.addEventListener('sv:market', function (e) {
      var prev = resolveMarket();
      renderMarketTrigger();
      var next = resolveMarket();
      emitEvent('footer.market_applied', {
        fromMarket: prev.code,
        toMarket: (e && e.detail && e.detail.code) || next.code,
        lang: next.lang
      });
    });

    if (marketBtn) {
      marketBtn.addEventListener('click', function () {
        var ctx = resolveMarket();
        setState('market_drawer_handoff');
        emitEvent('footer.market_drawer_opened', { market: ctx.code, source: 'footer' });

        // Hand off to global shared SVRootPortal market drawer (zero duplicate drawer DOM)
        try {
          global.dispatchEvent(new CustomEvent('sv:open-market-drawer', {
            detail: { trigger: marketBtn, source: 'footer' }
          }));
        } catch (e) {}

        // Also support global-header market trigger click fallback if no custom listener mounted
        var hdrTrigger = document.querySelector('[data-sv-anchor="A4"], [data-sv-trigger="market"], [data-sv-switch-to-market]');
        var portalHost = document.getElementById('sv-root-portal');
        if ((!portalHost || portalHost.getAttribute('data-open') !== 'true') && hdrTrigger) {
          hdrTrigger.click();
        }
      });
    }

    /* ---- Nav & Support Telemetry (zero PII) ---- */
    root.addEventListener('click', function (e) {
      var navLink = e.target && e.target.closest ? e.target.closest('.sv-ftr-col__link') : null;
      if (navLink) {
        var ctx1 = resolveMarket();
        emitEvent('footer.nav_clicked', {
          market: ctx1.code,
          routeKey: navLink.getAttribute('data-route-key') || ''
        });
        return;
      }
      var supLink = e.target && e.target.closest ? e.target.closest('[data-sv-support-channel]') : null;
      if (supLink) {
        var ctx2 = resolveMarket();
        emitEvent('footer.support_clicked', {
          market: ctx2.code,
          channel: supLink.getAttribute('data-sv-support-channel') || ''
        });
      }
    });

    /* ---- Optional 1px seasonal top border via market-festival (3s timeout silent) ---- */
    var allowSeason = root.getAttribute('data-sv-season-allow') === 'true';
    if (allowSeason && readQueryFlag('sv_season') !== 'off') {
      var sv = global.SpaceVanta || global.SV;
      if (sv && sv.api && typeof sv.api.get === 'function') {
        sv.api.get('market', 'season', {}, { timeout: TIMEOUT_MS }).then(function (data) {
          if (data && data.enabled && data.reviewed) {
            root.setAttribute('data-sv-season-active', 'true');
          }
        });
      }
    }
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-sv-module="global-footer"]');
    for (var i = 0; i < nodes.length; i++) {
      initFooter(nodes[i]);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
