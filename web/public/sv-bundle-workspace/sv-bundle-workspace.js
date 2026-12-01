/**
 * SpaceVanta Bundle Workspace Controller (sv_bundle_workspace_v01 · L5@v01)
 * - Consumes lossless sv_routine_draft_v1 from Hub / Scene pages
 * - Protects 5 Pools x 9 SKUs (45 SKU contract) and crossPoolLimit = 2
 * - Strict URL /{market}/ resolution; /en-ca/ hides Pool 1-3 and lands on Pool 4
 * - Mounts L3r2-B full 6-bay stage (Hot 1/4 unless ?sv_3d=off)
 * - A1 Add Routine Box to Bag: 2500ms idempotent batch submission via SVCart.addBatch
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
    var privBadge = root.querySelector('[data-sv-bw-privilege]');
    var dockCount = root.querySelector('[data-sv-dock-count]');
    var tierFill = root.querySelector('[data-sv-tier-fill]');
    var tierEls = Array.prototype.slice.call(root.querySelectorAll('[data-sv-tier]'));
    var addBtn = root.querySelector('[data-sv-add-bundle-box]');
    var feedbackEl = root.querySelector('[data-sv-bw-feedback]');
    var trayEl = root.querySelector('[data-sv-fusion-tray]');

    var viewVariant = root.getAttribute('data-sv-variant-view') || 'three_quarter';
    if (trayEl) {
      trayEl.setAttribute('data-sv-view', viewVariant);
      if (typeof trayEl._svSyncHotMode === 'function') {
        trayEl._svSyncHotMode(true);
      }
    }

    var visiblePools = Draft.getVisiblePools();
    var activePoolId = visiblePools.length ? visiblePools[0].id : 'pool_4';
    var a1Stats = { dispatched: 0, blocked: 0 };

    function setState(next) {
      root.setAttribute('data-sv-state', next);
    }

    function renderPoolTabs() {
      if (!poolRail) return;
      visiblePools = Draft.getVisiblePools();
      if (!visiblePools.some(function (p) { return p.id === activePoolId; })) {
        activePoolId = visiblePools.length ? visiblePools[0].id : 'pool_4';
      }
      poolRail.innerHTML = '';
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
        poolRail.appendChild(btn);
      });
    }

    function renderSkuGrid(draft) {
      if (!skuGrid) return;
      var items = Draft.CATALOG.filter(function (item) {
        if (item.pool !== activePoolId) return false;
        if (!draft.dietary.length) return true;
        return draft.dietary.every(function (tag) {
          return item.diet && item.diet.indexOf(tag) >= 0;
        });
      });

      skuGrid.innerHTML = '';
      items.forEach(function (item) {
        var card = document.createElement('article');
        card.className = 'sv-bw-sku-card';
        card.setAttribute('role', 'listitem');
        card.setAttribute('data-sv-sku-card', item.id);
        card.draggable = true;
        card.addEventListener('dragstart', function (ev) {
          if (!ev.dataTransfer) return;
          ev.dataTransfer.effectAllowed = 'copy';
          try { ev.dataTransfer.setData('text/plain', JSON.stringify({ kind: 'pool', itemId: item.id })); } catch (e) {}
        });

        if (item.image) {
          var img = document.createElement('img');
          img.className = 'sv-bw-sku-card__img';
          img.src = item.image;
          img.alt = item.title || 'Bundle product';
          img.loading = 'lazy';
          img.decoding = 'async';
          card.appendChild(img);
        }

        var title = document.createElement('h3');
        title.className = 'sv-bw-sku-card__title';
        if (item.url) {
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
        var optMeta = (Array.isArray(item.options) && item.options.length)
          ? (item.options[0].title + (item.options.length > 1 ? ' (+' + (item.options.length - 1) + ')' : ''))
          : (item.maker + ' · ' + item.lab);
        meta.textContent = optMeta;

        var actions = document.createElement('div');
        actions.className = 'sv-bw-sku-card__actions';

        var addBayBtn = document.createElement('button');
        addBayBtn.type = 'button';
        addBayBtn.className = 'sv-act sv-bw-sku-card__add';
        addBayBtn.setAttribute('data-sv-add-bay', item.id);
        addBayBtn.textContent = '+ Bay';
        addBayBtn.addEventListener('click', function () {
          var res = Draft.addItemToFirstOpenBay(item.id);
          if (res.ok) setState('bundle_bay_filled');
        });

        var labBtn = document.createElement('button');
        labBtn.type = 'button';
        labBtn.className = 'sv-act sv-rf-btn-ghost';
        labBtn.setAttribute('data-sv-open-what-arrives', item.id);
        labBtn.textContent = 'What Arrives / Lab';

        actions.appendChild(addBayBtn);
        actions.appendChild(labBtn);

        card.appendChild(title);
        card.appendChild(meta);
        card.appendChild(actions);
        skuGrid.appendChild(card);
      });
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

    function renderCrossPool(draft) {
      if (!crossGrid) return;
      var visiblePoolIds = Draft.getVisiblePools().map(function (p) { return p.id; });
      var otherPools = visiblePoolIds.filter(function (pid) { return pid !== activePoolId; });
      var poolItems = [];
      otherPools.forEach(function (pid) {
        var picks = Draft.CATALOG.filter(function (c) { return c.pool === pid; }).slice(0, otherPools.length === 1 ? 4 : 1);
        poolItems = poolItems.concat(picks);
      });
      poolItems = poolItems.slice(0, 4);

      if (crossCounter) {
        crossCounter.textContent = draft.crossPoolIds.length + ' / ' + Draft.CROSS_POOL_LIMIT + ' Selected';
      }

      crossGrid.innerHTML = '';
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
        meta.textContent = 'Static Cold P2 · ' + item.lab;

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
        crossGrid.appendChild(card);
      });
    }

    function renderSummary(draft) {
      var count = Draft.filledCount(draft);
      var crossCount = draft.crossPoolIds.length;
      if (dockCount) {
        dockCount.textContent = count + ' / 6 Bays Filled' + (crossCount ? ' + ' + crossCount + ' Cross-Pool' : '');
      }
      if (privBadge) {
        privBadge.hidden = count < Draft.MIN_BUNDLE_COUNT;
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

      var pct = Math.min(100, Math.round((count / Draft.MAX_BAYS) * 100));
      if (tierFill) tierFill.style.width = pct + '%';
      tierEls.forEach(function (el) {
        var t = parseInt(el.getAttribute('data-sv-tier'), 10);
        var reached = (t === 1 && count >= 3) || (t === 2 && count >= 4) || (t === 3 && count >= 5) || (t === 4 && count >= 6);
        el.setAttribute('data-sv-reached', reached ? 'true' : 'false');
      });
    }

    if (addBtn) {
      addBtn.addEventListener('click', function () {
        if (!global.SVCart || typeof global.SVCart.addBatch !== 'function') return;
        var items = Draft.buildBatchPayload();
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
      });
    }

    var market = Draft.resolveMarketFromUrl();
    if (market.isCA) {
      setState('ca_market_isolated');
    }

    renderPoolTabs();
    renderSkuGrid(Draft.getDraft());
    renderCrossPool(Draft.getDraft());
    renderSummary(Draft.getDraft());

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
