/* Space Vanta — POOL-10 Lab Reports Archive Runtime (L5@v01)
 * - 4 category tabs + instant client-side search (INP <= 200ms)
 * - Sage AAA CNAS / ISO 17025 / PONY verification cards
 * - Accessible in-page PDF Summary Drawer with Esc & backdrop focus restoration
 */
(function () {
  'use strict';

  var LAB_RECORDS = [
    {
      sku: 'P1-01',
      category: 'coffee-tea',
      certId: 'CNAS-2026-ESP01',
      standard: 'CNAS / ISO 17025',
      title: 'Ambient Espresso Concentrate Strips (0g Sugar)',
      lab: 'PONY Testing Group (Guangzhou Accredited Lab)',
      scope: 'Caffeine Assay · Ochratoxin A · Heavy Metals (Pb/As/Hg/Cd) · Microbial Plate Count',
      labeling: 'US FDA 21 CFR 101 & UK FSA English over-label verified at Dongguan hub',
      findings: 'PASS — Ochratoxin A non-detected (< 1.0 ug/kg); heavy metals & microbial limits well below US/UK thresholds; zero added sucrose detected.'
    },
    {
      sku: 'P1-02',
      category: 'coffee-tea',
      certId: 'ISO17025-2026-TEA04',
      standard: 'ISO 17025',
      title: 'Roasted Buckwheat Barley Herbal Tea (Caffeine-Free)',
      lab: 'SGS-CSTC Standards Technical Services (Hangzhou)',
      scope: 'Pesticide Multi-Residue (480 Screen) · Gluten/Nut Cross-Contact · Moisture',
      labeling: 'English compliance nutrition & allergen statement applied in Dongguan',
      findings: 'PASS — 480-panel pesticide screen non-detected; caffeine-free verified; nut-free packaging line confirmed.'
    },
    {
      sku: 'P2-04',
      category: 'breakfast-snacks',
      certId: 'PONY-2026-OAT09',
      standard: 'PONY · CNAS',
      title: 'Savory Scallion Oat Protein Cup (High-Fibre)',
      lab: 'PONY Testing International Group (Shenzhen)',
      scope: 'Dietary Fibre & Protein Assay · Peroxide Value · Acid Value · Allergen Check',
      labeling: 'US/UK bilingual compliant over-sticker attached prior to parcel sealing',
      findings: 'PASS — Oxidative freshness and total plate count within strict shelf-life tolerance; 0g added cane sugar confirmed.'
    },
    {
      sku: 'P3-02',
      category: 'breakfast-snacks',
      certId: 'CNAS-2026-SNK12',
      standard: 'CNAS',
      title: 'Crispy Black Sesame & Chia Oat Squares',
      lab: 'Centre Testing International (CTI · CNAS L2457)',
      scope: 'Aflatoxin B1 · Heavy Metals · Trans Fatty Acids · Allergen Sesame Disclosure',
      labeling: 'Mandatory US/UK sesame allergen bold callout over-labeled in Dongguan',
      findings: 'PASS — Aflatoxin B1 < 0.5 ug/kg (non-detected), 0g artificial sweeteners, zero trans fat detected.'
    },
    {
      sku: 'P4-02',
      category: 'hardware-mto',
      certId: 'SGS-2026-VES07',
      standard: 'ISO 17025 · LFGB / FDA',
      title: '30cm Brushed Steel Tabletop Espresso Vessel & Tray',
      lab: 'SGS Softlines & Food Contact Lab (Ningbo)',
      scope: 'FDA 21 CFR 177.2600 / EU LFGB Food-Contact Migration · 304 Stainless Assay',
      labeling: 'US / UK / CA Canada Month-1 eligible hardware compliance card',
      findings: 'PASS — Heavy metal extraction and overall migration tests passed FDA & LFGB food-contact requirements (CA Month-1 Open).'
    },
    {
      sku: 'P5-05',
      category: 'hardware-mto',
      certId: 'CNAS-2026-MTO05',
      standard: 'CNAS · FDA Contact',
      title: '7-Day Express Laser-Engraved Travel Tumbler',
      lab: 'PONY Materials & Food-Contact Testing Center',
      scope: 'Inner Liner 316L Stainless Composition · BPA-Free Seal · Thermal Coating Abrasion',
      labeling: 'US / UK / CA Canada Month-1 eligible Custom Studio MTO item',
      findings: 'PASS — Zero BPA, zero phthalates, laser etching does not penetrate food-contact interior liner (CA Month-1 Open).'
    }
  ];

  function bootArchive(root) {
    if (!root || root.getAttribute('data-sv-la-ready') === '1') return;
    root.setAttribute('data-sv-la-ready', '1');

    var activeCat = 'all';
    var tabs = root.querySelectorAll('[data-sv-la-cat]');
    var searchInput = root.querySelector('[data-sv-la-search]');
    var countEl = root.querySelector('[data-sv-la-count]');
    var gridEl = root.querySelector('[data-sv-la-grid]');
    var emptyEl = root.querySelector('[data-sv-la-empty]');
    var resetBtn = root.querySelector('[data-sv-la-reset]');
    var drawer = root.querySelector('[data-sv-la-drawer]');

    var dTitle = drawer ? drawer.querySelector('[data-sv-la-d-title]') : null;
    var dCert = drawer ? drawer.querySelector('[data-sv-la-d-cert]') : null;
    var dSku = drawer ? drawer.querySelector('[data-sv-la-d-sku]') : null;
    var dLab = drawer ? drawer.querySelector('[data-sv-la-d-lab]') : null;
    var dScope = drawer ? drawer.querySelector('[data-sv-la-d-scope]') : null;
    var dLabel = drawer ? drawer.querySelector('[data-sv-la-d-label]') : null;
    var dFindings = drawer ? drawer.querySelector('[data-sv-la-d-findings]') : null;

    var returnFocusEl = null;

    function openDrawer(rec, trigger) {
      if (!drawer || !rec) return;
      if (document.body && drawer.parentNode !== document.body) {
        document.body.appendChild(drawer);
      }
      if (dTitle) dTitle.textContent = rec.title;
      if (dCert) dCert.textContent = rec.certId + ' · ' + rec.standard + ' PASS';
      if (dSku) dSku.textContent = rec.sku;
      if (dLab) dLab.textContent = rec.lab;
      if (dScope) dScope.textContent = rec.scope;
      if (dLabel) dLabel.textContent = rec.labeling;
      if (dFindings) dFindings.textContent = rec.findings;

      returnFocusEl = trigger || document.activeElement;
      drawer.hidden = false;
      var closeBtn = drawer.querySelector('[data-sv-la-d-close]');
      if (closeBtn) closeBtn.focus();
    }

    function closeDrawer() {
      if (!drawer || drawer.hidden) return;
      drawer.hidden = true;
      if (returnFocusEl && typeof returnFocusEl.focus === 'function') returnFocusEl.focus();
      returnFocusEl = null;
    }

    function render() {
      var q = searchInput ? String(searchInput.value || '').trim().toLowerCase() : '';
      var matched = [];
      for (var i = 0; i < LAB_RECORDS.length; i++) {
        var r = LAB_RECORDS[i];
        var catOk = activeCat === 'all' || r.category === activeCat;
        var hay = (r.sku + ' ' + r.certId + ' ' + r.standard + ' ' + r.title + ' ' + r.lab + ' ' + r.scope).toLowerCase();
        var qOk = !q || hay.indexOf(q) >= 0;
        if (catOk && qOk) matched.push(r);
      }

      if (countEl) {
        countEl.textContent = matched.length + (matched.length === 1 ? ' verified report' : ' verified reports');
      }
      if (emptyEl) emptyEl.hidden = matched.length > 0;
      if (!gridEl) return;
      gridEl.hidden = matched.length === 0;
      gridEl.innerHTML = '';

      for (var j = 0; j < matched.length; j++) {
        (function (rec) {
          var card = document.createElement('article');
          card.className = 'sv-la-card';

          var top = document.createElement('div');
          top.className = 'sv-la-card__top';
          var skuEl = document.createElement('span');
          skuEl.className = 'sv-la-sku';
          skuEl.textContent = rec.sku;
          var certEl = document.createElement('span');
          certEl.className = 'sv-la-cert-chip';
          certEl.textContent = rec.certId + ' · PASS';
          top.appendChild(skuEl);
          top.appendChild(certEl);

          var title = document.createElement('h2');
          title.className = 'sv-la-card__title';
          title.textContent = rec.title;

          var meta = document.createElement('p');
          meta.className = 'sv-la-card__meta';
          meta.textContent = rec.lab;

          var scope = document.createElement('p');
          scope.className = 'sv-la-card__scope';
          scope.textContent = rec.scope;

          var foot = document.createElement('div');
          foot.className = 'sv-la-card__foot';
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'sv-la-card__btn';
          btn.setAttribute('data-sv-la-open-summary', rec.certId);
          btn.textContent = 'View Report Summary';
          btn.addEventListener('click', function () {
            openDrawer(rec, btn);
          });
          var stdSpan = document.createElement('span');
          stdSpan.className = 'sv-la-card__meta';
          stdSpan.textContent = rec.standard;
          foot.appendChild(stdSpan);
          foot.appendChild(btn);

          card.appendChild(top);
          card.appendChild(title);
          card.appendChild(meta);
          card.appendChild(scope);
          card.appendChild(foot);
          gridEl.appendChild(card);
        })(matched[j]);
      }
    }

    for (var tIdx = 0; tIdx < tabs.length; tIdx++) {
      (function (tab) {
        tab.addEventListener('click', function () {
          activeCat = tab.getAttribute('data-sv-la-cat') || 'all';
          for (var i = 0; i < tabs.length; i++) {
            tabs[i].setAttribute('aria-selected', String(tabs[i] === tab));
          }
          render();
        });
      })(tabs[tIdx]);
    }

    if (searchInput) {
      searchInput.addEventListener('input', render);
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        activeCat = 'all';
        if (searchInput) searchInput.value = '';
        for (var i = 0; i < tabs.length; i++) {
          tabs[i].setAttribute('aria-selected', String(tabs[i].getAttribute('data-sv-la-cat') === 'all'));
        }
        render();
      });
    }

    if (drawer) {
      drawer.addEventListener('click', function (e) {
        if (e.target === drawer || (e.target.closest && e.target.closest('[data-sv-la-d-close]'))) {
          closeDrawer();
        }
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDrawer();
    });

    render();
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-sv-blueprint="page-lab"]');
    for (var i = 0; i < nodes.length; i++) bootArchive(nodes[i]);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }
})();
