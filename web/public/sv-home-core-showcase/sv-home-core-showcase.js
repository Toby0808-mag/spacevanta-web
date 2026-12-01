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

  var mtoDormantEl = root.querySelector("[data-sv-mto-dormant]");
  var mtoExpandBtn = root.querySelector('[data-action="mto-expand"]');
  var mtoExpandedEl = root.querySelector("[data-sv-mto-expanded]");
  var mtoHostEl = root.querySelector('[data-sv-stage-host="mto"]');
  var mtoPrefillEl = root.querySelector("[data-sv-mto-prefill]");
  var mtoWhisperEl = root.querySelector("[data-sv-mto-whisper]");

  var state = "scene_dominant_idle";
  var lastIntentKey = "";
  var lastIntentAt = 0;
  var coldParkTimer = 0;
  var lastTriggerEl = null;
  var portalInst = null;

  // Single persistent WebGL context (Hot 1/4) shared across Bundle and MTO
  var stageState = {
    canvas: null,
    gl: null,
    program: null,
    buffers: [],
    geometries: 0,
    baselineGeometries: 0,
    raf: 0,
    owner: null, // "bundle" | "mto"
    lidDeg: 72,
    mtoMode: "mto_orbit_dock_01",
    mtoCat: "Desk",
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
  var mtoSlots = [null, null, null, null];
  var mtoPoolCandidates = [];
  var mtoStageHandle = null;
  var selectedMtoSlotIdx = 0;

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

  function syncMto3DSlots() {
    if (mtoStageHandle && typeof mtoStageHandle.updateSlotItems === "function") {
      mtoStageHandle.updateSlotItems(mtoSlots);
    }
  }

  function renderSlotDeck(opts) {
    var container = opts.container;
    var slots = opts.slots;
    var candidates = opts.candidates;
    var slotPrefix = opts.slotPrefix || "BAY";
    var allowCartAdd = opts.allowCartAdd !== false;
    var onChanged = opts.onChanged;
    if (!container) return;

    container.innerHTML = "";

    slots.forEach(function (item, idx) {
      var card = document.createElement("div");
      card.className = "sv-hcs-tray-card sv-hcs-tray-card--live";
      card.setAttribute("data-slot-index", String(idx));
      card.draggable = Boolean(item);

      // Drag & Drop between slot cards (move / swap) or from candidate pool
      card.addEventListener("dragstart", function (ev) {
        if (!item || !ev.dataTransfer) return;
        ev.dataTransfer.setData("text/plain", JSON.stringify({ kind: "slot", fromIdx: idx }));
      });
      card.addEventListener("dragover", function (ev) {
        ev.preventDefault();
        card.style.outline = "2px dashed var(--svd-seam)";
      });
      card.addEventListener("dragleave", function () {
        card.style.outline = "";
      });
      card.addEventListener("drop", function (ev) {
        ev.preventDefault();
        card.style.outline = "";
        var raw = "";
        try { raw = ev.dataTransfer.getData("text/plain") || ""; } catch (_) {}
        if (!raw) return;
        try {
          var payload = JSON.parse(raw);
          if (payload.kind === "slot" && typeof payload.fromIdx === "number" && payload.fromIdx !== idx) {
            var tmp = slots[idx];
            slots[idx] = slots[payload.fromIdx];
            slots[payload.fromIdx] = tmp;
            onChanged("Moved " + slotPrefix + " 0" + (payload.fromIdx + 1) + " ↔ 0" + (idx + 1));
          } else if (payload.kind === "pool" && typeof payload.poolIdx === "number" && candidates[payload.poolIdx]) {
            slots[idx] = candidates[payload.poolIdx];
            onChanged("Placed " + slots[idx].title + " into " + slotPrefix + " 0" + (idx + 1));
          }
        } catch (_) {}
      });

      var topRow = document.createElement("div");
      topRow.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:6px;";
      var bay = document.createElement("span");
      bay.className = "sv-hcs-tray-card__slot";
      bay.textContent = slotPrefix + " 0" + (idx + 1);
      topRow.appendChild(bay);

      var ops = document.createElement("div");
      ops.style.cssText = "display:flex;gap:4px;";

      if (item) {
        // Swap button (cycles next unused/available candidate from Worker pool)
        var swapBtn = document.createElement("button");
        swapBtn.type = "button";
        swapBtn.className = "sv-hcs-slot-op";
        swapBtn.textContent = "⇄ Swap";
        swapBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          if (!candidates.length) return;
          var curPos = candidates.findIndex(function (c) { return c.id === item.id; });
          var nextItem = candidates[(curPos + 1) % candidates.length];
          slots[idx] = nextItem;
          onChanged("Swapped " + slotPrefix + " 0" + (idx + 1) + " → " + nextItem.title);
        });
        ops.appendChild(swapBtn);

        // Remove button (empties this 3D bay/module)
        var rmBtn = document.createElement("button");
        rmBtn.type = "button";
        rmBtn.className = "sv-hcs-slot-op";
        rmBtn.textContent = "×";
        rmBtn.setAttribute("aria-label", "Remove item from " + slotPrefix + " 0" + (idx + 1));
        rmBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          slots[idx] = null;
          onChanged("Cleared " + slotPrefix + " 0" + (idx + 1));
        });
        ops.appendChild(rmBtn);
      }
      topRow.appendChild(ops);
      card.appendChild(topRow);

      if (!item) {
        // Empty slot: + Add selector from live Worker candidates
        var emptyBox = document.createElement("div");
        emptyBox.className = "sv-hcs-slot-empty";
        emptyBox.textContent = "Empty slot — drag item here or pick below:";
        card.appendChild(emptyBox);

        var addSel = document.createElement("select");
        addSel.className = "sv-hcs-tray-card__select";
        var defOp = document.createElement("option");
        defOp.value = "";
        defOp.textContent = "+ Add product to " + slotPrefix + " 0" + (idx + 1) + "…";
        addSel.appendChild(defOp);
        candidates.forEach(function (c, cIdx) {
          var op = document.createElement("option");
          op.value = String(cIdx);
          op.textContent = c.title;
          addSel.appendChild(op);
        });
        addSel.addEventListener("change", function () {
          var cIdx = parseInt(addSel.value, 10);
          if (!isNaN(cIdx) && candidates[cIdx]) {
            slots[idx] = candidates[cIdx];
            onChanged("Added " + candidates[cIdx].title + " to " + slotPrefix + " 0" + (idx + 1));
          }
        });
        card.appendChild(addSel);
        container.appendChild(card);
        return;
      }

      if (item.image) {
        var img = document.createElement("img");
        img.className = "sv-hcs-tray-card__img";
        img.src = item.image;
        img.alt = item.title || "Item";
        img.loading = "lazy";
        img.decoding = "async";
        card.appendChild(img);
      }

      var title = document.createElement("a");
      title.className = "sv-hcs-tray-card__name";
      title.href = item.url || "#";
      title.textContent = item.title || (slotPrefix + " Item " + (idx + 1));
      card.appendChild(title);

      var chosenVariantId = String(item.variantId || "");
      var optList = Array.isArray(item.options) ? item.options : [];
      if (optList.length > 1) {
        var sel = document.createElement("select");
        sel.className = "sv-hcs-tray-card__select";
        optList.forEach(function (o) {
          var op = document.createElement("option");
          op.value = String(o.id || "");
          op.textContent = o.title || "Option";
          if (o.available === false) op.disabled = true;
          if (String(o.id) === chosenVariantId) op.selected = true;
          sel.appendChild(op);
        });
        sel.addEventListener("change", function () { chosenVariantId = sel.value; });
        card.appendChild(sel);
      }

      if (allowCartAdd) {
        var addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "sv-hcs-tray-card__add";
        addBtn.disabled = item.available === false;
        addBtn.textContent = item.available === false ? "Sold Out" : "+ Add to Bag";
        addBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          if (!chosenVariantId || !window.SVCart) return;
          window.SVCart.add({ skuId: String(item.id || ""), variantId: chosenVariantId, qty: 1 }).then(function (r) {
            if (r && r.deduped) showToast("Already queued — please wait a moment.");
            else if (r && r.ok) showToast("Added " + (item.title || "item") + " to bag.");
          });
        });
        card.appendChild(addBtn);
      } else {
        var cfgBtn = document.createElement("button");
        cfgBtn.type = "button";
        cfgBtn.className = "sv-hcs-tray-card__add";
        cfgBtn.textContent = "Configure MTO Spec";
        cfgBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          selectedMtoSlotIdx = idx;
          if (mtoPrefillEl) mtoPrefillEl.hidden = false;
          if (mtoStageHandle && typeof mtoStageHandle.highlightSlot === "function") {
            mtoStageHandle.highlightSlot(idx);
          }
          if (mtoWhisperEl) {
            mtoWhisperEl.textContent = "Configuring MTO Module 0" + (idx + 1) + ": " + item.title + " — zero charge until design approval.";
          }
        });
        card.appendChild(cfgBtn);
      }

      container.appendChild(card);
    });

    // Draggable spare pool strip below slots so users can also drag new items directly onto the 3D box/satellites!
    if (candidates.length > slots.length) {
      var poolStrip = document.createElement("div");
      poolStrip.className = "sv-hcs-pool-strip";
      var poolLabel = document.createElement("span");
      poolLabel.className = "sv-hcs-tray-card__slot";
      poolLabel.textContent = "DRAG OR TAP SPARE POOL TO REPLACE / ADD INTO 3D SLOTS:";
      poolStrip.appendChild(poolLabel);

      var pills = document.createElement("div");
      pills.className = "sv-hcs-pool-strip__items";
      candidates.forEach(function (cand, pIdx) {
        var chip = document.createElement("button");
        chip.type = "button";
        chip.className = "sv-hcs-pool-chip";
        chip.draggable = true;
        chip.textContent = "+ " + cand.title;
        chip.addEventListener("dragstart", function (ev) {
          if (ev.dataTransfer) {
            ev.dataTransfer.setData("text/plain", JSON.stringify({ kind: "pool", poolIdx: pIdx }));
          }
        });
        chip.addEventListener("click", function () {
          var emptyIdx = slots.findIndex(function (s) { return !s; });
          var targetIdx = emptyIdx >= 0 ? emptyIdx : 0;
          slots[targetIdx] = cand;
          onChanged("Placed " + cand.title + " into " + slotPrefix + " 0" + (targetIdx + 1));
        });
        pills.appendChild(chip);
      });
      poolStrip.appendChild(pills);
      container.appendChild(poolStrip);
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
    if (toastMsg) showToast(toastMsg);
  }

  function refreshMtoDeck(toastMsg) {
    var mtoCardsEl = root.querySelector("[data-sv-mto-cards]");
    renderSlotDeck({
      container: mtoCardsEl,
      slots: mtoSlots,
      candidates: mtoPoolCandidates,
      slotPrefix: "MOD",
      allowCartAdd: false,
      onChanged: function (msg) {
        refreshMtoDeck(msg);
      }
    });
    syncMto3DSlots();
    if (toastMsg) showToast(toastMsg);
  }

  function mountPersistentStage(hostEl, owner) {
    if (!hostEl) return false;
    var models = window.SpaceVanta && window.SpaceVanta.models;
    if (isOff("sv_3d")) {
      if (models && owner === "bundle") models.bundle.mountCold(hostEl, 1);
      else if (models && owner === "mto") models.mto.mountCold(hostEl);
      return false;
    }

    // 1. Real Bundle 3D Stage + Live Worker Product Cards IN 3D Bays + Touch/Drag Curation
    if (models && owner === "bundle" && typeof models.bundle.mountHot === "function") {
      stageState.owner = "bundle";
      fetchSharedWorkerSets().then(function (sets) {
        var s0 = sets[0] || { items: [] };
        if (!bundlePoolCandidates.length && Array.isArray(s0.items) && s0.items.length) {
          bundlePoolCandidates = s0.items.slice();
          for (var i = 0; i < 6; i++) {
            bundleSlots[i] = bundlePoolCandidates[i] || null;
          }
          var poolLine = root.querySelector('[data-sv-slot="hcs-bundle-pool"]');
          if (poolLine) {
            var unlockText = s0.unlock ? (" · Pick " + s0.unlock.n + "+ to unlock " + s0.unlock.percent + "% off") : "";
            poolLine.textContent = (s0.title || "Curated Bundle Pool") + unlockText;
            poolLine.hidden = false;
          }
        }
        return models.bundle.mountHot(hostEl, {
          lod: "lod0",
          slotItems: bundleSlots,
          onLidToggle: function (deg) {
            stageState.lidDeg = deg;
            announce(deg > 0 ? "Bundle tray lid opened" : "Bundle tray lid closed");
          },
          onBaySelect: function (bayIdx, bayNum) {
            var cards = root.querySelectorAll("[data-sv-tray-cards] .sv-hcs-tray-card");
            cards.forEach(function (c, i) {
              c.style.outline = i === bayIdx ? "2px solid var(--svd-seam)" : "";
              if (i === bayIdx && typeof c.scrollIntoView === "function") {
                c.scrollIntoView({ behavior: "smooth", block: "nearest" });
              }
            });
            showToast("Touched 3D Bay 0" + bayNum + " — drag or swap below");
          },
          onSlotDrop: function (bayIdx, rawJson) {
            try {
              var p = JSON.parse(rawJson);
              if (p.kind === "pool" && bundlePoolCandidates[p.poolIdx]) {
                bundleSlots[bayIdx] = bundlePoolCandidates[p.poolIdx];
                refreshBundleDeck("Dropped " + bundleSlots[bayIdx].title + " directly into 3D Bay 0" + (bayIdx + 1));
              } else if (p.kind === "slot" && typeof p.fromIdx === "number" && p.fromIdx !== bayIdx) {
                var t = bundleSlots[bayIdx];
                bundleSlots[bayIdx] = bundleSlots[p.fromIdx];
                bundleSlots[p.fromIdx] = t;
                refreshBundleDeck("Swapped 3D Bay 0" + (p.fromIdx + 1) + " ↔ 0" + (bayIdx + 1));
              }
            } catch (_) {}
          }
        }).then(function (h) {
          bundleStageHandle = h;
          refreshBundleDeck();
        });
      }).catch(function () {
        models.bundle.mountCold(hostEl, 1);
      });
      return true;
    }

    // 2. Real MTO 3D Stage + Live Worker Ondemand/Hardware Cards ON 3D Satellites + Real Config
    if (models && owner === "mto" && typeof models.mto.mountHot === "function") {
      stageState.owner = "mto";
      fetchSharedWorkerSets().then(function (sets) {
        if (!mtoPoolCandidates.length) {
          var hwSet = sets[2] || sets[0] || { items: [] };
          var allItems = Array.isArray(hwSet.items) ? hwSet.items : [];
          var ondemandFirst = allItems.filter(function (x) { return x.mode === "ondemand"; }).concat(
            allItems.filter(function (x) { return x.mode !== "ondemand"; })
          );
          mtoPoolCandidates = ondemandFirst.length ? ondemandFirst : allItems;
          for (var j = 0; j < 4; j++) {
            mtoSlots[j] = mtoPoolCandidates[j] || null;
          }
        }
        return models.mto.mountHot(hostEl, "v1c", {
          lod: "lod0",
          slotItems: mtoSlots,
          onMtoSlotSelect: function (sIdx) {
            selectedMtoSlotIdx = sIdx;
            if (mtoPrefillEl) mtoPrefillEl.hidden = false;
            var curItem = mtoSlots[sIdx];
            if (mtoWhisperEl) {
              mtoWhisperEl.textContent = curItem
                ? ("Touched MTO Module 0" + (sIdx + 1) + " (" + curItem.title + ") — edit Form/Finish/Spec below.")
                : ("Touched empty MTO Module 0" + (sIdx + 1) + " — add or drag a module below.");
            }
            var cards = root.querySelectorAll("[data-sv-mto-cards] .sv-hcs-tray-card");
            cards.forEach(function (c, i) {
              c.style.outline = i === sIdx ? "2px solid var(--svd-seam)" : "";
            });
          },
          onPartSelect: function (_partName, expanded) {
            if (mtoPrefillEl) mtoPrefillEl.hidden = !expanded;
            if (mtoWhisperEl) {
              mtoWhisperEl.textContent = expanded
                ? "MTO modules expanded via touch — tap any satellite card or drag to customize."
                : "MTO modules docked — tap center or any satellite block on 3D stage.";
            }
          },
          onSlotDrop: function (sIdx, rawJson) {
            try {
              var p = JSON.parse(rawJson);
              if (p.kind === "pool" && mtoPoolCandidates[p.poolIdx]) {
                mtoSlots[sIdx] = mtoPoolCandidates[p.poolIdx];
                refreshMtoDeck("Dropped " + mtoSlots[sIdx].title + " onto 3D MTO Module 0" + (sIdx + 1));
              } else if (p.kind === "slot" && typeof p.fromIdx === "number" && p.fromIdx !== sIdx) {
                var t = mtoSlots[sIdx];
                mtoSlots[sIdx] = mtoSlots[p.fromIdx];
                mtoSlots[p.fromIdx] = t;
                refreshMtoDeck("Swapped 3D MTO Module 0" + (p.fromIdx + 1) + " ↔ 0" + (sIdx + 1));
              }
            } catch (_) {}
          }
        }).then(function (h) {
          mtoStageHandle = h;
          if (mtoPrefillEl) mtoPrefillEl.hidden = false;
          refreshMtoDeck();
        });
      }).catch(function () {
        models.mto.mountCold(hostEl);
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
      hostEl.innerHTML = "";
      hostEl.appendChild(stageState.canvas);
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
    hostEl.innerHTML = '<div class="sv-hcs-snapshot"><p class="sv-hcs-copy">' + label + '</p></div>';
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

  // Collapse MTO -> dormant
  function collapseMto(returnFocus) {
    if (!mtoExpandedEl || mtoExpandedEl.hidden) return;
    stopRenderLoop();
    mtoExpandedEl.hidden = true;
    if (mtoDormantEl) mtoDormantEl.hidden = false;
    if (mtoExpandBtn) mtoExpandBtn.setAttribute("aria-expanded", "false");
    setState("scene_dominant_idle");
    scheduleColdPark();
    if (returnFocus && mtoExpandBtn) mtoExpandBtn.focus();
  }

  // Zero-Reset Handoff Builders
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

  function persistMtoHandoff(href) {
    var form = root.querySelector('[data-sv-prefill="form"]')?.value || "prism-low";
    var finish = root.querySelector('[data-sv-prefill="finish"]')?.value || "gunmetal";
    var spec = root.querySelector('[data-sv-prefill="spec"]')?.value || "";
    var note = root.querySelector('[data-sv-prefill="note"]')?.value || "";
    var track = stageState.mtoMode === "mto_layer_split_02" ? "02" : "01";
    var payload = { track: track, category: stageState.mtoCat, form: form, finish: finish, spec: spec, note: note };
    try { sessionStorage.setItem("sv_hcs_mto_draft", JSON.stringify({ ts: Date.now(), ttl: 1800000, data: payload })); } catch (_) {}
    emit("hcs.mto_prefill_handoff", { track: track, category: stageState.mtoCat, hasNote: Boolean(note) });
    if (!href || href.indexOf("#") === 0) return href;
    var sep = href.indexOf("?") === -1 ? "?" : "&";
    return href + sep + "track=" + track + "&category=" + encodeURIComponent(stageState.mtoCat) + "&form=" + encodeURIComponent(form) + "&finish=" + encodeURIComponent(finish);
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
      collapseMto(false);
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
      btn.classList.add("is-pulse");
      var mDelay = isOff("sv_motion") ? 0 : 80;
      setTimeout(function () {
        btn.classList.remove("is-pulse");
        if (mtoDormantEl) mtoDormantEl.hidden = true;
        if (mtoExpandedEl) mtoExpandedEl.hidden = false;
        btn.setAttribute("aria-expanded", "true");
        stageState.mtoMode = "mto_orbit_dock_01";
        var ok = mountPersistentStage(mtoHostEl, "mto");
        if (!ok) renderFallbackSnapshot(mtoHostEl, "Static 2D MTO Preview (L4 fallback)");
        setState("mto_orbit_dock_01");
        emit("hcs.mto_stage_expand", { mode: "mto_orbit_dock_01", category: stageState.mtoCat });
        announce("MTO Orbit-Dock expanded");
      }, mDelay);
      return;
    }

    if (act === "mto-mode") {
      var mode = btn.getAttribute("data-mode") || "mto_orbit_dock_01";
      stageState.mtoMode = mode;
      root.querySelectorAll('[data-action="mto-mode"]').forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      if (mtoPrefillEl) mtoPrefillEl.hidden = mode !== "mto_layer_split_02";
      mountPersistentStage(mtoHostEl, "mto");
      setState(mode);
      if (mtoWhisperEl) {
        mtoWhisperEl.textContent = mode === "mto_layer_split_02"
          ? "Mode 02 · Vertical 3-layer split active — prefill Form, Finish, Spec & Note without price lock."
          : "MTO Orbit-Dock active — switch category or split layers without price commitment.";
      }
      emit("hcs.mto_stage_expand", { mode: mode, category: stageState.mtoCat });
      return;
    }

    if (act === "mto-cat") {
      stageState.mtoCat = btn.getAttribute("data-cat") || "Desk";
      root.querySelectorAll('[data-action="mto-cat"]').forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      if (mtoWhisperEl) {
        mtoWhisperEl.textContent = stageState.mtoCat + " category focused — custom tolerance & finish ready without price commitment.";
      }
      return;
    }

    if (act === "mto-collapse") {
      collapseMto(true);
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
      var nextM = persistMtoHandoff(rawHref);
      if (nextM && nextM.indexOf("#") !== 0) {
        btn.setAttribute("href", nextM);
        return;
      }
      // Submit real MTO configuration directly to MTO Worker (/mto/request)
      e.preventDefault();
      var sv = window.SpaceVanta || {};
      var mtoBase = (sv.config && sv.config.endpoints && sv.config.endpoints.mto) || "";
      var formVal = (root.querySelector('[data-sv-prefill="form"]') || {}).value || "prism-low";
      var finVal = (root.querySelector('[data-sv-prefill="finish"]') || {}).value || "gunmetal";
      var specVal = (root.querySelector('[data-sv-prefill="spec"]') || {}).value || "Standard Tolerance";
      var noteVal = (root.querySelector('[data-sv-prefill="note"]') || {}).value || "";
      var chosenTitles = mtoSlots.filter(Boolean).map(function (x) { return x.title; });
      if (mtoBase) {
        fetch(mtoBase.replace(/\/+$/, "") + "/mto/request", {
          method: "POST",
          mode: "cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind: "customize",
            market: currentMarket(),
            category: stageState.mtoCat || "Desk",
            qty: Math.max(1, chosenTitles.length),
            text: "Modules: " + (chosenTitles.join(", ") || "Custom") + " | Form: " + formVal + " | Finish: " + finVal + " | Spec: " + specVal + (noteVal ? (" | Note: " + noteVal) : "")
          })
        }).then(function (r) { return r.json(); }).then(function (d) {
          var code = (d && (d.code || d.id)) ? (" · Ref " + (d.code || d.id)) : "";
          showToast("MTO configuration submitted (zero charge until approval)" + code);
          if (mtoWhisperEl) {
            mtoWhisperEl.textContent = "MTO configuration submitted" + code + " — our studio will review before any payment.";
          }
        }).catch(function () {
          showToast("MTO configuration saved locally — ready for studio handoff.");
        });
      } else {
        showToast("MTO configuration saved.");
      }
      return;
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (bundleActiveEl && !bundleActiveEl.hidden) collapseBundle(true);
      else if (mtoExpandedEl && !mtoExpandedEl.hidden) collapseMto(true);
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
      visualEl.innerHTML = "";
      visualEl.style.position = "relative";
      stageBox = document.createElement("div");
      stageBox.setAttribute("data-sv-scene-3d-box", "true");
      stageBox.style.cssText = "width:100%;height:100%;min-height:320px;";
      visualEl.appendChild(stageBox);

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

    models.scene.mountHot(stageBox, currentProd.sku, { lod: "lod0", seamlessSurface: true }).catch(function () {
      models.scene.mountCold(stageBox, currentProd.sku);
    });
  }

  function hydrateInitialRealModels() {
    var models = window.SpaceVanta && window.SpaceVanta.models;
    if (!models) return;
    // 1. Replace Bundle peek SVG placeholder with real R2 Cold P2 2D model (0 WebGL)
    var peekSvg = root.querySelector(".sv-hcs-bundle-peek__map");
    if (peekSvg && models.bundle && typeof models.bundle.coldUrl === "function") {
      var coldImg = document.createElement("img");
      coldImg.className = "sv-hcs-bundle-peek__map sv-hcs-bundle-peek__map-img";
      coldImg.src = models.bundle.coldUrl(1, "png");
      coldImg.alt = "SpaceVanta 6-Bay Curated Tray Cold Preview";
      coldImg.loading = "lazy";
      coldImg.decoding = "async";
      peekSvg.parentNode.replaceChild(coldImg, peekSvg);
    }
    // 2. Replace MTO dormant SVG placeholder with real 4100K Cold V1-C image (0 WebGL)
    var mtoSvg = root.querySelector(".sv-hcs-mto-01map__svg");
    var dnaDs = (document.querySelector("[data-sv-dna]") || {}).dataset || {};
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
