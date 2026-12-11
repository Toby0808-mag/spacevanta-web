/* Space Vanta — MTO Studio Lazy Loader & Non-Flat 2.5D Stereoscopic 1+4 Workbench (Zero cold-start 3D engine/GLB) */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  function cdnAsset(p) {
    return (typeof global.__svResolveCdnAsset === 'function') ? global.__svResolveCdnAsset(p) : p;
  }

  function escHtml(v) {
    return String(v || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var wallNicheScale = '30 cm narrow-bar reference · Compare with a 480 mL tumbler or a Dehua ceramic tea set.';
  var wallNicheHero = 'sv-copy/samples/sv-mto-wall-niche-hero-4x3.webp';

  var SPECIMENS = [
    {
      sku_id: '16078190337932942440441170',
      product_id: '16078190337932942440441170',
      title: 'Ceramic-Lined Insulated Coffee Tumbler (480ml)',
      pool_number: 5,
      fulfillment_type: 'mto_express',
      bundle_eligible: true,
      price_minor: 2200,
      grams: 360,
      track: '7day_express',
      batch: 'CNAS-2026-M501',
      poster: 'sv-copy/samples/pool5-monogram-4000k.webp',
      specNote: '316L + ceramic liner · 48h laser monogram · fits 7-day DDP box.'
    },
    {
      sku_id: '16078190337955927227031170',
      product_id: '16078190337955927227031170',
      title: 'Dehua Kiln-Change Ceramic Matcha & Whisk Set',
      pool_number: 5,
      fulfillment_type: 'mto_express',
      bundle_eligible: true,
      price_minor: 3600,
      grams: 620,
      track: '7day_express',
      batch: 'CNAS-2026-M502',
      poster: 'sv-copy/samples/mto-matcha-4000k.webp',
      specNote: '1320C Dehua kiln glaze · food-contact migration tested.'
    },
    {
      sku_id: '16077342851613744237041170',
      product_id: '16077342851613744237041170',
      title: 'Manual Coffee Grinder — 40 Grind Settings',
      pool_number: 5,
      fulfillment_type: 'mto_express',
      bundle_eligible: true,
      price_minor: 4200,
      grams: 480,
      track: '7day_express',
      batch: 'PONY-2026-M504',
      poster: 'sv-model/space/posters/mto-card-p504-4000k.webp',
      specNote: 'CNC 420 burr core · collar laser engraving <= 24 chars.'
    },
    {
      sku_id: 'SV-MTO-NICHE-01',
      product_id: 'SV-MTO-NICHE-01',
      title: 'Wall Niche Display Cabinet (Bespoke 72h)',
      pool_number: 5,
      fulfillment_type: 'mto_bespoke',
      bundle_eligible: false,
      price_minor: 0,
      grams: 0,
      track: 'bespoke',
      batch: 'ENG-2026-B01',
      poster: 'sv-copy/samples/sv-mto-wall-niche-card-1x1.webp',
      specNote: '$0.00 feasibility check · 72h / 3 business days engineer review.'
    }
  ];

  function bootMtoHost() {
    var host = document.querySelector('[data-sv-spatial-mode="mto"][data-sv-msp-lazy="declarative"]');
    if (!host) return;
    var root = host.closest('[data-sv-section="sv-page-mto-v2"]') || document;
    var loaded = null;
    var opening = false;
    var ambient = host.querySelector('[data-sv-model-space-ambient]');
    var tuned = new WeakSet();
    var specsObserver;
    var layer;

    // Keep the invitation rim visible without a perpetual shader animation.
    function settleInvite() {
      var space = global.SVModelSpaceSource?.getSpace();
      var renderer = space && (space.renderer || space.ambient);
      if (!renderer || tuned.has(renderer)) return;
      tuned.add(renderer);
      var setShader = renderer.setFabricationShaderState.bind(renderer);
      renderer.setFabricationShaderState = function (state) {
        return setShader(state && state.invitePulseAnim
          ? Object.assign({}, state, { invitePulseAnim: false }) : state);
      };
      if (renderer.getStats().invitePulse > 0) setShader({ invitePulse: 0.45, invitePulseAnim: false });
    }

    function updateNicheSpecs() {
      var specs = layer?.querySelector('[data-sv-mto-spec-panel]');
      if (!specs) return;
      var title = specs.querySelector('h3');
      var list = specs.querySelector('.sv-mto-spec-dl');
      if (!list || !title || !title.textContent.includes('Wall Niche')) return;
      if (list.querySelector('[data-sv-mto-niche-scale]')) return;
      var note = document.createElement('div');
      note.setAttribute('data-sv-mto-niche-scale', '');
      var term = document.createElement('dt');
      term.textContent = 'Scale reference';
      var definition = document.createElement('dd');
      definition.textContent = wallNicheScale;
      note.append(term, definition);
      list.querySelector('[data-sv-mto-dims-dd]')?.parentElement.after(note);
    }

    if (ambient) new MutationObserver(function () {
      if (ambient.dataset.svAmbientState === 'live') settleInvite();
      else if (ambient.dataset.svAmbientState === 'fallback') render25dMtoWorkbench();
    }).observe(ambient, { attributes: true, attributeFilter: ['data-sv-ambient-state'] });
    global.addEventListener('sv:model-space:ascended', function () {
      settleInvite();
      layer = global.SVModelSpaceSource?.getSpace().layer;
      if (!layer) return;
      specsObserver?.disconnect();
      specsObserver = new MutationObserver(updateNicheSpecs);
      specsObserver.observe(layer, { childList: true, subtree: true });
      updateNicheSpecs();
    });
    global.addEventListener('sv:model-space:retreated', function () {
      specsObserver?.disconnect();
      layer = null;
    });

    function load() {
      if (global.SVModelSpaceSource) return Promise.resolve(global.SVModelSpaceSource);
      if (loaded) return loaded;
      var ms = Math.max(100, (Number(host.dataset.svMspTimeoutMs) || 3000) - 150);
      loaded = new Promise(function (resolve, reject) {
        var timer = setTimeout(function () { fail(); }, ms);
        var script = document.createElement('script');
        script.defer = true;
        script.src = cdnAsset(host.dataset.svMspEngine || 'sv-model/space/sv-model-space-source-v1.js');
        function fail() {
          clearTimeout(timer);
          script.remove();
          loaded = null;
          reject(new Error('ENGINE_LOAD_FAILED'));
        }
        script.onload = function () {
          clearTimeout(timer);
          if (global.SVModelSpaceSource) resolve(global.SVModelSpaceSource);
          else fail();
        };
        script.onerror = fail;
        document.head.appendChild(script);
      });
      return loaded;
    }

    function fallback() {
      try { localStorage.setItem('sv_view_pref_v2', '2d-minimal'); } catch (_) {}
      if (global.SVEcoStore && typeof global.SVEcoStore.setViewMode === 'function') global.SVEcoStore.setViewMode('2d');
      else document.documentElement.setAttribute('data-sv-view-mode', '2d');
      var wb = root.querySelector('[data-sv-fallback-only]');
      render25dMtoWorkbench();
      if (wb) { wb.tabIndex = -1; wb.focus(); }
    }

    host.addEventListener('click', function (event) {
      var trigger = event.target.closest('[data-sv-model-space-trigger]');
      if (!trigger) return;
      event.preventDefault();
      if (opening) return;
      opening = true;
      try { localStorage.setItem('sv_view_pref_v2', '3d-spatial'); } catch (_) {}
      load().then(function (source) {
        if (host.isConnected) {
          return source.ascend(host, {
            trigger: trigger,
            profileUrlOverride: host.dataset.svMspProfile || ''
          });
        }
      }).catch(fallback).finally(function () { opening = false; });
    });

    /* Upgraded Non-Flat 2.5D Stereoscopic 1+4 Workbench (Zero cold-start 3D engine dependency) */
    var mtoUi = {
      selectedSku: SPECIMENS[0].sku_id,
      track: '7day_express',
      finish: 'ceramic',
      engraving: '',
      cadFile: '',
      notes: '',
      receipt: '',
      flipped: Object.create(null),
      undoSnapshot: null,
      undoTimer: 0
    };

    function readDraftFromStore() {
      var s = global.SVEcoStore;
      if (!s || typeof s.getState !== 'function') return;
      var st = s.getState();
      var d = st && st.mto_draft;
      if (d) {
        if (d.finish) mtoUi.finish = String(d.finish).slice(0, 32);
        if (d.engraving_text !== undefined) mtoUi.engraving = String(d.engraving_text).slice(0, 24);
        if (d.sku_id) mtoUi.selectedSku = String(d.sku_id);
      }
    }

    function syncZ1Bar() {
      var s = global.SVEcoStore;
      if (!s || typeof s.getBoxSummary !== 'function') return;
      var sum = s.getBoxSummary();
      Array.prototype.forEach.call(root.querySelectorAll('[data-sv-box-count]'), function (el) { el.textContent = sum.count + '/6'; });
      Array.prototype.forEach.call(root.querySelectorAll('[data-sv-box-total]'), function (el) { el.textContent = sum.formatted_total; });
    }

    function syncMtoViewChips() {
      var pref = '';
      try { pref = localStorage.getItem('sv_view_pref_v2') || ''; } catch (_) {}
      var s = global.SVEcoStore;
      var vm = document.documentElement.getAttribute('data-sv-view-mode') || (s && s.getState && s.getState().view_mode);
      var is2d = vm === '2d' || (vm !== '3d' && pref === '2d-minimal');
      Array.prototype.forEach.call(root.querySelectorAll('[data-sv-mto-view-bar] [data-sv-view-switch]'), function (btn) {
        var want3d = btn.getAttribute('data-sv-view-switch') === '3d';
        var active = want3d === !is2d;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    function render25dMtoWorkbench() {
      var wbHost = root.querySelector('[data-sv-mto-25d-workbench]');
      if (!wbHost) return;
      var s = global.SVEcoStore;
      var market = (s && s.getState && s.getState().market) || 'en-us';
      var activeSpec = SPECIMENS.filter(function (x) { return x.sku_id === mtoUi.selectedSku; })[0] || SPECIMENS[0];
      var telemetry = [mtoUi.engraving.trim(), mtoUi.finish].filter(Boolean).join(' · ');

      var cardsHtml = SPECIMENS.map(function (sp, idx) {
        var isSel = sp.sku_id === activeSpec.sku_id;
        var flipped = !!mtoUi.flipped[sp.sku_id];
        var priceStr = sp.price_minor > 0 && s ? s.formatMoney(sp.price_minor, market) : '$0.00 Deposit';
        return '<article class="sv-wb25-slot ' + (isSel ? 'sv-wb25-slot--filled' : '') + '" data-sv-mto-card="' + escHtml(sp.sku_id) + '" data-flipped="' + (flipped ? 'true' : 'false') + '">'
          + '<div class="sv-wb25-slot-inner">'
          + '  <div class="sv-wb25-face sv-wb25-face--front">'
          + '    <div class="sv-wb25-slot-top"><span>SPECIMEN 0' + (idx + 1) + '</span><strong>' + escHtml(priceStr) + '</strong></div>'
          + '    <div class="sv-wb25-slot-media">'
          + '      <img src="' + escHtml(cdnAsset(sp.poster)) + '" alt="' + escHtml(sp.title) + '" width="56" height="56" decoding="async">'
          + '      <div style="min-width:0;">'
          + '        <h3 class="sv-wb25-slot-title">' + escHtml(sp.title) + '</h3>'
          + (isSel && telemetry ? '<span class="sv-wb25-slot-telemetry">' + escHtml(telemetry) + '</span>' : '')
          + '      </div>'
          + '    </div>'
          + '    <div class="sv-wb25-slot-actions">'
          + '      <button type="button" class="sv-wb25-btn" data-sv-mto-pick="' + escHtml(sp.sku_id) + '">' + (isSel ? 'Selected' : 'Select') + '</button>'
          + '      <button type="button" class="sv-wb25-btn" data-sv-mto-flip="' + escHtml(sp.sku_id) + '">Flip 1:1</button>'
          + '    </div>'
          + '  </div>'
          + '  <div class="sv-wb25-face sv-wb25-face--back">'
          + '    <div class="sv-wb25-slot-top"><span>' + escHtml(sp.batch) + '</span><span>1:1 SPEC BACK</span></div>'
          + '    <p style="margin:0;font-size:12px;line-height:1.45;">' + escHtml(sp.specNote) + '</p>'
          + '    <div class="sv-wb25-slot-actions"><button type="button" class="sv-wb25-btn" data-sv-mto-flip="' + escHtml(sp.sku_id) + '">Front View</button></div>'
          + '  </div>'
          + '</div>'
          + '</article>';
      }).join('');

      var isBespoke = activeSpec.track === 'bespoke' || mtoUi.track === 'bespoke';
      wbHost.innerHTML = ''
        + '<div class="sv-wb25-mto-grid">'
        + '  <div class="sv-wb25-mto-cards">' + cardsHtml + '</div>'
        + '  <div class="sv-wb25-mto-panel">'
        + '    <div class="sv-mto-seg" role="tablist" aria-label="MTO Production Track">'
        + '      <button type="button" class="sv-mto-seg-btn" data-sv-mto-track="7day_express" data-active="' + (!isBespoke) + '">Track A · 7-Day Express</button>'
        + '      <button type="button" class="sv-mto-seg-btn" data-sv-mto-track="bespoke" data-active="' + (isBespoke) + '">Track B · $0 Bespoke CAD</button>'
        + '    </div>'
        + '    <label class="sv-mto-field-inline"><span class="sv-mto-field-lbl">Surface Finish</span>'
        + '      <select class="sv-mto-select" data-sv-mto-finish>'
        + '        <option value="ceramic"' + (mtoUi.finish === 'ceramic' ? ' selected' : '') + '>ceramic</option>'
        + '        <option value="brushed-steel"' + (mtoUi.finish === 'brushed-steel' ? ' selected' : '') + '>brushed-steel</option>'
        + '        <option value="matte-stone"' + (mtoUi.finish === 'matte-stone' ? ' selected' : '') + '>matte-stone</option>'
        + '      </select></label>'
        + '    <label class="sv-mto-field-inline"><span class="sv-mto-field-lbl">Laser Engraving (<= 24)</span>'
        + '      <input type="text" maxlength="24" class="sv-mto-input" data-sv-mto-engraving value="' + escHtml(mtoUi.engraving) + '" placeholder="e.g. P3 STUDIO"></label>'
        + (isBespoke
          ? ('<img class="sv-mto-wall-niche-preview" src="' + escHtml(cdnAsset(wallNicheHero)) + '" alt="Wall Niche Display Cabinet" width="2000" height="1500" loading="lazy" decoding="async">'
            + '<p class="sv-mto-wall-niche-scale">' + escHtml(wallNicheScale) + '</p>'
            + '<label class="sv-mto-field-inline"><span class="sv-mto-field-lbl">CAD / STEP / STL File</span>'
            + '<input type="file" accept=".stl,.step,.stp,.iges,.igs,.obj" class="sv-mto-input" data-sv-mto-cad-file></label>'
            + '<input type="text" class="sv-mto-input" data-sv-mto-notes value="' + escHtml(mtoUi.notes) + '" placeholder="Dimensions / tolerance notes">'
            + '<button type="button" class="sv-btn sv-btn--solid" data-sv-mto-submit-bespoke>Submit $0.00 Feasibility Request</button>')
          : ('<button type="button" class="sv-btn sv-btn--solid" data-sv-mto-add-box>Add to Active Bundle Box</button>'))
        + (mtoUi.receipt ? '<div class="sv-mto-receipt" data-sv-mto-receipt>' + escHtml(mtoUi.receipt) + '</div>' : '')
        + '  </div>'
        + '</div>';
    }

    var wbHost = root.querySelector('[data-sv-mto-25d-workbench]');
    if (wbHost) {
      wbHost.addEventListener('click', function (ev) {
        var s = global.SVEcoStore;
        var pickBtn = ev.target.closest('[data-sv-mto-pick]');
        if (pickBtn) {
          mtoUi.selectedSku = pickBtn.getAttribute('data-sv-mto-pick');
          var sp = SPECIMENS.filter(function (x) { return x.sku_id === mtoUi.selectedSku; })[0];
          if (sp) mtoUi.track = sp.track;
          if (s && s.setMtoDraft) s.setMtoDraft({ track: mtoUi.track, sku_id: mtoUi.selectedSku, finish: mtoUi.finish, engraving_text: mtoUi.engraving });
          render25dMtoWorkbench();
          return;
        }
        var flipBtn = ev.target.closest('[data-sv-mto-flip]');
        if (flipBtn) {
          var fk = flipBtn.getAttribute('data-sv-mto-flip');
          mtoUi.flipped[fk] = !mtoUi.flipped[fk];
          render25dMtoWorkbench();
          return;
        }
        var trkBtn = ev.target.closest('[data-sv-mto-track]');
        if (trkBtn) {
          mtoUi.track = trkBtn.getAttribute('data-sv-mto-track') === 'bespoke' ? 'bespoke' : '7day_express';
          render25dMtoWorkbench();
          return;
        }
        if (ev.target.closest('[data-sv-mto-add-box]')) {
          var spec = SPECIMENS.filter(function (x) { return x.sku_id === mtoUi.selectedSku; })[0] || SPECIMENS[0];
          var engr = String(mtoUi.engraving || '').trim().slice(0, 24);
          var fin = String(mtoUi.finish || 'ceramic').trim().slice(0, 32);
          if (s && s.setMtoDraft) s.setMtoDraft({ track: '7day_express', sku_id: spec.sku_id, finish: fin, engraving_text: engr });
          if (s && s.addSlot) {
            s.addSlot({
              sku_id: spec.sku_id,
              product_id: spec.product_id,
              title: spec.title,
              pool_number: spec.pool_number,
              fulfillment_type: 'mto_express',
              bundle_eligible: true,
              price_minor: spec.price_minor,
              grams: spec.grams,
              lab_batch_id: spec.batch,
              image: cdnAsset(spec.poster),
              engraving_text: engr,
              finish: fin
            });
          }
          mtoUi.receipt = 'Synced ' + spec.title + (engr ? (' (' + engr + ' · ' + fin + ')') : (' (' + fin + ')')) + ' to Active Box.';
          mtoUi.undoSnapshot = spec.sku_id;
          var uBar = root.querySelector('[data-sv-mto-undo-bar]');
          var uMsg = root.querySelector('[data-sv-mto-undo-msg]');
          if (uMsg) uMsg.textContent = 'Added custom craft item · undo available for 3s';
          if (uBar) uBar.hidden = false;
          if (mtoUi.undoTimer) clearTimeout(mtoUi.undoTimer);
          mtoUi.undoTimer = setTimeout(function () { if (uBar) uBar.hidden = true; mtoUi.undoSnapshot = null; }, 3000);
          syncZ1Bar();
          render25dMtoWorkbench();
          return;
        }
        if (ev.target.closest('[data-sv-mto-submit-bespoke]')) {
          var cadInput = wbHost.querySelector('[data-sv-mto-cad-file]');
          var fname = (cadInput && cadInput.files && cadInput.files[0] && cadInput.files[0].name) || mtoUi.cadFile || 'dimension-spec.step';
          if (s && s.setMtoDraft) s.setMtoDraft({ track: 'bespoke', sku_id: mtoUi.selectedSku, finish: mtoUi.finish, engraving_text: mtoUi.engraving.slice(0, 24) });
          mtoUi.receipt = 'Logged $0.00 Track B Feasibility Request (' + fname + ' · ' + mtoUi.finish + ') · Engineer review within 72h / 3 business days.';
          render25dMtoWorkbench();
        }
      });

      wbHost.addEventListener('input', function (ev) {
        var s = global.SVEcoStore;
        if (ev.target.matches('[data-sv-mto-engraving]')) {
          mtoUi.engraving = String(ev.target.value || '').slice(0, 24);
          if (s && s.setMtoDraft) s.setMtoDraft({ track: mtoUi.track, sku_id: mtoUi.selectedSku, finish: mtoUi.finish, engraving_text: mtoUi.engraving });
        } else if (ev.target.matches('[data-sv-mto-notes]')) {
          mtoUi.notes = String(ev.target.value || '');
        }
      });

      wbHost.addEventListener('change', function (ev) {
        var s = global.SVEcoStore;
        if (ev.target.matches('[data-sv-mto-finish]')) {
          mtoUi.finish = String(ev.target.value || 'ceramic').slice(0, 32);
          if (s && s.setMtoDraft) s.setMtoDraft({ track: mtoUi.track, sku_id: mtoUi.selectedSku, finish: mtoUi.finish, engraving_text: mtoUi.engraving });
          render25dMtoWorkbench();
        } else if (ev.target.matches('[data-sv-mto-cad-file]') && ev.target.files && ev.target.files[0]) {
          mtoUi.cadFile = ev.target.files[0].name;
        }
      });
    }

    var mtoUndoBtn = root.querySelector('[data-sv-mto-undo-btn]');
    if (mtoUndoBtn) {
      mtoUndoBtn.addEventListener('click', function () {
        var s = global.SVEcoStore;
        if (!mtoUi.undoSnapshot || !s || !s.removeSlot) return;
        s.removeSlot(mtoUi.undoSnapshot);
        mtoUi.undoSnapshot = null;
        if (mtoUi.undoTimer) clearTimeout(mtoUi.undoTimer);
        var uBar = root.querySelector('[data-sv-mto-undo-bar]');
        if (uBar) uBar.hidden = true;
        mtoUi.receipt = 'Removed last MTO item from Active Box.';
        syncZ1Bar();
        render25dMtoWorkbench();
      });
    }

    Array.prototype.forEach.call(root.querySelectorAll('[data-sv-mto-view-bar] [data-sv-view-switch]'), function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-sv-view-switch') === '3d' ? '3d' : '2d';
        try { localStorage.setItem('sv_view_pref_v2', mode === '3d' ? '3d-spatial' : '2d-minimal'); } catch (_) {}
        var s = global.SVEcoStore;
        if (s && s.setViewMode) s.setViewMode(mode);
        syncMtoViewChips();
        if (mode === '3d') {
          var trg = host.querySelector('[data-sv-model-space-trigger]');
          if (trg) trg.click();
        } else {
          if (global.SVModelSpaceSource && typeof global.SVModelSpaceSource.switchTo2D === 'function' && global.SVModelSpaceSource.getSpace().layer) {
            global.SVModelSpaceSource.switchTo2D('USER_2D');
          }
          render25dMtoWorkbench();
          fallback();
        }
      });
    });

    readDraftFromStore();
    if (document.documentElement.dataset.svViewMode === '2d') render25dMtoWorkbench();
    syncMtoViewChips();
    syncZ1Bar();
    global.addEventListener('sv:eco:change', function () {
      syncZ1Bar();
      syncMtoViewChips();
    });
  }

  if (document.readyState !== 'loading') bootMtoHost();
  else document.addEventListener('DOMContentLoaded', bootMtoHost);
})(window);
