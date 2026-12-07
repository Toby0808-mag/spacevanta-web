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
      subtitle: 'Specialty coffee beans paired with our 40-setting manual grinder. Preview English over-labels and unlock 5%–10% Routine Saving inside one Dongguan parcel.',
      accent: 'Sunlit Desk Setup',
      heroImage: 'https://img.myshopline.com/image/store/1781249818214/img-mwgyoqqf-e44c0619.png?w=1200&h=1200',
      heroFallback: '/public/sv-copy/samples/scene-coffee-4000k.webp',
      items: [
        { sku_id: '16076259261661764230551170', title: 'Organic Peruvian Specialty Coffee Beans', pool_number: 1, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 2200, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvxcclrd-0dbc5b9b.png?w=2048&h=2048' },
        { sku_id: '16077342851613744237041170', title: 'Manual Coffee Grinder (40 Grind Settings)', pool_number: 5, fulfillment_type: 'mto_express', bundle_eligible: true, price_minor: 4200, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvz16ae6-c255ea73.png?w=2048&h=2048' },
        { sku_id: '16077605699530158264661170', title: 'Sea Salt & Black Pepper Grinder Set', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 2600, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvyqdf0f-bb4d901e.png?w=2048&h=2048' }
      ]
    },
    'afternoon-matcha': {
      slug: 'afternoon-matcha',
      title: 'Afternoon Matcha & Pantry',
      subtitle: 'Balanced afternoon ritual uniting aged Chenpi dark roast, multi-fruit oat clusters, and clean snacks.',
      accent: 'Warm Linen Tea Tray',
      heroImage: 'https://img.myshopline.com/image/store/1781249818214/img-mwdnrrsu-7112b88d.png?w=1200&h=1200',
      heroFallback: '/public/sv-copy/samples/pool3-snack-4000k.webp',
      items: [
        { sku_id: '16077709827590704380401170', title: 'Aged Chenpi Coffee (Dark Roast)', pool_number: 1, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 1900, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvyi9jtp-19bc292c.png?w=2048&h=2048' },
        { sku_id: '16077709396489066329681170', title: 'Multi-Fruit Oat Clusters (Portion Packs)', pool_number: 2, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 1800, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvygoydz-8a22f03c.png?w=2048&h=2048' },
        { sku_id: '16077873110712459007351170', title: 'Matcha Nut Crisps', pool_number: 3, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 1800, image: 'https://img.myshopline.com/image/store/1781249818214/img-mwdnrrsu-7112b88d.png?w=2048&h=2048' }
      ]
    },
    'evening-tabletop': {
      slug: 'evening-tabletop',
      title: 'Evening Tabletop Ritual',
      subtitle: 'Calm tabletop vessels, handmade filled chocolate, and zero-clutter dining pieces for US, UK, and Canada homes.',
      accent: 'Low-Glare Tabletop Living',
      heroImage: 'https://img.myshopline.com/image/store/1781249818214/img-mvz06zqu-aa8962cc.png?w=1200&h=1200',
      heroFallback: '/public/sv-copy/samples/scene-choco-4000k.webp',
      items: [
        { sku_id: '16077605699530158264661170', title: 'Sea Salt & Black Pepper Grinder Set', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 2600, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvyqdf0f-bb4d901e.png?w=2048&h=2048' },
        { sku_id: '16077342851613744237041170', title: 'Manual Coffee Grinder (40 Grind Settings)', pool_number: 5, fulfillment_type: 'mto_express', bundle_eligible: true, price_minor: 4200, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvz16ae6-c255ea73.png?w=2048&h=2048' },
        { sku_id: '16075695105851478577721170', title: 'Handmade Filled Chocolate Gift Box (16 pieces)', pool_number: 5, fulfillment_type: 'air_only', bundle_eligible: true, price_minor: 3400, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvz06zqu-aa8962cc.png?w=2048&h=2048' }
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
        var sceneImgEl = root.querySelector('[data-sv-home-scene-img]');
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
          if (sceneImgEl && scene.heroImage) {
            sceneImgEl.setAttribute('data-sv-fallback-src', scene.heroFallback || '/public/sv-copy/samples/scene-coffee-4000k.webp');
            delete sceneImgEl.dataset.svFallbackTried;
            sceneImgEl.src = scene.heroImage;
            sceneImgEl.alt = scene.title;
          }
          if (caNotice) caNotice.hidden = !isCa;

          var eligibleItems = scene.items.filter(function (it) {
            return s.isPoolAllowed(it.pool_number, st.market);
          });

          if (listEl) {
            var rows = eligibleItems.map(function (it) {
              var li = document.createElement('li');
              li.className = 'sv-scene-sku-row';
              var name = document.createElement('span');
              name.textContent = it.title + ' · ' + (POOL_LABELS[it.pool_number] || 'Essentials');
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
