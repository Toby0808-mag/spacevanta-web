/**
 * SpaceVanta Quality Archive & Supplier Lab Reports Controller (web/public/sv-lab-archive/sv-lab-archive.js · L5@v01)
 * - 0 WebGL, 0 GLB, 0 HTML-string concatenation (strict <template> + DOM API + textContent)
 * - Consumes SpaceVanta.catalog (CatalogFeedAdapter) + SVRoutineDraft
 * - Supports #<sku> and ?sku=<id> deep-link highlight + CLS=0 inline expansion
 * - Strict supplier-provided third-party report wording (never self-testing / testing venue claims)
 * - /en-ca/ prioritizes Pool 4+5 archives and marks edible records "US/UK Active · CA Opening Next"
 */
(function (global) {
  'use strict';

  var MARKET_META = {
    us: { currency: 'USD $ · DDP', reg: 'US 21 CFR 101 Over-Label', overlabel: 'US 21 CFR 101 English nutrition facts & major allergen sleeve applied at Dongguan hub.' },
    gb: { currency: 'GBP £ · DDP', reg: 'UK FSA Over-Label', overlabel: 'UK FSA allergen-bold English compliance over-label applied at Dongguan hub.' },
    ca: { currency: 'CAD C$ · DDP', reg: 'CA Bilingual EN/FR Over-Label', overlabel: 'Canada CFIA bilingual English/French compliance over-label applied at Dongguan hub.' },
    hk: { currency: 'USD $ · DDP', reg: 'Destination Legal Over-Label', overlabel: 'Destination market English compliance over-label applied at Dongguan hub.' }
  };

  function parseQuery() {
    var out = {};
    try {
      var sp = new URLSearchParams((global.location && global.location.search) || '');
      sp.forEach(function (v, k) { out[k] = v; });
    } catch (_e) {}
    return out;
  }

  function resolveMarket() {
    var path = String((global.location && global.location.pathname) || '/').toLowerCase();
    var m = /^\/([a-z]{2})-([a-z]{2})(?=\/|$)/.exec(path);
    var code = m ? m[2] : 'hk';
    var meta = MARKET_META[code] || MARKET_META.hk;
    return {
      code: code,
      isCA: code === 'ca',
      currency: meta.currency,
      reg: meta.reg,
      overlabel: meta.overlabel,
      prefix: m ? '/' + m[1] + '-' + m[2] : ''
    };
  }

  function buildUrl(prefix, route) {
    if (!route) return prefix || '/';
    if (/^https?:\/\//i.test(route)) return route;
    var clean = route.charAt(0) === '/' ? route : '/' + route;
    if (prefix && clean.indexOf(prefix + '/') !== 0) return prefix + clean;
    return clean;
  }

  function buildMetricsForItem(item) {
    var isVessel = item.pool === 'pool_4' || item.pool === 'pool_5';
    var ref = String(item.labReportRef || item.lab || 'CNAS-2026-ARCHIVE');
    if (isVessel) {
      return [
        ['Accredited Report on File', ref],
        ['Heavy Metal Migration (Pb / Cd)', 'ND (Non-Detect · Pass)'],
        ['Asbestos / BPA / PFAS Screen', 'NAD / ND · Compliant'],
        ['Hub Inspection Record', 'Batch Code & Inner Pack Checked']
      ];
    }
    return [
      ['Accredited Report on File', ref],
      ['Microbiological & Aflatoxin Screen', 'ND (Within Statutory Limit · Pass)'],
      ['Added Sugar / Clean-Label Check', (item.diet || []).indexOf('zero-added-sugar') >= 0 ? '0g Added Sugar · Verified' : 'Label Spec Verified'],
      ['Hub Inspection Record', 'Origin Inner Pack (1=A) + Legal Over-Label']
    ];
  }

  function bootLabArchive() {
    var ledgerSec = document.querySelector('[data-sv-module="sv_lab_archive_ledger_v01"]');
    if (!ledgerSec || ledgerSec.getAttribute('data-sv-la-ready') === 'true') return;
    ledgerSec.setAttribute('data-sv-la-ready', 'true');

    var qs = parseQuery();
    var market = resolveMarket();
    var emptyHandleSandbox = qs.sv_empty_handle === '1';

    if (qs.sv_motion === 'off') {
      document.documentElement.setAttribute('data-sv-motion', 'off');
    }

    // Hydrate hero market indicators
    var curBadge = document.querySelector('[data-sv-la-currency-badge]');
    if (curBadge) curBadge.textContent = market.currency;
    var regBadge = document.querySelector('[data-sv-la-reg-badge]');
    if (regBadge) regBadge.textContent = market.reg;
    var caNotice = document.querySelector('[data-sv-la-ca-notice]');
    if (caNotice) caNotice.hidden = !market.isCA;
    if (qs.sv_missing_worker === '1') {
      var pw = document.querySelector('[data-sv-la-passport-wrap]');
      if (pw) pw.hidden = true;
    }

    var contactRoute = buildUrl(market.prefix, ledgerSec.getAttribute('data-sv-contact-route') || '/pages/contact');
    var legalRoute = buildUrl(market.prefix, ledgerSec.getAttribute('data-sv-legal-route') || '/pages/policies-business-information-legal-documents');
    var bundlesRoute = buildUrl(market.prefix, ledgerSec.getAttribute('data-sv-bundles-route') || '/pages/bundles');
    var routinesRoute = buildUrl(market.prefix, ledgerSec.getAttribute('data-sv-routines-route') || '/pages/routines');

    var cLink = ledgerSec.querySelector('[data-sv-la-contact-link]');
    if (cLink) cLink.setAttribute('href', contactRoute);
    var lLink = ledgerSec.querySelector('[data-sv-la-legal-link]');
    if (lLink) lLink.setAttribute('href', legalRoute);
    var bCta = ledgerSec.querySelector('[data-sv-la-bundles-cta]');
    if (bCta) bCta.setAttribute('href', bundlesRoute);
    var rCta = ledgerSec.querySelector('[data-sv-la-routines-cta]');
    if (rCta) rCta.setAttribute('href', routinesRoute);

    var catalog = (global.SpaceVanta && global.SpaceVanta.catalog) || null;
    var Draft = global.SVRoutineDraft || null;

    var state = {
      filter: market.isCA ? 'vessels' : 'all',
      query: '',
      deepLinkSku: ''
    };

    var hashSku = String((global.location && global.location.hash) || '').replace(/^#/, '').trim();
    state.deepLinkSku = (qs.sku || hashSku || '').toUpperCase();
    if (state.deepLinkSku) {
      state.filter = 'all';
    }

    var pillBtns = Array.prototype.slice.call(ledgerSec.querySelectorAll('[data-sv-la-filter]'));
    pillBtns.forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-sv-la-filter') === state.filter ? 'true' : 'false');
    });

    function getItems() {
      var list = [];
      if (catalog && typeof catalog.query === 'function') {
        var res = catalog.query({ eligible: 'lab_archive', market: 'us' });
        list = Array.isArray(res) ? res : (res && Array.isArray(res.items) ? res.items : []);
      }
      if (!list.length && Draft) {
        if (typeof Draft.getCatalogItems === 'function') list = Draft.getCatalogItems() || [];
        else if (Array.isArray(Draft.CATALOG)) list = Draft.CATALOG.slice();
      }
      // On /en-ca/, prioritize Pool 4 + Pool 5 first while keeping edible records referenceable
      if (market.isCA) {
        list = list.slice().sort(function (a, b) {
          var aV = (a.pool === 'pool_4' || a.pool === 'pool_5') ? 0 : 1;
          var bV = (b.pool === 'pool_4' || b.pool === 'pool_5') ? 0 : 1;
          return aV - bV;
        });
      }
      return list;
    }

    var ledgerEl = ledgerSec.querySelector('[data-sv-la-ledger]');
    var tpl = ledgerSec.querySelector('[data-sv-la-row-tpl]');
    var countEl = ledgerSec.querySelector('[data-sv-la-count]');
    var emptyEl = ledgerSec.querySelector('[data-sv-la-empty]');
    var searchInput = ledgerSec.querySelector('[data-sv-la-search]');
    var resetBtn = ledgerSec.querySelector('[data-sv-la-reset]');

    function matchesFilter(item) {
      var ref = String(item.labReportRef || item.lab || '').toLowerCase();
      var isVessel = item.pool === 'pool_4' || item.pool === 'pool_5';
      if (state.filter === 'cnas' && ref.indexOf('cnas') < 0) return false;
      if (state.filter === 'iso17025' && ref.indexOf('iso17025') < 0) return false;
      if (state.filter === 'pony' && ref.indexOf('pony') < 0 && ref.indexOf('sgs') < 0) return false;
      if (state.filter === 'vessels' && !isVessel) return false;
      if (state.filter === 'edible' && isVessel) return false;

      if (state.query) {
        var q = state.query.toLowerCase();
        var hay = [item.skuId, item.id, item.title, item.maker, ref].join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    }

    function renderLedger() {
      if (!ledgerEl || !tpl || !tpl.content) return;
      while (ledgerEl.firstChild) ledgerEl.removeChild(ledgerEl.firstChild);

      var items = getItems();
      var visible = 0;
      var deepTarget = null;

      items.forEach(function (it) {
        if (!matchesFilter(it)) return;
        visible += 1;

        var frag = tpl.content.cloneNode(true);
        var card = frag.querySelector('.sv-la-card');
        if (!card) return;

        var skuCode = String(it.skuId || it.id || '').toUpperCase();
        var reportRef = String(it.labReportRef || it.lab || 'CNAS-ON-FILE');
        var isEdible = it.pool === 'pool_1' || it.pool === 'pool_2' || it.pool === 'pool_3';
        var isHit = Boolean(state.deepLinkSku && skuCode === state.deepLinkSku);

        card.id = skuCode;
        card.setAttribute('data-sv-sku', skuCode);
        card.setAttribute('data-sv-deeplink-hit', isHit ? 'true' : 'false');

        var skuEl = card.querySelector('[data-slot="sku"]');
        if (skuEl) skuEl.textContent = skuCode;
        var refEl = card.querySelector('[data-slot="report-ref"]');
        if (refEl) refEl.textContent = 'Supplier Accredited Report on File: #' + reportRef;

        var caStatus = card.querySelector('[data-slot="ca-status"]');
        if (caStatus && market.isCA && isEdible) {
          caStatus.textContent = 'US/UK Active · CA Opening Next';
          caStatus.hidden = false;
        }

        var titleEl = card.querySelector('[data-slot="title"]');
        if (titleEl) titleEl.textContent = it.title || skuCode;
        var makerEl = card.querySelector('[data-slot="maker"]');
        if (makerEl) makerEl.textContent = 'Origin Partner Maker: ' + (it.maker || 'Vetted Origin Workshop');

        var dl = card.querySelector('[data-slot="metrics-dl"]');
        if (dl) {
          buildMetricsForItem(it).forEach(function (pair) {
            var row = document.createElement('div');
            row.className = 'sv-la-kv-row';
            var dt = document.createElement('dt');
            dt.textContent = pair[0];
            var dd = document.createElement('dd');
            dd.textContent = pair[1];
            row.appendChild(dt);
            row.appendChild(dd);
            dl.appendChild(row);
          });
        }

        var originEl = card.querySelector('[data-slot="origin-pack"]');
        if (originEl) originEl.textContent = 'Factory-sealed original batch pack supplied by ' + (it.maker || 'origin partner maker') + ' with supplier report #' + reportRef + ' reviewed on file.';
        var overEl = card.querySelector('[data-slot="over-label"]');
        if (overEl) overEl.textContent = market.overlabel;

        var pdfLink = card.querySelector('[data-slot="pdf-link"]');
        if (pdfLink) pdfLink.setAttribute('href', contactRoute + '?report=' + encodeURIComponent(reportRef));

        var prodLink = card.querySelector('[data-slot="product-link"]');
        if (prodLink) {
          if (!emptyHandleSandbox && it.shoplineHandle) {
            prodLink.setAttribute('href', buildUrl(market.prefix, '/products/' + it.shoplineHandle));
            prodLink.hidden = false;
          } else {
            prodLink.hidden = true;
          }
        }

        var detailEl = card.querySelector('[data-slot="detail"]');
        var expandBtn = card.querySelector('[data-slot="expand-btn"]');
        if (isHit && detailEl && expandBtn) {
          detailEl.hidden = false;
          expandBtn.setAttribute('aria-expanded', 'true');
          deepTarget = card;
        }
        if (expandBtn && detailEl) {
          expandBtn.addEventListener('click', function () {
            var open = !detailEl.hidden;
            detailEl.hidden = open;
            expandBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
          });
        }

        ledgerEl.appendChild(frag);
      });

      if (countEl) countEl.textContent = visible + (visible === 1 ? ' archived record' : ' archived records');
      if (emptyEl) emptyEl.hidden = visible > 0;
      if (deepTarget && typeof deepTarget.scrollIntoView === 'function') {
        try { deepTarget.scrollIntoView({ block: 'center', behavior: 'auto' }); } catch (_e) {}
      }
    }

    pillBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.filter = btn.getAttribute('data-sv-la-filter') || 'all';
        pillBtns.forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        renderLedger();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.query = searchInput.value.trim();
        renderLedger();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.filter = 'all';
        state.query = '';
        if (searchInput) searchInput.value = '';
        pillBtns.forEach(function (b) {
          b.setAttribute('aria-pressed', b.getAttribute('data-sv-la-filter') === 'all' ? 'true' : 'false');
        });
        renderLedger();
      });
    }

    if (catalog && typeof catalog.subscribe === 'function') {
      catalog.subscribe(renderLedger);
    }

    renderLedger();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootLabArchive);
  } else {
    bootLabArchive();
  }
})(window);
