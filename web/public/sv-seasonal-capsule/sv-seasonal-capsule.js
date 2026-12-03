/**
 * SpaceVanta Home Seasonal Capsule (L5@v01)
 * 0px dormant gate on regular days & ?sv_season=off.
 * Expands ONLY when market-festival returns enabled === true && reviewed === true.
 * Non-food PC-2 cards (OQ-01=A whole card native <a> to PDP, NO [+] button).
 * Reuses sv-dna-global-kit (dna.runtime.js) — zero private toast/G-0/aria-live.
 */
(function (global) {
  'use strict';

  var TIMEOUT_MS = 3000;

  function readQueryFlag(key) {
    var search = (global.location && global.location.search) || '';
    var hash = (global.location && global.location.hash) || '';
    var combined = search + '&' + (hash.indexOf('?') >= 0 ? hash.slice(hash.indexOf('?') + 1) : '');
    var re = new RegExp('(?:^|[?&])' + key + '=([^&#]*)');
    var m = combined.match(re);
    return m ? decodeURIComponent(m[1]) : '';
  }

  function isSeasonKilled() {
    return (
      readQueryFlag('sv_season') === 'off' ||
      document.documentElement.getAttribute('data-sv-season') === 'off'
    );
  }

  function resolveMarket() {
    var sv = global.SpaceVanta || global.SV;
    var m = (sv && sv.market && typeof sv.market.get === 'function') ? sv.market.get() : null;
    var code = (m && (m.code || m.key)) ? String(m.code || m.key).toUpperCase() : 'HK';
    var currency = (m && m.currency) ? String(m.currency).toUpperCase() : 'HKD';
    return { code: code, currency: currency, lang: 'English' };
  }

  function initCapsule(root) {
    if (!root || root.getAttribute('data-sv-sc-init') === 'true') return;
    root.setAttribute('data-sv-sc-init', 'true');

    var orderChipEl = root.querySelector('[data-sv-slot="order_by"]');
    var headingEl = root.querySelector('[data-sv-slot="season_headline"]');
    var shipEl = root.querySelector('[data-sv-slot="season_shipping"]');
    var marketEl = root.querySelector('[data-sv-slot="season_market"]');
    var stripEl = root.querySelector('[data-sv-sc-strip]');

    function setState(next) {
      root.setAttribute('data-sv-state', next);
      if (next === 'capsule_e2_active') {
        root.removeAttribute('hidden');
      } else {
        root.setAttribute('hidden', '');
      }
    }

    function updateMarketMeta() {
      var ctx = resolveMarket();
      if (marketEl) {
        marketEl.textContent = ctx.code + ' · ' + ctx.currency + ' (Stripe HKD settlement)';
        marketEl.removeAttribute('hidden');
      }
    }

    function applyPayload(data) {
      if (isSeasonKilled()) {
        setState('capsule_season_off');
        return;
      }
      if (!data || data.enabled !== true || data.reviewed !== true) {
        setState('capsule_dormant_zero_px');
        return;
      }
      var hexAccentRe = new RegExp('^\\x23[0-9a-fA-F]{6}$');
      var rgbAccentRe = /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/i;
      if (data.accent && (hexAccentRe.test(String(data.accent).trim()) || rgbAccentRe.test(String(data.accent).trim()))) {
        root.style.setProperty('--sv-season-accent', String(data.accent).trim());
      }
      if (headingEl && data.title) {
        headingEl.textContent = String(data.title);
      }
      if (orderChipEl) {
        if (data.orderBy) {
          orderChipEl.textContent = 'Order by ' + String(data.orderBy);
          orderChipEl.removeAttribute('hidden');
        } else {
          orderChipEl.textContent = '';
          orderChipEl.setAttribute('hidden', '');
        }
      }
      if (shipEl) {
        if (data.shippingSummary) {
          shipEl.textContent = String(data.shippingSummary);
          shipEl.removeAttribute('hidden');
        } else {
          shipEl.textContent = '';
          shipEl.setAttribute('hidden', '');
        }
      }
      function hydrateSeasonalCards() {
        var sv = global.SpaceVanta || global.SV || {};
        var cat = sv.catalog;
        if (!cat || typeof cat.loadSeed !== 'function' || typeof cat.getCollectionFeed !== 'function') return;
        var ctx = resolveMarket();
        cat.loadSeed().then(function () {
          var cards = Array.prototype.slice.call(root.querySelectorAll('.sv-sc-card'));
          var unconfigured = cards.filter(function (c) {
            if (c.getAttribute('data-sv-catalog-hydrated') === 'true' || c.getAttribute('data-sv-sc-unconfigured') === 'true') return true;
            var link = c.querySelector('.sv-sc-card__link');
            var href = link ? (link.getAttribute('href') || '') : '';
            return !href || href.charAt(0) === '#';
          });
          if (!unconfigured.length) return;
          var feed = cat.getCollectionFeed({
            collection: 'seasonal_nonfood',
            market: ctx.code.toLowerCase(),
            count: unconfigured.length
          });
          for (var i = 0; i < unconfigured.length && i < feed.length; i++) {
            var c = unconfigured[i];
            var it = feed[i];
            c.setAttribute('data-sv-catalog-hydrated', 'true');
            var a = c.querySelector('.sv-sc-card__link');
            if (a) a.setAttribute('href', it.pdpUrl);
            var tEl = c.querySelector('.sv-sc-card__title');
            if (tEl) tEl.textContent = it.title;
            var sEl = c.querySelector('.sv-sc-card__spec');
            if (sEl) sEl.textContent = (it.maker || 'Verified Workshop') + ' · Non-Food · ' + (it.labReportRef || 'CNAS Verified');
            var media = c.querySelector('.sv-sc-card__media');
            if (media && it.cardImage) {
              var img = document.createElement('img');
              img.className = 'sv-pcard__img';
              img.src = it.cardImage;
              img.alt = it.title;
              img.loading = 'lazy';
              img.decoding = 'async';
              media.replaceChildren(img);
            }
          }
        });
      }

      updateMarketMeta();
      hydrateSeasonalCards();
      if (stripEl) {
        var visibleItems = stripEl.querySelectorAll('.sv-trust-strip__item:not([hidden])');
        if (visibleItems.length > 0) stripEl.removeAttribute('hidden');
        else stripEl.setAttribute('hidden', '');
      }
      setState('capsule_e2_active');
    }

    root.svApplySeasonPayload = applyPayload;
    global.addEventListener('sv:market', function () {
      if (root.getAttribute('data-sv-state') === 'capsule_e2_active') {
        updateMarketMeta();
      }
    });

    /* ---- Card PDP click telemetry (OQ-01=A) ---- */
    root.addEventListener('click', function (e) {
      var link = e.target && e.target.closest ? e.target.closest('.sv-sc-card__link') : null;
      if (link) {
        root.setAttribute('data-sv-state', 'capsule_card_pdp_deferred');
      }
    });

    if (isSeasonKilled()) {
      setState('capsule_season_off');
      return;
    }

    /* ---- Hydrate silently from market-festival (GET /market/active per contracts/ENDPOINTS.md, 3s timeout -> 0px) ---- */
    var sv = global.SpaceVanta || global.SV;
    if (!sv || !sv.api || typeof sv.api.get !== 'function') {
      setState('capsule_dormant_zero_px');
      return;
    }

    setState('capsule_hydrating_silent');
    var timedOut = false;
    var timer = setTimeout(function () {
      timedOut = true;
      setState('capsule_timeout_collapsed');
    }, TIMEOUT_MS);

    var ctx = resolveMarket();
    sv.api.get('market', 'market/active', { market: ctx.code.toLowerCase() }, { timeout: TIMEOUT_MS })
      .then(function (data) {
        clearTimeout(timer);
        if (timedOut) return;
        applyPayload(data);
      })
      .catch(function () {
        clearTimeout(timer);
        if (!timedOut) setState('capsule_timeout_collapsed');
      });

    global.addEventListener('hashchange', function () {
      if (readQueryFlag('sv_motion') === 'off') {
        document.documentElement.setAttribute('data-sv-motion', 'off');
      }
      if (isSeasonKilled()) {
        setState('capsule_season_off');
      }
    });
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-sv-module="home-seasonal-capsule"]');
    for (var i = 0; i < nodes.length; i++) {
      initCapsule(nodes[i]);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  document.addEventListener('shopline:section:load', boot);
})(window);
