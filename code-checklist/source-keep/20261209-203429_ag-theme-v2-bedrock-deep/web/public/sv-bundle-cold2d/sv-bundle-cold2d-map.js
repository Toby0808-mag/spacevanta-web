/**
 * SpaceVanta · Bundle B · S0 Cold 2D real-card mapping layer (L3r2-B P1 trial)
 * u-runs/ag/VP/P1/bundle-B-cold2d-realcard-mapping-p1/_trial/cold2d/sv-bundle-cold2d-map.js
 *
 * "One source model, 2D mapping of that same model": a 4000K empty 6-bay WebP base rendered from the frozen
 * tray_view camera of Child_Tray_B + six product cards projected onto each bay (CSS matrix3d homography,
 * clipped by the projected rim opening so walls occlude exactly like the S3 3D view) + a 3x2 role=grid hit layer.
 *
 * Contract (S0):  0 WebGL contexts · 0 .glb requests · CLS 0 (fixed 4:3 box, explicit img size) · innerHTML 0
 *                 · no hard-coded prices · brand words translate="no" · colours only via var(--svd-*) tokens.
 * Data:           window.SpaceVanta.catalog (CatalogFeedAdapter) — 45 SKU seed + registerDynamicItems blind-insert,
 *                 May–Sep P3-03 -> P3-06, /en-ca/ edible isolation (pool 1-3 removed), bay-6 T3-A / T3-B state.
 * Events (host):  sv:cold2d:ready · sv:cold2d:bay-activate {bayIndex, skuId, permissionScope, input, readOnly}
 *                 · sv:cold2d:bay-focus · sv:cold2d:escape · sv:cold2d:bay6-mode {mode}
 */
