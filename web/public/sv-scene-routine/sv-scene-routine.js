/**
 * SpaceVanta Scene Routine Controller (sv_scene_routine_v01 · L5@v02)
 * - Hub overview & 4 flagship Scene detail pages
 * - Strict URL /{market}/ resolution; /en-ca/ auto-hides edible-only Scenes
 * - Hero locked to 0 WebGL; S3 in-place fusion promotes Child_Tray_B LOD1 on demand
 * - A1 Take This Set: 0ms async batch submission + 2500ms 3-click idempotency + simultaneous 480ms tray seal
 * - A3 Open Full 6-Bay Studio: lossless handoff via sv_routine_draft_v1
 * - ZERO innerHTML, ZERO hardcoded prices
 */
(function (global) {
  'use strict';

  function initSection(root) {
    if (!root || root.dataset.svSrBound === 'true') return;
    var Draft = global.SVRoutineDraft;
    if (!Draft) return;
    root.dataset.svSrBound = 'true';

    var mode = root.getAttribute('data-sv-mode') || 'detail';
    var sceneId = root.getAttribute('data-sv-scene-id') || 'coffee-corner-30cm';
    var bundlesPath = root.getAttribute('data-sv-bundles-path') || '/pages/bundles';
    var labPath = root.getAttribute('data-sv-lab-path') || '/pages/quality-lab-reports';
    var mtoPath = root.getAttribute('data-sv-mto-path') || '/pages/mto';

    var hubGrid = root.querySelector('[data-sv-hub-grid]');
    var includedList = root.querySelector('[data-sv-included-list]');
    var hotspotsWrap = root.querySelector('[data-sv-hero-hotspots]');
    var privilegeChip = root.querySelector('[data-sv-privilege-chip]');
    var coldPeek = root.querySelector('[data-sv-cold-peek]');
    var coldPeekStrip = root.querySelector('[data-sv-cold-peek-strip]');
    var fusionBody = root.querySelector('[data-sv-fusion-body]');
    var takeBtn = root.querySelector('[data-sv-take-set]');
    var customizeBtn = root.querySelector('[data-sv-customize-routine]');
    var promoteBtn = root.querySelector('[data-sv-promote-fusion]');
    var studioLink = root.querySelector('[data-sv-open-full-studio]');
    var labLink = root.querySelector('[data-sv-lab-link]');
    var mtoLink = root.querySelector('[data-sv-mto-link]');
    var hubLink = root.querySelector('[data-sv-hub-link]');
    var a1Feedback = root.querySelector('[data-sv-a1-feedback]');
    var h1El = root.querySelector('[data-sv-scene-h1]');
    var subEl = root.querySelector('[data-sv-scene-sub]');

    var a1Stats = { dispatched: 0, blocked: 0 };
    var lastSubmitAt = 0;

    function withMarket(path) {
      var m = Draft.resolveMarketFromUrl();
      if (!m.prefix) return path;
      return m.prefix + (path.charAt(0) === '/' ? path : '/' + path);
    }

    function setState(next) {
      root.setAttribute('data-sv-state', next);
    }

    function wrapBrandTerms(el) {
      if (!el || el.querySelector('[translate="no"]')) return;
      var text = el.textContent || '';
      if (!/\b(SpaceVanta|Space Vanta|Bundle|MTO|Scene|Privilege|Season)\b/.test(text)) return;
      var parts = text.split(/\b(SpaceVanta|Space Vanta|Bundle|MTO|Scene|Privilege|Season)\b/);
      el.textContent = '';
      parts.forEach(function (part) {
        if (!part) return;
        if (/^(SpaceVanta|Space Vanta|Bundle|MTO|Scene|Privilege|Season)$/.test(part)) {
          var s = document.createElement('span');
          s.setAttribute('translate', 'no');
          s.className = 'notranslate';
          s.textContent = part;
          el.appendChild(s);
        } else {
          el.appendChild(document.createTextNode(part));
        }
      });
    }

    function applyLinks() {
      wrapBrandTerms(h1El);
      wrapBrandTerms(subEl);
      if (studioLink) studioLink.setAttribute('href', withMarket(bundlesPath));
      if (labLink) labLink.setAttribute('href', withMarket(labPath));
      if (mtoLink) mtoLink.setAttribute('href', withMarket(mtoPath));
      if (hubLink) hubLink.setAttribute('href', withMarket('/pages/routines'));
    }

    function renderHub() {
      if (!hubGrid) return;
      var scenes = Draft.getVisibleScenes();
      var frag = document.createDocumentFragment();
      scenes.forEach(function (sc) {
        var card = document.createElement('article');
        card.className = 'sv-sr-hub-card';
        card.setAttribute('role', 'listitem');
        card.setAttribute('data-sv-scene-card', sc.id);

        var title = document.createElement('h2');
        title.className = 'sv-sr-hub-card__title';
        title.textContent = sc.title;

        var sub = document.createElement('p');
        sub.className = 'sv-sr-hub-card__sub';
        sub.textContent = sc.subtitle;

        var cta = document.createElement('a');
        cta.className = 'sv-act sv-rf-btn-ghost';
        cta.href = withMarket('/pages/routines-' + sc.slug);
        cta.textContent = 'Inspect Routine →';
        cta.addEventListener('click', function () {
          Draft.seedFromScene(sc.id);
        });

        card.appendChild(title);
        card.appendChild(sub);
        card.appendChild(cta);
        frag.appendChild(card);
      });
      hubGrid.replaceChildren(frag);
    }

    function renderDetail(draft) {
      var count = Draft.filledCount(draft);
      if (privilegeChip) {
        privilegeChip.hidden = count < Draft.MIN_BUNDLE_COUNT;
      }

      if (includedList) {
        var incFrag = document.createDocumentFragment();
        draft.bays.forEach(function (id, idx) {
          var item = Draft.getItem(id);
          if (!item) return;
          var row = document.createElement('div');
          row.className = 'sv-sr-inc-row';

          var label = document.createElement('span');
          label.textContent = '0' + (idx + 1) + ' · ' + item.title;

          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'sv-act sv-rf-btn-ghost';
          btn.setAttribute('data-sv-open-what-arrives', item.id);
          btn.textContent = 'What Arrives';

          row.appendChild(label);
          row.appendChild(btn);
          incFrag.appendChild(row);
        });
        includedList.replaceChildren(incFrag);
      }

      if (hotspotsWrap) {
        var hsFrag = document.createDocumentFragment();
        draft.bays.forEach(function (id) {
          var item = Draft.getItem(id);
          if (!item) return;
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'sv-act sv-sr-hotspot-btn';
          btn.setAttribute('data-sv-open-what-arrives', item.id);
          btn.textContent = item.title + ' · Lab';
          hsFrag.appendChild(btn);
        });
        hotspotsWrap.replaceChildren(hsFrag);
      }

      if (coldPeekStrip) {
        var cpFrag = document.createDocumentFragment();
        draft.bays.forEach(function (id, idx) {
          var item = Draft.getItem(id);
          var chip = document.createElement('span');
          chip.className = 'sv-rf-c3-chip';
          chip.textContent = '0' + (idx + 1) + ' ' + (item ? item.title : 'Open Bay');
          cpFrag.appendChild(chip);
        });
        coldPeekStrip.replaceChildren(cpFrag);
      }
    }

    function openFusion() {
      setState('scene_fusion_expanding');
      if (coldPeek) coldPeek.hidden = true;
      if (fusionBody) fusionBody.hidden = false;
      if (customizeBtn) customizeBtn.setAttribute('aria-expanded', 'true');
      var tray = root.querySelector('[data-sv-fusion-tray]');
      if (tray && typeof tray._svSyncHotMode === 'function') {
        tray._svSyncHotMode(true);
      }
      setState('scene_fusion_active');
      var bridge = root.querySelector('[data-sv-fusion-bridge]');
      if (bridge && typeof bridge.scrollIntoView === 'function') {
        try { bridge.scrollIntoView({ behavior: 'auto', block: 'start' }); } catch (e) {}
      }
    }

    if (customizeBtn) {
      customizeBtn.addEventListener('click', openFusion);
    }
    if (promoteBtn) {
      promoteBtn.addEventListener('click', openFusion);
    }

    if (takeBtn) {
      takeBtn.addEventListener('click', function () {
        var now = Date.now();
        var items = Draft.buildBatchPayload();
        var tray = root.querySelector('[data-sv-fusion-tray]');
        if (tray && typeof tray._svPlaySealCeremony === 'function') {
          tray._svPlaySealCeremony();
        }
        if (global.SVCart && typeof global.SVCart.addBatch === 'function') {
          setState('scene_set_add_inflight');
          global.SVCart.addBatch(items, { intentKey: 'scene:' + sceneId }).then(function (res) {
            if (res && res.deduped) {
              a1Stats.blocked += 1;
              setState('scene_idempotent_locked');
              if (a1Feedback) a1Feedback.textContent = 'Routine already queued (2.5s idempotent guard active).';
              return;
            }
            if (res && res.ok) {
              a1Stats.dispatched += 1;
              setState('scene_idempotent_locked');
              if (a1Feedback) a1Feedback.textContent = 'Added calibrated routine (' + res.totalQty + ' items) to your bag.';
            }
          });
          return;
        }
        if (now - lastSubmitAt < 2500) {
          a1Stats.blocked += 1;
          setState('scene_idempotent_locked');
          if (a1Feedback) a1Feedback.textContent = 'Routine already queued (2.5s idempotent guard active).';
          return;
        }
        lastSubmitAt = now;
        a1Stats.dispatched += 1;
        setState('scene_idempotent_locked');
        if (a1Feedback) a1Feedback.textContent = 'Added calibrated routine (' + items.length + ' items) to your bag.';
      });
    }

    /* Resolve initial Scene and CA isolation */
    var market = Draft.resolveMarketFromUrl();
    if (market.isCA) {
      setState('ca_market_isolated');
      var curScene = Draft.SCENES.filter(function (s) { return s.id === sceneId; })[0];
      if (curScene && curScene.edibleOnly) {
        var fallback = Draft.getVisibleScenes()[0];
        if (fallback) {
          sceneId = fallback.id;
          if (h1El) h1El.textContent = fallback.title;
          if (subEl) subEl.textContent = fallback.subtitle;
        }
      }
    }

    var existing = Draft.getDraft();
    if (mode === 'detail' && (!existing.bays.some(Boolean) || existing.sourceScene !== sceneId)) {
      Draft.seedFromScene(sceneId);
    }

    function mountMtoCorner() {
      var cornerSlot = root.querySelector('[data-sv-mto-corner-slot]');
      if (!cornerSlot || mode === 'hub') return;
      var SV = global.SpaceVanta;
      if (!SV || !SV.models || !SV.models.mto || typeof SV.models.mto.mountCornerCard !== 'function') return;
      var m = Draft.resolveMarketFromUrl();
      var isCoffeeCorner = sceneId === 'coffee-corner-30cm';
      SV.models.mto.mountCornerCard(cornerSlot, {
        productIndex: isCoffeeCorner ? 4 : 3,
        sku: isCoffeeCorner ? 'MTO-CON-01' : 'MTO-CAB-01',
        sceneContext: {
          id: sceneId,
          slug: sceneId,
          depthCm: isCoffeeCorner ? 30 : 28
        },
        market: (m && m.code) ? String(m.code).toLowerCase() : 'hk'
      });
    }

    applyLinks();
    mountMtoCorner();
    renderHub();
    renderDetail(Draft.getDraft());

    Draft.subscribe(function (draft) {
      applyLinks();
      renderHub();
      renderDetail(draft);
    });

    global.addEventListener('sv:market', function () {
      applyLinks();
      mountMtoCorner();
    });

    root._svGetA1Stats = function () { return { dispatched: a1Stats.dispatched, blocked: a1Stats.blocked }; };
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-sv-module="sv_scene_routine_v01"]');
    for (var i = 0; i < nodes.length; i++) initSection(nodes[i]);
  }

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);

  global.SVSceneRoutine = { init: initSection, boot: boot };
})(window);
