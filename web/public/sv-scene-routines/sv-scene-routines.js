(function (global) {
  'use strict';

  var UK_DUTY_FREE_CAP_GBP = 135;
  var DRIVER_TIMEOUT_MS = 3000;

  var MARKET_META = {
    US: { sym: '$', mult: 1.0, code: 'USD' },
    UK: { sym: '£', mult: 0.79, code: 'GBP' },
    CA: { sym: 'C$', mult: 1.36, code: 'CAD' }
  };

  var SCENES = {
    'coffee-corner-30cm': {
      title: '30cm Compact Coffee Corner (5-Piece Set)',
      imgKey: 'coffee',
      alt: '30cm Narrow-Counter Coffee Corner warm-light setup',
      usdTotal: 116,
      ukTotal: 94,
      savingLabel: 'Includes 8% Routine Saving · Duties & Taxes Included (DDP)',
      pins: [
        { x: 24, y: 56, tag: 'PIN 01 · CNAS-2026-ESP01', title: 'Ambient Flash-Concentrate Espresso Strips (14-Pack)', copy: 'Zero added sugar; dissolves in cold water or oat milk in 30 seconds with Dongguan English nutrition over-label.' },
        { x: 52, y: 44, tag: 'PIN 02 · PONY-2026-BAR03', title: '30cm Brushed 304 Stainless Base Tray', copy: 'Food-contact 304 steel tray keeping grinders, drips, and strips anchored inside narrow 30cm home counters.' },
        { x: 76, y: 62, tag: 'PIN 03 · POOL 5 · 48H CUSTOM', title: 'Laser-Engraved 316L Thermal Tumbler', copy: 'In-house Dongguan 48-hour monogrammed thermal vessel; triggers MixedMtoHintF2 co-ship consolidation.' }
      ],
      pieces: [
        { pool: 'POOL 1 · CORE', name: 'Ambient Espresso Concentrate Strips (14-Pack)', meta: 'Batch CNAS-2026-ESP01 · 0g Added Sugar', usd: 24, uk: 19, url: '/collections/all' },
        { pool: 'POOL 1 · CORE', name: 'Roasted Buckwheat Grain Tea Pouches (20-Count)', meta: 'Batch PONY-2026-TEA02 · Caffeine-Free', usd: 18, uk: 15, url: '/collections/all' },
        { pool: 'POOL 4 · CORE', name: '30cm Brushed 304 Stainless Base Tray', meta: 'Batch PONY-2026-BAR03 · 30cm × 14cm', usd: 32, uk: 26, url: '/collections/all' },
        { pool: 'POOL 3 · CORE', name: 'Zero-Sugar Roasted Almond Crisp Bites', meta: 'Batch CNAS-2026-SNK04 · Plant-Based', usd: 14, uk: 11, url: '/collections/all' },
        { pool: 'POOL 5 · 48H CUSTOM', name: 'Laser-Engraved 316L Thermal Tumbler', meta: '48h Dongguan Studio · Eligible for Mixed Co-Ship', usd: 38, uk: 29, url: '/pages/made-to-order' }
      ]
    },
    '14day-morning-box': {
      title: '14-Day Morning Ritual Box (5-Piece Set)',
      imgKey: 'morning',
      alt: '14-Day Morning Ritual Box warm-light lookbook',
      usdTotal: 108,
      ukTotal: 88,
      savingLabel: 'Includes 8% Routine Saving · Free Sea DDP Qualified',
      pins: [
        { x: 28, y: 52, tag: 'PIN 01 · CNAS-2026-ESP01', title: 'Cold-Soluble Arabica Espresso Strips', copy: 'Two weeks of calm 30-second iced or hot pours with verified zero heavy-metal lab pass.' },
        { x: 54, y: 50, tag: 'PIN 02 · CNAS-2026-OAT01', title: 'Savory Five-Grain High-Fibre Oat Cups', copy: 'High dietary fibre, 0g added cane sugar, English FDA/FSA allergen over-labeled in Dongguan.' },
        { x: 78, y: 58, tag: 'PIN 03 · POOL 5 · 48H CUSTOM', title: 'Fresh-Roasted Micro-Lot Tin (Custom Grind)', copy: 'Roasted and nitrogen-sealed within 48 hours at our partner roastery for consolidated dispatch.' }
      ],
      pieces: [
        { pool: 'POOL 1 · CORE', name: 'Cold-Soluble Arabica Espresso Strips (14-Pack)', meta: 'Batch CNAS-2026-ESP01 · 0g Added Sugar', usd: 24, uk: 19, url: '/collections/all' },
        { pool: 'POOL 2 · CORE', name: 'Savory Five-Grain High-Fibre Oat Cups (8-Pack)', meta: 'Batch CNAS-2026-OAT01 · Nut-Free', usd: 26, uk: 21, url: '/collections/all' },
        { pool: 'POOL 2 · CORE', name: 'Low-GI Coconut Sugar Chia Crunch Pouch', meta: 'Batch PONY-2026-BRK03 · Zero Honey', usd: 18, uk: 15, url: '/collections/all' },
        { pool: 'POOL 3 · CORE', name: 'Roasted Sea-Salt Chickpea Desk Packs', meta: 'Batch CNAS-2026-SNK02 · 100% Plant-Based', usd: 16, uk: 13, url: '/collections/all' },
        { pool: 'POOL 5 · 48H CUSTOM', name: 'Fresh-Roasted Micro-Lot Tin (Custom Grind)', meta: '48h Dongguan Consolidation · Pool 5', usd: 32, uk: 26, url: '/pages/made-to-order' }
      ]
    },
    'savory-high-fibre': {
      title: 'Savory High-Fibre Pantry Box (5-Piece Set)',
      imgKey: 'savory',
      alt: 'Savory High-Fibre Pantry Box warm-light setup',
      usdTotal: 98,
      ukTotal: 79,
      savingLabel: 'Includes 8% Routine Saving · 100% Plant-Based & Nut-Free',
      pins: [
        { x: 30, y: 48, tag: 'PIN 01 · CNAS-2026-OAT05', title: 'Savory Scallion & Mushroom Oat Bowls', copy: 'Steady slow-release energy without sweet cereal spikes; 0g added sugar.' },
        { x: 56, y: 56, tag: 'PIN 02 · PONY-2026-TEA06', title: 'Toasted Barley & Tartary Buckwheat Tea', copy: 'Naturally caffeine-free warm or cold infusion tested under ISO 17025.' },
        { x: 74, y: 46, tag: 'PIN 03 · POOL 5 · 48H CUSTOM', title: 'Custom-Cut 30cm Diatomite Counter Mat', copy: 'Cut to narrow countertop specs in Dongguan within 48h to absorb bowl condensation.' }
      ],
      pieces: [
        { pool: 'POOL 2 · CORE', name: 'Savory Scallion & Mushroom Oat Bowls (6-Pack)', meta: 'Batch CNAS-2026-OAT05 · Nut-Free', usd: 24, uk: 19, url: '/collections/all' },
        { pool: 'POOL 2 · CORE', name: 'Black Sesame & Quinoa Protein Sachet Box', meta: 'Batch CNAS-2026-OAT07 · 0g Added Sugar', usd: 22, uk: 18, url: '/collections/all' },
        { pool: 'POOL 1 · CORE', name: 'Toasted Barley & Buckwheat Tea (20-Count)', meta: 'Batch PONY-2026-TEA06 · Caffeine-Free', usd: 18, uk: 14, url: '/collections/all' },
        { pool: 'POOL 3 · CORE', name: 'Crisp Seaweed & Brown Rice Thins', meta: 'Batch PONY-2026-SNK05 · 100% Plant-Based', usd: 14, uk: 11, url: '/collections/all' },
        { pool: 'POOL 5 · 48H CUSTOM', name: 'Custom-Cut 30cm Diatomite Counter Mat', meta: '48h In-House Precision Cut · Pool 5', usd: 28, uk: 22, url: '/pages/made-to-order' }
      ]
    },
    'home-iced-matcha': {
      title: 'Home Iced Matcha Bar (5-Piece Set)',
      imgKey: 'matcha',
      alt: 'Home Iced Matcha Bar warm-light setup',
      usdTotal: 112,
      ukTotal: 91,
      savingLabel: 'Includes 8% Routine Saving · Ceremonial Shade-Grown',
      pins: [
        { x: 26, y: 50, tag: 'PIN 01 · PONY-2026-MAT04', title: 'First-Harvest Shade-Grown Ceremonial Matcha', copy: 'Nitrogen-sealed micro-milled powder whisking cleanly into cold oat milk in 30 seconds.' },
        { x: 50, y: 60, tag: 'PIN 02 · PONY-2026-BAR09', title: 'Borosilicate Cold-Pour Glass Carafe', copy: 'Thermal-shock resistant 450ml vessel sized for 30cm shelves.' },
        { x: 75, y: 48, tag: 'PIN 03 · POOL 5 · 48H CUSTOM', title: 'Laser-Engraved Bamboo Whisk & Scoop Set', copy: 'Monogrammed in Dongguan within 48 hours for unified box dispatch.' }
      ],
      pieces: [
        { pool: 'POOL 1 · CORE', name: 'First-Harvest Shade-Grown Matcha Tin (60g)', meta: 'Batch PONY-2026-MAT04 · Zero Added Sugar', usd: 28, uk: 23, url: '/collections/all' },
        { pool: 'POOL 1 · CORE', name: 'Cold-Brew Roasted Hojicha Concentrate Strips', meta: 'Batch CNAS-2026-HOJ02 · Low Caffeine', usd: 22, uk: 18, url: '/collections/all' },
        { pool: 'POOL 4 · CORE', name: 'Borosilicate Cold-Pour Carafe (450ml)', meta: 'Batch PONY-2026-BAR09 · Lead-Free Lab Verified', usd: 26, uk: 21, url: '/collections/all' },
        { pool: 'POOL 3 · CORE', name: 'Low-GI Coconut Sugar Matcha Rice Crisps', meta: 'Batch CNAS-2026-SNK08 · Nut-Free', usd: 16, uk: 13, url: '/collections/all' },
        { pool: 'POOL 5 · 48H CUSTOM', name: 'Laser-Engraved Whisk & Scoop Ritual Kit', meta: '48h Dongguan Studio · Pool 5', usd: 28, uk: 22, url: '/pages/made-to-order' }
      ]
    }
  };

  function detectMarket() {
    if (global.SVGlobalHeader && typeof global.SVGlobalHeader.getMarket === 'function') {
      var m = String(global.SVGlobalHeader.getMarket() || 'US').toUpperCase();
      if (MARKET_META[m]) return m;
    }
    var p = String((global.location && global.location.pathname) || '').toLowerCase();
    if (p.indexOf('/en-gb') === 0) return 'UK';
    if (p.indexOf('/en-ca') === 0) return 'CA';
    return 'US';
  }

  function formatMoney(usd, uk, mkt) {
    if (mkt === 'UK') {
      var capped = Math.min(uk, UK_DUTY_FREE_CAP_GBP);
      return '£' + capped.toFixed(2);
    }
    var meta = MARKET_META[mkt] || MARKET_META.US;
    return meta.sym + (usd * meta.mult).toFixed(2);
  }

  function bootScene(root) {
    if (!root || root.getAttribute('data-sv-scn-ready') === '1') return;
    root.setAttribute('data-sv-scn-ready', '1');

    var activeId = root.getAttribute('data-sv-default-scene') || 'coffee-corner-30cm';
    if (!SCENES[activeId]) activeId = 'coffee-corner-30cm';
    var activePin = 0;
    var market = detectMarket();
    var adding = false;

    var imgs = {
      coffee: root.getAttribute('data-sv-img-coffee') || '',
      morning: root.getAttribute('data-sv-img-morning') || '',
      savory: root.getAttribute('data-sv-img-savory') || '',
      matcha: root.getAttribute('data-sv-img-matcha') || '',
      pouches: root.getAttribute('data-sv-img-pouches') || '',
      packing: root.getAttribute('data-sv-img-packing') || ''
    };

    var tabs = root.querySelectorAll('[data-sv-scn-tab]');
    var heroImg = root.querySelector('[data-sv-scn-hero-img]');
    var pins = root.querySelectorAll('[data-sv-scn-pin]');
    var pinTag = root.querySelector('[data-sv-scn-pin-tag]');
    var pinTitle = root.querySelector('[data-sv-scn-pin-title]');
    var pinCopy = root.querySelector('[data-sv-scn-pin-copy]');
    var titleEl = root.querySelector('[data-sv-scn-title]');
    var priceEl = root.querySelector('[data-sv-scn-price]');
    var savingEl = root.querySelector('[data-sv-scn-saving]');
    var ukCapEl = root.querySelector('[data-sv-scn-uk-cap]');
    var custLink = root.querySelector('[data-sv-scn-customize-link]');
    var pieceList = root.querySelector('[data-sv-scn-piece-list]');
    var addBtn = root.querySelector('[data-sv-scn-add-set]');
    var feedback = root.querySelector('[data-sv-scn-feedback]');
    var btn3d = root.querySelector('[data-sv-scn-3d-toggle]');
    var notice3d = root.querySelector('[data-sv-scn-3d-notice]');

    function renderPin(idx) {
      var sc = SCENES[activeId];
      var pin = sc.pins[idx] || sc.pins[0];
      activePin = idx;
      for (var i = 0; i < pins.length; i++) {
        var p = sc.pins[i];
        if (p) {
          pins[i].style.left = p.x + '%';
          pins[i].style.top = p.y + '%';
        }
        pins[i].setAttribute('aria-pressed', String(i === idx));
      }
      if (pinTag) pinTag.textContent = pin.tag;
      if (pinTitle) pinTitle.textContent = pin.title;
      if (pinCopy) pinCopy.textContent = pin.copy;
    }

    function renderScene() {
      var sc = SCENES[activeId];
      for (var t = 0; t < tabs.length; t++) {
        tabs[t].setAttribute('aria-selected', String(tabs[t].getAttribute('data-sv-scn-tab') === activeId));
      }
      if (heroImg) {
        heroImg.src = imgs[sc.imgKey] || imgs.coffee;
        heroImg.alt = sc.alt;
      }
      if (titleEl) titleEl.textContent = sc.title;
      if (priceEl) priceEl.textContent = formatMoney(sc.usdTotal, sc.ukTotal, market);
      if (savingEl) savingEl.textContent = sc.savingLabel;
      if (ukCapEl) {
        var isUk = market === 'UK';
        ukCapEl.hidden = !isUk;
        if (isUk) ukCapEl.textContent = 'UK Duty-Free Cap Verified (£' + Math.min(sc.ukTotal, UK_DUTY_FREE_CAP_GBP) + ' <= £135)';
      }
      if (custLink) {
        var prefix = market === 'UK' ? '/en-gb' : (market === 'CA' ? '/en-ca' : '');
        custLink.setAttribute('href', prefix + '/pages/bundles?scene=' + encodeURIComponent(activeId) + '&crossPoolLimit=2');
      }
      if (pieceList) {
        var html = '';
        for (var i = 0; i < sc.pieces.length; i++) {
          var item = sc.pieces[i];
          html += '<li class="sv-scn-piece">'
            + '<div><span class="sv-scn-piece__pool">' + item.pool + '</span>'
            + '<h3>' + item.name + '</h3>'
            + '<p>' + item.meta + '</p></div>'
            + '<div class="sv-scn-piece__right">'
            + '<span class="sv-scn-piece__price" data-sv-numeric>' + formatMoney(item.usd, item.uk, market) + '</span>'
            + '<a href="' + item.url + '">Buy Single</a></div></li>';
        }
        pieceList.innerHTML = html;
      }
      renderPin(0);
    }

    for (var i = 0; i < tabs.length; i++) {
      (function (tab) {
        tab.addEventListener('click', function () {
          var next = tab.getAttribute('data-sv-scn-tab');
          if (next && SCENES[next]) {
            activeId = next;
            if (feedback) feedback.hidden = true;
            renderScene();
          }
        });
      })(tabs[i]);
    }

    for (var j = 0; j < pins.length; j++) {
      (function (btn, idx) {
        btn.addEventListener('click', function () { renderPin(idx); });
      })(pins[j], j);
    }

    // Dual-State Origin vs. Dongguan Over-Label Transparency Drawer
    var labelTabs = root.querySelectorAll('[data-sv-scn-label-mode]');
    var drawerBtn = root.querySelector('[data-sv-scn-drawer-btn]');
    var drawerPanel = root.querySelector('[data-sv-scn-label-drawer]');
    var drawerImg = root.querySelector('[data-sv-scn-drawer-img]');
    var drawerCopy = root.querySelector('[data-sv-scn-drawer-copy]');

    for (var k = 0; k < labelTabs.length; k++) {
      (function (lt) {
        lt.addEventListener('click', function () {
          var mode = lt.getAttribute('data-sv-scn-label-mode');
          for (var m = 0; m < labelTabs.length; m++) {
            labelTabs[m].setAttribute('aria-selected', String(labelTabs[m] === lt));
          }
          if (drawerPanel) drawerPanel.hidden = false;
          if (drawerBtn) drawerBtn.setAttribute('aria-expanded', 'true');
          if (mode === 'overlabel') {
            if (drawerImg) {
              drawerImg.src = imgs.packing;
              drawerImg.alt = 'Dongguan hub team applying English FDA/FSA/CFIA compliance over-label';
            }
            if (drawerCopy) {
              drawerCopy.innerHTML = '<strong>Dongguan Compliance Over-Label Applied:</strong> Full English ingredient list, allergen bolding (US FDA / UK FSA / CA CFIA), lot match ID, and single-parcel DDP seal verified before dispatch.';
            }
          } else {
            if (drawerImg) {
              drawerImg.src = imgs.pouches;
              drawerImg.alt = 'Sealed original pouch prior to over-labeling';
            }
            if (drawerCopy) {
              drawerCopy.innerHTML = '<strong>Origin Factory Seal Intact:</strong> Nitrogen-flushed retail pouches arrive directly from CNAS / PONY audited makers with original production lot stamps left untouched.';
            }
          }
        });
      })(labelTabs[k]);
    }

    if (drawerBtn && drawerPanel) {
      drawerBtn.addEventListener('click', function () {
        var nextHidden = !drawerPanel.hidden;
        drawerPanel.hidden = nextHidden;
        drawerBtn.setAttribute('aria-expanded', String(!nextHidden));
      });
    }

    // One-Click 4+1 Hybrid Set Add (Idempotent lock)
    if (addBtn) {
      addBtn.addEventListener('click', function () {
        if (adding) return;
        adding = true;
        var sc = SCENES[activeId];
        if (feedback) {
          feedback.hidden = false;
          feedback.textContent = 'Added "' + sc.title + '" (' + formatMoney(sc.usdTotal, sc.ukTotal, market) + ') — MixedMtoHintF2 co-ship consolidation applied.';
        }
        try {
          global.dispatchEvent(new CustomEvent('sv:cart:updated', { detail: { scene: activeId, countDelta: 5 } }));
        } catch (e) {}
        setTimeout(function () { adding = false; }, 600);
      });
    }

    // Progressive 3D Stage hook (3000ms hard abort fallback to calm warm-light photography)
    if (btn3d) {
      btn3d.addEventListener('click', function () {
        if (notice3d) {
          notice3d.hidden = false;
          notice3d.textContent = 'Checking 3D lookbook driver…';
        }
        var done = false;
        var timer = setTimeout(function () {
          if (done) return;
          done = true;
          if (notice3d) notice3d.textContent = 'Warm-light editorial still view kept active (3D stage standby).';
        }, DRIVER_TIMEOUT_MS);

        if (global.SVDriver && typeof global.SVDriver.openScene === 'function') {
          try {
            Promise.resolve(global.SVDriver.openScene(activeId)).then(function () {
              if (done) return;
              done = true;
              clearTimeout(timer);
              if (notice3d) notice3d.hidden = true;
            }).catch(function () {
              if (done) return;
              done = true;
              clearTimeout(timer);
              if (notice3d) notice3d.textContent = 'Warm-light editorial still view kept active (3D stage fallback).';
            });
          } catch (e) {
            done = true;
            clearTimeout(timer);
            if (notice3d) notice3d.textContent = 'Warm-light editorial still view kept active (3D stage fallback).';
          }
        } else {
          done = true;
          clearTimeout(timer);
          if (notice3d) notice3d.textContent = 'Warm-light editorial still view active · 3D stage available when SVDriver is mounted.';
        }
      });
    }

    global.addEventListener('sv:shell:market-change', function (e) {
      if (e && e.detail && e.detail.market) {
        var m = String(e.detail.market).toUpperCase();
        if (MARKET_META[m]) {
          market = m;
          renderScene();
        }
      }
    });

    // Support URL hash or ?scene= deep link
    try {
      var sp = new URLSearchParams(global.location.search || '');
      var qScene = sp.get('scene');
      if (qScene && SCENES[qScene]) activeId = qScene;
      var h = (global.location.hash || '').replace('#scene-', '').replace('#', '');
      if (h === '30cm-coffee') activeId = 'coffee-corner-30cm';
      if (h === '14day-morning') activeId = '14day-morning-box';
      if (h === 'savory-fibre') activeId = 'savory-high-fibre';
      if (h === 'iced-matcha') activeId = 'home-iced-matcha';
    } catch (e) {}

    renderScene();
  }

  if (typeof document !== 'undefined') {
    var nodes = document.querySelectorAll('.sv-scn');
    for (var i = 0; i < nodes.length; i++) bootScene(nodes[i]);
  }
})(typeof window !== 'undefined' ? window : globalThis);
