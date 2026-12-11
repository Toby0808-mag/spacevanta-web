/* SV-FX Flow Field v2 | SFX-0-FLOW-FIELD-V2 | single passive viewport sampler -> --sv-flow-x / --sv-flow-y / --sv-scroll-v
   One rAF loop, active only while input is moving; 500ms idle -> loop stops, scroll-v zeroed. 0 per-component listeners. */
(function (G) {
  'use strict';
  var D = document, R = D.documentElement, P = (G.location && G.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(P)) return;
  if (G.SVFlowField && G.SVFlowField.version === '2.0.0') return;
  var qs = (G.location && G.location.search) || '';
  function off() {
    try { if (G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches) return true; } catch (_) {}
    var c = G.navigator && G.navigator.connection; if (c && c.saveData) return true;
    if (/[?&]sv_fx(_flow)?=off(&|$)/.test(qs) || /[?&]sv_tier=(r1|2d)(&|$)/.test(qs)) return true;
    if (R.getAttribute('data-sv-fx-tier') === 'r1') return true;
    return false;
  }
  var st = { version: '2.0.0', plugin: 'SFX-0-FLOW-FIELD-V2', ticks: 0, listeners: 0, lastTickAt: 0, running: false, avgMs: 0, maxMs: 0, disabled: false };
  function policyLite() {
    var m = D.getElementById('MainContent');
    return !!(m && (m.getAttribute('data-sv-trust-mode') === 'policy-lite' || m.getAttribute('data-sv-layout') === 'policy-lite' || m.getAttribute('data-sv-sub-layer') === '4B'));
  }
  if (off() || policyLite()) { st.disabled = true; G.SVFlowField = st; st.getStatus = function () { return st; }; return; }
  var tx = 0, ty = 0, cx = 0, cy = 0, sv = 0, lastY = G.pageYOffset || 0, lastT = 0, quietSince = 0, raf = 0;
  var vx = '0', vy = '0', vs = '0';
  var W = G.innerWidth || 1, H = G.innerHeight || 1;
  function q(n) { return (Math.round(n * 50) / 50).toFixed(2); }
  function frame(t) {
    var t0 = G.performance ? G.performance.now() : 0;
    st.ticks++; st.lastTickAt = Date.now();
    cx += (tx - cx) * 0.14; cy += (ty - cy) * 0.14;
    var y = G.pageYOffset || 0, dt = Math.max(8, t - lastT || 16);
    var v = Math.min(1, Math.abs(y - lastY) / dt / 3); lastY = y; lastT = t;
    sv += (v - sv) * 0.22; if (sv < 0.01) sv = 0;
    var a = q(cx), b = q(cy), c = q(sv);
    var moving = Math.abs(tx - cx) > 0.004 || Math.abs(ty - cy) > 0.004 || sv > 0.01;
    if (a !== vx) { vx = a; R.style.setProperty('--sv-flow-x', a); }
    if (b !== vy) { vy = b; R.style.setProperty('--sv-flow-y', b); }
    if (c !== vs) { vs = c; R.style.setProperty('--sv-scroll-v', c); }
    if (moving) quietSince = t; 
    var d = G.performance ? G.performance.now() - t0 : 0; st.avgMs = st.avgMs ? st.avgMs * 0.9 + d * 0.1 : d; if (d > st.maxMs) st.maxMs = d;
    if (t - quietSince > 500) { st.running = false; raf = 0; if (vs !== '0.00') { vs = '0.00'; R.style.setProperty('--sv-scroll-v', '0'); } return; }
    raf = G.requestAnimationFrame(frame);
  }
  function wake() { quietSince = G.performance ? G.performance.now() : Date.now(); if (!raf) { st.running = true; raf = G.requestAnimationFrame(frame); } }
  function onPtr(e) { if (e.pointerType === 'touch') return; tx = (e.clientX / W - 0.5) * 2; ty = (e.clientY / H - 0.5) * 2; wake(); }
  G.addEventListener('pointermove', onPtr, { passive: true }); st.listeners++;
  G.addEventListener('scroll', wake, { passive: true }); st.listeners++;
  G.addEventListener('resize', function () { W = G.innerWidth || 1; H = G.innerHeight || 1; }, { passive: true }); st.listeners++;
  st.getStatus = function () { return { version: st.version, plugin: st.plugin, ticks: st.ticks, listeners: st.listeners, running: st.running, avgFrameMs: +st.avgMs.toFixed(3), maxFrameMs: +st.maxMs.toFixed(3), idleMsSinceLastTick: Date.now() - st.lastTickAt }; };
  G.SVFlowField = st;
})(window);
