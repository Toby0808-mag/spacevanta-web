/**
 * SpaceVanta Unified Global Model & Soft-FX Driver Hub (web/public/sv-driver/sv-driver-hub.js)
 * Single source of truth for Mother, Hot (WebGL .glb), and Cold (0-WebGL 2D) models + Worker data:
 *   1. MTO    -> R2: assets/mto/ (SV_MOTHER_MTO_v01, BLOCK/FOLIO/PRISM lod0..2) & product/mto-sku-01..05/ + Worker: sv_endpoint_mto
 *   2. Bundle -> R2: assets/bundle/ (Bundle_MOTHER, Child_Tray lod0..2, SV_CHILD_COLD_P2 01..06) & product/SV_MP_SKU_01..09/ + Worker: sv_endpoint_bundle
 *   3. Scene  -> R2: product/sku_* (tumbler / choco / matcha lod0..2 + poster1600.png) + Worker: sv_endpoint_bundle (/scene/items)
 *
 * Rules:
 * - Zero eager Three.js / GLB network requests on 0-WebGL pages or Cold state.
 * - All templates MUST consume window.SpaceVanta.models instead of hardcoding URLs or private loaders.
 * - Respects all 6 Kill Switches (?sv_3d=off, ?sv_motion=off, ?sv_season=off, ?sv_agent=off, ?sv_kv=off, ?sv_mock).
 */
