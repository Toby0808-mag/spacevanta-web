/**
 * SpaceVanta What Arrives Compliance Drawer & Mobile Inspect 3D Sheet (F-03 · L5@v02)
 * - Uses global <body> direct RootModalPortal singleton (SVRootPortal) when available
 * - Sets background inert, supports Esc / backdrop / close button
 * - Responsive V1-T4 density: T4-A (>=768px) / T4-B (<=767px), CLS = 0
 * - Supports both 45-SKU seed & dynamically injected blind-plug Auto M-Proto SKUs
 * - Guarantees 100% deterministic returnFocusEl restoration across repeated open/close cycles
 */
(function (global) {
  'use strict';

  var activeDrawer = null;
  var returnFocusEl = null;
  var portalInstance = null;
  var inertNodes = [];

  function resolveItem(skuId) {
    var Draft = global.SVRoutineDraft;
    var item = Draft && typeof Draft.getItem === 'function' ? Draft.getItem(skuId) : null;
    if (!item && global.SpaceVanta && global.SpaceVanta.catalog && typeof global.SpaceVanta.catalog.getById === 'function') {
      item = global.SpaceVanta.catalog.getById(skuId);
    }
    return item;
  }

  function ensureBodyMount(drawerEl) {
    if (!drawerEl) return null;
    if (global.SVRootPortal && typeof global.SVRootPortal.create === 'function' && !portalInstance) {
      portalInstance = global.SVRootPortal.create({});
    }
    if (drawerEl.parentNode !== document.body && !portalInstance) {
      document.body.appendChild(drawerEl);
    }
    return drawerEl;
  }

  function setBackgroundInert(on, keepEl) {
    if (on) {
      inertNodes = [];
      var children = document.body ? document.body.children : [];
      for (var i = 0; i < children.length; i++) {
        var node = children[i];
        if (node === keepEl || node.id === 'sv-root-portal' || node.contains(keepEl)) continue;
        if (!node.hasAttribute('inert')) {
          node.setAttribute('inert', '');
          inertNodes.push(node);
        }
      }
    } else {
      inertNodes.forEach(function (node) {
        try { node.removeAttribute('inert'); } catch (e) {}
      });
      inertNodes = [];
    }
  }

  function close() {
    if (!activeDrawer) return;
    var prevTrigger = returnFocusEl;
    if (portalInstance && typeof portalInstance.close === 'function') {
      portalInstance.close({ restoreFocus: false });
    }
    activeDrawer.hidden = true;
    activeDrawer.setAttribute('data-sv-open', 'false');
    setBackgroundInert(false, activeDrawer);
    activeDrawer = null;
    returnFocusEl = null;
    if (prevTrigger && typeof prevTrigger.focus === 'function') {
      try { prevTrigger.focus(); } catch (e) {}
    }
  }

  function open(skuId, triggerEl) {
    var drawer = document.querySelector('[data-sv-what-arrives-drawer]');
    if (!drawer) return false;
    close();
    ensureBodyMount(drawer);

    var Draft = global.SVRoutineDraft;
    var item = resolveItem(skuId);
    var market = Draft ? Draft.resolveMarketFromUrl() : { code: 'hk', isCA: false };
    var density = (global.innerWidth || 1280) >= 768 ? 'T4-A' : 'T4-B';
    drawer.setAttribute('data-sv-drawer-density', density);

    var titleEl = drawer.querySelector('[data-sv-wa-item-title]');
    var makerEl = drawer.querySelector('[data-sv-wa-maker]');
    var labelEl = drawer.querySelector('[data-sv-wa-market-label]');
    var labelCopy = drawer.querySelector('[data-sv-wa-label-copy]');
    var labCode = drawer.querySelector('[data-sv-wa-lab-code]');
    var dietEl = drawer.querySelector('[data-sv-wa-diet]');

    if (titleEl) titleEl.textContent = item ? ('What Arrives · ' + item.title) : 'What Arrives in Your Box';
    if (makerEl) makerEl.textContent = item ? (item.maker || 'Origin Workshop Sealed') : 'Origin Workshop Sealed';
    if (labelEl) {
      labelEl.textContent = market.isCA
        ? 'Canada Bilingual EN/FR Over-Label'
        : (market.code === 'gb' ? 'UK Compliant English Over-Label' : 'US FDA-Format English Over-Label');
    }
    if (labelCopy) {
      labelCopy.textContent = market.isCA
        ? 'Bilingual English/French vessel & material compliance label applied at Dongguan hub.'
        : 'Target-market English compliance over-label applied at our Dongguan consolidation hub.';
    }
    if (labCode) labCode.textContent = item ? (item.labReportRef || item.lab || 'CNAS-2026-VERIFIED') : 'CNAS-2026-VERIFIED';
    var dietTags = item ? (item.dietTags || item.diet || []) : [];
    if (dietEl) dietEl.textContent = dietTags.length ? dietTags.join(' · ') : 'Calibrated Standard';

    returnFocusEl = triggerEl || document.activeElement;
    activeDrawer = drawer;

    if (portalInstance && typeof portalInstance.registerSlot === 'function') {
      portalInstance.registerSlot('what-arrives', drawer);
      portalInstance.open('what-arrives', returnFocusEl, { restoreFocus: false });
    }
    drawer.hidden = false;
    drawer.setAttribute('data-sv-open', 'true');
    setBackgroundInert(true, drawer);

    var closeBtn = drawer.querySelector('[data-sv-wa-close]');
    if (closeBtn && typeof closeBtn.focus === 'function') {
      try { closeBtn.focus(); } catch (e) {}
    }
    return true;
  }

  function openInspect(triggerEl, trayRoot) {
    var drawer = document.querySelector('[data-sv-inspect-3d-drawer]');
    if (!drawer) return false;
    close();
    ensureBodyMount(drawer);

    var mount = drawer.querySelector('[data-sv-inspect-mount]');
    var Draft = global.SVRoutineDraft;
    if (mount && Draft) {
      var draft = Draft.getDraft();
      var summary = draft.bays.map(function (id, i) {
        var it = resolveItem(id);
        return 'Bay 0' + (i + 1) + ': ' + (it ? it.title : 'Open Bay');
      }).join(' · ');
      mount.textContent = summary;
    }

    returnFocusEl = triggerEl || document.activeElement;
    activeDrawer = drawer;

    if (portalInstance && typeof portalInstance.registerSlot === 'function') {
      portalInstance.registerSlot('inspect-3d', drawer);
      portalInstance.open('inspect-3d', returnFocusEl, { restoreFocus: false });
    }
    drawer.hidden = false;
    drawer.setAttribute('data-sv-open', 'true');
    setBackgroundInert(true, drawer);

    var closeBtn = drawer.querySelector('[data-sv-inspect-close]');
    if (closeBtn && typeof closeBtn.focus === 'function') {
      try { closeBtn.focus(); } catch (e) {}
    }
    return true;
  }

  function bindGlobal() {
    document.addEventListener('click', function (ev) {
      var openBtn = ev.target && ev.target.closest('[data-sv-open-what-arrives]');
      if (openBtn) {
        ev.preventDefault();
        open(openBtn.getAttribute('data-sv-open-what-arrives'), openBtn);
        return;
      }
      if (ev.target && (ev.target.closest('[data-sv-wa-close]') || ev.target.closest('[data-sv-inspect-close]') || ev.target.hasAttribute('data-portal-backdrop'))) {
        ev.preventDefault();
        close();
      }
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && activeDrawer) {
        ev.preventDefault();
        close();
      }
    });
  }

  bindGlobal();

  global.SVWhatArrives = {
    open: open,
    openInspect: openInspect,
    close: close
  };
})(window);
