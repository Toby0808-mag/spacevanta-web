(function () {
  'use strict';

  const compact = matchMedia('(max-width: 959px)');
  // The sealed fallback rebuilds its controls on each track change.
  const fallback = document.querySelector('[data-sv-mto-25d-workbench]');
  if (fallback) {
    const labelTrack = () => {
      const track = fallback.querySelector('[data-sv-mto-track="7day_express"]');
      const grinder = fallback.querySelector('[data-sv-mto-card="16077342851613744237041170"] img');
      if (grinder && fallback.dataset.grinderPhoto) grinder.src = fallback.dataset.grinderPhoto;
      const label = 'Track A · 7-Day Dispatch';
      if (track && track.textContent !== label) track.textContent = label;
    };
    new MutationObserver(labelTrack).observe(fallback, {childList: true, subtree: true});
    labelTrack();
  }
  const wideStage = matchMedia('(min-aspect-ratio: 16/10)');
  const cinema = matchMedia('(min-width: 2560px)');
  function focusStage(shell, key) {
    const bundle = initialTab(shell) === 'box';
    const bias = compact.matches ? 0 : bundle ? (cinema.matches ? -.075 : -.095) :
      key === 'stage' ? 0 : cinema.matches ? -.012 : wideStage.matches ? -.079 : -.058;
    shell.style.setProperty('--sv-rail-shift', (bias * 100) + 'vw');
    window.SVModelSpaceSource?.setFocalBias?.(bias, 0);
  }
  let requestedTab = '';
  const layerSelector = '[data-sv-model-space-layer="bundle-studio-v25"],[data-sv-model-space-layer="mto-studio-v25"]';
  const initialTab = shell => shell.dataset.svModelSpaceLayer === 'bundle-studio-v25' ? 'box' : 'stage';

  function activate(shell, tab, opening = false) {
    if (!tab || (!opening && shell.dataset.svAtelierTab === tab.dataset.svAtelierSelect)) return;
    const key = tab.dataset.svAtelierSelect;
    shell.dataset.svAtelierTab = key;
    for (const button of shell.querySelectorAll('[data-sv-atelier-select]')) {
      button.setAttribute('aria-pressed', String(button === tab));
    }
    shell.querySelector('[data-sv-msp-close]').textContent = 'Close';
    if (key === 'stage') {
      const overview = shell.querySelector('[data-sv-mto-stage-switch="stage1"][aria-pressed="false"]');
      overview?.click();
    } else if (key === 'configure') {
      const bespoke = shell.querySelector('[data-sv-mto-stage-switch="stage3"]');
      const request = shell.querySelector('[data-sv-mto-drawer-tab="request"]');
      const workbench = shell.dataset.svMtoFormation === 'FORMATION_WORKBENCH';
      if (workbench && request) request.click();
      else if (!workbench) bespoke?.click();
    } else if (key === 'specs') {
      const specs = shell.querySelector('[data-sv-mto-drawer-tab="specs"]');
      if (specs) specs.click();
      else if (shell.dataset.svMtoFormation === 'FORMATION_OVERVIEW') {
        if (compact.matches) shell.querySelector('[data-sv-mto-enter-workbench]')?.click();
        else shell.querySelector('[data-sv-mto-stage-switch="stage3"]')?.click();
      }
    }
    focusStage(shell, key);
    shell.dispatchEvent(new CustomEvent('sv:atelier:tab', {bubbles: true, detail: {tab: key}}));
  }

  function syncFocusAnchor(shell, anchors) {
    if (shell.hidden || !shell.querySelector('[data-sv-zone-info][data-sv-open="true"]')) return;
    const selected = shell.querySelector('[data-msp-rail][aria-pressed="true"]');
    const bay = selected ? Number(selected.getAttribute('data-msp-rail')) + 1 : 0;
    const name = bay ? 'HS_BAY_0' + bay : 'HS_SV_CREST';
    const position = anchors?.find(anchor => anchor.name === name);
    const center = shell.querySelector('[data-sv-zone-center]');
    const visible = position && position.x >= 0 && position.x <= 1 && position.y >= 0 && position.y <= 1;
    if (!center || !visible) {
      center?.removeAttribute('data-sv-atelier-focus-anchor');
      return;
    }
    const x = (position.x * 100).toFixed(2) + '%';
    const y = (position.y * 100).toFixed(2) + '%';
    if (center.style.getPropertyValue('--sv-atelier-anchor-x') !== x) center.style.setProperty('--sv-atelier-anchor-x', x);
    if (center.style.getPropertyValue('--sv-atelier-anchor-y') !== y) center.style.setProperty('--sv-atelier-anchor-y', y);
    if (!center.hasAttribute('data-sv-atelier-focus-anchor')) center.setAttribute('data-sv-atelier-focus-anchor', '');
  }

  function prepareShell(shell) {
    if (shell.classList.contains('sv-atelier-shell')) return;
    const bundle = initialTab(shell) === 'box';
    shell.classList.add('sv-atelier-shell');
    if (bundle) {
      shell.classList.add('sv-atelier-shell--bundle');
      const close = shell.querySelector('[data-sv-msp-close]');
      new MutationObserver(() => {
        if (close.textContent !== 'Close') close.textContent = 'Close';
      }).observe(close, {childList: true});
    }
    shell.dataset.svAtelierTab = initialTab(shell);
    const toolbar = document.createElement('div');
    toolbar.inert = true;
    toolbar.className = 'sv-atelier-tabs';
    toolbar.setAttribute('data-sv-atelier-tabs', '');
    toolbar.setAttribute('data-sv-slot', '--slot-whisper-right');
    toolbar.setAttribute('role', 'group');
    toolbar.setAttribute('aria-label', bundle ? 'Bundle workbench' : 'Made-to-Order workbench');
    for (const label of bundle ? ['Box', 'Catalog', 'Privilege'] : ['Stage', 'Configure', 'Specs']) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.dataset.svAtelierSelect = label.toLowerCase();
      button.setAttribute('aria-pressed', String(button.dataset.svAtelierSelect === initialTab(shell)));
      if (label === 'Privilege') {
        button.className = 'notranslate';
        button.translate = false;
      }
      toolbar.append(button);
    }
    toolbar.addEventListener('click', event => {
      activate(shell, event.target.closest('[data-sv-atelier-select]'));
    });
    if (bundle) {
      const milestones = document.querySelector('[data-sv-atelier-milestones]');
      if (milestones) toolbar.prepend(milestones.cloneNode(true));
    }
    shell.append(toolbar);
    if (!bundle) {
      new MutationObserver(() => {
        if (!shell.hidden && shell.dataset.svAtelierTab === 'stage' && shell.dataset.svMtoFormation === 'FORMATION_WORKBENCH') {
          activate(shell, toolbar.querySelector('[data-sv-atelier-select="configure"]'));
        }
      }).observe(shell, {attributes: true, attributeFilter: ['data-sv-mto-formation']});
    }
    shell.addEventListener('click', event => {
      const catalog = event.target.closest('[data-sv-atelier-empty-slot]');
      if (catalog) {
        const button = toolbar.querySelector('[data-sv-atelier-select="catalog"]');
        activate(shell, button);
        button.focus();
      } else if (!bundle && event.target.closest('[data-sv-mto-reset-formation]')) {
        activate(shell, toolbar.querySelector('[data-sv-atelier-select="stage"]'));
      }
      syncFocusAnchor(shell, window.SVModelSpaceSource?.projectAnchors?.());
    });
    if (bundle) {
      const companion = document.createElement('section');
      companion.className = 'sv-atelier-companion';
      companion.setAttribute('data-sv-atelier-companion', '');
      companion.setAttribute('aria-label', 'Privilege Perks & Rules');
      companion.hidden = true;
      shell.append(companion);
    }
  }

  function openShell() {
    const shell = Array.from(document.querySelectorAll(layerSelector)).find(layer => !layer.hidden);
    if (!shell) return;
    prepareShell(shell);
    const toolbar = shell.querySelector('[data-sv-atelier-tabs]');
    toolbar.inert = false;
    activate(shell, toolbar.querySelector('[data-sv-atelier-select="' + (requestedTab || initialTab(shell)) + '"]'), true);
    requestedTab = '';
  }

  document.addEventListener('click', event => {
    const shortcut = event.target.closest('[data-sv-atelier-privilege]');
    if (!shortcut) return;
    const shell = document.querySelector('.sv-atelier-shell:not([hidden])');
    if (shell) {
      activate(shell, shell.querySelector('[data-sv-atelier-select="privilege"]'));
    } else {
      requestedTab = 'privilege';
      shortcut.closest('[data-sv-section]')?.querySelector('[data-sv-model-space-trigger]')?.click();
    }
  });

  addEventListener('sv:model-space:ascended', openShell);
  addEventListener('sv:model-space:fallback', openShell);
  addEventListener('sv:model-space:retreated', () => {
    requestedTab = '';
    for (const shell of document.querySelectorAll('.sv-atelier-shell')) {
      shell.dataset.svAtelierTab = initialTab(shell);
      shell.querySelector('[data-sv-atelier-tabs]').inert = true;
      delete shell.dataset.svAtelierDragging;
      shell.querySelector('[data-sv-atelier-focus-anchor]')?.removeAttribute('data-sv-atelier-focus-anchor');
    }
  });
  addEventListener('sv:model-space:anchors', event => {
    const shell = document.querySelector('.sv-atelier-shell:not([hidden])');
    if (shell) syncFocusAnchor(shell, event.detail?.anchors);
  });
  addEventListener('sv:capsule:drag-active', event => {
    const shell = document.querySelector('.sv-atelier-shell:not([hidden])');
    if (shell) shell.toggleAttribute('data-sv-atelier-dragging', event.detail?.active === true);
  });
  for (const media of [compact, wideStage, cinema]) media.addEventListener('change', () => {
    const shell = document.querySelector('.sv-atelier-shell:not([hidden])');
    const key = shell?.dataset.svAtelierTab;
    if (key) focusStage(shell, key);
  });
})();
