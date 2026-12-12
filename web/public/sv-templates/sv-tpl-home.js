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

  function cdnAsset(p) {
    return (typeof global.__svResolveCdnAsset === 'function') ? global.__svResolveCdnAsset(p) : p;
  }

  var SCENES = {
    'morning-desk': {
      slug: 'morning-desk',
      title: 'Morning Pour-Over Desk',
      subtitle: 'Specialty coffee beans paired with our 40-setting manual grinder. Preview English over-labels and unlock 5%–10% Routine Saving inside one Dongguan parcel.',
      accent: 'Sunlit Desk Setup',
      heroImage: 'https://img.myshopline.com/image/store/1781249818214/img-mwgyoqqf-e44c0619.png?w=1200&h=1200',
      heroFallback: cdnAsset('sv-copy/samples/scene-coffee-4000k.webp'),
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
      heroFallback: cdnAsset('sv-copy/samples/scene-choco-4000k.webp'),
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
      heroFallback: cdnAsset('sv-copy/samples/scene-choco-4000k.webp'),
      items: [
        { sku_id: '16077605699530158264661170', title: 'Sea Salt & Black Pepper Grinder Set', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 2600, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvyqdf0f-bb4d901e.png?w=2048&h=2048' },
        { sku_id: '16077342851613744237041170', title: 'Manual Coffee Grinder (40 Grind Settings)', pool_number: 5, fulfillment_type: 'mto_express', bundle_eligible: true, price_minor: 4200, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvz16ae6-c255ea73.png?w=2048&h=2048' },
        { sku_id: '16075695105851478577721170', title: 'Handmade Filled Chocolate Gift Box (16 pieces)', pool_number: 5, fulfillment_type: 'air_only', bundle_eligible: true, price_minor: 3400, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvz06zqu-aa8962cc.png?w=2048&h=2048' }
      ]
    }
  };

  function afterPaint(callback) {
    if (global.requestAnimationFrame) global.requestAnimationFrame(function () { global.setTimeout(callback, 0); });
    else global.setTimeout(callback, 16);
  }

  function settleHomeCopy(root) {
    var nodes = root.querySelectorAll('.sv-copy-reveal:not(.is-settled)');
    if (typeof global.IntersectionObserver !== 'function') {
      nodes.forEach(function (node) { node.classList.add('is-settled'); });
      return;
    }
    var observer = new global.IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-settled');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.05 });
    nodes.forEach(function (node) { observer.observe(node); });
  }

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
      span.innerHTML = '<span translate="no" class="notranslate">MTO</span> · 7-Day';
    } else {
      span.className = 'sv-fulfillment-tag sv-fulfillment-tag--regular';
      span.setAttribute('data-sv-fulfillment-badge', 'regular');
      span.textContent = 'Regular';
    }
    return span;
  }

  function resolveHeroCopyUrl() {
    var scripts = document.querySelectorAll('script[src*="sv-tpl-home.js"]');
    if (scripts && scripts.length) {
      var src = String(scripts[0].getAttribute('src') || '');
      if (src.indexOf('/sv-templates/') !== -1) {
        return src.replace(/\/sv-templates\/sv-tpl-home\.js.*$/, '/sv-copy/hero-and-trust-copy-v2.json');
      }
    }
    return cdnAsset('sv-copy/hero-and-trust-copy-v2.json');
  }

  function wireHeroHotspots(root, store) {
    var wrap = root.querySelector('[data-sv-home-hotspots]');
    var image = wrap?.previousElementSibling;
    if (image instanceof HTMLImageElement && image.parentElement.dataset.svHeroPhoto === "custom") {
      function fitPinCanvas() {
        if (!image.naturalWidth) return;
        var displayedSource = image.currentSrc.split('?')[0];
        var ratio = displayedSource.endsWith('/home-hero-4000k.webp') ? 1200 / 750 :
          displayedSource.endsWith('/mto-matcha-4000k.webp') ? 800 / 600 :
          image.naturalWidth / image.naturalHeight;
        var width = image.clientWidth;
        var height = image.clientHeight;
        if (!width || !height) return;
        var cover = global.getComputedStyle(image).objectFit === 'cover';
        var fillsWidth = (width / height < ratio) !== cover;
        var mediaWidth = fillsWidth ? width : height * ratio;
        var mediaHeight = fillsWidth ? width / ratio : height;
        wrap.style.setProperty('--sv-hero-image-width', mediaWidth + 'px');
        wrap.style.setProperty('--sv-hero-image-height', mediaHeight + 'px');
        wrap.dataset.svHeroImageReady = '';
      }
      image.addEventListener('load', fitPinCanvas);
      new ResizeObserver(fitPinCanvas).observe(image);
      fitPinCanvas();
    }
    if (!wrap) return;
    var card = wrap.querySelector('[data-sv-hero-hp-card]');
    var eyEl = wrap.querySelector('[data-sv-hp-eyebrow]');
    var tiEl = wrap.querySelector('[data-sv-hp-title]');
    var cpEl = wrap.querySelector('[data-sv-hp-copy]');
    var ctaEl = wrap.querySelector('[data-sv-hp-cta]');
    var closeBtn = wrap.querySelector('[data-sv-hp-close]');
    var hotspotsData = [
      {
        id: 'HP-01', pin_label: '30cm Coffee Bar', eyebrow: 'SCENE · READY TO LIVE',
        title: 'A full coffee bar on 30cm of counter.',
        copy: 'Paired single-origin beans, a 40-step burr grinder, and a ceramic tumbler. Take the full setup or swap any piece.',
        cta_label: 'See This Scene', href: '/pages/scene?preset=morning-desk&from=home-hero',
        ca_month1_override: {
          pin_label: '30cm Bar Tools',
          title: 'Compact tools built for narrow counters.',
          copy: 'Manual burr grinder, stoneware vessels, and quick-dry mats sized for apartment counters.',
          href: '/pages/scene?preset=evening-tabletop&from=home-hero'
        }
      },
      {
        id: 'HP-02', pin_label: '3–6 Items · Save 5–10%', eyebrow: 'BUNDLE · ROUTINE SAVING',
        title: 'One parcel. Up to 10% back.',
        copy: 'Pack 3 to 6 daily staples together so we pass the consolidated shipping savings straight back to you.',
        cta_label: 'Build Your Bundle', href: '/pages/bundles?from=home-hero',
        ca_month1_override: {
          copy: 'Combine 3 to 6 tabletop tools and custom craft pieces (Pools 4–5) in one CAD parcel.',
          href: '/pages/bundles?from=home-hero'
        }
      },
      {
        id: 'HP-03', pin_label: '48h Custom Engraving', eyebrow: 'MTO · MADE FOR YOU',
        title: 'Laser-engraved in 48 hours.',
        copy: 'Add your initials to a ceramic-lined tumbler or matcha set. Ships inside your regular 7-day box.',
        cta_label: 'Open MTO Studio', href: '/pages/made-to-order?track=express&from=home-hero',
        ca_month1_override: null
      }
    ];
    var activeId = null;

    function getResolvedHotspot(id) {
      var base = hotspotsData.find(function (h) { return h.id === id; }) || hotspotsData[0];
      var st = store && store.getState ? store.getState() : { market: 'en-us', ca_month1_gate: false };
      var pathIsCa = /^\/en-ca(\/|$)/i.test((global.location && global.location.pathname) || '');
      var isCa = pathIsCa || (st.market === 'en-ca' && st.ca_month1_gate);
      return isCa && base.ca_month1_override ? Object.assign({}, base, base.ca_month1_override) : base;
    }

    function syncPinsForMarket() {
      var st = store && store.getState ? store.getState() : { market: 'en-us', ca_month1_gate: false };
      var pathIsCa = /^\/en-ca(\/|$)/i.test((global.location && global.location.pathname) || '');
      var isCa = pathIsCa || (st.market === 'en-ca' && st.ca_month1_gate);
      var leadEl = root.querySelector('[data-sv-home-hero-lead]');
      if (leadEl) {
        if (!leadEl.getAttribute('data-sv-default-lead')) {
          leadEl.setAttribute('data-sv-default-lead', leadEl.textContent.trim());
        }
        var lead = isCa
          ? 'Compact bar tools, stoneware vessels, and 48-hour custom studio pieces built for real apartment counters.'
          : leadEl.getAttribute('data-sv-default-lead');
        if (leadEl.textContent.trim() !== lead) leadEl.textContent = lead;
      }
      var heroImg = root.querySelector('[data-sv-home-hero-img]');
      if (heroImg) afterPaint(function () {
        if (!heroImg.isConnected) return;
        var current = store.getState();
        var isCa = /^\/en-ca(\/|$)/i.test(global.location.pathname) || (current.market === 'en-ca' && current.ca_month1_gate);
        var rt = global.SVTemplateRuntime;
        var caPoster = cdnAsset('sv-copy/samples/mto-matcha-4000k.webp');
        var heroFallback = isCa ? caPoster : (heroImg.getAttribute('data-sv-fallback-src') || cdnAsset('sv-copy/samples/home-hero-4000k.webp'));
        var preFailed = heroImg.dataset.svFallbackTried === '1' || (heroImg.complete && heroImg.naturalWidth === 0);
        var targetHeroSrc = isCa ? caPoster : (preFailed ? heroFallback : (heroImg.getAttribute('src') || heroFallback));
        if (heroImg.getAttribute('src') === targetHeroSrc && /-4000k\.webp(?:[?#]|$)/.test(targetHeroSrc)) return;
        heroImg.parentElement.dataset.svHeroPhoto = isCa ? '4x3' : '16x10';
        if (rt && typeof rt.apply4kResponsiveImage === 'function') {
          if (heroImg.getAttribute('data-sv-4k-bound-src') !== targetHeroSrc) {
            heroImg.setAttribute('data-sv-4k-bound-src', targetHeroSrc);
            rt.apply4kResponsiveImage(heroImg, targetHeroSrc, { slot: 'hero', isLcp: true, fallbackSrc: heroFallback });
          }
        } else if (isCa && heroImg.getAttribute('src') !== caPoster) {
          heroImg.setAttribute('src', caPoster);
          heroImg.setAttribute('data-sv-fallback-src', caPoster);
        }
      });
      var eyebrowEl = root.querySelector('[data-sv-home-hero-eyebrow]');
      if (eyebrowEl && isCa) {
        eyebrowEl.innerHTML = '<span translate="no" class="notranslate">SpaceVanta</span> · DONGGUAN TABLETOP &amp; CRAFT STUDIO';
      }
      var privSub = root.querySelector('[data-sv-home-priv-sub]');
      if (privSub) {
        privSub.textContent = isCa ? 'Studio member perks' : '$0 Studio Companion';
      }
      Array.prototype.forEach.call(wrap.querySelectorAll('[data-sv-hero-hp]'), function (btn) {
        var hp = getResolvedHotspot(btn.getAttribute('data-sv-hero-hp'));
        var lbl = btn.querySelector('.sv-home-hotspot-lbl');
        if (lbl && hp.pin_label) lbl.textContent = hp.pin_label;
        btn.setAttribute('aria-label', hp.pin_label || hp.id);
      });
      if (activeId && card && !card.hidden) openHotspotCard(activeId);
    }

    function openHotspotCard(id) {
      var hp = getResolvedHotspot(id);
      activeId = hp.id;
      if (eyEl) eyEl.textContent = hp.eyebrow || '';
      if (tiEl) tiEl.textContent = hp.title || '';
      if (cpEl) cpEl.textContent = hp.copy || '';
      if (ctaEl) {
        ctaEl.textContent = hp.cta_label || 'Explore';
        ctaEl.setAttribute('href', hp.href || '/pages/bundles?from=home-hero');
      }
      if (card) card.hidden = false;
    }

    Array.prototype.forEach.call(wrap.querySelectorAll('[data-sv-hero-hp]'), function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-sv-hero-hp');
        if (activeId === id && card && !card.hidden) {
          card.hidden = true;
          activeId = null;
          return;
        }
        openHotspotCard(id);
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        if (card) card.hidden = true;
        activeId = null;
      });
    }

    fetch(resolveHeroCopyUrl(), { headers: { Accept: 'application/json' } })
      .then(function (r) { return r && r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && data.homepage_hero && Array.isArray(data.homepage_hero.r2_interactive_hotspots)) {
          hotspotsData = data.homepage_hero.r2_interactive_hotspots;
          syncPinsForMarket();
        }
      })
      .catch(function () {});

    afterPaint(syncPinsForMarket);
    return syncPinsForMarket;
  }

  var CLEAN_BRIDGE_MEDIA = [
    {
      url: 'https://img.myshopline.com/image/store/1781249818214/img-mvz06zqu-aa8962cc.png?w=2048&h=2048',
      fallback: cdnAsset('sv-copy/samples/scene-choco-4000k.webp'),
      alt: 'Batch-tested handmade filled chocolate box on 4000K warm tabletop',
      studioBlend: false
    },
    {
      url: 'https://img.myshopline.com/image/store/1781249818214/01-main-22.jpg?w=2048&h=2048',
      fallback: cdnAsset('sv-copy/samples/pool5-monogram-4000k.webp'),
      alt: 'Minimalist ceramic-lined oat insulated tumbler inspected for English labeling',
      studioBlend: true
    },
    {
      url: 'https://img.myshopline.com/image/store/1781249818214/01-main-17.jpg?w=2048&h=2048',
      fallback: cdnAsset('sv-copy/samples/home-hero-4000k.webp'),
      alt: 'Compact two-tier bamboo coffee counter shelf packed in one parcel',
      studioBlend: true
    }
  ];

  function syncVerificationBridgeImages(root, rt) {
    var imgs = root.querySelectorAll('.sv-home-bridge__triptych img.sv-real-photo');
    var index = 0;
    function nextImage() {
      var im = imgs[index];
      var spec = CLEAN_BRIDGE_MEDIA[index++];
      if (!im || !spec || !im.isConnected) return;
      im.classList.toggle('sv-real-photo--clean-studio', spec.studioBlend);
      im.alt = spec.alt;
      im.setAttribute('data-sv-fallback-src', spec.fallback);
      if (rt && typeof rt.apply4kResponsiveImage === 'function') {
        rt.apply4kResponsiveImage(im, spec.url, { slot: 'grid-card', eager: true, cleanOverrideUrl: spec.url, fallbackSrc: spec.fallback });
      } else {
        im.setAttribute('loading', 'eager');
        im.setAttribute('decoding', 'async');
        im.src = spec.url;
      }
      if (index < imgs.length) queueImage();
    }
    function queueImage() {
      if (global.requestIdleCallback) global.requestIdleCallback(nextImage, { timeout: 500 });
      else setTimeout(nextImage, 16);
    }
    if (global.SVCapsuleHost) global.SVCapsuleHost.whenAfterLcp(queueImage);
    else queueImage();
  }

  function ensureSingleHomeFunnel(root) {
    var funnels = document.querySelectorAll('[data-sv-home-funnel]');
    if (!funnels || !funnels.length) return;
    var canonical = (root && root.querySelector('[data-sv-home-funnel]')) || funnels[0];
    Array.prototype.forEach.call(funnels, function (node) {
      if (node !== canonical && !(node.closest && node.closest('[data-sv-seo-shell="isolated"]'))) {
        if (node.parentNode) node.parentNode.removeChild(node);
      }
    });
    if (canonical) {
      canonical.setAttribute('data-sv-funnel-mounted', 'true');
    }
  }

  function bootHomeTemplate() {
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
        var root = ctx.rootEl;
        afterPaint(function () {
          if (!root.isConnected) return;
          if (rt) rt.runPreflightBreaker();
          settleHomeCopy(root);
          syncSeoOverrides();
        });

        var tabs = root.querySelectorAll('[data-sv-home-scene-tab]');
        var titleEl = root.querySelector('[data-sv-home-scene-title]');
        var subEl = root.querySelector('[data-sv-home-scene-subtitle]');
        var accentEl = root.querySelector('[data-sv-home-scene-accent]');
        var sceneImgEl = root.querySelector('[data-sv-home-scene-img]');
        var listEl = root.querySelector('[data-sv-home-scene-list]');
        var handoffBtn = root.querySelector('[data-sv-home-scene-handoff]');
        var caNotice = root.querySelector('[data-sv-home-ca-notice]');

        var sceneTextInitialized = false;
        function renderActiveScene(deferImgUpgrade) {
          var sl = s.getSlice('homeScene') || { activeSlug: 'morning-desk' };
          var scene = SCENES[sl.activeSlug] || SCENES['morning-desk'];
          var st = s.getState();
          var isCa = st.market === 'en-ca' && st.ca_month1_gate;

          Array.prototype.forEach.call(tabs, function (btn) {
            var active = btn.getAttribute('data-sv-home-scene-tab') === scene.slug;
            btn.setAttribute('aria-selected', active ? 'true' : 'false');
          });

          var sceneTextWasInitialized = sceneTextInitialized;
          var skipStaticCopyRewrite = !sceneTextInitialized && scene.slug === 'morning-desk' && !isCa;
          sceneTextInitialized = true;
          if (!skipStaticCopyRewrite) {
            if (titleEl) titleEl.textContent = scene.title;
            if (subEl) subEl.innerHTML = String(scene.subtitle || '').replace(/\b(Routine Saving|Bundle|MTO|Scene|Privilege|Lab-Verified|Space Vanta|SpaceVanta)\b/g, '<span translate="no" class="notranslate">$1</span>');
            if (accentEl) accentEl.textContent = scene.accent;
          }
          var caFlag = isCa ? '1' : '0';
          if (sceneImgEl && scene.heroImage && (sceneImgEl.getAttribute('data-sv-4k-scene-slug') !== scene.slug || sceneImgEl.getAttribute('data-sv-4k-scene-ca') !== caFlag)) {
            var fbScene = scene.heroFallback || cdnAsset('sv-copy/samples/scene-coffee-4000k.webp');
            sceneImgEl.setAttribute('data-sv-4k-scene-slug', scene.slug);
            sceneImgEl.setAttribute('data-sv-4k-scene-ca', caFlag);
            var applySceneImg = function () {
              sceneImgEl.setAttribute('data-sv-fallback-src', fbScene);
              delete sceneImgEl.dataset.svFallbackTried;
              delete sceneImgEl.dataset.sv4kFb;
              var eager = sceneImgEl.loading === 'eager' || sceneTextWasInitialized;
              if (rt && typeof rt.apply4kResponsiveImage === 'function') {
                rt.apply4kResponsiveImage(sceneImgEl, scene.heroImage, {
                  slot: 'stage-focus',
                  fallbackSrc: fbScene,
                  eager: eager
                });
              } else {
                sceneImgEl.src = scene.heroImage;
              }
              if (eager) sceneImgEl.loading = 'eager';
              sceneImgEl.decoding = 'async';
              sceneImgEl.alt = scene.title;
            };
            if (deferImgUpgrade) {
              var sched = function () { setTimeout(applySceneImg, 40); };
              if (global.requestAnimationFrame) global.requestAnimationFrame(sched); else setTimeout(applySceneImg, 40);
            } else applySceneImg();
          }
          if (caNotice) caNotice.hidden = !isCa;

          var eligibleItems = scene.items.filter(function (it) {
            return s.isPoolAllowed(it.pool_number, st.market);
          });

          if (listEl && !skipStaticCopyRewrite) {
            var applyListRows = function () {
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
            };
            if (deferImgUpgrade) setTimeout(applyListRows, 0);
            else applyListRows();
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
            renderActiveScene(true);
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

        var syncHotspots = wireHeroHotspots(root, s);
        root._svSyncHotspots = syncHotspots;
        root._svLastHotspotMarket = s.getState().market;
        document.documentElement.setAttribute('data-sv-r-level', 'Lv.4_STEADY_WAVE');
        afterPaint(function () {
          if (!root.isConnected) return;
          renderActiveScene(true);
          ensureSingleHomeFunnel(root);
          syncVerificationBridgeImages(root, rt);
        });
        if (rt && typeof rt.fetchShippingV2 === 'function') {
          var schedHomeShip = function () {
            if (global.requestIdleCallback) global.requestIdleCallback(function () { rt.fetchShippingV2(); }, { timeout: 2400 });
            else setTimeout(function () { rt.fetchShippingV2(); }, 1800);
          };
          if (document.readyState === 'complete') setTimeout(schedHomeShip, 220);
          else global.addEventListener('load', function () { setTimeout(schedHomeShip, 220); }, { once: true });
        }
      },
      onStoreUpdate: function () {
        var root = document.querySelector('[data-sv-template="home-v2"]');
        if (!root) return;
        var caNotice = root.querySelector('[data-sv-home-ca-notice]');
        var st = s.getState();
        if (caNotice) caNotice.hidden = !(st.market === 'en-ca' && st.ca_month1_gate);
        if (st.market !== root._svLastHotspotMarket) {
          root._svLastHotspotMarket = st.market;
          if (typeof root._svSyncHotspots === 'function') root._svSyncHotspots();
        }
      }
    });
  }

  if (document.readyState !== 'loading') bootHomeTemplate();
  else document.addEventListener('DOMContentLoaded', bootHomeTemplate);
})(window);
