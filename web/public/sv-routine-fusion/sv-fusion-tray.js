/**
 * SpaceVanta Fusion Tray Controller (F-01 · sv_routine_fusion_v01 · L5@v01)
 * - Hosts unique B-gen L3r2-B (Cold 2D default / Hot 1/4 when promoted & ?sv_3d!=off)
 * - Dual-mode remove: Desktop drag to [data-sv-dropzone="dont-want-it"] + Mobile/Keyboard [Swap]/[Remove]
 * - Zero-CLS boundary_nudge when filledCount < 4
 * - Read-only G-0 focus_bay readout (llmCallsCount === 0)
 * - Mobile 1A sticky 6-Bay Mini Strip + Inspect 3D Box sheet
 */
(function (global) {
  'use strict';

  function initTray(rootEl) {
    if (!rootEl || rootEl.dataset.svTrayBound === 'true') return;
    var Draft = global.SVRoutineDraft;
    if (!Draft) return;
    rootEl.dataset.svTrayBound = 'true';

    var stageEl = rootEl.querySelector('[data-sv-fusion-stage]');
    var canvasEl = rootEl.querySelector('[data-sv-bundle-canvas]');
    var hotBadge = rootEl.querySelector('[data-sv-hot-badge]');
    var lidBtn = rootEl.querySelector('[data-sv-lid-toggle]');
    var dropzone = rootEl.querySelector('[data-sv-dropzone="dont-want-it"]');
    var nudgeEl = rootEl.querySelector('[data-sv-boundary-nudge]');
    var focusText = rootEl.querySelector('[data-sv-focus-bay-text]');
    var inspectBtn = rootEl.querySelector('[data-sv-inspect-3d]');
    var bayEls = Array.prototype.slice.call(rootEl.querySelectorAll('[data-sv-bay-index]'));
    var miniBays = Array.prototype.slice.call(rootEl.querySelectorAll('[data-sv-bay-trigger]'));

    var focusedIndex = 0;
    var hotActive = false;
    var dragIndex = -1;
    var hotMountTimer = null;
    var hotMounted = false;
    var MOUNT_TIMEOUT_MS = 3000;

    function setState(nextState) {
      rootEl.setAttribute('data-sv-state', nextState);
    }

    function is3dOff() {
      var flags = Draft.parseKillSwitches();
      return flags.sv_3d === 'off' || document.documentElement.getAttribute('data-sv-3d') === 'off';
    }

    function degradeToStaticLocked() {
      if (hotMountTimer) { clearTimeout(hotMountTimer); hotMountTimer = null; }
      hotActive = false;
      hotMounted = false;
      if (stageEl) stageEl.setAttribute('data-sv-role', 'COLD');
      if (canvasEl) {
        canvasEl.hidden = true;
        canvasEl.style.pointerEvents = 'none';
      }
      if (hotBadge) hotBadge.textContent = 'Cold 2D · Static Locked';
      setState('stage_3d_static_locked');
    }

    function mountL3r2bHost() {
      if (!canvasEl) { degradeToStaticLocked(); return; }
      canvasEl.style.pointerEvents = 'none';
      if (hotMountTimer) clearTimeout(hotMountTimer);

      var driver = global.BundleDriver || (global.SpaceVanta && global.SpaceVanta.models && global.SpaceVanta.models.bundle);
      if (!driver || typeof driver.mountStage !== 'function') {
        /* Host asset public/sv-model/bundle/ L3r2-B not yet live: stay interactive on 6-bay grid, auto-lock after 3000ms */
        hotMountTimer = setTimeout(function () {
          if (!hotMounted) degradeToStaticLocked();
        }, MOUNT_TIMEOUT_MS);
        return;
      }

      hotMountTimer = setTimeout(function () {
        if (!hotMounted) degradeToStaticLocked();
      }, MOUNT_TIMEOUT_MS);

      try {
        Promise.resolve(driver.mountStage(canvasEl, {
          assetPath: 'public/sv-model/bundle/',
          modelId: 'L3r2-B',
          viewMode: rootEl.getAttribute('data-sv-view') || 'three_quarter'
        })).then(function (ok) {
          if (hotMountTimer) { clearTimeout(hotMountTimer); hotMountTimer = null; }
          if (ok === false) {
            degradeToStaticLocked();
            return;
          }
          hotMounted = true;
          canvasEl.style.pointerEvents = 'none';
          setState('fusion_hot_active');
        }).catch(function () {
          degradeToStaticLocked();
        });
      } catch (e) {
        degradeToStaticLocked();
      }
    }

    function syncHotMode(wantHot) {
      if (is3dOff()) {
        degradeToStaticLocked();
        return;
      }
      if (!wantHot) {
        if (hotMountTimer) { clearTimeout(hotMountTimer); hotMountTimer = null; }
        hotActive = false;
        if (stageEl) stageEl.setAttribute('data-sv-role', 'COLD');
        if (canvasEl) {
          canvasEl.hidden = true;
          canvasEl.style.pointerEvents = 'none';
        }
        if (hotBadge) hotBadge.textContent = 'Cold 2D';
        setState('fusion_cold_peek');
        return;
      }
      hotActive = true;
      if (stageEl) stageEl.setAttribute('data-sv-role', 'HOT');
      if (canvasEl) {
        canvasEl.hidden = false;
        canvasEl.style.pointerEvents = 'none';
      }
      if (hotBadge) hotBadge.textContent = 'Hot 1/4 · L3r2-B';
      setState('fusion_hot_active');
      mountL3r2bHost();
    }

    function updateFocusBar(draft, idx) {
      if (!focusText) return;
      var id = draft.bays[idx];
      var item = Draft.getItem(id);
      if (!item) {
        focusText.textContent = 'Bay 0' + (idx + 1) + ' is open — select any SKU from the pool rail to calibrate.';
        return;
      }
      focusText.textContent = 'Bay 0' + (idx + 1) + ' · ' + item.title + ' · Maker: ' + item.maker + ' · Lab: ' + item.lab;
    }

    function render(draft) {
      var count = Draft.filledCount(draft);
      bayEls.forEach(function (el, idx) {
        var id = draft.bays[idx];
        var item = Draft.getItem(id);
        var nameEl = el.querySelector('[data-sv-bay-name]');
        el.setAttribute('data-sv-filled', item ? 'true' : 'false');
        el.setAttribute('data-sv-focused', idx === focusedIndex ? 'true' : 'false');
        el.setAttribute('draggable', item ? 'true' : 'false');
        if (nameEl) nameEl.textContent = item ? item.title : 'Open Bay';
      });

      miniBays.forEach(function (btn, idx) {
        var filled = !!draft.bays[idx];
        btn.setAttribute('data-sv-filled', filled ? 'true' : 'false');
        btn.setAttribute('aria-pressed', idx === focusedIndex ? 'true' : 'false');
      });

      if (nudgeEl) {
        var belowMin = count < Draft.MIN_BUNDLE_COUNT;
        nudgeEl.hidden = !belowMin;
        if (belowMin && count > 0) {
          setState('fusion_dont_want_nudge');
        }
      }

      if (is3dOff()) {
        syncHotMode(false);
      }

      updateFocusBar(draft, focusedIndex);
    }

    function removeBay(idx) {
      Draft.setBay(idx, null);
      var count = Draft.filledCount(Draft.getDraft());
      if (count < Draft.MIN_BUNDLE_COUNT) {
        setState('fusion_dont_want_nudge');
      }
    }

    function swapBay(idx) {
      focusedIndex = idx;
      setState('fusion_bay_swapping');
      var draft = Draft.getDraft();
      var current = Draft.getItem(draft.bays[idx]);
      var visiblePools = Draft.getVisiblePools().map(function (p) { return p.id; });
      var poolId = current && visiblePools.indexOf(current.pool) >= 0 ? current.pool : visiblePools[0];
      var candidates = Draft.CATALOG.filter(function (c) {
        return c.pool === poolId && c.id !== (current && current.id);
      });
      if (candidates.length) {
        var pick = candidates[idx % candidates.length];
        Draft.setBay(idx, pick.id);
      }
      render(Draft.getDraft());
    }

    bayEls.forEach(function (el, idx) {
      el.addEventListener('click', function (ev) {
        var target = ev.target;
        if (target && target.closest('[data-sv-bay-remove]')) {
          removeBay(idx);
          return;
        }
        if (target && target.closest('[data-sv-bay-swap]')) {
          swapBay(idx);
          return;
        }
        focusedIndex = idx;
        render(Draft.getDraft());
      });

      el.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          if (ev.target === el) {
            ev.preventDefault();
            focusedIndex = idx;
            render(Draft.getDraft());
          }
        }
      });

      el.addEventListener('dragstart', function (ev) {
        dragIndex = idx;
        if (ev.dataTransfer) {
          ev.dataTransfer.effectAllowed = 'move';
          try { ev.dataTransfer.setData('text/plain', String(idx)); } catch (e) {}
        }
      });

      el.addEventListener('dragend', function () {
        dragIndex = -1;
        if (dropzone) dropzone.setAttribute('data-sv-dragover', 'false');
      });
    });

    miniBays.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        focusedIndex = idx;
        render(Draft.getDraft());
      });
    });

    if (dropzone) {
      dropzone.addEventListener('dragover', function (ev) {
        ev.preventDefault();
        dropzone.setAttribute('data-sv-dragover', 'true');
      });
      dropzone.addEventListener('dragleave', function () {
        dropzone.setAttribute('data-sv-dragover', 'false');
      });
      dropzone.addEventListener('drop', function (ev) {
        ev.preventDefault();
        dropzone.setAttribute('data-sv-dragover', 'false');
        var idx = dragIndex;
        if (idx < 0 && ev.dataTransfer) {
          var parsed = parseInt(ev.dataTransfer.getData('text/plain'), 10);
          if (!isNaN(parsed)) idx = parsed;
        }
        if (idx >= 0) removeBay(idx);
        dragIndex = -1;
      });
    }

    if (lidBtn) {
      lidBtn.addEventListener('click', function () {
        var isOpen = rootEl.getAttribute('data-sv-lid') === 'open';
        rootEl.setAttribute('data-sv-lid', isOpen ? 'closed' : 'open');
        lidBtn.setAttribute('aria-pressed', isOpen ? 'false' : 'true');
        lidBtn.textContent = isOpen ? 'Open Lid 72°' : 'Close Lid 0°';
      });
    }

    if (inspectBtn) {
      inspectBtn.addEventListener('click', function () {
        if (global.SVWhatArrives && typeof global.SVWhatArrives.openInspect === 'function') {
          setState('overlay_inspect_3d_open');
          global.SVWhatArrives.openInspect(inspectBtn, rootEl);
        }
      });
    }

    rootEl._svSyncHotMode = syncHotMode;
    Draft.subscribe(function (draft, reason) {
      if (reason === 'hashchange' || reason === 'env-refresh') {
        if (is3dOff()) syncHotMode(false);
      }
      render(draft);
    });

    render(Draft.getDraft());
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-sv-fusion-tray]');
    for (var i = 0; i < nodes.length; i++) initTray(nodes[i]);
  }

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);

  global.SVFusionTray = { init: initTray, boot: boot };
})(window);
