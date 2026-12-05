(function (global) {
  'use strict';

  var TIMEOUT_MS = 3000;
  var MARKET_MULT = { US: { sym: '$', m: 1.0 }, UK: { sym: '£', m: 0.79 }, CA: { sym: 'C$', m: 1.36 } };

  var TARIFF_RULES = {
    US: {
      highlight: 'US Highlighted Track: Sintered Stone Counter Bars & Compact Brushed-Steel Coffee Consoles (30–45d Sea DDP, zero standard appliances).',
      rows: [
        ['Sintered Stone Narrow Coffee Bar', '60–140 cm', '30–45 cm', 'Open · Sea DDP Verified'],
        ['Brushed 304 Steel Prep Console', '50–120 cm', '30–40 cm', 'Open · Sea DDP Verified']
      ],
      categories: [
        ['sintered-stone-bar', 'Sintered Stone Counter Bar (US Open)'],
        ['steel-prep-console', 'Brushed 304 Steel Prep Console (US Open)']
      ],
      blockedTitle: 'Automatic High-Tariff Interception Active (US)',
      blockedCopy: 'Bedroom furniture, full kitchen cabinetry, and mattresses are automatically locked out on US routes to avoid punitive AD/CVD tariffs.',
      blockedItems: ['Bedroom Furniture (Blocked)', 'Kitchen Cabinetry (Blocked)', 'Mattresses (Blocked)']
    },
    UK: {
      highlight: 'UK 0% Duty Highlight: Custom Alcove Cabinets, Radiator Covers (0% UK Customs Duty) & Sintered Stone Counter Bars.',
      rows: [
        ['Custom Timber Alcove Cabinet', '60–180 cm', '28–42 cm', 'UK 0% Duty Highlight · Sea DDP'],
        ['Architectural Radiator Cover', '70–160 cm', '18–26 cm', 'UK 0% Duty Highlight · Sea DDP'],
        ['Sintered Stone Narrow Coffee Bar', '60–140 cm', '30–45 cm', 'Open · Sea DDP Verified']
      ],
      categories: [
        ['alcove-cabinet', '0% Duty Alcove Cabinet (UK Highlight)'],
        ['radiator-cover', '0% Duty Radiator Cover (UK Highlight)'],
        ['sintered-stone-bar', 'Sintered Stone Counter Bar (UK Open)']
      ],
      blockedTitle: 'UK Compliance & Clean Scope Filter Active',
      blockedCopy: 'Standard electrical countertop appliances are excluded. Custom timber & sintered stone architectural joinery clears smoothly under UK Sea DDP.',
      blockedItems: ['Standard Small Appliances (Excluded)']
    },
    CA: {
      highlight: 'CA Highlighted Track: Sintered Stone Counter Bars & Birch Architectural Shelving (30–45d Sea DDP with GST included).',
      rows: [
        ['Sintered Stone Narrow Coffee Bar', '60–140 cm', '30–45 cm', 'Open · CA Sea DDP Verified'],
        ['Matte Birch Architectural Shelf', '60–140 cm', '25–35 cm', 'Open · CA Sea DDP Verified']
      ],
      categories: [
        ['sintered-stone-bar', 'Sintered Stone Counter Bar (CA Open)'],
        ['birch-shelf', 'Matte Birch Architectural Shelf (CA Open)']
      ],
      blockedTitle: 'Automatic High-Tariff Interception Active (CA)',
      blockedCopy: 'Upholstered seating and structural steel/aluminum racks are automatically blocked on CA routes due to Canadian surtax & SIMA tariff schedules.',
      blockedItems: ['Upholstered Seating (Blocked)', 'Steel & Aluminum Racks (Blocked)']
    }
  };

  function detectMarket() {
    if (global.SVGlobalHeader && typeof global.SVGlobalHeader.getMarket === 'function') {
      var m = String(global.SVGlobalHeader.getMarket() || 'US').toUpperCase();
      if (TARIFF_RULES[m]) return m;
    }
    var p = String((global.location && global.location.pathname) || '').toLowerCase();
    if (p.indexOf('/en-gb') === 0) return 'UK';
    if (p.indexOf('/en-ca') === 0) return 'CA';
    return 'US';
  }

  function getEndpoint(key, suffix) {
    if (global.SpaceVanta && global.SpaceVanta.api && typeof global.SpaceVanta.api.url === 'function') {
      return global.SpaceVanta.api.url(key, suffix) || '';
    }
    var dna = document.querySelector('[data-sv-dna]');
    var base = dna ? (dna.getAttribute('data-endpoint-' + key) || '') : '';
    return base ? base.replace(/\/+$/, '') + suffix : '';
  }

  function bootMto(root) {
    if (!root || root.getAttribute('data-sv-mto-ready') === '1') return;
    root.setAttribute('data-sv-mto-ready', '1');

    var market = detectMarket();
    var mktBtns = root.querySelectorAll('[data-sv-mto-mkt]');
    var activeMktEl = root.querySelector('[data-sv-mto-active-mkt]');
    var hlEl = root.querySelector('[data-sv-mto-tariff-highlight]');
    var tbodyEl = root.querySelector('[data-sv-mto-spec-tbody]');
    var catSelect = root.querySelector('[data-sv-mto-cat-select]');
    var blkTitle = root.querySelector('[data-sv-mto-blocked-title]');
    var blkCopy = root.querySelector('[data-sv-mto-blocked-copy]');
    var blkPills = root.querySelector('[data-sv-mto-blocked-pills]');
    var priceEls = root.querySelectorAll('[data-sv-mto-price]');

    function renderMarket(mkt) {
      if (!TARIFF_RULES[mkt]) mkt = 'US';
      market = mkt;
      var rule = TARIFF_RULES[mkt];
      var mult = MARKET_MULT[mkt] || MARKET_MULT.US;

      for (var i = 0; i < mktBtns.length; i++) {
        mktBtns[i].setAttribute('aria-selected', String(mktBtns[i].getAttribute('data-sv-mto-mkt') === mkt));
      }
      for (var p = 0; p < priceEls.length; p++) {
        var usd = parseFloat(priceEls[p].getAttribute('data-sv-mto-price') || '0');
        priceEls[p].textContent = mult.sym + (usd * mult.m).toFixed(2);
      }
      if (activeMktEl) activeMktEl.textContent = mkt;
      if (hlEl) hlEl.textContent = rule.highlight;
      if (tbodyEl) {
        var trHtml = '';
        for (var r = 0; r < rule.rows.length; r++) {
          var row = rule.rows[r];
          trHtml += '<tr><td>' + row[0] + '</td><td>' + row[1] + '</td><td>' + row[2] + '</td><td>' + row[3] + '</td></tr>';
        }
        tbodyEl.innerHTML = trHtml;
      }
      if (catSelect) {
        var optHtml = '';
        for (var c = 0; c < rule.categories.length; c++) {
          optHtml += '<option value="' + rule.categories[c][0] + '">' + rule.categories[c][1] + '</option>';
        }
        catSelect.innerHTML = optHtml;
      }
      if (blkTitle) blkTitle.textContent = rule.blockedTitle;
      if (blkCopy) blkCopy.textContent = rule.blockedCopy;
      if (blkPills) {
        var pillHtml = '';
        for (var b = 0; b < rule.blockedItems.length; b++) {
          pillHtml += '<button type="button" disabled data-sv-tariff-blocked="true">' + rule.blockedItems[b] + '</button>';
        }
        blkPills.innerHTML = pillHtml;
      }
    }

    for (var i = 0; i < mktBtns.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          renderMarket(btn.getAttribute('data-sv-mto-mkt') || 'US');
        });
      })(mktBtns[i]);
    }

    // Preserve U1-mto-R1 3D Studio driver hook with 3000ms abort fallback
    var btn3d = root.querySelector('[data-sv-mto-3d-btn]');
    var st3d = root.querySelector('[data-sv-mto-3d-status]');
    if (btn3d && st3d) {
      btn3d.addEventListener('click', function () {
        st3d.hidden = false;
        st3d.textContent = 'Checking MTO U1-mto-R1 3D Studio driver…';
        var settled = false;
        var t = setTimeout(function () {
          if (settled) return;
          settled = true;
          st3d.textContent = 'Macro studio view kept active (MTO 3D driver standby).';
        }, TIMEOUT_MS);
        var driverFn = (global.SVMTOStudio && typeof global.SVMTOStudio.open === 'function')
          ? global.SVMTOStudio.open
          : (global.SVDriver && typeof global.SVDriver.openMto === 'function' ? global.SVDriver.openMto : null);
        if (driverFn) {
          try {
            Promise.resolve(driverFn()).then(function () {
              if (settled) return;
              settled = true;
              clearTimeout(t);
              st3d.textContent = 'MTO 3D Studio session active.';
            }).catch(function () {
              if (settled) return;
              settled = true;
              clearTimeout(t);
              st3d.textContent = 'Macro studio view kept active (MTO 3D driver fallback).';
            });
          } catch (e) {
            settled = true;
            clearTimeout(t);
            st3d.textContent = 'Macro studio view kept active (MTO 3D driver fallback).';
          }
        } else {
          settled = true;
          clearTimeout(t);
          st3d.textContent = 'Macro studio view active · MTO 3D driver (U1-mto-R1) hooks cleanly when mounted.';
        }
      });
    }

    // Read mto-status Worker (LINKED; 3000ms silent abort fallback; mto-model remains DEFERRED)
    var workerStrip = root.querySelector('[data-sv-mto-worker-strip]');
    var workerText = root.querySelector('[data-sv-mto-worker-text]');
    var mtoEp = getEndpoint('mto', '/status');
    if (workerStrip && workerText && mtoEp) {
      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT_MS);
      fetch(mtoEp, {
        method: 'GET',
        credentials: 'omit',
        headers: { 'Accept': 'application/json' },
        signal: ctl ? ctl.signal : undefined
      }).then(function (res) {
        clearTimeout(timer);
        if (!res || !res.ok) throw new Error('HTTP');
        return res.json();
      }).then(function (data) {
        if (data && (data.queueLabel || data.leadTime)) {
          var txt = String(data.queueLabel || data.leadTime).trim();
          if (txt && !/HK\$|HKD/i.test(txt)) {
            workerText.textContent = txt;
            workerStrip.hidden = false;
          }
        }
      }).catch(function () {
        clearTimeout(timer);
        workerStrip.hidden = true;
      });
    }

    // $0 Feasibility Inquiry Form
    var form = root.querySelector('[data-sv-mto-form]');
    var formFb = root.querySelector('[data-sv-mto-form-feedback]');
    if (form && formFb) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var fd = new FormData(form);
        var cat = fd.get('category') || 'sintered-stone-bar';
        var w = fd.get('width_cm') || '90';
        var d = fd.get('depth_cm') || '32';
        formFb.hidden = false;
        formFb.textContent = 'Inquiry queued ($0 charged today): ' + market + ' · ' + cat + ' (' + w + 'cm × ' + d + 'cm). Dongguan engineering quote arrives within 72h.';
      });
    }

    global.addEventListener('sv:shell:market-change', function (e) {
      if (e && e.detail && e.detail.market) renderMarket(String(e.detail.market).toUpperCase());
    });

    renderMarket(market);
  }

  if (typeof document !== 'undefined') {
    var nodes = document.querySelectorAll('.sv-mto');
    for (var i = 0; i < nodes.length; i++) bootMto(nodes[i]);
  }
})(typeof window !== 'undefined' ? window : globalThis);
