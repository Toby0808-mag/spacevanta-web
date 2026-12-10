/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 2 Slice 2: MTO v2 Controller (POOL-08)
 * Zero edits to 18 frozen Stage 1 bedrock files.
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  var PARTS = {
    finish: {
      name: 'Solid Kiln-Dried Cedar & Matte Stoneware',
      copy: 'Food-contact safe oil finish, laser-engraved to 0.2mm tolerance, inspected by our Dongguan craft team.'
    },
    joinery: {
      name: 'Mortise Architectural Joinery (30–45d)',
      copy: 'Precision CNC + hand-fitted mortise joinery built to your exact room millimeter measurements.'
    }
  };

  function bootMtoTemplate() {
    var root = document.querySelector('[data-sv-template="mto-v2"]');
    if (!root) return;
    var d = global.SVDriver;
    var s = global.SVEcoStore;
    var rt = global.SVTemplateRuntime;
    if (!d || !s) return;

    document.documentElement.setAttribute('data-sv-r-level', 'Lv.5_PEAK');
    if (rt) {
      rt.initDesktopWaveAndCopySettle(root);
      rt.runPreflightBreaker();
    }

    if (global.innerWidth <= 959) {
      var seoFold = root.querySelector('.sv-seo-fold');
      if (seoFold) seoFold.removeAttribute('open');
    }

    var stageEl = root.querySelector('[data-sv-mto-stage]');
    var renderer = rt ? rt.createOnDemandRenderer(stageEl) : null;
    global.__svMtoRenderer = renderer;

    s.registerSlice('mtoView', {
      mode: 'express',
      category: 'niche_cabinet',
      tariffBlocked: false,
      lastQuote: null
    }, function (prev, action) {
      if (action.type === 'SET_MODE') return Object.assign({}, prev, { mode: action.mode });
      if (action.type === 'SET_CATEGORY') return Object.assign({}, prev, { category: action.category });
      if (action.type === 'SET_TARIFF') return Object.assign({}, prev, { tariffBlocked: !!action.blocked });
      if (action.type === 'SET_QUOTE') return Object.assign({}, prev, { lastQuote: action.quote });
      return prev;
    });

    /* Mount template-layer real photography poster into above-the-fold MTO stage (0 edits to frozen bedrock / sv-page-mto-v2.html) */
    var mtoFocalSrc = 'https://img.myshopline.com/image/store/1781249818214/img-mvz16ae6-c255ea73.png?w=2048&h=2048';
    var mtoFocalFb = (typeof global.__svResolveCdnAsset === 'function') ? global.__svResolveCdnAsset('sv-copy/samples/home-hero-4000k.webp') : 'sv-copy/samples/home-hero-4000k.webp';
    var mtoStudioStage = document.querySelector('[data-sv-spatial-studio] [data-sv-stage="3d-primary"]');
    if (mtoStudioStage && !mtoStudioStage.querySelector('.sv-mto-studio-poster')) {
      var poster = document.createElement('img');
      poster.className = 'sv-real-photo sv-mto-studio-poster';
      poster.alt = 'Manual Coffee Grinder Craft Workbench';
      if (rt && typeof rt.apply4kResponsiveImage === 'function') {
        rt.apply4kResponsiveImage(poster, mtoFocalSrc, { role: 'stage-focus', isLcp: true, fallbackSrc: mtoFocalFb });
      } else {
        poster.src = mtoFocalSrc;
        poster.setAttribute('data-sv-fallback-src', mtoFocalFb);
        poster.decoding = 'async';
      }
      mtoStudioStage.appendChild(poster);
    }
    Array.prototype.forEach.call(root.querySelectorAll('.sv-mto-stage img.sv-real-photo'), function (stageImg, idx) {
      var raw = stageImg.getAttribute('src') || mtoFocalSrc;
      var fb = stageImg.getAttribute('data-sv-fallback-src') || mtoFocalFb;
      if (rt && typeof rt.apply4kResponsiveImage === 'function') {
        rt.apply4kResponsiveImage(stageImg, raw, { role: idx === 0 ? 'stage-focus' : 'grid-card', isLcp: idx === 0, fallbackSrc: fb });
      }
    });

    function evaluateCompliance() {
      var st = s.getState();
      var slice = s.getSlice('mtoView') || { mode: 'express', category: 'niche_cabinet' };
      var isHighTariffMarket = st.market === 'en-us' || st.market === 'en-ca';
      var isHighTariffCat = slice.category === 'kitchen_joinery';
      var blocked = isHighTariffMarket && isHighTariffCat;
      var ukNiche = st.market === 'en-gb' && slice.category === 'niche_cabinet';

      var blockEl = root.querySelector('[data-sv-mto-tariff-block]');
      var ukEl = root.querySelector('[data-sv-mto-uk-highlight]');
      var quoteBtn = root.querySelector('[data-sv-mto-quote-btn]');

      if (blockEl) blockEl.hidden = !blocked;
      if (ukEl) ukEl.hidden = !ukNiche;
      if (quoteBtn) quoteBtn.disabled = blocked;
      root.setAttribute('data-sv-mto-tariff-blocked', blocked ? 'true' : 'false');
      root.setAttribute('data-sv-mto-uk-highlight', ukNiche ? 'true' : 'false');
      return { blocked: blocked, ukNiche: ukNiche };
    }

    function render() {
      var slice = s.getSlice('mtoView') || { mode: 'express', category: 'niche_cabinet' };
      Array.prototype.forEach.call(root.querySelectorAll('[data-sv-mto-mode]'), function (btn) {
        var on = btn.getAttribute('data-sv-mto-mode') === slice.mode;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      Array.prototype.forEach.call(root.querySelectorAll('[data-sv-mto-panel]'), function (panel) {
        panel.hidden = panel.getAttribute('data-sv-mto-panel') !== slice.mode;
      });
      evaluateCompliance();
    }

    d.registerTemplate('mto-v2', {
      mount: function () {
        Array.prototype.forEach.call(root.querySelectorAll('[data-sv-mto-mode]'), function (btn) {
          btn.addEventListener('click', function () {
            if (rt) rt.triggerTactile(btn, 'tap');
            s.dispatchSlice('mtoView', { type: 'SET_MODE', mode: btn.getAttribute('data-sv-mto-mode') });
            render();
          });
        });

        var infoWing = root.querySelector('[data-sv-mto-info-wing]');
        var partName = root.querySelector('[data-sv-mto-part-name]');
        var partCopy = root.querySelector('[data-sv-mto-part-copy]');
        Array.prototype.forEach.call(root.querySelectorAll('[data-sv-mto-part]'), function (hs) {
          hs.addEventListener('click', function () {
            if (rt) rt.triggerTactile(hs, 'tap');
            if (renderer) renderer.poke();
            var info = PARTS[hs.getAttribute('data-sv-mto-part')] || PARTS.finish;
            if (partName) partName.textContent = info.name;
            if (partCopy) partCopy.textContent = info.copy;
            if (infoWing) infoWing.hidden = false;
          });
        });
        var closeInfo = root.querySelector('[data-sv-mto-close-info]');
        if (closeInfo && infoWing) {
          closeInfo.addEventListener('click', function () { infoWing.hidden = true; });
        }

        var catSelect = root.querySelector('[data-sv-mto-category]');
        if (catSelect) {
          catSelect.addEventListener('change', function () {
            s.dispatchSlice('mtoView', { type: 'SET_CATEGORY', category: catSelect.value });
            render();
          });
        }

        var addExpress = root.querySelector('[data-sv-mto-add-express]');
        if (addExpress) {
          addExpress.addEventListener('click', function () {
            if (rt) rt.triggerTactile(addExpress, 'slot-drop');
            var engrInput = root.querySelector('[data-sv-mto-engraving]');
            s.addSlot({
              sku_id: '16077342851613744237041170',
              title: 'Manual Coffee Grinder — 40 Grind Settings (' + ((engrInput && engrInput.value) || 'Custom') + ')',
              pool_number: 5,
              fulfillment_type: 'mto_express',
              bundle_eligible: true,
              price_minor: 4200,
              image: 'https://img.myshopline.com/image/store/1781249818214/img-mvz16ae6-c255ea73.png?w=2048&h=2048'
            });
            if (rt) rt.fetchShippingV2();
          });
        }

        var quoteBtn = root.querySelector('[data-sv-mto-quote-btn]');
        var quoteOut = root.querySelector('[data-sv-mto-quote-result]');
        if (quoteBtn) {
          quoteBtn.addEventListener('click', function () {
            var comp = evaluateCompliance();
            if (comp.blocked) return;
            if (rt) rt.triggerTactile(quoteBtn, 'tap');
            var w = Number((root.querySelector('[data-sv-mto-w]') || {}).value || 80);
            var dp = Number((root.querySelector('[data-sv-mto-d]') || {}).value || 32);
            var slice = s.getSlice('mtoView') || { category: 'niche_cabinet' };
            if (rt) {
              rt.fetchMtoQuoteCheckV2({
                market: s.getState().market,
                category: slice.category,
                width_cm: w,
                depth_cm: dp,
                bundle_eligible: false,
                deposit_minor: 0
              }).then(function (res) {
                if (res && res.ok && res.data) {
                  s.dispatchSlice('mtoView', { type: 'SET_QUOTE', quote: res.data });
                  if (quoteOut) {
                    quoteOut.textContent = 'Pre-Auth #' + (res.data.quote_id || 'MTO-OK') + ' · $0 deposit · Engineer reply within 72h (standalone fulfillment).';
                  }
                }
              });
            }
          });
        }

        render();
        if (rt) {
          setTimeout(function () {
            rt.fetchCatalogV2(s.getState().market, '5');
            rt.fetchShippingV2();
            rt.fetchMtoManifestV2('mto-workbench-r3').then(function (m) {
              var pill = root.querySelector('[data-sv-mto-manifest-status]');
              if (pill && m && m.deferred) {
                pill.setAttribute('data-sv-mto-manifest-ready', 'true');
              }
            });
          }, 90);
        }
      },
      onStoreUpdate: render
    });
  }

  if (document.readyState !== 'loading') bootMtoTemplate();
  else document.addEventListener('DOMContentLoaded', bootMtoTemplate);
})(window);