(function (global) {
  'use strict';
  var NS = 'SVBundleCold2D';
  if (global[NS] && global[NS].version) return;

  var SCOPES = { single_pool: 1, cross_pool_plus_scene: 1, ms_embedded: 1 };
  var CA_ISOLATED = { pool_1: 1, pool_2: 1, pool_3: 1 };
  var POOL_TOKEN = { pool_1: '--svd-seam-mid', pool_2: '--svd-pewter', pool_3: '--svd-steel', pool_4: '--svd-slate', pool_5: '--svd-gunmetal' };
  var CARD_W = 400, CARD_H = 184; // intrinsic card px in layer space (76 x 34.9 mm postcard)
  var BRAND_RE = /(SpaceVanta|Space Vanta|Bundle|MTO|Scene)/g;

  function el(tag, cls, attrs) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (attrs) for (var k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    return n;
  }
  /** textContent with brand words wrapped in translate="no" spans (no innerHTML). */
  function setBrandText(node, text) {
    while (node.firstChild) node.removeChild(node.firstChild);
    var s = String(text || ''), last = 0, m;
    BRAND_RE.lastIndex = 0;
    while ((m = BRAND_RE.exec(s))) {
      if (m.index > last) node.appendChild(document.createTextNode(s.slice(last, m.index)));
      var b = el('span', 'notranslate', { translate: 'no' }); b.textContent = m[0]; node.appendChild(b);
      last = m.index + m[0].length;
    }
    if (last < s.length) node.appendChild(document.createTextNode(s.slice(last)));
  }
  function token(host, name, fallbackName) {
    var v = getComputedStyle(host).getPropertyValue(name).trim();
    if (!v && fallbackName) v = getComputedStyle(host).getPropertyValue(fallbackName).trim();
    return v || 'currentColor';
  }

  // ---------- projective mapping: unit card rect -> quad (CSS matrix3d) ----------
  function solve8(A, b) { // Gaussian elimination, 8x8
    var n = 8, i, j, k;
    for (i = 0; i < n; i++) A[i].push(b[i]);
    for (i = 0; i < n; i++) {
      var p = i; for (j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
      var t = A[i]; A[i] = A[p]; A[p] = t;
      for (j = i + 1; j < n; j++) { var f = A[j][i] / A[i][i]; for (k = i; k <= n; k++) A[j][k] -= f * A[i][k]; }
    }
    var x = new Array(n);
    for (i = n - 1; i >= 0; i--) { var s = A[i][n]; for (j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i]; }
    return x;
  }
  function homographyCss(w, h, q) { // q: [[x,y] TL, TR, BR, BL] in layer px
    var src = [[0, 0], [w, 0], [w, h], [0, h]], A = [], b = [];
    for (var i = 0; i < 4; i++) {
      var x = src[i][0], y = src[i][1], u = q[i][0], v = q[i][1];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    var H = solve8(A, b); // [a b c d e f g h], H33 = 1
    var m = [H[0], H[3], 0, H[6], H[1], H[4], 0, H[7], 0, 0, 1, 0, H[2], H[5], 0, 1];
    return 'matrix3d(' + m.map(function (v) { return +v.toFixed(9); }).join(',') + ')';
  }
  function polyCss(pts, ox, oy, w, h) { // percentages relative to a box
    return 'polygon(' + pts.map(function (p) { return ((p[0] - ox) / w * 100).toFixed(3) + '% ' + ((p[1] - oy) / h * 100).toFixed(3) + '%'; }).join(',') + ')';
  }

  // ---------- data ----------
  function readDraft(key) {
    try { var raw = global.localStorage.getItem(key); var d = raw ? JSON.parse(raw) : null; return d && Array.isArray(d.bays) ? d : null; } catch (_) { return null; }
  }
  function allowedInMarket(item, market) {
    if (!item) return false;
    if (market.isCA && CA_ISOLATED[item.pool]) return false;
    if (Array.isArray(item.markets) && item.markets.length && item.markets.indexOf(market.code) === -1 && market.code !== 'hk') return false;
    return item.eligible !== false;
  }
  /** Bay-6 privilege state — mirrors web/public/sv-bundle/motherRig.js evaluateBay6PrivilegeState (L5@v02). */
  function bay6State(filledCount, hovered, clicked, labels) {
    var up = Boolean(hovered || clicked || filledCount >= 6);
    return { mode: up ? 'T3-B' : 'T3-A', filledCount: filledCount,
      fullTraySavingText: up ? (labels.fullTraySavingText || '') : '', privilegeTastingText: labels.privilegeTastingText || '' };
  }

  function resolveSlots(st) {
    var cat = st.catalog, market = cat.resolveMarket(st.opts.market), season = cat.resolveSeason(st.opts.season);
    var ids = st.explicitIds || ((readDraft(st.opts.draftKey) || {}).bays) || null;
    var slots = [null, null, null, null, null, null], used = Object.create(null), source = 'draft';
    if (ids && ids.some(Boolean)) {
      for (var i = 0; i < 6; i++) {
        var it = ids[i] ? cat.getById(ids[i], { season: season }) : null;
        if (it && allowedInMarket(it, market) && !used[it.skuId]) { slots[i] = it; used[it.skuId] = 1; }
      }
      if (st.explicitIds) source = 'explicit';
    } else {
      source = 'default_' + st.scope;
      var pools = cat.getVisiblePools(st.opts.market).map(function (p) { return p.id; });
      var lists = pools.map(function (pid) {
        var l = cat.query({ eligible: true, market: st.opts.market, season: season, pool: pid });
        // blind-inserted dynamic SKUs surface first inside their pool (0-release hot plug)
        return l.filter(function (x) { return x.isDynamic; }).reverse().concat(l.filter(function (x) { return !x.isDynamic; }));
      });
      var seq = [];
      if (st.scope === 'single_pool') seq = (lists[0] || []).slice();
      else { for (var r = 0; r < 9; r++) for (var p = 0; p < lists.length; p++) if (lists[p][r]) seq.push(lists[p][r]); }
      for (var j = 0, k = 0; j < 5 && k < seq.length; k++) if (!used[seq[k].skuId]) { slots[j++] = seq[k]; used[seq[k].skuId] = 1; }
    }
    return { slots: slots, market: market, season: season, source: source };
  }

  // ---------- canvas nameplate (real-card fallback when no textureThumb / poster) ----------
  function drawGlyph(g, ff, x, y, s) {
    g.beginPath();
    if (ff === 'pouch') { g.moveTo(x + s * .18, y + s * .08); g.lineTo(x + s * .82, y + s * .08); g.lineTo(x + s * .9, y + s * .92); g.quadraticCurveTo(x + s * .5, y + s * 1.0, x + s * .1, y + s * .92); g.closePath(); g.moveTo(x + s * .18, y + s * .2); g.lineTo(x + s * .82, y + s * .2); }
    else if (ff === 'stick_box') { g.rect(x + s * .3, y + s * .04, s * .4, s * .92); g.moveTo(x + s * .3, y + s * .2); g.lineTo(x + s * .7, y + s * .2); }
    else if (ff === 'tin_jar') { g.ellipse(x + s * .5, y + s * .16, s * .3, s * .09, 0, 0, Math.PI * 2); g.moveTo(x + s * .2, y + s * .16); g.lineTo(x + s * .2, y + s * .86); g.ellipse(x + s * .5, y + s * .86, s * .3, s * .09, 0, Math.PI, 0, true); g.lineTo(x + s * .8, y + s * .16); }
    else if (ff === 'flat_case') { g.rect(x + s * .04, y + s * .34, s * .92, s * .42); g.moveTo(x + s * .04, y + s * .46); g.lineTo(x + s * .96, y + s * .46); }
    else { g.moveTo(x + s * .14, y + s * .3); g.lineTo(x + s * .5, y + s * .12); g.lineTo(x + s * .86, y + s * .3); g.lineTo(x + s * .86, y + s * .84); g.lineTo(x + s * .14, y + s * .84); g.closePath(); g.moveTo(x + s * .14, y + s * .3); g.lineTo(x + s * .86, y + s * .3); }
    g.stroke();
  }
  function nameplate(host, item, kind) {
    var c = el('canvas', 'sv-c2d-card__canvas', { width: CARD_W, height: CARD_H, 'aria-hidden': 'true' });
    var g = c.getContext('2d'); // 2D only — never 'webgl'
    var paper = token(host, '--svd-paper'), paper2 = token(host, '--svd-paper-2'), ink = token(host, '--svd-ink'), soft = token(host, '--svd-ink-soft'), line = token(host, '--svd-line');
    var band = token(host, item ? (POOL_TOKEN[item.pool] || '--svd-slate') : '--svd-seam-mid');
    g.fillStyle = paper; g.fillRect(0, 0, CARD_W, CARD_H);
    g.fillStyle = paper2; g.fillRect(0, CARD_H - 28, CARD_W, 28);
    g.fillStyle = band; g.fillRect(0, 0, 12, CARD_H);
    g.strokeStyle = line; g.lineWidth = 3; g.strokeRect(1.5, 1.5, CARD_W - 3, CARD_H - 3);
    g.strokeStyle = ink; g.lineWidth = 5; g.lineJoin = 'round';
    drawGlyph(g, kind === 'tasting' ? 'pouch' : (item && item.formFactor) || 'craft_box', 24, 24, 94);
    g.fillStyle = ink; g.textBaseline = 'alphabetic';
    var font = getComputedStyle(host).fontFamily || 'sans-serif';
    g.font = '700 44px ' + font;
    g.fillText(kind === 'tasting' ? 'T3-A' : (kind === 'full' ? 'T3-B' : item.skuId), 130, 68);
    g.fillStyle = soft; g.font = '500 22px ' + font;
    var shortTitle = kind === 'tasting' ? 'Tasting Sachet' : kind === 'full' ? 'Full Tray 10%' : String(item.title || '').replace(/\s*\([^)]*\)/g, '').slice(0, 16);
    g.fillText(shortTitle, 130, 102);
    g.font = '600 18px ' + font;
    var sub = kind === 'tasting' ? 'Privilege Bay 06' : kind === 'full' ? '6 / 6 Locked' : String(item.pool || '').replace('pool_', 'Pool ');
    g.fillText(sub, 130, 132);
    if (item && item.isDynamic) { g.fillStyle = band; g.fillRect(24, 132, 82, 8); }
    return c;
  }

  function buildCard(st, idx, item, bayCfg) {
    var host = st.host, kind = item ? 'item' : (bayCfg.bonusEligible ? (st.bay6.mode === 'T3-B' ? 'full' : 'tasting') : 'empty');
    if (kind === 'empty') return null;
    var card = el('div', 'sv-c2d-card', { 'data-kind': kind, 'data-sku': item ? item.skuId : null, 'aria-hidden': 'true' });
    card.style.width = CARD_W + 'px'; card.style.height = CARD_H + 'px';
    var asset = item && st.catalog.resolveRenderAsset ? st.catalog.resolveRenderAsset(item) : null;
    var img = asset && (asset.textureThumbUrl || asset.coldPosterUrl);
    var plate = nameplate(host, item, kind);
    card.appendChild(plate);
    if (img && !/\.glb(\?|$)/i.test(img)) {
      var im = el('img', 'sv-c2d-card__img', { alt: '', width: 184, height: 184, decoding: 'async', loading: 'lazy', referrerpolicy: 'no-referrer' });
      im.addEventListener('load', function () { card.setAttribute('data-img', 'ok'); });
      im.addEventListener('error', function () { if (im.parentNode) im.parentNode.removeChild(im); card.setAttribute('data-img', 'fallback'); });
      im.src = img;
      card.appendChild(im);
    }
    var q = bayCfg.card.map(function (p) { return [p[0] * st.vp[0], p[1] * st.vp[1]]; });
    card.style.transform = homographyCss(CARD_W, CARD_H, q);
    return card;
  }

  function bayLabel(st, i, item) {
    var n = 'Bay 0' + (i + 1);
    if (item) return n + ': ' + item.title + ' (' + item.skuId + (item.swappedFromSku ? ', warm-season swap from ' + item.swappedFromSku : '') + ')';
    if (st.cfg.bays[i].bonusEligible) return n + ': ' + (st.bay6.mode === 'T3-B' ? 'full-tray privilege' : 'complimentary tasting bay');
    return n + ': open bay';
  }

  // ---------- render ----------
  function applyScale(st) {
    var w = st.root.clientWidth || st.vp[0];
    st.layer.style.transform = 'scale(' + (w / st.vp[0]).toFixed(6) + ')';
  }

  function render(st) {
    var r = resolveSlots(st);
    st.slots = r.slots; st.market = r.market; st.season = r.season; st.source = r.source;
    var filled = r.slots.filter(Boolean).length;
    var prevMode = st.bay6 && st.bay6.mode;
    st.bay6 = bay6State(filled, st.bay6Hover, st.bay6Click, st.opts.workerLabels || {});
    st.root.setAttribute('data-market', r.market.code);
    st.root.setAttribute('data-season', r.season);
    st.root.setAttribute('data-bay6-mode', st.bay6.mode);
    st.root.setAttribute('data-filled', String(filled));
    for (var i = 0; i < 6; i++) {
      var clip = st.clips[i];
      while (clip.firstChild) clip.removeChild(clip.firstChild);
      var c = buildCard(st, i, r.slots[i], st.cfg.bays[i]);
      if (c) clip.appendChild(c);
      var btn = st.cells[i];
      btn.setAttribute('aria-label', bayLabel(st, i, r.slots[i]));
      btn.setAttribute('data-state', r.slots[i] ? 'filled' : (st.cfg.bays[i].bonusEligible ? st.bay6.mode : 'open'));
      btn.title = bayLabel(st, i, r.slots[i]);
    }
    if (prevMode && prevMode !== st.bay6.mode) emit(st, 'sv:cold2d:bay6-mode', { mode: st.bay6.mode, state: st.bay6 });
  }

  function emit(st, name, detail) {
    st.host.dispatchEvent(new CustomEvent(name, { bubbles: true, detail: detail }));
  }

  function buildDom(st) {
    var host = st.host, vp = st.vp;
    var root = el('div', 'sv-c2d', { 'data-variant': st.variant, 'data-permission-scope': st.scope, 'data-sv-s0': 'cold2d', 'data-webgl': '0' });
    var img = el('img', 'sv-c2d__base', { src: st.baseSrc, width: vp[0], height: vp[1], alt: '', decoding: 'async', fetchpriority: st.opts.priority ? 'high' : null, draggable: 'false' });
    var stage = el('div', 'sv-c2d__stage', { 'aria-hidden': 'true' });
    var layer = el('div', 'sv-c2d__layer');
    layer.style.width = vp[0] + 'px'; layer.style.height = vp[1] + 'px';
    st.clips = [];
    st.cfg.bays.forEach(function (b) {
      var clip = el('div', 'sv-c2d__bay', { 'data-bay': String(b.bay) });
      clip.style.clipPath = polyCss(b.rim.map(function (p) { return [p[0] * vp[0], p[1] * vp[1]]; }), 0, 0, vp[0], vp[1]);
      layer.appendChild(clip); st.clips[b.index] = clip;
    });
    stage.appendChild(layer);
    var grid = el('div', 'sv-c2d__grid', { role: 'grid', 'aria-label': (st.opts.label || '6-bay tray') + ' — use arrow keys to move between bays', 'aria-readonly': st.scope === 'ms_embedded' ? 'true' : null });
    st.cells = [];
    for (var row = 0; row < 2; row++) {
      var rEl = el('div', 'sv-c2d__row', { role: 'row' });
      for (var col = 0; col < 3; col++) {
        var b = st.cfg.bays.filter(function (x) { return x.row === row && x.col === col; })[0];
        var t = b.tile.map(function (p) { return [p[0] * 100, p[1] * 100]; });
        var xs = t.map(function (p) { return p[0]; }), ys = t.map(function (p) { return p[1]; });
        var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
        var cell = el('button', 'sv-c2d__cell', { type: 'button', role: 'gridcell', tabindex: b.index === 0 ? '0' : '-1', 'data-bay-index': String(b.index), 'data-row': String(row), 'data-col': String(col) });
        cell.style.left = ((x0 + x1) / 2) + '%'; cell.style.top = ((y0 + y1) / 2) + '%';
        cell.style.width = 'max(' + (x1 - x0).toFixed(4) + '%, 44px)';
        cell.style.height = 'max(' + (y1 - y0).toFixed(4) + '%, 44px)';
        cell.style.clipPath = polyCss(t, x0, y0, x1 - x0, y1 - y0);
        var tag = el('span', 'sv-c2d__num', { 'aria-hidden': 'true' }); tag.textContent = '0' + (b.index + 1);
        var cx = (b.center[0] * 100 - x0) / (x1 - x0) * 100, cy = (b.center[1] * 100 - y0) / (y1 - y0) * 100;
        tag.style.left = cx + '%'; tag.style.top = cy + '%';
        cell.appendChild(tag);
        rEl.appendChild(cell); st.cells[b.index] = cell;
      }
      grid.appendChild(rEl);
    }
    var live = el('p', 'sv-c2d__live', { 'aria-live': 'polite' });
    root.appendChild(img); root.appendChild(stage); root.appendChild(grid); root.appendChild(live);
    st.root = root; st.layer = layer; st.grid = grid; st.img = img; st.live = live;
    host.appendChild(root);
  }

  function moveFocus(st, to, input) {
    st.cells.forEach(function (c, i) { c.setAttribute('tabindex', i === to ? '0' : '-1'); });
    st.cells[to].focus();
    emit(st, 'sv:cold2d:bay-focus', { bayIndex: to, input: input });
  }

  function wire(st) {
    st.grid.addEventListener('keydown', function (e) {
      var cur = st.cells.indexOf(document.activeElement); if (cur < 0) return;
      var row = cur < 3 ? 0 : 1, col = cur % 3, to = cur;
      switch (e.key) {
        case 'ArrowRight': to = row * 3 + Math.min(2, col + 1); break;
        case 'ArrowLeft': to = row * 3 + Math.max(0, col - 1); break;
        case 'ArrowDown': to = Math.min(1, row + 1) * 3 + col; break;
        case 'ArrowUp': to = Math.max(0, row - 1) * 3 + col; break;
        case 'Home': to = e.ctrlKey ? 0 : row * 3; break;
        case 'End': to = e.ctrlKey ? 5 : row * 3 + 2; break;
        case 'Escape':
          e.preventDefault(); st.cells[cur].blur(); emit(st, 'sv:cold2d:escape', { bayIndex: cur }); return;
        default: return;
      }
      e.preventDefault();
      if (to !== cur) moveFocus(st, to, 'keyboard');
    });
    st.cells.forEach(function (c, i) {
      c.addEventListener('click', function (e) {
        if (st.cfg.bays[i].bonusEligible && !st.slots[i]) { st.bay6Click = true; render(st); }
        st.cells.forEach(function (x, j) { x.setAttribute('tabindex', j === i ? '0' : '-1'); });
        var it = st.slots[i];
        st.live.textContent = bayLabel(st, i, it);
        emit(st, 'sv:cold2d:bay-activate', { bayIndex: i, bay: i + 1, skuId: it ? it.skuId : null, permissionScope: st.scope,
          readOnly: st.scope === 'ms_embedded', input: e.detail === 0 ? 'keyboard' : 'pointer', bay6: i === 5 ? st.bay6 : null, llmCallsCount: 0 });
      });
      if (st.cfg.bays[i].bonusEligible) {
        c.addEventListener('pointerenter', function () { st.bay6Hover = true; render(st); });
        c.addEventListener('pointerleave', function () { st.bay6Hover = false; if (!st.bay6Click) render(st); });
      }
    });
    st.onResize = function () { applyScale(st); maybeSwapVariant(st); };
    if (global.ResizeObserver) { st.ro = new ResizeObserver(st.onResize); st.ro.observe(st.root); }
    global.addEventListener('resize', st.onResize);
    st.onDraft = function (e) { if (!e || !e.key || e.key === st.opts.draftKey) render(st); };
    global.addEventListener('storage', st.onDraft);
    global.addEventListener('sv:routine-draft', st.onDraft);
    if (st.catalog.subscribe) st.unsub = st.catalog.subscribe(function () { render(st); });
  }

  function pickVariant(host, bp) { return (host.clientWidth || global.innerWidth) < bp ? 'mobile' : 'desktop'; }
  function maybeSwapVariant(st) {
    var v = pickVariant(st.host, st.opts.breakpoint);
    if (v === st.variant || !st.projections[v]) return;
    // same 4:3 box for both variants -> swapping base + projection never shifts layout (CLS 0)
    var keepFocus = st.cells.indexOf(document.activeElement);
    st.root.parentNode.removeChild(st.root);
    if (st.ro) st.ro.disconnect();
    setVariant(st, v); buildDom(st); render(st); applyScale(st);
    if (st.ro) st.ro.observe(st.root);
    rewire(st);
    if (keepFocus >= 0) moveFocus(st, keepFocus, 'variant-swap');
  }
  function rewire(st) { // cells/grid were rebuilt; listeners on window persist
    var oldResize = st.onResize, oldDraft = st.onDraft;
    global.removeEventListener('resize', oldResize); global.removeEventListener('storage', oldDraft); global.removeEventListener('sv:routine-draft', oldDraft);
    if (st.unsub) { try { st.unsub(); } catch (_) {} st.unsub = null; }
    wire(st);
  }
  function setVariant(st, v) {
    st.variant = v; st.cfg = st.projections[v]; st.vp = st.cfg.viewport_px; st.baseSrc = st.opts.base[v];
  }

  function fetchJson(u) {
    var ctl = global.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctl) ctl.abort(); }, 3000);
    return fetch(u, { credentials: 'omit', signal: ctl ? ctl.signal : undefined }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .finally(function () { clearTimeout(t); });
  }

  /**
   * mount(host, opts)
   *  opts.projection {desktop, mobile}: projection object or URL (bay-projection.<variant>.json)
   *  opts.base       {desktop, mobile}: WebP URLs (SV_COLD_B_4000K_empty_tray_6bay_<variant>.webp)
   *  opts.permissionScope 'single_pool' | 'cross_pool_plus_scene' | 'ms_embedded'
   *  opts.market / opts.season overrides; opts.draftKey (default sv_routine_draft_v1); opts.slots explicit ids
   *  opts.workerLabels {privilegeTastingText, fullTraySavingText} — copy comes from workers/bundle only
   */
  function mount(host, opts) {
    var o = Object.assign({ breakpoint: 768, draftKey: 'sv_routine_draft_v1', permissionScope: 'single_pool' }, opts || {});
    var catalog = o.catalog || (global.SpaceVanta && global.SpaceVanta.catalog);
    if (!host || !catalog) return Promise.reject(new Error('SVBundleCold2D: host and SpaceVanta.catalog are required'));
    var st = { host: host, opts: o, catalog: catalog, scope: SCOPES[o.permissionScope] ? o.permissionScope : 'single_pool', explicitIds: o.slots || null, projections: {} };
    var vars = ['desktop', 'mobile'];
    return Promise.all(vars.map(function (v) {
      var p = o.projection && o.projection[v];
      return typeof p === 'string' ? fetchJson(p).catch(function () { return null; }) : Promise.resolve(p || null);
    })).then(function (ps) {
      vars.forEach(function (v, i) { if (ps[i]) st.projections[v] = ps[i]; });
      var v = pickVariant(host, o.breakpoint);
      if (!st.projections[v]) v = st.projections.desktop ? 'desktop' : 'mobile';
      if (!st.projections[v]) throw new Error('SVBundleCold2D: no projection');
      setVariant(st, v);
      return catalog.loadSeed ? catalog.loadSeed().catch(function () {}) : null;
    }).then(function () {
      buildDom(st); render(st); applyScale(st); wire(st);
      var handle = {
        get state() { return { variant: st.variant, permissionScope: st.scope, market: st.market.code, season: st.season, source: st.source,
          bay6: st.bay6, slots: st.slots.map(function (s) { return s ? { skuId: s.skuId, pool: s.pool, isDynamic: !!s.isDynamic, swappedFromSku: s.swappedFromSku || null } : null; }), llmCallsCount: 0 }; },
        setSlots: function (ids) { st.explicitIds = Array.isArray(ids) ? ids.slice(0, 6) : null; render(st); },
        setPermissionScope: function (s) { if (SCOPES[s]) { st.scope = s; st.root.setAttribute('data-permission-scope', s); render(st); } },
        refresh: function () { render(st); },
        focusBay: function (i) { moveFocus(st, Math.max(0, Math.min(5, i | 0)), 'api'); },
        getProjection: function () { return st.cfg; },
        destroy: function () {
          if (st.ro) st.ro.disconnect();
          global.removeEventListener('resize', st.onResize); global.removeEventListener('storage', st.onDraft); global.removeEventListener('sv:routine-draft', st.onDraft);
          if (st.unsub) { try { st.unsub(); } catch (_) {} }
          if (st.root && st.root.parentNode) st.root.parentNode.removeChild(st.root);
        },
      };
      emit(st, 'sv:cold2d:ready', { variant: st.variant, filled: st.slots.filter(Boolean).length, permissionScope: st.scope });
      return handle;
    });
  }

  global[NS] = { version: '1.0.0-p1-trial', mount: mount, _homographyCss: homographyCss, _bay6State: bay6State };
})(typeof window !== 'undefined' ? window : this);
