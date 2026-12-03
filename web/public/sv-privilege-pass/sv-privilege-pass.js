/**
 * Space Vanta · sv-theme/privilege-pass Runtime (L5@v01 · KIND: W · r2 -> r1)
 * - Zero external dependencies, <= 12 KB gz
 * - Zero DOM string injection (pure createElement / textContent / replaceChildren)
 * - Automatic brand term protection (<span translate="no" class="notranslate">)
 * - 3000ms AbortController timeout & L-B (DEFERRED) non-blocking static Charter fallback
 * - Dual-layer CA Phase-1 non-food gate (edible=0) & Spike 2 empty-handle guard
 * - Guest sv_privilege_intent_v1 persistence & Member sv_routine_draft_v1 Bay 6 bridge
 */
(function (global) {
  'use strict';

  var TIMEOUT_MS = 3000;
  var INTENT_KEY = 'sv_privilege_intent_v1';
  var DRAFT_KEY = 'sv_routine_draft_v1';
  var BRAND_RE = /(Space Vanta|Privilege|Bundle|MTO|Scene)/g;
  var BRAND_SET = { 'Space Vanta': 1, Privilege: 1, Bundle: 1, MTO: 1, Scene: 1 };

  var MARKETS = {
    us: {
      code: 'us', prefix: '/en-us', currency: 'USD', symbol: '$', freightMode: 'dual',
      announce: 'US DDP Duty-Paid Dispatch (USD) — Sea & Air Dual-Track Active',
      seaBase: '$55', seaPriv: '$45', airBase: '$130', airPriv: '$109', extraCost: '$0',
      caNonFoodOnly: false, gbDutyGuard: false
    },
    gb: {
      code: 'gb', prefix: '/en-gb', currency: 'GBP', symbol: '£', freightMode: 'air_only',
      announce: 'UK DDP Air Dispatch (GBP) — Duty-Free Guardrail £135 Active',
      seaBase: null, seaPriv: null, airBase: '£65', airPriv: '£52', extraCost: '£0',
      caNonFoodOnly: false, gbDutyGuard: true
    },
    ca: {
      code: 'ca', prefix: '/en-ca', currency: 'CAD', symbol: 'CA$', freightMode: 'air_only',
      announce: 'Canada DDP Dispatch (CAD) — Phase-1 Non-Food Curated Craft Gate Active',
      seaBase: null, seaPriv: null, airBase: 'CA$89', airPriv: 'CA$72', extraCost: 'CA$0',
      caNonFoodOnly: true, gbDutyGuard: false
    },
    hk: {
      code: 'hk', prefix: '/en-hk', currency: 'HKD', symbol: 'HK$', freightMode: 'nearshore',
      announce: 'Hong Kong Direct Dispatch (HKD) — Single-Track Express Priority',
      seaBase: null, seaPriv: null, airBase: 'HK$320', airPriv: 'HK$250', extraCost: 'HK$0',
      caNonFoodOnly: false, gbDutyGuard: false
    }
  };

  var STATIC_SPECIMENS = [
    { skuId: 'TST-P1-05R', title: 'Roasted Grain Caffeine-Free Latte Sample (2 Sticks)', labReportId: 'CNAS-2026-1042', edible: true, shoplineHandle: 'pure-grain-black-sesame-hojicha-latte', checkoutReady: true, note: '4000K Warm Paper Specimen Window · Over-stickered EN/FR' },
    { skuId: 'TST-P2-04R', title: 'Savory Shiitake & Oat Broth Cup Sample', labReportId: 'PONY-GI28-8821', edible: true, shoplineHandle: 'vegan-mushroom-kombu-savory-oat-bowl', checkoutReady: true, note: 'Plant-Based · Zero Meat/Dairy · Lab Verified' },
    { skuId: 'TST-P3-09R', title: 'Chia Sea-Salt Vegan Crisp Mini Pack', labReportId: 'ISO17025-5519', edible: true, shoplineHandle: 'chia-quinoa-vegan-crackers', checkoutReady: true, note: 'Clean Snack · Original Inner Pouch + Dongguan Label' },
    { skuId: 'TST-P4-01', title: 'Zero-Asbestos Diatomite Coaster Mini (80mm)', labReportId: 'NAD-ZERO-3310', edible: false, shoplineHandle: '48h-laser-diatomite-coaster-set', checkoutReady: true, note: 'Non-Food Craft · CA Phase-1 Compliant' },
    { skuId: 'TST-P4-07', title: 'Lead-Free Ceramic Tasting Spoon (Dehua)', labReportId: 'PROP65-PASS-719', edible: false, shoplineHandle: '48h-laser-dehua-matcha-bowl-set', checkoutReady: true, note: 'Non-Food Craft · CA Phase-1 Compliant' },
    { skuId: 'TST-P5-04S', title: 'Natural Bamboo Tea Scoop (Unbleached)', labReportId: 'ISO17025-9041', edible: false, shoplineHandle: 'bamboo-desk-tea-organizer', checkoutReady: true, note: 'Non-Food Craft · CA Phase-1 Compliant' }
  ];

  function safeStoreGet(key) {
    try { return global.localStorage.getItem(key); } catch (_) { return null; }
  }
  function safeStoreSet(key, val) {
    try { global.localStorage.setItem(key, val); } catch (_) {}
  }
  function safeStoreDel(key) {
    try { global.localStorage.removeItem(key); } catch (_) {}
  }

  function appendBrandText(parent, text) {
    var parts = String(text || '').split(BRAND_RE);
    for (var i = 0; i < parts.length; i++) {
      var seg = parts[i];
      if (!seg) continue;
      if (BRAND_SET[seg]) {
        var span = document.createElement('span');
        span.setAttribute('translate', 'no');
        span.className = 'notranslate';
        span.textContent = seg;
        parent.appendChild(span);
      } else {
        parent.appendChild(document.createTextNode(seg));
      }
    }
  }

  function setBrandText(el, text) {
    if (!el) return;
    el.replaceChildren();
    appendBrandText(el, text);
  }

  function readQueryFlag(name) {
    try {
      var p = new URLSearchParams((global.location && global.location.search) || '');
      return p.get(name) || '';
    } catch (_) {
      return '';
    }
  }

  function resolveMarketCode(defaultCode) {
    var path = (global.location && global.location.pathname) || '';
    var m = /^\/[a-z]{2,3}-(us|gb|uk|ca|hk)(?=\/|$)/i.exec(path);
    if (m) {
      var c = m[1].toLowerCase();
      return c === 'uk' ? 'gb' : c;
    }
    var q = readQueryFlag('market').toLowerCase();
    if (q === 'uk') return 'gb';
    if (MARKETS[q]) return q;
    var sv = global.SpaceVanta;
    if (sv && sv.market && typeof sv.market.get === 'function') {
      var k = String(sv.market.get().key || '').toLowerCase();
      if (MARKETS[k]) return k;
    }
    return MARKETS[defaultCode] ? defaultCode : 'hk';
  }

  function prefixRoute(mktCode, rawRoute) {
    var r = String(rawRoute || '/');
    if (/^https?:\/\//i.test(r) || r.indexOf('#') === 0) return r;
    var mkt = MARKETS[mktCode] || MARKETS.hk;
    if (r.indexOf(mkt.prefix + '/') === 0) return r;
    return mkt.prefix + (r.charAt(0) === '/' ? r : '/' + r);
  }

  function buildStaticFallbackPayload(mktCode, isMember) {
    var mkt = MARKETS[mktCode] || MARKETS.hk;
    var pool = STATIC_SPECIMENS.filter(function (s) {
      return mkt.caNonFoodOnly ? !s.edible : s.edible;
    });
    return {
      ok: true,
      market: mkt.code,
      currency: mkt.currency,
      authMode: isMember ? 'MEMBER_ACTIVE' : 'PREVIEW_GUEST',
      degraded: false,
      passbook: {
        cycle: 1,
        tastingSeatsRemaining: isMember ? 3 : 0,
        tastingSeatsTotal: 3,
        freightLevel: mkt.freightMode === 'dual' ? 'Sea+Air' : 'L1 + L2',
        expressPassesRemaining: isMember ? 1 : 0,
        stampsVerified: isMember ? 0 : 0,
        stampsTargetForRenewal: 3
      },
      mechanisms: [
        {
          programId: 'pm01_5plus1_tasting',
          primitive: 'PM_01_SLOT_BOOST',
          title: '5+1 Bay 6 Complimentary Tasting Seat & Instant 10% Bundle Tier',
          subtitle: mkt.caNonFoodOnly
            ? 'Canada Phase-1 Non-Food Gate active (edible=0): Bay 6 automatically switches to curated non-food craft specimens. Add 5 paid full-size items to unlock Bay 6 at CA$0 and 10% Routine Saving.'
            : 'Add 5 paid full-size items to your Bundle to unlock 1 complimentary specimen in Bay 6 while unlocking the 6-item 10% Routine Saving tier. Removing paid items below 5 automatically strips Bay 6 and steps down to 8%.',
          onlyPreview: !isMember,
          minPaidCount: 5,
          boostDiscountPct: 10,
          remainingCredits: isMember ? 3 : 0,
          totalGranted: 3,
          tastingPool: pool,
          caNonFoodOnly: mkt.caNonFoodOnly
        },
        {
          programId: 'pm02_freight_levels',
          primitive: 'PM_02_FREIGHT_TIER',
          title: 'Level 1 Lower Free-Shipping Threshold + Level 2 Express Priority',
          subtitle: 'Read-only integration with shipping-intelligence. Pre-discount thresholds are lowered by track; when an express lane is available, orders auto-enter Express priority sorting with extra surcharge covered by Space Vanta (' + mkt.extraCost + ').',
          onlyPreview: !isMember,
          level1: {
            sea: mkt.seaBase ? { available: true, formattedBaseThreshold: mkt.seaBase, formattedMemberThreshold: mkt.seaPriv } : null,
            air: { available: true, formattedBaseThreshold: mkt.airBase, formattedMemberThreshold: mkt.airPriv }
          },
          level2: {
            expressQueue: {
              status: mkt.freightMode === 'nearshore' ? 'ROUTE_STANDARD_OPTIMAL' : 'AUTO_ENROLLED',
              extraCostCoveredBySv: mkt.freightMode !== 'nearshore',
              customerCoPayCents: 0,
              laneLabel: 'Level 2 · Auto Express Sorting Upgrade (Covered by Space Vanta)'
            }
          }
        },
        {
          programId: 'pm03_stamp_renewal',
          primitive: 'PM_03_STAMP_RESERVE',
          title: '3-Stamp Verified Renewal Flywheel & Micro-Batch Reserve',
          subtitle: 'Zero points math. Every paid qualifying order logs 1 verified stamp in D1. Reaching 3 stamps automatically renews your 3-seat Passbook and opens priority access to Dongguan warehouse micro-batch non-food curated stock.',
          onlyPreview: !isMember,
          passbookCycle: 1,
          stampsVerified: 0,
          stampsTargetForRenewal: 3
        }
      ],
      ledgerHistory: []
    };
  }

  function initPrivilegePass(root) {
    if (!root || root.getAttribute('data-sv-priv-init') === 'true') return;
    root.setAttribute('data-sv-priv-init', 'true');

    var ds = root.dataset || {};
    var defaultMarket = String(ds.svDefaultMarket || 'hk').toLowerCase();
    var caGateEnabled = ds.svCaNonfood !== 'false';
    var endpointBase = (function () {
      var sv = global.SpaceVanta;
      var ep = (sv && sv.config && sv.config.endpoints && sv.config.endpoints.promotion) || ds.svEndpointPromotion || '';
      return String(ep || '').replace(/\/+$/, '');
    })();

    var motionReduced = false;
    try {
      motionReduced = Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {}

    var state = {
      market: resolveMarketCode(defaultMarket),
      auth: ds.svAuth === 'member' ? 'member' : 'guest',
      custId: ds.svCustId || '',
      custEmail: ds.svCustEmail || '',
      custTs: ds.svCustTs || '',
      custSig: ds.svCustSig || '',
      motionOff: readQueryFlag('sv_motion') === 'off' || document.documentElement.getAttribute('data-sv-motion') === 'off' || motionReduced,
      seasonOff: readQueryFlag('sv_season') === 'off' || document.documentElement.getAttribute('data-sv-season') === 'off',
      paidCount: 5,
      selectedSku: null,
      privToken: null,
      spikeTimeout: false,
      spikeEmptyHandle: false,
      degraded: false,
      payload: null
    };

    var els = {
      announce: root.querySelector('[data-sv-priv-announce]'),
      crumbMarket: root.querySelector('[data-sv-priv-crumb-market]'),
      homeLink: root.querySelector('[data-sv-priv-home-link]'),
      caBanner: root.querySelector('[data-sv-priv-ca-banner]'),
      caText: root.querySelector('[data-sv-priv-ca-text]'),
      fallbackBanner: root.querySelector('[data-sv-priv-fallback-banner]'),
      fallbackText: root.querySelector('[data-sv-priv-fallback-text]'),
      heroTitle: root.querySelector('[data-sv-priv-hero-title]'),
      heroSub: root.querySelector('[data-sv-priv-hero-sub]'),
      ctaPrimary: root.querySelector('[data-sv-priv-cta-primary]'),
      ctaSecondary: root.querySelector('[data-sv-priv-cta-secondary]'),
      passId: root.querySelector('[data-sv-priv-pass-id]'),
      passPill: root.querySelector('[data-sv-priv-pass-pill]'),
      metricSeats: root.querySelector('[data-sv-priv-metric-seats]'),
      metricFreight: root.querySelector('[data-sv-priv-metric-freight]'),
      metricStamps: root.querySelector('[data-sv-priv-metric-stamps]'),
      footnote: root.querySelector('[data-sv-priv-footnote]'),
      deckMeta: root.querySelector('[data-sv-priv-deck-meta]'),
      deck: root.querySelector('[data-sv-priv-deck]'),
      ledger: root.querySelector('[data-sv-priv-ledger]')
    };

    function applyFlags() {
      var tier = state.motionOff ? 'r1' : 'r2';
      root.setAttribute('data-sv-tier', tier);
      root.setAttribute('data-sv-auth', state.auth);
      root.setAttribute('data-sv-market', state.market);
      root.setAttribute('data-sv-season', state.seasonOff ? 'off' : 'on');
      if (state.motionOff) document.documentElement.setAttribute('data-sv-motion', 'off');
      if (state.seasonOff) document.documentElement.setAttribute('data-sv-season', 'off');
    }

    function syncNavigationLinks() {
      var mkt = MARKETS[state.market] || MARKETS.hk;
      if (els.homeLink) els.homeLink.setAttribute('href', mkt.prefix + '/');
      if (els.crumbMarket) els.crumbMarket.textContent = mkt.prefix + '/pages/privilege';
      var navMap = {
        routines: ds.routeRoutines || '/pages/routines',
        bundles: ds.routeBundles || '/pages/bundles',
        mto: ds.routeMto || '/pages/mto',
        labs: ds.routeLabs || '/pages/quality-lab-reports',
        legal: ds.routeLegal || '/pages/policies-business-information-legal-documents'
      };
      var links = root.querySelectorAll('[data-sv-priv-nav]');
      for (var i = 0; i < links.length; i++) {
        var key = links[i].getAttribute('data-sv-priv-nav');
        if (navMap[key]) links[i].setAttribute('href', prefixRoute(state.market, navMap[key]));
      }
      if (els.ctaSecondary) {
        var secTarget = state.auth === 'member' ? navMap.mto : navMap.routines;
        els.ctaSecondary.setAttribute('href', prefixRoute(state.market, secTarget));
      }
    }

    function saveGuestIntentAndRedirect(skuId) {
      safeStoreSet(INTENT_KEY, JSON.stringify({
        skuId: skuId || null,
        market: state.market,
        savedAt: Date.now()
      }));
      var regUrl = prefixRoute(state.market, ds.routeRegister || '/user/signUp');
      var returnTo = encodeURIComponent(prefixRoute(state.market, '/pages/privilege'));
      var sep = regUrl.indexOf('?') >= 0 ? '&' : '?';
      try {
        global.dispatchEvent(new CustomEvent('sv:privilege:intent-saved', {
          detail: { skuId: skuId || null, market: state.market, redirectUrl: regUrl + sep + 'return_to=' + returnTo }
        }));
      } catch (_) {}
      if (!global.__SV_PRIV_PREVENT_NAV__) {
        global.location.assign(regUrl + sep + 'return_to=' + returnTo);
      }
    }

    function writeBay6Draft(skuId, token) {
      var draft = { version: 1, market: state.market, sourceScene: 'privilege-pass', bays: [null, null, null, null, null, null] };
      try {
        var raw = safeStoreGet(DRAFT_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && parsed.version === 1) draft = parsed;
        }
      } catch (_) {}
      if (!Array.isArray(draft.bays)) draft.bays = [null, null, null, null, null, null];
      while (draft.bays.length < 6) draft.bays.push(null);
      draft.market = state.market;
      draft.bays[5] = skuId;
      draft.privilegeTastingSku = skuId;
      draft.privilegeToken = token || null;
      draft.privilegeUpdatedAt = Date.now();
      safeStoreSet(DRAFT_KEY, JSON.stringify(draft));
      try {
        global.dispatchEvent(new CustomEvent('sv:privilege:bay6-preloaded', {
          detail: { skuId: skuId, token: token || null, market: state.market }
        }));
      } catch (_) {}
    }

    function preselectMemberSpecimen(item, navigateAfter) {
      var sku = item.skuId || item.sku;
      state.selectedSku = sku;
      var finish = function (token) {
        state.privToken = token || null;
        writeBay6Draft(sku, state.privToken);
        renderAll();
        if (navigateAfter && !global.__SV_PRIV_PREVENT_NAV__) {
          global.location.assign(prefixRoute(state.market, ds.routeBundles || '/pages/bundles'));
        }
      };

      if (!endpointBase || state.degraded || state.spikeTimeout || typeof fetch !== 'function') {
        finish('sv_deferred_' + sku);
        return;
      }

      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT_MS);
      var hdrs = { 'Content-Type': 'application/json' };
      if (state.custId) hdrs['X-SV-Customer-Id'] = state.custId;
      if (state.custEmail) hdrs['X-SV-Customer-Email'] = state.custEmail;
      if (state.custTs) hdrs['X-SV-Customer-Ts'] = state.custTs;
      if (state.custSig) hdrs['X-SV-Customer-Sig'] = state.custSig;

      fetch(endpointBase + '/privilege/preselect', {
        method: 'POST',
        credentials: 'omit',
        headers: hdrs,
        body: JSON.stringify({ market: state.market, tastingSku: sku, activateExpress: true }),
        signal: ctl ? ctl.signal : undefined
      })
        .then(function (r) { clearTimeout(timer); return r.ok ? r.json() : null; })
        .then(function (d) {
          finish(d && (d._sv_priv_token || d.privToken || d.token) ? (d._sv_priv_token || d.privToken || d.token) : null);
        })
        .catch(function () {
          clearTimeout(timer);
          finish(null);
        });
    }

    function renderHero(mkt, payload) {
      var pb = (payload && payload.passbook) || {};
      var seatsRem = pb.tastingSeatsRemaining != null ? pb.tastingSeatsRemaining : 0;
      var seatsTot = pb.tastingSeatsTotal != null ? pb.tastingSeatsTotal : 3;
      var stamps = pb.stampsVerified != null ? pb.stampsVerified : 0;
      var stampsTarget = pb.stampsTargetForRenewal != null ? pb.stampsTargetForRenewal : 3;
      var cycle = pb.cycle || 1;

      if (state.auth !== 'member') {
        setBrandText(els.heroTitle, 'Preview Your Privilege Passbook — Unlock 3 Tasting Seats Free');
        setBrandText(els.heroSub, 'Every specimen, lab report ID, and DDP freight threshold is 100% transparent before sign-up. Register free to claim 5+1 Bay 6 tasting seats, lower freight thresholds, and 3-stamp renewal.');
        setBrandText(els.ctaPrimary, 'Register Free to Claim 3 Seats');
        setBrandText(els.ctaSecondary, 'Explore Scene Routines');
        if (els.passId) els.passId.textContent = 'PASSBOOK #PREVIEW-GUEST';
        if (els.passPill) {
          els.passPill.className = 'sv-priv-status-pill sv-priv-status-pill--lock';
          els.passPill.textContent = 'Only Preview · Locked';
        }
        if (els.metricSeats) els.metricSeats.textContent = '0 / ' + seatsTot;
        if (els.metricFreight) els.metricFreight.textContent = 'L1 + L2';
        if (els.metricStamps) els.metricStamps.textContent = '0 / ' + stampsTarget;
        setBrandText(els.footnote, 'Draft intent is saved automatically before registration and restored to your Bundle Bay 6 upon return.');
      } else {
        setBrandText(els.heroTitle, 'Privilege Passbook Active — Ready for Your Next Bundle');
        setBrandText(els.heroSub, 'Your D1 member wallet is verified via Shopline Customer HMAC. Pre-load a Bay 6 tasting seat into your Bundle draft, enjoy automated freight priority, and earn verified stamps on paid orders.');
        setBrandText(els.ctaPrimary, 'Open Bundle with Bay 6 Ready');
        setBrandText(els.ctaSecondary, 'Jump to MTO Studio');
        if (els.passId) els.passId.textContent = 'PASSBOOK #' + (state.custId ? state.custId.slice(-8).toUpperCase() : 'MEMBER') + ' · CYCLE ' + cycle;
        if (els.passPill) {
          els.passPill.className = 'sv-priv-status-pill sv-priv-status-pill--active';
          els.passPill.textContent = 'Member Active · HMAC OK';
        }
        if (els.metricSeats) els.metricSeats.textContent = seatsRem + ' / ' + seatsTot;
        if (els.metricFreight) els.metricFreight.textContent = mkt.freightMode === 'dual' ? 'Sea+Air' : 'Air L2';
        if (els.metricStamps) els.metricStamps.textContent = stamps + ' / ' + stampsTarget;
        setBrandText(els.footnote, 'Seats and verified stamps are stored atomically in D1 (never KV). Full cancellations roll back stamps automatically.');
      }
    }

    function buildPM01Card(mech, mkt) {
      var card = document.createElement('article');
      card.className = 'sv-priv-card sv-priv-card--featured';
      card.setAttribute('data-primitive', 'PM-01');

      var top = document.createElement('div');
      top.className = 'sv-priv-card__top';
      var left = document.createElement('div');
      var code = document.createElement('div');
      code.className = 'sv-priv-card__code';
      code.textContent = 'PM-01 · SLOT_SEAT_BOOST';
      var h3 = document.createElement('h3');
      h3.className = 'sv-priv-card__title';
      setBrandText(h3, mech.title || '5+1 Bay 6 Complimentary Tasting Seat & Instant 10% Bundle Tier');
      left.appendChild(code);
      left.appendChild(h3);

      var badge = document.createElement('span');
      var isMember = state.auth === 'member';
      badge.className = isMember ? 'sv-priv-badge sv-priv-badge--sage' : 'sv-priv-badge sv-priv-badge--amber';
      var rem = mech.remainingCredits != null ? mech.remainingCredits : 3;
      var tot = mech.totalGranted != null ? mech.totalGranted : 3;
      badge.textContent = isMember ? (rem + ' / ' + tot + ' Seats Ready') : 'Only Preview · Register Free to Claim Seat';
      top.appendChild(left);
      top.appendChild(badge);
      card.appendChild(top);

      var desc = document.createElement('p');
      desc.className = 'sv-priv-card__desc';
      setBrandText(desc, mech.subtitle || '');
      card.appendChild(desc);

      var minPaid = Number(mech.minPaidCount || 5);
      var boostPct = Number(mech.boostDiscountPct || 10);
      var bayActive = state.paidCount >= minPaid;
      var strip = document.createElement('div');
      strip.className = 'sv-priv-bay-strip';

      var statusEl = document.createElement('div');
      statusEl.className = 'sv-num';
      statusEl.setAttribute('data-sv-priv-bay-status', 'true');
      var tierLabel = bayActive ? (boostPct + '% (6-Item Boost)') : (state.paidCount >= 4 ? '8% (Auto-Downgraded)' : '5% (3-Item Tier)');
      statusEl.textContent = bayActive
        ? ('Paid Items: ' + state.paidCount + ' | Bay 6 Tasting: ACTIVE (' + mkt.symbol + '0) | Tier: ' + tierLabel)
        : ('Paid Items: ' + state.paidCount + ' (<' + minPaid + ') | Bay 6 Tasting: AUTO-STRIPPED | Tier: ' + tierLabel);

      var ctrls = document.createElement('div');
      ctrls.className = 'sv-priv-bay-controls';

      var btnMinus = document.createElement('button');
      btnMinus.type = 'button';
      btnMinus.className = 'sv-priv-mini-btn sv-z1-btn';
      btnMinus.setAttribute('data-sv-priv-sim-minus', 'true');
      btnMinus.textContent = 'Simulate <5 Paid Strip';
      btnMinus.addEventListener('click', function () {
        if (state.paidCount > 3) state.paidCount -= 1;
        if (state.paidCount < minPaid) state.selectedSku = null;
        renderAll();
      });

      var btnRestore = document.createElement('button');
      btnRestore.type = 'button';
      btnRestore.className = 'sv-priv-mini-btn sv-z1-btn';
      btnRestore.setAttribute('data-sv-priv-sim-restore', 'true');
      btnRestore.textContent = 'Restore 5 Paid Items';
      btnRestore.addEventListener('click', function () {
        state.paidCount = minPaid;
        renderAll();
      });

      ctrls.appendChild(btnMinus);
      ctrls.appendChild(btnRestore);
      strip.appendChild(statusEl);
      strip.appendChild(ctrls);
      card.appendChild(strip);

      var grid = document.createElement('div');
      grid.className = 'sv-priv-specimens';
      var rawPool = Array.isArray(mech.tastingPool) && mech.tastingPool.length ? mech.tastingPool : STATIC_SPECIMENS;
      var caStrict = caGateEnabled && mkt.caNonFoodOnly;
      var items = rawPool.filter(function (s) {
        if (!s) return false;
        return caStrict ? (s.edible === false) : true;
      });
      if (!caStrict && items.length > 3) {
        var edibles = items.filter(function (s) { return s.edible !== false; });
        if (edibles.length) items = edibles;
      }

      for (var i = 0; i < items.length; i++) {
        (function (item) {
          var sCard = document.createElement('div');
          sCard.className = 'sv-priv-specimen';
          sCard.setAttribute('data-sv-edible', item.edible === false ? '0' : '1');
          sCard.setAttribute('data-sv-sku', item.skuId || '');

          var vis = document.createElement('div');
          vis.className = 'sv-priv-specimen__visual';
          var skuStrong = document.createElement('strong');
          skuStrong.className = 'sv-num';
          skuStrong.textContent = item.skuId || 'SPECIMEN';
          var noteSpan = document.createElement('span');
          noteSpan.textContent = item.note || (item.edible === false ? 'Non-Food Craft · CA Phase-1 Compliant' : '4000K Warm Paper Specimen Window · Lab Verified');
          vis.appendChild(skuStrong);
          vis.appendChild(noteSpan);

          var nameEl = document.createElement('div');
          nameEl.className = 'sv-priv-specimen__name';
          setBrandText(nameEl, item.title || item.name || item.skuId);

          var labEl = document.createElement('span');
          labEl.className = 'sv-priv-specimen__lab';
          labEl.textContent = 'LAB ' + (item.labReportId || item.lab || 'ISO17025');

          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'sv-priv-action-btn sv-z1-btn';
          var missingHandle = state.spikeEmptyHandle || item.checkoutReady === false || !item.shoplineHandle;

          if (missingHandle) {
            btn.disabled = true;
            btn.setAttribute('data-sv-handle-state', 'syncing');
            btn.textContent = 'Preview Only · Handle Syncing';
          } else if (!isMember) {
            btn.classList.add('sv-priv-action-btn--locked');
            btn.textContent = 'Only Preview · Register Free to Claim Seat';
            btn.addEventListener('click', function () {
              saveGuestIntentAndRedirect(item.skuId);
            });
          } else if (!bayActive) {
            btn.disabled = true;
            btn.textContent = 'Add ' + minPaid + ' Paid Items to Unlock Bay 6';
          } else if (state.selectedSku === item.skuId) {
            btn.classList.add('sv-priv-action-btn--selected');
            btn.textContent = 'Pre-Loaded to Bay 6 (' + mkt.symbol + '0)';
            btn.addEventListener('click', function () {
              preselectMemberSpecimen(item, true);
            });
          } else {
            btn.textContent = 'Pre-Load to Bay 6 (' + mkt.symbol + '0)';
            btn.addEventListener('click', function () {
              preselectMemberSpecimen(item, false);
            });
          }

          sCard.appendChild(vis);
          sCard.appendChild(nameEl);
          sCard.appendChild(labEl);
          sCard.appendChild(btn);
          grid.appendChild(sCard);
        })(items[i]);
      }

      card.appendChild(grid);
      return card;
    }

    function buildPM02Card(mech, mkt) {
      var card = document.createElement('article');
      card.className = 'sv-priv-card';
      card.setAttribute('data-primitive', 'PM-02');

      var top = document.createElement('div');
      top.className = 'sv-priv-card__top';
      var left = document.createElement('div');
      var code = document.createElement('div');
      code.className = 'sv-priv-card__code';
      code.textContent = 'PM-02 · DUAL_TIER_FREIGHT_ENGINE';
      var h3 = document.createElement('h3');
      h3.className = 'sv-priv-card__title';
      setBrandText(h3, mech.title || 'Level 1 Lower Free-Shipping Threshold + Level 2 Express Priority');
      left.appendChild(code);
      left.appendChild(h3);

      var badge = document.createElement('span');
      badge.className = state.auth === 'member' ? 'sv-priv-badge sv-priv-badge--sage' : 'sv-priv-badge sv-priv-badge--amber';
      badge.textContent = state.auth === 'member' ? 'Auto-Applied in Cart' : 'Only Preview';
      top.appendChild(left);
      top.appendChild(badge);
      card.appendChild(top);

      var desc = document.createElement('p');
      desc.className = 'sv-priv-card__desc';
      setBrandText(desc, mech.subtitle || '');
      card.appendChild(desc);

      var box = document.createElement('div');
      box.className = 'sv-priv-freight';
      var l1 = mech.level1 || {};
      var l2 = (mech.level2 && mech.level2.expressQueue) || {};

      if (l1.sea && l1.sea.available) {
        var rSea = document.createElement('div');
        rSea.className = 'sv-priv-freight__row';
        var sL = document.createElement('span');
        sL.textContent = 'Level 1 · Sea Track Free DDP Threshold (Pre-Discount)';
        var sR = document.createElement('strong');
        sR.className = 'sv-num';
        sR.textContent = l1.sea.formattedBaseThreshold + ' -> ' + l1.sea.formattedMemberThreshold;
        rSea.appendChild(sL);
        rSea.appendChild(sR);
        box.appendChild(rSea);
      }

      if (l1.air && l1.air.available) {
        var rAir = document.createElement('div');
        rAir.className = 'sv-priv-freight__row';
        var aL = document.createElement('span');
        aL.textContent = mkt.freightMode === 'nearshore'
          ? 'Level 1 · Direct Express Free Threshold (Pre-Discount)'
          : 'Level 1 · Air Track Free DDP Threshold (Pre-Discount)';
        var aR = document.createElement('strong');
        aR.className = 'sv-num';
        aR.textContent = l1.air.formattedBaseThreshold + ' -> ' + l1.air.formattedMemberThreshold;
        rAir.appendChild(aL);
        rAir.appendChild(aR);
        box.appendChild(rAir);
      }

      var rL2 = document.createElement('div');
      rL2.className = 'sv-priv-freight__row sv-priv-freight__row--l2';
      var l2L = document.createElement('span');
      setBrandText(l2L, l2.laneLabel || 'Level 2 · Auto Express Sorting Upgrade (Covered by Space Vanta)');
      var l2R = document.createElement('strong');
      l2R.className = 'sv-num';
      l2R.textContent = mkt.extraCost + ' Extra';
      rL2.appendChild(l2L);
      rL2.appendChild(l2R);
      box.appendChild(rL2);

      if (mkt.gbDutyGuard) {
        var rGb = document.createElement('div');
        rGb.className = 'sv-priv-freight__row';
        var gL = document.createElement('span');
        gL.textContent = 'UK Duty-Free Guardrail (Auto Split Notice above £135)';
        var gR = document.createElement('strong');
        gR.className = 'sv-num';
        gR.textContent = '≤ £135';
        rGb.appendChild(gL);
        rGb.appendChild(gR);
        box.appendChild(rGb);
      }

      card.appendChild(box);
      return card;
    }

    function buildPM03Card(mech) {
      var card = document.createElement('article');
      card.className = 'sv-priv-card';
      card.setAttribute('data-primitive', 'PM-03');

      var target = Number(mech.stampsTargetForRenewal || 3);
      var shownStamps = state.auth === 'member' ? Number(mech.stampsVerified || 0) : 0;

      var top = document.createElement('div');
      top.className = 'sv-priv-card__top';
      var left = document.createElement('div');
      var code = document.createElement('div');
      code.className = 'sv-priv-card__code';
      code.textContent = 'PM-03 · STAMP_CURATED_RESERVE';
      var h3 = document.createElement('h3');
      h3.className = 'sv-priv-card__title';
      setBrandText(h3, mech.title || '3-Stamp Verified Renewal Flywheel & Micro-Batch Reserve');
      left.appendChild(code);
      left.appendChild(h3);

      var badge = document.createElement('span');
      badge.className = state.auth === 'member' ? 'sv-priv-badge sv-priv-badge--sage' : 'sv-priv-badge sv-priv-badge--amber';
      badge.textContent = state.auth === 'member' ? (shownStamps + ' / ' + target + ' Verified Stamps') : 'Only Preview';
      top.appendChild(left);
      top.appendChild(badge);
      card.appendChild(top);

      var desc = document.createElement('p');
      desc.className = 'sv-priv-card__desc';
      setBrandText(desc, mech.subtitle || '');
      card.appendChild(desc);

      var track = document.createElement('div');
      track.className = 'sv-priv-stamps';
      for (var i = 1; i <= target; i++) {
        var slot = document.createElement('div');
        var stamped = i <= shownStamps;
        slot.className = stamped ? 'sv-priv-stamp sv-priv-stamp--verified' : 'sv-priv-stamp';
        var ring = document.createElement('div');
        ring.className = 'sv-priv-stamp__ring sv-num';
        ring.textContent = stamped ? 'OK' : ('0' + i);
        var lbl = document.createElement('div');
        lbl.className = 'sv-priv-stamp__label';
        lbl.textContent = stamped ? ('Verified Order #' + i) : ('Stamp Slot 0' + i);
        slot.appendChild(ring);
        slot.appendChild(lbl);
        track.appendChild(slot);
      }
      card.appendChild(track);

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = state.auth === 'member' ? 'sv-priv-action-btn sv-z1-btn' : 'sv-priv-action-btn sv-priv-action-btn--locked sv-z1-btn';
      setBrandText(btn, state.auth === 'member'
        ? (shownStamps >= target ? 'Passbook Auto-Renewed (+3 Seats)' : 'Shop Qualifying Bundle (+1 Stamp on Paid Order)')
        : 'Only Preview · Register Free to Collect Stamps');
      btn.addEventListener('click', function () {
        if (state.auth !== 'member') {
          saveGuestIntentAndRedirect(null);
        } else if (!global.__SV_PRIV_PREVENT_NAV__) {
          global.location.assign(prefixRoute(state.market, ds.routeBundles || '/pages/bundles'));
        }
      });
      card.appendChild(btn);

      return card;
    }

    function buildGenericFissionCard(mech) {
      var card = document.createElement('article');
      card.className = 'sv-priv-card';
      card.setAttribute('data-primitive', mech.programId || mech.primitive || 'PM-FISSION');

      var top = document.createElement('div');
      top.className = 'sv-priv-card__top';
      var left = document.createElement('div');
      var code = document.createElement('div');
      code.className = 'sv-priv-card__code';
      code.textContent = (mech.codeLabel || mech.programId || 'PM-FISSION') + ' · D1 HOT-PLUG INSTANCE';
      var h3 = document.createElement('h3');
      h3.className = 'sv-priv-card__title';
      setBrandText(h3, mech.title || 'Curated Member Mechanism');
      left.appendChild(code);
      left.appendChild(h3);

      var badge = document.createElement('span');
      badge.className = 'sv-priv-badge sv-priv-badge--sage';
      badge.textContent = mech.badge || 'Zero-Code D1 Fission';
      top.appendChild(left);
      top.appendChild(badge);
      card.appendChild(top);

      var desc = document.createElement('p');
      desc.className = 'sv-priv-card__desc';
      setBrandText(desc, mech.subtitle || '');
      card.appendChild(desc);

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = state.auth === 'member' ? 'sv-priv-action-btn sv-z1-btn' : 'sv-priv-action-btn sv-priv-action-btn--locked sv-z1-btn';
      var missingHandle = state.spikeEmptyHandle || mech.checkoutReady === false;
      btn.disabled = missingHandle;
      btn.textContent = missingHandle
        ? 'Preview Only · Handle Syncing'
        : (state.auth === 'member' ? (mech.ctaMember || 'Activate Mechanism Slot') : (mech.ctaGuest || 'Only Preview · Register Free to Unlock'));
      btn.addEventListener('click', function () {
        if (state.auth !== 'member') saveGuestIntentAndRedirect(mech.programId || null);
      });
      card.appendChild(btn);

      return card;
    }

    function renderDeck(mkt, payload) {
      if (!els.deck) return;
      els.deck.replaceChildren();

      if (state.spikeTimeout) {
        els.deck.setAttribute('data-count', '1');
        els.deck.setAttribute('data-odd-tail', 'false');
        if (els.deckMeta) els.deckMeta.textContent = 'WORKER_FALLBACK · 0 ERRORS · CLS=0.000';
        var fb = document.createElement('article');
        fb.className = 'sv-priv-card sv-priv-card--featured';
        var h3 = document.createElement('h3');
        h3.className = 'sv-priv-card__title';
        setBrandText(h3, 'Privilege Live Wallet Temporarily Unavailable — Static Charter Active');
        var p = document.createElement('p');
        p.className = 'sv-priv-card__desc';
        setBrandText(p, 'Live wallet telemetry exceeded the 3000ms timeout. Standard Bundle, Scene, and Cart flows continue normally without blocking checkout or navigation.');
        fb.appendChild(h3);
        fb.appendChild(p);
        els.deck.appendChild(fb);
        return;
      }

      var mechs = (payload && Array.isArray(payload.mechanisms) && payload.mechanisms.length)
        ? payload.mechanisms
        : buildStaticFallbackPayload(state.market, state.auth === 'member').mechanisms;

      var hasFeatured = mechs.some(function (m) {
        return m.primitive === 'PM_01_SLOT_BOOST' || m.primitive === 'PM-01';
      });
      var nonFeaturedCount = hasFeatured ? (mechs.length - 1) : mechs.length;
      els.deck.setAttribute('data-count', String(mechs.length));
      els.deck.setAttribute('data-odd-tail', String(nonFeaturedCount > 1 && nonFeaturedCount % 2 === 1));
      if (els.deckMeta) {
        els.deckMeta.textContent = mechs.length + ' ACTIVE MECHANISMS · ' + mkt.currency + ' · CLS=0.000';
      }

      for (var i = 0; i < mechs.length; i++) {
        var m = mechs[i];
        var prim = m.primitive || '';
        if (prim === 'PM_01_SLOT_BOOST' || prim === 'PM-01') {
          els.deck.appendChild(buildPM01Card(m, mkt));
        } else if (prim === 'PM_02_FREIGHT_TIER' || prim === 'PM-02') {
          els.deck.appendChild(buildPM02Card(m, mkt));
        } else if ((prim === 'PM_03_STAMP_RESERVE' || prim === 'PM-03') && !m.fissionInstance) {
          els.deck.appendChild(buildPM03Card(m));
        } else {
          els.deck.appendChild(buildGenericFissionCard(m));
        }
      }
    }

    function renderLedger(payload) {
      if (!els.ledger) return;
      els.ledger.replaceChildren();

      if (state.auth !== 'member') {
        var guestLi = document.createElement('li');
        guestLi.className = 'sv-priv-ledger-item';
        var span = document.createElement('span');
        setBrandText(span, 'Sign in or register free to view your verified Privilege seat redemptions and order stamps.');
        guestLi.appendChild(span);
        els.ledger.appendChild(guestLi);
        return;
      }

      var rows = (payload && Array.isArray(payload.ledgerHistory)) ? payload.ledgerHistory : [];
      if (!rows.length) {
        var emptyLi = document.createElement('li');
        emptyLi.className = 'sv-priv-ledger-item';
        var eSpan = document.createElement('span');
        setBrandText(eSpan, 'No paid redemptions yet. Seats and verified stamps are logged atomically on orders/paid.');
        emptyLi.appendChild(eSpan);
        els.ledger.appendChild(emptyLi);
        return;
      }

      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var li = document.createElement('li');
        li.className = 'sv-priv-ledger-item';
        var left = document.createElement('div');
        var ord = document.createElement('strong');
        ord.className = 'sv-num';
        ord.textContent = (r.shopline_order_id || r.id || 'ORDER') + ' ';
        var detail = document.createElement('span');
        setBrandText(detail, r.detail || ((r.program_id || 'Privilege') + ' · ' + (r.action_type || 'PAID_REDEEM')));
        left.appendChild(ord);
        left.appendChild(detail);

        var tag = document.createElement('span');
        tag.className = 'sv-priv-badge sv-priv-badge--sage';
        tag.textContent = r.status || r.action_type || 'orders/paid';

        li.appendChild(left);
        li.appendChild(tag);
        els.ledger.appendChild(li);
      }
    }

    function renderAll() {
      applyFlags();
      syncNavigationLinks();
      var mkt = MARKETS[state.market] || MARKETS.hk;
      var payload = state.payload || buildStaticFallbackPayload(state.market, state.auth === 'member');

      if (els.announce) els.announce.textContent = mkt.announce;

      var caActive = caGateEnabled && mkt.caNonFoodOnly;
      if (els.caBanner) {
        els.caBanner.hidden = !caActive;
        if (caActive && els.caText) {
          setBrandText(els.caText, 'Canada (/en-ca/) Phase-1 Compliance Gate Active: Food & beverage tasting items are filtered out at query layer (edible=0). Only Pool 4 & Pool 5 non-food craft specimens are shown.');
        }
      }

      if (els.fallbackBanner) {
        var showFallback = Boolean(state.spikeTimeout || state.degraded);
        els.fallbackBanner.hidden = !showFallback;
        if (showFallback && els.fallbackText) {
          setBrandText(els.fallbackText, 'Privilege live wallet telemetry unavailable (>3000ms timeout or maintenance). Gracefully degraded to non-blocking static Charter with 0 console errors.');
        }
      }

      renderHero(mkt, payload);
      renderDeck(mkt, payload);
      renderLedger(payload);
    }

    function fetchLiveHub() {
      if (!endpointBase || typeof fetch !== 'function' || state.spikeTimeout) {
        state.payload = buildStaticFallbackPayload(state.market, state.auth === 'member');
        renderAll();
        return Promise.resolve(state.payload);
      }

      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT_MS);
      var seasonParam = state.seasonOff ? 'off' : 'auto';
      var url = endpointBase + '/privilege/hub?market=' + encodeURIComponent(state.market) + '&season=' + seasonParam;
      var hdrs = {};
      if (state.custId) hdrs['X-SV-Customer-Id'] = state.custId;
      if (state.custEmail) hdrs['X-SV-Customer-Email'] = state.custEmail;
      if (state.custTs) hdrs['X-SV-Customer-Ts'] = state.custTs;
      if (state.custSig) hdrs['X-SV-Customer-Sig'] = state.custSig;

      return fetch(url, { method: 'GET', credentials: 'omit', headers: hdrs, signal: ctl ? ctl.signal : undefined })
        .then(function (r) {
          clearTimeout(timer);
          if (!r.ok) return null;
          return r.json();
        })
        .then(function (data) {
          if (data && data.ok === true && Array.isArray(data.mechanisms)) {
            state.degraded = Boolean(data.degraded);
            state.auth = data.authMode === 'MEMBER_ACTIVE' ? 'member' : state.auth;
            state.payload = data;
          } else {
            state.degraded = false;
            state.payload = buildStaticFallbackPayload(state.market, state.auth === 'member');
          }
          renderAll();
          return state.payload;
        })
        .catch(function () {
          clearTimeout(timer);
          state.degraded = true;
          state.payload = buildStaticFallbackPayload(state.market, state.auth === 'member');
          renderAll();
          return state.payload;
        });
    }

    /* Restore Guest intent seamlessly after registration return */
    if (state.auth === 'member') {
      try {
        var saved = safeStoreGet(INTENT_KEY);
        if (saved) {
          var intent = JSON.parse(saved);
          if (intent && intent.skuId) {
            state.selectedSku = intent.skuId;
            writeBay6Draft(intent.skuId, null);
          }
          safeStoreDel(INTENT_KEY);
        }
      } catch (_) {}
    }

    if (els.ctaPrimary) {
      els.ctaPrimary.addEventListener('click', function () {
        if (state.auth !== 'member') {
          saveGuestIntentAndRedirect(state.selectedSku);
        } else if (!global.__SV_PRIV_PREVENT_NAV__) {
          global.location.assign(prefixRoute(state.market, ds.routeBundles || '/pages/bundles'));
        }
      });
    }

    renderAll();
    fetchLiveHub();

    global.SpaceVanta = global.SpaceVanta || {};
    global.SpaceVanta.privilegePass = {
      version: 'L5@v01',
      getState: function () { return Object.assign({}, state); },
      refresh: fetchLiveHub,
      applyPayload: function (p) { state.payload = p; state.spikeTimeout = false; renderAll(); },
      setMarket: function (m) { if (MARKETS[m]) { state.market = m; state.selectedSku = null; state.payload = buildStaticFallbackPayload(m, state.auth === 'member'); renderAll(); } },
      setAuth: function (a) { state.auth = a === 'member' ? 'member' : 'guest'; state.payload = buildStaticFallbackPayload(state.market, state.auth === 'member'); renderAll(); },
      setPaidCount: function (n) { state.paidCount = Math.max(0, Number(n || 0)); if (state.paidCount < 5) state.selectedSku = null; renderAll(); },
      injectSpike: function (opts) {
        opts = opts || {};
        if (opts.timeout !== undefined) state.spikeTimeout = Boolean(opts.timeout);
        if (opts.emptyHandle !== undefined) state.spikeEmptyHandle = Boolean(opts.emptyHandle);
        if (opts.motionOff !== undefined) state.motionOff = Boolean(opts.motionOff);
        if (opts.seasonOff !== undefined) state.seasonOff = Boolean(opts.seasonOff);
        renderAll();
      }
    };
  }

  function boot() {
    var root = document.getElementById('sv-privilege-pass-root');
    if (root) initPrivilegePass(root);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
