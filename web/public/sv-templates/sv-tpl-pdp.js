/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 2 Slice 2: PDP 4A v2 Controller (POOL-02)
 * Zero edits to 18 frozen Stage 1 bedrock files.
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  var HS_PROFILES = {
    vessel: {
      HS_01: {
        label: '01 · Rim & Finish',
        detail: '01 · Rim & Finish — Precision-beveled contact edge inspected for smooth daily pour and lip comfort.'
      },
      HS_02: {
        label: '02 · Core Material',
        detail: '02 · Core Material — Dense food-contact body engineered for thermal stability across daily table rituals.'
      },
      HS_03: {
        label: '03 · Engraving Zone',
        detail: '03 · Engraving Zone — Dedicated laser-mark safety window calibrated to preserve structural wall integrity.'
      },
      HS_04: {
        label: '04 · CNAS Lot Seal',
        detail: '04 · CNAS Lot Seal — Batch-linked heavy-metal release record verified prior to hub consolidation.'
      }
    },
    pantry: {
      HS_01: {
        label: '01 · Aroma & Seal',
        detail: '01 · Aroma & Seal — Nitrogen-flushed barrier seam locking volatile aromatics during ocean and air transit.'
      },
      HS_02: {
        label: '02 · Origin Grade',
        detail: '02 · Origin Grade — Single-harvest lot screened for moisture equilibrium and clean cup clarity.'
      },
      HS_03: {
        label: '03 · Pouch Label',
        detail: '03 · Pouch Label — Clear origin, brew ratio, and storage cadence printed on matte archival stock.'
      },
      HS_04: {
        label: '04 · CNAS Lot Seal',
        detail: '04 · CNAS Lot Seal — Independent pesticide and microbiology release certificate tied to this lot.'
      }
    }
  };

  function resolveHotspotProfile(root) {
    var mk = ((global.location && global.location.pathname) || '').toLowerCase();
    if (mk.indexOf('/en-ca/') !== -1) return HS_PROFILES.vessel;
    var ctx = ((root && root.getAttribute('data-sv-palette-ctx')) || '').toLowerCase();
    var titleEl = root && root.querySelector('[data-sv-pdp-title]');
    var titleText = ((titleEl && titleEl.textContent) || '').toLowerCase();
    var isPantry = ctx === 'coffee-ritual' || ctx === 'clean-pantry' ||
      (/\b(tea|matcha|beans|roast|cocoa|oat|snack|chocolate)\b/.test(titleText) && !/\b(tumbler|mug|cup|vessel|grinder|spoon|board)\b/.test(titleText));
    return isPantry ? HS_PROFILES.pantry : HS_PROFILES.vessel;
  }

  function resolveBundleEligible(root) {
    try {
      var params = new URLSearchParams(global.location.search || '');
      if (params.has('bundle_eligible')) {
        return params.get('bundle_eligible') !== 'false' && params.get('bundle_eligible') !== '0';
      }
    } catch (e) {}
    return root.getAttribute('data-sv-bundle-eligible') !== 'false';
  }

  function cdnAsset(p) {
    return (typeof global.__svResolveCdnAsset === 'function') ? global.__svResolveCdnAsset(p) : p;
  }

  function upgradePdp4kMedia(root, rt) {
    if (root.hasAttribute('data-sv-wall-niche') || !rt || typeof rt.apply4kResponsiveImage !== 'function') return;
    var fb = cdnAsset('sv-copy/samples/scene-coffee-4000k.webp');
    var mainImg = root.querySelector('[data-sv-pdp-main-img]');
    var mSrc = mainImg && mainImg.getAttribute('src') || fb;
    if (mainImg) {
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
      var fallback = rawSrc === mSrc ? fb : '';
      rt.apply4kResponsiveImage(tImg, rawSrc, { role: 'rail-thumb', fallbackSrc: fallback });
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
      var hsProfile = resolveHotspotProfile(root);
      Array.prototype.forEach.call(root.querySelectorAll('[data-sv-pdp-hs]'), function (hsBtn) {
        var code = hsBtn.getAttribute('data-sv-pdp-hs');
        var item = hsProfile[code];
        if (item) {
          hsBtn.textContent = item.label;
          hsBtn.setAttribute('aria-pressed', slice.activeHotspot === code ? 'true' : 'false');
        }
      });
      var readout = root.querySelector('[data-sv-pdp-hs-readout]');
      var activeInfo = hsProfile[slice.activeHotspot] || hsProfile.HS_01;
      if (readout && activeInfo) readout.textContent = activeInfo.detail;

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
        var thumbs = root.querySelectorAll('[data-sv-pdp-thumb]');
        var imageRequest = 0;
        Array.prototype.forEach.call(thumbs, function (btn) {
          btn.addEventListener('click', function () {
            var src = btn.getAttribute('data-sv-pdp-thumb');
            if (!mainImg || !src || btn.classList.contains('is-active')) return;
            var request = ++imageRequest;
            Array.prototype.forEach.call(thumbs, function (b) {
              b.classList.toggle('is-active', b === btn);
            });
            // Let the selected state paint before fetching and decoding a larger image.
            global.requestAnimationFrame(function () {
              global.setTimeout(function () {
                if (request !== imageRequest || !mainImg.isConnected) return;
                var image = new Image(Number(mainImg.getAttribute('width')), Number(mainImg.getAttribute('height')));
                image.alt = btn.querySelector('img').alt || mainImg.alt;
                image.className = mainImg.className;
                image.classList.remove('is-sv-skel');
                image.setAttribute('data-sv-pdp-main-img', '');
                image.onload = function () {
                  function commit() {
                    if (request !== imageRequest || !mainImg.isConnected) return;
                    mainImg.replaceWith(image);
                    mainImg = image;
                  }
                  if (image.decode) image.decode().then(commit, function () {});
                  else commit();
                };
                if (rt && typeof rt.apply4kResponsiveImage === 'function') {
                  rt.apply4kResponsiveImage(image, src, { role: 'pdp-macro', eager: true, fallbackSrc: cdnAsset('sv-copy/samples/scene-coffee-4000k.webp') });
                } else image.src = src;
              }, 0);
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
