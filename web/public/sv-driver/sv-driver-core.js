/* ============================================================================
 * Space Vanta Theme v2.0 — Four-Sector Source Driver & R2 Model Bedrock
 * Version: 2.1.0 (L5@v01 + Stress Hardening H-01 ~ H-05)
 * Path: web/public/sv-driver/sv-driver-core.js
 * Implements:
 *   - LOCK-Z0 physical zero intrusion on /checkout*
 *   - Four-sector policy arbitration (business / functional / trust / transaction 4A-4C)
 *   - Four-layer r-series governance (M-P / M-E / W / F) & r3->r2->r1->2D degrade
 *   - H-01: Full 7 named Worker slots + future arbitrary Worker registry
 *           (sv_extra_workers_json / sv_worker_registry_url / origin whitelist /
 *            registerWorker / getEndpoint / fetchWorker / registerAdapter)
 *   - H-02: Dual-stage 4K-12K progressive R2 loader (Stage-A 3000ms hard guard +
 *           Stage-B r4-spatial background upgrade with AbortController hooks)
 *   - H-03: GPU/VRAM capability probe & mobile clamping + pluggable renderer
 *           backend (webgl2 default, webgpu-ready fallback, activeWebGL <= 1)
 *   - H-05: Same-source branch template lifecycle plugin API (registerTemplate)
 *   - Dynamic shipping-intelligence Worker hydration (timeout -> hidden)
 *   - Bundle x MTO 3-Wing Desktop & Mobile 375px Tri-State Sheet controller
 *   - Global bundle_eligible gate & native <dialog> Cart Drawer controller
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) {
    return; /* LOCK-Z0: Physical zero intrusion on /checkout* */
  }

  var SV = (global.SpaceVanta = global.SpaceVanta || {});
  if (SV.driver && SV.driver.version === '2.1.0') return;

  var R2_ALLOWED_ORIGIN = 'https://assets.spacevanta.com/';
  var HARD_TIMEOUT_MS = 3000;
  var STAGE_B_DEFAULT_TIMEOUT_MS = 15000;
  var REMOTE_REGISTRY_TIMEOUT_MS = 2000;
  var DEFAULT_ALLOWED_ORIGINS = 'https://api.spacevanta.com,https://assets.spacevanta.com,https://spacevanta.com,https://*.spacevanta.com,https://space-vanta-*.huzetao.workers.dev';

  var activeWebGL = { stageId: null, backend: 'none', canvas: null, gl: null, viewports: Object.create(null) };
  var pausedStages = Object.create(null);
  var stageBControllers = Object.create(null);
  var cachedGpuProbe = null;

  var runtimeWorkers = Object.create(null);
  var remoteRegistryCache = { url: '', loaded: false, map: Object.create(null), promise: null };
  var adapters = Object.create(null);
  var rendererBackends = Object.create(null);
  var templateRegistry = Object.create(null);
  var mountedTemplates = Object.create(null);

  var WORKER_KEY_ALIASES = {
    'mto': 'mto_status',
    'mto-status': 'mto_status',
    'mto_status': 'mto_status',
    'market': 'festival',
    'market-festival': 'festival',
    'market_festival': 'festival',
    'festival': 'festival',
    'mto-model': 'mto_model',
    'mto_model': 'mto_model',
    'catalog': 'catalog',
    'shipping': 'shipping',
    'bundle': 'bundle',
    'promotion': 'promotion'
  };

  var LOD_RANKS = { '2k': 1, '4k': 2, '8k': 3, '12k': 4 };

  var SECTOR_POLICIES = {
    business: {
      sector: 'business',
      allow3D: true,
      webglBudget: 1,
      rLayer: 'M-E',
      defaultTier: 'r3',
      allowPrivateMotion: true,
      metalMaxPct: { home: 14, bundle: 15, scene: 15, mto: 20, privilege: 12 }
    },
    functional: {
      sector: 'functional',
      allow3D: 'on-demand',
      webglBudget: 1,
      rLayer: 'M-P',
      defaultTier: 'r2',
      allowPrivateMotion: false,
      metalMaxPct: { default: 12 }
    },
    trust: {
      sector: 'trust',
      allow3D: false,
      webglBudget: 0,
      rLayer: 'NONE',
      defaultTier: 'r1',
      allowPrivateMotion: false,
      metalMaxPct: { 'policy-lite': 0, lab: 8, editorial: 0 }
    },
    transaction_4A: {
      sector: 'transaction',
      subLayer: '4A',
      allow3D: 'moderate',
      webglBudget: 1,
      rLayer: 'M-P',
      defaultTier: 'r2',
      allowPrivateMotion: false,
      metalMaxPct: { pdp: 8 },
      enforceBundleEligibleGate: true
    },
    transaction_4B: {
      sector: 'transaction',
      subLayer: '4B',
      allow3D: false,
      webglBudget: 0,
      rLayer: 'NONE',
      defaultTier: 'r1',
      allowPrivateMotion: false,
      metalMaxPct: { cart: 0 },
      enforceBundleEligibleGate: true
    }
  };

  function safe(fn, fallback) {
    try { return fn(); } catch (e) { return fallback; }
  }

  function emit(name, detail) {
    safe(function () {
      global.dispatchEvent(new CustomEvent(name, { detail: detail }));
    }, undefined);
  }

  function prefersReducedMotion() {
    return safe(function () {
      return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }, false);
  }

  function isPageLocalOrigin() {
    return /^(127\.0\.0\.1|localhost)$/i.test((global.location && global.location.hostname) || '');
  }

  function getDnaDataset() {
    var host = document.querySelector('[data-sv-dna]');
    return (host && host.dataset) || {};
  }

  function getPageSectorContext() {
    var main = document.getElementById('MainContent') || document.querySelector('[data-sv-sector]');
    var sector = (main && main.getAttribute('data-sv-sector')) || 'business';
    var subLayer = (main && main.getAttribute('data-sv-sub-layer')) || '';
    var trustMode = (main && main.getAttribute('data-sv-trust-mode')) || '';
    var layout = (main && main.getAttribute('data-sv-layout')) || '';
    var template = (main && main.getAttribute('data-sv-template')) || '';
    var variant = (main && main.getAttribute('data-sv-variant')) || '';
    return {
      sector: sector,
      subLayer: subLayer,
      trustMode: trustMode,
      layout: layout,
      template: template,
      variant: variant
    };
  }

  function getSectorPolicy(sector, subLayer) {
    var s = String(sector || 'business').toLowerCase();
    var sub = String(subLayer || '').toUpperCase();
    if (s === 'trust') return SECTOR_POLICIES.trust;
    if (s === 'functional') return SECTOR_POLICIES.functional;
    if (s === 'transaction') {
      return sub === '4A' ? SECTOR_POLICIES.transaction_4A : SECTOR_POLICIES.transaction_4B;
    }
    return SECTOR_POLICIES.business;
  }

  function resolveTier(policy) {
    if (prefersReducedMotion()) return 'r1';
    if (!policy || !policy.allow3D) return 'r1';
    var q = /[?&]sv_tier=(r3|r2|r1|2d)\b/i.exec((global.location && global.location.search) || '');
    if (q) {
      var forced = q[1].toLowerCase();
      if (forced === '2d') {
        if (SV.ecoStore) SV.ecoStore.setViewMode('2d');
        return 'r1';
      }
      return forced;
    }
    var mem = Number((global.navigator && global.navigator.deviceMemory) || 8);
    var cores = Number((global.navigator && global.navigator.hardwareConcurrency) || 4);
    if (mem <= 2 || cores <= 2) return 'r1';
    if (mem <= 4 || cores <= 4) return policy.defaultTier === 'r3' ? 'r2' : policy.defaultTier;
    return policy.defaultTier || 'r2';
  }

  /* ==========================================================================
   * H-01: Dynamic Worker Registry, Origin Whitelist & Generic fetchWorker()
   * ========================================================================== */
  function normalizeWorkerKey(key) {
    var raw = String(key || '').trim().toLowerCase();
    return WORKER_KEY_ALIASES[raw] || raw;
  }

  function normalizeWorkerConfig(urlOrConfig, source) {
    if (typeof urlOrConfig === 'string') {
      var trimmed = urlOrConfig.trim();
      if (!trimmed) return null;
      return { url: trimmed, source: source, timeoutMs: HARD_TIMEOUT_MS, method: 'GET' };
    }
    if (urlOrConfig && typeof urlOrConfig === 'object' && typeof urlOrConfig.url === 'string') {
      var u = urlOrConfig.url.trim();
      if (!u) return null;
      var t = Number(urlOrConfig.timeoutMs || HARD_TIMEOUT_MS);
      var m = String(urlOrConfig.method || 'GET').toUpperCase();
      return {
        url: u,
        source: source,
        timeoutMs: t > 0 ? Math.min(HARD_TIMEOUT_MS, t) : HARD_TIMEOUT_MS,
        method: (m === 'POST' || m === 'GET') ? m : 'GET'
      };
    }
    return null;
  }

  function matchOriginPattern(parsedUrl, patternRaw) {
    var pat = String(patternRaw || '').trim();
    if (!pat || pat.indexOf('r2.dev') !== -1) return false;
    var schemeMatch = /^(https):\/\/([^/]+)$/i.exec(pat);
    if (!schemeMatch) return false;
    if (parsedUrl.protocol !== 'https:') return false;
    var patHost = schemeMatch[2].toLowerCase();
    var host = parsedUrl.hostname.toLowerCase();
    if (patHost === '*' || patHost.indexOf('..') !== -1) return false;

    /* Exact host match (supports optional :port in pattern via parsed origin) */
    if (patHost.indexOf('*') === -1) {
      return parsedUrl.origin.toLowerCase() === ('https://' + patHost);
    }

    /* Leading subdomain wildcard: *.spacevanta.com */
    if (patHost.indexOf('*.') === 0) {
      var suffix = patHost.slice(1); /* '.spacevanta.com' */
      return host.length > suffix.length && host.slice(-suffix.length) === suffix;
    }

    /* Controlled single-label wildcard e.g. space-vanta-*.huzetao.workers.dev */
    var escaped = patHost.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\\\*/g, '[a-z0-9-]+');
    return safe(function () {
      return new RegExp('^' + escaped + '$', 'i').test(host);
    }, false);
  }

  function isTrustedWorkerUrl(rawUrl) {
    var s = String(rawUrl || '').trim();
    if (!s) return false;
    if (/^(javascript|data|vbscript|file|blob):/i.test(s)) return false;

    var pageOrigin = (global.location && global.location.origin) || 'https://spacevanta.com';
    var parsed = safe(function () { return new URL(s, pageOrigin); }, null);
    if (!parsed) return false;

    /* Permanent security blocklist: *.r2.dev and non-http(s) protocols */
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    if (/(^|\.)r2\.dev$/i.test(parsed.hostname)) return false;

    /* Same-origin paths (e.g. /apps/privilege/...) allowed */
    if (global.location && parsed.origin === global.location.origin) return true;

    /* Local 127.0.0.1 / localhost allowed ONLY when current page runs locally */
    if (isPageLocalOrigin() && (parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost')) {
      return true;
    }

    /* Remote external URLs must be HTTPS and match sv_allowed_worker_origins */
    if (parsed.protocol !== 'https:') return false;
    var ds = getDnaDataset();
    var whitelistStr = (ds.allowedWorkerOrigins && ds.allowedWorkerOrigins.trim()) || DEFAULT_ALLOWED_ORIGINS;
    var patterns = whitelistStr.split(',');
    for (var i = 0; i < patterns.length; i++) {
      if (matchOriginPattern(parsed, patterns[i])) return true;
    }
    return false;
  }

  function readNamedSettingEndpoint(normKey) {
    var ds = getDnaDataset();
    var map = {
      catalog: ds.endpointCatalog || '',
      shipping: ds.endpointShipping || '',
      bundle: ds.endpointBundle || '',
      mto_status: ds.endpointMtoStatus || ds.endpointMto || '',
      promotion: ds.endpointPromotion || '',
      festival: ds.endpointFestival || ds.endpointMarket || '',
      mto_model: ds.endpointMtoModel || ''
    };
    return normalizeWorkerConfig(map[normKey] || '', 'theme_setting');
  }

  function readExtraWorkersMap() {
    var rawText = '';
    var scriptEl = document.querySelector('script[data-sv-extra-workers]');
    if (scriptEl && typeof scriptEl.textContent === 'string' && scriptEl.textContent.trim()) {
      rawText = scriptEl.textContent.trim();
    } else {
      var ds = getDnaDataset();
      rawText = (ds.extraWorkersJson || '').trim();
    }
    if (!rawText) return Object.create(null);
    var parsed = safe(function () { return JSON.parse(rawText); }, null);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return Object.create(null);
    }
    return parsed;
  }

  function ensureRemoteRegistry() {
    var ds = getDnaDataset();
    var regUrl = (ds.workerRegistryUrl || '').trim();
    if (!regUrl) return Promise.resolve(Object.create(null));
    if (remoteRegistryCache.loaded && remoteRegistryCache.url === regUrl) {
      return Promise.resolve(remoteRegistryCache.map);
    }
    if (remoteRegistryCache.promise && remoteRegistryCache.url === regUrl) {
      return remoteRegistryCache.promise;
    }
    if (!isTrustedWorkerUrl(regUrl)) {
      remoteRegistryCache = { url: regUrl, loaded: true, map: Object.create(null), promise: null };
      return Promise.resolve(remoteRegistryCache.map);
    }
    remoteRegistryCache.url = regUrl;
    remoteRegistryCache.promise = fetchJsonWithTimeout(regUrl, REMOTE_REGISTRY_TIMEOUT_MS)
      .then(function (data) {
        var map = (data && typeof data === 'object' && !Array.isArray(data))
          ? (data.workers && typeof data.workers === 'object' ? data.workers : data)
          : Object.create(null);
        remoteRegistryCache = { url: regUrl, loaded: true, map: map, promise: null };
        return map;
      })
      .catch(function () {
        remoteRegistryCache = { url: regUrl, loaded: true, map: Object.create(null), promise: null };
        return remoteRegistryCache.map;
      });
    return remoteRegistryCache.promise;
  }

  function resolveRawWorkerEntry(workerKey) {
    var rawKey = String(workerKey || '').trim();
    var normKey = normalizeWorkerKey(rawKey);
    if (!normKey) return null;

    /* 1. Runtime registerWorker(key, cfg) */
    if (runtimeWorkers[normKey]) return runtimeWorkers[normKey];
    if (runtimeWorkers[rawKey]) return runtimeWorkers[rawKey];

    /* 2. Named theme setting sv_endpoint_<key> */
    var named = readNamedSettingEndpoint(normKey);
    if (named) return named;

    /* 3. Dynamic JSON map sv_extra_workers_json[key] */
    var extraMap = readExtraWorkersMap();
    var extraVal = Object.prototype.hasOwnProperty.call(extraMap, rawKey)
      ? extraMap[rawKey]
      : (Object.prototype.hasOwnProperty.call(extraMap, normKey) ? extraMap[normKey] : null);
    var extraEntry = normalizeWorkerConfig(extraVal, 'extra_workers_json');
    if (extraEntry) return extraEntry;

    /* 4. Remote read-only registry sv_worker_registry_url[key] */
    var regMap = remoteRegistryCache.map || {};
    var regVal = Object.prototype.hasOwnProperty.call(regMap, rawKey)
      ? regMap[rawKey]
      : (Object.prototype.hasOwnProperty.call(regMap, normKey) ? regMap[normKey] : null);
    var regEntry = normalizeWorkerConfig(regVal, 'remote_registry');
    if (regEntry) return regEntry;

    return null;
  }

  function registerWorker(workerKey, urlOrConfig) {
    var normKey = normalizeWorkerKey(workerKey);
    if (!normKey) return false;
    var entry = normalizeWorkerConfig(urlOrConfig, 'runtime');
    if (!entry || !isTrustedWorkerUrl(entry.url)) return false;
    runtimeWorkers[normKey] = entry;
    return true;
  }

  function getEndpoint(workerKey) {
    var entry = resolveRawWorkerEntry(workerKey);
    if (!entry || !isTrustedWorkerUrl(entry.url)) return null;
    return {
      url: entry.url,
      source: entry.source,
      timeoutMs: entry.timeoutMs,
      method: entry.method
    };
  }

  function joinWorkerUrl(baseUrl, subPath, queryObj) {
    var base = String(baseUrl || '').replace(/\/+$/, '');
    var sub = String(subPath || '').trim();
    var joined = base;
    if (sub) {
      if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(sub) || sub.indexOf('//') === 0) {
        joined = sub;
      } else if (sub.charAt(0) === '?') {
        joined = base + sub;
      } else {
        joined = base + '/' + sub.replace(/^\/+/, '');
      }
    }
    if (queryObj && typeof queryObj === 'object') {
      var pageOrigin = (global.location && global.location.origin) || 'https://spacevanta.com';
      var u = safe(function () { return new URL(joined, pageOrigin); }, null);
      if (u) {
        Object.keys(queryObj).forEach(function (k) {
          if (queryObj[k] !== undefined && queryObj[k] !== null && queryObj[k] !== '') {
            u.searchParams.set(k, String(queryObj[k]));
          }
        });
        joined = u.toString();
      }
    }
    return joined;
  }

  function fetchWorker(workerKey, subPath, fetchOpts) {
    fetchOpts = fetchOpts || {};
    var resolveThenFetch = function () {
      var raw = resolveRawWorkerEntry(workerKey);
      if (!raw) {
        return Promise.resolve({ ok: false, status: 0, data: null, reason: 'UNLINKED' });
      }
      if (!isTrustedWorkerUrl(raw.url)) {
        return Promise.resolve({ ok: false, status: 0, data: null, reason: 'UNTRUSTED_ORIGIN' });
      }
      var targetUrl = joinWorkerUrl(raw.url, subPath, fetchOpts.query);
      if (!isTrustedWorkerUrl(targetUrl)) {
        return Promise.resolve({ ok: false, status: 0, data: null, reason: 'UNTRUSTED_ORIGIN' });
      }
      if (typeof fetch !== 'function') {
        return Promise.resolve({ ok: false, status: 0, data: null, reason: 'FETCH_UNAVAILABLE' });
      }

      var timeoutMs = Math.min(HARD_TIMEOUT_MS, Math.max(1, Number(fetchOpts.timeoutMs || raw.timeoutMs || HARD_TIMEOUT_MS)));
      var method = String(fetchOpts.method || raw.method || 'GET').toUpperCase();
      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var timedOut = false;
      var timer = setTimeout(function () {
        timedOut = true;
        if (ctl) ctl.abort();
      }, timeoutMs);

      var finalSignal = ctl ? ctl.signal : undefined;
      if (fetchOpts.signal && ctl) {
        if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.any === 'function') {
          finalSignal = AbortSignal.any([ctl.signal, fetchOpts.signal]);
        } else {
          fetchOpts.signal.addEventListener('abort', function () { ctl.abort(); }, { once: true });
        }
      }

      var init = {
        method: method,
        credentials: fetchOpts.credentials || 'omit',
        headers: fetchOpts.headers || { Accept: 'application/json' },
        signal: finalSignal
      };
      if (fetchOpts.body !== undefined && method !== 'GET' && method !== 'HEAD') {
        init.body = typeof fetchOpts.body === 'string' ? fetchOpts.body : JSON.stringify(fetchOpts.body);
      }

      return fetch(targetUrl, init)
        .then(function (res) {
          clearTimeout(timer);
          if (!res || !res.ok) {
            return { ok: false, status: res ? res.status : 0, data: null, reason: 'HTTP_' + (res ? res.status : 0) };
          }
          var ct = (res.headers && res.headers.get && res.headers.get('content-type')) || '';
          var parsePromise = ct.indexOf('json') !== -1
            ? res.json().catch(function () { return null; })
            : res.text().then(function (txt) { return safe(function () { return JSON.parse(txt); }, txt); }).catch(function () { return null; });
          return parsePromise.then(function (data) {
            return { ok: true, status: res.status, data: data, reason: 'OK' };
          });
        })
        .catch(function (err) {
          clearTimeout(timer);
          var isTimeout = timedOut || (err && (err.name === 'TimeoutError' || err.name === 'AbortError'));
          return { ok: false, status: 0, data: null, reason: isTimeout ? 'TIMEOUT_3000MS' : 'NETWORK_ERROR' };
        });
    };

    var syncEntry = resolveRawWorkerEntry(workerKey);
    var ds = getDnaDataset();
    if (!syncEntry && ds.workerRegistryUrl && !remoteRegistryCache.loaded) {
      return ensureRemoteRegistry().then(resolveThenFetch);
    }
    return resolveThenFetch();
  }

  function registerAdapter(adapterName, adapterFn) {
    var name = String(adapterName || '').trim();
    if (!name || typeof adapterFn !== 'function') return false;
    adapters[name] = adapterFn;
    return true;
  }

  function getAdapter(adapterName) {
    var name = String(adapterName || '').trim();
    return adapters[name] || null;
  }

  /* ==========================================================================
   * H-03: GPU/VRAM Capability Probe & Pluggable Renderer Backend (WebGL2/WebGPU)
   * ========================================================================== */
  function probeRawMaxTextureSize() {
    if (cachedGpuProbe !== null) return cachedGpuProbe;
    cachedGpuProbe = safe(function () {
      var probeCanvas = document.createElement('canvas');
      var gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!gl) return 0;
      var maxTex = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE) || 0);
      var loseExt = gl.getExtension && gl.getExtension('WEBGL_lose_context');
      if (loseExt && typeof loseExt.loseContext === 'function') loseExt.loseContext();
      return maxTex;
    }, 0);
    return cachedGpuProbe;
  }

  function getGpuCapabilities(overrideOpts) {
    var ov = overrideOpts || global.__SV_GPU_PROBE_OVERRIDE__ || {};
    var reduced = ov.prefersReducedMotion !== undefined ? !!ov.prefersReducedMotion : prefersReducedMotion();
    var isMobile = ov.isMobileViewport !== undefined
      ? !!ov.isMobileViewport
      : ((global.innerWidth && global.innerWidth <= 959) || /Mobi|Android|iPhone|iPad|iPod/i.test((global.navigator && global.navigator.userAgent) || ''));
    var devMem = ov.deviceMemoryGb !== undefined
      ? (ov.deviceMemoryGb === null ? null : Number(ov.deviceMemoryGb))
      : ((global.navigator && typeof global.navigator.deviceMemory === 'number') ? Number(global.navigator.deviceMemory) : null);
    var maxTex = ov.maxTextureSize !== undefined ? Number(ov.maxTextureSize) : probeRawMaxTextureSize();

    var maxLod = '4k';
    var maxLodLabel = '2k_or_4k_compressed';
    var maxLodRank = 2;
    var allowR4 = false;

    if (reduced || maxTex === 0) {
      maxLod = '2d_static';
      maxLodLabel = '2d_static';
      maxLodRank = 0;
      allowR4 = false;
    } else if (isMobile || maxTex <= 4096 || (devMem !== null && devMem <= 4)) {
      maxLod = maxTex <= 2048 ? '2k' : '4k';
      maxLodLabel = '2k_or_4k_compressed';
      maxLodRank = maxTex <= 2048 ? 1 : 2;
      allowR4 = false;
    } else if (!isMobile && maxTex >= 16384 && (devMem === null || devMem >= 8)) {
      maxLod = '12k';
      maxLodLabel = '12k';
      maxLodRank = 4;
      allowR4 = true;
    } else if (!isMobile && maxTex >= 8192 && (devMem === null || devMem >= 8)) {
      maxLod = '8k';
      maxLodLabel = '8k';
      maxLodRank = 3;
      allowR4 = true;
    }

    return {
      maxTextureSize: maxTex,
      deviceMemoryGb: devMem,
      isMobileViewport: isMobile,
      prefersReducedMotion: reduced,
      max_lod: maxLod,
      max_lod_label: maxLodLabel,
      max_lod_rank: maxLodRank,
      allow_r4_spatial: allowR4
    };
  }

  function registerRendererBackend(id, factoryFn) {
    var key = String(id || '').trim().toLowerCase();
    if (!key || (typeof factoryFn !== 'function' && !(factoryFn && typeof factoryFn.create === 'function'))) {
      return false;
    }
    rendererBackends[key] = factoryFn;
    return true;
  }

  function backendSupported(id) {
    var entry = rendererBackends[id];
    if (!entry) return false;
    if (id === 'webgpu' && !(global.navigator && global.navigator.gpu)) return false;
    if (typeof entry === 'object' && typeof entry.supports === 'function') {
      return !!safe(function () { return entry.supports(); }, false);
    }
    return true;
  }

  function resolvePreferredBackend(preferredId) {
    var pref = String(preferredId || '').trim().toLowerCase();
    if (pref && backendSupported(pref)) return pref;
    if (rendererBackends.webgpu && backendSupported('webgpu')) return 'webgpu';
    if (rendererBackends.webgl2 && backendSupported('webgl2')) return 'webgl2';
    return 'none';
  }

  function getActiveBackend() {
    if (activeWebGL.stageId && activeWebGL.backend && activeWebGL.backend !== 'none') {
      return activeWebGL.backend;
    }
    return resolvePreferredBackend();
  }

  /* Built-in default WebGL2 backend factory */
  registerRendererBackend('webgl2', {
    supports: function () { return true; },
    create: function (canvas, opts) {
      opts = opts || {};
      var gl = safe(function () {
        return canvas.getContext('webgl2', { alpha: true, antialias: true }) ||
               canvas.getContext('webgl', { alpha: true, antialias: true });
      }, null);
      if (!gl && !opts.allowHeadlessCanvasFallback) return null;
      return { gl: gl, backend: 'webgl2' };
    },
    dispose: function (ctx) {
      safe(function () {
        if (ctx && ctx.gl && typeof ctx.gl.getExtension === 'function') {
          var ext = ctx.gl.getExtension('WEBGL_lose_context');
          if (ext && typeof ext.loseContext === 'function') ext.loseContext();
        }
      }, undefined);
    }
  });

  function cancelStageB(stageId, reason) {
    if (stageId) {
      var rec = stageBControllers[stageId];
      if (rec) {
        rec.reason = reason || 'ABORTED';
        safe(function () { rec.controller.abort(); }, undefined);
        delete stageBControllers[stageId];
      }
      return;
    }
    Object.keys(stageBControllers).forEach(function (sid) {
      cancelStageB(sid, reason);
    });
  }

  function releaseActiveWebGL() {
    if (!activeWebGL.stageId) return;
    cancelStageB(activeWebGL.stageId, 'WEBGL_RELEASED');
    var backendEntry = rendererBackends[activeWebGL.backend];
    if (backendEntry && typeof backendEntry === 'object' && typeof backendEntry.dispose === 'function') {
      backendEntry.dispose(activeWebGL);
    } else {
      safe(function () {
        if (activeWebGL.gl && typeof activeWebGL.gl.getExtension === 'function') {
          var ext = activeWebGL.gl.getExtension('WEBGL_lose_context');
          if (ext && typeof ext.loseContext === 'function') ext.loseContext();
        }
      }, undefined);
    }
    activeWebGL = { stageId: null, backend: 'none', canvas: null, gl: null, viewports: Object.create(null) };
  }

  function getWebGLContextCount() {
    return activeWebGL.stageId ? 1 : 0;
  }

  function acquireViewport(stageEl, opts) {
    opts = opts || {};
    if (!stageEl) return { ok: false, reason: 'MISSING_MOUNT', backend: 'none', webglActive: getWebGLContextCount() };
    var stageId = String(opts.stageId || stageEl.getAttribute('data-sv-stage-id') || 'default-stage');
    var chosen = resolvePreferredBackend(opts.backend);
    if (chosen === 'none') {
      return { ok: false, reason: 'NO_RENDERER_BACKEND', backend: 'none', webglActive: 0 };
    }

    /* Single-context scissor reuse if explicitly requested and active context exists */
    if (opts.sharedScissor && activeWebGL.stageId && activeWebGL.backend === chosen) {
      activeWebGL.viewports[stageId] = { stageEl: stageEl, acquiredAt: Date.now() };
      return {
        ok: true,
        stageId: stageId,
        backend: chosen,
        shared: true,
        canvas: activeWebGL.canvas,
        gl: activeWebGL.gl,
        webglActive: getWebGLContextCount()
      };
    }

    /* Hard single active WebGL context pool: release previous context before creating next */
    releaseActiveWebGL();
    var canvas = stageEl.querySelector('canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      stageEl.appendChild(canvas);
    }

    var entry = rendererBackends[chosen];
    var created = typeof entry === 'function'
      ? safe(function () { return entry(canvas, opts); }, null)
      : safe(function () { return entry.create(canvas, opts); }, null);

    /* Fallback to webgl2 if custom backend (e.g. webgpu) returned null */
    if (!created && chosen !== 'webgl2' && rendererBackends.webgl2) {
      chosen = 'webgl2';
      created = safe(function () { return rendererBackends.webgl2.create(canvas, opts); }, null);
    }
    if (!created) {
      return { ok: false, reason: 'WEBGL_CONTEXT_LOST', backend: chosen, webglActive: 0 };
    }

    var viewports = Object.create(null);
    viewports[stageId] = { stageEl: stageEl, acquiredAt: Date.now() };
    activeWebGL = {
      stageId: stageId,
      backend: chosen,
      canvas: canvas,
      gl: created.gl || null,
      viewports: viewports
    };
    return {
      ok: true,
      stageId: stageId,
      backend: chosen,
      shared: false,
      canvas: canvas,
      gl: activeWebGL.gl,
      webglActive: getWebGLContextCount()
    };
  }

  function releaseViewport(stageEl) {
    if (!stageEl) return false;
    var stageId = stageEl.getAttribute('data-sv-stage-id') || '';
    if (stageId && activeWebGL.viewports && activeWebGL.viewports[stageId]) {
      delete activeWebGL.viewports[stageId];
      cancelStageB(stageId, 'VIEWPORT_RELEASED');
    }
    if (!stageId || activeWebGL.stageId === stageId || Object.keys(activeWebGL.viewports || {}).length === 0) {
      releaseActiveWebGL();
    }
    return true;
  }

  /* ==========================================================================
   * H-02: Dual-Stage R2 Model Loader (Stage-A 3000ms Guard + Stage-B r4-spatial)
   * ========================================================================== */
  function triggerStageFallback(stageEl, stageId, reason) {
    cancelStageB(stageId, reason);
    if (stageEl) {
      stageEl.setAttribute('data-sv-stage-state', 'fallback-2d');
      stageEl.setAttribute('data-sv-fallback-reason', reason);
      var canvas = stageEl.querySelector('canvas');
      if (canvas) canvas.hidden = true;
      var fb = stageEl.querySelector('[data-sv-stage-fallback]');
      if (fb) fb.hidden = false;
    }
    if (activeWebGL.stageId === stageId) releaseActiveWebGL();
    emit('sv:driver:fallback', { stageId: stageId, reason: reason, tier: '2d' });
    return { ok: false, fallback: '2d', reason: reason };
  }

  function fetchJsonWithTimeout(url, timeoutMs, extraOpts) {
    extraOpts = extraOpts || {};
    var ms = timeoutMs || HARD_TIMEOUT_MS;
    if (typeof fetch !== 'function') {
      return Promise.reject(new Error('FETCH_UNAVAILABLE'));
    }
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timedOut = false;
    var timer = setTimeout(function () {
      timedOut = true;
      if (ctl) ctl.abort();
    }, ms);

    var signal = ctl ? ctl.signal : undefined;
    if (extraOpts.signal && ctl) {
      if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.any === 'function') {
        signal = AbortSignal.any([ctl.signal, extraOpts.signal]);
      } else {
        extraOpts.signal.addEventListener('abort', function () { ctl.abort(); }, { once: true });
      }
    }

    var init = { method: 'GET', credentials: 'omit', signal: signal };
    if (extraOpts.priority) init.priority = extraOpts.priority;

    return fetch(url, init)
      .then(function (res) {
        clearTimeout(timer);
        if (!res || !res.ok) throw new Error('HTTP_' + (res ? res.status : 0));
        return res.json();
      })
      .catch(function (err) {
        clearTimeout(timer);
        if (timedOut || (err && err.name === 'TimeoutError')) {
          throw new Error(ms <= HARD_TIMEOUT_MS ? 'TIMEOUT_3000MS' : 'TIMEOUT_STAGE_B');
        }
        if (err && err.name === 'AbortError') {
          throw new Error(extraOpts.abortReason || 'ABORTED');
        }
        throw err;
      });
  }

  function isValidR2Url(url, allowLocalTest) {
    var s = String(url || '').trim();
    if (!s) return false;
    if (/(^|\.)r2\.dev\b/i.test(s)) return false;
    if (s.indexOf(R2_ALLOWED_ORIGIN) === 0) return true;
    if (allowLocalTest && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//i.test(s)) return true;
    return false;
  }

  function selectProgressiveLod(manifest, caps, allowLocal) {
    var tiers = Array.isArray(manifest.lod_tiers) ? manifest.lod_tiers : [];
    var lodUrls = (manifest.lod_urls && typeof manifest.lod_urls === 'object') ? manifest.lod_urls : {};
    var highestDeclaredRank = 0;
    var chosenTier = '';
    var chosenRank = 0;

    tiers.forEach(function (t) {
      var key = String(t || '').trim().toLowerCase();
      var rank = LOD_RANKS[key] || 0;
      if (rank > highestDeclaredRank) highestDeclaredRank = rank;
      if (rank > 0 && rank <= caps.max_lod_rank && rank >= chosenRank) {
        chosenRank = rank;
        chosenTier = key;
      }
    });

    var clamped = highestDeclaredRank > caps.max_lod_rank;
    var url = '';
    if (chosenTier && lodUrls[chosenTier]) {
      url = lodUrls[chosenTier];
    } else if (!clamped && manifest.hi_res_url) {
      url = manifest.hi_res_url;
    }

    if (url && !isValidR2Url(url, allowLocal)) {
      return { eligible: false, reason: 'UNTRUSTED_R2_ORIGIN', targetLod: '', clamped: clamped, url: '' };
    }
    if (!chosenTier || !url) {
      return { eligible: false, reason: clamped ? 'CLAMPED_NO_SAFE_LOD' : 'NO_HI_RES_URL', targetLod: chosenTier, clamped: clamped, url: '' };
    }
    return { eligible: true, targetLod: chosenTier, clamped: clamped, url: url };
  }

  function launchStageBProgressive(stageEl, stageId, manifest, caps, allowLocal, opts) {
    cancelStageB(stageId, 'SUPERSEDED');
    if (!manifest || manifest.progressive_hi_res !== true) {
      return { scheduled: false, targetLod: null, clamped: false, promise: Promise.resolve({ ok: false, skipped: true, reason: 'NOT_PROGRESSIVE' }) };
    }
    if (document.documentElement.getAttribute('data-sv-view-mode') === '2d' || caps.max_lod === '2d_static') {
      return { scheduled: false, targetLod: null, clamped: true, promise: Promise.resolve({ ok: false, skipped: true, reason: '2D_OR_REDUCED_MOTION' }) };
    }

    var sel = selectProgressiveLod(manifest, caps, allowLocal);
    if (!sel.eligible) {
      stageEl.setAttribute('data-sv-hi-res-state', 'clamped-skip');
      return {
        scheduled: false,
        targetLod: sel.targetLod || caps.max_lod,
        clamped: sel.clamped,
        promise: Promise.resolve({ ok: false, skipped: true, clamped: sel.clamped, maxLod: caps.max_lod, reason: sel.reason })
      };
    }

    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var rec = { controller: ctl, reason: '', stageId: stageId };
    if (ctl) stageBControllers[stageId] = rec;

    var timeoutMs = Math.max(HARD_TIMEOUT_MS + 1000, Number(opts.stageBTimeoutMs || manifest.stage_b_timeout_ms || STAGE_B_DEFAULT_TIMEOUT_MS));
    var t0 = Date.now();
    stageEl.setAttribute('data-sv-hi-res-state', 'loading');
    stageEl.setAttribute('data-sv-hi-res-target', sel.targetLod);

    var fetchTask = function () {
      return fetchJsonWithTimeout(sel.url, timeoutMs, {
        signal: ctl ? ctl.signal : undefined,
        priority: 'low',
        abortReason: 'STAGE_B_ABORTED'
      }).then(function (payload) {
        if (stageBControllers[stageId] === rec) delete stageBControllers[stageId];
        var elapsed = Date.now() - t0;
        var tierTag = caps.allow_r4_spatial && (sel.targetLod === '8k' || sel.targetLod === '12k') ? 'r4-spatial' : 'r2-clamped';
        stageEl.setAttribute('data-sv-lod-active', sel.targetLod);
        stageEl.setAttribute('data-sv-hi-res-state', 'ready');
        stageEl.setAttribute('data-sv-spatial-tier', tierTag);
        emit('sv:driver:stage-b-ready', {
          stageId: stageId,
          lod: sel.targetLod,
          tier: tierTag,
          clamped: sel.clamped,
          elapsedMs: elapsed
        });
        return {
          ok: true,
          stageId: stageId,
          lod: sel.targetLod,
          tier: tierTag,
          clamped: sel.clamped,
          elapsedMs: elapsed,
          data: payload,
          stageARemainsReady: stageEl.getAttribute('data-sv-stage-state') === 'ready'
        };
      }).catch(function (err) {
        if (stageBControllers[stageId] === rec) delete stageBControllers[stageId];
        var abortReason = rec.reason || (err && err.message) || 'STAGE_B_FAILED';
        var wasAborted = !!(ctl && ctl.signal && ctl.signal.aborted);
        /* Stage-B failure NEVER degrades or flickers an already-ready Stage-A */
        stageEl.setAttribute('data-sv-hi-res-state', wasAborted ? 'aborted' : 'skipped');
        emit('sv:driver:stage-b-aborted', {
          stageId: stageId,
          lod: sel.targetLod,
          aborted: wasAborted,
          reason: abortReason,
          stageARemainsReady: stageEl.getAttribute('data-sv-stage-state') === 'ready'
        });
        return {
          ok: false,
          aborted: wasAborted,
          lod: sel.targetLod,
          clamped: sel.clamped,
          reason: abortReason,
          stageARemainsReady: stageEl.getAttribute('data-sv-stage-state') === 'ready'
        };
      });
    };

    return {
      scheduled: true,
      targetLod: sel.targetLod,
      clamped: sel.clamped,
      promise: fetchTask()
    };
  }

  function loadR2Model(opts) {
    opts = opts || {};
    var stageId = String(opts.stageId || 'default-stage');
    var stageEl = opts.stageEl || document.querySelector('[data-sv-stage-id="' + stageId + '"]');
    var ctx = getPageSectorContext();
    var policy = getSectorPolicy(opts.sector || ctx.sector, opts.subLayer || ctx.subLayer);

    if (!policy.allow3D || policy.webglBudget === 0) {
      return Promise.resolve(triggerStageFallback(stageEl, stageId, 'SECTOR_3D_FORBIDDEN'));
    }
    if (!stageEl) {
      return Promise.resolve(triggerStageFallback(null, stageId, 'MISSING_MOUNT'));
    }
    if (opts.requireHotspot && !stageEl.querySelector('[data-sv-hotspot]')) {
      return Promise.resolve(triggerStageFallback(stageEl, stageId, 'MISSING_MOUNT'));
    }

    var allowLocal = isPageLocalOrigin();
    var manifestUrl = opts.manifestUrl || '';
    var profileUrl = opts.profileUrl || '';
    if (manifestUrl && !isValidR2Url(manifestUrl, allowLocal)) {
      return Promise.resolve(triggerStageFallback(stageEl, stageId, 'MALFORMED_CONFIG'));
    }

    var timeoutMs = Math.min(HARD_TIMEOUT_MS, Number(opts.timeoutMs || HARD_TIMEOUT_MS));
    var checks = [];
    if (manifestUrl) checks.push(fetchJsonWithTimeout(manifestUrl, timeoutMs));
    else checks.push(Promise.resolve(opts.manifestData || { sha256: opts.expectedSha256 || 'stage1-bedrock-stub', r_tier: policy.defaultTier }));

    if (profileUrl) checks.push(fetchJsonWithTimeout(profileUrl, timeoutMs));
    else checks.push(Promise.resolve(opts.profileData || { model_sha256: opts.expectedSha256 || '', schema_version: '2.0.0' }));

    var stageAStart = Date.now();
    return Promise.all(checks).then(function (pair) {
      var manifest = pair[0];
      var profile = pair[1];
      if (!manifest || typeof manifest !== 'object' || !profile || typeof profile !== 'object') {
        return triggerStageFallback(stageEl, stageId, 'MALFORMED_CONFIG');
      }
      if (manifest.sha256 && profile.model_sha256 && manifest.sha256 !== profile.model_sha256) {
        return triggerStageFallback(stageEl, stageId, 'SHA256_MISMATCH');
      }
      if (opts.simulateWebGLLoss) {
        return triggerStageFallback(stageEl, stageId, 'WEBGL_CONTEXT_LOST');
      }

      /* Optional Stage-A lightweight r1 payload check within same 3000ms budget */
      var stageAPromise = Promise.resolve(null);
      if (manifest.stage_a_url) {
        if (!isValidR2Url(manifest.stage_a_url, allowLocal)) {
          return triggerStageFallback(stageEl, stageId, 'MALFORMED_CONFIG');
        }
        var remaining = Math.max(100, timeoutMs - (Date.now() - stageAStart));
        stageAPromise = fetchJsonWithTimeout(manifest.stage_a_url, remaining);
      }

      return stageAPromise.then(function () {
        /* Single WebGL Context Pool Enforcement via Pluggable Renderer Backend */
        var vp = acquireViewport(stageEl, {
          stageId: stageId,
          backend: opts.backend,
          allowHeadlessCanvasFallback: opts.allowHeadlessCanvasFallback
        });
        if (!vp.ok) {
          return triggerStageFallback(stageEl, stageId, vp.reason || 'WEBGL_CONTEXT_LOST');
        }

        if (vp.canvas) {
          vp.canvas.hidden = false;
          vp.canvas.addEventListener('webglcontextlost', function (e) {
            if (e && typeof e.preventDefault === 'function') e.preventDefault();
            triggerStageFallback(stageEl, stageId, 'WEBGL_CONTEXT_LOST');
          }, { once: true });
        }

        var caps = getGpuCapabilities(opts.gpuProbeOverride);
        stageEl.setAttribute('data-sv-stage-state', 'ready');
        stageEl.setAttribute('data-sv-lod-active', 'r1');
        stageEl.setAttribute('data-sv-backend', vp.backend);
        stageEl.removeAttribute('data-sv-fallback-reason');
        var fb = stageEl.querySelector('[data-sv-stage-fallback]');
        if (fb) fb.hidden = true;
        bindVisibilityPause(stageEl, stageId);

        var stageAElapsed = Date.now() - stageAStart;
        var stageB = launchStageBProgressive(stageEl, stageId, manifest, caps, allowLocal, opts);

        emit('sv:driver:stage-ready', {
          stageId: stageId,
          backend: vp.backend,
          webglActive: getWebGLContextCount(),
          tier: document.documentElement.getAttribute('data-sv-fx-tier'),
          stageAElapsedMs: stageAElapsed,
          stageBScheduled: stageB.scheduled,
          stageBTargetLod: stageB.targetLod
        });
        return {
          ok: true,
          stageId: stageId,
          backend: vp.backend,
          webglActive: getWebGLContextCount(),
          lod: 'r1',
          stageAElapsedMs: stageAElapsed,
          gpuCapabilities: caps,
          stageBScheduled: stageB.scheduled,
          stageBTargetLod: stageB.targetLod,
          stageBClamped: stageB.clamped,
          stageBPromise: stageB.promise
        };
      });
    }).catch(function (err) {
      var msg = (err && err.message) || 'MALFORMED_CONFIG';
      var reason = msg === 'TIMEOUT_3000MS' ? 'TIMEOUT_3000MS' : 'MALFORMED_CONFIG';
      return triggerStageFallback(stageEl, stageId, reason);
    });
  }

  function bindVisibilityPause(stageEl, stageId) {
    if (!stageEl || stageEl.getAttribute('data-sv-vis-bound') === 'true') return;
    stageEl.setAttribute('data-sv-vis-bound', 'true');
    if ('contentVisibility' in document.documentElement.style) {
      stageEl.addEventListener('contentvisibilityautostatechange', function (e) {
        pausedStages[stageId] = !!(e && e.skipped);
        stageEl.setAttribute('data-sv-render-paused', pausedStages[stageId] ? 'true' : 'false');
        if (pausedStages[stageId]) cancelStageB(stageId, 'OUT_OF_VIEWPORT');
      });
    } else if (typeof IntersectionObserver === 'function') {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          pausedStages[stageId] = !entry.isIntersecting;
          stageEl.setAttribute('data-sv-render-paused', pausedStages[stageId] ? 'true' : 'false');
          if (pausedStages[stageId]) cancelStageB(stageId, 'OUT_OF_VIEWPORT');
        });
      }, { rootMargin: '200px' });
      io.observe(stageEl);
    }
  }

  /* Global Stage-B Abort Hooks: visibilitychange / pagehide / 2D List View toggle */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) cancelStageB(null, 'PAGE_HIDDEN');
  });
  global.addEventListener('pagehide', function () {
    cancelStageB(null, 'ROUTE_LEAVE');
    Object.keys(mountedTemplates).forEach(function (tid) { unmountTemplate(tid); });
  });
  global.addEventListener('sv:eco:change', function (e) {
    var st = e && e.detail && e.detail.state;
    if (st && st.view_mode === '2d') {
      cancelStageB(null, 'SWITCHED_TO_2D');
    }
  });

  /* ==========================================================================
   * H-05: Same-Source Branch Template Plugin Lifecycle (registerTemplate)
   * ========================================================================== */
  function buildTemplateContext(templateId, rootEl) {
    var main = document.getElementById('MainContent') || document.querySelector('[data-sv-sector]');
    var sector = rootEl.getAttribute('data-sv-sector') || (main && main.getAttribute('data-sv-sector')) || 'business';
    var layout = rootEl.getAttribute('data-sv-layout') || (main && main.getAttribute('data-sv-layout')) || '';
    var variant = rootEl.getAttribute('data-sv-variant') || (main && main.getAttribute('data-sv-variant')) || 'default';
    return Object.freeze({
      templateId: templateId,
      rootEl: rootEl,
      sector: sector,
      layout: layout,
      variant: variant,
      store: SV.ecoStore || null,
      fetchWorker: fetchWorker,
      loadR2Model: loadR2Model,
      acquireViewport: acquireViewport,
      releaseViewport: releaseViewport
    });
  }

  function unmountTemplate(templateId) {
    var tid = String(templateId || '').trim();
    var inst = mountedTemplates[tid];
    if (!inst) return false;
    delete mountedTemplates[tid];
    if (inst.storeListener) {
      global.removeEventListener('sv:eco:change', inst.storeListener);
      global.removeEventListener('sv:eco:slice', inst.storeListener);
    }
    if (inst.hotspotListener && inst.ctx && inst.ctx.rootEl) {
      inst.ctx.rootEl.removeEventListener('click', inst.hotspotListener);
    }
    if (inst.hooks && typeof inst.hooks.unmount === 'function') {
      safe(function () { inst.hooks.unmount(inst.ctx); }, undefined);
    }
    return true;
  }

  function mountTemplateIfPresent(templateId) {
    var tid = String(templateId || '').trim();
    var hooks = templateRegistry[tid];
    if (!hooks) return false;
    var rootEl = document.querySelector('[data-sv-template="' + tid.replace(/"/g, '') + '"]');
    if (!rootEl) return false;
    if (mountedTemplates[tid]) unmountTemplate(tid);

    var ctx = buildTemplateContext(tid, rootEl);
    var inst = { hooks: hooks, ctx: ctx, storeListener: null, hotspotListener: null };

    if (typeof hooks.onStoreUpdate === 'function') {
      inst.storeListener = function (e) {
        var payload = (e && e.detail) || (SV.ecoStore ? SV.ecoStore.getState() : {});
        safe(function () { hooks.onStoreUpdate(payload, ctx); }, undefined);
      };
      global.addEventListener('sv:eco:change', inst.storeListener);
      global.addEventListener('sv:eco:slice', inst.storeListener);
    }

    if (typeof hooks.onHotspot === 'function') {
      inst.hotspotListener = function (e) {
        var btn = e && e.target && e.target.closest ? e.target.closest('[data-sv-hotspot]') : null;
        if (!btn) return;
        safe(function () {
          hooks.onHotspot({
            hotspotId: btn.getAttribute('data-sv-hotspot') || '',
            skuId: btn.getAttribute('data-sv-sku') || '',
            element: btn
          }, ctx);
        }, undefined);
      };
      rootEl.addEventListener('click', inst.hotspotListener);
    }

    mountedTemplates[tid] = inst;
    if (typeof hooks.mount === 'function') {
      safe(function () { hooks.mount(ctx); }, undefined);
    }
    return true;
  }

  function registerTemplate(templateId, hooks) {
    var tid = String(templateId || '').trim();
    if (!tid || !hooks || typeof hooks !== 'object') {
      return { ok: false, reason: 'INVALID_TEMPLATE' };
    }
    templateRegistry[tid] = hooks;
    var mounted = document.readyState !== 'loading' ? mountTemplateIfPresent(tid) : false;
    return { ok: true, templateId: tid, mounted: mounted };
  }

  function mountTemplates() {
    Object.keys(templateRegistry).forEach(function (tid) {
      if (!mountedTemplates[tid]) mountTemplateIfPresent(tid);
    });
  }

  /* ==========================================================================
   * Dynamic Shipping Intelligence Hydration & Global Shell Controls
   * ========================================================================== */
  function hideAllDynamicShipping() {
    var nodes = document.querySelectorAll('[data-sv-shipping-dynamic]');
    Array.prototype.forEach.call(nodes, function (el) { el.hidden = true; });
  }

  function renderDynamicShipping(data) {
    var nodes = document.querySelectorAll('[data-sv-shipping-dynamic]');
    if (!data || typeof data !== 'object' || data.ddp_included !== true) {
      hideAllDynamicShipping();
      return;
    }
    var store = SV.ecoStore;
    var market = store ? store.getState().market : 'en-us';
    var fmt = function (minor) { return store ? store.formatMoney(minor, market) : ''; };

    Array.prototype.forEach.call(nodes, function (el) {
      var slotType = el.getAttribute('data-sv-shipping-dynamic');
      if (slotType === 'ddp-eta' && data.eta_regular_days) {
        var isTopbar = !!(el.closest && el.closest('.sv-ddp-topbar'));
        el.textContent = isTopbar
          ? (' · Est. ' + data.eta_regular_days + ' days')
          : ('DDP Tax-Included · Est. ' + data.eta_regular_days + ' days');
        el.hidden = false;
      } else if (slotType === 'fsp-track' && typeof data.free_sea_threshold_minor === 'number') {
        var summary = store ? store.getBoxSummary() : { subtotal_minor: 0 };
        var ratio = Math.min(1, Math.max(0, summary.subtotal_minor / Math.max(1, data.free_sea_threshold_minor)));
        var fill = el.querySelector('.sv-fsp-fill');
        var track = el.querySelector('.sv-fsp-track');
        var label = el.querySelector('[data-sv-fsp-label]');
        if (fill) fill.style.transform = 'scaleX(' + ratio.toFixed(3) + ')';
        if (track && ratio >= 1 && !prefersReducedMotion()) {
          track.classList.add('is-sweeping');
          setTimeout(function () { track.classList.remove('is-sweeping'); }, 600);
        }
        if (label) {
          var rem = Math.max(0, data.free_sea_threshold_minor - summary.subtotal_minor);
          label.textContent = rem === 0
            ? 'Free Sea DDP unlocked'
            : ('Add ' + fmt(rem) + ' more for Free Sea DDP');
        }
        el.hidden = false;
      } else if (slotType === 'air-copay' && typeof data.air_copay_minor === 'number') {
        el.textContent = 'Optional Air Upgrade: +' + fmt(data.air_copay_minor);
        el.hidden = false;
      } else {
        el.hidden = true;
      }
    });
  }

  function normalizeShippingPayload(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var ddpIncluded = raw.ddp_included === true || raw.dutiesTaxesIncluded === true;
    if (!ddpIncluded) return null;
    return Object.assign({}, raw, {
      ddp_included: true,
      eta_regular_days: raw.eta_regular_days || raw.etaText || (raw.standard && raw.standard.etaText) || '',
      free_sea_threshold_minor: typeof raw.free_sea_threshold_minor === 'number'
        ? raw.free_sea_threshold_minor
        : (typeof raw.freeShippingThresholdMinor === 'number' ? raw.freeShippingThresholdMinor : undefined),
      air_copay_minor: typeof raw.air_copay_minor === 'number'
        ? raw.air_copay_minor
        : (typeof raw.airUpgradeMinor === 'number' ? raw.airUpgradeMinor : undefined)
    });
  }

  function hydrateShipping(opts) {
    opts = opts || {};
    var host = document.querySelector('[data-sv-dna]');
    var endpoint = opts.endpoint || (host && host.dataset && host.dataset.endpointShipping) || '';
    if (!endpoint) {
      if (SV.ecoStore) SV.ecoStore.setShippingQuote(null);
      hideAllDynamicShipping();
      return Promise.resolve({ ok: false, reason: 'NO_ENDPOINT', hidden: true });
    }
    var store = SV.ecoStore;
    var st = store ? store.getState() : { market: 'en-us' };
    var meta = store ? store.getMarketMeta(st.market) : { code: 'us', currency: 'USD' };
    var summary = store ? store.getBoxSummary() : { subtotal_minor: 0, has_mto_express: false };
    var base = endpoint.replace(/\/+$/, '');
    var timeoutMs = Math.min(HARD_TIMEOUT_MS, Number(opts.timeoutMs || HARD_TIMEOUT_MS));

    var requestPromise;
    if (opts.url) {
      requestPromise = fetchJsonWithTimeout(opts.url, timeoutMs);
    } else if (opts.method === 'GET') {
      var getUrl = base + '/v2/shipping/quote?market=' + encodeURIComponent(st.market) +
        '&pre_discount_minor=' + encodeURIComponent(summary.subtotal_minor) +
        '&has_mto_express=' + (summary.has_mto_express ? 'true' : 'false') +
        '&has_mto_bespoke=false';
      requestPromise = fetchJsonWithTimeout(getUrl, timeoutMs);
    } else {
      /* Align with live shipping-intelligence Worker contract (POST /quote, contracts/ENDPOINTS.md) */
      var postUrl = base + '/quote';
      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var timedOut = false;
      var timer = setTimeout(function () { timedOut = true; if (ctl) ctl.abort(); }, timeoutMs);
      requestPromise = fetch(postUrl, {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          country: (meta.code || 'us').toUpperCase(),
          market: st.market,
          currency: meta.currency || 'USD',
          subtotalMinor: summary.subtotal_minor,
          pre_discount_minor: summary.subtotal_minor,
          has_mto_express: summary.has_mto_express,
          has_mto_bespoke: false
        }),
        signal: ctl ? ctl.signal : undefined
      }).then(function (res) {
        clearTimeout(timer);
        if (!res || !res.ok) throw new Error('HTTP_' + (res ? res.status : 0));
        return res.json();
      }).catch(function (err) {
        clearTimeout(timer);
        if (timedOut || (err && (err.name === 'AbortError' || err.name === 'TimeoutError'))) {
          throw new Error('TIMEOUT_3000MS');
        }
        throw err;
      });
    }

    return requestPromise
      .then(function (raw) {
        var data = normalizeShippingPayload(raw);
        if (!data) {
          if (SV.ecoStore) SV.ecoStore.setShippingQuote(null);
          hideAllDynamicShipping();
          return { ok: false, reason: 'EMPTY_PAYLOAD', hidden: true };
        }
        if (SV.ecoStore) SV.ecoStore.setShippingQuote(data);
        renderDynamicShipping(data);
        return { ok: true, data: data, hidden: false };
      })
      .catch(function (err) {
        if (SV.ecoStore) SV.ecoStore.setShippingQuote(null);
        hideAllDynamicShipping();
        return { ok: false, reason: (err && err.message) || 'TIMEOUT_3000MS', hidden: true };
      });
  }

  function applyBundleEligibilityGates() {
    var gates = document.querySelectorAll('[data-sv-bundle-gate]');
    Array.prototype.forEach.call(gates, function (el) {
      var eligible = el.getAttribute('data-sv-bundle-eligible') === 'true';
      var ft = (el.getAttribute('data-sv-fulfillment-type') || 'regular').toLowerCase();
      var allowed = eligible && ft !== 'mto_bespoke';
      el.hidden = !allowed;
    });
  }

  function initMotionReveals(policy) {
    var nodes = document.querySelectorAll('[data-sv-fx="typo-curtain"], [data-sv-fx="typo-stagger"]');
    if (!nodes.length) return;
    if (!policy.allowPrivateMotion || prefersReducedMotion() || document.documentElement.getAttribute('data-sv-fx-tier') === 'r1') {
      Array.prototype.forEach.call(nodes, function (n) { n.classList.add('is-revealed'); });
      return;
    }
    if (typeof IntersectionObserver !== 'function') {
      Array.prototype.forEach.call(nodes, function (n) { n.classList.add('is-revealed'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    Array.prototype.forEach.call(nodes, function (n) {
      if (n.getAttribute('data-sv-lcp') === 'true') {
        n.classList.add('is-revealed');
      } else {
        io.observe(n);
      }
    });
  }

  function bindStudioControls() {
    var studios = document.querySelectorAll('[data-sv-spatial-studio]');
    Array.prototype.forEach.call(studios, function (studio) {
      if (studio.getAttribute('data-sv-studio-bound') === 'true') return;
      studio.setAttribute('data-sv-studio-bound', 'true');

      var rightRail = studio.querySelector('[data-sv-studio-right]');
      var leftInfo = studio.querySelector('[data-sv-studio-left]');
      var center = studio.querySelector('[data-sv-studio-center]');

      /* Desktop collapse/expand right rail */
      var collapseBtn = studio.querySelector('[data-sv-rail-collapse]');
      if (collapseBtn) {
        collapseBtn.addEventListener('click', function () {
          var next = studio.getAttribute('data-sv-right-collapsed') !== 'true';
          studio.setAttribute('data-sv-right-collapsed', next ? 'true' : 'false');
          collapseBtn.setAttribute('aria-expanded', next ? 'false' : 'true');
          collapseBtn.textContent = next ? '+' : 'Hide';
        });
      }

      /* Mobile 375px Tri-State Bottom Sheet toggle (collapsed <-> expanded) */
      var sheetToggle = studio.querySelector('[data-sv-sheet-toggle]');
      if (sheetToggle && rightRail) {
        sheetToggle.addEventListener('click', function () {
          var cur = rightRail.getAttribute('data-sv-sheet-state') || 'collapsed';
          var next = cur === 'collapsed' ? 'expanded' : 'collapsed';
          rightRail.setAttribute('data-sv-sheet-state', next);
          sheetToggle.setAttribute('aria-expanded', next === 'expanded' ? 'true' : 'false');
          sheetToggle.textContent = next === 'expanded' ? 'Collapse' : 'Expand';
          if (leftInfo && next === 'expanded') leftInfo.setAttribute('data-sv-open', 'false');
        });
      }

      /* Mobile 3D touch-engage guard (pan-y default prevents scroll-jacking) */
      var engageBtn = studio.querySelector('[data-sv-3d-engage-btn]');
      if (engageBtn && center) {
        engageBtn.addEventListener('click', function () {
          var engaged = center.getAttribute('data-sv-3d-engaged') === 'true';
          var next = !engaged;
          center.setAttribute('data-sv-3d-engaged', next ? 'true' : 'false');
          engageBtn.setAttribute('aria-pressed', next ? 'true' : 'false');
          engageBtn.textContent = next ? 'Exit 3D Orbit (Enable Scroll)' : 'Interact with 3D Stage';
        });
      }

      /* View mode toggle (3D <-> 2D List View) */
      var viewToggle = studio.querySelector('[data-sv-view-toggle]');
      if (viewToggle) {
        viewToggle.addEventListener('click', function () {
          var cur = document.documentElement.getAttribute('data-sv-view-mode') || '3d';
          var next = cur === '2d' ? '3d' : '2d';
          if (SV.ecoStore) SV.ecoStore.setViewMode(next);
          else document.documentElement.setAttribute('data-sv-view-mode', next);
          if (next === '2d') cancelStageB(null, 'SWITCHED_TO_2D');
          viewToggle.setAttribute('aria-pressed', next === '2d' ? 'true' : 'false');
          viewToggle.textContent = next === '2d' ? 'Return to 3D Stage' : 'List View (2D)';
        });
      }

      /* Hotspot clicks -> open Desktop Left-Wing Info / Mobile Inspector Sheet */
      var hotspots = studio.querySelectorAll('[data-sv-hotspot]');
      Array.prototype.forEach.call(hotspots, function (btn) {
        btn.addEventListener('click', function () {
          Array.prototype.forEach.call(hotspots, function (b) { b.setAttribute('aria-pressed', 'false'); });
          btn.setAttribute('aria-pressed', 'true');
          var item = {
            sku_id: btn.getAttribute('data-sv-sku') || 'slot-item',
            title: btn.getAttribute('data-sv-title') || btn.textContent.trim(),
            fulfillment_type: btn.getAttribute('data-sv-fulfillment-type') || 'regular',
            bundle_eligible: btn.getAttribute('data-sv-bundle-eligible') === 'true',
            subtitle: btn.getAttribute('data-sv-subtitle') || ''
          };
          if (SV.ecoStore) SV.ecoStore.openInspector(item);
          if (leftInfo) {
            var titleEl = leftInfo.querySelector('[data-sv-inspector-title]');
            var subEl = leftInfo.querySelector('[data-sv-inspector-subtitle]');
            if (titleEl) titleEl.textContent = item.title;
            if (subEl) subEl.textContent = item.subtitle;
            leftInfo.setAttribute('data-sv-open', 'true');
            if (rightRail) rightRail.setAttribute('data-sv-sheet-state', 'collapsed');
          }
        });
      });

      /* Close left-wing inspector */
      var closeInfo = studio.querySelector('[data-sv-inspector-close]');
      if (closeInfo && leftInfo) {
        closeInfo.addEventListener('click', function () {
          leftInfo.setAttribute('data-sv-open', 'false');
          Array.prototype.forEach.call(hotspots, function (b) { b.setAttribute('aria-pressed', 'false'); });
          if (SV.ecoStore) SV.ecoStore.closeInspector();
        });
      }

      /* Rail tab switching */
      var tabs = studio.querySelectorAll('[data-sv-rail-tab]');
      var panels = studio.querySelectorAll('[data-sv-rail-panel]');
      Array.prototype.forEach.call(tabs, function (tab) {
        tab.addEventListener('click', function () {
          var target = tab.getAttribute('data-sv-rail-tab');
          Array.prototype.forEach.call(tabs, function (t) {
            t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
          });
          Array.prototype.forEach.call(panels, function (p) {
            p.hidden = p.getAttribute('data-sv-rail-panel') !== target;
          });
        });
      });
    });
  }

  function bindGlobalShellControls() {
    /* Market switcher */
    var marketSel = document.querySelector('[data-sv-market-select]');
    if (marketSel && SV.ecoStore) {
      marketSel.value = SV.ecoStore.getState().market;
      marketSel.addEventListener('change', function () {
        SV.ecoStore.setMarket(marketSel.value);
        hydrateShipping();
      });
    }

    /* Native <dialog> Cart Drawer */
    var drawer = document.querySelector('dialog[data-sv-cart-drawer]');
    var openBtns = document.querySelectorAll('[data-sv-cart-open]');
    var closeBtns = document.querySelectorAll('[data-sv-cart-close]');
    if (drawer) {
      Array.prototype.forEach.call(openBtns, function (btn) {
        btn.addEventListener('click', function () {
          if (typeof drawer.showModal === 'function' && !drawer.open) drawer.showModal();
          else drawer.setAttribute('open', '');
        });
      });
      Array.prototype.forEach.call(closeBtns, function (btn) {
        btn.addEventListener('click', function () {
          if (typeof drawer.close === 'function' && drawer.open) drawer.close();
          else drawer.removeAttribute('open');
        });
      });
      drawer.addEventListener('click', function (e) {
        if (e.target === drawer && typeof drawer.close === 'function') drawer.close();
      });
    }

    /* Sync cart count badges */
    function updateCounts() {
      if (!SV.ecoStore) return;
      var count = SV.ecoStore.getCartCount();
      var summary = SV.ecoStore.getBoxSummary();
      Array.prototype.forEach.call(document.querySelectorAll('[data-sv-cart-count]'), function (el) {
        el.textContent = String(count);
      });
      Array.prototype.forEach.call(document.querySelectorAll('[data-sv-box-count]'), function (el) {
        el.textContent = summary.count + '/' + summary.max_slots;
      });
      Array.prototype.forEach.call(document.querySelectorAll('[data-sv-box-total]'), function (el) {
        el.textContent = summary.formatted_total;
      });
    }
    updateCounts();
    global.addEventListener('sv:eco:change', updateCounts);
  }

  function boot() {
    var ctx = getPageSectorContext();
    var policy = getSectorPolicy(ctx.sector, ctx.subLayer);
    var tier = resolveTier(policy);
    document.documentElement.setAttribute('data-sv-fx-tier', tier);
    document.documentElement.setAttribute('data-sv-sector-active', policy.sector);

    /* Hard enforce zero WebGL inside trust or cart (4B) */
    if (!policy.allow3D || policy.webglBudget === 0) {
      releaseActiveWebGL();
      Array.prototype.forEach.call(document.querySelectorAll('[data-sv-stage="3d-primary"]'), function (st) {
        st.hidden = true;
      });
    }

    applyBundleEligibilityGates();
    initMotionReveals(policy);
    bindStudioControls();
    bindGlobalShellControls();
    hideAllDynamicShipping();
    mountTemplates();

    emit('sv:driver:ready', {
      version: '2.1.0',
      sector: policy.sector,
      subLayer: policy.subLayer || '',
      layout: ctx.layout,
      template: ctx.template,
      variant: ctx.variant,
      tier: tier,
      webglBudget: policy.webglBudget,
      backend: getActiveBackend()
    });
  }

  SV.driver = global.SVDriver = {
    version: '2.1.0',
    R2_ALLOWED_ORIGIN: R2_ALLOWED_ORIGIN,
    HARD_TIMEOUT_MS: HARD_TIMEOUT_MS,
    STAGE_B_DEFAULT_TIMEOUT_MS: STAGE_B_DEFAULT_TIMEOUT_MS,
    getSectorPolicy: getSectorPolicy,
    getPageSectorContext: getPageSectorContext,
    resolveTier: resolveTier,
    /* H-01: Dynamic Worker Registry & Adapters */
    isTrustedWorkerUrl: isTrustedWorkerUrl,
    registerWorker: registerWorker,
    getEndpoint: getEndpoint,
    fetchWorker: fetchWorker,
    ensureRemoteRegistry: ensureRemoteRegistry,
    registerAdapter: registerAdapter,
    getAdapter: getAdapter,
    /* H-02 & H-03: 4K-12K Dual-Stage Progressive & Pluggable Renderer Backend */
    getGpuCapabilities: getGpuCapabilities,
    registerRendererBackend: registerRendererBackend,
    getActiveBackend: getActiveBackend,
    acquireViewport: acquireViewport,
    releaseViewport: releaseViewport,
    getWebGLContextCount: getWebGLContextCount,
    releaseActiveWebGL: releaseActiveWebGL,
    cancelStageB: cancelStageB,
    loadR2Model: loadR2Model,
    /* H-05: Same-Source Branch Template Plugin API */
    registerTemplate: registerTemplate,
    unmountTemplate: unmountTemplate,
    mountTemplates: mountTemplates,
    /* Shipping & Gates */
    hydrateShipping: hydrateShipping,
    hideAllDynamicShipping: hideAllDynamicShipping,
    applyBundleEligibilityGates: applyBundleEligibilityGates,
    boot: boot
  };

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})(window);
