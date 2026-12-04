(function () {
  "use strict";

  var root = document.querySelector("[data-sv-hero-bridge]");
  if (!root || root.getAttribute("data-svhb-ready") === "1") return;
  root.setAttribute("data-svhb-ready", "1");

  var srEl = root.querySelector("[data-sv-sr-live]");
  var toastEl = root.querySelector("[data-sv-toast]");
  var trustEl = root.querySelector("[data-sv-trust-line]");
  var currencyEl = root.querySelector('[data-sv-slot="currency-note"]');
  var orderByEl = root.querySelector('[data-sv-slot="order-by"]');
  var fulfillmentEl = root.querySelector('[data-sv-slot="fulfillment-summary"]');

  var pins = Array.prototype.slice.call(root.querySelectorAll("[data-sv-pin]"));
  var popoverEl = root.querySelector("[data-sv-popover]");
  var popoverNameEl = root.querySelector("[data-sv-popover-name]");
  var popoverPriceEl = root.querySelector("[data-sv-popover-price]");
  var popoverLinkEl = root.querySelector("[data-sv-popover-link]");
  var popoverCloseBtn = root.querySelector("[data-sv-popover-close]");

  var anchorCta = root.querySelector("[data-sv-anchor-cta]");
  var outboundCtas = Array.prototype.slice.call(root.querySelectorAll("[data-sv-outbound-cta]"));
  var macroVideo = root.querySelector("[data-sv-macro-video]");
  var soundToggleBtn = root.querySelector("[data-sv-sound-toggle]");
  var certOpenBtn = root.querySelector("[data-sv-cert-open]");
  var filmOpenBtn = root.querySelector("[data-sv-film-open]");
  var filmFaultEl = root.querySelector("[data-sv-film-fault]");

  var state = "idle";
  var activePin = null;
  var lastIntentKey = "";
  var lastIntentAt = 0;
  var portalInst = null;
  var portalNodes = null;
  var skuPrices = {};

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

  function prefersReducedMotion() {
    if (isOff("sv_motion")) return true;
    try {
      return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (_) {
      return false;
    }
  }

  function currentMarket() {
    if (window.SpaceVanta && window.SpaceVanta.market && typeof window.SpaceVanta.market.get === "function") {
      try {
        return window.SpaceVanta.market.get().key || "hk";
      } catch (_) {}
    }
    var m = location.pathname.match(/^\/([a-z]{2}-[a-z]{2})(\/|$)/i);
    return m ? m[1].toLowerCase() : "hk";
  }

  // Non-PII observable events (L5@v03 §7.8)
  function emitEvent(name, detail) {
    try {
      root.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, detail: detail }));
    } catch (_) {}
  }

  function announce(msg) {
    if (!srEl || !msg) return;
    srEl.textContent = "";
    setTimeout(function () { srEl.textContent = msg; }, 20);
  }

  function showToast(msg) {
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

  // Six global kill switches (search + hash)
  function applyKillSwitches() {
    if (prefersReducedMotion()) {
      document.documentElement.setAttribute("data-sv-motion", "off");
      setState("motion_reduced");
    }
    if (isOff("sv_season")) {
      if (orderByEl) { orderByEl.hidden = true; orderByEl.textContent = ""; }
      if (window.SpaceVanta && window.SpaceVanta.season) {
        try { window.SpaceVanta.season.set({ on: false }); } catch (_) {}
      }
      setState("season_off");
    }
    if (isOff("sv_agent")) {
      var globalG0 = document.querySelector("[data-sv-agent-slot='g0']");
      if (globalG0) globalG0.hidden = true;
    }
    if (isOff("sv_kv")) {
      if (trustEl) { trustEl.hidden = true; trustEl.textContent = ""; }
      if (currencyEl) { currencyEl.hidden = true; currencyEl.textContent = ""; }
      if (fulfillmentEl) { fulfillmentEl.hidden = true; fulfillmentEl.textContent = ""; }
      setState("timeout_hidden");
      emitEvent("hero_bridge.degrade_triggered", { market: currentMarket(), reason: "sv_kv_off" });
    }
  }

  // Worker read-only textContent injection (L5@v03 §5)
  var trustParts = { duty: "", leadtime: "", threshold: "" };
  function pickText(data, keys) {
    if (!data || typeof data !== "object") return "";
    for (var i = 0; i < keys.length; i++) {
      var v = data[keys[i]];
      if (v && typeof v === "object") v = v.label || v.text || v.value || "";
      if (typeof v === "string" && v.trim()) return v.trim();
      if (typeof v === "number") return String(v);
    }
    return "";
  }

  function renderTrust() {
    if (!trustEl) return;
    if (isOff("sv_kv") || !trustParts.duty || !trustParts.leadtime || !trustParts.threshold) {
      trustEl.hidden = true;
      trustEl.textContent = "";
      return;
    }
    trustEl.textContent = [trustParts.duty, trustParts.leadtime, trustParts.threshold].join(" \u00b7 ");
    trustEl.hidden = false;
  }

  root.addEventListener("sv:data", function (e) {
    if (isOff("sv_kv")) return;
    var target = e.target;
    if (!target || !target.getAttribute) return;
    var slot = target.getAttribute("data-sv-slot");
    var data = e.detail ? e.detail.data : null;

    if (slot === "duty") {
      trustParts.duty = pickText(data, ["duty", "duty_label", "label", "text"]);
      renderTrust();
    } else if (slot === "leadtime") {
      trustParts.leadtime = pickText(data, ["deadline", "leadtime", "lead_time", "label", "text"]);
      renderTrust();
    } else if (slot === "threshold") {
      trustParts.threshold = pickText(data, ["threshold", "free_shipping_threshold", "label", "text"]);
      renderTrust();
    } else if (slot === "currency-note" && currencyEl) {
      var localCur = pickText(data, ["local_currency", "localCurrency", "currency"]);
      var settleCur = pickText(data, ["settlement_currency", "settlementCurrency"]) || "HKD";
      var note = pickText(data, ["note", "label"]);
      if (note) {
        currencyEl.textContent = note;
        currencyEl.hidden = false;
      } else if (localCur) {
        currencyEl.textContent = "Shown & paid in " + localCur + " · settled automatically in " + settleCur + ".";
        currencyEl.hidden = false;
      } else {
        currencyEl.hidden = true;
      }
    } else if (slot === "fulfillment-summary" && fulfillmentEl) {
      var summary = pickText(data, ["summary", "label", "text"]);
      if (summary) {
        fulfillmentEl.textContent = summary;
        fulfillmentEl.hidden = false;
      } else {
        fulfillmentEl.hidden = true;
      }
    } else if (slot === "order-by" && orderByEl) {
      if (isOff("sv_season") || !data || data.enabled === false || data.reviewed === false) {
        orderByEl.hidden = true;
        orderByEl.textContent = "";
      } else {
        var ob = pickText(data, ["order_by", "orderBy", "label", "text"]);
        if (ob) {
          orderByEl.textContent = ob;
          orderByEl.hidden = false;
        }
      }
    } else if (slot === "sku-price" && data && typeof data === "object") {
      Object.keys(data).forEach(function (k) {
        if (typeof data[k] === "string") skuPrices[k] = data[k];
      });
    }
  });

  // Band A: Plan B 3-Pin hotspot inspect
  function closePopover(returnFocus) {
    if (!popoverEl || popoverEl.hidden) return;
    popoverEl.hidden = true;
    var prev = activePin;
    if (activePin) {
      activePin.setAttribute("aria-expanded", "false");
      activePin = null;
    }
    setState("idle");
    if (returnFocus && prev) prev.focus();
  }

  function openPin(pin) {
    if (!popoverEl) return;
    if (activePin === pin && !popoverEl.hidden) {
      closePopover(true);
      return;
    }
    pins.forEach(function (p) { p.setAttribute("aria-expanded", "false"); });
    activePin = pin;
    pin.setAttribute("aria-expanded", "true");

    var skuId = pin.getAttribute("data-sv-sku-id") || "";
    var name = pin.getAttribute("data-sv-pin-name") || skuId;
    var url = (pin.getAttribute("data-sv-pin-url") || "").trim();

    if (popoverNameEl) popoverNameEl.textContent = name;
    if (popoverPriceEl) {
      var shoplinePrice = (pin.getAttribute("data-sv-shopline-price") || "").trim();
      var price = (!isOff("sv_kv") && skuPrices[skuId]) ? skuPrices[skuId] : shoplinePrice;
      if (price) {
        popoverPriceEl.textContent = price;
        popoverPriceEl.hidden = false;
      } else {
        popoverPriceEl.textContent = "";
        popoverPriceEl.hidden = true;
      }
    }
    if (popoverLinkEl) {
      if (url) {
        popoverLinkEl.setAttribute("href", url);
        popoverLinkEl.hidden = false;
      } else {
        popoverLinkEl.removeAttribute("href");
        popoverLinkEl.hidden = true;
      }
    }
    popoverEl.hidden = false;
    setState("hotspot_inspect");
    announce("Inspecting " + name);
    emitEvent("hero_bridge.hotspot_inspect", { market: currentMarket(), skuId: skuId });
  }

  pins.forEach(function (pin) {
    pin.addEventListener("click", function () { openPin(pin); });
  });
  if (popoverCloseBtn) {
    popoverCloseBtn.addEventListener("click", function () { closePopover(true); });
  }

  // Band A: Primary CTA smooth scroll handoff to #home-core-showcase
  if (anchorCta) {
    anchorCta.addEventListener("click", function (e) {
      if (!checkIdempotent("anchor-home-core-showcase")) {
        e.preventDefault();
        return;
      }
      setState("anchor_handoff");
      emitEvent("hero_bridge.anchor_handoff", {
        market: currentMarket(),
        targetId: "home-core-showcase",
        intentKey: "anchor-home-core-showcase"
      });
      var target = document.getElementById("home-core-showcase");
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    });
  }

  outboundCtas.forEach(function (link) {
    link.addEventListener("click", function (e) {
      var key = "outbound-" + (link.getAttribute("data-sv-outbound-cta") || "link");
      if (!checkIdempotent(key)) {
        e.preventDefault();
        return;
      }
      emitEvent("hero_bridge.evidence_interact", {
        market: currentMarket(),
        card: link.getAttribute("data-sv-outbound-cta") || "outbound",
        action: "click"
      });
    });
  });

  // R2 HTTPS media resolver & non-blocking lazy video loader (prevents large UGC/Short Movie jank)
  function resolveR2MediaUrl(raw) {
    var s = String(raw || "").trim();
    if (!s) return "";
    if (/^https:\/\//i.test(s)) return /r2\.dev/i.test(s) ? "" : s;
    if (s.charAt(0) === "/") return s;
    var dna = document.querySelector("[data-sv-dna]");
    var rootUrl = String((dna && dna.dataset && dna.dataset.modelsR2Root) || "https://assets.spacevanta.com").replace(/\/+$/, "");
    if (/r2\.dev/i.test(rootUrl)) rootUrl = "https://assets.spacevanta.com";
    return rootUrl + "/" + s.replace(/^\/+/, "");
  }

  function isSaveDataActive() {
    try {
      return Boolean(navigator && navigator.connection && navigator.connection.saveData);
    } catch (_) {
      return false;
    }
  }

  function bindLazyR2Video(videoEl, rawUrl, opts) {
    if (!videoEl) return false;
    var src = resolveR2MediaUrl(rawUrl || videoEl.getAttribute("data-sv-lazy-src"));
    if (!src) return false;
    opts = opts || {};
    var loaded = false;
    var stalledTimer = 0;

    function loadAndPlay() {
      if (prefersReducedMotion() || isSaveDataActive()) return;
      if (!loaded) {
        loaded = true;
        videoEl.preload = "metadata";
        videoEl.src = src;
        stalledTimer = setTimeout(function () {
          if (videoEl.readyState < 2) {
            videoEl.pause();
            if (typeof opts.onFault === "function") opts.onFault("stall_timeout");
          }
        }, 4500);
        videoEl.addEventListener("loadeddata", function () {
          clearTimeout(stalledTimer);
        }, { once: true });
      }
      var p = videoEl.play();
      if (p && typeof p.catch === "function") p.catch(function () {});
    }

    if (typeof IntersectionObserver === "function") {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            loadAndPlay();
          } else if (loaded && !videoEl.paused) {
            videoEl.pause();
          }
        });
      }, { rootMargin: "120px 0px", threshold: 0.1 });
      io.observe(videoEl);
    } else {
      loadAndPlay();
    }
    return true;
  }

  // Band B Card 01: Macro / UGC loop lazy hydration, fault fallback & sound toggle
  if (macroVideo) {
    macroVideo.addEventListener("error", function () {
      if (soundToggleBtn) soundToggleBtn.hidden = true;
      setState("media_cert_fault");
      emitEvent("hero_bridge.degrade_triggered", { market: currentMarket(), reason: "macro_video_fault" });
    });
    bindLazyR2Video(macroVideo, macroVideo.getAttribute("data-sv-lazy-src") || macroVideo.getAttribute("src"), {
      onFault: function (reason) {
        if (soundToggleBtn) soundToggleBtn.hidden = true;
        emitEvent("hero_bridge.degrade_triggered", { market: currentMarket(), reason: "macro_" + reason });
      }
    });
  }
  if (soundToggleBtn && macroVideo) {
    soundToggleBtn.addEventListener("click", function () {
      macroVideo.muted = !macroVideo.muted;
      var on = !macroVideo.muted;
      soundToggleBtn.setAttribute("aria-pressed", on ? "true" : "false");
      soundToggleBtn.textContent = on ? "Mute sound" : "Tap for sound";
      emitEvent("hero_bridge.evidence_interact", { market: currentMarket(), card: "macro", action: on ? "unmute" : "mute" });
    });
  }

  // Global RootModalPortal reuse (zero private portal copies)
  function ensureGlobalPortal() {
    if (portalInst && portalNodes) return portalInst;
    if (!window.SVRootPortal || typeof window.SVRootPortal.create !== "function") return null;

    portalInst = window.SVRootPortal.create({
      onClose: function () {
        if (portalNodes && portalNodes.filmVideo) {
          portalNodes.filmVideo.pause();
        }
        setState("idle");
      }
    });

    // Slot 1: cert_preview
    var certBox = document.createElement("div");
    certBox.className = "sv-hb-portal-dialog";
    certBox.setAttribute("role", "dialog");
    certBox.setAttribute("aria-modal", "true");
    certBox.setAttribute("aria-label", "Inspection report preview");
    var certHead = document.createElement("div");
    certHead.className = "sv-hb-portal-dialog__head";
    var certTitle = document.createElement("h3");
    certTitle.className = "sv-hb-portal-dialog__title";
    certTitle.textContent = "Third-party inspection summary (EN)";
    var certClose = document.createElement("button");
    certClose.type = "button";
    certClose.className = "sv-hb-portal-dialog__close";
    certClose.setAttribute("data-portal-close", "");
    certClose.textContent = "Close";
    certHead.appendChild(certTitle);
    certHead.appendChild(certClose);
    var certImg = document.createElement("img");
    certImg.className = "sv-hb-portal-dialog__img";
    certImg.alt = "Third-party inspection report English summary";
    certImg.addEventListener("error", function () {
      portalInst.close("media_fault");
      if (certOpenBtn) certOpenBtn.hidden = true;
      setState("media_cert_fault");
      emitEvent("hero_bridge.degrade_triggered", { market: currentMarket(), reason: "cert_preview_fault" });
    });
    certBox.appendChild(certHead);
    certBox.appendChild(certImg);
    portalInst.registerSlot("hb_cert_preview", certBox);

    // Slot 2: film_modal (lazy-loaded only on click; 0 preload in idle)
    var filmBox = document.createElement("div");
    filmBox.className = "sv-hb-portal-dialog";
    filmBox.setAttribute("role", "dialog");
    filmBox.setAttribute("aria-modal", "true");
    filmBox.setAttribute("aria-label", "Brand film player");
    var filmHead = document.createElement("div");
    filmHead.className = "sv-hb-portal-dialog__head";
    var filmTitle = document.createElement("h3");
    filmTitle.className = "sv-hb-portal-dialog__title";
    filmTitle.textContent = "SpaceVanta Brand Film";
    var filmClose = document.createElement("button");
    filmClose.type = "button";
    filmClose.className = "sv-hb-portal-dialog__close";
    filmClose.setAttribute("data-portal-close", "");
    filmClose.textContent = "Close";
    filmHead.appendChild(filmTitle);
    filmHead.appendChild(filmClose);
    var filmVideo = document.createElement("video");
    filmVideo.className = "sv-hb-portal-dialog__video";
    filmVideo.controls = true;
    filmVideo.playsInline = true;
    filmVideo.preload = "none";
    filmVideo.addEventListener("error", function () {
      portalInst.close("media_fault");
      if (filmFaultEl) filmFaultEl.hidden = false;
      setState("media_cert_fault");
      emitEvent("hero_bridge.degrade_triggered", { market: currentMarket(), reason: "film_load_fault" });
    });
    filmBox.appendChild(filmHead);
    filmBox.appendChild(filmVideo);
    portalInst.registerSlot("hb_film_modal", filmBox);

    portalNodes = { certImg: certImg, filmVideo: filmVideo };
    return portalInst;
  }

  if (certOpenBtn) {
    certOpenBtn.addEventListener("click", function () {
      var p = ensureGlobalPortal();
      var src = (root.getAttribute("data-sv-cert-preview-src") || "").trim();
      if (!p || !src) {
        setState("media_cert_fault");
        showToast("Report preview unavailable — use Request CN original.");
        emitEvent("hero_bridge.degrade_triggered", { market: currentMarket(), reason: "cert_portal_unavailable" });
        return;
      }
      portalNodes.certImg.src = src;
      p.open("hb_cert_preview", certOpenBtn);
      setState("cert_preview");
      announce("Inspection report preview opened");
      emitEvent("hero_bridge.evidence_interact", { market: currentMarket(), card: "certs", action: "preview" });
    });
  }

  if (filmOpenBtn) {
    filmOpenBtn.addEventListener("click", function () {
      var p = ensureGlobalPortal();
      var src = resolveR2MediaUrl(root.getAttribute("data-sv-film-src") || "");
      var poster = (root.getAttribute("data-sv-film-poster-src") || "").trim();
      if (!p || !src) {
        if (filmFaultEl) filmFaultEl.hidden = false;
        setState("media_cert_fault");
        showToast("Brand film source not configured yet.");
        emitEvent("hero_bridge.degrade_triggered", { market: currentMarket(), reason: "film_src_missing" });
        return;
      }
      if (poster) portalNodes.filmVideo.poster = poster;
      if (portalNodes.filmVideo.getAttribute("src") !== src) {
        portalNodes.filmVideo.setAttribute("src", src);
      }
      p.open("hb_film_modal", filmOpenBtn);
      setState("film_modal");
      announce("Brand film player opened");
      emitEvent("hero_bridge.evidence_interact", { market: currentMarket(), card: "film", action: "watch" });
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (popoverEl && !popoverEl.hidden) closePopover(true);
    }
  });

  // Hero Bridge Right Canvas: Supports Admin-uploaded Hero Short Movie (R2 lazy) / Editorial Image + 0-WebGL Scene Carousel -> Floating 3D
  var HB_3D_SKUS = [
    { kind: "3d", sku: "sku_oil_coffee_tumbler", label: "Oil Coffee Tumbler", posterKey: "posterTumbler" },
    { kind: "3d", sku: "sku_handmade_filled_choco", label: "Handmade Filled Choco", posterKey: "posterChoco" }
  ];

  function openHeroPromoteModal(initialIdx, triggerEl) {
    var models = window.SpaceVanta && window.SpaceVanta.models;
    if (!models || !models.scene || !window.SVRootPortal) return;

    var curIdx = Math.max(0, Math.min(HB_3D_SKUS.length - 1, initialIdx || 0));
    var slotId = "sv-hb-promote-3d-modal";
    var modal = document.getElementById(slotId);
    if (!modal) {
      modal = document.createElement("div");
      modal.id = slotId;
      modal.className = "sv-overlay sv-hb-float3d";
      modal.setAttribute("data-sv-overlay-kind", "float-3d");
      modal.setAttribute("data-sv-open", "false");
      modal.setAttribute("hidden", "");
      modal.innerHTML =
        '<div class="sv-hb-float3d__stage-wrap">' +
          '<div class="sv-hb-float3d__stage" data-hb-modal-stage></div>' +
        '</div>' +
        '<div class="sv-hb-float3d__dock">' +
          '<div class="sv-hb-float3d__tabs" data-hb-modal-tabs></div>' +
          '<button type="button" class="sv-hb-float3d__close" data-portal-close aria-label="Close floating 3D stage">Close ×</button>' +
        '</div>';
    }

    var tabsWrap = modal.querySelector("[data-hb-modal-tabs]");
    var stageHost = modal.querySelector("[data-hb-modal-stage]");
    var portal = window.SVRootPortal.create({
      onClose: function () {
        if (stageHost && stageHost.__svGlbStage && typeof stageHost.__svGlbStage.dispose === "function") {
          stageHost.__svGlbStage.dispose();
        }
      }
    });

    function renderModalSku(idx) {
      curIdx = idx;
      if (tabsWrap) {
        tabsWrap.innerHTML = "";
        HB_3D_SKUS.forEach(function (it, i) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "sv-hb-3d-bar__btn";
          b.setAttribute("aria-pressed", i === curIdx ? "true" : "false");
          b.textContent = "0" + (i + 1) + " · " + it.label;
          b.addEventListener("click", function () { renderModalSku(i); });
          tabsWrap.appendChild(b);
        });
      }
      var target = HB_3D_SKUS[curIdx];
      models.scene.mountHot(stageHost, target.sku, {
        lod: "lod0",
        transparentBg: true,
        onEmptyTap: function () {
          portal.close();
        }
      });
    }

    portal.registerSlot(slotId, modal);
    portal.open(slotId, triggerEl);
    renderModalSku(curIdx);
  }

  function mountHeroBridge2DMappedShowcase() {
    var mediaEl = root.querySelector(".sv-hb-canvas__media");
    var dnaEl = document.querySelector("[data-sv-dna]");
    var ds = (dnaEl && dnaEl.dataset) || {};
    if (!mediaEl) return;

    // Hide legacy pin dots; Scene Carousel promotes directly to floating 3D
    root.querySelectorAll("[data-sv-pin]").forEach(function (pinBtn) {
      pinBtn.setAttribute("hidden", "");
    });

    var heroMovieUrl = resolveR2MediaUrl(root.getAttribute("data-sv-hero-movie-src") || "");
    var heroPosterUrl = (root.getAttribute("data-sv-hero-poster-src") || "").trim();
    var slides = [];
    if (heroMovieUrl) {
      slides.push({
        kind: "video",
        label: "Hero Film",
        videoUrl: heroMovieUrl,
        posterUrl: heroPosterUrl || ds.posterTumbler || ""
      });
    } else if (heroPosterUrl) {
      slides.push({
        kind: "image",
        label: "Featured",
        posterUrl: heroPosterUrl
      });
    }
    HB_3D_SKUS.forEach(function (it, idx3d) {
      slides.push(Object.assign({ idx3d: idx3d }, it));
    });

    var carousel = document.createElement("div");
    carousel.className = "sv-hb-carousel";
    carousel.setAttribute("role", "region");
    carousel.setAttribute("aria-label", "SpaceVanta Scene Showcase Carousel");

    var stageBtn = document.createElement("button");
    stageBtn.type = "button";
    stageBtn.className = "sv-hb-carousel__stage";

    var img = document.createElement("img");
    img.className = "sv-hb-carousel__img";
    img.decoding = "async";
    stageBtn.appendChild(img);

    var heroVideo = document.createElement("video");
    heroVideo.className = "sv-hb-carousel__video";
    heroVideo.muted = true;
    heroVideo.loop = true;
    heroVideo.playsInline = true;
    heroVideo.preload = "none";
    heroVideo.hidden = true;
    stageBtn.appendChild(heroVideo);

    var hint = document.createElement("span");
    hint.className = "sv-hb-carousel__hint";
    hint.textContent = "Tap to float in 3D ↗";
    stageBtn.appendChild(hint);

    var navBar = document.createElement("div");
    navBar.className = "sv-hb-carousel__bar";

    var prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "sv-hb-carousel__arrow";
    prevBtn.setAttribute("aria-label", "Previous Scene item");
    prevBtn.textContent = "‹";

    var dotsWrap = document.createElement("div");
    dotsWrap.className = "sv-hb-carousel__dots";

    var nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "sv-hb-carousel__arrow";
    nextBtn.setAttribute("aria-label", "Next Scene item");
    nextBtn.textContent = "›";

    navBar.appendChild(prevBtn);
    navBar.appendChild(dotsWrap);
    navBar.appendChild(nextBtn);

    carousel.appendChild(stageBtn);
    carousel.appendChild(navBar);

    var activeIdx = 0;
    var autoTimer = 0;
    var heroVideoBound = false;

    function showSlide(nextIdx) {
      activeIdx = (nextIdx + slides.length) % slides.length;
      var cur = slides[activeIdx];
      if (cur.kind === "video") {
        img.hidden = true;
        heroVideo.hidden = false;
        if (cur.posterUrl) heroVideo.poster = cur.posterUrl;
        if (!heroVideoBound) {
          heroVideoBound = true;
          heroVideo.addEventListener("error", function () {
            heroVideo.hidden = true;
            img.src = cur.posterUrl || ds.posterTumbler || "";
            img.alt = cur.label;
            img.hidden = false;
          });
          bindLazyR2Video(heroVideo, cur.videoUrl, {
            onFault: function () {
              heroVideo.hidden = true;
              img.src = cur.posterUrl || ds.posterTumbler || "";
              img.alt = cur.label;
              img.hidden = false;
            }
          });
        } else if (!prefersReducedMotion() && !isSaveDataActive() && heroVideo.src) {
          var p = heroVideo.play();
          if (p && typeof p.catch === "function") p.catch(function () {});
        }
        hint.textContent = "R2 Short Movie · Tap for 3D ↗";
        stageBtn.setAttribute("aria-label", "Open floating 3D showcase");
      } else {
        if (!heroVideo.paused) heroVideo.pause();
        heroVideo.hidden = true;
        img.hidden = false;
        var posterSrc = cur.posterUrl || (cur.posterKey ? ds[cur.posterKey] : "") || "";
        if (posterSrc) {
          img.src = posterSrc;
          img.alt = cur.label;
        }
        hint.textContent = cur.kind === "3d" ? "Tap to float in 3D ↗" : "Editorial · Tap for 3D ↗";
        stageBtn.setAttribute("aria-label", "Inspect " + cur.label + " in floating 3D");
      }
      dotsWrap.innerHTML = "";
      slides.forEach(function (it, i) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "sv-hb-carousel__dot";
        dot.setAttribute("aria-pressed", i === activeIdx ? "true" : "false");
        dot.textContent = it.label;
        dot.addEventListener("click", function (ev) {
          ev.stopPropagation();
          showSlide(i);
        });
        dotsWrap.appendChild(dot);
      });
    }

    var openCurrentSlide3D = function () {
      var cur = slides[activeIdx];
      openHeroPromoteModal(typeof cur.idx3d === "number" ? cur.idx3d : 0, stageBtn);
    };
    if (window.SpaceVanta && typeof window.SpaceVanta.bindSafeTapPromote === "function") {
      window.SpaceVanta.bindSafeTapPromote(stageBtn, function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        openCurrentSlide3D();
      }, { allowSelector: ".sv-hb-carousel__stage", maxMovePx: 8, maxDurationMs: 380 });
    } else {
      stageBtn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        openCurrentSlide3D();
      });
    }
    prevBtn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      showSlide(activeIdx - 1);
    });
    nextBtn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      showSlide(activeIdx + 1);
    });

    function startAuto() {
      if (prefersReducedMotion() || heroMovieUrl) return;
      clearInterval(autoTimer);
      autoTimer = setInterval(function () { showSlide(activeIdx + 1); }, 4500);
    }
    function stopAuto() {
      clearInterval(autoTimer);
    }
    carousel.addEventListener("mouseenter", stopAuto);
    carousel.addEventListener("mouseleave", startAuto);
    carousel.addEventListener("focusin", stopAuto);
    carousel.addEventListener("focusout", startAuto);

    showSlide(0);
    startAuto();

    mediaEl.innerHTML = "";
    mediaEl.appendChild(carousel);
  }

  applyKillSwitches();
  renderTrust();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountHeroBridge2DMappedShowcase);
  } else {
    mountHeroBridge2DMappedShowcase();
  }
})();
