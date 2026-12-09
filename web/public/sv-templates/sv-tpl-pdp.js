/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 2 Slice 2: PDP 4A v2 Controller (POOL-02)
 * Zero edits to 18 frozen Stage 1 bedrock files.
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  var HS_NOTES = {
    HS_01: 'HS_01 · Brushed 304 stainless rim, laser-calibrated 0.2mm tolerance.',
    HS_02: 'HS_02 · Matte oat stoneware-feel exterior coating, fingerprint-resistant.',
    HS_03: 'HS_03 · Double-wall vacuum thermal core keeps pour-over warm for 4h.',
    HS_04: 'HS_04 · Silicone acoustic base pad for silent tabletop placement.'
  };

  function resolveBundleEligible(root) {
    try {
      var params = new URLSearchParams(global.location.search || '');
      if (params.has('bundle_eligible')) {
        return params.get('bundle_eligible') !== 'false' && params.get('bundle_eligible') !== '0';
      }
    } catch (e) {}
    return root.getAttribute('data-sv-bundle-eligible') !== 'false';
  }

  function upgradePdp4kMedia(root, rt) {
    if (!rt || typeof rt.apply4kResponsiveImage !== 'function') return;
    var fb = '/public/sv-copy/samples/scene-coffee-4000k.webp';
    var mainImg = root.querySelector('[data-sv-pdp-main-img]');
    if (mainImg) {
      var mSrc = mainImg.getAttribute('src') || fb;
      rt.apply4kResponsiveImage(mainImg, mSrc, { role: 'pdp-macro', isLcp: true, fallbackSrc: fb });
    }
    var origImg = root.querySelector('[data-sv-pdp-orig-img]');
    if (origImg) {
      rt.apply4kResponsiveImage(origImg, mSrc, { role: 'pdp-macro', eager: true, fallbackSrc: fb });
    }
    var labelImg = root.querySelector('[data-sv-pdp-label-img]');
    if (labelImg) {
      rt.apply4kResponsiveImage(labelImg, mSrc, { role: 'pdp-macro', eager: true, fallbackSrc: fb });
    }
    var mpImg = root.querySelector('[data-sv-pdp-panel="mp3d"] img.sv-real-photo');
    if (mpImg) {
      rt.apply4kResponsiveImage(mpImg, mpImg.getAttribute('src') || fb, { role: 'pdp-macro', eager: true, fallbackSrc: fb });
    }
    Array.prototype.forEach.call(root.querySelectorAll('[data-sv-pdp-thumb] img'), function (tImg) {
      var btn = tImg.closest ? tImg.closest('[data-sv-pdp-thumb]') : null;
      var rawSrc = tImg.getAttribute('src') || (btn && btn.getAttribute('data-sv-pdp-thumb')) || fb;
      rt.apply4kResponsiveImage(tImg, rawSrc, { role: 'rail-thumb', fallbackSrc: fb });
    });
  }

  function bootPdpTemplate() {
    var root = document.querySelector('[data-sv-template="pdp-v2"]');
    if (!root) return;
    var d = global.SVDriver;
    var s = global.SVEcoStore;
    var rt = global.SVTemplateRuntime;
    if (!d || !s) return;

    document.documentElement.setAttribute('data-sv-r-level', 'Lv.2_RESTRAINED');
    if (rt) rt.initDesktopWaveAndCopySettle(root);

    if (global.innerWidth <= 959) {
      var seoFold = root.querySelector('.sv-seo-fold');
      if (seoFold) seoFold.removeAttribute('open');
    }

    var eligible = resolveBundleEligible(root);
    root.setAttribute('data-sv-bundle-eligible', eligible ? 'true' : 'false');

    s.registerSlice('pdpView', {
      view: 'gallery',
      bundleEligible: eligible,
      activeHotspot: 'HS_01'
    }, function (prev, action) {
      if (action.type === 'SET_VIEW') return Object.assign({}, prev, { view: action.view });
      if (action.type === 'SET_HS') return Object.assign({}, prev, { activeHotspot: action.hs });
      return prev;
    });

    function applyBundleGate() {
      var slice = s.getSlice('pdpView') || { bundleEligible: eligible };
      var gateEl = root.querySelector('[data-sv-pdp-bundle-gate]');
      var feedEl = root.querySelector('[data-sv-pdp-scene-feed]');
      if (gateEl) gateEl.hidden = !slice.bundleEligible;
      if (feedEl) feedEl.hidden = !slice.bundleEligible;
    }

    var hasCompare = false;
    try {
      var initQsp = new URLSearchParams(global.location.search || '');
      hasCompare = initQsp.get('has_compare') === 'true';
    } catch (e) {}

    function render() {
      var slice = s.getSlice('pdpView') || { view: 'gallery', bundleEligible: eligible, activeHotspot: 'HS_01' };
      var compareActive = slice.view === 'gallery' && hasCompare;
      Array.prototype.forEach.call(root.querySelectorAll('[data-sv-pdp-view]'), function (btn) {
        var on = !compareActive && btn.getAttribute('data-sv-pdp-view') === slice.view;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      var cmpBtn = root.querySelector('[data-sv-pdp-compare-toggle]');
      if (cmpBtn) {
        cmpBtn.classList.toggle('is-active', compareActive);
        cmpBtn.setAttribute('aria-selected', compareActive ? 'true' : 'false');
        cmpBtn.setAttribute('aria-pressed', compareActive ? 'true' : 'false');
      }
      Array.prototype.forEach.call(root.querySelectorAll('[data-sv-pdp-panel]'), function (panel) {
        panel.hidden = panel.getAttribute('data-sv-pdp-panel') !== slice.view;
      });
      var readout = root.querySelector('[data-sv-pdp-hs-readout]');
      if (readout) readout.textContent = HS_NOTES[slice.activeHotspot] || HS_NOTES.HS_01;

      var priceEl = root.querySelector('[data-sv-pdp-price]');
      if (priceEl) priceEl.textContent = s.formatMoney(2800, s.getState().market);
      applyBundleGate();
    }

    d.registerTemplate('pdp-v2', {
      mount: function () {
        upgradePdp4kMedia(root, rt);
        var seqEl = root.querySelector('[data-sv-pdp-seq-gallery]');
        var cmpWrap = root.querySelector('[data-sv-pdp-compare-wrap]');
        var mediaTabs = root.querySelector('.sv-pdp-media-tabs');
        var cmpToggle = root.querySelector('[data-sv-pdp-compare-toggle]');
        if (!cmpToggle && mediaTabs) {
          cmpToggle = document.createElement('button');
          cmpToggle.type = 'button';
          cmpToggle.className = 'sv-pdp-tab';
          cmpToggle.setAttribute('role', 'tab');
          cmpToggle.setAttribute('data-sv-pdp-compare-toggle', 'true');
          cmpToggle.textContent = 'Original vs. English Label';
          mediaTabs.appendChild(cmpToggle);
        }
        function syncCompareVisibility() {
          if (seqEl) seqEl.hidden = hasCompare;
          if (cmpWrap) cmpWrap.hidden = !hasCompare;
          render();
          if (global.SVFxTactileSystemV3 && typeof global.SVFxTactileSystemV3.rebindRails === 'function') {
            global.SVFxTactileSystemV3.rebindRails();
          }
        }
        Array.prototype.forEach.call(root.querySelectorAll('[data-sv-pdp-view]'), function (btn) {
          btn.addEventListener('click', function () {
            hasCompare = false;
            s.dispatchSlice('pdpView', { type: 'SET_VIEW', view: btn.getAttribute('data-sv-pdp-view') });
            syncCompareVisibility();
          });
        });
        syncCompareVisibility();
        if (cmpToggle) {
          cmpToggle.addEventListener('click', function () {
            hasCompare = !hasCompare;
            s.dispatchSlice('pdpView', { type: 'SET_VIEW', view: 'gallery' });
            syncCompareVisibility();
          });
        }

        var mainImg = root.querySelector('[data-sv-pdp-main-img]');
        Array.prototype.forEach.call(root.querySelectorAll('[data-sv-pdp-thumb]'), function (btn) {
          btn.addEventListener('click', function () {
            var src = btn.getAttribute('data-sv-pdp-thumb');
            if (mainImg && src) {
              if (rt && typeof rt.apply4kResponsiveImage === 'function') {
                rt.apply4kResponsiveImage(mainImg, src, { role: 'pdp-macro', isLcp: true, fallbackSrc: '/public/sv-copy/samples/scene-coffee-4000k.webp' });
              } else {
                mainImg.src = src;
              }
            }
            Array.prototype.forEach.call(root.querySelectorAll('[data-sv-pdp-thumb]'), function (b) {
              b.classList.toggle('is-active', b === btn);
            });
          });
        });

        var slider = root.querySelector('[data-sv-pdp-slider]');
        var after = root.querySelector('[data-sv-pdp-after]');
        if (slider && after) {
          slider.addEventListener('input', function () {
            var pct = Math.max(0, Math.min(100, Number(slider.value) || 50));
            after.style.clipPath = 'inset(0 0 0 ' + pct + '%)';
          });
        }

        Array.prototype.forEach.call(root.querySelectorAll('[data-sv-pdp-hs]'), function (hs) {
          hs.addEventListener('click', function () {
            s.dispatchSlice('pdpView', { type: 'SET_HS', hs: hs.getAttribute('data-sv-pdp-hs') });
            render();
          });
        });

        var dropBtn = root.querySelector('[data-sv-pdp-drop-box]');
        if (dropBtn) {
          dropBtn.addEventListener('click', function () {
            if (!eligible) return;
            s.addSlot({
              product_id: '16077903942110866329511170',
              sku_id: '16077903942110866329511170',
              title: 'Oil Painting Insulated Coffee Tumbler – 480ml',
              pool_number: 4,
              fulfillment_type: 'regular',
              bundle_eligible: true,
              freight_discount_eligible: true,
              price_minor: 2800
            });
            if (rt) rt.fetchShippingV2();
          });
        }

        render();
        if (rt) {
          var mk = s.getState().market || 'en-us';
          var country = mk === 'en-gb' ? 'GB' : (mk === 'en-ca' ? 'CA' : 'US');
          rt.fetchCatalogV2(mk);
          rt.fetchShippingV2();
          if (typeof rt.fetchProductShippingGuidance === 'function') {
            rt.fetchProductShippingGuidance(country, ['16077903942110866329511170']).then(function (res) {
              var g = res && res.ok && res.data && (res.data.items || res.data.products || res.data.guidance);
              var entry = Array.isArray(g) ? g[0] : (g && (g['16077903942110866329511170'] || g['SV-P4-TUMBLER']));
              var label = entry && (entry.fulfillmentLabel || entry.shippingClass || entry.fulfillment_type || entry.label);
              if (label && typeof rt.renderFulfillmentBadge === 'function') {
                var existing = root.querySelector('.sv-pdp-tag-row [data-sv-fulfillment-badge]');
                var nextBadge = rt.renderFulfillmentBadge(label);
                if (existing && existing.parentNode) existing.parentNode.replaceChild(nextBadge, existing);
              }
            });
          }
        }
      },
      onStoreUpdate: render
    });
  }

  if (document.readyState !== 'loading') bootPdpTemplate();
  else document.addEventListener('DOMContentLoaded', bootPdpTemplate);
})(window);
