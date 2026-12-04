/**
 * SpaceVanta Fusion Tray Controller (F-01 · sv_routine_fusion_v01 · L5@v02 + PATCH-v02.1)
 * - Hosts unique Series B Child_Tray_B (Cold T1-A default / Hot LOD0|LOD1 when promoted & ?sv_3d!=off)
 * - Dual-Track 3D slot mounting: Hero 3D (30 SKUs) + Auto Minimal M-Proto (5 parametric base GLBs + MAT_AUTO_LABEL)
 * - Tap-to-Snap 280ms focus targeting + mobile horizontal bay swipe quick-swap + 4deg camera breath (CLS=0)
 * - Cross-page 240ms 12->72deg welcome opening focusing Bay 6 (T3-A / T3-B)
 * - P2 + SFX-3 <=480ms 3-stage tray seal ceremony (0ms under reduced-motion / ?sv_motion=off)
 * - Dietary conflict 3D bay highlight + Pool 5 48h laser badge + G-0 read-only lab readout (llmCallsCount === 0)
 * - ZERO innerHTML, ZERO bare hex, ZERO hardcoded prices
 */
(function (global) {
  'use strict';

  function initTray(rootEl) {
    if (!rootEl || rootEl.dataset.svTrayBound === 'true') return;
    var Draft = global.SVRoutineDraft;
    if (!Draft) return;
    rootEl.dataset.svTrayBound = 'true';

    var stageEl = rootEl.querySelector('[data-sv-fusion-stage]');
    var previewEl = rootEl.querySelector('[data-sv-bundle-preview]');
    var canvasEl = rootEl.querySelector('[data-sv-bundle-canvas]');
    var hotBadge = rootEl.querySelector('[data-sv-hot-badge]');
    var bay6Cue = rootEl.querySelector('[data-sv-bay6-cue]');
    var laserCue = rootEl.querySelector('[data-sv-laser-cue]');
    var lidBtn = rootEl.querySelector('[data-sv-lid-toggle]');
    var dropzone = rootEl.querySelector('[data-sv-dropzone="dont-want-it"]');
    var nudgeEl = rootEl.querySelector('[data-sv-boundary-nudge]');
    var focusText = rootEl.querySelector('[data-sv-focus-bay-text]');
    var focusWaBtn = rootEl.querySelector('[data-sv-focus-wa-btn]');
    var inspectBtn = rootEl.querySelector('[data-sv-inspect-3d]');
    var bayEls = Array.prototype.slice.call(rootEl.querySelectorAll('[data-sv-bay-index]'));
    var miniBays = Array.prototype.slice.call(rootEl.querySelectorAll('[data-sv-bay-trigger]'));

    var focusedIndex = 0;
    var hotActive = false;
    var dragIndex = -1;
    var hotMountTimer = null;
    var hotMounted = false;
    var hotHandle = null;
    var pendingWelcome = false;
    var pendingConflicts = [];
    var bay6Hovered = false;
    var MOUNT_TIMEOUT_MS = 3000;

    function getBundleHub() {
      return global.SpaceVanta && global.SpaceVanta.models && global.SpaceVanta.models.bundle;
    }

    function mapDraftSlotItems(draft) {
      var list = (draft && Array.isArray(draft.bays)) ? draft.bays : [];
      var out = [];
      for (var i = 0; i < 6; i++) {
        var it = Draft.getItem(list[i]);
        if (!it) {
          out.push(null);
        } else {
          out.push({
            id: it.id,
            skuId: it.skuId || it.id,
            sku: it.skuId || it.id,
            title: it.title,
            renderTier: it.renderTier || 'auto_mproto',
            formFactor: it.formFactor || 'craft_box',
            glbKey: it.glbKey || null,
            glbUrl: it.glbUrl || null,
            baseGlbUrl: it.baseGlbUrl || null,
            textureThumbUrl: it.textureThumbUrl || it.image || '',
            image: it.textureThumbUrl || it.image || '',
            url: it.url || '',
            options: it.options || []
          });
        }
      }
      return out;
    }

    function renderColdSeriesB() {
      if (!previewEl) return;
      if (hotHandle && typeof hotHandle.dispose === 'function') {
        try { hotHandle.dispose(); } catch (e) {}
        hotHandle = null;
      }
      var warmIdx = (typeof Draft.isWarmSeason === 'function' && Draft.isWarmSeason()) ? 5 : 1;
      var hub = getBundleHub();
      if (hub && typeof hub.mountCold === 'function') {
        hub.mountCold(previewEl, warmIdx, 'SpaceVanta Series B 6-Bay Curated Tray (T1-A Cold 2D)');
        return;
      }
      var dnaDs = (document.querySelector('[data-sv-dna]') || {}).dataset || {};
      var poster = warmIdx === 5 ? (dnaDs.bundleColdPosterWarm || dnaDs.bundleColdPoster) : dnaDs.bundleColdPoster;
      if (poster) {
        previewEl.setAttribute('data-sv-model-state', 'cold');
        var img = document.createElement('img');
        img.setAttribute('data-sv-cold-img', 'true');
        img.decoding = 'async';
        img.loading = 'lazy';
        img.alt = 'SpaceVanta Series B 6-Bay Curated Tray';
        img.src = poster;
        previewEl.replaceChildren(img);
      }
    }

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
      renderColdSeriesB();
      if (hotBadge) hotBadge.textContent = 'Cold 2D · Series B';
      setState('stage_3d_static_locked');
    }

    function syncConflictsToStage(draft) {
      var conflicts = (typeof Draft.getDietaryConflicts === 'function') ? Draft.getDietaryConflicts(draft) : [];
      var indices = conflicts.map(function (c) { return c.bayIndex; });
      pendingConflicts = indices;
      bayEls.forEach(function (el, idx) {
        el.setAttribute('data-sv-conflict', indices.indexOf(idx) >= 0 ? 'true' : 'false');
      });
      if (hotHandle && typeof hotHandle.setConflictBays === 'function') {
        try { hotHandle.setConflictBays(indices); } catch (e) {}
      }
    }

    function mountL3r2bHost() {
      var host = previewEl || canvasEl;
      if (!host) { degradeToStaticLocked(); return; }
      if (hotMountTimer) clearTimeout(hotMountTimer);

      var hub = getBundleHub();
      if (!hub || typeof hub.mountHot !== 'function') {
        degradeToStaticLocked();
        return;
      }

      hotMountTimer = setTimeout(function () {
        if (!hotMounted) degradeToStaticLocked();
      }, MOUNT_TIMEOUT_MS);

      var isStandalone = Boolean(rootEl.closest('[data-sv-module="sv_bundle_workspace_v01"]')) || rootEl.getAttribute('data-sv-view') === 'top_ortho';
      var viewMode = isStandalone ? 'bundle_standalone' : 'scene_hybrid';
      var lod = isStandalone ? 'lod0' : 'lod1';
      var lidIsOpen = rootEl.getAttribute('data-sv-lid') !== 'closed';
      var slotItems = mapDraftSlotItems(Draft.getDraft());
      var dnaDs = (document.querySelector('[data-sv-dna]') || {}).dataset || {};

      try {
        Promise.resolve(hub.mountHot(host, {
          lod: lod,
          viewMode: viewMode,
          initialLidOpen: lidIsOpen,
          fxProfileUrl: dnaDs.fxBundleProfile || '',
          slotItems: slotItems,
          onLidToggle: function (deg) {
            var opened = deg > 0;
            rootEl.setAttribute('data-sv-lid', opened ? 'open' : 'closed');
            if (lidBtn) {
              lidBtn.setAttribute('aria-pressed', opened ? 'true' : 'false');
              lidBtn.textContent = opened ? 'Close Lid 0°' : 'Open Lid 72°';
            }
          },
          onBaySelect: function (bayIdx) {
            if (typeof bayIdx === 'number' && bayIdx >= 0 && bayIdx < 6) {
              setFocusedBay(bayIdx, true);
            }
          },
          onBayRemove: function (bayIdx) {
            if (typeof bayIdx === 'number' && bayIdx >= 0 && bayIdx < 6) {
              removeBay(bayIdx);
            }
          },
          onBaySwap: function (fromIdx, toIdx) {
            if (typeof Draft.swapBays === 'function') {
              focusedIndex = toIdx;
              Draft.swapBays(fromIdx, toIdx);
            }
          },
          onBaySwipeSwap: function (bayIdx, dir) {
            if (typeof bayIdx === 'number' && bayIdx >= 0 && bayIdx < 6) {
              swapBay(bayIdx, dir || 1);
            }
          },
          onSlotDrop: function (bayIdx, rawJson) {
            try {
              var p = JSON.parse(rawJson);
              if (p.kind === 'pool' && p.itemId) {
                focusedIndex = bayIdx;
                Draft.setBay(bayIdx, p.itemId);
              } else if (p.kind === 'slot' && typeof p.fromIdx === 'number' && p.fromIdx !== bayIdx && typeof Draft.swapBays === 'function') {
                focusedIndex = bayIdx;
                Draft.swapBays(p.fromIdx, bayIdx);
              }
            } catch (e) {}
          }
        })).then(function (res) {
          if (hotMountTimer) { clearTimeout(hotMountTimer); hotMountTimer = null; }
          if (!res || res.ok === false || res.mode === 'cold') {
            degradeToStaticLocked();
            return;
          }
          hotMounted = true;
          hotHandle = res;
          if (typeof res.preloadTextures === 'function' && Array.isArray(Draft.CATALOG)) {
            res.preloadTextures(Draft.CATALOG.map(function (c) { return c && (c.textureThumbUrl || c.image); }).filter(Boolean));
          }
          if (pendingConflicts.length && typeof res.setConflictBays === 'function') {
            try { res.setConflictBays(pendingConflicts); } catch (e) {}
          }
          if (pendingWelcome && typeof res.playWelcomeOpen === 'function') {
            pendingWelcome = false;
            focusedIndex = 5;
            try { res.playWelcomeOpen(5); } catch (e) {}
            render(Draft.getDraft());
          }
          if (hotBadge) hotBadge.textContent = 'Hot 3D · Child_Tray_B (' + (res.shadowProfile || 'T2-A') + ')';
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
        hotMounted = false;
        if (stageEl) stageEl.setAttribute('data-sv-role', 'COLD');
        if (canvasEl) {
          canvasEl.hidden = true;
          canvasEl.style.pointerEvents = 'none';
        }
        renderColdSeriesB();
        if (hotBadge) hotBadge.textContent = 'Cold 2D · Series B';
        setState('fusion_cold_peek');
        return;
      }
      if (hotActive && hotMounted) return;
      hotActive = true;
      if (stageEl) stageEl.setAttribute('data-sv-role', 'HOT');
      if (hotBadge) hotBadge.textContent = 'Hot 3D · Child_Tray_B';
      setState('fusion_hot_active');
      mountL3r2bHost();
    }

    function setFocusedBay(idx, fromStage) {
      if (idx < 0 || idx >= 6) return;
      focusedIndex = idx;
      if (!fromStage && hotHandle && typeof hotHandle.highlightSlot === 'function') {
        try { hotHandle.highlightSlot(idx); } catch (e) {}
      }
      render(Draft.getDraft());
      try {
        rootEl.dispatchEvent(new CustomEvent('sv:bay-focus', {
          bubbles: true,
          detail: { bayIndex: idx }
        }));
      } catch (e) {}
    }

    function updateFocusBar(draft, idx) {
      if (!focusText) return;
      var id = draft.bays[idx];
      var item = Draft.getItem(id);
      focusText.textContent = '';
      if (!item) {
        focusText.textContent = 'Bay 0' + (idx + 1) + ' is open — tap any Specimen Card below to snap into this bay.';
        if (focusWaBtn) focusWaBtn.hidden = true;
        return;
      }
      var tierLabel = item.renderTier === 'hero_3d' ? 'Hero 3D' : ('Auto M-Proto · ' + (item.formFactor || 'craft_box'));
      focusText.appendChild(document.createTextNode('Bay 0' + (idx + 1) + ' · '));
      if (item.url) {
        var link = document.createElement('a');
        link.href = item.url;
        link.className = 'sv-rf-focus-bar__link';
        link.textContent = item.title;
        focusText.appendChild(link);
      } else {
        focusText.appendChild(document.createTextNode(item.title));
      }
      var labCode = item.labReportRef || item.lab || 'CNAS-VERIFIED';
      var extra = ' · ' + (item.maker || 'SpaceVanta') + ' · Lab: ' + labCode + ' · ' + tierLabel;
      focusText.appendChild(document.createTextNode(extra));
      if (focusWaBtn) {
        focusWaBtn.hidden = false;
        focusWaBtn.setAttribute('data-sv-open-what-arrives', item.id);
      }
    }

    function renderBay6AndLaser(draft) {
      if (bay6Cue && typeof Draft.getBay6PrivilegeState === 'function') {
        var b6 = Draft.getBay6PrivilegeState(draft);
        if (b6.mode === 'T3-A' && bay6Hovered) {
          bay6Cue.textContent = 'T3-B · Fill Bay 6 for 10% Routine Saving';
          bay6Cue.setAttribute('data-sv-bay6-mode', 'T3-B');
        } else {
          bay6Cue.textContent = b6.badgeText;
          bay6Cue.setAttribute('data-sv-bay6-mode', b6.mode);
        }
      }
      if (laserCue) {
        laserCue.hidden = !Draft.hasPool5InDraft(draft);
      }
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
        if (item && (item.pool === 'pool_5' || item.laser48h)) {
          el.setAttribute('data-sv-laser-48h', 'true');
        } else {
          el.removeAttribute('data-sv-laser-48h');
        }
        if (nameEl) {
          if (item) nameEl.textContent = item.title;
          else nameEl.textContent = idx === 5 && count >= 4 ? 'Privilege Bonus / 10% Slot' : 'Open Bay';
        }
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

      renderBay6AndLaser(draft);
      syncConflictsToStage(draft);
      updateFocusBar(draft, focusedIndex);
    }

    function removeBay(idx) {
      Draft.setBay(idx, null);
      var count = Draft.filledCount(Draft.getDraft());
      if (count < Draft.MIN_BUNDLE_COUNT) {
        setState('fusion_dont_want_nudge');
      }
    }

    function swapBay(idx, dir) {
      focusedIndex = idx;
      setState('fusion_bay_swapping');
      var draft = Draft.getDraft();
      var current = Draft.getItem(draft.bays[idx]);
      var visiblePools = Draft.getVisiblePools().map(function (p) { return p.id; });
      var poolId = current && visiblePools.indexOf(current.pool) >= 0 ? current.pool : visiblePools[0];
      var candidates = (typeof Draft.getCatalogItems === 'function'
        ? Draft.getCatalogItems({ pool: poolId, dietary: draft.dietary })
        : Draft.CATALOG.filter(function (c) { return c.pool === poolId; })
      ).filter(function (c) {
        return !current || c.id !== current.id;
      });
      if (candidates.length) {
        var step = (dir && dir < 0) ? (candidates.length - 1) : (idx % candidates.length);
        var pick = candidates[step % candidates.length];
        Draft.setBay(idx, pick.id);
      }
      render(Draft.getDraft());
    }

    function playWelcomeOpen() {
      focusedIndex = 5;
      if (hotHandle && typeof hotHandle.playWelcomeOpen === 'function') {
        try { hotHandle.playWelcomeOpen(5); } catch (e) {}
      } else {
        pendingWelcome = true;
      }
      render(Draft.getDraft());
    }

    var lastSealPromise = null;

    function playSealCeremony() {
      rootEl.setAttribute('data-sv-seal-state', 'sealing');
      if (hotHandle && typeof hotHandle.playSealCeremony === 'function') {
        lastSealPromise = Promise.resolve(hotHandle.playSealCeremony()).then(function (res) {
          rootEl.setAttribute('data-sv-seal-state', 'sealed');
          rootEl.setAttribute('data-sv-lid', 'closed');
          if (lidBtn) {
            lidBtn.setAttribute('aria-pressed', 'false');
            lidBtn.textContent = 'Open Lid 72°';
          }
          return res;
        });
        return lastSealPromise;
      }
      rootEl.setAttribute('data-sv-seal-state', 'sealed');
      rootEl.setAttribute('data-sv-lid', 'closed');
      lastSealPromise = Promise.resolve({ ok: true, durationMs: 0, mode: 'cold_cut', maxOvershootDeg: 0 });
      return lastSealPromise;
    }

    bayEls.forEach(function (el, idx) {
      if (idx === 5) {
        el.addEventListener('mouseenter', function () {
          bay6Hovered = true;
          renderBay6AndLaser(Draft.getDraft());
        });
        el.addEventListener('mouseleave', function () {
          bay6Hovered = false;
          renderBay6AndLaser(Draft.getDraft());
        });
      }
      el.addEventListener('click', function (ev) {
        var target = ev.target;
        if (target && target.closest('[data-sv-bay-remove]')) {
          removeBay(idx);
          return;
        }
        if (target && target.closest('[data-sv-bay-swap]')) {
          swapBay(idx, 1);
          return;
        }
        setFocusedBay(idx, false);
      });

      el.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          if (ev.target === el) {
            ev.preventDefault();
            setFocusedBay(idx, false);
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
        setFocusedBay(idx, false);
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

    if (previewEl) {
      previewEl.style.cursor = 'pointer';
      previewEl.addEventListener('click', function () {
        if (!hotActive && !is3dOff()) {
          syncHotMode(true);
        }
      });
    }

    if (lidBtn) {
      lidBtn.addEventListener('click', function () {
        if (!hotActive && !is3dOff()) {
          syncHotMode(true);
          return;
        }
        var isOpen = rootEl.getAttribute('data-sv-lid') === 'open';
        rootEl.setAttribute('data-sv-lid', isOpen ? 'closed' : 'open');
        lidBtn.setAttribute('aria-pressed', isOpen ? 'false' : 'true');
        lidBtn.textContent = isOpen ? 'Open Lid 72°' : 'Close Lid 0°';
        if (hotHandle && typeof hotHandle.toggleLid === 'function') {
          try { hotHandle.toggleLid(); } catch (e) {}
        }
      });
    }

    if (inspectBtn) {
      inspectBtn.addEventListener('click', function () {
        if (!hotActive && !is3dOff()) {
          syncHotMode(true);
        }
        if (global.SVWhatArrives && typeof global.SVWhatArrives.openInspect === 'function') {
          setState('overlay_inspect_3d_open');
          global.SVWhatArrives.openInspect(inspectBtn, rootEl);
        }
      });
    }

    rootEl._svSyncHotMode = syncHotMode;
    rootEl._svGetFocusedBay = function () { return focusedIndex; };
    rootEl._svSetFocusedBay = function (idx) { setFocusedBay(idx, false); };
    rootEl._svPlayWelcomeOpen = playWelcomeOpen;
    rootEl._svPlaySealCeremony = playSealCeremony;
    rootEl._svGetLastSealPromise = function () { return lastSealPromise; };
    rootEl._svSetConflictBays = function (indices) {
      pendingConflicts = Array.isArray(indices) ? indices.slice() : [];
      if (hotHandle && typeof hotHandle.setConflictBays === 'function') {
        try { hotHandle.setConflictBays(pendingConflicts); } catch (e) {}
      }
    };
    rootEl._svGetHotHandle = function () { return hotHandle; };

    Draft.subscribe(function (draft, reason) {
      if (reason === 'hashchange' || reason === 'env-refresh') {
        if (is3dOff()) syncHotMode(false);
      }
      render(draft);
      if (hotHandle && typeof hotHandle.updateSlotItems === 'function') {
        try { hotHandle.updateSlotItems(mapDraftSlotItems(draft)); } catch (e) {}
      }
    });

    renderColdSeriesB();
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
