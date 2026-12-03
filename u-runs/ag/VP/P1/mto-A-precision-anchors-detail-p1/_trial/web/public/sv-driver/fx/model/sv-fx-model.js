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
  if (SV.fx.model && SV.fx.model.__version === '1.2.0') return;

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

  var sfx3Api = Object.freeze({
    __version: '1.2.0',
    __masterDriver: 'sv-fx-model.js',
    detectCapabilityTier: detectCapabilityTier,
    isMotionReduced: isReducedMotion,
    isEnabled: isSwitchEnabled,
    validateProfile: validateMtoProfile,
    fetchProfileWithTimeout: fetchProfileWithTimeout,
    bindStage: bindStage
  });

  SV.fx.model = Object.freeze({
    __version: '1.2.0',
    isSwitchEnabled: isSwitchEnabled,
    isReducedMotion: isReducedMotion,
    detectCapabilityTier: detectCapabilityTier,
    validateProfile: validateProfile,
    attach: attach,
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
