/* Space Vanta · Batch 2 4K Vision FX-Space (SFX-4-VISION-JOURNEY-SPACE & SFX-4-READING-RAIL) */
(function (W) {
'use strict';
var D = document, E = D.documentElement, loc = W.location || {};
if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(loc.pathname || '') || (W.SVFxVisionJourneyV3 && W.SVFxVisionJourneyV3.version === '3.0.0')) return;
var TOT = 13000, CUT = [0, 3200, 7200, 10500, 13000], ACTS = [[1, '01 PACK', '0.0s - 3.2s'], [2, '02 SEA & AIR', '3.2s - 7.2s'], [3, '03 HOME', '7.2s - 10.5s'], [4, '04 EXPLORE', '10.5s - 13.0s']];
var st = { open: 0, settled: 0, paused: 0, mode: 'animated', act: 1, ms: 0, sy: 0, portal: null, ch: null, trig: null, anims: [], tm: 0, unsub: null, reg: 0, ticks: 0, obs: null };
var SR = 'rgb(219,217,218)', SM = 'rgb(61,149,255)', SL = 'rgb(229,255,255)', SP = 'rgb(247,241,231)';
function sf(f, fb) { try { return f(); } catch (e) { return fb; } }
function nt(t) { return '<span translate="no" class="notranslate">' + t + '</span>'; }
function sa(e, k, v) { if (e) e.setAttribute(k, v); }
function svg(vb, ex, b) { return '<svg class="svv-svg" viewBox="' + vb + '"' + ex + '>' + b + '</svg>'; }
function pg(p, f, x) { return '<polygon points="' + p + '" fill="' + f + '"' + (x || '') + '/>'; }
function rc(x, y, w, h, r, f, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + f + '"' + (ex || '') + '/>'; }
function mkt() { var m = /^\/(en-ca|en-gb)(?=\/|$)/i.exec(loc.pathname || '/'), p = m ? '/' + m[1].toLowerCase() : ''; return { p: p, ca: p === '/en-ca' }; }
function isStat() {
var ds = (D.body && D.body.dataset) || {}, q = loc.search || '', perf = E ? E.getAttribute('data-sv-perf-tier') || '' : '', tr = E ? E.getAttribute('data-sv-fx-tier') || 'r2' : 'r2';
return !!(sf(function () { return W.matchMedia('(prefers-reduced-motion: reduce)').matches; }, 0) || sf(function () { return !!(W.navigator && W.navigator.connection && W.navigator.connection.saveData); }, 0) || ds.svFxEnabled === 'false' || ds.svFxPage === 'false' || /(?:^|[?&])sv_(?:fx|fx_page|page|season)=off(?:&|$)/i.test(q) || perf === 'P-C' || tr === 'r1');
}
function cpy(a, m) {
if (a === 1) return ['ACT I · 0.0S – 3.2S · SOLID REALITY', '', nt('SV') + ' · ' + nt('Space Vanta') + ' — Hand-checked &amp; packed at our affiliated Dongguan hub.', 'English over-labeling verified inside a solid 1.5px seam.'];
if (a === 2) return ['ACT II · 3.2S – 7.2S · CROSS-OCEAN DDP', 'FUTURE HORIZON · NOT LIVE TODAY: ' + nt('SE') + ' Logistics · ' + nt('ST') + ' Companion Tech', 'Sea &amp; Air DDP — Duties Included, Straight to Your Door.', 'Prepaid customs clearance across ocean and air lanes.'];
if (a === 3) return ['ACT III · 7.2S – 10.5S · INWARD CONVERGENCE', 'FUTURE HORIZON · NOT LIVE TODAY: ' + nt('SL') + ' Local Living · ' + nt('SC') + ' Ecosystem Synergy', 'At Home with You — Growing Step by Step to Make ' + nt('SV') + ' Better.', m.ca ? 'Resting on your 4000K bar &amp; tabletop glass &amp; metal station — horizons align inward for ' + nt('SV') + '.' : 'Resting on your 4000K home living tabletop — horizons align inward to refine ' + nt('SV') + '.'];
return ['ACT IV · ' + (st.mode === 'static' ? '0MS STATIC EQUIVALENCE' : '10.5S – 13.0S · LIVE DESTINATIONS'), st.mode === 'static' ? 'FUTURE HORIZON · NOT LIVE TODAY: ' + nt('SE') + ' · ' + nt('ST') + ' · ' + nt('SL') + ' · ' + nt('SC') + ' align inward to ' + nt('SV') : '', nt('Space Vanta') + ' — Curated for Your Everyday Today.', 'Four live destinations around consolidated DDP craft.'];
}
function grd(id, x, s) { return '<linearGradient id="' + id + '" x1="' + x + '%" y1="0%" x2="100%" y2="100%">' + s.map(function (z) { return '<stop offset="' + z[0] + '%" stop-color="' + z[1] + '"/>'; }).join('') + '</linearGradient>'; }
function emblem() {
var g2 = 'rgb(111,115,127)';
var dfs = grd('svv-st', 0, [[0, SR], [55, 'rgb(176,180,189)'], [100, g2]]) + grd('svv-gd', 0, [[0, g2], [65, 'rgb(75,79,90)'], [100, 'rgb(49,53,64)']]) + grd('svv-sw', 15, [[0, 'rgb(242,241,240)'], [72, SR], [100, g2]]) + grd('svv-se', 0, [[0, SL], [48, SM], [100, 'rgb(10,108,245)']]);
var P = [['291,363 540,217 668,293 651,331 562,355 423,434 524,544 434,602 294,515', 'gd'], ['291,363 540,217 668,293 562,355 423,434', 'st'], ['291,363 423,434 434,602 294,515', 'gd'], ['440,610 525,556 566,631', 'st'], ['274,789 566,636 553,818 418,878', 'gd'], ['547,533 646,597 718,706 585,789 597,634', 'st'], ['597,634 718,706 585,789', 'gd'], ['417,300 426,296 426,435 415,431', 'se']];
var L = ['423,434 524,544 434,602', '440,610 566,631 274,789', '547,533 597,634 718,706 585,789', '609,480 735,677 875,449'];
return svg('250 195 650 705', ' role="img" aria-label="Primary 5-Facet Mark" data-sv-logo-mark', '<defs>' + dfs + '</defs>' + P.map(function (p) { return pg(p[0], 'url(#svv-' + p[1] + ')'); }).join('') + pg('609,480 696,525 737,598 738,571 875,449 735,677', 'url(#svv-sw)', ' stroke="' + g2 + '" stroke-width="2"') + '<g fill="none" stroke="url(#svv-se)" stroke-width="4" stroke-linecap="round">' + L.map(function (x) { return '<polyline points="' + x + '"/>'; }).join('') + '</g>');
}
function hb(x, y, t, d) { var tx = '<text x="' + (x + 59) + '" y="'; return rc(x, y, 118, 54, 10, 'none', ' stroke-dasharray="5 5"') + tx + (y + 22) + '" font-size="10" fill="' + SR + '" stroke="none">' + t + '</text>' + tx + (y + 40) + '" font-size="8" fill="' + SR + '" stroke="none">FUTURE HORIZON</text><path d="' + d + '" stroke-dasharray="4 4"/>'; }
function stage(m) {
var vb = '0 0 600 420', ah = ' aria-hidden="true"', stN = '" stroke="none" font-size="';
var tbl = m.ca
? '<g data-sv-ca-hardware="non-food-bar-tabletop">' + rc(424, 286, 64, 44, 8, 'rgb(54,60,72)') + rc(112, 288, 58, 42, 6, 'rgb(43,49,61)') + '<text x="456" y="312" fill="' + SP + stN + '10">COASTER</text><text x="141" y="313" fill="' + SP + stN + '10">TRAY</text></g>'
: '<g data-sv-global-tabletop="home-vessel">' + rc(424, 282, 56, 48, 10, 'rgb(54,60,72)') + '<ellipse cx="144" cy="316" rx="34" ry="12" fill="rgb(43,49,61)"/></g>';
var ma = ah + ' text-anchor="middle" stroke="' + SR + '" fill="none"';
var mid = svg(vb, ma + ' opacity="0" data-sv-el="arcs"', '<path d="M 64 252 Q 300 28 536 244" stroke="' + SM + '" stroke-width="2.4"/><path d="M 64 268 Q 300 388 536 258" stroke-width="1.8"/><text x="300" y="92" fill="' + SL + stN + '11">AIR DDP LANE</text><text x="300" y="366" fill="' + SR + stN + '11">SEA DDP LANE</text>') +
svg(vb, ma + ' opacity="0" stroke-width="1.5" data-sv-el="tabletop"', '<ellipse cx="300" cy="342" rx="224" ry="42" fill="rgba(214,165,114,0.16)" stroke="rgba(219,217,218,0.38)"/>' + tbl) +
svg(vb, ma + ' stroke-width="1.8" data-sv-el="parcel"', pg('300,88 438,148 300,210 162,148', 'rgb(78,86,102)') + pg('162,148 300,210 300,336 162,272', 'rgb(43,49,61)') + pg('438,148 300,210 300,336 438,272', 'rgb(60,67,82)') + pg('292,126 358,156 312,178 246,148', 'rgb(242,241,240)', ' stroke="' + SM + '"') + '<line x1="230" y1="118" x2="370" y2="180" stroke="' + SM + '" stroke-width="2.2"/><text x="300" y="268" fill="' + SL + stN + '16" font-weight="700">SV</text>') +
'<svg class="svv-svg svv-dh" viewBox="' + vb + '"' + ma + ' data-sv-el="horizon-se-st">' + hb(18, 34, 'SE LOGISTICS', 'M 136 62 L 236 134') + hb(464, 34, 'ST COMPANION', 'M 464 62 L 364 134') + '</svg>' +
'<svg class="svv-svg svv-dh" viewBox="' + vb + '"' + ma + ' data-sv-el="horizon-sl-sc">' + hb(18, 328, 'SL LOCAL LIVING', 'M 136 350 L 236 274') + hb(464, 328, 'SC SYNERGY', 'M 464 350 L 364 274') + '</svg>';
return '<div class="svv-st notranslate" translate="no" data-sv-vision-stage>' +
'<div data-sv-layer="back">' + svg(vb, ah, '<defs><radialGradient id="svv-w" cx="50%" cy="54%" r="48%"><stop offset="0%" stop-color="rgb(214,165,114)" stop-opacity="0.24"/><stop offset="100%" stop-color="rgb(33,37,46)" stop-opacity="0"/></radialGradient></defs>' + rc(8, 8, 584, 404, 18, 'url(#svv-w)', ' stroke="rgba(219,217,218,0.16)"') + '<path d="M 36 210 H 564 M 300 24 V 396" stroke="rgba(219,217,218,0.14)"/>') + '</div>' +
'<div data-sv-v="mid">' + mid + '</div>' +
'<div data-sv-layer="front">' + svg(vb, ah, '<path d="M 22 44 V 20 H 46 M 554 20 H 578 V 44 M 22 376 V 400 H 46 M 554 400 H 578 V 376" fill="none" stroke="' + SL + '" stroke-width="1.5" stroke-opacity="0.72"/>') + '</div>' +
'<div data-sv-el="emblem" hidden>' + emblem() + '</div></div>';
}
function statHtml(m) {
var cs = [['STEP 01 · ORIGIN', 'Affiliated Dongguan Hub', 'English over-labeled &amp; sealed inside ' + nt('SV') + '.'], ['STEP 02 · SEA &amp; AIR DDP', 'Cross-Ocean Lane', 'Prepaid duties corridors to your door.'], ['STEP 03 · 4000K HOME', m.ca ? 'Bar &amp; Tabletop Craft' : 'At Home with You', m.ca ? 'Glassware &amp; metal tabletop utility on arrival.' : 'Resting on your warm home tabletop.']].map(function (c) { return '<article class="svv-sc"><span class="svv-ap">' + c[0] + '</span><h3>' + c[1] + '</h3><p>' + c[2] + '</p></article>'; }).join('');
return '<div data-sv-vision-static-diagram><div class="svv-ss">' + cs + '</div><p class="svv-hn"><strong>FUTURE HORIZON · NOT LIVE TODAY:</strong> ' + nt('SE') + ', ' + nt('ST') + ', ' + nt('SL') + ' &amp; ' + nt('SC') + ' stay dashed and align inward to refine live ' + nt('SV') + '.</p></div>';
}
function ctas(m) {
var p = m.p || '';
return '<div class="svv-cm" data-sv-vision-ctas>' + [['bundles', 'Bundle Studio', 1], ['mto', 'MTO Atelier', 1], ['scene', 'Scene', 0], ['privilege', 'Privilege', 0]].map(function (x) { return '<a class="svv-cta' + (x[2] ? ' svv-p' : '') + '" href="' + p + '/pages/' + x[0] + '">' + nt(x[1]) + '</a>'; }).join('') +
'</div><div class="svv-sr"><a class="svv-ab" href="' + p + '/pages/about">About Us -&gt;</a>' + (st.mode === 'animated' ? '<button type="button" class="svv-bt" data-sv-v="rp">Replay 13s</button>' : '') + '</div>';
}
function renderHtml(m) {
var c = cpy(st.mode === 'static' ? 4 : 1, m), anim = st.mode === 'animated', ac = 'aria-current="';
var rB = ACTS.map(function (a) { return '<button type="button" class="sv-vision-rail-btn" data-sv-v-act="' + a[0] + '" ' + ac + (a[0] === st.act ? 'step' : 'false') + '"><span>' + a[1] + '</span><span class="svv-tm">' + a[2] + '</span></button>'; }).join('');
var mB = ACTS.map(function (a) { return '<button type="button" class="sv-vision-mrail-btn" data-sv-v-act="' + a[0] + '" ' + ac + (a[0] === st.act ? 'step' : 'false') + '">' + a[1] + '</button>'; }).join('');
return '<div class="svv-sh"><header class="svv-tb"><p class="svv-ey">' + nt('Space Vanta') + ' · 4K VISION PORTAL</p><div class="svv-ta">' +
(anim ? '<button type="button" class="svv-bt svv-sk" data-sv-v="sk">Skip -&gt; Explore</button>' : '') + '<button type="button" class="svv-bt" data-sv-v="cl" aria-label="Close Vision Portal">' + ((W.innerWidth || 1024) <= 767 ? 'Close' : 'Close (Esc)') + '</button></div></header>' +
(anim ? '<nav class="sv-vision-mrail" aria-label="Acts">' + mB + '</nav>' : '') +
'<div class="svv-mn"><div class="svv-fr">' + (anim ? stage(m) : statHtml(m) + ctas(m)) +
'<div class="svv-cp"><span class="svv-ap" data-sv-v="ey">' + c[0] + '</span><h2 class="svv-ti" id="sv-vision-title" data-sv-v="ti">' + c[2] + '</h2><p class="svv-su" data-sv-v="su">' + c[3] + '</p><span class="svv-hz" data-sv-v="hz"' + (c[1] ? '' : ' hidden') + '>' + c[1] + '</span>' + (anim ? '<div data-sv-v="cs" hidden>' + ctas(m) + '</div>' : '') + '</div></div>' +
(anim ? '<aside class="sv-vision-rail" aria-label="Vernier Rail"><div class="svv-rt" aria-hidden="true"></div>' + rB + '</aside>' : '') + '</div></div>';
}
function clr() {
st.anims.forEach(function (a) { sf(function () { a.cancel(); }); }); st.anims = [];
if (st.ch) Array.prototype.forEach.call(st.ch.querySelectorAll('[data-sv-el],[data-sv-v="mid"]'), function (n) { n.style.transform = 'none'; });
}
function stopC() {
if (st.unsub) { sf(st.unsub); st.unsub = null; }
var fc = W.SVFxSource && W.SVFxSource.frameClock; if (fc && fc.unsubscribe) sf(function () { fc.unsubscribe('sfx4-vision-journey'); });
}
function sync(act, setl) {
if (!st.ch) return; st.act = act; sa(st.ch, 'data-sv-vision-act', String(act));
if (setl) sa(st.ch, 'data-sv-vision-settled', 'true'); else st.ch.removeAttribute('data-sv-vision-settled');
Array.prototype.forEach.call(st.ch.querySelectorAll('[data-sv-v-act]'), function (b) { sa(b, 'aria-current', +b.getAttribute('data-sv-v-act') === act ? 'step' : 'false'); });
var c = cpy(act, mkt()), q = function (s) { return st.ch.querySelector(s); };
q('[data-sv-v="ey"]').innerHTML = c[0]; q('[data-sv-v="ti"]').innerHTML = c[2]; q('[data-sv-v="su"]').innerHTML = c[3];
var hz = q('[data-sv-v="hz"]'); hz.innerHTML = c[1]; hz.hidden = !c[1];
if (q('[data-sv-v="cs"]')) q('[data-sv-v="cs"]').hidden = act !== 4;
if (q('[data-sv-el="emblem"]')) q('[data-sv-el="emblem"]').hidden = act !== 4;
if (q('[data-sv-v="mid"]')) q('[data-sv-v="mid"]').hidden = act === 4;
if (q('[data-sv-v="sk"]')) q('[data-sv-v="sk"]').hidden = act === 4 && setl;
}
function settle() { if (!st.open || !st.ch) return; st.settled = 1; st.ms = TOT; clr(); stopC(); sync(4, 1); sa(st.ch, 'data-sv-ascension-state', 'STATE_2_ASCENDED'); sa(st.ch, 'data-sv-vision-phase', 'active'); }
function mkAnim() {
clr(); if (!st.ch || !Element.prototype.animate) return;
var o = { duration: TOT, fill: 'both', easing: 'linear' };
[['parcel', [[0, 1, -110, 8, 0.95], [0.24, 1, 0, -10, 1], [0.54, 1, 18, -22, 0.98], [0.80, 1, 0, 14, 0.96], [1, 0.96, 0, 0, 1]]],
['arcs', [[0, 0, -16, 0, 1], [0.25, 0.94, 0, 0, 1], [0.56, 0.88, 0, 0, 1], [0.72, 0, 12, 0, 1], [1, 0, 12, 0, 1]]],
['tabletop', [[0, 0, 0, 18, 1], [0.55, 0, 0, 18, 1], [0.62, 0.96, 0, 0, 1], [0.82, 1, 0, 0, 1], [1, 0, 0, 0, 1]]],
['horizon-se-st', [[0, 0, 0, -14, 1.03], [0.27, 0.25, 0, 0, 1], [0.55, 0.24, 0, 4, 0.96], [0.78, 0.16, 0, 18, 0.84], [1, 0, 0, 18, 0.84]]],
['horizon-sl-sc', [[0, 0, 0, 14, 1.04], [0.55, 0, 0, 14, 1.04], [0.63, 0.26, 0, 0, 1], [0.80, 0.18, 0, -14, 0.86], [1, 0, 0, -14, 0.86]]]]
.forEach(function (t) { var e = st.ch.querySelector('[data-sv-el="' + t[0] + '"]'); if (e) st.anims.push(e.animate(t[1].map(function (f) { return { offset: f[0], opacity: f[1], transform: 'translate3d(' + f[2] + 'px,' + f[3] + 'px,0)' + (f[4] !== 1 ? ' scale(' + f[4] + ')' : '') }; }), o)); });
}
function clk() {
stopC(); var fc = W.SVFxSource && W.SVFxSource.frameClock; if (!fc || !fc.subscribe) return;
st.unsub = fc.subscribe('sfx4-vision-journey', function (dt) {
if (!st.open || st.paused || st.settled || D.hidden) return;
st.ticks++; st.ms = Math.min(TOT, st.ms + Math.min(48, Math.max(1, dt || 16.67))); if (st.ms < 12450) fc.poke();
var na = st.ms < CUT[1] ? 1 : (st.ms < CUT[2] ? 2 : (st.ms < CUT[3] ? 3 : 4)); if (na !== st.act) sync(na, 0); if (st.ms >= 12550) settle();
}, { priority: 'page' });
}
function seekAct(idx) {
if (!st.open || st.mode === 'static') return; if (idx === 4) { settle(); return; }
var ms = idx === 1 ? 300 : (idx === 2 ? 3600 : 7500); st.settled = 0; st.ms = ms; if (!st.anims.length) mkAnim();
st.anims.forEach(function (a) { sf(function () { a.currentTime = ms; if (!st.paused && !D.hidden) a.play(); }); }); sync(idx, 0); clk();
}
function seekMs(ms) {
if (!st.open || st.mode === 'static') return; var t = Math.max(0, Math.min(TOT, +ms || 0)); if (t >= 12550) { settle(); return; }
st.settled = 0; st.ms = t; if (!st.anims.length) mkAnim(); st.anims.forEach(function (a) { sf(function () { a.currentTime = t; }); });
sync(t < CUT[1] ? 1 : (t < CUT[2] ? 2 : (t < CUT[3] ? 3 : 4)), 0);
}
function close(pop) {
if (!st.open) return false; st.open = 0; if (st.tm) { clearTimeout(st.tm); st.tm = 0; } if (st.obs) { sf(function () { st.obs.disconnect(); }); st.obs = null; }
clr(); stopC(); if (st.ch) { sa(st.ch, 'data-sv-ascension-state', 'STATE_3_RETREAT'); if (st.ch.parentNode) st.ch.parentNode.removeChild(st.ch); }
st.ch = null; if (st.portal) { st.portal.removeAttribute('data-sv-fx-elevated'); st.portal.hidden = true; sa(st.portal, 'aria-hidden', 'true'); }
if (E) E.removeAttribute('data-sv-vision-elevated');
if (W.SVElevationArbiter && W.SVElevationArbiter.releaseElevation) sf(function () { W.SVElevationArbiter.releaseElevation('SV-FX-Source', 'SFX-4-VISION-JOURNEY-SPACE', 'USER_RETREAT'); });
if (!pop && W.history && W.history.state && W.history.state.svVisionPortal) sf(function () { W.history.back(); });
sf(function () { W.scrollTo(0, st.sy); }); if (st.trig && st.trig.focus) sf(function () { st.trig.focus(); }); return true;
}
function open(trig, src) {
if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(loc.pathname || '') || D.querySelector('[data-sv-fx-sector="policy-lite"],[data-sv-trust-mode="policy-lite"]') || st.open || D.querySelector('.sv-ascension-layer[data-sv-asc-open="true"]')) return false;
var p = D.querySelector('[data-sv-fx-portal="true"]'); if (!p) return false;
if (W.SVElevationArbiter && W.SVElevationArbiter.requestElevation) {
var ar = sf(function () { return W.SVElevationArbiter.requestElevation('SV-FX-Source', 'SFX-4-VISION-JOURNEY-SPACE', { triggerEl: trig || p, skipHistoryPush: true, onPause: function () { close(false); }, onRetreat: function () { close(true); } }); }, { ok: 1 });
if (ar && ar.ok === false) return false;
}
st.open = 1; st.paused = 0; st.portal = p; st.trig = trig || D.querySelector('[data-sv-vision-portal-trigger]'); st.sy = W.scrollY || 0;
st.mode = isStat() ? 'static' : 'animated'; st.act = st.mode === 'static' ? 4 : 1; st.settled = st.mode === 'static' ? 1 : 0; st.ms = st.mode === 'static' ? TOT : 0; st.ticks = 0;
sf(function () {
if (W.history && W.history.pushState) W.history.pushState({ svVisionPortal: 1, s: src || 'n' }, '', (loc.pathname || '/') + (loc.search || '') + '#sv-vision-journey');
if (W.SVSeoSentinelV25 && W.SVSeoSentinelV25.lockCanonicalAndHreflang) W.SVSeoSentinelV25.lockCanonicalAndHreflang();
});
if (E) sa(E, 'data-sv-vision-elevated', 'true'); p.hidden = false; p.removeAttribute('aria-hidden'); sa(p, 'data-sv-fx-elevated', 'true');
var ch = D.createElement('div'); ch.className = 'sv-vision-chamber sv-ascension-layer';
sa(ch, 'role', 'dialog'); sa(ch, 'aria-modal', 'true'); sa(ch, 'aria-labelledby', 'sv-vision-title');
sa(ch, 'data-sv-vision-open', 'true'); sa(ch, 'data-sv-vision-mode', st.mode); sa(ch, 'data-sv-vision-act', String(st.act));
sa(ch, 'data-sv-ascension-state', st.mode === 'static' ? 'STATE_2_ASCENDED' : 'STATE_1_TRANSITION_400MS');
sa(ch, 'data-sv-vision-phase', st.mode === 'static' ? 'active' : 'entering');
if (st.mode === 'static') sa(ch, 'data-sv-vision-settled', 'true');
ch.innerHTML = renderHtml(mkt()); p.innerHTML = ''; p.appendChild(ch); st.ch = ch;
ch.addEventListener('click', function (ev) {
var t = ev.target, b = t.closest ? t.closest('[data-sv-v]') : null, bv = b ? b.getAttribute('data-sv-v') : '';
if (t === ch || bv === 'cl') return close(false); if (bv === 'sk') return settle(); if (bv === 'rp') return seekAct(1);
var ab = t.closest && t.closest('[data-sv-v-act]'); if (ab) seekAct(+ab.getAttribute('data-sv-v-act') || 1);
});
if (W.MutationObserver) { st.obs = new W.MutationObserver(function () { if (st.open && D.querySelector('.sv-ascension-layer[data-sv-asc-open="true"]')) close(false); }); st.obs.observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-sv-asc-open'] }); }
var cb = ch.querySelector('[data-sv-v="cl"]'); if (cb && cb.focus) sf(function () { cb.focus(); });
if (st.mode === 'animated') {
if (W.requestAnimationFrame) W.requestAnimationFrame(function () { if (st.ch) sa(st.ch, 'data-sv-vision-phase', 'active'); });
st.tm = setTimeout(function () { if (st.open && st.ch) sa(st.ch, 'data-sv-ascension-state', 'STATE_2_ASCENDED'); }, 400);
mkAnim(); sync(1, 0); clk();
}
return true;
}
D.addEventListener('keydown', function (e) { if (e && e.key === 'Escape' && st.open) { e.preventDefault(); close(false); } });
W.addEventListener('popstate', function () { if (st.open) close(true); });
D.addEventListener('visibilitychange', function () {
if (!st.open || st.mode === 'static' || st.settled) return; st.paused = !!D.hidden;
st.anims.forEach(function (a) { sf(function () { if (st.paused) a.pause(); else a.play(); }); });
var fc = W.SVFxSource && W.SVFxSource.frameClock; if (!st.paused && fc && fc.poke) fc.poke();
});
if (!st.reg && W.SVFxSource && W.SVFxSource.registerPlugin) {
sf(function () {
W.SVFxSource.registerPlugin('SFX-4-VISION-JOURNEY-SPACE', { scope: 'SFX-4', carrierType: 'portal-elevation', slotId: 'portal:vision-journey-v3', tier: 'r2|r3', onMount: function () {} });
W.SVFxSource.registerPlugin('SFX-4-READING-RAIL', { scope: 'SFX-4', carrierType: 'inline', slotId: 'inline:vision-reading-rail', tier: 'r2|r3', onMount: function () {} });
}); st.reg = 1;
}
W.SVFxVisionJourneyV3 = {
version: '3.0.0', open: open, close: close, seek: seekMs, seekAct: seekAct, skipToEnd: settle,
getStats: function () {
var fc = W.SVFxSource && W.SVFxSource.frameClock, fab = D.querySelector('[data-sv-customer-help-trigger],.sv-customer-help-fab');
return { version: '3.0.0', open: !!st.open, mode: st.mode, act: st.act, settled: !!st.settled, paused: !!st.paused, elapsedMs: Math.round(st.ms), tickCount: st.ticks, canvasCount: st.ch ? st.ch.querySelectorAll('canvas').length : 0, activeWaapiCount: st.ch ? st.ch.getAnimations({ subtree: true }).length : 0, clockStats: fc && fc.getStats ? fc.getStats() : null, customerHelpHidden: fab ? !!fab.hidden : null };
}
};
})(window);
