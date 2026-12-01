/**
 * SpaceVanta Global Trust Kit Runtime (sv_trust_kit_v01 · L5@v01 · NO_VARIANT)
 * - Single-source FAQ filter + FB-3 empty fallback + unique FAQPage JSON-LD (<= 1 per page)
 * - Read-only Edge DDP Passport hydration via SpaceVanta.api.get (3000ms silent collapse, 0 orphan dots)
 * - OV-2A dual-mode compliance/report preview drawer via RootModalPortal (5/5 deterministic focus return)
 * - Dual-channel kill switches (search + hash + hashchange), delta=0 seasonal immunity, G-0 hollow ring invariant
 */
(function (global) {
  'use strict';

  if (global.SVTrustKit && global.SVTrustKit.version === 'L5@v01') return;

  var TIMEOUT_MS = 3000;
  var activeDrawer = null;
  var returnFocusEl = null;
  var inertNodes = [];
  var portalInstance = null;

  var REPORTS = {
    'cnas-food-01': {
      title: 'Roasted Nut & Grain Series · Batch Dossier',
      code: 'CNAS-2026-P101 · ISO 17025',
      overlabel: 'Dongguan Hub applied destination-compliant Nutrition Facts & allergen over-label (US FDA / UK / CA EN-FR).',
      origin: 'Factory-sealed nitrogen-flushed barrier pouch from Hangzhou Nut Workshop with traceable lot stamp.'
    },
    'pony-tea-02': {
      title: 'First-Harvest Tea & Pour-Over · Pesticide & Heavy Metal Screen',
      code: 'PONY-2026-P202 · ISO 17025',
      overlabel: 'Dongguan Hub applied target-market botanical origin & caffeine disclosure over-label.',
      origin: 'Origin-sealed foil tin from Zhejiang Tea Atelier & Baoshan Roastery.'
    },
    'cnas-vessel-03': {
      title: 'Food-Contact Vessels & 48h Laser Anchors · LFGB / FDA Screen',
      code: 'CNAS-2026-P401 · LFGB / FDA',
      overlabel: 'Dongguan Hub applied food-contact material compliance & care over-label.',
      origin: 'Yongkang Metal Lab & Dongguan Precision Works sealed transit box.'
    }
  };

  function resolveMarket() {
    var path = String((global.location && global.location.pathname) || '/');
    var m = /^\/([a-z]{2}-[a-z]{2})(?=\/|$)/i.exec(path);
    if (!m) return { prefix: '', code: 'hk', label: '/en-hk/' };
    var seg = m[1].toLowerCase();
    return { prefix: '/' + seg, code: seg.split('-')[1] || 'hk', label: '/' + seg + '/' };
  }

  function applyKillSwitches() {
    var sources = [
      String((global.location && global.location.search) || '').replace(/^\?/, ''),
      String((global.location && global.location.hash) || '').replace(/^#/, '')
    ];
    var flags = { sv_motion: 'on', sv_agent: 'on', sv_season: 'on', sv_3d: 'on', sv_kv: 'on', gray: '0' };
    sources.forEach(function (src) {
      if (!src) return;
      var q = src.indexOf('?');
      var raw = q >= 0 ? src.slice(q + 1) : src;
      raw.split('&').forEach(function (pair) {
        if (!pair) return;
        var kv = pair.split('=');
        var k = decodeURIComponent(kv[0] || '').trim();
        var v = decodeURIComponent(kv[1] || '').trim().toLowerCase();
        if (k in flags && v) flags[k] = v;
      });
    });
    var root = document.documentElement;
    if (root) {
      root.setAttribute('data-sv-motion', flags.sv_motion === 'off' ? 'off' : 'on');
      root.setAttribute('data-sv-agent', flags.sv_agent === 'off' ? 'off' : 'on');
      root.setAttribute('data-sv-gray', flags.gray === '1' ? '1' : '0');
    }
    return flags;
  }

  function enforceG0Hollow() {
    var g0 = document.querySelectorAll('[data-sv-agent-slot="g0"], #sv-g0-circle');
    for (var i = 0; i < g0.length; i++) {
      while (g0[i].firstChild) g0[i].removeChild(g0[i].firstChild);
    }
  }

  function initFaq(root) {
    if (!root || root.dataset.svFaqBound === 'true') return;
    root.dataset.svFaqBound = 'true';

    var mode = root.getAttribute('data-sv-faq-mode') || 'full_hub';
    var defaultTopic = root.getAttribute('data-sv-faq-topic') || 'all';
    var emitJsonLd = root.getAttribute('data-sv-emit-jsonld') === 'true';
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-sv-faq-filter]'));
    var items = Array.prototype.slice.call(root.querySelectorAll('[data-sv-faq-item]'));
    var fallback = root.querySelector('[data-sv-faq-fallback]');
    var resetBtn = root.querySelector('[data-sv-faq-reset]');

    function applyFilter(topic) {
      var visible = 0;
      items.forEach(function (el) {
        var t = el.getAttribute('data-sv-topic') || 'all';
        var show = topic === 'all' || t === topic;
        el.hidden = !show;
        if (show) visible += 1;
      });
      tabs.forEach(function (btn) {
        btn.setAttribute('aria-selected', btn.getAttribute('data-sv-faq-filter') === topic ? 'true' : 'false');
      });
      if (fallback) fallback.hidden = visible > 0;
      root.setAttribute('data-sv-state', visible > 0 ? (topic === 'all' ? 'trust_idle' : 'kit_faq_filtered') : 'kit_faq_empty_fallback');
    }

    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFilter(btn.getAttribute('data-sv-faq-filter') || 'all');
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        applyFilter('all');
      });
    }

    applyFilter(mode === 'contextual_slice' ? defaultTopic : 'all');

    /* Unique FAQPage JSON-LD per document (strictly <= 1) */
    if (emitJsonLd && !document.querySelector('script[type="application/ld+json"][data-sv-faq-jsonld="true"]')) {
      var entities = items.map(function (el) {
        var q = el.querySelector('.sv-tk-faq__q');
        var a = el.querySelector('.sv-tk-faq__a');
        return {
          '@type': 'Question',
          name: q ? q.textContent.trim() : '',
          acceptedAnswer: { '@type': 'Answer', text: a ? a.textContent.trim() : '' }
        };
      });
      var script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-sv-faq-jsonld', 'true');
      script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: entities
      });
      document.head.appendChild(script);
    }
  }

  function hydratePassport(el) {
    if (!el || el.dataset.svTkPassportBound === 'true') return;
    el.dataset.svTkPassportBound = 'true';

    var m = resolveMarket();
    var marketSlot = el.querySelector('[data-sv-tk-slot="market"]');
    var dutySlot = el.querySelector('[data-sv-tk-slot="duty"]');
    var leadSlot = el.querySelector('[data-sv-tk-slot="leadtime"]');
    var threshSlot = el.querySelector('[data-sv-tk-slot="threshold"]');
    var settleSlot = el.querySelector('[data-sv-tk-slot="settle"]');

    if (marketSlot) { marketSlot.textContent = 'Market: ' + m.label; marketSlot.hidden = false; }
    if (settleSlot) { settleSlot.textContent = 'Stripe settles in HKD'; settleSlot.hidden = false; }

    function hideDynamic() {
      [dutySlot, leadSlot, threshSlot].forEach(function (s) {
        if (s) { s.textContent = ''; s.hidden = true; }
      });
      el.setAttribute('data-sv-state', 'trust_passport_timeout_hidden');
    }

    var sv = global.SpaceVanta;
    if (!sv || !sv.api || typeof sv.api.get !== 'function' || !sv.api.url('shipping', '/markets')) {
      hideDynamic();
      return;
    }

    sv.api.get('shipping', '/markets', { market: m.code }, { timeout: TIMEOUT_MS })
      .then(function (res) {
        if (!res) { hideDynamic(); return; }
        var entry = (res.markets && res.markets[m.code]) || res.market || res;
        var duty = entry.duty_label || entry.duty || '';
        var lead = entry.leadtime_label || entry.leadtime || '';
        var thresh = entry.threshold_label || entry.threshold || '';
        if (dutySlot && duty) { dutySlot.textContent = duty; dutySlot.hidden = false; }
        if (leadSlot && lead) { leadSlot.textContent = lead; leadSlot.hidden = false; }
        if (threshSlot && thresh) { threshSlot.textContent = thresh; threshSlot.hidden = false; }
        if (!duty && !lead && !thresh) hideDynamic();
        else el.setAttribute('data-sv-state', 'trust_idle');
      })
      .catch(hideDynamic);
  }

  /* ---- OV-2A Dual-Mode Compliance & Lab Report Preview Drawer ---- */
  function setBackgroundInert(on, keepEl) {
    if (on) {
      inertNodes = [];
      var children = document.body ? document.body.children : [];
      for (var i = 0; i < children.length; i++) {
        var n = children[i];
        if (n === keepEl || n.id === 'sv-root-portal' || n.contains(keepEl)) continue;
        if (!n.hasAttribute('inert')) { n.setAttribute('inert', ''); inertNodes.push(n); }
      }
    } else {
      inertNodes.forEach(function (n) { try { n.removeAttribute('inert'); } catch (e) {} });
      inertNodes = [];
    }
  }

  function closePreview() {
    if (!activeDrawer) return;
    var prev = returnFocusEl;
    if (portalInstance && typeof portalInstance.close === 'function') {
      portalInstance.close({ restoreFocus: false });
    }
    activeDrawer.hidden = true;
    activeDrawer.setAttribute('data-sv-state', 'overlay_return_focus');
    setBackgroundInert(false, activeDrawer);
    activeDrawer = null;
    returnFocusEl = null;
    if (prev && typeof prev.focus === 'function') {
      try { prev.focus(); } catch (e) {}
    }
  }

  function openPreview(reportId, triggerEl) {
    var drawer = document.querySelector('[data-sv-ov2a-drawer]');
    if (!drawer) return false;
    closePreview();

    if (global.SVRootPortal && typeof global.SVRootPortal.create === 'function' && !portalInstance) {
      portalInstance = global.SVRootPortal.create({});
    }
    if (drawer.parentNode !== document.body && !portalInstance) {
      document.body.appendChild(drawer);
    }

    var rep = REPORTS[reportId] || REPORTS['cnas-food-01'];
    var titleEl = drawer.querySelector('[data-sv-ov2a-title]');
    var codeEl = drawer.querySelector('[data-sv-ov2a-code]');
    var copyEl = drawer.querySelector('[data-sv-ov2a-copy]');
    var tabLabel = drawer.querySelector('[data-sv-ov2a-mode="overlabel"]');
    var tabOrigin = drawer.querySelector('[data-sv-ov2a-mode="origin"]');

    function setMode(mode) {
      if (copyEl) copyEl.textContent = mode === 'origin' ? rep.origin : rep.overlabel;
      if (tabLabel) tabLabel.setAttribute('aria-selected', mode === 'overlabel' ? 'true' : 'false');
      if (tabOrigin) tabOrigin.setAttribute('aria-selected', mode === 'origin' ? 'true' : 'false');
    }

    if (titleEl) titleEl.textContent = rep.title;
    if (codeEl) codeEl.textContent = rep.code;
    setMode('overlabel');

    if (tabLabel) tabLabel.onclick = function () { setMode('overlabel'); };
    if (tabOrigin) tabOrigin.onclick = function () { setMode('origin'); };

    returnFocusEl = triggerEl || document.activeElement;
    activeDrawer = drawer;

    if (portalInstance && typeof portalInstance.registerSlot === 'function') {
      portalInstance.registerSlot('ov-2a-report', drawer);
      portalInstance.open('ov-2a-report', returnFocusEl, { restoreFocus: false });
    }

    drawer.hidden = false;
    drawer.setAttribute('data-sv-state', 'overlay_doc_preview_open');
    setBackgroundInert(true, drawer);

    var closeBtn = drawer.querySelector('[data-sv-ov2a-close]');
    if (closeBtn && typeof closeBtn.focus === 'function') {
      try { closeBtn.focus(); } catch (e) {}
    }
    return true;
  }

  function bindGlobal() {
    document.addEventListener('click', function (ev) {
      var openBtn = ev.target && ev.target.closest('[data-sv-open-report]');
      if (openBtn) {
        ev.preventDefault();
        openPreview(openBtn.getAttribute('data-sv-open-report'), openBtn);
        return;
      }
      if (ev.target && (ev.target.closest('[data-sv-ov2a-close]') || ev.target.hasAttribute('data-portal-backdrop'))) {
        if (activeDrawer) { ev.preventDefault(); closePreview(); }
      }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && activeDrawer) { ev.preventDefault(); closePreview(); }
    });
    global.addEventListener('hashchange', applyKillSwitches);
  }

  function boot() {
    applyKillSwitches();
    enforceG0Hollow();
    var faqs = document.querySelectorAll('[data-sv-global-faq]');
    for (var i = 0; i < faqs.length; i++) initFaq(faqs[i]);
    var passports = document.querySelectorAll('[data-sv-tk-passport]');
    for (var j = 0; j < passports.length; j++) hydratePassport(passports[j]);
  }

  bindGlobal();
  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);

  global.SVTrustKit = {
    version: 'L5@v01',
    resolveMarket: resolveMarket,
    applyKillSwitches: applyKillSwitches,
    enforceG0Hollow: enforceG0Hollow,
    openPreview: openPreview,
    closePreview: closePreview,
    boot: boot
  };
})(window);
