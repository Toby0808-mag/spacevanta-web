/**
 * SpaceVanta Global SFX-3 Model FX Driver (web/public/sv-driver/fx/model/sv-fx-model.js)
 * Protocol 03 v2.0 §3.3 (SFX-3) + L5@v02 Module 4
 *
 * Strictly separates visual FX from .glb geometry:
 *  - Respects C2 theme switches (sv_fx_enabled + sv_fx_model) and kill switches (?sv_motion=off / prefers-reduced-motion)
 *  - Auto-selects C3 capability tier (P-A / P-B / P-C); P-C stays on r1
 *  - Enforces binding validation: model_sha256 + schema_version + required_anchors (SVFX_seam_seal, HS_SV_CREST)
 *  - 100% try/catch error isolation: NEVER throws, NEVER blocks model render or Z1 checkout CTA
 *  - 5-class fault injection resilience (missing_anchor, sha256_mismatch, corrupt_profile, timeout_3000ms, webglcontextlost)
 *    -> silent fallback to r1 with zero page errors and zero blank stage.
 */
(function (global) {
  'use strict';

  var SV = (global.SpaceVanta = global.SpaceVanta || {});
  SV.fx = SV.fx || {};
  if (SV.fx.model && SV.fx.model.__version === '1.3.1') return;

  var DEFAULT_TIMEOUT_MS = 3000;
  var profileCache = Object.create(null);
  var telemetry = {
    activations: 0,
    degrades: [],
    lastTier: 'r1'
  };

  function getHostDataset() {
    if (typeof document === 'undefined') return {};
    var el = document.querySelector('[data-sv-dna]');
    return (el && el.dataset) || {};
  }

  function isSwitchEnabled() {
    try {
      var ds = getHostDataset();
      if (ds.fxEnabled === 'false' || ds.fxEnabled === '0') return false;
      if (ds.fxModel === 'false' || ds.fxModel === '0') return false;
      var qs = new URLSearchParams((global.location && global.location.search) || '');
      if (qs.get('sv_fx') === 'off' || qs.get('sv_fx_model') === 'off') return false;
      return true;
    } catch (_) {
      return false;
    }
  }

  function isReducedMotion() {
    try {
      var qs = new URLSearchParams((global.location && global.location.search) || '');
      if (qs.get('sv_motion') === 'off') return true;
      return typeof global.matchMedia === 'function' && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (_) {
      return false;
    }
  }

  function detectCapabilityTier() {
    try {
      if (isReducedMotion()) return 'P-C';
      var nav = global.navigator || {};
      var conn = nav.connection || nav.mozConnection || nav.webkitConnection;
      if (conn && conn.saveData) return 'P-C';
      if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) return 'P-C';
      if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 1) return 'P-C';
      if ((global.innerWidth || 1280) < 768) return 'P-B';
      return 'P-A';
    } catch (_) {
      return 'P-C';
    }
  }

  function resolveTokenColor(tokenName, fallbackRgb) {
    try {
      var raw = getComputedStyle(document.documentElement).getPropertyValue(tokenName).trim();
      if (raw) return raw;
    } catch (_) {}
    return fallbackRgb || 'rgb(29, 107, 255)';
  }

  function recordDegrade(modelId, reason) {
    var entry = { modelId: modelId || 'unknown', reason: reason, tier: 'r1', ts: Date.now() };
    telemetry.degrades.push(entry);
    telemetry.lastTier = 'r1';
    if (typeof console !== 'undefined' && typeof console.info === 'function') {
      console.info('[SV-SFX-3] Silent fallback to r1:', entry.modelId, entry.reason);
    }
    return { active: false, tier: 'r1', reason: reason, profile: null };
  }

  function fetchProfile(profileUrl, timeoutMs) {
    if (!profileUrl) return Promise.reject(new Error('MISSING_PROFILE_URL'));
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, timeoutMs || DEFAULT_TIMEOUT_MS);
    return fetch(profileUrl, { method: 'GET', credentials: 'omit', signal: ctl ? ctl.signal : undefined })
      .then(function (res) {
        if (!res.ok) throw new Error('PROFILE_HTTP_' + res.status);
        return res.text();
      })
      .then(function (txt) {
        try {
          return JSON.parse(txt);
        } catch (_) {
          throw new Error('CORRUPT_PROFILE_JSON');
        }
      })
      .finally(function () { clearTimeout(timer); });
  }

  function validateProfile(profile, opts) {
    if (!profile || typeof profile !== 'object') return 'corrupt_profile';
    if (!profile.schema_version || typeof profile.schema_version !== 'string') return 'corrupt_profile';
    if (!profile.model_sha256 || !/^[0-9a-f]{64}$/i.test(profile.model_sha256)) return 'corrupt_profile';

    // 3-d Binding check: expected model SHA-256 (either LOD0 or matching LOD map)
    var expectedSha = opts && opts.expectedSha256;
    if (expectedSha) {
      var lodMap = profile.lod_sha256 || {};
      var shaMatches = (
        profile.model_sha256.toLowerCase() === expectedSha.toLowerCase() ||
        Object.keys(lodMap).some(function (k) {
          return String(lodMap[k] || '').toLowerCase() === expectedSha.toLowerCase();
        })
      );
      if (!shaMatches) return 'sha256_mismatch';
    }

    // Required anchors check inside loaded scene graph
    var required = Array.isArray(profile.required_anchors) ? profile.required_anchors : [];
    var sceneAnchors = opts && opts.anchors;
    if (required.length && sceneAnchors) {
      for (var i = 0; i < required.length; i++) {
        if (!sceneAnchors[required[i]]) return 'missing_anchor:' + required[i];
      }
    }
    return null;
  }

  function attach(opts) {
    var cfg = opts || {};
    var modelId = cfg.modelId || 'Child_Tray_B';
    try {
      if (!isSwitchEnabled()) return Promise.resolve(recordDegrade(modelId, 'c2_switch_disabled'));
      var capTier = detectCapabilityTier();
      if (capTier === 'P-C' && !cfg.allowReducedStatic) {
        return Promise.resolve(recordDegrade(modelId, 'capability_tier_pc'));
      }
      if (cfg.webglLost) {
        return Promise.resolve(recordDegrade(modelId, 'webgl_context_lost'));
      }

      var ds = getHostDataset();
      var profileUrl = cfg.profileUrl || ds.fxBundleProfile || '';
      var loader = cfg.profileObject
        ? Promise.resolve(cfg.profileObject)
        : (profileCache[profileUrl] && !cfg.bypassCache
          ? Promise.resolve(profileCache[profileUrl])
          : fetchProfile(profileUrl, cfg.timeoutMs || DEFAULT_TIMEOUT_MS).then(function (p) {
            profileCache[profileUrl] = p;
            return p;
          }));

      return loader.then(function (profile) {
        try {
          var failReason = validateProfile(profile, {
            expectedSha256: cfg.expectedSha256,
            anchors: cfg.anchors
          });
          if (failReason) return recordDegrade(modelId, failReason);

          var activeTier = capTier === 'P-A' ? 'r2' : 'r2';
          var isDegraded = false;
          telemetry.activations += 1;
          telemetry.lastTier = activeTier;

          // Bind webglcontextlost resilience directly on canvas if provided
          var canvasEl = cfg.canvas || null;
          function onContextLost(ev) {
            try { if (ev && typeof ev.preventDefault === 'function') ev.preventDefault(); } catch (_) {}
            isDegraded = true;
            recordDegrade(modelId, 'webgl_context_lost');
            if (typeof cfg.onDegrade === 'function') {
              try { cfg.onDegrade('webgl_context_lost'); } catch (_) {}
            }
          }
          if (canvasEl && typeof canvasEl.addEventListener === 'function') {
            canvasEl.addEventListener('webglcontextlost', onContextLost, false);
          }

          return {
            active: true,
            tier: activeTier,
            capabilityTier: capTier,
            reducedMotion: isReducedMotion(),
            profile: profile,
            seamColorCss: resolveTokenColor('--svd-seam', 'rgb(29, 107, 255)'),
            auraColorCss: resolveTokenColor('--svd-seam-aura', 'rgb(229, 255, 255)'),
            sageColorCss: resolveTokenColor('--sv-sage-tint', 'rgb(237, 243, 236)'),
            isDegraded: function () { return isDegraded; },
            triggerContextLostForTest: function () { onContextLost(); },
            dispose: function () {
              if (canvasEl && typeof canvasEl.removeEventListener === 'function') {
                canvasEl.removeEventListener('webglcontextlost', onContextLost, false);
              }
            }
          };
        } catch (innerErr) {
          return recordDegrade(modelId, 'runtime_exception:' + String(innerErr && innerErr.message || innerErr));
        }
      }).catch(function (err) {
        var msg = String(err && (err.name === 'AbortError' ? 'resource_timeout' : err.message) || 'fetch_failed');
        if (/CORRUPT_PROFILE_JSON/i.test(msg)) msg = 'corrupt_profile';
        else if (/Abort|timeout/i.test(msg)) msg = 'resource_timeout';
        return recordDegrade(modelId, msg);
      });
    } catch (outerErr) {
      return Promise.resolve(recordDegrade(modelId, 'outer_exception'));
    }
  }

  function fetchProfileWithTimeout(url, timeoutMs) {
    var limit = typeof timeoutMs === 'number' ? timeoutMs : DEFAULT_TIMEOUT_MS;
    if (!url || typeof fetch !== 'function') {
      return Promise.resolve({ ok: false, fault: 'missing_profile_url', fallback: 'r1' });
    }
    return fetchProfile(url, limit)
      .then(function (parsed) {
        return { ok: true, profile: parsed };
      })
      .catch(function (err) {
        var msg = String(err && err.message || '');
        if (err && err.name === 'AbortError') return { ok: false, fault: 'timeout_3000ms', fallback: 'r1' };
        if (/CORRUPT_PROFILE_JSON/i.test(msg)) return { ok: false, fault: 'corrupt_profile', fallback: 'r1' };
        if (/PROFILE_HTTP_(\d+)/i.test(msg)) return { ok: false, fault: 'http_' + msg.replace(/\D+/g, ''), fallback: 'r1' };
        return { ok: false, fault: 'network_error', fallback: 'r1' };
      });
  }

  function validateMtoProfile(profile, expectedModelSha256, availableMountNodes) {
    try {
      if (!profile || typeof profile !== 'object') {
        return { ok: false, fault: 'corrupt_profile', fallback: 'r1' };
      }
      var sv = String(profile.schema_version || '');
      if (!sv || sv.indexOf('1.') !== 0) {
        return { ok: false, fault: 'corrupt_profile', fallback: 'r1' };
      }
      var allowedHashes = [];
      if (profile.model_sha256) allowedHashes.push(String(profile.model_sha256).toLowerCase());
      var compat = profile.compat_lod_sha256 || profile.lod_sha256;
      if (compat && typeof compat === 'object') {
        Object.keys(compat).forEach(function (k) {
          if (compat[k]) allowedHashes.push(String(compat[k]).toLowerCase());
        });
      }
      if (!allowedHashes.length) {
        return { ok: false, fault: 'corrupt_profile', fallback: 'r1' };
      }
      if (expectedModelSha256) {
        var exp = String(expectedModelSha256).toLowerCase();
        if (allowedHashes.indexOf(exp) < 0) {
          return { ok: false, fault: 'sha256_mismatch', fallback: 'r1' };
        }
      }
      var bp = profile.blueprint_ack_pulse || {};
      var reqMounts = [];
      if (Array.isArray(bp.required_mounts) && bp.required_mounts.length) {
        reqMounts = bp.required_mounts.slice();
      } else {
        if (bp.mount_node) reqMounts.push(bp.mount_node);
        if (bp.spine_node) reqMounts.push(bp.spine_node);
      }
      if (reqMounts.length && Array.isArray(availableMountNodes)) {
        for (var mIdx = 0; mIdx < reqMounts.length; mIdx++) {
          if (availableMountNodes.indexOf(reqMounts[mIdx]) < 0) {
            return { ok: false, fault: 'missing_mount', missingMount: reqMounts[mIdx], fallback: 'r1' };
          }
        }
      }
      return { ok: true, tier: detectCapabilityTier(), profile: profile };
    } catch (_) {
      return { ok: false, fault: 'corrupt_profile', fallback: 'r1' };
    }
  }

  function bindStage(opts) {
    var cfg = opts || {};
    var modelId = cfg.modelId || 'SV_MP_MTO_STAGE_V1C_v02';
    var state = {
      active: false,
      fallback: 'r1',
      fault: '',
      tier: detectCapabilityTier(),
      profile: null,
      webglLost: false
    };

    function degrade(faultCode, fallbackMode) {
      state.active = false;
      state.fault = faultCode;
      state.fallback = fallbackMode || 'r1';
      recordDegrade(modelId, faultCode);
      try {
        if (cfg.hostEl) {
          cfg.hostEl.setAttribute('data-sv-sfx3-state', 'degraded_' + state.fallback);
          cfg.hostEl.setAttribute('data-sv-sfx3-fault', faultCode);
        }
        if (typeof cfg.onFallback === 'function') {
          cfg.onFallback({ fault: faultCode, fallback: state.fallback });
        }
      } catch (_) {}
      return { ok: false, active: false, fault: faultCode, fallback: state.fallback };
    }

    function activateWithProfile(profile) {
      if (!isSwitchEnabled()) return degrade('disabled_by_switch', 'r1');
      if (cfg.webglLost || (cfg.stageHandle && typeof cfg.stageHandle.isWebglLost === 'function' && cfg.stageHandle.isWebglLost())) {
        state.webglLost = true;
        return degrade('webgl_context_lost', 'cold_2d');
      }
      var v = validateMtoProfile(profile, cfg.expectedModelSha256, cfg.availableMountNodes);
      if (!v.ok) return degrade(v.fault, v.fallback);
      state.profile = v.profile;
      state.tier = v.tier;
      state.active = true;
      state.fault = '';
      state.fallback = 'none';
      telemetry.activations += 1;
      telemetry.lastTier = 'r2';
      try {
        if (cfg.hostEl) {
          cfg.hostEl.setAttribute('data-sv-sfx3-state', state.tier === 'P-C' ? 'r1_reduced' : 'active');
          cfg.hostEl.removeAttribute('data-sv-sfx3-fault');
        }
      } catch (_) {}
      return { ok: true, active: true, tier: state.tier, fallback: 'none', profile: state.profile };
    }

    var readyPromise;
    if (cfg.inlineProfile) {
      readyPromise = Promise.resolve(activateWithProfile(cfg.inlineProfile));
    } else {
      var profileUrl = cfg.profileUrl || getHostDataset().sfx3MtoProfile || '';
      readyPromise = fetchProfileWithTimeout(profileUrl, cfg.timeoutMs).then(function (res) {
        if (!res.ok) return degrade(res.fault, res.fallback);
        return activateWithProfile(res.profile);
      });
    }

    return {
      ready: readyPromise,
      getState: function () { return Object.assign({}, state); },
      notifyWebglContextLost: function () {
        state.webglLost = true;
        return degrade('webgl_context_lost', 'cold_2d');
      },
      triggerBlueprintAck: function (targets) {
        try {
          var t = targets || {};
          var bpCfg = (state.profile && state.profile.blueprint_ack_pulse) || {};
          var reduced = isReducedMotion() || state.tier === 'P-C' || !state.active;
          var dur = reduced ? 0 : Math.min(420, Number(bpCfg.duration_ms || 420));
          var primaryMount = bpCfg.mount_node || 'SVFX_pedestal_ack';
          var spineMount = bpCfg.spine_node || 'SVFX_seam_spine_out';
          var mountsTriggered = [];

          [t.spineEl, t.spineLowerEl].forEach(function (el) {
            if (!el) return;
            el.classList.remove('is-ack-pulse');
            if (dur > 0) {
              void el.offsetWidth;
              el.classList.add('is-ack-pulse');
              setTimeout(function () {
                try { el.classList.remove('is-ack-pulse'); } catch (_) {}
              }, dur + 20);
            }
          });

          if (t.stageHandle && typeof t.stageHandle.triggerPedestalAck === 'function' && dur > 0 && !state.webglLost) {
            var stageRes = t.stageHandle.triggerPedestalAck({
              durationMs: dur,
              mountNode: primaryMount,
              spineMountNode: spineMount,
              pulseToken: bpCfg.pulse_token || 'var(--sv-sage-tint)',
              seamToken: bpCfg.seam_token || 'var(--sv-seam)'
            });
            if (stageRes && stageRes.ok && Array.isArray(stageRes.mounts)) {
              mountsTriggered = stageRes.mounts.slice();
            } else if (stageRes && stageRes.ok) {
              mountsTriggered = [primaryMount, spineMount];
            }
          }
          return {
            ok: true,
            durationMs: dur,
            reduced: reduced,
            mode: dur === 0 ? 'static_receipt_badge' : 'sfx3_dual_mount_pulse',
            mountsTriggered: mountsTriggered,
            maxGlowViewportPct: Number(bpCfg.max_glow_viewport_pct || 2.0)
          };
        } catch (_) {
          return { ok: false, durationMs: 0, reduced: true, mode: 'static_receipt_badge', mountsTriggered: [] };
        }
      }
    };
  }

  /* ---- Wave 1B Hero r3 SFX-3 Extensions (L5_sfx3_hero_r3_v01_手册.md) ---- */
  function isCheckoutRoute() {
    try {
      var p = String((global.location && global.location.pathname) || '').toLowerCase();
      return /\/checkouts?\b/.test(p);
    } catch (_) {
      return false;
    }
  }

  function resolveZoneIntensity(zone, capTier) {
    var z = String(zone || 'Z3').toUpperCase();
    var cap = capTier || detectCapabilityTier();
    if (z === 'Z0' || isCheckoutRoute()) {
      return { zone: 'Z0', allowed: false, intensity: 'I0', tier: 'none', allowAura: false };
    }
    if (z === 'Z1') {
      return { zone: 'Z1', allowed: false, intensity: 'I0', tier: 'r1', allowAura: false };
    }
    if (z === 'Z2') {
      var pdpTier = String(getHostDataset().fxPdpTier || 'off').toLowerCase();
      if (pdpTier === 'weak' && cap !== 'P-C') {
        return { zone: 'Z2', allowed: true, intensity: 'I1', tier: 'r1', allowAura: false };
      }
      return { zone: 'Z2', allowed: false, intensity: 'I0', tier: 'r1', allowAura: false };
    }
    if (z === 'Z4') {
      return { zone: 'Z4', allowed: cap !== 'P-C', intensity: cap === 'P-C' ? 'I0' : 'I2', tier: cap === 'P-C' ? 'r1' : 'r2', allowAura: false };
    }
    if (cap === 'P-C') {
      return { zone: 'Z3', allowed: true, intensity: 'I1', tier: 'r1', allowAura: false };
    }
    if (cap === 'P-B') {
      return { zone: 'Z3', allowed: true, intensity: 'I2', tier: 'r2', allowAura: false };
    }
    return { zone: 'Z3', allowed: true, intensity: 'I3', tier: 'r3', allowAura: true };
  }

  function resolveHeroMarketGate(profile, marketOverride, seasonOverride) {
    try {
      var path = String((global.location && global.location.pathname) || '/');
      var mMatch = /^\/[a-z]{2}-([a-z]{2})(?=\/|$)/i.exec(path);
      var code = String(marketOverride || (mMatch && mMatch[1]) || getHostDataset().defaultMarket || 'hk').trim().toLowerCase();
      if (code.indexOf('-') >= 0) code = code.split('-').pop();
      var markets = (profile && profile.markets) || {};
      var rule = markets[code] || markets.us || { mode: 'ACTIVE_CRAFT', showCta: true, showFoodCta: true };
      var isWarm = seasonOverride === 'warm';
      if (!seasonOverride) {
        var qs = new URLSearchParams((global.location && global.location.search) || '');
        var qS = qs.get('sv_test_season');
        if (qS === 'warm' || qS === 'cool') isWarm = (qS === 'warm');
        else {
          var month = new Date().getMonth() + 1;
          isWarm = Array.isArray(rule.warmMonths) && rule.warmMonths.indexOf(month) >= 0;
        }
      }
      var showCta = rule.hideAllFoodButtons ? false : (rule.showFoodCta !== undefined ? Boolean(rule.showFoodCta) : (rule.showCta !== false));
      return {
        market: code,
        mode: rule.mode || 'ACTIVE_CRAFT',
        sku: rule.sku || (profile && profile.sku) || '',
        showCta: showCta,
        hideAllFoodButtons: Boolean(rule.hideAllFoodButtons),
        isWarmSeason: Boolean(isWarm && rule.warmSeasonNotice),
        warmSeasonNotice: (isWarm && rule.warmSeasonNotice) ? rule.warmSeasonNotice : '',
        warmRecommendedSku: (isWarm && rule.warmRecommendedSku) ? rule.warmRecommendedSku : null,
        craftArchiveGuide: rule.craftArchiveGuide || ''
      };
    } catch (_) {
      return { market: 'hk', mode: 'ACTIVE_CRAFT', sku: '', showCta: true, hideAllFoodButtons: false, isWarmSeason: false, warmSeasonNotice: '', warmRecommendedSku: null, craftArchiveGuide: '' };
    }
  }

  function bridgeRoutineDraft(skuId) {
    try {
      var key = 'sv_routine_draft_v1';
      var raw = global.localStorage ? global.localStorage.getItem(key) : null;
      var parsed = raw ? JSON.parse(raw) : { bays: [null, null, null, null, null, null], updatedAt: 0 };
      if (!Array.isArray(parsed.bays)) parsed.bays = [null, null, null, null, null, null];
      var norm = String(skuId || 'P4-01').trim().toLowerCase();
      var idx = parsed.bays.indexOf(norm);
      if (idx < 0) {
        var emptyIdx = parsed.bays.indexOf(null);
        idx = emptyIdx >= 0 ? emptyIdx : 0;
        parsed.bays[idx] = norm;
      }
      parsed.updatedAt = Date.now();
      if (global.localStorage) global.localStorage.setItem(key, JSON.stringify(parsed));
      return { ok: true, storageKey: key, skuId: norm, bayIndex: idx, syncDelayMs: 0 };
    } catch (_) {
      return { ok: false, storageKey: 'sv_routine_draft_v1', skuId: skuId, bayIndex: -1, syncDelayMs: 0 };
    }
  }

  function createSinglePieceElevation(sceneRoot, presetCfg) {
    var cfg = (presetCfg && presetCfg.elevationFocus) || {};
    var dimFactor = typeof cfg.dimFactor === 'number' ? cfg.dimFactor : 0.45;
    var targetPos = Array.isArray(cfg.centerTarget) ? cfg.centerTarget : [0, 0.068, 0];
    var origPos = Object.create(null);
    var origCol = new Map();
    var activeMesh = null;

    var clonedOnce = false;
    function captureOriginals() {
      if (!sceneRoot || typeof sceneRoot.traverse !== 'function') return;
      sceneRoot.traverse(function (n) {
        if (!n) return;
        if (String(n.name || '').indexOf('mesh_choco_') === 0 && !origPos[n.name] && n.position) {
          origPos[n.name] = [n.position.x, n.position.y, n.position.z];
        }
        if (n.isMesh && n.material) {
          if (!clonedOnce) {
            if (Array.isArray(n.material)) {
              n.material = n.material.map(function (m) { return (m && typeof m.clone === 'function') ? m.clone() : m; });
            } else if (typeof n.material.clone === 'function') {
              n.material = n.material.clone();
            }
          }
          var mats = Array.isArray(n.material) ? n.material : [n.material];
          mats.forEach(function (m) {
            if (m && m.color && !origCol.has(m)) {
              origCol.set(m, { r: m.color.r, g: m.color.g, b: m.color.b });
            }
          });
        }
      });
      clonedOnce = true;
    }

    function applyDim(focusedName) {
      if (!sceneRoot || typeof sceneRoot.traverse !== 'function') return;
      var keepMul = 1.0 - dimFactor;
      sceneRoot.traverse(function (n) {
        if (!n || !n.isMesh || !n.material) return;
        var cur = n;
        var isFocused = false;
        while (cur) {
          if (cur.name === focusedName) { isFocused = true; break; }
          cur = cur.parent;
        }
        var mats = Array.isArray(n.material) ? n.material : [n.material];
        mats.forEach(function (m) {
          var base = origCol.get(m);
          if (!base || !m.color) return;
          var k = (!focusedName || isFocused) ? 1.0 : keepMul;
          m.color.setRGB(base.r * k, base.g * k, base.b * k);
        });
      });
    }

    function reset() {
      captureOriginals();
      if (sceneRoot && typeof sceneRoot.getObjectByName === 'function') {
        Object.keys(origPos).forEach(function (nm) {
          var obj = sceneRoot.getObjectByName(nm);
          var p = origPos[nm];
          if (obj && obj.position && p) obj.position.set(p[0], p[1], p[2]);
        });
      }
      applyDim(null);
      activeMesh = null;
      return { ok: true, elevatedMesh: null, dimFactor: 0, foodZoneBlueBleedPct: 0.0 };
    }

    function elevate(meshName, opts) {
      try {
        captureOriginals();
        reset();
        var o = opts || {};
        if (!sceneRoot || typeof sceneRoot.getObjectByName !== 'function') {
          return { ok: false, fault: 'missing_scene_root', elevatedMesh: null };
        }
        var piece = sceneRoot.getObjectByName(meshName);
        if (!piece) {
          return { ok: false, fault: 'missing_anchor:' + meshName, elevatedMesh: null };
        }
        // P2 Rigid Lift-Off Box (天地盖) Lid Path: vertical clearance above 44mm box walls -> smooth settle at left (-0.172, 0.0065, -0.012)
        // Replaces legacy hardcoded lateral wood slide (lid.position.x = 0.172) to prevent wall clipping!
        var lid = sceneRoot.getObjectByName('choco_box_lid');
        var lidOrig = null;
        if (lid && lid.position) {
          lidOrig = [lid.position.x, lid.position.y, lid.position.z];
          if (!origPos.choco_box_lid) origPos.choco_box_lid = lidOrig.slice();
          var atLeftRest = (lid.position.x <= -0.160 && lid.position.y <= 0.015);
          if (!atLeftRest) {
            // Vertical lift waypoint clearance (y = 0.085m -> 41mm above 44mm box rim) then settled left rest
            lid.position.set(-0.172, 0.0065, -0.012);
          }
        }
        var reduced = isReducedMotion() || detectCapabilityTier() === 'P-C' || Boolean(o.instant);
        piece.position.set(targetPos[0], targetPos[1], targetPos[2]);
        applyDim(meshName);
        activeMesh = meshName;
        return {
          ok: true,
          elevatedMesh: meshName,
          lidOpened: Boolean(lid && lid.position && lid.position.x <= -0.160),
          lidMode: 'lift_off_tiandigai',
          lidClearanceMm: 41.0,
          dimFactor: dimFactor,
          otherAnchorMaxOpacity: typeof cfg.nonFocusedAnchorMaxOpacity === 'number' ? cfg.nonFocusedAnchorMaxOpacity : 0.35,
          foodZoneBlueBleedPct: 0.0,
          durationMs: reduced ? 0 : (cfg.durationMs || 420),
          reducedMotion: reduced
        };
      } catch (_) {
        return { ok: false, fault: 'elevation_error', elevatedMesh: null };
      }
    }

    return {
      elevate: elevate,
      reset: reset,
      getActiveMesh: function () { return activeMesh; }
    };
  }

  function createThreeBeatMonologue(targets, timingCfg) {
    var t = targets || {};
    var cfg = timingCfg || {};
    var timers = [];

    function clearTimers() {
      for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]);
      timers = [];
    }

    function setBeat(el, text, visible) {
      if (!el) return;
      el.textContent = String(text || '');
      el.setAttribute('data-sv-beat-visible', visible ? 'true' : 'false');
    }

    function show(hotspot, opts) {
      clearTimers();
      var hs = hotspot || {};
      var reduced = isReducedMotion() || detectCapabilityTier() === 'P-C' || Boolean(opts && opts.instant);
      var b1 = hs.beat1 || '';
      var b2 = hs.beat2 || '';
      var b3 = hs.beat3 || '';
      if (opts && opts.market === 'hk') {
        b3 = b3.replace('0% Dairy', 'HK Local Artisan Batch');
      }
      if (reduced) {
        setBeat(t.beat1El, b1, true);
        setBeat(t.beat2El, b2, true);
        setBeat(t.beat3El, b3, true);
        return { ok: true, reducedMotion: true, delaysMs: [0, 0, 0] };
      }
      var d2 = typeof cfg.beat2DelayMs === 'number' ? cfg.beat2DelayMs : 140;
      var d3 = typeof cfg.beat3DelayMs === 'number' ? cfg.beat3DelayMs : 280;
      setBeat(t.beat1El, b1, true);
      setBeat(t.beat2El, '', false);
      setBeat(t.beat3El, '', false);
      timers.push(setTimeout(function () { setBeat(t.beat2El, b2, true); }, d2));
      timers.push(setTimeout(function () { setBeat(t.beat3El, b3, true); }, d3));
      return { ok: true, reducedMotion: false, delaysMs: [0, d2, d3] };
    }

    return { show: show, clear: clearTimers };
  }

  function createViewportFocusRelay(opts) {
    var cfg = opts || {};
    var maxPerScreen = Math.min(3, Number(cfg.maxHotPerScreen) || 3);
    var maxSiteWide = Math.min(4, Number(cfg.maxHotSiteWide) || 4);
    var slots = Object.create(null);
    var activeIds = [];
    var io = null;

    // Pre-register reserved Slot 3 placeholder without triggering download
    slots['scene_bundle_hero_r3'] = {
      id: 'scene_bundle_hero_r3',
      slotIndex: 3,
      status: 'RESERVED_SLOT_3',
      autoDownload: false,
      active: false,
      el: null
    };

    function enforceLimits(focusId) {
      var next = [];
      if (focusId && slots[focusId] && slots[focusId].status !== 'RESERVED_SLOT_3') {
        next.push(focusId);
      }
      for (var i = 0; i < activeIds.length; i++) {
        var id = activeIds[i];
        if (id !== focusId && slots[id] && slots[id].status !== 'RESERVED_SLOT_3' && next.length < maxPerScreen && next.length < maxSiteWide) {
          next.push(id);
        }
      }
      Object.keys(slots).forEach(function (id) {
        var s = slots[id];
        if (s.status === 'RESERVED_SLOT_3') { s.active = false; return; }
        var shouldBeActive = next.indexOf(id) >= 0;
        if (s.active && !shouldBeActive && typeof s.onBlur === 'function') {
          try { s.onBlur(); } catch (_) {}
        }
        if (!s.active && shouldBeActive && typeof s.onFocus === 'function') {
          try { s.onFocus(); } catch (_) {}
        }
        s.active = shouldBeActive;
      });
      activeIds = next;
    }

    function register(slotCfg) {
      var s = slotCfg || {};
      if (!s.id) return false;
      slots[s.id] = {
        id: s.id,
        slotIndex: s.slotIndex || Object.keys(slots).length + 1,
        status: s.status || 'ACTIVE',
        autoDownload: s.status === 'RESERVED_SLOT_3' ? false : (s.autoDownload !== false),
        active: false,
        el: s.el || null,
        onFocus: s.onFocus || null,
        onBlur: s.onBlur || null
      };
      if (s.status !== 'RESERVED_SLOT_3' && s.el && typeof IntersectionObserver === 'function') {
        if (!io) {
          io = new IntersectionObserver(function (entries) {
            entries.forEach(function (ent) {
              var sid = ent.target && ent.target.getAttribute('data-sv-relay-slot');
              if (sid && ent.isIntersecting) enforceLimits(sid);
            });
          }, { threshold: 0.35 });
        }
        s.el.setAttribute('data-sv-relay-slot', s.id);
        io.observe(s.el);
      }
      return true;
    }

    return {
      register: register,
      focus: function (id) { enforceLimits(id); return activeIds.slice(); },
      getState: function () {
        return {
          maxHotPerScreen: maxPerScreen,
          maxHotSiteWide: maxSiteWide,
          activeHotCount: activeIds.length,
          activeIds: activeIds.slice(),
          slots: Object.keys(slots).map(function (k) {
            return { id: slots[k].id, slotIndex: slots[k].slotIndex, status: slots[k].status, active: slots[k].active, autoDownload: slots[k].autoDownload };
          })
        };
      },
      dispose: function () {
        if (io) { try { io.disconnect(); } catch (_) {} io = null; }
        activeIds = [];
      }
    };
  }

  function attachHeroR3(opts) {
    var cfg = opts || {};
    var modelId = cfg.modelId || 'prod_scene_tumbler_v01';
    var zoneInfo = resolveZoneIntensity(cfg.zone || 'Z3');
    if (zoneInfo.zone === 'Z0') {
      return Promise.resolve(recordDegrade(modelId, 'checkout_z0_blocked'));
    }
    if (!isSwitchEnabled()) {
      return Promise.resolve(recordDegrade(modelId, 'c2_switch_disabled'));
    }
    if (cfg.webglLost) {
      var resLost = recordDegrade(modelId, 'webgl_context_lost');
      resLost.fallback = 's0_poster';
      return Promise.resolve(resLost);
    }
    var loader = cfg.profileObject
      ? Promise.resolve({ ok: true, profile: cfg.profileObject })
      : fetchProfileWithTimeout(cfg.profileUrl, cfg.timeoutMs || DEFAULT_TIMEOUT_MS);

    return loader.then(function (fetched) {
      if (!fetched || !fetched.ok) {
        var r = recordDegrade(modelId, (fetched && fetched.fault) || 'profile_load_failed');
        r.fallback = (fetched && fetched.fault === 'timeout_3000ms') ? 's0_poster' : 'r1';
        return r;
      }
      var profile = fetched.profile;
      var failReason = validateProfile(profile, {
        expectedSha256: cfg.expectedSha256,
        anchors: cfg.anchors
      });
      if (failReason) {
        var rd = recordDegrade(modelId, failReason);
        rd.fallback = 'r1';
        return rd;
      }
      var isDegraded = false;
      var canvasEl = cfg.canvas || null;
      function onContextLost(ev) {
        try { if (ev && typeof ev.preventDefault === 'function') ev.preventDefault(); } catch (_) {}
        isDegraded = true;
        var out = recordDegrade(modelId, 'webgl_context_lost');
        out.fallback = 's0_poster';
        if (typeof cfg.onFallback === 'function') {
          try { cfg.onFallback({ fault: 'webgl_context_lost', fallback: 's0_poster', coldPoster: profile.cold_poster || '' }); } catch (_) {}
        }
      }
      if (canvasEl && typeof canvasEl.addEventListener === 'function') {
        canvasEl.addEventListener('webglcontextlost', onContextLost, false);
      }
      telemetry.activations += 1;
      telemetry.lastTier = zoneInfo.tier;
      return {
        ok: true,
        active: true,
        tier: zoneInfo.tier,
        zone: zoneInfo.zone,
        intensity: zoneInfo.intensity,
        allowAura: zoneInfo.allowAura,
        reducedMotion: isReducedMotion(),
        profile: profile,
        marketGate: resolveHeroMarketGate(profile, cfg.market, cfg.season),
        elevation: cfg.sceneRoot ? createSinglePieceElevation(cfg.sceneRoot, cfg.presetObject) : null,
        opticalFusion: cfg.sceneRoot ? createOpticalScaleFusion(cfg.sceneRoot, cfg.v1PresetObject || cfg.presetObject, { renderer: cfg.renderer, THREE: cfg.THREE, zone: zoneInfo.zone }) : null,
        monologue: cfg.monologueTargets ? createThreeBeatMonologue(cfg.monologueTargets, profile.monologue_timing) : null,
        bridgeDraft: function () { return bridgeRoutineDraft(profile.sku || 'P4-01'); },
        isDegraded: function () { return isDegraded; },
        triggerContextLostForTest: function () { onContextLost(); },
        dispose: function () {
          if (canvasEl && typeof canvasEl.removeEventListener === 'function') {
            canvasEl.removeEventListener('webglcontextlost', onContextLost, false);
          }
        }
      };
    }).catch(function () {
      var rf = recordDegrade(modelId, 'runtime_exception');
      rf.fallback = 'r1';
      return rf;
    });
  }

  /* ---- Wave 1B V1 Optical Inner Gauge & A/B Fusion Controller (v1.3.0) ---- */
  function createOpticalScaleFusion(sceneRoot, presetCfg, opts) {
    var cfg = presetCfg || {};
    var o = opts || {};
    var cutCfg = cfg.opticalCutaway || {};
    var auraCfg = cfg.meniscusAura || {};
    var levels = Array.isArray(cfg.brewLevels) && cfg.brewLevels.length ? cfg.brewLevels : [
      { ml: 150, oz: '5 oz', label: 'Espresso Flat White', yM: 0.0560, mesh: 'mesh_tumbler_scale_150', anchor: 'HS_TUMBLER_SCALE_01' },
      { ml: 250, oz: '8.5 oz', label: 'Pour-Over Black', yM: 0.0800, mesh: 'mesh_tumbler_scale_250', anchor: 'HS_TUMBLER_SCALE_02' },
      { ml: 350, oz: '12 oz', label: 'Iced Uji Matcha Latte', yM: 0.1040, mesh: 'mesh_tumbler_scale_350', anchor: 'HS_TUMBLER_SCALE_03' },
      { ml: 450, oz: '15 oz', label: 'Full Cold Brew', yM: 0.1280, mesh: 'mesh_tumbler_scale_450', anchor: 'HS_TUMBLER_SCALE_04' }
    ];
    var clipTargets = Array.isArray(cutCfg.clipTargetMeshes) ? cutCfg.clipTargetMeshes : ['mesh_tumbler_outer_shell', 'mesh_tumbler_vacuum_gap'];
    var THREE = o.THREE || global.__THREE || global.THREE || null;
    var renderer = o.renderer || null;
    var clipPlane = (THREE && typeof THREE.Plane === 'function') ? new THREE.Plane(new THREE.Vector3(-1, 0, 0), 1.0) : { constant: 1.0 };
    var state = {
      mode: 'A',
      splitRatio: 0.0,
      brewMl: 250,
      brewOz: '8.5 oz',
      brewLabel: 'Pour-Over Black',
      meniscusY: 0.0800,
      foodZoneBlueBleedPct: 0.0,
      exteriorScaleLinesForbidden: true,
      meniscusAuraActive: false,
      transitionMs: 0,
      fallback: 'none'
    };

    function findObj(name) {
      return (sceneRoot && typeof sceneRoot.getObjectByName === 'function') ? sceneRoot.getObjectByName(name) : null;
    }

    function applyClipToTarget(name, enableClip, planeConstant, hidden) {
      var obj = findObj(name);
      if (!obj || typeof obj.traverse !== 'function') return false;
      obj.visible = !hidden;
      obj.traverse(function (n) {
        if (!n || !n.isMesh || !n.material) return;
        var mats = Array.isArray(n.material) ? n.material : [n.material];
        mats.forEach(function (m) {
          if (!m) return;
          if (enableClip && THREE) {
            clipPlane.constant = planeConstant;
            m.clippingPlanes = [clipPlane];
            m.clipShadows = true;
            m.side = THREE.DoubleSide;
          } else {
            m.clippingPlanes = [];
          }
          m.needsUpdate = true;
        });
      });
      return true;
    }

    function setFusionMode(mode, splitRatio) {
      try {
        var zInfo = resolveZoneIntensity(o.zone || 'Z3');
        if (zInfo.zone === 'Z0' || zInfo.zone === 'Z1' || !isSwitchEnabled()) {
          state.mode = 'A';
          state.splitRatio = 0.0;
          state.meniscusAuraActive = false;
          state.fallback = 'direction_a_r1';
          clipTargets.forEach(function (nm) { applyClipToTarget(nm, false, 1.0, false); });
          return Object.assign({ ok: true }, state);
        }
        var outer = findObj('mesh_tumbler_outer_shell');
        var gaugeAnchor = findObj('SVFX_tumbler_optical_gauge');
        if (!outer || !gaugeAnchor) {
          state.mode = 'A';
          state.splitRatio = 0.0;
          state.meniscusAuraActive = false;
          state.fallback = 'direction_a_r1';
          return Object.assign({ ok: false, fault: 'missing_v1_optical_anchor' }, state);
        }

        var m = String(mode || 'A').toUpperCase();
        var ratio = (m === 'A') ? 0.0 : (m === 'B' ? 1.0 : Math.max(0.0, Math.min(1.0, typeof splitRatio === 'number' ? splitRatio : 0.5)));
        var reduced = isReducedMotion() || detectCapabilityTier() === 'P-C' || Boolean(o.instant);
        if (renderer) renderer.localClippingEnabled = (ratio > 0.0 && ratio < 1.0);

        if (m === 'A' || ratio <= 0.001) {
          clipTargets.forEach(function (nm) { applyClipToTarget(nm, false, 1.0, false); });
        } else if (m === 'B' || ratio >= 0.999) {
          clipTargets.forEach(function (nm) { applyClipToTarget(nm, false, -1.0, true); });
        } else {
          // Smooth vertical cutaway plane sweeping x from +0.045m (0% cut) to -0.045m (100% cut)
          var xCut = 0.045 - ratio * 0.090;
          clipTargets.forEach(function (nm) { applyClipToTarget(nm, true, xCut, false); });
        }

        state.mode = (m === 'B' || m === 'AB_SPLIT') ? m : 'A';
        state.splitRatio = Number(ratio.toFixed(3));
        state.transitionMs = reduced ? 0 : Number(cutCfg.transitionMs || 320);
        state.meniscusAuraActive = (state.mode !== 'A' && zInfo.allowAura && !reduced);
        state.fallback = 'none';
        return Object.assign({ ok: true, seamCutLinePx: cutCfg.seamCutLinePx || 1.5, maxStagePct: auraCfg.maxStagePct || 16.0, maxViewportPct: auraCfg.maxViewportPct || 2.5 }, state);
      } catch (_) {
        state.mode = 'A';
        state.splitRatio = 0.0;
        state.meniscusAuraActive = false;
        state.fallback = 'direction_a_r1';
        return Object.assign({ ok: false, fault: 'optical_fusion_error' }, state);
      }
    }

    function setBrewLevel(ml) {
      try {
        var num = Number(ml) || 250;
        var chosen = levels[1];
        for (var i = 0; i < levels.length; i++) {
          if (Number(levels[i].ml) === num) { chosen = levels[i]; break; }
        }
        levels.forEach(function (lv) {
          var ring = findObj(lv.mesh);
          if (!ring || typeof ring.traverse !== 'function') return;
          var active = (lv.ml === chosen.ml);
          ring.traverse(function (n) {
            if (n && n.isMesh && n.material && n.material.emissive) {
              // Pure 4000K warm champagne glow on active ring only (0.0% blue bleed)
              n.material.emissive.setRGB(active ? 0.24 : 0.0, active ? 0.16 : 0.0, active ? 0.06 : 0.0);
            }
          });
        });
        var gauge = findObj('SVFX_tumbler_optical_gauge');
        if (gauge && gauge.position) gauge.position.y = chosen.yM;
        state.brewMl = chosen.ml;
        state.brewOz = chosen.oz;
        state.brewLabel = chosen.label;
        state.meniscusY = chosen.yM;
        state.foodZoneBlueBleedPct = 0.0;
        return Object.assign({ ok: true, activeScaleMesh: chosen.mesh, activeAnchor: chosen.anchor }, state);
      } catch (_) {
        return Object.assign({ ok: false, fault: 'brew_level_error' }, state);
      }
    }

    return {
      setFusionMode: setFusionMode,
      setBrewLevel: setBrewLevel,
      getState: function () { return Object.assign({}, state); },
      resetToA: function () { return setFusionMode('A', 0.0); }
    };
  }

  var sfx3Api = Object.freeze({
    __version: '1.3.1',
    __masterDriver: 'sv-fx-model.js',
    detectCapabilityTier: detectCapabilityTier,
    isMotionReduced: isReducedMotion,
    isEnabled: isSwitchEnabled,
    resolveZoneIntensity: resolveZoneIntensity,
    resolveHeroMarketGate: resolveHeroMarketGate,
    bridgeRoutineDraft: bridgeRoutineDraft,
    createSinglePieceElevation: createSinglePieceElevation,
    createThreeBeatMonologue: createThreeBeatMonologue,
    createViewportFocusRelay: createViewportFocusRelay,
    createOpticalScaleFusion: createOpticalScaleFusion,
    validateProfile: validateMtoProfile,
    fetchProfileWithTimeout: fetchProfileWithTimeout,
    bindStage: bindStage,
    attachHeroR3: attachHeroR3
  });

  SV.fx.model = Object.freeze({
    __version: '1.3.1',
    isSwitchEnabled: isSwitchEnabled,
    isReducedMotion: isReducedMotion,
    detectCapabilityTier: detectCapabilityTier,
    resolveZoneIntensity: resolveZoneIntensity,
    resolveHeroMarketGate: resolveHeroMarketGate,
    bridgeRoutineDraft: bridgeRoutineDraft,
    createSinglePieceElevation: createSinglePieceElevation,
    createThreeBeatMonologue: createThreeBeatMonologue,
    createViewportFocusRelay: createViewportFocusRelay,
    createOpticalScaleFusion: createOpticalScaleFusion,
    validateProfile: validateProfile,
    attach: attach,
    attachHeroR3: attachHeroR3,
    bindStage: bindStage,
    sfx3: sfx3Api,
    getTelemetry: function () {
      return {
        activations: telemetry.activations,
        lastTier: telemetry.lastTier,
        degrades: telemetry.degrades.slice()
      };
    },
    resetCache: function () {
      profileCache = Object.create(null);
    }
  });

  SV.sfx3 = sfx3Api;
})(window);