(function (global) {
  'use strict';

  var SV = (global.SpaceVanta = global.SpaceVanta || {});
  if (SV.models && SV.models.__version === '1.2.0') return;

  var DEFAULT_R2_ROOT = 'https://assets.spacevanta.com';
  var loaderCache = Object.create(null);

  function getHostDataset() {
    var el = document.querySelector('[data-sv-dna]');
    return (el && el.dataset) || {};
  }

  function getR2Root() {
    var ds = getHostDataset();
    var root = String(ds.modelsR2Root || DEFAULT_R2_ROOT).replace(/\/+$/, '');
    if (/r2\.dev/i.test(root)) return DEFAULT_R2_ROOT;
    return root;
  }

  function resolveR2(subpath) {
    var clean = String(subpath || '').replace(/^\/+/, '').replace(/^sv-model\//, '');
    return getR2Root() + (clean ? '/' + clean : '');
  }

  function toKebabSku(sku) {
    return String(sku || '').trim().toLowerCase().replace(/_/g, '-');
  }

  function getFlags() {
    if (SV.kit && SV.kit.flags) return SV.kit.flags;
    var qs = new URLSearchParams(global.location ? global.location.search : '');
    return {
      no3d: qs.get('sv_3d') === 'off',
      noMotion: qs.get('sv_motion') === 'off',
      noSeason: qs.get('sv_season') === 'off',
      noAgent: qs.get('sv_agent') === 'off',
      noKv: qs.get('sv_kv') === 'off'
    };
  }

  function loadModuleOnce(key, url) {
    if (!url) return Promise.reject(new Error('MISSING_DRIVER_URL:' + key));
    if (!loaderCache[key]) {
      loaderCache[key] = import(url).catch(function (err) {
        delete loaderCache[key];
        throw err;
      });
    }
    return loaderCache[key];
  }

  function fetchWorker(endpointKey, path, params, opts) {
    if (!SV.api || typeof SV.api.get !== 'function') return Promise.resolve(null);
    return SV.api.get(endpointKey, path, params, opts);
  }

  function renderColdImage(container, url, altText) {
    if (!container || !url) return { ok: false, reason: 'invalid_cold_target' };
    container.setAttribute('data-sv-model-state', 'cold');
    var img = container.querySelector('img[data-sv-cold-img]');
    if (!img) {
      img = document.createElement('img');
      img.setAttribute('data-sv-cold-img', 'true');
      img.decoding = 'async';
      img.loading = 'lazy';
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'contain';
      img.style.display = 'block';
      container.replaceChildren(img);
    }
    img.src = url;
    img.alt = altText || 'SpaceVanta 2D preview';
    return { ok: true, mode: 'cold', url: url, webgl: 0 };
  }

  function lodSuffix(lod) {
    if (lod === 'lod1' || lod === 1) return '_lod1';
    if (lod === 'lod2' || lod === 2) return '_lod2';
    return '';
  }

  function bundleLodPath(lod, viewMode) {
    if (lod === 'lod2' || lod === 2) return 'assets/bundle/B/lod2/Child_Tray_B_lod2.glb';
    if (lod === 'lod1' || lod === 1 || viewMode === 'scene_hybrid') return 'assets/bundle/B/lod1/Child_Tray_B_lod1.glb';
    return 'assets/bundle/B/lod0/Child_Tray_B.glb';
  }

  var BUNDLE_T1A_SCENES = [
    'SV_COLD_B_T1A_isometric_3q_scene_01.webp',
    'SV_COLD_B_T1A_isometric_3q_scene_02.webp',
    'SV_COLD_B_T1A_isometric_3q_scene_03.webp',
    'SV_COLD_B_T1A_isometric_3q_scene_04.webp',
    'SV_COLD_B_T1A_isometric_3q_scene_seasonal_warm.webp'
  ];

  var SCENE_FILE_PREFIX = {
    sku_oil_coffee_tumbler: 'prod_scene_tumbler_v01',
    sku_handmade_filled_choco: 'prod_scene_choco_v01'
  };

  var MTO_MODE_FILE = {
    v1c: 'SV_MP_MTO_STAGE_V1C_v01',
    stage: 'SV_MP_MTO_STAGE_V1C_v01'
  };

  function loadGlbStage() {
    if (global.SVGlbStage && typeof global.SVGlbStage.mountGlbStage === 'function') {
      return Promise.resolve(global.SVGlbStage);
    }
    var url = getHostDataset().driverGlbStage;
    if (!url) return Promise.reject(new Error('MISSING_GLB_STAGE_URL'));
    if (!loaderCache.glbStage) {
      loaderCache.glbStage = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = url;
        s.async = true;
        s.onload = function () {
          if (global.SVGlbStage && typeof global.SVGlbStage.mountGlbStage === 'function') {
            resolve(global.SVGlbStage);
          } else {
            delete loaderCache.glbStage;
            reject(new Error('GLB_STAGE_GLOBAL_MISSING'));
          }
        };
        s.onerror = function () {
          delete loaderCache.glbStage;
          reject(new Error('GLB_STAGE_SCRIPT_LOAD_ERROR'));
        };
        document.head.appendChild(s);
      });
    }
    return loaderCache.glbStage;
  }

  var registry = Object.freeze({
    /* ---- 1. MTO (Mother + Hot Child V1-C + Product 01..04 + Cold 0-WebGL + Worker) ---- */
    mto: Object.freeze({
      r2AssetsBase: function () { return resolveR2('assets/mto'); },
      r2ProductBase: function () { return resolveR2('product/mto'); },
      manifestUrl: function () { return resolveR2('assets/mto/MODEL_MANIFEST.json'); },
      motherUrl: function () { return resolveR2('assets/mto/SV_MOTHER_MTO_v01.glb'); },
      hotUrl: function (mode, lod) {
        var base = MTO_MODE_FILE[String(mode || 'v1c').toLowerCase()] || MTO_MODE_FILE.v1c;
        return resolveR2('assets/mto/' + base + lodSuffix(lod) + '.glb');
      },
      productUrl: function (index, lod) {
        var idx = Math.max(1, Math.min(4, parseInt(index, 10) || 1));
        var pad = idx < 10 ? '0' + idx : String(idx);
        return resolveR2('product/mto/SV_MTO_PROD_' + pad + '_v01' + lodSuffix(lod) + '.glb');
      },
      coldUrl: function () {
        var ds = getHostDataset();
        return ds.mtoColdPoster || resolveR2('assets/mto/poster_mto_1600.png');
      },
      workerKey: 'mto',
      loadDriver: function () {
        return loadModuleOnce('mto', getHostDataset().driverMto);
      },
      mountCold: function (container, altText) {
        return renderColdImage(container, registry.mto.coldUrl(), altText || 'SpaceVanta Made to Order preview');
      },
      mountHot: function (container, mode, options) {
        if (getFlags().no3d) return Promise.resolve(registry.mto.mountCold(container));
        var glbUrl = registry.mto.hotUrl(mode || 'v1c', options && options.lod);
        var fallbackUrl = registry.mto.hotUrl('v1c', 'lod2');
        return loadGlbStage().then(function (mod) {
          return mod.mountGlbStage(container, Object.assign({
            kind: 'mto',
            glbUrl: glbUrl,
            ariaLabel: 'SpaceVanta Made to Order 3D model (' + (mode || 'v1c') + ')'
          }, options || {})).catch(function () {
            if (glbUrl !== fallbackUrl) {
              return mod.mountGlbStage(container, Object.assign({
                kind: 'mto',
                glbUrl: fallbackUrl,
                ariaLabel: 'SpaceVanta Made to Order 3D model (v1c lod2)'
              }, options || {}));
            }
            throw new Error('MTO_GLB_FAILED');
          });
        }).catch(function () {
          return registry.mto.mountCold(container);
        });
      },
      fetchStatus: function (params) {
        return fetchWorker('mto', '/mto/status', params);
      }
    }),

    /* ---- 2. Bundle Series B L5@v02 + PATCH-v02.1 (732B Mother + Child_Tray_B lod0..2 + 30 Hero 3D + 5 Auto Bases + T1-A Cold WebP) ---- */
    bundle: Object.freeze({
      series: 'B',
      l5Version: 'L5@v02',
      patch: 'PATCH-v02.1',
      trayLodSha256: Object.freeze({
        lod0: '502be34c54f68e50587c750d1edacc59a6d98d2f3ee36aa3b41fab07d7770aec',
        lod1: '926564da1be04c22f6749b03d7259e10d79265cb169a1ffd9fc534de9f1fe6dc',
        lod2: 'c56d456dd98ebe6ff3a8749a4eecd0363ee121f8b782c618eb6cd963360f0523'
      }),
      r2AssetsBase: function () { return resolveR2('assets/bundle/B'); },
      r2ProductBase: function (sku) { return resolveR2('product/' + toKebabSku(sku)); },
      manifestUrl: function () { return resolveR2('assets/bundle/B/lod0/MODEL_MANIFEST.json'); },
      motherUrl: function () { return resolveR2('assets/bundle/Bundle_MOTHER.glb'); },
      hotUrl: function (lod, viewMode) {
        return resolveR2(bundleLodPath(lod, viewMode));
      },
      hotUrlCandidates: function (lod, viewMode) {
        var rel = bundleLodPath(lod, viewMode);
        var ds = getHostDataset();
        var list = [];
        var customBase = String(ds.modelsBase || '').replace(/\/+$/, '');
        if (customBase && !/r2\.dev/i.test(customBase)) {
          var sub = rel.replace(/^assets\/bundle\//, '');
          list.push(customBase + '/' + sub);
        }
        var canonical = resolveR2(rel);
        if (list.indexOf(canonical) === -1) list.push(canonical);
        var prefixed = getR2Root() + '/sv-model/' + rel;
        if (list.indexOf(prefixed) === -1) list.push(prefixed);
        var legacy = getR2Root() + '/m/bundle/' + rel.replace(/^assets\/bundle\//, '');
        if (list.indexOf(legacy) === -1) list.push(legacy);
        return list;
      },
      mprotoUrl: function (skuId) {
        var clean = String(skuId || '').trim();
        var code = clean.toUpperCase().replace(/-/g, '_');
        return resolveR2('product/' + toKebabSku(clean) + '/SV_MPROTO_' + code + '_lod2.glb');
      },
      autoBaseUrl: function (formFactor) {
        var ff = String(formFactor || 'craft_box').trim().toLowerCase().replace(/-/g, '_');
        if (ff === 'cup') ff = 'tin_jar';
        if (['pouch', 'stick_box', 'tin_jar', 'craft_box', 'flat_case'].indexOf(ff) === -1) ff = 'craft_box';
        return resolveR2('assets/bundle/B/mproto-base/SV_MPROTO_BASE_' + ff + '.glb');
      },
      coldUrl: function (index) {
        var idx = Math.max(1, Math.min(BUNDLE_T1A_SCENES.length, parseInt(index, 10) || 1));
        var ds = getHostDataset();
        if (idx === 5 && ds.bundleColdPosterWarm) return ds.bundleColdPosterWarm;
        if (idx === 1 && ds.bundleColdPoster) return ds.bundleColdPoster;
        return resolveR2('assets/bundle/B/cold/' + BUNDLE_T1A_SCENES[idx - 1]);
      },
      workerKey: 'bundle',
      loadDriver: function () {
        return loadModuleOnce('bundle', getHostDataset().driverBundle);
      },
      mountCold: function (container, index, altText) {
        var seasonIdx = (index == null && SV.catalog && typeof SV.catalog.coldSceneIndexForSeason === 'function')
          ? SV.catalog.coldSceneIndexForSeason(1)
          : (index || 1);
        return renderColdImage(container, registry.bundle.coldUrl(seasonIdx), altText || 'SpaceVanta Series B 6-Bay Curated Tray preview');
      },
      mountHot: function (container, options) {
        if (getFlags().no3d) return Promise.resolve(registry.bundle.mountCold(container, 1));
        var opts = options || {};
        var viewMode = opts.viewMode || 'bundle_standalone';
        var lodKey = (opts.lod === 'lod2' || opts.lod === 2) ? 'lod2'
          : ((opts.lod === 'lod1' || opts.lod === 1 || viewMode === 'scene_hybrid') ? 'lod1' : 'lod0');
        var candidates = opts.glbUrl ? [opts.glbUrl] : registry.bundle.hotUrlCandidates(lodKey, viewMode);
        var shadowProfile = (global.innerWidth || 1280) >= 768 ? 'T2-A' : 'T2-B';
        return loadGlbStage().then(function (mod) {
          return mod.mountGlbStage(container, Object.assign({
            kind: 'bundle',
            series: 'B',
            l5Version: 'L5@v02',
            viewMode: viewMode,
            lod: lodKey,
            expectedSha256: registry.bundle.trayLodSha256[lodKey],
            shadowProfile: shadowProfile,
            glbUrl: candidates[0],
            fallbackUrls: candidates.slice(1),
            timeoutMs: opts.timeoutMs || 3000,
            autoBaseUrlResolver: registry.bundle.autoBaseUrl,
            heroGlbUrlResolver: registry.bundle.mprotoUrl,
            initialRotX: 0.46,
            initialRotY: 0.48,
            ariaLabel: 'SpaceVanta 6-Bay Curated Bundle 3D Tray'
          }, opts));
        }).catch(function () {
          return registry.bundle.mountCold(container, 1);
        });
      },
      fetchPool: function (params) {
        return fetchWorker('bundle', '/bundle/pool', params);
      },
      fetchFeatured: function (params) {
        return fetchWorker('bundle', '/bundle/featured', params);
      },
      fetchOffer: function (params) {
        return fetchWorker('bundle', '/bundle/offer', params);
      }
    }),

    /* ---- 3. Scene Products (Tumbler + Choco; Matcha Nut Crisps stays in Pool 3 self-pick only) ---- */
    scene: Object.freeze({
      r2ProductBase: function () { return resolveR2('product'); },
      coldUrl: function (sku) {
        var ds = getHostDataset();
        if (sku === 'sku_oil_coffee_tumbler' && ds.posterTumbler) return ds.posterTumbler;
        if (sku === 'sku_handmade_filled_choco' && ds.posterChoco) return ds.posterChoco;
        var prefix = SCENE_FILE_PREFIX[sku] || (sku + '_v01');
        return resolveR2('product/' + prefix + '_poster1600.png');
      },
      hotUrl: function (sku, lod) {
        var prefix = SCENE_FILE_PREFIX[sku] || (sku + '_v01');
        return resolveR2('product/' + prefix + lodSuffix(lod) + '.glb');
      },
      workerKey: 'bundle',
      loadDriver: function () {
        return loadModuleOnce('scene', getHostDataset().driverScene).then(function (mod) {
          return global.SVDriver || mod.default || mod;
        });
      },
      fetchItems: function (collectionId) {
        return fetchWorker('bundle', '/scene/items', collectionId ? { collection: collectionId } : {});
      },
      mountCold: function (container, skuId, altText) {
        return renderColdImage(container, registry.scene.coldUrl(skuId), altText || ('SpaceVanta ' + skuId + ' preview'));
      },
      mountHot: function (container, skuId, options) {
        return registry.scene.mountProduct(container, skuId, options);
      },
      mountProduct: function (container, skuId, options) {
        if (getFlags().no3d) return Promise.resolve(registry.scene.mountCold(container, skuId));
        var glbUrl = registry.scene.hotUrl(skuId, options && options.lod);
        return loadGlbStage().then(function (mod) {
          return mod.mountGlbStage(container, Object.assign({
            kind: 'scene',
            sku: skuId,
            glbUrl: glbUrl,
            initialRotX: 0.16,
            initialRotY: 0.38,
            ariaLabel: 'SpaceVanta Scene 3D Product (' + skuId + ')'
          }, options || {}));
        }).catch(function () {
          return registry.scene.mountCold(container, skuId);
        });
      },
      mountGroup: function (container, skuList, options) {
        var list = Array.isArray(skuList) && skuList.length ? skuList : [
          'sku_oil_coffee_tumbler',
          'sku_handmade_filled_choco'
        ];
        if (getFlags().no3d) return Promise.resolve(registry.scene.mountCold(container, list[0]));
        var items = list.map(function (sku) {
          return { sku: sku, glbUrl: registry.scene.hotUrl(sku, options && options.lod) };
        });
        return loadGlbStage().then(function (mod) {
          return mod.mountGlbStage(container, Object.assign({
            kind: 'scene',
            items: items,
            ariaLabel: 'SpaceVanta 3-Product 3D Showcase'
          }, options || {}));
        }).catch(function () {
          return registry.scene.mountCold(container, list[0]);
        });
      },
      promoteModal: function (skuId, titleText, triggerEl) {
        if (!global.SVRootPortal || typeof global.SVRootPortal.create !== 'function') return Promise.resolve(false);
        var slotId = 'sv-scene-3d-promote';
        var existing = document.getElementById(slotId);
        var host;
        if (!existing) {
          existing = document.createElement('div');
          existing.id = slotId;
          existing.className = 'sv-overlay';
          existing.setAttribute('data-sv-overlay-kind', 'float-3d');
          existing.setAttribute('data-sv-open', 'false');
          existing.setAttribute('hidden', '');

          var stageWrap = document.createElement('div');
          stageWrap.style.position = 'relative';
          stageWrap.style.width = 'min(760px,92vw)';
          stageWrap.style.height = 'min(72vh,620px)';
          stageWrap.style.pointerEvents = 'auto';

          var stageNode = document.createElement('div');
          stageNode.setAttribute('data-sv-promote-stage', '');
          stageNode.style.width = '100%';
          stageNode.style.height = '100%';
          stageNode.style.background = 'transparent';
          stageWrap.appendChild(stageNode);

          var bar = document.createElement('div');
          bar.style.position = 'fixed';
          bar.style.left = '50%';
          bar.style.bottom = '24px';
          bar.style.transform = 'translateX(-50%)';
          bar.style.display = 'inline-flex';
          bar.style.alignItems = 'center';
          bar.style.gap = '12px';
          bar.style.padding = '8px 14px';
          bar.style.background = 'var(--svd-paper, var(--sv-paper))';
          bar.style.border = '1px solid var(--svd-line)';
          bar.style.borderRadius = '999px';
          bar.style.backdropFilter = 'blur(10px)';
          bar.style.pointerEvents = 'auto';

          var titleStrong = document.createElement('strong');
          titleStrong.setAttribute('data-sv-promote-title', '');
          titleStrong.style.fontSize = '12px';
          titleStrong.style.color = 'var(--svd-ink)';
          titleStrong.textContent = '3D Inspection';

          var closeBtn = document.createElement('button');
          closeBtn.type = 'button';
          closeBtn.className = 'sv-act sv-act--a3';
          closeBtn.setAttribute('data-portal-close', '');
          closeBtn.setAttribute('aria-label', 'Close 3D inspection');
          closeBtn.style.padding = '5px 12px';
          closeBtn.style.borderRadius = '999px';
          closeBtn.textContent = 'Close ×';

          bar.appendChild(titleStrong);
          bar.appendChild(closeBtn);
          existing.appendChild(stageWrap);
          existing.appendChild(bar);
        }
        var titleEl = existing.querySelector('[data-sv-promote-title]');
        if (titleEl) titleEl.textContent = titleText || 'SpaceVanta 3D Product Inspection';
        host = existing.querySelector('[data-sv-promote-stage]');
        var portal = global.SVRootPortal.create({
          onClose: function () {
            if (host && host.__svGlbStage && typeof host.__svGlbStage.dispose === 'function') {
              host.__svGlbStage.dispose();
            }
          }
        });
        portal.registerSlot(slotId, existing);
        portal.open(slotId, triggerEl);
        return registry.scene.mountProduct(host, skuId, {
          lod: 'lod0',
          transparentBg: true,
          onEmptyTap: function () { portal.close(); }
        });
      }
    })
  });

  SV.models = Object.freeze({
    __version: '1.4.0',
    r2Root: getR2Root,
    resolveR2: resolveR2,
    flags: getFlags,
    stats: function () {
      return {
        glbStageLoaded: Boolean(global.SVGlbStage && typeof global.SVGlbStage.mountGlbStage === 'function'),
        cachedDrivers: Object.keys(loaderCache),
        active3DCanvases: typeof document !== 'undefined' ? document.querySelectorAll('canvas.sv-glb-canvas').length : 0
      };
    },
    mto: registry.mto,
    bundle: registry.bundle,
    scene: registry.scene
  });
})(window);
