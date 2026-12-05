(function () {
  "use strict";

  var root = document.querySelector('[data-sv-module="home-core-showcase"]');
  if (!root || root.getAttribute("data-sv-hcs-ready") === "1") return;
  root.setAttribute("data-sv-hcs-ready", "1");

  var srEl = document.querySelector("[data-sv-sr-live]") || root.querySelector("[data-sv-sr-live]");
  var toastEl = root.querySelector("[data-sv-toast]");
  var fusionEl = root.querySelector("[data-sv-fusion]");
  var sceneTitleEl = root.querySelector("[data-sv-scene-title]");
  var sceneCopyEl = root.querySelector("[data-sv-scene-copy]");
  var bundlePeekBtn = root.querySelector('[data-action="bundle-promote"]');
  var bundleActiveEl = root.querySelector("[data-sv-bundle-active]");
  var bundleHostEl = root.querySelector('[data-sv-stage-host="bundle"]');

  var mtoExpandBtn = root.querySelector('[data-action="mto-expand"]');

  var state = "scene_dominant_idle";
  var lastIntentKey = "";
  var lastIntentAt = 0;
  var coldParkTimer = 0;
  var lastTriggerEl = null;
  var portalInst = null;

  // Single persistent WebGL context (Hot 1/4) for inline Bundle preview (Home MTO strictly uses unified Spatial Float)
  var stageState = {
    canvas: null,
    gl: null,
    program: null,
    buffers: [],
    geometries: 0,
    baselineGeometries: 0,
    raf: 0,
    owner: null, // "bundle"
    lidDeg: 72,
    topView: false,
    disposeCount: 0
  };

  function setState(next) {
    state = next;
    root.setAttribute("data-sv-state", next);
  }

  function readFlag(name) {
    var q = new URLSearchParams(location.search);
    var h = new URLSearchParams(String(location.hash || "").replace(/^#/, "").replace(/^[?/]/, ""));
    var val = q.get(name);
    if (val == null) val = h.get(name);
    return val;
  }

  function isOff(name) {
    var v = readFlag(name);
    return v === "off" || v === "0" || v === "false";
  }

  function currentMarket() {
    if (window.SpaceVanta && window.SpaceVanta.market && typeof window.SpaceVanta.market.get === "function") {
      try { return window.SpaceVanta.market.get().key || "hk"; } catch (_) {}
    }
    var m = location.pathname.match(/^\/([a-z]{2}-[a-z]{2})(\/|$)/i);
    return m ? m[1].toLowerCase() : "hk";
  }

  function emit(name, detail) {
    try {
      root.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, detail: detail }));
    } catch (_) {}
  }

  function announce(msg) {
    var sv = window.SpaceVanta || window.SV;
    if (sv && sv.kit && sv.kit.toast && typeof sv.kit.toast.announce === "function") {
      sv.kit.toast.announce(msg);
      return;
    }
    if (!srEl || !msg) return;
    srEl.textContent = "";
    setTimeout(function () { srEl.textContent = msg; }, 20);
  }

  function showToast(msg) {
    var sv = window.SpaceVanta || window.SV;
    if (sv && sv.kit && sv.kit.toast && typeof sv.kit.toast.show === "function") {
      sv.kit.toast.show(msg);
      return;
    }
    if (!toastEl || !msg) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    setTimeout(function () { toastEl.hidden = true; }, 1800);
  }

  function checkIdempotent(key) {
    var now = performance.now();
    if (key === lastIntentKey && now - lastIntentAt < 2500) {
      showToast("Request #1 already active — not duplicated.");
      return false;
    }
    lastIntentKey = key;
    lastIntentAt = now;
    return true;
  }

  // Warm paper RGB reader (never falls back to black)
  function readWarmPaperRgb() {
    var cs = getComputedStyle(document.documentElement);
    var raw = cs.getPropertyValue("--svd-paper").trim() || cs.getPropertyValue("--sv-paper").trim();
    var m = raw.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
    if (m) return [Number(m[1]) / 255, Number(m[2]) / 255, Number(m[3]) / 255];
    if (/^#[0-9a-f]{6}$/i.test(raw)) {
      return [parseInt(raw.slice(1, 3), 16) / 255, parseInt(raw.slice(3, 5), 16) / 255, parseInt(raw.slice(5, 7), 16) / 255];
    }
    return [251 / 255, 247 / 255, 240 / 255];
  }

  function stopRenderLoop() {
    if (stageState.raf) {
      cancelAnimationFrame(stageState.raf);
      stageState.raf = 0;
    }
  }

  function disposeStage() {
    stopRenderLoop();
    if (stageState.gl) {
      stageState.buffers.forEach(function (b) { stageState.gl.deleteBuffer(b); });
      stageState.buffers = [];
      if (stageState.program) {
        stageState.gl.deleteProgram(stageState.program);
        stageState.program = null;
      }
      stageState.geometries = stageState.baselineGeometries;
    }
    if (stageState.canvas && stageState.canvas.parentElement) {
      stageState.canvas.parentElement.removeChild(stageState.canvas);
    }
    stageState.canvas = null;
    stageState.gl = null;
    stageState.owner = null;
    stageState.disposeCount += 1;
    root.setAttribute("data-sv-geometries", String(stageState.geometries));
  }

  var workerPoolCache = null;
  var bundleSlots = [null, null, null, null, null, null];
  var bundlePoolCandidates = [];
  var bundleStageHandle = null;

  function fetchSharedWorkerSets() {
    if (workerPoolCache) return Promise.resolve(workerPoolCache);
    var models = window.SpaceVanta && window.SpaceVanta.models;
    if (!models || !models.bundle || typeof models.bundle.fetchPool !== "function") {
      return Promise.resolve([]);
    }
    return models.bundle.fetchPool().then(function (res) {
      var sets = (res && res.ok && Array.isArray(res.sets)) ? res.sets : [];
      workerPoolCache = sets;
      return sets;
    }).catch(function () { return []; });
  }

  function syncBundle3DSlots() {
    if (bundleStageHandle && typeof bundleStageHandle.updateSlotItems === "function") {
      bundleStageHandle.updateSlotItems(bundleSlots);
    }
  }

  var selectedBundleBayIdx = -1;
  var lastHcsRemoved = null;

  function renderSlotDeck(opts) {
    var container = opts.container;
    var slots = opts.slots;
    var candidates = opts.candidates;
    var onChanged = opts.onChanged;
    if (!container) return;

    container.replaceChildren();

    // ===== BUNDLE CURATION UX: Compact In-Tray Strip + "Don't want it" Drop Zone + Out-of-Tray Candidates First =====
    var inTrayIds = Object.create(null);
    slots.forEach(function (it, idx) {
      if (it && it.id) {
        if (!inTrayIds[it.id]) inTrayIds[it.id] = [];
        inTrayIds[it.id].push(idx + 1);
      }
    });

    var trayBarWrap = document.createElement("div");
    trayBarWrap.className = "sv-hcs-tray-dock";

    var traySlotsRow = document.createElement("div");
    traySlotsRow.className = "sv-hcs-tray-dock__slots";

    slots.forEach(function (item, idx) {
      var pill = document.createElement("div");
      pill.className = "sv-hcs-bay-pill" + (item ? " is-filled" : " is-empty") + (selectedBundleBayIdx === idx ? " is-selected" : "");
      pill.setAttribute("data-slot-index", String(idx));
      pill.draggable = Boolean(item);
      pill.setAttribute("role", "button");
      pill.setAttribute("tabindex", "0");

      pill.addEventListener("click", function () {
        selectedBundleBayIdx = selectedBundleBayIdx === idx ? -1 : idx;
        if (bundleStageHandle && typeof bundleStageHandle.highlightSlot === "function") {
          bundleStageHandle.highlightSlot(selectedBundleBayIdx);
        }
        refreshBundleDeck();
      });
      pill.addEventListener("dragstart", function (ev) {
        if (!item || !ev.dataTransfer) return;
        selectedBundleBayIdx = idx;
        trayBarWrap.classList.add("is-dragging-out");
        ev.dataTransfer.setData("text/plain", JSON.stringify({ kind: "slot", fromIdx: idx }));
      });
      pill.addEventListener("dragend", function () {
        trayBarWrap.classList.remove("is-dragging-out");
      });
      pill.addEventListener("dragover", function (ev) {
        ev.preventDefault();
        pill.classList.add("is-dragover");
      });
      pill.addEventListener("dragleave", function () {
        pill.classList.remove("is-dragover");
      });
      pill.addEventListener("drop", function (ev) {
        ev.preventDefault();
        pill.classList.remove("is-dragover");
        trayBarWrap.classList.remove("is-dragging-out");
        var raw = "";
        try { raw = ev.dataTransfer.getData("text/plain") || ""; } catch (_) {}
        if (!raw) return;
        try {
          var payload = JSON.parse(raw);
          if (payload.kind === "slot" && typeof payload.fromIdx === "number" && payload.fromIdx !== idx) {
            var tmp = slots[idx];
            slots[idx] = slots[payload.fromIdx];
            slots[payload.fromIdx] = tmp;
            selectedBundleBayIdx = idx;
            onChanged("Swapped BAY 0" + (payload.fromIdx + 1) + " ↔ BAY 0" + (idx + 1));
          } else if (payload.kind === "pool" && typeof payload.poolIdx === "number" && candidates[payload.poolIdx]) {
            slots[idx] = candidates[payload.poolIdx];
            selectedBundleBayIdx = idx;
            onChanged("Placed " + slots[idx].title + " into BAY 0" + (idx + 1));
          }
        } catch (_) {}
      });

      var tag = document.createElement("span");
      tag.className = "sv-hcs-bay-pill__num";
      tag.textContent = "0" + (idx + 1);
      pill.appendChild(tag);

      if (item && item.image) {
        var th = document.createElement("img");
        th.className = "sv-hcs-bay-pill__img";
        th.src = item.image;
        th.alt = "";
        th.addEventListener("error", function () { th.hidden = true; }, { once: true });
        pill.appendChild(th);
      }

      var nm = document.createElement("span");
      nm.className = "sv-hcs-bay-pill__title";
      nm.textContent = item ? item.title : "Empty Bay";
      pill.appendChild(nm);

      if (item) {
        var quickRm = document.createElement("button");
        quickRm.type = "button";
        quickRm.className = "sv-hcs-bay-pill__rm";
        quickRm.setAttribute("data-sv-hcs-bay-rm", String(idx));
        quickRm.setAttribute("aria-label", "Remove " + (item.title || "item") + " from BAY 0" + (idx + 1));
        quickRm.title = "Remove from BAY 0" + (idx + 1);
        quickRm.textContent = "×";
        quickRm.addEventListener("click", function (ev) {
          ev.stopPropagation();
          var rt = item.title || ("BAY 0" + (idx + 1));
          lastHcsRemoved = { idx: idx, item: item };
          slots[idx] = null;
          selectedBundleBayIdx = idx;
          onChanged("Removed " + rt + " from BAY 0" + (idx + 1));
        });
        pill.appendChild(quickRm);
      }

      traySlotsRow.appendChild(pill);
    });

    trayBarWrap.appendChild(traySlotsRow);

    // Upgraded Remove Dock + Selected Item Info + 1-Click Undo (100% textContent, zero innerHTML)
    var removeZone = document.createElement("div");
    removeZone.className = "sv-hcs-remove-zone" + ((selectedBundleBayIdx >= 0 && slots[selectedBundleBayIdx]) || lastHcsRemoved ? " is-active" : "");
    removeZone.setAttribute("data-sv-drop-remove", "true");
    var selItem = selectedBundleBayIdx >= 0 ? slots[selectedBundleBayIdx] : null;
    var rmText = document.createElement("div");
    rmText.className = "sv-hcs-remove-zone__text";
    if (selItem) {
      if (selItem.image) {
        var selThumb = document.createElement("img");
        selThumb.className = "sv-hcs-remove-zone__thumb";
        selThumb.src = selItem.image;
        selThumb.alt = "";
        selThumb.addEventListener("error", function () { selThumb.hidden = true; }, { once: true });
        rmText.appendChild(selThumb);
      }
      var selMeta = document.createElement("div");
      selMeta.className = "sv-hcs-remove-zone__meta";
      var strongBay = document.createElement("strong");
      strongBay.textContent = "BAY 0" + (selectedBundleBayIdx + 1) + " · ";
      selMeta.appendChild(strongBay);
      if (selItem.url) {
        var selLink = document.createElement("a");
        selLink.className = "sv-hcs-remove-zone__link";
        selLink.href = selItem.url;
        selLink.textContent = String(selItem.title || "Product");
        selMeta.appendChild(selLink);
      } else {
        selMeta.appendChild(document.createTextNode(String(selItem.title || "Product")));
      }
      var optSummary = (Array.isArray(selItem.options) && selItem.options.length)
        ? (" · " + selItem.options[0].title + (selItem.options.length > 1 ? (" (+" + (selItem.options.length - 1) + " options)") : ""))
        : (selItem.mode ? (" · " + selItem.mode) : "");
      if (optSummary) {
        var optSpan = document.createElement("span");
        optSpan.className = "sv-hcs-remove-zone__sub";
        optSpan.textContent = optSummary;
        selMeta.appendChild(optSpan);
      }
      rmText.appendChild(selMeta);
      removeZone.appendChild(rmText);

      var rmActions = document.createElement("div");
      rmActions.className = "sv-hcs-remove-zone__actions";
      if (selItem.url) {
        var pdpLink = document.createElement("a");
        pdpLink.className = "sv-hcs-remove-zone__pdp";
        pdpLink.href = selItem.url;
        pdpLink.textContent = "Product ↗";
        rmActions.appendChild(pdpLink);
      }
      var rmBtn = document.createElement("button");
      rmBtn.type = "button";
      rmBtn.className = "sv-hcs-remove-zone__btn";
      rmBtn.setAttribute("data-sv-dont-want-btn", "");
      rmBtn.textContent = "Remove BAY 0" + (selectedBundleBayIdx + 1) + " ×";
      rmActions.appendChild(rmBtn);
      removeZone.appendChild(rmActions);
    } else if (lastHcsRemoved && lastHcsRemoved.item) {
      rmText.textContent = "Removed " + (lastHcsRemoved.item.title || "item") + " from BAY 0" + (lastHcsRemoved.idx + 1) + " — pick a replacement below or restore:";
      removeZone.appendChild(rmText);
      var undoActions = document.createElement("div");
      undoActions.className = "sv-hcs-remove-zone__actions";
      var undoBtn = document.createElement("button");
      undoBtn.type = "button";
      undoBtn.className = "sv-hcs-remove-zone__undo";
      undoBtn.setAttribute("data-sv-hcs-undo-btn", "");
      undoBtn.textContent = "Undo Restore ↺";
      undoBtn.addEventListener("click", function () {
        if (!lastHcsRemoved) return;
        var rec = lastHcsRemoved;
        lastHcsRemoved = null;
        slots[rec.idx] = rec.item;
        selectedBundleBayIdx = rec.idx;
        onChanged("Restored " + (rec.item.title || "item") + " into BAY 0" + (rec.idx + 1));
      });
      undoActions.appendChild(undoBtn);
      removeZone.appendChild(undoActions);
    } else {
      rmText.textContent = "Tap × on any bay pill above, or drag a bay pill / 3D item here to remove — drag cards below into a 3D bay to add";
      removeZone.appendChild(rmText);
    }

    removeZone.addEventListener("dragover", function (ev) {
      ev.preventDefault();
      removeZone.classList.add("is-dragover");
    });
    removeZone.addEventListener("dragleave", function () {
      removeZone.classList.remove("is-dragover");
    });
    removeZone.addEventListener("drop", function (ev) {
      ev.preventDefault();
      removeZone.classList.remove("is-dragover");
      trayBarWrap.classList.remove("is-dragging-out");
      var raw = "";
      try { raw = ev.dataTransfer.getData("text/plain") || ""; } catch (_) {}
      if (!raw) return;
      try {
        var p = JSON.parse(raw);
        if (p.kind === "slot" && typeof p.fromIdx === "number" && slots[p.fromIdx]) {
          var removedItem = slots[p.fromIdx];
          var removedTitle = removedItem.title;
          lastHcsRemoved = { idx: p.fromIdx, item: removedItem };
          slots[p.fromIdx] = null;
          selectedBundleBayIdx = p.fromIdx;
          onChanged("Removed " + removedTitle + " from BAY 0" + (p.fromIdx + 1) + " — pick a replacement below");
        }
      } catch (_) {}
    });
    var dwBtn = removeZone.querySelector("[data-sv-dont-want-btn]");
    if (dwBtn) {
      dwBtn.addEventListener("click", function () {
        if (selectedBundleBayIdx >= 0 && slots[selectedBundleBayIdx]) {
          var removedItem = slots[selectedBundleBayIdx];
          var rt = removedItem.title;
          var clearedIdx = selectedBundleBayIdx;
          lastHcsRemoved = { idx: clearedIdx, item: removedItem };
          slots[clearedIdx] = null;
          onChanged("Removed " + rt + " from BAY 0" + (clearedIdx + 1) + " — pick a replacement below");
        }
      });
    }
    trayBarWrap.appendChild(removeZone);
    container.appendChild(trayBarWrap);

    // Prioritize items NOT currently in the tray first!
    var indexedCandidates = candidates.map(function (cand, pIdx) {
      var bays = (cand && cand.id && inTrayIds[cand.id]) ? inTrayIds[cand.id] : [];
      return { cand: cand, pIdx: pIdx, inTray: bays.length > 0, bays: bays };
    });
    indexedCandidates.sort(function (a, b) {
      if (a.inTray !== b.inTray) return a.inTray ? 1 : -1;
      return a.pIdx - b.pIdx;
    });

    var deckHeader = document.createElement("div");
    deckHeader.className = "sv-hcs-deck-heading";
    var outCount = indexedCandidates.filter(function (x) { return !x.inTray; }).length;
    deckHeader.textContent = outCount > 0
      ? ("AVAILABLE TO ADD OR SWAP (" + outCount + " NOT IN TRAY — DRAG INTO 3D TRAY OR TAP)")
      : "ALL POOL ITEMS CURRENTLY IN TRAY — REMOVE A BAY ABOVE TO SWAP";
    container.appendChild(deckHeader);

    indexedCandidates.forEach(function (entry) {
      var item = entry.cand;
      var pIdx = entry.pIdx;
      var card = document.createElement("div");
      card.className = "sv-hcs-tray-card sv-hcs-tray-card--live" + (entry.inTray ? " is-in-tray" : " is-candidate");
      card.draggable = true;

      card.addEventListener("dragstart", function (ev) {
        if (!ev.dataTransfer) return;
        ev.dataTransfer.setData("text/plain", JSON.stringify({ kind: "pool", poolIdx: pIdx }));
      });

      var topRow = document.createElement("div");
      topRow.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:6px;";
      var badge = document.createElement("span");
      badge.className = "sv-hcs-tray-card__slot";
      badge.textContent = entry.inTray ? ("IN BAY 0" + entry.bays.join(", 0")) : "AVAILABLE";
      topRow.appendChild(badge);

      if (entry.inTray) {
        var rmQuick = document.createElement("button");
        rmQuick.type = "button";
        rmQuick.className = "sv-hcs-slot-op";
        rmQuick.textContent = "Remove";
        rmQuick.addEventListener("click", function (ev) {
          ev.stopPropagation();
          var bIdx = entry.bays[0] - 1;
          if (bIdx >= 0 && slots[bIdx]) {
            slots[bIdx] = null;
            selectedBundleBayIdx = bIdx;
            onChanged("Removed " + item.title + " from BAY 0" + (bIdx + 1));
          }
        });
        topRow.appendChild(rmQuick);
      }
      card.appendChild(topRow);

      if (item.image) {
        var img = document.createElement("img");
        img.className = "sv-hcs-tray-card__img";
        img.src = item.image;
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        img.addEventListener("error", function () { img.hidden = true; }, { once: true });
        card.appendChild(img);
      }

      var title = document.createElement("a");
      title.className = "sv-hcs-tray-card__name";
      title.href = item.url || "#";
      title.textContent = item.title || "Bundle Item";
      card.appendChild(title);

      var placeBtn = document.createElement("button");
      placeBtn.type = "button";
      placeBtn.className = "sv-hcs-tray-card__add";
      var targetEmpty = slots.findIndex(function (s) { return !s; });
      var targetSlot = selectedBundleBayIdx >= 0 ? selectedBundleBayIdx : (targetEmpty >= 0 ? targetEmpty : 0);
      placeBtn.textContent = entry.inTray
        ? ("+ Add Another to BAY 0" + (targetSlot + 1))
        : (slots[targetSlot] ? ("⇄ Swap into BAY 0" + (targetSlot + 1)) : ("+ Place in BAY 0" + (targetSlot + 1)));
      placeBtn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        slots[targetSlot] = item;
        selectedBundleBayIdx = targetSlot;
        onChanged("Placed " + item.title + " into BAY 0" + (targetSlot + 1));
      });
      card.appendChild(placeBtn);

      container.appendChild(card);
    });
  }

  function syncUnifiedRoutineDraft() {
    var bayIds = bundleSlots.map(function (s) { return s && s.id ? String(s.id) : null; });
    try {
      sessionStorage.setItem("sv_hcs_bundle_draft", JSON.stringify({
        version: 1,
        source: "home-core-showcase",
        bays: bayIds,
        ts: Date.now()
      }));
    } catch (_) {}
    if (window.SVRoutineDraft && typeof window.SVRoutineDraft.syncFromExternalBays === "function") {
      try { window.SVRoutineDraft.syncFromExternalBays(bayIds, "home-core-showcase"); } catch (_) {}
      return;
    }
    try {
      var prevRaw = localStorage.getItem("sv_routine_draft_v1");
      var prev = prevRaw ? JSON.parse(prevRaw) : {};
      var next = {
        version: 1,
        market: (prev && prev.market) || currentMarket(),
        sourceScene: "home-core-showcase",
        bays: bayIds,
        engravingText: (prev && prev.engravingText) || "",
        engravingPlain: Boolean(prev && prev.engravingPlain),
        dietary: Array.isArray(prev && prev.dietary) ? prev.dietary : [],
        crossPoolIds: Array.isArray(prev && prev.crossPoolIds) ? prev.crossPoolIds : []
      };
      localStorage.setItem("sv_routine_draft_v1", JSON.stringify(next));
    } catch (_) {}
  }

  function hydrateBundleSlotsFromUnifiedDraft(candidates) {
    if (!Array.isArray(candidates) || !candidates.length) return false;
    var byId = Object.create(null);
    candidates.forEach(function (c) { if (c && c.id) byId[String(c.id)] = c; });
    try {
      var raw = localStorage.getItem("sv_routine_draft_v1");
      if (!raw) return false;
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.bays)) return false;
      var matched = parsed.bays.slice(0, 6).map(function (id) { return (id && byId[String(id)]) || null; });
      if (!matched.some(Boolean)) return false;
      for (var i = 0; i < 6; i++) bundleSlots[i] = matched[i] || null;
      return true;
    } catch (_) {
      return false;
    }
  }

  function refreshBundleDeck(toastMsg) {
    var trayCardsEl = root.querySelector("[data-sv-tray-cards]");
    renderSlotDeck({
      container: trayCardsEl,
      slots: bundleSlots,
      candidates: bundlePoolCandidates,
      slotPrefix: "BAY",
      allowCartAdd: true,
      onChanged: function (msg) {
        refreshBundleDeck(msg);
      }
    });
    syncBundle3DSlots();
    syncUnifiedRoutineDraft();
    if (toastMsg) showToast(toastMsg);
  }

  function mountPersistentStage(hostEl, owner) {
    if (!hostEl) return false;
    var models = window.SpaceVanta && window.SpaceVanta.models;
    if (isOff("sv_3d")) {
      if (models && owner === "bundle") models.bundle.mountCold(hostEl, 1);
      return false;
    }

    // 1. Real Bundle 3D Stage + Single-Layer Live Worker Product Cards + Don't Want It Drag Removal
    if (models && owner === "bundle" && typeof models.bundle.mountHot === "function") {
      stageState.owner = "bundle";
      fetchSharedWorkerSets().then(function (sets) {
        var s0 = sets[0] || { items: [] };
        if (!bundlePoolCandidates.length && Array.isArray(s0.items) && s0.items.length) {
          bundlePoolCandidates = s0.items.slice();
        }
        if (!bundlePoolCandidates.length && window.SpaceVanta && window.SpaceVanta.catalog && typeof window.SpaceVanta.catalog.query === "function") {
          var catItems = window.SpaceVanta.catalog.query({ eligible: true, market: currentMarket() }) || [];
          if (Array.isArray(catItems) && catItems.length) {
            bundlePoolCandidates = catItems.slice(0, 12).map(function (it) {
              return {
                id: it.skuId || it.id,
                skuId: it.skuId || it.id,
                sku: it.skuId || it.id,
                title: it.title || it.shortTitle || it.skuId,
                renderTier: it.renderTier || "auto_mproto",
                formFactor: it.formFactor || "craft_box",
                glbKey: it.glbKey || null,
                glbUrl: it.glbUrl || null,
                baseGlbUrl: it.baseGlbUrl || null,
                textureThumbUrl: it.textureThumbUrl || it.image || "",
                image: it.textureThumbUrl || it.image || "",
                url: it.url || ""
              };
            });
          }
        }
        if (bundlePoolCandidates.length && !bundleSlots.some(Boolean)) {
          if (!hydrateBundleSlotsFromUnifiedDraft(bundlePoolCandidates)) {
            for (var i = 0; i < 6; i++) {
              bundleSlots[i] = bundlePoolCandidates[i] || null;
            }
          }
          var poolLine = root.querySelector('[data-sv-slot="hcs-bundle-pool"]');
          if (poolLine) {
            var unlockText = s0.unlock ? (" · Pick " + s0.unlock.n + "+ to unlock " + s0.unlock.percent + "% off") : " · Pick 3+ to unlock 5%–10% off";
            poolLine.textContent = (s0.title || "Curated Bundle Pool") + unlockText;
            poolLine.hidden = false;
          }
        }
        return models.bundle.mountHot(hostEl, {
          lod: "lod1",
          viewMode: "scene_hybrid",
          slotItems: bundleSlots,
          onLidToggle: function (deg) {
            stageState.lidDeg = deg;
            announce(deg > 0 ? "Bundle tray lid opened" : "Bundle tray lid closed");
          },
          onBaySelect: function (bayIdx, bayNum, isSelected, selObj) {
            selectedBundleBayIdx = isSelected ? bayIdx : -1;
            var label = (selObj && selObj.title) ? selObj.title : ("BAY 0" + bayNum);
            refreshBundleDeck(isSelected
              ? (label + " — pull out of tray to remove, tap Product ↗ for details, or swap below")
              : "");
          },
          onBayRemove: function (bayIdx) {
            if (bayIdx < 0 || bayIdx >= 6 || !bundleSlots[bayIdx]) return;
            var rt = bundleSlots[bayIdx].title || ("BAY 0" + (bayIdx + 1));
            bundleSlots[bayIdx] = null;
            selectedBundleBayIdx = bayIdx;
            refreshBundleDeck("Pulled " + rt + " out of BAY 0" + (bayIdx + 1));
          },
          onBaySwap: function (fromIdx, toIdx) {
            if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) return;
            var tmp = bundleSlots[toIdx];
            bundleSlots[toIdx] = bundleSlots[fromIdx];
            bundleSlots[fromIdx] = tmp;
            selectedBundleBayIdx = toIdx;
            refreshBundleDeck("Moved BAY 0" + (fromIdx + 1) + " ↔ BAY 0" + (toIdx + 1));
          },
          onSlotDrop: function (bayIdx, rawJson) {
            try {
              var p = JSON.parse(rawJson);
              if (p.kind === "pool" && bundlePoolCandidates[p.poolIdx]) {
                bundleSlots[bayIdx] = bundlePoolCandidates[p.poolIdx];
                selectedBundleBayIdx = bayIdx;
                refreshBundleDeck("Dropped " + bundleSlots[bayIdx].title + " directly into 3D BAY 0" + (bayIdx + 1));
              } else if (p.kind === "slot" && typeof p.fromIdx === "number" && p.fromIdx !== bayIdx) {
                var t = bundleSlots[bayIdx];
                bundleSlots[bayIdx] = bundleSlots[p.fromIdx];
                bundleSlots[p.fromIdx] = t;
                selectedBundleBayIdx = bayIdx;
                refreshBundleDeck("Swapped 3D BAY 0" + (p.fromIdx + 1) + " ↔ 0" + (bayIdx + 1));
              }
            } catch (_) {}
          }
        }).then(function (h) {
          bundleStageHandle = h;
          if (h && typeof h.preloadTextures === "function") {
            h.preloadTextures(bundlePoolCandidates.map(function (c) { return c && c.image; }).filter(Boolean));
          }
          refreshBundleDeck();
        });
      }).catch(function () {
        models.bundle.mountCold(hostEl, 1);
      });
      return true;
    }

    // Fallback: single persistent canvas if driver hub unavailable
    if (!stageState.canvas) {
      var c = document.createElement("canvas");
      c.className = "sv-hcs-canvas";
      c.setAttribute("aria-label", "Interactive 3D showcase stage");
      var gl = null;
      try { gl = c.getContext("webgl") || c.getContext("experimental-webgl"); } catch (_) {}
      if (!gl) return false;
      stageState.canvas = c;
      stageState.gl = gl;
      var buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.6, -0.4, 0.6, -0.4, 0, 0.5]), gl.STATIC_DRAW);
      stageState.buffers.push(buf);
      stageState.geometries = 1;
    }

    if (stageState.canvas.parentElement !== hostEl) {
      hostEl.replaceChildren(stageState.canvas);
    }
    stageState.owner = owner;
    root.setAttribute("data-sv-geometries", String(stageState.geometries));

    var paper = readWarmPaperRgb();
    var glCtx = stageState.gl;
    function draw() {
      if (!stageState.gl || !stageState.canvas) return;
      var w = hostEl.clientWidth || 640;
      var h = hostEl.clientHeight || 360;
      if (stageState.canvas.width !== w || stageState.canvas.height !== h) {
        stageState.canvas.width = w;
        stageState.canvas.height = h;
      }
      glCtx.viewport(0, 0, w, h);
      glCtx.clearColor(paper[0], paper[1], paper[2], 1.0);
      glCtx.clear(glCtx.COLOR_BUFFER_BIT);
      stageState.raf = requestAnimationFrame(draw);
    }
    stopRenderLoop();
    draw();
    return true;
  }

  function renderFallbackSnapshot(hostEl, label) {
    if (!hostEl) return;
    var snap = document.createElement("div");
    snap.className = "sv-hcs-snapshot";
    var pEl = document.createElement("p");
    pEl.className = "sv-hcs-copy";
    pEl.textContent = String(label || "");
    snap.appendChild(pEl);
    hostEl.replaceChildren(snap);
  }

  // Global RootModalPortal reuse for V-P5
  function openPosterPortal(triggerEl, titleText) {
    if (!window.SVRootPortal || typeof window.SVRootPortal.create !== "function") {
      setState("asset_fault_poster");
      return;
    }
    if (!portalInst) {
      portalInst = window.SVRootPortal.create({
        onClose: function () { setState("scene_dominant_idle"); }
      });
      var box = document.createElement("div");
      box.className = "sv-hcs-portal-dialog";
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-modal", "true");
      var head = document.createElement("div");
      head.className = "sv-hcs-portal-dialog__head";
      var h3 = document.createElement("h3");
      h3.style.margin = "0";
      h3.textContent = titleText || "Static 2D Stage Poster";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sv-hcs-portal-dialog__close";
      btn.setAttribute("data-portal-close", "");
      btn.textContent = "Close";
      head.appendChild(h3);
      head.appendChild(btn);
      var p = document.createElement("p");
      p.className = "sv-hcs-copy";
      p.textContent = "3D fallback active (V-P5): full-size static 2D poster preserved without interrupting selection.";
      box.appendChild(head);
      box.appendChild(p);
      portalInst.registerSlot("hcs_poster_fallback", box);
    }
    portalInst.open("hcs_poster_fallback", triggerEl);
    setState("asset_fault_poster");
    emit("hcs.degrade_triggered", { level: "L2", reason: "v_p5_poster_portal" });
  }

  // Schedule S5 dispose after 60s idle
  function scheduleColdPark() {
    clearTimeout(coldParkTimer);
    coldParkTimer = setTimeout(function () {
      disposeStage();
      setState("scene_dominant_idle");
    }, 60000);
  }

  // Collapse Bundle -> S4 demote
  function collapseBundle(returnFocus) {
    if (!bundleActiveEl || bundleActiveEl.hidden) return;
    stopRenderLoop();
    bundleActiveEl.hidden = true;
    if (fusionEl) fusionEl.setAttribute("data-active-pool", "scene");
    if (bundlePeekBtn) bundlePeekBtn.setAttribute("aria-expanded", "false");
    setState("bundle_demote");
    scheduleColdPark();
    if (returnFocus && bundlePeekBtn) bundlePeekBtn.focus();
  }

  // Zero-Reset Handoff Builder (Bundle)
  function persistBundleHandoff(href) {
    var activeCard = root.querySelector('.sv-hcs-tray-card[aria-pressed="true"]');
    var skus = Array.prototype.map.call(root.querySelectorAll(".sv-hcs-tray-card"), function (c) {
      return c.getAttribute("data-sku") || "";
    }).filter(Boolean).join(",");
    var payload = { poolId: "assigned_pool_01", activeSlotSkus: skus, selectedSku: activeCard ? activeCard.getAttribute("data-sku") : "" };
    try { sessionStorage.setItem("sv_hcs_bundle_draft", JSON.stringify({ ts: Date.now(), ttl: 1800000, data: payload })); } catch (_) {}
    if (!href || href.indexOf("#") === 0) return href;
    var sep = href.indexOf("?") === -1 ? "?" : "&";
    return href + sep + "poolId=" + encodeURIComponent(payload.poolId) + "&activeSlotSkus=" + encodeURIComponent(payload.activeSlotSkus);
  }

  function openUnifiedMtoSpatialFloat(triggerBtn) {
    var svModels = window.SpaceVanta && window.SpaceVanta.models;
    if (!svModels || !svModels.mto || typeof svModels.mto.openSpatialFloat !== "function") {
      return false;
    }
    var exitAnchor = root.querySelector('[data-action="mto-exit"]');
    var routeMto = (triggerBtn && triggerBtn.getAttribute("data-sv-route-mto"))
      || (exitAnchor && exitAnchor.getAttribute("href"))
      || "/pages/mto";
    if (routeMto.indexOf("#") === 0) routeMto = "/pages/mto";
    if (triggerBtn) triggerBtn.setAttribute("aria-expanded", "true");
    setState("mto_spatial_float");
    svModels.mto.openSpatialFloat({
      authorityMode: "home_preview",
      triggerEl: triggerBtn || mtoExpandBtn || null,
      market: currentMarket(),
      routeMtoBase: routeMto,
      onClose: function () {
        if (triggerBtn) triggerBtn.setAttribute("aria-expanded", "false");
        setState("scene_dominant_idle");
      }
    });
    emit("hcs.mto_stage_expand", { mode: "float-3d", authorityMode: "home_preview" });
    announce("MTO 3D Spatial Preview opened");
    return true;
  }

  // Event delegation on root
  root.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest("[data-action]") : null;
    if (!btn) return;
    var act = btn.getAttribute("data-action");

    if (act === "scene-moment") {
      var m = btn.getAttribute("data-moment") || "1";
      root.querySelectorAll('[data-action="scene-moment"]').forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      if (sceneTitleEl) sceneTitleEl.textContent = root.getAttribute("data-sv-scene-" + m + "-title") || "";
      if (sceneCopyEl) sceneCopyEl.textContent = root.getAttribute("data-sv-scene-" + m + "-copy") || "";
      mountSceneBatchModel(m);
      emit("hcs.scene_moment_select", { momentId: m, market: currentMarket() });
      announce("Scene moment " + m + " selected");
      return;
    }

    if (act === "bundle-promote") {
      if (!checkIdempotent("bundle-promote")) return;
      clearTimeout(coldParkTimer);
      lastTriggerEl = btn;
      btn.classList.add("is-arm");
      setState("bundle_promote_arm");
      announce("Loading 3D bundle tray preview");

      var delay = isOff("sv_motion") ? 0 : 80;
      setTimeout(function () {
        btn.classList.remove("is-arm");
        setState("bundle_crossfade");
        if (fusionEl) fusionEl.setAttribute("data-active-pool", "bundle");
        if (bundleActiveEl) bundleActiveEl.hidden = false;
        btn.setAttribute("aria-expanded", "true");
        var ok = mountPersistentStage(bundleHostEl, "bundle");
        if (ok) {
          setState("bundle_hot_open_72");
          announce("3D bundle tray ready, lid open 72 degrees");
        } else {
          renderFallbackSnapshot(bundleHostEl, "Static 2D Tray Preview (L4 fallback)");
          setState("asset_fault_poster");
        }
        emit("hcs.bundle_promote_open", { poolId: "assigned_pool_01", triggerSource: "cold_p2" });
      }, delay);
      return;
    }

    if (act === "lid-deg") {
      stageState.lidDeg = Number(btn.getAttribute("data-deg") || "72");
      stageState.topView = false;
      root.querySelectorAll('[data-action="lid-deg"], [data-action="lid-top-sv"]').forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      emit("hcs.bundle_card_inspect", { slotIndex: -1, lidState: stageState.lidDeg + "deg" });
      return;
    }

    if (act === "lid-top-sv") {
      stageState.topView = true;
      root.querySelectorAll('[data-action="lid-deg"], [data-action="lid-top-sv"]').forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      emit("hcs.bundle_card_inspect", { slotIndex: -1, lidState: "top_sv_closeup" });
      return;
    }

    if (act === "bundle-card") {
      root.querySelectorAll('[data-action="bundle-card"]').forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      emit("hcs.bundle_card_inspect", { slotIndex: Number(btn.getAttribute("data-slot-index") || 0), lidState: stageState.lidDeg + "deg" });
      return;
    }

    if (act === "bundle-collapse") {
      collapseBundle(true);
      return;
    }

    if (act === "mto-expand") {
      if (!checkIdempotent("mto-expand")) return;
      clearTimeout(coldParkTimer);
      collapseBundle(false);
      lastTriggerEl = btn;
      if (!openUnifiedMtoSpatialFloat(btn)) {
        openPosterPortal(btn, "Static 2D MTO Preview (Fallback)");
      }
      return;
    }

    if (act === "sim-lod-fault") {
      openPosterPortal(btn, "Static 2D Stage Poster (V-P5 Fallback)");
      return;
    }

    if (act === "scene-hub-exit" || act === "mobile-bar-cta") {
      if (!checkIdempotent("scene-exit")) { e.preventDefault(); return; }
      return;
    }

    if (act === "bundle-exit") {
      if (!checkIdempotent("bundle-exit")) { e.preventDefault(); return; }
      var nextB = persistBundleHandoff(btn.getAttribute("href"));
      if (nextB) btn.setAttribute("href", nextB);
      return;
    }

    if (act === "mto-exit") {
      if (!checkIdempotent("mto-exit")) { e.preventDefault(); return; }
      var rawHref = btn.getAttribute("href") || "";
      if (!rawHref || rawHref.indexOf("#") === 0) {
        e.preventDefault();
        openUnifiedMtoSpatialFloat(btn);
        return;
      }
      var svModelsExit = window.SpaceVanta && window.SpaceVanta.models;
      if (svModelsExit && svModelsExit.mto && typeof svModelsExit.mto.buildZeroResetUrl === "function") {
        btn.setAttribute("href", svModelsExit.mto.buildZeroResetUrl(svModelsExit.mto.activeSelection, rawHref));
      }
      return;
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (bundleActiveEl && !bundleActiveEl.hidden) collapseBundle(true);
    }
  });

  // Six global kill switches (search + hash)
  if (isOff("sv_motion") || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    document.documentElement.setAttribute("data-sv-motion", "off");
  }
  if (isOff("sv_agent")) {
    var g0 = document.querySelector("[data-sv-agent-slot='g0']");
    if (g0) g0.hidden = true;
  }
  if (isOff("sv_kv")) {
    root.querySelectorAll("[data-sv-slot]").forEach(function (el) { el.hidden = true; });
  }

  // Real R2 Scene Multi-Product 3D Switcher (Tumbler / Choco — Matcha cancelled)
  var SCENE_PRODUCTS = [
    { sku: "sku_oil_coffee_tumbler", label: "01 · Tumbler" },
    { sku: "sku_handmade_filled_choco", label: "02 · Choco" }
  ];
  var activeSceneIdx = 0;

  function mountSceneBatchModel(momentOrIdx) {
    var visualEl = root.querySelector(".sv-hcs-scene-pane__visual");
    var models = window.SpaceVanta && window.SpaceVanta.models;
    if (!visualEl || !models || !models.scene) return;

    var idx = Number(momentOrIdx) - 1;
    if (isNaN(idx) || idx < 0 || idx >= SCENE_PRODUCTS.length) idx = 0;
    activeSceneIdx = idx;
    var currentProd = SCENE_PRODUCTS[activeSceneIdx];

    var stageBox = visualEl.querySelector("[data-sv-scene-3d-box]");
    if (!stageBox) {
      visualEl.replaceChildren();
      visualEl.style.position = "relative";
      stageBox = document.createElement("div");
      stageBox.setAttribute("data-sv-scene-3d-box", "true");
      stageBox.style.cssText = "width:100%;height:100%;min-height:320px;cursor:pointer;";
      visualEl.appendChild(stageBox);

      if (window.SpaceVanta && typeof window.SpaceVanta.bindSafeTapPromote === "function") {
        window.SpaceVanta.bindSafeTapPromote(stageBox, function () {
          var cur = SCENE_PRODUCTS[activeSceneIdx] || SCENE_PRODUCTS[0];
          if (models.scene && typeof models.scene.promoteModal === "function") {
            models.scene.promoteModal(cur.sku, "SpaceVanta · " + cur.label, stageBox);
          }
        }, { maxMovePx: 8, maxDurationMs: 320 });
      }

      var switcher = document.createElement("div");
      switcher.className = "sv-hcs-scene-dock";
      SCENE_PRODUCTS.forEach(function (p, pIdx) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "sv-hcs-scene-dock__btn";
        b.setAttribute("data-scene-sku-idx", String(pIdx));
        b.setAttribute("aria-pressed", pIdx === activeSceneIdx ? "true" : "false");
        b.textContent = p.label;
        b.addEventListener("click", function (ev) {
          ev.stopPropagation();
          mountSceneBatchModel(pIdx + 1);
        });
        switcher.appendChild(b);
      });
      var expBtn = document.createElement("button");
      expBtn.type = "button";
      expBtn.className = "sv-hcs-scene-dock__btn sv-hcs-scene-dock__btn--promote";
      expBtn.textContent = "Full 3D ↗";
      expBtn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        var cur = SCENE_PRODUCTS[activeSceneIdx] || SCENE_PRODUCTS[0];
        if (models.scene && typeof models.scene.promoteModal === "function") {
          models.scene.promoteModal(cur.sku, "SpaceVanta · " + cur.label, expBtn);
        }
      });
      switcher.appendChild(expBtn);
      visualEl.appendChild(switcher);
    } else {
      visualEl.querySelectorAll("[data-scene-sku-idx]").forEach(function (b, bIdx) {
        b.setAttribute("aria-pressed", bIdx === activeSceneIdx ? "true" : "false");
      });
    }

    models.scene.mountHot(stageBox, currentProd.sku, { lod: "lod1", seamlessSurface: true }).catch(function () {
      models.scene.mountCold(stageBox, currentProd.sku);
    });
  }

  function hydrateInitialRealModels() {
    var models = window.SpaceVanta && window.SpaceVanta.models;
    if (!models) return;
    // 1. Series B L5@v03: Bundle 84:16 rail S0 Cold 2D real-card mapping (0 WebGL / 0 GLB)
    var dnaDs = (document.querySelector("[data-sv-dna]") || {}).dataset || {};
    var coldHost = root.querySelector("[data-sv-cold2d-host]");
    var projDesktop = root.getAttribute("data-sv-bundle-proj-desktop") || "";
    var projMobile = root.getAttribute("data-sv-bundle-proj-mobile") || "";
    var baseDesktop = root.getAttribute("data-sv-bundle-t1a-url") || "";
    var baseMobile = root.getAttribute("data-sv-bundle-cold-mobile-url") || baseDesktop;
    if (coldHost && window.SVBundleCold2D && projDesktop && baseDesktop && window.SpaceVanta && window.SpaceVanta.catalog) {
      var cat = window.SpaceVanta.catalog;
      var readyP = typeof cat.loadSeed === "function" ? cat.loadSeed() : Promise.resolve();
      readyP.then(function () {
        return window.SVBundleCold2D.mount(coldHost, {
          projection: { desktop: projDesktop, mobile: projMobile || projDesktop },
          base: { desktop: baseDesktop, mobile: baseMobile },
          permissionScope: "single_pool",
          market: currentMarket(),
          priority: false
        });
      }).then(function () {
        coldHost.addEventListener("sv:cold2d:bay-activate", function () {
          var cta = root.querySelector('.sv-hcs-bundle-peek__cta[data-action="bundle-promote"]');
          if (cta) cta.click();
        });
      }).catch(function () {});
    } else {
      var bundlePeekImg = root.querySelector(".sv-hcs-bundle-peek__map");
      if (bundlePeekImg && bundlePeekImg.tagName === "IMG" && !bundlePeekImg.getAttribute("src") && dnaDs.bundleColdPoster) {
        bundlePeekImg.src = dnaDs.bundleColdPoster;
      }
    }
    // 2. Replace MTO dormant SVG placeholder with real 4100K Cold V1-C image (0 WebGL)
    var mtoSvg = root.querySelector(".sv-hcs-mto-01map__svg");
    if (mtoSvg && dnaDs.mtoColdPoster) {
      var mtoImg = document.createElement("img");
      mtoImg.className = "sv-hcs-mto-01map__svg";
      mtoImg.src = dnaDs.mtoColdPoster;
      mtoImg.alt = "SpaceVanta Made to Order V1-C Cold Preview";
      mtoImg.loading = "lazy";
      mtoImg.decoding = "async";
      mtoImg.style.objectFit = "contain";
      mtoSvg.parentNode.replaceChild(mtoImg, mtoSvg);
    }
    // 3. Mount real Scene Multi-Product 3D Showcase (Tumbler / Choco)
    mountSceneBatchModel(1);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", hydrateInitialRealModels);
  } else {
    hydrateInitialRealModels();
  }

  // Expose minimal test probe for V-P6 5-cycle dispose memory verification
  window.__svHcsProbe = {
    getState: function () { return state; },
    getGeometries: function () { return stageState.geometries; },
    getBaselineGeometries: function () { return stageState.baselineGeometries; },
    disposeNow: disposeStage
  };
})();
