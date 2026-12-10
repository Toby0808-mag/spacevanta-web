/* ============================================================================
 * Space Vanta — SV-Model-Space-Source v1.0 · Mechanism "bundle-tray" (M-Bundle)
 * Path: web/public/sv-model/space/mechanisms/sv-msp-bundle-tray.js
 *
 * Homologous extension of the shared source space for the Bundle sovereign model
 * (SV_MODEL_BUNDLE_B + SV_3D_CARD_BASE). The shared controller owns states, renderer,
 * arbiter, SEO wall, faults; this module only fills the five shared zones + Z1 and maps
 * renderer gestures onto the frozen SVEcoStore (single state source, zero backend).
 * Next wave: "mto-stage" mechanism registers the same interface (see presets/mto-studio-v25.json).
 * ============================================================================ */
(function (global) {
  'use strict';
  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  function whenReady(cb) {
    if (global.SVModelSpaceSource) { cb(global.SVModelSpaceSource); return; }
    var n = 0; var t = setInterval(function () { if (global.SVModelSpaceSource || ++n > 200) { clearInterval(t); if (global.SVModelSpaceSource) cb(global.SVModelSpaceSource); } }, 25);
  }

  whenReady(function (SRC) {
    var I = SRC._internal;
    var esc = I.esc, safe = I.safe, isMobile = I.isMobile, PUBLIC_BASE = I.PUBLIC_BASE;
    var SLICE = 'modelSpaceBundleView';

    var SAMPLES = [
      'sv-copy/samples/pool1-coffee-4000k.webp', 'sv-copy/samples/pool2-oats-4000k.webp', 'sv-copy/samples/pool3-snack-4000k.webp',
      'sv-copy/samples/pool4-tabletop-4000k.webp', 'sv-copy/samples/scene-coffee-4000k.webp', 'sv-copy/samples/scene-choco-4000k.webp',
      'sv-copy/samples/mto-matcha-4000k.webp', 'sv-copy/samples/pool5-monogram-4000k.webp', 'sv-copy/samples/home-hero-4000k.webp'
    ];
    var POOL_LABELS = { all: 'All', '1': 'Coffee & Tea', '2': 'Breakfasts', '3': 'Clean Snacks', '4': 'Tabletop', '5': '7-Day Custom' };
    var POOL_TO_CTX = { all: 'coffee-ritual', '1': 'coffee-ritual', '2': 'clean-pantry', '3': 'clean-pantry', '4': 'tabletop-object', '5': 'express-custom' };
    var SCENES = [['morning-desk', 'Morning Desk'], ['afternoon-matcha', 'Matcha & Pantry'], ['evening-tabletop', 'Evening Tabletop'], ['scene-cocoa-moment', 'Cocoa Moment']];

    var st = {
      selectedBay: 0, tab: 'by-item', pool: 'all', scene: 'morning-desk', flipped: Object.create(null),
      lastRemoved: null, lastGroupSnapshot: null, undoTimer: null, swapPreview: null,
      replaceSku: null, lastCount: null, infoOpen: false, dock: 'peek', notice: '',
      pendingDrop: null, pendingStagger: null
    };

    function store() { return global.SVEcoStore || null; }
    function port() { return global.SVModelDataPort || null; }
    function market() { var s = store(); return s ? s.getState().market : 'en-us'; }
    function isCaGate() { var s = store(); var S = s ? s.getState() : {}; return S.market === 'en-ca' && S.ca_month1_gate; }
    function activeBox() {
      var s = store(); if (!s) return { box_id: 'box-1', label: 'Box #1', slots: [] };
      var S = s.getState(); var boxes = S.boxes || [];
      for (var i = 0; i < boxes.length; i++) if (boxes[i].box_id === S.active_box_id) return boxes[i];
      return boxes[0] || { box_id: 'box-1', label: 'Box #1', slots: [] };
    }
    function summary() { var s = store(); return s ? s.getBoxSummary() : { count: 0, discount_percent: 0, formatted_total: '$0.00' }; }
    function money(minor) { var s = store(); return s ? s.formatMoney(Number(minor || 0), market()) : '$' + (Number(minor || 0) / 100).toFixed(2); }
    function fullItem(it) { var p = port(); return (p && it && (p.getItemById(it.sku_id) || p.getItemById(it.product_id))) || it || null; }

    function sampleIndexFor(item, id) {
      var it = item || {}; var title = String(it.title || '').toLowerCase(); id = String(id || it.product_id || it.sku_id || '');
      if (title.indexOf('tumbler') !== -1 && title.indexOf('monogram') !== -1) return 7;
      if (title.indexOf('oil painting') !== -1 || id === '16077903942110866329511170') return 4;
      if (title.indexOf('chocolate') !== -1 || id === '16075695105851478577721170' || id === '16077872741237729594831170') return 5;
      if (title.indexOf('matcha') !== -1 && title.indexOf('dehua') !== -1) return 6;
      var p = Number(it.pool_number || 0);
      if (p >= 1 && p <= 4) return p - 1;
      return 8;
    }
    function cdnAsset(p) {
      return (typeof global.__svResolveCdnAsset === 'function') ? global.__svResolveCdnAsset(p) : (PUBLIC_BASE + String(p || '').replace(/^\/+/, ''));
    }

    function resolveImgUrls(item, id) {
      var p = port();
      if (p && typeof p.resolveItemImage === 'function') return p.resolveItemImage(item, id);
      var fb = cdnAsset(SAMPLES[sampleIndexFor(item, id)]);
      var raw = (item && (item.clean_override_url || item.primary_image_url || item.image)) || '';
      var ok = raw && !/^javascript:/i.test(raw) && !/^data:/i.test(raw) && !/\.r2\.dev(\/|$|:)/i.test(raw);
      return { primaryUrl: ok ? String(raw) : fb, fallbackUrl: fb };
    }
    function thumb(item, cls) {
      var u = resolveImgUrls(item);
      return '<img class="' + (cls || '') + '" src="' + esc(u.primaryUrl) + '" data-sv-fallback-src="' + esc(u.fallbackUrl)
        + '" onerror="if(this.dataset.svFallbackSrc&&!this.dataset.svFallbackTried){this.dataset.svFallbackTried=\'1\';this.src=this.dataset.svFallbackSrc;}"'
        + ' alt="" aria-hidden="true" decoding="async" loading="lazy" width="96" height="104">';
    }

    /* bay placement (view slice; contents stay in SVEcoStore) */
    function slice() {
      var s = store(); if (!s) return { bays: {} };
      var cur = s.getSlice(SLICE);
      if (!cur) { s.registerSlice(SLICE, { bays: {} }); cur = s.getSlice(SLICE) || { bays: {} }; }
      return cur;
    }
    function bayList() {
      var box = activeBox(); var sl = slice(); var map = (sl.bays && sl.bays[box.box_id]) ? sl.bays[box.box_id].slice() : [null, null, null, null, null, null];
      var skus = box.slots.map(function (x) { return x.sku_id; });
      for (var i = 0; i < 6; i++) if (map[i] && skus.indexOf(map[i]) === -1) map[i] = null;
      skus.forEach(function (sku) { if (map.indexOf(sku) === -1) { var free = map.indexOf(null); if (free !== -1) map[free] = sku; } });
      return map;
    }
    function saveBays(map) {
      var s = store(); if (!s) return; var box = activeBox(); var sl = slice(); var bays = Object.assign({}, sl.bays || {}); bays[box.box_id] = map.slice();
      s.dispatchSlice(SLICE, { type: 'bays', payload: { bays: bays } });
    }
    function itemAtBay(b) { var sku = bayList()[b]; if (!sku) return null; var box = activeBox(); for (var i = 0; i < box.slots.length; i++) if (box.slots[i].sku_id === sku) return box.slots[i]; return null; }

    function personalization(item) {
      if (!item) return '';
      return [item.engraving_text, item.finish].filter(function (value) {
        return typeof value === 'string' && value.length > 0;
      }).map(esc).join(' · ');
    }

    function isProtectedMtoItem(it) {
      if (!it) return false;
      var f = fullItem(it) || it;
      return Number(f.pool_number) === 5 || String(f.fulfillment_type || '').toLowerCase() === 'mto_express';
    }
    function syncRenderer(space, opts) {
      var r = space.renderer; if (!r) return;
      var map = bayList(); var box = activeBox();
      var list = map.map(function (sku) {
        if (!sku) return null;
        var it = null; for (var i = 0; i < box.slots.length; i++) if (box.slots[i].sku_id === sku) it = box.slots[i];
        if (!it) return null;
        var full = fullItem(it);
        var u = resolveImgUrls(full, sku);
        return { sku: sku, tile: sampleIndexFor(full, sku), primaryUrl: u.primaryUrl, fallbackUrl: u.fallbackUrl, flipped: !!st.flipped[sku], item: full };
      });
      r.setSlots(list, opts || {});
      if (typeof r.setSwapHighlightBays === 'function') {
        r.setSwapHighlightBays(st.swapPreview ? st.swapPreview.bays : []);
      }
    }

    /* ---------------------------------------------------------------- zones */
    function renderTop(space) {
      var L = space.layer; var p = space.preset;
      L.querySelector('[data-sv-msp-heading]').textContent = p.title || 'Build Your Everyday Box';
      var S = store() ? store().getState() : { boxes: [] };
      var sw = L.querySelector('[data-sv-msp-switcher]');
      sw.innerHTML = (S.boxes || []).length > 1 ? (S.boxes || []).map(function (b) {
        return '<button type="button" class="sv-msp-chip' + (b.box_id === S.active_box_id ? ' is-active' : '') + '" data-msp-box="' + esc(b.box_id) + '">' + esc(b.label) + '</button>';
      }).join('') : '';
      L.querySelector('[data-sv-msp-close]').textContent = isMobile() ? 'Close' : 'Exit';
      L.querySelector('[data-sv-msp-2d]').textContent = space.mode === '3d' ? '2D' : '3D';
      L.querySelector('[data-sv-msp-2d]').setAttribute('aria-label', space.mode === '3d' ? 'Switch to 2D list workbench' : 'Back to 3D studio');
    }
    function renderRail(space) {
      var map = bayList();
      var swapBays = st.swapPreview ? st.swapPreview.bays : [];
      var html = '<ol class="sv-msp-rail-track">';
      for (var b = 0; b < 6; b++) {
        var it = map[b] ? itemAtBay(b) : null;
        var p = personalization(it);
        var isSwapTarget = swapBays.indexOf(b) !== -1;
        var isMtoProt = !!(st.swapPreview && it && isProtectedMtoItem(it));
        html += '<li><button type="button" class="sv-msp-tick' + (it ? ' is-filled' : '') + (b === st.selectedBay ? ' is-selected' : '')
          + (isSwapTarget ? ' is-swap-target' : '') + (isMtoProt ? ' is-mto-protected' : '')
          + '" data-msp-rail="' + b + '" aria-pressed="' + (b === st.selectedBay) + '" aria-label="Slot ' + (b + 1)
          + (it ? ': ' + esc(it.title) + (p ? ' · ' + p : '') : ' (empty)') + (isSwapTarget ? ' · Replace target' : (isMtoProt ? ' · MTO protected' : '')) + '">'
          + '<span class="sv-msp-tick-num">0' + (b + 1) + '</span><span class="sv-msp-tick-dot" aria-hidden="true"></span>' + (p ? '<small>' + p + '</small>' : '') + '</button></li>';
      }
      html += '</ol>';
      space.layer.querySelector('[data-sv-zone-rail]').innerHTML = html;
    }
    function renderInfo(space) {
      var el = space.layer.querySelector('[data-sv-zone-info]');
      var it = itemAtBay(st.selectedBay); var full = fullItem(it);
      if (!it || !st.infoOpen) { el.setAttribute('data-sv-open', 'false'); el.innerHTML = el.innerHTML || ''; if (!it) el.innerHTML = ''; return; }
      var back = !!st.flipped[it.sku_id];
      var tags = (full.dietary_tags || []).length
        ? full.dietary_tags.map(function (t) { return String(t).replace(/_/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); }); }).join(' · ')
        : (full.is_food ? 'Packed in a facility handling tree nuts, soy and milk.' : 'Food-contact & material compliance verified.');
      el.innerHTML = ''
        + '<div class="sv-msp-info-head"><span class="sv-msp-eyebrow">Slot 0' + (st.selectedBay + 1) + ' · ' + esc(POOL_LABELS[String(full.pool_number)] || 'Curated') + '</span>'
        + '<button type="button" class="sv-msp-hairline-btn" data-msp-info-close>Close</button></div>'
        + '<h3 class="sv-msp-info-title">' + esc(full.title) + '</h3>'
        + '<p class="sv-msp-info-sub">' + esc(full.subtitle_sensory || '') + '</p>'
        + (personalization(it) ? '<p>' + personalization(it) + '</p>' : '')
        + '<dl class="sv-msp-info-dl">'
        + '<div><dt>' + (full.is_food ? 'Ingredients & Nutrition' : 'Materials') + '</dt><dd>' + esc(full.subtitle_sensory || 'See English over-label on the back.') + '</dd></div>'
        + '<div><dt>' + (full.is_food ? 'Allergens' : 'Compliance') + '</dt><dd>' + esc(tags) + '</dd></div>'
        + '<div><dt>Lab batch</dt><dd class="sv-msp-verified">' + esc(full.lab_batch_id || 'CNAS-2026') + ' · ' + esc(full.lab_standard || 'CNAS/PONY verified') + '</dd></div>'
        + '</dl>'
        + '<div class="sv-msp-seg" role="group" aria-label="Pack view">'
        + '<button type="button" class="sv-msp-seg-btn' + (!back ? ' is-active' : '') + '" data-msp-pack="original" aria-pressed="' + !back + '">Original Pack</button>'
        + '<button type="button" class="sv-msp-seg-btn' + (back ? ' is-active' : '') + '" data-msp-pack="overlabel" aria-pressed="' + back + '">English Over-Label</button>'
        + '</div>'
        + '<div class="sv-msp-info-actions"><button type="button" class="sv-msp-hairline-btn" data-msp-replace>Replace</button><button type="button" class="sv-msp-hairline-btn" data-msp-remove>Remove</button></div>';
      el.setAttribute('data-sv-open', 'true');
    }
    function renderGuide(space) {
      var sm = summary(); var c = sm.count;
      var rows = [[3, '3 pieces', 5], [4, '4–5 pieces', 8], [6, '6 pieces', 10]];
      var active = c >= 6 ? 6 : (c >= 4 ? 4 : (c >= 3 ? 3 : 0));
      space.layer.querySelector('[data-sv-zone-guide]').innerHTML = ''
        + '<div class="sv-msp-guide-item"><h3><span translate="no" class="notranslate">Routine Saving</span></h3>'
        + '<ul class="sv-msp-tiers">' + rows.map(function (r) { return '<li class="' + (active === r[0] ? 'is-active' : '') + '"><span>' + r[1] + '</span><span>' + r[2] + '%</span></li>'; }).join('') + '</ul>'
        + '<p>Saving comes from consolidating one duties-paid parcel, never flash pricing.</p></div>'
        + '<div class="sv-msp-guide-item"><h3>Flip any piece</h3><p>Drag a card sideways to lift and turn it. The back carries the English over-label and CNAS/PONY batch code.</p></div>'
        + '<div class="sv-msp-guide-item"><h3>Pair a 7-Day Custom piece</h3><p>Laser-monogrammed in 48h, ships inside this box within 7 days.</p>'
        + '<button type="button" class="sv-msp-hairline-btn" data-msp-mto>Add engraved tumbler</button></div>';
    }
    function poolItems(pool) {
      var p = port(); if (!p) return [];
      return (p.getPoolItems(pool, market()) || []).filter(function (it) { return it && it.bundle_eligible !== false; });
    }
    function dockCards(items) {
      var box = activeBox(); var inBox = box.slots.map(function (x) { return x.sku_id; });
      if (!items.length) return '<p class="sv-msp-empty">No pieces available in this pool for your market yet.</p>';
      return items.slice(0, 14).map(function (it) {
        var id = String(it.product_id || it.sku_id); var has = inBox.indexOf(id) !== -1;
        return '<button type="button" class="sv-msp-qcard' + (has ? ' is-in-box' : '') + '" data-msp-add="' + esc(id) + '"' + (has ? ' aria-disabled="true"' : '') + '>'
          + '<span class="sv-msp-qcard-media">' + thumb(it) + '</span>'
          + '<span class="sv-msp-qcard-title">' + esc(it.title) + '</span>'
          + '<span class="sv-msp-qcard-meta">' + (has ? 'In box' : (st.replaceSku ? 'Swap in · ' : '+ Add · ') + money(it.price_minor || 2200)) + '</span></button>';
      }).join('');
    }
    function dockGroups() {
      var p = port(); if (!p || typeof p.getCategoryGroups !== 'function') return '<p class="sv-msp-empty">No group recipes available.</p>';
      var groups = p.getCategoryGroups({ market: market() }) || [];
      if (!groups.length) return '<p class="sv-msp-empty">No groups available for your market yet.</p>';
      var box = activeBox(); var inBox = box.slots.map(function (x) { return x.sku_id; });
      return groups.map(function (grp) {
        var needed = grp.items.filter(function (it) { return inBox.indexOf(it.sku_id) === -1; });
        var stack = grp.items.slice(0, 3).map(function (it) { return thumb(it, 'sv-msp-gcard-img'); }).join('');
        var poolLabel = grp.pools.map(function (n) { return 'P' + n; }).join('+');
        var airBadge = grp.has_air_only ? '<span class="sv-fulfillment-tag sv-fulfillment-tag--air-only" data-sv-fulfillment-badge="air_only" title="Ships independently by Air DDP">Air Only</span>' : '';
        return '<div class="sv-msp-gcard" data-msp-group-card="' + esc(grp.id) + '">'
          + '<div class="sv-msp-gcard-stack">' + stack + '</div>'
          + '<div class="sv-msp-gcard-title">' + esc(grp.title) + '</div>'
          + '<div class="sv-msp-gcard-meta"><span>' + esc(poolLabel) + ' · ' + grp.size + ' pcs · ' + money(grp.total_minor) + '</span>' + airBadge + '</div>'
          + '<div class="sv-msp-gcard-actions">'
          + (needed.length ? '<button type="button" class="sv-msp-hairline-btn" data-msp-group-add="' + esc(grp.id) + '">Add Group</button>' : '<span class="sv-msp-eyebrow">All in box</span>')
          + (box.slots.length > 0 && needed.length ? '<button type="button" class="sv-msp-hairline-btn" data-msp-group-swap="' + esc(grp.id) + '">Swap</button>' : '')
          + '</div></div>';
      }).join('');
    }
    function renderDock(space) {
      var el = space.layer.querySelector('[data-sv-zone-dock]');
      var ca = isCaGate();
      if (ca && st.pool !== 'all' && Number(st.pool) < 4) st.pool = '4';
      var tabs = [['by-item', 'By Item'], ['by-group', 'By Group'], ['scene', '+ Scene'], ['boxes', 'Boxes']];
      var html = '<div class="sv-msp-dock-head">'
        + '<button type="button" class="sv-msp-dock-handle" data-msp-dock-toggle aria-label="Resize quick-add dock"><span></span></button>'
        + '<div class="sv-msp-tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" role="tab" class="sv-msp-tab' + (st.tab === t[0] ? ' is-active' : '') + '" aria-selected="' + (st.tab === t[0]) + '" data-msp-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>'
        + '<div class="sv-msp-dock-actions">'
        + ((st.lastRemoved || st.lastGroupSnapshot) ? '<button type="button" class="sv-msp-hairline-btn" data-msp-undo>Undo</button>' : '')
        + (itemAtBay(st.selectedBay) ? '<button type="button" class="sv-msp-hairline-btn sv-msp-dock-remove" data-msp-remove>Remove slot 0' + (st.selectedBay + 1) + '</button>' : '')
        + '</div></div>';
      var body = '';
      if (st.replaceSku) body += '<p class="sv-msp-replace-note">Choose a piece to swap into slot 0' + (st.selectedBay + 1) + ' <button type="button" class="sv-msp-hairline-btn" data-msp-replace-cancel>Cancel</button></p>';
      if (st.swapPreview) {
        var slotNums = st.swapPreview.bays.map(function (b) { return '0' + (b + 1); }).join(', ');
        body += '<div class="sv-msp-swapbar" data-sv-msp-swapbar>'
          + '<div class="sv-msp-swapbar-copy"><strong>Swap for ' + esc(st.swapPreview.title) + ':</strong>'
          + '<span class="sv-msp-swapbar-slots">Replacing bays ' + esc(slotNums) + '</span>'
          + '<span class="sv-msp-swapbar-guard">Pool 5 MTO pieces protected · tap 01–06 rail to adjust</span></div>'
          + '<div class="sv-msp-swapbar-actions">'
          + '<button type="button" class="sv-msp-hairline-btn" data-msp-swap-confirm>Confirm Swap</button>'
          + '<button type="button" class="sv-msp-hairline-btn" data-msp-swap-cancel>Cancel</button>'
          + '</div></div>';
      }
      if (st.tab === 'by-item') {
        body += '<div class="sv-msp-chips">' + ['all', '1', '2', '3', '4', '5'].map(function (p) {
          var locked = ca && (p === '1' || p === '2' || p === '3');
          return '<button type="button" class="sv-msp-chip' + (st.pool === p ? ' is-active' : '') + '" data-msp-pool="' + p + '"' + (locked ? ' disabled title="Opens after CFIA food onboarding"' : '') + '>' + POOL_LABELS[p] + '</button>';
        }).join('') + '</div><div class="sv-msp-qrow">' + dockCards(poolItems(st.pool)) + '</div>';
      } else if (st.tab === 'by-group') {
        body += '<div class="sv-msp-qrow">' + dockGroups() + '</div>';
      } else if (st.tab === 'scene') {
        var preset = safe(function () { return port().getScenePreset(st.scene); }, null);
        body += '<div class="sv-msp-chips">' + SCENES.map(function (s) { return '<button type="button" class="sv-msp-chip' + (st.scene === s[0] ? ' is-active' : '') + '" data-msp-scene="' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div>'
          + '<div class="sv-msp-qrow">' + dockCards(((preset && preset.cards) || []).filter(function (c) { return c && c.bundle_eligible !== false && (!ca || Number(c.pool_number) >= 4); })) + '</div>';
      } else {
        var S = store() ? store().getState() : { boxes: [] };
        body += '<div class="sv-msp-qrow sv-msp-boxes">' + (S.boxes || []).map(function (b) {
          return '<button type="button" class="sv-msp-qcard sv-msp-boxcard' + (b.box_id === S.active_box_id ? ' is-active' : '') + '" data-msp-box="' + esc(b.box_id) + '"><span class="sv-msp-qcard-title">' + esc(b.label) + '</span><span class="sv-msp-qcard-meta">' + b.slots.length + ' / 6 pieces</span></button>';
        }).join('') + ((S.boxes || []).length < 6 ? '<button type="button" class="sv-msp-qcard sv-msp-boxcard" data-msp-newbox><span class="sv-msp-qcard-title">+ New box</span><span class="sv-msp-qcard-meta">Start another routine</span></button>' : '') + '</div>';
      }
      el.innerHTML = html + '<div class="sv-msp-dock-body">' + body + '</div>';
      el.setAttribute('data-sv-dock-state', st.dock);
    }
    function renderSelbar(space) {
      var el = space.layer.querySelector('[data-sv-msp-selbar]');
      var it = itemAtBay(st.selectedBay);
      if (!it || space.mode !== '3d') {
        el.removeAttribute('hidden');
        el.setAttribute('data-sv-empty', 'true');
        el.innerHTML = '';
        return;
      }
      var back = !!st.flipped[it.sku_id];
      el.removeAttribute('hidden');
      el.setAttribute('data-sv-empty', 'false');
      el.innerHTML = '<span class="sv-msp-selbar-label">0' + (st.selectedBay + 1) + ' · ' + esc(it.title) + '</span>'
        + '<span class="sv-msp-selbar-actions"><button type="button" class="sv-msp-hairline-btn" data-msp-flip>' + (back ? 'Front' : 'Flip') + '</button>'
        + '<button type="button" class="sv-msp-hairline-btn" data-msp-details>Details</button>'
        + '<button type="button" class="sv-msp-hairline-btn" data-msp-remove>Remove</button></span>';
    }
    function renderZ1(space) {
      var sm = summary();
      space.layer.querySelector('[data-sv-zone-z1]').innerHTML = ''
        + '<div class="sv-msp-z1-nums" data-sv-trust-component="true"><strong data-sv-count>' + sm.count + ' / 6 pieces</strong>'
        + '<span data-sv-saving>Save ' + sm.discount_percent + '%</span><strong data-sv-price>' + esc(sm.formatted_total || '$0.00') + '</strong></div>'
        + '<button type="button" class="sv-btn sv-btn--solid" data-msp-z1 data-sv-z1-action="bundle-done">' + (isMobile() ? 'Continue Box' : 'Continue with Active Box') + '</button>';
    }
    function renderFallback(space) {
      var el = space.layer.querySelector('[data-sv-msp-fallback]');
      if (space.mode === '3d') { el.hidden = true; el.innerHTML = ''; return; }
      var map = bayList();
      var rows = '';
      for (var b = 0; b < 6; b++) {
        var it = map[b] ? itemAtBay(b) : null; var full = fullItem(it);
        var back = it && st.flipped[it.sku_id];
        rows += '<li class="sv-msp-wb-row' + (it ? '' : ' is-empty') + (b === st.selectedBay ? ' is-selected' : '') + '">'
          + '<span class="sv-msp-wb-num">0' + (b + 1) + '</span>'
          + (it ? '<span class="sv-msp-wb-media">' + thumb(full) + '</span><span class="sv-msp-wb-text"><strong>' + esc(full.title) + '</strong><small>' + esc(back ? ('Over-label · ' + (full.lab_batch_id || 'CNAS-2026')) : (full.subtitle_sensory || '')) + '</small>' + (personalization(it) ? '<small>' + personalization(it) + '</small>' : '') + '</span>'
            + '<span class="sv-msp-wb-actions"><button type="button" class="sv-msp-hairline-btn" data-msp-flip-bay="' + b + '">' + (back ? 'Front' : 'Flip') + '</button><button type="button" class="sv-msp-hairline-btn" data-msp-details-bay="' + b + '">Details</button><button type="button" class="sv-msp-hairline-btn" data-msp-remove-bay="' + b + '">Remove</button></span>'
            : '<span class="sv-msp-wb-text"><small>Empty slot · add from the dock below</small></span>')
          + '</li>';
      }
      var reason = space.fallbackReason || 'USER_2D';
      var userChosen = reason === 'USER_2D';
      el.hidden = false;
      el.innerHTML = '<figure class="sv-msp-poster" data-sv-msp-poster><picture><source type="image/webp" srcset="' + cdnAsset('sv-model/space/posters/bundle-b-4000k-poster.webp') + '"><img src="' + cdnAsset('sv-model/space/posters/bundle-b-4000k-poster.png') + '" alt="Space Vanta six-slot gunmetal box, warm 4000K studio light" width="1320" height="380" decoding="async"></picture></figure>'
        + '<div class="sv-msp-workbench" data-sv-msp-workbench><div class="sv-msp-wb-head"><h3>' + (userChosen ? 'List workbench' : 'Box workbench') + '</h3>'
        + '<button type="button" class="sv-msp-hairline-btn" data-msp-retry3d>' + (userChosen ? 'Back to 3D' : 'Try 3D again') + '</button></div>'
        + '<ol class="sv-msp-wb-list">' + rows + '</ol></div>';
    }
    function renderDebug(space) {
      var el = space.layer.querySelector('[data-sv-msp-debug]');
      if (!I.isDebug()) { el.hidden = true; return; }
      var m = SRC.getMetrics(); var r = m.renderer || {};
      el.hidden = false;
      el.textContent = 'SV-Model-Space-Source ' + m.version + ' · ' + m.state + ' · ' + (m.lod || '-') + ' · draws ' + (r.drawCalls || 0) + ' · tris ' + Math.round(r.triangles || 0) + ' · inst ' + (r.instanceCount || 0) + ' · raf ' + (r.rafState || '-') + ' · llm 0';
    }
    function render(space, opts) {
      if (!space.layer) return;
      var L = space.layer;
      L.setAttribute('data-sv-palette-ctx', POOL_TO_CTX[st.pool] || 'coffee-ritual');
      L.setAttribute('data-sv-msp-mode', space.mode === '3d' ? '3d' : '2d-minimal');
      renderTop(space); renderRail(space); renderInfo(space); renderGuide(space); renderDock(space); renderSelbar(space); renderZ1(space); renderFallback(space); renderDebug(space);
      if (opts && opts.full) st.lastCount = summary().count;
    }

    /* ------------------------------------------------------------ actions */
    function toast(space, msg, withUndo) {
      var el = space.layer.querySelector('[data-sv-msp-toast]');
      el.innerHTML = '<span>' + esc(msg) + '</span>' + (withUndo ? '<button type="button" class="sv-msp-hairline-btn" data-msp-undo>Undo</button>' : '');
      el.hidden = false;
      clearTimeout(st.toastT);
      st.toastT = setTimeout(function () { el.hidden = true; }, 3000);
    }
    function removeBay(space, b, viaFlick) {
      var it = itemAtBay(b); if (!it || !store()) return;
      st.lastRemoved = { item: Object.assign({}, fullItem(it), it), bay: b, sku: it.sku_id, flipped: !!st.flipped[it.sku_id] };
      clearTimeout(st.undoTimer);
      st.undoTimer = setTimeout(function () { st.lastRemoved = null; if (space.layer) renderDock(space); }, 3000);
      store().removeSlot(it.sku_id);
      toast(space, (viaFlick ? 'Flicked out: ' : 'Removed: ') + String(it.title).slice(0, 34), true);
    }
    function undo(space) {
      var snap = st.lastGroupSnapshot;
      if (snap && store()) {
        st.lastGroupSnapshot = null; clearTimeout(st.undoTimer);
        var s = store();
        var curSlots = activeBox().slots.slice();
        curSlots.forEach(function (sl) { s.removeSlot(sl.sku_id); });
        snap.slots.forEach(function (sl) { s.addSlot(Object.assign({ bundle_eligible: true }, sl)); });
        saveBays(snap.bays);
        st.flipped = Object.assign(Object.create(null), snap.flipped);
        st.swapPreview = null;
        if (space.layer) space.layer.querySelector('[data-sv-msp-toast]').hidden = true;
        onStoreChange(space);
        return;
      }
      var r = st.lastRemoved; if (!r || !store()) return;
      st.lastRemoved = null; clearTimeout(st.undoTimer);
      var item = Object.assign({ bundle_eligible: true }, r.item, { sku_id: r.sku });
      var res = store().addSlot(item);
      if (res && res.ok) {
        var map = bayList(); var cur = map.indexOf(r.sku); if (cur !== -1 && cur !== r.bay && !map[r.bay]) { map[cur] = null; map[r.bay] = r.sku; saveBays(map); }
        st.flipped[r.sku] = r.flipped; st.selectedBay = r.bay;
      }
      if (space.layer) space.layer.querySelector('[data-sv-msp-toast]').hidden = true;
      onStoreChange(space);
    }
    function pickDefaultSwapBays(needCount, map) {
      var freeBays = [];
      var nonMtoBays = [];
      var mtoBays = [];
      for (var b = 0; b < 6; b++) {
        if (!map[b]) { freeBays.push(b); continue; }
        var it = itemAtBay(b);
        if (isProtectedMtoItem(it)) mtoBays.push(b);
        else nonMtoBays.push(b);
      }
      return freeBays.concat(nonMtoBays).concat(mtoBays).slice(0, needCount);
    }
    function applyModelGroup(space, payload) {
      payload = payload || {};
      var p = port(); var s = store();
      if (!p || !s || typeof p.getCategoryGroups !== 'function') return { ok: false, intent: 'APPLY_MODEL_GROUP', llmCallsCount: 0, reason: 'UNAVAILABLE' };
      var groups = p.getCategoryGroups({ market: market() });
      var grp = null;
      for (var i = 0; i < groups.length; i++) if (groups[i].id === payload.groupId) { grp = groups[i]; break; }
      if (!grp) return { ok: false, intent: 'APPLY_MODEL_GROUP', llmCallsCount: 0, reason: 'GROUP_NOT_FOUND' };
      var map = bayList();
      var inBox = activeBox().slots.map(function (x) { return x.sku_id; });
      var incoming = grp.items.filter(function (it) { return inBox.indexOf(it.sku_id) === -1; });
      if (!incoming.length) {
        if (space.layer) toast(space, 'All items from this group are already in your box.', false);
        return { ok: true, intent: 'APPLY_MODEL_GROUP', llmCallsCount: 0, mode: 'noop', groupId: grp.id, appliedSkus: [] };
      }
      var freeBays = [];
      for (var b = 0; b < 6; b++) if (!map[b]) freeBays.push(b);
      var mode = payload.mode === 'swap' || incoming.length > freeBays.length ? 'swap' : 'add';
      if (mode === 'swap' && !payload.confirmSwap) {
        var suggested = Array.isArray(payload.targetBays) && payload.targetBays.length >= incoming.length
          ? payload.targetBays.slice(0, incoming.length)
          : pickDefaultSwapBays(incoming.length, map);
        st.swapPreview = { groupId: grp.id, title: grp.title, incoming: incoming, bays: suggested };
        syncRenderer(space, { animateDrop: false });
        render(space);
        return { ok: true, intent: 'APPLY_MODEL_GROUP', llmCallsCount: 0, mode: 'swap-preview', groupId: grp.id, suggestedBays: suggested };
      }
      /* Save single atomic snapshot for 3s Undo */
      var snap = {
        slots: activeBox().slots.map(function (sl) { return Object.assign({}, sl); }),
        bays: map.slice(),
        flipped: Object.assign(Object.create(null), st.flipped),
        groupId: grp.id
      };
      st.lastGroupSnapshot = snap;
      st.lastRemoved = null;
      clearTimeout(st.undoTimer);
      st.undoTimer = setTimeout(function () { st.lastGroupSnapshot = null; if (space.layer) renderDock(space); }, 3000);
      var targetBays = mode === 'add'
        ? freeBays.slice(0, incoming.length)
        : ((Array.isArray(payload.targetBays) && payload.targetBays.length >= incoming.length) ? payload.targetBays.slice(0, incoming.length) : pickDefaultSwapBays(incoming.length, map));
      var staggerMap = {};
      var appliedSkus = [];
      incoming.forEach(function (it, idx) {
        var bay = targetBays[idx];
        var oldSku = map[bay];
        var item = Object.assign({ bundle_eligible: true, price_minor: Number(it.price_minor || 2200) }, it, { sku_id: String(it.product_id || it.sku_id) });
        var r;
        if (oldSku) {
          r = s.replaceSlot(oldSku, item);
        } else {
          r = s.addSlot(item);
        }
        if (r && r.ok) {
          map[bay] = item.sku_id;
          staggerMap[bay] = idx * 80;
          appliedSkus.push(item.sku_id);
        }
      });
      saveBays(map);
      st.swapPreview = null;
      st.selectedBay = targetBays[0] !== undefined ? targetBays[0] : st.selectedBay;
      st.pendingDrop = appliedSkus[0] || null;
      st.pendingStagger = staggerMap;
      if (space.layer) {
        toast(space, (mode === 'swap' ? 'Swapped ' : 'Added ') + appliedSkus.length + ' items (' + grp.title + ')', true);
      }
      onStoreChange(space);
      return { ok: true, intent: 'APPLY_MODEL_GROUP', llmCallsCount: 0, mode: mode, groupId: grp.id, appliedSkus: appliedSkus, targetBays: targetBays, staggerMs: 80, boxSummary: summary() };
    }
    function addItem(space, id) {
      var p = port(); var s = store(); if (!p || !s) return;
      var it = p.getItemById(id); if (!it) return;
      var item = Object.assign({}, it, { sku_id: String(it.product_id || it.sku_id), bundle_eligible: it.bundle_eligible !== false, price_minor: Number(it.price_minor || 2200) });
      var res;
      if (st.replaceSku) {
        var map = bayList(); var bay = map.indexOf(st.replaceSku);
        res = s.replaceSlot(st.replaceSku, item);
        if (res && res.ok && bay !== -1) { map[bay] = item.sku_id; saveBays(map); }
        st.replaceSku = null;
      } else {
        var mp = bayList();
        if (!mp[st.selectedBay]) {
          res = s.addSlot(item);
          if (res && res.ok) { var m2 = bayList(); var at = m2.indexOf(item.sku_id); if (at !== -1 && at !== st.selectedBay && !m2[st.selectedBay]) { m2[at] = null; m2[st.selectedBay] = item.sku_id; saveBays(m2); } }
        } else res = s.addSlot(item);
      }
      if (res && !res.ok) {
        var why = { BOX_FULL: 'This box is full — remove a piece or start a new box.', DUPLICATE_SKU: 'Already in this box.', CA_POOL_LOCKED: 'Opens in Canada after CFIA food onboarding.', NOT_BUNDLE_ELIGIBLE: 'This piece ships on its own.' }[res.reason] || 'Could not add this piece.';
        toast(space, why, false);
      } else {
        var next = bayList(); var free = next.indexOf(null); if (free !== -1) st.selectedBay = free; else st.selectedBay = next.indexOf(item.sku_id);
        st.pendingDrop = item.sku_id;
      }
    }
    function flipSelected(space, bay, toBack) {
      var it = itemAtBay(bay); if (!it) return;
      var want = toBack === undefined ? !st.flipped[it.sku_id] : toBack;
      if (space.renderer) space.renderer.flipBay(bay, want);
      st.flipped[it.sku_id] = want;
      render(space);
    }

    function onStoreChange(space) {
      if (!space.layer || space.layer.hidden) { if (space.ambient) syncRenderer({ renderer: space.ambient }, {}); return; }
      var sm = summary();
      var prev = st.lastCount === null ? sm.count : st.lastCount;
      if (sm.count > prev && (sm.count === 3 || sm.count === 4 || sm.count === 6) && space.renderer) {
        var fired = space.renderer.sealCeremony();
        space.layer.setAttribute('data-sv-msp-milestone', String(sm.count));
        st.lastMilestone = { count: sm.count, fired: fired, ts: Date.now() };
        setTimeout(function () { if (space.layer) space.layer.removeAttribute('data-sv-msp-milestone'); }, 620);
      }
      st.lastCount = sm.count;
      syncRenderer(space, { animateDrop: !!(st.pendingDrop || st.pendingStagger), staggerDropBays: st.pendingStagger });
      st.pendingDrop = null;
      st.pendingStagger = null;
      render(space);
    }

    var mech = {
      sampleTiles: function () { return SAMPLES.map(function (s) { return cdnAsset(s); }); },
      render: render,
      syncRenderer: syncRenderer,
      onStoreChange: onStoreChange,
      applyModelGroup: applyModelGroup,
      onSelect: function (space, bay) {
        st.selectedBay = bay;
        var it = itemAtBay(bay);
        st.infoOpen = !!it && !isMobile();
        if (!it && !st.swapPreview) { st.tab = st.tab === 'boxes' ? 'by-item' : st.tab; }
        if (space.renderer && typeof space.renderer.focusBay === 'function') space.renderer.focusBay(it ? bay : null);
        render(space);
      },
      onCardFlip: function (space, bay, flipped) { var it = itemAtBay(bay); if (it) st.flipped[it.sku_id] = flipped; st.selectedBay = bay; render(space); },
      onCardMove: function (space, from, to) {
        var map = bayList(); var a = map[from]; map[from] = map[to]; map[to] = a; saveBays(map);
        st.selectedBay = to; syncRenderer(space, { animateDrop: false }); render(space);
        safe(function () { if (global.navigator.vibrate) global.navigator.vibrate([10, 24, 14]); });
      },
      onFlickRemove: function (space, bay) { removeBay(space, bay, true); },
      onCrest: function (space) { st.lastCrestSweep = { ts: Date.now(), ms: 420 }; if (space.renderer && typeof space.renderer.triggerCrestSweep === 'function') space.renderer.triggerCrestSweep(); },
      onLid: function (space) { if (!space.renderer) return; var s = space.renderer.getStats(); space.renderer.setLid(s.lidTargetDeg > 40 ? 12 : 72); },
      onEmptyTap: function (space) {
        if (space.renderer && typeof space.renderer.focusBay === 'function') space.renderer.focusBay(null);
        if (st.infoOpen) { st.infoOpen = false; render(space); }
      },
      onKey: function (space, e) {
        var t = e.target; if (!t || !t.closest || !t.closest('[data-msp-rail]')) return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault(); st.selectedBay = (st.selectedBay + (e.key === 'ArrowRight' ? 1 : 5)) % 6; render(space);
          var nb = space.layer.querySelector('[data-msp-rail="' + st.selectedBay + '"]'); if (nb) nb.focus();
        }
      },
      onClick: function (space, e) {
        var t = e.target.closest('[data-msp-rail],[data-msp-tab],[data-msp-pool],[data-msp-add],[data-msp-box],[data-msp-newbox],[data-msp-flip],[data-msp-details],[data-msp-remove],[data-msp-undo],[data-msp-pack],[data-msp-info-close],[data-msp-mto],[data-msp-z1],[data-msp-retry3d],[data-msp-scene],[data-msp-replace],[data-msp-replace-cancel],[data-msp-dock-toggle],[data-msp-flip-bay],[data-msp-details-bay],[data-msp-remove-bay],[data-msp-group-add],[data-msp-group-swap],[data-msp-swap-confirm],[data-msp-swap-cancel]');
        if (!t) return;
        var s = store();
        if (t.hasAttribute('data-msp-rail')) {
          var bayIdx = Number(t.getAttribute('data-msp-rail'));
          if (st.swapPreview) {
            var bays = st.swapPreview.bays.slice();
            var idxIn = bays.indexOf(bayIdx);
            if (idxIn !== -1 && bays.length > 1) {
              /* swap out only if user wants to pick a different bay; otherwise move oldest to bayIdx */
            } else if (idxIn === -1) {
              bays.shift();
              bays.push(bayIdx);
              st.swapPreview.bays = bays;
              syncRenderer(space, { animateDrop: false });
              render(space);
              return;
            }
          }
          mech.onSelect(space, bayIdx); if (itemAtBay(st.selectedBay) && !isMobile()) st.infoOpen = true; render(space);
        }
        else if (t.hasAttribute('data-msp-tab')) { st.tab = t.getAttribute('data-msp-tab'); if (st.dock === 'collapsed') st.dock = 'peek'; render(space); }
        else if (t.hasAttribute('data-msp-pool')) { if (!t.disabled) { st.pool = t.getAttribute('data-msp-pool'); render(space); } }
        else if (t.hasAttribute('data-msp-scene')) { st.scene = t.getAttribute('data-msp-scene'); render(space); }
        else if (t.hasAttribute('data-msp-add')) { if (t.getAttribute('aria-disabled') !== 'true') addItem(space, t.getAttribute('data-msp-add')); }
        else if (t.hasAttribute('data-msp-group-add')) { global.SVIntentRouter.dispatch('APPLY_MODEL_GROUP', { groupId: t.getAttribute('data-msp-group-add'), mode: 'add' }); }
        else if (t.hasAttribute('data-msp-group-swap')) { global.SVIntentRouter.dispatch('APPLY_MODEL_GROUP', { groupId: t.getAttribute('data-msp-group-swap'), mode: 'swap' }); }
        else if (t.hasAttribute('data-msp-swap-confirm')) { if (st.swapPreview) global.SVIntentRouter.dispatch('APPLY_MODEL_GROUP', { groupId: st.swapPreview.groupId, mode: 'swap', targetBays: st.swapPreview.bays, confirmSwap: true }); }
        else if (t.hasAttribute('data-msp-swap-cancel')) { st.swapPreview = null; syncRenderer(space, { animateDrop: false }); render(space); }
        else if (t.hasAttribute('data-msp-box')) { if (s) s.switchBox(t.getAttribute('data-msp-box')); }
        else if (t.hasAttribute('data-msp-newbox')) { if (s) s.createBox(); }
        else if (t.hasAttribute('data-msp-flip')) flipSelected(space, st.selectedBay);
        else if (t.hasAttribute('data-msp-flip-bay')) { st.selectedBay = Number(t.getAttribute('data-msp-flip-bay')); flipSelected(space, st.selectedBay); }
        else if (t.hasAttribute('data-msp-details') || t.hasAttribute('data-msp-details-bay')) { if (t.hasAttribute('data-msp-details-bay')) st.selectedBay = Number(t.getAttribute('data-msp-details-bay')); st.infoOpen = true; render(space); }
        else if (t.hasAttribute('data-msp-remove')) removeBay(space, st.selectedBay, false);
        else if (t.hasAttribute('data-msp-remove-bay')) removeBay(space, Number(t.getAttribute('data-msp-remove-bay')), false);
        else if (t.hasAttribute('data-msp-undo')) undo(space);
        else if (t.hasAttribute('data-msp-pack')) flipSelected(space, st.selectedBay, t.getAttribute('data-msp-pack') === 'overlabel');
        else if (t.hasAttribute('data-msp-info-close')) { st.infoOpen = false; render(space); }
        else if (t.hasAttribute('data-msp-replace')) { var it = itemAtBay(st.selectedBay); if (it) { st.replaceSku = it.sku_id; st.tab = 'by-item'; st.pool = String(fullItem(it).pool_number || st.pool); st.infoOpen = false; render(space); } }
        else if (t.hasAttribute('data-msp-replace-cancel')) { st.replaceSku = null; render(space); }
        else if (t.hasAttribute('data-msp-mto')) { safe(function () { global.SVIntentRouter.dispatch('MOVE_MTO_TO_BUNDLE', {}); }); }
        else if (t.hasAttribute('data-msp-z1')) { I.retreat('CONTINUE_BUTTON', false); }
        else if (t.hasAttribute('data-msp-retry3d')) { SRC.backTo3D(); }
        else if (t.hasAttribute('data-msp-dock-toggle')) { st.dock = st.dock === 'peek' ? 'expanded' : (st.dock === 'expanded' ? 'collapsed' : 'peek'); render(space); }
      },
      getState: function () { return JSON.parse(JSON.stringify({ selectedBay: st.selectedBay, tab: st.tab, pool: st.pool, flipped: st.flipped, lastMilestone: st.lastMilestone || null, infoOpen: st.infoOpen, dock: st.dock, swapPreview: st.swapPreview ? { groupId: st.swapPreview.groupId, bays: st.swapPreview.bays } : null, bays: bayList() })); },
      _st: st
    };
    if (port() && typeof port().subscribe === 'function') {
      port().subscribe(function () {
        var cur = SRC.getSpace();
        if (cur && cur.mech === mech) {
          syncRenderer(cur, { animateDrop: false });
          if (cur.layer && !cur.layer.hidden) render(cur);
        }
      });
    }
    SRC.registerMechanism('bundle-tray', mech);
    global.SVModelSpaceBundleMechanism = mech;
  });
})(window);
