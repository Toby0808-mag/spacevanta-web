/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 4-B: Global Customer Service Help Module
 * Path: web/public/sv-templates/sv-customer-help.js
 * Guarantees:
 *   - LOCK-Z0 physical abort on /checkout* (zero DOM, undefined API)
 *   - policy-lite permanent I0 (no floating FAB capsule, zero motion)
 *   - >= 16px physical clearance from all Z1 elements + auto-retreat on STATE_2_ASCENDED
 *   - 4 topics + Restricted Postcode prefill + 1-click Copy + safe email wrap
 *   - 100% notranslate on protected brand terms, 0 HKD, 0 pure white, llmCallsCount === 0
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;
  if (global.SVCustomerHelp && global.SVCustomerHelp.version === '1.0.0') return;

  var HELP_EMAIL = 'customer_service_center@spacevanta.com';
  var HELP_WHATSAPP = '+86 13377730863';
  var TOPICS = ['restricted', 'remote-ddp', 'bundle-mto', 'orders-lab'];

  var ui = {
    mounted: false,
    open: false,
    activeTopic: 'restricted',
    market: 'en-us',
    postalCode: '',
    itemsSummary: '',
    fabEl: null,
    backdropEl: null,
    drawerEl: null,
    lastTriggerEl: null,
    ascensionObserver: null
  };

  function safe(fn, fallback) {
    try { return fn(); } catch (e) { return fallback; }
  }

  function isPolicyLitePage() {
    var p = (global.location && global.location.pathname) || '';
    if (/^(\/[a-z]{2,3}-[a-z]{2})?\/pages\/(trust-policy|shipping-ddp-guarantee|policies)(\/|$)/i.test(p)) {
      return true;
    }
    return !!document.querySelector('[data-sv-trust-mode="policy-lite"], [data-sv-layout="policy-lite"]');
  }

  function resolveRouteMarket(explicitMarket) {
    if (global.SVTemplateRuntime && typeof global.SVTemplateRuntime.resolveMarketContext === 'function') {
      return global.SVTemplateRuntime.resolveMarketContext(explicitMarket);
    }
    var p = (global.location && global.location.pathname) || '';
    var m = /^\/(en-us|en-gb|en-ca)(?=\/|$)/i.exec(p);
    var raw = String(explicitMarket || (m ? m[1] : '') || 'en-us').toLowerCase();
    if (raw === 'en-gb' || raw === 'gb') return { routeMarket: 'en-gb', country: 'GB', currency: 'GBP' };
    if (raw === 'en-ca' || raw === 'ca') return { routeMarket: 'en-ca', country: 'CA', currency: 'CAD' };
    return { routeMarket: 'en-us', country: 'US', currency: 'USD' };
  }

  function resolveDefaultItemsSummary(routeMarket) {
    var s = global.SVEcoStore || (global.SpaceVanta && global.SpaceVanta.ecoStore) || null;
    if (s && typeof s.getState === 'function') {
      var st = s.getState();
      var activeBox = st && Array.isArray(st.boxes)
        ? (st.boxes.filter(function (b) { return b && b.box_id === st.active_box_id; })[0] || st.boxes[0])
        : null;
      if (activeBox && Array.isArray(activeBox.slots) && activeBox.slots.length) {
        return activeBox.slots.map(function (it) {
          return '- ' + it.title + ' (' + s.formatMoney(it.price_minor || 0, routeMarket) + ')';
        }).join('\n');
      }
    }
    if (routeMarket === 'en-ca') {
      return '- Oil Painting Insulated Coffee Tumbler – 480ml (C$38.60)\n- 0.1g Compact Pour-Over Coffee Scale with Timer (C$135.20)';
    }
    if (routeMarket === 'en-gb') {
      return '- Oil Painting Insulated Coffee Tumbler – 480ml (£22.40)';
    }
    return '- Oil Painting Insulated Coffee Tumbler – 480ml ($28.00)';
  }

  function buildStructuredInquiryText() {
    var mctx = resolveRouteMarket(ui.market);
    var pc = ui.postalCode ||
      safe(function () { return global.sessionStorage.getItem('sv_cart_postcode_' + mctx.routeMarket) || ''; }, '') ||
      '(not entered yet)';
    var items = ui.itemsSummary || resolveDefaultItemsSummary(mctx.routeMarket);
    return [
      'SpaceVanta Customer Care — Alternative Shipping Inquiry',
      'Market / Currency: ' + mctx.country + ' (' + mctx.currency + ' · /' + mctx.routeMarket + '/)',
      'Destination ZIP / Postcode: ' + pc,
      'Order / Box Summary:',
      items,
      'Request: Please check if a manual carrier lane or special dispatch option is available for this postal code.'
    ].join('\n');
  }

  function fabHasDirectTextOverlap(fabEl) {
    if (!fabEl || fabEl.hidden || typeof document.elementsFromPoint !== 'function' || typeof document.createRange !== 'function') return false;
    var fr = fabEl.getBoundingClientRect();
    if (!fr.width || !fr.height) return false;
    var seen = [];
    var xs = [fr.left + 2, fr.left + fr.width * 0.5, fr.right - 2];
    var ys = [fr.top + 1, fr.top + fr.height * 0.5, fr.bottom - 1];
    var range = document.createRange();
    for (var xi = 0; xi < xs.length; xi++) {
      for (var yi = 0; yi < ys.length; yi++) {
        var els = document.elementsFromPoint(xs[xi], ys[yi]) || [];
        for (var ei = 0; ei < els.length; ei++) {
          var el = els[ei];
          if (!el || el === fabEl || fabEl.contains(el) || seen.indexOf(el) !== -1) continue;
          seen.push(el);
          if (el === document.body || el === document.documentElement) continue;
          if (el.closest && el.closest('[hidden], .sv-seo-fold:not([open]), dialog:not([open]), .sv-help-backdrop[hidden]')) continue;
          for (var ci = 0; ci < el.childNodes.length; ci++) {
            var ch = el.childNodes[ci];
            if (!ch || ch.nodeType !== 3 || !ch.nodeValue || !ch.nodeValue.trim()) continue;
            range.selectNodeContents(ch);
            var rects = range.getClientRects();
            for (var ri = 0; ri < rects.length; ri++) {
              var tr = rects[ri];
              if (!tr.width || !tr.height) continue;
              if (Math.min(fr.right, tr.right) - Math.max(fr.left, tr.left) > 0.5 && Math.min(fr.bottom, tr.bottom) - Math.max(fr.top, tr.top) > 0.5) {
                return true;
              }
            }
          }
        }
      }
    }
    return false;
  }

  function syncHelpFabClearance() {
    if (!ui.fabEl || ui.fabEl.hidden) return;
    var vw = global.innerWidth || 1440;
    var vh = global.innerHeight || 900;
    var baseBottom = vw <= 959 ? 10 : 20;
    var liftPx = 0;
    var studioRight = document.querySelector('[data-sv-studio-right]');
    var placeLeft = !!(studioRight && !studioRight.hidden && studioRight.getBoundingClientRect().width > 0 && vw >= 960);
    if (placeLeft) {
      ui.fabEl.style.left = '20px';
      ui.fabEl.style.right = 'auto';
    } else {
      ui.fabEl.style.left = 'auto';
      ui.fabEl.style.right = '';
    }
    var z1Nodes = document.querySelectorAll('[data-sv-zone="Z1"], [data-sv-z-zone="Z1"]');
    Array.prototype.forEach.call(z1Nodes, function (z) {
      if (!z || z.hidden || (z.closest && z.closest('[hidden]'))) return;
      var zr = z.getBoundingClientRect();
      if (!zr.width && !zr.height) return;
      var cs = global.getComputedStyle ? global.getComputedStyle(z) : null;
      var pos = cs ? cs.position : '';
      var isStickyBar = pos === 'fixed' || pos === 'sticky' || !!(z.closest && z.closest('.sv-z1-hud'));
      if (!isStickyBar) return;
      var overlapsSide = placeLeft ? (zr.left <= 260) : (zr.right >= (vw - 260));
      var nearBottom = zr.bottom >= (vh - 140) && zr.top <= vh;
      if (overlapsSide && nearBottom) {
        var neededLift = Math.ceil((vh - zr.top + 20) - baseBottom);
        if (neededLift > liftPx && neededLift <= 160) {
          liftPx = neededLift;
        }
      }
    });
    if (vw <= 959) {
      var candidateOffsets = [0, 34, 64, 80, 96];
      var chosenLift = liftPx;
      for (var ci = 0; ci < candidateOffsets.length; ci++) {
        var tryLift = Math.min(112, liftPx + candidateOffsets[ci]);
        ui.fabEl.style.setProperty('--sv-help-fab-lift', (-tryLift) + 'px');
        if (!fabHasDirectTextOverlap(ui.fabEl)) {
          chosenLift = tryLift;
          break;
        }
      }
      liftPx = chosenLift;
    }
    ui.fabEl.style.setProperty('--sv-help-fab-lift', (-liftPx) + 'px');
    ui.fabLiftPx = liftPx;
  }

  function nodeTouchesAscensionOrHud(nodeList) {
    if (!nodeList || !nodeList.length) return false;
    for (var i = 0; i < nodeList.length; i++) {
      var n = nodeList[i];
      if (!n || n.nodeType !== 1) continue;
      if (n.classList && (n.classList.contains('sv-ascension-layer') || n.classList.contains('sv-z1-hud'))) return true;
      if (n.hasAttribute && (n.hasAttribute('data-sv-studio-right') || n.hasAttribute('data-sv-zone'))) return true;
      if (n.querySelector && n.querySelector('.sv-ascension-layer, .sv-z1-hud, [data-sv-studio-right]')) return true;
    }
    return false;
  }

  function syncAscensionRetreat(mutations) {
    if (!ui.fabEl) return;
    if (Array.isArray(mutations) && mutations.length > 0) {
      var touchedRelevant = mutations.some(function (m) {
        if (!m || m.target === ui.fabEl) return false;
        if (m.type === 'attributes') {
          return !!(m.target && m.target.classList && m.target.classList.contains('sv-ascension-layer'));
        }
        if (m.type === 'childList') {
          return nodeTouchesAscensionOrHud(m.addedNodes) || nodeTouchesAscensionOrHud(m.removedNodes);
        }
        return false;
      });
      if (!touchedRelevant) return;
    }
    if (isPolicyLitePage()) {
      if (!ui.fabEl.hidden) ui.fabEl.hidden = true;
      return;
    }
    var layer = document.querySelector('.sv-ascension-layer');
    var ascState = layer ? layer.getAttribute('data-sv-ascension-state') : '';
    var ascended = !!(layer && !layer.hidden && (
      ascState === 'STATE_1_TRANSITION_400MS' ||
      ascState === 'STATE_2_ASCENDED'
    ));
    if (ascended) {
      if (!ui.fabEl.hidden) ui.fabEl.hidden = true;
      if (ui.fabEl.getAttribute('data-sv-help-retreated') !== 'true') ui.fabEl.setAttribute('data-sv-help-retreated', 'true');
      if (ui.fabEl.hasAttribute('data-sv-help-drawer-open')) ui.fabEl.removeAttribute('data-sv-help-drawer-open');
      return;
    }
    if (ui.fabEl.hasAttribute('data-sv-help-retreated')) ui.fabEl.removeAttribute('data-sv-help-retreated');
    if (ui.open) {
      if (!ui.fabEl.hidden) ui.fabEl.hidden = true;
      if (ui.fabEl.getAttribute('data-sv-help-drawer-open') !== 'true') ui.fabEl.setAttribute('data-sv-help-drawer-open', 'true');
      return;
    }
    if (ui.fabEl.hidden) ui.fabEl.hidden = false;
    if (ui.fabEl.hasAttribute('data-sv-help-drawer-open')) ui.fabEl.removeAttribute('data-sv-help-drawer-open');
    syncHelpFabClearance();
  }

  function renderDrawerContent() {
    if (!ui.drawerEl) return;
    var mctx = resolveRouteMarket(ui.market);
    var basePath = '/' + mctx.routeMarket;
    var tabs = ui.drawerEl.querySelectorAll('[data-sv-help-tab]');
    Array.prototype.forEach.call(tabs, function (btn) {
      var t = btn.getAttribute('data-sv-help-tab');
      btn.setAttribute('aria-selected', t === ui.activeTopic ? 'true' : 'false');
    });
    var panels = ui.drawerEl.querySelectorAll('[data-sv-help-panel]');
    Array.prototype.forEach.call(panels, function (panel) {
      panel.hidden = panel.getAttribute('data-sv-help-panel') !== ui.activeTopic;
    });

    var inquiryBox = ui.drawerEl.querySelector('[data-sv-help-inquiry-text]');
    var inquiryText = buildStructuredInquiryText();
    if (inquiryBox) inquiryBox.textContent = inquiryText;

    var mailBtn = ui.drawerEl.querySelector('[data-sv-help-mailto]');
    if (mailBtn) {
      var subj = 'SpaceVanta Alternative Shipping Request (' + mctx.country + ' ' + (ui.postalCode || '') + ')';
      mailBtn.setAttribute('href', 'mailto:' + HELP_EMAIL + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(inquiryText));
    }

    var trustLink = ui.drawerEl.querySelector('[data-sv-help-trust-link]');
    if (trustLink) trustLink.setAttribute('href', basePath + '/pages/trust-policy');
    var labLink = ui.drawerEl.querySelector('[data-sv-help-lab-link]');
    if (labLink) labLink.setAttribute('href', basePath + '/pages/quality-lab-reports');
  }

  function copyInquiryText(btn, statusEl) {
    var text = buildStructuredInquiryText();
    function markDone() {
      if (statusEl) statusEl.textContent = 'Inquiry details copied';
      if (btn) btn.setAttribute('data-sv-copied', 'true');
    }
    if (global.navigator && global.navigator.clipboard && typeof global.navigator.clipboard.writeText === 'function') {
      global.navigator.clipboard.writeText(text).then(markDone).catch(function () {
        fallbackCopy(text);
        markDone();
      });
    } else {
      fallbackCopy(text);
      markDone();
    }
  }

  function fallbackCopy(text) {
    safe(function () {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }, undefined);
  }

  function ensureDrawerMounted() {
    if (ui.drawerMounted || !document.body) return;
    ui.drawerMounted = true;

    var backdrop = document.createElement('div');
    backdrop.className = 'sv-help-backdrop';
    backdrop.setAttribute('data-sv-customer-help-backdrop', 'true');
    backdrop.hidden = true;

    var drawer = document.createElement('div');
    drawer.className = 'sv-help-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-labelledby', 'sv-help-dialog-title');
    drawer.setAttribute('data-sv-customer-help-drawer', 'true');

    drawer.innerHTML = [
      '<div class="sv-help-head">',
      '  <div>',
      '    <p class="sv-help-eyebrow">REAL PEOPLE · DONGGUAN SUPPORT TEAM</p>',
      '    <h2 class="sv-help-title" id="sv-help-dialog-title"><span translate="no" class="notranslate">Space Vanta</span> Customer Help</h2>',
      '  </div>',
      '  <button type="button" class="sv-help-close" data-sv-help-close aria-label="Close Customer Help">Close</button>',
      '</div>',
      '<div class="sv-help-tabs" role="tablist" aria-label="Customer Service Topics">',
      '  <button type="button" class="sv-help-tab" role="tab" aria-selected="true" data-sv-help-tab="restricted">1. Restricted Postcode &amp; Shipping</button>',
      '  <button type="button" class="sv-help-tab" role="tab" aria-selected="false" data-sv-help-tab="remote-ddp">2. Remote Surcharge &amp; DDP</button>',
      '  <button type="button" class="sv-help-tab" role="tab" aria-selected="false" data-sv-help-tab="bundle-mto">3. <span translate="no" class="notranslate">Bundle</span> &amp; <span translate="no" class="notranslate">MTO</span> Rules</button>',
      '  <button type="button" class="sv-help-tab" role="tab" aria-selected="false" data-sv-help-tab="orders-lab">4. Orders &amp; <span translate="no" class="notranslate">Lab-Verified</span></button>',
      '</div>',
      '<section class="sv-help-panel" data-sv-help-panel="restricted">',
      '  <h3>Restricted Postcode &amp; Alternative Shipping</h3>',
      '  <p>Automated DDP checkout pauses when a ZIP / Postcode falls outside standard carrier automation. Copy the prefilled summary below and message our Dongguan logistics desk to check special courier lanes.</p>',
      '  <pre class="sv-help-inquiry-box" data-sv-help-inquiry-text></pre>',
      '  <div class="sv-help-actions">',
      '    <button type="button" class="sv-help-btn" data-sv-help-copy-btn>1-Click Copy Inquiry Details</button>',
      '    <a class="sv-help-btn sv-help-btn--ghost" data-sv-help-mailto href="mailto:' + HELP_EMAIL + '">Email Support</a>',
      '    <span class="sv-help-copy-status" data-sv-help-copy-status role="status" aria-live="polite"></span>',
      '  </div>',
      '</section>',
      '<section class="sv-help-panel" data-sv-help-panel="remote-ddp" hidden>',
      '  <h3>Remote Area Surcharge &amp; DDP Duties</h3>',
      '  <p>Every US, UK (<= £135 duty-free cap), and Canada order ships Delivered Duty Paid so customs and import taxes are included before dispatch.</p>',
      '  <p>When a postal code falls in a carrier Remote Area (such as UK Highlands/Islands or northern Canada), the carrier Remote Area Surcharge is shown separately and still applies even when Base DDP Shipping reaches Free.</p>',
      '</section>',
      '<section class="sv-help-panel" data-sv-help-panel="bundle-mto" hidden>',
      '  <h3><span translate="no" class="notranslate">Bundle</span> Consolidation &amp; <span translate="no" class="notranslate">MTO</span> Custom</h3>',
      '  <p>Build a 3–6 piece box for 5% / 8% / 10% <span translate="no" class="notranslate">Routine Saving</span>. Regular (1–3 days) and 7-Day <span translate="no" class="notranslate">MTO</span> items can co-ship in one parcel, while Air-Only items ship independently by Air DDP.</p>',
      '  <p>Bespoke <span translate="no" class="notranslate">MTO</span> architectural pieces require $0 deposit up front and receive an engineer confirmation within 72 hours.</p>',
      '</section>',
      '<section class="sv-help-panel" data-sv-help-panel="orders-lab" hidden>',
      '  <h3>Orders, Batch Lab Reports &amp; General Support</h3>',
      '  <p>Inspect independent <span translate="no" class="notranslate">Lab-Verified</span> CNAS &amp; PONY batch reports or review our transparent shipping and refund policies directly below.</p>',
      '  <div class="sv-help-links">',
      '    <a data-sv-help-lab-link href="/en-us/pages/quality-lab-reports">Quality Lab Reports</a>',
      '    <a data-sv-help-trust-link href="/en-us/pages/trust-policy">Customer Care &amp; Policies</a>',
      '  </div>',
      '</section>',
      '<div class="sv-help-contact-card">',
      '  <div>Email: <a class="sv-support-email" href="mailto:' + HELP_EMAIL + '">' + HELP_EMAIL + '</a></div>',
      '  <div>WhatsApp: <a href="https://wa.me/8613377730863" rel="noopener noreferrer">' + HELP_WHATSAPP + '</a> · Mon–Sat (replies within 12h)</div>',
      '  <p class="sv-help-legal">Operated exclusively by Guangdong Kongjian Cross-border E-commerce Logistics Co., Ltd. (Dongguan, China · USCC: 91441900MAD1567G0A).</p>',
      '</div>'
    ].join('\n');

    backdrop.appendChild(drawer);
    document.body.appendChild(backdrop);
    ui.backdropEl = backdrop;
    ui.drawerEl = drawer;

    drawer.querySelector('[data-sv-help-close]').addEventListener('click', closeHelp);
    backdrop.addEventListener('click', function (e) {
      if (e && e.target === backdrop) closeHelp();
    });
    Array.prototype.forEach.call(drawer.querySelectorAll('[data-sv-help-tab]'), function (btn) {
      btn.addEventListener('click', function () {
        var t = btn.getAttribute('data-sv-help-tab');
        if (TOPICS.indexOf(t) !== -1) {
          ui.activeTopic = t;
          renderDrawerContent();
        }
      });
    });

    var copyBtn = drawer.querySelector('[data-sv-help-copy-btn]');
    var copyStatus = drawer.querySelector('[data-sv-help-copy-status]');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        copyInquiryText(copyBtn, copyStatus);
      });
    }
  }

  function ensureDomMounted() {
    if (ui.mounted || !document.body) return;
    ui.mounted = true;

    if (!isPolicyLitePage()) {
      var fab = document.createElement('button');
      fab.type = 'button';
      fab.className = 'sv-help-fab';
      fab.setAttribute('data-sv-customer-help-trigger', 'true');
      fab.setAttribute('aria-haspopup', 'dialog');
      fab.setAttribute('aria-expanded', 'false');
      fab.textContent = 'Customer Help';
      fab.addEventListener('click', function () {
        ui.lastTriggerEl = fab;
        openHelp({ topic: 'restricted', market: resolveRouteMarket().routeMarket });
      });
      document.body.appendChild(fab);
      ui.fabEl = fab;
    }

    global.addEventListener('keydown', function (e) {
      if (e && e.key === 'Escape' && ui.open) closeHelp();
    });
    global.addEventListener('resize', syncHelpFabClearance, { passive: true });
    if (document.readyState === 'complete') syncHelpFabClearance();
    else global.addEventListener('load', syncHelpFabClearance, { once: true });

    if (typeof MutationObserver === 'function') {
      ui.ascensionObserver = new MutationObserver(syncAscensionRetreat);
      ui.ascensionObserver.observe(document.body, {
        childList: true,
        attributes: true,
        subtree: true,
        attributeFilter: ['data-sv-ascension-state', 'hidden']
      });
    }
    global.addEventListener('sv:spatial:ascended', function () { syncAscensionRetreat(); });
    global.addEventListener('sv:spatial:retreated', function () { syncAscensionRetreat(); });

    syncAscensionRetreat();
  }

  function openHelp(opts) {
    ensureDomMounted();
    ensureDrawerMounted();
    opts = opts || {};
    if (!ui.lastTriggerEl && document.activeElement && document.activeElement !== document.body) {
      ui.lastTriggerEl = document.activeElement;
    }
    if (opts.topic && TOPICS.indexOf(opts.topic) !== -1) {
      ui.activeTopic = opts.topic;
    }
    ui.market = resolveRouteMarket(opts.market).routeMarket;
    if (opts.postalCode !== undefined) ui.postalCode = String(opts.postalCode || '').trim();
    if (opts.itemsSummary !== undefined) ui.itemsSummary = String(opts.itemsSummary || '').trim();

    var copyStatus = ui.drawerEl && ui.drawerEl.querySelector('[data-sv-help-copy-status]');
    if (copyStatus) copyStatus.textContent = '';

    renderDrawerContent();
    if (ui.backdropEl) ui.backdropEl.hidden = false;
    if (ui.fabEl) ui.fabEl.setAttribute('aria-expanded', 'true');
    ui.open = true;
    syncAscensionRetreat();

    var closeBtn = ui.drawerEl && ui.drawerEl.querySelector('[data-sv-help-close]');
    if (closeBtn && typeof closeBtn.focus === 'function') closeBtn.focus();
    return getState();
  }

  function closeHelp() {
    if (ui.backdropEl) ui.backdropEl.hidden = true;
    if (ui.fabEl) ui.fabEl.setAttribute('aria-expanded', 'false');
    ui.open = false;
    syncAscensionRetreat();
    if (ui.lastTriggerEl && typeof ui.lastTriggerEl.focus === 'function') {
      safe(function () { ui.lastTriggerEl.focus(); }, undefined);
    }
    ui.lastTriggerEl = null;
    return getState();
  }

  function getState() {
    return {
      version: '1.0.0',
      open: ui.open,
      activeTopic: ui.activeTopic,
      market: ui.market,
      postalCode: ui.postalCode,
      policyLite: isPolicyLitePage(),
      hasFab: !!(ui.fabEl && !ui.fabEl.hidden),
      fabBottomPx: ui.fabEl ? (((global.innerWidth || 1440) <= 959 ? 10 : 20) + Number(ui.fabLiftPx || 0)) + 'px' : null
    };
  }

  function boot() {
    ensureDomMounted();
    Array.prototype.forEach.call(document.querySelectorAll('[data-sv-help-open]'), function (btn) {
      btn.addEventListener('click', function () {
        ui.lastTriggerEl = btn;
        openHelp({ topic: btn.getAttribute('data-sv-help-open') || 'restricted' });
      });
    });
  }

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);

  global.SVCustomerHelp = {
    version: '1.0.0',
    open: openHelp,
    close: closeHelp,
    isOpen: function () { return ui.open; },
    getState: getState,
    syncClearance: syncHelpFabClearance,
    syncAscensionRetreat: syncAscensionRetreat
  };
})(window);
