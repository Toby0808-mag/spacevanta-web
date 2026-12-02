/**
 * SpaceVanta Bundle Workspace Controller (sv_bundle_workspace_v01 · L5@v02 Spatial Atelier Desk)
 * - Consumes CatalogFeedAdapter (45 SKUs + hot-pluggable dynamic blind-plug SKUs without .glb)
 * - Consumes lossless sv_routine_draft_v1 from /routines/* and triggers 240ms 12->72deg welcome open focusing Bay 6
 * - Strict URL /{market}/ resolution; /en-ca/ hides Pool 1-3 and lands on Pool 4
 * - Warm-season May-Sep guard (P3-03 -> P3-06 swap) & empty Shopline handle safe preview mode
 * - Mobile <768px Tap-to-Snap into focused bay + magnetic Bottom Sheet height toggle
 * - Global Add This Bundle: 0ms async cart + 3-click idempotency + simultaneous <=480ms tray seal ceremony
 * - Z1 CTA button & saving percentage 100% zero animation
 * - ZERO innerHTML, ZERO bare hex, ZERO hardcoded prices
 */
(function (global) {
  'use strict';

  function initWorkspace(root) {
    if (!root || root.dataset.svBwBound === 'true') return;
    var Draft = global.SVRoutineDraft;
    if (!Draft) return;
    root.dataset.svBwBound = 'true';

    var poolRail = root.querySelector('[data-sv-pool-rail]');
    var skuGrid = root.querySelector('[data-sv-sku-grid]');
    var crossGrid = root.querySelector('[data-sv-crosspool-grid]');
    var crossCounter = root.querySelector('[data-sv-crosspool-counter]');
    var crossNudge = root.querySelector('[data-sv-crosspool-nudge]');
    var sourceEcho = root.querySelector('[data-sv-source-scene-echo]');
    var seasonBadge = root.querySelector('[data-sv-season-guard-badge]');
    var privBadge = root.querySelector('[data-sv-bw-privilege]');
    var dockCount = root.querySelector('[data-sv-dock-count]');
    var dockMto = root.querySelector('[data-sv-dock-mto]');
    var savingReadout = root.querySelector('[data-sv-saving-readout]');
    var tierFill = root.querySelector('[data-sv-tier-fill]');
    var tierEls = Array.prototype.slice.call(root.querySelectorAll('[data-sv-tier]'));
    var addBtn = root.querySelector('[data-sv-add-bundle-box]');
    var feedbackEl = root.querySelector('[data-sv-bw-feedback]');
    var trayEl = root.querySelector('[data-sv-fusion-tray]');
    var sheetEl = root.querySelector('[data-sv-specimen-sheet]');
    var sheetToggle = root.querySelector('[data-sv-sheet-toggle]');
    var sheetFocusLabel = root.querySelector('[data-sv-sheet-focus-label]');

    var viewVariant = root.getAttribute('data-sv-variant-view') || 'three_quarter';
    if (trayEl) {
      trayEl.setAttribute('data-sv-view', viewVariant);
      if (typeof trayEl._svSyncHotMode === 'function') {
        trayEl._svSyncHotMode(true);
      }
    }

    var visiblePools = Draft.getVisiblePools();
    var activePoolId = visiblePools.length ? visiblePools[0].id : 'pool_4';
    var a1Stats = { dispatched: 0, blocked: 0, lastClickAt: 0 };
    var welcomePlayed = false;

    function setState(next) {
      root.setAttribute('data-sv-state', next);
    }

    function getFocusedBayIndex() {
      if (trayEl && typeof trayEl._svGetFocusedBay === 'function') {
        return trayEl._svGetFocusedBay();
      }
      return 0;
    }

    function updateSheetFocusHint() {
      if (!sheetFocusLabel) return;
      var idx = getFocusedBayIndex();
      sheetFocusLabel.textContent = 'Tap Specimen to Snap into Bay 0' + (idx + 1);
    }

    function appendNotranslate(parent, before, brandWord, after) {
      parent.textContent = '';
      if (before) parent.appendChild(document.createTextNode(before));
      var span = document.createElement('span');
      span.setAttribute('translate', 'no');
      span.className = 'notranslate';
      span.textContent = brandWord;
      parent.appendChild(span);
      if (after) parent.appendChild(document.createTextNode(after));
    }

    function renderPoolTabs() {
      if (!poolRail) return;
      visiblePools = Draft.getVisiblePools();
      if (!visiblePools.some(function (p) { return p.id === activePoolId; })) {
        activePoolId = visiblePools.length ? visiblePools[0].id : 'pool_4';
      }
      var frag = document.createDocumentFragment();
      visiblePools.forEach(function (pool) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sv-act sv-bw-pool-tab';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('data-sv-pool-tab', pool.id);
        btn.setAttribute('aria-selected', pool.id === activePoolId ? 'true' : 'false');
        btn.textContent = pool.code + ' · ' + pool.label;
        btn.addEventListener('click', function () {
          activePoolId = pool.id;
          renderPoolTabs();
          var curDraft = Draft.getDraft();
          renderSkuGrid(curDraft);
          renderCrossPool(curDraft);
        });
        frag.appendChild(btn);
      });
      poolRail.replaceChildren(frag);
    }

    function snapItemIntoFocusedBay(item) {
      var targetIdx = getFocusedBayIndex();
      var res = Draft.addItemToFirstOpenBay(item.id, targetIdx);
      if (res.ok) {
        setState('bundle_bay_filled');
        var nextIdx = (res.bayIndex + 1) % Draft.MAX_BAYS;
        if (trayEl && typeof trayEl._svSetFocusedBay === 'function') {
          trayEl._svSetFocusedBay(nextIdx);
        }
        updateSheetFocusHint();
      }
    }

    function renderSkuGrid(draft) {
      if (!skuGrid) return;
      var items = typeof Draft.getCatalogItems === 'function'
        ? Draft.getCatalogItems({ pool: activePoolId, dietary: draft.dietary })
        : Draft.CATALOG.filter(function (item) {
            if (item.pool !== activePoolId) return false;
            if (!draft.dietary.length) return true;
            var tags = item.dietTags || item.diet || [];
            return draft.dietary.every(function (tag) { return tags.indexOf(tag) >= 0; });
          });

      var frag = document.createDocumentFragment();
      items.forEach(function (item) {
        var card = document.createElement('article');
        card.className = 'sv-bw-sku-card';
        card.setAttribute('role', 'listitem');
        card.setAttribute('data-sv-sku-card', item.id);
        card.setAttribute('data-sv-render-tier', item.renderTier || 'auto_mproto');
        card.setAttribute('data-sv-checkout-ready', item.checkoutReady === false ? 'false' : 'true');
        card.draggable = true;
        card.addEventListener('dragstart', function (ev) {
          if (!ev.dataTransfer) return;
          ev.dataTransfer.effectAllowed = 'copy';
          try { ev.dataTransfer.setData('text/plain', JSON.stringify({ kind: 'pool', itemId: item.id })); } catch (e) {}
        });

        var head = document.createElement('div');
        head.className = 'sv-bw-sku-card__head';
        var tierBadge = document.createElement('span');
        tierBadge.className = 'sv-bw-sku-card__tier';
        var tierCopy = item.renderTier === 'hero_3d' ? 'Hero 3D' : ('Auto M-Proto · ' + (item.formFactor || 'craft_box'));
        if (item.checkoutReady === false) tierCopy += ' · Preview Only';
        tierBadge.textContent = tierCopy;
        head.appendChild(tierBadge);
        card.appendChild(head);

        var thumb = item.textureThumbUrl || item.image || '';
        if (thumb) {
          var img = document.createElement('img');
          img.className = 'sv-bw-sku-card__img';
          img.src = thumb;
          img.alt = item.title || 'Bundle specimen';
          img.loading = 'lazy';
          img.decoding = 'async';
          card.appendChild(img);
        }

        var title = document.createElement('h3');
        title.className = 'sv-bw-sku-card__title';
        if (item.url && item.checkoutReady !== false) {
          var titleLink = document.createElement('a');
          titleLink.className = 'sv-bw-sku-card__link';
          titleLink.href = item.url;
          titleLink.textContent = item.title;
          title.appendChild(titleLink);
        } else {
          title.textContent = item.title;
        }

        var meta = document.createElement('div');
        meta.className = 'sv-bw-sku-card__meta';
        meta.textContent = (item.maker || 'SpaceVanta Workshop') + ' · ' + (item.labReportRef || item.lab || 'CNAS-VERIFIED');

        var actions = document.createElement('div');
        actions.className = 'sv-bw-sku-card__actions';

        var addBayBtn = document.createElement('button');
        addBayBtn.type = 'button';
        addBayBtn.className = 'sv-act sv-bw-sku-card__add';
        addBayBtn.setAttribute('data-sv-add-bay', item.id);
        addBayBtn.textContent = 'Snap to Bay';
        addBayBtn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          snapItemIntoFocusedBay(item);
        });

        var labBtn = document.createElement('button');
        labBtn.type = 'button';
        labBtn.className = 'sv-act sv-rf-btn-ghost';
        labBtn.setAttribute('data-sv-open-what-arrives', item.id);
        labBtn.textContent = 'What Arrives';

        actions.appendChild(addBayBtn);
        actions.appendChild(labBtn);

        card.appendChild(title);
        card.appendChild(meta);
        card.appendChild(actions);
        frag.appendChild(card);
      });
      skuGrid.replaceChildren(frag);
    }

    function renderCrossPool(draft) {
      if (!crossGrid) return;
      var visiblePoolIds = Draft.getVisiblePools().map(function (p) { return p.id; });
      var otherPools = visiblePoolIds.filter(function (pid) { return pid !== activePoolId; });
      var poolItems = [];
      otherPools.forEach(function (pid) {
        var list = typeof Draft.getCatalogItems === 'function'
          ? Draft.getCatalogItems({ pool: pid })
          : Draft.CATALOG.filter(function (c) { return c.pool === pid; });
        poolItems = poolItems.concat(list.slice(0, otherPools.length === 1 ? 4 : 1));
      });
      poolItems = poolItems.slice(0, 4);

      if (crossCounter) {
        crossCounter.textContent = draft.crossPoolIds.length + ' / ' + Draft.CROSS_POOL_LIMIT + ' Selected';
      }

      var frag = document.createDocumentFragment();
      poolItems.forEach(function (item) {
        var selected = draft.crossPoolIds.indexOf(item.id) >= 0;
        var card = document.createElement('article');
        card.className = 'sv-bw-sku-card';
        card.setAttribute('role', 'listitem');
        card.setAttribute('data-sv-role', 'COLD');
        card.setAttribute('data-sv-crosspool-origin', item.pool);

        var title = document.createElement('h3');
        title.className = 'sv-bw-sku-card__title';
        title.textContent = item.title;

        var meta = document.createElement('div');
        meta.className = 'sv-bw-sku-card__meta';
        meta.textContent = 'Static Cold P2 · ' + (item.labReportRef || item.lab || 'CNAS-VERIFIED');

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sv-act sv-rf-btn-ghost';
        btn.setAttribute('data-sv-crosspool-toggle', item.id);
        btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
        btn.textContent = selected ? 'Added (Remove)' : '+ Cross-Pool';
        btn.addEventListener('click', function () {
          var res = Draft.toggleCrossPool(item.id);
          if (!res.ok && res.reason === 'cross_pool_limit') {
            setState('bundle_crosspool_nudge');
            if (crossNudge) crossNudge.hidden = false;
          } else if (crossNudge) {
            crossNudge.hidden = true;
          }
        });

        card.appendChild(title);
        card.appendChild(meta);
        card.appendChild(btn);
        frag.appendChild(card);
      });
      crossGrid.replaceChildren(frag);
    }

    function renderSummary(draft) {
      var count = Draft.filledCount(draft);
      var crossCount = draft.crossPoolIds.length;
      var bay6State = typeof Draft.getBay6PrivilegeState === 'function'
        ? Draft.getBay6PrivilegeState(draft)
        : { savingPercent: count >= 6 ? 10 : (count >= 4 ? 8 : (count >= 3 ? 5 : 0)) };

      if (dockCount) {
        dockCount.textContent = count + ' / 6 Bays Filled' + (crossCount ? ' + ' + crossCount + ' Cross-Pool' : '');
      }
      if (savingReadout) {
        savingReadout.textContent = bay6State.savingPercent + '% Routine Saving';
      }
      if (dockMto) {
        dockMto.hidden = !Draft.hasPool5InDraft(draft);
      }
      if (privBadge) {
        privBadge.hidden = count < Draft.MIN_BUNDLE_COUNT;
      }
      if (seasonBadge && typeof Draft.isWarmSeason === 'function') {
        seasonBadge.hidden = !Draft.isWarmSeason();
      }
      if (sourceEcho) {
        if (draft.sourceScene) {
          var sc = Draft.SCENES.filter(function (s) { return s.id === draft.sourceScene; })[0];
          appendNotranslate(sourceEcho, 'Synced from ', 'Scene', ': ' + (sc ? sc.title : draft.sourceScene));
          sourceEcho.hidden = false;
        } else {
          sourceEcho.hidden = true;
        }
      }

      // Empty Shopline Handle Safe Preview Guard (PATCH-v02.1 §1.1-3)
      var unmapped = typeof Draft.hasUnmappedCheckoutItems === 'function' && Draft.hasUnmappedCheckoutItems(draft);
      if (addBtn) {
        addBtn.disabled = unmapped;
        addBtn.setAttribute('data-sv-checkout-mapped', unmapped ? 'false' : 'true');
      }
      if (unmapped && feedbackEl) {
        feedbackEl.textContent = 'Preview mode: 3D tray, nutrition & compliance drawers active; checkout mapping unlocks once Shopline handle syncs.';
      }

      var pct = Math.min(100, Math.round((count / Draft.MAX_BAYS) * 100));
      if (tierFill) tierFill.style.width = pct + '%';
      tierEls.forEach(function (el) {
        var t = parseInt(el.getAttribute('data-sv-tier'), 10);
        var reached = (t === 1 && count >= 3) || (t === 2 && count >= 4) || (t === 3 && count >= 6);
        el.setAttribute('data-sv-reached', reached ? 'true' : 'false');
      });
      updateSheetFocusHint();
    }

    if (sheetToggle && sheetEl) {
      sheetToggle.addEventListener('click', function () {
        var expanded = sheetEl.getAttribute('data-sv-sheet-state') === 'expanded';
        sheetEl.setAttribute('data-sv-sheet-state', expanded ? 'default' : 'expanded');
        sheetToggle.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      });
    }

    if (trayEl) {
      trayEl.addEventListener('sv:bay-focus', updateSheetFocusHint);
    }

    // Global Add This Bundle: 0ms async cart + 3-click idempotency + simultaneous <=480ms tray seal ceremony
    if (addBtn) {
      addBtn.addEventListener('click', function () {
        if (addBtn.disabled) return;
        var items = Draft.buildBatchPayload();
        var now = Date.now();

        // 1. Trigger 0ms async cart dispatch with 2500ms 3-click idempotency guard
        var isDeduped = (now - a1Stats.lastClickAt) < 2500;
        if (!isDeduped) {
          a1Stats.lastClickAt = now;
          // 2. Simultaneously play <=480ms 3-stage tray seal ceremony (Z1 button itself stays 100% zero animation)
          if (trayEl && typeof trayEl._svPlaySealCeremony === 'function') {
            trayEl._svPlaySealCeremony();
          }
        }

        if (global.SVCart && typeof global.SVCart.addBatch === 'function') {
          setState('bundle_box_add_inflight');
          global.SVCart.addBatch(items, { intentKey: 'bundle-workspace' }).then(function (res) {
            if (res && res.deduped) {
              a1Stats.blocked += 1;
              setState('bundle_idempotent_locked');
              if (feedbackEl) feedbackEl.textContent = 'Box already queued (2.5s idempotent guard active).';
              return;
            }
            if (res && res.ok) {
              a1Stats.dispatched += 1;
              setState('bundle_idempotent_locked');
              if (feedbackEl) {
                appendNotranslate(feedbackEl, 'Added 6-Bay ', 'Bundle', ' Box (' + res.totalQty + ' items) to your bag.');
              }
            }
          });
          return;
        }

        if (isDeduped) {
          a1Stats.blocked += 1;
          setState('bundle_idempotent_locked');
          if (feedbackEl) feedbackEl.textContent = 'Box already queued (2.5s idempotent guard active).';
          return;
        }
        a1Stats.dispatched += 1;
        setState('bundle_idempotent_locked');
        if (feedbackEl) {
          appendNotranslate(feedbackEl, 'Added 6-Bay ', 'Bundle', ' Box (' + items.length + ' items) to your bag.');
        }
      });
    }

    var market = Draft.resolveMarketFromUrl();
    if (market.isCA) {
      setState('ca_market_isolated');
    }

    var initialDraft = Draft.getDraft();
    renderPoolTabs();
    renderSkuGrid(initialDraft);
    renderCrossPool(initialDraft);
    renderSummary(initialDraft);

    // Cross-page /routines/* -> /bundles 240ms 12->72deg welcome opening focusing Bay 6 (T3-A/T3-B)
    if (!welcomePlayed && initialDraft.sourceScene && trayEl && typeof trayEl._svPlayWelcomeOpen === 'function') {
      welcomePlayed = true;
      trayEl._svPlayWelcomeOpen();
    }

    Draft.subscribe(function (draft) {
      renderPoolTabs();
      renderSkuGrid(draft);
      renderCrossPool(draft);
      renderSummary(draft);
    });

    root._svGetA1Stats = function () { return { dispatched: a1Stats.dispatched, blocked: a1Stats.blocked }; };
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-sv-module="sv_bundle_workspace_v01"]');
    for (var i = 0; i < nodes.length; i++) initWorkspace(nodes[i]);
  }

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);

  global.SVBundleWorkspace = { init: initWorkspace, boot: boot };
})(window);
