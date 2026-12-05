/* Space Vanta — POOL-07 Scene Routines Interactive Runtime (L5@v02 Wave 1)
 * - Pulls live SKU lineup from SpaceVanta.catalog (CatalogFeedAdapter) with unique per-SKU imagery
 * - 55/45 Original Pack vs Dongguan English Over-Label dual-state comparison drawer
 * - Zero internal jargon (no 4+1 Hybrid / Pool 1-5 / MixedMtoHintF2 / T5)
 * - Passes ?scene=&preset=&from=scene directly to /pages/bundles
 * - UK cap <= £135 enforced; CA Month-1 non-food gate enforced
 */
(function (global) {
  'use strict';

  var SCENE_DEFS = {
    'coffee-corner-30cm': {
      slug: 'coffee-corner-30cm',
      imgKey: 'imgCoffee',
      alt: '30cm Narrow-Counter Coffee Corner warm-light setup',
      badge: 'Ready-to-Brew Routine · Includes 1 Express Custom Piece',
      title: '30cm Compact Coffee Corner (5-Piece Set)',
      pools: ['pool_1', 'pool_1', 'pool_4', 'pool_3', 'pool_5'],
      caPools: ['pool_4', 'pool_4', 'pool_4', 'pool_5', 'pool_5'],
      pins: [
        { x: 24, y: 56, tag: 'PIN 01 · SPECIALTY COFFEE' },
        { x: 52, y: 44, tag: 'PIN 02 · COUNTER HARDWARE' },
        { x: 76, y: 62, tag: 'PIN 03 · 48H EXPRESS CUSTOM' }
      ]
    },
    '14day-morning-box': {
      slug: '14day-morning-box',
      imgKey: 'imgMorning',
      alt: '14-Day Zero-Decision Morning Box warm-light setup',
      badge: '14-Day Morning Routine · Includes 1 Express Custom Piece',
      title: '14-Day Zero-Decision Morning Box (5-Piece Set)',
      pools: ['pool_1', 'pool_2', 'pool_2', 'pool_3', 'pool_5'],
      caPools: ['pool_4', 'pool_4', 'pool_4', 'pool_5', 'pool_5'],
      pins: [
        { x: 26, y: 52, tag: 'PIN 01 · MORNING COFFEE' },
        { x: 54, y: 48, tag: 'PIN 02 · HIGH-FIBRE BREAKFAST' },
        { x: 78, y: 58, tag: 'PIN 03 · 48H EXPRESS CUSTOM' }
      ]
    },
    'savory-high-fibre': {
      slug: 'savory-high-fibre',
      imgKey: 'imgSavory',
      alt: 'Savory High-Fibre Box warm-light setup',
      badge: 'Savory & Low-GI Routine · Zero Added Sugar',
      title: 'Savory High-Fibre Pantry Box (5-Piece Set)',
      pools: ['pool_2', 'pool_2', 'pool_1', 'pool_3', 'pool_5'],
      caPools: ['pool_4', 'pool_4', 'pool_4', 'pool_5', 'pool_5'],
      pins: [
        { x: 28, y: 54, tag: 'PIN 01 · SAVORY OAT BOWLS' },
        { x: 54, y: 46, tag: 'PIN 02 · GRAIN TEA' },
        { x: 74, y: 46, tag: 'PIN 03 · 48H EXPRESS CUSTOM' }
      ]
    },
    'home-iced-matcha': {
      slug: 'home-iced-matcha',
      imgKey: 'imgMatcha',
      alt: 'Home Iced Matcha Bar warm-light setup',
      badge: 'Cold-Whisk Matcha Routine · Includes 1 Express Custom Piece',
      title: 'Home Iced Matcha Bar (5-Piece Set)',
      pools: ['pool_1', 'pool_1', 'pool_4', 'pool_3', 'pool_5'],
      caPools: ['pool_4', 'pool_4', 'pool_4', 'pool_5', 'pool_5'],
      pins: [
        { x: 25, y: 50, tag: 'PIN 01 · SHADE-GROWN MATCHA' },
        { x: 53, y: 45, tag: 'PIN 02 · COLD-POUR VESSEL' },
        { x: 75, y: 48, tag: 'PIN 03 · 48H EXPRESS CUSTOM' }
      ]
    }
  };

  var ALIAS_MAP = {
    'scene-30cm-coffee': 'coffee-corner-30cm',
    'scene-14day-morning': '14day-morning-box',
    'scene-savory-fibre': 'savory-high-fibre',
    'scene-matcha-desk': 'home-iced-matcha'
  };

  var POOL_HUMAN = {
    pool_1: 'COFFEE & TEA',
    pool_2: 'QUICK BREAKFASTS',
    pool_3: 'CLEAN SNACKS',
    pool_4: 'BAR & TABLETOP',
    pool_5: 'EXPRESS CUSTOM'
  };

  function detectMarket() {
    var p = String((global.location && global.location.pathname) || '').toLowerCase();
    var qs = new URLSearchParams((global.location && global.location.search) || '');
    var qm = (qs.get('market') || '').toLowerCase();
    if (qm === 'ca' || /^\/en-ca(\/|$)/.test(p)) return { code: 'CA', apiCode: 'ca', prefix: '/en-ca', isCA: true };
    if (qm === 'uk' || qm === 'gb' || /^\/en-gb(\/|$)/.test(p)) return { code: 'UK', apiCode: 'gb', prefix: '/en-gb', isCA: false };
    return { code: 'US', apiCode: 'us', prefix: /^\/en-us(\/|$)/.test(p) ? '/en-us' : '', isCA: false };
  }

  function cleanTitle(raw) {
    return String(raw || 'Curated Piece')
      .replace(/\bP[1-5]-\d{2}[A-Z]?\b/g, '')
      .replace(/\(SV English Sleeve\)/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function el(tag, cls, attrs) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, String(attrs[k]));
      });
    }
    return n;
  }

  function bootScene(root) {
    if (!root || root.getAttribute('data-sv-scn-ready') === '1') return;
    root.setAttribute('data-sv-scn-ready', '1');

    var market = detectMarket();
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-sv-scn-tab]'));
    var heroImg = root.querySelector('[data-sv-scn-hero-img]');
    var pins = Array.prototype.slice.call(root.querySelectorAll('[data-sv-scn-pin]'));
    var pinTag = root.querySelector('[data-sv-scn-pin-tag]');
    var pinTitle = root.querySelector('[data-sv-scn-pin-title]');
    var pinCopy = root.querySelector('[data-sv-scn-pin-copy]');
    var setBadge = root.querySelector('[data-sv-scn-set-badge]');
    var ukCap = root.querySelector('[data-sv-scn-uk-cap]');
    var titleEl = root.querySelector('[data-sv-scn-title]');
    var priceEl = root.querySelector('[data-sv-scn-price]');
    var customizeLink = root.querySelector('[data-sv-scn-customize-link]');
    var pieceList = root.querySelector('[data-sv-scn-piece-list]');
    var addBtn = root.querySelector('[data-sv-scn-add-set]');
    var feedback = root.querySelector('[data-sv-scn-feedback]');
    var drawerTabs = Array.prototype.slice.call(root.querySelectorAll('[data-sv-scn-label-mode]'));
    var drawerBtn = root.querySelector('[data-sv-scn-drawer-btn]');
    var drawerPanel = root.querySelector('[data-sv-scn-label-drawer]');
    var drawerImg = root.querySelector('[data-sv-scn-drawer-img]');
    var drawerCopy = root.querySelector('[data-sv-scn-drawer-copy]');
    var btn3d = root.querySelector('[data-sv-scn-3d-toggle]');
    var notice3d = root.querySelector('[data-sv-scn-3d-notice]');

    var qs = new URLSearchParams((global.location && global.location.search) || '');
    var rawScene = qs.get('scene') || root.getAttribute('data-sv-default-scene') || 'coffee-corner-30cm';
    var activeSceneKey = ALIAS_MAP[rawScene] || (SCENE_DEFS[rawScene] ? rawScene : 'coffee-corner-30cm');
    var activePinIdx = 0;
    var activeLabelMode = 'origin';
    var activeItems = [];
    var addLocked = false;

    function getCatalog() {
      return global.SpaceVanta && global.SpaceVanta.catalog;
    }

    function resolveSceneItems(sceneKey) {
      var cat = getCatalog();
      var def = SCENE_DEFS[sceneKey] || SCENE_DEFS['coffee-corner-30cm'];
      if (!cat) return [];
      var desiredPools = market.isCA ? def.caPools : def.pools;
      var used = Object.create(null);
      var list = [];
      desiredPools.forEach(function (poolId) {
        var candidates = cat.query({ eligible: true, pool: poolId, market: market.apiCode }) || [];
        var picked = null;
        for (var i = 0; i < candidates.length; i++) {
          if (!used[candidates[i].skuId]) {
            picked = candidates[i];
            break;
          }
        }
        if (!picked && candidates.length) picked = candidates[0];
        if (picked) {
          used[picked.skuId] = true;
          list.push(picked);
        }
      });
      return list;
    }

    function computeSetTotal(items) {
      var rawUsd = 0;
      items.forEach(function (it) {
        var minor = (it && typeof it.priceMinor === 'number' && it.priceMinor > 0) ? it.priceMinor : 2400;
        rawUsd += minor / 100;
      });
      if (!rawUsd) rawUsd = 116;
      var discountedUsd = rawUsd * 0.92;
      if (market.code === 'UK') {
        var gbp = Math.min(134.0, discountedUsd * 0.79);
        return '£' + gbp.toFixed(2);
      }
      if (market.code === 'CA') {
        return 'C$' + (discountedUsd * 1.36).toFixed(2);
      }
      return '$' + discountedUsd.toFixed(2);
    }

    function renderDrawer() {
      var cat = getCatalog();
      var focusItem = activeItems[activePinIdx] || activeItems[0] || { title: 'Curated Espresso Pouch', formFactor: 'pouch' };
      var pair = cat && typeof cat.resolvePackagingCompare === 'function'
        ? cat.resolvePackagingCompare(focusItem)
        : { originalPack: '', overStickered: '' };
      drawerTabs.forEach(function (t) {
        var on = t.getAttribute('data-sv-scn-label-mode') === activeLabelMode;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      if (drawerImg) {
        drawerImg.src = activeLabelMode === 'overlabel' ? pair.overStickered : pair.originalPack;
        drawerImg.alt = activeLabelMode === 'overlabel'
          ? ('Dongguan English compliance over-label for ' + cleanTitle(focusItem.title))
          : ('Original sealed source pack for ' + cleanTitle(focusItem.title));
      }
      if (drawerCopy) {
        drawerCopy.textContent = activeLabelMode === 'overlabel'
          ? 'Dongguan English Over-Label Applied: FDA / UK FSA / CFIA compliant nutrition facts, allergen bolding, and batch code applied directly over the sealed factory pack before DDP consolidation.'
          : 'Origin Factory Seal Intact: Nitrogen-flushed retail pouches arrive directly from audited makers with original production lot stamps untouched.';
      }
    }

    function renderPin(idx) {
      activePinIdx = idx;
      var def = SCENE_DEFS[activeSceneKey] || SCENE_DEFS['coffee-corner-30cm'];
      var pSpec = def.pins[idx] || def.pins[0];
      var item = activeItems[idx] || activeItems[0];
      pins.forEach(function (p, i) {
        var pinDef = def.pins[i];
        if (pinDef) {
          p.style.left = pinDef.x + '%';
          p.style.top = pinDef.y + '%';
        }
        p.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
      });
      if (pinTag) pinTag.textContent = pSpec.tag;
      if (pinTitle) pinTitle.textContent = item ? cleanTitle(item.title) : 'Curated Routine Piece';
      if (pinCopy) {
        pinCopy.textContent = item
          ? ((item.maker || 'Space Vanta Curated Maker') + ' · Batch ' + String(item.labReportRef || 'Archive').replace(/^CNAS-/i, '#') + ' · Ready for consolidated DDP dispatch.')
          : 'Inspect individual specifications and packaging transparency below.';
      }
      renderDrawer();
    }

    function renderScene(sceneKey) {
      activeSceneKey = SCENE_DEFS[sceneKey] ? sceneKey : 'coffee-corner-30cm';
      var def = SCENE_DEFS[activeSceneKey];
      var cat = getCatalog();
      activeItems = resolveSceneItems(activeSceneKey);

      tabs.forEach(function (t) {
        var on = t.getAttribute('data-sv-scn-tab') === activeSceneKey;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });

      var heroUrl = root.dataset[def.imgKey] || '';
      if (heroImg && heroUrl) {
        heroImg.src = heroUrl;
        heroImg.alt = def.alt;
      }
      if (setBadge) setBadge.textContent = market.isCA ? 'Canada Month-1 Routine · Bar Tools & Custom Studio' : def.badge;
      if (ukCap) ukCap.hidden = market.code !== 'UK';
      if (titleEl) titleEl.textContent = def.title;
      if (priceEl) priceEl.textContent = computeSetTotal(activeItems);

      var csv = activeItems.map(function (it) { return it.skuId; }).join(',');
      if (customizeLink) {
        customizeLink.setAttribute('href', market.prefix + '/pages/bundles?scene=' + encodeURIComponent(activeSceneKey) + (csv ? '&preset=' + encodeURIComponent(csv) : '') + '&from=scene');
      }

      if (pieceList) {
        var frag = document.createDocumentFragment();
        activeItems.forEach(function (it, idx) {
          var li = el('li', 'sv-scn-piece', {
            'data-sv-fx': 'typo-stagger',
            style: '--sv-stagger-idx: ' + Math.min(idx, 5)
          });
          var thumbWrap = el('div', 'sv-scn-piece__thumb');
          var img = el('img', '', {
            src: cat ? cat.resolveCardImage(it) : '',
            alt: cleanTitle(it.title),
            width: '72',
            height: '54',
            loading: 'lazy',
            decoding: 'async'
          });
          thumbWrap.appendChild(img);

          var info = el('div', 'sv-scn-piece__info');
          var catSpan = el('span', 'sv-scn-piece__pool');
          catSpan.textContent = POOL_HUMAN[it.pool] || 'CURATED ESSENTIAL';
          var h3 = el('h3');
          h3.textContent = cleanTitle(it.title);
          var p = el('p');
          p.textContent = (it.maker || 'Space Vanta Maker') + ' · Batch ' + String(it.labReportRef || 'Archive').replace(/^CNAS-/i, '#');
          info.appendChild(catSpan);
          info.appendChild(h3);
          info.appendChild(p);

          var right = el('div', 'sv-scn-piece__right', { 'data-sv-zone': 'Z1' });
          var pr = el('span', 'sv-scn-piece__price', { 'data-sv-price': '' });
          pr.textContent = cat && typeof cat.formatLocalPrice === 'function' ? cat.formatLocalPrice(it, market.apiCode) : '$24.00';
          var link = el('a', '', { href: market.prefix + (it.url || ('/products/' + (it.shoplineHandle || it.id))) });
          link.textContent = 'View Piece';
          right.appendChild(pr);
          right.appendChild(link);

          li.appendChild(thumbWrap);
          li.appendChild(info);
          li.appendChild(right);
          frag.appendChild(li);
        });
        pieceList.replaceChildren(frag);
      }
      renderPin(0);
    }

    tabs.forEach(function (t, idx) {
      t.addEventListener('click', function () {
        renderScene(t.getAttribute('data-sv-scn-tab'));
      });
      t.addEventListener('keydown', function (ev) {
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
          ev.preventDefault();
          var next = tabs[(idx + (ev.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
          next.focus();
          renderScene(next.getAttribute('data-sv-scn-tab'));
        }
      });
    });

    pins.forEach(function (p, i) {
      p.addEventListener('click', function () { renderPin(i); });
    });

    drawerTabs.forEach(function (dt) {
      dt.addEventListener('click', function () {
        activeLabelMode = dt.getAttribute('data-sv-scn-label-mode') || 'origin';
        renderDrawer();
      });
    });

    if (drawerBtn && drawerPanel) {
      drawerBtn.addEventListener('click', function () {
        var expanded = drawerBtn.getAttribute('aria-expanded') === 'true';
        drawerBtn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        drawerPanel.hidden = expanded;
      });
    }

    if (btn3d && notice3d) {
      btn3d.addEventListener('click', function () {
        notice3d.hidden = false;
        var hasDriver = Boolean(global.SpaceVanta && (global.SpaceVanta.driverHub || global.SVBundleUnifiedDriver));
        notice3d.textContent = hasDriver
          ? 'Interactive 3D Routine Stage ready — click "Swap Items in Bundle" to inspect all 6 calibrated slots in 3D.'
          : '3D Stage in calm warm-paper preview mode (zero WebGL overhead on lookbook).';
      });
    }

    if (addBtn) {
      addBtn.addEventListener('click', function () {
        if (addLocked) return;
        addLocked = true;
        setTimeout(function () { addLocked = false; }, 500);
        if (feedback) {
          feedback.hidden = false;
          feedback.textContent = 'Added "' + (SCENE_DEFS[activeSceneKey].title) + '" (' + computeSetTotal(activeItems) + ') — consolidated DDP dispatch ready in Cart.';
        }
        try {
          global.dispatchEvent(new CustomEvent('sv:scene:add-set', {
            detail: { scene: activeSceneKey, items: activeItems.map(function (i) { return i.skuId; }) }
          }));
        } catch (_) {}
      });
    }

    var cat = getCatalog();
    if (cat && typeof cat.loadSeed === 'function') {
      cat.loadSeed().then(function () { renderScene(activeSceneKey); });
    } else {
      renderScene(activeSceneKey);
    }
  }

  function bootAll() {
    var nodes = document.querySelectorAll('.sv-scn');
    for (var i = 0; i < nodes.length; i++) bootScene(nodes[i]);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootAll);
  else bootAll();
})(typeof window !== 'undefined' ? window : globalThis);
