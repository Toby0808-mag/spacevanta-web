/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 2 Slice 1.5: Home Template Controller
 * Path: web/public/sv-templates/sv-tpl-home.js
 * Zero edits to frozen Stage 1 bedrock:
 *   - Uses SVDriver.registerTemplate('home-v2') & SVEcoStore.registerSlice('homeScene')
 *   - Uses SVTemplateRuntime.fetchShippingV2 (GET /v2/shipping/quote w/ 300ms debounce + 15s cache)
 *   - Uses human-friendly pool labels from copy-v2.json (zero forbidden POOL 1..5 strings)
 *   - Never mutates Track A data-sv-seo-shell="isolated" nodes
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  var POOL_LABELS = {
    1: 'Coffee & Tea',
    2: 'Quick Breakfasts',
    3: 'Clean Snacks',
    4: 'Bar & Tabletop',
    5: 'Custom Gifts (7-Day)'
  };

  var SCENES = {
    'morning-desk': {
      slug: 'morning-desk',
      title: 'Morning Pour-Over Desk',
      subtitle: 'Warm stoneware tumbler paired with daily roasted cacao nibs and desk-ready pantry staples.',
      accent: '4000K Natural Desk Light',
      items: [
        { sku_id: 'SV-P4-TUMBLER', title: 'Insulated Tabletop Tumbler', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 2800 },
        { sku_id: 'SV-P5-COASTER', title: 'Engraved Cedar Coaster Set', pool_number: 5, fulfillment_type: 'mto_express', bundle_eligible: true, price_minor: 2200 },
        { sku_id: 'SV-P1-CHOCO', title: 'Single-Origin Dark Cacao Bites', pool_number: 1, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 1600 }
      ]
    },
    'afternoon-matcha': {
      slug: 'afternoon-matcha',
      title: 'Afternoon Matcha & Pantry',
      subtitle: 'Balanced tea-time ritual uniting ceramic whisk bowls, tea tins, and light pantry pairings.',
      accent: 'Warm Linen Tea Tray',
      items: [
        { sku_id: 'SV-P4-BOWL', title: 'Matte Oat Ceramic Tea Bowl', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 3200 },
        { sku_id: 'SV-P5-TRAY', title: 'Custom Initials Serving Tray', pool_number: 5, fulfillment_type: 'mto_express', bundle_eligible: true, price_minor: 3600 },
        { sku_id: 'SV-P2-OOLONG', title: 'High-Mountain Oolong Loose Leaf', pool_number: 2, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 1900 }
      ]
    },
    'evening-tabletop': {
      slug: 'evening-tabletop',
      title: 'Evening Tabletop Ritual',
      subtitle: 'Calm candlelit vessels and zero-clutter dining pieces curated for US, UK, and Canada homes.',
      accent: 'Low-Glare Tabletop Living',
      items: [
        { sku_id: 'SV-P4-CARAFE', title: 'Borosilicate Warm Water Carafe', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 3400 },
        { sku_id: 'SV-P5-PLATE', title: 'Monogrammed Stoneware Side Plate', pool_number: 5, fulfillment_type: 'mto_express', bundle_eligible: true, price_minor: 2900 },
        { sku_id: 'SV-P3-SESAME', title: 'Stone-Ground Black Sesame Paste', pool_number: 3, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 1800 }
      ]
    }
  };

  function syncSeoOverrides() {
    var seoEl = document.querySelector('[data-sv-seo-head]');
    if (!seoEl) return;
    var tOv = (seoEl.getAttribute('data-sv-seo-title-override') || '').trim();
    var dOv = (seoEl.getAttribute('data-sv-seo-desc-override') || '').trim();
    if (tOv) document.title = tOv;
    if (dOv) {
      var meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', dOv);
    }
  }

  function renderFulfillmentPill(ft) {
    var span = document.createElement('span');
    if (ft === 'mto_express') {
      span.className = 'sv-fulfillment-tag sv-fulfillment-tag--mto-express';
      span.setAttribute('data-sv-fulfillment-badge', 'mto_express');
      span.textContent = 'MTO · 7-Day';
    } else {
      span.className = 'sv-fulfillment-tag sv-fulfillment-tag--regular';
      span.setAttribute('data-sv-fulfillment-badge', 'regular');
      span.textContent = 'Regular';
    }
    return span;
  }

  function bootHomeTemplate() {
    var homeRoot = document.querySelector('[data-sv-template="home-v2"]');
    if (homeRoot) document.documentElement.setAttribute('data-sv-r-level', 'Lv.4_STEADY_WAVE');
    var d = global.SVDriver || (global.SpaceVanta && global.SpaceVanta.driver);
    var s = global.SVEcoStore || (global.SpaceVanta && global.SpaceVanta.ecoStore);
    var rt = global.SVTemplateRuntime;
    if (!d || !s) return;

    s.registerSlice('homeScene', { activeSlug: 'morning-desk', handoffUrl: '/pages/bundles' }, function (prev, action) {
      if (action && action.type === 'SELECT_SCENE' && SCENES[action.slug]) {
        return Object.assign({}, prev, { activeSlug: action.slug });
      }
      if (action && action.type === 'SET_HANDOFF') {
        return Object.assign({}, prev, { handoffUrl: String(action.url || '/pages/bundles') });
      }
      return prev;
    });

    d.registerTemplate('home-v2', {
      mount: function (ctx) {
        syncSeoOverrides();
        var root = ctx.rootEl;
        if (rt) {
          rt.runPreflightBreaker();
          rt.initDesktopWaveAndCopySettle(root);
        }

        var tabs = root.querySelectorAll('[data-sv-home-scene-tab]');
        var titleEl = root.querySelector('[data-sv-home-scene-title]');
        var subEl = root.querySelector('[data-sv-home-scene-subtitle]');
        var accentEl = root.querySelector('[data-sv-home-scene-accent]');
        var listEl = root.querySelector('[data-sv-home-scene-list]');
        var handoffBtn = root.querySelector('[data-sv-home-scene-handoff]');
        var caNotice = root.querySelector('[data-sv-home-ca-notice]');

        function renderActiveScene() {
          var sl = s.getSlice('homeScene') || { activeSlug: 'morning-desk' };
          var scene = SCENES[sl.activeSlug] || SCENES['morning-desk'];
          var st = s.getState();
          var isCa = st.market === 'en-ca' && st.ca_month1_gate;

          Array.prototype.forEach.call(tabs, function (btn) {
            var active = btn.getAttribute('data-sv-home-scene-tab') === scene.slug;
            btn.setAttribute('aria-selected', active ? 'true' : 'false');
          });

          if (titleEl) titleEl.textContent = scene.title;
          if (subEl) subEl.textContent = scene.subtitle;
          if (accentEl) accentEl.textContent = scene.accent;
          if (caNotice) caNotice.hidden = !isCa;

          var eligibleItems = scene.items.filter(function (it) {
            return s.isPoolAllowed(it.pool_number, st.market);
          });

          if (listEl) {
            var rows = eligibleItems.map(function (it) {
              var li = document.createElement('li');
              li.className = 'sv-scene-sku-row';
              var name = document.createElement('span');
              name.textContent = it.title + ' · ' + (POOL_LABELS[it.pool_number] || 'Curated');
              li.appendChild(name);
              li.appendChild(renderFulfillmentPill(it.fulfillment_type));
              return li;
            });
            listEl.replaceChildren.apply(listEl, rows);
          }

          var skus = eligibleItems.map(function (it) { return it.sku_id; });
          var qs = '?scene=' + encodeURIComponent(scene.slug) + '&preset=' + encodeURIComponent(skus.join(',')) + '&from=home';
          var href = '/pages/bundles' + qs;
          if (handoffBtn) handoffBtn.setAttribute('href', href);
          return { scene: scene, items: eligibleItems, href: href };
        }

        Array.prototype.forEach.call(tabs, function (btn) {
          btn.addEventListener('click', function () {
            if (rt) rt.triggerTactile(btn, 'tap');
            var slug = btn.getAttribute('data-sv-home-scene-tab');
            s.dispatchSlice('homeScene', { type: 'SELECT_SCENE', slug: slug });
            renderActiveScene();
          });
        });

        if (handoffBtn) {
          handoffBtn.addEventListener('click', function () {
            if (rt) rt.triggerTactile(handoffBtn, 'slot-drop');
            var info = renderActiveScene();
            s.setSceneSlug(info.scene.slug);
            info.items.forEach(function (it) { s.addSlot(it); });
            var finalUrl = '/pages/bundles' + s.toHandoffQuery('home');
            handoffBtn.setAttribute('href', finalUrl);
            s.dispatchSlice('homeScene', { type: 'SET_HANDOFF', url: finalUrl });
          });
        }

        renderActiveScene();
        document.documentElement.setAttribute('data-sv-r-level', 'Lv.4_STEADY_WAVE');
        if (rt) rt.fetchShippingV2();
      },
      onStoreUpdate: function () {
        var root = document.querySelector('[data-sv-template="home-v2"]');
        if (!root) return;
        var caNotice = root.querySelector('[data-sv-home-ca-notice]');
        var st = s.getState();
        if (caNotice) caNotice.hidden = !(st.market === 'en-ca' && st.ca_month1_gate);
      }
    });
  }

  if (document.readyState !== 'loading') bootHomeTemplate();
  else document.addEventListener('DOMContentLoaded', bootHomeTemplate);
})(window);
