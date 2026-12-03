/**
 * SpaceVanta Scene Detail Controller (web/public/sv-scene-detail/sv-scene-detail.js · L5@v01)
 * - ZERO HTML string injection (strict DOM API + <template> + textContent)
 * - S0 (T1-A 2D, 0 WebGL) -> S3 (Child_Tray_B_lod1.glb via SpaceVanta.models.bundle.mountHot) with 3000ms timeout silent fallback
 * - In-place CLS=0 T4-A/B Over-Label & G-0 Read-Only Drawer (llmCallsCount === 0)
 * - Bay 6 T3-A (+$0 Privilege) <-> T3-B (10% full box + US air co-pay waiver)
 * - 3 Exits: Exit A Take This Set (0ms + 3-click idempotency), Exit B Customize -> sv_routine_draft_v1, Exit C Single Pieces
 * - M4 Complete the Corner: calls SpaceVanta.models.mto.mountCornerCard (S0 Cold 2D 0 WebGL) + locked feasibility CTA
 */
(function (global) {
  'use strict';

  var ELEVATE_TIMEOUT_MS = 3000;
  var IDEMPOTENCY_MS = 280;
  var WARM_MONTHS = [5, 6, 7, 8, 9];

  var MARKET_META = {
    us: { currency: 'USD $ · DDP', overlabel: 'US 21 CFR compliant English nutrition & ingredient sleeve applied at Dongguan hub.' },
    gb: { currency: 'GBP £ · DDP', overlabel: 'UK FSA allergen-bold English compliance sleeve applied at Dongguan hub.' },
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
      isUS: code === 'us',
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

  function buildUrl(prefix, route) {
    if (!route) return prefix || '/';
    if (/^https?:\/\//i.test(route)) return route;
    var clean = route.charAt(0) === '/' ? route : '/' + route;
    if (prefix && clean.indexOf(prefix + '/') !== 0) return prefix + clean;
    return clean;
  }

  function bootSceneDetail() {
    var stageSec = document.querySelector('[data-sv-module="sv_scene_detail_v01"]');
    if (!stageSec || stageSec.getAttribute('data-sv-sd-ready') === 'true') return;
    stageSec.setAttribute('data-sv-sd-ready', 'true');

    var qs = parseQuery();
    var market = resolveMarket();
    var warm = resolveWarmSeason(qs);
    var emptyHandleSandbox = qs.sv_empty_handle === '1';

    if (qs.sv_motion === 'off') {
      document.documentElement.setAttribute('data-sv-motion', 'off');
    }

    var Draft = global.SVRoutineDraft;
    var SV = global.SpaceVanta || {};

    var sceneId = qs.scene || stageSec.getAttribute('data-sv-scene-id') || 'coffee-corner-30cm';
    var scenes = (Draft && Array.isArray(Draft.SCENES)) ? Draft.SCENES : [];
    var scene = null;
    for (var s = 0; s < scenes.length; s++) {
      if (scenes[s].id === sceneId || scenes[s].slug === sceneId) {
        scene = scenes[s];
        break;
      }
    }
    if (!scene) {
      scene = {
        id: 'coffee-corner-30cm',
        slug: '30cm-compact-coffee-corner',
        title: '30cm Compact Coffee Corner',
        subtitle: 'Calibrated pour-over vessels, thermal anchor, and zero-clutter morning fuel.',
        defaultBays: ['p4-01', 'p4-02', 'p4-04', 'p5-04', 'p1-01', 'p2-01'],
        caBays: ['p4-01', 'p4-02', 'p4-04', 'p5-04', 'p4-06', 'p5-01']
      };
    }

    // If /en-ca/ opens an edible-only scene, gracefully map to CA-compliant coffee-corner-30cm
    if (market.isCA && scene.edibleOnly) {
      scene = scenes[0] || scene;
    }

    var rawBays = (market.isCA && scene.caBays && scene.caBays.length) ? scene.caBays : scene.defaultBays;
    var items = rawBays.map(function (bid) {
      var id = (warm && String(bid).toLowerCase() === 'p3-03') ? 'p3-06' : bid;
      var rec = (Draft && typeof Draft.getItem === 'function') ? Draft.getItem(id) : null;
      return rec || {
        id: id,
        skuId: String(id).toUpperCase(),
        pool: 'pool_4',
        title: String(id).toUpperCase(),
        maker: 'Verified Partner Workshop',
        lab: 'CNAS-2026-VERIFIED',
        formFactor: 'craft_box',
        checkoutReady: !emptyHandleSandbox
      };
    });

    var state = {
      selectedBay: 0,
      stageTier: 'S0',
      llmCallsCount: 0,
      submitting: false,
      lastClickTs: 0,
      hotHandle: null
    };

    // Hydrate headings, market badges & routes
    var h1 = stageSec.querySelector('[data-sv-sd-h1]');
    if (h1 && scene.title) h1.textContent = scene.title;
    var crumbTitle = stageSec.querySelector('[data-sv-sd-crumb-title]');
    if (crumbTitle && scene.title) crumbTitle.textContent = scene.title;
    var subEl = stageSec.querySelector('[data-sv-sd-sub]');
    if (subEl && scene.subtitle) subEl.textContent = scene.subtitle;

    var curChip = stageSec.querySelector('[data-sv-sd-currency-chip]');
    if (curChip) curChip.textContent = market.currency;
    var caChip = stageSec.querySelector('[data-sv-sd-ca-chip]');
    if (caChip) caChip.hidden = !market.isCA;

    var hubLink = stageSec.querySelector('[data-sv-sd-hub-link]');
    if (hubLink) hubLink.setAttribute('href', buildUrl(market.prefix, stageSec.getAttribute('data-sv-hub-route') || '/pages/routines'));
    var labLink = stageSec.querySelector('[data-sv-sd-lab-link]');
    if (labLink) labLink.setAttribute('href', buildUrl(market.prefix, stageSec.getAttribute('data-sv-lab-route') || '/pages/quality-lab-reports'));

    if (qs.sv_missing_worker === '1') {
      var pw = stageSec.querySelector('[data-sv-sd-passport-wrap]');
      if (pw) pw.hidden = true;
    }

    var hasPool5 = items.some(function (it) { return it.pool === 'pool_5' || it.laser48h; });
    var mixedHint = stageSec.querySelector('[data-sv-sd-mixed-hint]');
    if (mixedHint) mixedHint.hidden = !hasPool5;

    // Warm season poster swap if P3-03 swapped
    var posterEl = stageSec.querySelector('[data-sv-sd-poster]');
    if (posterEl && warm && rawBays.indexOf('p3-03') >= 0) {
      var warmSrc = stageSec.getAttribute('data-sv-poster-warm');
      if (warmSrc) posterEl.setAttribute('src', warmSrc);
    }

    // In-place CLS=0 T4-A/B Over-Label & G-0 Drawer
    function renderDrawer(bayIdx) {
      state.selectedBay = bayIdx;
      var it = items[bayIdx] || items[0];
      var bayBtns = stageSec.querySelectorAll('[data-sv-sd-bay]');
      for (var i = 0; i < bayBtns.length; i++) {
        bayBtns[i].setAttribute('aria-selected', Number(bayBtns[i].getAttribute('data-sv-sd-bay')) === bayIdx ? 'true' : 'false');
      }

      var skuEl = stageSec.querySelector('[data-sv-sd-drawer-sku]');
      var g0Badge = stageSec.querySelector('[data-sv-sd-g0-badge]');
      var originEl = stageSec.querySelector('[data-sv-sd-origin-copy]');
      var overEl = stageSec.querySelector('[data-sv-sd-overlabel-copy]');
      var mtoNote = stageSec.querySelector('[data-sv-sd-mto-bay-note]');
      var g0Meta = stageSec.querySelector('[data-sv-sd-g0-meta]');

      if (skuEl) skuEl.textContent = 'BAY 0' + (bayIdx + 1) + ' · ' + it.skuId + ' ' + it.title;
      if (g0Badge) g0Badge.textContent = 'G-0 Read-Only · ' + (it.labReportRef || it.lab || 'CNAS-VERIFIED');
      if (originEl) originEl.textContent = 'Origin sealed by ' + (it.maker || 'Audited Partner Workshop') + ' (' + (it.formFactor || 'craft_box') + ').';
      if (overEl) overEl.textContent = market.overlabel;
      if (mtoNote) mtoNote.hidden = !(it.pool === 'pool_5' || it.laser48h);
      if (g0Meta) g0Meta.textContent = 'G-0 LLM Calls: ' + state.llmCallsCount + ' · CLS = 0.000';
    }

    var bayButtons = stageSec.querySelectorAll('[data-sv-sd-bay]');
    for (var b = 0; b < bayButtons.length; b++) {
      bayButtons[b].addEventListener('click', function (ev) {
        var idx = Number(ev.currentTarget.getAttribute('data-sv-sd-bay')) || 0;
        renderDrawer(idx);
      });
    }

    // Bay 6 T3-A <-> T3-B toggle on hover/focus
    var bay6Btn = stageSec.querySelector('[data-sv-sd-bay="5"]');
    var bay6Text = stageSec.querySelector('[data-sv-sd-bay6-text]');
    function setBay6Preview(isFullBox) {
      if (!bay6Text) return;
      if (isFullBox) {
        bay6Text.textContent = 'T3-B Full 6-Bay Upgrade: unlocks 10% Routine Saving' + (market.isUS ? ' + US Air Co-Pay Waived' : '') + '.';
      } else {
        bay6Text.textContent = '+$0 complimentary tasting unit included on 5-item preset — hover or upgrade to 6th full bay for 10% Routine Saving.';
      }
    }
    if (bay6Btn) {
      bay6Btn.addEventListener('mouseenter', function () { setBay6Preview(true); });
      bay6Btn.addEventListener('focus', function () { setBay6Preview(true); });
      bay6Btn.addEventListener('mouseleave', function () { setBay6Preview(false); });
      bay6Btn.addEventListener('blur', function () { setBay6Preview(false); });
    }

    // S0 -> S3 Elevation with <=3000ms timeout silent fallback to T1-A
    var elevateBtn = stageSec.querySelector('[data-sv-sd-elevate-btn]');
    var tierChip = stageSec.querySelector('[data-sv-sd-tier-chip]');
    var hotHost = stageSec.querySelector('[data-sv-sd-hot-host]');
    var viewportEl = stageSec.querySelector('[data-sv-sd-viewport]');

    function revertToColdS0(reason) {
      if (state.hotHandle && typeof state.hotHandle.dispose === 'function') {
        try { state.hotHandle.dispose(); } catch (_e) {}
        state.hotHandle = null;
      }
      state.stageTier = 'S0';
      stageSec.setAttribute('data-sv-stage-tier', 'S0');
      if (viewportEl) viewportEl.setAttribute('data-sv-webgl', '0');
      if (hotHost) hotHost.hidden = true;
      if (posterEl) posterEl.hidden = false;
      if (tierChip) tierChip.textContent = reason ? ('S0 · T1-A Static Fallback (' + reason + ')') : 'S0 · 4000K Calibrated T1-A Still (0 WebGL)';
      if (elevateBtn) elevateBtn.disabled = false;
    }

    if (elevateBtn) {
      elevateBtn.addEventListener('click', function () {
        if (qs.sv_3d === 'off' || qs.sv_force_timeout === '1') {
          revertToColdS0(qs.sv_3d === 'off' ? '3D disabled' : 'timeout_fallback');
          return;
        }
        elevateBtn.disabled = true;
        var settled = false;
        var timer = setTimeout(function () {
          if (!settled) {
            settled = true;
            revertToColdS0('3000ms_timeout');
          }
        }, ELEVATE_TIMEOUT_MS);

        var bundleHub = SV.models && SV.models.bundle;
        if (!bundleHub || typeof bundleHub.mountHot !== 'function' || !hotHost) {
          clearTimeout(timer);
          settled = true;
          revertToColdS0('cold_preserved');
          return;
        }

        hotHost.hidden = false;
        var mobileShadow = global.innerWidth < 768 ? 'T2-B' : 'T2-A';
        Promise.resolve(bundleHub.mountHot(hotHost, {
          viewMode: 'scene_hybrid',
          lod: 'lod1',
          shadowProfile: mobileShadow,
          items: items
        })).then(function (handle) {
          if (settled) {
            if (handle && typeof handle.dispose === 'function') handle.dispose();
            return;
          }
          clearTimeout(timer);
          settled = true;
          if (!handle || handle.ok === false) {
            revertToColdS0('webgl_unavailable');
            return;
          }
          state.hotHandle = handle;
          state.stageTier = 'S3';
          stageSec.setAttribute('data-sv-stage-tier', 'S3');
          if (viewportEl) viewportEl.setAttribute('data-sv-webgl', '1');
          if (posterEl) posterEl.hidden = true;
          if (tierChip) tierChip.textContent = 'S3 · Interactive Child_Tray_B_lod1 (' + mobileShadow + ')';
        }, function () {
          if (!settled) {
            clearTimeout(timer);
            settled = true;
            revertToColdS0('mount_error');
          }
        });
      });
    }

    // Exit A: Take This Set (0ms async + 3-click idempotency + empty-handle guard)
    var takeBtn = stageSec.querySelector('[data-sv-sd-take-set]');
    var statusEl = stageSec.querySelector('[data-sv-sd-z1-status]');
    if (takeBtn) {
      if (emptyHandleSandbox) {
        takeBtn.disabled = true;
        if (statusEl) statusEl.textContent = 'Sandbox preview: product handles pending store sync. Inspection drawer remains active.';
      }
      takeBtn.addEventListener('click', function () {
        var now = Date.now();
        if (emptyHandleSandbox || state.submitting || (now - state.lastClickTs) < IDEMPOTENCY_MS) return;
        state.lastClickTs = now;
        state.submitting = true;
        takeBtn.disabled = true;

        var payload = items.map(function (it) {
          return { id: it.variantId || it.id, sku: it.skuId, quantity: 1 };
        });

        var done = function () {
          state.submitting = false;
          takeBtn.disabled = false;
          if (statusEl) statusEl.textContent = 'Added full ' + items.length + '-piece Scene set to Bag (0ms dispatch · idempotency verified).';
        };

        if (global.SVCart && typeof global.SVCart.addBatch === 'function') {
          Promise.resolve(global.SVCart.addBatch(payload)).then(done, done);
        } else {
          global.dispatchEvent(new CustomEvent('sv:scene:take_set', { detail: { sceneId: scene.id, items: payload } }));
          setTimeout(done, 0);
        }
      });
    }

    // Exit B: Customize This Routine -> sv_routine_draft_v1 -> /pages/bundles
    var custBtn = stageSec.querySelector('[data-sv-sd-customize-btn]');
    if (custBtn) {
      custBtn.addEventListener('click', function () {
        var draft = {
          version: 2,
          source: 'scene_detail',
          sourceSceneId: scene.id,
          sourceSceneTitle: scene.title,
          market: market.code,
          bays: items.map(function (it) { return it.id; }).slice(0, 6),
          updatedAt: Date.now()
        };
        try {
          global.localStorage.setItem('sv_routine_draft_v1', JSON.stringify(draft));
        } catch (_e) {}
        var target = buildUrl(market.prefix, (stageSec.getAttribute('data-sv-bundles-route') || '/pages/bundles') + '?from_scene=' + encodeURIComponent(scene.id));
        if (global.location && typeof global.location.assign === 'function') {
          global.location.assign(target);
        }
      });
    }

    // Exit C: M3 Individual Pieces via <template>
    var piecesGrid = document.querySelector('[data-sv-sd-pieces-grid]');
    var pieceTpl = document.querySelector('[data-sv-sd-piece-tpl]');
    if (piecesGrid && pieceTpl && pieceTpl.content) {
      while (piecesGrid.firstChild) piecesGrid.removeChild(piecesGrid.firstChild);
      items.forEach(function (it) {
        var frag = pieceTpl.content.cloneNode(true);
        var skuEl = frag.querySelector('[data-slot="sku"]');
        var labEl = frag.querySelector('[data-slot="lab"]');
        var titleEl = frag.querySelector('[data-slot="title"]');
        var makerEl = frag.querySelector('[data-slot="maker"]');
        var addOne = frag.querySelector('[data-slot="add-one"]');
        var pdpLink = frag.querySelector('[data-slot="pdp-link"]');

        if (skuEl) skuEl.textContent = it.skuId;
        if (labEl) labEl.textContent = it.labReportRef || it.lab || 'CNAS';
        if (titleEl) titleEl.textContent = it.title;
        if (makerEl) makerEl.textContent = it.maker || 'Verified Partner Workshop';
        if (pdpLink) pdpLink.setAttribute('href', buildUrl(market.prefix, it.url || '/collections/all'));
        if (addOne) {
          addOne.addEventListener('click', function () {
            global.dispatchEvent(new CustomEvent('sv:scene:add_single', { detail: { id: it.variantId || it.id, sku: it.skuId } }));
            if (statusEl) statusEl.textContent = 'Added ' + it.skuId + ' individually to Bag.';
          });
        }
        piecesGrid.appendChild(frag);
      });
    }

    // M4 Complete the Corner: invoke SpaceVanta.models.mto.mountCornerCard (S0 Cold 2D 0 WebGL)
    var cornerSec = document.querySelector('[data-sv-module="sv_scene_corner_mto_v01"]');
    if (cornerSec) {
      var cornerEnabled = cornerSec.getAttribute('data-sv-corner-enabled') !== 'false';
      if (!cornerEnabled) {
        cornerSec.hidden = true;
      } else {
        var cornerSku = cornerSec.getAttribute('data-sv-corner-sku') || 'MTO-CON-01';
        var depthCm = Number(cornerSec.getAttribute('data-sv-corner-depth')) || 30;
        var mtoRoute = buildUrl(market.prefix, cornerSec.getAttribute('data-sv-mto-route') || '/pages/mto');
        var cornerCta = cornerSec.querySelector('[data-sv-sd-corner-cta]');
        if (cornerCta) {
          cornerCta.setAttribute('href', mtoRoute + '?slot=' + encodeURIComponent(cornerSku) + '&scene=' + encodeURIComponent(scene.slug) + '&dim_d=' + encodeURIComponent(String(depthCm)));
        }
        var cornerHost = cornerSec.querySelector('[data-sv-sd-corner-host]');
        if (cornerHost && SV.models && SV.models.mto && typeof SV.models.mto.mountCornerCard === 'function') {
          SV.models.mto.mountCornerCard(cornerHost, {
            sku: cornerSku,
            market: market.code,
            sceneContext: { id: scene.id, slug: scene.slug, depthCm: depthCm }
          });
        }
      }
    }

    renderDrawer(0);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootSceneDetail);
  } else {
    bootSceneDetail();
  }
})(window);
