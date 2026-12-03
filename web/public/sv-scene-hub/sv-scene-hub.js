/**
 * SpaceVanta Scene Hub Controller (web/public/sv-scene-hub/sv-scene-hub.js · L5@v01)
 * - 0 WebGL, 0 GLB, 0 HTML-string injection (strict SSR <template> clone + textContent / setAttribute)
 * - Market route resolution (/en-us/, /en-gb/, /en-ca/) -> currency & legal over-label badges + /en-ca/ non-food gate
 * - Warm season guard (May-Sep or ?sv_test_season=warm) -> warm T1-A poster + P3-03 -> P3-06 cashew swap
 * - Consumes SpaceVanta.catalog + SVRoutineDraft; persists sv_routine_draft_v1 on "Customize in Box"
 * - Obeys sv_fx_enabled / sv_fx_page / ?sv_motion=off / ?sv_season=off / empty-handle sandbox
 */
(function (global) {
  'use strict';

  var WARM_MONTHS = [5, 6, 7, 8, 9];
  var MARKET_META = {
    us: { currency: 'USD $', label: 'US 21 CFR Over-Label', prefix: '/en-us' },
    gb: { currency: 'GBP £', label: 'UK FSA Over-Label', prefix: '/en-gb' },
    ca: { currency: 'CAD C$', label: 'CA CFIA EN-FR Bilingual', prefix: '/en-ca' },
    hk: { currency: 'USD $', label: 'EN Compliance Over-Label', prefix: '' }
  };

  var ROUTINE_SCENES = [
    {
      id: 'coffee-corner-30cm',
      slug: '30cm-compact-coffee-corner',
      title: '30cm Compact Coffee Corner',
      subtitle: 'Calibrated pour-over vessels, thermal anchor, and zero-clutter morning fuel.',
      tag: 'Flagship · 30cm Footprint',
      posterKey: 'poster01',
      edibleOnly: false,
      hasMto48h: true,
      categories: ['coffee', 'compact', 'light-mto', 'non-food'],
      defaultBays: ['p4-01', 'p4-02', 'p4-04', 'p5-04', 'p1-01', 'p2-01'],
      caBays: ['p4-01', 'p4-02', 'p4-04', 'p5-04', 'p4-06', 'p5-01']
    },
    {
      id: 'morning-box-14d',
      slug: '14-day-zero-decision-morning-box',
      title: '14-Day Zero-Decision Morning Box',
      subtitle: 'Six calibrated morning portions sealed at origin for effortless weekday starts.',
      tag: 'Flagship · 14-Day Pantry',
      posterKey: 'poster02',
      edibleOnly: true,
      hasMto48h: false,
      categories: ['coffee', 'snacks'],
      defaultBays: ['p1-01', 'p2-01', 'p2-02', 'p2-04r', 'p3-02', 'p1-05r'],
      caBays: []
    },
    {
      id: 'savory-pantry-set',
      slug: 'savory-high-fiber-pantry-set',
      title: 'Savory High-Fiber Pantry Set',
      subtitle: 'Zero-added-sugar savory crisps and fiber-forward pantry staples with seasonal thermal protection.',
      tag: 'Clean Pantry · Low-GI',
      posterKey: 'poster03',
      edibleOnly: true,
      hasMto48h: false,
      categories: ['snacks'],
      defaultBays: ['p3-05', 'p3-08', 'p3-09r', 'p3-03', 'p3-01', 'p2-04r'],
      caBays: []
    },
    {
      id: 'iced-matcha-ritual',
      slug: 'home-iced-matcha-ritual-gift-set',
      title: 'Home Iced Matcha Ritual Gift Set',
      subtitle: 'Dehua kiln matcha bowl, insulated iced glass, and 48h laser-monogrammed vessel.',
      tag: 'Vessel & Craft · Gift-Ready',
      posterKey: 'poster04',
      edibleOnly: false,
      hasMto48h: true,
      categories: ['coffee', 'compact', 'light-mto', 'non-food'],
      defaultBays: ['p5-08', 'p4-08', 'p4-05', 'p5-05', 'p1-06', 'p5-07'],
      caBays: ['p5-08', 'p4-08', 'p4-05', 'p5-05', 'p4-06', 'p5-07']
    }
  ];

  function parseQuery() {
    var out = {};
    try {
      var sp = new URLSearchParams((global.location && global.location.search) || '');
      sp.forEach(function (v, k) {
        out[k] = v;
      });
    } catch (_e) {}
    return out;
  }

  function resolveMarket() {
    var sv = global.SpaceVanta || {};
    var gm = (sv.market && typeof sv.market.get === 'function') ? sv.market.get() : null;
    var path = String((global.location && global.location.pathname) || '/').toLowerCase();
    var m = /^\/([a-z]{2,3})-([a-z]{2})(?=\/|$)/.exec(path);
    var code = m ? m[2] : (gm && gm.key ? String(gm.key).toLowerCase() : 'hk');
    var meta = MARKET_META[code] || MARKET_META.hk;
    return {
      code: code,
      isCA: code === 'ca',
      currency: meta.currency,
      label: meta.label,
      prefix: m ? '/' + m[1] + '-' + m[2] : ((gm && gm.prefix) || '')
    };
  }

  function resolveWarmSeason(qs) {
    if (qs.sv_season === 'off') return false;
    if (qs.sv_test_season === 'warm') return true;
    if (qs.sv_test_season === 'cool') return false;
    var month = new Date().getMonth() + 1;
    return WARM_MONTHS.indexOf(month) >= 0;
  }

  function applyMotionGate(qs) {
    var dna = document.querySelector('[data-sv-dna]');
    var fxEnabled = dna ? dna.getAttribute('data-fx-enabled') !== 'false' : true;
    var fxPage = dna ? dna.getAttribute('data-fx-page') !== 'false' : true;
    var off = qs.sv_motion === 'off' || !fxEnabled || !fxPage;
    if (off) {
      document.documentElement.setAttribute('data-sv-motion', 'off');
      document.body.classList.add('sv-sh-motion-off');
    }
  }

  function resolveSkuRecord(id, warm) {
    var resolvedId = (warm && String(id).toLowerCase() === 'p3-03') ? 'p3-06' : id;
    var sv = global.SpaceVanta || {};
    if (sv.catalog && typeof sv.catalog.getById === 'function') {
      var fromCat = sv.catalog.getById(resolvedId);
      if (fromCat) return fromCat;
    }
    if (global.SVRoutineDraft && typeof global.SVRoutineDraft.getItem === 'function') {
      var fromDraft = global.SVRoutineDraft.getItem(resolvedId);
      if (fromDraft) return fromDraft;
    }
    return {
      id: resolvedId,
      skuId: String(resolvedId).toUpperCase(),
      title: String(resolvedId).toUpperCase(),
      checkoutReady: false
    };
  }

  function buildUrl(prefix, route) {
    if (!route) return prefix || '/';
    if (/^https?:\/\//i.test(route)) return route;
    var clean = route.charAt(0) === '/' ? route : '/' + route;
    if (prefix && clean.indexOf(prefix + '/') !== 0) {
      return prefix + clean;
    }
    return clean;
  }

  function saveDraftForScene(scene, bays, market) {
    var payload = {
      version: 2,
      source: 'scene_hub',
      sourceSceneId: scene.id,
      sourceSceneTitle: scene.title,
      market: market.code,
      bays: bays.slice(0, 6),
      updatedAt: Date.now()
    };
    if (global.SVRoutineDraft && typeof global.SVRoutineDraft.saveDraft === 'function') {
      try {
        global.SVRoutineDraft.saveDraft(payload);
        return;
      } catch (_e) {}
    }
    try {
      global.localStorage.setItem('sv_routine_draft_v1', JSON.stringify(payload));
    } catch (_e2) {}
  }

  function bootSceneHub() {
    var gridSec = document.querySelector('[data-sv-module="sv_scene_hub_grid_v01"]');
    if (!gridSec || gridSec.getAttribute('data-sv-sh-ready') === 'true') return;
    gridSec.setAttribute('data-sv-sh-ready', 'true');

    var qs = parseQuery();
    var market = resolveMarket();
    var warm = resolveWarmSeason(qs);
    var emptyHandleSandbox = qs.sv_empty_handle === '1';

    applyMotionGate(qs);

    // Hydrate hero badges & notices
    var curBadge = document.querySelector('[data-sv-sh-currency-badge]');
    if (curBadge) curBadge.textContent = market.currency;
    var lblBadge = document.querySelector('[data-sv-sh-label-badge]');
    if (lblBadge) lblBadge.textContent = market.label;
    var caNotice = document.querySelector('[data-sv-sh-ca-notice]');
    if (caNotice) caNotice.hidden = !market.isCA;
    var seasonNotice = document.querySelector('[data-sv-sh-season-notice]');
    if (seasonNotice) seasonNotice.hidden = !warm;

    // Hide edible-only pill on /en-ca/
    var ediblePills = gridSec.querySelectorAll('[data-sv-sh-edible-pill="true"]');
    for (var ep = 0; ep < ediblePills.length; ep++) {
      ediblePills[ep].hidden = market.isCA;
    }

    // Wire M4 links with market prefix
    var bundlesRoute = gridSec.getAttribute('data-sv-bundles-route') || '/pages/bundles';
    var detailPrefix = gridSec.getAttribute('data-sv-detail-prefix') || '/pages/routine-detail';
    if (detailPrefix === '/pages/routines') detailPrefix = '/pages/routine-detail';
    var mtoRoute = gridSec.getAttribute('data-sv-mto-route') || '/pages/mto';
    var labRoute = gridSec.getAttribute('data-sv-lab-route') || '/pages/quality-lab-reports';

    var bundlesCta = gridSec.querySelector('[data-sv-sh-bundles-cta]');
    if (bundlesCta) bundlesCta.setAttribute('href', buildUrl(market.prefix, bundlesRoute));
    var mtoCta = gridSec.querySelector('[data-sv-sh-mto-cta]');
    if (mtoCta) mtoCta.setAttribute('href', buildUrl(market.prefix, mtoRoute));

    // Hide passport wrap if worker field missing in test mode
    if (qs.sv_missing_worker === '1') {
      var pw = document.querySelector('[data-sv-sh-passport-wrap]');
      if (pw) pw.hidden = true;
    }

    var posters = {
      poster01: gridSec.getAttribute('data-sv-poster-01') || '',
      poster02: gridSec.getAttribute('data-sv-poster-02') || '',
      poster03: gridSec.getAttribute('data-sv-poster-03') || '',
      poster04: gridSec.getAttribute('data-sv-poster-04') || '',
      warm: gridSec.getAttribute('data-sv-poster-warm') || ''
    };

    var matrixEl = gridSec.querySelector('[data-sv-sh-matrix]');
    var tpl = gridSec.querySelector('[data-sv-sh-card-tpl]');
    var countEl = gridSec.querySelector('[data-sv-sh-count]');
    var emptyEl = gridSec.querySelector('[data-sv-sh-empty]');
    var pillBtns = gridSec.querySelectorAll('[data-sv-sh-filter]');
    var resetBtn = gridSec.querySelector('[data-sv-sh-reset]');
    var activeFilter = 'all';

    function eligibleScenes() {
      return ROUTINE_SCENES.filter(function (sc) {
        if (market.isCA && sc.edibleOnly) return false;
        return true;
      });
    }

    function renderMatrix() {
      if (!matrixEl || !tpl || !tpl.content) return;
      while (matrixEl.firstChild) {
        matrixEl.removeChild(matrixEl.firstChild);
      }

      var list = eligibleScenes();
      var visible = 0;

      list.forEach(function (scene, idx) {
        var matched = activeFilter === 'all' || scene.categories.indexOf(activeFilter) >= 0;
        var frag = tpl.content.cloneNode(true);
        var card = frag.querySelector('.sv-sh-card');
        if (!card) return;

        card.setAttribute('data-sv-scene-id', scene.id);
        card.hidden = !matched;
        if (matched) visible += 1;

        var bays = (market.isCA && scene.caBays.length) ? scene.caBays : scene.defaultBays;
        var resolvedBays = bays.map(function (bid) {
          return resolveSkuRecord(bid, warm);
        });

        var hasThermalSwap = warm && bays.indexOf('p3-03') >= 0;
        var imgSrc = hasThermalSwap && posters.warm ? posters.warm : (posters[scene.posterKey] || posters.poster01);

        var img = card.querySelector('.sv-sh-card__img');
        if (img) {
          if (imgSrc) img.setAttribute('src', imgSrc);
          img.setAttribute('alt', scene.title + ' — calibrated 4000K studio view');
          if (idx < 2) {
            img.setAttribute('fetchpriority', 'high');
          } else {
            img.setAttribute('loading', 'lazy');
          }
        }

        var tagEl = card.querySelector('[data-slot="tag"]');
        if (tagEl) tagEl.textContent = hasThermalSwap ? 'Warm-Season Guard · P3-06 Active' : scene.tag;

        var bayCountEl = card.querySelector('[data-slot="bay-count"]');
        if (bayCountEl) bayCountEl.textContent = resolvedBays.length + '-Bay Calibrated Set';

        var marketBadgeEl = card.querySelector('[data-slot="market-badge"]');
        if (marketBadgeEl) marketBadgeEl.textContent = market.isCA ? 'Pool 4 + Pool 5 Only' : market.currency + ' · DDP';

        var mtoBadgeEl = card.querySelector('[data-slot="mto-badge"]');
        if (mtoBadgeEl) mtoBadgeEl.hidden = !scene.hasMto48h;

        var titleEl = card.querySelector('[data-slot="title"]');
        if (titleEl) titleEl.textContent = scene.title;

        var subEl = card.querySelector('[data-slot="subtitle"]');
        if (subEl) subEl.textContent = scene.subtitle;

        var skuEl = card.querySelector('[data-slot="sku-summary"]');
        if (skuEl) {
          var labels = resolvedBays.map(function (it) {
            return it.skuId + ' ' + it.title;
          });
          skuEl.textContent = 'Includes: ' + labels.slice(0, 3).join(' · ') + (labels.length > 3 ? ' + ' + (labels.length - 3) + ' more' : '');
        }

        // Empty-handle sandbox: never show unmapped price or throw 404
        var priceEl = card.querySelector('[data-slot="price-row"]');
        if (priceEl) {
          priceEl.hidden = true;
          if (!emptyHandleSandbox) {
            priceEl.textContent = '';
          }
        }

        var labLink = card.querySelector('[data-slot="lab-link"]');
        if (labLink) labLink.setAttribute('href', buildUrl(market.prefix, labRoute));

        var exploreBtn = card.querySelector('[data-slot="explore-btn"]');
        if (exploreBtn) {
          exploreBtn.setAttribute('href', buildUrl(market.prefix, detailPrefix + '?scene=' + encodeURIComponent(scene.id)));
        }

        var customBtn = card.querySelector('[data-slot="customize-btn"]');
        if (customBtn) {
          customBtn.addEventListener('click', function () {
            var bayIds = resolvedBays.map(function (it) { return it.id; });
            saveDraftForScene(scene, bayIds, market);
            var target = buildUrl(market.prefix, bundlesRoute + '?from_scene=' + encodeURIComponent(scene.id));
            if (global.location && typeof global.location.assign === 'function') {
              global.location.assign(target);
            }
          });
        }

        matrixEl.appendChild(frag);
      });

      if (countEl) {
        countEl.textContent = visible + (visible === 1 ? ' routine' : ' routines');
      }
      if (emptyEl) {
        emptyEl.hidden = visible > 0;
      }
    }

    for (var i = 0; i < pillBtns.length; i++) {
      pillBtns[i].addEventListener('click', function (ev) {
        var btn = ev.currentTarget;
        activeFilter = btn.getAttribute('data-sv-sh-filter') || 'all';
        for (var j = 0; j < pillBtns.length; j++) {
          pillBtns[j].setAttribute('aria-pressed', pillBtns[j] === btn ? 'true' : 'false');
        }
        renderMatrix();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        activeFilter = 'all';
        for (var j = 0; j < pillBtns.length; j++) {
          pillBtns[j].setAttribute('aria-pressed', pillBtns[j].getAttribute('data-sv-sh-filter') === 'all' ? 'true' : 'false');
        }
        renderMatrix();
      });
    }

    renderMatrix();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootSceneHub);
  } else {
    bootSceneHub();
  }
})(window);
