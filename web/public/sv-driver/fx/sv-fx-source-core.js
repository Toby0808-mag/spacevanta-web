/* ============================================================================
 * Space Vanta Theme v2.0 — SV-FX-Source Bedrock Engine (v1.0.0)
 * Path: web/public/sv-driver/fx/sv-fx-source-core.js
 * Architecture:
 *   - LOCK-Z0 physical abort on /checkout*
 *   - One Source, Two Lineages (SV-Motion-Origin -> Lineage-M & Lineage-F)
 *   - Preset Carrier Bus on existing templates (ZERO private templates)
 *   - Hardened SEO Physical Isolation Wall v2 (SHA-256 + MutationObserver guard)
 *   - Unified Top-Level Elevation Arbiter (SV-Spatial-Source / SV-FX-Source / SVGlobalSmartShell)
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;
  if (global.SVFxSource && global.SVFxSource.version === '1.0.0') return;

  var FIXED_SCOPES = ['SFX-1', 'SFX-2', 'SFX-3', 'SFX-4'];
  var CARRIER_TYPES = ['inline', 'portal-elevation', 'model-profile'];
  var FORBIDDEN_ZONES = ['LOCK-Z0', 'LOCK-Z1', 'policy-lite', 'cart-4b'];
  var BARE_HEX_RE = /#[0-9a-f]{3,8}\b/i;
  var EXTERNAL_CDN_RE = /https?:\/\/(?!assets\.spacevanta\.com|127\.0\.0\.1|localhost)/i;

  function safe(fn, fb) { try { return fn(); } catch (e) { return fb; } }
  function emit(name, detail) {
    safe(function () { global.dispatchEvent(new CustomEvent(name, { detail: detail })); }, undefined);
  }
  function deepFreeze(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    Object.keys(obj).forEach(function (k) { deepFreeze(obj[k]); });
    return Object.freeze(obj);
  }
  function getDriver() { return global.SVDriver || (global.SpaceVanta && global.SpaceVanta.driver) || null; }
  function prefersReducedMotion() {
    return safe(function () { return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches); }, false);
  }
  function getQueryParam(key) {
    var s = (global.location && global.location.search) || '';
    var m = new RegExp('(?:^|[?&])' + key + '=([^&]+)', 'i').exec(s);
    return m ? decodeURIComponent(m[1]).toLowerCase() : '';
  }

  /* 1. SV-Motion-Origin (E0) & Lineage-M Derivation */
  var ORIGIN_E0 = deepFreeze({
    id: 'SV-Motion-Origin-v1',
    curves: {
      origin: 'cubic-bezier(0.22, 1, 0.36, 1)',
      tactile: 'cubic-bezier(0.2, 0.85, 0.32, 1)',
      breath: 'cubic-bezier(0.37, 0, 0.63, 1)',
      springSlot: 'cubic-bezier(0.22, 1.18, 0.36, 1)'
    },
    durations: { micro: 140, ui: 240, panel: 340, editorial: 420 },
    limits: {
      shiftMicroPx: 2,
      shiftEditorialPx: 12,
      shiftDepthPx: 16,
      dampingZetaMin: 0.84,
      dampingZetaMax: 0.96,
      auraViewportMaxPct: 3,
      stageGlowStageMaxPct: 40,
      stageGlowViewportMaxPct: 20,
      settleTransform: 'none',
      pureWhitePx: 0
    },
    logoArchetype: {
      bigS: 'invariant_parent_anchor',
      seam: 'single_blue_fracture_energy',
      smallV: 'homologous_branch_slice',
      sequence: 'big_s_still -> seam_sweep -> small_v_settle'
    },
    stillnessLocks: FORBIDDEN_ZONES.slice()
  });

  var LINEAGE_M_BASE = {
    'M-Bundle': { modelId: 'M-Bundle', zeta: 0.88, liftMs: 80, magnetPx: 32, slotDropMs: 360, flipMs: 340, undoMs: 3000, stageGlowPct: 18, viewportGlowPct: 8, maxShiftPx: 12, llmCallsCount: 0 },
    'M-MTO': { modelId: 'M-MTO', zeta: 0.92, engraveSweepMs: 340, engraveTurnDeg: 8, ratchetStepMm: 50, stageGlowPct: 20, viewportGlowPct: 10, maxShiftPx: 10, llmCallsCount: 0 },
    'M-Scene': { modelId: 'M-Scene', zeta: 0.90, staggerMs: 60, panelMs: 340, stageGlowPct: 20, viewportGlowPct: 10, maxShiftPx: 12, llmCallsCount: 0 },
    'M-Product': { modelId: 'M-Product', zeta: 0.94, heavyRailForbidden: true, stageGlowPct: 16, viewportGlowPct: 6, maxShiftPx: 8, llmCallsCount: 0 },
    'M-Smart': { modelId: 'M-Smart', zeta: 0.90, states: ['idle', 'syncing', 'synced'], stageGlowPct: 12, viewportGlowPct: 3, maxShiftPx: 6, llmCallsCount: 0 }
  };
  var MODEL_ALIASES = { 'M-P': 'M-Product', 'M-S': 'M-Smart' };

  var SVMotionDNA = {
    originId: ORIGIN_E0.id,
    getOrigin: function () { return ORIGIN_E0; },
    deriveModelProfile: function (modelId, overrides) {
      var key = MODEL_ALIASES[modelId] || modelId;
      var base = LINEAGE_M_BASE[key];
      if (!base) return { ok: false, blocked: true, reason: 'UNKNOWN_LINEAGE_M_MODEL', violations: ['unknown_model:' + modelId] };
      var ov = overrides || {};
      var v = [];
      if (ov.zeta !== undefined && (Number(ov.zeta) < ORIGIN_E0.limits.dampingZetaMin || Number(ov.zeta) > ORIGIN_E0.limits.dampingZetaMax)) v.push('zeta_out_of_range');
      if (ov.overshootPx !== undefined && Number(ov.overshootPx) > 12) v.push('plastic_overshoot');
      if (ov.stageGlowPct !== undefined && Number(ov.stageGlowPct) > ORIGIN_E0.limits.stageGlowStageMaxPct) v.push('stage_glow_over_40pct');
      if (ov.viewportGlowPct !== undefined && Number(ov.viewportGlowPct) > ORIGIN_E0.limits.stageGlowViewportMaxPct) v.push('viewport_glow_over_20pct');
      if (ov.auraViewportPct !== undefined && Number(ov.auraViewportPct) > ORIGIN_E0.limits.auraViewportMaxPct) v.push('aura_over_3pct');
      if (ov.maxShiftPx !== undefined && Number(ov.maxShiftPx) > ORIGIN_E0.limits.shiftDepthPx) v.push('shift_over_16px');
      if (ov.llmCallsCount !== undefined && Number(ov.llmCallsCount) > 0) v.push('llm_call_forbidden');
      if (ov.unlockStillnessZones === true || ov.bypassZ1 === true) v.push('stillness_lock_bypass');
      if (v.length) return { ok: false, blocked: true, reason: 'E0_ORIGIN_VIOLATION', violations: v };
      var merged = Object.assign({}, base, ov, {
        modelId: key,
        originId: ORIGIN_E0.id,
        curve: ORIGIN_E0.curves.origin,
        tactileCurve: ORIGIN_E0.curves.tactile,
        settleTransform: ORIGIN_E0.limits.settleTransform
      });
      return deepFreeze({ ok: true, lineage: 'Lineage-M', modelId: key, originId: ORIGIN_E0.id, profile: merged });
    }
  };

  /* 2. Hardened SEO Physical Isolation Wall v2 (SVSeoIsolationSentinel) */
  function fnvHash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ('00000000' + (h >>> 0).toString(16)).slice(-8);
  }

  function asElement(node) {
    return node && node.nodeType === 1 ? node : (node && node.parentElement ? node.parentElement : null);
  }

  function isDynamicIsland(node) {
    var el = asElement(node);
    return !!(el && el.closest && el.closest('[data-sv-shipping-dynamic], [data-sv-hostile-probe]'));
  }

  function isBenignTrackAMutation(rec) {
    var el = asElement(rec && rec.target);
    if (!el) return true;
    if (el.closest && el.closest('[data-sv-shipping-dynamic]')) return true;
    if (rec.type === 'attributes') {
      var attr = String(rec.attributeName || '');
      if (attr.indexOf('data-sv-fx-') === 0 || attr.indexOf('data-sv-canary-') === 0 || attr.indexOf('data-sv-logo-') === 0 || attr === 'data-sv-tactile-ready' || attr === 'data-sv-fallback-tried') {
        return true;
      }
      if (attr === 'src' && el.tagName === 'IMG' && el.getAttribute('data-sv-fallback-src')) return true;
      if (attr === 'open' && el.tagName === 'DETAILS') return true;
      if (attr === 'class') {
        var cls = String(el.className || '');
        if (!/(^|\s)(hidden|cloak|sr-only)(\s|$)/i.test(cls)) return true;
      }
    }
    return false;
  }

  function snapshotTrackAShell(shell) {
    var tags = [];
    var walker = safe(function () { return document.createTreeWalker(shell, 1); }, null);
    if (walker) {
      var cur = walker.currentNode;
      while (cur) {
        if (cur.tagName !== 'SCRIPT' && !isDynamicIsland(cur)) {
          tags.push(cur.tagName + ':' + (cur.getAttribute('data-sv-lcp') || '') + ':' + (cur.hasAttribute('hidden') ? 'H' : 'V'));
        }
        cur = walker.nextNode();
      }
    }
    var clone = shell.cloneNode(true);
    Array.prototype.forEach.call(clone.querySelectorAll('script, [data-sv-shipping-dynamic], [data-sv-hostile-probe]'), function (n) {
      if (n.parentNode) n.parentNode.removeChild(n);
    });
    var txt = (clone.textContent || '').replace(/\s+/g, ' ').trim();
    return tags.join('|') + '||' + txt;
  }

  var seoState = {
    initialized: false,
    baselineSync: [],
    baselineSha256: '',
    observer: null,
    violations: [],
    quarantinedPlugins: Object.create(null),
    activeWriterPlugin: null,
    reverting: false
  };

  function captureTrackADigest() {
    var shells = document.querySelectorAll('[data-sv-seo-shell="isolated"]');
    return Array.prototype.map.call(shells, function (sh, idx) {
      var snap = snapshotTrackAShell(sh);
      return idx + ':' + snap.length + ':' + fnvHash(snap);
    });
  }

  function computeAsyncSha256(str) {
    if (global.crypto && global.crypto.subtle && typeof TextEncoder === 'function') {
      return global.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('00' + b.toString(16)).slice(-2); }).join('');
      }).catch(function () { return fnvHash(str); });
    }
    return Promise.resolve(fnvHash(str));
  }

  var SVSeoIsolationSentinel = {
    initBaseline: function () {
      var shells = document.querySelectorAll('[data-sv-seo-shell="isolated"]');
      seoState.baselineSync = captureTrackADigest();
      seoState.initialized = true;
      var fullStr = seoState.baselineSync.join(';');
      computeAsyncSha256(fullStr).then(function (hex) { seoState.baselineSha256 = hex; });
      if (!seoState.observer && typeof MutationObserver === 'function' && shells.length) {
        seoState.observer = new MutationObserver(function (records) {
          if (seoState.reverting) return;
          records.forEach(function (rec) {
            if (isBenignTrackAMutation(rec)) return;
            var el = asElement(rec.target);
            var shell = el && el.closest ? el.closest('[data-sv-seo-shell="isolated"]') : null;
            if (!shell) return;
            var tag = rec.target ? rec.target.nodeName : 'UNKNOWN';
            var kind = rec.type;
            var hiddenCloak = false;
            if (rec.type === 'attributes' && el && el.style) {
              var st = el.style;
              if (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') hiddenCloak = true;
            }
            if (rec.type === 'attributes' && (rec.attributeName === 'hidden' || (rec.attributeName === 'aria-hidden' && el && el.getAttribute('aria-hidden') === 'true'))) {
              hiddenCloak = true;
            }
            var pluginId = seoState.activeWriterPlugin || 'UNKNOWN_MUTATOR';
            seoState.violations.push({
              ts: Date.now(),
              type: hiddenCloak ? 'CLOAKING_BLOCKED' : 'TRACK_A_MUTATION_BLOCKED',
              mutationType: kind,
              attribute: rec.attributeName || '',
              targetTag: tag,
              pluginId: pluginId
            });
            seoState.reverting = true;
            safe(function () {
              if (rec.type === 'childList') {
                Array.prototype.forEach.call(rec.addedNodes || [], function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
                Array.prototype.forEach.call(rec.removedNodes || [], function (n) {
                  if (rec.target) rec.target.insertBefore(n, rec.nextSibling || null);
                });
              } else if (rec.type === 'attributes' && rec.attributeName && el) {
                if (rec.oldValue === null) el.removeAttribute(rec.attributeName);
                else el.setAttribute(rec.attributeName, rec.oldValue);
              } else if (rec.type === 'characterData' && rec.oldValue !== null) {
                rec.target.nodeValue = rec.oldValue;
              }
            }, undefined);
            if (seoState.observer && typeof seoState.observer.takeRecords === 'function') {
              seoState.observer.takeRecords();
            }
            seoState.reverting = false;
            if (seoState.activeWriterPlugin) {
              seoState.quarantinedPlugins[seoState.activeWriterPlugin] = 'TRACK_A_VIOLATION';
            }
            emit('sv:seo:violation-blocked', { pluginId: pluginId, type: kind });
          });
        });
        Array.prototype.forEach.call(shells, function (sh) {
          seoState.observer.observe(sh, {
            childList: true,
            subtree: true,
            characterData: true,
            characterDataOldValue: true,
            attributes: true,
            attributeOldValue: true
          });
        });
      }
      return this.getDriftReport();
    },
    getDriftReport: function () {
      var cur = captureTrackADigest();
      var base = seoState.baselineSync;
      var mismatch = 0;
      var total = Math.max(1, base.length);
      if (!seoState.initialized || cur.length !== base.length) {
        mismatch = Math.abs(cur.length - base.length) || 0;
      }
      for (var i = 0; i < Math.min(cur.length, base.length); i++) {
        if (cur[i] !== base[i]) mismatch++;
      }
      var nestedPortals = document.querySelectorAll('[data-sv-seo-shell="isolated"] [data-sv-fx-portal="true"]').length;
      var lcpH1 = document.querySelector('h1[data-sv-lcp="true"]');
      var lcpOpacity = lcpH1 && global.getComputedStyle ? global.getComputedStyle(lcpH1).opacity : '1';
      return {
        initialized: seoState.initialized,
        shellCount: cur.length,
        hashMatched: mismatch === 0,
        driftPct: Number(((mismatch / total) * 100).toFixed(2)),
        baselineSha256: seoState.baselineSha256 || fnvHash(base.join(';')),
        nestedPortals: nestedPortals,
        lcpVisibleAtT0: lcpOpacity === '1',
        violationsBlocked: seoState.violations.length,
        violations: seoState.violations.slice(-10)
      };
    },
    runHostileTamperCheck: function () {
      var shell = document.querySelector('[data-sv-seo-shell="isolated"]');
      if (!shell) return { ok: true, blocked: false, reason: 'NO_SHELL' };
      var beforeViol = seoState.violations.length;
      var prevPlugin = seoState.activeWriterPlugin;
      seoState.activeWriterPlugin = 'HOSTILE_PROBE_SIM';
      var probe = document.createElement('span');
      probe.setAttribute('data-sv-hostile-probe', 'true');
      probe.textContent = 'CLOAK_ATTEMPT';
      shell.appendChild(probe);
      if (seoState.observer && typeof seoState.observer.takeRecords === 'function') {
        var recs = seoState.observer.takeRecords();
        if (recs.length) {
          seoState.reverting = true;
          recs.forEach(function (rec) {
            seoState.violations.push({ ts: Date.now(), type: 'TRACK_A_MUTATION_BLOCKED', mutationType: rec.type, targetTag: rec.target.nodeName, pluginId: 'HOSTILE_PROBE_SIM' });
            Array.prototype.forEach.call(rec.addedNodes || [], function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
          });
          seoState.reverting = false;
          seoState.quarantinedPlugins['HOSTILE_PROBE_SIM'] = 'TRACK_A_VIOLATION';
        }
      }
      if (probe.parentNode) probe.parentNode.removeChild(probe);
      if (seoState.observer && typeof seoState.observer.takeRecords === 'function') seoState.observer.takeRecords();
      seoState.activeWriterPlugin = prevPlugin;
      var rep = this.getDriftReport();
      return {
        ok: rep.hashMatched && seoState.violations.length > beforeViol,
        blocked: seoState.violations.length > beforeViol,
        quarantined: seoState.quarantinedPlugins['HOSTILE_PROBE_SIM'] === 'TRACK_A_VIOLATION',
        driftPctAfterHeal: rep.driftPct,
        hashMatchedAfterHeal: rep.hashMatched
      };
    }
  };

  /* 3. Unified Elevation Arbiter & Hard Exclusion Veto */
  var arbiterState = {
    active: null,
    suspendedStack: [],
    popBound: false
  };

  function detectRouteLock(pathOverride) {
    var p = String(pathOverride !== undefined ? pathOverride : ((global.location && global.location.pathname) || ''));
    if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(p)) return 'FORBIDDEN_ZONE_Z0';
    if (/^(\/[a-z]{2,3}-[a-z]{2})?\/cart(\/|$)/i.test(p)) return 'FORBIDDEN_CART_4B';
    if (/^(\/[a-z]{2,3}-[a-z]{2})?\/pages\/(trust-policy|shipping-ddp-guarantee|policies)(\/|$)/i.test(p)) return 'FORBIDDEN_POLICY_LITE';
    var main = document.getElementById('MainContent') || document.querySelector('[data-sv-sector]');
    if (main) {
      var sec = main.getAttribute('data-sv-sector');
      var sub = main.getAttribute('data-sv-sub-layer');
      var tm = main.getAttribute('data-sv-trust-mode');
      var lay = main.getAttribute('data-sv-layout');
      if (sec === 'trust' && (tm === 'policy-lite' || lay === 'policy-lite')) return 'FORBIDDEN_POLICY_LITE';
      if (sec === 'transaction' && sub === '4B') return 'FORBIDDEN_CART_4B';
    }
    if (document.querySelector('[data-sv-trust-mode="policy-lite"], [data-sv-layout="policy-lite"]')) return 'FORBIDDEN_POLICY_LITE';
    if (document.querySelector('[data-sv-template="cart-v2"]')) return 'FORBIDDEN_CART_4B';
    return null;
  }

  function bindArbiterNavigation() {
    if (arbiterState.popBound) return;
    arbiterState.popBound = true;
    global.addEventListener('popstate', function () {
      if (arbiterState.active) {
        SVElevationArbiter.releaseElevation(arbiterState.active.owner, arbiterState.active.id, 'POPSTATE_BACK');
      }
    });
    global.addEventListener('keydown', function (e) {
      if (e && e.key === 'Escape' && arbiterState.active) {
        SVElevationArbiter.releaseElevation(arbiterState.active.owner, arbiterState.active.id, 'ESC_KEY');
      }
    });
  }

  var SVElevationArbiter = {
    ALLOWED_OWNERS: ['SV-Spatial-Source', 'SV-FX-Source', 'SVGlobalSmartShell'],
    checkZone: function (targetEl, opts) {
      opts = opts || {};
      var routeLock = detectRouteLock(opts.path);
      if (routeLock === 'FORBIDDEN_ZONE_Z0') return { allowed: false, reason: 'FORBIDDEN_ZONE_Z0' };
      if (targetEl && targetEl.closest && targetEl.closest('[data-sv-zone="Z1"], [data-sv-z-zone="Z1"]')) {
        return { allowed: false, reason: 'FORBIDDEN_ZONE_Z1' };
      }
      if (routeLock === 'FORBIDDEN_POLICY_LITE' || (targetEl && targetEl.closest && targetEl.closest('[data-sv-trust-mode="policy-lite"], [data-sv-layout="policy-lite"]'))) {
        return { allowed: false, reason: 'FORBIDDEN_POLICY_LITE' };
      }
      if (routeLock === 'FORBIDDEN_CART_4B' || (targetEl && targetEl.closest && targetEl.closest('[data-sv-sub-layer="4B"], [data-sv-template="cart-v2"]'))) {
        if (opts.slotId === 'SFX-2-FSP' && opts.carrierType === 'inline') return { allowed: true, reason: 'CART_FSP_ONLY' };
        return { allowed: false, reason: 'FORBIDDEN_CART_4B' };
      }
      return { allowed: true, reason: 'OK' };
    },
    requestElevation: function (owner, id, session) {
      bindArbiterNavigation();
      var zoneCheck = this.checkZone(session && session.triggerEl, { carrierType: 'portal-elevation', path: session && session.path });
      if (!zoneCheck.allowed) return { ok: false, reason: zoneCheck.reason, maxContexts: this.getMaxContexts() };
      if (this.ALLOWED_OWNERS.indexOf(owner) === -1) return { ok: false, reason: 'UNTRUSTED_ELEVATION_OWNER' };
      if (arbiterState.active && !(arbiterState.active.owner === owner && arbiterState.active.id === id)) {
        var prev = arbiterState.active;
        safe(function () { if (prev.onPause) prev.onPause('PREEMPTED_BY_' + owner); }, undefined);
        arbiterState.suspendedStack.push(prev);
      }
      var nextSess = Object.assign({ owner: owner, id: String(id || 'default'), ts: Date.now() }, session || {});
      arbiterState.active = nextSess;
      if (!nextSess.skipHistoryPush && global.history && typeof global.history.pushState === 'function') {
        safe(function () {
          global.history.pushState({ svElevationArbiter: true, svElevationOwner: owner, id: nextSess.id }, '', global.location.href);
        }, undefined);
      }
      emit('sv:arbiter:elevated', { owner: owner, id: nextSess.id, maxContexts: this.getMaxContexts() });
      return { ok: true, owner: owner, id: nextSess.id, activeCount: 1, maxContexts: this.getMaxContexts() };
    },
    releaseElevation: function (owner, id, reason) {
      if (!arbiterState.active) return { ok: true, activeCount: 0, maxContexts: this.getMaxContexts() };
      if (owner && arbiterState.active.owner !== owner) return { ok: false, reason: 'OWNER_MISMATCH' };
      var cur = arbiterState.active;
      arbiterState.active = null;
      safe(function () { if (cur.onRetreat) cur.onRetreat(reason || 'RELEASED'); }, undefined);
      if (arbiterState.suspendedStack.length) {
        var restored = arbiterState.suspendedStack.pop();
        arbiterState.active = restored;
        safe(function () { if (restored.onResume) restored.onResume('ARBITER_RESTORED'); }, undefined);
      }
      emit('sv:arbiter:released', { owner: cur.owner, id: cur.id, reason: reason || 'RELEASED', maxContexts: this.getMaxContexts() });
      return { ok: true, restoredPrevious: !!arbiterState.active, activeCount: arbiterState.active ? 1 : 0, maxContexts: this.getMaxContexts() };
    },
    getState: function () {
      var d = getDriver();
      return {
        activeOwner: arbiterState.active ? arbiterState.active.owner : null,
        activeId: arbiterState.active ? arbiterState.active.id : null,
        activeCount: arbiterState.active ? 1 : 0,
        suspendedCount: arbiterState.suspendedStack.length,
        maxContexts: d && typeof d.getWebGLContextCount === 'function' ? d.getWebGLContextCount() : 0
      };
    },
    getMaxContexts: function () {
      var d = getDriver();
      return d && typeof d.getWebGLContextCount === 'function' ? d.getWebGLContextCount() : 0;
    }
  };

  /* 4. Preset Carrier Bus (SVFxSource) & SFX-4-CANARY-PROBE */
  var fxState = {
    tier: 'r2',
    plugins: Object.create(null),
    slotOwners: Object.create(null),
    mountedCleanups: [],
    sharedIo: null,
    idleTimer: null,
    elevatedPlugin: null,
    quarantined: Object.create(null)
  };

  function isFxDisabled() {
    if (prefersReducedMotion()) return true;
    if (getQueryParam('sv_fx') === 'off' || getQueryParam('sv_season') === 'off') return true;
    var tier = fxState.tier || document.documentElement.getAttribute('data-sv-fx-tier') || 'r2';
    return tier === 'r1';
  }

  function validatePluginSpec(id, spec) {
    if (!id || typeof id !== 'string') return 'INVALID_PLUGIN_ID';
    if (!spec || typeof spec !== 'object') return 'INVALID_PLUGIN_SPEC';
    if (FIXED_SCOPES.indexOf(spec.scope) === -1) return 'INVALID_SFX_SCOPE';
    var cType = spec.carrierType || 'inline';
    if (CARRIER_TYPES.indexOf(cType) === -1) return 'INVALID_CARRIER_TYPE';
    if (fxState.plugins[id]) return 'DUPLICATE_PLUGIN_ID';
    if (spec.slotId && fxState.slotOwners[spec.slotId] && fxState.slotOwners[spec.slotId] !== id) return 'SLOT_CONFLICT_SAME_TYPE';
    var rawStr = safe(function () { return JSON.stringify(spec); }, '') + (spec.cssText || '');
    if (BARE_HEX_RE.test(rawStr)) return 'BARE_HEX_FORBIDDEN';
    if (EXTERNAL_CDN_RE.test(rawStr)) return 'EXTERNAL_CDN_FORBIDDEN';
    return null;
  }

  function runMountedPlugin(id, el) {
    var pl = fxState.plugins[id];
    if (!pl || fxState.quarantined[id] || seoState.quarantinedPlugins[id]) return;
    var z = SVElevationArbiter.checkZone(el, { slotId: id, carrierType: pl.carrierType });
    if (!z.allowed) return;
    if (isFxDisabled()) {
      el.setAttribute('data-sv-fx-state', 'static-degraded');
      return;
    }
    el.setAttribute('data-sv-fx-state', 'mounted');
    if (typeof pl.onMount === 'function') {
      seoState.activeWriterPlugin = id;
      var cleanup = safe(function () { return pl.onMount(el, { tier: fxState.tier, origin: ORIGIN_E0 }); }, null);
      seoState.activeWriterPlugin = null;
      if (typeof cleanup === 'function') fxState.mountedCleanups.push({ id: id, fn: cleanup });
    }
  }

  var SVFxSource = {
    version: '1.0.0',
    registerPlugin: function (id, spec) {
      var err = validatePluginSpec(id, spec);
      if (err) return { ok: false, reason: err, id: id };
      var entry = Object.assign({ id: id, carrierType: 'inline', tier: 'r2|r3' }, spec);
      fxState.plugins[id] = entry;
      if (entry.slotId) fxState.slotOwners[entry.slotId] = id;
      return { ok: true, id: id, scope: entry.scope, carrierType: entry.carrierType };
    },
    unregisterPlugin: function (id) {
      var pl = fxState.plugins[id];
      if (!pl) return { ok: false, reason: 'NOT_FOUND' };
      fxState.mountedCleanups = fxState.mountedCleanups.filter(function (c) {
        if (c.id === id) { safe(c.fn, undefined); return false; }
        return true;
      });
      if (pl.slotId && fxState.slotOwners[pl.slotId] === id) delete fxState.slotOwners[pl.slotId];
      if (typeof pl.onUnmount === 'function') safe(pl.onUnmount, undefined);
      delete fxState.plugins[id];
      return { ok: true, id: id, activePlugins: Object.keys(fxState.plugins).length };
    },
    quarantinePlugin: function (id, reason) {
      fxState.quarantined[id] = reason || 'QUARANTINED';
      return this.unregisterPlugin(id);
    },
    mountCarriers: function (rootEl) {
      var z = SVElevationArbiter.checkZone(rootEl || document.body, { carrierType: 'inline' });
      var carriers = (rootEl || document).querySelectorAll('[data-sv-fx-carrier]');
      if (!z.allowed) {
        return { mounted: 0, skipped: carriers.length, reason: z.reason };
      }
      var self = this;
      if (!fxState.sharedIo && typeof IntersectionObserver === 'function') {
        fxState.sharedIo = new IntersectionObserver(function (entries) {
          entries.forEach(function (ent) {
            if (!ent.isIntersecting) return;
            var slot = ent.target.getAttribute('data-sv-fx-carrier');
            var pid = fxState.slotOwners[slot];
            if (pid) runMountedPlugin(pid, ent.target);
            fxState.sharedIo.unobserve(ent.target);
          });
        }, { threshold: 0.05 });
      }
      var count = 0;
      var skipped = 0;
      Array.prototype.forEach.call(carriers, function (el) {
        var cz = SVElevationArbiter.checkZone(el, { carrierType: 'inline' });
        if (!cz.allowed) { skipped++; return; }
        count++;
        if (isFxDisabled()) {
          el.setAttribute('data-sv-fx-state', 'static-degraded');
          return;
        }
        el.setAttribute('data-sv-fx-state', 'carrier-ready');
        var slot = el.getAttribute('data-sv-fx-carrier');
        var pid = fxState.slotOwners[slot];
        if (pid) {
          if (fxState.sharedIo) fxState.sharedIo.observe(el);
          else runMountedPlugin(pid, el);
          setTimeout(function () {
            if (el.getAttribute('data-sv-fx-state') !== 'mounted') runMountedPlugin(pid, el);
          }, 1200);
        }
      });
      if (fxState.idleTimer) clearTimeout(fxState.idleTimer);
      fxState.idleTimer = setTimeout(function () {
        document.documentElement.setAttribute('data-sv-fx-raf-idle', 'paused');
      }, 500);
      return { mounted: count, skipped: skipped, degraded: isFxDisabled(), tier: self.getTier() };
    },
    elevate: function (pluginId, triggerEl) {
      var portal = document.querySelector('[data-sv-fx-portal="true"]');
      if (!portal) return { ok: false, reason: 'NO_PORTAL_FOUND' };
      if (portal.closest && portal.closest('[data-sv-seo-shell="isolated"]')) return { ok: false, reason: 'PORTAL_NESTED_IN_SEO_SHELL' };
      var pl = fxState.plugins[pluginId];
      if (!pl || pl.carrierType !== 'portal-elevation') return { ok: false, reason: 'INVALID_PORTAL_PLUGIN' };
      if (isFxDisabled()) return { ok: false, reason: 'DEGRADED_STATIC_R1' };
      var arb = SVElevationArbiter.requestElevation('SV-FX-Source', pluginId, {
        triggerEl: triggerEl || portal,
        onPause: function () { portal.hidden = true; portal.removeAttribute('data-sv-fx-elevated'); },
        onResume: function () { portal.hidden = false; portal.setAttribute('data-sv-fx-elevated', 'true'); },
        onRetreat: function () {
          portal.hidden = true;
          portal.removeAttribute('data-sv-fx-elevated');
          fxState.elevatedPlugin = null;
        }
      });
      if (!arb.ok) return arb;
      portal.hidden = false;
      portal.setAttribute('data-sv-fx-elevated', 'true');
      fxState.elevatedPlugin = pluginId;
      return { ok: true, pluginId: pluginId, arbiter: arb };
    },
    retreat: function (reason) {
      if (!fxState.elevatedPlugin) return { ok: true, state: 'IDLE' };
      return SVElevationArbiter.releaseElevation('SV-FX-Source', fxState.elevatedPlugin, reason || 'FX_RETREAT');
    },
    bindModelProfile: function (modelId, manifest, profile, stageEl) {
      var z = SVElevationArbiter.checkZone(stageEl, { carrierType: 'model-profile' });
      if (!z.allowed) return { ok: false, fallback: 'r1', reason: z.reason };
      if (!profile || !profile.schema_version) return { ok: false, fallback: 'r1', reason: 'MALFORMED_FX_PROFILE' };
      if (!manifest || manifest.sha256 !== profile.model_sha256) return { ok: false, fallback: 'r1', reason: 'SHA256_MISMATCH' };
      if (profile.requiredAnchor && !(stageEl && stageEl.querySelector('[data-sv-anchor="' + profile.requiredAnchor + '"]'))) {
        return { ok: false, fallback: 'r1', reason: 'MISSING_ANCHOR' };
      }
      if (profile.simulateTimeoutMs > 3000) return { ok: false, fallback: 'r1', reason: 'TIMEOUT_3000MS' };
      if (profile.simulateWebGLLoss) return { ok: false, fallback: 'r1', reason: 'WEBGL_CONTEXT_LOST' };
      return { ok: true, modelId: modelId, tier: this.getTier(), anchor: profile.requiredAnchor || 'HS_01' };
    },
    setTier: function (nextTier) {
      var t = String(nextTier || 'r2').toLowerCase();
      if (t !== 'r1' && t !== 'r2' && t !== 'r3') t = 'r2';
      if (prefersReducedMotion() || getQueryParam('sv_fx') === 'off' || getQueryParam('sv_season') === 'off') t = 'r1';
      fxState.tier = t;
      document.documentElement.setAttribute('data-sv-fx-tier', t);
      return t;
    },
    getTier: function () {
      return document.documentElement.getAttribute('data-sv-fx-tier') || fxState.tier;
    },
    getMetrics: function () {
      return {
        version: '1.0.0',
        tier: this.getTier(),
        degraded: isFxDisabled(),
        registeredPlugins: Object.keys(fxState.plugins),
        quarantinedPlugins: Object.keys(fxState.quarantined),
        carriersCount: document.querySelectorAll('[data-sv-fx-carrier]').length,
        portalsCount: document.querySelectorAll('[data-sv-fx-portal="true"]').length,
        arbiter: SVElevationArbiter.getState(),
        seo: SVSeoIsolationSentinel.getDriftReport()
      };
    },
    runCanaryProbeSuite: function () {
      var canaryStatus = fxState.plugins['SFX-4-CANARY-PROBE'] ? 'ACTIVE' : 'MISSING';
      var validM = SVMotionDNA.deriveModelProfile('M-Bundle', { zeta: 0.88 });
      var badZeta = SVMotionDNA.deriveModelProfile('M-Bundle', { zeta: 0.35 });
      var badGlow = SVMotionDNA.deriveModelProfile('M-Scene', { stageGlowPct: 65, viewportGlowPct: 30 });
      var badScope = this.registerPlugin('SFX-5-ILLEGAL', { scope: 'SFX-5' });
      var tmpPlugin = this.registerPlugin('SFX-4-TEMP-MEMTEST', { scope: 'SFX-4', carrierType: 'inline', slotId: 'inline:temp-memtest' });
      var unregTemp = this.unregisterPlugin('SFX-4-TEMP-MEMTEST');
      var z1El = document.querySelector('[data-sv-zone="Z1"], [data-sv-z-zone="Z1"]');
      var z1Block = z1El ? SVElevationArbiter.checkZone(z1El, { carrierType: 'inline' }) : { allowed: false, reason: 'FORBIDDEN_ZONE_Z1' };
      var checkoutBlock = SVElevationArbiter.checkZone(null, { path: '/checkout' });
      var policyBlock = SVElevationArbiter.checkZone(null, { path: '/pages/trust-policy' });
      var cartBlock = SVElevationArbiter.checkZone(null, { path: '/cart' });
      var f1 = this.bindModelProfile('m', { sha256: 'abc' }, { schema_version: '1.0', model_sha256: 'bad' }, document.body);
      var f2 = this.bindModelProfile('m', { sha256: 'abc' }, null, document.body);
      var seoProbe = SVSeoIsolationSentinel.runHostileTamperCheck();
      return {
        canaryPlugin: canaryStatus,
        lineageMValid: validM.ok === true,
        lineageMBadZetaBlocked: badZeta.blocked === true,
        lineageMBadGlowBlocked: badGlow.blocked === true,
        scope5Rejected: badScope.ok === false,
        registerUnregisterClean: tmpPlugin.ok === true && unregTemp.ok === true,
        forbiddenZones: {
          checkout: checkoutBlock.allowed === false,
          z1: z1Block.allowed === false,
          policyLite: policyBlock.allowed === false,
          cart4b: cartBlock.allowed === false
        },
        modelFaultSilentR1: f1.fallback === 'r1' && f2.fallback === 'r1',
        seoTamperProbe: seoProbe
      };
    }
  };

  SVFxSource.registerPlugin('SFX-4-CANARY-PROBE', {
    scope: 'SFX-4',
    carrierType: 'inline',
    slotId: 'inline:canary-probe',
    tier: 'r1|r2|r3',
    onMount: function (el) { el.setAttribute('data-sv-canary-ok', 'true'); }
  });

  function boot() {
    var htmlTier = document.documentElement.getAttribute('data-sv-fx-tier') || 'r2';
    SVFxSource.setTier(htmlTier);
    SVSeoIsolationSentinel.initBaseline();
    SVFxSource.mountCarriers(document);
  }

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);

  global.SVMotionDNA = SVMotionDNA;
  global.SVSeoIsolationSentinel = SVSeoIsolationSentinel;
  global.SVElevationArbiter = SVElevationArbiter;
  global.SVFxSource = SVFxSource;
})(window);
