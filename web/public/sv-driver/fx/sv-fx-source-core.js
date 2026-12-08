/* Space Vanta Theme v2.0 — SV-FX-Source Bedrock Engine (v1.1.0) | LOCK-Z0 | SVFrameClock | SEO Wall v2 */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;
  if (global.SVFxSource && global.SVFxSource.version === '1.1.0') return;

  var FIXED_SCOPES = ['SFX-1', 'SFX-2', 'SFX-3', 'SFX-4'];
  var CARRIER_TYPES = ['inline', 'portal-elevation', 'model-profile', 'elevated-fx-carrier', 'standalone-fx-page-carrier'];
  var FORBIDDEN_ZONES = ['LOCK-Z0', 'LOCK-Z1', 'policy-lite', 'cart-4b'];
  var BARE_HEX_RE = /#[0-9a-f]{3,8}\b/i;
  var EXTERNAL_CDN_RE = /https?:\/\/(?!assets\.spacevanta\.com|127\.0\.0\.1|localhost)/i;

  var doc = document, docEl = doc.documentElement;
  function safe(fn, fb) { try { return fn(); } catch (e) { return fb; } }
  function emit(name, detail) { safe(function () { global.dispatchEvent(new CustomEvent(name, { detail: detail })); }); }
  function nowMs() { return global.performance && global.performance.now ? global.performance.now() : Date.now(); }
  function qs(sel, root) { return (root || doc).querySelector(sel); }
  function qsa(sel, root) { return (root || doc).querySelectorAll(sel); }
  function each(list, fn) { Array.prototype.forEach.call(list || [], fn); }
  function cls(el, sel) { return el && el.closest ? el.closest(sel) : null; }
  function deepFreeze(o) { if (o && typeof o === 'object') { Object.keys(o).forEach(function (k) { deepFreeze(o[k]); }); return Object.freeze(o); } return o; }
  function getDriver() { return global.SVDriver || (global.SpaceVanta && global.SpaceVanta.driver) || null; }
  function prefersReducedMotion() { return safe(function () { return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches); }, false); }
  function getQueryParam(k) { var m = new RegExp('(?:^|[?&])' + k + '=([^&]+)', 'i').exec((global.location && global.location.search) || ''); return m ? decodeURIComponent(m[1]).toLowerCase() : ''; }

  /* 1. SV-Motion-Origin (E0) & Lineage-M Derivation */
  var ORIGIN_E0 = deepFreeze({
    id: 'SV-Motion-Origin-v1',
    curves: { origin: 'cubic-bezier(0.22,1,0.36,1)', tactile: 'cubic-bezier(0.2,0.85,0.32,1)', breath: 'cubic-bezier(0.37,0,0.63,1)', springSlot: 'cubic-bezier(0.22,1.18,0.36,1)' },
    durations: { micro: 140, ui: 240, panel: 340, editorial: 420 },
    limits: { shiftMicroPx: 2, shiftEditorialPx: 12, shiftDepthPx: 16, dampingZetaMin: 0.84, dampingZetaMax: 0.96, auraViewportMaxPct: 3, stageGlowStageMaxPct: 40, stageGlowViewportMaxPct: 20, settleTransform: 'none', pureWhitePx: 0 },
    logoArchetype: { bigS: 'invariant_parent_anchor', seam: 'single_blue_fracture_energy', smallV: 'homologous_branch_slice', sequence: 'big_s_still -> seam_sweep -> small_v_settle' },
    stillnessLocks: FORBIDDEN_ZONES.slice()
  });

  var lim = ORIGIN_E0.limits, lmSpecs = {
    'M-Bundle': { zeta: 0.88, liftMs: 80, magnetPx: 32, slotDropMs: 360, flipMs: 340, undoMs: 3000, stageGlowPct: 18, viewportGlowPct: 8, maxShiftPx: 12 },
    'M-MTO': { zeta: 0.92, engraveSweepMs: 340, engraveTurnDeg: 8, ratchetStepMm: 50, stageGlowPct: 20, viewportGlowPct: 10, maxShiftPx: 10 },
    'M-Scene': { zeta: 0.95, staggerMs: 60, panelMs: 340, stageGlowPct: 20, viewportGlowPct: 10, maxShiftPx: 12 },
    'M-Product': { zeta: 0.94, heavyRailForbidden: true, stageGlowPct: 16, viewportGlowPct: 6, maxShiftPx: 8 },
    'M-Smart': { zeta: 0.90, states: ['idle', 'syncing', 'synced'], stageGlowPct: 12, viewportGlowPct: 3, maxShiftPx: 6 }
  };
  var MODEL_ALIASES = { 'M-P': 'M-Product', 'M-S': 'M-Smart' };
  var SVMotionDNA = {
    originId: ORIGIN_E0.id,
    getOrigin: function () { return ORIGIN_E0; },
    deriveModelProfile: function (modelId, ov) {
      var key = MODEL_ALIASES[modelId] || modelId, base = lmSpecs[key];
      if (!base) return { ok: false, blocked: true, reason: 'UNKNOWN_LINEAGE_M_MODEL', violations: ['unknown:' + modelId] };
      ov = ov || {};
      var v = [];
      if (ov.zeta !== undefined && (+ov.zeta < lim.dampingZetaMin || +ov.zeta > lim.dampingZetaMax)) v.push('zeta');
      if (ov.overshootPx !== undefined && +ov.overshootPx > 12) v.push('overshoot');
      if (ov.stageGlowPct !== undefined && +ov.stageGlowPct > lim.stageGlowStageMaxPct) v.push('stage_glow');
      if (ov.viewportGlowPct !== undefined && +ov.viewportGlowPct > lim.stageGlowViewportMaxPct) v.push('viewport_glow');
      if (ov.auraViewportPct !== undefined && +ov.auraViewportPct > lim.auraViewportMaxPct) v.push('aura');
      if (ov.maxShiftPx !== undefined && +ov.maxShiftPx > lim.shiftDepthPx) v.push('shift');
      if (ov.llmCallsCount !== undefined && +ov.llmCallsCount > 0) v.push('llm');
      if (ov.unlockStillnessZones === true || ov.bypassZ1 === true) v.push('stillness');
      if (v.length) return { ok: false, blocked: true, reason: 'E0_ORIGIN_VIOLATION', violations: v };
      return deepFreeze({
        ok: true, lineage: 'Lineage-M', modelId: key, originId: ORIGIN_E0.id,
        profile: Object.assign({ llmCallsCount: 0 }, base, ov, { modelId: key, originId: ORIGIN_E0.id, curve: ORIGIN_E0.curves.origin, tactileCurve: ORIGIN_E0.curves.tactile, settleTransform: lim.settleTransform })
      });
    }
  };

  /* 2. Hardened SEO Physical Isolation Wall v2 (SVSeoIsolationSentinel) */
  function fnvHash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ('00000000' + (h >>> 0).toString(16)).slice(-8); }
  function asElement(n) { return n && n.nodeType === 1 ? n : (n && n.parentElement ? n.parentElement : null); }

  var isDyn = function (n) { return !!cls(asElement(n), '[data-sv-shipping-dynamic],[data-sv-hostile-probe]'); };
  function isBenignTrackAMutation(r) {
    var el = asElement(r && r.target);
    if (!el || cls(el, '[data-sv-shipping-dynamic]')) return true;
    if (r.type !== 'attributes') return false;
    var a = String(r.attributeName || '');
    if (/^data-sv-(fx-|canary-|logo-|tactile-ready|fallback-tried)/.test(a)) return true;
    if (a === 'src' && el.tagName === 'IMG' && el.getAttribute('data-sv-fallback-src')) return true;
    if (a === 'open' && el.tagName === 'DETAILS') return true;
    return a === 'class' && !/(^|\s)(hidden|cloak|sr-only)(\s|$)/i.test(String(el.className || ''));
  }

  function snapshotTrackAShell(shell) {
    var tags = [], w = safe(function () { return doc.createTreeWalker(shell, 1); });
    for (var cur = w && w.currentNode; cur; cur = w.nextNode()) {
      if (cur.tagName !== 'SCRIPT' && !isDyn(cur)) tags.push(cur.tagName + ':' + (cur.getAttribute('data-sv-lcp') || '') + ':' + (cur.hasAttribute('hidden') ? 'H' : 'V'));
    }
    var clone = shell.cloneNode(true);
    each(qsa('script,[data-sv-shipping-dynamic],[data-sv-hostile-probe]', clone), function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
    return tags.join('|') + '||' + (clone.textContent || '').replace(/\s+/g, ' ').trim();
  }

  var seoState = { initialized: false, baselineSync: [], baselineSha256: '', observer: null, violations: [], quarantinedPlugins: Object.create(null), activeWriterPlugin: null, reverting: false };
  var SEO_SEL = '[data-sv-seo-shell="isolated"]';

  function captureTrackADigest() {
    return Array.prototype.map.call(qsa(SEO_SEL), function (sh, i) {
      var snap = snapshotTrackAShell(sh);
      return i + ':' + snap.length + ':' + fnvHash(snap);
    });
  }

  function computeAsyncSha256(str) {
    if (global.crypto && global.crypto.subtle && typeof TextEncoder === 'function') {
      return global.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(function (b) {
        return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('00' + x.toString(16)).slice(-2); }).join('');
      }).catch(function () { return fnvHash(str); });
    }
    return Promise.resolve(fnvHash(str));
  }

  var SVSeoIsolationSentinel = {
    initBaseline: function () {
      var shells = qsa(SEO_SEL);
      seoState.baselineSync = captureTrackADigest();
      seoState.initialized = true;
      computeAsyncSha256(seoState.baselineSync.join(';')).then(function (hex) { seoState.baselineSha256 = hex; });
      if (!seoState.observer && typeof MutationObserver === 'function' && shells.length) {
        seoState.observer = new MutationObserver(function (records) {
          if (seoState.reverting) return;
          records.forEach(function (rec) {
            if (isBenignTrackAMutation(rec)) return;
            var el = asElement(rec.target), a = rec.attributeName || '';
            if (!cls(el, SEO_SEL)) return;
            var st = el && el.style, cloak = (st && (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0')) || a === 'hidden' || (a === 'aria-hidden' && el && el.getAttribute('aria-hidden') === 'true');
            var pid = seoState.activeWriterPlugin || 'UNKNOWN_MUTATOR';
            seoState.violations.push({ ts: Date.now(), type: cloak ? 'CLOAKING_BLOCKED' : 'TRACK_A_MUTATION_BLOCKED', mutationType: rec.type, attribute: a, targetTag: rec.target ? rec.target.nodeName : 'UNKNOWN', pluginId: pid });
            seoState.reverting = true;
            safe(function () {
              if (rec.type === 'childList') {
                each(rec.addedNodes, function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
                each(rec.removedNodes, function (n) { if (rec.target) rec.target.insertBefore(n, rec.nextSibling || null); });
              } else if (rec.type === 'attributes' && a && el) {
                if (rec.oldValue === null) el.removeAttribute(a); else el.setAttribute(a, rec.oldValue);
              } else if (rec.type === 'characterData' && rec.oldValue !== null) rec.target.nodeValue = rec.oldValue;
            });
            if (seoState.observer && seoState.observer.takeRecords) seoState.observer.takeRecords();
            seoState.reverting = false;
            if (seoState.activeWriterPlugin) seoState.quarantinedPlugins[seoState.activeWriterPlugin] = 'TRACK_A_VIOLATION';
            emit('sv:seo:violation-blocked', { pluginId: pid, type: rec.type });
          });
        });
        each(shells, function (sh) {
          seoState.observer.observe(sh, { childList: true, subtree: true, characterData: true, characterDataOldValue: true, attributes: true, attributeOldValue: true });
        });
      }
      return this.getDriftReport();
    },
    getDriftReport: function () {
      var cur = captureTrackADigest(), base = seoState.baselineSync, total = Math.max(1, base.length);
      var mismatch = (!seoState.initialized || cur.length !== base.length) ? Math.abs(cur.length - base.length) : 0;
      for (var i = 0; i < Math.min(cur.length, base.length); i++) if (cur[i] !== base[i]) mismatch++;
      var h1 = qs('h1[data-sv-lcp="true"]'), op = h1 && global.getComputedStyle ? global.getComputedStyle(h1).opacity : '1';
      return {
        initialized: seoState.initialized, shellCount: cur.length, hashMatched: mismatch === 0,
        driftPct: Number(((mismatch / total) * 100).toFixed(2)),
        baselineSha256: seoState.baselineSha256 || fnvHash(base.join(';')),
        nestedPortals: qsa(SEO_SEL + ' [data-sv-fx-portal="true"]').length,
        lcpVisibleAtT0: op === '1', violationsBlocked: seoState.violations.length, violations: seoState.violations.slice(-10)
      };
    },
    runHostileTamperCheck: function () {
      var sh = qs(SEO_SEL);
      if (!sh) return { ok: true, blocked: false, reason: 'NO_SHELL' };
      var before = seoState.violations.length, prev = seoState.activeWriterPlugin, p = doc.createElement('span');
      seoState.activeWriterPlugin = 'HOSTILE_PROBE_SIM';
      p.setAttribute('data-sv-hostile-probe', 'true'); p.textContent = 'CLOAK_ATTEMPT'; sh.appendChild(p);
      var recs = seoState.observer && seoState.observer.takeRecords ? seoState.observer.takeRecords() : [];
      if (recs.length) {
        seoState.reverting = true;
        recs.forEach(function (r) {
          seoState.violations.push({ ts: Date.now(), type: 'TRACK_A_MUTATION_BLOCKED', mutationType: r.type, targetTag: r.target.nodeName, pluginId: 'HOSTILE_PROBE_SIM' });
          each(r.addedNodes, function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
        });
        seoState.reverting = false;
        seoState.quarantinedPlugins['HOSTILE_PROBE_SIM'] = 'TRACK_A_VIOLATION';
      }
      if (p.parentNode) p.parentNode.removeChild(p);
      if (seoState.observer && seoState.observer.takeRecords) seoState.observer.takeRecords();
      seoState.activeWriterPlugin = prev;
      var rep = this.getDriftReport();
      return { ok: rep.hashMatched && seoState.violations.length > before, blocked: seoState.violations.length > before, quarantined: seoState.quarantinedPlugins['HOSTILE_PROBE_SIM'] === 'TRACK_A_VIOLATION', driftPctAfterHeal: rep.driftPct, hashMatchedAfterHeal: rep.hashMatched };
    }
  };

  /* 3. Unified Elevation Arbiter & Hard Exclusion Veto */
  var arbiterState = {
    active: null,
    suspendedStack: [],
    popBound: false
  };

  function detectRouteLock(po) {
    var p = String(po !== undefined ? po : ((global.location && global.location.pathname) || '')).replace(/^\/[a-z]{2,3}-[a-z]{2}(?=\/|$)/i, '');
    if (/^\/checkout(\/|$)/i.test(p)) return 'FORBIDDEN_ZONE_Z0';
    if (/^\/cart(\/|$)/i.test(p) || qs('[data-sv-template="cart-v2"]')) return 'FORBIDDEN_CART_4B';
    if (/^\/pages\/(trust-policy|shipping-ddp-guarantee|policies)(\/|$)/i.test(p) || qs('[data-sv-trust-mode="policy-lite"],[data-sv-layout="policy-lite"]')) return 'FORBIDDEN_POLICY_LITE';
    var m = qs('#MainContent') || qs('[data-sv-sector]'), s = m && m.getAttribute('data-sv-sector');
    if (s === 'trust' && (m.getAttribute('data-sv-trust-mode') === 'policy-lite' || m.getAttribute('data-sv-layout') === 'policy-lite')) return 'FORBIDDEN_POLICY_LITE';
    return (s === 'transaction' && m.getAttribute('data-sv-sub-layer') === '4B') ? 'FORBIDDEN_CART_4B' : null;
  }

  function bindArbiterNavigation() {
    if (arbiterState.popBound) return;
    arbiterState.popBound = true;
    global.addEventListener('popstate', function () {
      if (arbiterState.active) SVElevationArbiter.releaseElevation(arbiterState.active.owner, arbiterState.active.id, 'POPSTATE_BACK');
    });
    global.addEventListener('keydown', function (e) {
      if (e && e.key === 'Escape' && arbiterState.active) SVElevationArbiter.releaseElevation(arbiterState.active.owner, arbiterState.active.id, 'ESC_KEY');
    });
  }

  var SVElevationArbiter = {
    ALLOWED_OWNERS: ['SV-Spatial-Source', 'SV-FX-Source', 'SVGlobalSmartShell'],
    checkZone: function (el, opts) {
      opts = opts || {};
      var rl = detectRouteLock(opts.path);
      if (rl === 'FORBIDDEN_ZONE_Z0') return { allowed: false, reason: 'FORBIDDEN_ZONE_Z0' };
      if (cls(el, '[data-sv-zone="Z1"], [data-sv-z-zone="Z1"]')) return { allowed: false, reason: 'FORBIDDEN_ZONE_Z1' };
      if (rl === 'FORBIDDEN_POLICY_LITE' || cls(el, '[data-sv-trust-mode="policy-lite"], [data-sv-layout="policy-lite"]')) return { allowed: false, reason: 'FORBIDDEN_POLICY_LITE' };
      if (rl === 'FORBIDDEN_CART_4B' || cls(el, '[data-sv-sub-layer="4B"], [data-sv-template="cart-v2"]')) {
        return opts.slotId === 'SFX-2-FSP' && opts.carrierType === 'inline' ? { allowed: true, reason: 'CART_FSP_ONLY' } : { allowed: false, reason: 'FORBIDDEN_CART_4B' };
      }
      return { allowed: true, reason: 'OK' };
    },
    requestElevation: function (owner, id, sess) {
      bindArbiterNavigation();
      var zc = this.checkZone(sess && sess.triggerEl, { carrierType: 'portal-elevation', path: sess && sess.path });
      if (!zc.allowed) return { ok: false, reason: zc.reason, maxContexts: this.getMaxContexts() };
      if (this.ALLOWED_OWNERS.indexOf(owner) === -1) return { ok: false, reason: 'UNTRUSTED_ELEVATION_OWNER' };
      if (arbiterState.active && !(arbiterState.active.owner === owner && arbiterState.active.id === id)) {
        var prev = arbiterState.active;
        safe(function () { if (prev.onPause) prev.onPause('PREEMPTED_BY_' + owner); });
        arbiterState.suspendedStack.push(prev);
      }
      var ns = Object.assign({ owner: owner, id: String(id || 'default'), ts: Date.now() }, sess || {});
      arbiterState.active = ns;
      if (!ns.skipHistoryPush && global.history && global.history.pushState) {
        safe(function () { global.history.pushState({ svElevationArbiter: true, svElevationOwner: owner, id: ns.id }, '', global.location.href); });
      }
      emit('sv:arbiter:elevated', { owner: owner, id: ns.id, maxContexts: this.getMaxContexts() });
      return { ok: true, owner: owner, id: ns.id, activeCount: 1, maxContexts: this.getMaxContexts() };
    },
    releaseElevation: function (owner, id, reason) {
      if (!arbiterState.active) return { ok: true, activeCount: 0, maxContexts: this.getMaxContexts() };
      if (owner && arbiterState.active.owner !== owner) return { ok: false, reason: 'OWNER_MISMATCH' };
      var cur = arbiterState.active;
      arbiterState.active = null;
      safe(function () { if (cur.onRetreat) cur.onRetreat(reason || 'RELEASED'); });
      if (arbiterState.suspendedStack.length) {
        arbiterState.active = arbiterState.suspendedStack.pop();
        safe(function () { if (arbiterState.active.onResume) arbiterState.active.onResume('ARBITER_RESTORED'); });
      }
      emit('sv:arbiter:released', { owner: cur.owner, id: cur.id, reason: reason || 'RELEASED', maxContexts: this.getMaxContexts() });
      return { ok: true, restoredPrevious: !!arbiterState.active, activeCount: arbiterState.active ? 1 : 0, maxContexts: this.getMaxContexts() };
    },
    getState: function () {
      var a = arbiterState.active;
      return { activeOwner: a ? a.owner : null, activeId: a ? a.id : null, activeCount: a ? 1 : 0, suspendedCount: arbiterState.suspendedStack.length, maxContexts: this.getMaxContexts() };
    },
    getMaxContexts: function () {
      var d = getDriver();
      return d && typeof d.getWebGLContextCount === 'function' ? d.getWebGLContextCount() : 0;
    },
    auditExclusionZone: function (zoneKey, opts) {
      opts = opts || {};
      var k = String(zoneKey || 'checkout');
      var pathMap = { checkout: '/checkout', policyLite: '/pages/trust-policy', cart4b: '/cart' };
      var el = opts.targetEl || (k === 'z1' ? qs('[data-sv-zone="Z1"], [data-sv-z-zone="Z1"]') : null);
      var p = opts.path || pathMap[k];
      var res = el || p ? this.checkZone(el, { carrierType: opts.carrierType || 'inline', path: p }) : { allowed: false, reason: 'FORBIDDEN_' + k };
      var root = el || document;
      return {
        fxLoaded: !!(res.allowed && global.SVFxSource),
        carriersBound: res.allowed ? qsa('[data-sv-fx-carrier][data-sv-fx-state="mounted"]', root).length : 0,
        portalsMounted: res.allowed ? qsa('[data-sv-fx-portal="true"][data-sv-fx-elevated="true"]', root).length : 0,
        arbiterDenied: !res.allowed,
        reason: res.reason
      };
    }
  };

  /* 3.5 Shared SVFrameClock Singleton (3D Yield + 500ms Global Idle Stop + Median FPS Probe) */
  var clockState = {
    subs: Object.create(null), order: [], rafId: 0, lastTs: 0, lastActiveTs: 0,
    interactionActive: false, interactionOwner: null, yieldedAmbientCount: 0, fpsSamples: [], state: 'idle-paused'
  };

  function sampleFpsMedian() {
    if (!clockState.fpsSamples.length) return 60;
    var s = clockState.fpsSamples.slice().sort(function (a, b) { return a - b; });
    return Math.round(s[s.length >> 1]);
  }

  function clockTick(now) {
    if (!clockState.order.length || clockState.state !== 'running') { clockState.rafId = 0; return; }
    var dt = clockState.lastTs ? Math.max(1, now - clockState.lastTs) : 16.67;
    clockState.lastTs = now;
    clockState.fpsSamples.push(Math.min(120, 1000 / dt));
    if (clockState.fpsSamples.length > 30) clockState.fpsSamples.shift();
    for (var i = 0; i < clockState.order.length; i++) {
      var sub = clockState.subs[clockState.order[i]];
      if (!sub) continue;
      if (clockState.interactionActive && sub.priority === 'ambient') { clockState.yieldedAmbientCount++; continue; }
      safe(function () { sub.fn(dt, now); });
    }
    if (!clockState.interactionActive && (now - clockState.lastActiveTs >= 500)) { SVFrameClock.pause(); return; }
    clockState.rafId = global.requestAnimationFrame ? global.requestAnimationFrame(clockTick) : 0;
  }

  var SVFrameClock = {
    subscribe: function (id, fn, opts) {
      if (!id || typeof fn !== 'function') return function () {};
      if (!clockState.subs[id]) clockState.order.push(id);
      clockState.subs[id] = { id: id, fn: fn, priority: (opts && opts.priority) || 'ambient' };
      this.poke();
      return function () { SVFrameClock.unsubscribe(id); };
    },
    unsubscribe: function (id) { delete clockState.subs[id]; clockState.order = clockState.order.filter(function (k) { return k !== id; }); if (!clockState.order.length) this.pause(); },
    setInteractionActive: function (active, owner) {
      clockState.interactionActive = !!active; clockState.interactionOwner = active ? (owner || 'spatial-3d') : null;
      if (active) this.poke(); else clockState.lastActiveTs = nowMs();
    },
    poke: function () {
      clockState.lastActiveTs = nowMs();
      if (prefersReducedMotion() || getQueryParam('sv_fx') === 'off' || !clockState.order.length) return;
      docEl.removeAttribute('data-sv-fx-raf-idle');
      if (clockState.state !== 'running') { clockState.state = 'running'; clockState.lastTs = clockState.lastActiveTs; if (!clockState.rafId && global.requestAnimationFrame) clockState.rafId = global.requestAnimationFrame(clockTick); }
    },
    pause: function () {
      clockState.state = 'idle-paused';
      if (clockState.rafId && global.cancelAnimationFrame) global.cancelAnimationFrame(clockState.rafId);
      clockState.rafId = 0; docEl.setAttribute('data-sv-fx-raf-idle', 'paused');
    },
    evaluateFpsBreaker: function (fpsIn, msIn) {
      var fps = fpsIn !== undefined ? +fpsIn : sampleFpsMedian(), ms = +(msIn || 0), rt = global.SVTemplateRuntime;
      if (fps < 36 && ms >= 1500) {
        return (rt && rt.applyRuntimeBreaker) ? rt.applyRuntimeBreaker(fps, ms)
          : { level: fps < 24 ? 2 : 1, action: fps < 24 ? 'FALLBACK_2D' : 'THROTTLE_DPR1_NO_MSAA', fps: fps, sustainedMs: ms };
      }
      return { level: 0, action: 'NOMINAL', fps: fps, sustainedMs: ms };
    },
    getStats: function () {
      return {
        state: clockState.state, subscriberCount: clockState.order.length,
        interactionActive: clockState.interactionActive, interactionOwner: clockState.interactionOwner,
        yieldedAmbientCount: clockState.yieldedAmbientCount, medianFps: sampleFpsMedian(),
        l1ThresholdFps: 36, l2ThresholdFps: 24
      };
    }
  };

  /* 4. Preset Carrier Bus (SVFxSource) & SFX-4-CANARY-PROBE */
  var fxState = {
    tier: 'r2',
    plugins: Object.create(null),
    slotOwners: Object.create(null),
    instances: Object.create(null),
    mountedCleanups: [],
    sharedIo: null,
    idleTimer: null,
    elevatedPlugin: null,
    quarantined: Object.create(null)
  };

  function isFxDisabled() {
    if (prefersReducedMotion() || getQueryParam('sv_fx') === 'off' || getQueryParam('sv_season') === 'off') return true;
    return (fxState.tier || docEl.getAttribute('data-sv-fx-tier') || 'r2') === 'r1';
  }

  function validatePluginSpec(id, s) {
    if (!id || typeof id !== 'string') return 'INVALID_PLUGIN_ID';
    if (!s || typeof s !== 'object') return 'INVALID_PLUGIN_SPEC';
    if (FIXED_SCOPES.indexOf(s.scope) === -1) return 'INVALID_SFX_SCOPE';
    if (CARRIER_TYPES.indexOf(s.carrierType || 'inline') === -1) return 'INVALID_CARRIER_TYPE';
    if (fxState.plugins[id]) return 'DUPLICATE_PLUGIN_ID';
    if (s.slotId && fxState.slotOwners[s.slotId] && fxState.slotOwners[s.slotId] !== id) return 'SLOT_CONFLICT_SAME_TYPE';
    var raw = safe(function () { return JSON.stringify(s); }, '') + (s.cssText || '');
    return BARE_HEX_RE.test(raw) ? 'BARE_HEX_FORBIDDEN' : (EXTERNAL_CDN_RE.test(raw) ? 'EXTERNAL_CDN_FORBIDDEN' : null);
  }

  function runMountedPlugin(id, el) {
    var pl = fxState.plugins[id];
    if (!pl || fxState.quarantined[id] || seoState.quarantinedPlugins[id]) return;
    if (!SVElevationArbiter.checkZone(el, { slotId: id, carrierType: pl.carrierType }).allowed) return;
    if (isFxDisabled()) { el.setAttribute('data-sv-fx-state', 'static-degraded'); return; }
    el.setAttribute('data-sv-fx-state', 'mounted');
    if (typeof pl.onMount === 'function') {
      seoState.activeWriterPlugin = id;
      var c = safe(function () { return pl.onMount(el, { tier: fxState.tier, origin: ORIGIN_E0, clock: SVFrameClock }); }, null);
      seoState.activeWriterPlugin = null;
      if (typeof c === 'function') fxState.mountedCleanups.push({ id: id, fn: c });
    }
  }

  function stepCarrier(id, state, hook, clearCleanup) {
    var pl = fxState.plugins[id], inst = fxState.instances[id];
    if (!inst) return { ok: false, reason: 'NOT_MOUNTED' };
    if (clearCleanup && typeof inst.cleanup === 'function') { safe(inst.cleanup); inst.cleanup = null; }
    inst.state = state;
    if (inst.hostEl) inst.hostEl.setAttribute('data-sv-fx-state', state);
    if (pl && typeof pl[hook] === 'function' && state !== 'degraded') safe(function () { pl[hook](inst.hostEl); });
    return { ok: true, id: id, state: state };
  }

  var SVFxSource = {
    version: '1.1.0',
    frameClock: SVFrameClock,
    registerPlugin: function (id, spec) {
      var err = validatePluginSpec(id, spec);
      if (err) return { ok: false, reason: err, id: id };
      var e = Object.assign({ id: id, carrierType: 'inline', tier: 'r2|r3' }, spec);
      fxState.plugins[id] = e;
      if (e.slotId) fxState.slotOwners[e.slotId] = id;
      return { ok: true, id: id, scope: e.scope, carrierType: e.carrierType };
    },
    unregisterPlugin: function (id) {
      var pl = fxState.plugins[id];
      if (!pl) return { ok: false, reason: 'NOT_FOUND' };
      fxState.mountedCleanups = fxState.mountedCleanups.filter(function (c) { if (c.id === id) { safe(c.fn); return false; } return true; });
      if (pl.slotId && fxState.slotOwners[pl.slotId] === id) delete fxState.slotOwners[pl.slotId];
      if (fxState.instances[id]) this.disposeCarrier(id);
      delete fxState.plugins[id];
      return { ok: true, id: id, activePlugins: Object.keys(fxState.plugins).length };
    },
    mountCarrier: function (id, hostEl) {
      var pl = fxState.plugins[id];
      if (!pl || fxState.quarantined[id]) return { ok: false, reason: 'PLUGIN_UNAVAILABLE' };
      var el = hostEl || qs('[data-sv-fx-carrier="' + (pl.slotId || id) + '"]');
      var z = SVElevationArbiter.checkZone(el, { slotId: id, carrierType: pl.carrierType });
      if (!z.allowed) return { ok: false, reason: z.reason };
      if (el && el.closest && el.closest('[data-sv-seo-shell="isolated"]') && pl.carrierType !== 'inline') return { ok: false, reason: 'SEO_SHELL' };
      if (pl.carrierType === 'elevated-fx-carrier' && SVElevationArbiter.getMaxContexts() > 1) return { ok: false, reason: 'MAX_CTX' };
      var off = isFxDisabled(), inst = fxState.instances[id] || { id: id, hostEl: el, cleanup: null };
      inst.hostEl = el || inst.hostEl;
      inst.state = off ? 'degraded' : 'mounted';
      if (inst.hostEl) inst.hostEl.setAttribute('data-sv-fx-state', off ? 'static-degraded' : 'mounted');
      if (!off && typeof pl.onMount === 'function') {
        seoState.activeWriterPlugin = id;
        inst.cleanup = safe(function () { return pl.onMount(inst.hostEl, { tier: fxState.tier, origin: ORIGIN_E0, clock: SVFrameClock }); }, null);
        seoState.activeWriterPlugin = null;
      }
      fxState.instances[id] = inst;
      return { ok: true, id: id, state: inst.state, carrierType: pl.carrierType };
    },
    pauseCarrier: function (id) { return stepCarrier(id, 'paused', 'onPause'); },
    resumeCarrier: function (id) { return stepCarrier(id, isFxDisabled() ? 'degraded' : 'mounted', 'onResume'); },
    unmountCarrier: function (id) { return stepCarrier(id, 'unmounted', 'onUnmount', true); },
    disposeCarrier: function (id) {
      var pl = fxState.plugins[id], inst = fxState.instances[id];
      if (inst && inst.state !== 'unmounted') this.unmountCarrier(id);
      if (pl && typeof pl.onDispose === 'function') safe(function () { pl.onDispose(inst && inst.hostEl); });
      if (inst && inst.hostEl) inst.hostEl.removeAttribute('data-sv-fx-state');
      delete fxState.instances[id];
      SVFrameClock.unsubscribe(id);
      return { ok: true, id: id, state: 'disposed' };
    },
    quarantinePlugin: function (id, reason) {
      fxState.quarantined[id] = reason || 'QUARANTINED';
      return this.unregisterPlugin(id);
    },
    mountCarriers: function (rootEl) {
      var z = SVElevationArbiter.checkZone(rootEl || doc.body, { carrierType: 'inline' });
      var carriers = qsa('[data-sv-fx-carrier]', rootEl);
      if (!z.allowed) return { mounted: 0, skipped: carriers.length, reason: z.reason };
      if (!fxState.sharedIo && typeof IntersectionObserver === 'function') {
        fxState.sharedIo = new IntersectionObserver(function (entries) {
          entries.forEach(function (ent) {
            if (!ent.isIntersecting) return;
            var pid = fxState.slotOwners[ent.target.getAttribute('data-sv-fx-carrier')];
            if (pid) runMountedPlugin(pid, ent.target);
            fxState.sharedIo.unobserve(ent.target);
          });
        }, { threshold: 0.05 });
      }
      var count = 0, skipped = 0;
      each(carriers, function (el) {
        if (!SVElevationArbiter.checkZone(el, { carrierType: 'inline' }).allowed) { skipped++; return; }
        count++;
        if (isFxDisabled()) { el.setAttribute('data-sv-fx-state', 'static-degraded'); return; }
        el.setAttribute('data-sv-fx-state', 'carrier-ready');
        var pid = fxState.slotOwners[el.getAttribute('data-sv-fx-carrier')];
        if (pid) {
          if (fxState.sharedIo) fxState.sharedIo.observe(el); else runMountedPlugin(pid, el);
          setTimeout(function () { if (el.getAttribute('data-sv-fx-state') !== 'mounted') runMountedPlugin(pid, el); }, 1200);
        }
      });
      if (fxState.idleTimer) clearTimeout(fxState.idleTimer);
      fxState.idleTimer = setTimeout(function () { docEl.setAttribute('data-sv-fx-raf-idle', 'paused'); }, 500);
      return { mounted: count, skipped: skipped, degraded: isFxDisabled(), tier: this.getTier() };
    },
    elevate: function (pluginId, triggerEl) {
      var portal = qs('[data-sv-fx-portal="true"]');
      if (!portal) return { ok: false, reason: 'NO_PORTAL_FOUND' };
      if (cls(portal, SEO_SEL)) return { ok: false, reason: 'PORTAL_NESTED_IN_SEO_SHELL' };
      var pl = fxState.plugins[pluginId];
      if (!pl || pl.carrierType !== 'portal-elevation') return { ok: false, reason: 'INVALID_PORTAL_PLUGIN' };
      if (isFxDisabled()) return { ok: false, reason: 'DEGRADED_STATIC_R1' };
      var setP = function (v) { portal.hidden = !v; if (v) portal.setAttribute('data-sv-fx-elevated', 'true'); else portal.removeAttribute('data-sv-fx-elevated'); };
      var arb = SVElevationArbiter.requestElevation('SV-FX-Source', pluginId, {
        triggerEl: triggerEl || portal,
        onPause: function () { setP(false); },
        onResume: function () { setP(true); },
        onRetreat: function () { setP(false); fxState.elevatedPlugin = null; }
      });
      if (!arb.ok) return arb;
      setP(true); fxState.elevatedPlugin = pluginId;
      return { ok: true, pluginId: pluginId, arbiter: arb };
    },
    retreat: function (reason) {
      return !fxState.elevatedPlugin ? { ok: true, state: 'IDLE' } : SVElevationArbiter.releaseElevation('SV-FX-Source', fxState.elevatedPlugin, reason || 'FX_RETREAT');
    },
    bindModelProfile: function (id, m, p, el) {
      var z = SVElevationArbiter.checkZone(el, { carrierType: 'model-profile' }), r1 = function (rs) { return { ok: false, fallback: 'r1', reason: rs }; };
      if (!z.allowed) return r1(z.reason);
      if (!p || !p.schema_version) return r1('MALFORMED_FX_PROFILE');
      if (!m || m.sha256 !== p.model_sha256) return r1('SHA256_MISMATCH');
      if (p.requiredAnchor && !qs('[data-sv-anchor="' + p.requiredAnchor + '"]', el)) return r1('MISSING_ANCHOR');
      if (p.simulateTimeoutMs > 3000) return r1('TIMEOUT_3000MS');
      return p.simulateWebGLLoss ? r1('WEBGL_CONTEXT_LOST') : { ok: true, modelId: id, tier: this.getTier(), anchor: p.requiredAnchor || 'HS_01' };
    },
    setTier: function (nextTier) {
      var t = String(nextTier || 'r2').toLowerCase();
      if (t !== 'r1' && t !== 'r2' && t !== 'r3') t = 'r2';
      if (prefersReducedMotion() || getQueryParam('sv_fx') === 'off' || getQueryParam('sv_season') === 'off') t = 'r1';
      fxState.tier = t; docEl.setAttribute('data-sv-fx-tier', t); return t;
    },
    getTier: function () { return docEl.getAttribute('data-sv-fx-tier') || fxState.tier; },
    getMetrics: function () {
      return {
        version: '1.1.0', tier: this.getTier(), degraded: isFxDisabled(),
        registeredPlugins: Object.keys(fxState.plugins), quarantinedPlugins: Object.keys(fxState.quarantined),
        carriersCount: qsa('[data-sv-fx-carrier]').length, portalsCount: qsa('[data-sv-fx-portal="true"]').length,
        frameClock: SVFrameClock.getStats(), arbiter: SVElevationArbiter.getState(), seo: SVSeoIsolationSentinel.getDriftReport()
      };
    },
    runCanaryProbeSuite: function () {
      var self = this, arb = SVElevationArbiter, lock = {};
      ['checkout', 'policyLite', 'cart4b', 'z1'].forEach(function (k) { lock[k] = arb.auditExclusionZone(k); });
      function runLc(id, ct, withMid) {
        var log = [], spec = { scope: 'SFX-4', carrierType: ct, onMount: function () { log.push('m'); }, onDispose: function () { log.push('d'); } };
        if (withMid) { spec.onPause = function () { log.push('p'); }; spec.onResume = function () { log.push('r'); }; spec.onUnmount = function () { log.push('u'); }; }
        self.registerPlugin(id, spec); self.mountCarrier(id, document.body);
        if (withMid) { self.pauseCarrier(id); self.resumeCarrier(id); self.unmountCarrier(id); }
        var r = self.disposeCarrier(id); self.unregisterPlugin(id);
        return log.join('') === (withMid ? 'mprud' : 'md') && r.state === 'disposed';
      }
      var validM = SVMotionDNA.deriveModelProfile('M-Bundle', { zeta: 0.88 });
      var badZ = SVMotionDNA.deriveModelProfile('M-Bundle', { zeta: 0.35 });
      var badG = SVMotionDNA.deriveModelProfile('M-Scene', { stageGlowPct: 65, viewportGlowPct: 30 });
      var badS = this.registerPlugin('SFX-5-ILLEGAL', { scope: 'SFX-5' });
      var tmpP = this.registerPlugin('SFX-4-TMP', { scope: 'SFX-4', carrierType: 'inline', slotId: 'inline:tmp' });
      var unreg = this.unregisterPlugin('SFX-4-TMP');
      SVFrameClock.setInteractionActive(true, 'probe-3d');
      var cy = SVFrameClock.getStats().interactionActive === true;
      SVFrameClock.setInteractionActive(false, 'probe-3d');
      var f1 = this.bindModelProfile('m', { sha256: 'a' }, { schema_version: '1.0', model_sha256: 'b' }, document.body);
      var f2 = this.bindModelProfile('m', { sha256: 'a' }, null, document.body);
      return {
        canaryPlugin: fxState.plugins['SFX-4-CANARY-PROBE'] ? 'ACTIVE' : 'MISSING',
        lineageMValid: validM.ok === true,
        lineageMBadZetaBlocked: badZ.blocked === true,
        lineageMBadGlowBlocked: badG.blocked === true,
        scope5Rejected: badS.ok === false,
        registerUnregisterClean: tmpP.ok === true && unreg.ok === true,
        frameClockYieldReady: cy,
        carrierLifecycles: { elevated: runLc('SFX-4-EL', 'elevated-fx-carrier', true), standalone: runLc('SFX-4-ST', 'standalone-fx-page-carrier', false) },
        forbiddenZones: { checkout: lock.checkout.arbiterDenied, z1: lock.z1.arbiterDenied, policyLite: lock.policyLite.arbiterDenied, cart4b: lock.cart4b.arbiterDenied },
        exclusionLocksExplicit: lock,
        modelFaultSilentR1: f1.fallback === 'r1' && f2.fallback === 'r1',
        seoTamperProbe: SVSeoIsolationSentinel.runHostileTamperCheck()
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
    SVFxSource.setTier(docEl.getAttribute('data-sv-fx-tier') || 'r2');
    SVSeoIsolationSentinel.initBaseline();
    SVFxSource.mountCarriers(doc);
  }
  if (doc.readyState !== 'loading') boot(); else doc.addEventListener('DOMContentLoaded', boot);
  Object.assign(global, { SVMotionDNA: SVMotionDNA, SVSeoIsolationSentinel: SVSeoIsolationSentinel, SVElevationArbiter: SVElevationArbiter, SVFrameClock: SVFrameClock, SVFxSource: SVFxSource });
})(window);
