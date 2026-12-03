/**
 * SpaceVanta Bundle Atelier Desk Controller (web/public/sv-bundle-desk/sv-bundle-workspace.js · L5@v01)
 * - ZERO HTML string injection (strict <template> clone + textContent / setAttribute)
 * - Consumes SpaceVanta.catalog (CatalogFeedAdapter + PATCH-v02.1 blind-plug dynamic SKUs) & SVRoutineDraft
 * - 5% (3 items) / 8% (4-5 items + Privilege) / 10% (6 full bays) tier calculation + crossPoolLimit <= 2
 * - Dietary conflict analyzer (Nut-Free / Caffeine-Free / 0g Added Sugar / 100% Plant-Based) + 1-click same-pool swap
 * - Tap-to-Snap 180ms bay pulse + G-0 read-only T4-A/B inspection cabin (llmCallsCount === 0)
 * - Z1 Add This Bundle: 0ms async dispatch + >=250ms 3-click idempotency lock + parallel <=480ms seal sweep (0ms when motion off)
 */
(function (global) {
  'use strict';

  var CROSS_POOL_LIMIT = 2;
  var WARM_MONTHS = [5, 6, 7, 8, 9];
  var IDEMPOTENCY_MS = 280;
  var MARKET_META = {
    us: { currency: 'USD $ · DDP', overlabel: 'US 21 CFR compliant English nutrition & ingredient sleeve applied at Dongguan hub.' },
    gb: { currency: 'GBP £ · DDP', overlabel: 'UK FSA compliant allergen-bold English sleeve applied at Dongguan hub.' },
    ca: { currency: 'CAD C$ · DDP', overlabel: 'Canada CFIA bilingual English/French compliance sleeve applied at Dongguan hub.' },
    hk: { currency: 'USD $ · DDP', overlabel: 'Destination English compliance over-label applied at Dongguan hub.' }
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
      overlabel: meta.overlabel,
      prefix: m ? '/' + m[1] + '-' + m[2] : ((gm && gm.prefix) || '')
    };
  }

  function resolveWarmSeason(qs) {
    if (qs.sv_season === 'off') return false;
    if (qs.sv_test_season === 'warm') return true;
    if (qs.sv_test_season === 'cool') return false;
    return WARM_MONTHS.indexOf(new Date().getMonth() + 1) >= 0;
  }

  function isMotionOff(qs) {
    var dna = document.querySelector('[data-sv-dna]');
    var fxEnabled = dna ? dna.getAttribute('data-fx-enabled') !== 'false' : true;
    var fxPage = dna ? dna.getAttribute('data-fx-page') !== 'false' : true;
    var mql = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;
    return qs.sv_motion === 'off' || !fxEnabled || !fxPage || Boolean(mql && mql.matches);
  }

  function buildUrl(prefix, route) {
    if (!route) return prefix || '/';
    if (/^https?:\/\//i.test(route)) return route;
    var clean = route.charAt(0) === '/' ? route : '/' + route;
    if (prefix && clean.indexOf(prefix + '/') !== 0) return prefix + clean;
    return clean;
  }

  function bootBundleDesk() {
    var root = document.querySelector('[data-sv-module="sv_bundle_atelier_desk_v01"]');
    if (!root || root.getAttribute('data-sv-bd-ready') === 'true') return;
    root.setAttribute('data-sv-bd-ready', 'true');

    var qs = parseQuery();
    var market = resolveMarket();
    var warm = resolveWarmSeason(qs);
    var motionOff = isMotionOff(qs);
    if (motionOff) {
      document.documentElement.setAttribute('data-sv-motion', 'off');
      document.body.classList.add('sv-bd-motion-off');
    }

    var Draft = global.SVRoutineDraft;
    var catalog = (global.SpaceVanta && global.SpaceVanta.catalog) || null;

    var state = {
      bays: [null, null, null, null, null, null],
      activePool: market.isCA ? 'pool_4' : 'pool_1',
      activeDiet: null,
      focusedBay: 0,
      sourceSceneTitle: '',
      submitting: false,
      lastClickTs: 0,
      llmCallsCount: 0
    };

    // Hydrate header market & routes
    var curChip = root.querySelector('[data-sv-bd-currency-chip]');
    if (curChip) curChip.textContent = market.currency;
    var caBanner = root.querySelector('[data-sv-bd-ca-banner]');
    if (caBanner) caBanner.hidden = !market.isCA;
    var seasonEcho = root.querySelector('[data-sv-bd-season-echo]');
    if (seasonEcho) seasonEcho.hidden = !warm;

    var mtoRoute = buildUrl(market.prefix, root.getAttribute('data-sv-mto-route') || '/pages/mto');
    var labRoute = buildUrl(market.prefix, root.getAttribute('data-sv-lab-route') || '/pages/quality-lab-reports');
    var routinesRoute = buildUrl(market.prefix, root.getAttribute('data-sv-routines-route') || '/pages/routines');

    var routinesLink = root.querySelector('[data-sv-bd-routines-link]');
    if (routinesLink) routinesLink.setAttribute('href', routinesRoute);
    var labLink = root.querySelector('[data-sv-bd-lab-link]');
    if (labLink) labLink.setAttribute('href', labRoute);
    var inspLabLink = root.querySelector('[data-sv-inspect-lab-link]');
    if (inspLabLink) inspLabLink.setAttribute('href', labRoute);
    var mtoLink = root.querySelector('[data-sv-bd-mto-link]');
    if (mtoLink) mtoLink.setAttribute('href', mtoRoute);

    if (qs.sv_missing_worker === '1') {
      var pw = root.querySelector('[data-sv-bd-passport-wrap]');
      if (pw) pw.hidden = true;
    }

    // Hide edible pool tabs on /en-ca/
    var poolTabs = Array.prototype.slice.call(root.querySelectorAll('[data-sv-pool-tab]'));
    poolTabs.forEach(function (tab) {
      var isEdible = tab.getAttribute('data-sv-edible-pool') === 'true';
      tab.hidden = market.isCA && isEdible;
      tab.setAttribute('aria-selected', tab.getAttribute('data-sv-pool-tab') === state.activePool ? 'true' : 'false');
    });

    function getAllItems() {
      var items = [];
      if (catalog && typeof catalog.query === 'function') {
        var q = catalog.query({ eligible: 'bundle', market: market.code, season: warm ? 'warm' : 'cool' });
        items = Array.isArray(q) ? q : ((q && Array.isArray(q.items)) ? q.items : []);
      }
      if (!items.length && Draft) {
        if (typeof Draft.getCatalogItems === 'function') {
          items = Draft.getCatalogItems() || [];
        } else if (Array.isArray(Draft.CATALOG)) {
          items = Draft.CATALOG.slice();
        }
      }
      // Merge any dynamically registered catalog items so blind-plug PATCH-v02.1 SKUs always appear
      if (catalog && typeof catalog.getAll === 'function') {
        var extra = catalog.getAll() || [];
        var seen = Object.create(null);
        items.forEach(function (it) { if (it && it.id) seen[it.id] = true; });
        extra.forEach(function (it) {
          if (it && it.id && !seen[it.id]) {
            items.push(it);
            seen[it.id] = true;
          }
        });
      }
      if (market.isCA) {
        items = items.filter(function (it) {
          return it && (it.pool === 'pool_4' || it.pool === 'pool_5') && it.edible !== true;
        });
      }
      return items;
    }

    function getItemById(id) {
      if (!id) return null;
      var targetId = (warm && String(id).toLowerCase() === 'p3-03') ? 'p3-06' : id;
      var all = getAllItems();
      for (var i = 0; i < all.length; i++) {
        if (all[i].id === targetId || (all[i].skuId && all[i].skuId.toLowerCase() === String(targetId).toLowerCase())) {
          return all[i];
        }
      }
      if (catalog && typeof catalog.getById === 'function') {
        var c = catalog.getById(targetId);
        if (c) return c;
      }
      if (Draft && typeof Draft.getItem === 'function') {
        return Draft.getItem(targetId);
      }
      return null;
    }

    function loadInitialDraft() {
      try {
        var raw = global.localStorage.getItem('sv_routine_draft_v1');
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.bays) && parsed.bays.length) {
            state.sourceSceneTitle = parsed.sourceSceneTitle || parsed.sourceSceneId || '';
            for (var i = 0; i < 6; i++) {
              var bid = parsed.bays[i];
              var rec = bid ? getItemById(bid) : null;
              if (rec && (!market.isCA || rec.pool === 'pool_4' || rec.pool === 'pool_5')) {
                state.bays[i] = rec.id;
              }
            }
            if (state.bays.some(Boolean)) {
              if (state.sourceSceneTitle) {
                state.focusedBay = 5;
              }
              return;
            }
          }
        }
      } catch (_e) {}
      // Default calibrated starter bays
      var defaults = market.isCA ? ['p4-01', 'p4-02', 'p5-04'] : ['p1-01', 'p2-01', 'p3-05'];
      defaults.forEach(function (id, idx) {
        var rec = getItemById(id);
        if (rec) state.bays[idx] = rec.id;
      });
    }

    function persistDraft() {
      var filled = state.bays.filter(Boolean);
      var payload = {
        version: 2,
        source: 'bundle_atelier_desk',
        sourceSceneTitle: state.sourceSceneTitle,
        market: market.code,
        bays: state.bays.slice(0, 6),
        count: filled.length,
        updatedAt: Date.now()
      };
      try {
        global.localStorage.setItem('sv_routine_draft_v1', JSON.stringify(payload));
      } catch (_e) {}
    }

    function computeCrossPoolCount() {
      var counts = Object.create(null);
      var primary = null;
      var maxC = 0;
      state.bays.forEach(function (id) {
        var it = getItemById(id);
        if (!it) return;
        counts[it.pool] = (counts[it.pool] || 0) + 1;
        if (counts[it.pool] > maxC) {
          maxC = counts[it.pool];
          primary = it.pool;
        }
      });
      var cross = 0;
      state.bays.forEach(function (id) {
        var it = getItemById(id);
        if (it && primary && it.pool !== primary) cross += 1;
      });
      return { primary: primary, cross: cross };
    }

    function findDietConflicts() {
      if (!state.activeDiet) return [];
      var out = [];
      state.bays.forEach(function (id, idx) {
        var it = getItemById(id);
        if (!it) return;
        var tags = it.dietTags || it.diet || [];
        if (tags.indexOf(state.activeDiet) < 0) {
          out.push({ bayIndex: idx, item: it });
        }
      });
      return out;
    }

    function findCompliantAlternative(item) {
      if (!item || !state.activeDiet) return null;
      var all = getAllItems();
      // Prefer P3-09R when swapping nut conflicts in pool_3
      if (item.pool === 'pool_3' && state.activeDiet === 'nut-free') {
        var preferred = getItemById('p3-09r');
        if (preferred) return preferred;
      }
      for (var i = 0; i < all.length; i++) {
        var c = all[i];
        var tags = c.dietTags || c.diet || [];
        if (c.pool === item.pool && c.id !== item.id && tags.indexOf(state.activeDiet) >= 0) {
          return c;
        }
      }
      return null;
    }

    function renderInspectionCabin() {
      var it = getItemById(state.bays[state.focusedBay]) || getItemById(state.bays.find(Boolean));
      var titleEl = root.querySelector('[data-sv-inspect-sku-title]');
      var labBadge = root.querySelector('[data-sv-inspect-lab-badge]');
      var originEl = root.querySelector('[data-sv-inspect-origin]');
      var overEl = root.querySelector('[data-sv-inspect-overlabel]');
      var tierEl = root.querySelector('[data-sv-inspect-render-tier]');

      if (!it) {
        if (titleEl) titleEl.textContent = 'Bay 0' + (state.focusedBay + 1) + ' · Open';
        if (labBadge) labBadge.textContent = 'G-0 Read-Only · Ready';
        if (originEl) originEl.textContent = 'Select any specimen below to inspect its sealed origin pack and destination compliance sleeve.';
        if (overEl) overEl.textContent = market.overlabel;
        if (tierEl) tierEl.textContent = 'Render Tier: stand-by · G-0 LLM Calls: ' + state.llmCallsCount;
        return;
      }

      if (titleEl) titleEl.textContent = 'Bay 0' + (state.focusedBay + 1) + ' · ' + it.skuId + ' ' + it.title;
      if (labBadge) labBadge.textContent = 'G-0 Read-Only · ' + (it.labReportRef || it.lab || 'CNAS-VERIFIED');
      if (originEl) originEl.textContent = 'Origin sealed by ' + (it.maker || 'Verified Partner Workshop') + ' (' + (it.formFactor || 'craft_box') + ').';
      if (overEl) overEl.textContent = market.overlabel;
      var tierLabel = it.renderTier === 'hero_3d'
        ? 'hero_3d (dedicated .glb)'
        : 'auto_mproto (SV_MPROTO_BASE_' + (it.formFactor || 'craft_box') + '.glb)';
      if (tierEl) tierEl.textContent = 'Render Tier: ' + tierLabel + ' · G-0 LLM Calls: ' + state.llmCallsCount;
    }

    function syncTrayVisuals(conflicts) {
      var conflictSet = Object.create(null);
      conflicts.forEach(function (c) { conflictSet[c.bayIndex] = true; });

      var bayNodes = root.querySelectorAll('[data-sv-bay-index]');
      for (var i = 0; i < bayNodes.length; i++) {
        var idx = Number(bayNodes[i].getAttribute('data-sv-bay-index'));
        var it = getItemById(state.bays[idx]);
        var nameEl = bayNodes[i].querySelector('[data-sv-bay-name]');
        if (nameEl) nameEl.textContent = it ? (it.skuId + ' · ' + it.title) : 'Open Bay';
        bayNodes[i].setAttribute('data-sv-conflict', conflictSet[idx] ? 'true' : 'false');
        bayNodes[i].setAttribute('data-sv-focused', idx === state.focusedBay ? 'true' : 'false');
      }
    }

    function renderZ1AndTiers() {
      var filledItems = state.bays.map(getItemById).filter(Boolean);
      var count = filledItems.length;
      var conflicts = findDietConflicts();
      var crossInfo = computeCrossPoolCount();

      // Source scene echo
      var echoEl = root.querySelector('[data-sv-bd-source-echo]');
      if (echoEl) {
        echoEl.hidden = !state.sourceSceneTitle;
        if (state.sourceSceneTitle) echoEl.textContent = 'Inherited from Scene: ' + state.sourceSceneTitle;
      }

      // Tier steps & fill bar
      var tierLevel = count >= 6 ? 3 : (count >= 4 ? 2 : (count >= 3 ? 1 : 0));
      var pct = Math.min(100, Math.round((count / 6) * 100));
      var fillEl = root.querySelector('[data-sv-bd-tier-fill]');
      if (fillEl) fillEl.style.width = pct + '%';

      var tierNodes = root.querySelectorAll('[data-sv-bd-tier]');
      for (var t = 0; t < tierNodes.length; t++) {
        var tv = Number(tierNodes[t].getAttribute('data-sv-bd-tier'));
        tierNodes[t].setAttribute('data-active', tv === tierLevel ? 'true' : 'false');
      }

      var cpEl = root.querySelector('[data-sv-bd-crosspool-note]');
      if (cpEl) {
        cpEl.textContent = 'Cross-pool slots used: ' + crossInfo.cross + ' / ' + CROSS_POOL_LIMIT + (crossInfo.cross > CROSS_POOL_LIMIT ? ' (Limit exceeded)' : '');
      }

      var bay6El = root.querySelector('[data-sv-bd-bay6-status]');
      if (bay6El) {
        if (count >= 6) {
          bay6El.textContent = 'Bay 06 (T3-B): Full Box 10% Routine Saving Unlocked' + (market.code === 'us' ? ' + Air Co-Pay Waived' : '');
        } else if (count >= 4) {
          bay6El.textContent = 'Bay 06 (T3-A): +$0 Privilege Bonus Tasting Unlocked';
        } else {
          bay6El.textContent = 'Bay 06 (T3-A): Add 4+ items for +$0 Privilege Bonus';
        }
      }

      // Dietary conflict banner
      var cBanner = root.querySelector('[data-sv-conflict-banner]');
      var cText = root.querySelector('[data-sv-conflict-text]');
      if (cBanner && cText) {
        if (conflicts.length > 0) {
          var names = conflicts.map(function (c) { return 'Bay 0' + (c.bayIndex + 1) + ' (' + c.item.skuId + ')'; }).join(', ');
          cText.textContent = 'Dietary conflict with ' + state.activeDiet + ': ' + names + '.';
          cBanner.hidden = false;
        } else {
          cBanner.hidden = true;
        }
      }

      // Z1 slots list via <template>
      var slotList = root.querySelector('[data-sv-z1-slots]');
      var slotTpl = root.querySelector('[data-sv-bd-z1-slot-tpl]');
      if (slotList && slotTpl && slotTpl.content) {
        while (slotList.firstChild) slotList.removeChild(slotList.firstChild);
        state.bays.forEach(function (bid, idx) {
          var it = getItemById(bid);
          var frag = slotTpl.content.cloneNode(true);
          var numEl = frag.querySelector('[data-slot="num"]');
          var nameEl = frag.querySelector('[data-slot="name"]');
          var rmBtn = frag.querySelector('[data-slot="rm"]');
          if (numEl) numEl.textContent = '0' + (idx + 1);
          if (nameEl) nameEl.textContent = it ? (it.skuId + ' · ' + it.title) : 'Open Bay';
          if (rmBtn) {
            rmBtn.hidden = !it;
            rmBtn.addEventListener('click', function () {
              state.bays[idx] = null;
              state.focusedBay = idx;
              persistDraft();
              renderAll();
            });
          }
          slotList.appendChild(frag);
        });
      }

      // Mixed MTO hint
      var hasPool5 = filledItems.some(function (it) { return it.pool === 'pool_5' || it.laser48h; });
      var mixedEl = root.querySelector('[data-sv-mixed-mto]');
      if (mixedEl) mixedEl.hidden = !hasPool5;

      // Z1 count, discount & CTA state
      var countEl = root.querySelector('[data-sv-z1-count]');
      if (countEl) countEl.textContent = count + ' / 6';
      var discEl = root.querySelector('[data-sv-z1-discount]');
      var badgeEl = root.querySelector('[data-sv-z1-tier-badge]');
      var discLabel = tierLevel === 3 ? '10% Routine Saving' : (tierLevel === 2 ? '8% Routine Saving' : (tierLevel === 1 ? '5% Routine Saving' : 'Select 3+ items'));
      if (discEl) discEl.textContent = discLabel;
      if (badgeEl) badgeEl.textContent = tierLevel > 0 ? discLabel : 'Min 3 Items';

      var ctaBtn = root.querySelector('[data-sv-z1-add-btn]');
      if (ctaBtn) {
        ctaBtn.disabled = count < 3 || crossInfo.cross > CROSS_POOL_LIMIT || state.submitting;
      }

      syncTrayVisuals(conflicts);
      renderInspectionCabin();
    }

    function renderSpecimens() {
      var grid = root.querySelector('[data-sv-specimen-grid]');
      var tpl = root.querySelector('[data-sv-bd-specimen-tpl]');
      var pool5Notice = root.querySelector('[data-sv-pool5-notice]');
      if (pool5Notice) pool5Notice.hidden = state.activePool !== 'pool_5';
      if (!grid || !tpl || !tpl.content) return;

      while (grid.firstChild) grid.removeChild(grid.firstChild);

      var items = getAllItems().filter(function (it) { return it.pool === state.activePool; });
      items.forEach(function (it) {
        var frag = tpl.content.cloneNode(true);
        var card = frag.querySelector('.sv-bd-specimen');
        if (!card) return;
        card.setAttribute('data-sv-sku-id', it.id);
        var tags = it.dietTags || it.diet || [];
        var mismatch = Boolean(state.activeDiet && tags.indexOf(state.activeDiet) < 0);
        card.setAttribute('data-sv-diet-mismatch', mismatch ? 'true' : 'false');

        var skuEl = card.querySelector('[data-slot="sku"]');
        if (skuEl) skuEl.textContent = it.skuId;
        var tierEl = card.querySelector('[data-slot="tier-tag"]');
        if (tierEl) tierEl.textContent = it.renderTier === 'hero_3d' ? 'Hero 3D' : 'Auto M-Proto';
        var titleEl = card.querySelector('[data-slot="title"]');
        if (titleEl) titleEl.textContent = it.title;
        var makerEl = card.querySelector('[data-slot="maker"]');
        if (makerEl) makerEl.textContent = it.maker || 'Verified Partner Workshop';
        var labEl = card.querySelector('[data-slot="lab"]');
        if (labEl) labEl.textContent = 'Lab: ' + (it.labReportRef || it.lab || 'CNAS-VERIFIED');

        var snapBtn = card.querySelector('[data-slot="snap-btn"]');
        if (snapBtn) {
          snapBtn.addEventListener('click', function () {
            var targetIdx = state.bays.indexOf(null);
            if (targetIdx < 0) targetIdx = state.focusedBay;
            state.bays[targetIdx] = it.id;
            state.focusedBay = targetIdx;
            persistDraft();
            renderAll();
            // 180ms Tap-to-Snap visual pulse
            var bayNode = root.querySelector('[data-sv-bay-index="' + targetIdx + '"]');
            if (bayNode && !motionOff) {
              bayNode.setAttribute('data-sv-snap-pulse', 'true');
              setTimeout(function () {
                bayNode.setAttribute('data-sv-snap-pulse', 'false');
              }, 180);
            }
          });
        }

        var inspBtn = card.querySelector('[data-slot="inspect-btn"]');
        if (inspBtn) {
          inspBtn.addEventListener('click', function () {
            var idx = state.bays.indexOf(it.id);
            if (idx >= 0) state.focusedBay = idx;
            var titleNode = root.querySelector('[data-sv-inspect-sku-title]');
            var labBadge = root.querySelector('[data-sv-inspect-lab-badge]');
            var originEl = root.querySelector('[data-sv-inspect-origin]');
            var tierNode = root.querySelector('[data-sv-inspect-render-tier]');
            if (titleNode) titleNode.textContent = it.skuId + ' ' + it.title;
            if (labBadge) labBadge.textContent = 'G-0 Read-Only · ' + (it.labReportRef || it.lab || 'CNAS-VERIFIED');
            if (originEl) originEl.textContent = 'Origin sealed by ' + (it.maker || 'Verified Partner Workshop') + ' (' + (it.formFactor || 'craft_box') + ').';
            if (tierNode) {
              tierNode.textContent = 'Render Tier: ' + (it.renderTier === 'hero_3d' ? 'hero_3d' : 'auto_mproto (SV_MPROTO_BASE_' + (it.formFactor || 'craft_box') + '.glb)') + ' · G-0 LLM Calls: ' + state.llmCallsCount;
            }
          });
        }

        grid.appendChild(frag);
      });
    }

    function renderAll() {
      renderZ1AndTiers();
      renderSpecimens();
    }

    // Pool tab switching
    poolTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        state.activePool = tab.getAttribute('data-sv-pool-tab') || 'pool_1';
        poolTabs.forEach(function (t) {
          t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
        });
        renderSpecimens();
      });
    });

    // Dietary pills
    var dietPills = Array.prototype.slice.call(root.querySelectorAll('[data-sv-diet-pill]'));
    dietPills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        var next = pill.getAttribute('data-sv-diet-pill');
        state.activeDiet = state.activeDiet === next ? null : next;
        dietPills.forEach(function (p) {
          p.setAttribute('aria-pressed', p.getAttribute('data-sv-diet-pill') === state.activeDiet ? 'true' : 'false');
        });
        renderAll();
      });
    });

    // 1-Click Swap compliant alternative
    var swapBtn = root.querySelector('[data-sv-conflict-swap-btn]');
    if (swapBtn) {
      swapBtn.addEventListener('click', function () {
        var conflicts = findDietConflicts();
        conflicts.forEach(function (c) {
          var alt = findCompliantAlternative(c.item);
          if (alt) {
            state.bays[c.bayIndex] = alt.id;
            state.focusedBay = c.bayIndex;
          }
        });
        persistDraft();
        renderAll();
      });
    }

    // Bay click/remove wiring inside sv-fusion-tray
    root.addEventListener('click', function (ev) {
      var rm = ev.target && ev.target.closest ? ev.target.closest('[data-sv-bay-remove]') : null;
      if (rm) {
        var rIdx = Number(rm.getAttribute('data-sv-bay-remove'));
        if (rIdx >= 0 && rIdx < 6) {
          state.bays[rIdx] = null;
          state.focusedBay = rIdx;
          persistDraft();
          renderAll();
        }
        return;
      }
      var bay = ev.target && ev.target.closest ? ev.target.closest('[data-sv-bay-index]') : null;
      if (bay) {
        state.focusedBay = Number(bay.getAttribute('data-sv-bay-index')) || 0;
        renderInspectionCabin();
      }
    });

    // Z1 Add This Bundle: 0ms async dispatch + >=250ms 3-click idempotency + <=480ms parallel seal sweep
    var addBtn = root.querySelector('[data-sv-z1-add-btn]');
    var statusEl = root.querySelector('[data-sv-z1-status]');
    var deskEl = root.querySelector('[data-sv-atelier-desk]');
    if (addBtn) {
      addBtn.addEventListener('click', function () {
        var now = Date.now();
        if (state.submitting || (now - state.lastClickTs) < IDEMPOTENCY_MS) return;
        var items = state.bays.map(getItemById).filter(Boolean);
        if (items.length < 3) return;

        state.lastClickTs = now;
        state.submitting = true;
        addBtn.disabled = true;
        root.setAttribute('data-sv-state', 'bundle_sealing');

        // Parallel <=480ms seal ceremony on desk only (Z1 button stays zero-motion)
        if (deskEl && !motionOff) {
          deskEl.setAttribute('data-sv-sealing', 'true');
          setTimeout(function () {
            deskEl.setAttribute('data-sv-sealing', 'false');
          }, 450);
        }

        var batchPayload = items.map(function (it) {
          return {
            id: it.variantId || it.id,
            variantId: it.variantId || it.id,
            sku: it.skuId,
            skuId: it.skuId,
            title: it.title,
            vendor: it.maker || 'SpaceVanta Verified Workshop',
            pool: 'Bundle',
            quantity: 1
          };
        });

        var done = function () {
          state.submitting = false;
          root.setAttribute('data-sv-state', 'bundle_added');
          if (statusEl) {
            statusEl.textContent = 'Added ' + items.length + '-Bay Bundle Box to Bag (0ms dispatch · idempotency verified).';
          }
          renderZ1AndTiers();
          if (global.SVCart && typeof global.SVCart.openDrawer === 'function') {
            global.SVCart.openDrawer(addBtn);
          }
        };

        if (global.SVCart && typeof global.SVCart.addBatch === 'function') {
          Promise.resolve(global.SVCart.addBatch(batchPayload)).then(done, done);
        } else {
          global.dispatchEvent(new CustomEvent('sv:bundle:add_batch', { detail: { items: batchPayload, market: market.code } }));
          setTimeout(done, 0);
        }
      });
    }

    // Public hook for PATCH-v02.1 unmodeled blind-plug SKU injection testing
    global.SVBundleAtelierDesk = {
      injectDynamicSku: function (rawSku) {
        var payload = rawSku || {
          id: 'p4-dyn-99',
          skuId: 'P4-DYN-99',
          pool: market.isCA ? 'pool_4' : state.activePool,
          title: 'Blind-Plug Ceramic Tasting Cup (Unmodeled Auto M-Proto)',
          maker: 'Dehua Trial Kiln',
          formFactor: 'craft_box',
          renderTier: 'auto_mproto',
          dietTags: ['nut-free', 'caffeine-free', 'zero-added-sugar', 'plant-based'],
          labReportRef: 'ISO17025-2026-DYN99',
          isDynamic: true
        };
        if (catalog && typeof catalog.registerDynamicItems === 'function') {
          catalog.registerDynamicItems([payload]);
        }
        var targetIdx = state.bays.indexOf(null);
        if (targetIdx < 0) targetIdx = 5;
        state.bays[targetIdx] = payload.id;
        state.focusedBay = targetIdx;
        state.activePool = payload.pool;
        persistDraft();
        renderAll();
        return getItemById(payload.id);
      },
      getState: function () {
        return {
          bays: state.bays.slice(),
          activeDiet: state.activeDiet,
          llmCallsCount: state.llmCallsCount,
          market: market.code
        };
      }
    };

    function rehydrateWhenPoolReady() {
      if (!state.bays.some(Boolean)) {
        loadInitialDraft();
      }
      renderAll();
    }

    if (catalog && typeof catalog.subscribe === 'function') {
      catalog.subscribe(rehydrateWhenPoolReady);
    }

    loadInitialDraft();
    renderAll();

    if (catalog && typeof catalog.loadSeed === 'function') {
      catalog.loadSeed().then(rehydrateWhenPoolReady);
    }

    var svModels = global.SpaceVanta && global.SpaceVanta.models;
    if (svModels && svModels.bundle && typeof svModels.bundle.fetchPool === 'function') {
      svModels.bundle.fetchPool({ market: market.code }).then(function (res) {
        if (res && res.ok && Array.isArray(res.items) && res.items.length && catalog && typeof catalog.registerDynamicItems === 'function') {
          catalog.registerDynamicItems(res.items);
          rehydrateWhenPoolReady();
        }
      }).catch(function () {});
    }

    global.addEventListener('sv:market', function () {
      market = resolveMarket();
      if (curChip) curChip.textContent = market.currency;
      if (caBanner) caBanner.hidden = !market.isCA;
      if (market.isCA && ['pool_1', 'pool_2', 'pool_3'].indexOf(state.activePool) >= 0) {
        state.activePool = 'pool_4';
      }
      poolTabs.forEach(function (tab) {
        var isEdible = tab.getAttribute('data-sv-edible-pool') === 'true';
        tab.hidden = market.isCA && isEdible;
        tab.setAttribute('aria-selected', tab.getAttribute('data-sv-pool-tab') === state.activePool ? 'true' : 'false');
      });
      rehydrateWhenPoolReady();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootBundleDesk);
  } else {
    bootBundleDesk();
  }
})(window);
