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

  var liveBundleLoaded = false;

  function renderWorkerBundleCards(setObj) {
    var trayCardsEl = root.querySelector("[data-sv-tray-cards]");
    if (!trayCardsEl || !setObj || !Array.isArray(setObj.items) || !setObj.items.length) return;
    var poolLine = root.querySelector('[data-sv-slot="hcs-bundle-pool"]');
    if (poolLine) {
      var unlockText = setObj.unlock ? (" · Pick " + setObj.unlock.n + "+ to unlock " + setObj.unlock.percent + "% off") : "";
      poolLine.textContent = (setObj.title || "Curated Bundle Pool") + unlockText;
      poolLine.hidden = false;
    }
    trayCardsEl.innerHTML = "";
    var items = setObj.items.slice(0, 6);
    items.forEach(function (item, idx) {
      var card = document.createElement("div");
      card.className = "sv-hcs-tray-card sv-hcs-tray-card--live";
      card.setAttribute("data-slot-index", String(idx));
      card.setAttribute("data-sku", String(item.id || ""));

      var bay = document.createElement("span");
      bay.className = "sv-hcs-tray-card__slot";
      bay.textContent = "BAY 0" + (idx + 1);
      card.appendChild(bay);

      if (item.image) {
        var img = document.createElement("img");
        img.className = "sv-hcs-tray-card__img";
        img.src = item.image;
        img.alt = item.title || "Bundle item";
        img.loading = "lazy";
        img.decoding = "async";
        card.appendChild(img);
      }

      var title = document.createElement("a");
      title.className = "sv-hcs-tray-card__name";
      title.href = item.url || "#";
      title.textContent = item.title || ("Bundle Item " + (idx + 1));
      card.appendChild(title);

      var chosenVariantId = String(item.variantId || "");
      var opts = Array.isArray(item.options) ? item.options : [];
      if (opts.length > 1) {
        var sel = document.createElement("select");
        sel.className = "sv-hcs-tray-card__select";
        sel.setAttribute("aria-label", "Select variant for " + (item.title || "item"));
        opts.forEach(function (o) {
          var op = document.createElement("option");
          op.value = String(o.id || "");
          op.textContent = o.title || "Option";
          if (o.available === false) op.disabled = true;
          if (String(o.id) === chosenVariantId) op.selected = true;
          sel.appendChild(op);
        });
        sel.addEventListener("change", function () {
          chosenVariantId = sel.value;
        });
        card.appendChild(sel);
      }

      var addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "sv-hcs-tray-card__add";
      addBtn.disabled = item.available === false;
      addBtn.textContent = item.available === false ? "Sold Out" : "+ Add to Bag";
      addBtn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        if (!chosenVariantId) return;
        if (window.SVCart && typeof window.SVCart.add === "function") {
          window.SVCart.add({ skuId: String(item.id || ""), variantId: chosenVariantId, qty: 1 }).then(function (r) {
            if (r && r.deduped) {
              showToast("Already queued — please wait a moment.");
            } else if (r && r.ok) {
              showToast("Added " + (item.title || "item") + " to bag.");
              announce("Added " + (item.title || "item") + " to bag");
            } else {
              showToast("Could not add item right now.");
            }
          });
        }
      });
      card.appendChild(addBtn);
      trayCardsEl.appendChild(card);
    });
    liveBundleLoaded = true;
  }

  function mountPersistentStage(hostEl, owner) {
    if (!hostEl) return false;
    var models = window.SpaceVanta && window.SpaceVanta.models;
    if (isOff("sv_3d")) {
      if (models && owner === "bundle") models.bundle.mountCold(hostEl, 1);
      else if (models && owner === "mto") models.mto.mountCold(hostEl);
      return false;
    }

    // Real Global Driver Hub wiring (Bundle Hot Child_Tray.glb + Worker /bundle/pool)
    if (models && owner === "bundle" && typeof models.bundle.mountHot === "function") {
      stageState.owner = "bundle";
      models.bundle.mountHot(hostEl, {
        lod: "lod0",
        onLidToggle: function (deg) {
          stageState.lidDeg = deg;
          var statusEl = root.querySelector("[data-sv-bundle-touch-status]");
          if (statusEl) {
            statusEl.textContent = deg > 0
              ? "Lid open (72°) · Tap any 3D bay to focus item or tap lid to close"
              : "Lid closed (0°) · Tap 3D lid to open 6-bay tray";
          }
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
          showToast("Bay 0" + bayNum + " selected on 3D tray");
        }
      }).catch(function () {
        models.bundle.mountCold(hostEl, 1);
      });
      if (!liveBundleLoaded && typeof models.bundle.fetchPool === "function") {
        models.bundle.fetchPool().then(function (res) {
          if (res && res.ok && Array.isArray(res.sets) && res.sets.length) {
            root.setAttribute("data-sv-bundle-live-id", String(res.sets[0].id || ""));
            renderWorkerBundleCards(res.sets[0]);
          }
        }).catch(function () {});
      }
      return true;
    }

    // Real Global Driver Hub wiring (MTO Hot BLOCK / PRISM .glb)
    if (models && owner === "mto" && typeof models.mto.mountHot === "function") {
      stageState.owner = "mto";
      var mtoMode = stageState.mtoMode === "mto_layer_split_02" ? "prism" : "block";
      models.mto.mountHot(hostEl, mtoMode, {
        lod: "lod0",
        onPartSelect: function (partName, expanded) {
          if (mtoPrefillEl && expanded) mtoPrefillEl.hidden = false;
          if (mtoWhisperEl) {
            mtoWhisperEl.textContent = expanded
              ? ("3D module (" + partName + ") expanded via touch — customize tolerance & finish below.")
              : "3D module docked — tap any module or layer on the 3D stage to inspect.";
          }
          announce(expanded ? "MTO 3D module expanded" : "MTO 3D module docked");
        }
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
      var nextM = persistMtoHandoff(btn.getAttribute("href"));
      if (nextM) btn.setAttribute("href", nextM);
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

  // Real R2 Scene 3-Batch model switcher (Morning -> Tumbler, Afternoon -> Choco, Evening -> Matcha)
  var SCENE_BATCH_MAP = {
    "1": "sku_oil_coffee_tumbler",
    "2": "sku_handmade_filled_choco",
    "3": "sku_matcha_nut_crisps"
  };

  function mountSceneBatchModel(momentIdx) {
    var visualEl = root.querySelector(".sv-hcs-scene-pane__visual");
    var models = window.SpaceVanta && window.SpaceVanta.models;
    if (!visualEl || !models || !models.scene) return;
    var sku = SCENE_BATCH_MAP[String(momentIdx || "1")] || "sku_oil_coffee_tumbler";
    models.scene.mountHot(visualEl, sku, { lod: "lod0" }).catch(function () {
      models.scene.mountCold(visualEl, sku);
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
    // 2. Mount real Scene Batch 1 3D GLB model into Scene Theater
    mountSceneBatchModel("1");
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
