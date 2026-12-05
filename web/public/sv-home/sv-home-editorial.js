/* Space Vanta — POOL-05 Homepage Interactive Editorial & Scene×Bundle Live Fusion Runtime (L5@v02 Wave 1)
 * - Drives interactive Scene×Bundle live SKU deck from SpaceVanta.catalog (CatalogFeedAdapter)
 * - Zero hardcoded fake cards, zero reused bamboo-rack photos, zero corner Lab-Verified badges
 * - Live piece swap inside Home Fusion + URL state handoff (?scene=&preset=&from=home -> /pages/bundles)
 * - On-demand interactive 3D box preview via SVBundleUnifiedDriver (3000ms hard abort silent warm-paper fallback)
 * - Tri-locale URL awareness (/en-us/, /en-gb/, /en-ca/ + CA Month-1 Pool 4+5 non-food lock)
 */
(function (global) {
  'use strict';

  var SCENE_SPECS = {
    'scene-30cm-coffee': {
      slug: 'scene-30cm-coffee',
      badge: 'Ready-to-Brew Routine · Includes 1 Express Custom Piece',
      title: 'A Quiet-Luxury Coffee Bar in Just 30cm of Counter Space.',
      desc: 'Designed for narrow NYC, London, and Toronto apartment counters. Click Swap on any piece below, or open the full six-slot workbench with your lineup pre-loaded.',
      pools: ['pool_1', 'pool_1', 'pool_4', 'pool_5'],
      caPools: ['pool_4', 'pool_4', 'pool_4', 'pool_5']
    },
    'scene-14day-morning': {
      slug: 'scene-14day-morning',
      badge: '14-Day Zero-Decision Routine · Single DDP Parcel',
      title: 'Skip Morning Decision Fatigue. 14 Days of Grab-and-Go Clarity.',
      desc: 'Individually portioned high-fibre oats, espresso sticks, clean desk bites, and a ceramic-lined vessel. Swap any piece live before packing your box.',
      pools: ['pool_1', 'pool_2', 'pool_2', 'pool_3'],
      caPools: ['pool_4', 'pool_4', 'pool_5', 'pool_5']
    },
    'scene-savory-fibre': {
      slug: 'scene-savory-fibre',
      badge: 'Savory & Low-GI Routine · Zero Added Sugar',
      title: 'Balanced Savory Fibre Bowls & Clean Tea—No Midday Crash.',
      desc: 'Warm savory oat bowls paired with roasted grain tea, crisp plant-based snacks, and compact counter vessels. Customize any piece in one click.',
      pools: ['pool_2', 'pool_2', 'pool_1', 'pool_3'],
      caPools: ['pool_4', 'pool_4', 'pool_5', 'pool_5']
    }
  };

  function detectMarket() {
    var path = ((global.location && global.location.pathname) || '').toLowerCase();
    var qs = new URLSearchParams((global.location && global.location.search) || '');
    var qm = (qs.get('market') || '').toLowerCase();
    if (qm === 'ca' || /^\/en-ca(\/|$)/.test(path)) return { code: 'CA', apiCode: 'ca', prefix: '/en-ca', isCA: true };
    if (qm === 'uk' || qm === 'gb' || /^\/en-gb(\/|$)/.test(path)) return { code: 'UK', apiCode: 'gb', prefix: '/en-gb', isCA: false };
    return { code: 'US', apiCode: 'us', prefix: /^\/en-us(\/|$)/.test(path) ? '/en-us' : '', isCA: false };
  }

  function applyKillSwitches() {
    var qs = new URLSearchParams((global.location && global.location.search) || '');
    if (qs.get('sv_season') === 'off') {
      document.documentElement.setAttribute('data-sv-season', 'off');
    }
    if (qs.get('sv_motion') === 'off') {
      document.documentElement.setAttribute('data-sv-motion', 'off');
    }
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

  function initTriLocaleAndCA(market) {
    if (market.code === 'CA') {
      document.querySelectorAll('[data-sv-home-ca-note]').forEach(function (node) {
        node.hidden = false;
      });
    }
    if (market.code === 'UK') {
      document.querySelectorAll('[data-sv-uk-copy]').forEach(function (node) {
        var ukText = node.getAttribute('data-sv-uk-copy');
        if (ukText) node.textContent = ukText;
      });
    }
    if (market.prefix) {
      document.querySelectorAll('[data-sv-market-route]').forEach(function (a) {
        var base = a.getAttribute('data-sv-market-route') || '';
        if (base && base.charAt(0) === '/' && base.indexOf(market.prefix + '/') !== 0) {
          a.setAttribute('href', market.prefix + base);
        }
      });
    }
  }

  function initFusionWorkbenches(market) {
    var sections = document.querySelectorAll('[data-sv-home-fusion]');
    sections.forEach(function (sec) {
      if (sec.getAttribute('data-sv-bound') === 'true') return;
      sec.setAttribute('data-sv-bound', 'true');

      var tabs = Array.prototype.slice.call(sec.querySelectorAll('[data-sv-fusion-tab]'));
      var viewBtns = Array.prototype.slice.call(sec.querySelectorAll('[data-sv-fusion-view]'));
      var deckEl = sec.querySelector('[data-sv-fusion-deck]');
      var view3dEl = sec.querySelector('[data-sv-fusion-3d]');
      var canvasEl = sec.querySelector('[data-sv-fusion-3d-canvas]');
      var fallbackEl = sec.querySelector('[data-sv-fusion-3d-fallback]');
      var fallbackNote = sec.querySelector('[data-sv-fusion-3d-note]');
      var badgeEl = sec.querySelector('[data-sv-fusion-badge]');
      var titleEl = sec.querySelector('[data-sv-fusion-title]');
      var descEl = sec.querySelector('[data-sv-fusion-desc]');
      var statusEl = sec.querySelector('[data-sv-fusion-status]');
      var exploreLink = sec.querySelector('[data-sv-fusion-explore]');
      var bundleLink = sec.querySelector('[data-sv-fusion-bundle-link]');

      if (!tabs.length || !deckEl) return;

      var activeSceneId = tabs[0].getAttribute('data-sv-fusion-tab') || 'scene-30cm-coffee';
      var activeView = 'cards';
      var sceneLineups = Object.create(null);
      var driver3d = null;
      var driverBooting = false;

      function getCatalog() {
        return global.SpaceVanta && global.SpaceVanta.catalog;
      }

      function pickLineupForScene(sceneId) {
        if (sceneLineups[sceneId] && sceneLineups[sceneId].length) return sceneLineups[sceneId];
        var cat = getCatalog();
        if (!cat) return [];
        var spec = SCENE_SPECS[sceneId] || SCENE_SPECS['scene-30cm-coffee'];
        var desiredPools = market.isCA ? spec.caPools : spec.pools;
        var used = Object.create(null);
        var chosen = [];
        desiredPools.forEach(function (poolId) {
          var poolItems = cat.query({ eligible: true, pool: poolId, market: market.apiCode }) || [];
          var pick = null;
          for (var i = 0; i < poolItems.length; i++) {
            if (!used[poolItems[i].skuId]) {
              pick = poolItems[i];
              break;
            }
          }
          if (!pick && poolItems.length) pick = poolItems[0];
          if (pick) {
            used[pick.skuId] = true;
            chosen.push(pick);
          }
        });
        sceneLineups[sceneId] = chosen;
        return chosen;
      }

      function updateLinks(sceneId, lineup) {
        var csv = lineup.map(function (it) { return it.skuId; }).join(',');
        var bHref = market.prefix + '/pages/bundles?scene=' + encodeURIComponent(sceneId)
          + (csv ? '&preset=' + encodeURIComponent(csv) : '') + '&from=home';
        var rHref = market.prefix + '/pages/routines?scene=' + encodeURIComponent(sceneId) + '&from=home';
        if (bundleLink) bundleLink.setAttribute('href', bHref);
        if (exploreLink) exploreLink.setAttribute('href', rHref);
      }

      function sync3dTray(lineup) {
        if (!driver3d || typeof driver3d.mountSlot !== 'function') return;
        var cat = getCatalog();
        var assetBase = sec.getAttribute('data-asset-base') || 'https://assets.spacevanta.com';
        for (var i = 0; i < 6; i++) {
          var it = lineup[i] || null;
          if (!it) {
            if (typeof driver3d.clearSlot === 'function') driver3d.clearSlot(i);
            continue;
          }
          var ra = cat && typeof cat.resolveRenderAsset === 'function' ? cat.resolveRenderAsset(it) : null;
          var glbUrl = (ra && (ra.glbUrl || ra.baseGlbUrl)) || (assetBase + '/assets/bundle/B/mproto-base/SV_MPROTO_BASE_' + (it.formFactor || 'pouch') + '.glb');
          try {
            driver3d.mountSlot(i, {
              skuId: it.skuId,
              title: it.title,
              glbUrl: glbUrl,
              textureUrl: cat ? cat.resolveCardImage(it) : ''
            });
          } catch (_) {}
        }
      }

      function ensure3dDriver(lineup) {
        if (driver3d) {
          sync3dTray(lineup);
          return;
        }
        if (driverBooting) return;
        driverBooting = true;
        var fallbackTimer = setTimeout(function () {
          if (!driver3d) {
            if (canvasEl) canvasEl.hidden = true;
            if (fallbackEl) fallbackEl.hidden = false;
            if (fallbackNote) fallbackNote.textContent = '3D engine timed out (>3000ms) — showing warm-paper calibrated preview.';
          }
        }, 3000);

        var DriverCtor = global.SVBundleUnifiedDriver || (global.SpaceVanta && global.SpaceVanta.SVBundleUnifiedDriver);
        if (!DriverCtor || !canvasEl) {
          clearTimeout(fallbackTimer);
          driverBooting = false;
          if (canvasEl) canvasEl.hidden = true;
          if (fallbackEl) fallbackEl.hidden = false;
          if (fallbackNote) fallbackNote.textContent = 'Interactive 3D view opens in full Bundle Workbench; warm-paper specimen shown here.';
          return;
        }
        try {
          var inst = typeof DriverCtor.create === 'function'
            ? DriverCtor.create(canvasEl, {
                assetBase: sec.getAttribute('data-asset-base') || 'https://assets.spacevanta.com',
                profileUrl: sec.getAttribute('data-profile-url') || ''
              })
            : new DriverCtor(canvasEl, {
                assetBase: sec.getAttribute('data-asset-base') || 'https://assets.spacevanta.com',
                profileUrl: sec.getAttribute('data-profile-url') || ''
              });
          Promise.resolve(inst && typeof inst.ready === 'function' ? inst.ready() : inst)
            .then(function () {
              clearTimeout(fallbackTimer);
              driver3d = inst;
              driverBooting = false;
              if (canvasEl) canvasEl.hidden = false;
              if (fallbackEl) fallbackEl.hidden = true;
              sync3dTray(lineup);
            })
            .catch(function () {
              clearTimeout(fallbackTimer);
              driverBooting = false;
              if (canvasEl) canvasEl.hidden = true;
              if (fallbackEl) fallbackEl.hidden = false;
            });
        } catch (_) {
          clearTimeout(fallbackTimer);
          driverBooting = false;
          if (canvasEl) canvasEl.hidden = true;
          if (fallbackEl) fallbackEl.hidden = false;
        }
      }

      function renderScene(sceneId) {
        activeSceneId = sceneId;
        var spec = SCENE_SPECS[sceneId] || SCENE_SPECS['scene-30cm-coffee'];
        var cat = getCatalog();
        var lineup = pickLineupForScene(sceneId);

        tabs.forEach(function (t) {
          var on = t.getAttribute('data-sv-fusion-tab') === sceneId;
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          t.tabIndex = on ? 0 : -1;
        });

        if (badgeEl) badgeEl.textContent = market.isCA ? 'Canada Month-1 Focus · Bar Tools & Custom Studio' : spec.badge;
        if (titleEl) titleEl.textContent = spec.title;
        if (descEl) descEl.textContent = spec.desc;

        var frag = document.createDocumentFragment();
        if (!lineup.length) {
          var empty = el('p', 'sv-he-fusion-empty');
          empty.textContent = 'Catalog lineup loading — open Bundle Workbench to browse all essentials.';
          frag.appendChild(empty);
        } else {
          lineup.forEach(function (item, idx) {
            var card = el('article', 'sv-he-sku-card', { 'data-sv-sku-card': item.skuId });
            var imgWrap = el('div', 'sv-he-sku-card__media');
            var img = el('img', '', {
              src: cat ? cat.resolveCardImage(item) : '',
              alt: item.title,
              width: '320',
              height: '240',
              loading: 'lazy',
              decoding: 'async'
            });
            imgWrap.appendChild(img);

            var body = el('div', 'sv-he-sku-card__body');
            var title = el('h4', 'sv-he-sku-card__title');
            title.textContent = item.title;

            var maker = el('p', 'sv-he-sku-card__meta');
            maker.textContent = item.maker || 'Curated Daily Essential';

            var foot = el('div', 'sv-he-sku-card__foot', { 'data-sv-zone': 'Z1' });
            var price = el('span', 'sv-he-sku-card__price', { 'data-sv-price': '' });
            price.textContent = cat && typeof cat.formatLocalPrice === 'function' ? cat.formatLocalPrice(item, market.apiCode) : '';

            var swapBtn = el('button', 'sv-he-sku-card__swap', { type: 'button' });
            swapBtn.textContent = 'Swap Piece';
            swapBtn.addEventListener('click', function () {
              if (!cat) return;
              var poolItems = cat.query({ eligible: true, pool: item.pool, market: market.apiCode }) || [];
              if (poolItems.length <= 1) return;
              var curPos = -1;
              for (var k = 0; k < poolItems.length; k++) {
                if (poolItems[k].skuId === item.skuId) { curPos = k; break; }
              }
              var nextItem = poolItems[(curPos + 1) % poolItems.length];
              lineup[idx] = nextItem;
              sceneLineups[sceneId] = lineup.slice();
              if (statusEl) {
                statusEl.textContent = 'Swapped slot ' + (idx + 1) + ' to "' + nextItem.title + '". Ready to carry into Bundle Workbench.';
              }
              renderScene(sceneId);
            });

            foot.appendChild(price);
            foot.appendChild(swapBtn);
            body.appendChild(title);
            body.appendChild(maker);
            body.appendChild(foot);
            card.appendChild(imgWrap);
            card.appendChild(body);
            frag.appendChild(card);
          });
        }
        deckEl.replaceChildren(frag);
        updateLinks(sceneId, lineup);
        if (activeView === '3d') ensure3dDriver(lineup);
      }

      tabs.forEach(function (t, idx) {
        t.addEventListener('click', function () {
          renderScene(t.getAttribute('data-sv-fusion-tab'));
        });
        t.addEventListener('keydown', function (ev) {
          if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
            ev.preventDefault();
            var next = tabs[(idx + (ev.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
            next.focus();
            renderScene(next.getAttribute('data-sv-fusion-tab'));
          }
        });
      });

      viewBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeView = btn.getAttribute('data-sv-fusion-view') || 'cards';
          viewBtns.forEach(function (b) {
            b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
          });
          if (activeView === '3d') {
            deckEl.hidden = true;
            if (view3dEl) view3dEl.hidden = false;
            ensure3dDriver(pickLineupForScene(activeSceneId));
          } else {
            deckEl.hidden = false;
            if (view3dEl) view3dEl.hidden = true;
          }
        });
      });

      var cat = getCatalog();
      if (cat && typeof cat.loadSeed === 'function') {
        cat.loadSeed().then(function () {
          renderScene(activeSceneId);
        });
      } else {
        renderScene(activeSceneId);
      }
    });
  }

  function probeShippingIntelligence(market) {
    var slot = document.querySelector('[data-sv-home-ddp-live]');
    if (!slot) return;
    var dna = document.querySelector('[data-sv-dna]');
    var endpoint = dna ? (dna.getAttribute('data-endpoint-shipping') || '').trim() : '';
    if (!endpoint || !/^https?:\/\//.test(endpoint)) {
      slot.hidden = true;
      return;
    }
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (ctrl) ctrl.abort();
    }, 3000);

    fetch(endpoint.replace(/\/+$/, '') + '/markets', {
      method: 'GET',
      credentials: 'omit',
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (r) {
        clearTimeout(timer);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        if (!data || typeof data !== 'object') {
          slot.hidden = true;
          return;
        }
        var label = market.code === 'UK'
          ? 'Live UK DDP route active · VAT & duties included before dispatch'
          : (market.code === 'CA'
            ? 'Live Canada DDP route active · Bar tools & Custom Studio open'
            : 'Live US DDP route active · Duties & taxes included at checkout');
        slot.textContent = label;
        slot.hidden = false;
      })
      .catch(function () {
        clearTimeout(timer);
        slot.hidden = true;
      });
  }

  function boot() {
    applyKillSwitches();
    var market = detectMarket();
    initTriLocaleAndCA(market);
    initFusionWorkbenches(market);
    probeShippingIntelligence(market);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
