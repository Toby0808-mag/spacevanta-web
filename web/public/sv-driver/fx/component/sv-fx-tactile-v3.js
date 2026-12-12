/* Space Vanta — Wave FX-3 Batch 1: SFX-2-TACTILE-SYSTEM-V3 Controlled Shard | <= 8KB gz | LOCK-Z0/Z1 | 0 WebGL */
(function (G) {
'use strict';
var D = document, R = D.documentElement, P = (G.location && G.location.pathname) || '';
if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(P)) return;
if (G.SVFxTactileSystemV3 && G.SVFxTactileSystemV3.version === '3.0.0') return;
var PID = 'SFX-2-TACTILE-SYSTEM-V3';
var EZ = 'cubic-bezier(0.22, 1, 0.36, 1)';
/* Dual-speed: Gear 1 feather reflex omega=24 zeta=0.82 (pills/buttons/dock/tabs/hotspots); Gear 2 structural omega=14.25 zeta=0.88 (drawers/cards) */
var G1 = { omega: 24, zeta: 0.82 }, G2 = { omega: 14.25, zeta: 0.88 };
function springAt(g, t) { var w = g.omega, z = g.zeta, wd = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * t); return 1 - e * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t)); }
function springKf(g, ms, n, fn) { var out = [], i; for (i = 0; i <= n; i++) { var f = i / n, p = i === n ? 1 : springAt(g, f * ms / 1000); out.push(Object.assign({ offset: f }, fn(p))); } return out; }
var DP = '[data-sv-trust-mode="policy-lite"],[data-sv-layout="policy-lite"]';
var Z1 = '[data-sv-zone="z1" i],[data-sv-z-zone="z1" i],[data-sv-price],[data-sv-count],[data-sv-cart-count],.sv-cart-summary,[data-sv-cart-checkout-btn],[data-sv-pdp-add-cart],.sv-pdp-cta-primary';
var TSEL = '[data-sv-hero-hp],.sv-scene-hotspot,.sv-mto-hotspot,.sv-hotspot-chip,[data-sv-pdp-hs],.sv-col-pill,.sv-col-diet,.sv-pool-chip,.sv-lab-chip,[data-sv-sys-diet],.sv-pdp-tab,.sv-pdp-thumb,.sv-scene-tab,.sv-scene-pack-btn,.sv-mto-mode-btn,.sv-rail-tab,.sv-wb2d-slot-btn,.sv-col-inspect-btn,.sv-col-add-btn,.sv-bundle-mini-btn,.sv-bundle-stage-overlay__btn,.sv-craft-portal-trigger,.sv-scene-pill,.sv-btn-funnel,.sv-wb2d-card__action,.sv-lab-verify-btn,[data-sv-view-toggle],[data-sv-3d-engage-btn],[data-sv-rail-collapse],[data-sv-sheet-toggle],.sv-help-tab,.sv-help-trigger,.sv-tactile-target,[data-sv-model-space-trigger],[data-sv-pdp-compare-toggle],[data-sv-row-inc],[data-sv-row-dec],[data-sv-row-remove],.sv-home-funnel__item,.sv-wb25-btn,[data-sv-lab-drawer-close],[data-sv-fx="tactile"]';
var RAILS = [
['[data-sv-template="collection-v2"] .sv-col-filter-row[role="tablist"]', '[data-sv-col-pool]'],
['[data-sv-pool-bar]', '[data-sv-pool-filter]'],
['.sv-rail-tabs', '[data-sv-rail-tab]'],
['[data-sv-template="scene-v2"] .sv-scene-tabs', '[data-sv-scene-preset]'],
['.sv-home-scene__tabs', '[data-sv-home-scene-tab]'],
['[data-sv-template="pdp-v2"] .sv-pdp-media-tabs', '.sv-pdp-tab'],
['[data-sv-template="mto-v2"] .sv-mto-mode-tabs', '[data-sv-mto-mode]']
];
var v3 = {
mounted: false, registered: false, man: '', anims: new Set(), echoAnim: null,
prEl: null, prTm: 0, clk: false, ecoTick: 0,
m: {
pressCount: 0, releaseCount: 0, flipCount: 0, drawerOpenCount: 0, drawerCloseCount: 0,
slotEchoCount: 0, peakConcurrentWaapi: 0, peakConcurrentSlotEcho: 0,
z1BlockedCount: 0, z1ProximityFusedCount: 0, minAnimatedDistanceToZ1Px: 999,
lastFlipLayoutReads: 0, lastFlipDurationMs: 0, lastPressDurationMs: 0,
lastReleaseDurationMs: 0, lastDrawerDurationMs: 0, lastSlotEchoMs: 0
}
};
function ok(f, fb) { try { return f(); } catch (e) { return fb; } }
function q(s, r) { return (r || D).querySelector(s); }
function qa(s, r) { return (r || D).querySelectorAll(s); }
function ea(l, f) { Array.prototype.forEach.call(l || [], f); }
function ga(e, k) { return e && e.getAttribute ? e.getAttribute(k) : null; }
function sa(e, k, v) { if (e && e.setAttribute) e.setAttribute(k, v); }
function cl(e, s) { return e && e.closest ? e.closest(s) : null; }
function on(e, v, f, o) { if (e && e.addEventListener) e.addEventListener(v, f, o); }
function prm() { return ok(function () { return !!(G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches); }, false); }
function sd() { return ok(function () { return !!(G.navigator && G.navigator.connection && G.navigator.connection.saveData); }, false); }
function qp(k) { var m = new RegExp('(?:^|[?&])' + k + '=([^&]+)', 'i').exec((G.location && G.location.search) || ''); return m ? decodeURIComponent(m[1]).toLowerCase() : ''; }
function isPL(e) {
if (/^(\/[a-z]{2,3}-[a-z]{2})?\/pages\/(trust-policy|shipping-ddp-guarantee|policies)(\/|$)/i.test(P)) return true;
var m = q('#MainContent');
if (m && (ga(m, 'data-sv-trust-mode') === 'policy-lite' || ga(m, 'data-sv-layout') === 'policy-lite')) return true;
return !!(cl(e, DP) || q(DP));
}
function isC4b(e) {
return /^(\/[a-z]{2,3}-[a-z]{2})?\/cart(\/|$)/i.test(P) || !!(cl(e, '[data-sv-sub-layer="4B"],[data-sv-template="cart-v2"]') || q('[data-sv-sub-layer="4B"],[data-sv-template="cart-v2"]'));
}
function isZ1(e) { return !!(e && e.matches && (e.matches(Z1) || cl(e, Z1))); }
function inSeo(e) { return !!cl(e, '[data-sv-seo-shell="isolated"]'); }
var CONTROLS = 'a[href],button,input,select,textarea,summary,[role="button"],[role="tab"]';
function eligibleControl(e) {
  return e && e.matches(CONTROLS) && !isZ1(e) && !q(Z1, e) && !inSeo(e) && !isPL(e);
}
function watchControlHooks() {
  var pending = new Set(), roots = new Set(), scheduled = false;
  function flush() {
    var until = G.performance.now() + 8;
    for (var node of roots) {
      roots.delete(node);
      if (node.isConnected) collect(node);
      if (G.performance.now() >= until) break;
    }
    for (var el of pending) {
      pending.delete(el);
      if (el.isConnected && eligibleControl(el) && !el.hasAttribute('data-sv-fx')) sa(el, 'data-sv-fx', 'tactile');
      if (G.performance.now() >= until) break;
    }
    if (pending.size || roots.size) schedule();
    else scheduled = false;
  }
  function schedule() {
    if (G.requestIdleCallback) G.requestIdleCallback(flush, { timeout: 350 });
    else setTimeout(flush, 16);
  }
  function collect(node) {
    if (node.matches && node.matches(TSEL)) pending.add(node);
    ea(qa(TSEL, node), function (el) { pending.add(el); });
  }
  function scan(node) {
    roots.add(node);
    if (!scheduled) { scheduled = true; schedule(); }
  }
  scan(D.body);
  if (G.MutationObserver) new G.MutationObserver(function (records) {
    records.forEach(function (record) {
      ea(record.addedNodes, function (node) { if (node.nodeType === 1) scan(node); });
    });
  }).observe(D.body, { childList: true, subtree: true });
}
if (isPL()) return;
function pTier() {
if (v3.man) return v3.man;
var ds = (D.body && D.body.dataset) || {}, bs = ga(R, 'data-sv-breaker-state') || '', ft = ga(R, 'data-sv-fx-tier') || '', qt = qp('sv_tier'), px = qp('sv_perf_tier');
if (prm() || sd() || qp('sv_fx_component') === 'off' || qp('sv_fx') === 'off' || qp('sv_season') === 'off' || qt === 'r1' || qt === '2d' || px === 'p-c' || ds.svFxComponent === 'false' || ds.svFxEnabled === 'false' || ft === 'r1' || bs === 'preflight-r1' || bs === 'L2-fallback-2d' || ga(R, 'data-sv-perf-tier') === 'P-C') return 'P-C';
if (px === 'p-b' || ga(R, 'data-sv-perf-tier') === 'P-B' || ft === 'r2' || bs === 'L1-throttled') return 'P-B';
return 'P-A';
}
function chkZ1(e) {
if (!e || !e.getBoundingClientRect) return { allowed: false, isZ1: false, fusedI0: true, minDistancePx: 0 };
if (isZ1(e) || (e.querySelector && e.querySelector(Z1))) {
v3.m.z1BlockedCount++;
return { allowed: false, isZ1: true, fusedI0: true, minDistancePx: 0 };
}
var r = e.getBoundingClientRect();
if (!r.width && !r.height) return { allowed: true, isZ1: false, fusedI0: false, minDistancePx: 999 };
var md = Infinity, ef = G.getComputedStyle && G.getComputedStyle(e).position === 'fixed';
ea(qa(Z1), function (z) {
if (z === e || z.contains(e) || e.contains(z)) { md = 0; return; }
var zcs = G.getComputedStyle ? G.getComputedStyle(z) : null;
if (zcs && (zcs.display === 'none' || zcs.visibility === 'hidden')) return;
if (!ef && zcs && zcs.position === 'fixed') return;
var zr = z.getBoundingClientRect();
if (!zr.width && !zr.height) return;
var dx = r.right <= zr.left ? (zr.left - r.right) : (zr.right <= r.left ? (r.left - zr.right) : 0);
var dy = r.bottom <= zr.top ? (zr.top - r.bottom) : (zr.bottom <= r.top ? (r.top - zr.bottom) : 0);
var d = Math.hypot(dx, dy);
if (d < md) md = d;
});
var rd = isFinite(md) ? Math.round(md) : 999;
if (rd < 16) {
v3.m.z1ProximityFusedCount++;
return { allowed: false, isZ1: false, fusedI0: true, minDistancePx: rd };
}
return { allowed: true, isZ1: false, fusedI0: false, minDistancePx: rd };
}
function syncClk() {
var fc = G.SVFrameClock;
if (!fc) return;
if (v3.anims.size > 0 && !v3.clk) {
v3.clk = true;
ok(function () { fc.subscribe('sfx2-tactile-waapi', function () {}, { priority: 'ambient' }); });
} else if (v3.anims.size === 0 && v3.clk) {
v3.clk = false;
ok(function () { fc.unsubscribe('sfx2-tactile-waapi'); });
}
}
function fin(el, a, o) {
v3.anims.delete(a);
if (el && el.__svAnim === a) el.__svAnim = null;
if (!o || o.keepFill !== true) {
ok(function () { a.cancel(); });
if (el && el.style) el.style.transform = '';
}
syncClk();
}
function killAll() {
Array.from(v3.anims).forEach(function (a) { ok(function () { a.cancel(); }); v3.anims.delete(a); });
if (v3.echoAnim) { ok(function () { v3.echoAnim.cancel(); }); v3.echoAnim = null; }
ea(qa('.is-sv-slot-echo'), function (n) { n.classList.remove('is-sv-slot-echo'); });
v3.prEl = null;
syncClk();
}
function goWaapi(el, kf, o, kind) {
if (!el || typeof el.animate !== 'function' || pTier() === 'P-C' || isPL(el)) return null;
var c = kind === 'rail' ? { allowed: true, minDistancePx: 999 } : chkZ1(el);
if (!c.allowed) return null;
if (c.minDistancePx < v3.m.minAnimatedDistanceToZ1Px) v3.m.minAnimatedDistanceToZ1Px = c.minDistancePx;
if (el.__svAnim) { ok(function () { el.__svAnim.cancel(); }); v3.anims.delete(el.__svAnim); }
while (v3.anims.size >= 3) {
var old = v3.anims.values().next().value;
if (!old) break;
ok(function () { old.cancel(); });
v3.anims.delete(old);
}
var a = ok(function () { return el.animate(kf, o); }, null);
if (!a) return null;
el.__svAnim = a;
v3.anims.add(a);
if (v3.anims.size > v3.m.peakConcurrentWaapi) v3.m.peakConcurrentWaapi = v3.anims.size;
syncClk();
a.onfinish = function () { fin(el, a, o); if (o && o.onDone) o.onDone(); };
a.oncancel = function () { fin(el, a, { keepFill: false }); };
return a;
}
function pDip(el) {
if (!el || isC4b(el) || pTier() === 'P-C') return;
if (v3.prEl && v3.prEl !== el) pRel(v3.prEl);
v3.prEl = el;
v3.m.pressCount++;
v3.m.lastPressDurationMs = 96;
goWaapi(el, [{ transform: 'translate3d(0,0,0) scale(1)' }, { transform: 'translate3d(0,2px,0) scale(0.986)' }], { duration: 96, easing: 'cubic-bezier(0.2,0.85,0.32,1)', fill: 'forwards', keepFill: true }, 'press');
clearTimeout(v3.prTm);
v3.prTm = setTimeout(function () { if (v3.prEl === el) pRel(el); }, 420);
}
function pRel(el) {
var tg = el || v3.prEl;
if (!tg) return;
if (v3.prEl === tg) v3.prEl = null;
clearTimeout(v3.prTm);
if (pTier() === 'P-C') {
if (tg.__svAnim) ok(function () { tg.__svAnim.cancel(); });
tg.style.transform = '';
return;
}
v3.m.releaseCount++;
v3.m.lastReleaseDurationMs = 170;
goWaapi(tg, springKf(G1, 170, 8, function (p) { return { transform: 'translate3d(0,' + (2 * (1 - p)).toFixed(3) + 'px,0) scale(' + (0.986 + 0.014 * p).toFixed(5) + ')' }; }), { duration: 170, easing: 'linear', fill: 'none' }, 'release');
}
function actTab(rEl, sel) {
return q(sel + '.is-active,' + sel + '[aria-selected="true"],' + sel + '[aria-pressed="true"]', rEl) || q(sel, rEl);
}
function putSeam(rEl, sel, r1, tg) {
if (!rEl || !tg || inSeo(rEl) || isPL(rEl)) return;
var r2 = r1 && pTier() !== 'P-C' ? tg.getBoundingClientRect() : null;
var sm = q('.sv-fx-seam-rail', rEl);
if (!sm) {
sm = D.createElement('span');
sm.className = 'sv-fx-seam-rail';
sa(sm, 'data-sv-fx-seam-rail', 'true');
sa(sm, 'aria-hidden', 'true');
}
if (sm.parentNode !== tg) tg.appendChild(sm);
if (!r1 || !r2 || !r2.width || !r1.width || pTier() === 'P-C') return;
v3.m.lastFlipLayoutReads = 2;
var w1 = Math.max(12, r1.width - 20), w2 = Math.max(12, r2.width - 20);
var dx = (r1.left + 10) - (r2.left + 10), dy = (r1.bottom - 4) - (r2.bottom - 4), sx = w1 / w2;
if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.01) return;
v3.m.flipCount++;
v3.m.lastFlipDurationMs = 220;
goWaapi(sm, [
{ transform: 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) scaleX(' + sx.toFixed(4) + ')' },
{ transform: 'translate3d(' + (dx * -0.025).toFixed(2) + 'px,0,0) scaleX(' + (1 + (sx - 1) * -0.02).toFixed(4) + ')', offset: 0.72 },
{ transform: 'translate3d(0,0,0) scaleX(1)' }
], { duration: 220, easing: EZ, fill: 'none' }, 'rail');
}
function bindRails(root) {
RAILS.forEach(function (pr) {
var sel = pr[1];
ea(qa(pr[0], root), function (rl) {
if (inSeo(rl) || isPL(rl) || isC4b(rl)) return;
var a = actTab(rl, sel);
if (a) putSeam(rl, sel, null, a);
if (ga(rl, 'data-sv-fx-rail-bound') === 'true') return;
sa(rl, 'data-sv-fx-rail-bound', 'true');
on(rl, 'click', function (e) {
var b = cl(e.target, sel);
if (!b || b.disabled || !rl.contains(b)) { rl.__svPrevAct = null; rl.__svPrevRect = null; return; }
var pv = actTab(rl, sel);
rl.__svPrevAct = pv;
rl.__svPrevRect = pv ? pv.getBoundingClientRect() : null;
}, true);
on(rl, 'click', function (e) {
var b = cl(e.target, sel);
if (!b || b.disabled || !rl.contains(b)) return;
var rc = rl.__svPrevRect, pv = rl.__svPrevAct, tg = actTab(rl, sel);
if (tg && tg !== pv) {
putSeam(rl, sel, rc, tg);
} else {
var sched = G.requestAnimationFrame || function (fn) { return setTimeout(fn, 0); };
sched(function () { putSeam(rl, sel, rc, actTab(rl, sel) || b); });
}
}, false);
});
});
}
function dOpen(el, ax) {
if (!el || isPL(el) || pTier() === 'P-C') return null;
v3.m.drawerOpenCount++;
v3.m.lastDrawerDurationMs = 280;
return goWaapi(el, springKf(G2, 280, 8, function (p) { var d = 1 - p; return { opacity: Math.min(1, Math.max(0, p * 1.15)).toFixed(3), transform: ax === 'x' ? 'translate3d(' + (18 * d).toFixed(2) + 'px,0,0)' : 'translate3d(0,' + (8 * d).toFixed(2) + 'px,0)' }; }).map(function (k, i, arr) { if (i === arr.length - 1) { k.opacity = 1; k.transform = 'translate3d(0,0,0)'; } return k; }), { duration: 280, easing: 'linear', fill: 'none' }, 'drawer');
}
function dClose(el, ax, fn) {
if (!el || isPL(el) || pTier() === 'P-C') { if (fn) fn(); return null; }
v3.m.drawerCloseCount++;
return goWaapi(el, [{ opacity: 1, transform: 'translate3d(0,0,0)' }, { opacity: 0, transform: ax === 'x' ? 'translate3d(14px,0,0)' : 'translate3d(0,6px,0)' }], { duration: 195, easing: EZ, fill: 'none', onDone: fn }, 'drawer');
}
function obsDrawers() {
if (typeof MutationObserver !== 'function') return;
var seen = new WeakMap();
function wH(el, ax) {
if (!el || seen.has(el) || isPL(el)) return;
seen.set(el, true);
var w = el.hidden;
new MutationObserver(function () {
var n = el.hidden;
if (w && !n) dOpen(ax === 'help' ? (q('[data-sv-customer-help-drawer]', el) || el) : el, ax === 'help' || ax === 'x' ? 'x' : 'y');
w = n;
}).observe(el, { attributes: true, attributeFilter: ['hidden'] });
}
function wD(dl) {
if (!dl || seen.has(dl) || isPL(dl)) return;
seen.set(dl, true);
var w = !!dl.open;
new MutationObserver(function () {
var n = !!dl.open;
if (!w && n) dOpen(dl, 'x');
w = n;
}).observe(dl, { attributes: true, attributeFilter: ['open'] });
}
function sc() {
wH(q('[data-sv-lab-drawer]'), 'y');
wH(q('[data-sv-mto-info-wing]'), 'y');
wH(q('[data-sv-customer-help-backdrop]'), 'help');
wD(q('dialog[data-sv-cart-drawer]'));
wD(q('dialog[data-sv-col-dialog]'));
var pl = q('.sv-pdp-lab-drawer');
if (pl && !seen.has(pl)) { seen.set(pl, true); on(pl, 'toggle', function () { if (pl.open) dOpen(q('p', pl) || pl, 'y'); }); }
}
sc();
new MutationObserver(sc).observe(D.body, { childList: true });
new MutationObserver(function () {
if (ga(R, 'data-sv-view-mode') === '2d') {
var wb = q('[data-sv-2d-workbench="true"]');
if (wb && !wb.hidden) dOpen(wb, 'y');
}
}).observe(R, { attributes: true, attributeFilter: ['data-sv-view-mode'] });
}
function boxCnt() {
var s = G.SVEcoStore && G.SVEcoStore.getState ? G.SVEcoStore.getState() : null;
if (!s || !Array.isArray(s.boxes)) return 0;
var b = s.boxes.filter(function (x) { return x && x.box_id === s.active_box_id; })[0] || s.boxes[0];
return b && Array.isArray(b.slots) ? b.slots.reduce(function (n, it) { return n + Math.max(1, Number(it.qty || it.quantity || 1)); }, 0) : 0;
}
function syncEchoPills() {
if (isPL() || isC4b()) return [];
var tx = 'Active Box \u00b7 ' + boxCnt() + '/6', out = [];
[
[q('[data-sv-template="collection-v2"] .sv-col-filter-row[role="group"]'), ''],
[q('[data-sv-studio-mode="bundle"] .sv-studio-hotspots') || q('[data-sv-template="bundle-studio-v2"] .sv-spatial-ambient-meta'), ''],
[q('[data-sv-template="scene-v2"] .sv-scene-canvas'), ' sv-fx-slot-pill--stage'],
[q('[data-sv-template="pdp-v2"]:not([data-sv-wall-niche]) .sv-pdp-media'), '']
].forEach(function (pr) {
var h = pr[0];
if (!h || inSeo(h)) return;
var p = q('[data-sv-fx-slot-echo="true"]', h);
if (!p) {
p = D.createElement('span');
p.className = 'sv-fx-slot-pill' + pr[1];
sa(p, 'data-sv-fx-slot-echo', 'true');
sa(p, 'aria-live', 'polite');
h.appendChild(p);
}
if (p.textContent !== tx) p.textContent = tx;
out.push(p);
});
return out;
}
function echoDrop() {
var ps = syncEchoPills();
if (!ps.length || pTier() === 'P-C') return;
var p = ps[0];
if (v3.echoAnim) { ok(function () { v3.echoAnim.cancel(); }); v3.echoAnim = null; }
ea(qa('.is-sv-slot-echo'), function (n) { n.classList.remove('is-sv-slot-echo'); });
var c = chkZ1(p);
if (!c.allowed) return;
if (c.minDistancePx < v3.m.minAnimatedDistanceToZ1Px) v3.m.minAnimatedDistanceToZ1Px = c.minDistancePx;
if (pTier() === 'P-A') p.classList.add('is-sv-slot-echo');
v3.m.slotEchoCount++;
v3.m.peakConcurrentSlotEcho = 1;
v3.m.lastSlotEchoMs = 210;
v3.echoAnim = goWaapi(p, [{ transform: 'scale(1)' }, { transform: 'scale(1.025)', offset: 0.42 }, { transform: 'scale(1)' }], {
duration: 210, easing: EZ, fill: 'none',
onDone: function () { p.classList.remove('is-sv-slot-echo'); v3.echoAnim = null; }
}, 'slot');
}
function runPostPaintV3() {
var tasks = [
watchControlHooks,
function () { bindRails(D); },
function () { obsDrawers(); },
function () {
syncEchoPills();
var cr = q('[data-sv-rail-panel="catalog"]');
if (cr && typeof MutationObserver === 'function') {
new MutationObserver(function () { bindRails(cr); }).observe(cr, { childList: true });
}
}
];
function stepSlice() {
  tasks.shift()();
  if (tasks.length) schedule();
}
function schedule() {
  if (G.requestAnimationFrame) G.requestAnimationFrame(function () { G.setTimeout(stepSlice, 0); });
  else G.setTimeout(stepSlice, 16);
}
schedule();
}
/* These local selection controls give immediate CSS feedback without geometry reads. */
var NATIVE_PRESS = '[data-sv-pdp-thumb],.sv-scene-pack-btn,.sv-col-pill,[data-sv-model-space-trigger],[data-sv-hero-hp]';
/* Desktop 24px near-field pre-charge: one rAF-coalesced pointermove, no loop, off on touch / reduced motion */
var PC = { rects: [], dirty: true, cur: null, pend: false, lx: 0, ly: 0, bound: false };
function pcBuild() { PC.rects = []; ea(qa(TSEL), function (n) { if (!eligibleControl(n) || n.disabled || n.matches(NATIVE_PRESS)) return; var r = n.getBoundingClientRect(); if (r.width && r.height && r.bottom > -24 && r.top < (G.innerHeight || 0) + 24) PC.rects.push([n, r.left, r.top, r.right, r.bottom]); }); PC.dirty = false; }
function pcRun() {
PC.pend = false; if (PC.dirty) pcBuild();
var x = PC.lx, y = PC.ly, hit = null, i, c;
for (i = 0; i < PC.rects.length; i++) { c = PC.rects[i]; if (x >= c[1] - 24 && x <= c[3] + 24 && y >= c[2] - 24 && y <= c[4] + 24) { hit = c[0]; break; } }
if (hit !== PC.cur) { if (PC.cur) PC.cur.removeAttribute('data-sv-fx-precharge'); PC.cur = hit; if (hit && pTier() !== 'P-C') sa(hit, 'data-sv-fx-precharge', 'true'); }
}
function bindPrecharge() {
if (PC.bound || prm() || sd() || !G.matchMedia || !G.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
PC.bound = true;
on(D, 'pointermove', function (e) {
  if (e.pointerType === 'touch') return;
  PC.lx = e.clientX; PC.ly = e.clientY;
  if (cl(e.target, NATIVE_PRESS) || ga(R, 'data-sv-model-space-state') === 'STATE_1_TRANSITION_400MS') {
    if (PC.cur) PC.cur.removeAttribute('data-sv-fx-precharge');
    PC.cur = null;
    return;
  }
  if (!PC.pend) { PC.pend = true; (G.requestAnimationFrame || setTimeout)(pcRun); }
}, { passive: true });
on(G, 'scroll', function () { PC.dirty = true; }, { passive: true });
on(G, 'resize', function () { PC.dirty = true; }, { passive: true });
}
function mountV3() {
if (v3.mounted || isPL()) return;
v3.mounted = true;
var tier = pTier();
bindPrecharge();
on(D, 'pointerdown', function (e) { if (e.button && e.button !== 0) return; var t = cl(e.target, TSEL); if (eligibleControl(t) && !t.matches(NATIVE_PRESS)) pDip(t); }, { passive: true });
on(D, 'pointerup', function () { pRel(); }, { passive: true });
on(D, 'pointercancel', function () { pRel(); }, { passive: true });
on(D, 'keydown', function (e) { if (e.key !== ' ' && e.key !== 'Enter') return; var t = cl(e.target, TSEL); if (eligibleControl(t) && !t.matches(NATIVE_PRESS)) pDip(t); });
on(D, 'keyup', function () { pRel(); });
on(D, 'click', function (e) {
if (cl(e.target, '[data-sv-col-action="add"],[data-sv-toggle-sku],[data-sv-import-scene],[data-sv-pdp-drop-box],[data-sv-scene-add-all]')) {
var clickAt = Date.now();
setTimeout(function () { if (v3.ecoTick < clickAt - 5) echoDrop(); }, 20);
}
});
var lc = boxCnt();
on(G, 'sv:eco:change', function () {
if (isC4b()) return;
var nc = boxCnt();
syncEchoPills();
if (nc !== lc) { lc = nc; v3.ecoTick = Date.now(); echoDrop(); }
bindRails(D);
});
if (G.matchMedia) {
var mq = ok(function () { return G.matchMedia('(prefers-reduced-motion: reduce)'); }, null);
if (mq && mq.addEventListener) on(mq, 'change', function () { var t = pTier(); sa(R, 'data-sv-tactile-tier', t); if (t === 'P-C') killAll(); });
}
sa(R, 'data-sv-tactile-tier', tier);
runPostPaintV3();
}
function regV3() {
if (v3.registered || isPL()) return;
var fx = G.SVFxSource;
if (fx && fx.registerPlugin) {
var res = ok(function () { return fx.registerPlugin(PID, { scope: 'SFX-2', carrierType: 'inline', slotId: 'inline:tactile-system-v3', tier: 'r2|r3', onMount: mountV3 }); }, { ok: false });
if (res && (res.ok || res.reason === 'DUPLICATE_PLUGIN_ID')) v3.registered = true;
} else v3.registered = true;
var cmp = G.SVFxSfx2Components;
if (cmp && Array.isArray(cmp.pluginIds) && cmp.pluginIds.indexOf(PID) === -1) cmp.pluginIds.push(PID);
}
function boot() {
regV3();
if (D.readyState !== 'loading') {
if (G.requestAnimationFrame) G.requestAnimationFrame(mountV3); else setTimeout(mountV3, 0);
} else on(D, 'DOMContentLoaded', mountV3);
}
G.SVFxTactileSystemV3 = {
version: '3.0.0', pluginId: PID, zeta: 0.88, gear1: G1, gear2: G2, nearFieldPx: 24,
setTier: function (t) { v3.man = (t === 'P-A' || t === 'P-B' || t === 'P-C') ? t : ''; var r = pTier(); sa(R, 'data-sv-tactile-tier', r); if (r === 'P-C') killAll(); return r; },
getTier: pTier, checkZ1Clearance: chkZ1, closeDrawer: dClose, triggerSlotDropEcho: echoDrop,
rebindRails: function () { bindRails(D); syncEchoPills(); },
getStatus: function () {
return {
version: '3.0.0', pluginId: PID, mounted: v3.mounted, registered: v3.registered,
policyLiteDetected: isPL(), perfTier: pTier(), activeWaapiCount: v3.anims.size,
seamRailCount: qa('[data-sv-fx-seam-rail="true"]').length,
slotEchoCount: qa('[data-sv-fx-slot-echo="true"]').length,
gear1: G1, gear2: G2, prechargeBound: PC.bound, metrics: Object.assign({}, v3.m)
};
}
};
boot();
})(window);
